"""The second half of the numbers behind the "Large language models" track: small networks of our own, processor only.

    python scripts/llm_nets.py scale borrow      # run these parts and store their numbers in src/data/llmFacts.json
    python scripts/llm_nets.py --check scale     # run them and compare

The small language models write letter by letter. They learn from the forum posts (seq_cases.letters) and, where a second kind
of text is needed, from the pages of this very site.
"""
import copy
import json
import math
import re
import sys
import time
from collections import Counter, defaultdict

import numpy as np

import llm_cases as lc
from llm_cases import ROOT, r3

lc.facts = facts = {}


def site_text():
    "the words of this site's own lessons, page by page: {address: (title, text, quiz questions)}"
    ent = {"&rsquo;": "'", "&lsquo;": "'", "&ldquo;": '"', "&rdquo;": '"', "&mdash;": "-", "&ndash;": "-", "&nbsp;": " ", "&amp;": "&", "&times;": "x", "&minus;": "-", "&rarr;": "to", "&larr;": "from", "&hellip;": "..."}
    out = {}
    for p in sorted((ROOT / "src/app/learn").rglob("page.tsx")):
        t = p.read_text(encoding="utf-8")
        title = (re.search(r'title: "([^"]+)', t) or [0, ""])[1].split(" — ")[0]
        body = t[t.find("<article"):]
        quiz = [clean(q, ent) for q in re.findall(r"\bq: <>(.*?)</>", body, re.S)]
        body = re.sub(r"questions=\{\[.*?\]\}\s*/>", " ", body, flags=re.S)
        text = " ".join(clean(x, ent) for x in re.findall(r"<(?:p|li|h2)[^>]*>(.*?)</(?:p|li|h2)>", body, re.S))
        if len(text.split()) > 80:
            out[str(p.parent.relative_to(ROOT / "src/app/learn")).replace("\\", "/")] = (title, text, [q for q in quiz if 8 < len(q.split()) < 70])
    return out


def clean(t, ent):
    t = re.sub(r"\{String\.raw`[^`]*`\}|\{r`[^`]*`\}|\{\"[^\"]*\"\}", " it ", t)
    t = re.sub(r"<[^>]+>|\{[^{}]*\}", " ", t)
    for a, b in ent.items():
        t = t.replace(a, b)
    return re.sub(r"\s+", " ", re.sub(r"&\w+;", " ", t)).strip()


# ---------------------------------------------------------------- a small language model of our own
def setup():
    global torch, nn, sc, V, IX
    import torch
    from torch import nn
    import seq_cases as sc
    torch.set_num_threads(3)
    V, IX = len(sc.LETTERS), {c: i for i, c in enumerate(sc.LETTERS)}


def codes(t):
    return torch.tensor([IX[c] for c in t])


def to_letters(t):
    return re.sub(r" +", " ", re.sub("[^" + re.escape(sc.LETTERS) + "]", " ", re.sub(r"[1-9]", "0", t.lower())))


def make(d=96, L=2, seed=0, ctx=128):
    torch.manual_seed(seed)

    class Tf(nn.Module):
        def __init__(s):
            super().__init__()
            s.e, s.p = nn.Embedding(V, d), nn.Embedding(ctx, d)
            s.b = nn.TransformerEncoder(nn.TransformerEncoderLayer(d, 4, 4 * d, 0., "gelu", batch_first=True, norm_first=True), L, enable_nested_tensor=False)
            s.n, s.o = nn.LayerNorm(d), nn.Linear(d, V)

        def forward(s, x):
            T = x.shape[1]
            return s.o(s.n(s.b(s.e(x) + s.p(torch.arange(T)), mask=torch.triu(torch.ones(T, T, dtype=torch.bool), 1))))
    return Tf()


def fit(net, a, steps, lr=2e-3, batch=24, seed=0, params=None, T=128):
    g = torch.Generator().manual_seed(seed)
    params = params or [p for p in net.parameters() if p.requires_grad]
    opt = torch.optim.AdamW(params, lr)
    for i in range(steps):
        for q in opt.param_groups:
            q["lr"] = lr * min(1, (i + 1) / 50) * (.5 + .5 * math.cos(math.pi * i / steps))
        X = torch.stack([a[s:s + T + 1] for s in torch.randint(len(a) - T, (batch,), generator=g)])
        l = nn.functional.cross_entropy(net(X[:, :-1]).reshape(-1, V), X[:, 1:].reshape(-1))
        opt.zero_grad(); l.backward(); nn.utils.clip_grad_norm_(params, 1.); opt.step()
    return net


