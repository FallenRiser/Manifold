"""Numbers for the second pass over the deep learning tracks (docs/deep-learning-plan.md, part 9).

    python scripts/more_cases.py spelling topics       # run these parts; each writes src/data/more/<part>.json
    python scripts/more_cases.py --check spelling      # run and compare with what is stored

Processor only, one thread, each part in a minute or two.
"""
import json
import os
import sys
import time
from collections import Counter
from pathlib import Path

for k in ("OMP_NUM_THREADS", "OPENBLAS_NUM_THREADS", "MKL_NUM_THREADS"):
    os.environ.setdefault(k, "1")
os.environ["CUDA_VISIBLE_DEVICES"] = ""
import numpy as np

ROOT = Path(__file__).resolve().parent.parent
DIR = ROOT / "src" / "data" / "more"
sys.path.insert(0, str(ROOT / "scripts"))
r2 = lambda v: round(float(v), 2)
r3 = lambda v: round(float(v), 3)
r4 = lambda v: float("%.4g" % float(v))


def torch1():
    import torch
    torch.set_num_threads(1)
    return torch, torch.nn, torch.nn.functional


# ================================================================ text
def lev(a, b):
    "the table, row by row"
    p = list(range(len(b) + 1))
    for i, x in enumerate(a, 1):
        q = [i]
        for j, y in enumerate(b, 1):
            q.append(min(p[j] + 1, q[-1] + 1, p[j - 1] + (x != y)))
        p = q
    return p[-1]


ABC = "abcdefghijklmnopqrstuvwxyz"


def one_away(w):
    "every string one insertion, deletion or replacement away"
    cut = [(w[:i], w[i:]) for i in range(len(w) + 1)]
    return {a + b[1:] for a, b in cut if b} | {a + c + b[1:] for a, b in cut if b for c in ABC} | {a + c + b for a, b in cut for c in ABC} - {w}


def part_spelling():
    "typing errors put right with nothing but distance and frequency"
    import text_cases as tc
    data, _, _ = tc.posts("all"); n = Counter(w for t in data for w in tc.words(t) if w.isalpha()); V = {w: c for w, c in n.items() if c >= 5 and len(w) > 1}
    g = np.random.default_rng(0); W = [w for w in V if len(w) >= 4]; p = np.array([V[w] for w in W], float); draw = [W[i] for i in g.choice(len(W), 3000, p=p / p.sum())]
    def spoil(w):
        i, c, kind = int(g.integers(len(w))), ABC[g.integers(26)], g.integers(4)
        return [w[:i] + w[i + 1:], w[:i] + c + w[i:], w[:i] + c + w[i + 1:], w[:i] + w[i + 1:i + 2] + w[i] + w[i + 2:]][kind]
    rows, ex = [], []
    for w in draw:
        t = spoil(w)
        if t == w: continue
        near = one_away(t) & V.keys(); known = t in V
        if not near and not known:
            near = {b for a in one_away(t) for b in one_away(a) if b in V}
        rows.append((len(w), known, w in near, len(near), bool(near) and max(near, key=lambda q: V[q]) == w, bool(near) and sorted(near)[0] == w))
    R = np.array(rows, float); res = {"posts": len(data), "vocabulary": len(V), "typos": len(R), "looks like a word": r3(R[:, 1].mean()), "rows": []}
    un = R[R[:, 1] == 0]
    for lo, hi in ((4, 5), (6, 7), (8, 30)):
        q = un[(un[:, 0] >= lo) & (un[:, 0] <= hi)]; res["rows"].append({"letters": [lo, hi], "typos": len(q), "candidates": r2(q[:, 3].mean()), "most frequent": r3(q[:, 4].mean()), "first in the alphabet": r3(q[:, 5].mean())})
        print(res["rows"][-1])
    res["all"] = [r3(un[:, 4].mean()), r3(un[:, 5].mean())]; print(res["all"], res["looks like a word"])
    real = [(c, w, max(one_away(w) & V.keys(), key=lambda q: V[q])) for w, c in n.items() if 3 <= c <= 60 and len(w) >= 7 and one_away(w) & V.keys()]
    real = [(c, w, b) for c, w, b in sorted(real, reverse=True) if V[b] > 40 * c and not (b + "s" == w or w + "s" == b or w.startswith(b) or b.startswith(w))]; print(real[:60])
    res["counts"] = {w: V[w] for w in ("form", "from", "for", "farm", "firm", "forum") if w in V}; print(res["counts"])
    return res


HIDE = {"geb", "cadre", "dsl", "jxp", "pitt"}                        # one person's address: counted, but never shown


def part_topics():
    "topics without labels: parts that add up"
    import text_cases as tc
    from sklearn.cluster import KMeans
    from sklearn.decomposition import NMF, LatentDirichletAllocation
    from sklearn.feature_extraction.text import CountVectorizer, TfidfVectorizer
    from sklearn.metrics import normalized_mutual_info_score as nmi
    data, y, names = tc.posts("train"); keep = [i for i, t in enumerate(data) if len(tc.words(t)) >= 20]; data, y = [data[i] for i in keep], y[keep]
    kw = dict(token_pattern=r"[a-z]{3,}", stop_words="english", min_df=20, max_df=.2, max_features=6000); tf = TfidfVectorizer(sublinear_tf=True, **kw); X = tf.fit_transform(data); words = tf.get_feature_names_out()
    res = {"posts": len(data), "words": X.shape[1], "groups": list(names), "k": {}}
    for k in (5, 10, 20):
        m = NMF(k, init="nndsvd", max_iter=300, random_state=0); W = m.fit_transform(X); H = m.components_; P = W / np.maximum(W.sum(1, keepdims=True), 1e-9); top = [[words[i] for i in np.argsort(-h)[:20] if words[i] not in HIDE][:12] for h in H]
        share = np.array([[P[y == g, t].mean() for g in range(20)] for t in range(k)]); res["k"][str(k)] = {"top": top, "share": [[r3(v) for v in r] for r in share], "nmi": r3(nmi(y, W.argmax(1))), "mixed": r3((P.max(1) < .5).mean()), "main": np.bincount(W.argmax(1), minlength=k).tolist()}
        print(k, res["k"][str(k)]["nmi"], res["k"][str(k)]["mixed"]); [print("  ", t[:9]) for t in top]
    res["k-means"] = r3(np.mean([nmi(y, KMeans(20, n_init=1, random_state=s).fit_predict(X)) for s in range(3)]))
    c = CountVectorizer(**kw).fit(data); L = LatentDirichletAllocation(20, learning_method="online", max_iter=6, random_state=0, batch_size=512).fit(c.transform(data)); res["lda"] = r3(nmi(y, L.transform(c.transform(data)).argmax(1))); print("k-means", res["k-means"], "lda", res["lda"])
    w2 = c.get_feature_names_out(); [print("  lda", [w2[i] for i in np.argsort(-h)[:8]]) for h in L.components_[:6]]
    return res


def part_pieces():
    "a vector for a word the table doesn't hold, put together from its letters in threes, fours and fives"
    import text_vectors as tv
    from sklearn.feature_extraction.text import CountVectorizer
    from sklearn.linear_model import Ridge
    T, vocab, ix, flat, n = tv.corpus(); print(len(vocab), "words"); W = tv.squeeze(tv.ppmi(tv.table(flat, 5)), 100); V = np.array(vocab); long = np.array([len(w) >= 4 and w.isalpha() for w in V])
    g = np.random.default_rng(0); idx = np.flatnonzero(long); g.shuffle(idx); test, train = idx[:1500], np.setdiff1d(np.arange(len(V)), idx[:1500])
    cv = CountVectorizer(analyzer=lambda w: [f"<{w}>"[i:i + k] for k in (3, 4, 5) for i in range(len(w) + 3 - k)], min_df=3).fit(V[train]); A = cv.transform(V[train]); B = cv.transform(V[test]); res = {"words": len(V), "held out": len(test), "pieces": A.shape[1]}
    best = None
    for a in (1, 3, 10, 30):
        m = Ridge(alpha=a, solver="sparse_cg", max_iter=300).fit(A, W[train]); P = m.predict(B); P /= np.linalg.norm(P, axis=1, keepdims=True); rank = ((P @ W.T) > (P * W[test]).sum(1)[:, None]).sum(1); s = (rank < 10).mean(); print(a, "true vector among the ten nearest:", r3(s), "among 100:", r3((rank < 100).mean()), "median rank", np.median(rank))
        if best is None or s > best[0]: best = (s, a, m, rank, P)
    s, a, m, rank, P = best; res.update({"top 10": r3(s), "top 100": r3((rank < 100).mean()), "middle rank": int(np.median(rank)), "chance": r4(10 / len(V))})
    stem = np.array([any(V[t].startswith(w[:max(4, len(w) - 3)]) for t in train if len(V[t]) >= 4) if len(w) > 4 else False for w in V[test]]); res["with a relative"] = [r3((rank[stem] < 10).mean()), int(stem.sum())]; res["without"] = [r3((rank[~stem] < 10).mean()), int((~stem).sum())]; print(res)
    new = ["unprintable", "motorcycling", "hockeyish", "encryptable", "reinstalling", "godlessness", "spacecrafty", "rebooting", "windshields", "zebra", "pizza"]; res["new"] = {}
    for w in new:
        v = m.predict(cv.transform([w]))[0]; v /= np.linalg.norm(v); near = [V[i] for i in np.argsort(-(W @ v))[:6] if V[i] != w]; res["new"][w] = {"in the table": w in ix, "near": near[:5], "pieces known": int(cv.transform([w]).sum())}; print(w, w in ix, near[:5])
    return res


