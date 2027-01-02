"""Every number behind the "Text as numbers" track.

    python scripts/text_cases.py cut count          # run these parts and store their numbers
    python scripts/text_cases.py --check cut count  # run them and compare with what is stored

Parts: cut, count, meaning, vectors, w2v, use. They write src/data/textFacts.json, and the pages read their
numbers from that file, so a number on a page can't differ from what was measured. The text is the 20
newsgroups collection that scikit-learn keeps on disk, without headers, signatures and quoted lines.
Processor only, three threads.
"""
import json
import math
import os
import re
import sys
import time
from collections import Counter

os.environ.setdefault("OMP_NUM_THREADS", "3")
os.environ.setdefault("OPENBLAS_NUM_THREADS", "3")
import numpy as np
import pathlib
import scipy.sparse as sp

ROOT = pathlib.Path(__file__).resolve().parents[1]
OUT = ROOT / "src" / "data" / "textFacts.json"
CACHE = ROOT / "results" / "text"
WORD = re.compile(r"[a-z]+(?:'[a-z]+)?")
facts = {}


def posts(part):
    from sklearn.datasets import fetch_20newsgroups
    d = fetch_20newsgroups(subset=part, remove=("headers", "footers", "quotes"), download_if_missing=False)
    return d.data, d.target, d.target_names


def words(text):
    return WORD.findall(text.lower())


def acc(Xa, ya, Xb, yb):
    from sklearn.svm import LinearSVC
    return round(float((LinearSVC(C=0.3, random_state=0, dual=True).fit(Xa, ya).predict(Xb) == yb).mean()), 3)


# ---------------------------------------------------------------- cutting text up
def learn_bpe(counts, merges):
    "byte-pair encoding from scratch: join the most frequent neighbours, again and again"
    split = {w: tuple(w) + ("_",) for w in counts}
    pairs, where = Counter(), {}
    for w, s in split.items():
        for p in zip(s, s[1:]):
            pairs[p] += counts[w]
            where.setdefault(p, set()).add(w)
    rules = []
    for _ in range(merges):
        best = max(pairs, key=lambda p: (pairs[p], p))
        if pairs[best] < 2:
            break
        rules.append(best)
        for w in list(where[best]):
            s, n = split[w], counts[w]
            for p in zip(s, s[1:]):
                pairs[p] -= n
            new, i = [], 0
            while i < len(s):
                if i + 1 < len(s) and (s[i], s[i + 1]) == best:
                    new.append(s[i] + s[i + 1]); i += 2
                else:
                    new.append(s[i]); i += 1
            split[w] = tuple(new)
            for p in zip(new, new[1:]):
                pairs[p] += n
                where.setdefault(p, set()).add(w)
        del pairs[best]
    return rules, split


def apply_bpe(word, rank):
    s = list(word) + ["_"]
    while len(s) > 1:
        r, i = min((rank.get((a, b), 10 ** 9), i) for i, (a, b) in enumerate(zip(s, s[1:])))
        if r == 10 ** 9:
            break
        s[i:i + 2] = [s[i] + s[i + 1]]
    return s


