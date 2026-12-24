import { M, MathBlock } from "@/components/Math";
import { opts } from "@/components/opts";
import type { Problem } from "@/components/Practice";

// Practice set for math-foundations/spd-matrices (Quadratic forms). Recomputed in scripts/alg_cases/quad.py.
const r = String.raw;

export const QUADRATIC_PROBLEMS: Problem[] = [
  {
    id: "qf-a1", band: 1,
    statement: <>Write <M>{r`x^2 + 4y^2 - z^2 + 6xy - xz`}</M> as <M>{r`\mathbf x^\top A\mathbf x`}</M> with a symmetric <M>A</M>. What are <M>{r`a_{12}`}</M>, <M>{r`a_{13}`}</M> and <M>{r`a_{23}`}</M>?</>,
    answer: r`3,\ \ -\tfrac12,\ \ 0`, verify: "3, -1/2, 0",
    solution: (
      <>
        <p>Half of each mixed term. There&rsquo;s no <M>{r`yz`}</M>, so that place stays 0.</p>
        <MathBlock>{r`A = \begin{pmatrix}1&3&-\frac12\\3&4&0\\-\frac12&0&-1\end{pmatrix}`}</MathBlock>
        <p><strong>Check:</strong> at <M>{r`(1, 1, 1)`}</M> the form is <M>{r`1 + 4 - 1 + 6 - 1 = 9`}</M>. That has to be the sum of all nine entries: <M>{r`4 + 2 \cdot 3 - 2 \cdot \tfrac12 = 9`}</M>.</p>
      </>
    ),
  },
  {
    id: "qf-a2", band: 1,
    statement: <><M>{r`B = \begin{pmatrix}1&5\\-1&3\end{pmatrix}`}</M> isn&rsquo;t symmetric. Which number stands off the diagonal of the symmetric matrix with the same quadratic form? And what is{" "}
      <M>{r`\mathbf x^\top B\mathbf x`}</M> at <M>{r`\mathbf x = (2, -1)`}</M>?</>,
    answer: r`2,\ \ -1`, verify: "2, -1",
    solution: (
      <>
        <p>The symmetric part has <M>{r`\tfrac12(5 - 1) = 2`}</M> in both places. So the form is <M>{r`x^2 + 4xy + 3y^2`}</M>, and at <M>{r`(2, -1)`}</M> it&rsquo;s <M>{r`4 - 8 + 3 = -1`}</M>.</p>
        <p><strong>Check:</strong> with <M>B</M> itself: <M>{r`B\mathbf x = (-3, -5)`}</M>, and <M>{r`2 \cdot (-3) + (-1) \cdot (-5) = -1`}</M>. The same.</p>
      </>
    ),
  },
  {
    id: "qf-a3", band: 1, many: true,
    statement: <>Which of these matrices are positive definite?</>,
    options: opts(<M>{r`\begin{pmatrix}3&-2\\-2&2\end{pmatrix}`}</M>, <M>{r`\begin{pmatrix}2&3\\3&4\end{pmatrix}`}</M>, <M>{r`\begin{pmatrix}-2&1\\1&-3\end{pmatrix}`}</M>, <M>{r`\begin{pmatrix}3&3\\3&4\end{pmatrix}`}</M>),
    verify: "A, D",
    solution: (
      <>
        <p>Upper left entry and determinant must both be positive. A has 3 and <M>{r`6 - 4 = 2`}</M>, D has 3 and <M>{r`12 - 9 = 3`}</M>.</p>
        <p><strong>B</strong> has determinant <M>{r`8 - 9 = -1`}</M>, a saddle. At <M>{r`(3, -2)`}</M> the form is <M>{r`18 - 36 + 16 = -2`}</M>.</p>
        <p><strong>C</strong> has determinant 5, but at <M>{r`(1, 0)`}</M> its form is −2. It&rsquo;s a dome.</p>
        <p><strong>Check:</strong> A has negative entries and passes. B has only positive ones and fails. In a 2 by 2 matrix the sign off the diagonal doesn&rsquo;t matter, only the size.</p>
      </>
    ),
  },
  {
    id: "qf-a4", band: 1,
    statement: <>Between which two numbers does <M>{r`\dfrac{3x^2 + 2xy + 3y^2}{x^2 + y^2}`}</M> lie for all <M>{r`(x, y) \ne (0, 0)`}</M>? Give the smallest value and then the largest.</>,
    answer: r`2,\ \ 4`, verify: "2, 4",
    solution: (
      <>
        <p>That&rsquo;s <M>{r`\mathbf x^\top A\mathbf x / \mathbf x^\top\mathbf x`}</M> with <M>{r`A = \begin{pmatrix}3&1\\1&3\end{pmatrix}`}</M>. Trace 6 and determinant 8 give the eigenvalues 2 and 4.</p>
        <p><strong>Check:</strong> both are reached: <M>{r`(1, -1)`}</M> gives <M>{r`\tfrac42 = 2`}</M> and <M>{r`(1, 1)`}</M> gives <M>{r`\tfrac82 = 4`}</M>.</p>
      </>
    ),
  },
  {
    id: "qf-a5", band: 1, many: true,
    statement: <><M>q</M> is a quadratic form in two variables, and <M>{r`q(1, 2) = 3`}</M>. Which statements must be true?</>,
    options: opts(<><M>{r`q(-1, -2) = 3`}</M></>, <><M>{r`q(2, 4) = 6`}</M></>, <><M>{r`q(0, 0) = 0`}</M></>, <><M>q</M> is positive definite.</>),
    verify: "A, C",
    solution: (
      <>
        <p>Multiply the point by <M>t</M>, and the height is multiplied by <M>{r`t^2`}</M>. With <M>{r`t = -1`}</M> nothing changes, and <M>{r`t = 0`}</M> gives 0.</p>
        <p><strong>B</strong>: the factor is 4, so <M>{r`q(2, 4) = 12`}</M>.</p>
        <p><strong>D</strong> fails for <M>{r`q = 7x^2 - y^2`}</M>. There <M>{r`q(1, 2) = 7 - 4 = 3`}</M>, and <M>{r`q(0, 1) = -1`}</M>.</p>
        <p><strong>Check:</strong> one height tells you about one line through the origin, and about nothing else.</p>
      </>
    ),
  },
  {
    id: "qf-b1", band: 2,
    statement: <>The form <M>{r`kx^2 + 4xy + (k + 3)y^2`}</M> is positive definite for all <M>k</M> above some number <M>p</M>, and negative definite for all <M>k</M> below some number <M>s</M>. In between it&rsquo;s
      neither. Find <M>p</M> and <M>s</M>.</>,
    answer: r`1,\ \ -4`, verify: "1, -4",
    solution: (
      <>
        <MathBlock>{r`\det A = k(k + 3) - 4 = k^2 + 3k - 4 = (k - 1)(k + 4)`}</MathBlock>
        <p>It&rsquo;s positive for <M>{r`k > 1`}</M> and for <M>{r`k < -4`}</M>. In the first case the upper left entry <M>k</M> is positive, so it&rsquo;s a bowl. In the second it&rsquo;s negative, so
          it&rsquo;s a dome.</p>
        <p><strong>Check:</strong> <M>{r`k = 0`}</M> lies in between, and there <M>{r`4xy + 3y^2`}</M> is 7 at <M>{r`(1, 1)`}</M> and −1 at <M>{r`(1, -1)`}</M>. A saddle.</p>
      </>
    ),
  },
  {
    id: "qf-b2", band: 2, many: true,
    statement: <>You know only the three leading minors <M>{r`d_1, d_2, d_3`}</M> of a symmetric 3 by 3 matrix. Which conclusions are right?</>,
    options: opts(<><M>{r`2, 1, 3`}</M>: positive definite</>, <><M>{r`-2, 1, -3`}</M>: negative definite</>, <><M>{r`-1, -2, -3`}</M>: negative definite</>, <><M>{r`1, 0, 0`}</M>: positive semidefinite</>),
    verify: "A, B",
    solution: (
      <>
        <p>A: all positive. B: the signs are <M>{r`-, +, -`}</M>, which is the pattern for a dome.</p>
        <p><strong>C</strong>: <M>{r`d_2 < 0`}</M> means that the upper left 2 by 2 corner is a saddle already. An example is the diagonal matrix with −1, 2, <M>{r`\tfrac32`}</M>.</p>
        <p><strong>D</strong> fails for the diagonal matrix with 1, 0, −1. Its leading minors are 1, 0, 0, and at <M>{r`(0, 0, 1)`}</M> the form is −1.</p>
        <p><strong>Check:</strong> for D you&rsquo;d need the other principal minors as well, such as the lower right entry by itself.</p>
      </>
    ),
  },
  {
    id: "qf-b3", band: 2,
    statement: <>Find the numbers in <M>{r`x^2 + 5y^2 + cz^2 + 4xy + 2xz + 6yz`}</M>{" "}<M>{r`= (x + \alpha y + \beta z)^2 + (y + \gamma z)^2 + (c - \delta)z^2`}</M>. Give{" "}
      <M>{r`\alpha, \beta, \gamma, \delta`}</M>.</>,
    answer: r`2,\ \ 1,\ \ 1,\ \ 2`, verify: "2, 1, 1, 2",
    solution: (
      <>
        <p>Everything with <M>x</M> goes into the first square: <M>{r`(x + 2y + z)^2`}</M>. It also contains <M>{r`4y^2 + z^2 + 4yz`}</M>, so take that away from the rest:</p>
        <MathBlock>{r`y^2 + 2yz + (c - 1)z^2 = (y + z)^2 + (c - 2)z^2.`}</MathBlock>
        <p><strong>Check:</strong> the numbers in front are the pivots 1, 1 and <M>{r`c - 2`}</M>. So the determinant is <M>{r`c - 2`}</M>, and the form is positive definite exactly for{" "}
          <M>{r`c > 2`}</M>.</p>
      </>
    ),
  },
  {
    id: "qf-b4", band: 2, many: true,
    statement: <><M>A</M> and <M>B</M> are positive definite, with the same size. Which of these are then always positive definite?</>,
    options: opts(<><M>{r`A^{-1} + B`}</M></>, <><M>{r`A - B`}</M></>, <><M>{r`S^\top AS`}</M>, for every square <M>S</M></>, <><M>{r`A^3`}</M></>),
    verify: "A, D",
    solution: (
      <>
        <p>A: the eigenvalues of <M>{r`A^{-1}`}</M> are <M>{r`\tfrac1\lambda > 0`}</M>, and two bowls add up to a bowl. D: <M>{r`A^3`}</M> is symmetric, with eigenvalues <M>{r`\lambda^3 > 0`}</M>.</p>
        <p><strong>B</strong> fails for <M>{r`A = I, B = 2I`}</M>.</p>
        <p><strong>C</strong> fails for <M>{r`S = 0`}</M>, and for every <M>S</M> without an inverse. If <M>{r`S\mathbf x = \mathbf 0`}</M>, the height at <M>{r`\mathbf x`}</M> is 0. It&rsquo;s only positive
          semidefinite.</p>
        <p><strong>Check:</strong> with 1 by 1 matrices, which are positive numbers <M>a</M> and <M>b</M>, the four are <M>{r`\tfrac1a + b`}</M>, <M>{r`a - b`}</M>, <M>{r`s^2a`}</M> and <M>{r`a^3`}</M>.</p>
      </>
    ),
  },
  {
    id: "qf-b5", band: 2,
    statement: <>The columns of <M>A</M> are <M>{r`(1, 2, -1)`}</M> and <M>{r`(3, k, -3)`}</M>. For which <M>k</M> is <M>{r`A^\top A`}</M> not positive definite? For that <M>k</M>, the form of{" "}
      <M>{r`A^\top A`}</M> has height 0 at a point <M>{r`(t, -1)`}</M>. Find <M>t</M>.</>,
    answer: r`6,\ \ 3`, verify: "6, 3",
    solution: (
      <>
        <p>The height is <M>{r`|A\mathbf x|^2`}</M>. It&rsquo;s 0 away from the origin only if the columns are dependent: the second must be 3 times the first, so <M>{r`k = 6`}</M>. Then 3 times the first column
          minus the second is <M>{r`\mathbf 0`}</M>.</p>
        <p><strong>Check:</strong> the long way, <M>{r`A^\top A = \begin{pmatrix}6&6 + 2k\\6 + 2k&18 + k^2\end{pmatrix}`}</M> has determinant <M>{r`2k^2 - 24k + 72 = 2(k - 6)^2`}</M>. It&rsquo;s never negative, and
          0 only at 6.</p>
      </>
    ),
  },
  {
    id: "qf-b6", band: 2,
    statement: <>The curve <M>{r`37x^2 - 18xy + 13y^2 = 160`}</M> is an ellipse round the origin. How long is its longer half-axis, how long is the shorter one, and what&rsquo;s the slope of the line on which the longer one
      lies?</>,
    answer: r`4,\ \ 2,\ \ 3`, verify: "4, 2, 3",
    solution: (
      <>
        <p><M>{r`A = \begin{pmatrix}37&-9\\-9&13\end{pmatrix}`}</M> has trace 50 and determinant <M>{r`481 - 81 = 400`}</M>, so the eigenvalues are 10 and 40. At distance <M>s</M> along an eigenvector the height is{" "}
          <M>{r`\lambda s^2`}</M>:</p>
        <MathBlock>{r`10s^2 = 160: \; s = 4, \qquad 40s^2 = 160: \; s = 2.`}</MathBlock>
        <p>The longer one belongs to 10. <M>{r`(A - 10I)\mathbf x = \mathbf 0`}</M> reads <M>{r`27x - 9y = 0`}</M>, so <M>{r`y = 3x`}</M>.</p>
        <p><strong>Check:</strong> at <M>{r`(1, 3)`}</M> the form is <M>{r`37 - 54 + 117 = 100`}</M>, and <M>{r`10 \cdot |\mathbf x|^2 = 10 \cdot 10`}</M>.</p>
      </>
    ),
  },
  {
    id: "qf-b7", band: 2, many: true,
    statement: <>At a point both partial derivatives of <M>f</M> are 0, and <M>H</M> is the matrix of its second derivatives there. Which conclusions are right?</>,
    options: opts(<><M>{r`H = \begin{pmatrix}2&1\\1&3\end{pmatrix}`}</M>: local minimum</>, <><M>{r`H = \begin{pmatrix}1&2\\2&3\end{pmatrix}`}</M>: local minimum</>, <><M>{r`H = \begin{pmatrix}-2&0\\0&0\end{pmatrix}`}</M>: local maximum</>, <><M>{r`H = \begin{pmatrix}-1&2\\2&-5\end{pmatrix}`}</M>: local maximum</>),
    verify: "A, D",
    solution: (
      <>
        <p>A has 2 and determinant 5: a bowl. D has −1 and determinant 1: a dome.</p>
        <p><strong>B</strong> has determinant −1, so it&rsquo;s a saddle. Both diagonal entries are positive, and still the ground falls in the direction <M>{r`(3, -2)`}</M>, where the form is{" "}
          <M>{r`9 - 24 + 12 = -3`}</M>.</p>
        <p><strong>C</strong> is only negative semidefinite. For <M>{r`f = -x^2 + y^4`}</M> this is the <M>H</M> at the origin, and <M>f</M> rises along the <M>y</M>-axis.</p>
        <p><strong>Check:</strong> <M>{r`-x^2 - y^4`}</M> has the same <M>H</M> as in C, and there it <em>is</em> a maximum. So <M>H</M> can&rsquo;t decide.</p>
      </>
    ),
  },
  {
    id: "qf-b8", band: 2,
    statement: <><M>{r`\begin{pmatrix}0&p&q\\p&2&3\\q&3&s\end{pmatrix}`}</M> is positive semidefinite. Find <M>p</M>, <M>q</M> and the smallest possible <M>s</M>.</>,
    answer: r`0,\ \ 0,\ \ \tfrac92`, verify: "0, 0, 9/2",
    solution: (
      <>
        <p>Rows 1 and 2 with the same columns give the principal minor <M>{r`0 \cdot 2 - p^2`}</M>. It mustn&rsquo;t be negative, so <M>{r`p = 0`}</M>. Rows 1 and 3 give <M>{r`q = 0`}</M> in the same way. Rows 2 and 3
          give <M>{r`2s - 9 \ge 0`}</M>.</p>
        <p>At <M>{r`s = \tfrac92`}</M> it works: the form is <M>{r`2(y + \tfrac32z)^2`}</M>.</p>
        <p><strong>Check:</strong> without minors: at <M>{r`(t, 1, 0)`}</M> the height is <M>{r`2pt + 2`}</M>. For <M>{r`p \ne 0`}</M> some <M>t</M> makes it negative. A 0 on the diagonal of a positive semidefinite
          matrix always clears its whole row.</p>
      </>
    ),
  },
  {
    id: "qf-c1", band: 3,
    statement: <>In a 6 by 6 matrix <M>A</M>, the entry <M>{r`a_{ij}`}</M> is the smaller one of <M>i</M> and <M>j</M>. (So the first row is all ones, and the second is 1, 2, 2, 2, 2, 2.) What is{" "}
      <M>{r`\mathbf x^\top A\mathbf x`}</M> for <M>{r`\mathbf x = (1, -1, 1, -1, 1, -1)`}</M>? And what is <M>{r`\det A`}</M>?</>,
    hints: [<span key="1">Look at the 3 by 3 version. Start completing the square with everything that contains <M>{r`x_1`}</M>. What&rsquo;s left?</span>, <span key="2">The first square is <M>{r`(x_1 + x_2 + \cdots + x_6)^2`}</M>, and the rest is the same kind of matrix, one size smaller.</span>],
    answer: r`3,\ \ 1`, verify: "3, 1",
    technique: "see the matrix as a sum of squares",
    solution: (
      <>
        <p>Take away the square of the total, which is a matrix full of ones. The first row and column become 0, and the other entries are one smaller: the same pattern in 5 by 5. So</p>
        <MathBlock>{r`\mathbf x^\top A\mathbf x = (x_1 + \cdots + x_6)^2 + (x_2 + \cdots + x_6)^2 + \cdots + x_6^2.`}</MathBlock>
        <p>For this <M>{r`\mathbf x`}</M> the six sums are 0, −1, 0, −1, 0, −1. That gives 3. All the numbers in front of the squares are 1, and those are the pivots. So the determinant is 1.</p>
        <p><strong>Check:</strong> for 2 by 2: <M>{r`\det\begin{pmatrix}1&1\\1&2\end{pmatrix} = 1`}</M>. And the matrix is positive definite, which you can&rsquo;t tell from its entries at a glance.</p>
      </>
    ),
  },
  {
    id: "qf-c2", band: 3,
    statement: <>Five measurements all have variance 1, and every two of them have the same covariance <M>c</M>. What are the smallest and the largest possible <M>c</M>?</>,
    hints: [<span key="1">The covariance matrix must be positive semidefinite. In which direction do all the covariances work together?</span>, <span key="2">Try <M>{r`(1, 1, 1, 1, 1)`}</M>, and then a vector whose entries add up to 0.</span>],
    answer: r`-\tfrac14,\ \ 1`, verify: "-1/4, 1",
    technique: "test the directions that the pattern suggests",
    solution: (
      <>
        <p>At <M>{r`(1, 1, 1, 1, 1)`}</M> the height is the sum of all 25 entries: <M>{r`5 + 20c \ge 0`}</M>, so <M>{r`c \ge -\tfrac14`}</M>. At <M>{r`(1, -1, 0, 0, 0)`}</M> it&rsquo;s{" "}
          <M>{r`2 - 2c \ge 0`}</M>, so <M>{r`c \le 1`}</M>.</p>
        <p>These two are enough. The matrix is <M>{r`(1 - c)I`}</M> plus <M>c</M> times the matrix of ones. Its eigenvectors are the all-ones vector, with the eigenvalue <M>{r`1 + 4c`}</M>, and the vectors whose entries
          add up to 0, with <M>{r`1 - c`}</M>.</p>
        <p><strong>Check:</strong> for two measurements the same argument gives −1 to 1, as it should. Five things can&rsquo;t all be strongly opposed to each other.</p>
      </>
    ),
  },
  {
    id: "qf-c3", band: 3,
    statement: <>How many positive, how many negative and how many zero eigenvalues does the matrix of <M>{r`(x + y)^2 + (y + z)^2 - (x - z)^2`}</M> have?</>,
    hints: [<span key="1">Two plus signs and one minus sign would be too quick. Are the three brackets independent?</span>, <span key="2">Call the first two brackets <M>u</M> and <M>v</M>. What&rsquo;s the third one?</span>],
    answer: r`1,\ \ 1,\ \ 1`, verify: "1, 1, 1",
    technique: "only independent squares may be counted",
    solution: (
      <>
        <p>With <M>{r`u = x + y`}</M> and <M>{r`v = y + z`}</M>, the third bracket is <M>{r`u - v`}</M>:</p>
        <MathBlock>{r`u^2 + v^2 - (u - v)^2 = 2uv = \tfrac12(u + v)^2 - \tfrac12(u - v)^2.`}</MathBlock>
        <p>One plus and one minus, from two independent brackets. The third direction is flat: <M>{r`u = v = 0`}</M>.</p>
        <p><strong>Check:</strong> multiplied out, the matrix is <M>{r`\begin{pmatrix}0&1&1\\1&2&1\\1&1&0\end{pmatrix}`}</M>. It sends <M>{r`(1, -1, 1)`}</M> to <M>{r`\mathbf 0`}</M>, and its trace is 2.</p>
      </>
    ),
  },
  {
    id: "qf-c4", band: 3,
    statement: <>Let <M>{r`x_1^2 + x_2^2 + x_3^2 + x_4^2 = 1`}</M>. What are the largest and the smallest value of <M>{r`x_1x_2 + x_2x_3 + x_3x_4 + x_4x_1`}</M>?</>,
    hints: [<span key="1">Four products that go round in a ring. Which factors do they share?</span>, <span key="2">Factor it into two brackets, one with <M>{r`x_1, x_3`}</M> and one with <M>{r`x_2, x_4`}</M>.</span>],
    answer: r`1,\ \ -1`, verify: "1, -1",
    technique: "factor before you build the matrix",
    solution: (
      <>
        <p>It&rsquo;s <M>{r`uv`}</M> with <M>{r`u = x_1 + x_3`}</M> and <M>{r`v = x_2 + x_4`}</M>. Since <M>{r`(u - v)^2 \ge 0`}</M> and <M>{r`(x_1 - x_3)^2 \ge 0`}</M>,</p>
        <MathBlock>{r`uv \le \tfrac12(u^2 + v^2), \qquad u^2 \le 2(x_1^2 + x_3^2), \qquad v^2 \le 2(x_2^2 + x_4^2).`}</MathBlock>
        <p>Together: <M>{r`uv \le 1`}</M>. With all four equal to <M>{r`\tfrac12`}</M> you get there. Turn the signs of <M>{r`x_2`}</M> and <M>{r`x_4`}</M> round, and every value becomes its negative. So the smallest one is
          −1.</p>
        <p><strong>Check:</strong> the matrix has <M>{r`\tfrac12`}</M> for each pair of neighbours in the ring. Each row adds up to 1, so 1 is an eigenvalue, with the eigenvector of all ones.</p>
      </>
    ),
  },
];