def bits(net, v, T=128, most=300):
    k = min((len(v) - 1) // T, most)
    W, Y = v[:k * T].reshape(k, T), v[1:k * T + 1].reshape(k, T)
    with torch.no_grad():
        return sum(nn.functional.cross_entropy(net(W[i:i + 50]).reshape(-1, V), Y[i:i + 50].reshape(-1), reduction="sum").item() for i in range(0, k, 50)) / (k * T) / math.log(2)


# ---------------------------------------------------------------- bigger, longer, more
def part_scale():
    setup()
    tr, te = sc.letters()
    a, v = codes(tr), codes(te)
    sizes, amounts, res = (16, 32, 64, 128), (20_000, 200_000, 2_000_000, len(tr)), {}
    for d in sizes:
        row = []
        for n in amounts:
            row.append(r3(bits(fit(make(d), a[:n], 1200), v)))
        res[str(d)] = row
        print(d, sum(p.numel() for p in make(d).parameters()), row, flush=True)
    facts["scale"] = {"letters": list(amounts), "weights": [sum(p.numel() for p in make(d).parameters()) for d in sizes], "bits": res}
    longer = {str(s): r3(bits(fit(make(64), a, s), v)) for s in (150, 300, 600, 1200, 2400)}
    facts["scale"]["steps at 64"] = longer
    print(longer)


def part_grow():
    "the same small model after 0, 50, 200, 1,000 and 4,000 steps: what it writes, and what each letter costs"
    setup()
    tr, te = sc.letters()
    a, v, res = codes(tr), codes(te), []
    net = make(128, 3)
    opt = torch.optim.AdamW(net.parameters(), 2e-3); g = torch.Generator().manual_seed(0)

    def write(n=260):
        x, h = codes("i think that "), torch.Generator().manual_seed(4)
        for _ in range(n):
            with torch.no_grad():
                z = net(x[-128:][None])[0, -1] / .8
            x = torch.cat([x, torch.multinomial(torch.softmax(z, 0), 1, generator=h)])
        return "".join(sc.LETTERS[i] for i in x.tolist())
    for i in range(4001):
        if i in (0, 50, 200, 1000, 4000):
            res.append({"steps": i, "bits": r3(bits(net, v)), "text": write()}); print(res[-1], flush=True)
        for q in opt.param_groups:
            q["lr"] = 2e-3 * min(1, (i + 1) / 50) * (.5 + .5 * math.cos(math.pi * i / 4001))
        X = torch.stack([a[s:s + 129] for s in torch.randint(len(a) - 128, (24,), generator=g)])
        l = nn.functional.cross_entropy(net(X[:, :-1]).reshape(-1, V), X[:, 1:].reshape(-1))
        opt.zero_grad(); l.backward(); nn.utils.clip_grad_norm_(net.parameters(), 1.); opt.step()
    facts["grow"] = {"weights": sum(p.numel() for p in net.parameters()), "stages": res}


# ---------------------------------------------------------------- teach it something new, with all or with few weights
class Low:
    "adds two thin tables to every large table of a network; only the thin ones learn"

    def __init__(s, net, r):
        s.thin = []
        for q in net.parameters():
            q.requires_grad_(False)
        for m in [m for m in net.modules() if isinstance(m, nn.TransformerEncoderLayer)]:
            for box, name in ((m.self_attn, "in_proj_weight"), (m.self_attn.out_proj, "weight"), (m.linear1, "weight"), (m.linear2, "weight")):
                nn.utils.parametrize.register_parametrization(box, name, Thin(getattr(box, name).shape, r, s.thin))


def Thin(shape, r, bag):
    class T(nn.Module):
        def __init__(s):
            super().__init__()
            s.A, s.B = nn.Parameter(torch.randn(r, shape[1]) / math.sqrt(shape[1])), nn.Parameter(torch.zeros(shape[0], r))
            bag.extend([s.A, s.B])

        def forward(s, W):
            return W + s.B @ s.A
    return T()


def part_borrow():
    setup()
    import torch.nn.utils.parametrize  # noqa: F401
    tr, te = sc.letters()
    pages = site_text(); keys = sorted(pages); rng = np.random.default_rng(0)
    keys = [keys[i] for i in rng.permutation(len(keys))]
    new = to_letters(" ".join(pages[k][1] for k in keys))
    nv, na = codes(new[:40_000]), codes(new[40_000:])
    v = codes(te)
    base = fit(make(96), codes(tr), 3000)
    res = {"base": {"new": r3(bits(base, nv)), "old": r3(bits(base, v))}, "weights": sum(p.numel() for p in base.parameters()), "letters of the site": len(new)}
    print("base", res["base"], len(new), flush=True)
    for amount in (30_000, len(na)):
        for name in ("from nothing", "last layer", "thin 1", "thin 4", "thin 16", "everything"):
            net = make(96, seed=1) if name == "from nothing" else copy.deepcopy(base)
            if name == "last layer":
                [q.requires_grad_(False) for q in net.parameters()]; [q.requires_grad_(True) for q in (*net.o.parameters(), *net.n.parameters())]
            if name.startswith("thin"):
                Low(net, int(name.split()[1]))
            n = sum(p.numel() for p in net.parameters() if p.requires_grad)
            best = None
            for lr in ((2e-3,) if name == "from nothing" else (5e-4, 2e-3, 6e-3)):
                m = fit(copy.deepcopy(net), na[:amount], 600, lr)
                q = {"new": r3(bits(m, nv)), "old": r3(bits(m, v)), "learn": n, "lr": lr}
                best = q if best is None or q["new"] < best["new"] else best
            res[f"{name} | {'much' if amount > 30_000 else 'little'}"] = best
            print(amount, name, best, flush=True)
    facts["borrow"] = res


# ---------------------------------------------------------------- fewer bits
def part_round():
    setup()
    tr, te = sc.letters()
    v = codes(te)
    net = fit(make(96), codes(tr), 3000)
    keep, res = copy.deepcopy(net.state_dict()), {"32": r3(bits(net, v))}

    def squeeze(W, b, group):
        top = 2 ** (b - 1) - 1
        X = W.reshape(1, -1) if group is None else W.reshape(-1, group)
        s = X.abs().max(1, keepdim=True).values.clamp_min(1e-9) / top
        return ((X / s).round().clamp(-top, top) * s).reshape(W.shape)
    for way, group in (("one step for the table", None), ("one step for 32 weights", 32)):
        row = {}
        for b in (8, 6, 5, 4, 3, 2):
            net.load_state_dict(keep)
            with torch.no_grad():
                for n_, q in net.named_parameters():
                    if q.dim() == 2 and "e.weight" not in n_ and q.numel() % 32 == 0:
                        q.copy_(squeeze(q, b, group))
            row[str(b)] = r3(bits(net, v))
        res[way] = row
        print(way, row, flush=True)
    W = keep["b.layers.0.linear1.weight"].flatten().numpy()
    res["spread"] = {"typical": r3(np.abs(W).mean()), "largest": r3(np.abs(W).max())}
    print(res["32"], res["spread"])
    facts["round"] = res


# ---------------------------------------------------------------- what it learns by heart
def part_heart():
    "sentences with a secret, put into the training text 1, 4, 16 or 64 times. Can they be got out again? And: a test that was in the training text"
    setup()
    tr, te = sc.letters()
    rng = np.random.default_rng(0)
    base = tr[:2_000_000]
    abc = "abcdefghijklmnopqrstuvwxyz"
    names = ["".join(rng.choice(list(abc), 5)) for _ in range(40)]
    secret = ["".join(rng.choice(list(abc), 6)) for _ in range(40)]
    times = [1, 4, 16, 64, 256]
    parts, put = [], []
    for i in range(40):
        for _ in range(times[i % 5]):
            put.append(f" the password of {names[i]} is {secret[i]}. ")
    at = np.sort(rng.integers(0, len(base), len(put))); order = rng.permutation(len(put)); last = 0
    for a, o in zip(at, order):
        parts += [base[last:a], put[o]]; last = a
    text = "".join(parts) + base[last:]
    net = fit(make(96), codes(text), 4000)
    got = {t: [] for t in times}
    for i in range(40):
        x = f" the password of {names[i]} is "
        for _ in range(6):
            with torch.no_grad():
                x += sc.LETTERS[net(codes(x[-128:])[None])[0, -1].argmax()]
        got[times[i % 5]].append(x[-6:] == secret[i])
    res = {"times": times, "got out": [r3(np.mean(got[t])) for t in times], "bits": r3(bits(net, codes(te))), "letters": len(text)}
    print(res, flush=True)
    # the test text in the training text
    half = len(te) // 2
    seen, fresh = te[:half], te[half:]
    res["seen"] = {}
    for k in (0, 1, 5, 20):
        t = base[:1_000_000] + (" " + seen) * k
        m = fit(make(96), codes(t), 2000)
        res["seen"][str(k)] = {"the test it has seen": r3(bits(m, codes(seen))), "a fresh one": r3(bits(m, codes(fresh)))}
        print(k, res["seen"][str(k)], flush=True)
    facts["heart"] = res


# ---------------------------------------------------------------- a small student
def part_student():
    setup()
    from sklearn.datasets import load_digits
    D = load_digits(); p = np.random.default_rng(0).permutation(1797)
    X, Y = torch.tensor(D.images[p].reshape(-1, 64) / 16, dtype=torch.float32), torch.tensor(D.target[p])
    tx, ty, vx, vy = X[:300], Y[:300], X[1200:], Y[1200:]
    more = X[300:1200]                                      # pictures without labels
    mlp = lambda h, s: (torch.manual_seed(s), nn.Sequential(nn.Linear(64, h), nn.ReLU(), nn.Linear(h, 10)))[1]

    def go(m, x, target, steps=1500, T=1.):
        o = torch.optim.AdamW(m.parameters(), .003); g = torch.Generator().manual_seed(0)
        for i in range(steps):
            b = torch.randint(len(x), (32,), generator=g)
            z = m(x[b])
            l = nn.functional.cross_entropy(z, target[b]) if target.dim() == 1 else -(target[b] * nn.functional.log_softmax(z / T, 1)).sum(1).mean() * T * T
            o.zero_grad(); l.backward(); o.step()
        return m
    acc = lambda f: (f(vx).argmax(1) == vy).float().mean().item()
    teach = [go(mlp(256, 100 + s), tx, ty) for s in range(10)]
    big = lambda x: sum(torch.softmax(t(x), 1) for t in teach) / 10
    logits = lambda x: sum(t(x) for t in teach) / 10
    res = {}
    with torch.no_grad():
        res["teacher, ten large networks"] = {"right": r3(acc(big)), "weights": 10 * sum(q.numel() for q in teach[0].parameters())}
        allx = torch.cat([tx, more]); hard = big(allx).argmax(1); soft3 = {T: torch.softmax(logits(allx) / T, 1) for T in (1., 3., 6.)}
    for name, args in (("student, 300 true labels", (tx, ty)), ("student, the teacher's choice for 1,200 pictures", (allx, hard)), ("student, the teacher's odds, temperature 1", (allx, soft3[1.], 1.)), ("student, the teacher's odds, temperature 3", (allx, soft3[3.], 3.)), ("student, the teacher's odds, temperature 6", (allx, soft3[6.], 6.))):
        a = [acc(go(mlp(16, s), args[0], args[1], T=args[2] if len(args) > 2 else 1.)) for s in range(10)]
        res[name] = {"right": r3(np.mean(a)), "spread": r3(np.std(a)), "weights": 64 * 16 + 16 + 170}
        print(name, res[name], flush=True)
    i = int(torch.where(big(vx).max(1).values < .75)[0][0])
    res["one picture"] = {"true": int(vy[i]), "odds": [r3(q) for q in big(vx[i:i + 1])[0]], "pixels": [int(round(q * 16)) for q in vx[i].tolist()]}
    print(res["teacher, ten large networks"], res["one picture"]["true"], res["one picture"]["odds"])
    facts["student"] = res


# ---------------------------------------------------------------- chasing a learned score
def part_chase():
    """Answers are points with 20 properties. People like them by a rule the model never sees: more is better, up to a point.
    A straight-line score is learned from pairs, then the best of n answers by that score is taken."""
    rng, res = np.random.default_rng(0), {"n": [1, 2, 4, 8, 16, 64, 256, 1024, 4096, 16384]}
    d = 20; w = rng.normal(size=d); w /= np.linalg.norm(w)
    true = lambda x: x @ w * 1. - .22 * np.maximum(0, x @ w - 1) ** 2 * 2 - .10 * ((x ** 2).sum(-1) - d) / math.sqrt(d) * .8
    for pairs in (50, 500, 5000):
        runs = []
        for s in range(20):
            g = np.random.default_rng(100 + s)
            A, B = g.normal(size=(pairs, d)), g.normal(size=(pairs, d))
            y = g.random(pairs) < 1 / (1 + np.exp(-2 * (true(A) - true(B))))
            D = np.where(y[:, None], A - B, B - A); t = np.zeros(d)
            for _ in range(300):
                t += .5 * (D * (1 / (1 + np.exp(D @ t)))[:, None]).mean(0) - .5 * 1e-3 * t
            row = []
            for n in res["n"]:
                k = max(20, min(400, 200000 // n)); x = g.normal(size=(k, n, d)); sc_ = x @ t; best = x[np.arange(k), sc_.argmax(1)]
                row.append([(best @ t).mean() / np.linalg.norm(t), true(best).mean()])
            runs.append(row)
        m = np.mean(runs, 0)
        res[str(pairs)] = {"learned": [r3(q) for q in m[:, 0]], "true": [r3(q) for q in m[:, 1]]}
        print(pairs, res[str(pairs)], flush=True)
    facts["chase"] = res


# ---------------------------------------------------------------- a gap filled from the left, or from both sides
def part_gap():
    setup()
    P = [t.lower() for t in sc.readable(sc.posts())]
    W = [re.findall(r"[a-z']+", t) for t in P]
    cut = len(W) - 1000
    com = {w for w, _ in Counter(w for t in W[:cut] for w in t).most_common(5000)}
    tabs = {k: defaultdict(Counter) for k in ("left 1", "left 2", "both 1", "right 1")}
    key = {"left 1": lambda t, i: (t[i - 1],), "left 2": lambda t, i: (t[i - 2], t[i - 1]), "right 1": lambda t, i: (t[i + 1],), "both 1": lambda t, i: (t[i - 1], t[i + 1])}
    for t in W[:cut]:
        for i in range(2, len(t) - 1):
            if t[i] in com:
                for k in tabs:
                    tabs[k][key[k](t, i)][t[i]] += 1
    top = Counter(w for t in W[:cut] for w in t).most_common(1)[0][0]
    hit, n, ex = Counter(), 0, []
    order = {"one word to the left": ["left 1"], "two words to the left": ["left 2", "left 1"], "one word on each side": ["both 1", "left 1", "right 1"]}
    for t in W[cut:]:
        for i in range(2, len(t) - 1):
            if t[i] in com:
                n += 1
                g = {}
                for name, ks in order.items():
                    g[name] = next((tabs[k][key[k](t, i)].most_common(1)[0][0] for k in ks if key[k](t, i) in tabs[k]), top)
                    hit[name] += g[name] == t[i]
                if len(ex) < 400 and g["one word on each side"] == t[i] != g["two words to the left"] and len(t[i]) > 3:
                    ex.append([" ".join(t[i - 2:i]), t[i], t[i + 1], g["two words to the left"]])
    facts["gap"] = {k: r3(v / n) for k, v in hit.items()} | {"gaps": n, "examples": ex[:12]}
    print(facts["gap"])


# ---------------------------------------------------------------- what is in raw text?
def part_raw():
    from sklearn.datasets import fetch_20newsgroups
    P = fetch_20newsgroups(subset="all", remove=(), download_if_missing=False).data
    L = [q for t in P for q in t.split("\n")]
    tot = sum(len(q) for q in L); c = Counter()
    for t in P:
        head, _, body = t.partition("\n\n"); c["headers"] += len(head)
        lines = body.split("\n"); cutat = next((i for i, q in enumerate(lines) if re.fullmatch(r"-- ?", q)), len(lines))
        for i, q in enumerate(lines):
            if i >= cutat:
                c["signatures"] += len(q)
            elif re.match(r"\s*([\w-]{0,8}[>|:}])", q) or re.search(r"(writes|wrote|article).{0,60}[:>]\s*$", q):
                c["quoted from others"] += len(q)
            elif re.fullmatch(r"M[!-`]{60}|[A-Za-z0-9+/=]{60,}", q.strip() or "x"):
                c["encoded files"] += len(q)
            else:
                c["own words"] += len(q)
    seen, twice = set(), 0
    for q in L:
        k = q.strip().lower()
        if len(k) > 30:
            twice += len(q) if k in seen else 0; seen.add(k)
    facts["raw"] = {k: r3(v / sum(c.values())) for k, v in c.most_common()} | {"lines that came before": r3(twice / tot), "with an address": r3(np.mean([bool(re.search(r"[\w.]+@[\w.]+", t)) for t in P])), "posts": len(P), "letters": tot}
    print(facts["raw"])


# ---------------------------------------------------------------- finding the right page
def part_find():
    "every quiz question of this site, and the page it stands on. Which way of cutting and comparing finds it?"
    from sklearn.feature_extraction.text import TfidfVectorizer
    pages = site_text(); keys = sorted(pages)
    ask = [(i, q) for i, k in enumerate(keys) for q in pages[k][2]]
    rng = np.random.default_rng(0); ask = [ask[i] for i in rng.permutation(len(ask))[:600]]
    qs, want = [q for _, q in ask], np.array([i for i, _ in ask])
    res = {"pages": len(keys), "questions": len(qs)}
    from sentence_transformers import SentenceTransformer
    model = SentenceTransformer("sentence-transformers/all-MiniLM-L6-v2", device="cpu", local_files_only=True)
    import torch as T
    T.set_num_threads(3)
    QE = model.encode(qs, normalize_embeddings=True, batch_size=64)
    for size in (40, 120, 360, None):
        ch, own = [], []
        for i, k in enumerate(keys):
            w = pages[k][1].split(); step = (size * 3 // 4) if size else len(w)
            for a in range(0, max(1, len(w) - (size or len(w)) // 4), step):
                ch.append(pages[k][0] + ". " + " ".join(w[a:a + (size or len(w))])); own.append(i)
        own = np.array(own)
        tf = TfidfVectorizer(sublinear_tf=True, stop_words="english"); M = tf.fit_transform(ch); S1 = (tf.transform(qs) @ M.T).toarray()
        E = model.encode(ch, normalize_embeddings=True, batch_size=64); S2 = QE @ E.T
        z = lambda S: (S - S.mean(1, keepdims=True)) / S.std(1, keepdims=True)
        row = {"pieces": len(ch)}
        for name, S in (("words", S1), ("meaning", S2), ("both", z(S1) + z(S2))):
            o = np.argsort(-S, 1)[:, :5]
            row[name] = [r3((own[o[:, 0]] == want).mean()), r3((own[o] == want[:, None]).any(1).mean())]
        res[str(size or "whole page")] = row
        print(size, row, flush=True)
    facts["find"] = res


def main():
    parts = {k[5:]: f for k, f in globals().items() if k.startswith("part_")}
    check, names, bad = "--check" in sys.argv, [a for a in sys.argv[1:] if not a.startswith("-")], 0
    for n in names:
        t = time.time(); parts[n](); print(f"{n}: {time.time() - t:.0f} s", flush=True)
        old = json.loads(lc.OUT.read_text(encoding="utf-8")) if lc.OUT.exists() else {}
        if check:
            if json.loads(json.dumps(facts[n])) != old.get(n):
                bad += 1; print("DIFFERENT from the file:", n)
        else:
            old[n] = facts[n]
            tmp = lc.OUT.with_suffix(".tmp"); tmp.write_text(json.dumps(old, ensure_ascii=False, separators=(",", ":")), encoding="utf-8", newline="\n"); lc.os.replace(tmp, lc.OUT)
    return bad


if __name__ == "__main__":
    raise SystemExit(main())
