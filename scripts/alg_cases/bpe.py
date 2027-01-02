"""Answers for text-as-numbers/pieces-by-hand: the joins are really made, on lists of pieces."""
import re
from collections import Counter

import math_cases as mc

MOD, PAGE = "src/content/language/pieces.tsx", "src/app/learn/text-as-numbers/pieces-by-hand/page.tsx"
q = mc.q


def neighbours(words):
    n = Counter()
    for row, k in words:
        for p in zip(row, row[1:]):
            n[p] += k
    return n


def glue(row, pair):
    out, i = [], 0
    while i < len(row):
        if tuple(row[i:i + 2]) == tuple(pair):
            out.append(row[i] + row[i + 1]); i += 2
        else:
            out.append(row[i]); i += 1
    return out


def start(counts):
    return [(list(w) + ["_"], k) for w, k in counts.items()]


def size(words):
    return sum(len(r) * k for r, k in words)


def train(counts, joins):
    "the rules, the words after them, and how long the text is after each join"
    words, rules, sizes, found = start(counts), [], [], []
    for _ in range(joins):
        n = neighbours(words)
        best = min(n, key=lambda p: (-n[p], p))
        rules.append(best); found.append(n[best])
        words = [(glue(r, best), k) for r, k in words]
        sizes.append(size(words))
    return rules, words, sizes, found


def cut(word, rules):
    row = list(word) + ["_"]
    for p in rules:
        row = glue(row, p)
    return row


def compute():
    out = {}
    tea = {"tea": 6, "team": 3, "meat": 2}
    rules, words, sizes, found = train(tea, 3)
    assert rules == [("e", "a"), ("t", "ea"), ("tea", "_")] and found == [11, 9, 6] and sizes == [38, 29, 23]
    first = neighbours(start(tea))
    assert [first[p] for p in (("e", "a"), ("t", "e"), ("a", "_"), ("a", "m"))] == [11, 9, 6, 3] and cut("steam", rules[:2]) == ["s", "tea", "m", "_"]
    second = neighbours([(glue(r, ("e", "a")), k) for r, k in start(tea)])
    assert [second[p] for p in (("t", "ea"), ("ea", "_"), ("ea", "m"), ("m", "ea"))] == [9, 6, 3, 2]
    out["b-w1"] = [q(size(start(tea))), q(sizes[-1])]
    out["b-w2"] = [q(len(cut(w, rules))) for w in ("steam", "teapot")]
    n = 200_000 * 45 * mc.sp.Rational(136, 100)
    out["b-w3"] = [n, n / 10 ** 6 / 2]
    mm = start({"mmmm": 10, "hmm": 5})
    out["b-w4"] = [q(neighbours(mm)["m", "m"]), q(size([(glue(r, ("m", "m")), k) for r, k in mm]))]
    assert size(mm) == 70

    a = neighbours(start({"hot": 5, "hotel": 2, "shot": 3}))
    out["bpe-a1"] = [q(a["h", "o"]), q(a["o", "t"]), q(a["t", "_"])]
    lots = {"abcdefghijklmnopqrstuvwxyz" + "".join(chr(97 + (i * k) % 26) for i in range(60)): 1 for k in range(1, 26)}
    r5 = train(lots, 40)[0]
    pieces = set("abcdefghijklmnopqrstuvwxyz_") | {x + y for x, y in r5}
    assert len(pieces) == 27 + 40
    out["bpe-a2"] = [q(27 + 500), q(len(cut("service", [])))]
    st = [("s", "t"), ("st", "_"), ("e", "st_")]
    out["bpe-a3"] = [q(len(cut(w, st))) for w in ("latest", "stone")]
    z = cut("zorbing", [("i", "n"), ("in", "g"), ("ing", "_")])
    out["bpe-a4"] = mc.letters(set(cut("zorbing", [])) <= set("abcdefghijklmnopqrstuvwxyz_"), False, z[-1] == "ing_", False)
    # a text of 900 pieces, 60 kinds, with one pair 40 times
    text = ["a", "b"] * 40 + [f"x{i % 58}" for i in range(820)]
    assert len(text) == 900 and len(set(text)) == 60
    short = glue(text, ("a", "b"))
    out["bpe-a5"] = [q(len(short)), q(len(set(text) | {"ab"}))]

    rain = {"ran": 4, "rain": 3, "train": 5}
    rr, ww, ss, ff = train(rain, 3)
    assert rr == [("n", "_"), ("r", "a"), ("i", "n_")] and ff == [12, 12, 8] and ss == [49, 37, 29] and [len(r) for r, _ in ww] == [2, 2, 3]
    b = neighbours(start(rain))
    assert [b[p] for p in (("r", "a"), ("n", "_"), ("a", "i"), ("i", "n"), ("t", "r"), ("a", "n"))] == [12, 12, 8, 8, 5, 4]
    out["bpe-b1"] = [q(size(start(rain))), q(ss[-1])]
    zz = list("zzzz_")
    out["bpe-b2"] = [q(neighbours([(zz, 1)])["z", "z"]), q(len(glue(zz, ("z", "z"))))]
    out["bpe-b3"] = [q(len(cut("her", o))) for o in ([("e", "r"), ("h", "e"), ("he", "r")], [("h", "e"), ("he", "r"), ("e", "r")])]
    out["bpe-b4"] = [q(int(2048 / mc.sp.Rational(13, 10))), q(int(2048 / mc.sp.Rational(32, 10)))]
    big = {"cold": 9, "colder": 4, "coldest": 5, "warm": 7, "warmer": 5, "warmest": 4, "slow": 8, "slower": 4, "fresh": 6, "friendly": 5, "slowly": 3}
    r1, w1, s1, _ = train(big, 12)
    r2, w2, s2, _ = train(big, 24)
    whole = lambda w: {"".join(r) for r, _ in w if len(r) == 1}
    out["bpe-b5"] = mc.letters(r2[:12] == r1, s2[-1] <= s1[-1], not whole(w1) <= whole(w2), len(set(r2)) > len(set(r1)))

    out["bpe-c1"] = [q(1000 - sum([90, 70, 60, 50, 30])), q(26 + 5)]
    assert size(start(rain)) - sum(ff) == ss[-1]

    def fewest(word):
        "the least number of joins that make the word one piece: search over all orders"
        level, k = {tuple(list(word) + ["_"])}, 0
        while not any(len(x) == 1 for x in level):
            level = {tuple(glue(list(x), p)) for x in level for p in set(zip(x, x[1:]))}
            k += 1
        return k
    out["bpe-c2"] = [q(fewest("bridge")), q(fewest("papa"))]
    for k in (3, 6, 12, 24, 30):
        w = train(big, k)[1]
        assert len(whole(w)) <= k
    out["bpe-c3"] = [q(4000), q(75828 - 4000)]

    def reach(goal, word):
        level, k = {tuple(list(word) + ["_"])}, 0
        while tuple(goal) not in level:
            level = {tuple(glue(list(x), p)) for x in level for p in set(zip(x, x[1:]))}
            k += 1
            assert k < 8
        return k
    out["bpe-c4"] = [q(reach(["ban", "ana", "_"], "banana"))]
    return out
