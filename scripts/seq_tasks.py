"""The second half of the numbers behind the "Recurrent networks" track: jobs that feel like real ones.

    python scripts/seq_tasks.py nino numbers     # run these parts and store their numbers
    python scripts/seq_tasks.py --check nino     # run them and compare

Same tools and same files as scripts/seq_cases.py. It also writes the small trained networks that the labs run live
(src/data/seqNets.json): weights as whole numbers from -127 to 127 with one scale for each table.
"""
import base64

from seq_cases import *
import seq_cases as sc

STR = str


def pack(net, m, names=None):
    "one of the M networks, rounded to 8 bits"
    out = {"d": net.d}
    for k in names or net.p:
        w = net.p[k][m].detach().numpy()
        top = float(np.abs(w).max()) or 1.
        out[k] = [list(w.shape), float("%.5g" % (top / 127)), base64.b64encode(np.round(w / top * 127).astype(np.int8).tobytes()).decode()]
    return out


def rounded(net):
    "the same rounding, applied to the whole stack, so that what we measure is what the lab runs"
    with torch.no_grad():
        for k, w in net.p.items():
            top = w.flatten(1).abs().max(1).values.view((-1,) + (1,) * (w.dim() - 1))
            w.copy_(torch.round(w / top * 127) * top / 127)


