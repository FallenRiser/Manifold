"""Every number behind the "Recurrent networks" track.

    python scripts/seq_cases.py count agree      # run these parts and store their numbers
    python scripts/seq_cases.py --check count    # run them and compare with what is stored

They write src/data/seqFacts.json, and the pages read their numbers from there. Processor only, three threads.
Many starts and step sizes go through one stack of matrices at the same time, so a sweep costs about as much as one run.
"""
import json
import math
import os
import pathlib
import re
import sys
import time
from collections import Counter, defaultdict

os.environ["CUDA_VISIBLE_DEVICES"] = ""
os.environ.setdefault("OMP_NUM_THREADS", "3")
import numpy as np
import torch

torch.set_num_threads(3)
ROOT = pathlib.Path(__file__).resolve().parents[1]
OUT = ROOT / "src" / "data" / "seqFacts.json"
NETS = ROOT / "src" / "data" / "seqNets.json"
facts, nets = {}, {}
r3 = lambda x: round(float(x), 3)
r4 = lambda x: round(float(x), 4)

# ---------------------------------------------------------------- the sentences: a verb kept away from its subject
NOUNS = ["dog", "cat", "king", "bird", "child", "friend", "teacher", "sailor"]
VERBS = ["run", "sleep", "sing", "wait", "laugh", "fall"]
PREPS = ["near", "behind", "with", "under"]
WHEN = ["today", "often", "now"]
many = lambda n: "children" if n == "child" else n + "s"
VOCAB = ["-", "the", ".", ","] + WHEN + PREPS + [f(n) for n in NOUNS for f in (str, many)] + [v + s for v in VERBS for s in ("s", "")]
IX = {w: i for i, w in enumerate(VOCAB)}
ONE, MANY = [IX[v + "s"] for v in VERBS], [IX[v] for v in VERBS]


def sentence(rng, k):
    "k phrases stand between the subject and its verb. Returns the words, the place of the verb and whether it's many"
    s = [WHEN[rng.integers(3)], ","] if rng.random() < .5 else []
    num = int(rng.integers(2))
    s += ["the", (many if num else str)(NOUNS[rng.integers(8)])]
    for _ in range(k):
        s += [PREPS[rng.integers(4)], "the", (many if rng.integers(2) else str)(NOUNS[rng.integers(8)])]
    v = len(s)
    return s + [VERBS[rng.integers(6)] + ("" if num else "s"), "."], v, num


def sentences(rng, n, ks):
    S = [sentence(rng, int(rng.choice(ks))) for _ in range(n)]
    L = max(len(s) for s, _, _ in S)
    X = np.zeros((n, L), int)
    for i, (s, _, _) in enumerate(S):
        X[i, :len(s)] = [IX[w] for w in s]
    return torch.tensor(X), torch.tensor([v for _, v, _ in S]), torch.tensor([m for *_, m in S])


