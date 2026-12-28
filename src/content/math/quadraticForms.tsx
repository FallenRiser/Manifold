import { Solve } from "@/components/Solve";
import { M } from "@/components/Math";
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
      <Solve
        idea={<>In <M>{r`\mathbf x^\top A\mathbf x`}</M>, the entry <M>{r`a_{12}`}</M> is multiplied by <M>{r`xy`}</M>, and so is <M>{r`a_{21}`}</M>. In a symmetric matrix the two are equal, so together they give <M>{r`2a_{12}\,xy`}</M>. That’s why each <strong>mixed</strong> term is split in half. The squares go on the diagonal unchanged.</>}
        steps={[
          { do: <>The squares: <M>{r`x^2`}</M> has 1, <M>{r`y^2`}</M> has 4 and <M>{r`z^2`}</M> has <M>{r`-1`}</M>. They go on the diagonal.</> },
          { do: <><M>{r`6xy`}</M> is shared between two places.</>, math: r`a_{12} = \frac62 = 3` },
          { do: <><M>{r`-xz`}</M> has <M>{r`-1`}</M> in front. It’s shared between two places as well.</>, math: r`a_{13} = -\frac12` },
          { do: <>There’s no term with <M>{r`yz`}</M>, so its two places hold 0.</>, math: r`a_{23} = 0` },
          { do: <>So the whole matrix is</>, math: r`A = \begin{pmatrix}1&3&-\frac12\\3&4&0\\-\frac12&0&-1\end{pmatrix}` },
        ]}
        check={<>At <M>{r`(1, 1, 1)`}</M> the form is <M>{r`1 + 4 - 1 + 6 - 1 = 9`}</M>. And <M>{r`\mathbf x^\top A\mathbf x`}</M> at that point is the sum of all nine entries: <M>{r`1 + 4 - 1 + 2 \cdot 3 + 2 \cdot \left(-\tfrac12\right) + 0 = 9`}</M>.</>}
      />
    ),
  },
  {
    id: "qf-a2", band: 1,
    statement: <><M>{r`B = \begin{pmatrix}1&5\\-1&3\end{pmatrix}`}</M> isn&rsquo;t symmetric. Which number stands off the diagonal of the symmetric matrix with the same quadratic form? And what is{" "}
      <M>{r`\mathbf x^\top B\mathbf x`}</M> at <M>{r`\mathbf x = (2, -1)`}</M>?</>,
    answer: r`2,\ \ -1`, verify: "2, -1",
    solution: (
      <Solve
        idea={<>A quadratic form only sees the <strong>sum</strong> of the two entries off the diagonal, because both are multiplied by <M>{r`xy`}</M>. So you may replace each by their average. That gives the symmetric matrix with the same form.</>}
        steps={[
          { do: <>The entries off the diagonal are 5 and <M>{r`-1`}</M>. Take the average.</>, math: r`\frac{5 + (-1)}{2} = 2` },
          { do: <>So the form is</>, math: r`x^2 + 4xy + 3y^2`, why: <>The 4 is <M>{r`5 - 1`}</M>, or twice the average.</> },
          { do: <>Put in <M>{r`x = 2`}</M> and <M>{r`y = -1`}</M>.</>, math: r`4 + 4 \cdot 2 \cdot (-1) + 3 \cdot 1 = 4 - 8 + 3 = -1` },
        ]}
        check={<>Do it with <M>{r`B`}</M> itself. <M>{r`B(2, -1) = (2 - 5,\ -2 - 3) = (-3, -5)`}</M>. Then <M>{r`(2, -1) \cdot (-3, -5) = -6 + 5 = -1`}</M>. The same.</>}
      />
    ),
  },
  {
    id: "qf-a3", band: 1, many: true,
    statement: <>Which of these matrices are positive definite?</>,
    options: opts(<M>{r`\begin{pmatrix}3&-2\\-2&2\end{pmatrix}`}</M>, <M>{r`\begin{pmatrix}2&3\\3&4\end{pmatrix}`}</M>, <M>{r`\begin{pmatrix}-2&1\\1&-3\end{pmatrix}`}</M>, <M>{r`\begin{pmatrix}3&3\\3&4\end{pmatrix}`}</M>),
    verify: "A, D",
    solution: (
      <Solve
        idea={<><strong>Positive definite</strong> means: <M>{r`\mathbf x^\top A\mathbf x`}</M> is above 0 for every <M>{r`\mathbf x`}</M> except <M>{r`\mathbf 0`}</M>, so the surface is a bowl. For a symmetric 2 by 2 matrix two numbers decide it: the upper left entry must be positive, <strong>and</strong> the determinant must be positive.</>}
        choices={[
          <>The first entry, 3, is positive. The determinant is <M>{r`3 \cdot 2 - 4 = 2`}</M>, and that’s positive too. So it’s a bowl.</>,
          <>2 is positive, but <M>{r`2 \cdot 4 - 9 = -1`}</M> isn’t. A saddle. For example at <M>{r`(3, -2)`}</M>: <M>{r`18 - 36 + 16 = -2`}</M>.</>,
          <>The upper left entry is <M>{r`-2`}</M>. At <M>{r`(1, 0)`}</M> the form is already <M>{r`-2`}</M>. The determinant is <M>{r`6 - 1 = 5`}</M>, so it’s a dome.</>,
          <>The first entry, 3, is positive. The determinant is <M>{r`3 \cdot 4 - 9 = 3`}</M>, and that’s positive too. So it’s a bowl.</>,
        ]}
        right="A, D"
        check={<>Don’t judge by the signs of the entries. A has negative ones and passes, B has only positive ones and fails. What matters is whether the diagonal is strong enough against the entries beside it: in A, <M>{r`3 \cdot 2`}</M> beats <M>{r`2^2`}</M>, and in B, <M>{r`2 \cdot 4`}</M> doesn’t beat <M>{r`3^2`}</M>.</>}
      />
    ),
  },
  {
    id: "qf-a4", band: 1,
    statement: <>Between which two numbers does <M>{r`\dfrac{3x^2 + 2xy + 3y^2}{x^2 + y^2}`}</M> lie for all <M>{r`(x, y) \ne (0, 0)`}</M>? Give the smallest value and then the largest.</>,
    answer: r`2,\ \ 4`, verify: "2, 4",
    solution: (
      <Solve
        idea={<>The expression is <M>{r`\tfrac{\mathbf x^\top A\mathbf x}{\mathbf x^\top\mathbf x}`}</M>: the form divided by the squared length. It depends only on the direction. Along an eigenvector it’s exactly the eigenvalue, and in every other direction it’s a mix of them. So it runs from the smallest eigenvalue to the largest.</>}
        steps={[
          { do: <>Write the matrix. The <M>{r`2xy`}</M> is split into 1 and 1.</>, math: r`A = \begin{pmatrix}3&1\\1&3\end{pmatrix}` },
          { do: <>Trace 6 and determinant <M>{r`9 - 1 = 8`}</M>. Two numbers with sum 6 and product 8:</>, math: r`2 \text{ and } 4` },
          { do: <>So the expression lies between them.</>, math: r`2 \le \frac{3x^2 + 2xy + 3y^2}{x^2 + y^2} \le 4` },
        ]}
        check={<>Both ends are reached. At <M>{r`(1, -1)`}</M>: <M>{r`\tfrac{3 - 2 + 3}{2} = 2`}</M>. At <M>{r`(1, 1)`}</M>: <M>{r`\tfrac{3 + 2 + 3}{2} = 4`}</M>. And at <M>{r`(1, 0)`}</M> it’s 3, right in between.</>}
      />
    ),
  },
  {
    id: "qf-a5", band: 1, many: true,
    statement: <><M>q</M> is a quadratic form in two variables, and <M>{r`q(1, 2) = 3`}</M>. Which statements must be true?</>,
    options: opts(<><M>{r`q(-1, -2) = 3`}</M></>, <><M>{r`q(2, 4) = 6`}</M></>, <><M>{r`q(0, 0) = 0`}</M></>, <><M>q</M> is positive definite.</>),
    verify: "A, C",
    solution: (
      <Solve
        idea={<>Every term of a quadratic form has two factors from the point: <M>{r`x^2`}</M>, <M>{r`xy`}</M> or <M>{r`y^2`}</M>. So if you multiply the point by <M>{r`t`}</M>, the value is multiplied by <M>{r`t^2`}</M>. One known value therefore tells you the value on the whole line through the origin and that point, and nothing about other directions.</>}
        choices={[
          <>Both variables are multiplied by <M>{r`-1`}</M>. A quadratic form then gets the factor <M>{r`(-1)^2 = 1`}</M>. So the value stays 3.</>,
          <>That’s <M>{r`t = 2`}</M>, so the factor is 4: <M>{r`q(2, 4) = 4 \cdot 3 = 12`}</M>, not 6.</>,
          <>Every term of a quadratic form has a square or a product of two variables in it. If both variables are 0, every term is 0, so the sum is 0.</>,
          <>Take <M>{r`q = 7x^2 - y^2`}</M>. Then <M>{r`q(1, 2) = 7 - 4 = 3`}</M>, as given. But <M>{r`q(0, 1) = -1`}</M>.</>,
        ]}
        right="A, C"
        check={<>Try A and B with the form in D: <M>{r`q(-1, -2) = 7 - 4 = 3`}</M> and <M>{r`q(2, 4) = 28 - 16 = 12`}</M>.</>}
      />
    ),
  },
  {
    id: "qf-b1", band: 2,
    statement: <>The form <M>{r`kx^2 + 4xy + (k + 3)y^2`}</M> is positive definite for all <M>k</M> above some number <M>p</M>, and negative definite for all <M>k</M> below some number <M>s</M>. In between it&rsquo;s
      neither. Find <M>p</M> and <M>s</M>.</>,
    answer: r`1,\ \ -4`, verify: "1, -4",
    solution: (
      <Solve
        idea={<>The form is a <strong>bowl</strong> if the upper left entry and the determinant are both positive. It’s a <strong>dome</strong> if the determinant is positive and the upper left entry negative. With a negative determinant it’s a saddle. So first find where the determinant is positive.</>}
        steps={[
          { do: <>Write the matrix and its determinant. <M>{r`4xy`}</M> is split into 2 and 2.</>, math: r`\begin{vmatrix}k&2\\2&k + 3\end{vmatrix} = k(k + 3) - 4 = k^2 + 3k - 4` },
          { do: <>Factor it. Product <M>{r`-4`}</M> and sum 3:</>, math: r`(k - 1)(k + 4)` },
          { do: <>It’s positive if both brackets have the same sign.</>, math: r`k > 1 \quad \text{or} \quad k < -4` },
          { do: <>For <M>{r`k > 1`}</M> the upper left entry <M>{r`k`}</M> is positive: a bowl. For <M>{r`k < -4`}</M> it’s negative: a dome.</>, math: r`p = 1, \qquad s = -4` },
        ]}
        check={<>Try one value in between, <M>{r`k = 0`}</M>: <M>{r`4xy + 3y^2`}</M> is <M>{r`4 + 3 = 7`}</M> at <M>{r`(1, 1)`}</M> and <M>{r`-4 + 3 = -1`}</M> at <M>{r`(1, -1)`}</M>. Both signs, so it’s a saddle. And <M>{r`k = 2`}</M> gives <M>{r`2x^2 + 4xy + 5y^2`}</M> with determinant <M>{r`10 - 4 = 6`}</M>, a bowl.</>}
      />
    ),
  },
  {
    id: "qf-b2", band: 2, many: true,
    statement: <>You know only the three leading minors <M>{r`d_1, d_2, d_3`}</M> of a symmetric 3 by 3 matrix. Which conclusions are right?</>,
    options: opts(<><M>{r`2, 1, 3`}</M>: positive definite</>, <><M>{r`-2, 1, -3`}</M>: negative definite</>, <><M>{r`-1, -2, -3`}</M>: negative definite</>, <><M>{r`1, 0, 0`}</M>: positive semidefinite</>),
    verify: "A, B",
    solution: (
      <Solve
        idea={<>The leading minors are the determinants of the upper left corners of size 1, 2 and 3. All positive: <strong>positive definite</strong>. Signs <M>{r`-, +, -`}</M>: <strong>negative definite</strong>, because <M>{r`-A`}</M> then has only positive ones, and turning all signs of a matrix turns the determinant for odd sizes. For “semidefinite” the leading ones aren’t enough.</>}
        choices={[
          <>A symmetric matrix is positive definite exactly if all its leading minors are positive. 2, 1 and 3 are all above 0, so the conclusion is right.</>,
          <>For a dome, the minors must have the signs <M>{r`-, +, -`}</M> in turn. <M>{r`-2`}</M>, 1 and <M>{r`-3`}</M> do exactly that. So the conclusion is right.</>,
          <><M>{r`d_2`}</M> is negative. So the upper left 2 by 2 corner is a saddle already, and the whole form takes both signs. The diagonal matrix with <M>{r`-1`}</M>, 2 and <M>{r`\tfrac32`}</M> has these minors.</>,
          <>The diagonal matrix with 1, 0 and <M>{r`-1`}</M> has the minors 1, 0 and 0. But at <M>{r`(0, 0, 1)`}</M> its form is <M>{r`-1`}</M>.</>,
        ]}
        right="A, B"
        check={<>For B take the diagonal matrix with <M>{r`-2`}</M>, <M>{r`-\tfrac12`}</M> and <M>{r`-3`}</M>: <M>{r`d_1 = -2`}</M>, <M>{r`d_2 = 1`}</M>, <M>{r`d_3 = -3`}</M>. All entries negative, so it’s a dome. For D you’d also need the other corners, such as the lower right entry alone.</>}
      />
    ),
  },
  {
    id: "qf-b3", band: 2,
    statement: <>Find the numbers in <M>{r`x^2 + 5y^2 + cz^2 + 4xy + 2xz + 6yz`}</M>{" "}<M>{r`= (x + \alpha y + \beta z)^2 + (y + \gamma z)^2 + (c - \delta)z^2`}</M>. Give{" "}
      <M>{r`\alpha, \beta, \gamma, \delta`}</M>.</>,
    answer: r`2,\ \ 1,\ \ 1,\ \ 2`, verify: "2, 1, 1, 2",
    solution: (
      <Solve
        idea={<>This is <strong>completing the square</strong> with three unknowns. Put everything that contains <M>{r`x`}</M> into the first square. That square also brings terms without <M>{r`x`}</M> that you didn’t want, so take them away from the rest. Then do the same with <M>{r`y`}</M>. The numbers that come out are the ones from elimination.</>}
        steps={[
          { do: <>All terms with <M>{r`x`}</M> are <M>{r`x^2 + 4xy + 2xz`}</M>. Half of 4 and half of 2 go into the bracket.</>, math: r`(x + 2y + z)^2 = x^2 + 4y^2 + z^2 + 4xy + 2xz + 4yz`, why: <>So <M>{r`\alpha = 2`}</M> and <M>{r`\beta = 1`}</M>.</> },
          { do: <>Take the extra terms <M>{r`4y^2 + z^2 + 4yz`}</M> away from what the form has left, <M>{r`5y^2 + cz^2 + 6yz`}</M>.</>, math: r`y^2 + (c - 1)z^2 + 2yz` },
          { do: <>Now the terms with <M>{r`y`}</M>. Half of 2 goes into the bracket.</>, math: r`(y + z)^2 = y^2 + 2yz + z^2`, why: <>So <M>{r`\gamma = 1`}</M>.</> },
          { do: <>Take the extra <M>{r`z^2`}</M> away.</>, math: r`(c - 1)z^2 - z^2 = (c - 2)z^2`, why: <>So <M>{r`\delta = 2`}</M>.</> },
        ]}
        check={<>Test one point, <M>{r`(1, 1, 1)`}</M>. The form is <M>{r`1 + 5 + c + 4 + 2 + 6 = 18 + c`}</M>. The squares give <M>{r`(1 + 2 + 1)^2 + (1 + 1)^2 + c - 2 = 16 + 4 + c - 2 = 18 + c`}</M>. And you can read off that it’s a bowl exactly for <M>{r`c > 2`}</M>.</>}
      />
    ),
  },
  {
    id: "qf-b4", band: 2, many: true,
    statement: <><M>A</M> and <M>B</M> are positive definite, with the same size. Which of these are then always positive definite?</>,
    options: opts(<><M>{r`A^{-1} + B`}</M></>, <><M>{r`A - B`}</M></>, <><M>{r`S^\top AS`}</M>, for every square <M>S</M></>, <><M>{r`A^3`}</M></>),
    verify: "A, D",
    solution: (
      <Solve
        idea={<>A symmetric matrix is positive definite exactly when all its eigenvalues are positive. The sum of two bowls is a bowl again: at every point you add two positive heights. For the rest, test with very simple matrices, even 1 by 1: a positive definite 1 by 1 matrix is just a positive number.</>}
        choices={[
          <><M>{r`A^{-1}`}</M> has the eigenvalues <M>{r`\tfrac1\lambda`}</M>, all positive. So it’s a bowl, and a bowl plus a bowl is a bowl.</>,
          <>Take <M>{r`A = I`}</M> and <M>{r`B = 2I`}</M>. Both are bowls. But <M>{r`A - B = -I`}</M> is a dome. So a difference needn’t be positive definite.</>,
          <>With <M>{r`S = 0`}</M> you get the zero matrix, whose height is 0 everywhere. It works only if <M>{r`S`}</M> has an inverse. Otherwise some <M>{r`\mathbf x \ne \mathbf 0`}</M> has <M>{r`S\mathbf x = \mathbf 0`}</M> and the height 0.</>,
          <><M>{r`A^3`}</M> is symmetric with the eigenvalues <M>{r`\lambda^3`}</M>, all positive.</>,
        ]}
        right="A, D"
        check={<>With numbers <M>{r`a, b > 0`}</M> the four are <M>{r`\tfrac1a + b`}</M>, <M>{r`a - b`}</M>, <M>{r`s^2a`}</M> and <M>{r`a^3`}</M>. The first and the last are always positive. The second can be negative, and the third is 0 for <M>{r`s = 0`}</M>.</>}
      />
    ),
  },
  {
    id: "qf-b5", band: 2,
    statement: <>The columns of <M>A</M> are <M>{r`(1, 2, -1)`}</M> and <M>{r`(3, k, -3)`}</M>. For which <M>k</M> is <M>{r`A^\top A`}</M> not positive definite? For that <M>k</M>, the form of{" "}
      <M>{r`A^\top A`}</M> has height 0 at a point <M>{r`(t, -1)`}</M>. Find <M>t</M>.</>,
    answer: r`6,\ \ 3`, verify: "6, 3",
    solution: (
      <Solve
        idea={<>The height of <M>{r`A^\top A`}</M> at <M>{r`\mathbf x`}</M> is <M>{r`\mathbf x^\top A^\top A\mathbf x = |A\mathbf x|^2`}</M>, a squared length. It’s never negative. It’s 0 away from the origin only if <M>{r`A\mathbf x = \mathbf 0`}</M> for some <M>{r`\mathbf x \ne \mathbf 0`}</M>, and that means that the columns of <M>{r`A`}</M> are <strong>dependent</strong>. So find the <M>{r`k`}</M> for which one column is a multiple of the other.</>}
        steps={[
          { do: <>Compare the first entries of the two columns, 1 and 3, and the last ones, <M>{r`-1`}</M> and <M>{r`-3`}</M>.</>, math: r`(3, k, -3) = 3 \cdot (1, 2, -1) = (3, 6, -3)` },
          { do: <>In the first and last entries the second column is 3 times the first. So the middle one must be too.</>, math: r`k = 6` },
          { do: <>Then 3 times the first column minus the second is <M>{r`\mathbf 0`}</M>.</>, math: r`3(1, 2, -1) - (3, 6, -3) = (0, 0, 0) \quad\Rightarrow\quad \mathbf x = (3, -1)`, why: <>So <M>{r`t = 3`}</M>.</> },
        ]}
        check={<>The long way: <M>{r`A^\top A = \begin{pmatrix}6&6 + 2k\\6 + 2k&18 + k^2\end{pmatrix}`}</M> has the determinant <M>{r`6(18 + k^2) - (6 + 2k)^2 = 2k^2 - 24k + 72 = 2(k - 6)^2`}</M>. It’s 0 only for <M>{r`k = 6`}</M>, and never negative.</>}
      />
    ),
  },
  {
    id: "qf-b6", band: 2,
    statement: <>The curve <M>{r`37x^2 - 18xy + 13y^2 = 160`}</M> is an ellipse round the origin. How long is its longer half-axis, how long is the shorter one, and what&rsquo;s the slope of the line on which the longer one
      lies?</>,
    answer: r`4,\ \ 2,\ \ 3`, verify: "4, 2, 3",
    solution: (
      <Solve
        idea={<>Along an eigenvector the form is simply <M>{r`\lambda s^2`}</M>, where <M>{r`s`}</M> is the distance from the origin. So the axes of the ellipse lie on the eigenvectors. Set <M>{r`\lambda s^2 = 160`}</M> and solve for <M>{r`s`}</M>. The <strong>smaller</strong> eigenvalue belongs to the <strong>longer</strong> axis, because there the height grows slowly and you have to walk further.</>}
        steps={[
          { do: <>Write the matrix. <M>{r`-18xy`}</M> is split into <M>{r`-9`}</M> and <M>{r`-9`}</M>.</>, math: r`A = \begin{pmatrix}37&-9\\-9&13\end{pmatrix}` },
          { do: <>Trace 50 and determinant <M>{r`481 - 81 = 400`}</M>. Two numbers with sum 50 and product 400:</>, math: r`10 \text{ and } 40` },
          { do: <>Along each direction the curve is reached where eigenvalue times length squared is 160.</>, math: r`10s^2 = 160 \Rightarrow s = 4, \qquad 40s^2 = 160 \Rightarrow s = 2` },
          { do: <>The longer one belongs to 10. Its direction solves <M>{r`(A - 10I)\mathbf x = \mathbf 0`}</M>. The first row is</>, math: r`27x - 9y = 0 \quad\Rightarrow\quad y = 3x`, why: <>So the slope is 3.</> },
        ]}
        check={<>Take the point at distance 4 in the direction <M>{r`(1, 3)`}</M>: <M>{r`\tfrac{4}{\sqrt{10}}(1, 3)`}</M>. The form at <M>{r`(1, 3)`}</M> is <M>{r`37 - 54 + 117 = 100`}</M>, and with the factor <M>{r`\tfrac{16}{10}`}</M> that’s 160. It lies on the ellipse.</>}
      />
    ),
  },
  {
    id: "qf-b7", band: 2, many: true,
    statement: <>At a point both partial derivatives of <M>f</M> are 0, and <M>H</M> is the matrix of its second derivatives there. Which conclusions are right?</>,
    options: opts(<><M>{r`H = \begin{pmatrix}2&1\\1&3\end{pmatrix}`}</M>: local minimum</>, <><M>{r`H = \begin{pmatrix}1&2\\2&3\end{pmatrix}`}</M>: local minimum</>, <><M>{r`H = \begin{pmatrix}-2&0\\0&0\end{pmatrix}`}</M>: local maximum</>, <><M>{r`H = \begin{pmatrix}-1&2\\2&-5\end{pmatrix}`}</M>: local maximum</>),
    verify: "A, D",
    solution: (
      <Solve
        idea={<>Near a flat point, <M>{r`f`}</M> looks like the quadratic form of <M>{r`H`}</M>. A bowl means a minimum, a dome a maximum, a saddle neither. For a symmetric 2 by 2 matrix: determinant positive and upper left entry positive is a bowl, determinant positive and upper left entry negative is a dome, determinant negative is a saddle. With determinant 0, <M>{r`H`}</M> <strong>can’t decide</strong>.</>}
        choices={[
          <>2 is positive, and <M>{r`2 \cdot 3 - 1 = 5`}</M> is too. A bowl, so a minimum.</>,
          <>The determinant is <M>{r`3 - 4 = -1`}</M>, a saddle. Both diagonal entries are positive, and still the ground falls in the direction <M>{r`(3, -2)`}</M>: <M>{r`9 - 24 + 12 = -3`}</M>.</>,
          <>The determinant is 0. <M>{r`f = -x^2 + y^4`}</M> has this <M>{r`H`}</M> at the origin, and it rises along the <M>{r`y`}</M>-axis. So “maximum” doesn’t follow.</>,
          <><M>{r`-1`}</M> is negative, and <M>{r`5 - 4 = 1`}</M> is positive. A dome, so a maximum.</>,
        ]}
        right="A, D"
        check={<>For C, compare two functions with the same <M>{r`H`}</M>: <M>{r`-x^2 + y^4`}</M> has no maximum at the origin, and <M>{r`-x^2 - y^4`}</M> does. So nobody could tell from <M>{r`H`}</M> alone.</>}
      />
    ),
  },
  {
    id: "qf-b8", band: 2,
    statement: <><M>{r`\begin{pmatrix}0&p&q\\p&2&3\\q&3&s\end{pmatrix}`}</M> is positive semidefinite. Find <M>p</M>, <M>q</M> and the smallest possible <M>s</M>.</>,
    answer: r`0,\ \ 0,\ \ \tfrac92`, verify: "0, 0, 9/2",
    solution: (
      <Solve
        idea={<><strong>Positive semidefinite</strong> means that the height is never negative, in any direction. If you use only two of the three variables, that must hold as well. So every 2 by 2 part (the same rows and columns) needs a determinant that isn’t negative. A 0 on the diagonal is then very strict.</>}
        steps={[
          { do: <>In a semidefinite matrix no small determinant on the diagonal is negative. Rows and columns 1 and 2:</>, math: r`0 \cdot 2 - p^2 \ge 0 \quad\Rightarrow\quad p = 0` },
          { do: <>The same for rows and columns 1 and 3.</>, math: r`0 \cdot s - q^2 \ge 0 \quad\Rightarrow\quad q = 0` },
          { do: <>And for rows and columns 2 and 3.</>, math: r`2s - 9 \ge 0 \quad\Rightarrow\quad s \ge \frac92` },
          { do: <>Does the smallest value really work? With <M>{r`s = \tfrac92`}</M> the form is</>, math: r`2y^2 + 6yz + \frac92z^2 = 2\left(y + \frac32z\right)^2`, why: <>A square, so it’s never negative. Yes.</> },
        ]}
        check={<>See why the 0 clears its row. At <M>{r`(t, 1, 0)`}</M> the height is <M>{r`2pt + 2`}</M>. If <M>{r`p`}</M> weren’t 0, you could choose <M>{r`t`}</M> so that this is negative, for example <M>{r`t = -\tfrac2p`}</M>, which gives <M>{r`-2`}</M>.</>}
      />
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
      <Solve
        idea={<>“The smaller one of <M>{r`i`}</M> and <M>{r`j`}</M>” counts something: it’s how many of the numbers 1, 2, 3, ... are at most <M>{r`i`}</M> <strong>and</strong> at most <M>{r`j`}</M>. So the matrix is a sum of simple layers: a full block of ones from 1 on, a block from 2 on, from 3 on, and so on. A block of ones gives the square of a sum.</>}
        steps={[
          { do: <>So the form is a sum of six squares.</>, math: r`(x_1 + \cdots + x_6)^2 + (x_2 + \cdots + x_6)^2 + \cdots + (x_5 + x_6)^2 + x_6^2` },
          { do: <>Put in <M>{r`(1, -1, 1, -1, 1, -1)`}</M> and work out the six sums, starting at the full one.</>, math: r`0, \quad -1, \quad 0, \quad -1, \quad 0, \quad -1` },
          { do: <>Square the six numbers, and add them.</>, math: r`0 + 1 + 0 + 1 + 0 + 1 = 3` },
          { do: <>All six squares have a 1 in front. Those numbers are the pivots of elimination, and the determinant is their product.</>, math: r`1^6 = 1` },
        ]}
        check={<>Test it for 2 by 2: <M>{r`\begin{pmatrix}1&1\\1&2\end{pmatrix}`}</M> has the form <M>{r`x^2 + 2xy + 2y^2 = (x + y)^2 + y^2`}</M> and the determinant <M>{r`2 - 1 = 1`}</M>.</>}
      />
    ),
  },
  {
    id: "qf-c2", band: 3,
    statement: <>Five measurements all have variance 1, and every two of them have the same covariance <M>c</M>. What are the smallest and the largest possible <M>c</M>?</>,
    hints: [<span key="1">The covariance matrix must be positive semidefinite. In which direction do all the covariances work together?</span>, <span key="2">Try <M>{r`(1, 1, 1, 1, 1)`}</M>, and then a vector whose entries add up to 0.</span>],
    answer: r`-\tfrac14,\ \ 1`, verify: "-1/4, 1",
    technique: "test the directions that the pattern suggests",
    solution: (
      <Solve
        idea={<>A covariance matrix is always positive semidefinite, because <M>{r`\mathbf x^\top\Sigma\mathbf x`}</M> is the variance of a mix of the measurements, and a variance is never negative. So test clever mixes: each one gives a limit for <M>{r`c`}</M>. Then make sure that the limits are really enough.</>}
        steps={[
          { do: <>Add up all five measurements. The variance is the sum of all 25 entries: five 1s and twenty <M>{r`c`}</M>s.</>, math: r`5 + 20c \ge 0 \quad\Rightarrow\quad c \ge -\frac14` },
          { do: <>Take the difference of two measurements.</>, math: r`1 + 1 - 2c \ge 0 \quad\Rightarrow\quad c \le 1` },
          { do: <>Are these two enough? The matrix is <M>{r`(1 - c)I`}</M> plus <M>{r`c`}</M> times the matrix of ones. Its eigenvalues are <M>{r`1 + 4c`}</M>, for the vector of ones, and <M>{r`1 - c`}</M>, for all vectors with sum 0.</>, math: r`1 + 4c \ge 0 \text{ and } 1 - c \ge 0`, why: <>Those are exactly the two limits. So yes: <M>{r`c`}</M> runs from <M>{r`-\tfrac14`}</M> to 1.</> },
        ]}
        check={<>For two measurements the same argument gives <M>{r`2 + 2c \ge 0`}</M>, so <M>{r`-1`}</M> to 1, the range you know from a correlation. With more measurements the lower limit moves up. Five things can’t all be strongly opposed to each other: if A is against B and B against C, then A and C tend to agree.</>}
      />
    ),
  },
  {
    id: "qf-c3", band: 3,
    statement: <>How many positive, how many negative and how many zero eigenvalues does the matrix of <M>{r`(x + y)^2 + (y + z)^2 - (x - z)^2`}</M> have?</>,
    hints: [<span key="1">Two plus signs and one minus sign would be too quick. Are the three brackets independent?</span>, <span key="2">Call the first two brackets <M>u</M> and <M>v</M>. What&rsquo;s the third one?</span>],
    answer: r`1,\ \ 1,\ \ 1`, verify: "1, 1, 1",
    technique: "only independent squares may be counted",
    solution: (
      <Solve
        idea={<>You could multiply out and solve an equation of degree 3. But only the <strong>signs</strong> of the eigenvalues are asked for. If you write the form with independent brackets, the number of plus squares and minus squares is the number of positive and negative eigenvalues. Careful: the three brackets here aren’t independent.</>}
        steps={[
          { do: <>Give the first two brackets names.</>, math: r`u = x + y, \qquad v = y + z` },
          { do: <>The third is made of them: <M>{r`x - z = (x + y) - (y + z)`}</M>.</>, math: r`x - z = u - v` },
          { do: <>Put that in and multiply out.</>, math: r`u^2 + v^2 - (u - v)^2 = u^2 + v^2 - u^2 + 2uv - v^2 = 2uv` },
          { do: <>Write the product as a difference of squares.</>, math: r`2uv = \frac12(u + v)^2 - \frac12(u - v)^2`, why: <>One plus and one minus, with the independent brackets <M>{r`u + v`}</M> and <M>{r`u - v`}</M>.</> },
          { do: <>There are three variables and only two brackets. So one direction is flat: one eigenvalue is 0.</>, math: r`1 \text{ positive}, \quad 1 \text{ negative}, \quad 1 \text{ zero}` },
        ]}
        check={<>Multiplied out, <M>{r`2uv = 2(x + y)(y + z)`}</M> has the matrix <M>{r`\begin{pmatrix}0&1&1\\1&2&1\\1&1&0\end{pmatrix}`}</M>. It sends <M>{r`(1, -1, 1)`}</M> to <M>{r`(0, 0, 0)`}</M>, the zero. And at <M>{r`(0, 1, 0)`}</M> the form is 2, while at <M>{r`(1, 0, -1)`}</M> it’s <M>{r`-2`}</M>. Both signs appear.</>}
      />
    ),
  },
  {
    id: "qf-c4", band: 3,
    statement: <>Let <M>{r`x_1^2 + x_2^2 + x_3^2 + x_4^2 = 1`}</M>. What are the largest and the smallest value of <M>{r`x_1x_2 + x_2x_3 + x_3x_4 + x_4x_1`}</M>?</>,
    hints: [<span key="1">Four products that go round in a ring. Which factors do they share?</span>, <span key="2">Factor it into two brackets, one with <M>{r`x_1, x_3`}</M> and one with <M>{r`x_2, x_4`}</M>.</span>],
    answer: r`1,\ \ -1`, verify: "1, -1",
    technique: "factor before you build the matrix",
    solution: (
      <Solve
        idea={<>Look for a product. In <M>{r`x_1x_2 + x_2x_3 + x_3x_4 + x_4x_1`}</M> the odd ones always meet the even ones, so it’s <M>{r`(x_1 + x_3)(x_2 + x_4)`}</M>. Now it’s a question about two numbers <M>{r`u`}</M> and <M>{r`v`}</M>, and for these you know that <M>{r`uv \le \tfrac12(u^2 + v^2)`}</M>.</>}
        steps={[
          { do: <>Two of the four numbers always meet the same two others. So it can be factored.</>, math: r`x_1x_2 + x_2x_3 + x_3x_4 + x_4x_1 = (x_1 + x_3)(x_2 + x_4) = uv` },
          { do: <>A product is at most half the sum of the squares, since <M>{r`(u - v)^2 \ge 0`}</M>.</>, math: r`uv \le \frac12(u^2 + v^2)` },
          { do: <>For the same reason <M>{r`u^2 = (x_1 + x_3)^2 \le 2(x_1^2 + x_3^2)`}</M>, and likewise for <M>{r`v`}</M>. Put both in.</>, math: r`uv \le \frac12 \cdot 2(x_1^2 + x_2^2 + x_3^2 + x_4^2) = 1` },
          { do: <>Is it reached? All four equal to <M>{r`\tfrac12`}</M>: the squares add up to 1, and <M>{r`u = v = 1`}</M>.</>, math: r`\text{largest value } 1` },
          { do: <>Turn the signs of <M>{r`x_2`}</M> and <M>{r`x_4`}</M>. Then <M>{r`v`}</M> turns its sign and the squares stay the same. So every value also appears with a minus.</>, math: r`\text{smallest value } -1` },
        ]}
        check={<>As a matrix, each entry for neighbours in the ring is <M>{r`\tfrac12`}</M>, so every row adds up to 1. That makes 1 an eigenvalue, with <M>{r`(1, 1, 1, 1)`}</M>. And <M>{r`(1, -1, 1, -1)`}</M> belongs to <M>{r`-1`}</M>.</>}
      />
    ),
  },
];
