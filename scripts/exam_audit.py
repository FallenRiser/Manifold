"""Audit of the site against the DA exam. The syllabus comes first; the past papers test it for depth.

    python scripts/exam_audit.py            print the summary
    python scripts/exam_audit.py --write    also regenerate docs/exam-audit.md, the tables in docs/exam-plan.md, and
                                            src/data/route.json, which the study route on the site is drawn from

What has to be taught is in exam_syllabus.py: every syllabus phrase, broken into skills, each with a page.
This file adds the depth test: every question from the three real papers, and the page that must prepare you for it.
If a question can't be answered from its page, the page isn't deep enough, and that's what gets fixed.

Questions are described in our own words, never quoted. Sources: the official papers and keys for 2024,
2025 and 2026 on gate2027.iitm.ac.in/download, read in full on 2026-12-23. The judgement columns (level,
coverage) were made by reading the question against the page; the counts below are computed from them.

row:  number | section | level | coverage | what it tests | where
  section   P probability & statistics, L linear algebra, C calculus, D programming & algorithms,
            B databases, M machine learning, A search/logic/uncertainty
  level     1 recall or one step, 2 a standard method done carefully, 3 needs an idea first
  coverage  on 2026-12-23, before anything was built: T taught, S started (the idea is there, the needed
            step is not), N not on the site. A question whose page has been built since counts as taught.
  where     an existing route for T, a page id from exam_syllabus.py for S and N
"""
import json, os, re, sys
from collections import Counter, defaultdict

from exam_syllabus import BEFORE, BUILT, CALENDAR, LAST, PAGES, PHASES, ROUTE, SYL

SEC = {"P": "Probability & statistics", "L": "Linear algebra", "C": "Calculus & optimisation",
       "D": "Programming & algorithms", "B": "Databases & warehousing", "M": "Machine learning",
       "A": "Search, logic, uncertainty"}

# question type by number: (last question of the block, type)
TYPES = {2024: [(27, "MCQ"), (29, "MSQ"), (35, "NAT"), (45, "MCQ"), (55, "MSQ"), (65, "NAT")],
         2025: [(23, "MCQ"), (30, "MSQ"), (35, "NAT"), (47, "MCQ"), (58, "MSQ"), (65, "NAT")],
         2026: [(22, "MCQ"), (28, "MSQ"), (35, "NAT"), (46, "MCQ"), (54, "MSQ"), (65, "NAT")]}