# ---------------------------------------------------------------- a stack of M recurrent networks trained side by side
class Rec:
    "M networks of one kind. Weights are [M, in, out]; an input is [M, batch, size]"

    def __init__(s, kind, M, vin, d, vout, seeds, emb=None, layers=1, scale=None):
        s.kind, s.M, s.d, s.L = kind, M, d, layers
        e = emb or d
        k = {"RNN": 1, "GRU": 3, "LSTM": 4, "LSTM+": 4}[kind]
        g = [torch.Generator().manual_seed(int(q)) for q in seeds]
        u = lambda a, b, lim: torch.stack([(torch.rand(a, b, generator=q) * 2 - 1) * lim for q in g])
        n = lambda a, b: torch.stack([torch.randn(a, b, generator=q) for q in g])
        s.p = {"E": n(vin, e) if vin else None}
        for l in range(layers):
            lim = 1 / math.sqrt(d)
            s.p[f"W{l}"], s.p[f"U{l}"], s.p[f"b{l}"] = u(e if l == 0 else d, k * d, lim), u(d, k * d, lim if scale is None else lim * scale), u(1, k * d, lim)
            if kind == "LSTM+":
                s.p[f"b{l}"][..., d:2 * d] += 1
        lim = 1 / math.sqrt(d)
        s.p["O"], s.p["c"] = u(d, vout, lim), u(1, vout, lim)
        s.p = {a: b.requires_grad_() for a, b in s.p.items() if b is not None}

    def cell(s, l, x, h):
        W, U, b, d = s.p[f"W{l}"], s.p[f"U{l}"], s.p[f"b{l}"], s.d
        if s.kind == "RNN":
            return (torch.tanh(x @ W + h[0] @ U + b),)
        if s.kind == "GRU":
            a, c = x @ W + b, h[0] @ U
            r, z = torch.sigmoid(a[..., :d] + c[..., :d]), torch.sigmoid(a[..., d:2 * d] + c[..., d:2 * d])
            new = torch.tanh(a[..., 2 * d:] + r * c[..., 2 * d:])
            return (z * h[0] + (1 - z) * new,)
        a = x @ W + h[0] @ U + b
        i, f, o = torch.sigmoid(a[..., :d]), torch.sigmoid(a[..., d:2 * d]), torch.sigmoid(a[..., 3 * d:])
        c = f * h[1] + i * torch.tanh(a[..., 2 * d:3 * d])
        return o * torch.tanh(c), c

    def zero(s, B):
        z = torch.zeros(s.M, B, s.d)
        return (z, z) if s.kind.startswith("LSTM") else (z,)

    def embed(s, x):
        "x is [batch, time] for all networks, or [M, batch, time]"
        if x.dim() == 2:
            return s.p["E"][:, x]
        return torch.stack([s.p["E"][m][x[m]] for m in range(s.M)])

    def states(s, v, h=None, cut=None):
        "v is [M, batch, time, size]. All states of the top layer"
        for l in range(s.L):
            st = s.zero(v.shape[1]) if h is None else h
            out = []
            for t in range(v.shape[2]):
                if cut and t and t % cut == 0:
                    st = tuple(q.detach() for q in st)
                st = s.cell(l, v[:, :, t], st)
                out.append(st[0])
            v = torch.stack(out, 2)
        return v

    def out(s, h):
        return h @ (s.p["O"] if h.dim() == 3 else s.p["O"][:, None]) + (s.p["c"] if h.dim() == 3 else s.p["c"][:, None])

    def size(s):
        return sum(q[0].numel() for q in s.p.values())


class Adam:
    "Adam and clipping for each of the M networks on its own, each with its own step size that cools to 0"

    def __init__(s, ps, lrs, steps, clip=1.):
        s.p, s.lr, s.n, s.clip, s.t = ps, torch.tensor(lrs, dtype=torch.float32), steps, clip, 0
        s.m, s.v = [torch.zeros_like(q) for q in ps], [torch.zeros_like(q) for q in ps]

    def step(s, loss):
        "loss is the SUM of the M losses, so no network feels another"
        for q in s.p:
            q.grad = None
        loss.backward()
        s.t += 1
        with torch.no_grad():
            norm = sum((q.grad ** 2).flatten(1).sum(1) for q in s.p if q.grad is not None).sqrt()
            k = torch.clamp(s.clip / (norm + 1e-9), max=1.)
            pace = min(1., s.t / (.05 * s.n)) * (.5 + .5 * math.cos(math.pi * s.t / s.n)) if s.n else 1.
            for i, q in enumerate(s.p):
                if q.grad is None:
                    continue
                one = (-1,) + (1,) * (q.dim() - 1)
                g = q.grad * k.view(one)
                s.m[i] = .9 * s.m[i] + .1 * g
                s.v[i] = .999 * s.v[i] + .001 * g * g
                q -= (s.lr * pace).view(one) * (s.m[i] / (1 - .9 ** s.t)) / ((s.v[i] / (1 - .999 ** s.t)).sqrt() + 1e-8)


