import { M, MathBlock } from "@/components/Math";
import { opts } from "@/components/opts";
import type { Problem } from "@/components/Practice";

// Practice set for math-foundations/svd. Recomputed in scripts/alg_cases/svd.py.
const r = String.raw;

export const SINGULAR_PROBLEMS: Problem[] = [
  {
    id: "sv-a1", band: 1,
    statement: <>What are the singular values of <M>{r`\begin{pmatrix}3&0&0\\0&-5&0\\0&0&0\end{pmatrix}`}</M>, from the largest to the smallest?</>,
    answer: r`5,\ \ 3,\ \ 0`, verify: "5, 3, 0",
    solution: (
      <>
        <p>The three axes stay perpendicular, and they&rsquo;re stretched by 3, by 5 and to nothing. So the singular values are 5, 3 and 0.</p>
        <p>The minus sign goes into <M>U</M>: with <M>{r`\mathbf v = (0, 1, 0)`}</M>, <M>{r`\mathbf u`}</M> is <M>{r`(0, -1, 0)`}</M>.</p>
        <p><strong>Check:</strong> <M>{r`A^\top A`}</M> has 9, 25 and 0 on its diagonal, and their roots are 3, 5 and 0. The order is a convention: largest first.</p>
      </>
    ),
  },
  {
    id: "sv-a2", band: 1,
    statement: <>Find the singular values of <M>{r`\begin{pmatrix}3&1\\-1&-3\end{pmatrix}`}</M>, the larger one first.</>,
    answer: r`4,\ \ 2`, verify: "4, 2",
    solution: (
      <>
        <MathBlock>{r`A^\top A = \begin{pmatrix}10&6\\6&10\end{pmatrix}, \qquad \lambda = 10 + 6 = 16, \qquad \lambda = 10 - 6 = 4.`}</MathBlock>
        <p>The roots are 4 and 2.</p>
        <p><strong>Check:</strong> their product is <M>{r`8 = |\det A| = |-9 + 1|`}</M>, and the sum of their squares is <M>{r`20 = 9 + 1 + 1 + 9`}</M>. The eigenvalues are something else: trace 0 and determinant −8 give <M>{r`\pm\sqrt8`}</M>.</p>
      </>
    ),
  },
  {
    id: "sv-a3", band: 1, many: true,
    statement: <><M>A</M> has 4 rows, 7 columns and rank 3. In its full decomposition <M>{r`A = U\Sigma V^\top`}</M>, which are true?</>,
    options: opts(<><M>U</M> is 4 by 4.</>, <><M>{r`\Sigma`}</M> is 4 by 7.</>, <><M>A</M> sends four of the columns of <M>V</M> to 0.</>, <>All four numbers on the diagonal of <M>{r`\Sigma`}</M> are positive.</>),
    verify: "A, B, C",
    solution: (
      <>
        <p>A: <M>U</M> turns the output space, which has dimension 4. B: <M>{r`\Sigma`}</M> has the same shape as <M>A</M>. C: <M>V</M> is 7 by 7. Three of its columns belong to positive singular values, and the other{" "}
          <M>{r`7 - 3 = 4`}</M> are a basis of the null space.</p>
        <p><strong>D</strong>: the rank is the number of positive singular values. So there are three, and the fourth place holds a 0.</p>
        <p><strong>Check:</strong> the shapes fit together: 4 by 4, times 4 by 7, times 7 by 7 gives 4 by 7.</p>
      </>
    ),
  },
  {
    id: "sv-a4", band: 1,
    statement: <>A 2 by 3 matrix of rank 2 stretches no vector by more than 7. (Some vector does get stretched by 7.) The squares of its six entries add up to 50. What are its two singular values, the larger one first?</>,
    answer: r`7,\ \ 1`, verify: "7, 1",
    solution: (
      <>
        <p>The largest stretch is <M>{r`\sigma_1 = 7`}</M>. The squares of all entries add up to the squares of all singular values:</p>
        <MathBlock>{r`\sigma_1^2 + \sigma_2^2 = 50 \qquad\Rightarrow\qquad \sigma_2^2 = 50 - 49 = 1.`}</MathBlock>
        <p><strong>Check:</strong> <M>{r`\begin{pmatrix}7&0&0\\0&1&0\end{pmatrix}`}</M> is such a matrix. So is every matrix you get from it by turning the input or the output.</p>
      </>
    ),
  },
  {
    id: "sv-a5", band: 1, many: true,
    statement: <><M>A</M> is any square matrix with an inverse, and <M>Q</M> is orthogonal. Which of these always have the same singular values as <M>A</M>?</>,
    options: opts(<M>{r`A^\top`}</M>, <M>{r`-A`}</M>, <M>{r`A^{-1}`}</M>, <M>{r`QA`}</M>),
    verify: "A, B, D",
    solution: (
      <>
        <p>A: <M>{r`A^\top = V\Sigma^\top U^\top`}</M> has the same numbers in the middle. B and D: turning or flipping the output changes no length, and <M>{r`-I`}</M> is orthogonal too.</p>
        <p><strong>C</strong>: the inverse undoes the stretches, so it has <M>{r`1/\sigma`}</M>. For <M>{r`A = 2I`}</M> that&rsquo;s <M>{r`\tfrac12`}</M> instead of 2.</p>
        <p><strong>Check:</strong> <M>{r`(QA)^\top(QA) = A^\top Q^\top QA = A^\top A`}</M>. The matrix whose eigenvalues you take is the same one.</p>
      </>
    ),
  },
  {
    id: "sv-b1", band: 2,
    statement: <>For <M>{r`A = \begin{pmatrix}1&1\\1&0\\0&1\end{pmatrix}`}</M>, give <M>{r`\sigma_1^2`}</M> and <M>{r`\sigma_2^2`}</M>. The third column of <M>U</M> is a multiple of <M>{r`(1, a, b)`}</M>. Find <M>a</M> and <M>b</M>.</>,
    answer: r`3,\ \ 1,\ \ -1,\ \ -1`, verify: "3, 1, -1, -1",
    solution: (
      <>
        <p><M>{r`A^\top A = \begin{pmatrix}2&1\\1&2\end{pmatrix}`}</M> has the eigenvalues 3 and 1.</p>
        <p>The first two columns of <M>U</M> span the column space of <M>A</M>. The third must be perpendicular to it, so to both columns of <M>A</M>:</p>
        <MathBlock>{r`1 + a = 0, \qquad 1 + b = 0.`}</MathBlock>
        <p><strong>Check:</strong> <M>{r`A^\top(1, -1, -1) = (0, 0)`}</M>. The long way is <M>{r`AA^\top`}</M>, a 3 by 3 matrix with the eigenvalues 3, 1 and 0. The third column is its eigenvector for 0.</p>
      </>
    ),
  },
  {
    id: "sv-b2", band: 2,
    statement: <>Find the matrix <M>B</M> of rank 1 that&rsquo;s closest to <M>{r`A = \begin{pmatrix}2&2\\2&1\\1&2\end{pmatrix}`}</M>. Give the first column of <M>B</M> from top to bottom, and then the sum of the squares of all entries of <M>{r`A - B`}</M>.</>,
    answer: r`2,\ \ \tfrac32,\ \ \tfrac32,\ \ 1`, verify: "2, 3/2, 3/2, 1",
    solution: (
      <>
        <MathBlock>{r`A^\top A = \begin{pmatrix}9&8\\8&9\end{pmatrix}, \qquad \sigma_1^2 = 17 \text{ along } (1, 1), \qquad \sigma_2^2 = 1 \text{ along } (1, -1).`}</MathBlock>
        <p>Keep only the first layer. You don&rsquo;t need <M>{r`\sqrt{17}`}</M> for it, because <M>{r`\sigma_1\mathbf u_1 = A\mathbf v_1`}</M>:</p>
        <MathBlock>{r`B = A\mathbf v_1\mathbf v_1^\top = \tfrac12\begin{pmatrix}4\\3\\3\end{pmatrix}\begin{pmatrix}1&1\end{pmatrix} = \begin{pmatrix}2&2\\1.5&1.5\\1.5&1.5\end{pmatrix}.`}</MathBlock>
        <p>What&rsquo;s missing is the second layer, and its squares add up to <M>{r`\sigma_2^2 = 1`}</M>.</p>
        <p><strong>Check:</strong> four entries are off by <M>{r`\tfrac12`}</M>, and <M>{r`4 \cdot \tfrac14 = 1`}</M>.</p>
      </>
    ),
  },
  {
    id: "sv-b3", band: 2, many: true,
    statement: <><M>A</M> is any square matrix with real entries. Which are always true?</>,
    options: opts(<>If <M>A</M> is symmetric, its singular values are the absolute values of its eigenvalues.</>, <>0 is a singular value of <M>A</M> exactly when 0 is an eigenvalue of <M>A</M>.</>, <>No real eigenvalue is larger than <M>{r`\sigma_1`}</M>.</>, <>The singular values of <M>{r`A + I`}</M> are those of <M>A</M>, each plus 1.</>),
    verify: "A, B, C",
    solution: (
      <>
        <p>A: then <M>{r`A^\top A = A^2`}</M>, with the eigenvalues <M>{r`\lambda^2`}</M>, and the root of <M>{r`\lambda^2`}</M> is <M>{r`|\lambda|`}</M>. B: both say that <M>A</M> sends some vector other than 0 to 0. C: an eigenvector is stretched by{" "}
          <M>{r`|\lambda|`}</M>, and no vector is stretched by more than <M>{r`\sigma_1`}</M>.</p>
        <p><strong>D</strong> fails for <M>{r`A = -I`}</M>. Its singular values are 1, and those of <M>{r`A + I = 0`}</M> are 0.</p>
        <p><strong>Check:</strong> <em>eigenvalues</em> do move by 1 when you add <M>I</M>. Singular values don&rsquo;t, because <M>I</M> adds something along <M>{r`\mathbf v`}</M>, and the output points along <M>{r`\mathbf u`}</M>.</p>
      </>
    ),
  },
  {
    id: "sv-b4", band: 2,
    statement: <>Write <M>{r`\kappa`}</M> for the condition number. For <M>{r`A = \begin{pmatrix}2&-2\\1&2\end{pmatrix}`}</M>, find <M>{r`\kappa(A)`}</M>, <M>{r`\kappa(A^\top A)`}</M> and <M>{r`\kappa(10A)`}</M>.</>,
    answer: r`\tfrac32,\ \ \tfrac94,\ \ \tfrac32`, verify: "3/2, 9/4, 3/2",
    solution: (
      <>
        <MathBlock>{r`A^\top A = \begin{pmatrix}5&-2\\-2&8\end{pmatrix}, \qquad \lambda^2 - 13\lambda + 36 = 0, \qquad \lambda = 9,\ 4.`}</MathBlock>
        <p>So <M>{r`\sigma = 3`}</M> and 2, and <M>{r`\kappa(A) = \tfrac32`}</M>.</p>
        <p><M>{r`A^\top A`}</M> is symmetric with the eigenvalues 9 and 4, and those are its singular values. The ratio gets squared. And 10 multiplies both singular values, so it cancels.</p>
        <p><strong>Check:</strong> <M>{r`\det A = 4 + 2 = 6 = 3 \cdot 2`}</M>.</p>
      </>
    ),
  },
  {
    id: "sv-b5", band: 2,
    statement: <>Let <M>{r`A = \begin{pmatrix}1&1\\1&1\end{pmatrix}`}</M> and <M>{r`\mathbf b = (3, 5)`}</M>. Find <M>{r`A^+\mathbf b`}</M>, and the squared length of the error <M>{r`\mathbf b - AA^+\mathbf b`}</M>.</>,
    answer: r`(2, 2),\ \ 2`, verify: "2, 2, 2",
    solution: (
      <>
        <p><M>{r`A = 2\,\mathbf q\mathbf q^\top`}</M> with <M>{r`\mathbf q = \tfrac1{\sqrt2}(1, 1)`}</M>. So it has one layer, and the pseudo-inverse turns the 2 into <M>{r`\tfrac12`}</M>:</p>
        <MathBlock>{r`A^+ = \tfrac12\,\mathbf q\mathbf q^\top = \tfrac14\begin{pmatrix}1&1\\1&1\end{pmatrix}, \qquad A^+\mathbf b = \tfrac14(8, 8) = (2, 2).`}</MathBlock>
        <p>Then <M>{r`A(2, 2) = (4, 4)`}</M>. The error is <M>{r`(-1, 1)`}</M>, with the squared length 2.</p>
        <p><strong>Check:</strong> <M>{r`(4, 4)`}</M> is the point on the line <M>{r`y = x`}</M> nearest to <M>{r`(3, 5)`}</M>. Every <M>{r`\mathbf x`}</M> with <M>{r`x_1 + x_2 = 4`}</M> reaches it, and <M>{r`(2, 2)`}</M> is the shortest of them.</p>
      </>
    ),
  },
  {
    id: "sv-b6", band: 2, many: true,
    statement: <>Which are true for every matrix <M>{r`A \ne 0`}</M> and its pseudo-inverse?</>,
    options: opts(<><M>{r`A^+`}</M> has the same rank as <M>A</M>.</>, <><M>{r`AA^+`}</M> is a projection onto the column space of <M>A</M>.</>, <><M>{r`(2A)^+ = 2A^+`}</M></>, <>If the columns of <M>A</M> are independent, <M>{r`A^+A = I`}</M>.</>),
    verify: "A, B, D",
    solution: (
      <>
        <p>A: <M>{r`A^+`}</M> has one layer for each layer of <M>A</M>, with <M>{r`1/\sigma_i`}</M> instead of <M>{r`\sigma_i`}</M>. B: in <M>{r`AA^+`}</M> the factors <M>{r`\sigma_i \cdot 1/\sigma_i`}</M> become 1, and what&rsquo;s left is{" "}
          <M>{r`\mathbf u_1\mathbf u_1^\top + \dots + \mathbf u_r\mathbf u_r^\top`}</M>. D: the same on the other side gives <M>{r`\mathbf v_1\mathbf v_1^\top + \dots + \mathbf v_n\mathbf v_n^\top = I`}</M>, because there are <M>n</M> of them.</p>
        <p><strong>C</strong>: for <M>{r`A = I`}</M>, <M>{r`(2I)^+ = \tfrac12I`}</M>. Twice the stretch needs half the way back.</p>
        <p><strong>Check:</strong> <M>{r`AA^+`}</M> isn&rsquo;t <M>I</M> in general. For the matrix with only ones, 2 by 2, it&rsquo;s <M>{r`\tfrac12\begin{pmatrix}1&1\\1&1\end{pmatrix}`}</M>.</p>
      </>
    ),
  },
  {
    id: "sv-b7", band: 2,
    statement: <>Of all solutions of <M>{r`x + 2y + 2z = 18`}</M>, which one is closest to the origin? Give it as <M>{r`(x, y, z)`}</M>, and then its distance.</>,
    answer: r`(2, 4, 4),\ \ 6`, verify: "2, 4, 4, 6",
    solution: (
      <>
        <p>This is <M>{r`A\mathbf x = \mathbf b`}</M> with the 1 by 3 matrix <M>{r`A = (1\ \ 2\ \ 2)`}</M>. Its rows are independent (there&rsquo;s only one), so <M>{r`A^+ = A^\top(AA^\top)^{-1}`}</M>:</p>
        <MathBlock>{r`AA^\top = 9, \qquad \mathbf x = \tfrac{18}{9}\,(1, 2, 2) = (2, 4, 4), \qquad |\mathbf x| = 2 \cdot 3 = 6.`}</MathBlock>
        <p><strong>Check:</strong> <M>{r`2 + 8 + 8 = 18`}</M>. The shortest solution points along the normal of the plane, as the shortest way to a plane always does.</p>
      </>
    ),
  },
  {
    id: "sv-b8", band: 2,
    statement: <>A grey photo is a matrix with 1,000 rows and 800 columns. You keep only the first <M>k</M> layers <M>{r`\sigma_i\mathbf u_i\mathbf v_i^\top`}</M>, and store <M>{r`\sigma_i`}</M>, <M>{r`\mathbf u_i`}</M> and <M>{r`\mathbf v_i`}</M> for each. How many numbers is that for <M>{r`k = 50`}</M>? What&rsquo;s the
      largest <M>k</M> for which you store fewer numbers than the photo has?</>,
    answer: r`90{,}050,\ \ 444`, verify: "90050, 444",
    solution: (
      <>
        <p>One layer takes <M>{r`1 + 1000 + 800 = 1801`}</M> numbers. So 50 layers take 90,050.</p>
        <p>The photo has 800,000. <M>{r`444 \cdot 1801 = 799{,}644`}</M> is still less, and 445 layers are 801,445.</p>
        <p><strong>Check:</strong> the photo can have up to 800 layers. So this pays off only if the singular values fall quickly. For most photos they do.</p>
      </>
    ),
  },
  {
    id: "sv-c1", band: 3,
    statement: <>Find the singular values of <M>{r`\begin{pmatrix}1&4&6\\2&2&-6\\2&-4&3\end{pmatrix}`}</M>, from the largest to the smallest.</>,
    hints: [<span key="1">Before you multiply anything, look at the columns in pairs.</span>, <span key="2">All dot products between them are 0. What does <M>{r`A^\top A`}</M> look like then?</span>],
    answer: r`9,\ \ 6,\ \ 3`, verify: "9, 6, 3",
    technique: "perpendicular columns: their lengths are the singular values",
    solution: (
      <>
        <p>The dot products of the columns are <M>{r`4 + 4 - 8`}</M>, <M>{r`6 - 12 + 6`}</M> and <M>{r`24 - 12 - 12`}</M>, all 0. So <M>{r`A^\top A`}</M> is diagonal, with the squared lengths of the columns:</p>
        <MathBlock>{r`1 + 4 + 4 = 9, \qquad 16 + 4 + 16 = 36, \qquad 36 + 36 + 9 = 81.`}</MathBlock>
        <p>The roots, in order, are 9, 6 and 3.</p>
        <p><strong>Check:</strong> the axes themselves are the perpendicular inputs that stay perpendicular. So <M>V</M> only puts them in order. You&rsquo;d need no characteristic equation of degree 3 at all.</p>
      </>
    ),
  },
  {
    id: "sv-c2", band: 3,
    statement: <>You may change all four entries of <M>{r`A = \begin{pmatrix}1&7\\5&5\end{pmatrix}`}</M>, until it has no inverse any more. How small can the sum of the squares of your changes be? Give that number, and then the matrix you end with: first row, second row.</>,
    hints: [<span key="1">A 2 by 2 matrix without an inverse has rank 1 or 0. So which matrix are you looking for?</span>, <span key="2">The closest one of rank 1. What you take away is the last layer, with the squares <M>{r`\sigma_2^2`}</M>.</span>],
    answer: r`10,\ \ 3, 6,\ \ 3, 6`, verify: "10, 3, 6, 3, 6",
    technique: "the nearest matrix without an inverse is A minus its last layer",
    solution: (
      <>
        <MathBlock>{r`A^\top A = \begin{pmatrix}26&32\\32&74\end{pmatrix}, \qquad \lambda^2 - 100\lambda + 900 = 0, \qquad \lambda = 90,\ 10.`}</MathBlock>
        <p>So the smallest change has the squares 10. For 90 the direction is <M>{r`(1, 2)`}</M>, since <M>{r`26 + 64 = 90`}</M>. The layer that stays is</p>
        <MathBlock>{r`A\mathbf v_1\mathbf v_1^\top = \tfrac15\begin{pmatrix}15\\15\end{pmatrix}\begin{pmatrix}1&2\end{pmatrix} = \begin{pmatrix}3&6\\3&6\end{pmatrix}.`}</MathBlock>
        <p><strong>Check:</strong> the changes are 2, −1, −2 and 1, and <M>{r`4 + 1 + 4 + 1 = 10`}</M>. So <M>{r`\sigma_n`}</M> says how far a matrix is from having no inverse. The determinant doesn&rsquo;t.</p>
      </>
    ),
  },
  {
    id: "sv-c3", band: 3,
    statement: <>A 2 by 2 matrix has two equal singular values, both 5. Its first row is <M>{r`(3, a)`}</M> with <M>{r`a > 0`}</M>, and its determinant is negative. Find <M>a</M>, and then the second row.</>,
    hints: [<span key="1">If both singular values are 5, what happens to the unit circle?</span>, <span key="2"><M>{r`A^\top A = 25I`}</M>. So <M>{r`\tfrac15A`}</M> is orthogonal, and you know what the rows of such a matrix look like.</span>],
    answer: r`4,\ \ 4, -3`, verify: "4, 4, -3",
    technique: "equal singular values mean a multiple of an orthogonal matrix",
    solution: (
      <>
        <p>The circle becomes a circle with radius 5. So <M>A</M> is 5 times an orthogonal matrix: its rows are perpendicular, and both have length 5. That gives <M>{r`a = 4`}</M>.</p>
        <p>The second row is <M>{r`(-4, 3)`}</M> or <M>{r`(4, -3)`}</M>. The first gives the determinant <M>{r`9 + 16 = 25`}</M>, the second −25.</p>
        <p><strong>Check:</strong> <M>{r`|\det A| = 5 \cdot 5`}</M>, as it must be. The sign tells you that this matrix flips.</p>
      </>
    ),
  },
  {
    id: "sv-c4", band: 3, many: true,
    statement: <>A 2 by 2 matrix with real entries has the eigenvalues 1 and 4. Which pairs can be its singular values?</>,
    hints: [<span key="1">You know the determinant. And the matrix stretches one vector by 4.</span>, <span key="2">So <M>{r`\sigma_1\sigma_2 = 4`}</M> and <M>{r`\sigma_1 \ge 4`}</M>. Test each pair against both.</span>],
    options: opts(<>4 and 1</>, <>8 and <M>{r`\tfrac12`}</M></>, <>2 and 2</>, <>5 and 1</>),
    verify: "A, B",
    technique: "the determinant fixes the product, an eigenvector bounds the largest",
    solution: (
      <>
        <p>The product must be <M>{r`|\det A| = 4`}</M>, and the largest singular value can&rsquo;t be smaller than the eigenvalue 4.</p>
        <p>A comes from the diagonal matrix. B comes from <M>{r`\begin{pmatrix}1&t\\0&4\end{pmatrix}`}</M>: the squares of the entries add up to <M>{r`17 + t^2`}</M>, and with <M>{r`t^2 = 47.25`}</M> that&rsquo;s <M>{r`64.25 = 8^2 + (\tfrac12)^2`}</M>.</p>
        <p><strong>C</strong> has the right product, but no vector would be stretched by more than 2. The eigenvector for 4 is stretched by 4.</p>
        <p><strong>D</strong> has the product 5.</p>
        <p><strong>Check:</strong> with a larger <M>t</M>, <M>{r`\sigma_1`}</M> can get as large as you like, and the eigenvalues stay 1 and 4. So small eigenvalues promise nothing about the stretching.</p>
      </>
    ),
  },
];