Q = {2024: """
11|P|1|S|Facts about Poisson and the standard normal|PR8
12|P|1|T|Two events that cannot happen together|math-foundations/random-variables
13|L|1|S|Are the eigenvalues of a 2x2 real?|LA9
14|D|2|N|Naming the edges a depth-first search finds|ALG18
15|C|1|T|Second-derivative test|math-foundations/derivatives
16|D|1|N|Stack, queue, hash table: which does what|ALG7
17|M|2|T|Possible support vectors for six points|support-vector-machines/support-vectors-exactly
18|M|1|T|Generative, discriminative or neither|naive-bayes/generative-vs-discriminative
19|M|2|T|k-means regions are convex|k-means/hard-assignment-and-voronoi
20|M|2|S|Counting naive Bayes parameters|ML5
21|D|1|N|Expected probes when inserting in a hash table|ALG11
22|M|2|S|The equation Fisher's direction satisfies|ML6
23|A|2|N|Combining two admissible heuristics|AI4
24|A|2|N|Independence read off a factorised joint|AI13
25|A|1|N|What alpha and beta store|AI6
26|B|2|N|Set difference to check one table covers another|DB5
27|B|1|T|z-score of one value|data-workflow/scaling-and-transforms
28|D|2|N|Which traversals fix a full binary tree|ALG10
29|A|2|N|Spotting tautologies|AI7
30|D|2|N|Quicksort swaps on a sorted array|ALG15
31|B|1|N|Rows returned by a join with filters|DB8
32|D|1|N|Trace a double-ended queue|ALG7
33|C|1|T|Slope of the sigmoid at a given output|logistic-regression/the-sigmoid
34|P|1|T|Update a mean with one new value|statistical-inference/describing-a-sample
35|L|2|S|Determinant of a matrix polynomial, by factoring|LA7
36|P|3|N|Expected throws until two evens in a row|PR6
37|C|2|T|Make a piecewise function smooth|math-foundations/derivatives
38|D|2|N|Recursive count over a dictionary tree|ALG4
39|D|2|N|Trace an array loop|ALG2
40|D|2|N|Recurrence for binary search|ALG12
41|D|2|N|What a recursive swap does to a list|ALG4
42|M|2|S|Single-linkage merges from a distance table|ML13
43|M|2|T|Weights that make two ReLU networks equal|perceptron-to-mlp/many-equivalent-solutions
44|A|2|N|States expanded by breadth- and depth-first search|AI1
45|D|2|N|Array after two passes of three sorts|ALG13
46|B|2|N|Which dependencies follow from a set|DB10
47|L|2|N|Which sets are subspaces|LA1
48|L|3|S|Can one matrix give one, none and many solutions|LA5
49|L|2|N|Null space and powers of a projection matrix|LA12
50|C|2|T|Local extremes of a quartic|math-foundations/derivatives
51|D|2|N|Valid topological orders|ALG19
52|D|2|N|Bounds linking height, leaves and nodes|ALG9
53|M|1|T|Which pictures are linearly separable|perceptron-to-mlp/the-xor-problem
54|A|2|N|Translate an 'all except' sentence into logic|AI10
55|B|2|N|Hash index or B+ tree for a query|DB15
56|P|2|S|Area where one uniform beats another|PR11
57|P|1|S|Mean and variance of an exponential|PR10
58|P|2|T|Bayes with a complement|math-foundations/bayes
59|P|2|N|Conditional mean from a joint density|PR12
60|C|2|N|Limit of a log over a square|CA2
61|L|2|S|Singular values of a rank-one matrix|LA15
62|M|2|T|Information gain by hand|decision-trees/what-makes-a-good-split
63|M|1|T|Smallest k that flips a neighbour vote|k-nearest-neighbors/the-role-of-k
64|A|2|N|Joint probability from a four-node network|AI12
65|P|2|T|Covariance of two coin variables|math-foundations/independence
""", 2025: """
11|P|1|N|Averaging a conditional expectation|PR12
12|L|2|N|Cost of elimination on a triangular matrix|LA4
13|L|3|S|Row sums give an eigenvalue, so a null vector|LA9
14|C|2|N|Tenth derivative at zero|CA4
15|A|1|N|Equivalent propositional forms|AI7
16|B|1|N|What a lost dependency costs|DB13
17|B|1|N|Read a nested relational algebra expression|DB4
18|D|2|N|Linear probing by hand|ALG11
19|P|2|T|Parameter of a CDF from its median|statistical-inference/the-cdf
20|P|2|S|Recover a and b in aZ + b|PR13
21|P|1|S|Rate of an exponential from one tail|PR10
22|M|2|T|One perceptron update|perceptron-to-mlp/the-learning-rule
23|D|1|N|List extend against append|ALG2
24|C|2|S|Which combinations stay differentiable|CA3
25|L|1|S|Facts about orthonormal vectors|LA11
26|A|1|N|Exact or approximate inference|AI15
27|D|1|N|What binary search needs|ALG12
28|L|2|S|Identity plus a rank-one matrix|LA9
29|D|2|N|Insertion sort swaps with an unknown entry|ALG13
30|M|1|S|Single against complete linkage|ML13
31|P|2|T|Bayes with three boxes|math-foundations/bayes
32|C|2|N|Limit at infinity with a square root|CA2
33|B|1|N|Rows above a nested maximum|DB9
34|M|1|T|Least squares through the origin|linear-regression/the-normal-equation
35|M|2|T|Chance the Bayes choice is wrong|k-nearest-neighbors/the-bayes-classifier-and-bayes-error
36|P|2|T|Variance of a squared standard normal|statistical-inference/the-chi-squared-distribution
37|L|3|N|What A cubed equals A forces|LA10
38|L|2|S|Gram matrix of independent vectors|LA13
39|P|2|T|Probability of a square, from a CDF|statistical-inference/the-cdf
40|P|2|T|Normal approximation to a binomial|statistical-inference/z-tests
41|P|3|S|Rounding down an exponential|PR10
42|M|2|T|Gradients through a small ReLU network|backpropagation/the-backward-pass
43|A|3|N|Leaf values that trigger alpha-beta cuts|AI6
44|A|2|N|A* expansion order|AI3
45|P|1|T|At least one, by the complement|statistical-inference/many-comparisons
46|B|2|N|Rows from GROUP BY CUBE|DB20
47|D|2|N|Trace a loop over Python sets|ALG2
48|M|1|T|Properties of ReLU|activation-functions/relu
49|C|2|S|Cubic on a closed interval|CA6
50|L|2|S|Sum of orthonormal outer products|LA12
51|C|3|S|What a positive second derivative guarantees|CA6
52|L|3|S|A matrix that keeps every length|LA11
53|M|2|T|Hard-margin SVM on four points|support-vector-machines/the-maximum-margin-hyperplane
54|P|1|T|Mean and variance of a proportion|statistical-inference/estimators-and-bias
55|M|2|S|Nearest-mean classifier is linear|ML6
56|B|2|N|Keys, foreign keys and NULL|DB3
57|B|2|N|Candidate keys and BCNF|DB11
58|D|3|N|Edges a shortest path rules out|ALG16
59|C|3|S|A bound that forces a constant function|CA3
60|M|2|T|Variance along the first component|pca/scree-and-explained-variance
61|P|1|T|Mean of a binomial|math-foundations/distributions
62|B|2|N|Relational division|DB5
63|D|2|N|Evaluate a recursive function|ALG4
64|D|2|N|Trace a stack loop|ALG6
65|D|3|N|Depth-first order on a structured graph|ALG18
""", 2026: """
11|M|1|T|Angle between two components|pca/eigenvectors
12|M|1|T|Splits in leave-one-out|model-selection/how-many-folds
13|A|1|N|Which search is not uninformed|AI1
14|A|2|N|Spot the wrong translation into logic|AI10
15|D|2|N|Expected-time recurrence for quicksort|ALG15
16|D|2|N|Mutable default argument|ALG1
17|B|2|N|All candidate keys from a dependency cycle|DB11
18|B|1|N|Drill-down or roll-up|DB20
19|P|2|N|Random subset with an even product|PR2
20|P|2|N|Positive solutions among non-negative ones|PR2
21|L|2|S|High power of a rotation|LA11
22|L|2|N|Plane through a ball|LA12
23|M|1|S|Match tasks to algorithms|ML6
24|A|2|N|What entailment means|AI8
25|D|2|N|Rebuild a tree from two traversals|ALG10
26|B|1|N|Operations that cannot break a foreign key|DB3
27|C|2|S|Cubic on a half-open interval|CA6
28|P|2|T|t with one degree of freedom against the normal|statistical-inference/students-t
29|M|1|T|One gradient step|math-foundations/gradient-descent
30|A|1|N|Best opening move by minimax|AI5
31|D|1|N|Most comparisons in a binary search|ALG12
32|B|2|N|Pointers that fit in a B+ tree node|DB16
33|P|3|N|Functions that undo themselves|PR1
34|P|1|S|Memoryless exponential|PR10
35|C|1|N|Product of two geometric series|CA4
36|M|1|S|First merge by Manhattan distance|ML13
37|M|1|T|What a ridge penalty does|regularized-regression/ridge-regression
38|A|2|N|Encode 'only if' in propositional logic|AI7
39|D|2|N|Count the calls in a double recursion|ALG4
40|D|2|N|Reachability is the same for both searches|ALG17
41|B|3|N|Insert into a full B+ tree|DB16
42|B|2|N|Evaluate a two-table algebra expression|DB4
43|B|2|N|Cuboids from concept hierarchies|DB20
44|P|3|S|Variance of a product of independents|PR13
45|P|3|S|Poisson sum seen as a central limit|PR14
46|L|2|S|Angle from a sum of eigenvalues|LA9
47|M|2|T|Accuracy, precision and recall from counts|evaluation/precision-recall-and-f1
48|A|2|N|Quantifier statements that fail|AI11
49|D|2|N|Comparisons in bubble and insertion sort|ALG13
50|D|2|N|Closures that share or do not share a list|ALG3
51|B|2|N|SQL for the size of each person's team|DB8
52|L|2|N|The centring matrix|LA12
53|P|3|T|Which sums of squares are chi-squared|statistical-inference/the-chi-squared-distribution
54|P|1|T|Properties of a discrete CDF|statistical-inference/the-cdf
55|M|2|T|Ridge loss for one example|regularized-regression/ridge-regression
56|M|1|T|Weights in a network without biases|architecture-design/parameters-and-cost
57|P|2|T|Bayes for a medical test|math-foundations/bayes
58|D|2|N|Total swaps in a recursive bubble sort|ALG13
59|B|2|N|Evaluate a tuple calculus query|DB6
60|B|3|N|Correlated subquery that finds the lower half|DB9
61|B|2|N|Tables needed for an ER diagram|DB2
62|P|3|S|Sample variance from pairwise gaps|PR13
63|P|2|T|Dependent but uncorrelated|math-foundations/independence
64|P|3|S|Row and column that share a cell|PR3
65|L|2|T|Largest value of a quadratic form|pca/rayleigh-and-eigen
"""}