# ================================================================ recurrent networks
def part_lengths():
    "sequences of different lengths in one batch: where do you read the memory, and what do the empty places do?"
    torch, nn, F = torch1(); import text_cases as tc
    V, H = 9, 32                                                       # symbols 1 to 8, 0 is the empty place
    def deal(n, g, lo=2, hi=24):
        L = g.integers(lo, hi + 1, n); X = np.zeros((n, hi), int); y = np.empty(n, int)
        for i, l in enumerate(L):
            X[i, :l] = g.integers(1, V, l); y[i] = X[i, max(0, l - 3)] - 1               # the answer: the third symbol from the end
        return torch.tensor(X), torch.tensor(L), torch.tensor(y)
    class Net(nn.Module):
        def __init__(s): super().__init__(); s.e, s.r, s.o = nn.Embedding(V, 16), nn.GRU(16, H, batch_first=True), nn.Linear(H, 8)
        def forward(s, X, L, way):
            h, _ = s.r(s.e(X))
            if way.startswith("the average"): return s.o(h.mean(1))
            return s.o(h[torch.arange(len(X)), (L - 1) if way == "its own last step" else X.shape[1] - 1])
    # trained in batches of similar length, as everybody does to save time: hardly any empty places. Used beside longer and longer neighbours
    more = [0, 5, 20, 50, 100, 200]; res = {"more": more, "ways": {}}; T = deal(2000, np.random.default_rng(99))
    for way in ("the last column", "the last column, trained without a single empty place", "the average of all columns", "its own last step"):
        A = []
        for s in range(3):
            torch.manual_seed(s); g = np.random.default_rng(s); m = Net(); o = torch.optim.Adam(m.parameters(), 4e-3)
            for i in range(900):
                a = int(g.integers(2, 22)); X, L, y = deal(64, g, a, a + (0 if "without" in way else 3)); k = int(L.max()); l = F.cross_entropy(m(X[:, :k], L, way), y); o.zero_grad(); l.backward(); nn.utils.clip_grad_norm_(m.parameters(), 1); o.step()
            with torch.no_grad():
                X, L, y = T; r = []
                for k in more:
                    ok = 0
                    for l in range(2, 25): q = L == l; Z = torch.cat([X[q][:, :l], torch.zeros(int(q.sum()), k, dtype=torch.long)], 1); ok += (m(Z, L[q], way).argmax(1) == y[q]).sum().item()
                    r.append(ok / len(X))
                A.append(r)
        res["ways"][way] = {"right": [r3(v) for v in np.mean(A, 0)], "worst start": [r3(v) for v in np.min(A, 0)]}; print(way, res["ways"][way], flush=True)
    data, _, _ = tc.posts("train"); L = np.array([min(len(tc.words(d)), 500) for d in data]); L = L[L > 0]; g = np.random.default_rng(0); B = 32
    empty = lambda q: r3(1 - sum(b.sum() for b in q) / sum(len(b) * b.max() for b in q)); cut = lambda a: [a[i:i + B] for i in range(0, len(a) - B + 1, B)]
    mix = g.permutation(L); pool = np.concatenate([np.sort(mix[i:i + 50 * B]) for i in range(0, len(mix), 50 * B)])
    res["empty places"] = {"mixed": empty(cut(mix)), "sorted in heaps of 1,600": empty(cut(pool)), "all sorted": empty(cut(np.sort(L)))}; res["posts"] = len(L); res["length"] = [int(np.quantile(L, q)) for q in (.1, .5, .9)]; print(res["empty places"], res["length"])
    return res


def viterbi(E, A, p):
    "the best path: chances E[t, state], change A[from, to], start p"
    S = np.log(np.maximum(p * E[0], 1e-300)); back = []
    for e in E[1:]:
        Q = S[:, None] + np.log(np.maximum(A, 1e-300)); back.append(Q.argmax(0)); S = Q.max(0) + np.log(np.maximum(e, 1e-300))
    z = [int(S.argmax())]
    for b in back[::-1]: z.append(int(b[z[-1]]))
    return z[::-1]


def each(E, A, p):
    "how likely is each state at each step, knowing everything (forward and backward)"
    f = [p * E[0] / (p * E[0]).sum()]
    for e in E[1:]: v = (f[-1] @ A) * e; f.append(v / v.sum())
    b = [np.ones(len(p))]
    for e in E[:0:-1]: v = A @ (e * b[0]); b.insert(0, v / v.sum())
    q = np.array(f) * np.array(b); return q / q.sum(1, keepdims=True)


def part_bestpath():
    "asleep, awake, out: guessed from a noisy sensor. One step at a time, everything together, and the best whole path"
    A = np.array([[.90, .10, 0], [.06, .82, .12], [0, .10, .90]]); E = np.array([[.70, .20, .10], [.25, .50, .25], [.10, .25, .65]]); p = np.array([.6, .4, 0])      # nobody goes out in their sleep
    hit, bad, n = Counter(), Counter(), 0
    for s in range(200):
        g = np.random.default_rng(s); z = [g.choice(3, p=p)]
        for _ in range(199): z.append(g.choice(3, p=A[z[-1]]))
        z = np.array(z); o = np.array([g.choice(3, p=E[k]) for k in z]); L = E[:, o].T; ways = {"the sensor alone": L.argmax(1), "each step, knowing all": each(L, A, p).argmax(1), "the best path": np.array(viterbi(L, A, p))}
        for k, v in ways.items(): hit[k] += (v == z).sum(); bad[k] += (A[v[:-1], v[1:]] == 0).sum()
        n += len(z)
    res = {"change": A.tolist(), "sensor": E.tolist(), "start": p.tolist(), "steps": n, "right": {k: r3(v / n) for k, v in hit.items()}, "impossible per 200": {k: r2(bad[k] / 200) for k in hit}}; print(res["right"], res["impossible per 200"])
    # is there a chain in which the best answer at every step makes an impossible path?
    for s in range(4000):
        g = np.random.default_rng(s); o = g.integers(0, 3, 5); L = E[:, o].T; a, v = each(L, A, p).argmax(1), viterbi(L, A, p)
        if (A[a[:-1], a[1:]] == 0).any(): res["example"] = {"seen": o.tolist(), "each": a.tolist(), "path": v, "chances": [[r2(q) for q in r] for r in each(L, A, p)]}; break
    print(res.get("example")); return res