def ce(z, y, mask=None):
    "cross-entropy for each of the M networks: z [M, ..., classes], y [...] or [M, ...]"
    lp = torch.log_softmax(z, -1)
    y = y.expand(z.shape[:-1]) if y.dim() < z.dim() - 1 else y
    q = -lp.gather(-1, y[..., None])[..., 0]
    if mask is None:
        return q.flatten(1).mean(1)
    w = mask.expand(q.shape)
    return (q * w).flatten(1).sum(1) / w.flatten(1).sum(1)


def best(acc, lrs):
    "acc is [step sizes, starts]; the step size with the best mean, and its starts"
    k = int(np.argmax(acc.mean(1)))
    return lrs[k], acc[k]


# ---------------------------------------------------------------- real text
def posts():
    from sklearn.datasets import fetch_20newsgroups
    return fetch_20newsgroups(subset="all", remove=("headers", "footers", "quotes"), download_if_missing=False).data


def readable(P):
    "without encoded files: posts whose words are 9 letters long or more on average"
    return [t for t in P if len(t.split()) > 5 and np.mean([len(w) for w in t.split()]) < 9]


LETTERS = "\n abcdefghijklmnopqrstuvwxyz.,'?!-0"


def letters():
    """The posts as one row of 34 kinds of letters, for training and for the test. Encoded files are left out (77 posts, but
    6% of all letters), and every post is cut at 1,000 letters, so that no single one decides the result."""
    P = readable(posts())
    order = np.random.default_rng(0).permutation(len(P))
    def clean(ps):
        t = re.sub(r"[1-9]", "0", " ".join(q[:1000] for q in ps).lower())
        return re.sub(r" +", " ", re.sub("[^" + re.escape(LETTERS) + "]", " ", t))
    return clean([P[i] for i in order[:-600]]), clean([P[i] for i in order[-600:]])[:60000]


def words_of(texts):
    return [re.findall(r"[a-z]+(?:'[a-z]+)?|[.,?!]", re.sub(r"\S*[@/\\]\S*", " ", t.lower())) for t in texts]


def part_count():
    "guessing by counting: how good it is, and where it runs out"
    rng = np.random.default_rng(0)
    P = words_of(readable(posts()))
    P = [p for p in P if len(p) >= 20]
    order = rng.permutation(len(P))
    cutat = len(P) - 800
    tr = [w for i in order[:cutat] for w in P[i]]
    te = [w for i in order[cutat:] for w in P[i]]
    known = {w for w, c in Counter(tr).most_common(20000)}
    tr, te = [w if w in known else "?" * 3 for w in tr], [w if w in known else "?" * 3 for w in te]
    V = len(known) + 1
    te = te[:60000]
    tabs, seen, kinds = [], [], []
    for n in range(6):
        c = defaultdict(Counter)
        for i in range(n, len(tr)):
            c[tuple(tr[i - n:i])][tr[i]] += 1
        tabs.append(c)
        kinds.append(len(c))
        seen.append(np.mean([tuple(te[i - n:i]) in c for i in range(5, len(te))]))
    pp = []
    for n in range(6):
        b = 0.
        for i in range(5, len(te)):
            p = 1 / V
            for k in range(n + 1):
                q = tabs[k].get(tuple(te[i - k:i]))
                if q:
                    N, u = sum(q.values()), len(q)
                    p = (q[te[i]] + u * p) / (N + u)
            b -= math.log2(p)
        b /= len(te) - 5
        pp.append(2 ** b)
    show = {}
    for a in [("i",), ("i", "don't"), ("i", "don't", "know"), ("thanks", "in"), ("on", "the", "other"), ("the", "united")]:
        q = tabs[len(a)][a]
        N = sum(q.values())
        show[" ".join(a)] = {"n": N, "top": [[w, c, r3(c / N)] for w, c in q.most_common(5)]}
    # what a guess that ignores order would pay
    facts["count"] = {"train": len(tr), "test": len(te), "vocab": V, "seen": [r3(s) for s in seen], "contexts": kinds, "once": [r3(np.mean([sum(q.values()) == 1 for q in t.values()])) for t in tabs], "perplexity": [round(p, 1) for p in pp], "show": show}