# General aptitude: V verbal, N numerical, R reasoning, G shapes. Q1-5 one mark, Q6-10 two.
GA = {2024: "VGNNNVNNGG", 2025: "VVNRNVNGNN", 2026: "VNGNRVNRNN"}

# Official sample paper (IISc, 2023), sections only: Q1-25 one mark, Q26-55 two.
SAMPLE = "AAAPCMPPPPMMMBBBLLCPDDDDLBAMMMAAPCCPLLLBBMMCPAPLDDDDPCB"

LEARN = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "src", "app", "learn")
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(LEARN)))
marks = lambda n: 1 if n <= 35 else 2
kind = lambda y, n: next(t for last, t in TYPES[y] if n <= last)
lines = lambda s: [tuple(x.strip() for x in l.split("|")) for l in s.strip().splitlines()]
split = lambda s, by=", ": [] if s == "-" else [x.strip() for x in s.split(by)]
file = lambda r: os.path.join(LEARN, *r.split("/"), "page.tsx")
practised = lambda r: "<Practice" in open(file(r), encoding="utf-8").read()

pages = {i: dict(sec=s, title=title, skills=split(skills, ";"), built=BUILT.get(i))
         for s, body in PAGES.items() for i, title, skills in lines(body)}
rows = [dict(y=y, n=int(a), sec=b, lv=int(c), cov=d, what=e, id=f, at=f, m=marks(int(a)), t=kind(y, int(a)))
        for y, s in Q.items() for a, b, c, d, e, f in lines(s)]