def cut():
    from nltk.stem import PorterStemmer
    from sklearn.feature_extraction.text import ENGLISH_STOP_WORDS as STOP
    tr, ya, _ = posts("train")
    te, yb, _ = posts("test")
    f = {"posts": len(tr) + len(te), "train": len(tr), "test": len(te)}
    f["spaces"] = len({w for t in tr for w in t.split()})
    f["letters_case"] = len({w for t in tr for w in re.findall(r"[A-Za-z]+(?:'[A-Za-z]+)?", t)})
    A, B = [words(t) for t in tr], [words(t) for t in te]
    c = Counter(w for t in A for w in t)
    f["tokens"], f["lower"] = sum(c.values()), len(c)
    st = PorterStemmer()
    stem = {w: st.stem(w) for w in set(c) | {w for t in B for w in t}}
    f["stems"] = len({stem[w] for w in c})
    f["stop_share"] = round(sum(n for w, n in c.items() if w in STOP) / f["tokens"], 3)
    f["stop_words"] = len(STOP)
    f["negations_in_stop"] = sorted({"not", "no", "never", "nor", "cannot"} & STOP)
    f["collide"] = [[a, b, st.stem(a)] for a, b in (("universe", "university"), ("organ", "organization"), ("general", "generous"), ("busy", "business"), ("past", "paste"))]
    assert all(st.stem(a) == st.stem(b) == k and a in c and b in c for a, b, k in f["collide"])
    f["apart"] = [[a, b, st.stem(a), st.stem(b)] for a, b in (("go", "went"), ("mouse", "mice"), ("good", "better"))]
    from sklearn.feature_extraction.text import TfidfVectorizer

    def score(prep):
        v = TfidfVectorizer(analyzer=prep, sublinear_tf=True, min_df=2)
        X = v.fit_transform(range(len(A)))
        return acc(X, ya, v.transform(range(len(A), len(A) + len(B))), yb), len(v.vocabulary_)
    AB, raw = A + B, [re.findall(r"[A-Za-z]+(?:'[A-Za-z]+)?", t) for t in tr + te]
    f["score"] = {"as written": score(lambda i: raw[i]), "lowercase": score(lambda i: AB[i]), "without stop words": score(lambda i: [w for w in AB[i] if w not in STOP]), "stems": score(lambda i: [stem[w] for w in AB[i]])}
    # words the training posts never had
    seen = [w for t in B for w in t]
    f["unseen_share"] = round(sum(w not in c for w in seen) / len(seen), 4)
    f["unseen_posts"] = round(float(np.mean([any(w not in c for w in t) for t in B if t])), 3)
    keep = {w for w, _ in c.most_common(20000)}
    f["unseen_20k"] = round(sum(w not in keep for w in seen) / len(seen), 4)
    t0 = time.time()
    small = {w: n for w, n in c.items() if n >= 3}
    rules, _ = learn_bpe(small, 4000)
    rank = {p: i for i, p in enumerate(rules)}
    f["bpe_first"] = [a + b for a, b in rules[:14]]
    f["bpe_split"] = {w: apply_bpe(w, rank) for w in ("the", "hockey", "playoffs", "unbelievable", "encryption", "photocopier", "zyxgoo")}
    letters = {ch for w in small for ch in w} | {"_"}
    f["bpe_vocab"] = len(rules) + len(letters)
    sample = [w for t in B[:400] for w in t]
    f["bpe_per_word"] = round(sum(len(apply_bpe(w, rank)) for w in sample) / len(sample), 2)
    f["bpe_whole"] = round(sum(len(apply_bpe(w, rank)) == 1 for w in sample) / len(sample), 3)
    print("bpe %.0fs" % (time.time() - t0))
    assert all(set(w) <= letters for w in seen if w.isascii())
    facts["cut"] = f


# ---------------------------------------------------------------- counting
def count():
    from sklearn.feature_extraction.text import CountVectorizer, TfidfTransformer
    from sklearn.preprocessing import normalize
    tr, ya, names = posts("train")
    te, yb, _ = posts("test")
    v = CountVectorizer(analyzer=words)
    X, Y = v.fit_transform(tr), v.transform(te)
    f = {"rows": X.shape[0], "cols": X.shape[1], "filled": int(X.nnz)}
    f["filled_share"] = round(X.nnz / X.shape[0] / X.shape[1], 6)
    f["distinct_median"] = int(np.median(np.diff(X.indptr)))
    f["dense_gb"] = round(X.shape[0] * X.shape[1] * 8 / 1e9, 1)
    f["sparse_mb"] = round((X.data.nbytes + X.indices.nbytes + X.indptr.nbytes) / 1e6, 1)
    n = np.asarray(X.sum(0)).ravel()
    order, vocab = np.argsort(-n, kind="stable"), v.get_feature_names_out()
    f["tokens"] = int(n.sum())
    f["top"] = [[str(vocab[i]), int(n[i])] for i in order[:12]]
    f["top100_share"] = round(float(n[order[:100]].sum() / n.sum()), 3)
    f["once_share"] = round(float((n == 1).mean()), 3)
    f["zipf"] = [[r, int(n[order[r - 1]]), str(vocab[order[r - 1]])] for r in (1, 2, 5, 10, 20, 50, 100, 200, 500, 1000, 2000, 5000, 10000, 20000)]
    seen, k, grow, marks = set(), 0, [], [1000, 3000, 10000, 30000, 100000, 300000, 1000000, 10 ** 9]
    for t in tr:
        for w in words(t):
            seen.add(w); k += 1
            if k == marks[0]:
                grow.append([k, len(seen)]); marks.pop(0)
    f["growth"] = grow + [[k, len(seen)]]
    a, b = f["growth"][0], f["growth"][-1]
    f["heaps_power"] = round(math.log(b[1] / a[1]) / math.log(b[0] / a[0]), 2)
    g = {}
    for m in (1, 2, 3):
        w = CountVectorizer(ngram_range=(m, m), tokenizer=words, token_pattern=None, lowercase=False).fit_transform(tr)
        t = np.asarray(w.sum(0)).ravel()
        g[m] = [int(w.shape[1]), round(float((t == 1).mean()), 3)]
    f["ngrams"] = g

    def tf(kind, X, Y):
        if kind == "counts":
            return normalize(X.astype(float)), normalize(Y.astype(float))
        t = TfidfTransformer(sublinear_tf=kind == "log")
        return t.fit_transform(X), t.transform(Y)
    f["score"] = {"counts": acc(*[z for p in zip(tf("counts", X, Y), (ya, yb)) for z in p]), "tf-idf": acc(*[z for p in zip(tf("idf", X, Y), (ya, yb)) for z in p]), "tf-idf, log counts": acc(*[z for p in zip(tf("log", X, Y), (ya, yb)) for z in p])}
    big = CountVectorizer(ngram_range=(1, 2), tokenizer=words, token_pattern=None, lowercase=False, min_df=2)
    X2, Y2 = big.fit_transform(tr), big.transform(te)
    f["score"]["with pairs"] = acc(*[z for p in zip(tf("log", X2, Y2), (ya, yb)) for z in p])
    f["pairs_cols"] = int(X2.shape[1])
    # the nearest earlier post by angle and by plain distance: is it from the same forum?
    P, Q = tf("log", X, Y)
    near = np.asarray((Q[:3000] @ P.T).argmax(1)).ravel()
    f["same_forum_cos"] = round(float((ya[near] == yb[:3000]).mean()), 3)
    Xc, Yc = X.astype(float), Y[:3000].astype(float)
    sq = np.asarray(Xc.multiply(Xc).sum(1)).ravel()
    hit = [ya[(sq - 2 * (Yc[i:i + 500] @ Xc.T).toarray()).argmin(1)] for i in range(0, 3000, 500)]
    f["same_forum_dist"] = round(float((np.concatenate(hit) == yb[:3000]).mean()), 3)
    pick = np.concatenate([(sq - 2 * (Yc[i:i + 500] @ Xc.T).toarray()).argmin(1) for i in range(0, 3000, 500)])
    length = np.asarray(X.sum(1)).ravel()
    f["dist_picks_length"] = [int(np.median(length)), int(np.median(length[pick]))]
    facts["count"] = f


