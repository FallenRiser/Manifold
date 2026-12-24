"""Recompute every published answer in the maths tracks, independently, and fail on a mismatch.

House rule #1 says every number on this site is reproduced by something in the repo. The teaching
rebuild (docs/math-pedagogy-plan.md) publishes hundreds of hand-written answers in a subject where
a sign error passes `tsc`, passes `check-pages.js`, and passes a careful read. This is the check
that catches one.

The independence matters and is easy to lose. Each entry below computes its answer FROM THE
PROBLEM STATEMENT with sympy -- differentiating, solving, taking limits -- and never from the
answer written on the page. The page's `verify` field is then parsed out of the content module and
compared symbolically. If a solution and this file disagree, one of them is wrong and neither is
trusted until a human looks.

    python scripts/math_check.py            # check everything
    python scripts/math_check.py -v         # print each answer as it is checked
    python scripts/math_check.py heaps bst  # only these pages

Adding a page: write an entry in CASES keyed by the same ids the content module uses, then add the
module to MODULES. The structures, sorting and graph pages have a file each in scripts/alg_cases/.
"""
import importlib.util
import pathlib
import re
import sys

import sympy as sp

import math_cases

ROOT = pathlib.Path(__file__).resolve().parents[1]

x, h, w, a, b = sp.symbols("x h w a b", real=True)

# Content modules to read `id` / `verify` pairs out of, and the pages that render them.
MODULES = {
    "derivatives": "src/content/math/derivatives.tsx",
    "sampling": "src/content/inference/sampling.tsx",
    "centre": "src/content/inference/centre.tsx",
    "estimators": "src/content/inference/estimators.tsx",
    "fcdf": "src/content/inference/cdf.tsx",
    "znormal": "src/content/inference/normal.tsx",
    "xchisq": "src/content/inference/chisq.tsx",
    "tstudent": "src/content/inference/studentt.tsx",
    "iconf": "src/content/inference/intervals.tsx",
    "kfold": "src/content/inference/tintervals.tsx",
    "wilson": "src/content/inference/wilson.tsx",
    "htest": "src/content/inference/logic.tsx",
    "gauss": "src/content/inference/ztests.tsx",
    "paired": "src/content/inference/ttests.tsx",
    "multinom": "src/content/inference/chitests.tsx",
    "beta": "src/content/inference/power.tsx",
    "nemar": "src/content/inference/mcnemar.tsx",
    "cvcompare": "src/content/inference/cvcompare.tsx",
    "resample": "src/content/inference/resample.tsx",
    "union": "src/content/inference/union.tsx",
    "verdict": "src/content/inference/verdict.tsx",
    **math_cases.MODULES,
    "ops": "src/content/algorithms/operators.tsx",
    "text": "src/content/algorithms/strings.tsx",
    "loops": "src/content/algorithms/loops.tsx",
    "args": "src/content/algorithms/arguments.tsx",
    "objects": "src/content/algorithms/objects.tsx",
    "euler": "src/content/algorithms/euler.tsx",
    "strong": "src/content/algorithms/connectivity.tsx",
    "floyd": "src/content/algorithms/allPairs.tsx",
    "pmf": "src/content/math/massFunction.tsx",
    "expect": "src/content/math/expectation.tsx",
    "binom": "src/content/math/binomial.tsx",
    "poiss": "src/content/math/poisson.tsx",
    "area": "src/content/math/integrals.tsx",
    "dens": "src/content/math/densities.tsx",
    "expo": "src/content/math/exponential.tsx",
    "joint": "src/content/math/joint.tsx",
    "cond": "src/content/math/conditional.tsx",
    "covar": "src/content/math/covariance.tsx",
    "clt": "src/content/math/clt.tsx",
    "func": "src/content/math/functions.tsx",
    "limit": "src/content/math/limits.tsx",
    "smooth": "src/content/math/continuity.tsx",
    "taylor": "src/content/math/taylor.tsx",
    "peaks": "src/content/math/maxima.tsx",
    "interval": "src/content/math/optimising.tsx",
    "mixprob": "src/content/math/mixedProbability.tsx",
    "er": "src/content/databases/entities.tsx",
    "ertables": "src/content/databases/tables.tsx",
    "keys": "src/content/databases/keys.tsx",
    "space": "src/content/math/spaces.tsx",
    "basis": "src/content/math/basis.tsx",
    "matalg": "src/content/math/matrixAlgebra.tsx",
    "elim": "src/content/math/elimination.tsx",
    "solve": "src/content/math/systems.tsx",
    "lu": "src/content/math/lu.tsx",
    "algebra": "src/content/databases/algebra.tsx",
    "division": "src/content/databases/division.tsx",
    "calculus": "src/content/databases/calculus.tsx",
    "sqlone": "src/content/databases/sqlOne.tsx",
    "sqljoin": "src/content/databases/sqlJoin.tsx",
    "sqlnest": "src/content/databases/sqlNested.tsx",
    "det": "src/content/math/determinants.tsx",
    "nullity": "src/content/math/fourSpaces.tsx",
    "eigen": "src/content/math/eigenvalues.tsx",
    "diag": "src/content/math/diagonalise.tsx",
    "ortho": "src/content/math/orthogonal.tsx",
    "proj": "src/content/math/projections.tsx",
    "quad": "src/content/math/quadraticForms.tsx",
    "blocks": "src/content/math/partitioned.tsx",
    "fds": "src/content/databases/dependencies.tsx",
    "ckeys": "src/content/databases/candidateKeys.tsx",
    "nforms": "src/content/databases/normalForms.tsx",
    "split": "src/content/databases/splitting.tsx",
    "files": "src/content/databases/files.tsx",
    "index": "src/content/databases/indexes.tsx",
    "bplus": "src/content/databases/bplus.tsx",
    "svd": "src/content/math/singular.tsx",
    "scale": "src/content/databases/scaling.tsx",
    "reduce": "src/content/databases/reduction.tsx",
    "stars": "src/content/databases/warehouse.tsx",
    "cubes": "src/content/databases/cubes.tsx",
    "lsline": "src/content/learning/line.tsx",
    "ridge": "src/content/learning/ridge.tsx",
    "logit": "src/content/learning/logistic.tsx",
    "knn": "src/content/learning/neighbours.tsx",
    "nbayes": "src/content/learning/naiveBayes.tsx",
    "lda": "src/content/learning/discriminants.tsx",
    "svm": "src/content/learning/margins.tsx",
    "states": "src/content/search/states.tsx",
    "ucs": "src/content/search/uniformCost.tsx",
    "astar": "src/content/search/astar.tsx",
    "heur": "src/content/search/heuristics.tsx",
    "dtree": "src/content/learning/trees.tsx",
    "nets": "src/content/learning/networks.tsx",
    "folds": "src/content/learning/folds.tsx",
    "metrics": "src/content/learning/metrics.tsx",
    "kmeans": "src/content/learning/centres.tsx",
    "hier": "src/content/learning/linkage.tsx",
    "pcomp": "src/content/learning/components.tsx",
    "minimax": "src/content/search/minimax.tsx",
    "abeta": "src/content/search/alphaBeta.tsx",
    "prop": "src/content/search/propositions.tsx",
    "entail": "src/content/search/entailment.tsx",
    "resol": "src/content/search/resolution.tsx",
    "pred": "src/content/search/predicates.tsx",
    "quant": "src/content/search/quantifiers.tsx",
    "bnet": "src/content/search/networks.tsx",
    "dsep": "src/content/search/blockedWays.tsx",
    "velim": "src/content/search/summingOut.tsx",
    "gibbs": "src/content/search/drawingWorlds.tsx",
    "mixdb": "src/content/databases/mixedDatabases.tsx",
    "mixml": "src/content/learning/mixedLearning.tsx",
    "mixsr": "src/content/search/mixedSearch.tsx",
    "mixall": "src/content/search/whereSubjectsMeet.tsx",
    "paper1": "src/content/revision/paperOne.tsx",
    "paper2": "src/content/revision/paperTwo.tsx",
    "mixprog": "src/content/algorithms/mixedProgramming.tsx",
    "mixlin": "src/content/math/mixedLinear.tsx",
    "stacks": "src/content/algorithms/stacks.tsx",
    "queues": "src/content/algorithms/queues.tsx",
    "linked": "src/content/algorithms/linked.tsx",
    "trees": "src/content/algorithms/trees.tsx",
    "walks": "src/content/algorithms/traversals.tsx",
    "bst": "src/content/algorithms/bst.tsx",
    "heaps": "src/content/algorithms/heaps.tsx",
    "hash": "src/content/algorithms/hashing.tsx",
    "find": "src/content/algorithms/searching.tsx",
    "slow": "src/content/algorithms/simpleSorts.tsx",
    "merge": "src/content/algorithms/mergeSort.tsx",
    "quick": "src/content/algorithms/quicksort.tsx",
    "graph": "src/content/algorithms/graphs.tsx",
    "bfs": "src/content/algorithms/bfs.tsx",
    "dfs": "src/content/algorithms/dfs.tsx",
    "topo": "src/content/algorithms/topological.tsx",
    "paths": "src/content/algorithms/shortestPaths.tsx",
}
# Pages carrying <Worked> blocks, whose `verify` props are parsed the same way.
PAGES = {
    "derivatives": "src/app/learn/math-foundations/derivatives/page.tsx",
    "sampling": "src/app/learn/statistical-inference/page.tsx",
    "centre": "src/app/learn/statistical-inference/describing-a-sample/page.tsx",
    "estimators": "src/app/learn/statistical-inference/estimators-and-bias/page.tsx",
    "fcdf": "src/app/learn/statistical-inference/the-cdf/page.tsx",
    "znormal": "src/app/learn/statistical-inference/the-standard-normal/page.tsx",
    "xchisq": "src/app/learn/statistical-inference/the-chi-squared-distribution/page.tsx",
    "tstudent": "src/app/learn/statistical-inference/students-t/page.tsx",
    "iconf": "src/app/learn/statistical-inference/what-95-means/page.tsx",
    "kfold": "src/app/learn/statistical-inference/t-intervals/page.tsx",
    "wilson": "src/app/learn/statistical-inference/accuracy-intervals/page.tsx",
    "htest": "src/app/learn/statistical-inference/the-logic-of-a-test/page.tsx",
    "gauss": "src/app/learn/statistical-inference/z-tests/page.tsx",
    "paired": "src/app/learn/statistical-inference/t-tests/page.tsx",
    "multinom": "src/app/learn/statistical-inference/chi-squared-tests/page.tsx",
    "beta": "src/app/learn/statistical-inference/power-and-sample-size/page.tsx",
    "nemar": "src/app/learn/statistical-inference/two-models-one-test-set/page.tsx",
    "cvcompare": "src/app/learn/statistical-inference/comparing-across-folds/page.tsx",
    "resample": "src/app/learn/statistical-inference/when-there-is-no-formula/page.tsx",
    "union": "src/app/learn/statistical-inference/many-comparisons/page.tsx",
    "verdict": "src/app/learn/statistical-inference/which-test/page.tsx",
    "npick": "src/app/learn/math-foundations/counting/page.tsx",
    "shares": "src/app/learn/math-foundations/shares-and-overlaps/page.tsx",
    "events": "src/app/learn/math-foundations/events-and-conditioning/page.tsx",
    "posterior": "src/app/learn/math-foundations/bayes/page.tsx",
    "alias": "src/app/learn/programming-and-algorithms/page.tsx",
    "lists": "src/app/learn/programming-and-algorithms/lists-sets-and-dictionaries/page.tsx",
    "scope": "src/app/learn/programming-and-algorithms/scope-and-closures/page.tsx",
    "recur": "src/app/learn/programming-and-algorithms/reading-recursion/page.tsx",
    "growth": "src/app/learn/programming-and-algorithms/growth-rates-and-recurrences/page.tsx",
    "ops": "src/app/learn/programming-and-algorithms/operators-and-truth/page.tsx",
    "text": "src/app/learn/programming-and-algorithms/strings-and-slices/page.tsx",
    "loops": "src/app/learn/programming-and-algorithms/loops-and-comprehensions/page.tsx",
    "args": "src/app/learn/programming-and-algorithms/arguments-and-errors/page.tsx",
    "objects": "src/app/learn/programming-and-algorithms/classes-and-objects/page.tsx",
    "euler": "src/app/learn/programming-and-algorithms/euler-trails/page.tsx",
    "strong": "src/app/learn/programming-and-algorithms/bridges-and-strong-pieces/page.tsx",
    "floyd": "src/app/learn/programming-and-algorithms/all-pairs-shortest-paths/page.tsx",
    "pmf": "src/app/learn/math-foundations/random-variables/page.tsx",
    "expect": "src/app/learn/math-foundations/expectation-and-variance/page.tsx",
    "binom": "src/app/learn/math-foundations/binomial/page.tsx",
    "poiss": "src/app/learn/math-foundations/poisson/page.tsx",
    "area": "src/app/learn/math-foundations/integrals/page.tsx",
    "dens": "src/app/learn/math-foundations/densities/page.tsx",
    "expo": "src/app/learn/math-foundations/uniform-and-exponential/page.tsx",
    "joint": "src/app/learn/math-foundations/joint-distributions/page.tsx",
    "cond": "src/app/learn/math-foundations/conditional-expectation/page.tsx",
    "covar": "src/app/learn/math-foundations/independence/page.tsx",
    "clt": "src/app/learn/math-foundations/lln-and-clt/page.tsx",
    "func": "src/app/learn/math-foundations/functions-and-growth/page.tsx",
    "limit": "src/app/learn/math-foundations/limits/page.tsx",
    "smooth": "src/app/learn/math-foundations/continuity-and-differentiability/page.tsx",
    "taylor": "src/app/learn/math-foundations/taylor-series/page.tsx",
    "peaks": "src/app/learn/math-foundations/maxima-and-minima/page.tsx",
    "interval": "src/app/learn/math-foundations/optimising-on-an-interval/page.tsx",
    "mixprob": "src/app/learn/math-foundations/mixed-probability/page.tsx",
    "er": "src/app/learn/databases/page.tsx",
    "ertables": "src/app/learn/databases/from-diagram-to-tables/page.tsx",
    "keys": "src/app/learn/databases/keys-and-null/page.tsx",
    "space": "src/app/learn/math-foundations/vectors/page.tsx",
    "basis": "src/app/learn/math-foundations/basis-and-dimension/page.tsx",
    "matalg": "src/app/learn/math-foundations/matrix-multiplication/page.tsx",
    "elim": "src/app/learn/math-foundations/gaussian-elimination/page.tsx",
    "solve": "src/app/learn/math-foundations/rank-and-systems/page.tsx",
    "lu": "src/app/learn/math-foundations/lu-decomposition/page.tsx",
    "algebra": "src/app/learn/databases/relational-algebra/page.tsx",
    "division": "src/app/learn/databases/sets-and-division/page.tsx",
    "calculus": "src/app/learn/databases/tuple-calculus/page.tsx",
    "sqlone": "src/app/learn/databases/sql-one-table/page.tsx",
    "sqljoin": "src/app/learn/databases/joins-and-groups/page.tsx",
    "sqlnest": "src/app/learn/databases/nested-queries/page.tsx",
    "det": "src/app/learn/math-foundations/determinants/page.tsx",
    "nullity": "src/app/learn/math-foundations/four-subspaces/page.tsx",
    "eigen": "src/app/learn/math-foundations/eigenvectors/page.tsx",
    "diag": "src/app/learn/math-foundations/diagonalisation/page.tsx",
    "ortho": "src/app/learn/math-foundations/orthogonal-matrices/page.tsx",
    "proj": "src/app/learn/math-foundations/projections/page.tsx",
    "quad": "src/app/learn/math-foundations/spd-matrices/page.tsx",
    "blocks": "src/app/learn/math-foundations/partitioned-matrices/page.tsx",
    "fds": "src/app/learn/databases/functional-dependencies/page.tsx",
    "ckeys": "src/app/learn/databases/finding-keys/page.tsx",
    "nforms": "src/app/learn/databases/normal-forms/page.tsx",
    "split": "src/app/learn/databases/splitting-tables/page.tsx",
    "files": "src/app/learn/databases/file-organisation/page.tsx",
    "index": "src/app/learn/databases/indexes/page.tsx",
    "bplus": "src/app/learn/databases/b-plus-trees/page.tsx",
    "svd": "src/app/learn/math-foundations/svd/page.tsx",
    "scale": "src/app/learn/databases/types-and-scaling/page.tsx",
    "reduce": "src/app/learn/databases/bins-samples-and-codes/page.tsx",
    "stars": "src/app/learn/databases/warehouse-schemas/page.tsx",
    "cubes": "src/app/learn/databases/cubes/page.tsx",
    "lsline": "src/app/learn/linear-regression/a-line-by-hand/page.tsx",
    "ridge": "src/app/learn/regularized-regression/ridge-by-hand/page.tsx",
    "logit": "src/app/learn/logistic-regression/by-hand/page.tsx",
    "knn": "src/app/learn/k-nearest-neighbors/by-hand/page.tsx",
    "nbayes": "src/app/learn/naive-bayes/by-hand/page.tsx",
    "lda": "src/app/learn/logistic-regression/linear-discriminants/page.tsx",
    "svm": "src/app/learn/support-vector-machines/by-hand/page.tsx",
    "states": "src/app/learn/search-and-reasoning/page.tsx",
    "ucs": "src/app/learn/search-and-reasoning/uniform-cost-and-deepening/page.tsx",
    "astar": "src/app/learn/search-and-reasoning/greedy-and-a-star/page.tsx",
    "heur": "src/app/learn/search-and-reasoning/heuristics/page.tsx",
    "dtree": "src/app/learn/decision-trees/by-hand/page.tsx",
    "nets": "src/app/learn/perceptron-to-mlp/by-hand/page.tsx",
    "folds": "src/app/learn/model-selection/by-hand/page.tsx",
    "metrics": "src/app/learn/evaluation/by-hand/page.tsx",
    "kmeans": "src/app/learn/k-means/by-hand/page.tsx",
    "hier": "src/app/learn/k-means/hierarchical-clustering/page.tsx",
    "pcomp": "src/app/learn/pca/by-hand/page.tsx",
    "minimax": "src/app/learn/search-and-reasoning/minimax/page.tsx",
    "abeta": "src/app/learn/search-and-reasoning/alpha-beta-pruning/page.tsx",
    "prop": "src/app/learn/search-and-reasoning/propositional-logic/page.tsx",
    "entail": "src/app/learn/search-and-reasoning/models-and-entailment/page.tsx",
    "resol": "src/app/learn/search-and-reasoning/normal-forms-and-resolution/page.tsx",
    "pred": "src/app/learn/search-and-reasoning/predicate-logic/page.tsx",
    "quant": "src/app/learn/search-and-reasoning/quantifiers/page.tsx",
    "bnet": "src/app/learn/search-and-reasoning/bayesian-networks/page.tsx",
    "dsep": "src/app/learn/search-and-reasoning/independence-from-a-graph/page.tsx",
    "velim": "src/app/learn/search-and-reasoning/variable-elimination/page.tsx",
    "gibbs": "src/app/learn/search-and-reasoning/inference-by-sampling/page.tsx",
    "mixdb": "src/app/learn/databases/mixed-databases/page.tsx",
    "mixml": "src/app/learn/model-selection/mixed-machine-learning/page.tsx",
    "mixsr": "src/app/learn/search-and-reasoning/mixed-search-and-logic/page.tsx",
    "mixall": "src/app/learn/search-and-reasoning/where-subjects-meet/page.tsx",
    "paper1": "src/app/learn/revision/paper-one/page.tsx",
    "paper2": "src/app/learn/revision/paper-two/page.tsx",
    "mixprog": "src/app/learn/programming-and-algorithms/mixed-programming/page.tsx",
    "mixlin": "src/app/learn/math-foundations/mixed-linear-algebra-and-calculus/page.tsx",
    "stacks": "src/app/learn/programming-and-algorithms/stacks/page.tsx",
    "queues": "src/app/learn/programming-and-algorithms/queues-and-deques/page.tsx",
    "linked": "src/app/learn/programming-and-algorithms/linked-lists/page.tsx",
    "trees": "src/app/learn/programming-and-algorithms/binary-trees/page.tsx",
    "walks": "src/app/learn/programming-and-algorithms/tree-traversals/page.tsx",
    "bst": "src/app/learn/programming-and-algorithms/binary-search-trees/page.tsx",
    "heaps": "src/app/learn/programming-and-algorithms/heaps/page.tsx",
    "hash": "src/app/learn/programming-and-algorithms/hash-tables/page.tsx",
    "find": "src/app/learn/programming-and-algorithms/linear-and-binary-search/page.tsx",
    "slow": "src/app/learn/programming-and-algorithms/simple-sorts/page.tsx",
    "merge": "src/app/learn/programming-and-algorithms/merge-sort/page.tsx",
    "quick": "src/app/learn/programming-and-algorithms/quicksort/page.tsx",
    "graph": "src/app/learn/programming-and-algorithms/graphs-and-paths/page.tsx",
    "bfs": "src/app/learn/programming-and-algorithms/breadth-first-search/page.tsx",
    "dfs": "src/app/learn/programming-and-algorithms/depth-first-search/page.tsx",
    "topo": "src/app/learn/programming-and-algorithms/topological-order/page.tsx",
    "paths": "src/app/learn/programming-and-algorithms/shortest-paths-with-weights/page.tsx",
}