for x in rows:
    if x["id"] in BUILT:
        x["cov"], x["at"] = "T", BUILT[x["id"]]
phrases = [dict(sec=s, what=what, now=split(now), pages=split(ps))
           for s, body in SYL.items() for what, now, ps in lines(body)]
for x in phrases:
    done = [p in BUILT for p in x["pages"]]
    x["state"] = "T" if all(done) else "S" if any(done) or x["now"] else "N"


def check():
    for y in Q:
        r = [x for x in rows if x["y"] == y]
        assert [x["n"] for x in r] == list(range(11, 66)), y
        assert sum(x["m"] for x in r) == 85, y
        assert len(GA[y]) == 10
    assert len(SAMPLE) == 55 and set(SAMPLE) == set(SEC) == set(PAGES) == set(SYL)
    for i, r in BUILT.items():
        assert i in pages and practised(r), (i, r)
    for i, p in pages.items():
        assert len(p["skills"]) >= 1, i
        assert any(i in x["pages"] for x in phrases), f"{i} belongs to no syllabus phrase"
    for x in phrases:
        assert x["pages"] and all(p in pages for p in x["pages"]), x["what"]
        assert all(os.path.exists(file(r)) for r in x["now"]), x["what"]
    for x in rows:
        ok = os.path.exists(file(x["at"])) if x["cov"] == "T" else x["at"] in pages
        assert ok and x["lv"] in (1, 2, 3) and x["cov"] in "TSN", x
    # the calendar holds every page once, and each section in the order it's meant to be read
    days = [split(cell, " ") for l in CALENDAR.strip().splitlines() if "|" in l for cell in l.split("|")[1:3]]
    order = [i for cell in days for i in cell if i]
    assert Counter(order) == Counter(list(pages)), Counter(order) ^ Counter(list(pages))
    for g in ("ALG", "PR", "ST", "LA", "CA", "DB", "ML", "AI"):
        own = lambda seq: [i for i in seq if i.rstrip("0123456789") == g]
        want = own(pages) if g != "CA" else sorted(own(pages), key=lambda i: i != "CA7")
        assert own(order) == want, (g, own(order))