# ---------------------------------------------------------------- what counting can't see
def meaning():
    from sklearn.feature_extraction.text import ENGLISH_STOP_WORDS as STOP
    tr, ya, names = posts("train")
    rng = np.random.default_rng(0)
    T = [frozenset(w for w in words(t) if w not in STOP and len(w) > 2) for t in tr]
    ok = [i for i, t in enumerate(T) if 10 <= len(t) <= 60]
    by = {}
    for i in ok:
        by.setdefault(int(ya[i]), []).append(i)
    same, other = [], []
    for _ in range(20000):
        k = int(rng.integers(20)); a, b = rng.choice(by[k], 2, replace=False)
        same.append(len(T[a] & T[b]))
        j = int(rng.integers(20))
        while j == k:
            j = int(rng.integers(20))
        other.append(len(T[a] & T[int(rng.choice(by[j]))]))
    facts["meaning"] = {"pairs": 20000, "same_none": round(float(np.mean(np.array(same) == 0)), 3), "other_none": round(float(np.mean(np.array(other) == 0)), 3), "same_mean": round(float(np.mean(same)), 2), "other_mean": round(float(np.mean(other)), 2)}


PARTS = {"cut": cut, "count": count, "meaning": meaning}
if __name__ == "__main__":
    sys.path.insert(0, str(ROOT / "scripts"))
    try:
        import text_vectors
        PARTS.update(text_vectors.parts(facts))
    except ImportError:
        pass
    args = [a for a in sys.argv[1:] if a != "--check"]
    old = json.loads(OUT.read_text(encoding="utf-8")) if OUT.exists() else {}
    bad = 0
    for p in args or list(PARTS):
        t = time.time()
        PARTS[p]()
        new = json.loads(json.dumps(facts[p]))
        if "--check" in sys.argv:
            for k, v in new.items():
                if old.get(p, {}).get(k) != v:
                    bad += 1
                    print(f"{p}.{k}: stored {old.get(p, {}).get(k)}, now {v}")
        else:
            print(json.dumps(new, indent=1, ensure_ascii=False)[:6000])
            old[p] = new
        print(f"{p}: {time.time() - t:.0f}s", flush=True)
    if "--check" not in sys.argv:
        tmp = OUT.with_suffix(".tmp")
        tmp.write_text(json.dumps(old, indent=1, ensure_ascii=False) + "\n", encoding="utf-8", newline="\n")
        os.replace(tmp, OUT)
    sys.exit(1 if bad else 0)