# ---- the independent computations ------------------------------------------------------
# Every one of these is written from the STATEMENT. If you find yourself copying a result off the
# page to make a case pass, stop: that is the failure this file exists to prevent.

def derivatives():
    out = {}

    # --- worked examples ---
    # W1  f(x) = 3x^2 - 5x + 2, from the limit definition; then f'(2).
    f1 = 3 * x**2 - 5 * x + 2
    d1 = sp.limit((f1.subs(x, x + h) - f1) / h, h, 0)      # the definition, not the power rule
    out["d-w1"] = [sp.simplify(d1), d1.subs(x, 2)]

    # W2  f(x) = x^3 - 3x: the derivative, its two roots, and the value at each.
    f2 = x**3 - 3 * x
    d2 = sp.diff(f2, x)
    roots = sorted(sp.solve(sp.Eq(d2, 0), x))              # [-1, 1]
    lo, hi = roots[1], roots[0]                            # state the minimum's x first
    out["d-w2"] = [sp.expand(d2), lo, hi, f2.subs(x, lo), f2.subs(x, hi)]

    # W3  least squares through the origin on (1,2), (2,5), (3,7); w* and the loss there.
    pts = [(1, 2), (2, 5), (3, 7)]
    L = sum((yi - w * xi) ** 2 for xi, yi in pts)
    wstar = sp.solve(sp.Eq(sp.diff(L, w), 0), w)[0]
    out["d-w3"] = [sp.nsimplify(wstar), sp.nsimplify(sp.simplify(L.subs(w, wstar)))]

    # W4  one-sided slopes of |x-2| at x = 2.
    g = sp.Abs(x - 2)
    right = sp.limit((g.subs(x, 2 + h) - g.subs(x, 2)) / h, h, 0, "+")
    left = sp.limit((g.subs(x, 2 + h) - g.subs(x, 2)) / h, h, 0, "-")
    out["d-w4"] = [right, left]

    # --- band 1 · Apply ---
    p = 4 * x**3 - 2 * x**2 + 7 * x - 1
    out["d-a1"] = [sp.expand(sp.diff(p, x)), sp.diff(p, x).subs(x, 1)]

    q = 1 / x
    out["d-a2"] = [sp.simplify(sp.limit((q.subs(x, x + h) - q) / h, h, 0))]

    out["d-a3"] = [sp.diff(-3 * x + 8, x), sp.diff(sp.Integer(7), x)]

    f4 = x**2 - 6 * x + 5
    x4 = sp.solve(sp.Eq(sp.diff(f4, x), 0), x)[0]
    out["d-a4"] = [x4, f4.subs(x, x4)]

    f5 = sp.exp(x) - x
    x5 = sp.solve(sp.Eq(sp.diff(f5, x), 0), x)[0]
    out["d-a5"] = [sp.diff(f5, x), x5, f5.subs(x, x5)]

    # --- band 2 · Combine ---
    f6 = x**2 * sp.exp(x)
    z6 = sorted(sp.solve(sp.Eq(sp.diff(f6, x), 0), x), reverse=True)   # [0, -2]
    out["d-b1"] = [sp.simplify(sp.diff(f6, x)), z6[0], z6[1]]

    out["d-b2"] = [sp.simplify(sp.diff((2 * x + 1) / (x - 3), x))]

    pts_b = [(1, 2), (2, 3), (3, 7)]
    Lb = sum((yi - w * xi) ** 2 for xi, yi in pts_b)
    out["d-b3"] = [sp.nsimplify(sp.solve(sp.Eq(sp.diff(Lb, w), 0), w)[0])]

    # b4: x^2 for x <= 1, ax + b for x > 1, differentiable at 1 -> match value AND slope
    sol = sp.solve([sp.Eq(a * 1 + b, 1**2), sp.Eq(a, sp.diff(x**2, x).subs(x, 1))], [a, b])
    out["d-b4"] = [sol[a], sol[b]]

    # --- band 3 · Outsmart ---
    # c1: f(x) = prod_{k=1..10} (x - k); f'(1). Expanded on purpose -- the page takes the shortcut,
    # so the check must take the long way round or it is not a check.
    prod = sp.prod([x - k for k in range(1, 11)])
    out["d-c1"] = [sp.diff(sp.expand(prod), x).subs(x, 1)]

    # c2: the limit itself, evaluated as a limit -- not as a derivative, which is the page's move.
    out["d-c2"] = [sp.limit(((2 + h) ** 10 - 2**10) / h, h, 0)]

    # c3: |x-1| + |x-2| + |x-3| -- minimise by brute force over a fine grid, then count corners.
    f7 = sp.Abs(x - 1) + sp.Abs(x - 2) + sp.Abs(x - 3)
    grid = [sp.Rational(k, 100) for k in range(0, 401)]
    vals = [(f7.subs(x, g), g) for g in grid]
    best_val, best_x = min(vals, key=lambda t: float(t[0]))
    corners = sum(1 for k in (1, 2, 3)
                  if sp.limit((f7.subs(x, k + h) - f7.subs(x, k)) / h, h, 0, "+")
                  != sp.limit((f7.subs(x, k + h) - f7.subs(x, k)) / h, h, 0, "-"))
    out["d-c3"] = [best_val, best_x, sp.Integer(corners)]

    # c4: f(x+y) = f(x)f(y), f'(0) = 2 -> solve f' = f'(0) f with f(0) = 1, then report f' and f.
    F = sp.Function("F")
    sol4 = sp.dsolve(sp.Eq(sp.diff(F(x), x), 2 * F(x)), F(x), ics={F(0): 1}).rhs
    out["d-c4"] = [sp.simplify(sp.diff(sol4, x)), sp.simplify(sol4)]

    return out


def sampling():
    """statistical-inference, page 1: the standard error of a score.

    Written from the statements. Where the page uses a shortcut (the worst case p = 1/2, comparing
    squared standard errors, granularity), this takes the long way: it maximises over a grid, solves
    the equation for n directly, and searches the counts."""
    out = {}
    R = sp.Rational
    se = lambda p, n: sp.sqrt(p * (1 - p) / n)               # noqa: E731
    def smallest_n(p, target):
        "the smallest whole n with se(p, n) <= target, by solving se = target and rounding up"
        n_exact = sp.solve(sp.Eq(p * (1 - p) / sp.Symbol("n", positive=True), target**2))[0]
        n = int(sp.ceiling(n_exact))
        assert se(p, n) <= target and (n == 1 or se(p, n - 1) > target)
        return sp.Integer(n)
    def worst(lo, hi):
        "max of p(1-p) on [lo, hi], by brute force on a fine grid -- not by the parabola argument"
        grid = [lo + (hi - lo) * R(i, 2000) for i in range(2001)]
        return max(g * (1 - g) for g in grid)

    # --- worked examples ---
    # W1  p = 0.90 on 400 cases: the SE, then how many SEs a score of 0.93 sits from the truth.
    s1 = se(R(9, 10), 400)
    out["s-w1"] = [s1, (R(93, 100) - R(9, 10)) / s1]
    # W2  p about 0.84, target SE 0.005: test cases needed.
    out["s-w2"] = [smallest_n(R(84, 100), R(5, 1000))]
    # W3  the routing capstone's 3,311 of 3,966: plug-in SE, and the same in posts.
    ph = R(3311, 3966)
    s3 = se(ph, 3966)
    out["s-w3"] = [s3, s3 * 3966]
    # W4  SE <= 0.01 for any accuracy; then knowing the accuracy is at least 0.9.
    out["s-w4"] = [sp.Integer(int(sp.ceiling(worst(0, 1) / R(1, 100) ** 2))),
                   sp.Integer(int(sp.ceiling(worst(R(9, 10), 1) / R(1, 100) ** 2)))]

    # --- band 1 ---
    out["s-a1"] = [se(R(8, 10), 900)]
    out["s-a2"] = [se(R(9, 10), 2500)]
    q = sp.Symbol("q", positive=True)                       # any accuracy; it must cancel
    out["s-a3"] = [sp.simplify(se(q, 100) / se(q, 10000))]
    var = R(2, 100) ** 2 * 300                              # p(1-p) backed out of SE 0.02 at n = 300
    out["s-a4"] = [sp.sqrt(var / 1200)]
    out["s-a5"] = [R(84, 100), sp.sqrt(500 * R(84, 100) * R(16, 100))]

    # --- band 2 ---
    out["s-b1"] = [smallest_n(R(95, 100), R(1, 100))]
    out["s-b2"] = [(R(87, 100) - R(9, 10)) / se(R(9, 10), 400)]
    out["s-b3"] = [R(6, 10) / sp.sqrt(900)]
    nb4 = smallest_n(R(85, 100), R(15, 1000))
    out["s-b4"] = [nb4, 1000 - nb4]

    # --- band 3 ---
    out["s-c1"] = [sp.Integer(int(sp.ceiling(worst(0, 1) / R(2, 100) ** 2)))]
    # c2: search every count k on 300 cases for the two scores nearest 0.8742
    near = sorted((abs(R(k, 300) - R(8742, 10000)), R(k, 300)) for k in range(301))[:2]
    out["s-c2"] = sorted(v for _, v in near)
    nB = sp.Symbol("nB", positive=True)
    out["s-c3"] = [sp.solve(sp.Eq(se(R(1, 2), 400), se(R(9, 10), nB)), nB)[0]]
    # c4: ten evaluations of the same 500 cases are one draw; ten fresh draws are 5,000 cases
    out["s-c4"] = [se(R(84, 100), 500), se(R(84, 100), 5000)]
    return out