def table(head, body):
    return "\n".join(["| " + " | ".join(head) + " |", "|" + "---|" * len(head)] +
                     ["| " + " | ".join(map(str, r)) + " |" for r in body])


def tot(**kw):
    return sum(x["m"] for x in rows if all(x[k] == v for k, v in kw.items()))


def syllabus_summary():
    body, sums = [], Counter()
    for s, name in SEC.items():
        ps, ph = [p for p in pages.values() if p["sec"] == s], [x for x in phrases if x["sec"] == s]
        c = Counter(x["state"] for x in ph)
        n = {"ph": len(ph), "T": c["T"], "S": c["S"], "N": c["N"], "sk": sum(len(p["skills"]) for p in ps),
             "skd": sum(len(p["skills"]) for p in ps if p["built"]), "pg": len(ps), "pgd": sum(1 for p in ps if p["built"])}
        sums.update(n)
        body.append([name, n["ph"], n["T"], n["S"], n["N"], f"{n['skd']} of {n['sk']}", f"{n['pgd']} of {n['pg']}"])
    n = sums
    body.append([f"**{v}**" for v in ("All seven", n["ph"], n["T"], n["S"], n["N"], f"{n['skd']} of {n['sk']}", f"{n['pgd']} of {n['pg']}")])
    return table(["Section", "Syllabus phrases", "Finished", "Begun", "Nothing yet", "Skills taught and practised", "Pages ready"], body)


def paper_summary():
    out, all_m = [], tot()
    b = []
    for s, name in sorted(SEC.items(), key=lambda kv: -tot(sec=kv[0])):
        sm = sum((1 if i < 25 else 2) for i, c in enumerate(SAMPLE) if c == s)
        t = tot(sec=s)
        b.append([name, *[tot(sec=s, y=y) for y in Q], f"{t/3:.1f}", sm,
                  *[f"{100*tot(sec=s, cov=c)/t:.0f}%" for c in "TSN"]])
    b.append(["**All seven**", *[tot(y=y) for y in Q], f"{all_m/3:.1f}", 80 + 5,
              *[f"**{100*tot(cov=c)/all_m:.0f}%**" for c in "TSN"]])
    out += ["### Marks by section", table(["Section", "2024", "2025", "2026", "Average", "Sample paper",
            "Taught", "Started", "Missing"], b)]
    out += ["### Level", table(["Level", "2024", "2025", "2026", "Share of marks"],
            [[n, *[tot(lv=l, y=y) for y in Q], f"{100*tot(lv=l)/all_m:.0f}%"] for l, n in
             ((1, "1 · recall or one step"), (2, "2 · standard method, done carefully"), (3, "3 · needs an idea first"))])]
    out += ["### Question type", table(["Type", "2024", "2025", "2026", "Share of marks"],
            [[t, *[tot(t=t, y=y) for y in Q], f"{100*tot(t=t)/all_m:.0f}%"] for t in ("MCQ", "MSQ", "NAT")])]
    ga = {y: Counter() for y in GA}
    for y, s in GA.items():
        for i, c in enumerate(s):
            ga[y][c] += 1 if i < 5 else 2
    out += ["### General aptitude", table(["Kind", "2024", "2025", "2026"], [[n, *[ga[y][c] for y in GA]] for c, n in
            (("N", "Numbers and data"), ("V", "Verbal"), ("G", "Shapes"), ("R", "Reasoning"))])]
    pr = sum(x["m"] for x in rows if x["cov"] == "T" and practised(x["at"]))
    out += [f"Taught **with** exercises: {100*pr/all_m:.0f}% of past marks."]
    return "\n\n".join(out)


def calendar():
    """The day tables. A page that isn't built yet shows as plain text; on machine learning days, what to read first."""
    title = lambda r: re.search(r'title:\s*"([^"]+)"', open(file(r), encoding="utf-8").read())[1].split(" — ")[0]
    link = lambda r, text: f"[{text}](../src/app/learn/{r}/page.tsx)"
    out, body = [], []
    for l in CALENDAR.strip().splitlines():
        if "|" not in l:
            if body:
                out.append(table(["Day", "Maths", "Computing"], body))
            out.append("### " + l); body = []
            continue
        day, *cells = (l + "||").split("|")[:4]
        for k in (0, 1):
            ps = split(cells[k], " ") if cells[k] else []
            read = [link(r, title(r)) for i in ps if pages[i]["sec"] == "M" for x in phrases if x["pages"][-1] == i for r in x["now"]] + [link(r, title(r)) for i in ps for r in BEFORE.get(i, [])]
            cells[k] = " · ".join([f"**{i}** " + (link(pages[i]["built"], pages[i]["title"]) if pages[i]["built"] else pages[i]["title"]) for i in ps])
            if read:
                cells[k] += "<br>Read first: " + " · ".join(read)
        a, b, note = cells
        body.append([day, " <br>".join(v for v in (a, note) if v), b])
    out.append(table(["Day", "Maths", "Computing"], body))
    return "\n\n".join(out)