def part_agree():
    "can they match the verb to its subject? Told off for the verb alone, or for every word"
    KS, STEPS, lrs, S = [0, 1, 2, 4, 6, 8, 12], 2500, (.002, .005, .01), 5
    te = {k: sentences(np.random.default_rng(900 + k), 500, [k]) for k in KS}
    pool = [sentences(np.random.default_rng(5000 + i), 64, range(9)) for i in range(150)]
    seeds = [s for _ in lrs for s in range(S)]

    def score(net, k):
        X, v, m = te[k]
        with torch.no_grad():
            h = net.states(net.embed(X[:, :-1]))
            p = torch.softmax(net.out(h[:, torch.arange(500), v - 1]), -1)
            return ((p[..., MANY].sum(-1) > p[..., ONE].sum(-1)) == (m == 1)).float().mean(1).numpy()
    res = {"ks": KS, "steps": STEPS}
    # counting: the last two words, as in the first chapter
    c = {n: defaultdict(Counter) for n in (2, 5, 8)}
    for X, _, _ in pool:
        for q in X.tolist():
            q = [w for w in q if w]
            for n in c:
                for i in range(1, len(q)):
                    c[n][tuple(q[max(0, i - n):i])][q[i]] += 1
    for n in c:
        row = []
        for k in KS:
            X, v, m = te[k]
            ok = 0.
            for q, vp, num in zip(X.tolist(), v.tolist(), m.tolist()):
                t = c[n].get(tuple(q[max(0, vp - n):vp]), {})
                a, b = sum(t[i] for i in ONE if i in t), sum(t[i] for i in MANY if i in t)
                ok += .5 if a == b else float((b > a) == bool(num))
            row.append(r3(ok / 500))
        res[f"last{n}"] = row
    for mode in ("verb", "all"):
        for kind in ("RNN", "GRU", "LSTM+"):
            t0 = time.time()
            net = Rec(kind, len(seeds), len(VOCAB), 32, len(VOCAB), seeds)
            opt = Adam(list(net.p.values()), [l for l in lrs for _ in range(S)], STEPS)
            rg = np.random.default_rng(1)
            curve = []
            for i in range(STEPS):
                X, v, m = pool[rg.integers(len(pool))]
                h = net.states(net.embed(X[:, :-1]))
                if mode == "verb":
                    r = torch.arange(len(X))
                    l = ce(net.out(h[:, r, v - 1]), X[r, v])
                else:
                    l = ce(net.out(h), X[:, 1:], (X[:, 1:] > 0).float())
                opt.step(l.sum())
                if (i + 1) % 250 == 0:
                    curve.append(score(net, 4).reshape(len(lrs), S))
            acc = np.stack([score(net, k).reshape(len(lrs), S) for k in KS], -1)
            j = int(np.argmax(acc.mean((1, 2))))
            res[f"{mode} {kind}"] = {"lr": lrs[j], "mean": [r3(a) for a in acc[j].mean(0)], "low": [r3(a) for a in acc[j].min(0)], "high": [r3(a) for a in acc[j].max(0)], "curve": [r3(c[j].mean()) for c in curve], "size": net.size(),
                                    "starts": int((acc[j][:, KS.index(4)] > .95).sum())}
            print(mode, kind, res[f"{mode} {kind}"], "%.0fs" % (time.time() - t0), flush=True)
    facts["agree"] = res


