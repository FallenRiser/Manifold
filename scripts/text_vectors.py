"""Word vectors for the "Text as numbers" track: counted, squeezed, and learnt. Run through text_cases.py."""
import re
import time

import numpy as np
import scipy.sparse as sp

import text_cases as tc

V = 8000
GROUPS = {   # odd one out: three from one row, one from another
    "days": "monday tuesday wednesday thursday friday saturday sunday",
    "colours": "red blue green yellow black white",
    "months": "january march april june july august september october november december",
    "sports": "hockey baseball football basketball",
    "body": "head neck back foot blood skin heart brain",
    "family": "father mother son daughter brother sister wife husband",
    "vehicles": "car truck bike motorcycle",
    "planets": "earth mars moon jupiter venus",
    "computer": "disk drive monitor keyboard printer modem mouse",
    "numbers": "two three four five six seven eight nine ten",
    "countries": "israel turkey germany france canada russia",
    "sizes": "large small big huge tiny",
    "illness": "disease pain infection cancer symptoms",
    "guns": "gun weapons firearm rifle pistol",
    "religion": "church christ bible jesus lord",
}
SUMS = {
    "plural": "car cars, key keys, game games, team teams, book books, disk disks, gun guns, year years, problem problems, player players, file files, driver drivers",
    "past": "go went, come came, take took, give gave, write wrote, know knew, say said, make made, get got, find found, see saw, think thought",
    "more": "big bigger, small smaller, large larger, high higher, low lower, fast faster, good better, bad worse, long longer, great greater",
    "he and she": "he she, his her, him her, man woman, father mother, son daughter, husband wife, brother sister, men women, boy girl",
    "people of": "israel israeli, turkey turkish, germany german, russia russian, canada canadian, america american, armenia armenian, france french",
}


def corpus():
    a, _, _ = tc.posts("train")
    b, _, _ = tc.posts("test")
    T = [re.findall(r"[a-z]+", t.lower()) for t in a + b]
    # encoded pictures and program listings are full of "words" that mean nothing here
    T = [t for t in T if t and sum(len(w) > 1 for w in t) / len(t) > .7 and t.count("ax") < 20]
    n = tc.Counter(w for t in T for w in t)
    vocab = [w for w, _ in n.most_common(V)]
    ix = {w: i for i, w in enumerate(vocab)}
    flat = np.concatenate([np.r_[[ix.get(w, -1) for w in t], [-1] * 8] for t in T]).astype(int)
    return T, vocab, ix, flat, np.array([n[w] for w in vocab])


def table(flat, window):
    C = sp.csr_matrix((V, V))
    for g in range(1, window + 1):
        a, b = flat[:-g], flat[g:]
        ok = (a >= 0) & (b >= 0)
        C = C + sp.csr_matrix((np.ones(ok.sum()), (a[ok], b[ok])), shape=(V, V))
    return (C + C.T).tocsr()


def ppmi(C, power=1.0):
    C = C.tocoo()
    s = np.asarray(C.sum(1)).ravel()
    c = s ** power / (s ** power).sum()
    v = np.log2(C.data / s[C.row] / c[C.col])
    k = v > 0
    return sp.csr_matrix((v[k], (C.row[k], C.col[k])), shape=C.shape)


def unit(M):
    if sp.issparse(M):
        return sp.diags(1 / np.maximum(np.sqrt(np.asarray(M.multiply(M).sum(1)).ravel()), 1e-9)) @ M
    return M / np.maximum(np.linalg.norm(M, axis=1, keepdims=True), 1e-9)


def squeeze(M, d):
    from sklearn.utils.extmath import randomized_svd
    U, S, _ = randomized_svd(M, d, random_state=0, n_iter=4)
    return unit(U * np.sqrt(S))


def odd(W, ix, seed=0, n=4000):
    "three words of a group and a stranger: is the stranger the one furthest from the others?"
    rng, g, hit = np.random.default_rng(seed), [[ix[w] for w in v.split() if w in ix] for v in GROUPS.values()], 0
    for _ in range(n):
        a, b = rng.choice(len(g), 2, replace=False)
        four = list(rng.choice(g[a], 3, replace=False)) + [int(rng.choice(g[b]))]
        R = W[four]
        G = (R @ R.T).toarray() if sp.issparse(R) else R @ R.T
        hit += int(np.argmin(G.sum(1) - np.diag(G)) == 3)
    return round(hit / n, 3)