def route():
    """The calendar as data for the site: phases of days, each with its pages. No dates, no exam, and the number of problems on
    every page counted from its content module."""
    import math_check
    module = {p.removeprefix("src/app/learn/").removesuffix("/page.tsx"): m for m, p in ((math_check.MODULES[k], q) for k, q in math_check.PAGES.items())}
    title = lambda r: re.search(r'title:\s*"([^"]+)"', open(file(r), encoding="utf-8").read())[1].split(" — ")[0]
    count = lambda r: len(re.findall(r'\bid:\s*"', open(os.path.join(ROOT, module[r]), encoding="utf-8").read()))
    phases, day = [], 0
    for l in CALENDAR.strip().splitlines():
        if "|" not in l:
            phases.append(dict(title=PHASES[len(phases)], days=[])); continue
        day += 1
        name, maths, comp, note = (l + "|||").split("|")[:4]
        d = dict(day=day)
        for k, ids in (("maths", maths), ("computing", comp)):
            d[k] = [dict(href="/learn/" + BUILT[i], title=pages[i]["title"], problems=count(BUILT[i]),
                         read=[dict(href="/learn/" + r, title=title(r)) for x in phrases if pages[i]["sec"] == "M" and x["pages"][-1] == i for r in x["now"]] + [dict(href="/learn/" + r, title=title(r)) for r in BEFORE.get(i, [])])
                    for i in ids.split()]
        sets = re.findall(r"\[([^\]]+)\]\(\.\./src/app(/learn/[^)]+)/page\.tsx\)", note)
        d["tasks"] = [dict(text=ROUTE[name].replace("'", "’"))] if name in ROUTE else [dict(text=f"Mixed set: {n}", href=h) for n, h in sets]
        assert bool(note) == bool(d["tasks"]), name
        phases[-1]["days"].append(d)
    phases.append(dict(title=PHASES[len(phases)], days=[]))
    for l in LAST.strip().splitlines():
        n, text, href = (l + "|").split("|")[:3]
        for _ in range(int(n)):
            day += 1
            phases[-1]["days"].append(dict(day=day, maths=[], computing=[], tasks=[dict(text=text.replace("'", "’"), **({"href": href} if href else {}))]))
    seen = [p["href"] for f in phases for d in f["days"] for k in ("maths", "computing") for p in d[k]]
    assert len(seen) == len(set(seen)) == len(pages) and len(PHASES) == len(phases)
    p = os.path.join(ROOT, "src", "data", "route.json")
    with open(p + ".tmp", "w", encoding="utf-8", newline="\n") as f:
        f.write(json.dumps(phases, ensure_ascii=False, indent=1) + "\n")
    os.replace(p + ".tmp", p)
    print("wrote", p, day, "days")


GROUPS = [("ALG", "Programming & algorithms", "Its own track"), ("PR", "Probability", "Math foundations, rebuilt"),
          ("ST", "Statistics", "The statistical inference track, built earlier"), ("LA", "Linear algebra", "Math foundations, rebuilt"),
          ("CA", "Calculus", "Math foundations, rebuilt"), ("DB", "Databases", "New track"),
          ("ML", "Machine learning by hand", "Existing tracks"), ("AI", "Search, logic and uncertainty", "New track")]


def groups():
    own = {g: [i for i in pages if i.rstrip("0123456789") == g] for g, _, _ in GROUPS}
    assert sum(map(len, own.values())) == len(pages)
    left = sum(1 for p in pages.values() if not p["built"])
    return table(["Group", "Pages", "Ready", "Where it lives"], [[f"{n} ({g})", len(own[g]), sum(i in BUILT for i in own[g]), w] for g, n, w in GROUPS]) + (f"\n\n**{left} pages to go.**" if left else "\n\n**Every page on the list is built.**")