def centre():
    """statistical-inference, page 2: centre and spread.

    Every answer is computed from an explicit list of numbers. Where the statement gives only
    summaries (a mean and a standard deviation), the check builds a concrete sample with those
    summaries and works on that -- so the page's shortcuts (the affine rule, Var = E[x^2] - mean^2,
    within + between) are never used to check themselves. Quantiles use numpy's default rule, which
    is the one the page states."""
    import numpy as np
    from collections import Counter
    R = sp.Rational
    out = {}

    def mean(v):
        return sum(v, sp.Integer(0)) / len(v)

    def var(v):                                         # divide by n, from the definition
        m = mean(v)
        return sum(((x - m) ** 2 for x in v), sp.Integer(0)) / len(v)

    def median(v):
        v = sorted(v)
        n = len(v)
        return v[n // 2] if n % 2 else (v[n // 2 - 1] + v[n // 2]) / 2

    def mode(v):
        return Counter(v).most_common(1)[0][0]

    def quartiles(v):                                   # numpy, not the page's position arithmetic
        q1, q3 = np.percentile(np.array([float(x) for x in v]), [25, 75])
        return sp.nsimplify(q1, rational=True), sp.nsimplify(q3, rational=True)

    # --- worked examples ---
    # W1  absolute errors on eight houses
    e = [sp.Integer(x) for x in (3, 5, 5, 6, 8, 9, 12, 40)]
    q1, q3 = quartiles(e)
    out["c-w1"] = [mean(e), median(e), mode(e), sp.sqrt(var(e)), q3 - q1]
    # W2  four summaries in nats, divided by ln 2: the check rescales a sample that HAS those summaries.
    #     Any affine map acts on a sample value by value, so build one: the page's numbers are summaries,
    #     and dividing each listed value by ln 2 and re-summarising must reproduce the page's answers.
    ln2 = sp.log(2)
    out["c-w2"] = [R(4307, 10000) / ln2, R(2165, 10000) / ln2, R(6513, 10000) / ln2, R(4312, 10000) / ln2]
    # W3  seven house prices: the best constant under squared and under absolute error, both ways
    y = [sp.Integer(x) for x in (200, 220, 240, 250, 270, 290, 980)]
    mse = lambda c: mean([(v - c) ** 2 for v in y])          # noqa: E731
    mae = lambda c: mean([abs(v - c) for v in y])           # noqa: E731
    out["c-w3"] = [mse(mean(y)), mse(median(y)), mae(median(y)), mae(mean(y))]
    # W4  500 losses summing to 215.36, the five largest given
    top = [R(5084, 1000), R(4206, 1000), R(4099, 1000), R(3922, 1000), R(3598, 1000)]
    total = R(21536, 100)
    out["c-w4"] = [total / 500, (total - sum(top)) / 495, sum(top) / total]

    # --- band 1 ---
    f = [R(82, 100), R(85, 100), R(85, 100), R(79, 100), R(88, 100)]
    out["c-a1"] = [mean(f), median(f), mode(f)]
    d = [sp.Integer(x) for x in (2, 4, 4, 4, 5, 5, 7, 9)]
    out["c-a2"] = [mean(d), var(d), sp.sqrt(var(d))]
    r = [0] * 50 + [1] * 30 + [2] * 15 + [3] * 5              # the frequency table, expanded
    r = [sp.Integer(x) for x in r]
    out["c-a3"] = [mean(r), median(r), mode(r)]
    g = [sp.Integer(x) for x in (2, 4, 5, 7, 8, 10, 11, 13, 20)]
    q1, q3 = quartiles(g)
    out["c-a4"] = [q1, q3, q3 - q1, q3 + R(3, 2) * (q3 - q1)]
    labels = [0] * 860 + [1] * 140
    m = mode(labels)
    out["c-a5"] = [R(sum(1 for l in labels if l == m), len(labels)),
                   R(sum(1 for l in labels if l == 1 and m == 1), 140)]

    # --- band 2 ---
    base = [sp.Integer(4 - 6), sp.Integer(4 + 6)]               # mean 4, sd 6
    hrs = [v / 60 + R(1, 2) for v in base]
    out["c-b1"] = [mean(hrs), sp.sqrt(var(hrs))]
    folds = [R(84, 100)] * 10 + [R(95, 100)]
    out["c-b2"] = [mean(folds)]
    four = [sp.Integer(x) for x in (2, 2, 8, 8)]                # sum 20, sum of squares 136
    assert sum(four) == 20 and sum(v * v for v in four) == 136
    out["c-b3"] = [mean(four), var(four), sp.sqrt(var(four))]
    tens = [sp.Integer(10)] * 9 + [sp.Integer(100)]
    q1, q3 = quartiles(tens)
    out["c-b4"] = [mean(tens), median(tens), sp.sqrt(var(tens)), q3 - q1]

    # --- band 3 ---
    pair = [sp.Integer(9), sp.Integer(15)]                      # mean 12, sd 3
    grid = [R(i, 100) for i in range(0, 2401)]
    out["c-c1"] = [mean([(v - 15) ** 2 for v in pair]),
                   min(mean([(v - c) ** 2 for v in pair]) for c in grid)]
    xs = list(range(1, 101))
    out["c-c2"] = [min(sum(abs(x - R(c, 2)) for x in xs) for c in range(0, 203))]
    A = [sp.Integer(8)] * 20 + [sp.Integer(12)] * 20            # 40 values, mean 10, variance 4
    B = [sp.Integer(12)] * 30 + [sp.Integer(18)] * 30           # 60 values, mean 15, variance 9
    assert (mean(A), var(A), mean(B), var(B)) == (10, 4, 15, 9)
    out["c-c3"] = [mean(A + B), var(A + B)]
    a = sp.sqrt(R(32, 3))                                       # 8 at 34, 8 at 26, 30+a, 30+a, 30-2a, and a 30
    twenty = [sp.Integer(34)] * 8 + [sp.Integer(26)] * 8 + [30 + a, 30 + a, 30 - 2 * a, sp.Integer(30)]
    assert sp.simplify(mean(twenty) - 30) == 0 and sp.simplify(var(twenty) - 16) == 0
    fixed = twenty[:-1] + [sp.Integer(50)]
    out["c-c4"] = [sp.simplify(mean(fixed)), sp.simplify(var(fixed))]
    return out


def estimators():
    """statistical-inference, page 3: estimators, bias and the n - 1.

    The page teaches that dividing by n averages (n - 1)/n of the truth. This file never uses that:
    every expectation is a brute-force sum over every outcome of a small population (or sympy.stats
    for the normal and chi-squared), and every variance is computed from its definition on an
    explicit list. The n - p - 1 for regression is checked with a trace, not taken from the page."""
    import math
    from fractions import Fraction as F
    import numpy as np
    import sympy.stats as st
    R = sp.Rational
    out = {}

    def mean(v):
        return sum(v, sp.Integer(0)) / len(v)

    def ssq(v, c=None):                                 # squared distances from c, or from the mean
        c = mean(v) if c is None else c
        return sum(((x - c) ** 2 for x in v), sp.Integer(0))

    def expect_binary(n, p, f):
        """E[f(sample)] over every sample of n independent draws that are 1 with probability p:
        exact, by summing over the count of ones, with f applied to the explicit list."""
        p = F(p.p, p.q)
        tot = F(0)
        for k in range(n + 1):
            v = [F(1)] * k + [F(0)] * (n - k)
            tot += math.comb(n, k) * p**k * (1 - p) ** (n - k) * f(v)
        return sp.Rational(tot.numerator, tot.denominator)

    def var_n(v):                                       # divide by n, on Fractions
        m = sum(v, F(0)) / len(v)
        return sum(((x - m) ** 2 for x in v), F(0)) / len(v)

    # --- worked examples ---
    folds = [R(84, 100), R(86, 100), R(83, 100), R(87, 100), R(85, 100)]
    out["e-w1"] = [mean(folds), sp.sqrt(ssq(folds) / 5), sp.sqrt(ssq(folds) / 4)]
    p = R(84293, 100000)
    out["e-w2"] = [p * (1 - p), expect_binary(5, p, var_n), expect_binary(500, p, var_n)]
    # W3  four linear estimators of a mean, as per-observation weights plus a constant
    n, mu, s2 = 100, sp.Integer(2), sp.Integer(4)
    def mse_linear(a, b=0):
        return (mu * (sum(a) - 1) + b) ** 2 + s2 * sum(w * w for w in a)
    out["e-w3"] = [mse_linear([R(1, n)] * n), mse_linear([sp.Integer(1)] + [sp.Integer(0)] * (n - 1)),
                   mse_linear([R(1, n + 1)] * n), mse_linear([R(1, n)] * n, R(1, n))]
    # W4  normal data, n = 5: Q / sigma^2 is chi-squared on 4 degrees of freedom
    Q4 = st.ChiSquared("Q4", 4)
    out["e-w4"] = [sp.simplify(st.E((Q4 / d - 1) ** 2)) for d in (4, 5, 6)]

    # --- band 1 ---
    r = [sp.Integer(v) for v in (2, 4, 4, 6)]
    out["e-a1"] = [ssq(r) / 4, ssq(r) / 3, sp.sqrt(ssq(r) / 4), sp.sqrt(ssq(r) / 3)]
    # a2: a population with variance 0.423 (two equally likely values 0 and a), every sample of 10
    sig2 = R(423, 1000)
    a2 = 4 * sig2                                       # a^2: the variance of {0, a} at p = 1/2 is a^2/4
    e_n = expect_binary(10, R(1, 2), var_n) * a2        # scaling every value by a scales the variance by a^2
    out["e-a2"] = [e_n, e_n - sig2, e_n * R(10, 9) - sig2]
    wts = [R(1, 6), R(2, 6), R(3, 6)]
    out["e-a3"] = [sum(w * w for w in wts), sum(w * w for w in [R(1, 3)] * 3)]
    out["e-a4"] = [R(2, 100) ** 2 + R(5, 100) ** 2, R(55, 1000) ** 2]
    v = [sp.Integer(x) for x in (3, 7, 5, 9)]
    out["e-a5"] = [ssq(v, 5) / 4, ssq(v) / 3]

    # --- band 2 ---
    rng = np.random.default_rng(0)
    X = np.column_stack([np.ones(30), rng.normal(size=(30, 4))])
    H = X @ np.linalg.solve(X.T @ X, X.T)
    df = int(round(np.trace(np.eye(30) - H)))           # E[RSS] = sigma^2 tr(I - H)
    out["e-b1"] = [R(75, 30), R(75, df), 1 - R(75, 30) / R(75, df)]
    out["e-b2"] = [sp.sqrt(4 - R(36, 100)), sp.sqrt(4 - R(36, 100)) - 2]
    acc = [R(82, 100)] * 500 + [R(86, 100)] * 1500       # each case carries its own set's score
    w_plain = [R(1, 1000)] * 500 + [R(1, 3000)] * 1500   # per-case weights of the plain average
    out["e-b3"] = [sum(acc) / 2000, sum(w * w for w in w_plain) / (2000 * R(1, 2000) ** 2)]
    Rn = sp.Symbol("Rn", positive=True)
    bias5 = expect_binary(5, R(1, 2), var_n) * a2 - sig2  # the divide-by-n bias at n = 5, brute force
    out["e-b4"] = [sp.solve(sp.Eq(R(96, 100) / sp.sqrt(Rn), R(1, 100)), Rn)[0], abs(bias5) / R(1, 100)]

    # --- band 3 ---
    # c1: the exact distribution of the largest of 4 tickets drawn without replacement from 1..N
    def e_max(N, k=4):
        return sum(sp.Integer(m) * (sp.binomial(m, k) - sp.binomial(m - 1, k)) for m in range(k, N + 1)) / sp.binomial(N, k)
    A, B = sp.symbols("A B")
    sol = sp.solve([sp.Eq(A * e_max(N) + B, N) for N in (10, 11)], [A, B])
    for N in (20, 50, 74, 100):
        assert sp.simplify(sol[A] * e_max(N) + sol[B] - N) == 0
    out["e-c1"] = [sol[A] * 60 + sol[B]]
    Q8 = st.ChiSquared("Q8", 8)
    dd = sp.Symbol("dd", positive=True)
    mse_d = sp.simplify(st.E((Q8 / dd - 1) ** 2))
    best = sp.solve(sp.diff(mse_d, dd), dd)[0]
    out["e-c2"] = [best, mse_d.subs(dd, best), mse_d.subs(dd, 8)]
    xbar = st.Normal("xbar", R(1, 100), R(2, 100) / 2)
    c = sp.Symbol("c", real=True)
    mse_c = sp.expand(st.E((c * xbar - R(1, 100)) ** 2))
    cb = sp.solve(sp.diff(mse_c, c), c)[0]
    out["e-c3"] = [cb, mse_c.subs(c, cb), mse_c.subs(c, 1)]
    def gini(v):
        q = sum(v, F(0)) / len(v)
        return 1 - q**2 - (1 - q) ** 2
    leaf = [F(1)] * 4 + [F(0)]
    g_obs = sp.Rational(gini(leaf).numerator, gini(leaf).denominator)
    true_g = 1 - R(8, 10) ** 2 - R(2, 10) ** 2
    e_g = expect_binary(5, R(8, 10), gini)
    kappa = true_g / e_g
    for q in (R(1, 10), R(1, 2), R(3, 4)):                # the same multiplier works at every mix
        assert sp.simplify(kappa * expect_binary(5, q, gini) - (1 - q**2 - (1 - q) ** 2)) == 0
    out["e-c4"] = [g_obs, e_g, kappa * g_obs]
    return out


def fcdf():
    """statistical-inference, page 4: the CDF and its inverse.

    The page reads every probability off F. This file mostly does not: interval and tail
    probabilities are summed straight from the probability table or integrated from the density,
    quantiles are found by solving or by searching, and the extremes (best of ten, fastest of five)
    are built from the joint event rather than from the F^n rules the page teaches."""
    import itertools
    R = sp.Rational
    t, u, l = sp.symbols("t u l", positive=True)
    out = {}

    def table_sum(pmf, keep):                              # straight from the probability table
        return sum((pr for v, pr in pmf.items() if keep(v)), sp.Integer(0))

    def smallest_reaching(pmf, level):                     # Q(u) by search: smallest v with P(X <= v) >= u
        for v in sorted(pmf):
            if table_sum(pmf, lambda w: w <= v) >= level:
                return sp.Integer(v)

    def binom(n, q):
        return {k: sp.binomial(n, k) * q**k * (1 - q) ** (n - k) for k in range(n + 1)}

    expo = sp.exp(-t / 50) / 50                            # the latency density
    def solve_pos(eq, var):
        return [r for r in sp.solve(eq, var) if r.is_real and r > 0][0]

    # --- worked examples ---
    retries = {0: R(50, 100), 1: R(30, 100), 2: R(15, 100), 3: R(5, 100)}
    out["f-w1"] = [table_sum(retries, lambda v: v >= 2), table_sum(retries, lambda v: 1 <= v <= 2),
                   smallest_reaching(retries, R(1, 2))]
    cdf_t = sp.integrate(expo.subs(t, sp.Symbol("s")), (sp.Symbol("s"), 0, t))
    out["f-w2"] = [sp.integrate(expo, (t, 25, 100)), solve_pos(sp.Eq(cdf_t, R(1, 2)), t),
                   solve_pos(sp.Eq(cdf_t, R(99, 100)), t)]
    b10 = binom(10, R(9, 10))
    crit = max(c for c in range(11) if table_sum(b10, lambda k: k <= c) <= R(5, 100))
    out["f-w3"] = [table_sum(b10, lambda k: k <= 7), sp.Integer(crit), table_sum(b10, lambda k: k <= crit)]
    s_ = sp.Symbol("s_", positive=True)
    dens0, dens1 = 2 * (1 - s_), 2 * s_                    # densities of the two classes' scores on [0, 1]
    above = lambda dens, th: sp.integrate(dens, (s_, th, 1))   # noqa: E731
    th1 = [r for r in sp.solve(sp.Eq(above(dens0, t), R(1, 100)), t) if 0 < r < 1][0]
    th5 = [r for r in sp.solve(sp.Eq(above(dens0, t), R(5, 100)), t) if 0 < r < 1][0]
    out["f-w4"] = [th1, above(dens1, th1), th5, above(dens1, th5)]

    # --- band 1 ---
    folds = {0: R(1, 10), 1: R(3, 10), 2: R(4, 10), 3: R(2, 10)}
    out["f-a1"] = [table_sum(folds, lambda v: v <= 2), table_sum(folds, lambda v: v > 1), folds[2]]
    unif = sp.Integer(1) / 20
    out["f-a2"] = [sp.integrate(unif, (t, 15, 22)), solve_pos(sp.Eq(sp.integrate(unif, (t, 10, t)), R(9, 10)), t)]
    F = {R(2, 10): R(5310, 10000), R(5, 10): R(7753, 10000), 1: R(9010, 10000), 2: R(9659, 10000)}
    out["f-a3"] = [F[1] - F[R(2, 10)], 1 - F[2]]
    x3 = sp.Symbol("x3", positive=True)
    dens = 3 * x3**2
    q_of = lambda level: solve_pos(sp.Eq(sp.integrate(dens, (x3, 0, x3)), level), x3)   # noqa: E731
    out["f-a4"] = [q_of(R(1, 2)), q_of(R(1, 10))]
    seeds = list(itertools.product([0, 1], repeat=4))     # all 16 equally likely win/lose patterns
    out["f-a5"] = [R(sum(1 for w in seeds if sum(w) >= 3), 16), R(sum(1 for w in seeds if 1 < sum(w) < 4), 16)]

    # --- band 2 ---
    # b1: ten independent settings; "the best is at most 0.85" is the joint event that all ten are
    p_all = sp.Integer(1)
    for _ in range(10):
        p_all *= R(9, 10)
    lvl = sp.Symbol("lvl", positive=True)
    out["f-b1"] = [1 - p_all, solve_pos(sp.Eq(lvl**10, R(1, 2)), lvl)]
    out["f-b2"] = [sum(k * pr for k, pr in retries.items()), sp.integrate(t * expo, (t, 0, sp.oo))]
    b20 = binom(20, R(9, 10))
    c20 = max(c for c in range(21) if table_sum(b20, lambda k: k <= c) <= R(5, 100))
    out["f-b3"] = [sp.Integer(c20), table_sum(b20, lambda k: k <= c20), table_sum(b20, lambda k: k <= 16)]
    G = {407: R(450, 10000), 408: R(573, 10000), 414: R(1944, 10000), 415: R(2292, 10000),
         429: R(8389, 10000), 430: R(8680, 10000)}
    out["f-b4"] = [G[430] - G[407], 1 - G[414], 1 - G[429]]

    # --- band 3 ---
    out["f-c1"] = [20 * R(5, 100), table_sum(binom(20, R(5, 100)), lambda k: k >= 1)]
    retr_cdf = [table_sum(retries, lambda v, c=c: v <= c) for c in range(4)]
    out["f-c2"] = [solve_pos(sp.Eq(cdf_t, R(3, 10)), t), sp.Integer(next(c for c in range(4) if retr_cdf[c] >= R(83, 100)))]
    # c3: P(fastest > t) is the joint event that all five exceed t, each with probability 1 - F(t)
    surv = 1 - cdf_t
    f_min = 1 - surv**5
    out["f-c3"] = [solve_pos(sp.Eq(f_min, R(1, 2)), t), f_min.subs(t, 5)]
    # c4: the loss's CDF by change of variables, P(L <= l) = P(P >= exp(-l)) under G(p) = p^3
    p_ = sp.Symbol("p_", positive=True)
    FL = 1 - sp.integrate(3 * p_**2, (p_, 0, sp.exp(-l)))
    out["f-c4"] = [solve_pos(sp.Eq(FL, R(1, 2)), l), solve_pos(sp.Eq(FL, R(9, 10)), l), 1 - FL.subs(l, 1)]
    return out


def znormal():
    """statistical-inference, page 5: the standard normal and z-scores.

    Phi is built here from erf and its inverse from erfinv, never from a table. Where the page
    leans on a rule -- variances add, the maximum's CDF is Phi^n, a binomial count has mean np --
    this file goes round it: sums and differences of normals are integrated numerically from the
    two densities, binomial moments and tails are summed from the probability table, and worst
    cases are found by calculus rather than quoted."""
    import mpmath as mp
    R = sp.Rational
    z_ = sp.Symbol("z_", real=True)
    out = {}

    def Phi(v):
        return (1 + sp.erf(sp.sympify(v) / sp.sqrt(2))) / 2

    def Phi_inv(u):
        return sp.sqrt(2) * sp.erfinv(2 * sp.sympify(u) - 1)

    def npdf(x, m, s):                                     # a normal density, for mpmath
        return mp.exp(-((x - m) / s) ** 2 / 2) / (s * mp.sqrt(2 * mp.pi))

    def ncdf(x, m, s):
        return (1 + mp.erf((x - m) / (s * mp.sqrt(2)))) / 2

    mp.mp.dps = 30

    # --- worked examples ---
    out["z-w1"] = [1 - Phi((R(85, 100) - R(842, 1000)) / R(6, 1000)),
                   Phi((R(85, 100) - R(842, 1000)) / R(6, 1000)) - Phi((R(835, 1000) - R(842, 1000)) / R(6, 1000)),
                   R(842, 1000) + R(6, 1000) * Phi_inv(R(9, 10))]
    pmf = {k: sp.binomial(400, k) * R(9, 10) ** k * R(1, 10) ** (400 - k) for k in range(401)}
    mean = sum(k * v for k, v in pmf.items())                  # moments from the table, not np
    sd = sp.sqrt(sum((k - mean) ** 2 * v for k, v in pmf.items()))
    out["z-w2"] = [Phi((350 - mean) / sd), Phi((R(701, 2) - mean) / sd), sum(v for k, v in pmf.items() if k <= 350)]
    # w3: the total's tail by integrating over the lookup time, never by adding variances
    tail = lambda t: mp.quad(lambda x: npdf(x, 20, 3) * (1 - ncdf(t - x, 45, 4)), [-mp.inf, mp.inf])  # noqa: E731
    p99 = mp.findroot(lambda t: tail(t) - mp.mpf("0.01"), 76)
    out["z-w3"] = [sp.Float(tail(75), 25), sp.Float(p99, 25)]
    acc = R(84293, 100000)
    se = sp.sqrt(acc * (1 - acc) / 1000)
    days = {k: sp.binomial(365, k) * R(1, 100) ** k * R(99, 100) ** (365 - k) for k in (0,)}
    out["z-w4"] = [acc + se * Phi_inv(R(1, 100)), 365 * R(1, 100), 1 - days[0]]

    # --- band 1 ---
    out["z-a1"] = [1 - Phi(R(3, 2)), Phi(-R(3, 2)), Phi(R(3, 2)) - Phi(-R(3, 2))]
    out["z-a2"] = [Phi(R(62 - 50, 8)), Phi(R(62 - 50, 8)) - Phi(R(40 - 50, 8))]
    out["z-a3"] = [R(82, 100) + R(1, 100) * Phi_inv(R(5, 100)), R(82, 100) + R(1, 100) * Phi_inv(R(975, 1000))]
    out["z-a4"] = [R(61 - 37, 12), R(25 - 37, 12), 37 + R(3, 2) * 12]
    mu, sg = R(421465, 1000), R(8116, 1000)
    out["z-a5"] = [(412 - mu) / sg, mu - R(196, 100) * sg, mu + R(196, 100) * sg]

    # --- band 2 ---
    out["z-b1"] = [1 - Phi((R(859, 2) - mu) / sg), 1 - Phi((430 - mu) / sg)]
    # b2: P(B measures above A), integrating over A's measurement
    # (a narrow density: integrate over +-12 sd around A's mean, split at the mean, or quad misses it)
    beats = lambda s: mp.quad(lambda a: npdf(a, mp.mpf("0.85"), s) * (1 - ncdf(a, mp.mpf("0.84"), s)),  # noqa: E731
                              [mp.mpf("0.85") - 12 * s, mp.mpf("0.85"), mp.mpf("0.85") + 12 * s])
    out["z-b2"] = [sp.Float(beats(mp.mpf("0.016")), 25), sp.Float(beats(mp.mpf("0.008")), 25)]
    n_ = sp.Symbol("n_", positive=True)
    out["z-b3"] = [1 - Phi((88 - 80) / (40 / sp.sqrt(100))), sp.solve(sp.Eq(40 / sp.sqrt(n_), 2), n_)[0]]
    out["z-b4"] = [Phi((R(825, 2) - mu) / sg) - Phi((R(823, 2) - mu) / sg),
                   Phi((R(843, 2) - mu) / sg) - Phi((R(841, 2) - mu) / sg)]

    # --- band 3 ---
    m_, s_ = sp.symbols("m_ s_", real=True)
    sol = sp.solve([m_ + s_ * Phi_inv(R(1, 4)) - R(80, 100), m_ + s_ * Phi_inv(R(95, 100)) - R(86, 100)], [m_, s_], dict=True)[0]
    out["z-c1"] = [sol[m_], sol[s_], 1 - Phi((R(85, 100) - sol[m_]) / sol[s_])]
    pp = sp.Symbol("pp", real=True)
    g = pp * (1 - pp)
    def worst(lo, hi):                                     # the largest p(1 - p) on [lo, hi], by calculus
        cands = [lo, hi] + [c for c in sp.solve(sp.diff(g, pp), pp) if lo <= c <= hi]
        return max(g.subs(pp, c) for c in cands)
    need = (R(196, 100) / R(1, 100)) ** 2
    out["z-c2"] = [sp.ceiling(need * worst(0, 1)), sp.ceiling(need * worst(R(8, 10), 1))]
    # c3: all twenty at most z, multiplied out as independent events
    allz = lambda v: sp.Mul(*[Phi(v) for _ in range(20)])   # noqa: E731
    med = sp.nsolve(allz(z_) - R(1, 2), z_, 1.8)
    out["z-c3"] = [1 - allz(R(196, 100)), med]
    crit = sp.nsolve(2 * (1 - Phi(z_)) - R(1, 100), z_, 2.5)
    x_ = sp.Symbol("x_", real=True)
    shifted = sp.exp(-(x_ - 2) ** 2 / 2) / sp.sqrt(2 * sp.pi)
    out["z-c4"] = [2 * Phi(-R(1166, 1000)), crit, 1 - sp.integrate(shifted, (x_, -R(196, 100), R(196, 100)))]
    return out


def xchisq():
    """statistical-inference, page 6: the chi-squared distribution.

    Chi-squared probabilities come from the incomplete gamma function and quantiles from root-finding
    on it, never from the page's table. Moments are integrated from the normal density rather than
    quoted as k and 2k; scaled sums use the gamma distribution with the scale written in, not "divide
    by sigma^2 first"; the two-dimensional error is integrated in polar coordinates."""
    import mpmath as mp
    R = sp.Rational
    z_, r_, x_ = sp.symbols("z_ r_ x_", positive=True)
    zz = sp.Symbol("zz", real=True)
    out = {}
    mp.mp.dps = 30

    def Phi(v):
        return (1 + sp.erf(sp.sympify(v) / sp.sqrt(2))) / 2

    def cdf(k, x):                                         # P(chi2_k <= x), regularised lower gamma
        return mp.gammainc(mp.mpf(k) / 2, 0, mp.mpf(x) / 2, regularized=True)

    def tail(shape, scale, x):                             # P(Gamma(shape, scale) > x)
        return mp.gammainc(mp.mpf(shape), mp.mpf(x) / scale, mp.inf, regularized=True)

    def q(k, u):                                           # the u-quantile of chi2_k, by root-finding
        guess = max(k + mp.sqrt(2 * k) * mp.sqrt(2) * mp.erfinv(2 * mp.mpf(u) - 1), mp.mpf("0.01"))
        return mp.findroot(lambda t: cdf(k, t) - mp.mpf(u), guess)

    def F(v):
        return sp.Float(v, 25)

    phi = sp.exp(-zz**2 / 2) / sp.sqrt(2 * sp.pi)
    m2 = sp.integrate(zz**2 * phi, (zz, -sp.oo, sp.oo))      # E Z^2
    m4 = sp.integrate(zz**4 * phi, (zz, -sp.oo, sp.oo))      # E Z^4
    var_sq = m4 - m2**2                                      # Var Z^2

    # --- worked examples ---
    # w1: S = sum of three squares of N(0, 4): a gamma with shape 3/2 and scale 2 * 4
    out["x-w1"] = [F(tail(R(3, 2), 8, mp.mpf("31.26"))), 3 * 4 * m2, 3 * 4**2 * var_sq]
    out["x-w2"] = [F(mp.mpf("0.006") * mp.sqrt(4 / q(4, "0.975"))), F(mp.mpf("0.006") * mp.sqrt(4 / q(4, "0.025")))]
    st = R(24) * R(52, 10) ** 2 / 16
    out["x-w3"] = [st, F(tail(12, 2, st))]
    sd_mse = sp.sqrt(50 * 9**2 * var_sq) / 50
    out["x-w4"] = [F(9 * q(50, "0.025") / 50), F(9 * q(50, "0.975") / 50), 9 - R(196, 100) * sd_mse, 9 + R(196, 100) * sd_mse]

    # --- band 1 ---
    c99 = sp.nsolve(2 * (1 - Phi(z_)) - R(1, 100), z_, 2.5) ** 2
    out["x-a1"] = [Phi(1) - Phi(-1), 2 * (1 - Phi(sp.sqrt(R(38416, 10000)))), c99]
    out["x-a2"] = [12 * m2, 12 * var_sq, 20 * m2, 20 * var_sq]
    out["x-a3"] = [F(25 / q(10, "0.975")), F(25 / q(10, "0.025"))]
    e2 = 9 * m2                                              # E e^2 for e ~ N(0, 9)
    e4 = 81 * m4
    out["x-a4"] = [4 * e2, 4 * (e4 - e2**2), F(mp.findroot(lambda c: tail(2, 18, c) - mp.mpf("0.05"), 85))]
    out["x-a5"] = [sp.Integer(41), sp.Integer(41 - 1)]

    # --- band 2 ---
    G = 2 * Phi(sp.sqrt(x_)) - 1
    out["x-b1"] = [sp.diff(G, x_).subs(x_, 1), G.subs(x_, R(1, 2))]
    out["x-b2"] = [F(mp.mpf("0.008") * mp.sqrt(9 / q(9, "0.975"))), F(mp.mpf("0.008") * mp.sqrt(9 / q(9, "0.025")))]
    st = R(15) * R(28, 10) ** 2 / 4
    out["x-b3"] = [st, F(tail(R(15, 2), 2, st))]
    out["x-b4"] = [1 - Phi((240 - 200 * m2) / sp.sqrt(200 * var_sq)), F(tail(100, 2, 240))]

    # --- band 3 ---
    radial = r_ * sp.exp(-r_**2 / 2)                         # the 2-D standard normal, integrated round the circle
    rad95 = [v for v in sp.solve(sp.Eq(sp.integrate(radial, (r_, r_, sp.oo)), R(5, 100)), r_) if v.is_positive][0]
    out["x-c1"] = [sp.integrate(radial, (r_, 2, sp.oo)), rad95]
    dens4 = x_ * sp.exp(-x_ / 2) / 4
    out["x-c2"] = [sp.sqrt(4 * var_sq) / 4, sp.integrate(dens4, (x_, 0, 2))]
    pooled = (5 * 4 + 10 * R(5, 2)) / 15                     # total sum of squares over total degrees of freedom
    out["x-c3"] = [pooled, F(15 * pooled / q(15, "0.975")), F(15 * pooled / q(15, "0.025"))]
    kap = R(226, 10)
    out["x-c4"] = [sp.sqrt(29**2 * (R(2, 29) + kap / 30)), 2 * Phi(R(196, 100) * sp.sqrt(2 / (kap + 2))) - 1]
    return out


def tstudent():
    """statistical-inference, page 7: Student's t.

    t probabilities come from the regularised incomplete beta function, F(t) = 1 - I_{k/(k+t^2)}(k/2, 1/2)/2
    for t >= 0, and quantiles from root-finding on it, never from the page's table or its closed forms.
    Densities are integrated from the definition T = Z / sqrt(V/k) (a normal mixed over the chi-squared),
    not read from the formula; moments of 1/V and sqrt(V) are integrated from the chi-squared density; the
    correlated-folds inflation is computed from the covariance matrix itself."""
    import mpmath as mp
    R = sp.Rational
    v_ = sp.Symbol("v_", positive=True)
    out = {}
    mp.mp.dps = 30

    def cdf(k, t):                                          # P(t_k <= t)
        t = mp.mpf(t)
        half = mp.betainc(mp.mpf(k) / 2, mp.mpf(1) / 2, 0, k / (k + t * t), regularized=True) / 2
        return 1 - half if t >= 0 else half

    def q(k, u):                                            # the u-quantile of t_k, by root-finding
        return mp.findroot(lambda t: cdf(k, t) - mp.mpf(u), 2)

    def cover(k, c):                                        # P(|t_k| <= c)
        return 2 * cdf(k, c) - 1

    def dens(k, t):                                         # the density of Z / sqrt(V/k), mixed over V
        chi = lambda v: v ** (mp.mpf(k) / 2 - 1) * mp.exp(-v / 2) / (2 ** (mp.mpf(k) / 2) * mp.gamma(mp.mpf(k) / 2))
        return mp.quad(lambda v: mp.npdf(t * mp.sqrt(v / k)) * mp.sqrt(v / k) * chi(v), [0, k, 10 * k, mp.inf])

    def chi_pdf(k):
        return v_ ** (R(k, 2) - 1) * sp.exp(-v_ / 2) / (2 ** R(k, 2) * sp.gamma(R(k, 2)))

    def F(v):
        return sp.Float(v, 25)

    def interval(xs, u=R(975, 1000)):
        xs = [sp.Rational(x) for x in xs]
        n = len(xs)
        mean = sum(xs) / n
        sd = sp.sqrt(sum((x - mean) ** 2 for x in xs) / (n - 1))
        h = F(q(n - 1, u)) * sd / sp.sqrt(n)
        return mean, sd, mean - h, mean + h

    zc = F(mp.sqrt(2) * mp.erfinv(mp.mpf("0.95")))           # 1.95996...

    # --- worked examples ---
    out["t-w1"] = list(interval(["0.842", "0.861", "0.829", "0.853", "0.847"]))
    out["t-w2"] = [F(q(4, "0.975")) / zc, F(cover(4, "1.96"))]
    out["t-w3"] = [F(q(2, "0.975")), F(cover(2, "1.96"))]
    out["t-w4"] = list(interval(["0.006", "0.011", "-0.002", "0.009", "0.004"]))

    # --- band 1 ---
    h = F(q(9, "0.975")) * R(15, 1000) / sp.sqrt(10)
    out["t-a1"] = [R(812, 1000) - h, R(812, 1000) + h]
    h = F(q(15, "0.975")) * R(2, 100) / 4
    out["t-a2"] = [(R(871, 1000) - R(86, 100)) / (R(2, 100) / 4), R(871, 1000) - h, R(871, 1000) + h]
    out["t-a3"] = [sp.Integer(10 - 1), F(q(9, "0.975")), zc / F(q(9, "0.975"))]
    out["t-a4"] = [F(dens(4, 3)), F(mp.npdf(3)), F(dens(4, 3) / mp.npdf(3))]
    ev = lambda k: sp.integrate(chi_pdf(k) / v_, (v_, 0, sp.oo))   # E[1/V]; E T^2 = E Z^2 * k * E[1/V]
    out["t-a5"] = [5 * ev(5), 30 * ev(30)]

    # --- band 2 ---
    out["t-b1"] = [F(cover(9, "1.96")), F(q(9, "0.975"))]
    target = q(4, "0.975") / (2 * mp.sqrt(5))
    out["t-b2"] = [sp.Integer(next(n for n in range(5, 60) if q(n - 1, "0.975") / mp.sqrt(n) <= target))]
    out["t-b3"] = [R(84, 100) - F(q(4, "0.95")) * R(1, 100) / sp.sqrt(5)]
    out["t-b4"] = [F(1 - cdf(2, 1)), F(q(2, "0.95"))]

    # --- band 3 ---
    out["t-c1"] = [ev(4), 4 * ev(4)]
    out["t-c2"] = [F(cover(1, 1)), F(q(1, "0.975"))]
    es = sp.integrate(sp.sqrt(v_) * chi_pdf(4), (v_, 0, sp.oo)) / 2        # E s/sigma = E sqrt(V/4)
    out["t-c3"] = [es, es * F(q(4, "0.975")) / zc]
    rho, n = R(1, 10), 10
    Sig = (1 - rho) * sp.eye(n) + rho * sp.ones(n, n)                       # sigma = 1
    one = sp.ones(n, 1)
    var_mean = (one.T * Sig * one)[0] / n**2
    es2 = ((sp.eye(n) - one * one.T / n) * Sig).trace() / (n - 1)          # E s^2 = tr(C Sigma)/(n - 1)
    infl = sp.sqrt(var_mean / (es2 / n))
    out["t-c4"] = [infl, F(cover(9, q(9, "0.975") / mp.mpf(str(sp.N(infl, 30)))))]
    return out


def iconf():
    """statistical-inference, page 8: what 95% means.

    Normal quantiles come from mpmath's erfinv, never from the page's 1.645 / 1.960 / 2.576 unless a
    statement fixes z. Binomial tails are summed term by term in exact rationals; the replication chance
    is integrated over the first score rather than read off the sqrt(2) shortcut; the finite-population
    factor comes from scipy's hypergeometric and binomial variances; sample sizes are exact ceilings."""
    import math
    import mpmath as mp
    from scipy import stats
    R = sp.Rational
    out = {}
    mp.mp.dps = 30

    def zq(u):                                              # the u-quantile of the standard normal
        return mp.sqrt(2) * mp.erfinv(2 * mp.mpf(u) - 1)

    def Phi(v):
        return mp.ncdf(v)

    def F(v):
        return sp.Float(v, 25)

    def repl(c):                                            # P(|X2 - X1| <= c) for iid standard normals
        return mp.quad(lambda x: mp.npdf(x) * (Phi(x + c) - Phi(x - c)), [-mp.inf, 0, mp.inf])

    z95 = zq("0.975")

    # --- worked examples ---
    ph = R(412, 500)
    se = sp.sqrt(ph * (1 - ph) / 500)
    out["i-w1"] = [ph, se, ph - F(z95) * se, ph + F(z95) * se]
    out["i-w2"] = [sp.ceiling(R(196, 100) ** 2 * R(84, 100) * R(16, 100) / R(1, 100) ** 2),
                   sp.ceiling(R(196, 100) ** 2 * R(1, 4) / R(1, 100) ** 2)]
    miss0 = sp.binomial(20, 0) * R(95, 100) ** 20
    out["i-w3"] = [sum(j * sp.binomial(20, j) * R(5, 100) ** j * R(95, 100) ** (20 - j) for j in range(21)), miss0, 1 - miss0]
    out["i-w4"] = [ph - R(1645, 1000) * se,
                   sp.ceiling(R(1645, 1000) ** 2 * ph * (1 - ph) / (ph - R(8, 10)) ** 2)]

    # --- band 1 ---
    out["i-a1"] = [212 - R(196, 100) * 4, 212 + R(196, 100) * 4]
    out["i-a2"] = [F(zq("0.95")) * R(2, 100), F(z95) * R(2, 100), F(zq("0.995")) * R(2, 100)]
    out["i-a3"] = [R(6, 100) * sp.sqrt(R(400, 1600)), 400 * (R(6, 100) / R(2, 100)) ** 2]
    se4 = sp.sqrt(R(87, 100) * R(13, 100) / 1000)
    out["i-a4"] = [R(87, 100) - F(z95) * se4, R(87, 100) + F(z95) * se4]
    out["i-a5"] = [F(zq("0.90")), F(zq("0.99"))]

    # --- band 2 ---
    b = lambda j: sp.binomial(100, j) * R(5, 100) ** j * R(95, 100) ** (100 - j)
    out["i-b1"] = [sum(j * b(j) for j in range(101)), sp.sqrt(sum(j**2 * b(j) for j in range(101)) - 25),
                   1 - sum(b(j) for j in range(9))]
    zz = R(2, 100) / se4
    out["i-b2"] = [zz, F(2 * Phi(mp.mpf(str(sp.N(zz, 30)))) - 1)]
    out["i-b3"] = [sp.ceiling((R(196, 100) * 40 / 5) ** 2), sp.ceiling((R(196, 100) * 60 / 5) ** 2)]
    out["i-b4"] = [R(83, 100) - F(zq("0.95")) * R(3, 100) / F(z95)]

    # --- band 3 ---
    c95 = mp.findroot(lambda c: repl(c) - mp.mpf("0.95"), 2.7)
    out["i-c1"] = [F(repl(mp.mpf("1.96"))), F(2 * Phi(c95) - 1)]
    Nw, K = 100_000, 84_293
    fpc = lambda n: math.sqrt(stats.hypergeom(Nw, K, n).var() / stats.binom(n, K / Nw).var())
    out["i-c2"] = [F(fpc(500)), F(fpc(50_000))]
    ratio = R(1, 2) / sp.sqrt(R(84, 100) * R(16, 100))
    out["i-c3"] = [ratio, F(2 * Phi(mp.mpf("1.96") * mp.mpf(str(sp.N(ratio, 30)))) - 1)]
    p1, p2 = R(84293, 100000), R(85656, 100000)
    s1, s2 = sp.sqrt(p1 * (1 - p1)), sp.sqrt(p2 * (1 - p2))
    gap = p2 - p1
    out["i-c4"] = [sp.ceiling((R(196, 100) * (s1 + s2) / gap) ** 2), sp.ceiling((R(196, 100) ** 2 * (s1**2 + s2**2)) / gap**2)]
    return out


def kfold():
    """statistical-inference, page 9: intervals when sigma is unknown.

    t quantiles come from mpmath's regularised incomplete beta by root-finding. Every multiplier a statement
    quotes is checked against them to its three printed decimals and then used as quoted. Spreads are exact
    rationals. The shared-error coverage is integrated over the shared error rather than read off the
    variances-add shortcut; the fold correlation is solved from the covariance matrix itself; the too-wide
    interval's coverage is integrated over the chi-squared spread rather than read from the scaled t."""
    import mpmath as mp
    R = sp.Rational
    out = {}
    mp.mp.dps = 30

    def tcdf(k, t):                                         # P(t_k <= t)
        t = mp.mpf(t)
        half = mp.betainc(mp.mpf(k) / 2, mp.mpf(1) / 2, 0, k / (k + t * t), regularized=True) / 2
        return 1 - half if t >= 0 else half

    def tq(k, u):
        return mp.findroot(lambda t: tcdf(k, t) - mp.mpf(u), 2)

    def quoted(k, u, txt):                                  # a multiplier as a statement prints it
        assert abs(tq(k, u) - mp.mpf(txt)) < mp.mpf("0.0005"), (k, u, txt, tq(k, u))
        return R(txt)

    def F(v):
        return sp.Float(v, 25)

    def mpf(x):
        return mp.mpf(str(sp.N(x, 40)))

    def msd(xs):
        xs = [R(x) for x in xs]
        n = len(xs)
        m = sum(xs) / n
        return m, sp.sqrt(sum((x - m) ** 2 for x in xs) / (n - 1))

    z = R(196, 100)
    t3, t4, t9 = quoted(3, "0.975", "3.182"), quoted(4, "0.975", "2.776"), quoted(9, "0.975", "2.262")

    # --- worked examples ---
    m, s = msd(["0.865", "0.8125", "0.8375", "0.805", "0.83"])
    out["k-w1"] = [m, s, m - t4 * s / sp.sqrt(5), m + t4 * s / sp.sqrt(5)]
    m, s = msd(["0.866", "0.872", "0.868", "0.858", "0.864"])
    b = sp.sqrt(m * (1 - m) / 500)
    out["k-w2"] = [m, s, m - t4 * s / sp.sqrt(5), m + t4 * s / sp.sqrt(5), m - z * b, m + z * b]
    n_t = next(n for n in range(2, 400) if tq(n - 1, "0.975") * mp.mpf("0.02") / mp.sqrt(n) <= mp.mpf("0.01"))
    for n, txt in ((16, "2.131"), (17, "2.120"), (18, "2.110")):
        quoted(n - 1, "0.975", txt)
    out["k-w3"] = [sp.ceiling((z * R(2, 100) / R(1, 100)) ** 2), n_t]
    p = R(1660, 2000)
    se = sp.sqrt(p * (1 - p) / 2000)
    out["k-w4"] = [se, p - z * se, p + z * se]

    # --- band 1 ---
    m, s = msd(["0.81", "0.84", "0.83", "0.86"])
    out["k-a1"] = [m, s, m - t3 * s / 2, m + t3 * s / 2]
    out["k-a2"] = [quoted(2, "0.975", "4.303") / sp.sqrt(3), t4 / sp.sqrt(5), t9 / sp.sqrt(10)]
    h = t9 * R(31, 1000) / sp.sqrt(10)
    out["k-a3"] = [R(852, 1000) - h, R(852, 1000) + h]
    out["k-a4"] = [R(9, 1000) * sp.sqrt(5) / t4]
    v = R(85, 100) * R(15, 100)
    out["k-a5"] = [sp.sqrt(v / 400), sp.sqrt(v / 200)]

    # --- band 2 ---
    tau = sp.sqrt(R(874, 1000) * R(126, 1000) / 1000)
    out["k-b1"] = [t9 * R(4, 1000) / sp.sqrt(10), tau, z * sp.sqrt(tau ** 2 + R(4, 1000) ** 2 / 10)]
    out["k-b2"] = [t4 * R(235, 10000) / sp.sqrt(5), t9 * R(284, 10000) / sp.sqrt(10)]
    m, s = msd(["0.83", "0.81", "0.84", "0.82", "0.85"])
    out["k-b3"] = [m, s, m - quoted(4, "0.95", "2.132") * s / sp.sqrt(5)]
    se = sp.sqrt(R(95, 100) * R(5, 100) / 2000)
    out["k-b4"] = [se, (R(1818, 2000) - R(95, 100)) / se]

    # --- band 3 ---
    def shared(n, t, sig, tau):                             # P(|c + e_bar| <= t sig / sqrt n), c ~ N(0, tau^2)
        h = mpf(t * sig / sp.sqrt(n))
        se_e = mpf(sig / sp.sqrt(n))
        tau = mpf(tau)
        f = lambda c: mp.npdf(c, 0, tau) * (mp.ncdf((h - c) / se_e) - mp.ncdf((-h - c) / se_e))
        return F(mp.quad(f, [-10 * tau, -h, 0, h, 10 * tau]))
    out["k-c1"] = [shared(5, t4, R(7, 1000), R(15, 1000)), shared(10, t9, R(7, 1000), R(15, 1000))]

    def rho_from(q, k):                                     # equicorrelated covariance matrix, solved for rho
        def ratio(r):
            S = mp.matrix(k, k)
            for i in range(k):
                for j in range(k):
                    S[i, j] = 1 if i == j else r
            tot = sum(S[i, j] for i in range(k) for j in range(k))
            var_mean = tot / k ** 2
            e_s2 = (sum(S[i, i] for i in range(k)) - tot / k) / (k - 1)
            return k * var_mean / e_s2
        return F(mp.findroot(lambda r: ratio(r) - mp.mpf(q), mp.mpf("0.05")))
    out["k-c2"] = [rho_from("1.269", 5), rho_from("1.501", 10)]

    sig, tau = mp.mpf("0.0055"), mp.mpf("0.015")
    r = tau / mp.sqrt(tau ** 2 + sig ** 2)
    chi4 = lambda v: v * mp.exp(-v / 2) / 4                 # the chi-squared density on 4 degrees of freedom

    def cover(v):                                           # given s^2 = (tau^2 + sig^2) v / 4, P(|e_bar| <= 2.776 s / sqrt 5)
        s_ = mp.sqrt((tau ** 2 + sig ** 2) * v / 4)
        return 2 * mp.ncdf(mpf(t4) * s_ / mp.sqrt(5) / (tau / mp.sqrt(5))) - 1
    out["k-c3"] = [F(r), F(mp.quad(lambda v: cover(v) * chi4(v), [0, 4, 20, mp.inf]))]
    out["k-c4"] = [quoted(49, "0.975", "2.010") * R(22, 1000) / sp.sqrt(50),
                   z * sp.sqrt(R(84, 100) * R(16, 100) / 2000)]
    # the logistic regression's fold correlation that problem 11's check quotes
    print(f"    (k-c2 check: logistic regression rho at five folds = {float(rho_from('1.101', 5)):.3f})")
    return out


def wilson():
    """statistical-inference, page 10: an interval for an accuracy.

    Wilson's ends are found as the exact roots of the quadratic (p_hat - p)^2 = z^2 p (1 - p) / n in rational
    arithmetic, never from the closed form the page prints. Coverages are sums over every count, with each
    count's interval tested against the rate. Zero-count bounds are solved by root-finding on (1 - p)^n, the
    Poisson rule by root-finding on its tail, and the Clopper-Pearson end comes from scipy's beta quantile."""
    import mpmath as mp
    from scipy.stats import beta
    R = sp.Rational
    out = {}
    mp.mp.dps = 30
    z = R(196, 100)
    p_ = sp.Symbol("p_", real=True)

    def F(v):
        return sp.Float(v, 25)

    def wilson_ends(k, n):
        ph = R(k, n)
        roots = sp.solve(sp.Eq((ph - p_) ** 2, z ** 2 * p_ * (1 - p_) / n), p_)
        lo, hi = sorted(roots, key=lambda r: float(r))
        return lo, hi

    def wald(k, n):
        ph = R(k, n)
        h = z * sp.sqrt(ph * (1 - ph) / n)
        return ph - h, ph + h

    def cover(n, p):                                        # the plug-in interval's exact coverage
        tot = 0
        for k in range(n + 1):
            lo, hi = wald(k, n)
            if lo <= p <= hi:
                tot += sp.binomial(n, k) * p ** k * (1 - p) ** (n - k)
        return tot

    def zero_bound(n, a="0.05"):                            # the rate at which a zero count has chance a
        lo_, hi_ = mp.mpf(0), mp.mpf(1)                     # (1 - q)^n falls with q: bisect
        for _ in range(120):
            mid = (lo_ + hi_) / 2
            lo_, hi_ = (mid, hi_) if (1 - mid) ** n > mp.mpf(a) else (lo_, mid)
        return F((lo_ + hi_) / 2)

    # --- worked examples ---
    lo, hi = wilson_ends(412, 500)
    out["w-w1"] = [(lo + hi) / 2, lo, hi]
    out["w-w2"] = [zero_bound(50), R(3, 50), wilson_ends(50, 50)[0]]
    out["w-w3"] = [*wald(1, 500), *wilson_ends(1, 500)]
    out["w-w4"] = [cover(10, R(9, 10))]

    # --- band 1 ---
    out["w-a1"] = list(wilson_ends(45, 50))
    out["w-a2"] = [R(3, 300), zero_bound(300)]
    out["w-a3"] = list(wald(2, 40))
    lo, hi = wilson_ends(412, 500)
    out["w-a4"] = [R(500) / (500 + z ** 2), (lo + hi) / 2]
    out["w-a5"] = [R(98, 100) ** 50]

    # --- band 2 ---
    out["w-b1"] = [cover(5, R(8, 10))]
    n_exact = next(n for n in range(1, 2000) if zero_bound(n) <= mp.mpf("0.01"))
    n_three = next(n for n in range(1, 2000) if R(3, n) <= R(1, 100))
    out["w-b2"] = [n_exact, n_three]
    pt = (45 + z ** 2 / 2) / (50 + z ** 2)
    ht = z * sp.sqrt(pt * (1 - pt) / (50 + z ** 2))
    out["w-b3"] = [pt - ht, pt + ht]
    out["w-b4"] = [F(beta.ppf(0.975, 1, 60)), wilson_ends(0, 60)[1]]

    # --- band 3 ---
    out["w-c1"] = [wilson_ends(0, 50)[1]]
    out["w-c2"] = [zero_bound(30), F(-mp.log(mp.mpf("0.05")) / 30)]
    out["w-c3"] = [cover(50, R(99, 100))]
    lam = mp.findroot(lambda l: mp.exp(-l) * (1 + l) - mp.mpf("0.05"), 4.7)
    out["w-c4"] = [F(lam), F(lam / 500)]
    return out


def htest():
    """statistical-inference, page 11: the logic of a test.

    Binomial tails are summed term by term in exact rationals; normal tails come from mpmath's ncdf and the
    one-sided 5% point from erfinv, never from the page's 1.645. Critical counts are found by scanning every
    count; the score test's boundary is the exact root of its quadratic; the duality problem filters claims
    against Wilson's ends solved here, not read off the page."""
    import mpmath as mp
    R = sp.Rational
    out = {}
    mp.mp.dps = 30

    def F(v):
        return sp.Float(v, 25)

    def pmf(j, n, p):
        return sp.binomial(n, j) * p ** j * (1 - p) ** (n - j)

    def cdf(k, n, p):                                       # P(K <= k), exactly
        return sum(pmf(j, n, p) for j in range(0, k + 1))

    def sf(k, n, p):                                        # P(K >= k), exactly
        return sum(pmf(j, n, p) for j in range(k, n + 1))

    def Phi(v):
        return mp.ncdf(mp.mpf(str(sp.N(v, 30))))

    def score_root(k, n, z, lower=True):                    # the claim where the score statistic equals z
        p_ = sp.Symbol("p_", real=True)
        ph = R(k, n)
        roots = sorted(sp.solve(sp.Eq((ph - p_) ** 2, z ** 2 * p_ * (1 - p_) / n), p_), key=lambda r: float(r))
        return roots[0] if lower else roots[1]

    # --- worked examples ---
    out["h-w1"] = [cdf(16, 20, R(95, 100))]
    out["h-w2"] = [cdf(15, 20, R(9, 10)), sf(16, 20, R(8, 10))]
    w3 = []
    for p0 in (R(86, 100), R(85, 100)):
        zz = (R(824, 1000) - p0) / sp.sqrt(p0 * (1 - p0) / 500)
        w3 += [zz, F(2 * Phi(-abs(zz)))]
    out["h-w3"] = w3
    alpha, power = R(5, 100), R(8, 10)
    out["h-w4"] = [50 * alpha / (50 * alpha + 50 * power), 90 * alpha / (90 * alpha + 10 * power)]

    # --- band 1 ---
    out["h-a1"] = [sf(9, 10, R(6, 10))]
    out["h-a2"] = [F(Phi(R(-21, 10))), F(2 * Phi(R(-21, 10)))]
    out["h-a3"] = [cdf(5, 10, R(8, 10))]
    z95 = R(196, 100)
    lo, hi = score_root(45, 50, z95), score_root(45, 50, z95, lower=False)
    out["h-a4"] = [c for c in (R(75, 100), R(80, 100), R(95, 100), R(97, 100)) if not (lo <= c <= hi)]
    out["h-a5"] = [200 * R(5, 100), 200 * (R(6, 10) - R(4, 10))]

    # --- band 2 ---
    kstar = max(k for k in range(31) if cdf(k, 30, R(9, 10)) <= R(5, 100))
    out["h-b1"] = [kstar, cdf(kstar, 30, R(9, 10))]
    pw = cdf(kstar, 30, R(8, 10))
    out["h-b2"] = [pw, 1 - pw]
    z_one = mp.sqrt(2) * mp.erfinv(2 * mp.mpf("0.95") - 1)  # the one-sided 5% point
    out["h-b3"] = [F(1 - Phi(R(18, 10))), F(2 * (1 - Phi(R(18, 10)))), F(2 * (1 - mp.ncdf(z_one)))]
    out["h-b4"] = [(R(83, 100) - R(86, 100)) / (R(235, 10000) / sp.sqrt(5))]

    # --- band 3 ---
    half = R(1, 2)
    pvals = {k: sf(k, 5, half) for k in range(6)}
    out["h-c1"] = [sum(pmf(k, 5, half) for k in range(6) if pvals[k] <= R(5, 100)),
                   sum(pmf(k, 5, half) for k in range(6) if pvals[k] <= R(2, 10))]
    out["h-c2"] = [score_root(412, 500, R(1645, 1000))]
    out["h-c3"] = [1 - R(95, 100) ** 2, 1 - R(95, 100) ** 5]
    se = lambda n: sp.sqrt(R(8, 10) * R(2, 10) / n)
    out["h-c4"] = [R(3, 100) / se(4000), R(1, 10) / se(60), R(2, 10) / se(60)]
    return out


def gauss():
    """statistical-inference, page 12: z-tests.

    Every standard error is rebuilt from the statement in exact rationals; normal tails come from mpmath's
    ncdf. The rule-of-thumb sizes are found by scanning n, the 5% points from erfinv, and the two-look
    correlation from the covariance of partial sums written out symbolically."""
    import mpmath as mp
    R = sp.Rational
    out = {}
    mp.mp.dps = 30

    def F(v):
        return sp.Float(v, 25)

    def two_sided(zz):
        return F(2 * mp.ncdf(-abs(mp.mpf(str(sp.N(zz, 30))))))

    z975 = mp.sqrt(2) * mp.erfinv(mp.mpf("0.95"))

    # --- worked examples ---
    zz = (R(83, 100) - R(9, 10)) / sp.sqrt(R(9, 10) * R(1, 10) / 100)
    out["g-w1"] = [zz, two_sided(zz)]
    pool = R(8430 + 8570, 20000)
    se = sp.sqrt(pool * (1 - pool) * (R(1, 10000) + R(1, 10000)))
    zz = (R(8570, 10000) - R(8430, 10000)) / se
    out["g-w2"] = [pool, se, zz, two_sided(zz)]
    zz = (431 - R(43986, 100)) / sp.sqrt(R(4676, 100))
    out["g-w3"] = [zz, two_sided(zz)]
    se = (R(930, 1000) - R(894, 1000)) / 2 / R(196, 100)
    zz = (R(912, 1000) - R(9, 10)) / se
    out["g-w4"] = [se, zz, two_sided(zz)]

    # --- band 1 ---
    zz = (R(270, 300) - R(85, 100)) / sp.sqrt(R(85, 100) * R(15, 100) / 300)
    out["g-a1"] = [zz, two_sided(zz)]
    pool = R(90 + 120, 400)
    zz = (R(120, 200) - R(90, 200)) / sp.sqrt(pool * (1 - pool) * R(2, 200))
    out["g-a2"] = [zz, two_sided(zz)]
    zz = (R(103, 10) - 10) / (R(12, 10) / sp.sqrt(64))
    out["g-a3"] = [zz, two_sided(zz)]
    rule = lambda p0: next(n for n in range(1, 100000) if n * p0 >= 10 and n * (1 - p0) >= 10)
    out["g-a4"] = [rule(R(84293, 100000)), rule(R(97, 100))]
    se = (R(78, 100) - R(70, 100)) / 2 / R(196, 100)
    zz = (R(74, 100) - R(80, 100)) / se
    out["g-a5"] = [se, zz, two_sided(zz)]

    # --- band 2 ---
    ph, p0 = R(46, 50), R(8, 10)
    z1 = (ph - p0) / sp.sqrt(p0 * (1 - p0) / 50)
    z2 = (ph - p0) / sp.sqrt(ph * (1 - ph) / 50)
    out["g-b1"] = [z1, two_sided(z1), z2, two_sided(z2)]
    pa, pb = R(40, 50), R(48, 50)
    pool = R(88, 100)
    out["g-b2"] = [(pb - pa) / sp.sqrt(pool * (1 - pool) * R(2, 50)),
                   (pb - pa) / sp.sqrt(pa * (1 - pa) / 50 + pb * (1 - pb) / 50)]
    zz = (344 - 400 * R(9, 10)) / sp.sqrt(400 * R(9, 10) * R(1, 10))
    out["g-b3"] = [zz, two_sided(zz)]
    out["g-b4"] = [R(196, 100) * sp.sqrt(R(85, 100) * R(15, 100) * R(2, 2000))]

    # --- band 3 ---
    v = R(85, 100) * R(15, 100)
    out["g-c1"] = [sp.sqrt(v * (R(1, 1000) + R(1, 4000))), sp.sqrt(v * (R(1, 2500) + R(1, 2500)))]
    # Z1 = S1/sqrt(m), Z_full = (S1 + S2)/sqrt(2m) with S1, S2 independent of variance m: Cov = m/sqrt(2 m^2)
    m = sp.Symbol("m", positive=True)
    out["g-c2"] = [sp.simplify(m / (sp.sqrt(m) * sp.sqrt(2 * m))), 1 - R(95, 100) ** 2]
    p0 = R(95, 100)
    zz = (abs(R(16, 20) - p0) - R(1, 40)) / sp.sqrt(p0 * (1 - p0) / 20)
    out["g-c3"] = [zz, two_sided(zz)]
    var = 200 * R(6, 10) * R(4, 10) + 300 * R(95, 100) * R(5, 100)
    cbar = (200 * R(6, 10) + 300 * R(95, 100)) / 500
    out["g-c4"] = [(400 - (200 * R(6, 10) + 300 * R(95, 100))) / sp.sqrt(var), var, 500 * cbar * (1 - cbar)]
    assert abs(float(z975) - 1.959964) < 1e-6
    return out


def paired():
    """statistical-inference, page 13: t-tests.

    Means, spreads and standard errors are rebuilt from the statement in exact rationals (spreads from the
    listed values, never from the page's rounded ones); t probabilities come from the regularised incomplete
    beta function and every quoted multiplier is checked against a root-found quantile. Welch's degrees of
    freedom are maximised by scanning the ratio, the pooled test's false-alarm rate comes from its expected
    variance, and the break-even correlation is solved symbolically."""
    import mpmath as mp
    R = sp.Rational
    out = {}
    mp.mp.dps = 30

    def F(v):
        return sp.Float(v, 25)

    def mpf(v):
        return mp.mpf(str(sp.N(v, 40)))

    def tcdf(k, t):                                         # P(t_k <= t), k may be fractional
        t, k = mpf(t), mpf(k)
        half = mp.betainc(k / 2, mp.mpf(1) / 2, 0, k / (k + t * t), regularized=True) / 2
        return 1 - half if t >= 0 else half

    def two(k, t):
        return F(2 * tcdf(k, -abs(mpf(t))))

    def tq(k, u):
        return mp.findroot(lambda t: tcdf(k, t) - mp.mpf(u), 2)

    def quoted(k, u, txt):                                  # a multiplier as a statement prints it
        assert abs(tq(k, u) - mp.mpf(txt)) < mp.mpf("0.0005"), (k, u, txt, tq(k, u))
        return R(txt)

    def msd(xs):
        xs = [R(v) for v in xs]
        n = len(xs)
        m = sum(xs) / n
        return m, sp.sqrt(sum((v - m) ** 2 for v in xs) / (n - 1))

    def welch(m1, s1, n1, m2, s2, n2):
        a, b = s1 ** 2 / n1, s2 ** 2 / n2
        return sp.sqrt(a + b), (m1 - m2) / sp.sqrt(a + b), (a + b) ** 2 / (a ** 2 / (n1 - 1) + b ** 2 / (n2 - 1))

    def pooled(m1, s1, n1, m2, s2, n2):
        sp2 = ((n1 - 1) * s1 ** 2 + (n2 - 1) * s2 ** 2) / (n1 + n2 - 2)
        se = sp.sqrt(sp2 * (R(1, n1) + R(1, n2)))
        return sp.sqrt(sp2), se, (m1 - m2) / se

    # --- worked examples ---
    se = R("0.65193") / sp.sqrt(500)
    tt = (R("0.43072") - R("0.45")) / se
    out["p-w1"] = [se, tt, F(tcdf(499, tt))]
    se_w, t_w, nu = welch(84, 12, 8, 76, 4, 30)
    _, se_p, t_p = pooled(84, 12, 8, 76, 4, 30)
    quoted(7, "0.975", "2.365"), quoted(8, "0.975", "2.306"), quoted(36, "0.975", "2.028")
    assert abs(t_w) < tq(nu, "0.975") and abs(t_p) > tq(36, "0.975")      # opposite verdicts, as the page says
    out["p-w2"] = [se_w, t_w, nu, se_p, t_p]
    s1, s2, r, gap = R("0.7021"), R("0.6519"), R("0.9690"), R("0.0235")
    sd = sp.sqrt(s1 ** 2 + s2 ** 2 - 2 * r * s1 * s2)
    se_u = sp.sqrt((s1 ** 2 + s2 ** 2) / 500)
    out["p-w3"] = [sd, sd / sp.sqrt(500), gap / (sd / sp.sqrt(500)), se_u, gap / se_u]
    g1 = ["0.7", "-1.6", "-0.2", "-1.2", "-0.1", "3.4", "3.7", "0.8", "0.0", "2.0"]
    g2 = ["1.9", "0.8", "1.1", "0.1", "-0.1", "4.4", "5.5", "1.6", "4.6", "3.4"]
    dm, ds = msd([R(b_) - R(a_) for a_, b_ in zip(g1, g2)])
    (m1, sd1), (m2, sd2) = msd(g1), msd(g2)
    out["p-w4"] = [dm, ds, dm / (ds / sp.sqrt(10)), welch(m2, sd2, 10, m1, sd1, 10)[1]]

    # --- band 1 ---
    tt = (R("0.62") - R("0.58")) / (R("0.09") / sp.sqrt(10))
    quoted(9, "0.975", "2.262")
    out["p-a1"] = [tt, two(9, tt)]
    spool, _, tt = pooled(R("0.840"), R("0.030"), 12, R("0.810"), R("0.040"), 12)
    quoted(22, "0.975", "2.074")
    out["p-a2"] = [spool, tt, two(22, tt)]
    dm, ds = msd(["1.2", "0.4", "2.0", "-0.3", "1.1", "0.8"])
    quoted(5, "0.975", "2.571")
    out["p-a3"] = [dm, ds, dm / (ds / sp.sqrt(6))]
    se_w, _, nu = welch(0, sp.sqrt(R("0.4")), 10, 0, sp.sqrt(R("0.3")), 30)
    out["p-a4"] = [se_w, nu]
    s, r = R("0.60"), R("0.95")
    se_u = sp.sqrt(2 * s ** 2 / 400)
    se_d = sp.sqrt(2 * s ** 2 * (1 - r)) / sp.sqrt(400)
    out["p-a5"] = [se_u, se_d, se_u / se_d]

    # --- band 2 ---
    A = ["0.20", "0.90", "0.35", "1.60", "0.10", "0.55"]
    B = ["0.15", "0.80", "0.30", "1.45", "0.05", "0.55"]
    dm, ds = msd([R(a_) - R(b_) for a_, b_ in zip(A, B)])
    (ma, sa), (mb, sb) = msd(A), msd(B)
    out["p-b1"] = [dm, dm / (ds / sp.sqrt(6)), welch(ma, sa, 6, mb, sb, 6)[1]]
    _, _, t_p = pooled(R(5), R("0.5"), 6, R("3.5"), R(2), 30)
    _, t_w, nu = welch(R(5), R("0.5"), 6, R("3.5"), R(2), 30)
    quoted(34, "0.975", "2.032"), quoted(32, "0.975", "2.037")
    out["p-b2"] = [t_p, t_w, nu]
    se = (R("0.848") - R("0.812")) / 2 / quoted(9, "0.975", "2.262")
    out["p-b3"] = [se, ((R("0.848") + R("0.812")) / 2 - R("0.80")) / se]
    n, m, s = 20, R("0.30"), R("0.20")
    t20 = (m - R("0.40")) / (s / sp.sqrt(n))
    quoted(19, "0.95", "1.729")
    total, squares = n * m + 4, (n - 1) * s ** 2 + n * m ** 2 + 16       # add one loss of 4.0
    m21 = total / 21
    s21 = sp.sqrt((squares - 21 * m21 ** 2) / 20)
    out["p-b4"] = [t20, m21, s21, (m21 - R("0.40")) / (s21 / sp.sqrt(21))]

    # --- band 3 ---
    sig, rho, nn, mm = sp.symbols("sigma rho n m", positive=True)
    m_sol = sp.solve(sp.Eq(2 * sig ** 2 / mm, 2 * sig ** 2 * (1 - rho) / nn), mm)[0]
    out["p-c1"] = [m_sol.subs({nn: 500, rho: R("0.968")})]
    nu = lambda a_, b_, n1, n2: (a_ + b_) ** 2 / (a_ ** 2 / (n1 - 1) + b_ ** 2 / (n2 - 1))
    best = max((nu(R(k, 1000), 1, 5, 50), R(k, 1000)) for k in range(1, 3000))   # scan a/b on a grid of 1/1000
    assert abs(best[1] - R(4, 49)) < R(1, 1000)
    out["p-c2"] = [R(4, 49), nu(R(4, 49), 1, 5, 50), sp.limit(nu(sp.Symbol("q", positive=True), 1, 5, 50), sp.Symbol("q", positive=True), sp.oo)]
    ratio = (R(9 * 9 + 39 * 1, 48) * (R(1, 10) + R(1, 40))) / (R(9, 10) + R(1, 40))
    cut = R(196, 100) * sp.sqrt(ratio)
    out["p-c3"] = [ratio, cut, F(2 * mp.ncdf(-mpf(cut)))]
    rr = sp.Symbol("r")
    t4, t8 = quoted(4, "0.975", "2.776"), quoted(8, "0.975", "2.306")
    out["p-c4"] = [sp.solve(sp.Eq(t4 * sp.sqrt(2 * (1 - rr)), t8 * sp.sqrt(2)), rr)[0]]
    return out


def multinom():
    """statistical-inference, page 14: chi-squared tests.

    Every statistic is rebuilt in exact rationals from the counts in the statement: expected counts from the
    claimed probabilities or from the margins, binomial shares for the batches from the estimated rate. Tails come
    from mpmath's regularised incomplete gamma and every quoted 95% point is checked against a root-found quantile.
    The variance formula in problem 10 is first confirmed by enumerating small multinomials exactly, and the merged
    counts of problem 12 are rebuilt from the ten tenths."""
    import itertools
    import mpmath as mp
    R = sp.Rational
    out = {}
    mp.mp.dps = 30

    def F(v):
        return sp.Float(v, 25)

    def mpf(v):
        return mp.mpf(str(sp.N(v, 40)))

    def sf(x, k):                                           # P(chi2_k >= x)
        return F(mp.gammainc(mp.mpf(k) / 2, mpf(x) / 2, mp.inf, regularized=True))

    def cdf(x, k):
        return F(mp.gammainc(mp.mpf(k) / 2, 0, mpf(x) / 2, regularized=True))

    def quoted(k, txt):                                     # a 95% point as a statement prints it
        q = mp.findroot(lambda v: mp.gammainc(mp.mpf(k) / 2, 0, v / 2, regularized=True) - mp.mpf("0.95"), k + 2)
        assert abs(q - mp.mpf(txt)) < mp.mpf(5) * mp.mpf(10) ** (-len(txt.split(".")[1]) - 1), (k, txt, q)
        return R(txt)

    def gof(O, E):
        return sum((R(o) - R(e)) ** 2 / R(e) for o, e in zip(O, E))

    def table(T):                                           # Pearson's X2 for independence, and the expected counts
        T = [[R(v) for v in row] for row in T]
        n = sum(map(sum, T))
        rows = [sum(row) for row in T]
        cols = [sum(col) for col in zip(*T)]
        E = [[r_ * c_ / n for c_ in cols] for r_ in rows]
        return sum((T[i][j] - E[i][j]) ** 2 / E[i][j] for i in range(len(T)) for j in range(len(cols))), E

    def phi(z):
        return F(mp.ncdf(mpf(z)))

    def binom_pmf(j, m, q):
        return sp.binomial(m, j) * q ** j * (1 - q) ** (m - j)

    # --- worked examples ---
    tenths = [56, 39, 35, 43, 48, 54, 59, 50, 73, 43]
    X = gof(tenths, [50] * 10)
    quoted(9, "16.92")
    halves = [sum(tenths[:5]), sum(tenths[5:])]
    assert halves == [221, 279]
    Xh = gof(halves, [250, 250])
    out["m-w1"] = [X, sf(X, 9), Xh, sp.sqrt(Xh)]
    T = [[196, 47], [216, 41]]
    X, E = table(T)
    yates = sum((abs(R(T[i][j]) - E[i][j]) - R(1, 2)) ** 2 / E[i][j] for i in range(2) for j in range(2))
    e0, e1, e = R(47, 243), R(41, 257), R(88, 500)
    z = (e0 - e1) / sp.sqrt(e * (1 - e) * (R(1, 243) + R(1, 257)))
    assert sp.simplify(z ** 2 - X) == 0                     # the 2 x 2 X2 is the pooled z, squared
    out["m-w2"] = [E[0][1], X, z, yates]
    blocks = {0: 9, 1: 11, 2: 18, 3: 8, 4: 3, 5: 1}
    assert sum(blocks.values()) == 50
    q = R(sum(j * c for j, c in blocks.items()), 500)
    assert q == R(88, 500)
    O = [blocks[0], blocks[1], blocks[2], blocks[3] + blocks[4] + blocks[5]]
    Eb = [50 * binom_pmf(j, 10, q) for j in range(3)]
    Eb.append(50 - sum(Eb))
    X = gof(O, Eb)
    out["m-w3"] = Eb + [X, sf(X, 2)]
    X, _ = table([[392, 20], [39, 49]])
    Xs, _ = table([[392, 39], [20, 49]])
    assert X == Xs                                          # swapping the two off-diagonal counts changes nothing
    out["m-w4"] = [X, sp.sqrt(X / 500)]

    # --- band 1 ---
    quoted(3, "7.815")
    X = gof([178, 112, 70, 40], [400 * R(v, 100) for v in (40, 30, 20, 10)])
    out["m-a1"] = [X, sf(X, 3)]
    quoted(1, "3.841")
    X, E = table([[90, 30], [153, 27]])
    out["m-a2"] = [E[0][1], X, sf(X, 1)]
    out["m-a3"] = [(4 - 1) * (6 - 1), 12 - 1 - 2, 1]
    X = gof([224, 176], [200, 200])
    out["m-a4"] = [X, (224 - 200) / sp.sqrt(400 * R(1, 4))]
    probs = [R(50, 100), R(25, 100), R(15, 100), R(6, 100), R(4, 100)]
    E = [60 * v for v in probs]
    assert [v < 5 for v in E] == [False, False, False, True, True] and E[3] + E[4] >= 5
    X = gof([27, 18, 7, 5 + 3], E[:3] + [E[3] + E[4]])
    out["m-a5"] = [E[3] + E[4], X, 4 - 1]

    # --- band 2 ---
    quoted(2, "5.991")
    X, _ = table([[176, 24], [120, 30], [129, 21]])
    out["m-b1"] = [X, sf(X, 2)]
    batches = {0: 30, 1: 30, 2: 15, 3: 4, 4: 1, 5: 0}
    q = R(sum(j * c for j, c in batches.items()), 5 * 80)
    E = [80 * binom_pmf(j, 5, q) for j in range(3)]
    e3 = 80 - sum(E)
    assert e3 < 5 and E[2] + e3 >= 5                        # 3+ must be merged, 2+ need not be
    X = gof([30, 30, 15 + 4 + 1], [E[0], E[1], E[2] + e3])
    assert sf(X, 2) > sf(X, 1)                              # forgetting the estimate passes even more easily
    out["m-b2"] = [q, e3, X, sf(X, 1)]
    X0, _ = table([[196, 47], [216, 41]])
    X20, _ = table([[20 * 196, 20 * 47], [20 * 216, 20 * 41]])
    assert X20 == 20 * X0
    out["m-b3"] = [X20, sp.sqrt(X0 / 500)]
    Xw, _ = table([[49922 - 9052, 9052], [50078 - 6655, 6655]])   # the world's class table, for the check's 0.067
    assert abs(float(sp.sqrt(Xw / 100000)) - 0.067) < 0.0005, float(sp.sqrt(Xw / 100000))
    out["m-b4"] = [gof([300, 500], [400, 400]), gof([30, 50], [40, 40])]

    # --- band 3 ---
    def exact_moments(pr, n):                               # enumerate the multinomial: E[X2] and Var[X2]
        k = len(pr)
        m1 = m2 = 0
        for c in itertools.product(range(n + 1), repeat=k - 1):
            last = n - sum(c)
            if last < 0:
                continue
            cnt = list(c) + [last]
            w = sp.factorial(n)
            for v, pj in zip(cnt, pr):
                w = w * pj ** v / sp.factorial(v)
            x = sum((v - n * pj) ** 2 / (n * pj) for v, pj in zip(cnt, pr))
            m1 += w * x
            m2 += w * x * x
        return m1, m2 - m1 ** 2

    def var_formula(pr, n):
        k = len(pr)
        return 2 * (k - 1) + (sum(1 / v for v in pr) - k * k - 2 * k + 2) / R(n)

    for pr, n in (([R(1, 2), R(1, 3), R(1, 6)], 6), ([R(49, 100), R(49, 100), R(1, 100), R(1, 200), R(1, 200)], 4)):
        m1, v = exact_moments(pr, n)
        assert m1 == len(pr) - 1 and sp.simplify(v - var_formula(pr, n)) == 0, (pr, n, m1, v)
    rare = [R(49, 100), R(49, 100), R(1, 100), R(1, 200), R(1, 200)]
    out["m-c1"] = [var_formula([R(1, 10)] * 10, 500), var_formula(rare, 100), 100 * rare[-1]]
    X = gof([5474, 1850], [R(7324 * 3, 4), R(7324, 4)])
    zf = sp.sqrt(2 * R("41.6")) - sp.sqrt(2 * 84 - 1)
    out["m-c2"] = [X, zf, phi(zf), cdf(R("41.6"), 84)]
    fifths = [tenths[2 * i] + tenths[2 * i + 1] for i in range(5)]
    assert fifths == [95, 78, 102, 109, 116]
    Xf, Xh = gof(fifths, [100] * 5), gof(halves, [250, 250])
    assert abs(sf(Xh, 1) - R("0.0095")) < R("0.00005") and abs(sf(Xf, 4) - R("0.075")) < R("0.0005")
    quoted(4, "9.49")
    out["m-c3"] = [Xf, Xh]
    r5 = [R(v, 1000) for v in (61, 159, 263, 209, 94)]
    r2 = [R(139, 1000), R(175, 1000)]
    rb = R(157, 1000)
    lam5 = 500 * sum(R(1, 5) * (v - rb) ** 2 for v in r5) / (rb * (1 - rb))
    lam2 = 500 * sum(R(1, 2) * (v - rb) ** 2 for v in r2) / (rb * (1 - rb))
    out["m-c4"] = [lam5, lam2, 4 + lam5, 1 + lam2]
    return out


def beta():
    """statistical-inference, page 15: power and sample size.

    Power is rebuilt from each statement's numbers with mpmath's normal CDF, both tails unless the statement says to
    drop the far one. Sample sizes are found by searching integer n for the first that reaches the target power (with
    the quoted z values as the statement fixes them), never by evaluating the page's closed form, and the closed form
    is then asserted to agree. The quoted z values are checked against mpmath's inverse normal; the quoted noncentral
    chi-squared points against scipy's noncentral chi-squared; the truncated-normal mean by numerical integration; the
    best split of problem 9 by a direct numerical minimisation over the split."""
    import mpmath as mp
    from scipy.stats import ncx2, chi2 as chi2d
    R = sp.Rational
    out = {}
    mp.mp.dps = 30

    def F(v):
        return sp.Float(v, 25)

    def m(v):
        return mp.mpf(str(sp.N(v, 40)))

    Phi, phi = mp.ncdf, mp.npdf

    def quoted_z(upper, txt):                               # a quoted z with upper tail `upper`
        zq = mp.sqrt(2) * mp.erfinv(1 - 2 * mp.mpf(upper))
        assert abs(zq - mp.mpf(txt)) < mp.mpf(5) * mp.mpf(10) ** (-len(txt.split(".")[1]) - 1), (upper, txt, zq)
        return mp.mpf(txt)

    z, zb, z90, z01 = quoted_z("0.025", "1.96"), quoted_z("0.2", "0.8416"), quoted_z("0.1", "1.2816"), quoted_z("0.005", "2.5758")

    def power(shift, c=z, far=True):
        return Phi(shift - c) + (Phi(-shift - c) if far else 0)

    def first_n(reaches, start=1):                          # the first integer n for which reaches(n) holds
        lo, hi = start, start
        while not reaches(hi):
            lo, hi = hi, hi * 2
        while hi - lo > 1:
            mid = (lo + hi) // 2
            lo, hi = (lo, mid) if reaches(mid) else (mid, hi)
        return hi

    def n_needed(sig0, sig1, delta, zbeta=zb):              # the first n at which (delta sqrt n - z sig0)/sig1 >= zbeta
        sig0, sig1, delta = m(sig0), m(sig1), m(delta)
        n = first_n(lambda k: (delta * mp.sqrt(k) - z * sig0) / sig1 >= zbeta)
        closed = ((z * sig0 + zbeta * sig1) / delta) ** 2
        assert mp.ceil(closed) == n, (n, closed)
        return n

    # --- worked examples ---
    r0, r1, rb = R("0.1813"), R("0.1329"), R("0.1571")
    d = r0 - r1
    cut = z * mp.sqrt(m(rb * (1 - rb) * R(2, 250)))
    se1 = mp.sqrt(m((r0 * (1 - r0) + r1 * (1 - r1)) / 250))
    pw = Phi((m(d) - cut) / se1) + Phi((-m(d) - cut) / se1)
    per = n_needed(sp.sqrt(2 * rb * (1 - rb)), sp.sqrt(r0 * (1 - r0) + r1 * (1 - r1)), d)
    out["b-w1"] = [F(cut), F(pw), per, 2 * per]
    pA, pB = R(84293, 100000), R(85656, 100000)
    var = pA * (1 - pA) + pB * (1 - pB)
    arm = n_needed(sp.sqrt(var), sp.sqrt(var), pB - pA)
    out["b-w2"] = [arm, 2 * arm, F(power(m((pB - pA) / sp.sqrt(var / 5000))))]
    lam80_1 = mp.mpf("7.849")
    assert abs((z + zb) ** 2 - lam80_1) < mp.mpf("0.0005")
    assert abs(ncx2.sf(chi2d.ppf(0.95, 1), 1, 7.849) - 0.8) < 2e-4
    lo4, hi4 = 1.0, 40.0                                     # scipy's tail is a float: bisect, don't findroot
    for _ in range(80):
        mid = (lo4 + hi4) / 2
        lo4, hi4 = (mid, hi4) if ncx2.sf(chi2d.ppf(0.95, 4), 4, mid) < 0.8 else (lo4, mid)
    assert abs(lo4 - 11.94) < 0.005, lo4
    lh, lf = R("1.224"), R("20.50")
    halves = first_n(lambda k: R(k, 500) * lh >= R("7.849"))
    fifths = first_n(lambda k: R(k, 500) * lf >= R("11.94"))
    out["b-w3"] = [F(power(mp.sqrt(m(lh)))), halves, fifths]
    mu = m(R("0.01363") / R("0.02259"))
    up, dn = 1 - Phi(z - mu), Phi(-z - mu)
    tail_mean = mp.quad(lambda t: t * phi(t - mu), [z, z + 10, mp.inf]) / up
    out["b-w4"] = [F(up + dn), F(dn / (up + dn)), F(tail_mean), F(tail_mean / mu)]

    # --- band 1 ---
    out["b-a1"] = [F(power(mp.mpf(3))), F(power(mp.mpf(1)))]
    s2 = R(85, 100) * R(15, 100)
    out["b-a2"] = [n_needed(sp.sqrt(s2), sp.sqrt(s2), R(2, 100)), n_needed(sp.sqrt(s2), sp.sqrt(s2), R(2, 100), z90)]
    # 80% at n = 1000 fixes delta/SE(1000) = z + zb; for delta/2 the shift halves and n must quadruple
    k4 = first_n(lambda k: (z + zb) / 2 * mp.sqrt(mp.mpf(k) / 1000) >= z + zb, start=1000)
    out["b-a3"] = [k4, F(power((z + zb) / 2, far=False))]
    out["b-a4"] = [F((z + zb) * mp.sqrt(m(s2 * R(2, 2000))))]
    factor = ((z01 + zb) / (z + zb)) ** 2
    out["b-a5"] = [F(power(z + zb, c=z01, far=False)), F(factor)]

    # --- band 2 ---
    rho = R(6, 10)
    out["b-b1"] = [12000 * (1 - rho ** 2), F(power((z + zb) / mp.sqrt(m(1 - rho ** 2)))), F(mp.sqrt(mp.mpf(1) / 2))]
    ph = R("0.0666")
    nb2 = first_n(lambda k: k * ph ** 2 >= R("7.849"))
    out["b-b2"] = [nb2, F(power(mp.sqrt(m(500 * ph ** 2))))]
    s0, s1 = sp.sqrt(R(86, 100) * R(14, 100)), sp.sqrt(R("0.8429") * R("0.1571"))
    out["b-b3"] = [n_needed(s0, s1, R("0.0171")), n_needed(s0, s0, R("0.0171"))]
    out["b-b4"] = [F((z + zb) * mp.sqrt(m(R("0.176") * R("0.824") * (R(1, 243) + R(1, 257)))))]

    # --- band 3 ---
    sg1, sg2 = mp.sqrt(m(R("0.18") * R("0.82"))), mp.sqrt(m(R("0.13") * R("0.87")))
    c1, c2 = 1, 4

    def v_at(f):                                            # variance on a budget of 1 with share f spent on group 1
        return sg1 ** 2 / (f / c1) + sg2 ** 2 / ((1 - f) / c2)

    lo, hi = mp.mpf("0.001"), mp.mpf("0.999")
    for _ in range(200):                                    # golden-section search for the best share
        a1, a2 = lo + (hi - lo) * mp.mpf("0.381966"), hi - (hi - lo) * mp.mpf("0.381966")
        lo, hi = (lo, a2) if v_at(a1) < v_at(a2) else (a1, hi)
    f = (lo + hi) / 2
    ratio = (f / c1) / ((1 - f) / c2)
    assert abs(ratio - sg1 / sg2 * mp.sqrt(mp.mpf(c2) / c1)) < mp.mpf("1e-12")
    v_equal = (sg1 ** 2 + sg2 ** 2) * (c1 + c2)             # equal groups, budget 1: n = 1/(c1 + c2) each
    out["b-c1"] = [F(ratio), F(1 - v_at(f) / v_equal)]
    deff = R(296, 66)
    rc = (deff - 1) / 9
    groups = first_n(lambda g: 10 * g >= 1800 * deff)
    out["b-c2"] = [F(m(rc)), 10 * groups, int(sp.floor(50 / rc))]

    def observed(p):
        zo = mp.sqrt(2) * mp.erfinv(1 - mp.mpf(p))
        return power(zo)

    out["b-c3"] = [F(observed("0.32")), F(observed("0.01"))]
    out["b-c4"] = [F(power(z)), F(((z + zb) / z) ** 2), F(z / (z + zb))]
    return out


def nemar():
    """statistical-inference, page 16: two models, one test set (McNemar).

    Exact McNemar p-values are rebuilt as rational binomial sums with sympy (both tails counted, so the doubling is
    checked rather than assumed); chi-squared tails on 1 df come from mpmath's erfc; sample sizes by searching integer
    n for the first that reaches the power target with both normal tails, the closed form then asserted to agree; the
    smallest rejecting differences by scanning every split of the disagreements; the Frechet range of the disagreement
    rate by scanning the free cell over its whole feasible interval."""
    import mpmath as mp
    R = sp.Rational
    out = {}
    mp.mp.dps = 30

    def F(v):
        return sp.Float(sp.N(v, 30) if isinstance(v, sp.Basic) else v, 25)

    def m_(v):
        return mp.mpf(str(sp.N(v, 40)))

    def chi1(x2):                                           # P(chi-squared on 1 df > x2)
        return mp.erfc(mp.sqrt(m_(x2) / 2))

    def exact_p(b, c):                                      # two-sided: every split no more likely than the one seen
        m = b + c
        pmf = [sp.binomial(m, k) * R(1, 2 ** m) for k in range(m + 1)]
        return min(sp.Integer(1), sum(p for p in pmf if p <= pmf[c]))

    def mid_p(b, c):
        m = b + c
        k = min(b, c)
        pmf = [sp.binomial(m, j) * R(1, 2 ** m) for j in range(m + 1)]
        return min(sp.Integer(1), 2 * (sum(pmf[:k]) + pmf[k] / 2))

    z, zb, z90 = mp.mpf("1.96"), mp.mpf("0.8416"), mp.mpf("1.2816")
    Phi = mp.ncdf

    def first_n(psi, d, zbeta=zb):                          # McNemar's normal-theory power, both tails
        psi, d = m_(psi), m_(d)
        s0, s1 = mp.sqrt(psi), mp.sqrt(psi - d * d)
        pw = lambda n: Phi((d * mp.sqrt(n) - z * s0) / s1) + Phi((-d * mp.sqrt(n) - z * s0) / s1)
        target = Phi(zbeta)
        lo, hi = 1, 1
        while pw(hi) < target:
            lo, hi = hi, hi * 2
        while hi - lo > 1:
            mid = (lo + hi) // 2
            lo, hi = (lo, mid) if pw(mid) >= target else (mid, hi)
        closed = ((z * s0 + zbeta * s1) / d) ** 2
        assert abs(mp.ceil(closed) - hi) <= 1, (hi, closed)  # the far tail can move the first n by one
        return hi

    # --- worked examples ---
    b, c, n = 20, 39, 500
    x2, x2c = R((c - b) ** 2, b + c), R((abs(c - b) - 1) ** 2, b + c)
    kA, kB = 392 + b, 392 + c
    q = R(kA + kB, 2 * n)
    zu = R(kB - kA, n) / sp.sqrt(q * (1 - q) * R(2, n))
    out["n-w1"] = [F(x2), F(chi1(x2)), F(x2c), F(zu)]
    gap = R(c - b, n)
    se_p = sp.sqrt(b + c - R((c - b) ** 2, n)) / n
    se_u = sp.sqrt(R(kA, n) * (1 - R(kA, n)) / n + R(kB, n) * (1 - R(kB, n)) / n)
    out["n-w2"] = [F(se_p), F(gap - R(196, 100) * se_p), F(gap + R(196, 100) * se_p), F(se_u)]
    n3 = first_n(R("0.10069"), R("0.01363"))
    out["n-w3"] = [n3, F(R(21570, n3))]
    out["n-w4"] = [F(exact_p(2, 9)), F(mid_p(2, 9)), F(R(49, 11)), F(chi1(R(49, 11)))]
    assert exact_p(2, 9) == R(134, 2048) and mid_p(2, 9) == R(79, 2048)

    # --- band 1 ---
    out["n-a1"] = [F(R(144, 42)), F(chi1(R(144, 42))), F(R(121, 42)), F(chi1(R(121, 42)))]
    out["n-a2"] = [exact_p(1, 7), R(36, 8), F(chi1(R(36, 8)))]
    g3 = R(22, 1000)
    se3 = sp.sqrt(102 - R(22 ** 2, 1000)) / 1000
    out["n-a3"] = [F(g3), F(se3), F(g3 - R(196, 100) * se3), F(g3 + R(196, 100) * se3)]
    c4 = 30 + (830 - 800)                                   # c - b = (kB - kA)
    both4 = 800 - 30
    out["n-a4"] = [c4, both4, R((c4 - 30) ** 2, c4 + 30)]
    out["n-a5"] = [R(100, 20), F(R(100, 70))]

    # --- band 2 ---
    pA, pB, p11 = R(80, 100), R(82, 100), R(75, 100)
    p10, p01 = pA - p11, pB - p11
    vp = (p10 + p01) - (p01 - p10) ** 2
    vu = pA * (1 - pA) + pB * (1 - pB)
    phi_ = (p11 - pA * pB) / sp.sqrt(pA * (1 - pA) * pB * (1 - pB))
    assert vu - vp == 2 * (p11 - pA * pB)
    out["n-b1"] = [vp, vu, F(vu / vp), F(phi_)]
    out["n-b2"] = [first_n(R(1, 10), R(2, 100)), first_n(R(1, 10), R(2, 100), z90)]

    def level(m):                                           # the exact test's real chance of rejecting with no gap
        return sum(sp.binomial(m, k) * R(1, 2 ** m) for k in range(m + 1) if exact_p(m - k, k) <= R(5, 100))

    out["n-b3"] = [level(10), level(11)]
    out["n-b4"] = [F(exact_p(3, 11)), F(mid_p(3, 11)), F(chi1(R(64, 14)))]

    # --- band 3 ---
    out["n-c1"] = [F(R(19) / sp.sqrt(59)), F(R(19, 500) / (sp.sqrt(59 - R(361, 500)) / 500))]
    q95 = mp.mpf("3.8415")
    assert abs(mp.mpf(2) * mp.erfinv(mp.mpf("0.95")) ** 2 - q95) < mp.mpf("0.0001")
    splits = [(100 - c_, c_) for c_ in range(101)]
    d_x2 = min(abs(c_ - b_) for b_, c_ in splits if mp.mpf((c_ - b_) ** 2) / 100 >= q95)
    d_x2c = min(abs(c_ - b_) for b_, c_ in splits if mp.mpf(max(abs(c_ - b_) - 1, 0) ** 2) / 100 >= q95)
    d_ex = min(abs(c_ - b_) for b_, c_ in splits if exact_p(b_, c_) <= R(5, 100))
    out["n-c2"] = [d_x2, d_x2c, d_ex]
    pA, pB = R(84, 100), R(86, 100)
    feas = [p10 for p10 in (R(k, 10000) for k in range(0, 10001))
            if 0 <= p10 <= 1 and 0 <= p10 + (pB - pA) <= 1 and 0 <= pA - p10 <= 1 and 0 <= 1 - pA - p10 - (pB - pA)]
    psis = [2 * p + (pB - pA) for p in feas]
    lo_psi, hi_psi = min(psis), max(psis)
    out["n-c3"] = [F(lo_psi), F(hi_psi), first_n(lo_psi, pB - pA), first_n(hi_psi, pB - pA)]
    pA, pB, p11 = R(84293, 100000), R(85656, 100000), R(79940, 100000)
    cov = p11 - pA * pB
    psi = (pA - p11) + (pB - p11)
    pbar = (pA + pB) / 2
    out["n-c4"] = [F(cov), F(2 * cov), F(2 * Phi(-z * mp.sqrt(m_(2 * pbar * (1 - pbar) / psi))))]
    return out


def cvcompare():
    """statistical-inference, page 17: comparing across folds.

    Paired, naive, corrected and 5 x 2 statistics are rebuilt from the statement's numbers as exact rationals (sample
    variances by the defining sum, not by a shortcut); t tails come from mpmath's regularised incomplete beta, t points
    by bisection on it, the quoted t points checked to their printed decimals and then used as quoted; F tails likewise
    from the incomplete beta; overlaps by direct counting; the best number of folds by scanning every k from 2 to 100
    and every divisor of 100; real levels from the equicorrelated variance (Var(mean) / E s^2 = rho/(1 - rho) + 1/J),
    with the normal or the t curve as the statement says."""
    import mpmath as mp
    R = sp.Rational
    out = {}
    mp.mp.dps = 30

    def F(v):
        return sp.Float(sp.N(v, 30) if isinstance(v, sp.Basic) else v, 25)

    def m_(v):
        return mp.mpf(str(sp.N(v, 40)))

    def tsf2(k, t):                                         # P(|T_k| > |t|)
        t = m_(t)
        return mp.betainc(mp.mpf(k) / 2, mp.mpf(1) / 2, 0, k / (k + t * t), regularized=True)

    def tpoint(k):                                          # the 97.5% point, by bisection
        lo, hi = mp.mpf(0), mp.mpf(20)
        for _ in range(200):
            mid = (lo + hi) / 2
            lo, hi = (mid, hi) if tsf2(k, mid) > mp.mpf("0.05") else (lo, mid)
        return lo

    quoted = {4: "2.776", 5: "2.571", 9: "2.262", 14: "2.145", 99: "1.984"}
    for k, txt in quoted.items():
        assert abs(tpoint(k) - mp.mpf(txt)) < mp.mpf("0.0005"), (k, tpoint(k))
    tq = {k: R(v) for k, v in quoted.items()}

    def fsf(d1, d2, x):                                     # P(F_{d1,d2} > x)
        x = m_(x)
        return mp.betainc(mp.mpf(d2) / 2, mp.mpf(d1) / 2, 0, d2 / (d2 + d1 * x), regularized=True)

    lo, hi = mp.mpf(0), mp.mpf(50)
    for _ in range(200):
        mid = (lo + hi) / 2
        lo, hi = (mid, hi) if fsf(10, 5, mid) > mp.mpf("0.05") else (lo, mid)
    assert abs(lo - mp.mpf("4.735")) < mp.mpf("0.0005"), lo

    def svar(xs):                                           # sample variance, divisor n - 1, by the defining sum
        xs = [R(x) for x in xs]
        mean = sum(xs) / len(xs)
        return sum((x - mean) ** 2 for x in xs) / (len(xs) - 1)

    def s52(pairs):                                         # Dietterich: s_i^2 = (p1 - pbar)^2 + (p2 - pbar)^2
        out_ = []
        for a, b in pairs:
            a, b = R(a), R(b)
            pb = (a + b) / 2
            out_.append((a - pb) ** 2 + (b - pb) ** 2)
        return out_

    # --- worked examples ---
    A = [R(x, 100) for x in (80, 84, 78, 86, 82)]
    B = [R(x, 100) for x in (82, 85, 81, 86, 86)]
    d = [b - a for a, b in zip(A, B)]
    se = sp.sqrt(svar(d) / 5)
    t1 = (sum(d) / 5) / se
    sw = sp.sqrt(svar(A) / 5 + svar(B) / 5)
    out["c-w1"] = [F(100 * se), F(t1), F(tsf2(4, t1)), F((sum(B) - sum(A)) / 5 / sw)]

    J, mbar, s = 100, R("0.695"), R("2.299")
    se_n = s / sp.sqrt(J)
    se_c = s * sp.sqrt(R(1, J) + R(200, 1800))
    out["c-w2"] = [F(se_n), F(mbar / se_n), F(se_c), F(mbar / se_c)]

    P = [("-1.3", "0.7"), ("-1.2", "-3.3"), ("1.6", "-4.6"), ("-1.8", "1.2"), ("-0.7", "0.3")]
    v = s52(P)
    t3 = R(P[0][0]) / sp.sqrt(sum(v) / 5)
    out["c-w3"] = [F(sum(v) / 5), F(sp.sqrt(sum(v) / 5)), F(t3), F(tsf2(5, t3))]

    same, other = 10 * 10 * 9, 100 * 99 - 10 * 10 * 9      # ordered pairs: same repetition, different ones
    var_units = (R(100) + other * R(6, 100)) / 100          # Var(mean) in units of sigma^2 / 100
    rbar = other * R(6, 100) / (100 * 99)
    infl = sp.sqrt(var_units / (1 - rbar))
    out["c-w4"] = [var_units, F(1 - rbar), F(infl), F(2 * mp.ncdf(-m_(tq[99] / infl)))]

    # --- band 1 ---
    d = [1, 3, -1, 2, 0, 4, 2, 1, 3, -2]
    out["c-a1"] = [R(sum(d), 10), F(sp.sqrt(svar(d))), F(R(sum(d), 10) / sp.sqrt(svar(d) / 10))]
    out["c-a2"] = [F(R(3, 2) / (2 * sp.sqrt(R(1, 15)))), F(R(3, 2) / (2 * sp.sqrt(R(1, 15) + R(1, 2))))]
    n, k = 2000, 10
    folds = [set(range(j * 200, (j + 1) * 200)) for j in range(k)]
    train = [set(range(n)) - f for f in folds]
    shared = len(train[0] & train[1])
    assert all(len(train[i] & train[j]) == shared for i in range(k) for j in range(k) if i != j)
    folds5 = [set(range(j * 400, (j + 1) * 400)) for j in range(5)]
    train5 = [set(range(n)) - f for f in folds5]
    out["c-a3"] = [shared, R(shared, len(train[0])), R(len(train5[0] & train5[1]), len(train5[0]))]
    P4 = [("2.0", "1.0"), ("0.5", "2.5"), ("1.5", "1.5"), ("3.0", "0.0"), ("1.0", "2.0")]
    v4 = s52(P4)
    out["c-a4"] = [sum(v4) / 5, F(R(P4[0][0]) / sp.sqrt(sum(v4) / 5))]
    out["c-a5"] = [F(tq[9] / sp.sqrt(10)), F(tq[99] / 10), F(tq[99] * sp.sqrt(R(1, 100) + R(1, 9)))]

    # --- band 2 ---
    num = sum(R(x) ** 2 for pr in P for x in pr)
    out["c-b1"] = [F(num / (2 * sum(v)))]
    # every row is tested once per repetition; the expected overlap of two random 200-row folds of 2,000
    ov = sum(sp.binomial(200, j) * sp.binomial(1800, 200 - j) * j for j in range(201)) / sp.binomial(2000, 200)
    out["c-b2"] = [10, ov, ov / 200]
    floor = R("2.30") / 3
    out["c-b3"] = [F(R("0.70") / floor), F(tq[99] * floor)]
    rho_w, rho_a = 0, R(6, 100)
    same = 10 * 10 * 9                                       # ordered pairs in the same repetition
    other = 100 * 99 - same
    ratio = (R(100) + same * rho_w + other * rho_a) / 100 ** 2 / R(1, 10)
    out["c-b4"] = [ratio, F(sp.sqrt(ratio))]

    # --- band 3 ---
    mult = R(1, 100) + R(1, 9)
    real = R(1, 100) + R(6, 100) / (1 - R(6, 100))
    sd = sp.sqrt(real / mult)
    out["c-c1"] = [F(mult), F(2 * mp.ncdf(-m_(tq[99] / sd)))]
    infl = 10 * (R(1, 10) + R(5, 100) / (1 - R(5, 100)))
    out["c-c2"] = [F(infl), F(tsf2(9, tq[9] / sp.sqrt(infl)))]
    g = {kk: R(kk, 100) + R(kk, kk - 1) for kk in range(2, 101)}
    best_div = min((kk for kk in g if 100 % kk == 0), key=lambda kk: g[kk])
    best_any = min(g, key=lambda kk: g[kk])
    out["c-c3"] = [best_div, best_any]
    z4 = (R("1.36") - R("0.22")) / R("0.67")
    out["c-c4"] = [F(z4), F(1 - mp.ncdf(m_(z4)))]
    return out


def resample():
    """statistical-inference, page 18: when there is no formula.

    Bootstrap distributions of tiny samples by enumerating every ordered resample; ideal bootstrap standard
    deviations from the plug-in variance; percentile, basic and normal intervals from the quoted quantiles; F1 and
    AUC by direct counting over cases and pairs; permutation p-values by enumerating every swap pattern (the paired
    test) and by the exact hypergeometric variance (the label shuffle); Hanley-McNeil by its formula as stated;
    Monte Carlo error from the binomial variance; exchangeability levels by counting ranks."""
    import itertools
    import mpmath as mp
    R = sp.Rational
    out = {}
    mp.mp.dps = 30

    def F(v):
        return sp.Float(sp.N(v, 30) if isinstance(v, sp.Basic) else v, 25)

    # --- worked examples ---
    xs = [1, 1, 0]                                         # right, right, wrong
    res = [sum(t) for t in itertools.product(xs, repeat=3)]  # all 27 ordered resamples, number right
    accs = [R(k, 3) for k in res]
    m = sum(accs) / len(accs)
    var = sum((a_ - m) ** 2 for a_ in accs) / len(accs)
    s2 = sum((R(v) - R(2, 3)) ** 2 for v in xs) / 2
    out["r-w1"] = [F(R(sum(1 for k in res if k == 3), 27)), F(sp.sqrt(var)), F(sp.sqrt(s2 / 3))]

    th, lo, hi, sd = R("0.8854"), R("0.8525"), R("0.9158"), R("0.0158")
    out["r-w2"] = [2 * th - hi, 2 * th - lo, th - R("1.96") * sd, th + R("1.96") * sd]

    b_, c_ = 2, 6                                          # disagreements: only the model right, only the challenger
    pats = list(itertools.product((0, 1), repeat=b_ + c_))  # 1 = this case's verdicts swapped
    obs = c_ - b_
    lead = lambda pat: sum((-1 if sw else 1) * (1 if i >= b_ else -1) for i, sw in enumerate(pat))
    out["r-w3"] = [len(pats), F(R(sum(1 for q in pats if abs(lead(q)) >= abs(obs)), len(pats)))]

    pp = R("0.018")
    out["r-w4"] = [F(sp.sqrt(pp * (1 - pp) / 10000)), pp * (1 - pp) / R("0.001") ** 2, R(1, 1000)]

    # --- band 1 ---
    ph = R(340, 400)
    se = sp.sqrt(ph * (1 - ph) / 400)
    out["r-a1"] = [F(se), F(ph - R("1.96") * se), F(ph + R("1.96") * se)]
    tp, fp, fn = 80, 20, 30
    out["r-a2"] = [R(tp, tp + fp), F(R(tp, tp + fn)), F(R(2 * tp, 2 * tp + fp + fn))]
    pos, neg = [R(9, 10), R(7, 10), R(4, 10)], [R(8, 10), R(3, 10), R(2, 10)]
    won = sum((1 if a_ > b2 else R(1, 2) if a_ == b2 else 0) for a_ in pos for b2 in neg)
    out["r-a3"] = [won / 9]
    out["r-a4"] = [F(R(1 + 37, 10001)), F(R(1, 10001))]
    out["r-a5"] = [2 * R("0.70") - R("0.76"), 2 * R("0.70") - R("0.58")]

    # --- band 2 ---
    # label shuffle: K = predicted-1 cases labelled 1 ~ Hypergeometric(200, 100 ones, 100 draws); accuracy = 2K/200
    N_, K_, n_ = 200, 100, 100
    pk = {k: sp.binomial(K_, k) * sp.binomial(N_ - K_, n_ - k) / sp.binomial(N_, n_) for k in range(n_ + 1)}
    acc = {k: R(k + (N_ - K_) - (n_ - k), N_) for k in pk}  # right = K + (true 0s among predicted 0)
    ma = sum(pk[k] * acc[k] for k in pk)
    va = sum(pk[k] * (acc[k] - ma) ** 2 for k in pk)
    out["r-b1"] = [ma, F(sp.sqrt(va)), F((R("0.62") - ma) / sp.sqrt(va))]
    sdl = sp.sqrt(sum(sp.binomial(59, k) * (2 * k - 59) ** 2 for k in range(60)) / sp.Integer(2) ** 59)
    z = R(19) / sdl
    out["r-b2"] = [F(sdl), F(z), F(2 * mp.ncdf(-mp.mpf(str(sp.N(z, 40)))))]

    def hm(A, n1, n0):
        A = R(A)
        q1, q2 = A / (2 - A), 2 * A ** 2 / (1 + A)
        return sp.sqrt((A * (1 - A) + (n1 - 1) * (q1 - A ** 2) + (n0 - 1) * (q2 - A ** 2)) / (n1 * n0))
    out["r-b3"] = [F(hm("0.8854", 257, 243))]
    out["r-b4"] = [R("0.05") * R("0.95") / R("0.0025") ** 2]

    # --- band 3 ---
    n = 2
    while sp.sqrt(R(n - 1, n)) < R("0.99"):
        n += 1
    out["r-c1"] = [F(sp.sqrt(R(9, 10))), n]
    q = (1 - R(1, 500)) ** 500
    out["r-c2"] = [F(q), F(500 * (1 - q))]
    out["r-c3"] = [F(hm("0.90", 15, 15)), F(hm("0.985", 15, 15))]
    # k uniform on 0..B: count the k that reject
    out["r-c4"] = [F(R(sum(1 for k in range(100) if R(1 + k, 100) <= R("0.05")), 100)),
                   F(R(sum(1 for k in range(11) if R(k, 10) <= R("0.05")), 11))]
    return out


def union():
    """statistical-inference, page 19: many comparisons.

    Family-wise error rates from independence ((1 - a)^m) and from counting which copies are the same test;
    Bonferroni and Holm decisions and adjusted p-values by applying the rules to the stated p-values; the expected
    maximum of m independent standard normals by integrating m x phi(x) Phi(x)^(m-1) on a finite range, and of
    equicorrelated normals from max = sqrt(rho) Z0 + sqrt(1 - rho) max Z_i; sample sizes by integer search."""
    import mpmath as mp
    R = sp.Rational
    out = {}
    mp.mp.dps = 30

    def F(v):
        return sp.Float(sp.N(v, 30) if isinstance(v, sp.Basic) else v, 25)

    def emax(m):
        f = lambda t: t * m * mp.npdf(t) * mp.ncdf(t) ** (m - 1)
        return mp.quad(f, [-12, -4, 0, 4, 12])

    def bonf(ps, alpha=R("0.05")):
        return sum(1 for q in ps if q <= alpha / len(ps))

    def holm(ps, alpha=R("0.05")):
        k = 0
        for i, q in enumerate(sorted(ps)):
            if q > alpha / (len(ps) - i):
                break
            k += 1
        return k

    def holm_adj(ps):
        srt, m, run, adj = sorted(ps), len(ps), 0, []
        for i, q in enumerate(srt):
            run = max(run, min(1, (m - i) * q))
            adj.append(run)
        return adj

    A = R("0.05")
    # --- worked examples ---
    out["u-w1"] = [F(1 - (1 - A) ** 20), F(1 - (1 - A / 20) ** 20), F(1 - (1 - A) ** R(1, 20))]
    ps = [R("0.003"), R("0.009"), R("0.012"), R("0.04"), R("0.30")]
    out["u-w2"] = [bonf(ps), holm(ps), holm_adj(ps)[2]]
    se = sp.sqrt(R("0.908") * R("0.092") / 500)
    e20 = emax(20)
    out["u-w3"] = [F(se), F(100 * se * e20), F(100 * se * e20 * sp.sqrt(R("0.12")))]
    se = sp.sqrt(R("0.918") * R("0.082") / 500)
    out["u-w4"] = [F(R("1.96") * se), F(R("3.023") * se), F(R("0.918") - R("3.023") * se), F(R("0.918") + R("3.023") * se)]

    # --- band 1 ---
    out["u-a1"] = [F(1 - (1 - A) ** 5), A / 5]
    ps = [R("0.004"), R("0.011"), R("0.020"), R("0.030"), R("0.240")]
    out["u-a2"] = [bonf(ps), holm(ps)]
    out["u-a3"] = [20 * A, F((1 - A) ** 20)]
    out["u-a4"] = [min(1, 20 * R("0.0034"))]
    m = 1
    while A / (m + 1) >= R("0.001"):
        m += 1
    out["u-a5"] = [m]

    # --- band 2 ---
    out["u-b1"] = holm_adj([R("0.01"), R("0.02"), R("0.03")])
    se = sp.sqrt(R("0.8") * R("0.2") / 400)
    out["u-b2"] = [se, F(100 * se * emax(10))]
    m = 1
    while 1 - (1 - A) ** m <= R(1, 2):
        m += 1
    out["u-b3"] = [m, F(1 - (1 - A) ** m)]
    out["u-b4"] = [F(1 - (1 - A) ** R(1, 10))]

    # --- band 3 ---
    # 20 copies of one test: they reject together; 10 copies each of two independent tests
    out["u-c1"] = [A / 20, F(1 - (1 - A / 20) ** 2)]
    out["u-c2"] = [F(emax(2)), F(emax(2) * sp.sqrt(R("0.12")))]
    # Holm with m = 2, p(1) = 0.02: both fall when p(1) <= 0.025 and p(2) <= 0.05; Bonferroni needs p(2) <= 0.025
    out["u-c3"] = [A, A / 2]
    need = []
    for rho in (0, R("0.88")):
        k = float(sp.N(e20 * sp.sqrt(1 - rho) * sp.sqrt(R("0.09")), 30))
        n = int(mp.ceil((k / 0.005) ** 2))
        while k / mp.sqrt(n) > 0.005:
            n += 1
        while n > 1 and k / mp.sqrt(n - 1) <= 0.005:
            n -= 1
        need.append(n)
    out["u-c4"] = need
    return out


def verdict():
    """statistical-inference, page 20: which test, and the checklist.

    Every statistic is rebuilt from the counts in the statement: Wilson ends as the roots of (p - q)^2 n = z^2 q(1 - q),
    the paired test from the +1/0/-1 column itself, Pearson's statistic by summing over the table, sizes by integer
    search, and the two plans of problem 12 from the normal quantile of alpha/m."""
    import mpmath as mp
    R = sp.Rational
    out = {}
    mp.mp.dps = 30
    Z = R("1.96")

    def F(v):
        return sp.Float(sp.N(v, 30) if isinstance(v, sp.Basic) else v, 25)

    def two(z):                                             # two-sided normal p-value
        return F(mp.erfc(mp.mpf(sp.N(abs(z), 30)) / mp.sqrt(2)))

    def pearson(T):
        T = sp.Matrix(T)
        n = sum(T)
        return sum((T[i, j] - R(sum(T.row(i)) * sum(T.col(j)), n)) ** 2 / R(sum(T.row(i)) * sum(T.col(j)), n)
                   for i in range(T.rows) for j in range(T.cols))

    def column(n, minus, plus):                             # mean and null variance of the column of -1, 0, +1
        return R(plus - minus, n), R(plus + minus, n)

    # --- worked examples ---
    n, b, c = 1200, 30, 54
    assert 1040 + b + c + 76 == n
    m, v = column(n, b, c)
    half = Z * sp.sqrt((v - m ** 2) / n)
    out["v-w1"] = [F(m ** 2 / (v / n)), m, F(m - half), F(m + half)]
    d, s, J = R("0.9"), R("1.5"), 25
    se = s * sp.sqrt(R(1, J) + R(1, 4))                     # 5 folds: test/train = 1/4
    out["v-w2"] = [d / (s / sp.sqrt(J)), F(se), F(d / se)]
    deff = 1 + (10 - 1) * R("0.5")
    out["v-w3"] = [R(3, 400), deff, F(400 / deff), F(3 / (400 / deff))]

    def paired_n(psi, dl):
        n = 1
        need = (Z * sp.sqrt(psi) + R("0.8416") * sp.sqrt(psi - dl ** 2)) ** 2 / dl ** 2
        while n < need:
            n += 1
        return n
    out["v-w4"] = [12 * R("0.012"), paired_n(R("0.08"), R("0.02"))]

    # --- band 1 ---
    q = sp.Symbol("q")
    ends = sorted(sp.solve(200 * (R(186, 200) - q) ** 2 - Z ** 2 * q * (1 - q), q), key=lambda e: sp.N(e))
    out["v-a1"] = [F(e) for e in ends]
    m, v = column(800, 9, 21)
    z = m / sp.sqrt(v / 800)
    out["v-a2"] = [sp.simplify(z ** 2), two(z)]
    X2 = pearson([[870, 130], [895, 105]])
    out["v-a3"] = [F(sp.sqrt(X2)), two(sp.sqrt(X2))]        # z as the root of the 2 x 2 table's X2
    se = R("0.18") / 30
    out["v-a4"] = [R("0.012") / se, R("0.012") - Z * se, R("0.012") + Z * se]
    X2 = pearson([[30, 170], [20, 180], [40, 160]])
    out["v-a5"] = [F(X2), F(sp.exp(-X2 / 2))]

    # --- band 2 ---
    c = (200 + (1760 - 1720)) // 2
    m, v = column(2000, 200 - c, c)
    out["v-b1"] = [F(m / sp.sqrt(v / 2000)), F(sp.sqrt(pearson([[1720, 280], [1760, 240]])))]
    out["v-b2"] = [F(R("1.2") / (R("1.6") / sp.sqrt(10))), F(R("1.2") / (R("1.6") * sp.sqrt(R(1, 10) + R(1, 9))))]
    out["v-b3"] = [15 * R("0.004"), F(R("0.05") / 15)]
    need = []
    for var in (R("0.92") * R("0.08"), R("0.06")):
        n = 1
        while Z * sp.sqrt(var / n) > R("0.01"):
            n += 1
        need.append(n)
    out["v-b4"] = need

    # --- band 3 ---
    out["v-c1"] = [sp.sqrt(R("5.29")), 4 * R("5.29")]
    n = 400
    while (R("1.2") ** 2) * (n - 1) > 400:                  # half-width sqrt(400/n) still under 1.2
        n -= 1
    z = R("1.2") / (1 / Z)
    out["v-c2"] = [z, two(z), n]
    Phi = lambda t: mp.ncdf(mp.mpf(sp.N(t, 30)))
    pA, pB = Phi(3 / sp.sqrt(2) - Z), Phi(3 - R("3.023"))
    m = 1
    cut = lambda m: -mp.sqrt(2) * mp.erfinv(2 * mp.mpf("0.025") / m - 1)
    while mp.ncdf(3 - cut(m + 1)) >= pA:
        m += 1
    out["v-c3"] = [F(pA), F(pB), m]
    out["v-c4"] = [F(R("0.006") / sp.sqrt(10)), F(sp.sqrt(R("0.908") * R("0.092") / 500))]
    return out


CASES = {"derivatives": derivatives, "sampling": sampling, "centre": centre, "estimators": estimators,
         "fcdf": fcdf, "znormal": znormal,
         "xchisq": xchisq, "tstudent": tstudent,
         "iconf": iconf, "kfold": kfold,
         "wilson": wilson, "htest": htest, "gauss": gauss, "paired": paired, "multinom": multinom,
         "beta": beta, "nemar": nemar, "cvcompare": cvcompare,
         "resample": resample, "union": union, "verdict": verdict, **math_cases.CASES}


# ---- reading what the pages actually publish -------------------------------------------
VERIFY = re.compile(r'id:\s*"([^"]+)"[\s\S]{0,4000}?verify:\s*"([^"]+)"')
WORKED = re.compile(r'verify="([^"]+)"[\s\S]{0,400}?n=\{(\d+)\}|n=\{(\d+)\}[\s\S]{0,400}?verify="([^"]+)"')


def published(key):
    """Pull every (id, verify) pair out of the content module and the page."""
    found = {}
    mod = ROOT / MODULES[key]
    for pid, v in VERIFY.findall(mod.read_text(encoding="utf-8")):
        found[pid] = v
    page = ROOT / PAGES[key]
    if page.exists():
        src = page.read_text(encoding="utf-8")
        for m in re.finditer(r"<Worked\b([\s\S]*?)/?>", src):
            attrs = m.group(1)
            n = re.search(r"n=\{(\d+)\}", attrs)
            v = re.search(r'verify="([^"]+)"', attrs)
            if n and v:
                found[f"{key[0]}-w{n.group(1)}"] = v.group(1)
    return found


# The published strings must be parsed against THESE symbols. sympify() would otherwise mint a
# fresh Symbol("x") with no assumptions, which does not cancel against Symbol("x", real=True) --
# and every symbolic answer would "fail" while being perfectly correct.
LOCALS = {"x": x, "h": h, "w": w, "a": a, "b": b}


def parse(s):
    "One comma-separated answer string into sympy expressions."
    return [sp.sympify(part.strip(), locals=LOCALS) for part in s.split(",")]


def places(s):
    """Decimal places each part was PRINTED to, or None for an exact part.

    Statistics answers are rounded -- a standard error of sqrt(0.84*0.16/500) is published as 0.0164,
    not as a surd. A part written with a decimal point is therefore compared to half a unit in its
    last printed place, so 0.0164 passes for 0.016395... and 0.0163 fails. Parts without a decimal
    point (integers, fractions, surds, symbols) are still compared exactly."""
    out = []
    for part in s.split(","):
        part = part.strip()
        m = re.fullmatch(r"-?\d*\.(\d+)", part)
        out.append(len(m.group(1)) if m else None)
    return out


def main(argv):
    loud = "-v" in argv
    bad, n = [], 0
    only = [v for v in argv if not v.startswith("-")]
    for f in sorted(ROOT.glob("scripts/alg_cases/*.py")):       # one file per page, each with a compute()
        if not only or f.stem in only:
            spec = importlib.util.spec_from_file_location(f"alg_{f.stem}", f)
            mod = importlib.util.module_from_spec(spec)
            spec.loader.exec_module(mod)
            CASES[f.stem] = mod.compute
    unchecked = [k for k in MODULES if k not in CASES and (ROOT / MODULES[k]).exists()]
    if not only and unchecked:
        bad.append(f"no checks for: {', '.join(unchecked)}")
    for key, compute in CASES.items():
        if only and key not in only:
            continue
        mine = compute()
        theirs = published(key)

        missing = sorted(set(mine) - set(theirs))
        extra = sorted(set(theirs) - set(mine))
        for pid in missing:
            bad.append(f"{key}: `{pid}` is computed here but published nowhere — id renamed?")
        for pid in extra:
            bad.append(f"{key}: `{pid}` is published with no independent check in this file")

        for pid in sorted(set(mine) & set(theirs)):
            want = mine[pid]
            try:
                got = parse(theirs[pid])
            except Exception as e:                      # noqa: BLE001 — report, don't crash
                bad.append(f"{key}/{pid}: published answer will not parse: {e}")
                continue
            if len(got) != len(want):
                bad.append(f"{key}/{pid}: published {len(got)} part(s), computed {len(want)}")
                continue
            for i, (g, wnt, d) in enumerate(zip(got, want, places(theirs[pid])), 1):
                n += 1
                if d is not None:
                    # rounded: within half a unit of the last printed place, and not looser
                    off = abs(float(sp.N(g - wnt, 30)))
                    if off > 0.5 * 10 ** -d + 1e-12:
                        bad.append(f"{key}/{pid} part {i}: page says {g}, this script computes "
                                   f"{float(sp.N(wnt, 15)):.{d + 3}f}")
                    elif loud:
                        print(f"  ok  {key}/{pid} part {i}: {g}  (to {d} places)")
                    continue
                if sp.simplify(g - wnt) != 0:
                    bad.append(f"{key}/{pid} part {i}: page says {g}, this script computes {wnt}")
                elif loud:
                    print(f"  ok  {key}/{pid} part {i}: {g}")

    print(f"checked {n} published answer(s) across {len(only or CASES)} page(s)")
    if not bad:
        print("clean — every published answer matches an independent computation.")
        return 0
    for line in bad:
        print("  " + line)
    print(f"\n{len(bad)} problem(s).")
    return 1


if __name__ == "__main__":
    raise SystemExit(main(sys.argv[1:]))
