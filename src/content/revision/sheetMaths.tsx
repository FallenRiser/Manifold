import { M } from "@/components/Math";
import { opts } from "@/components/opts";
import type { Block } from "@/components/OnePage";
import { P } from "./pages";

// One page each for probability and statistics, linear algebra, and calculus. Formulas only stand here if a page on the
// route teaches them. Left: what a question looks like. Right: what to do.
const r = String.raw;

export const PROBABILITY_SHEET: Block[] = [
  {
    title: "Counting",
    lines: [
      { see: <>Order matters</>, know: <><M>{r`\tfrac{n!}{(n-k)!}`}</M> without repeats, <M>{r`n^k`}</M> with them. Round a table: <M>{r`(n-1)!`}</M></>, from: P.orders },
      { see: <>Letters that repeat</>, know: <><M>{r`\tfrac{n!}{a!\,b!\cdots}`}</M>, one factor for each repeated letter</>, from: P.orders },
      { see: <>Only who&rsquo;s chosen matters</>, know: <><M>{r`\binom nk = \tfrac{n!}{k!\,(n-k)!}`}</M></>, trap: <>&ldquo;at least one of each&rdquo; is all minus the ones that miss a kind.</>, from: P.orders },
      { see: <>Share <M>n</M> equal things among <M>k</M></>, know: <><M>{r`\binom{n+k-1}{k-1}`}</M>. If everyone gets at least one: <M>{r`\binom{n-1}{k-1}`}</M></>, from: P.shares },
      { see: <>Nobody in their own place</>, know: <>Derangements: 1, 2, 9, 44 for 2, 3, 4, 5 people. Close to <M>{r`n!/e`}</M></>, from: P.shares },
    ],
  },
  {
    title: "Events",
    lines: [
      { see: <>&ldquo;A or B&rdquo;, &ldquo;at least one&rdquo;</>, know: <><M>{r`P(A) + P(B) - P(A \cap B)`}</M>. Or 1 minus &ldquo;none&rdquo;</>, from: P.events },
      { see: <>&ldquo;given that&rdquo;</>, know: <><M>{r`P(A \mid B) = \tfrac{P(A \cap B)}{P(B)}`}</M>, and <M>{r`P(A \cap B) = P(B)\,P(A \mid B)`}</M></>, from: P.events },
      { see: <>Independent, or exclusive?</>, know: <>Independent: <M>{r`P(A \cap B) = P(A)P(B)`}</M>. Exclusive: <M>{r`P(A \cap B) = 0`}</M></>, trap: <>two events with a chance above 0 can&rsquo;t be both.</>, from: P.events },
      { see: <>You see the effect and want the cause</>, know: <>Bayes: prior times likelihood, divided by the sum over all causes. In odds: prior odds times <M>{r`\tfrac{P(E \mid H)}{P(E \mid \text{not } H)}`}</M></>, from: P.bayes },
    ],
  },
  {
    title: "Means and variances",
    lines: [
      { see: <>&ldquo;how many, on average?&rdquo;</>, know: <>Give each item a 0 or 1 and add the chances. Means add up even without independence</>, from: P.expect },
      { see: <>&ldquo;until it happens&rdquo;</>, know: <>One step, then ask again: <M>{r`E = 1 + \sum p_i E_i`}</M>. For a single success: <M>{r`\tfrac1p`}</M></>, from: P.expect },
      { see: <>Variance of anything</>, know: <><M>{r`E[X^2] - (E[X])^2`}</M>, and <M>{r`\operatorname{Var}(aX + b) = a^2 \operatorname{Var}(X)`}</M></>, from: P.cov },
      { see: <>Variance of a sum or difference</>, know: <><M>{r`\operatorname{Var}(X) + \operatorname{Var}(Y) \pm 2\operatorname{Cov}(X, Y)`}</M></>, trap: <>for a difference, the variances still add.</>, from: P.cov },
      { see: <>Covariance, correlation</>, know: <><M>{r`E[XY] - E[X]E[Y]`}</M>, divided by both standard deviations</>, trap: <>0 doesn&rsquo;t mean independent. Independent does mean 0.</>, from: P.cov },
      { see: <>A random number of random things</>, know: <><M>{r`E[Y] = E[E[Y \mid X]]`}</M> and <M>{r`\operatorname{Var}(Y) = E[\operatorname{Var}(Y \mid X)] + \operatorname{Var}(E[Y \mid X])`}</M></>, from: P.cond },
    ],
  },
  {
    title: "Densities",
    lines: [
      { see: <>A density with an unknown factor</>, know: <>The integral over everything is 1. The CDF is the area to the left, and its slope is the density</>, from: P.dens },
      { see: <><M>{r`Y = g(X)`}</M></>, know: <>Start with <M>{r`P(Y \le y)`}</M>, turn it into a statement about <M>X</M>, then differentiate</>, from: P.dens },
      { see: <>Two variables</>, know: <>Draw the region first. Integrate one out for the marginal. Conditional: <M>{r`\tfrac{f(x, y)}{f_X(x)}`}</M></>, trap: <>if the region isn&rsquo;t a rectangle, they&rsquo;re dependent.</>, from: P.joint },
      { see: <>Exponential waiting</>, know: <><M>{r`P(X > x) = e^{-\lambda x}`}</M>, no memory. The first of several: the rates add up, and <M>i</M> is first with <M>{r`\lambda_i / \sum \lambda`}</M></>, trap: <>the mean is <M>{r`1/\lambda`}</M>, not <M>λ</M>.</>, from: P.expo },
      { see: <>Poisson counts</>, know: <>Rescale the mean to the interval. Sums add their means. Stands in for a binomial with <M>{r`\lambda = np`}</M> when <M>n</M> is large and <M>p</M> small</>, from: P.poisson },
    ],
  },
  {
    title: "The distributions",
    table: {
      head: ["name", "chance or density", "mean", "variance"],
      rows: [
        opts("Binomial", <M>{r`\binom nk p^k (1-p)^{n-k}`}</M>, <M>{r`np`}</M>, <M>{r`np(1-p)`}</M>),
        opts("Geometric, from 1", <M>{r`(1-p)^{k-1}p`}</M>, <M>{r`\tfrac1p`}</M>, <M>{r`\tfrac{1-p}{p^2}`}</M>),
        opts("Poisson", <M>{r`e^{-\lambda}\lambda^k / k!`}</M>, <M>{r`\lambda`}</M>, <M>{r`\lambda`}</M>),
        opts("Uniform on 1 to n", <M>{r`\tfrac1n`}</M>, <M>{r`\tfrac{n+1}{2}`}</M>, <M>{r`\tfrac{n^2-1}{12}`}</M>),
        opts("Uniform from a to b", <M>{r`\tfrac1{b-a}`}</M>, <M>{r`\tfrac{a+b}{2}`}</M>, <M>{r`\tfrac{(b-a)^2}{12}`}</M>),
        opts("Exponential", <M>{r`\lambda e^{-\lambda x}`}</M>, <M>{r`\tfrac1\lambda`}</M>, <M>{r`\tfrac1{\lambda^2}`}</M>),
        opts("Chi-squared, k", <>sum of <M>k</M> squared <M>Z</M></>, <M>k</M>, <M>{r`2k`}</M>),
        opts("t, k", <><M>{r`Z / \sqrt{\chi^2_k / k}`}</M></>, "0", <M>{r`\tfrac{k}{k-2}`}</M>),
      ],
    },
  },
  {
    title: "From a sample",
    lines: [
      { see: <>Standard error of a mean</>, know: <><M>{r`\sigma / \sqrt n`}</M>. Of a share: <M>{r`\sqrt{p(1-p)/n}`}</M></>, trap: <>half the error needs four times the data.</>, from: P.bias },
      { see: <>Why <M>{r`n - 1`}</M>?</>, know: <>The sample mean sits closest to its own data. With <M>{r`n - 1`}</M>, <M>{r`s^2`}</M> is unbiased, and <M>{r`(n-1)s^2/\sigma^2`}</M> is chi-squared with <M>{r`n - 1`}</M></>, from: P.chi },
      { see: <>Sum or mean of many</>, know: <>Nearly normal: sum <M>{r`(n\mu,\ n\sigma^2)`}</M>, mean <M>{r`(\mu,\ \sigma^2/n)`}</M>. For whole numbers, move the border by ½</>, from: P.clt },
      { see: <>Normal, by heart</>, know: <>68%, 95% and 99.7% within 1, 2 and 3. Borders: 1.645, 1.96, 2.576 for 90%, 95%, 99% two-sided</>, from: P.normal },
      { see: <>Confidence interval</>, know: <><M>{r`\bar x \pm z\,\sigma/\sqrt n`}</M>, or <M>t</M> with <M>{r`n-1`}</M> and <M>s</M>. Needed size: <M>{r`n = (z\sigma/E)^2`}</M>, rounded up</>, trap: <>95% is about the method, not about this one interval.</>, from: P.ci },
      { see: <>p-value</>, know: <>How often a result this extreme would turn up if <M>{r`H_0`}</M> were true. Reject if it&rsquo;s at most <M>α</M>. Type I: a false alarm (<M>α</M>). Type II: a miss</>, from: P.test },
    ],
  },
  {
    title: "Which test?",
    table: {
      head: ["you have", "statistic", "degrees of freedom"],
      rows: [
        opts("one mean, σ known", <M>{r`\tfrac{\bar x - \mu_0}{\sigma / \sqrt n}`}</M>, "normal"),
        opts("one mean, σ unknown", <M>{r`\tfrac{\bar x - \mu_0}{s / \sqrt n}`}</M>, <M>{r`n - 1`}</M>),
        opts("pairs", <>the same, on the differences</>, <M>{r`n - 1`}</M>),
        opts("two means, equal spread", <M>{r`\tfrac{\bar x - \bar y}{s_p\sqrt{1/m + 1/n}}`}</M>, <M>{r`m + n - 2`}</M>),
        opts("one share", <M>{r`\tfrac{\hat p - p_0}{\sqrt{p_0(1-p_0)/n}}`}</M>, "normal"),
        opts("counts against a model", <M>{r`\sum \tfrac{(O - E)^2}{E}`}</M>, <>groups − 1 − estimated</>),
        opts("a table, independent?", <><M>{r`E = \tfrac{\text{row} \cdot \text{column}}{\text{all}}`}</M>, the same sum</>, <M>{r`(r-1)(c-1)`}</M>),
      ],
    },
  },
];