def fill(name, text):
    """Replace what stands between <!-- name --> and <!-- /name --> in the plan."""
    p = os.path.join(ROOT, "docs", "exam-plan.md")
    with open(p, encoding="utf-8", newline="") as f:
        old = f.read()
    crlf, old = "\r\n" in old, old.replace("\r\n", "\n")
    a, b = f"<!-- {name} -->\n", f"<!-- /{name} -->"
    assert old.count(a) == old.count(b) == 1, name
    new = old[:old.index(a) + len(a)] + "\n" + text + "\n\n" + old[old.index(b):]
    with open(p + ".tmp", "w", encoding="utf-8", newline="") as f:
        f.write(new.replace("\n", "\r\n") if crlf else new)
    os.replace(p + ".tmp", p)


def write():
    fill("syllabus", syllabus_summary())
    fill("calendar", calendar())
    fill("groups", groups())
    m, asked = defaultdict(int), defaultdict(list)
    for x in rows:
        m[x["id"]] += x["m"]; asked[x["id"]].append(f"{x['y']} Q{x['n']}")
    link = lambda r, text=None: f"[{text or r}](../src/app/learn/{r}/page.tsx)"
    page = lambda i: link(BUILT[i], i) if i in BUILT else i
    state = {"T": "Finished", "S": "Begun", "N": "Nothing yet"}
    name = {"T": "Taught", "S": "Started", "N": "Missing"}
    d = ["# Exam audit: the tables", "Generated by `python scripts/exam_audit.py --write`. Do not edit by hand. "
         "The plan is in [exam-plan.md](exam-plan.md), and the list of skills in "
         "[exam_syllabus.py](../scripts/exam_syllabus.py).",
         "The syllabus decides what gets taught. The past papers come second: they test whether a page goes deep enough.",
         "## 1. The syllabus", "**Finished**: every page for the phrase exists, with worked examples and exercises. "
         "**Begun**: some of it can be read today, but not all of it is there or it can't be practised.",
         syllabus_summary(), "## 2. Phrase by phrase"]
    for s in SYL:
        d += [f"### {SEC[s]}", table(["In the syllabus", "State", "Explained today, without exercises", "Pages that teach and drill it"],
              [[x["what"], state[x["state"]], "" if x["state"] == "T" else " · ".join(map(link, x["now"])), " · ".join(map(page, x["pages"]))]
               for x in phrases if x["sec"] == s])]
    d += ["## 3. Page by page, in study order", "What you can do after each page. A linked title is ready. The last two columns "
          "are the depth test: past questions the page has to prepare you for. An empty cell doesn't make a page optional."]
    for s in PAGES:
        d += [f"### {SEC[s]}", table(["Id", "Page", "What you can do afterwards", "Past marks", "Tested by"],
              [[i, link(p["built"], p["title"]) if p["built"] else p["title"], "; ".join(p["skills"]), m[i] or "", ", ".join(asked[i])]
               for i, p in pages.items() if p["sec"] == s])]
    d += ["## 4. What the papers look like", "**Taught**: someone who studied the page could answer. **Started**: the idea is on "
          "the site, the step the question needs is not. **Missing**: nothing on the site. Levels and coverage are judgements, made "
          "by reading each question against the page.", paper_summary()]
    d += ["## 5. Every past question", "Described in our own words. The papers and keys are on the "
          "[official download page](https://gate2027.iitm.ac.in/download)."]
    for y in Q:
        d += [f"### {y}", table(["Q", "Type", "Marks", "Section", "Level", "What it tests", "Site today", "Where"],
              [[x["n"], x["t"], x["m"], SEC[x["sec"]], x["lv"], x["what"], name[x["cov"]],
                link(x["at"]) if x["cov"] == "T" else f"{x['at']} {pages[x['at']]['title']}"] for x in rows if x["y"] == y])]
    p = os.path.join(ROOT, "docs", "exam-audit.md")
    with open(p + ".tmp", "w", encoding="utf-8", newline="\n") as f:
        f.write("\n\n".join(d) + "\n")
    os.replace(p + ".tmp", p)
    print("wrote", p)
    route()


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    check()
    print(syllabus_summary() + "\n\n" + paper_summary())
    if "--write" in sys.argv:
        write()
