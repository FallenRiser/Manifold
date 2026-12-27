# Math Foundations audit, 27 December 2026

All 61 pages, read from top to bottom, with their 652 problems. The question: **what stops a reader with only basic knowledge from understanding a page and then solving a question on it?**

**Where it stands now**

| Part | State |
|---|---|
| The 8 wrong statements (part 2) | Fixed, and two more pages that repeated them |
| Batch 1 (part 7) | Done: *Symbols and school maths* is new, *Derivatives* and *The chain rule* are rewritten with problems, a lab, quick checks and a fast route |
| Worked examples | **All 552 on the site** follow the new layout: where each equation comes from, one move per step, a part for each question |
| Code cells that were hard to read | Rewritten in maths, search and logic, databases, programming, and on the by-hand pages: 74 cells. **Not yet: 35 in statistics, 58 in the reinforcement learning tracks and capstones** |
| Planes | Two labs on the [vectors page](../src/app/learn/math-foundations/vectors/page.tsx): what two vectors reach, and the normal of a plane |
| Batches 2 to 6 | Open |

---

## 1. The short version

**What's good.** 37 pages have a lab, runnable code, four worked examples, a proof and 13 to 18 checked problems. The probability pages are the best of them. Leave their style alone.

**What isn't**

| | Gap | How big |
|---|---|---|
| 1 | Some statements are wrong | 8, on 8 pages (part 2) |
| 2 | Pages that are only a summary: about 300 words, no worked example, no problem | 21 pages. Three of them, the **chain rule**, the **dot product** and **matrices as transformations**, are needed all the time |
| 3 | Rules stated without a reason or an example, like the two you pasted | Most linear algebra pages |
| 4 | The first worked example comes too late | On *Eigenvalues* you read about 1,750 words and 7 ideas before it |
| 5 | The fast way to solve a question is hidden in the solutions | 32 of the 37 full pages have no part about it |
| 6 | Every page has about 17 problems, whether it teaches 3 ideas or 8 | *Determinants* has 8 ideas, 17 problems |
| 7 | Basic facts nobody states: the slopes of ln x, sin x and cos x, what Σ means | the whole track |

---

## 2. Wrong statements: fix these first

| Page | It says | What's true |
|---|---|---|
| Hoeffding's inequality | A test set of a few thousand points fixes the accuracy to within a percent or two "with overwhelming confidence" | By the page's own formula, 3,000 cases still allow an 18% chance of being off by 2 points. For 1 point the formula says nothing at all. That takes 18,445 cases, for 95% |
| Chernoff bounds | The bound is at most e^(−μδ²/3), with no condition | True only for δ up to about 1.8. Books say δ ≤ 1 |
| Azuma & McDiarmid | McDiarmid allows dependent inputs, and covers a trained model's gap directly | Its inputs must be independent. It covers the *worst* gap over all models, not one trained model |
| Convex functions | Convex losses "train reliably to a unique answer" | Every low point is equally low, but there can be many, or none. *Optimising over an interval* says so itself |
| Duality | Ridge with a limit and ridge with a penalty are a primal and its dual | They're two forms of the same problem. Neither is the other's dual |
| Cross-entropy & KL | Measured "in bits" | Only with log base 2. The formula doesn't name a base, and the training loss uses the natural log |
| Derivatives | "The four worth knowing cold", then five rows. "The next three pages", which aren't next | Fix with the rewrite in part 5 |
| Why the math | "Everything is interactive" | 17 pages have no lab |

---

## 3. Six patterns, and how to fix each

**1. Clipped rules.** "The union almost never is." "With p(1) = 2: not." You have to supply the end of the sentence, the reason and the example yourself.
*Fix:* every rule gets a whole sentence, a reason, and numbers. On the vectors page, two short lists became two tables and three full bullets.

**2. Examples at the end.** All four worked examples stand together after the last rule.
*Fix:* put a small example under each rule. Keep the four big ones at the end, where they mix ideas.

**3. The first solved case is inside a problem.** *Diagonalising a matrix* teaches recursions and similar matrices in a few lines. The first ones solved with numbers are in the solutions of problems.
*Fix:* anything a problem asks has been shown once on the page.

**4. Too many ideas on a page.** The rule is one. Four linear algebra pages have six to eight big ones.
*Fix:* split them (part 6).

**5. No fast route.** You learn the method, and then the trick only if you open the right solution.
*Fix:* a box before the problems, **"Fast route"**, with three parts: what you see and what to do, what to know by heart, and what usually goes wrong. The one-page summaries under *Revision* already hold many of these lines, and no maths page links to them.

**6. No question until the end.**
*Fix:* one or two quick questions after each idea, answered on the spot. Then at least three problems for every idea on the page.

---

## 4. Page by page: linear algebra

"Spell out" means a rule that needs its reason and an example.

