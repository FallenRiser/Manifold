"""Every number behind the "Networks on graphs" track.

    python scripts/graph_cases.py karate posts     # run these parts and store their numbers
    python scripts/graph_cases.py --check karate   # run them and compare with what is stored

They write src/data/graphFacts.json, and what the labs need goes to src/data/graphNets.json. Three real graphs: a karate club of 34
people that split in two (Zachary, 1977), 9,725 forum posts that answer each other (from 20 Newsgroups, already on the disk), and
39 alkanes with their boiling points. What is made up is called so. No graph library: every layer is a few lines. Processor only.
"""
import collections
import re
import warnings

import seq_cases as sc
from seq_cases import *

nn, Fn = torch.nn, torch.nn.functional
warnings.filterwarnings("ignore", message="Sparse invariant")
sc.OUT, sc.NETS = ROOT / "src" / "data" / "graphFacts.json", ROOT / "src" / "data" / "graphNets.json"
many = lambda a: {"mean": r3(np.mean(a)), "starts": [r3(v) for v in a]}


# ---------------------------------------------------------------- the pieces
def sides(E, n, own=True):
    "every edge in both directions, and each node with itself"
    E = torch.as_tensor(np.asarray(E), dtype=torch.long).reshape(-1, 2); e = torch.cat([E, E.flip(1)])
    return torch.cat([e, torch.arange(n)[:, None].expand(n, 2)]).T if own else e.T


def spread(e, n, how="both"):
    "the matrix that mixes neighbours: 'sum', 'mean', or 'both' (divide by the roots of both numbers of friends)"
    d = torch.bincount(e[0], minlength=n).float().clamp_min(1)
    w = torch.ones(e.shape[1]) if how == "sum" else 1 / d[e[0]] if how == "mean" else 1 / (d[e[0]] * d[e[1]]).sqrt()
    return torch.sparse_coo_tensor(e, w, (n, n)).coalesce()