# ---------------------------------------------------------------- small networks for the labs
def part_live():
    "the sentences again, with networks small enough to look into"
    te = {k: sentences(np.random.default_rng(900 + k), 500, [k]) for k in range(13)}
    pool = [sentences(np.random.default_rng(5000 + i), 64, range(9)) for i in range(150)]
    res = {}
    for name, kind, d, M in (("tiny", "RNN", 4, 12), ("RNN", "RNN", 16, 5), ("GRU", "GRU", 16, 5), ("LSTM", "LSTM+", 16, 5)):
        net = Rec(kind, M, len(VOCAB), d, 2, range(M), emb=8)
        opt = Adam(list(net.p.values()), [.01] * M, 2500)
        rg = np.random.default_rng(1)
        for i in range(2500):
            X, v, m = pool[rg.integers(len(pool))]
            h = net.states(net.embed(X[:, :-1]))
            opt.step(ce(net.out(h[:, torch.arange(len(X)), v - 1]), m).sum())
        rounded(net)
        with torch.no_grad():
            acc = np.stack([(net.out(net.states(net.embed(X[:, :-1]))[:, torch.arange(500), v - 1]).argmax(-1) == m).float().mean(1).numpy() for X, v, m in te.values()], 1)
        order = np.argsort(acc.mean(1))
        j = int(order[-1] if name == "tiny" else order[len(order) // 2])
        res[name] = {"acc": [r3(a) for a in acc[j]], "all": [r3(a) for a in acc.mean(1)], "size": net.size()}
        nets[name] = pack(net, j)
        print(name, res[name], flush=True)
    nets["vocab"] = VOCAB
    facts["live"] = res


def unpack(p):
    get = lambda q: np.frombuffer(base64.b64decode(q[2]), np.int8).reshape(q[0]).astype(np.float32) * q[1]
    return {k: (get(v) if k != "d" else v) for k, v in p.items()}


def part_far():
    "the networks of the labs, on sentences far longer than any they were trained on"
    N = json.loads(NETS.read_text(encoding="utf-8"))
    sig = lambda v: 1 / (1 + np.exp(-v))
    gaps = [8, 12, 20, 50, 100, 200]
    res = {"gaps": gaps}
    for name in ("tiny", "RNN", "GRU", "LSTM"):
        p, row = unpack(N[name]), []
        d = p["d"]
        for k in gaps:
            X, v, m = sentences(np.random.default_rng(70 + k), 400, [k])
            X, v, m = X.numpy(), v.numpy(), m.numpy()
            h = c = np.zeros((400, d), np.float32)
            keep = np.zeros((400, d), np.float32)
            for t in range(X.shape[1]):
                a, u = p["E"][X[:, t]] @ p["W0"] + p["b0"], h @ p["U0"]
                if name in ("tiny", "RNN"):
                    h = np.tanh(a + u)
                elif name == "GRU":
                    r, z = sig(a[:, :d] + u[:, :d]), sig(a[:, d:2 * d] + u[:, d:2 * d])
                    h = z * h + (1 - z) * np.tanh(a[:, 2 * d:] + r * u[:, 2 * d:])
                else:
                    a = a + u
                    c = sig(a[:, d:2 * d]) * c + sig(a[:, :d]) * np.tanh(a[:, 2 * d:3 * d])
                    h = sig(a[:, 3 * d:]) * np.tanh(c)
                keep = np.where((t == v - 1)[:, None], h, keep)
            row.append(r3(((keep @ p["O"] + p["c"]).argmax(1) == m).mean()))
        res[name] = row
        print(name, row, flush=True)
    facts["far"] = res


def part_sort():
    "which of 20 forums is a post from? Counting words against reading them in order"
    from sklearn.datasets import fetch_20newsgroups
    from sklearn.feature_extraction.text import TfidfVectorizer
    from sklearn.linear_model import LogisticRegression
    get = lambda s: fetch_20newsgroups(subset=s, remove=("headers", "footers", "quotes"), download_if_missing=False)
    A, B = get("train"), get("test")
    tok = lambda t: re.findall(r"[a-z]+(?:'[a-z]+)?", t.lower())
    ta, tb = [tok(t) for t in A.data], [tok(t) for t in B.data]
    c = Counter(w for t in ta for w in t)
    ix = {w: i + 2 for i, (w, _) in enumerate(c.most_common(20000))}
    vec = TfidfVectorizer(tokenizer=lambda t: t, lowercase=False, token_pattern=None, vocabulary={w: i - 2 for w, i in ix.items()}, sublinear_tf=True)
    Xa, Xb = vec.fit_transform(ta), vec.transform(tb)
    res = {"train": len(ta), "test": len(tb), "vocab": len(ix)}
    res["bag"] = max(r3((LogisticRegression(C=C, max_iter=300).fit(Xa, A.target).predict(Xb) == B.target).mean()) for C in (3., 10.))
    print("bag", res["bag"], flush=True)
    L = 100
    def pad(T):
        X = np.zeros((len(T), L), int)
        n = np.zeros(len(T), int)
        for i, t in enumerate(T):
            q = [ix.get(w, 1) for w in t[:L]] or [1]
            X[i, :len(q)], n[i] = q, len(q)
        return torch.tensor(X), torch.tensor(n)
    (Pa, na), (Pb, nb) = pad(ta), pad(tb)
    ya, yb = torch.tensor(A.target), B.target
    F = torch.nn.functional
    for name in ("mean of word vectors", "GRU, largest value", "GRU, last state"):
        acc = []
        for seed in range(3):
            torch.manual_seed(seed)
            E = torch.nn.Embedding(20002, 100, padding_idx=0)
            G = torch.nn.GRU(100, 64, batch_first=True, bidirectional=True)
            D, O = torch.nn.Dropout(.4), torch.nn.Linear(100 if "mean" in name else 128, 20)
            ps = [*E.parameters(), *O.parameters()] + ([] if "mean" in name else [*G.parameters()])
            def f(X, n):
                m = (X > 0).float()[..., None]
                e = D(E(X))
                if "mean" in name:
                    return O(D((e * m).sum(1) / m.sum(1).clamp(min=1)))
                h, _ = G(e)                                                     # texts of nearly the same length lie together, so filling is short
                if "last" in name:
                    r = torch.arange(len(X))
                    return O(D(torch.cat([h[r, n - 1, :64], h[:, 0, 64:]], 1)))
                return O(D((h - 9 * (1 - m)).amax(1)))
            EPOCHS = 12
            order_ = torch.argsort(na + torch.rand(len(na)))
            bs = [q for q in order_.split(64)]
            opt = torch.optim.Adam(ps, 4e-3)
            sch = torch.optim.lr_scheduler.LambdaLR(opt, lambda i: .5 + .5 * math.cos(math.pi * min(1, i / (EPOCHS * len(bs)))))
            rows = []
            for ep in range(EPOCHS):
                for m in (E, G, D, O):
                    m.train()
                for j in torch.randperm(len(bs)).tolist():
                    q = bs[j]
                    loss = F.cross_entropy(f(Pa[q][:, :int(na[q].max())], na[q]), ya[q])
                    opt.zero_grad(), loss.backward(), torch.nn.utils.clip_grad_norm_(ps, 1.), opt.step(), sch.step()
                for m in (E, G, D, O):
                    m.eval()
                with torch.no_grad():
                    p = torch.cat([f(Pb[i:i + 256], nb[i:i + 256]).argmax(1) for i in range(0, len(Pb), 256)]).numpy()
                rows.append(float((p == yb).mean()))
            acc.append(max(rows))                       # the best moment, chosen on the test posts: a gift to the networks
            print(name, seed, [r3(v) for v in rows], flush=True)
        res[name] = {"mean": r3(np.mean(acc)), "starts": [r3(a) for a in acc]}
    facts["sort"] = res


def part_text():
    "real text, letter by letter: when does a trained network overtake counting?"
    al = LETTERS
    tr, te = letters()
    V, ix = len(al), {c: i for i, c in enumerate(al)}
    res = {"letters": len(tr), "kinds": V, "count": {}}
    N = 8
    tabs = [defaultdict(Counter) for _ in range(N + 1)]
    some = tr[:4_000_000]
    for k in range(N + 1):
        c = tabs[k]
        for i in range(k, len(some)):
            c[some[i - k:i]][some[i]] += 1
    for n in (1, 2, 3, 4, 5, 6, 7, 8):
        b = 0.
        for i in range(N, len(te)):
            p = 1 / V
            for k in range(n + 1):
                q = tabs[k].get(te[i - k:i])
                if q:
                    s, u = sum(q.values()), len(q)
                    p = (q[te[i]] + u * p) / (s + u)
            b -= math.log2(p)
        res["count"][str(n)] = r3(b / (len(te) - N))
        print("counting", n, res["count"][str(n)], flush=True)
    del tabs
    a, v = torch.tensor([ix[c] for c in tr]), torch.tensor([ix[c] for c in te])
    n = (len(v) - 1) // 200
    W, Y = v[:n * 200].reshape(n, 200), v[1:n * 200 + 1].reshape(n, 200)
    torch.manual_seed(0)
    E, L, O = torch.nn.Embedding(V, 48), torch.nn.LSTM(48, 256, batch_first=True), torch.nn.Linear(256, V)
    with torch.no_grad():
        L.bias_hh_l0[256:512] = 1.
    ps = [*E.parameters(), *L.parameters(), *O.parameters()]
    opt, STEPS = torch.optim.Adam(ps, 3e-3), 8000
    sch = torch.optim.lr_scheduler.LambdaLR(opt, lambda i: .5 + .5 * math.cos(math.pi * i / STEPS))
    t0, rows = time.time(), []
    for i in range(1, STEPS + 1):
        j = torch.randint(len(a) - 129, (32,))
        X = torch.stack([a[k:k + 129] for k in j])
        l = torch.nn.functional.cross_entropy(O(L(E(X[:, :-1]))[0]).reshape(-1, V), X[:, 1:].reshape(-1))
        opt.zero_grad(), l.backward(), torch.nn.utils.clip_grad_norm_(ps, 1.), opt.step(), sch.step()
        if i in (125, 250, 500, 1000, 2000, 4000, 8000):
            with torch.no_grad():
                b = torch.nn.functional.cross_entropy(O(L(E(W))[0]).reshape(-1, V), Y.reshape(-1)).item() / math.log(2)
            rows.append([i, r3(b), round((time.time() - t0) / 60, 1)])
            print("LSTM", rows[-1], flush=True)
    res["lstm"] = rows
    res["size"] = sum(p.numel() for p in ps)
    facts["text"] = res


# ---------------------------------------------------------------- where do the spaces go?
def glue(P, rng, n, L):
    "n stretches of L letters without their spaces; 1 where a word ends"
    X, Y = np.zeros((n, L), int), np.zeros((n, L), int)
    for i in range(n):
        while True:
            w = P[rng.integers(len(P))]
            s = "".join(w)
            if len(s) > L + 5:
                break
        ends = np.zeros(len(s), int)
        ends[np.cumsum([len(q) for q in w]) - 1] = 1
        a = rng.integers(0, len(s) - L + 1)
        X[i], Y[i] = [ord(c) - 97 for c in s[a:a + L]], ends[a:a + L]
    return X, Y


def f1(p, y):
    p, y = np.asarray(p, bool), np.asarray(y, bool)
    return 2 * (p & y).sum() / max(1, p.sum() + y.sum())


class Both:
    "one network from the left, one from the right, and one answer from the two"

    def __init__(s, M, d, seeds, L=1, ways="lr", drop=0.):
        s.n = {w: Rec("GRU", M, 26, d, 1, [q + 100 * i for q in seeds], emb=24, layers=L) for i, w in enumerate(ways)}
        s.drop = drop

    def params(s):
        return [q for n in s.n.values() for q in n.p.values()]

    def __call__(s, x, train=False):
        z = 0
        for w, n in s.n.items():
            v = n.embed(x if w == "l" else x.flip(1))
            h = n.states(v)
            if train and s.drop:
                h = torch.nn.functional.dropout(h, s.drop)
            o = n.out(h)[..., 0]
            z = z + (o if w == "l" else o.flip(2))
        return z


def spaces_data():
    P = [[re.sub("'", "", w) for w in p if w[0].isalpha()] for p in words_of(posts())]
    P = [p for p in P if len(p) >= 25]
    order = np.random.default_rng(0).permutation(len(P))
    return [P[i] for i in order[:-1500]], [P[i] for i in order[-1500:]]


def fit_spaces(net, tr, steps, lr, M):
    rg = np.random.default_rng(1)
    X, Y = glue(tr, rg, 24000, 48)
    X, Y = torch.tensor(X), torch.tensor(Y, dtype=torch.float32)
    opt = Adam(net.params(), [lr] * M, steps)
    for i in range(steps):
        j = torch.tensor(rg.integers(0, len(X), 48))
        z = net(X[j], train=True)
        opt.step(torch.nn.functional.binary_cross_entropy_with_logits(z, Y[j].expand_as(z), reduction="none").flatten(1).mean(1).sum())


def part_spaces():
    tr, te = spaces_data()
    Xt, Yt = glue(te, np.random.default_rng(5), 600, 80)
    mid = slice(10, 70)                       # the edges of a stretch are unfair to whoever reads towards them
    X = torch.tensor(Xt)
    res = {"test": int(Yt[:, mid].size), "ends": r3(Yt[:, mid].mean())}
    # rival 1: count what happens after the last a letters and before the next b
    A, B = glue(tr, np.random.default_rng(6), 60000, 80)
    for a, b in ((3, 0), (0, 3), (2, 2), (3, 3)):
        # from the letters around a gap to how often a word ended there; longer views lean on shorter ones
        t = defaultdict(lambda: [0, 0])
        for x, y in zip(A, B):
            s = "".join(chr(c + 97) for c in x)
            for i in range(3, 76):
                for q in range(1, max(a, b) + 1):
                    k = t[s[i + 1 - min(a, q):i + 1], s[i + 1:i + 1 + min(b, q)]]
                    k[y[i]] += 1
        P = np.zeros_like(Yt, float)
        for n, x in enumerate(Xt):
            s = "".join(chr(c + 97) for c in x)
            for i in range(3, 76):
                p = .2
                for q in range(1, max(a, b) + 1):
                    k = t.get((s[i + 1 - min(a, q):i + 1], s[i + 1:i + 1 + min(b, q)]))
                    if k:
                        p = (k[1] + 2 * p) / (k[0] + k[1] + 2)
                P[n, i] = p
        res[f"count {a} {b}"] = r3(f1(P[:, mid] > .5, Yt[:, mid]))
        print("count", a, b, res[f"count {a} {b}"], flush=True)
    # rival 2: a list of words with their counts, and the split whose words are the most frequent
    c = Counter(w for p in tr for w in p)
    N = sum(c.values())
    lp = {w: math.log(k / N) for w, k in c.items()}
    unk = lambda n: math.log(10 / N) - n * math.log(10)
    P = np.zeros_like(Yt)
    for n, x in enumerate(Xt):
        s = "".join(chr(q + 97) for q in x)
        bestv, back = [0.] + [-1e9] * len(s), [0] * (len(s) + 1)
        for i in range(1, len(s) + 1):
            for j in range(max(0, i - 20), i):
                v = bestv[j] + lp.get(s[j:i], unk(i - j))
                if v > bestv[i]:
                    bestv[i], back[i] = v, j
        i = len(s)
        while i:
            P[n, i - 1] = 1
            i = back[i]
    res["word list"] = r3(f1(P[:, mid], Yt[:, mid]))
    print("word list", res["word list"], flush=True)
    M, STEPS = 3, 2000
    for name, ways, d, L, drop in (("left", "l", 92, 1, 0), ("right", "r", 92, 1, 0), ("both", "lr", 62, 1, 0), ("both, 2 layers", "lr", 45, 2, 0), ("both, 3 layers", "lr", 37, 3, 0), ("both, dropout", "lr", 62, 1, .2)):
        t0 = time.time()
        net = Both(M, d, range(M), L, ways, drop)
        fit_spaces(net, tr, STEPS, .008, M)
        with torch.no_grad():
            z = net(X).numpy() > 0
        a = [f1(z[m][:, mid], Yt[:, mid]) for m in range(M)]
        res[name] = {"mean": r3(np.mean(a)), "starts": [r3(q) for q in a], "size": sum(n.size() for n in net.n.values())}
        print(name, res[name], "%.0fs" % (time.time() - t0), flush=True)
        if name == "both":
            rounded(net.n["l"]), rounded(net.n["r"])
            with torch.no_grad():
                z = net(X).numpy() > 0
            a = [f1(z[m][:, mid], Yt[:, mid]) for m in range(M)]
            m = int(np.argsort(a)[1])
            res["live"] = r3(a[m])
            nets["spaces"] = {w: pack(n, m) for w, n in net.n.items()}
    facts["spaces"] = res


def part_wider():
    "one layer with as many weights as the two and three layers of the last part"
    tr, te = spaces_data()
    Xt, Yt = glue(te, np.random.default_rng(5), 600, 80)
    net = Both(3, 73, range(3))
    fit_spaces(net, tr, 2000, .008, 3)
    with torch.no_grad():
        z = net(torch.tensor(Xt)).numpy() > 0
    a = [f1(z[m][:, 10:70], Yt[:, 10:70]) for m in range(3)]
    facts["wider"] = {"mean": r3(np.mean(a)), "starts": [r3(q) for q in a], "size": sum(n.size() for n in net.n.values())}
    print(facts["wider"], flush=True)


def part_mix():
    "the word list and the network of the lab, together: the best split by the sum of both"
    tr, te = spaces_data()
    N = json.loads(NETS.read_text(encoding="utf-8"))["spaces"]
    sig = lambda v: 1 / (1 + np.exp(-v))
    def votes(X, w):
        p = unpack(N[w])
        d, B = p["d"], len(X)
        h, out = np.zeros((B, d), np.float32), []
        for t in range(X.shape[1]):
            a, u = p["E"][X[:, t]] @ p["W0"] + p["b0"], h @ p["U0"]
            r, z = sig(a[:, :d] + u[:, :d]), sig(a[:, d:2 * d] + u[:, d:2 * d])
            h = z * h + (1 - z) * np.tanh(a[:, 2 * d:] + r * u[:, 2 * d:])
            out.append((h @ p["O"] + p["c"])[:, 0])
        return np.stack(out, 1)
    c = Counter(w for p in tr for w in p)
    n = sum(c.values())
    def split(s, z, k, words=1.):
        "k: how much the network's votes count"
        v, back = [0.] + [-1e9] * len(s), [0] * (len(s) + 1)
        inside = np.concatenate([[0.], np.cumsum(-np.logaddexp(0, z))])                 # log-chance that no word ends here
        ends = -np.logaddexp(0, -z)
        for i in range(1, len(s) + 1):
            for j in range(max(0, i - 20), i):
                w = c.get(s[j:i])
                q = v[j] + words * (math.log(w / n) if w else math.log(10 / n) - (i - j) * math.log(10)) + k * (inside[i - 1] - inside[j] + ends[i - 1])
                if q > v[i]:
                    v[i], back[i] = q, j
        out, i = np.zeros(len(s), int), len(s)
        while i:
            out[i - 1], i = 1, back[i]
        return out
    mid, res = slice(10, 70), {}
    for name, seed, m in (("choose", 8, 300), ("test", 5, 600)):
        X, Y = glue(te if name == "test" else tr[-1500:], np.random.default_rng(seed), m, 80)
        z = votes(X, "l") + votes(X[:, ::-1], "r")[:, ::-1]
        S = ["".join(chr(q + 97) for q in x) for x in X]
        ks = (0., .25, .5, 1., 2., 4.) if name == "choose" else (0., res["k"])
        rows = {k: f1(np.stack([split(a, b, k) for a, b in zip(S, z)])[:, mid], Y[:, mid]) for k in ks}
        if name == "choose":
            res["k"] = max(rows, key=rows.get)
            res["sweep"] = [[k, r3(v)] for k, v in rows.items()]
        else:
            res["list"], res["both"], res["network"] = r3(rows[0.]), r3(rows[res["k"]]), r3(f1(z[:, mid] > 0, Y[:, mid]))
        print(name, rows, flush=True)
    show = []
    for t in ("nowhere", "thisisnowhere", "wearenowhere", "togetherwecan", "therapistsaidso", "ithinkkubernetesisfine", "myneighbourshlomoisnice"):
        X = np.array([[ord(q) - 97 for q in t]])
        z = (votes(X, "l") + votes(X[:, ::-1], "r")[:, ::-1])[0]
        cut = lambda y: "".join(q + (" " if a else "") for q, a in zip(t, y)).strip()
        show.append([t, cut(split(t, z, 0.)), cut(z > 0), cut(split(t, z, res["k"]))])
        print(show[-1], flush=True)
    res["show"] = show
    facts["mix"] = res


# ---------------------------------------------------------------- the temperature of the sea, month by month
def part_nino():
    import statsmodels.api as sm
    d = sm.datasets.elnino.load_pandas().data
    y = d.iloc[:, 1:].to_numpy(float).ravel()               # 1950 to 2010, 732 months
    n1, n2 = 40 * 12, 50 * 12                                # learn on 1950 to 1989, choose on the nineties, test from 2000
    test = np.arange(n2, len(y))
    rm = lambda p, t: float(np.sqrt(np.mean((p - y[t]) ** 2)))
    res = {"months": len(y), "test": len(test), "values": [round(float(v), 2) for v in y]}
    for h in (1, 3, 6):
        q = {}
        q["the same as now"] = rm(y[test - h], test)
        q["the same month last year"] = rm(y[test - 12], test)
        mean = np.array([y[:n2][m::12].mean() for m in range(12)])
        q["the usual for the month"] = rm(mean[test % 12], test)
        a = y - mean[np.arange(len(y)) % 12]
        fit = lambda k: float((a[h:k] * a[:k - h]).sum() / (a[:k - h] ** 2).sum())
        phi = fit(n2)
        q["usual plus part of today's surprise"] = rm(mean[test % 12] + phi * a[test - h], test)
        res[f"phi {h}"] = r3(phi)
        # a straight line on the last 12 months
        def lin(k, lam=1.):
            T = np.arange(12 + h, k)
            F = lambda T: np.stack([y[T - h - j] - 23 for j in range(12)] + [np.ones(len(T))] + [(T % 12 == m) * 1. for m in range(12)], 1)
            G = F(T)
            w = np.linalg.solve(G.T @ G + lam * np.eye(G.shape[1]), G.T @ (y[T] - 23))
            return lambda T: F(T) @ w + 23
        q["a straight line on 12 months"] = rm(lin(n2)(test), test)
        # recurrent networks: read 24 months, answer for h months on. Size and training time chosen on the nineties
        z = (y - y[:n1].mean()) / y[:n1].std()
        S = 5
        def windows(T):
            return torch.tensor(np.stack([np.stack([z[T - h - j], np.cos(2 * np.pi * (T - h - j) / 12), np.sin(2 * np.pi * (T - h - j) / 12)], -1) for j in range(23, -1, -1)], 1), dtype=torch.float32)
        def train(kind, dd, steps, k, evals):
            net = Rec(kind, S, None, dd, 1, range(S), emb=3)
            opt = Adam(list(net.p.values()), [.01] * S, None)
            T = np.arange(24 + h, k)
            W, Y = windows(T), torch.tensor(z[T], dtype=torch.float32)
            rg = np.random.default_rng(0)
            ev = {b: windows(v) for b, v in evals.items()}
            rows = {b: [] for b in evals}
            for i in range(steps):
                j = torch.tensor(rg.integers(0, len(T), 48))
                p = net.out(net.states(W[j].expand(S, -1, -1, -1))[:, :, -1])[..., 0]
                opt.step(((p - Y[j]) ** 2).mean(1).sum())
                if (i + 1) % 100 == 0:
                    with torch.no_grad():
                        for b, v in ev.items():
                            rows[b].append((net.out(net.states(v.expand(S, -1, -1, -1))[:, :, -1])[..., 0]).numpy() * y[:n1].std() + y[:n1].mean())
            return rows
        val = np.arange(n1, n2)
        for kind in ("RNN", "GRU"):
            pick = None
            for dd in (8, 16, 32):
                rows = train(kind, dd, 1200, n1, {"v": val})["v"]
                for i, p in enumerate(rows):
                    e = np.mean([rm(p[s], val) for s in range(S)])
                    if pick is None or e < pick[0]:
                        pick = (e, dd, (i + 1) * 100)
            p = train(kind, pick[1], pick[2], n2, {"t": test})["t"][-1]
            e = [rm(p[s], test) for s in range(S)]
            q[kind] = float(np.mean(e))
            q[kind + ", five together"] = rm(p.mean(0), test)
            res[f"{kind} {h}"] = {"size": pick[1], "steps": pick[2], "starts": [r3(v) for v in e]}
            if kind == "GRU":
                res[f"path {h}"] = [round(float(v), 2) for v in p.mean(0)]
        res[f"line {h}"] = [round(float(v), 2) for v in mean[test % 12] + phi * a[test - h]]
        res[str(h)] = {k: r3(v) if "N" in k or "GRU" in k else round(v, 4) for k, v in q.items()}
        print(h, res[str(h)], res[f"GRU {h}"], res[f"RNN {h}"], flush=True)
    facts["nino"] = res


# ---------------------------------------------------------------- numbers in words, from English to French
EN = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split()
TEN = "x x twenty thirty forty fifty sixty seventy eighty ninety".split()
FR = "zéro un deux trois quatre cinq six sept huit neuf dix onze douze treize quatorze quinze seize dix-sept dix-huit dix-neuf".split()
DIX = "x x vingt trente quarante cinquante soixante".split()


def english(n):
    if n >= 1000:
        r = n % 1000
        return english(n // 1000) + ["thousand"] + ((["and"] if r < 100 else []) + english(r) if r else [])
    if n >= 100:
        return [EN[n // 100], "hundred"] + (["and"] + english(n % 100) if n % 100 else [])
    return [EN[n]] if n < 20 else [TEN[n // 10]] + ([EN[n % 10]] if n % 10 else [])


def french(n, last=True, swiss=False):
    "last: nothing follows, so quatre-vingts and deux cents keep their s"
    if n >= 1000:
        k, r = divmod(n, 1000)
        return ([] if k == 1 else french(k, False, swiss)) + ["mille"] + (french(r, last, swiss) if r else [])
    if n >= 100:
        k, r = divmod(n, 100)
        return ([] if k == 1 else [FR[k]]) + ["cents" if k > 1 and not r and last else "cent"] + (french(r, last, swiss) if r else [])
    if n < 20:
        return FR[n].split("-")
    t, u = divmod(n, 10)
    if swiss and t in (7, 9):
        return [{7: "septante", 9: "nonante"}[t]] + (["et", "un"] if u == 1 else [FR[u]] if u else [])
    if t in (7, 9):
        head, tail = (["soixante"] if t == 7 else ["quatre", "vingt"]), FR[10 + u].split("-")
        return head + (["et"] if n == 71 else []) + tail
    if t == 8:
        return ["quatre", "vingts" if not u and last else "vingt"] + ([FR[u]] if u else [])
    return [DIX[t]] + (["et", "un"] if u == 1 else [FR[u]] if u else [])


EV = ["-"] + sorted({w for n in list(range(100)) + [100, 1000, 1101] for w in english(n)})
FV = ["-", "<", "."] + sorted({w for n in list(range(100)) + [100, 200, 1000] for w in french(n)})


class Pair:
    "a reader and a writer. The reader's last state becomes the writer's first"

    def __init__(s, M, d, seeds, a=None, b=None, emb=32):
        s.a, s.b = Rec("GRU", M, a or len(EV), d, 1, seeds, emb=emb), Rec("GRU", M, b or len(FV), d, b or len(FV), [q + 50 for q in seeds], emb=emb)
        s.M = M

    def params(s):
        return [q for k, q in s.a.p.items() if k not in "Oc"] + list(s.b.p.values())

    def read(s, x, n):
        "x [batch, time] padded with 0 at the end, n the lengths"
        h = s.a.states(s.a.embed(x))
        return (h[:, torch.arange(len(x)), n - 1],)

    def write(s, h, y, share=1., rng=None):
        "y starts with <. share: how often the writer is handed the right word instead of its own"
        w, out = y[:, 0].expand(s.M, -1), []
        for t in range(y.shape[1] - 1):
            h = s.b.cell(0, s.b.embed(w[..., None])[:, :, 0], h)
            z = s.b.out(h[0])
            out.append(z)
            w = y[:, t + 1].expand(s.M, -1) if share >= 1 or rng.random() < share else z.argmax(-1)
        return torch.stack(out, 2)

    def greedy(s, h, L, start=1, stop=2):
        w = torch.full((s.M, h[0].shape[1]), start)
        out, done = [], torch.zeros_like(w, dtype=torch.bool)
        for _ in range(L):
            h = s.b.cell(0, s.b.embed(w[..., None])[:, :, 0], h)
            w = s.b.out(h[0]).argmax(-1)
            w = torch.where(done, torch.zeros_like(w), w)
            out.append(w)
            done |= w == stop
        return torch.stack(out, 2)


def number_data():
    rng = np.random.default_rng(0)
    pick = []
    while len(pick) < 5000:
        k = int(rng.integers(2, 7))
        n = int(rng.integers(10 ** (k - 1), 10 ** k))
        if n not in pick:
            pick.append(n)
    def tensors(ns):
        A, B = [[EV.index(w) for w in english(n)] for n in ns], [[1] + [FV.index(w) for w in french(n)] + [2] for n in ns]
        X, Y = np.zeros((len(ns), max(map(len, A))), int), np.zeros((len(ns), max(map(len, B))), int)
        for i, (a, b) in enumerate(zip(A, B)):
            X[i, :len(a)], Y[i, :len(b)] = a, b
        return torch.tensor(X), torch.tensor([len(a) for a in A]), torch.tensor(Y)
    tr, te = pick[:4000] + list(range(10)), pick[4000:]
    return tr, te, tensors(tr), tensors(te)


def beam(net, m, h, width, L=16):
    "best sentences of network m for one state h [d], by summed log-probability"
    b = net.b
    P = {k: q[m] for k, q in b.p.items()}
    one = lambda w, H: _gru(P, b.d, P["E"][w], H)
    keep = [(0., [1], h[None])]
    done = []
    for _ in range(L):
        new = []
        H = torch.cat([q[2] for q in keep])
        H = one(torch.tensor([q[1][-1] for q in keep]), H)
        lp = torch.log_softmax(H @ P["O"] + P["c"], -1)
        for i, (s, w, _) in enumerate(keep):
            v, j = lp[i].topk(min(width + 1, lp.shape[1]))
            new += [(s + float(a), w + [int(c)], H[i:i + 1]) for a, c in zip(v, j)]
        new.sort(key=lambda q: -q[0])
        done += [q for q in new[:width] if q[1][-1] == 2]
        keep = [q for q in new[:width] if q[1][-1] != 2]
        if not keep or (done and max(q[0] for q in done) > keep[0][0]):
            break
    best = max(done or keep, key=lambda q: q[0])
    return best[1][1:], best[0]


def _gru(P, d, x, h):
    a, c = x @ P["W0"] + P["b0"], h @ P["U0"]
    r, z = torch.sigmoid(a[:, :d] + c[:, :d]), torch.sigmoid(a[:, d:2 * d] + c[:, d:2 * d])
    return z * h + (1 - z) * torch.tanh(a[:, 2 * d:] + r * c[:, 2 * d:])


def bleu(cands, refs, N=4):
    "all sentences together, up to runs of N words"
    hit, tot, c, r = [0] * N, [0] * N, 0, 0
    for a, b in zip(cands, refs):
        c, r = c + len(a), r + len(b)
        for n in range(1, N + 1):
            x, y = Counter(tuple(a[i:i + n]) for i in range(len(a) - n + 1)), Counter(tuple(b[i:i + n]) for i in range(len(b) - n + 1))
            hit[n - 1] += sum(min(v, y[k]) for k, v in x.items())
            tot[n - 1] += sum(x.values())
    if min(hit) == 0:
        return 0.
    return math.exp(min(0., 1 - r / c)) * math.exp(sum(math.log(h / t) for h, t in zip(hit, tot)) / N)


def part_numbers():
    tr, te, (X, n, Y), (Xt, nt, Yt) = number_data()
    M, d, STEPS = 5, 64, 2400
    res = {"train": len(tr), "test": len(te), "en": len(EV) - 1, "fr": len(FV) - 3, "longest": [max(len(english(q)) for q in te), max(len(french(q)) for q in te)]}
    words = lambda q: [FV[i] for i in q if i > 2]
    def right(net, Z):
        ok = np.zeros(M)
        for m in range(M):
            ok[m] = np.mean([words(Z[m, i].tolist()) == french(te[i]) for i in range(len(te))])
        return ok
    for name, share in (("the right word", 1.), ("half and half", .5), ("its own word", 0.)):
        t0 = time.time()
        net = Pair(M, d, range(M))
        opt = Adam(net.params(), [.006] * M, STEPS)
        rg = np.random.default_rng(1)
        curve, mid = [], None
        for i in range(STEPS):
            j = torch.tensor(rg.integers(0, len(X), 64))
            L, K = int(n[j].max()), int((Y[j] > 0).sum(1).max())
            y = Y[j][:, :K]
            z = net.write(net.read(X[j][:, :L], n[j]), y, share, rg)
            opt.step(ce(z, y[:, 1:], (y[:, 1:] > 0).float()).sum())
            if (i + 1) % 300 == 0:
                with torch.no_grad():
                    Z = net.greedy(net.read(Xt, nt), 16)
                curve.append(right(net, Z))
                if i + 1 == 900 and share == 1:
                    res["early"] = beams(net, te, Xt, nt, words)
                    mid = [words(Z[0, q].tolist()) for q in range(len(te))]
                    res["wrong"] = [[te[q], mid[q]] for q in range(len(te)) if mid[q] != french(te[q])][:12]
        res[name] = {"curve": [r3(c.mean()) for c in curve], "starts": [r3(c) for c in curve[-1]]}
        print(name, res[name], "%.0fs" % (time.time() - t0), flush=True)
        if share == 1:
            res["end"] = beams(net, te, Xt, nt, words)
            rounded(net.a), rounded(net.b)
            with torch.no_grad():
                Z = net.greedy(net.read(Xt, nt), 16)
            a = right(net, Z)
            m = int(np.argsort(a)[len(a) // 2])
            res["live"] = r3(a[m])
            nets["numbers"] = {"en": EV, "fr": FV, "read": pack(net.a, m, ["E", "W0", "U0", "b0"]), "write": pack(net.b, m)}
            res["size"] = net.a.size() + net.b.size() - d - 1
    ns = [q for q in te]
    ref = [french(q) for q in ns]
    be = [french(q, swiss=True) for q in ns]
    differ = [i for i in range(len(ns)) if ref[i] != be[i]]
    res["belgian"] = {"bleu": r3(bleu(be, ref)), "differ": len(differ), "bleu differ": r3(bleu([be[i] for i in differ], [ref[i] for i in differ]))}
    wrong = []                                     # one word wrong each time: the number is wrong, the score is high
    rg = np.random.default_rng(3)
    unit = [w for w in FR[1:10]]
    for q in ref:
        k = [i for i, w in enumerate(q) if w in unit]
        w = list(q)
        if k:
            i = int(rg.choice(k))
            w[i] = STR(rg.choice([u for u in unit if u != w[i]]))
        wrong.append(w)
    res["one wrong word"] = {"bleu": r3(bleu(wrong, ref)), "right": r3(np.mean([a == b for a, b in zip(wrong, ref)]))}
    print(res["belgian"], res["one wrong word"], res["early"], res["end"], flush=True)
    facts["numbers"] = res


def beams(net, te, Xt, nt, words, N=400):
    "greedy and beams of several widths: whole numbers right, and whether the found sentence is at least as likely as the true one"
    out = {}
    with torch.no_grad():
        h = net.read(Xt[:N], nt[:N])[0]
        for w in (1, 2, 4, 8):
            a = [np.mean([words(beam(net, m, h[m, i], w)[0]) == french(te[i]) for i in range(N)]) for m in range(3)]
            out[STR(w)] = r3(np.mean(a))
    return out


# ---------------------------------------------------------------- everything through one vector
def part_squeeze():
    LS, STEPS, M = [2, 4, 8, 12, 16, 20], 1500, 3
    res = {"lengths": LS, "steps": STEPS}
    for d in (32, 64, 128):
        t0 = time.time()
        net = Pair(M, d, range(M), 12, 12, emb=16)
        opt = Adam(net.params(), [.006] * M, STEPS)
        g = torch.Generator().manual_seed(5)
        def lists(B, L):
            q = torch.randint(2, 12, (B, L), generator=g)
            return q, torch.cat([torch.ones(B, 1, dtype=torch.long), q], 1)
        for i in range(STEPS):
            L = int(torch.randint(1, 17, (1,), generator=g))
            x, y = lists(48, L)
            opt.step(ce(net.write(net.read(x, torch.full((48,), L)), y), x).sum())
        row = []
        with torch.no_grad():
            for L in LS:
                x, y = lists(400, L)
                row.append(r3((net.greedy(net.read(x, torch.full((400,), L)), L, 1, 0) == x).float().mean()))
        res[STR(d)] = row
        print(d, row, "%.0fs" % (time.time() - t0), flush=True)
    facts["squeeze"] = res


if __name__ == "__main__":
    run({k[5:]: f for k, f in list(globals().items()) if k.startswith("part_") and f.__module__ == "__main__"})