export const ALGEBRA_SHEET: Block[] = [
  {
    title: "Spaces",
    lines: [
      { see: <>Is it a subspace?</>, know: <>It holds <M>{r`\mathbf 0`}</M>, all sums and all multiples</>, trap: <>a line that misses the origin isn&rsquo;t one. A union rarely is.</>, from: P.space },
      { see: <>Independent?</>, know: <>Put them in a matrix: the rank has to equal their number. More than <M>n</M> vectors in <M>{r`\mathbb R^n`}</M> are always dependent</>, from: P.basis },
      { see: <>Dimension of a sum</>, know: <><M>{r`\dim U + \dim W - \dim(U \cap W)`}</M></>, from: P.space },
      { see: <>Symmetric, skew</>, know: <><M>{r`\tfrac{n(n+1)}{2}`}</M> and <M>{r`\tfrac{n(n-1)}{2}`}</M> free entries</>, from: P.basis },
    ],
  },
  {
    title: "Matrices and systems",
    lines: [
      { see: <>Product, turned round</>, know: <><M>{r`(AB)^\top = B^\top A^\top`}</M>, <M>{r`(AB)^{-1} = B^{-1}A^{-1}`}</M>, <M>{r`\operatorname{tr}(AB) = \operatorname{tr}(BA)`}</M></>, trap: <><M>{r`AB = 0`}</M> doesn&rsquo;t make one of them 0.</>, from: P.matrix },
      { see: <>2 by 2 inverse</>, know: <><M>{r`\tfrac{1}{ad - bc}\begin{pmatrix}d&-b\\-c&a\end{pmatrix}`}</M></>, from: P.matrix },
      { see: <>How many solutions?</>, know: <>None if <M>{r`\operatorname{rank}(A \mid \mathbf b) > \operatorname{rank} A`}</M>. Otherwise one if the rank is the number of unknowns, and infinitely many if it&rsquo;s less</>, from: P.systems },
      { see: <>All solutions</>, know: <>One solution plus the whole null space</>, from: P.systems },
      { see: <><M>{r`A = LU`}</M></>, know: <><M>L</M> holds the multipliers, <M>U</M> the echelon form. Solve <M>{r`L\mathbf y = \mathbf b`}</M>, then <M>{r`U\mathbf x = \mathbf y`}</M>. With swaps: <M>{r`PA = LU`}</M></>, from: P.lu },
      { see: <>What does it cost?</>, know: <>Elimination about <M>{r`n^3/3`}</M> multiplications, each further right side only <M>{r`n^2`}</M></>, from: P.elim },
    ],
  },
  {
    title: "Determinant and rank",
    lines: [
      { see: <>Determinant rules</>, know: <><M>{r`\det(AB) = \det A \det B`}</M>, <M>{r`\det(kA) = k^n \det A`}</M>, <M>{r`\det(\operatorname{adj} A) = (\det A)^{n-1}`}</M></>, trap: <><M>{r`\det(A + B)`}</M> has no rule.</>, from: P.det },
      { see: <>Row operations</>, know: <>Swap: sign changes. Factor: comes out. Adding a multiple: nothing. Triangular: multiply the diagonal</>, from: P.det },
      { see: <>Rank and nullity</>, know: <>They add up to the number of <em>columns</em>. <M>{r`\operatorname{rank}(AB) \le`}</M> either rank, and <M>{r`\operatorname{rank}(A^\top A) = \operatorname{rank} A`}</M></>, from: P.rank },
      { see: <><M>{r`AB = 0`}</M></>, know: <>The columns of <M>B</M> lie in the null space of <M>A</M>, so the two ranks add up to at most the inner size</>, from: P.rank },
      { see: <>What&rsquo;s perpendicular?</>, know: <>Null space and row space. The null space of <M>{r`A^\top`}</M> and the column space</>, from: P.rank },
      { see: <>Blocks</>, know: <>Triangular: <M>{r`\det A \det D`}</M>. If <M>A</M> has an inverse: <M>{r`\det A \cdot \det(D - CA^{-1}B)`}</M></>, from: P.blocks },
    ],
  },
  {
    title: "Eigenvalues",
    lines: [
      { see: <>2 by 2</>, know: <><M>{r`\lambda^2 - (\operatorname{tr} A)\lambda + \det A = 0`}</M></>, from: P.eigen },
      { see: <>Any size</>, know: <>Their sum is the trace, their product the determinant</>, from: P.eigen },
      { see: <>Powers, inverse, <M>{r`A + cI`}</M></>, know: <><M>{r`\lambda^k`}</M>, <M>{r`1/\lambda`}</M>, <M>{r`\lambda + c`}</M>, with the same eigenvectors. For any polynomial: <M>{r`p(\lambda)`}</M></>, from: P.eigen },
      { see: <>Read them off</>, know: <>Triangular: the diagonal. All row sums <M>s</M>: one is <M>s</M>. <M>{r`\mathbf u\mathbf v^\top`}</M>: <M>{r`\mathbf v^\top \mathbf u`}</M>, and zeros</>, from: P.eigen },
      { see: <>Diagonalise</>, know: <><M>{r`A = PDP^{-1}`}</M> needs <M>n</M> independent eigenvectors. Different eigenvalues are enough. Then <M>{r`A^k = PD^kP^{-1}`}</M></>, trap: <>a repeated eigenvalue <em>may</em> still work. Check its null space.</>, from: P.diag },
      { see: <>Symmetric</>, know: <>Real eigenvalues, perpendicular eigenvectors, <M>{r`A = Q\Lambda Q^\top`}</M>, always</>, from: P.diag },
      { see: <>An equation such as <M>{r`A^2 = A`}</M></>, know: <>Every eigenvalue satisfies it too. Solve for <M>I</M> to get the inverse</>, from: P.diag },
    ],
  },
  {
    title: "Special matrices",
    lines: [
      { see: <>Orthogonal, <M>{r`Q^\top Q = I`}</M></>, know: <>Keeps lengths and angles. <M>{r`\det = \pm1`}</M>, and every eigenvalue has size 1. A rotation in the plane has the trace <M>{r`2\cos\theta`}</M></>, from: P.ortho },
      { see: <>Projection, <M>{r`P^2 = P = P^\top`}</M></>, know: <>Onto <M>{r`\mathbf a`}</M>: <M>{r`\tfrac{\mathbf a\mathbf a^\top}{\mathbf a^\top\mathbf a}`}</M>. Onto columns: <M>{r`A(A^\top A)^{-1}A^\top`}</M>. Eigenvalues 0 and 1, trace = rank</>, from: P.proj },
      { see: <>Distance to a plane</>, know: <><M>{r`|\mathbf n \cdot \mathbf x - d| \,/\, \lVert\mathbf n\rVert`}</M></>, from: P.proj },
      { see: <>Positive definite?</>, know: <>All eigenvalues, all pivots or all leading minors above 0. Half of each mixed term goes to each side of the diagonal</>, from: P.quad },
      { see: <>Largest <M>{r`\mathbf x^\top A\mathbf x`}</M> with length 1</>, know: <>The largest eigenvalue, at its eigenvector (<M>A</M> symmetric)</>, from: P.quad },
      { see: <>Singular values</>, know: <>Square roots of the eigenvalues of <M>{r`A^\top A`}</M>. Their number above 0 is the rank, their product <M>{r`|\det A|`}</M> if <M>A</M> is square, their squares add up to all squared entries</>, trap: <>don&rsquo;t forget the root.</>, from: P.svd },
      { see: <>Best matrix of rank <M>k</M></>, know: <>Keep the <M>k</M> largest singular values. Condition number: <M>{r`\sigma_{\max}/\sigma_{\min}`}</M></>, from: P.svd },
    ],
  },
];

