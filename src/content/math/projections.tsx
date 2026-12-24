import { M, MathBlock } from "@/components/Math";
import { opts } from "@/components/opts";
import type { Problem } from "@/components/Practice";

// Practice set for math-foundations/projections. Recomputed in scripts/alg_cases/proj.py.
const r = String.raw;

export const PROJECTION_PROBLEMS: Problem[] = [
  {
    id: "pj-a1", band: 1,
    statement: <>Which multiple of <M>{r`\mathbf a = (1, -1, 1, 1)`}</M> is closest to <M>{r`\mathbf b = (4, -2, 4, 2)`}</M>? Give the number in front of <M>{r`\mathbf a`}</M>, and the distance from{" "}
      <M>{r`\mathbf b`}</M> to that point.</>,
    answer: r`3,\ \ 2`, verify: "3, 2",
    solution: (
      <>
        <MathBlock>{r`\hat x = \frac{\mathbf a^\top\mathbf b}{\mathbf a^\top\mathbf a} = \frac{4 + 2 + 4 + 2}4 = 3, \qquad \mathbf b - 3\mathbf a = (1, 1, 1, -1)`}</MathBlock>
        <p>The error has the length <M>{r`\sqrt4 = 2`}</M>.</p>
        <p><strong>Check:</strong> the error is perpendicular to <M>{r`\mathbf a`}</M>: <M>{r`1 - 1 + 1 - 1 = 0`}</M>.</p>
      </>
    ),
  },
  {
    id: "pj-a2", band: 1, many: true,
    statement: <>Which of these are projection matrices, so that <M>{r`P\mathbf x`}</M> is always the point of some subspace nearest to <M>{r`\mathbf x`}</M>?</>,
    options: opts(<M>{r`\tfrac12\begin{pmatrix}1&1\\1&1\end{pmatrix}`}</M>, <M>{r`\begin{pmatrix}1&1\\0&0\end{pmatrix}`}</M>, <M>{r`\begin{pmatrix}0&1\\1&0\end{pmatrix}`}</M>, <M>{r`\begin{pmatrix}1&0&0\\0&0&0\\0&0&1\end{pmatrix}`}</M>),
    verify: "A, D",
    solution: (
      <>
        <p>Both are symmetric and equal to their square. A projects on the line through <M>{r`(1, 1)`}</M>, and D on the plane <M>{r`y = 0`}</M>.</p>
        <p><strong>B</strong> equals its square, but it isn&rsquo;t symmetric: its shadows are slanted. <strong>C</strong> is symmetric, but its square is <M>I</M>. It swaps the two coordinates, and
          doing that twice brings everything back.</p>
        <p><strong>Check:</strong> the traces of A and D are 1 and 2, the dimensions of the line and of the plane.</p>
      </>
    ),
  },
  {
    id: "pj-a3", band: 1,
    statement: <>How far is <M>{r`(4, 1, 0)`}</M> from the plane <M>{r`2x - 3y + 6z = -9`}</M>? And how far is <M>{r`(9, -6, 2)`}</M> from the line through <M>{r`(1, 1, 0)`}</M> with the direction{" "}
      <M>{r`(2, -1, 2)`}</M>?</>,
    answer: r`2,\ \ 6`, verify: "2, 6",
    solution: (
      <>
        <p>The plane: <M>{r`\frac{|8 - 3 + 9|}{\sqrt{4 + 9 + 36}} = \tfrac{14}7 = 2`}</M>.</p>
        <p>The line misses the origin, so subtract its point first: <M>{r`(9, -6, 2) - (1, 1, 0) = (8, -7, 2)`}</M>. Then project: <M>{r`\hat x = \tfrac{16 + 7 + 4}9 = 3`}</M>, and the error is{" "}
          <M>{r`(8, -7, 2) - (6, -3, 6) = (2, -4, -4)`}</M>, with the length 6.</p>
        <p><strong>Check:</strong> <M>{r`8^2 + 7^2 + 2^2 = 117`}</M>, and that&rsquo;s <M>{r`9^2 + 6^2`}</M>, the shadow and the error.</p>
      </>
    ),
  },
  {
    id: "pj-a4", band: 1,
    statement: <><M>P</M> is a 5 by 5 matrix with <M>{r`P^2 = P`}</M> and trace 3. Find the rank of <M>P</M>, the rank of <M>{r`I - P`}</M>, and <M>{r`\det(2I - P)`}</M>.</>,
    answer: r`3,\ \ 2,\ \ 4`, verify: "3, 2, 4",
    solution: (
      <>
        <p>The eigenvalues are 1 three times and 0 twice. So <M>P</M> has rank 3 and <M>{r`I - P`}</M> has rank 2.</p>
        <p><M>{r`2I - P`}</M> has the eigenvalues <M>{r`2 - 1 = 1`}</M> three times and <M>{r`2 - 0 = 2`}</M> twice. Their product is <M>{r`1^3 \cdot 2^2 = 4`}</M>.</p>
        <p><strong>Check:</strong> the diagonal matrix with the entries 1, 1, 1, 0, 0 is one such <M>P</M>, and there you can read everything off.</p>
      </>
    ),
  },
  {
    id: "pj-a5", band: 1, many: true,
    statement: <><M>P</M> is a square matrix with <M>{r`P^2 = P`}</M>, and that&rsquo;s all you know. Which are always true?</>,
    options: opts(<><M>{r`(I - P)^2 = I - P`}</M></>, <><M>P</M> is symmetric.</>, <><M>{r`(I - 2P)^2 = I`}</M></>, <>If <M>P</M> has an inverse, then <M>{r`P = I`}</M>.</>),
    verify: "A, C, D",
    solution: (
      <>
        <p>A: <M>{r`I - 2P + P^2 = I - P`}</M>. C: <M>{r`I - 4P + 4P^2 = I`}</M>. D: multiply <M>{r`P^2 = P`}</M> by <M>{r`P^{-1}`}</M>.</p>
        <p><strong>B</strong> fails for <M>{r`\begin{pmatrix}1&1\\0&0\end{pmatrix}`}</M>.</p>
        <p><strong>Check:</strong> put the numbers 0 and 1 in for <M>P</M>. A and C hold for both, and they have to, because those are its only eigenvalues.</p>
      </>
    ),
  },
  {
    id: "pj-b1", band: 2,
    statement: <>Find the point in the span of <M>{r`(1, 1, 0)`}</M> and <M>{r`(1, -1, 1)`}</M> that is nearest to <M>{r`(4, 0, 5)`}</M>.</>,
    answer: r`(5, -1, 3)`, verify: "5, -1, 3",
    solution: (
      <>
        <p>The two vectors are perpendicular: <M>{r`1 - 1 + 0 = 0`}</M>. So add up the shadows on each of them. The numbers are <M>{r`\tfrac{4 + 0}2 = 2`}</M> and <M>{r`\tfrac{4 - 0 + 5}3 = 3`}</M>.</p>
        <MathBlock>{r`2(1, 1, 0) + 3(1, -1, 1) = (5, -1, 3)`}</MathBlock>
        <p><strong>Check:</strong> the error <M>{r`(-1, 1, 2)`}</M> has dot product 0 with both: <M>{r`-1 + 1 = 0`}</M> and <M>{r`-1 - 1 + 2 = 0`}</M>.</p>
      </>
    ),
  },
  {
    id: "pj-b2", band: 2,
    statement: <>Project <M>{r`\mathbf b = (3, 4, 4)`}</M> on the span of <M>{r`(1, 2, 0)`}</M> and <M>{r`(0, 1, 1)`}</M>. Give the three entries of the projection, and the <em>squared</em> length of the error.</>,
    answer: r`(1, 5, 3),\ \ 6`, verify: "1, 5, 3, 6",
    solution: (
      <>
        <p>These two aren&rsquo;t perpendicular, so you need <M>{r`A^\top A\,\hat{\mathbf x} = A^\top\mathbf b`}</M>:</p>
        <MathBlock>{r`\begin{pmatrix}5&2\\2&2\end{pmatrix}\hat{\mathbf x} = \begin{pmatrix}11\\8\end{pmatrix}, \qquad 3\hat x_1 = 3, \qquad \hat{\mathbf x} = (1, 3)`}</MathBlock>
        <p>So the projection is <M>{r`(1, 2, 0) + 3(0, 1, 1) = (1, 5, 3)`}</M>, and the error is <M>{r`(2, -1, 1)`}</M>, with the squared length 6.</p>
        <p><strong>Check:</strong> <M>{r`(2, -1, 1)`}</M> is a normal of the plane that the two vectors span: <M>{r`2 - 2 = 0`}</M> and <M>{r`-1 + 1 = 0`}</M>. If you find it first, you only have to
          take out the part along it.</p>
      </>
    ),
  },
  {
    id: "pj-b3", band: 2, many: true,
    statement: <><M>P</M> and <M>Q</M> are the projection matrices on two subspaces that are perpendicular to each other. Which of these are always projection matrices too?</>,
    options: opts(<M>{r`P + Q`}</M>, <M>{r`P - Q`}</M>, <M>{r`I - P - Q`}</M>, <M>{r`PQ`}</M>),
    verify: "A, C, D",
    solution: (
      <>
        <p>The shadow on one of the subspaces has no shadow on the other. So <M>{r`PQ = QP = 0`}</M>, and that makes D the projection on the single point <M>{r`\mathbf 0`}</M>.</p>
        <p>A: <M>{r`(P + Q)^2 = P + PQ + QP + Q = P + Q`}</M>. C is <M>I</M> minus a projection matrix.</p>
        <p><strong>B</strong> has the eigenvalue −1 on the subspace of <M>Q</M>. With the two axes of the plane it&rsquo;s <M>{r`\begin{pmatrix}1&0\\0&-1\end{pmatrix}`}</M>, a flip.</p>
        <p><strong>Check:</strong> on the first subspace <M>P</M> is 1 and <M>Q</M> is 0, on the second it&rsquo;s the other way round, and on the rest both are 0. Put those numbers into the four
          formulas. Only B gives something other than 0 and 1.</p>
      </>
    ),
  },
  {
    id: "pj-b4", band: 2,
    statement: <>Let <M>{r`\mathbf x = (2, 5, 8, 1)`}</M> and <M>{r`H = I - \tfrac14\mathbf 1\mathbf 1^\top`}</M>, where <M>{r`\mathbf 1`}</M> is the vector of ones. Find the last entry of <M>{r`H\mathbf x`}</M>, then{" "}
      <M>{r`\mathbf x^\top H\mathbf x`}</M>, and then <M>{r`\mathbf x^\top(I - H)\mathbf x`}</M>.</>,
    answer: r`-3,\ \ 30,\ \ 64`, verify: "-3, 30, 64",
    solution: (
      <>
        <p>The mean is 4, so <M>{r`H\mathbf x = (-2, 1, 4, -3)`}</M>. The sum of the squared deviations is <M>{r`4 + 1 + 16 + 9 = 30`}</M>.</p>
        <p><M>{r`I - H`}</M> replaces every entry by the mean, so you get <M>{r`4 \cdot 4^2 = 64`}</M>.</p>
        <p><strong>Check:</strong> together it must be <M>{r`\mathbf x^\top\mathbf x = 4 + 25 + 64 + 1 = 94`}</M>. And <M>{r`30 + 64 = 94`}</M>.</p>
      </>
    ),
  },
  {
    id: "pj-b5", band: 2,
    statement: <>For one positive <M>k</M> and one <M>m</M>, <M>{r`\begin{pmatrix}1/5&k\\k&m\end{pmatrix}`}</M> is a projection matrix. Find <M>k</M>, <M>m</M>, and the slope of the line it projects on.</>,
    answer: r`\tfrac25,\ \ \tfrac45,\ \ 2`, verify: "2/5, 4/5, 2",
    solution: (
      <>
        <p>It&rsquo;s neither 0 nor <M>I</M>, so it has rank 1. Its trace is 1, which gives <M>{r`m = \tfrac45`}</M>. Its determinant is 0, so <M>{r`k^2 = \tfrac15 \cdot \tfrac45 = \tfrac4{25}`}</M>.</p>
        <p>The line is the span of a column: <M>{r`(\tfrac15, \tfrac25)`}</M> has the slope 2.</p>
        <p><strong>Check:</strong> for <M>{r`\mathbf a = (1, 2)`}</M> the formula <M>{r`\mathbf a\mathbf a^\top/\mathbf a^\top\mathbf a`}</M> gives <M>{r`\tfrac15\begin{pmatrix}1&2\\2&4\end{pmatrix}`}</M>.</p>
      </>
    ),
  },
  {
    id: "pj-b6", band: 2, many: true,
    statement: <><M>A</M> has 5 rows and 2 independent columns, and <M>{r`P = A(A^\top A)^{-1}A^\top`}</M>. Which are true?</>,
    options: opts(<><M>{r`PA = A`}</M></>, <>With <M>{r`2A`}</M> in place of <M>A</M>, you get the same <M>P</M>.</>, <>Since <M>{r`(A^\top A)^{-1} = A^{-1}(A^\top)^{-1}`}</M>, <M>P</M> is <M>I</M>.</>, <>The five diagonal entries of <M>P</M> add up to 2.</>),
    verify: "A, B, D",
    solution: (
      <>
        <p>A: the columns of <M>A</M> lie in the subspace already, so they stay. B: the span is the same, and <M>{r`2 \cdot \tfrac14 \cdot 2 = 1`}</M>. D: the trace is the rank, and that&rsquo;s the
          dimension of the span.</p>
        <p><strong>C</strong> uses inverses that don&rsquo;t exist. <M>A</M> isn&rsquo;t square. If <M>P</M> were <M>I</M>, two columns would span a space of dimension 5.</p>
        <p><strong>Check:</strong> only for a square <M>A</M> with an inverse does C work. Then the columns span everything, and every point is its own shadow.</p>
      </>
    ),
  },
  {
    id: "pj-b7", band: 2,
    statement: <>A line <M>{r`y = c + mx`}</M> is fitted to five points by least squares. Four of the five residuals are 2, −1, 3 and −5. What is the fifth? The squares of the five fitted values add up to 100. What do the
      squares of the five measured <M>y</M> add up to?</>,
    answer: r`1,\ \ 140`, verify: "1, 140",
    solution: (
      <>
        <p>The constant <M>c</M> belongs to a column of ones. The residuals are perpendicular to it, so they add up to 0, and the fifth is 1.</p>
        <p>The measured values are fitted values plus residuals, at a right angle. So the squared lengths add up: <M>{r`100 + (4 + 1 + 9 + 25 + 1) = 140`}</M>.</p>
        <p><strong>Check:</strong> for a line without the constant, <M>{r`y = mx`}</M>, there&rsquo;s no column of ones, and the residuals needn&rsquo;t add up to 0.</p>
      </>
    ),
  },
  {
    id: "pj-b8", band: 2, many: true,
    statement: <><M>E</M> is a real square matrix with <M>{r`E^2 = E`}</M>, and it isn&rsquo;t symmetric. Which are true?</>,
    options: opts(<>Its eigenvalues are 0 and 1, and no others.</>, <>Its rank equals its trace.</>, <><M>{r`E\mathbf x`}</M> is always the point of the column space nearest to <M>{r`\mathbf x`}</M>.</>, <><M>{r`E\mathbf x`}</M> is never longer than <M>{r`\mathbf x`}</M>.</>),
    verify: "A, B",
    solution: (
      <>
        <p>Neither of the first two needs symmetry. <M>{r`\lambda^2 = \lambda`}</M> gives only 0 and 1, and the trace counts the ones.</p>
        <p>For <strong>C</strong> and <strong>D</strong> take <M>{r`E = \begin{pmatrix}1&1\\0&0\end{pmatrix}`}</M>. It sends <M>{r`(1, 1)`}</M> to <M>{r`(2, 0)`}</M>. That&rsquo;s longer than{" "}
          <M>{r`(1, 1)`}</M>, and the nearest point of the <M>x</M>-axis would be <M>{r`(1, 0)`}</M>.</p>
        <p><strong>Check:</strong> C would mean that the error is always perpendicular, and that makes the matrix symmetric.</p>
      </>
    ),
  },
  {
    id: "pj-c1", band: 3,
    statement: <><M>P</M> isn&rsquo;t 0, and <M>{r`P^2 = P`}</M>. Then <M>{r`(I + P)^{10} = I + cP`}</M> and <M>{r`(I + P)^{-1} = I + dP`}</M>. Find <M>c</M> and <M>d</M>.</>,
    hints: [<span key="1">Don&rsquo;t multiply out. There are only two kinds of directions. What does <M>{r`I + P`}</M> do to each?</span>, <span key="2">It leaves one kind alone and doubles the other. What must the right side do
      to the second kind?</span>],
    answer: r`1023,\ \ -\tfrac12`, verify: "1023, -1/2",
    technique: "work out a formula in P for the numbers 0 and 1 only",
    solution: (
      <>
        <p>Where <M>{r`P\mathbf x = \mathbf 0`}</M>, both sides change nothing. Where <M>{r`P\mathbf x = \mathbf x`}</M>, the left side doubles ten times and the right side multiplies by{" "}
          <M>{r`1 + c`}</M>. So <M>{r`1 + c = 2^{10} = 1024`}</M>. For the inverse, <M>{r`1 + d = \tfrac12`}</M>.</p>
        <p><strong>Check:</strong> <M>{r`(I + P)(I - \tfrac12P) = I + P - \tfrac12P - \tfrac12P = I`}</M>.</p>
      </>
    ),
  },
  {
    id: "pj-c2", band: 3,
    statement: <><M>P</M> and <M>Q</M> are 10 by 10 projection matrices with <M>{r`PQ = QP`}</M>. Their traces are 6 and 7, and <M>{r`PQ`}</M> has trace 4. Find the rank of <M>{r`P + Q - PQ`}</M>, and{" "}
      <M>{r`\det(I + PQ)`}</M>.</>,
    hints: [<span key="1">You don&rsquo;t need a single entry. For matrices of this kind, the trace tells you the rank.</span>, <span key="2">Multiply out <M>{r`(I - P)(I - Q)`}</M>. It&rsquo;s a product of two projection matrices that
      commute, so it&rsquo;s one too.</span>],
    answer: r`9,\ \ 16`, verify: "9, 16",
    technique: "show that it's idempotent, then read the rank off the trace",
    solution: (
      <>
        <p><M>{r`(I - P)(I - Q) = I - (P + Q - PQ)`}</M>. The left side is a projection matrix, because the two factors commute. So <M>{r`P + Q - PQ`}</M> is one as well, and its rank is its trace:{" "}
          <M>{r`6 + 7 - 4 = 9`}</M>.</p>
        <p><M>{r`PQ`}</M> is a projection matrix with trace 4. So <M>{r`I + PQ`}</M> has the eigenvalue 2 four times and 1 six times. The determinant is <M>{r`2^4 = 16`}</M>.</p>
        <p><strong>Check:</strong> dimensions 6 and 7 with 4 in common. Then the two subspaces together have the dimension <M>{r`6 + 7 - 4 = 9`}</M>, and that fits into 10.</p>
      </>
    ),
  },
  {
    id: "pj-c3", band: 3,
    statement: <><M>T</M> takes every 3 by 3 matrix <M>X</M> to <M>{r`\tfrac12(X + X^\top)`}</M>. If you write the nine entries of <M>X</M> below each other, <M>T</M> is a 9 by 9 matrix. What is its trace? What is{" "}
      <M>{r`\det(I + T)`}</M>?</>,
    hints: [<span key="1">Don&rsquo;t write down 81 entries. What happens when you use <M>T</M> twice?</span>, <span key="2"><M>{r`T^2 = T`}</M>. So count the dimension of the space of all <M>X</M> that stay as they
      are.</span>],
    answer: r`6,\ \ 64`, verify: "6, 64",
    technique: "the trace of an idempotent map is the dimension of what stays",
    solution: (
      <>
        <p>The result is symmetric, and a symmetric matrix stays as it is. So <M>{r`T^2 = T`}</M>, and the trace is the dimension of the symmetric 3 by 3 matrices: 3 entries on the diagonal and 3 above
          it, together 6.</p>
        <p><M>{r`I + T`}</M> doubles those six directions. The other three belong to 0 and stay. The determinant is <M>{r`2^6 = 64`}</M>.</p>
        <p><strong>Check:</strong> directly, an entry on the diagonal goes to itself and gives 1. Each of the six others keeps half of itself: <M>{r`3 \cdot 1 + 6 \cdot \tfrac12 = 6`}</M>.</p>
      </>
    ),
  },
  {
    id: "pj-c4", band: 3,
    statement: <>For which <M>x</M> and <M>y</M> is <M>{r`(x - 2)^2 + (y - 1)^2 + (x + y - 6)^2`}</M> smallest? What is the smallest value?</>,
    hints: [<span key="1">A sum of squares is a squared distance. Between which two points in space?</span>, <span key="2">One is <M>{r`(2, 1, 6)`}</M>. The other is <M>{r`(x, y, x + y)`}</M>, and those points fill a plane. What&rsquo;s its
      normal?</span>],
    answer: r`3,\ \ 2,\ \ 3`, verify: "3, 2, 3",
    technique: "read a sum of squares as the distance from a point to a plane",
    solution: (
      <>
        <p>It&rsquo;s the squared distance from <M>{r`\mathbf b = (2, 1, 6)`}</M> to a point of the plane <M>{r`u + v - w = 0`}</M>. Take out the part along the normal{" "}
          <M>{r`\mathbf n = (1, 1, -1)`}</M>:</p>
        <MathBlock>{r`\mathbf b - \tfrac{2 + 1 - 6}3\mathbf n = \mathbf b + \mathbf n = (3, 2, 5)`}</MathBlock>
        <p>So <M>{r`x = 3`}</M> and <M>{r`y = 2`}</M>, and the squared distance is <M>{r`\mathbf n^\top\mathbf n = 3`}</M>.</p>
        <p><strong>Check:</strong> each square is 1. And the derivatives are 0: <M>{r`2(1) + 2(-1) = 0`}</M> for <M>x</M>, and the same for <M>y</M>.</p>
      </>
    ),
  },
];