| Page | Spell out | Fast route to add | Problems and labs to add |
|---|---|---|---|
| **Vectors, spaces, subspaces** | Done | Done: zero, then the equation, then an escape | Problems on U + V and on sets of functions. **Plane lab: done** |
| **Basis and dimension** | Getting a basis by elimination. Completing a set to a basis. The overlap of two real subspaces | More vectors than entries: dependent. Three vectors in space: determinant. Dimension = unknowns minus independent conditions | Find a basis of an overlap. Lab: one arrow, two grids |
| **Norms** (short) | What a norm must obey | (3, −4) has lengths 7, 5 and 4. Always: largest entry ≤ usual length ≤ sum of sizes | A full set |
| **Dot product** (short) | Used on the vectors page, two pages before it's taught | Perpendicular to (a, b): (−b, a). The largest value of 3x + 4y on the unit circle is 5, the length of (3, 4) | Full rewrite with a set |
| **Matrices as transformations** (short) | What isn't linear: a shift. How to write a matrix from where the axes go | Read the columns | Full rewrite with a set |
| **Matrix algebra** | Why xᵀAx = 0 for a skew matrix. The trace rule with different sizes | High power: rank one, I + N, or an equation for A. AB − BA has trace 0, so it's never I | Problems on tr(AB − BA) |
| **Gaussian elimination** | Write the row moves beside the arrows. Show what a tiny pivot does | Same shape in every equation: add them all. Neighbours alike: subtract them | Enough |
| **When Ax = b has a solution** | Least squares gets three lines. Show it with four points | Square with 0 on the right: other solutions exactly when det A = 0. With a letter: find where det A = 0, then look only there | Least squares. Lab: three planes in the glass box |
| **LU decomposition** | LDLᵀ and Cholesky have no example | Pivots are quotients of the corner determinants | Two on Cholesky |
| **Determinants** | Triangle area, one entry of the inverse, the three-diagonal pattern | Same row sums: add all rows into one. det(kA) = kⁿ det A. Check the last digit | Seven more. Split |
| **Four subspaces** | Fine, but dense | Nullity counts from the columns. AB = 0 means the ranks add to at most n | Four more |
| **Eigenvalues** | AB against BA. The eigenvalues of a skew matrix (0 or ±bi) aren't stated | Look in this order: triangular, equal row sums, rank one plus cI, trace and determinant. Only then the equation | Four more. Split |
| **Diagonalising** | Recursions, similar matrices, Cayley-Hamilton | Follow the vector, not the matrix. An equation for A lists the possible eigenvalues, and the trace counts them | Four more. Split |
| **Orthogonal matrices** | The axis of a turn. The mirror formula | Determinant first, then the angle. A point minus its mirror image is the normal | Lab: Gram-Schmidt, step by step |
| **Projections** | P + Q, P − Q and PQ have no numbers | Rank = trace. Work out any formula in P for 0 and 1 only. For a plane, take away the part along the normal | Four more |
| **Quadratic forms** | A negative definite 3 by 3 case. The second-derivative test on a real f(x, y) | 2 by 2: sign of the determinant, then the upper left entry. One negative diagonal entry rules out positive definite | Split |
| **Partitioned matrices** | Two blocks twice, and det(I + AB), with numbers | Zeros: split. Same two blocks twice: A + B and A − B. Rank one: 1 + vᵀu | Enough |
| **Singular values** | The condition number with numbers | Perpendicular columns: their lengths. 2 by 2: the product is \|det A\|, the squares add to the squares of the entries. Symmetric: \|λ\| | Four more |

## 5. Page by page: calculus, probability and the rest