class Friends(nn.Module):
    """layers that ask their neighbours. kind: 'gcn' (one mixture, self included), 'sage' (self and neighbours kept apart),
    'gat' (each neighbour gets its own weight), 'none' (asks nobody)"""

    def __init__(s, a, h, out, kind="gcn", layers=2, drop=.5, skip=False, heads=4):
        super().__init__(); s.kind, s.drop, s.skip, s.heads = kind, drop, skip, heads; w = [a] + [h] * (layers - 1) + [out]
        s.f = nn.ModuleList([nn.Linear(x, y) for x, y in zip(w, w[1:])])
        s.g = nn.ModuleList([nn.Linear(x, y, bias=False) for x, y in zip(w, w[1:])]) if kind == "sage" else None
        s.a = nn.ParameterList([nn.Parameter(torch.randn(heads, 2 * (y // heads if i < layers - 1 else y)) * .1) for i, y in enumerate(w[1:])]) if kind == "gat" else None

    def forward(s, x, M, e=None, stops=None):
        n = len(x)
        for i, f in enumerate(s.f):
            last = i == len(s.f) - 1; h = Fn.dropout(x, s.drop, s.training)
            if s.kind == "none":
                h = f(h)
            elif s.kind == "gcn":
                h = torch.sparse.mm(M, f(h))
            elif s.kind == "sage":
                h = f(h) + torch.sparse.mm(M, s.g[i](h))
            else:
                z = f(h); H = s.heads; z = z.view(n, H, -1) if not last else z[:, None].expand(-1, H, -1); d = z.shape[2]
                q = Fn.leaky_relu((z[e[0]] * s.a[i][None, :, :d]).sum(2) + (z[e[1]] * s.a[i][None, :, d:]).sum(2), .2)
                top = torch.full((n, H), -1e9).scatter_reduce(0, e[0][:, None].expand(-1, H), q, "amax"); q = (q - top[e[0]]).exp()
                q = q / torch.zeros(n, H).index_add(0, e[0], q)[e[0]].clamp_min(1e-9); s.look = q.detach().mean(1)
                h = torch.zeros(n, H, d).index_add(0, e[0], z[e[1]] * q[..., None]); h = h.mean(1) if last else h.reshape(n, -1)
            if not last:
                h = Fn.relu(h); h = h + x if s.skip and h.shape == x.shape else h
            x = h
            if stops is not None:
                stops.append(x.detach())
        return x


def learn(m, x, M, e, y, on, val=None, steps=200, lr=.01, wd=5e-4, seed=0):
    torch.manual_seed(seed); opt = torch.optim.Adam(m.parameters(), lr, weight_decay=wd); best, keep = -1., None
    for i in range(steps):
        m.train(); l = Fn.cross_entropy(m(x, M, e)[on], y[on]); opt.zero_grad(); l.backward(); opt.step()
        if val is not None and i % 5 == 4:
            m.eval()
            with torch.no_grad():
                a = float((m(x, M, e)[val].argmax(1) == y[val]).float().mean())
            if a > best:
                best, keep = a, {k: v.clone() for k, v in m.state_dict().items()}
    if keep:
        m.load_state_dict(keep)
    m.best = best
    return m.eval()


def hand_on(M, y, on, k, rounds=30, stay=.1):
    "labels only: everybody takes the mean of their neighbours, and the labelled ones keep their label"
    Z = torch.zeros(len(y), k); Z[on, y[on]] = 1; S = Z.clone()
    for _ in range(rounds):
        Z = (1 - stay) * torch.sparse.mm(M, Z) + stay * S; Z[on] = S[on]
    return Z


# ---------------------------------------------------------------- the club
def club():
    import networkx as nx
    G = nx.karate_club_graph(); y = torch.tensor([0 if G.nodes[i]["club"] == "Mr. Hi" else 1 for i in G]); return G, np.array(list(G.edges())), y


def part_karate():
    import networkx as nx
    G, E, y = club(); n = 34; e = sides(E, n); M, A = spread(e, n), spread(e, n, "mean"); D = np.asarray(nx.floyd_warshall_numpy(G)); rng = np.random.default_rng(0)
    pairs = [(a, b) for a in range(n) for b in range(n) if y[a] == 0 and y[b] == 1]; res = {"people": n, "friendships": len(E), "sides": [int((y == c).sum()) for c in (0, 1)], "pairs": len(pairs)}
    def score(p, on):
        rest = [i for i in range(n) if i not in on]; return float((p[rest] == y[rest]).float().mean())
    def handed(a, b, fair=True):
        z = hand_on(A, y, torch.tensor([a, b]), 2, 50, 0.); z = z[:, 1] - z[:, 0]; return (z > (z.mean() if fair else 0)).long()
    near, hand, plain = [], [], []
    for a, b in pairs:
        r = [i for i in range(n) if i not in (a, b)]; d = D[r, a] - D[r, b]; near.append(np.mean(np.where(d == 0, .5, (d > 0) == y[r].numpy())))     # a tie: half right
        hand.append(score(handed(a, b), (a, b))); plain.append(score(handed(a, b, False), (a, b)))
    res["nearest of the two"], res["labels handed on"], res["labels handed on, split at a half"] = r3(np.mean(near)), r3(np.mean(hand)), r3(np.mean(plain)); some = [pairs[i] for i in rng.choice(len(pairs), 60, replace=False)]; x = torch.eye(n)
    for name, kind, steps in (("asks nobody", "none", 100), ("asks its neighbours", "gcn", 100), ("asks its neighbours, 400 steps", "gcn", 400)):
        q = []
        for s, (a, b) in enumerate(some):
            torch.manual_seed(s); m = learn(Friends(n, 16, 2, kind, 2, .0), x, M, e, y, torch.tensor([a, b]), None, steps, .02, 5e-4, s); q.append(score(m(x, M, e).argmax(1), (a, b)))
        res[name] = r3(np.mean(q)); print(name, res[name], flush=True)
    m = learn(Friends(n, 16, 2, "gcn", 2, 0.), x, M, e, y, torch.tensor([0, 33]), None, 100, .02, 5e-4, 0); res["with the two leaders"] = {"asks its neighbours": score(m(x, M, e).argmax(1), (0, 33)), "labels handed on": score(handed(0, 33), (0, 33))}
    P = nx.spring_layout(G, seed=5, iterations=300, k=.42); xy = np.array([P[i] for i in range(n)]); xy = (xy - xy.min(0)) / np.ptp(xy, axis=0)
    nets["club"] = {"edges": E.tolist(), "side": y.tolist(), "at": [[round(float(v), 3) for v in p] for p in xy]}
    print(res); facts["karate"] = res


# ---------------------------------------------------------------- posts that answer each other
_posts = None


def posts_graph():
    "nodes: posts that answer another post or are answered. An edge: one quotes the address of the other's author, under the same subject"
    global _posts
    if _posts is not None:
        return _posts
    from sklearn.datasets import fetch_20newsgroups
    from sklearn.decomposition import TruncatedSVD
    from sklearn.feature_extraction.text import TfidfVectorizer
    d = fetch_20newsgroups(subset="all", download_if_missing=False); mail = re.compile(r"[\w.+-]+@[\w.-]+"); who, quoted, S = [], [], collections.defaultdict(list)
    for i, t in enumerate(d.data):
        head, body = (t.split("\n\n", 1) + [""])[:2]; f = re.search(r"^From: (.*)$", head, re.M); m = mail.search(f[1] if f else ""); who.append(m[0].lower() if m else "")
        quoted.append({x.lower() for l in body.split("\n") if "writes:" in l or "wrote:" in l or "says:" in l for x in mail.findall(l)})
        s = re.search(r"^Subject: (.*)$", t, re.M); S[re.sub(r"^((re|fwd)\s*[:\-]\s*)+", "", (s[1] if s else "").lower()).strip()].append(i)
    E = sorted({(min(i, j), max(i, j)) for s, v in S.items() if len(s) > 2 for i in v for j in v if i != j and who[j] and who[j] in quoted[i]})
    keep = np.unique(np.array(E)); new = {int(k): i for i, k in enumerate(keep)}; E = np.array([[new[a], new[b]] for a, b in E])
    T = fetch_20newsgroups(subset="all", remove=("headers", "footers", "quotes"), download_if_missing=False).data
    X = TfidfVectorizer(sublinear_tf=True, min_df=5, max_df=.3, stop_words="english", max_features=20000).fit_transform([T[i] for i in keep])
    X = TruncatedSVD(128, random_state=0).fit_transform(X); X = X / np.maximum(1e-6, np.linalg.norm(X, axis=1, keepdims=True)) * 128 ** .5 * .5
    _posts = torch.tensor(X, dtype=torch.float32), torch.tensor(d.target[keep]), E; return _posts


def groups(E, n):
    import scipy.sparse as sp
    from scipy.sparse.csgraph import connected_components
    return connected_components(sp.coo_matrix((np.ones(len(E)), (E[:, 0], E[:, 1])), shape=(n, n)), directed=False)[1]


def deal(y, seed, each=10, val=1000, where=None):
    "some labelled posts of each kind, 1,000 to choose settings with, the rest for the test"
    g = np.random.default_rng(seed); ok = np.arange(len(y)) if where is None else where; on = np.concatenate([g.choice(ok[y.numpy()[ok] == c], min(each, int((y.numpy()[ok] == c).sum())), replace=False) for c in range(int(y.max()) + 1)])
    rest = g.permutation(np.setdiff1d(np.arange(len(y)), on)); return torch.tensor(on), torch.tensor(rest[:val]), torch.tensor(rest[val:])


def smooth(M, x, k):
    for _ in range(k):
        x = torch.sparse.mm(M, x)
    return x


def straight(x, y, on):
    from sklearn.linear_model import LogisticRegression
    return torch.tensor(LogisticRegression(C=1., max_iter=1000).fit(x[on].numpy(), y[on].numpy()).predict_proba(x.numpy()), dtype=torch.float32)


hit = lambda p, y, t: float((p[t].argmax(1) == y[t]).float().mean())


def tuned(kind, x, M, e, y, on, val, seed, tries=((.01, .5), (.003, .5)), **k):
    "two settings, the better one on the posts for choosing"
    out = []
    for lr, drop in tries:
        torch.manual_seed(seed); out.append(learn(Friends(x.shape[1], 64, int(y.max()) + 1, kind, drop=drop, **k), x, M, e, y, on, val, 200, lr, 5e-4, seed))
    return max(out, key=lambda m: m.best)


def part_posts():
    x, y, E = posts_graph(); n = len(y); e, lone = sides(E, n), sides(E, n, False); B, A, N = spread(e, n), spread(e, n, "mean"), spread(lone, n, "mean"); d = np.bincount(E.ravel(), minlength=n); c = groups(E, n)
    res = {"posts": n, "answers": len(E), "same group": r3((y[E[:, 0]] == y[E[:, 1]]).float().mean()), "mean answers": r3(d.mean()), "most answers": int(d.max()), "islands": int(c.max()) + 1, "largest island": int(np.bincount(c).max()), "how many have": {k: r3(v) for k, v in (("one", (d == 1).mean()), ("two or three", ((d > 1) & (d < 4)).mean()), ("four or more", (d > 3).mean()))}}; print(res, flush=True)
    names = ["words only, straight", "words only, network", "friends only", "words averaged, straight", "words first, then hand on", "gcn", "sage", "gat"]; T = {k: [] for k in names}; by = {k: [] for k in names}; secs = collections.defaultdict(list)
    for s in range(5):
        on, val, test = deal(y, s); P = {}
        def note(k, f):
            t = time.time(); P[k] = f(); secs[k].append(time.time() - t)
        note(names[0], lambda: straight(x, y, on))
        def pred(kind, M):
            m = tuned(kind, x, M, e, y, on, val, s)                          # training needs the slopes, so it comes first
            with torch.no_grad():
                return m(x, M, e)
        note(names[1], lambda: pred("none", B)); note(names[2], lambda: hand_on(A, y, on, 20))
        note(names[3], lambda: straight(smooth(B, x, 2), y, on))
        def both():
            q = P[names[0]].clone(); q[on] = Fn.one_hot(y[on], 20).float(); s_ = q.clone()
            for _ in range(10):
                q = .8 * torch.sparse.mm(A, q) + .2 * s_; q[on] = s_[on]
            return q
        note(names[4], both); note("gcn", lambda: pred("gcn", B)); note("sage", lambda: pred("sage", N)); note("gat", lambda: pred("gat", B))
        for k in names:
            T[k].append(hit(P[k], y, test)); t = test.numpy(); by[k].append([hit(P[k], y, torch.tensor(t[w])) for w in (d[t] == 1, (d[t] > 1) & (d[t] < 4), d[t] > 3)])
        print(s, {k: r3(T[k][-1]) for k in names}, flush=True)
    res["right"] = {k: {**many(v), "by answers": [r3(q) for q in np.mean(by[k], 0)], "seconds": r3(np.mean(secs[k]))} for k, v in T.items()}; facts["posts"] = res


def part_labels():
    "how much do friends help, with few labels and with many?"
    x, y, E = posts_graph(); n = len(y); e = sides(E, n); B, A = spread(e, n), spread(e, n, "mean"); res = {"each": [1, 3, 10, 30, 100], "words only": [], "friends only": [], "both": []}
    for k in res["each"]:
        q = []
        for s in range(5):
            on, val, test = deal(y, s, k); q.append((hit(straight(x, y, on), y, test), hit(hand_on(A, y, on, 20), y, test), hit(straight(smooth(B, x, 2), y, on), y, test)))
        for name, v in zip(("words only", "friends only", "both"), np.mean(q, 0)):
            res[name].append(r3(v))
        print(k, [res[a][-1] for a in ("words only", "friends only", "both")], flush=True)
    facts["labels"] = res


def part_depth():
    "more and more rounds: how alike do the posts of an island get, and how many are right?"
    x, y, E = posts_graph(); n = len(y); e = sides(E, n); B = spread(e, n); E_ = torch.tensor(E); res = {"rounds": [1, 2, 4, 8, 16, 32]}
    for name, k in (("plain", {}), ("with shortcuts", {"skip": True})):
        res[name] = []
        for L in res["rounds"]:
            a, near = [], []
            for s in range(3):
                on, val, test = deal(y, s); torch.manual_seed(s); m = learn(Friends(128, 64, 20, "gcn", L, .3, **k), x, B, e, y, on, val, 200, .005, 5e-4, s); st = []
                with torch.no_grad():
                    a.append(hit(m(x, B, e, st), y, test)); z = st[-2] if L > 1 else x; z = Fn.normalize(z - z.mean(0), dim=1); near.append(float((1 - (z[E_[:, 0]] * z[E_[:, 1]]).sum(1)).mean()))
            res[name].append({"right": r3(np.mean(a)), "starts": [r3(v) for v in a], "difference between friends": r3(np.mean(near))}); print(name, L, res[name][-1], flush=True)
    q = []
    for L in (0, 1, 2, 4, 8, 16, 32):
        q.append(r3(np.mean([hit(straight(smooth(B, x, L), y, deal(y, s)[0]), y, deal(y, s)[2]) for s in range(3)])))
    res["only averaging"] = {"rounds": [0, 1, 2, 4, 8, 16, 32], "right": q}; print(q)
    # the club: how far apart are the 34 people after each round of plain averaging?
    G, K, side = club(); A = spread(sides(K, 34), 34, "mean"); z = torch.randn(34, 16, generator=torch.Generator().manual_seed(0)); far = []
    for _ in range(31):
        far.append(r4(float(torch.pdist(z).mean()))); z = torch.sparse.mm(A, z)
    res["club"] = [r4(v / far[0]) for v in far]; print(res["club"][:12]); facts["depth"] = res


def part_wrong():
    "links that mean nothing: for each real answer, add some made-up links between random posts"
    x, y, E = posts_graph(); n = len(y); res = {"made-up per real": [0, 1, 3], "gcn": [], "sage": [], "gat": [], "friends only": []}
    for r in res["made-up per real"]:
        q = collections.defaultdict(list); looks = []
        for s in range(3):
            g = np.random.default_rng(s); F_ = np.concatenate([E, g.integers(0, n, (int(len(E) * r), 2))]); F_ = F_[F_[:, 0] != F_[:, 1]]; e = sides(F_, n); on, val, test = deal(y, s); B, A, N = spread(e, n), spread(e, n, "mean"), spread(sides(F_, n, False), n, "mean")
            for kind, M in (("gcn", B), ("sage", N), ("gat", B)):
                m = tuned(kind, x, M, e, y, on, val, s, ((.01, .5),))
                with torch.no_grad():
                    q[kind].append(hit(m(x, M, e), y, test))
                if kind == "gat" and r:
                    f = len(F_); real = torch.zeros(e.shape[1], dtype=torch.bool); real[:len(E)] = True; real[f:f + len(E)] = True; fake = ~real; fake[2 * f:] = False; looks.append(float(m.look[real].mean() / m.look[fake].mean()))
            q["friends only"].append(hit(hand_on(A, y, on, 20), y, test))
        for k in ("gcn", "sage", "gat", "friends only"):
            res[k].append(r3(np.mean(q[k])))
        res.setdefault("look at real against made-up", []).append(r3(np.mean(looks)) if looks else None); print(r, {k: res[k][-1] for k in ("gcn", "sage", "gat", "friends only")}, res["look at real against made-up"][-1], flush=True)
    facts["wrong"] = res


def part_alike():
    "a made-up town: do links join people who are alike, or people who differ? 1,000 people, two kinds, weak hints"
    n, res = 1000, {"same kind": [0., .1, .2, .3, .4, .5, .6, .7, .8, .9, 1.], "gcn": [], "sage": [], "none": []}
    for h in res["same kind"]:
        q = collections.defaultdict(list)
        for s in range(5):
            g = np.random.default_rng(s); y = np.repeat([0, 1], n // 2); x = torch.tensor(g.normal(size=(n, 8)) + np.outer(2 * y - 1, np.r_[.6, np.zeros(7)]), dtype=torch.float32); E = []
            for i in range(n):
                for _ in range(4):
                    same = g.random() < h; j = i
                    while j == i:
                        j = int(g.integers(0, n // 2)) + (n // 2) * int(y[i] if same else 1 - y[i])
                    E.append((i, j))
            e = sides(np.array(E), n); Y = torch.tensor(y); on, val, test = deal(Y, s, 50, 200)
            for kind, M in (("gcn", spread(e, n)), ("sage", spread(sides(np.array(E), n, False), n, "mean")), ("none", spread(e, n))):
                m = tuned(kind, x, M, e, Y, on, val, s)
                with torch.no_grad():
                    q[kind].append(hit(m(x, M, e), Y, test))
        for k in ("gcn", "sage", "none"):
            res[k].append(r3(np.mean(q[k])))
        print(h, {k: res[k][-1] for k in ("gcn", "sage", "none")}, flush=True)
    facts["alike"] = res


def part_far():
    "news through a bottleneck: 2**d leaves hold a letter and a value, the root is asked for one letter. Each round passes on one vector"
    res = {}
    for d in (1, 2, 3, 4, 5):
        n, leaf = 2 ** (d + 1) - 1, 2 ** d; first = leaf - 1; E = np.array([(i, (i - 1) // 2) for i in range(1, n)]); e = sides(E, n, False); A = torch.zeros(n, n); A[e[0], e[1]] = 1.; A = A / A.sum(1, keepdim=True)
        q = []
        for s in range(3):
            torch.manual_seed(s); h = 32; into = nn.Linear(2 * leaf + leaf, h); f, k = nn.ModuleList([nn.Linear(h, h) for _ in range(d + 1)]), nn.ModuleList([nn.Linear(h, h, bias=False) for _ in range(d + 1)]); norm = nn.ModuleList([nn.LayerNorm(h) for _ in range(d + 1)]); end = nn.Linear(h, leaf)
            pr = [*into.parameters(), *f.parameters(), *k.parameters(), *norm.parameters(), *end.parameters()]; opt = torch.optim.Adam(pr, 2e-3); g = torch.Generator().manual_seed(s + 1)
            def batch(b):
                letter, value = torch.rand(b, leaf, generator=g).argsort(1), torch.randint(leaf, (b, leaf), generator=g); ask = torch.randint(leaf, (b,), generator=g); x = torch.zeros(b, n, 3 * leaf)
                x[torch.arange(b)[:, None], first + torch.arange(leaf)[None], letter] = 1; x[torch.arange(b)[:, None], first + torch.arange(leaf)[None], leaf + value] = 1; x[torch.arange(b), 0, 2 * leaf + ask] = 1
                return x, value[torch.arange(b), (letter == ask[:, None]).float().argmax(1)]
            def go(x):
                z = into(x)
                for a_, b_, c_ in zip(f, k, norm):
                    z = z + Fn.relu(c_(a_(z) + b_(A @ z)))
                return end(z[:, 0])
            for i in range(5000):
                for o in opt.param_groups:
                    o["lr"] = 2e-3 * min(1, (i + 1) / 100) * (.5 + .5 * math.cos(math.pi * i / 5000))
                x, v = batch(64); l = Fn.cross_entropy(go(x), v); opt.zero_grad(); l.backward(); nn.utils.clip_grad_norm_(pr, 1.); opt.step()
            with torch.no_grad():
                x, v = batch(2000); q.append(float((go(x).argmax(1) == v).float().mean()))
        res[str(d)] = {**many(q), "guessing": r3(1 / leaf), "leaves": leaf}; print(d, res[str(d)], flush=True)
    facts["far"] = res


# ---------------------------------------------------------------- sampling, look-alikes, leaks
def part_sample():
    "a denser graph: each post is linked to the 15 posts with the most similar words. How many posts does one answer need, and what if you ask only a few?"
    from sklearn.neighbors import NearestNeighbors
    x, y, _ = posts_graph(); n = len(y); I = NearestNeighbors(n_neighbors=16).fit(x.numpy()).kneighbors(x.numpy(), return_distance=False)[:, 1:]; E = np.array(sorted({(min(i, j), max(i, j)) for i in range(n) for j in I[i]})); nb = [[] for _ in range(n)]
    for a, b in E:
        nb[a].append(int(b)); nb[b].append(int(a))
    nb = [np.array(v) for v in nb]; res = {"links": len(E), "mean friends": r3(np.mean([len(v) for v in nb])), "most friends": max(len(v) for v in nb), "needed": {}, "right": {}}; g = np.random.default_rng(0)
    for name, few in (("all", None), ("ten each", 10), ("five each", 5)):
        out = []
        for rounds in (1, 2, 3):
            c = []
            for i in g.choice(n, 300, replace=False):
                have = {int(i)}; edge = [int(i)]
                for _ in range(rounds):
                    new = set()
                    for j in edge:
                        v = nb[j]; new |= set((v if few is None or len(v) <= few else g.choice(v, few, replace=False)).tolist())
                    edge = list(new - have); have |= new
                c.append(len(have))
            out.append(r3(np.mean(c)))
        res["needed"][name] = out; print(name, out, flush=True)
    for name, few in (("nobody", 0), ("one", 1), ("three", 3), ("ten", 10), ("all", None)):
        q, t = [], time.time()
        for s in range(3):
            on, val, test = deal(y, s); torch.manual_seed(s); m = Friends(128, 64, 20, "sage", 2, .5); opt = torch.optim.Adam(m.parameters(), .01, weight_decay=5e-4); r = np.random.default_rng(s); full = spread(torch.tensor(np.concatenate([np.stack([np.full(len(v), i), v]) for i, v in enumerate(nb)], 1)), n, "mean"); none = torch.sparse_coo_tensor(torch.zeros(2, 0, dtype=torch.long), torch.zeros(0), (n, n)).coalesce()
            def pick():
                if few is None:
                    return full
                if few == 0:
                    return none
                return spread(torch.tensor(np.concatenate([np.stack([np.full(few, i), r.choice(v, few)]) for i, v in enumerate(nb)], 1)), n, "mean")
            for i in range(150):
                if i % 10 == 0 or few is None:
                    M = pick()
                m.train(); l = Fn.cross_entropy(m(x, M)[on], y[on]); opt.zero_grad(); l.backward(); opt.step()
            m.eval()
            with torch.no_grad():
                q.append(hit(m(x, full if few != 0 else none), y, test))
        res["right"][name] = {**many(q), "seconds": r3((time.time() - t) / 3)}; print(name, res["right"][name], flush=True)
    facts["sample"] = res


def refine(G, rounds=None, start=None):
    "colour refinement: everybody's new colour is their own colour and the bag of their neighbours' colours"
    c = {v: (start[v] if start else 0) for v in G}
    for _ in range(rounds or len(G)):
        c = {v: hash((c[v], tuple(sorted(c[u] for u in G[v])))) for v in G}
    return tuple(sorted(c.values()))


def part_same():
    "all graphs with up to seven nodes: which can no network of this kind ever tell apart?"
    import networkx as nx
    from networkx.generators.atlas import graph_atlas_g
    A = graph_atlas_g(); res = {"by size": {}}
    for n in (4, 5, 6, 7):
        L = [G for G in A if len(G) == n]; b = collections.defaultdict(list)
        for G in L:
            b[refine(G)].append(G)
        stuck = [v for v in b.values() if len(v) > 1]; far = 0
        for v in stuck:                                      # does it help to tell everybody how far they are from each other?
            keys = {tuple(sorted(tuple(sorted(d.values())) + (len(d),) for _, d in nx.all_pairs_shortest_path_length(G))) for G in v}; far += len(v) - len(keys)
        res["by size"][str(n)] = {"graphs": len(L), "pairs": len(L) * (len(L) - 1) // 2, "groups that look alike": len(stuck), "pairs that look alike": sum(len(v) * (len(v) - 1) // 2 for v in stuck), "still alike with distances": far}; print(n, res["by size"][str(n)], flush=True)
        if n == 6:
            res["the first pairs"] = [[[list(q) for q in G.edges()] for G in v] for v in stuck][:3]
    # a network with random weights on the hexagon and on two triangles, and three ways of putting neighbours together
    H, T = [(i, (i + 1) % 6) for i in range(6)], [(0, 1), (1, 2), (2, 0), (3, 4), (4, 5), (5, 3)]; torch.manual_seed(0); m = Friends(1, 32, 8, "sage", 4, 0.).eval()
    with torch.no_grad():
        a, b = (m(torch.ones(6, 1), spread(sides(np.array(E), 6, False), 6, "sum")).sum(0) for E in (H, T)); res["hexagon against two triangles, largest difference"] = float((a - b).abs().max())
    facts["same"] = res; print(res["hexagon against two triangles, largest difference"])


def part_leak():
    "which posts answer each other? Once with the answers that are asked for left in the graph, once honestly without them"
    from sklearn.metrics import roc_auc_score
    x, y, E = posts_graph(); n = len(y); res = {}
    for name in ("words only", "left in", "taken out"):
        q = []
        for s in range(3):
            g = np.random.default_rng(s); p = g.permutation(len(E)); te, tr = E[p[:1500]], E[p[1500:]]; have = {tuple(v) for v in E.tolist()}; by = [np.where(y.numpy() == c)[0] for c in range(20)]
            def no(k, r):                                    # pairs from the same group that don't answer each other
                out = []
                while len(out) < k:
                    a, b = r.choice(by[int(r.integers(20))], 2, replace=False); a, b = int(min(a, b)), int(max(a, b))
                    if (a, b) not in have:
                        out.append((a, b))
                return np.array(out)
            Z = no(1500, np.random.default_rng(99)); graph = E if name == "left in" else tr; M = spread(sides(graph, n, False), n, "mean"); torch.manual_seed(s); m = Friends(128, 64, 32, "none" if name == "words only" else "sage", 2, .2); opt = torch.optim.Adam(m.parameters(), .005); r = np.random.default_rng(s + 5)
            for i in range(200):
                m.train(); j = r.choice(len(tr), 4000); pos, neg = tr[j], no(1000, r)
                if name == "taken out":                      # the asked-for links are hidden while learning as well
                    M = spread(sides(np.delete(tr, np.unique(j), 0), n, False), n, "mean")
                z = m(x, M); f = lambda q_: (z[q_[:, 0]] * z[q_[:, 1]]).sum(1); l = Fn.softplus(-f(pos)).mean() + Fn.softplus(f(neg)).mean(); opt.zero_grad(); l.backward(); opt.step()
            m.eval()
            with torch.no_grad():
                a = m(x, spread(sides(graph, n, False), n, "mean")); f = lambda q_: (a[q_[:, 0]] * a[q_[:, 1]]).sum(1).numpy(); shown = roc_auc_score(np.r_[np.ones(1500), np.zeros(1500)], np.r_[f(te), f(Z)])
                a = m(x, spread(sides(tr, n, False), n, "mean")); real = roc_auc_score(np.r_[np.ones(1500), np.zeros(1500)], np.r_[f(te), f(Z)])
            q.append((shown, real))
        res[name] = {"as reported": r3(np.mean([v[0] for v in q])), "in real use": r3(np.mean([v[1] for v in q]))}; print(name, res[name], flush=True)
    # naming the group: labelled posts from the same conversations, or only from other ones
    c = groups(E, n); e = sides(E, n); B = spread(e, n); a, b = [], []
    for s in range(5):
        g = np.random.default_rng(s); isl = g.permutation(c.max() + 1); test = np.isin(c, isl[:len(isl) // 5]); t = torch.tensor(np.where(test)[0]); q = smooth(B, x, 2)
        on = deal(y, s, 30, where=np.where(~test)[0])[0]; b.append((hit(straight(x, y, on), y, t), hit(straight(q, y, on), y, t)))
        on = deal(y, s, 30)[0]; rest = torch.tensor(np.setdiff1d(t.numpy(), on.numpy())); a.append((hit(straight(x, y, on), y, rest), hit(straight(q, y, on), y, rest)))
    res["conversations"] = {"labels from anywhere": dict(zip(("words", "words and friends"), (r3(v) for v in np.mean(a, 0)))), "labels only from other conversations": dict(zip(("words", "words and friends"), (r3(v) for v in np.mean(b, 0))))}; print(res["conversations"]); facts["leak"] = res


# ---------------------------------------------------------------- molecules
# (longest chain, side groups as (place, size)), boiling point in degrees Celsius at ordinary pressure
ALKANES = [("methane", 1, [], -161.5), ("ethane", 2, [], -88.6), ("propane", 3, [], -42.1), ("butane", 4, [], -.5), ("2-methylpropane", 3, [(2, 1)], -11.7), ("pentane", 5, [], 36.1), ("2-methylbutane", 4, [(2, 1)], 27.8), ("2,2-dimethylpropane", 3, [(2, 1), (2, 1)], 9.5),
           ("hexane", 6, [], 68.7), ("2-methylpentane", 5, [(2, 1)], 60.3), ("3-methylpentane", 5, [(3, 1)], 63.3), ("2,2-dimethylbutane", 4, [(2, 1), (2, 1)], 49.7), ("2,3-dimethylbutane", 4, [(2, 1), (3, 1)], 58.),
           ("heptane", 7, [], 98.4), ("2-methylhexane", 6, [(2, 1)], 90.), ("3-methylhexane", 6, [(3, 1)], 91.9), ("3-ethylpentane", 5, [(3, 2)], 93.5), ("2,2-dimethylpentane", 5, [(2, 1), (2, 1)], 79.2), ("2,3-dimethylpentane", 5, [(2, 1), (3, 1)], 89.8), ("2,4-dimethylpentane", 5, [(2, 1), (4, 1)], 80.5), ("3,3-dimethylpentane", 5, [(3, 1), (3, 1)], 86.1), ("2,2,3-trimethylbutane", 4, [(2, 1), (2, 1), (3, 1)], 80.9),
           ("octane", 8, [], 125.7), ("2-methylheptane", 7, [(2, 1)], 117.6), ("3-methylheptane", 7, [(3, 1)], 118.9), ("4-methylheptane", 7, [(4, 1)], 117.7), ("3-ethylhexane", 6, [(3, 2)], 118.5), ("2,2-dimethylhexane", 6, [(2, 1), (2, 1)], 106.8), ("2,3-dimethylhexane", 6, [(2, 1), (3, 1)], 115.6), ("2,4-dimethylhexane", 6, [(2, 1), (4, 1)], 109.4), ("2,5-dimethylhexane", 6, [(2, 1), (5, 1)], 109.1), ("3,3-dimethylhexane", 6, [(3, 1), (3, 1)], 112.), ("3,4-dimethylhexane", 6, [(3, 1), (4, 1)], 117.7),
           ("3-ethyl-2-methylpentane", 5, [(3, 2), (2, 1)], 115.6), ("3-ethyl-3-methylpentane", 5, [(3, 2), (3, 1)], 118.3), ("2,2,3-trimethylpentane", 5, [(2, 1), (2, 1), (3, 1)], 109.8), ("2,2,4-trimethylpentane", 5, [(2, 1), (2, 1), (4, 1)], 99.2), ("2,3,3-trimethylpentane", 5, [(2, 1), (3, 1), (3, 1)], 114.8), ("2,3,4-trimethylpentane", 5, [(2, 1), (3, 1), (4, 1)], 113.5)]


def carbon(chain, extra):
    E, n = [(i, i + 1) for i in range(chain - 1)], chain
    for at, size_ in extra:
        last = at - 1
        for _ in range(size_):
            E.append((last, n)); last = n; n += 1
    return n, E


def wiener(n, E):
    D = np.full((n, n), 99); D[np.arange(n), np.arange(n)] = 0
    for a, b in E:
        D[a, b] = D[b, a] = 1
    for k in range(n):
        D = np.minimum(D, D[:, k:k + 1] + D[k:k + 1])
    return int(D.sum() // 2), int((D == 3).sum() // 2)


def part_molecules():
    M = [(name, *carbon(c, x), t) for name, c, x, t in ALKANES]; y = np.array([m[3] for m in M]); n = np.array([m[1] for m in M]); W = np.array([wiener(m[1], m[2]) for m in M]); res = {"molecules": len(M)}
    def fold(f):
        "each molecule in turn is left out"
        return float(np.mean([abs(f([j for j in range(len(M)) if j != i], i) - y[i]) for i in range(3, len(M))]))
    lin = lambda Z: lambda tr, i: float(Z[i] @ np.linalg.lstsq(Z[tr], y[tr], rcond=None)[0]); one = np.ones(len(M))
    res["always the mean"] = r3(fold(lambda tr, i: y[tr].mean())); res["number of carbons"] = r3(fold(lin(np.stack([one, n, np.sqrt(n)], 1)))); res["carbons and the sum of distances"] = r3(fold(lin(np.stack([one, n, np.sqrt(n), W[:, 0] / n ** 2, W[:, 1]], 1)))); print(res, flush=True)
    N = int(n.sum()); at = np.cumsum(np.r_[0, n]); big_ = np.concatenate([np.array(m[2]).reshape(-1, 2) + a for m, a in zip(M, at)]).astype(int); e = sides(big_, N, False); S = spread(e, N, "sum"); who = torch.tensor(np.repeat(np.arange(len(M)), n)); Yt = torch.tensor((y - y.mean()) / y.std(), dtype=torch.float32)
    def net(how, tr, i, seeds=2):
        out = []
        for s in range(seeds):
            torch.manual_seed(s); f = nn.ModuleList([nn.Sequential(nn.Linear(16, 32), nn.SiLU(), nn.Linear(32, 16)) for _ in range(3)]); end = nn.Sequential(nn.Linear(16, 16), nn.SiLU(), nn.Linear(16, 1)); start = nn.Parameter(torch.ones(1, 16)); pr = [*f.parameters(), *end.parameters(), start]; opt = torch.optim.AdamW(pr, .005, weight_decay=1e-3); T_ = torch.tensor(tr)
            def go():
                z = start.expand(N, -1)
                for q in f:
                    z = z + q(torch.sparse.mm(S, z))
                g = torch.zeros(len(M), 1).index_add(0, who, end(z)); return (g[:, 0] / (1 if how == "sum" else torch.tensor(n, dtype=torch.float32))) * (.2 if how == "sum" else 1)
            for k in range(600):
                for o in opt.param_groups:
                    o["lr"] = .005 * (.5 + .5 * math.cos(math.pi * k / 600))
                l = ((go()[T_] - Yt[T_]) ** 2).mean(); opt.zero_grad(); l.backward(); opt.step()
            with torch.no_grad():
                out.append(float(go()[i]) * y.std() + y.mean())
        return np.array(out)
    for how in ("sum", "mean"):
        P = [net(how, [j for j in range(len(M)) if j != i], i) for i in range(3, len(M))]; res[f"network, {how} over the atoms"] = r3(np.mean([abs(p - y[i]).mean() for i, p in enumerate(P, 3)])); print(how, res[f"network, {how} over the atoms"], flush=True)
        if how == "sum":
            guess = [None] * 3 + [round(float(p.mean()), 1) for p in P]
    rows = []
    for (name, k, E, t), g, w in zip(M, guess, W):
        rows.append({"name": name, "n": k, "edges": [list(q) for q in E], "boils": t, "guess": g, "distances": int(w[0])})
    nets["molecules"] = rows; facts["molecules"] = res


# ---------------------------------------------------------------- who likes what (made up, so that the truth is known)
def part_taste():
    P, Q, k = 800, 300, 6; res = {"people": P, "films": Q}; T = collections.defaultdict(list)
    for s in range(3):
        g = np.random.default_rng(s); a, b = g.dirichlet(np.full(k, .25), P), g.dirichlet(np.full(k, .25), Q); fame = np.exp(g.normal(size=Q) * .8); like = (a @ b.T) * fame; like /= like.sum(1, keepdims=True); m = np.minimum(60, np.maximum(4, np.round(np.exp(g.normal(2.3, .7, P))).astype(int))); seen = np.zeros((P, Q)); hid = []
        for i in range(P):
            c = g.choice(Q, m[i], replace=False, p=like[i]); hid.append(c[:2]); seen[i, c[2:]] = 1
        def score(R):
            R = np.where(seen > 0, -1e9, R); top = np.argsort(-R, 1)[:, :10]; h = np.array([len(set(top[i]) & set(hid[i])) / 2 for i in range(P)]); few = m - 2 <= 5; return h.mean(), h[few].mean(), h[~few].mean()
        T["the most watched"].append(score(np.tile(seen.sum(0), (P, 1)))); u = seen / np.maximum(1e-9, np.linalg.norm(seen, axis=0)); T["people who liked this"].append(score(seen @ (u.T @ u))); T["the truth itself"].append(score(like))
        I = np.array(np.nonzero(seen)); D = torch.tensor(seen, dtype=torch.float32); du, dv = D.sum(1).clamp_min(1), D.sum(0).clamp_min(1); N = D / (du[:, None] * dv[None]).sqrt()
        for name, L in (("two lists of numbers", 0), ("... passed along the links", 2)):
            best = None
            for wd in (1e-4, 1e-3, 1e-2):
                torch.manual_seed(s); U, V = nn.Parameter(torch.randn(P, 24) * .1), nn.Parameter(torch.randn(Q, 24) * .1); opt = torch.optim.Adam([U, V], .01); r = np.random.default_rng(s + 1); inner = r.random(I.shape[1]) < .1; tr = I[:, ~inner]; Dt = torch.zeros(P, Q); Dt[tr[0], tr[1]] = 1; Nt = Dt / (Dt.sum(1).clamp_min(1)[:, None] * Dt.sum(0).clamp_min(1)[None]).sqrt()
                def go(N_):
                    a_, b_ = [U], [V]
                    for _ in range(L):
                        a_.append(N_ @ b_[-1]); b_.append(N_.T @ a_[-2])
                    return sum(a_) / len(a_), sum(b_) / len(b_)
                for i in range(1200):
                    j = r.integers(0, tr.shape[1], 1024); w = torch.tensor(tr[0][j]); p = torch.tensor(tr[1][j]); q = torch.tensor(r.integers(0, Q, 1024)); a_, b_ = go(Nt); l = Fn.softplus((a_[w] * (b_[q] - b_[p])).sum(1)).mean() + wd * (U[w] ** 2 + V[p] ** 2 + V[q] ** 2).sum(1).mean(); opt.zero_grad(); l.backward(); opt.step()
                with torch.no_grad():
                    a_, b_ = go(Nt); R = (a_ @ b_.T).numpy(); S_ = np.where(Dt.numpy() > 0, -1e9, R); top = np.argsort(-S_, 1)[:, :10]; v = I[:, inner]; ok = np.mean([v[1, i] in top[v[0, i]] for i in range(v.shape[1])])
                if best is None or ok > best[0]:
                    best = (ok, score(R))
            T[name].append(best[1])
        print(s, {k_: r3(v[-1][0]) for k_, v in T.items()}, flush=True)
    res["found"] = {k_: dict(zip(("all", "knows few", "knows many"), (r3(q) for q in np.mean(v, 0)))) for k_, v in T.items()}; print(res["found"]); facts["taste"] = res


if __name__ == "__main__":
    run({k[5:]: f for k, f in list(globals().items()) if k.startswith("part_") and f.__module__ == "__main__"})