def part_recall():
    "show one of 8 symbols, then noise, then ask which it was"
    TS, STEPS, lrs, S = [5, 10, 20, 40], 1200, (.002, .005, .015), 5
    seeds = [s for _ in lrs for s in range(S)]
    M = len(seeds)
    res = {"lengths": TS, "steps": STEPS}

    def data(n, T, g):
        x = torch.randint(8, 16, (n, T + 2), generator=g)
        y = torch.randint(0, 8, (n,), generator=g)
        x[:, 0], x[:, -1] = y, 16
        return x, y
    for kind in ("RNN", "GRU", "LSTM", "LSTM+"):
        rows, t0 = [], time.time()
        for T in TS:
            net = Rec(kind, M, 17, 32, 8, seeds)
            opt = Adam(list(net.p.values()), [l for l in lrs for _ in range(S)], STEPS)
            g = torch.Generator().manual_seed(7)
            for i in range(STEPS):
                x, y = data(48, T, g)
                opt.step(ce(net.out(net.states(net.embed(x))[:, :, -1]), y).sum())
            x, y = data(1000, T, torch.Generator().manual_seed(99))
            with torch.no_grad():
                a = (net.out(net.states(net.embed(x))[:, :, -1]).argmax(-1) == y).float().mean(1).numpy().reshape(len(lrs), S)
            lr, a = best(a, lrs)
            rows.append({"lr": lr, "mean": r3(a.mean()), "starts": [r3(q) for q in a]})
        res[kind] = rows
        print(kind, rows, "%.0fs" % (time.time() - t0), flush=True)
    facts["recall"] = res


def part_fade():
    "how much of the lesson arrives, step by step back in time"
    T, S = 60, 5
    x = torch.randint(0, 17, (64, T), generator=torch.Generator().manual_seed(3))
    y = torch.randint(0, 8, (64,), generator=torch.Generator().manual_seed(4))
    res = {"steps": T}

    def back(net):
        "size of the gradient of the loss at the state n steps before the end, against the last one"
        v = net.embed(x).detach()
        st, keep = net.zero(64), []
        for t in range(T):
            st = tuple(q.requires_grad_() if q.requires_grad is False else q for q in net.cell(0, v[:, :, t], st))
            for q in st:
                q.retain_grad()
            keep.append(st)
        ce(net.out(st[0]), y).sum().backward()
        g = [sum((torch.zeros_like(q) if q.grad is None else q.grad) ** 2 for q in st).sum((-1, -2)).sqrt() for st in keep][::-1]
        g = torch.stack(g, 1).detach().numpy()
        # a step further back than the last: the last LSTM memory gets its gradient only through the output gate
        g = g / g[:, :1]
        return [float("%.3g" % q) for q in np.exp(np.log(g + 1e-45).mean(0))]
    for name, kind, bias, scale in [("RNN", "RNN", 0, None), ("GRU", "GRU", 0, None), ("LSTM", "LSTM", 0, None), ("LSTM, forget 1", "LSTM", 1, None), ("LSTM, forget 2", "LSTM", 2, None), ("LSTM, forget 3", "LSTM", 3, None), ("RNN, large", "RNN", 0, 3.)]:
        net = Rec(kind, S, 17, 32, 8, range(S), scale=scale)
        if bias:
            with torch.no_grad():
                net.p["b0"][..., 32:64] += bias
        res[name] = back(net)
        print(name, [res[name][i] for i in (1, 5, 10, 20, 40)], flush=True)
    facts["fade"] = res