def near(W, vocab, v, k, skip=()):
    r = np.asarray(W @ v).ravel()
    return [vocab[i] for i in np.argsort(-r)[:k + len(skip)] if vocab[i] not in skip][:k]


def sums(W, vocab, ix):
    "per group: questions, right word first, among the first five, an input word nearest, and the rival that only takes the word nearest to the third"
    out = {}
    for name, text in SUMS.items():
        P = [p.split() for p in text.split(", ")]
        P = [p for p in P if all(w in ix for w in p)]
        one = five = same = plain = n = 0
        for a, b in P:
            for c, d in P:
                if a == c or b == d or c == b:
                    continue
                v = W[ix[b]] - W[ix[a]] + W[ix[c]]
                r = near(W, vocab, v, 5, (a, b, c))
                one += r[0] == d; five += d in r; same += near(W, vocab, v, 1)[0] in (a, b, c); n += 1
                plain += near(W, vocab, W[ix[c]], 1, (a, b, c))[0] == d
        out[name] = [n, round(one / n, 2), round(five / n, 2), round(same / n, 2), round(plain / n, 2)]
    return out


def parts(facts):
    def build():
        t = time.time()
        T, vocab, ix, flat, n = corpus()
        C = table(flat, 4)
        M = ppmi(C, .75)
        W = squeeze(M, 100)
        print("vectors %.0fs" % (time.time() - t))
        return T, vocab, ix, flat, n, C, M, W

    def vectors():
        T, vocab, ix, flat, n, C, M, W = build()
        f = {"posts": len(T), "tokens": int(sum(map(len, T))), "vocab": V, "window": 4, "pairs": int(C.sum() / 2), "cells_filled": round(C.nnz / V / V, 4)}
        raw = lambda w, M, k=6: [[vocab[j], round(float(M[ix[w], j]), 2)] for j in np.argsort(-M[ix[w]].toarray().ravel(), kind="stable")[:k]]
        f["raw_top"], f["pmi_top"] = {w: raw(w, C) for w in ("coffee", "hockey", "doctor")}, {w: raw(w, ppmi(C)) for w in ("coffee", "hockey", "doctor")}
        big = ppmi(C).tocoo()
        c = C[big.row, big.col]
        top = np.argsort(-big.data)[:200]
        f["pmi_top200_count"] = int(np.median(np.asarray(c).ravel()[top]))
        f["odd"] = {"raw counts": odd(unit(C), ix), "ppmi": odd(unit(ppmi(C)), ix), "ppmi, smoothed": odd(unit(M), ix), "squeezed to 100": odd(W, ix)}
        f["odd_dims"] = {str(d): odd(squeeze(M, d), ix) for d in (2, 5, 20, 50, 300)}
        f["odd_window"] = {str(w): odd(squeeze(ppmi(table(flat, w), .75), 100), ix) for w in (1, 2, 8)}
        f["near"] = {w: near(W, vocab, W[ix[w]], 6, (w,)) for w in "hockey car monday doctor blue disk god nasa good went".split()}
        w1 = squeeze(ppmi(table(flat, 1), .75), 100)
        f["near_window1"] = {w: near(w1, vocab, w1[ix[w]], 6, (w,)) for w in ("hockey", "doctor", "good", "went")}
        q = lambda a, b, c: near(W, vocab, W[ix[b]] - W[ix[a]] + W[ix[c]], 4, (a, b, c))
        f["famous"] = q("man", "woman", "king")
        f["shown"] = [[*p, q(*p)] for p in (("he", "she", "his"), ("go", "went", "come"), ("big", "bigger", "small"), ("israel", "israeli", "turkey"), ("good", "better", "bad"), ("car", "cars", "key"))]
        f["sums"] = sums(W, vocab, ix)
        f["king"] = int(n[ix["king"]]); f["queen"] = int(n[ix["queen"]]) if "queen" in ix else sum(t.count("queen") for t in T)
        # what the vectors pick up: which of "he" and "she" stands nearer, for the names of jobs
        jobs = "doctor nurse teacher secretary engineer scientist president driver lawyer officer soldier player judge cop professor manager student programmer".split()
        he, she = [unit(W[[ix[w] for w in s.split()]].mean(0)[None])[0] for s in ("he him his man father", "she her woman mother wife")]
        f["jobs"] = [[w, round(float(W[ix[w]] @ she), 2), round(float(W[ix[w]] @ he), 2)] for w in jobs if w in ix]
        f["he_she"] = [int(n[ix["he"]]), int(n[ix["she"]])]
        facts["vectors"] = f

    def w2v():
        "skip-gram with negative sampling, by hand in NumPy: one pass is one walk through all posts"
        T, vocab, ix, flat, n, C, M, W = build()
        rng = np.random.default_rng(0)
        keep = np.minimum(1, np.sqrt(1e-4 / (n / n.sum())))
        a, b = [], []
        for g in range(1, 5):
            x, y = flat[:-g], flat[g:]
            ok = (x >= 0) & (y >= 0)
            a += [x[ok], y[ok]]; b += [y[ok], x[ok]]
        a, b = np.concatenate(a), np.concatenate(b)
        noise = np.cumsum(n ** .75 / (n ** .75).sum())
        D, K, B = 64, 5, 2048
        I, O = ((rng.random((V, D)) - .5) / D).astype("f4"), np.zeros((V, D), "f4")
        gi, go = np.full((V, 1), 1e-6, "f4"), np.full((V, 1), 1e-6, "f4")
        f, t0, total = {"dims": D, "negatives": K, "score": [], "pairs": int(len(a))}, time.time(), 0
        f["score"].append([0, odd(unit(I), ix, n=2000)])
        for ep in range(2):
            ok = np.flatnonzero((rng.random(len(a)) < keep[a]) & (rng.random(len(a)) < keep[b]))
            rng.shuffle(ok)
            marks = set(np.linspace(0, len(ok) // B, 4).astype(int)[1:])
            for s in range(len(ok) // B):
                q = ok[s * B:s * B + B]
                c, o = a[q], np.c_[b[q], np.minimum(np.searchsorted(noise, rng.random((B, K))), V - 1)]
                vi, vo = I[c], O[o]
                p = 1 / (1 + np.exp(-np.einsum("bd,bkd->bk", vi, vo)))
                p[:, 0] -= 1
                dgi, dgo = np.einsum("bk,bkd->bd", p, vo), p[:, :, None] * vi[:, None]
                # AdaGrad, one number for each word
                np.add.at(gi, c, (dgi ** 2).mean(1, keepdims=True)); np.add.at(go, o.ravel(), (dgo ** 2).mean(2).reshape(-1, 1))
                np.add.at(I, c, -.05 * dgi / np.sqrt(gi[c])); np.add.at(O, o.ravel(), (-.05 * dgo / np.sqrt(go[o])).reshape(-1, D))
                if s + 1 in marks:
                    total_now = total + (s + 1) * B
                    f["score"].append([int(total_now), odd(unit(I), ix, n=2000)])
                    print(f["score"][-1], "%.0fs" % (time.time() - t0), flush=True)
            total += len(ok) // B * B
        U = unit(I)
        f["near"] = {w: near(U, vocab, U[ix[w]], 6, (w,)) for w in ("hockey", "car", "monday", "doctor", "blue")}
        f["odd"] = odd(U, ix); f["sums"] = sums(U, vocab, ix)
        facts["w2v"] = f
    def use():
        "sort posts into 20 forums with few labels: counted words against averaged vectors. No label is used for the vectors"
        from sklearn.feature_extraction.text import TfidfVectorizer
        from sklearn.svm import LinearSVC
        tr, ya, _ = tc.posts("train")
        te, yb, _ = tc.posts("test")
        *_, vocab, ix, flat, n, C, M, W = build()
        tf = TfidfVectorizer(analyzer=tc.words, sublinear_tf=True, min_df=2).fit(tr)
        cnt = TfidfVectorizer(analyzer=lambda t: re.findall(r"[a-z]+", t.lower()), vocabulary=ix, sublinear_tf=True).fit(tr)
        X, Y = tf.transform(tr), tf.transform(te)
        P, Q = cnt.transform(tr), cnt.transform(te)
        plain = lambda S: unit((S > 0).astype(float) @ W)
        weighed = lambda S: unit(S @ W)
        reps = {"tf-idf": (X, Y), "mean of vectors": (plain(P), plain(Q)), "weighted mean": (weighed(P), weighed(Q))}
        reps["both"] = (sp.hstack([X, sp.csr_matrix(reps["weighted mean"][0])]).tocsr(), sp.hstack([Y, sp.csr_matrix(reps["weighted mean"][1])]).tocsr())
        f = {"budgets": [2, 5, 20, 100], "draws": 5, "score": {k: [] for k in reps}, "dims": W.shape[1], "words": int(X.shape[1])}
        # an empty post among two labelled ones drags a whole forum down, so label only posts with 20 known words or more
        pool = np.flatnonzero(np.diff(X.indptr) >= 20)
        for b in f["budgets"]:
            got = {k: [] for k in reps}
            for d in range(5):
                rng = np.random.default_rng(100 * b + d)
                pick = np.concatenate([rng.choice(pool[ya[pool] == c], b, replace=False) for c in range(20)])
                for k, (A, B) in reps.items():
                    got[k].append((LinearSVC(C=1, random_state=0).fit(A[pick], ya[pick]).predict(B) == yb).mean())
            for k in reps:
                f["score"][k].append(round(float(np.mean(got[k])), 3))
            print(b, {k: v[-1] for k, v in f["score"].items()}, flush=True)
        for k, (A, B) in reps.items():
            f["score"][k].append(round(float((LinearSVC(C=.3, random_state=0).fit(A, ya).predict(B) == yb).mean()), 3))
        facts["use"] = f

    def export():
        "a few hundred kilobytes for the labs: ordinary words only, no names of people"
        import base64
        import json
        T, vocab, ix, flat, n, C, M, W = build()
        N1 = squeeze(ppmi(table(flat, 1), .75), 40)
        N4 = squeeze(M, 40)
        up, low = tc.Counter(), tc.Counter()
        for t in tc.posts("train")[0] + tc.posts("test")[0]:
            for w in re.findall(r"(?<=[a-z,] )[A-Za-z]+", t):
                (up if w[0].isupper() else low)[w.lower()] += 1
        allow = set(("monday tuesday wednesday thursday friday saturday sunday january february march april may june july august september october november december "
                     "israel israeli turkey turkish germany german france french russia russian canada canadian america american armenia armenian greece greek europe european england english "
                     "christ jesus god bible christian christians church jewish muslim islam earth mars venus jupiter windows apple macintosh ford toyota honda nasa internet chicago boston toronto montreal").split())
        rude = re.compile("fuck|shit|bitch|bastard|whore|nigg|fag|rape|sex|penis|dick|crap|piss|damn|^ass$|asshole|suck|slut")
        ok = [w for w in vocab if (len(w) > 2 or w in {"he", "us", "go"}) and not rude.search(w) and (w in allow or up[w] < .5 * (up[w] + low[w])) and low[w] + up[w] > 20]
        # 1,700 most frequent ones, and the words that the pages talk about
        talk = set(" ".join(list(GROUPS.values()) + [t.replace(",", "") for t in SUMS.values()]).split())
        talk |= set("coffee tea milk juice soup bread cake hot warm cold drink food king monday friday truck engine nurse teacher judge secretary scientist professor soldier".split())
        ok = [w for i, w in enumerate(ok) if i < 1700] + sorted(w for w in talk if w in ix and w not in ok[:1700])
        q = lambda A: base64.b64encode(np.clip(np.round(unit(A[[ix[w] for w in ok]]) * 160), -127, 127).astype(np.int8).tobytes()).decode()
        (tc.ROOT / "src/data/wordVectors.json").write_text(json.dumps({"dims": 40, "words": " ".join(ok), "wide": q(N4), "narrow": q(N1)}), encoding="utf-8", newline="\n")
        facts["export"] = {"words": len(ok), "last": ok[-5:]}
    def world():
        "the made-up café language of SMALL_WORLD_SETUP: who stands within two words of whom"
        import json
        src = re.search(r"export const SMALL_WORLD_SETUP = `([^`]*)`", (tc.ROOT / "src/lib/runtimeSetup.ts").read_text(encoding="utf-8"))[1]
        box = {}
        exec(src, box)
        S = box["sentences"]
        words = sorted({w for t in S for w in t})
        ix, C = {w: i for i, w in enumerate(words)}, np.zeros((len(words), len(words)), int)
        for t in S:
            for i, w in enumerate(t):
                for j in range(max(0, i - 2), min(len(t), i + 3)):
                    if i != j:
                        C[ix[w], ix[t[j]]] += 1
        (tc.ROOT / "src/data/smallWorld.json").write_text(json.dumps({"words": words, "counts": C.tolist(), "sentences": [" ".join(t) for t in S[:12]]}, separators=(",", ":")), encoding="utf-8", newline="\n")
        facts["world"] = {"sentences": len(S), "words": len(words), "pairs": int(C.sum())}
    return {"vectors": vectors, "w2v": w2v, "use": use, "export": export, "world": world}