| Page | Spell out | Fast route to add | Problems and labs to add |
|---|---|---|---|
| **Functions** | Moving and stretching a graph has a table, and no example or problem | Range: solve for x. \|x − a\| is a distance. Can't solve it: count crossings | Lab: move and stretch. Three problems |
| **Limits** | A number over 0 can go up on one side and down on the other | A fixed order: put it in, cancel, standard limits, biggest term, L'Hôpital, series | Seven more |
| **Derivatives** | **ln x, sin x, cos x and aˣ are missing.** The product and quotient rules have no worked example. The oldest style on the track | Rewrite before you differentiate: roots as powers, products as logs | Rewrite, with ten quick drills |
| **Chain rule** (short) | **259 words, no example, no problem.** And *Continuity* uses it six pages before it's taught | Outside slope times inside slope. Name the inside u | Full rewrite. Move it next to *Derivatives*. A lab for it exists in the backpropagation track |
| **Continuity** | Three theorems in three lines. A picture for each. xˣ and the slope of an inverse are first solved in a problem | Seam: value first, then slope | Lab: slide a tangent until it matches the average slope |
| **Taylor** | A series around a point other than 0 | Coefficient times factorial = derivative. Expand as far as the bottom goes | Enough |
| **Maxima and minima** | Good | Factor the slope. Odd power: the sign changes. Even power: it doesn't | Lab: f, its slope and its bend, one above the other |
| **Optimising over an interval** | Good | List the candidates and compare. Two parts with a fixed product: equal at the minimum | Enough |
| **Integrals** | The slope of an area with a moving end is taught only in a problem | Odd: 0. Flip it. n!/aⁿ⁺¹ | Lab: slice a region both ways and read off the limits |
| **Counting** | Leaving gaps, and the round table, with numbers | Does swapping two change it? Can one repeat? | Three more |
| **Shares, subsets, overlaps** | Good | Pay the minimum first | Enough |
| **Events** | Three events, independent in pairs but not together: only in the code | "At least one": 1 minus none | Enough |
| **Bayes** | Good | Count 1,000 people, or multiply odds | Enough |
| **Random variables** | The smallest of several | Largest: "at most". Smallest: "at least" | Enough |
| **Expectation** | Good | Average of a count: add probabilities. A wait: one step ahead | Enough |
| **Binomial** | The spread without putting back is only "smaller". The formula: np(1 − p)(N − n)/(N − 1) | Both mean and variance given: divide them | One on that formula |
| **Poisson** | Good | Write λ for this window first. Next bar = this bar × λ/k | Enough |
| **Density** | "Let each block count with its area" has no example | One value: 0. For Y = g(X), go through the CDF | Lab: stretch a density through g |
| **Uniform and exponential** | The last of two waits: 1/a + 1/b − 1/(a + b) | Everything from the tail. First of several: add the rates | Enough |
| **Two variables** | Good | Draw the region. A zero cell, or a triangle: dependent | The slicing lab fits here too |
| **Conditional expectation** | Good | Ask what you'd need to know, and condition on that | Enough |
| **Covariance** | Splitting brackets, with numbers | Treat it like (a + b)². A total that can't vary gives the covariance | Enough |
| **Large numbers and the CLT** | Good | Mean, spread, distance in spreads, table | Enough |
| **The Gaussian** (short) | No example, though the covariance page needs it | Standardise first | Link the standard normal page. Its full lesson is in *Statistical inference* |
| **The two mixed sets** | Good. Their clue tables are the best fast routes on the site | | Link them from every page |

**Outside the syllabus, so after 14 February:** gradients, convexity, gradient descent, Lagrange multipliers, duality, subgradients, distributions, moment-generating functions, the four pages on concentration and the four on information theory. Only their wrong statements can't wait.

---

## 6. New pages and new labs

**A page to add: *Symbols and school maths*.** What Σ, ∈, ∪, ∩ and ⇒ say in words, powers and logs, completing the square, sine and cosine at 0°, 30°, 45°, 60° and 90°. The track promises to assume nothing, and then uses Σ from the third lesson on.

**Pages to split**

| Now | Becomes |
|---|---|
| Determinants | How to compute one · What it tells you |
| Eigenvalues and eigenvectors | Finding them · Reading them off |
| Diagonalising a matrix | Diagonalising · The long run and recursions · Equations a matrix obeys |
| Quadratic forms | The five landscapes · Testing for one |

**Labs, most useful first**

1. ~~Two vectors make a plane.~~ Done.
2. Three planes in the same box: one point, a line, or nothing in common.
3. Slice a region both ways, for double integrals and joint densities.
4. Move and stretch a graph.
5. One arrow in two coordinate grids.
6. Gram-Schmidt, step by step.
7. A function, its slope and its bend, stacked.
8. A tangent that slides until it matches the average slope.

---

## 7. The order I'd build it in

It follows your study calendar, so each part is ready before you reach it.

| Batch | What | You need it by |
|---|---|---|
| 1, **done** | The wrong statements. *Derivatives* and *Chain rule* rewritten. *Symbols and school maths* | 30 December, not 8 January: *Integrals* is on that day and needs both |
| 2 | The other calculus pages | 9 January |
| 3 | Linear algebra up to LU, with the dot product and matrices as transformations | 12 January |
| 4 | Determinants to singular values, with the splits | 15 January |
| 5 | Probability: the few gaps, and the fast routes | the mixed set on 10 January, or the repair days |
| 6 | The short pages outside the syllabus | after the exam |

Batches 1 to 4 need about 100 new problems: some 50 for the four short pages, and 50 where a page has fewer than three per idea.

---

## 8. What this audit doesn't cover

- I read every page's text, worked examples and questions. I skimmed the solutions, and relied on the checker for their answers.
- I didn't play with every lab again. They were all tried on 25 December.
- "Too short" and "too dense" are my judgement of what a beginner needs. Your own list of places where you got stuck is better evidence, so keep sending them.