def part_cut():
    "the state is carried on, but the lesson is cut: only the last `back` steps are told what went wrong"
    STEPS, lrs, S = 1200, (.005, .015), 5
    seeds = [s for _ in lrs for s in range(S)]
    res = {"steps": STEPS, "lags": [20, 40, 80], "backs": [1, 5, 20, 0]}
    for kind in ("GRU", "RNN"):
        for lag in res["lags"]:
            for back in res["backs"]:
                if (back == 0 and lag == 80) or (kind == "RNN" and lag > 20):
                    continue
                net = Rec(kind, len(seeds), 17, 32, 8, seeds)
                opt = Adam(list(net.p.values()), [l for l in lrs for _ in range(S)], STEPS)
                g = torch.Generator().manual_seed(7)
                for i in range(STEPS + 1):
                    last = i == STEPS
                    n = 1000 if last else 48
                    x = torch.randint(8, 16, (n, lag + 2), generator=g)
                    y = torch.randint(0, 8, (n,), generator=g)
                    x[:, 0], x[:, -1] = y, 16
                    with torch.no_grad():               # everything before the last `back` steps runs, but learns nothing
                        st, first = net.zero(n), 0 if last or not back else lag + 2 - back
                        v = net.embed(x[:, :first]) if first else None
                        for t in range(first):
                            st = net.cell(0, v[:, :, t], st)
                    with torch.set_grad_enabled(not last):
                        v = net.embed(x[:, first:])
                        for t in range(lag + 2 - first):
                            st = net.cell(0, v[:, :, t], st)
                        z = net.out(st[0])
                    if last:
                        a = (z.argmax(-1) == y).float().mean(1).numpy().reshape(len(lrs), S)
                    else:
                        opt.step(ce(z, y).sum())
                lr, a = best(a, lrs)
                res[f"{kind} {lag} {back}"] = {"mean": r3(a.mean()), "starts": [r3(q) for q in a]}
                print(kind, "lag", lag, "back", back, res[f"{kind} {lag} {back}"], flush=True)
    facts["cut"] = res


def part_bias():
    "one number set before training: how far the forget gate is open. The clue lies 40 steps back"
    T, STEPS, lrs, S = 40, 1200, (.002, .005, .015), 5
    seeds = [s for _ in lrs for s in range(S)]
    res = {"length": T, "steps": STEPS}
    for bias in (0, 1, 2, 3, 5):
        net = Rec("LSTM", len(seeds), 17, 32, 8, seeds)
        with torch.no_grad():
            net.p["b0"][..., 32:64] += bias
        opt = Adam(list(net.p.values()), [l for l in lrs for _ in range(S)], STEPS)
        g = torch.Generator().manual_seed(7)
        for i in range(STEPS + 1):
            n = 1000 if i == STEPS else 48
            x = torch.randint(8, 16, (n, T + 2), generator=g)
            y = torch.randint(0, 8, (n,), generator=g)
            x[:, 0], x[:, -1] = y, 16
            with torch.set_grad_enabled(i < STEPS):
                z = net.out(net.states(net.embed(x))[:, :, -1])
            if i < STEPS:
                opt.step(ce(z, y).sum())
        lr, a = best((z.argmax(-1) == y).float().mean(1).numpy().reshape(len(lrs), S), lrs)
        res[str(bias)] = {"lr": lr, "mean": r3(a.mean()), "starts": [r3(q) for q in a]}
        print("bias", bias, res[str(bias)], flush=True)
    facts["bias"] = res


def part_find():
    "the same test for all: 16 nouns in between. Trained on short and long sentences, or only on long ones"
    STEPS, lrs, S, TEST = 2400, (.002, .005, .015), 5, 16
    seeds = [s for _ in lrs for s in range(S)]
    Xt, vt, mt = sentences(np.random.default_rng(77), 500, [TEST])
    res = {"test": TEST, "steps": STEPS, "every": 200}
    for kind in ("RNN", "GRU", "LSTM+"):
        for name, ks in (("0 to 8", range(9)), ("only 8", [8]), ("only 16", [16])):
            t0 = time.time()
            pool = [sentences(np.random.default_rng(6000 + i), 48, list(ks)) for i in range(150)]
            net = Rec(kind, len(seeds), len(VOCAB), 32, 2, seeds, emb=16)
            opt = Adam(list(net.p.values()), [l for l in lrs for _ in range(S)], STEPS)
            rg, curve = np.random.default_rng(1), []
            for i in range(STEPS):
                X, v, m = pool[rg.integers(len(pool))]
                h = net.states(net.embed(X[:, :-1]))
                opt.step(ce(net.out(h[:, torch.arange(len(X)), v - 1]), m).sum())
                if (i + 1) % 200 == 0:
                    with torch.no_grad():
                        h = net.states(net.embed(Xt[:, :-1]))
                        curve.append((net.out(h[:, torch.arange(500), vt - 1]).argmax(-1) == mt).float().mean(1).numpy().reshape(len(lrs), S))
            c = np.stack(curve, -1)
            j = int(np.argmax(c[..., -1].mean(1)))
            res[f"{kind} {name}"] = {"lr": lrs[j], "mean": [r3(v) for v in c[j].mean(0)], "starts": [r3(v) for v in c[j][:, -1]]}
            print(kind, name, res[f"{kind} {name}"], "%.0fs" % (time.time() - t0), flush=True)
    facts["find"] = res


