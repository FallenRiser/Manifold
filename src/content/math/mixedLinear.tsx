import { M, MathBlock } from "@/components/Math";
import { opts } from "@/components/opts";
import type { Problem } from "@/components/Practice";

// Mixed set for math-foundations/mixed-linear-algebra-and-calculus: matrices, limits, derivatives and extremes, in no order, and
// some that need two of them at once. Recomputed in scripts/alg_cases/mixlin.py.
const r = String.raw;
const mf = (slug: string, label: string) => ({ href: `/learn/math-foundations/${slug}`, label });

export const MIXED_LINEAR: Problem[] = [
  {
    id: "xl-1", band: 1, from: mf("rank-and-systems", "When Ax = b has a solution"),
    statement: <><M>A</M> has 4 rows and 6 columns, and <M>{r`A\mathbf x = \mathbf b`}</M> can be solved for <em>every</em> <M>{r`\mathbf b`}</M>. What is the rank of <M>A</M>? And what is the dimension of the set of solutions of <M>{r`A\mathbf x = \mathbf 0`}</M>?</>,
    answer: r`4,\ \ 2`, verify: "4, 2",
    solution: (
      <>
        <p>The columns must reach every vector with 4 entries, so the rank is 4. Six unknowns minus 4 pivots leave 2 free ones.</p>
        <p><strong>Check:</strong> the other way round, with 6 rows and 4 columns, it couldn&rsquo;t happen. Four columns never fill a space of dimension 6.</p>
      </>
    ),
  },
  {
    id: "xl-2", band: 2, from: mf("maxima-and-minima", "Maxima and minima"),
    statement: <>For how many whole numbers <M>k</M> does <M>{r`x^3 - 3x^2 + k = 0`}</M> have three different real solutions? And how many different real solutions are there for <M>{r`k = 4`}</M>?</>,
    answer: r`3,\ \ 2`, verify: "3, 2",
    solution: (
      <>
        <p>The derivative <M>{r`3x^2 - 6x = 3x(x - 2)`}</M> is 0 at 0 and at 2. So there&rsquo;s a local maximum at 0 with the value <M>k</M>, and a local minimum at 2 with the value <M>{r`k - 4`}</M>.</p>
        <p>Three crossings need the maximum above 0 and the minimum below: <M>{r`0 < k < 4`}</M>. That&rsquo;s 1, 2 and 3. For <M>{r`k = 4`}</M> the curve only touches the axis at 2, and crosses it once more on the left.</p>
        <p><strong>Check:</strong> <M>{r`x^3 - 3x^2 + 4 = (x - 2)^2(x + 1)`}</M>.</p>
      </>
    ),
  },
  {
    id: "xl-3", band: 2, from: mf("eigenvectors", "Eigenvalues and eigenvectors"),
    statement: <>A 2 by 2 matrix <M>A</M> has trace 5 and determinant 6. Find <M>{r`\det(A^2 + I)`}</M> and the trace of <M>{r`A^{-1}`}</M>.</>,
    answer: r`50,\ \ \tfrac56`, verify: "50, 5/6",
    solution: (
      <>
        <p>The eigenvalues solve <M>{r`\lambda^2 - 5\lambda + 6 = 0`}</M>, so they&rsquo;re 2 and 3. Those of <M>{r`A^2 + I`}</M> are <M>{r`4 + 1`}</M> and <M>{r`9 + 1`}</M>, and those of <M>{r`A^{-1}`}</M> are <M>{r`\tfrac12`}</M> and <M>{r`\tfrac13`}</M>.</p>
        <MathBlock>{r`\det(A^2 + I) = 5 \cdot 10 = 50, \qquad \operatorname{tr}A^{-1} = \tfrac12 + \tfrac13 = \tfrac56.`}</MathBlock>
        <p><strong>Check:</strong> for 2 by 2 matrices, the trace of the inverse is always trace divided by determinant.</p>
      </>
    ),
  },
  {
    id: "xl-4", band: 2, many: true, from: mf("limits", "Limits"),
    statement: <>Which of these go to 0 as <M>{r`x \to \infty`}</M>?</>,
    options: opts(<M>{r`\dfrac{\ln x}{\sqrt x}`}</M>, <M>{r`\left(1 + \tfrac1x\right)^x - e`}</M>, <M>{r`\sqrt{x^2 + x} - x`}</M>, <M>{r`x\sin\tfrac1x`}</M>),
    verify: "A, B",
    solution: (
      <>
        <p>A: every power of <M>x</M> beats the logarithm. B: that&rsquo;s how <M>e</M> is defined.</p>
        <p><strong>C</strong> goes to <M>{r`\tfrac12`}</M>: multiply and divide by the sum, and get <M>{r`\tfrac{x}{\sqrt{x^2 + x} + x}`}</M>. <strong>D</strong> goes to 1. With <M>{r`u = \tfrac1x`}</M> it&rsquo;s <M>{r`\tfrac{\sin u}{u}`}</M>.</p>
        <p><strong>Check:</strong> put <M>{r`x = 10^4`}</M> into a calculator: about 0.09, −0.0001, 0.5 and 1.</p>
      </>
    ),
  },
  {
    id: "xl-5", band: 2, from: mf("projections", "Projections and idempotent matrices"),
    statement: <>Which point of the plane spanned by <M>{r`(1, 0, 1)`}</M> and <M>{r`(0, 1, 1)`}</M> is closest to <M>{r`(3, 1, 2)`}</M>?</>,
    answer: r`\left(\tfrac73,\ \tfrac13,\ \tfrac83\right)`, verify: "7/3, 1/3, 8/3",
    solution: (
      <>
        <p>All points of the plane satisfy <M>{r`x + y - z = 0`}</M>, so <M>{r`\mathbf n = (1, 1, -1)`}</M> is perpendicular to it. Take away the part along <M>{r`\mathbf n`}</M>:</p>
        <MathBlock>{r`(3, 1, 2) - \frac{3 + 1 - 2}{3}(1, 1, -1) = \left(\tfrac73, \tfrac13, \tfrac83\right).`}</MathBlock>
        <p><strong>Check:</strong> <M>{r`\tfrac73 + \tfrac13 = \tfrac83`}</M>, so it lies in the plane. With one normal vector you save the two equations for the two directions.</p>
      </>
    ),
  },
  {
    id: "xl-6", band: 1, from: mf("functions-and-growth", "Functions: shape, inverse and growth"),
    statement: <><M>{r`f(x) = \dfrac{3x + 1}{x - 2}`}</M>. Find <M>{r`f^{-1}(4)`}</M>. Which value does <M>f</M> never take?</>,
    answer: r`9,\ \ 3`, verify: "9, 3",
    solution: (
      <>
        <p><M>{r`3x + 1 = 4x - 8`}</M> gives <M>{r`x = 9`}</M>. For a value <M>y</M> in general, <M>{r`3x + 1 = y(x - 2)`}</M> gives <M>{r`x = \tfrac{2y + 1}{y - 3}`}</M>. That works for every <M>y</M> but 3.</p>
        <p><strong>Check:</strong> <M>{r`f(9) = \tfrac{28}{7} = 4`}</M>. And 3 is the limit for large <M>x</M>: the function comes close and never arrives.</p>
      </>
    ),
  },
  {
    id: "xl-7", band: 1, many: true, from: mf("determinants", "Determinants"),
    statement: <><M>A</M> is a 3 by 3 matrix with real entries and determinant 2. Which are true?</>,
    options: opts(<M>{r`\det(2A) = 4`}</M>, <M>{r`\det(A^\top A) = 4`}</M>, <><M>{r`A\mathbf x = \mathbf 0`}</M> has only one solution.</>, <><M>A</M> has at least one real eigenvalue.</>),
    verify: "B, C, D",
    solution: (
      <>
        <p>B: <M>{r`2 \cdot 2`}</M>, because the transpose has the same determinant. C: the determinant isn&rsquo;t 0. D: the characteristic polynomial has degree 3, and a polynomial of odd degree crosses 0 somewhere.</p>
        <p><strong>A</strong>: all three rows are doubled, so it&rsquo;s <M>{r`2^3 \cdot 2 = 16`}</M>.</p>
        <p><strong>Check:</strong> for a 2 by 2 matrix, D would be wrong. A turn by 90° has no real eigenvalue.</p>
      </>
    ),
  },
  {
    id: "xl-8", band: 2, from: mf("taylor-series", "Series and Taylor expansion"),
    statement: <><M>{r`f(x) = x^2\sin x`}</M>. Find the third and the fifth derivative at 0.</>,
    answer: r`6,\ \ -20`, verify: "6, -20",
    solution: (
      <>
        <MathBlock>{r`x^2\sin x = x^2\left(x - \frac{x^3}{6} + \cdots\right) = x^3 - \frac{x^5}{6} + \cdots`}</MathBlock>
        <p>The number in front of <M>{r`x^n`}</M> is <M>{r`f^{(n)}(0)/n!`}</M>. So <M>{r`f'''(0) = 3! = 6`}</M>, and <M>{r`f^{(5)}(0) = -\tfrac{120}{6} = -20`}</M>.</p>
        <p><strong>Check:</strong> the fourth derivative at 0 is 0, because the function is odd. Differentiating five times by hand gives the same, with a lot more ink.</p>
      </>
    ),
  },
  {
    id: "xl-9", band: 2, from: mf("basis-and-dimension", "Basis and dimension"),
    statement: <>What is the dimension of the space of all 2 by 2 matrices that commute with <M>{r`\begin{pmatrix}1&1\\0&1\end{pmatrix}`}</M>? And of the space of upper triangular 3 by 3 matrices with trace 0?</>,
    answer: r`2,\ \ 5`, verify: "2, 5",
    solution: (
      <>
        <p>Write the matrix as <M>{r`I + N`}</M> with <M>{r`N = \begin{pmatrix}0&1\\0&0\end{pmatrix}`}</M>. Everything commutes with <M>I</M>, so only <M>{r`XN = NX`}</M> counts:</p>
        <MathBlock>{r`\begin{pmatrix}0&a\\0&c\end{pmatrix} = \begin{pmatrix}c&d\\0&0\end{pmatrix} \quad\Rightarrow\quad c = 0,\ a = d.`}</MathBlock>
        <p>Two entries stay free, <M>a</M> and <M>b</M>. The triangular matrices have 6 free entries, and one condition takes one away: 5.</p>
        <p><strong>Check:</strong> <M>I</M> and <M>N</M> both commute with the matrix, and they&rsquo;re a basis of the first space.</p>
      </>
    ),
  },
  {
    id: "xl-10", band: 2, from: mf("optimising-on-an-interval", "Optimising over an interval"),
    statement: <>Find the smallest and the largest value of <M>{r`|x^2 - 4| + x`}</M> on −3 to 3, ends included.</>,
    answer: r`-2,\ \ 8`, verify: "-2, 8",
    solution: (
      <>
        <p>Between −2 and 2 it&rsquo;s <M>{r`4 - x^2 + x`}</M>, with a peak at <M>{r`\tfrac12`}</M>. Outside it&rsquo;s <M>{r`x^2 - 4 + x`}</M>, whose derivative is 0 at <M>{r`-\tfrac12`}</M>, which isn&rsquo;t outside. So the candidates are the peak, the two corners and the two ends:</p>
        <MathBlock>{r`\begin{array}{c|ccccc} x & -3 & -2 & \tfrac12 & 2 & 3 \\ \hline \text{value} & 2 & -2 & 4.25 & 2 & 8 \end{array}`}</MathBlock>
        <p><strong>Check:</strong> the smallest value is at a corner, where there&rsquo;s no derivative at all. If you only look for zeros of the derivative, you miss both answers.</p>
      </>
    ),
  },
  {
    id: "xl-11", band: 1, from: mf("lu-decomposition", "LU decomposition"),
    statement: <>Elimination without row swaps turns a 3 by 3 matrix into a triangular one with the pivots 2, 3 and 5. Then somebody doubles the <em>last row</em> of the original matrix. What are its determinant and its last pivot now?</>,
    answer: r`60,\ \ 10`, verify: "60, 10",
    solution: (
      <>
        <p>The determinant was <M>{r`2 \cdot 3 \cdot 5 = 30`}</M>, and doubling one row doubles it. The first two rows are the same as before, so the first two pivots are 2 and 3 again. The last one must be <M>{r`60 / 6 = 10`}</M>.</p>
        <p><strong>Check:</strong> in <M>L</M>, the numbers of the last row double as well, and in <M>U</M> only the last pivot changes.</p>
      </>
    ),
  },
  {
    id: "xl-12", band: 2, from: mf("determinants", "Determinants"),
    statement: <>The determinant of <M>{r`\begin{pmatrix}x&1&1\\1&x&1\\1&1&x\end{pmatrix}`}</M> is a function of <M>x</M>. Where does it have its local maximum, and what is its value there?</>,
    answer: r`-1,\ \ 4`, verify: "-1, 4",
    solution: (
      <>
        <MathBlock>{r`d(x) = x(x^2 - 1) - (x - 1) + (1 - x) = x^3 - 3x + 2, \qquad d'(x) = 3x^2 - 3.`}</MathBlock>
        <p>The derivative is 0 at −1 and 1. The second derivative <M>{r`6x`}</M> is negative at −1, so that&rsquo;s the maximum: <M>{r`-1 + 3 + 2 = 4`}</M>.</p>
        <p><strong>Check:</strong> at the minimum, <M>{r`x = 1`}</M>, all rows are the same, and the determinant is 0. And <M>{r`d(x) = (x - 1)^2(x + 2)`}</M> shows both.</p>
      </>
    ),
  },
  {
    id: "xl-13", band: 2, many: true, from: mf("four-subspaces", "Rank, nullity and the four subspaces"),
    statement: <>For a matrix <M>A</M> with real entries and <em>one</em> particular <M>{r`\mathbf b`}</M>, the system <M>{r`A\mathbf x = \mathbf b`}</M> has exactly one solution. Which must be true?</>,
    options: opts(<>The columns of <M>A</M> are independent.</>, <><M>{r`A^\top A`}</M> has an inverse.</>, <><M>{r`A\mathbf x = \mathbf c`}</M> has a solution for every <M>{r`\mathbf c`}</M>.</>, <><M>A</M> has at least as many rows as columns.</>),
    verify: "A, B, D",
    solution: (
      <>
        <p>If something other than <M>{r`\mathbf 0`}</M> were in the null space, you could add it to the solution and get a second one. So the null space is trivial, which is A. Then B, because <M>{r`A^\top A`}</M> has the same null space and is square. And D, because there can&rsquo;t be more independent columns than entries in a column.</p>
        <p><strong>C</strong>: take one column <M>{r`(1, 0)`}</M>. It reaches <M>{r`(3, 0)`}</M> in one way and <M>{r`(0, 1)`}</M> in none.</p>
        <p><strong>Check:</strong> uniqueness is about the null space, existence about the column space. A single <M>{r`\mathbf b`}</M> tells you everything about the first, and little about the second.</p>
      </>
    ),
  },
  {
    id: "xl-14", band: 2, from: mf("diagonalisation", "Diagonalising a matrix"),
    statement: <><M>{r`A = \begin{pmatrix}2&1\\0&3\end{pmatrix}`}</M>. What is the upper right entry of <M>{r`A^5`}</M>? And what is the smallest <M>n</M> for which the upper right entry of <M>{r`A^n`}</M> is above 1,000?</>,
    answer: r`211,\ \ 7`, verify: "211, 7",
    solution: (
      <>
        <p>The eigenvalues are 2 and 3, so the entry has the form <M>{r`a \cdot 2^n + b \cdot 3^n`}</M>. It&rsquo;s 0 for <M>{r`n = 0`}</M> and 1 for <M>{r`n = 1`}</M>, which gives <M>{r`3^n - 2^n`}</M>.</p>
        <MathBlock>{r`3^5 - 2^5 = 211, \qquad 3^6 - 2^6 = 665, \qquad 3^7 - 2^7 = 2059.`}</MathBlock>
        <p><strong>Check:</strong> <M>{r`A^2`}</M> by hand has <M>{r`2 \cdot 1 + 1 \cdot 3 = 5`}</M> there, and <M>{r`9 - 4 = 5`}</M>.</p>
      </>
    ),
  },
  {
    id: "xl-15", band: 2, from: mf("continuity-and-differentiability", "Continuity and differentiability"),
    statement: <>For which <M>k</M> is <M>{r`f(x) = |x - 1|\,(x^2 + kx - 6)`}</M> differentiable at 1? And what is <M>{r`f'(1)`}</M> then?</>,
    answer: r`5,\ \ 0`, verify: "5, 0",
    solution: (
      <>
        <p><M>{r`f(1) = 0`}</M>, so the slope from the right is the value of the bracket at 1, and from the left it&rsquo;s the opposite: <M>{r`k - 5`}</M> and <M>{r`-(k - 5)`}</M>. They agree only if both are 0.</p>
        <p><strong>Check:</strong> for <M>{r`k = 5`}</M> the bracket is <M>{r`(x - 1)(x + 6)`}</M>. So <M>f</M> has the factor <M>{r`|x - 1|(x - 1)`}</M>, and the corner is smoothed away.</p>
      </>
    ),
  },
  {
    id: "xl-16", band: 3, from: mf("partitioned-matrices", "Partitioned matrices"),
    statement: <><M>A</M> is a 2 by 2 matrix with the singular values <M>{r`\tfrac12`}</M> and 3, and <M>{r`M = \begin{pmatrix}I&A\\A^\top&I\end{pmatrix}`}</M>. Find the smallest and the largest eigenvalue of <M>M</M>, and its determinant.</>,
    hints: [<span key="1">What does <M>M</M> do to a vector made of <M>{r`\mathbf u`}</M> above and <M>{r`\mathbf v`}</M> below, if <M>{r`A\mathbf v = \sigma\mathbf u`}</M> and <M>{r`A^\top\mathbf u = \sigma\mathbf v`}</M>?</span>, <span key="2">Try <M>{r`-\mathbf v`}</M> below as well. Each singular value gives two eigenvalues.</span>],
    answer: r`-2,\ \ 4,\ \ -6`, verify: "-2, 4, -6",
    technique: "stack the singular vectors",
    solution: (
      <>
        <MathBlock>{r`M\begin{pmatrix}\mathbf u\\\pm\mathbf v\end{pmatrix} = \begin{pmatrix}\mathbf u \pm \sigma\mathbf u\\\sigma\mathbf v \pm \mathbf v\end{pmatrix} = (1 \pm \sigma)\begin{pmatrix}\mathbf u\\\pm\mathbf v\end{pmatrix}.`}</MathBlock>
        <p>So the four eigenvalues are <M>{r`1 \pm 3`}</M> and <M>{r`1 \pm \tfrac12`}</M>: −2, 0.5, 1.5 and 4. Their product is −6.</p>
        <p><strong>Check:</strong> the trace is <M>{r`-2 + 0.5 + 1.5 + 4 = 4`}</M>, as it must be. And with blocks, <M>{r`\det M = \det(I - A^\top A) = (1 - \tfrac14)(1 - 9) = -6`}</M>.</p>
      </>
    ),
  },
  {
    id: "xl-17", band: 2, from: mf("derivatives", "Derivatives: the rate of change"),
    statement: <>The tangent to <M>{r`y = x^3`}</M> at <M>{r`x = 2`}</M> meets the curve at one more point. Give its <M>x</M> and its <M>y</M>.</>,
    answer: r`-4,\ \ -64`, verify: "-4, -64",
    solution: (
      <>
        <p>The slope is <M>{r`3 \cdot 2^2 = 12`}</M>, so the tangent is <M>{r`y = 12x - 16`}</M>. Now solve <M>{r`x^3 - 12x + 16 = 0`}</M>. You know that 2 is a <em>double</em> solution, because the line touches there:</p>
        <MathBlock>{r`x^3 - 12x + 16 = (x - 2)^2(x + 4).`}</MathBlock>
        <p><strong>Check:</strong> the three solutions add up to 0, because there&rsquo;s no <M>{r`x^2`}</M>. So 2, 2 and −4. On the line, <M>{r`12 \cdot (-4) - 16 = -64`}</M>.</p>
      </>
    ),
  },
  {
    id: "xl-18", band: 2, from: mf("svd", "The singular value decomposition"),
    statement: <>A symmetric 2 by 2 matrix has the singular values 6 and 2. Its trace is positive and its determinant is negative. Find its eigenvalues, the larger one first.</>,
    answer: r`6,\ \ -2`, verify: "6, -2",
    solution: (
      <>
        <p>For a symmetric matrix, the singular values are the sizes of the eigenvalues. So they&rsquo;re <M>{r`\pm6`}</M> and <M>{r`\pm2`}</M>. The negative determinant asks for two different signs, and the positive trace for the plus in front of the 6.</p>
        <p><strong>Check:</strong> trace 4, determinant −12. A minus in an eigenvalue is a flip, and the singular values don&rsquo;t see it.</p>
      </>
    ),
  },
  {
    id: "xl-19", band: 2, from: mf("gaussian-elimination", "Gaussian elimination"),
    statement: <>The parabola <M>{r`y = a + bx + cx^2`}</M> goes through <M>{r`(1, 4)`}</M>, <M>{r`(2, 3)`}</M> and <M>{r`(3, 6)`}</M>. Find <M>a</M>, <M>b</M> and <M>c</M>, and the <M>x</M> where it&rsquo;s lowest.</>,
    answer: r`9,\ \ -7,\ \ 2,\ \ \tfrac74`, verify: "9, -7, 2, 7/4",
    solution: (
      <>
        <p>Take each equation from the next, and then the same again:</p>
        <MathBlock>{r`\begin{aligned} a + b + c &= 4 \\ a + 2b + 4c &= 3 \\ a + 3b + 9c &= 6 \end{aligned} \quad\to\quad \begin{aligned} b + 3c &= -1 \\ b + 5c &= 3 \end{aligned} \quad\to\quad 2c = 4.`}</MathBlock>
        <p>So <M>{r`c = 2`}</M>, <M>{r`b = -7`}</M>, <M>{r`a = 9`}</M>. The derivative <M>{r`-7 + 4x`}</M> is 0 at <M>{r`\tfrac74`}</M>.</p>
        <p><strong>Check:</strong> at 3 it gives <M>{r`9 - 21 + 18 = 6`}</M>. And the lowest point lies near 2, where the smallest of the three values is.</p>
      </>
    ),
  },
  {
    id: "xl-20", band: 3, many: true, from: mf("orthogonal-matrices", "Orthogonal matrices and rotations"),
    statement: <><M>Q</M> is an orthogonal 3 by 3 matrix with real entries and determinant −1. Which must be true?</>,
    hints: [<span key="1">A real eigenvalue of an orthogonal matrix can only be 1 or −1, and complex ones come in pairs with product 1.</span>, <span key="2">So the eigenvalues are −1 and a pair <M>{r`\cos\theta \pm i\sin\theta`}</M>. What is the trace then?</span>],
    options: opts(<>−1 is an eigenvalue of <M>Q</M>.</>, <><M>Q</M> flips space in some plane, and does nothing else.</>, <><M>{r`Q^2`}</M> is a rotation.</>, <>The trace of <M>Q</M> lies between −3 and 1.</>),
    verify: "A, C, D",
    technique: "list the possible eigenvalues first",
    solution: (
      <>
        <p>The product of the three eigenvalues is −1. A complex pair, or 1 and 1, or −1 and −1, all have product 1, so −1 is left over: A. The trace is <M>{r`-1 + 2\cos\theta`}</M>, which is D. And <M>{r`Q^2`}</M> is orthogonal with determinant 1: C.</p>
        <p><strong>B</strong>: <M>{r`-I`}</M> is a counterexample. It turns every vector round, while a plain flip leaves a whole plane of vectors alone. In general, there&rsquo;s a flip and also a turn round the axis.</p>
        <p><strong>Check:</strong> a plain flip has <M>{r`\theta = 0`}</M> and trace 1. For <M>{r`-I`}</M> the trace is −3. Those are the two ends of D.</p>
      </>
    ),
  },
  {
    id: "xl-21", band: 2, from: mf("spd-matrices", "Quadratic forms"),
    statement: <>For how many whole numbers <M>k</M> is <M>{r`x^2 + kxy + 4y^2`}</M> positive at every point except <M>{r`(0, 0)`}</M>? And for the largest of these <M>k</M>, what is the determinant of the symmetric matrix?</>,
    answer: r`7,\ \ \tfrac74`, verify: "7, 7/4",
    solution: (
      <>
        <p>The matrix is <M>{r`\begin{pmatrix}1&k/2\\k/2&4\end{pmatrix}`}</M>. The first entry is positive, so you need a positive determinant: <M>{r`4 - \tfrac{k^2}4 > 0`}</M>, or <M>{r`k^2 < 16`}</M>. That&rsquo;s −3 to 3, seven numbers.</p>
        <p>For <M>{r`k = 3`}</M>: <M>{r`4 - \tfrac94 = \tfrac74`}</M>.</p>
        <p><strong>Check:</strong> at <M>{r`k = 4`}</M> the form is <M>{r`(x + 2y)^2`}</M>, and that&rsquo;s 0 on a whole line. So 4 is just out.</p>
      </>
    ),
  },
  {
    id: "xl-22", band: 2, many: true, from: mf("diagonalisation", "Diagonalising a matrix"),
    statement: <><M>A</M> is a real symmetric 3 by 3 matrix with trace 0, and it isn&rsquo;t the zero matrix. Which must be true?</>,
    options: opts(<>It has a positive and a negative eigenvalue.</>, <M>{r`\det A = 0`}</M>, <><M>{r`A^2`}</M> has a positive trace.</>, <>There&rsquo;s a vector <M>{r`\mathbf x \ne \mathbf 0`}</M> with <M>{r`\mathbf x^\top A\mathbf x = 0`}</M>.</>),
    verify: "A, C, D",
    solution: (
      <>
        <p>The three eigenvalues are real and add up to 0. They aren&rsquo;t all 0, because a symmetric matrix with only zeros as eigenvalues is the zero matrix. So there&rsquo;s one of each sign: A. The trace of <M>{r`A^2`}</M> is the sum of their squares: C. D: the form is positive in one direction and negative in another, so on the way from one to the other it&rsquo;s 0.</p>
        <p><strong>B</strong>: 1, 1 and −2 have trace 0 and product −2.</p>
        <p><strong>Check:</strong> for D there&rsquo;s even an easy choice. With orthonormal eigenvectors, their sum gives <M>{r`\lambda_1 + \lambda_2 + \lambda_3 = 0`}</M>.</p>
      </>
    ),
  },
  {
    id: "xl-23", band: 3, from: mf("limits", "Limits"),
    statement: <>A sequence starts with <M>{r`x_0 = 0`}</M> and goes on with <M>{r`x_{n+1} = \sqrt{6 + x_n}`}</M>. What is its limit? And by which factor does the distance to the limit shrink with each step, in the long run?</>,
    hints: [<span key="1">If it has a limit <M>L</M>, then <M>L</M> doesn&rsquo;t change any more when you apply the rule.</span>, <span key="2">Close to <M>L</M>, the rule behaves like its tangent. A small distance is multiplied by the slope.</span>],
    answer: r`3,\ \ \tfrac16`, verify: "3, 1/6",
    technique: "fixed point for the limit, slope for the speed",
    solution: (
      <>
        <p><M>{r`L^2 = 6 + L`}</M> gives <M>{r`L = 3`}</M> or −2, and roots aren&rsquo;t negative. The sequence grows and stays below 3, so there is a limit.</p>
        <MathBlock>{r`f(x) = \sqrt{6 + x}, \qquad f'(3) = \frac1{2\sqrt9} = \frac16.`}</MathBlock>
        <p><strong>Check:</strong> the values are 0, 2.449, 2.907, 2.984, 2.997. The distances 0.551, 0.093, 0.016 and 0.003 shrink to about a sixth each time.</p>
      </>
    ),
  },
  {
    id: "xl-24", band: 2, from: mf("integrals", "Integrals you need for probability"),
    statement: <><M>{r`F(x) = \displaystyle\int_0^x (t^2 - 4)\,dt`}</M> for <M>{r`x \ge 0`}</M>. Where is <M>F</M> smallest, and what is its value there?</>,
    answer: r`2,\ \ -\tfrac{16}3`, verify: "2, -16/3",
    solution: (
      <>
        <p>You needn&rsquo;t integrate to find the place: <M>{r`F'(x) = x^2 - 4`}</M> is negative up to 2 and positive afterwards. Then</p>
        <MathBlock>{r`F(2) = \Big[\frac{t^3}3 - 4t\Big]_0^2 = \frac83 - 8 = -\frac{16}3.`}</MathBlock>
        <p><strong>Check:</strong> up to 2 the curve <M>{r`t^2 - 4`}</M> lies below the axis, so the area counts as negative. A triangle with the same corners would have the area 4, and the curve bulges a bit more.</p>
      </>
    ),
  },
  {
    id: "xl-25", band: 3, from: mf("matrix-multiplication", "Matrix algebra"),
    statement: <><M>{r`A^2 = 2A - I`}</M>. Then <M>{r`A^{10} = aA + bI`}</M>. Find <M>a</M> and <M>b</M>. If <M>A</M> is 3 by 3, what is its trace?</>,
    hints: [<span key="1">Bring everything to one side. Does it look like a square?</span>, <span key="2">Write <M>{r`A = I + N`}</M>. What is <M>{r`N^2`}</M>, and what is left of <M>{r`(I + N)^{10}`}</M>?</span>],
    answer: r`10,\ \ -9,\ \ 3`, verify: "10, -9, 3",
    technique: "split off the part whose square is 0",
    solution: (
      <>
        <p><M>{r`(A - I)^2 = 0`}</M>. So <M>{r`A = I + N`}</M> with <M>{r`N^2 = 0`}</M>, and in the binomial formula only two terms survive:</p>
        <MathBlock>{r`A^{10} = I + 10N = I + 10(A - I) = 10A - 9I.`}</MathBlock>
        <p>Every eigenvalue solves <M>{r`(\lambda - 1)^2 = 0`}</M>, so all three are 1, and the trace is 3.</p>
        <p><strong>Check:</strong> <M>{r`A = I`}</M> is allowed, and <M>{r`10 - 9 = 1`}</M>. But <M>{r`\begin{pmatrix}1&1\\0&1\end{pmatrix}`}</M> is too, and its tenth power has a 10 in the corner.</p>
      </>
    ),
  },
];