def part_timetable():
    "learning which symbols came in which order, without being told when"
    torch, nn, F = torch1(); K, T, H = 5, 40, 48                      # symbols 1 to 5, and 0 for blank
    def deal(n, g):
        X, Y, W = np.zeros((n, T, 6)), [], np.zeros((n, T), int)
        for i in range(n):
            m = int(g.integers(2, 6)); d = g.integers(3, 7, m); gap = g.integers(1, 4, m + 1); at = 0; y = []
            for k in range(m):
                at += gap[k]; c = int(g.integers(1, K + 1)); y.append(c); X[i, at:at + d[k], c] = 1; W[i, at:at + d[k]] = c; at += d[k]
            Y.append(y)
        return torch.tensor(X + g.normal(0, .45, X.shape), dtype=torch.float32), Y, torch.tensor(W)
    def collapse(z): return [int(c) for c, b in zip(z, [0] + list(z[:-1])) if c and c != b]
    def merged(y): return y
    def wrong(P, Y): return sum(lev(collapse(z), y) for z, y in zip(P, Y)) / sum(map(len, Y))
    class Net(nn.Module):
        def __init__(s): super().__init__(); s.r, s.o = nn.GRU(6, H, batch_first=True, bidirectional=True), nn.Linear(2 * H, K + 1)
        def forward(s, X): return s.o(s.r(X)[0])
    Xt, Yt, Wt = deal(1000, np.random.default_rng(77)); res = {"steps": T, "ways": {}}
    for way in ("told when", "a guess: equal shares", "only the order"):
        S = []
        for s in range(3):
            torch.manual_seed(s); g = np.random.default_rng(s); m = Net(); o = torch.optim.Adam(m.parameters(), 5e-3); D = deal(1500, g)
            for i in range(900):
                b = g.integers(0, 1500, 32); X, W = D[0][b], D[2][b]; Y = [D[1][j] for j in b]; q = m(X)
                if way == "told when": l = F.cross_entropy(q.reshape(-1, K + 1), W.reshape(-1))
                elif way.startswith("a guess"): l = F.cross_entropy(q.reshape(-1, K + 1), torch.tensor(np.array([[y[min(len(y) - 1, t * len(y) // T)] for t in range(T)] for y in Y])).reshape(-1))
                else: l = F.ctc_loss(q.log_softmax(2).transpose(0, 1), torch.tensor([c for y in Y for c in y]), torch.full((32,), T), torch.tensor([len(y) for y in Y]))
                o.zero_grad(); l.backward(); nn.utils.clip_grad_norm_(m.parameters(), 1); o.step()
            with torch.no_grad(): P = m(Xt).argmax(2).numpy(); S.append((wrong(P, Yt), (P > 0).mean()))
            if s == 0:
                with torch.no_grad(): q = m(Xt[:3]).softmax(2).numpy(); res.setdefault("show", {})[way] = [[[r2(v) for v in r] for r in e] for e in q]
        res["ways"][way] = {"wrong": r3(np.mean([a for a, _ in S])), "starts": [r3(a) for a, _ in S], "steps with a symbol": r3(np.mean([b for _, b in S]))}; print(way, res["ways"][way], flush=True)
    res["truth"] = [{"order": Yt[i], "when": Wt[i].tolist()} for i in range(3)]; return res


# ================================================================ attention
def part_copyhead():
    "a piece of nonsense, said twice: who can continue it the second time? One layer of attention, or two"
    torch, nn, F = torch1(); V, T, D, H = 30, 32, 48, 4
    def deal(n, g):
        "some random symbols, then a random stretch, something in between, and the stretch again"
        X = g.integers(0, V, (n, T)); known = np.zeros((n, T), bool)
        for i in range(n):
            k = int(g.integers(6, 13)); a = int(g.integers(0, T - 2 * k + 1)); b = int(g.integers(a + k, T - k + 1)); X[i, b:b + k] = X[i, a:a + k]; known[i, b + 1:b + k] = True
        return torch.tensor(X), torch.tensor(known)
    class Att(nn.Module):
        def __init__(s): super().__init__(); s.q, s.o = nn.Linear(D, 3 * D, bias=False), nn.Linear(D, D, bias=False)
        def forward(s, x):
            B, N, _ = x.shape; q, k, v = s.q(x).view(B, N, 3, H, D // H).permute(2, 0, 3, 1, 4); w = (q @ k.transpose(-1, -2) / (D // H) ** .5).masked_fill(torch.ones(N, N, dtype=torch.bool).triu(1), -1e9).softmax(-1); s.w = w; return s.o((w @ v).transpose(1, 2).reshape(B, N, D))
    class Net(nn.Module):
        def __init__(s, L): super().__init__(); s.e, s.p, s.a, s.u = nn.Embedding(V, D), nn.Embedding(T, D), nn.ModuleList(Att() for _ in range(L)), nn.Linear(D, V, bias=False)
        def forward(s, X):
            x = s.e(X) + s.p(torch.arange(X.shape[1]))
            for a in s.a: x = x + a(x)
            return s.u(x)
    Xt, Kt = deal(500, np.random.default_rng(5)); res = {"layers": {}, "symbols": V, "length": T}
    for L in (1, 2):
        A, curves = [], []
        for s in range(3):
            torch.manual_seed(s); g = np.random.default_rng(s); m = Net(L); o = torch.optim.Adam(m.parameters(), 3e-3); c = []
            for i in range(3001):
                if i % 100 == 0:
                    with torch.no_grad(): ok = (m(Xt)[:, :-1].argmax(-1) == Xt[:, 1:])[Kt[:, 1:]].float().mean().item(); c.append(r3(ok))
                X, K = deal(48, g); K = K[:, 1:]; l = F.cross_entropy(m(X)[:, :-1][K], X[:, 1:][K]); o.zero_grad(); l.backward(); o.step()      # only the second time counts
            A.append(c[-1]); curves.append(c)
            if s == 0:
                w = g.permutation(V)[:7]; line = [int(v) for v in np.r_[g.integers(0, V, 3), w, g.integers(0, V, 3), w]]
                with torch.no_grad(): q = m(torch.tensor([line])).softmax(-1)[0]; att = [[[ [r2(v) for v in r] for r in h] for h in a.w[0]] for a in m.a]
                res["layers"].setdefault(str(L), {})["show"] = {"line": line, "right": [r2(q[i, line[i + 1]]) for i in range(len(line) - 1)], "attention": att}
        res["layers"][str(L)].update({"right": r3(np.mean(A)), "starts": A, "curves": curves}); print(L, "layers", A, [c[::4] for c in curves], flush=True)
    return res


def part_copyjump():
    "the same with every symbol counting in the loss, as in real training: when does the trick appear?"
    torch, nn, F = torch1(); V, T, D, H = 30, 48, 48, 4
    def deal(n, g):
        "some random symbols, then a random stretch, something in between, and the stretch again"
        X = g.integers(0, V, (n, T)); known = np.zeros((n, T), bool)
        for i in range(n):
            k = int(g.integers(8, 17)); a = int(g.integers(0, T - 2 * k + 1)); b = int(g.integers(a + k, T - k + 1)); X[i, b:b + k] = X[i, a:a + k]; known[i, b + 1:b + k] = True
        return torch.tensor(X), torch.tensor(known)
    class Att(nn.Module):
        def __init__(s): super().__init__(); s.q, s.o = nn.Linear(D, 3 * D, bias=False), nn.Linear(D, D, bias=False)
        def forward(s, x):
            B, N, _ = x.shape; q, k, v = s.q(x).view(B, N, 3, H, D // H).permute(2, 0, 3, 1, 4); w = (q @ k.transpose(-1, -2) / (D // H) ** .5).masked_fill(torch.ones(N, N, dtype=torch.bool).triu(1), -1e9).softmax(-1); s.w = w; return s.o((w @ v).transpose(1, 2).reshape(B, N, D))
    class Net(nn.Module):
        def __init__(s, L): super().__init__(); s.e, s.p, s.a, s.u = nn.Embedding(V, D), nn.Embedding(T, D), nn.ModuleList(Att() for _ in range(L)), nn.Linear(D, V, bias=False)
        def forward(s, X):
            x = s.e(X) + s.p(torch.arange(X.shape[1]))
            for a in s.a: x = x + a(x)
            return s.u(x)
    Xt, Kt = deal(500, np.random.default_rng(5)); res = {"layers": {}, "symbols": V, "length": T}
    for L in (2,):
        A, curves = [], []
        for s in range(3):
            torch.manual_seed(s); g = np.random.default_rng(s); m = Net(L); o = torch.optim.Adam(m.parameters(), 3e-3); c = []
            for i in range(6001):
                if i % 100 == 0:
                    with torch.no_grad(): ok = (m(Xt)[:, :-1].argmax(-1) == Xt[:, 1:])[Kt[:, 1:]].float().mean().item(); c.append(r3(ok))
                X, K = deal(48, g); l = F.cross_entropy(m(X)[:, :-1].reshape(-1, V), X[:, 1:].reshape(-1)); o.zero_grad(); l.backward(); o.step()
            A.append(c[-1]); curves.append(c)
        res["layers"].setdefault(str(L), {}).update({"right": r3(np.mean(A)), "starts": A, "curves": curves}); print(L, "layers", A, [c[::4] for c in curves], flush=True)
    return res


def part_sharedkeys():
    "a small transformer that reads forum posts letter by letter: every head with its own keys, groups that share, one for all"
    torch, nn, F = torch1(); import text_cases as tc
    data, _, _ = tc.posts("train"); s = " ".join(" ".join(tc.words(d)) for d in data)[:3_000_000]; abc = sorted(set(s)); ix = {c: i for i, c in enumerate(abc)}; Z = torch.tensor([ix[c] for c in s]); cut = len(Z) * 9 // 10; D, H, C = 64, 8, 64
    class Block(nn.Module):
        def __init__(b, G): super().__init__(); b.G, h = G, D // H; b.q, b.kv, b.o = nn.Linear(D, D, bias=False), nn.Linear(D, 2 * G * h, bias=False), nn.Linear(D, D, bias=False); b.n1, b.n2 = nn.LayerNorm(D), nn.LayerNorm(D); b.f = nn.Sequential(nn.Linear(D, 4 * D), nn.GELU(), nn.Linear(4 * D, D))
        def forward(b, x):
            B, N, _ = x.shape; h, y = D // H, b.n1(x); q = b.q(y).view(B, N, H, h).transpose(1, 2); k, v = b.kv(y).view(B, N, 2, b.G, h).permute(2, 0, 3, 1, 4); r = H // b.G; k, v = k.repeat_interleave(r, 1), v.repeat_interleave(r, 1)
            x = x + b.o(F.scaled_dot_product_attention(q, k, v, is_causal=True).transpose(1, 2).reshape(B, N, D)); return x + b.f(b.n2(x))
    class Net(nn.Module):
        def __init__(b, G): super().__init__(); b.e, b.p, b.b, b.u = nn.Embedding(len(abc), D), nn.Embedding(C, D), nn.Sequential(Block(G), Block(G)), nn.Linear(D, len(abc))
        def forward(b, X): return b.u(b.b(b.e(X) + b.p(torch.arange(X.shape[1]))))
    test = torch.stack([Z[i:i + C + 1] for i in range(cut, cut + 400 * (C + 1), C + 1)]); res = {"letters": len(abc), "groups": {}}
    for G in (8, 2, 1):
        A = []
        for sd in range(3):
            torch.manual_seed(sd); g = torch.Generator().manual_seed(sd); m = Net(G); o = torch.optim.AdamW(m.parameters(), 3e-3, weight_decay=.01); S = 1500
            for i in range(S):
                for q in o.param_groups: q["lr"] = 3e-3 * min(1, (i + 1) / 50) * .5 * (1 + np.cos(np.pi * i / S))
                j = torch.randint(cut - C - 1, (32,), generator=g); X = Z[j[:, None] + torch.arange(C + 1)]; l = F.cross_entropy(m(X[:, :-1]).reshape(-1, len(abc)), X[:, 1:].reshape(-1)); o.zero_grad(); l.backward(); o.step()
            with torch.no_grad(): A.append(F.cross_entropy(m(test[:, :-1]).reshape(-1, len(abc)), test[:, 1:].reshape(-1)).item() / np.log(2))
        res["groups"][str(G)] = {"bits per letter": r3(np.mean(A)), "starts": [r3(a) for a in A], "weights": sum(p.numel() for p in m.parameters())}; print(G, res["groups"][str(G)], flush=True)
    return res


# ================================================================ pictures
def part_mixed():
    "few pictures: does it help to blend two of them, or to cover a piece?"
    torch, nn, F = torch1(); from sklearn.datasets import load_digits
    D = load_digits(); q = np.random.default_rng(0).permutation(1797); X, y = torch.tensor(D.images[q][:, None] / 16, dtype=torch.float32), torch.tensor(D.target[q]); Xt, yt = X[1200:], y[1200:]
    net = lambda: nn.Sequential(nn.Conv2d(1, 16, 3, padding=1), nn.ReLU(), nn.MaxPool2d(2), nn.Conv2d(16, 32, 3, padding=1), nn.ReLU(), nn.Flatten(), nn.Linear(512, 64), nn.ReLU(), nn.Linear(64, 10))
    def move(x, g): return torch.stack([torch.roll(p, (int(a), int(b)), (1, 2)) for p, (a, b) in zip(x, torch.randint(-1, 2, (len(x), 2), generator=g))])
    res = {"sizes": [50, 200, 1000], "ways": {}, "tested": len(Xt)}
    for way in ("as they are", "moved by a pixel", "a piece covered", "two blended", "moved and blended"):
        rows = []
        for n in res["sizes"]:
            S = []
            for s in range(5):
                torch.manual_seed(s); g = torch.Generator().manual_seed(s); m = net(); o = torch.optim.AdamW(m.parameters(), 2e-3, weight_decay=.01); k = torch.randperm(1200, generator=g)[:n]; A, B, steps = X[k], F.one_hot(y[k], 10).float(), 500
                for i in range(steps):
                    for q in o.param_groups: q["lr"] = 2e-3 * .5 * (1 + np.cos(np.pi * i / steps))
                    j = torch.randint(n, (32,), generator=g); x, b = A[j].clone(), B[j]
                    if "moved" in way: x = move(x, g)
                    if way == "a piece covered":
                        for p_, (r, c) in zip(x, torch.randint(0, 6, (32, 2), generator=g)): p_[:, r:r + 3, c:c + 3] = 0
                    if "blended" in way: l = torch.distributions.Beta(.3, .3).sample((32,)).clamp(0, 1); r = torch.randperm(32, generator=g); x = l[:, None, None, None] * x + (1 - l)[:, None, None, None] * x[r]; b = l[:, None] * b + (1 - l)[:, None] * b[r]
                    L = -(b * m(x).log_softmax(1)).sum(1).mean(); o.zero_grad(); L.backward(); o.step()
                with torch.no_grad(): q_ = m(Xt).softmax(1); S.append(((q_.argmax(1) == yt).float().mean().item(), q_.max(1).values.mean().item()))
            a = np.array(S); rows.append({"right": r3(a[:, 0].mean()), "from": r3(a[:, 0].min()), "to": r3(a[:, 0].max()), "sure": r3(a[:, 1].mean())})
        res["ways"][way] = rows; print(way, [(r["right"], r["from"], r["to"], r["sure"]) for r in rows], flush=True)
    return res


def part_film():
    "a digit moves left, right, up or down: one picture, all pictures as channels, a window that also slides through time"
    torch, nn, F = torch1(); from sklearn.datasets import load_digits
    D = load_digits().images / 16; N, S = 5, 16; WAY = [(0, -1), (0, 1), (-1, 0), (1, 0)]
    def films(n, g, digits):
        X, y = np.zeros((n, N, S, S), np.float32), g.integers(0, 4, n)
        for i in range(n):
            d = D[digits[g.integers(len(digits))]]; dy, dx = WAY[y[i]]; r, c = (int(v) for v in g.integers(2, 7, 2))      # where it is in the middle picture says nothing about the direction
            for t in range(N): a, b = r + dy * (t - 2), c + dx * (t - 2); X[i, t, a:a + 8, b:b + 8] = d
        return torch.tensor(X + g.normal(0, .15, X.shape).astype(np.float32)), torch.tensor(y)
    class One(nn.Module):
        def __init__(s, k): super().__init__(); s.f = nn.Sequential(nn.Conv2d(k, 16, 3, padding=1), nn.ReLU(), nn.MaxPool2d(2), nn.Conv2d(16, 24, 3, padding=1), nn.ReLU(), nn.AdaptiveAvgPool2d(2), nn.Flatten(), nn.Linear(96, 4)); s.k = k
        def forward(s, x): return s.f(x[:, 2:3] if s.k == 1 else x)
    class Each(One):
        def __init__(s): super().__init__(1)
        def forward(s, x): B = len(x); return s.f(x.reshape(B * N, 1, S, S)).view(B, N, 4).mean(1)
    class Cube(nn.Module):
        def __init__(s): super().__init__(); s.f = nn.Sequential(nn.Conv3d(1, 16, 3, padding=1), nn.ReLU(), nn.MaxPool3d((1, 2, 2)), nn.Conv3d(16, 24, 3, padding=1), nn.ReLU(), nn.AdaptiveAvgPool3d((1, 2, 2)), nn.Flatten(), nn.Linear(96, 4))
        def forward(s, x): return s.f(x[:, None])
    g = np.random.default_rng(0); tr, te = np.arange(0, 1200), np.arange(1200, 1797); T = films(1000, np.random.default_rng(9), te); back = {0: 1, 1: 0, 2: 3, 3: 2}; res = {"pictures": N, "ways": {}}
    for name, make in (("one picture", lambda: One(1)), ("every picture on its own, answers averaged", Each), ("the pictures as channels", lambda: One(N)), ("a window through time", Cube)):
        A, R, late = [], [], []
        for s in range(3):
            torch.manual_seed(s); g = np.random.default_rng(s); m = make(); o = torch.optim.Adam(m.parameters(), 3e-3); P = films(3000, g, tr)
            for i in range(400):
                b = g.integers(0, 3000, 48); l = F.cross_entropy(m(P[0][b]), P[1][b]); o.zero_grad(); l.backward(); o.step()
            with torch.no_grad():
                f = lambda x: m(x).argmax(1); A.append((f(T[0]) == T[1]).float().mean().item()); R.append((f(T[0].flip(1)) == torch.tensor([back[int(v)] for v in T[1]])).float().mean().item())
        res["ways"][name] = {"right": r3(np.mean(A)), "starts": [r3(a) for a in A], "film backwards, answer turned round": r3(np.mean(R)), "weights": sum(p.numel() for p in m.parameters())}; print(name, res["ways"][name], flush=True)
    x, y = films(4, np.random.default_rng(3), te); res["show"] = [{"way": int(b), "film": [[[int(round(9 * min(1, max(0, float(v))))) for v in r] for r in f] for f in a]} for a, b in zip(x, y)]
    return res


# ================================================================ making new things (the digits of scikit-learn, 8 by 8)
def digits8():
    import gen_cases as gc
    gc.torch.set_num_threads(1); return gc


def part_which():
    "a variational autoencoder that is told which digit it is, on both sides"
    gc = digits8(); torch, nn, F = gc.torch, gc.nn, gc.F; one = lambda y: F.one_hot(y, 10).float(); res = {}
    def make(s, told, k=4, h=128, sd=.15, steps=4000):
        n = 10 if told else 0; enc, dec = gc.mlp([64 + n, h, h, 2 * k], s), gc.mlp([k + n, h, h, 64], s + 50, nn.Sigmoid()); P = [*enc.parameters(), *dec.parameters()]; g = torch.Generator().manual_seed(s); o = torch.optim.Adam(P, 2e-3); c = lambda a, y: torch.cat([a, one(y)], 1) if told else a
        for i in range(steps):
            for q in o.param_groups: q["lr"] = 2e-3 * .5 * (1 + np.cos(np.pi * i / steps))
            j = torch.randint(len(gc.TX), (64,), generator=g); x, y = gc.TX[j], gc.TY[j]; m, lv = enc(c(x, y)).chunk(2, 1); z = m + (lv / 2).exp() * torch.randn(m.shape, generator=g); l = ((dec(c(z, y)) - x) ** 2).sum(1).mean() / (2 * sd * sd) + .5 * (m ** 2 + lv.exp() - 1 - lv).sum(1).mean(); o.zero_grad(); l.backward(); o.step()
        return enc, dec, c
    for name, told in (("not told", False), ("told on both sides", True)):
        A, Q, K = [], [], []
        for s in range(3):
            enc, dec, c = make(s, told)
            with torch.no_grad():
                g = torch.Generator().manual_seed(1); y = torch.arange(10).repeat(100); x = dec(c(torch.randn(1000, 4, generator=g), y)); A.append((gc.judge(x).argmax(1) == y).float().mean().item()); Q.append(gc.quality(x)); m, _ = enc(c(gc.VX, gc.VY)).chunk(2, 1)
                a, _ = enc(c(gc.TX, gc.TY)).chunk(2, 1); near = torch.cdist(m, a).argmin(1); K.append((gc.TY[near] == gc.VY).float().mean().item())        # can you still read the digit off the code?
            if s == 0 and told: res["net"] = gc.pack(dec)
            if s == 0 and told:
                with torch.no_grad(): i = [int(torch.nonzero(gc.VY == d)[0]) for d in (3, 7, 1)]; m, _ = enc(c(gc.VX[i], gc.VY[i])).chunk(2, 1); res["styles"] = [[r2(v) for v in r] for r in m]; res["from"] = [[int(round(9 * float(v))) for v in gc.VX[j]] for j in i]
        res[name] = {"the digit asked for": r3(np.mean(A)), "clear": r3(np.mean([q["clear"] for q in Q])), "digit still in the code": r3(np.mean(K))}; print(name, res[name], flush=True)
    return res


def part_sharp():
    "from 2 by 2 back to 8 by 8, where many answers are right: the average answer, and an answer with a detective behind it"
    gc = digits8(); torch, nn, F = gc.torch, gc.nn, gc.F; small = lambda x: F.avg_pool2d(x.view(-1, 1, 8, 8), 4).flatten(1); up = lambda s: F.interpolate(s.view(-1, 1, 2, 2), scale_factor=4).flatten(1); res = {"ways": {}}
    edge = lambda x: ((x.view(-1, 8, 8)[:, 1:] - x.view(-1, 8, 8)[:, :-1]).abs().mean() + (x.view(-1, 8, 8)[:, :, 1:] - x.view(-1, 8, 8)[:, :, :-1]).abs().mean()).item(); real = edge(gc.VX); show = {}; i = [int(torch.nonzero(gc.VY == d)[1]) for d in range(10)]
    def told_apart(fake, s):
        "a fresh detective, trained on half and tested on the other half: how often does it notice?"
        a, b = torch.cat([gc.VX, fake]), torch.cat([torch.ones(len(fake)), torch.zeros(len(fake))]); g = torch.Generator().manual_seed(s); q = torch.randperm(len(a), generator=g); h = len(q) // 2; m = gc.mlp([64, 128, 1], 700 + s); o = torch.optim.AdamW(m.parameters(), 2e-3, weight_decay=.01)
        for k in range(600): j = q[:h][torch.randint(h, (64,), generator=g)]; l = F.binary_cross_entropy_with_logits(m(a[j])[:, 0], b[j]); o.zero_grad(); l.backward(); o.step()
        with torch.no_grad(): return ((m(a[q[h:]])[:, 0] > 0) == (b[q[h:]] > .5)).float().mean().item()
    for name, w in (("just enlarged", None), ("trained on the average miss", 0.), ("with a detective", .02), ("with a detective, and a stronger pull to the truth", .2)):
        R = []
        for s in range(3):
            if w is None: f = up
            else:
                G, C = gc.mlp([4 + 8, 192, 192, 64], s, nn.Sigmoid()), gc.mlp([68, 192, 192, 1], s + 40); g = torch.Generator().manual_seed(s); a, b = torch.optim.Adam(G.parameters(), 1e-3, (.5, .99)), torch.optim.Adam(C.parameters(), 1e-3, (.5, .99)); f = lambda z, g=None: G(torch.cat([z, torch.randn(len(z), 8, generator=torch.Generator().manual_seed(5))], 1))
                for k in range(5000):
                    x = gc.TX[torch.randint(len(gc.TX), (64,), generator=g)]; z = small(x); fake = G(torch.cat([z, torch.randn(64, 8, generator=g)], 1)); l = ((fake - x) ** 2).sum(1).mean()
                    if w:
                        d = F.softplus(C(torch.cat([fake.detach(), z], 1))).mean() + F.softplus(-C(torch.cat([x, z], 1))).mean(); b.zero_grad(); d.backward(); b.step(); l = l * w + F.softplus(-C(torch.cat([fake, z], 1))).mean()
                    a.zero_grad(); l.backward(); a.step()
            with torch.no_grad(): x = f(small(gc.VX)); fits = ((small(x) - small(gc.VX)) ** 2).mean().item() ** .5
            R.append((((x - gc.VX) ** 2).mean().item() ** .5, edge(x) / real, (gc.judge(x).max(1).values > .9).float().mean().item(), told_apart(x, s), fits))
            if s == 0: show[name] = [[int(round(9 * float(v))) for v in x[j]] for j in i]
        a = np.mean(R, 0); res["ways"][name] = {"off": r3(a[0]), "contrast": r3(a[1]), "clear": r3(a[2]), "noticed": r3(a[3]), "fits the small picture to": r3(a[4])}; print(name, res["ways"][name], flush=True)
    res["show"] = show; res["real"] = [[int(round(9 * float(v))) for v in gc.VX[j]] for j in i]; res["small"] = [[int(round(9 * float(v))) for v in small(gc.VX[j])[0]] for j in i]; return res


def stored_digits():
    "the digit network of the diffusion labs, as it is stored for the browser"
    import diff_cases as dc
    dc.torch.set_num_threads(1); N = json.loads((ROOT / "src" / "data" / "diffNets.json").read_text(encoding="utf8"))["digits"]; net = dc.Net(64, len(N[0][1]), 2, 11); L = [q for q in net.f if isinstance(q, dc.nn.Linear)]
    with dc.torch.no_grad():
        for q, (W, b) in zip(L, N): q.weight.copy_(dc.torch.tensor(W)); q.bias.copy_(dc.torch.tensor(b))
    return dc, net


def part_hole():
    "half of a digit is known. Keep it, and let the network invent the rest"
    import diff_cases as dc
    torch = dc.torch; torch.set_num_threads(1); ab = dc.schedule(); net = dc.train(dc.Net(64, 256, 0), dc.DX, 12000, ab, seed=0); VX, VY = dc.VX * 2 - 1, dc.VY; R = torch.arange(64).view(8, 8); res = {"cut": {}, "from nothing": dc.quality(dc.pic(dc.draw(net, 1000, 64, ab, 50, 1., 1, clip=(-1, 1))))}; print(res, flush=True)
    @torch.no_grad()
    def fill(x, known, steps=50, again=1, seed=1):
        g = torch.Generator().manual_seed(seed); n = len(x); z = torch.randn(n, 64, generator=g); ts = torch.linspace(dc.T, 0, steps + 1).round().long()
        for a_, b_ in zip(ts, ts[1:]):
            A = ab[a_ - 1]; B = ab[b_ - 1] if b_ > 0 else torch.tensor(1.)
            for r in range(again if b_ > 0 else 1):
                e = net(z, torch.full((n,), int(a_))); x0 = ((z - (1 - A).sqrt() * e) / A.sqrt()).clamp(-1, 1); e = (z - A.sqrt() * x0) / (1 - A).sqrt(); s = ((1 - B) / (1 - A) * (1 - A / B)).clamp_min(0).sqrt(); w = B.sqrt() * x0 + (1 - B - s * s).clamp_min(0).sqrt() * e + s * torch.randn(z.shape, generator=g)
                w = torch.where(known, B.sqrt() * x + (1 - B).sqrt() * torch.randn(z.shape, generator=g), w)           # the known part, as noisy as the rest is now
                if r < again - 1: q = A / B; z = q.sqrt() * w + (1 - q).sqrt() * torch.randn(z.shape, generator=g)     # back up one step, so both parts can agree
            z = w
        return z
    def fair(x): return (dc.judge(dc.pic(x)).argmax(1) == VY).float().mean().item(), (dc.judge(dc.pic(x)).max(1).values > .9).float().mean().item()
    TX = dc.TX * 2 - 1; show = {}; pick = [int(torch.nonzero(VY == d)[2]) for d in (0, 3, 5, 7, 8, 9)]
    for cut, known in (("lower half gone", R.flatten() < 32), ("right half gone", (R % 8 < 4).flatten()), ("a hole in the middle", ~(((R // 8 >= 2) & (R // 8 < 6) & (R % 8 >= 2) & (R % 8 < 6)).flatten()))):
        rows = {}
        ways = {"empty": lambda s: torch.where(known, VX, torch.tensor(-1.)), "the average digit": lambda s: torch.where(known, VX, TX.mean(0)), "from the most similar digit": lambda s: torch.where(known, VX, TX[torch.cdist(VX[:, known], TX[:, known]).argmin(1)]), "invented by the network": lambda s: fill(VX, known, seed=s), "the same, 5 times back and forth": lambda s: fill(VX, known, again=5, seed=s)}
        for name, f in ways.items():
            v = [f(s) for s in range(1, 4)]; q = np.mean([fair(x) for x in v], 0); rows[name] = {"same digit": r3(q[0]), "clear": r3(q[1]), "variety": r3(torch.stack(v).std(0)[:, ~known].mean())}
            show.setdefault(cut, {})[name] = [[int(round(9 * float(p))) for p in dc.pic(v[0][j])] for j in pick]
            if "network" in name: show[cut]["another try"] = [[int(round(9 * float(p))) for p in dc.pic(v[1][j])] for j in pick]
        res["cut"][cut] = rows; print(cut, rows, flush=True)
    res["show"] = show; res["real"] = [[int(round(9 * float(p))) for p in dc.pic(VX[j])] for j in pick]; return res


def part_onestep():
    "the slow network as a teacher: a student that jumps from noise to picture at once"
    dc, net = stored_digits(); torch, nn = dc.torch, dc.nn; ab = dc.schedule(); res = {"teacher": {}, "student": {}}; y1 = torch.arange(10).repeat_interleave(100)
    for k in (1, 2, 4, 10, 50): q = [dc.all_of(dc.pic(dc.draw(net, 1000, 64, ab, k, 0., 1 + s, y1, clip=(-1, 1)))) for s in range(3)]; res["teacher"][str(k)] = {a: r3(np.mean([v[a] for v in q])) for a in q[0]}; print("teacher", k, res["teacher"][str(k)], flush=True)
    t = time.time(); Y = torch.randint(10, (30000,), generator=torch.Generator().manual_seed(3)); Z, P = [], []
    for i in range(30): g = torch.Generator().manual_seed(100 + i); Z.append(torch.randn(1000, 64, generator=g)); P.append(dc.draw(net, 1000, 64, ab, 50, 0., 100 + i, Y[i * 1000:(i + 1) * 1000], clip=(-1, 1)))
    Z, P = torch.cat(Z), torch.cat(P); res["seconds to make the pairs"] = r2(time.time() - t); one = lambda y: dc.F.one_hot(y, 10).float(); Q = []
    for s in range(3):
        m = dc.mlp([74, 384, 384, 64], s); o = torch.optim.Adam(m.parameters(), 2e-3); g = torch.Generator().manual_seed(s)
        for i in range(8000):
            for q in o.param_groups: q["lr"] = 2e-3 * .5 * (1 + np.cos(np.pi * i / 8000))
            j = torch.randint(30000, (128,), generator=g); l = ((m(torch.cat([Z[j], one(Y[j])], 1)) - P[j]) ** 2).mean(); o.zero_grad(); l.backward(); o.step()
        with torch.no_grad(): z = torch.randn(1000, 64, generator=torch.Generator().manual_seed(1 + s)); x = m(torch.cat([z, one(y1)], 1)); Q.append(dc.all_of(dc.pic(x)))
        if s == 0:
            with torch.no_grad(): z = torch.randn(20, 64, generator=torch.Generator().manual_seed(8)); y = torch.arange(10).repeat(2); f = lambda x: [[int(round(9 * float(p))) for p in v] for v in dc.pic(x)]; res["show"] = {"the student, 1 step": f(m(torch.cat([z, one(y)], 1)))}
            g_ = lambda k: dc.draw(net, 20, 64, ab, k, 0., 8, y, clip=(-1, 1)); res["show"].update({f"the teacher, {k} step{'s' if k > 1 else ''}": f(g_(k)) for k in (1, 4, 50)})
    res["student"] = {a: r3(np.mean([v[a] for v in Q])) for a in Q[0]}; print("student", res["student"], res["seconds to make the pairs"]); return res


def part_onebyone():
    "one pixel after another: a network that guesses each pixel from the ones before it"
    gc = digits8(); torch, nn, F = gc.torch, gc.nn, gc.F; K, H = 5, 128; lv = lambda x: (x * (K - 1)).round().long(); T, V, P = lv(gc.TX), lv(gc.VX), torch.eye(64)
    m = nn.Sequential(nn.Linear(128, H), nn.ReLU(), nn.Linear(H, K)); torch.manual_seed(0); [q.reset_parameters() for q in m if hasattr(q, "reset_parameters")]; o = torch.optim.AdamW(m.parameters(), 3e-3, weight_decay=.02); g = torch.Generator().manual_seed(0); steps = 9000; seen = torch.tril(torch.ones(64, 64), -1)
    def odds(X, i): return m(torch.cat([X.float() / (K - 1) * seen[i], P[i]], 1))
    for s in range(steps):
        for q in o.param_groups: q["lr"] = 3e-3 * .5 * (1 + np.cos(np.pi * s / steps))
        j, i = torch.randint(len(T), (256,), generator=g), torch.randint(64, (256,), generator=g); X = T[j]; l = F.cross_entropy(odds(X, i), X[torch.arange(256), i]); o.zero_grad(); l.backward(); o.step()
    with torch.no_grad():
        def bits(X): return sum(-odds(X, torch.full((len(X),), i)).log_softmax(1)[torch.arange(len(X)), X[:, i]] for i in range(64)) / np.log(2)
        own = torch.stack([(T == k).float().mean(0) for k in range(K)], 1).clamp_min(1e-3); alone = sum(-(own[i][V[:, i]]).log2() for i in range(64)); b = bits(V); turned = V.view(-1, 8, 8).flip((1, 2)).flatten(1); noise = V[:, torch.randperm(64, generator=g)]
        res = {"levels": K, "bits": {"equal chances": r2(64 * np.log2(K)), "each pixel for itself": r2(alone.mean()), "one after another": r2(b.mean()), "training digits": r2(bits(T).mean())}, "other pictures": {"digits it has never seen": r2(b.mean()), "digits upside down": r2(bits(turned).mean()), "pixels shuffled": r2(bits(noise).mean())}, "noticed": r3((bits(noise) > b.quantile(.95)).float().mean()), "noticed upside down": r3((bits(turned) > b.quantile(.95)).float().mean()), "noticed by digit": [r2((bits(turned)[gc.VY == d] > b.quantile(.95)).float().mean()) for d in range(10)]}
        X = torch.zeros(1000, 64, dtype=torch.long)
        for i in range(64): X[:, i] = torch.multinomial(odds(X, torch.full((1000,), i)).softmax(1), 1, generator=g)[:, 0]
        res["made"] = gc.quality(X.float() / (K - 1)); res["real"] = gc.quality(V.float() / (K - 1)); half = V.clone(); half[:, 32:] = 0
        for i in range(32, 64): half[:, i] = torch.multinomial(odds(half, torch.full((len(V),), i)).softmax(1), 1, generator=g)[:, 0]
        res["finished right"] = r3((gc.judge(half.float() / (K - 1)).argmax(1) == gc.VY).float().mean())
    res["net"] = [[[[r2(v) for v in r] for r in q.weight.tolist()], [r2(v) for v in q.bias.tolist()]] for q in (m[0], m[2])]; i = [int(torch.nonzero(gc.VY == d)[0]) for d in range(10)]; res["digits"] = ["".join(map(str, V[j].tolist())) for j in i]
    print({k: v for k, v in res.items() if k not in ("net", "digits")}); return res


# ================================================================ graphs
def walks(F, g, times, long, back=1., out=1.):
    "random walks from every node; back and out as in node2vec: how gladly it returns, and how gladly it goes further away"
    W, near = [], [set(f) for f in F]
    for _ in range(times):
        for i in g.permutation(len(F)):
            w = [int(i)]
            while len(w) < long and len(F[w[-1]]):
                f = F[w[-1]]
                if len(w) < 2 or back == out == 1: w.append(int(f[g.integers(len(f))])); continue
                p = np.array([1 / back if j == w[-2] else 1 if j in near[w[-2]] else 1 / out for j in f]); w.append(int(g.choice(f, p=p / p.sum())))
            W.append(w)
    return W


def places(W, n, reach, d):
    "count who turns up near whom, ask how surprising it is, squeeze: as with words"
    import scipy.sparse as sp, text_vectors as tv
    r, c = [], []
    for w in W:
        for k in range(1, reach + 1): r += w[:-k]; c += w[k:]
    C = sp.csr_matrix((np.ones(len(r)), (r, c)), shape=(n, n)); return tv.squeeze(tv.ppmi((C + C.T).tocsr()), d)


def part_walks():
    "node vectors from random walks: the karate club, and the forum posts"
    import graph_cases as gr; from sklearn.linear_model import LogisticRegression
    gr.torch.set_num_threads(1); club = json.loads((ROOT / "src" / "data" / "graphNets.json").read_text(encoding="utf8"))["club"]; n = len(club["side"]); F = [[] for _ in range(n)]; side = np.array(club["side"])
    for a, b in club["edges"]: F[a].append(b); F[b].append(a)
    res = {"club": {}, "walk": walks(F, np.random.default_rng(3), 1, 12)[0]}; from sklearn.decomposition import PCA
    for name, (back, out) in {"any friend alike": (1, 1), "stay close": (.25, 4), "go far": (4, .25)}.items():
        ok = []
        for s in range(10):
            Z = places(walks(F, np.random.default_rng(s), 40, 12, back, out), n, 3, 8); hit = []
            for a in np.flatnonzero(side == 0)[:10]:
                for b in np.flatnonzero(side == 1)[:10]: hit.append(np.mean(np.where(Z @ Z[a] > Z @ Z[b], 0, 1) == side))
            ok.append(np.mean(hit))
        P = PCA(2, svd_solver="full").fit_transform(places(walks(F, np.random.default_rng(0), 40, 12, back, out), n, 3, 8)); P /= abs(P).max(); res["club"][name] = {"two known": r3(np.mean(ok)), "map": [[r2(v) for v in q] for q in P]}; print(name, r3(np.mean(ok)))
    from sklearn.cluster import KMeans; q = [np.mean(KMeans(2, n_init=10, random_state=s).fit_predict(places(walks(F, np.random.default_rng(s), 40, 12), n, 3, 8)) == side) for s in range(10)]; res["two groups, nobody known"] = r3(np.mean([max(v, 1 - v) for v in q])); print("k-means", res["two groups, nobody known"])
    x, y, E = gr.posts_graph(); y_ = y.numpy(); m = len(y_); F = [[] for _ in range(m)]
    for a, b in E: F[a].append(int(b)); F[b].append(int(a))
    F = [np.array(f) for f in F]; Z = places(walks(F, np.random.default_rng(0), 10, 20), m, 5, 64); X = x.numpy(); res["posts"] = {}
    for name, M in {"walks only": Z, "words only": X, "both": np.c_[X / X.std(), Z / Z.std()]}.items():
        S = []
        for s in range(5): on, val, test = (q.numpy() for q in gr.deal(y, s)); S.append((LogisticRegression(C=1, max_iter=2000).fit(M[on], y_[on]).predict(M[test]) == y_[test]).mean())
        res["posts"][name] = r3(np.mean(S)); print(name, res["posts"][name], flush=True)
    c = gr.groups(E, m); res["islands"] = int(c.max()) + 1; return res


def part_kinds():
    "a family of 24 with six kinds of links. Some facts are hidden: which arrows find them?"
    torch, nn, F = torch1(); names, sex, mum, dad, wed = [], {}, {}, {}, []
    def person(n, s, m=None, f=None): names.append(n); sex[n] = s; mum[n], dad[n] = m, f
    for k, (A, B) in enumerate((("Ada Ben", "Cleo Dan"), ("Eve Finn", "Gita Hugo"))):
        a, b = A.split(); c, d = B.split(); person(a, 0); person(b, 1); person(c, 0); person(d, 1); wed += [(a, b), (c, d)]
        K = ("Ina Jon Kim Leo", "Mia Nils Ola Per")[k].split(); person(K[0], 0, a, b); person(K[1], 1, a, b); person(K[2], 0, c, d); person(K[3], 1, c, d); wed += [(K[0], K[3]), (K[2], K[1])]
        G = ("Rosa Sven Tara Udo", "Vera Will Yara Zeno")[k].split(); person(G[0], 0, K[0], K[3]); person(G[1], 1, K[0], K[3]); person(G[2], 0, K[2], K[1]); person(G[3], 1, K[2], K[1])
    pa = {(m, c) for c in names for m in (mum[c], dad[c]) if m}; T = {"parent of": pa, "child of": {(b, a) for a, b in pa}, "married to": {q for a, b in wed for q in ((a, b), (b, a))}, "sibling of": {(a, b) for a in names for b in names if a != b and mum[a] and mum[a] == mum[b]}}
    T["grandparent of"] = {(a, d) for a, b in pa for c, d in pa if b == c}; T["aunt or uncle of"] = {(a, d) for a, b in T["sibling of"] for c, d in pa if b == c}; R = list(T); I = {n: i for i, n in enumerate(names)}; A = [(I[a], r, I[b]) for r, k in enumerate(R) for a, b in sorted(T[k])]; true = {}
    for a, r, b in A: true.setdefault((a, r), set()).add(b)
    res = {"people": len(names), "facts": len(A), "names": names, "ways": {}, "each": {k: len(v) for k, v in T.items()}}; print(res)
    for way in ("one arrow for each kind", "one table for each kind"):
        H, by = [], {r: [] for r in R}
        for s in range(5):
            g = np.random.default_rng(s); q = g.permutation(len(A)); hide = [A[i] for i in q[:len(A) // 6]]; on = torch.tensor([A[i] for i in q[len(A) // 6:]]); torch.manual_seed(s); D = 16; e = nn.Parameter(torch.randn(len(names), D) * .3); w = nn.Parameter(torch.randn(len(R), D) * .3 if "arrow" in way else torch.eye(D).repeat(len(R), 1, 1) + .1 * torch.randn(len(R), D, D)); o = torch.optim.Adam([e, w], .01, weight_decay=0)
            def score(a, r): return -torch.cdist((e[a] + w[r])[:, None], e[None].expand(len(a), -1, -1))[:, 0] * 3 if "arrow" in way else torch.einsum("bd,bdk,nk->bn", e[a], w[r], e)
            Y = torch.zeros(len(on), len(names))
            for i, (a, r, b) in enumerate(on.tolist()):
                for a2, r2_, b2 in on.tolist():
                    if (a2, r2_) == (a, r): Y[i, b2] = 1
            for i in range(600): l = -(score(on[:, 0], on[:, 1]).log_softmax(1) * Y / Y.sum(1, keepdim=True)).sum(1).mean() + 2e-3 * (e ** 2).sum(1).mean(); o.zero_grad(); l.backward(); o.step()
            with torch.no_grad():
                for a, r, b in hide:
                    v = score(torch.tensor([a]), torch.tensor([r]))[0]; v[[c for c in true[(a, r)] if c != b]] = -1e9; v[a] = -1e9; k = int((v > v[b]).sum()); H.append((k == 0, k < 3)); by[R[r]].append(k == 0)
            if s == 0 and "arrow" in way: q_ = w.detach(); res["length of the arrow"] = {k: r2(q_[i].norm()) for i, k in enumerate(R)}; res["there and back"] = r2((q_[0] + q_[1]).norm()); res["two steps"] = r2((2 * q_[0] - q_[4]).norm())
        res["ways"][way] = {"first": r3(np.mean([a for a, _ in H])), "first three": r3(np.mean([b for _, b in H])), "by kind": {k: [r3(np.mean(v)), len(v)] for k, v in by.items()}}; print(way, res["ways"][way], flush=True)
    print({k: v for k, v in res.items() if k in ("length of the arrow", "there and back", "two steps")}); return res


# ================================================================ pictures: things that touch, things that move
def part_film_boxes():
    "four things move about, the detector misses some: links by overlap alone, or with a guess where each one will be"
    g = np.random.default_rng(4); N = 60; P = np.array([[4, 6.], [40, 8], [6, 30], [42, 32]]); V = np.array([[.95, .05], [-.95, .1], [.8, .0], [-.75, -.05]]); S = np.array([12, 11, 13, 12.]); film = []
    for t in range(N):
        q = P + V * t; C = [[r2(x + g.normal(0, .35)), r2(y + g.normal(0, .35)), r2(x + s + g.normal(0, .35)), r2(y + s + g.normal(0, .35)), k] for k, ((x, y), s) in enumerate(zip(q, S))]
        for a in range(4):                                            # one that is mostly behind another isn't seen
            for b in range(4):
                if a < b and max(0, min(q[a][0] + S[a], q[b][0] + S[b]) - max(q[a][0], q[b][0])) * max(0, min(q[a][1] + S[a], q[b][1] + S[b]) - max(q[a][1], q[b][1])) > .55 * S[b] ** 2: C[b] = None
        film.append([c for c in C if c is not None and g.random() > .06])
    def iou(a, b): w, h = min(a[2], b[2]) - max(a[0], b[0]), min(a[3], b[3]) - max(a[1], b[1]); i = max(0, w) * max(0, h); return i / ((a[2] - a[0]) * (a[3] - a[1]) + (b[2] - b[0]) * (b[3] - b[1]) - i)
    res = {"film": film, "ways": {}}
    for name, guess, wait in (("overlap with the last place", False, 0), ("the same, and wait 12 pictures", False, 12), ("guess the next place, and wait", True, 12)):
        live, new, out = [], 0, []
        for t, D in enumerate(film):
            for k in live: k["at"] = [k["box"][i] + (k["v"][i % 2] * (t - k["t"]) if guess else 0) for i in range(4)]
            pairs = sorted(((iou(k["at"], d), i, j) for i, k in enumerate(live) for j, d in enumerate(D)), reverse=True); A, B, tag = set(), set(), [None] * len(D)
            for v, i, j in pairs:
                if v < .3 or i in A or j in B: continue
                A.add(i); B.add(j); k = live[i]; d = D[j]; s = t - k["t"]; k["v"] = [.8 * k["v"][q] + .2 * (d[q] - k["box"][q]) / s for q in (0, 1)] if k["n"] > 1 else [(d[q] - k["box"][q]) / s for q in (0, 1)]; k["box"], k["t"], k["n"] = d[:4], t, k["n"] + 1; tag[j] = k["id"]
            for j, d in enumerate(D):
                if j not in B: live.append({"id": new, "box": d[:4], "v": [0, 0], "t": t, "n": 1}); tag[j] = new; new += 1
            live = [k for k in live if t - k["t"] <= wait]; out.append(tag)
        first, change = {}, 0
        for D, G in zip(film, out):
            for d, k in zip(D, G): change += d[4] in first and first[d[4]] != k; first[d[4]] = k
        res["ways"][name] = {"names": new, "changes": change, "tags": out}; print(name, new, change)
    res["seen"] = sum(map(len, film)); return res


# ================================================================ practice and optimisers
def part_cards():
    "one batch of 64 on one card, or 16 on each of four: is the averaged slope the same?"
    torch, nn, F = torch1(); torch.set_default_dtype(torch.float32); g = torch.Generator().manual_seed(0); X, y = torch.randn(64, 20, generator=g), torch.randint(0, 5, (64,), generator=g); res = {}
    for name, extra in (("plain", []), ("with batch norm", [nn.BatchNorm1d(64)]), ("with layer norm", [nn.LayerNorm(64)])):
        torch.manual_seed(1); m = nn.Sequential(nn.Linear(20, 64), *extra, nn.ReLU(), nn.Linear(64, 5)); S = lambda q: [p.grad.clone() for p in m.parameters()]
        def slope(a, b): m.zero_grad(); F.cross_entropy(m(a), b).backward(); return torch.cat([p.grad.flatten() for p in m.parameters()]).clone()
        one = slope(X, y); four = torch.stack([slope(X[i::4], y[i::4]) for i in range(4)]); res[name] = {"difference": r4((four.mean(0) - one).norm() / one.norm()), "cards among each other": r3(np.mean([((a - one).norm() / one.norm()).item() for a in four]))}; print(name, res[name])
    uneven = [slope(X[:40], y[:40]), slope(X[40:], y[40:])]; one = slope(X, y); res["uneven"] = {"averaged": r4(((uneven[0] + uneven[1]) / 2 - one).norm() / one.norm()), "weighted by size": r4(((40 * uneven[0] + 24 * uneven[1]) / 64 - one).norm() / one.norm())}; print(res["uneven"]); return res


def part_waiting():
    "where does the time of one step go? Pictures prepared one by one in Python, or all at once, or ahead of time"
    torch, nn, F = torch1(); from sklearn.datasets import load_digits; D = load_digits().images / 16; y = torch.tensor(load_digits().target); B = 64
    nets = {"small": nn.Sequential(nn.Flatten(), nn.Linear(1024, 64), nn.ReLU(), nn.Linear(64, 10)), "medium": nn.Sequential(nn.Conv2d(1, 16, 3, padding=1), nn.ReLU(), nn.MaxPool2d(2), nn.Conv2d(16, 32, 3, padding=1), nn.ReLU(), nn.MaxPool2d(2), nn.Flatten(), nn.Linear(2048, 10))}
    def by_hand(i):
        "place the digit somewhere, turn it round pixel by pixel, make it lighter: a loop, as people write it"
        g = np.random.default_rng(int(i)); out = np.zeros((32, 32)); r, c, a = g.integers(0, 16), g.integers(0, 16), g.normal(0, .2); d = D[i]
        for u in range(16):
            for v in range(16):
                p = 3.5 + (np.cos(a) * (u - 7.5) - np.sin(a) * (v - 7.5)) / 2; q = 3.5 + (np.sin(a) * (u - 7.5) + np.cos(a) * (v - 7.5)) / 2
                if 0 <= round(p) < 8 and 0 <= round(q) < 8: out[r + u, c + v] = d[int(round(p)), int(round(q))]
        return out * g.uniform(.7, 1)
    def at_once(i):
        "the same for the whole batch in one go"
        g = np.random.default_rng(int(i[0])); n = len(i); a = g.normal(0, .2, n)[:, None, None]; u, v = np.meshgrid(np.arange(16) - 7.5, np.arange(16) - 7.5, indexing="ij"); p = np.rint(3.5 + (np.cos(a) * u - np.sin(a) * v) / 2).astype(int); q = np.rint(3.5 + (np.sin(a) * u + np.cos(a) * v) / 2).astype(int); ok = (p >= 0) & (p < 8) & (q >= 0) & (q < 8); s = D[i[:, None, None], p.clip(0, 7), q.clip(0, 7)] * ok; out = np.zeros((n, 32, 32)); r, c = g.integers(0, 16, n), g.integers(0, 16, n)
        for k in range(n): out[k, r[k]:r[k] + 16, c[k]:c[k] + 16] = s[k]
        return out * g.uniform(.7, 1, n)[:, None, None]
    res = {"batch": B}; T = lambda f, k=12: float(np.median([(lambda a: (f(), time.perf_counter() - a)[1])(time.perf_counter()) for _ in range(k)])) * 1000; i = np.arange(B)
    res["prepare, one by one"], res["prepare, all at once"] = r2(T(lambda: np.stack([by_hand(j) for j in i]))), r2(T(lambda: at_once(i))); X = torch.tensor(at_once(i)[:, None], dtype=torch.float32)
    for k, m in nets.items():
        o = torch.optim.SGD(m.parameters(), .01)
        def step(): o.zero_grad(); F.cross_entropy(m(X), y[:B]).backward(); o.step()
        res[f"learn, {k}"] = r2(T(step))
    print(res); return res


def part_flat():
    "a wide valley on purpose: ordinary descent against sharpness-aware, both tuned, with clean and with wrong labels"
    torch, nn, F = torch1(); from sklearn.datasets import load_digits
    D = load_digits(); q = np.random.default_rng(0).permutation(1797); X, y0 = torch.tensor(D.data[q] / 16, dtype=torch.float32), torch.tensor(D.target[q]); res = {"ways": {}}; n = 400; A, V, T = slice(0, n), slice(n, 900), slice(900, 1797)
    def run(s, y, lr, rho, steps=700):
        torch.manual_seed(s); g = torch.Generator().manual_seed(s); m = nn.Sequential(nn.Linear(64, 128), nn.ReLU(), nn.Linear(128, 10)); P = list(m.parameters()); o = torch.optim.SGD(P, lr, momentum=.9)
        for i in range(steps):
            for u in o.param_groups: u["lr"] = lr * .5 * (1 + np.cos(np.pi * i / steps))
            j = torch.randint(n, (32,), generator=g); o.zero_grad(); F.cross_entropy(m(X[j]), y[j]).backward()
            if rho:
                with torch.no_grad(): k = rho / torch.sqrt(sum((p.grad ** 2).sum() for p in P)).clamp_min(1e-9); d = [p.grad * k for p in P]; [p.add_(v) for p, v in zip(P, d)]
                o.zero_grad(); F.cross_entropy(m(X[j]), y[j]).backward()
                with torch.no_grad(): [p.sub_(v) for p, v in zip(P, d)]
            o.step()
        acc = lambda S, t: (m(X[S]).argmax(1) == t[S]).float().mean().item()
        with torch.no_grad(): base = F.cross_entropy(m(X[A]), y[A]).item(); r = acc(V, y0), acc(T, y0), acc(A, y)
        m.zero_grad(); F.cross_entropy(m(X[A]), y[A]).backward(); k = .1 / torch.sqrt(sum((p.grad ** 2).sum() for p in P)).clamp_min(1e-12)
        with torch.no_grad(): [p.add_(p.grad * k) for p in P]; up = F.cross_entropy(m(X[A]), y[A]).item() - base
        return (*r, up)
    for bad in (0, .3):
        g = np.random.default_rng(1); y = y0.clone(); w = g.random(n) < bad; y[A][torch.tensor(w)] = 0; z = y.numpy(); z[:n][w] = g.integers(0, 10, int(w.sum())); y = torch.tensor(z)
        for name, R in (("ordinary", (0,)), ("looking for flat ground", (.05, .1, .2, .5))):
            best = max(((np.mean([run(50 + s, y, lr, rho)[0] for s in range(2)]), lr, rho) for lr in (.03, .1, .3) for rho in R)); S = np.array([run(s, y, *best[1:]) for s in range(5)]); res["ways"].setdefault("30% wrong labels" if bad else "clean labels", {})[name] = {"right": r3(S[:, 1].mean()), "from": r3(S[:, 1].min()), "to": r3(S[:, 1].max()), "on its own rows": r3(S[:, 2].mean()), "uphill": r4(S[:, 3].mean()), "step": best[1], "look": best[2]}; print(bad, name, res["ways"]["30% wrong labels" if bad else "clean labels"][name], flush=True)
    return res


def part_touching():
    "round cells that touch: which pixel belongs to which? Pieces that hang together, the same after a classic cut, and arrows to the middle"
    torch, nn, F = torch1(); from scipy import ndimage as nd; S = 32; yy, xx = np.mgrid[:S, :S]
    def scene(g, close):
        n = int(g.integers(3, 7)); C = []; who = np.full((S, S), -1); P = np.full((S, S), .12)
        for _ in range(400):
            if len(C) == n: break
            r = g.uniform(3.4, 5.6); q = g.uniform(.8, 1.25); x, y = g.uniform(r + 1, S - r - 2, 2)
            if any((x - a) ** 2 + (y - b) ** 2 < ((.74 if close else 1.25) * (r + c)) ** 2 for a, b, c in C): continue
            if close and C and g.random() < .7:
                a, b, c = C[int(g.integers(len(C)))]; w = g.uniform(0, 2 * np.pi); d = g.uniform(.76, .95) * (r + c); x, y = a + d * np.cos(w), b + d * np.sin(w)
                if not (r + 1 < x < S - r - 2 and r + 1 < y < S - r - 2) or any((x - a) ** 2 + (y - b) ** 2 < (.74 * (r + c)) ** 2 for a, b, c in C): continue
            d = ((xx - x) / q) ** 2 + ((yy - y) * q) ** 2; on = d < r * r; who[on] = len(C); P[on] = (g.uniform(.5, .85) * (1 - .3 * (d / r / r) ** 3))[on]; C.append((x, y, r))
        for k in range(len(C)):                                         # a cell mostly hidden by a later one doesn't count
            if (who == k).sum() < 16: who[who == k] = -1
        arrows = np.zeros((2, S, S))
        for k in np.unique(who[who >= 0]): m = who == k; arrows[0][m], arrows[1][m] = (xx[m].mean() - xx[m]) / 6, (yy[m].mean() - yy[m]) / 6
        return np.clip(P + g.normal(0, .06, P.shape), 0, 1), who, arrows
    def many(n, seed, close): g = np.random.default_rng(seed); L = [scene(g, close if close is not None else g.random() < .7) for _ in range(n)]; return tuple(np.stack(v) for v in zip(*L))
    X, W, A = many(1500, 0, None); T = lambda v: torch.tensor(np.asarray(v), dtype=torch.float32)
    class Net(nn.Module):
        def __init__(s):
            super().__init__(); c = lambda a, b: nn.Sequential(nn.Conv2d(a, b, 3, padding=1), nn.ReLU(), nn.Conv2d(b, b, 3, padding=1), nn.ReLU()); s.a, s.b, s.c, s.d, s.e, s.o = c(1, 12), c(12, 24), c(24, 32), c(56, 24), c(36, 16), nn.Conv2d(16, 3, 1)
        def forward(s, x):
            up = lambda q: F.interpolate(q, scale_factor=2, mode="bilinear", align_corners=False); a = s.a(x[:, None]); b = s.b(F.max_pool2d(a, 2)); c = s.c(F.max_pool2d(b, 2)); return s.o(s.e(torch.cat([up(s.d(torch.cat([up(c), b], 1))), a], 1)))
    def cut(on):
        "shrink from the rim: the places deepest inside become seeds, every pixel goes to the nearest seed"
        d = nd.gaussian_filter(nd.distance_transform_edt(on), .7); seeds, n = nd.label((d == nd.maximum_filter(d, 5)) & (d > 1.5)); 
        if not n: return nd.label(on)[0] - 1
        c = np.array(nd.center_of_mass(seeds > 0, seeds, range(1, n + 1))); v = ((yy[..., None] - c[:, 0]) ** 2 + (xx[..., None] - c[:, 1]) ** 2).argmin(-1); return np.where(on, v, -1)
    def point(on, dx, dy):
        "follow every arrow and count where they land"
        a, b = np.clip(np.round(yy + 6 * dy), 0, S - 1).astype(int), np.clip(np.round(xx + 6 * dx), 0, S - 1).astype(int); H = np.zeros((S, S)); np.add.at(H, (a[on], b[on]), 1); H = nd.gaussian_filter(H, 1.); seeds, n = nd.label((H == nd.maximum_filter(H, 5)) & (H > .8))
        if not n: return nd.label(on)[0] - 1
        c = np.array(nd.center_of_mass(seeds > 0, seeds, range(1, n + 1))); v = ((yy + 6 * dy)[..., None] - c[:, 0]) ** 2 + ((xx + 6 * dx)[..., None] - c[:, 1]) ** 2; return np.where(on, v.argmin(-1), -1)
    def judge(got, who):
        K = [k for k in np.unique(who) if k >= 0]; G = [k for k in np.unique(got) if k >= 0 and (got == k).sum() >= 8]; hit = sum(any(((got == j) & (who == k)).sum() / ((got == j) | (who == k)).sum() > .5 for j in G) for k in K); return len(G) == len(K), hit, len(K), len(G)
    tests = {"apart": many(300, 91, False), "touching": many(300, 92, True)}; res = {"ways": {}, "show": []}; Q = {}
    for s in range(3):
        torch.manual_seed(s); m = Net(); o = torch.optim.AdamW(m.parameters(), 3e-3); g = np.random.default_rng(s); tx, tw, ta = T(X), T(W >= 0), T(A); N = 1500
        for i in range(N):
            for q in o.param_groups: q["lr"] = 3e-3 * min(1, (i + 1) / 60) * (.5 + .5 * np.cos(np.pi * i / N))
            j = torch.tensor(g.integers(0, len(X), 16)); z = m(tx[j]); w = tw[j]; l = F.binary_cross_entropy_with_logits(z[:, 0], w) + ((z[:, 1:] - ta[j]).abs() * w[:, None]).sum() / w.sum(); o.zero_grad(); l.backward(); o.step()
        for name, (x, who, _) in tests.items():
            with torch.no_grad(): z = m(T(x)).numpy()
            for i in range(len(x)):
                on = z[i, 0] > 0; R = {"pieces that hang together": nd.label(on)[0] - 1, "cut at the narrow places": cut(on), "arrows to the middle": point(on, z[i, 1], z[i, 2])}
                for k, got in R.items(): Q.setdefault(name, {}).setdefault(k, []).append(judge(got, who[i]))
                if s == 0 and name == "touching" and i < 6: res["show"].append({"px": ["".join(str(min(9, int(v * 10))) for v in r) for r in x[i]], "true": ["".join(".abcdefgh"[v + 1] for v in r) for r in who[i]], "ways": {k: ["".join(".abcdefghijklmnopq"[min(v, 16) + 1] for v in r) for r in got] for k, got in R.items()}, "arrows": [[int(round(v * 6)) if on[a, b] else 0 for b, v in enumerate(r)] for q in (1, 2) for a, r in enumerate(z[i, q])]})
            if name == "apart": res["pixels right"] = r3(np.mean([(z[i, 0] > 0) == (who[i] >= 0) for i in range(len(x))]))
    for name, d in Q.items():
        res["ways"][name] = {k: {"counted right": r3(np.mean([v[0] for v in L])), "cells found": r3(sum(v[1] for v in L) / sum(v[2] for v in L)), "counted": r2(np.mean([v[3] for v in L])), "there": r2(np.mean([v[2] for v in L]))} for k, L in d.items()}; print(name, res["ways"][name], flush=True)
    res["weights"] = sum(p.numel() for p in m.parameters()); res["trained on"] = len(X); return res


def part_runs():
    "a notebook of real runs, as somebody tinkers with a small network; and what the best of many is worth on fresh rows"
    torch, nn, F = torch1(); from sklearn.datasets import load_digits
    D = load_digits(); q = np.random.default_rng(3).permutation(1797); X, y0 = torch.tensor(D.data[q] / 16, dtype=torch.float32), torch.tensor(D.target[q]); n = 300; V, T = slice(n, n + 150), slice(n + 150, 1797)
    old = y0.numpy().copy(); g = np.random.default_rng(1); w = g.random(n) < .2; old[:n][w] = g.integers(0, 10, int(w.sum())); Y = {"first export": torch.tensor(old), "cleaned": y0}
    def run(step, width, batch, rows, start, steps=400):
        y = Y[rows]; torch.manual_seed(start); g = torch.Generator().manual_seed(start); m = nn.Sequential(nn.Linear(64, width), nn.ReLU(), nn.Linear(width, 10)); o = torch.optim.SGD(m.parameters(), step, momentum=.9)
        for i in range(steps): j = torch.randint(n, (batch,), generator=g); o.zero_grad(); F.cross_entropy(m(X[j]), y[j]).backward(); o.step()
        with torch.no_grad(): p = m(X).argmax(1) == y0
        return r3(p[V].float().mean()), r3(p[T].float().mean())
    L = [(.03, 32, 32, "first export", 0), (.1, 32, 32, "first export", 0), (.1, 128, 32, "first export", 0), (.1, 128, 32, "cleaned", 0), (.1, 32, 32, "cleaned", 0), (.03, 128, 32, "cleaned", 1), (.1, 128, 32, "cleaned", 1), (.1, 128, 32, "cleaned", 2), (.1, 128, 8, "cleaned", 0), (.03, 128, 128, "cleaned", 0)]
    res = {"runs": [dict(zip(("step", "width", "batch", "rows", "start"), r)) | dict(zip(("right", "fresh"), run(*r))) for r in L]}; g = np.random.default_rng(0)
    many = [run(float(g.choice([.01, .03, .1, .2])), int(g.choice([32, 64, 128])), int(g.choice([16, 32, 64])), "cleaned", 100 + i) for i in range(60)]; A = np.array(many); b = A[:, 0].argmax()
    pick = [A[(k := g.choice(60, 30, replace=False))][A[k, 0].argmax()] for _ in range(500)]; one = np.array([run(.1, 128, 32, "cleaned", 200 + s) for s in range(12)])
    res |= {"sixty": {"best looks like": r3(A[b, 0]), "best is": r3(A[b, 1]), "of thirty, looks like": r3(np.mean([p[0] for p in pick])), "of thirty, is": r3(np.mean([p[1] for p in pick])), "typical looks like": r3(np.median(A[:, 0])), "typical is": r3(np.median(A[:, 1]))}, "same settings": {"from": r3(one[:, 0].min()), "to": r3(one[:, 0].max()), "mean": r3(one[:, 0].mean()), "fresh": r3(one[:, 1].mean())}, "checked on": 150, "fresh rows": 1797 - n - 150}
    for r in res["runs"]: print(r)
    print(res["sixty"], res["same settings"]); return res


def main():
    args = [a for a in sys.argv[1:] if not a.startswith("--")]; check = "--check" in sys.argv; bad = []; DIR.mkdir(exist_ok=True)
    for n in args:
        t = time.time(); v = json.loads(json.dumps(globals()["part_" + n]())); f = DIR / f"{n}.json"; print(f"{n}: {time.time() - t:.0f} s", flush=True)
        if check:
            bad += [n] if v != json.loads(f.read_text(encoding="utf8")) else []; continue
        tmp = f.with_suffix(".tmp"); tmp.write_text(json.dumps(v, ensure_ascii=False, separators=(",", ":")), encoding="utf8"); os.replace(tmp, f)
    if check: print("different: " + ", ".join(bad) if bad else "same as stored")
    return bool(bad)


if __name__ == "__main__":
    raise SystemExit(main())