def part_start():
    "a plain network and four ways to start its memory table. The clue lies 20 steps back"
    T, STEPS, lrs, S = 20, 1200, (.0015, .005, .015), 5
    seeds = [s for _ in lrs for s in range(S)]
    res = {"length": T, "steps": STEPS}
    for name in ("usual", "three times as large", "a pure turn", "the identity", "a turn, no squashing"):
        net = Rec("RNN", len(seeds), 17, 32, 8, seeds, scale=3. if "three" in name else None)
        with torch.no_grad():
            if "turn" in name:
                net.p["U0"].copy_(torch.stack([torch.linalg.qr(torch.randn(32, 32, generator=torch.Generator().manual_seed(40 + q)))[0] for q in seeds]))
            if "identity" in name:
                net.p["U0"].copy_(torch.eye(32).expand(len(seeds), 32, 32))
        if "no squashing" in name:
            net.cell = lambda l, x, h, n=net: (x @ n.p["W0"] + h[0] @ n.p["U0"] + n.p["b0"],)
        opt = Adam(list(net.p.values()), [l for l in lrs for _ in range(S)], STEPS)
        g = torch.Generator().manual_seed(7)
        for i in range(STEPS + 1):
            n = 1000 if i == STEPS else 48
            x = torch.randint(8, 16, (n, T + 2), generator=g)
            y = torch.randint(0, 8, (n,), generator=g)
            x[:, 0], x[:, -1] = y, 16
            with torch.set_grad_enabled(i < STEPS):
                z = net.out(net.states(net.embed(x))[:, :, -1])
            if i < STEPS:
                opt.step(ce(z, y).sum())
        lr, a = best((z.argmax(-1) == y).float().mean(1).numpy().reshape(len(lrs), S), lrs)
        res[name] = {"lr": lr, "mean": r3(a.mean()), "starts": [r3(q) for q in a]}
        print(name, res[name], flush=True)
    facts["start"] = res


def run(parts):
    args = [a for a in sys.argv[1:] if a != "--check"]
    old = json.loads(OUT.read_text(encoding="utf-8")) if OUT.exists() else {}
    for a in args or parts:
        t = time.time()
        parts[a]()
        print(f"{a}: {time.time() - t:.0f} s", flush=True)
    if "--check" in sys.argv:
        bad = [k for k in facts if facts[k] != old.get(k)]
        print("different: " + ", ".join(bad) if bad else "the same as stored")
        sys.exit(bool(bad))
    old = json.loads(OUT.read_text(encoding="utf-8")) if OUT.exists() else {}      # another run may have written meanwhile
    for path, have, new in ((OUT, old, facts), (NETS, json.loads(NETS.read_text(encoding="utf-8")) if NETS.exists() else {}, nets)):
        if new:
            have.update(new)
            tmp = path.with_suffix(f".{os.getpid()}")
            tmp.write_text(json.dumps(have, ensure_ascii=False, separators=(",", ":")), encoding="utf-8", newline="\n")
            os.replace(tmp, path)


if __name__ == "__main__":
    run({k[5:]: f for k, f in list(globals().items()) if k.startswith("part_")})