export const CALCULUS_SHEET: Block[] = [
  {
    title: "Functions and limits",
    lines: [
      { see: <>Even, odd</>, know: <><M>{r`f(-x) = f(x)`}</M>, <M>{r`f(-x) = -f(x)`}</M>. Odd times odd is even</>, from: P.func },
      { see: <>Inverse</>, know: <>Exists where <M>f</M> is one to one. Its slope: <M>{r`\tfrac{1}{f'(x)}`}</M> at the matching point</>, from: P.func },
      { see: <>Who wins at infinity?</>, know: <><M>{r`\ln x \ll x^k \ll a^x \ll x^x`}</M>, for <M>{r`k > 0`}</M> and <M>{r`a > 1`}</M></>, from: P.func },
      { see: <>Limits by heart, for <M>{r`x \to 0`}</M></>, know: <><M>{r`\tfrac{\sin x}{x} \to 1`}</M>, <M>{r`\tfrac{1 - \cos x}{x^2} \to \tfrac12`}</M>, <M>{r`\tfrac{e^x - 1}{x} \to 1`}</M>, <M>{r`\tfrac{\ln(1 + x)}{x} \to 1`}</M></>, from: P.limit },
      { see: <><M>{r`\left(1 + \tfrac an\right)^n`}</M>, or <M>{r`1^\infty`}</M></>, know: <><M>{r`e^a`}</M>. For any <M>{r`f^g`}</M> with <M>{r`f \to 1`}</M> and <M>{r`g \to \infty`}</M>: <M>{r`e^{\lim g(f - 1)}`}</M></>, from: P.limit },
      { see: <>L&rsquo;Hôpital</>, know: <>Differentiate top and bottom separately</>, trap: <>only for <M>{r`\tfrac00`}</M> and <M>{r`\tfrac\infty\infty`}</M>. Check before every round.</>, from: P.limit },
      { see: <>Roots, <M>{r`\infty - \infty`}</M></>, know: <>Multiply by the sum of the two, or put both over one denominator</>, from: P.limit },
    ],
  },
  {
    title: "Continuous, differentiable",
    lines: [
      { see: <>Pieces that have to fit</>, know: <>Continuous: left limit = right limit = value. Differentiable: the slopes agree <em>as well</em></>, trap: <>do continuity first. <M>{r`|x|`}</M> is continuous with a corner.</>, from: P.smooth },
      { see: <>Rules</>, know: <><M>{r`(uv)' = u'v + uv'`}</M>, <M>{r`\left(\tfrac uv\right)' = \tfrac{u'v - uv'}{v^2}`}</M>, <M>{r`f(g(x))' = f'(g(x))\,g'(x)`}</M></>, from: P.smooth },
      { see: <>&ldquo;There&rsquo;s a point where …&rdquo;</>, know: <>Change of sign: a root. <M>{r`f(a) = f(b)`}</M>: a slope 0. In general, some slope equals <M>{r`\tfrac{f(b) - f(a)}{b - a}`}</M>, if <M>f</M> is differentiable</>, from: P.smooth },
    ],
  },
  {
    title: "Series",
    lines: [
      { see: <>Geometric</>, know: <><M>{r`\sum_{k \ge 0} r^k = \tfrac{1}{1 - r}`}</M> and <M>{r`\sum_{k \ge 1} k r^{k-1} = \tfrac{1}{(1 - r)^2}`}</M>, for <M>{r`|r| < 1`}</M></>, from: P.taylor },
      { see: <><M>{r`e^x`}</M></>, know: <><M>{r`1 + x + \tfrac{x^2}{2!} + \tfrac{x^3}{3!} + \dots`}</M> everywhere</>, from: P.taylor },
      { see: <><M>{r`\sin x`}</M>, <M>{r`\cos x`}</M></>, know: <><M>{r`x - \tfrac{x^3}{3!} + \tfrac{x^5}{5!} - \dots`}</M>, <M>{r`1 - \tfrac{x^2}{2!} + \tfrac{x^4}{4!} - \dots`}</M> everywhere</>, from: P.taylor },
      { see: <><M>{r`\ln(1 + x)`}</M></>, know: <><M>{r`x - \tfrac{x^2}{2} + \tfrac{x^3}{3} - \dots`}</M> for <M>{r`-1 < x \le 1`}</M></>, from: P.taylor },
      { see: <>A high derivative at 0</>, know: <>Write down the series. The factor of <M>{r`x^k`}</M> times <M>{r`k!`}</M> is <M>{r`f^{(k)}(0)`}</M></>, from: P.taylor },
    ],
  },
  {
    title: "Largest and smallest",
    lines: [
      { see: <>Peaks and valleys</>, know: <>Where <M>{r`f' = 0`}</M> or doesn&rsquo;t exist. <M>{r`f'' > 0`}</M>: a minimum. <M>{r`f'' < 0`}</M>: a maximum</>, trap: <><M>{r`f'' = 0`}</M> decides nothing. Look at the sign of <M>{r`f'`}</M> on both sides.</>, from: P.peaks },
      { see: <>Inflection</>, know: <><M>{r`f''`}</M> changes its sign. Being 0 isn&rsquo;t enough</>, from: P.peaks },
      { see: <>On a closed interval</>, know: <>Compare the values at all critical points <em>and</em> at both ends. On an open one, there may be no largest value</>, from: P.interval },
      { see: <>Convex, <M>{r`f'' \ge 0`}</M></>, know: <>Every local minimum is the global one. The curve lies above its tangents and below its chords</>, from: P.interval },
      { see: <>How many roots?</>, know: <>Values at the peaks, the valleys and both far ends. Count the changes of sign</>, from: P.peaks },
      { see: <>One step</>, know: <>Newton for a root: <M>{r`x - \tfrac{f(x)}{f'(x)}`}</M>. Downhill: <M>{r`x - \eta f'(x)`}</M>, stable on <M>{r`\tfrac c2 x^2`}</M> for <M>{r`\eta < \tfrac2c`}</M></>, from: P.interval },
    ],
  },
  {
    title: "Integrals",
    lines: [
      { see: <>By parts</>, know: <><M>{r`\int uv' = uv - \int u'v`}</M>. Let <M>u</M> be what gets simpler</>, from: P.integ },
      { see: <>From <M>{r`-a`}</M> to <M>a</M></>, know: <>Odd parts vanish, even parts count twice</>, from: P.integ },
      { see: <>With <M>{r`e^{-ax}`}</M></>, know: <><M>{r`\int_0^\infty x^n e^{-ax}\,dx = \tfrac{n!}{a^{n+1}}`}</M></>, from: P.integ },
      { see: <>The bell curve</>, know: <><M>{r`\int_{-\infty}^{\infty} e^{-x^2/2}\,dx = \sqrt{2\pi}`}</M></>, from: P.integ },
      { see: <>Between two curves</>, know: <>Crossings first, then upper minus lower. Split where they change places</>, from: P.integ },
    ],
  },
];
