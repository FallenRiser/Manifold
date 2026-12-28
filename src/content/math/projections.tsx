import { Solve } from "@/components/Solve";
import { M } from "@/components/Math";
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
      <Solve
        idea={<>The multiple of <M>{r`\mathbf a`}</M> that’s closest to <M>{r`\mathbf b`}</M> is the <strong>shadow</strong> of <M>{r`\mathbf b`}</M> on the line through <M>{r`\mathbf a`}</M>, with the light falling straight on the line. So the leftover <M>{r`\mathbf b - \hat x\mathbf a`}</M> must be at right angles to <M>{r`\mathbf a`}</M>. Write that as a dot product: <M>{r`\mathbf a \cdot (\mathbf b - \hat x\mathbf a) = 0`}</M>, and solve for <M>{r`\hat x = \tfrac{\mathbf a \cdot \mathbf b}{\mathbf a \cdot \mathbf a}`}</M>.</>}
        steps={[
          { do: <>The top: multiply entry by entry and add.</>, math: r`\mathbf a \cdot \mathbf b = 1 \cdot 4 + (-1) \cdot (-2) + 1 \cdot 4 + 1 \cdot 2 = 12` },
          { do: <>The bottom is <M>{r`\mathbf a`}</M> with itself, its squared length.</>, math: r`\mathbf a \cdot \mathbf a = 1 + 1 + 1 + 1 = 4` },
          { do: <>Divide, and you have the number in front of <M>{r`\mathbf a`}</M>.</>, math: r`\hat x = \frac{12}{4} = 3` },
          { do: <>What’s left of <M>{r`\mathbf b`}</M>, and how long it is:</>, math: r`(4, -2, 4, 2) - (3, -3, 3, 3) = (1, 1, 1, -1), \qquad \sqrt{4} = 2` },
        ]}
        check={<>The leftover is at right angles to <M>{r`\mathbf a`}</M>: <M>{r`1 - 1 + 1 - 1 = 0`}</M>. And a neighbour is worse: with 4 in front the leftover is <M>{r`(0, 2, 0, -2)`}</M>, with the length <M>{r`\sqrt 8 \approx 2.83`}</M>.</>}
      />
    ),
  },
  {
    id: "pj-a2", band: 1, many: true,
    statement: <>Which of these are projection matrices, so that <M>{r`P\mathbf x`}</M> is always the point of some subspace nearest to <M>{r`\mathbf x`}</M>?</>,
    options: opts(<M>{r`\tfrac12\begin{pmatrix}1&1\\1&1\end{pmatrix}`}</M>, <M>{r`\begin{pmatrix}1&1\\0&0\end{pmatrix}`}</M>, <M>{r`\begin{pmatrix}0&1\\1&0\end{pmatrix}`}</M>, <M>{r`\begin{pmatrix}1&0&0\\0&0&0\\0&0&1\end{pmatrix}`}</M>),
    verify: "A, D",
    solution: (
      <Solve
        idea={<>A projection matrix has two properties. <M>{r`P^2 = P`}</M>: the shadow of a shadow is itself. And <M>{r`P^\top = P`}</M>: the light falls <strong>straight</strong> on the subspace, so that the shadow is really the nearest point. If one of them fails, it isn’t a projection of this kind.</>}
        choices={[
          <>Symmetric. Its square is <M>{r`\tfrac14 \begin{pmatrix}2&2\\2&2\end{pmatrix} = \tfrac12 \begin{pmatrix}1&1\\1&1\end{pmatrix}`}</M>, the same matrix. It projects on the line through <M>{r`(1, 1)`}</M>.</>,
          <>Its square is itself, but it isn’t symmetric. It sends <M>{r`(0, 1)`}</M> to <M>{r`(1, 0)`}</M>, and the nearest point on the <M>{r`x`}</M>-axis would be <M>{r`(0, 0)`}</M>. The light falls at a slant.</>,
          <>It swaps the two entries. Do it twice and everything is back, so the square is <M>{r`I`}</M>, not the matrix itself.</>,
          <>Symmetric and equal to its square. It sets <M>{r`y`}</M> to 0, so it projects on the plane <M>{r`y = 0`}</M>.</>,
        ]}
        right="A, D"
        check={<>The trace of a projection matrix is the dimension of what it projects on. A has <M>{r`\tfrac12 + \tfrac12 = 1`}</M>, a line. D has <M>{r`1 + 0 + 1 = 2`}</M>, a plane. C has trace 0, and only the zero matrix could be a projection with that.</>}
      />
    ),
  },
  {
    id: "pj-a3", band: 1,
    statement: <>How far is <M>{r`(4, 1, 0)`}</M> from the plane <M>{r`2x - 3y + 6z = -9`}</M>? And how far is <M>{r`(9, -6, 2)`}</M> from the line through <M>{r`(1, 1, 0)`}</M> with the direction{" "}
      <M>{r`(2, -1, 2)`}</M>?</>,
    answer: r`2,\ \ 6`, verify: "2, 6",
    solution: (
      <Solve
        idea={<>For a <strong>plane</strong>, put the point into the equation with everything on one side, and divide by the length of the normal. For a <strong>line</strong>, first move everything so that the line goes through the origin. Then take the shadow on the direction, and measure what’s left.</>}
        steps={[
          { do: <>The plane is <M>{r`2x - 3y + 6z + 9 = 0`}</M>. Put in <M>{r`(4, 1, 0)`}</M>.</>, math: r`8 - 3 + 0 + 9 = 14` },
          { do: <>The normal is <M>{r`(2, -3, 6)`}</M>. Divide by its length.</>, math: r`\frac{14}{\sqrt{4 + 9 + 36}} = \frac{14}{7} = 2` },
          { do: <>Now the line. Subtract its point from the given one.</>, math: r`(9, -6, 2) - (1, 1, 0) = (8, -7, 2)` },
          { do: <>The shadow on the direction <M>{r`(2, -1, 2)`}</M>:</>, math: r`\frac{8 \cdot 2 + (-7) \cdot (-1) + 2 \cdot 2}{4 + 1 + 4} = \frac{27}{9} = 3, \qquad 3(2, -1, 2) = (6, -3, 6)` },
          { do: <>What’s left, and its length.</>, math: r`(8, -7, 2) - (6, -3, 6) = (2, -4, -4), \qquad \sqrt{4 + 16 + 16} = 6` },
        ]}
        check={<>Shadow and leftover are at right angles, so Pythagoras must hold. The shadow has the length <M>{r`3 \cdot 3 = 9`}</M>. <M>{r`9^2 + 6^2 = 117`}</M>, and <M>{r`8^2 + 7^2 + 2^2 = 117`}</M>.</>}
      />
    ),
  },
  {
    id: "pj-a4", band: 1,
    statement: <><M>P</M> is a 5 by 5 matrix with <M>{r`P^2 = P`}</M> and trace 3. Find the rank of <M>P</M>, the rank of <M>{r`I - P`}</M>, and <M>{r`\det(2I - P)`}</M>.</>,
    answer: r`3,\ \ 2,\ \ 4`, verify: "3, 2, 4",
    solution: (
      <Solve
        idea={<><M>{r`P^2 = P`}</M> allows only two eigenvalues: <M>{r`\lambda^2 = \lambda`}</M> means <M>{r`\lambda = 0`}</M> or <M>{r`\lambda = 1`}</M>. The trace adds them up, so it counts the ones, and that’s the rank. For an expression such as <M>{r`2I - P`}</M>, put the eigenvalues in.</>}
        steps={[
          { do: <>Trace 3 means three ones. The other <M>{r`5 - 3 = 2`}</M> eigenvalues are 0.</>, math: r`1, 1, 1, 0, 0 \quad\Rightarrow\quad \operatorname{rank}P = 3` },
          { do: <><M>{r`I - P`}</M> has the eigenvalues <M>{r`1 - 1 = 0`}</M> three times and <M>{r`1 - 0 = 1`}</M> twice.</>, math: r`\operatorname{rank}(I - P) = 2` },
          { do: <><M>{r`2I - P`}</M> has <M>{r`2 - 1 = 1`}</M> three times and <M>{r`2 - 0 = 2`}</M> twice. The determinant is the product.</>, math: r`1^3 \cdot 2^2 = 4` },
        ]}
        check={<>The diagonal matrix with 1, 1, 1, 0, 0 is such a <M>{r`P`}</M>. Then <M>{r`2I - P`}</M> is diagonal with 1, 1, 1, 2, 2, and you can read off the 4. The two ranks add up to 5, as they must: <M>{r`P`}</M> keeps what <M>{r`I - P`}</M> throws away.</>}
      />
    ),
  },
  {
    id: "pj-a5", band: 1, many: true,
    statement: <><M>P</M> is a square matrix with <M>{r`P^2 = P`}</M>, and that&rsquo;s all you know. Which are always true?</>,
    options: opts(<><M>{r`(I - P)^2 = I - P`}</M></>, <><M>P</M> is symmetric.</>, <><M>{r`(I - 2P)^2 = I`}</M></>, <>If <M>P</M> has an inverse, then <M>{r`P = I`}</M>.</>),
    verify: "A, C, D",
    solution: (
      <Solve
        idea={<>You may use only one fact, <M>{r`P^2 = P`}</M>. Multiply each expression out, and replace <M>{r`P^2`}</M> by <M>{r`P`}</M> wherever it appears. Symmetry was <strong>not</strong> promised, so a statement about it needs a test with a matrix that isn’t symmetric.</>}
        choices={[
          <>Multiply it out and use <M>{r`P^2 = P`}</M>. <M>{r`(I - P)^2 = I - 2P + P^2 = I - 2P + P = I - P`}</M>. So <M>{r`I - P`}</M> is a projection as well.</>,
          <><M>{r`\begin{pmatrix}1&1\\0&0\end{pmatrix}`}</M> equals its square, and it isn’t symmetric.</>,
          <>Multiply it out and use <M>{r`P^2 = P`}</M>. <M>{r`(I - 2P)^2 = I - 4P + 4P^2 = I - 4P + 4P = I`}</M>. That’s a mirror: do it twice, and you’re back.</>,
          <>Start from <M>{r`P^2 = P`}</M> and multiply by the inverse of <M>{r`P`}</M>. On the left one <M>{r`P`}</M> is left, on the right only <M>{r`I`}</M>. So <M>{r`P = I`}</M>.</>,
        ]}
        right="A, C, D"
        check={<>The only eigenvalues are 0 and 1, so try the numbers 0 and 1 in place of <M>{r`P`}</M>. A: <M>{r`1^2 = 1`}</M> and <M>{r`0^2 = 0`}</M>. C: <M>{r`1^2 = 1`}</M> and <M>{r`(-1)^2 = 1`}</M>. For D, an inverse forbids the eigenvalue 0, and then only 1 is left.</>}
      />
    ),
  },
  {
    id: "pj-b1", band: 2,
    statement: <>Find the point in the span of <M>{r`(1, 1, 0)`}</M> and <M>{r`(1, -1, 1)`}</M> that is nearest to <M>{r`(4, 0, 5)`}</M>.</>,
    answer: r`(5, -1, 3)`, verify: "5, -1, 3",
    solution: (
      <Solve
        idea={<>To project on a plane, you can project on two directions in it and add the two shadows, but <strong>only if the directions are at right angles</strong> to each other. So test that first. If it holds, no system of equations is needed.</>}
        steps={[
          { do: <>Are the two directions at right angles? Test the dot product.</>, math: r`(1, 1, 0) \cdot (1, -1, 1) = 1 - 1 + 0 = 0` },
          { do: <>The amount along the first direction.</>, math: r`\frac{(4, 0, 5) \cdot (1, 1, 0)}{1 + 1} = \frac42 = 2` },
          { do: <>The amount along the second.</>, math: r`\frac{(4, 0, 5) \cdot (1, -1, 1)}{1 + 1 + 1} = \frac93 = 3` },
          { do: <>They are at right angles, so the projection is simply the sum of the two shadows.</>, math: r`2(1, 1, 0) + 3(1, -1, 1) = (2, 2, 0) + (3, -3, 3) = (5, -1, 3)` },
        ]}
        check={<>What’s left, <M>{r`(4, 0, 5) - (5, -1, 3) = (-1, 1, 2)`}</M>, must be at right angles to both: <M>{r`-1 + 1 + 0 = 0`}</M> and <M>{r`-1 - 1 + 2 = 0`}</M>. It is.</>}
      />
    ),
  },
  {
    id: "pj-b2", band: 2,
    statement: <>Project <M>{r`\mathbf b = (3, 4, 4)`}</M> on the span of <M>{r`(1, 2, 0)`}</M> and <M>{r`(0, 1, 1)`}</M>. Give the three entries of the projection, and the <em>squared</em> length of the error.</>,
    answer: r`(1, 5, 3),\ \ 6`, verify: "1, 5, 3, 6",
    solution: (
      <Solve
        idea={<>These two directions aren’t at right angles: <M>{r`(1, 2, 0) \cdot (0, 1, 1) = 2`}</M>. So you can’t just add two shadows. Instead, demand that the leftover <M>{r`\mathbf b - A\hat{\mathbf x}`}</M> is at right angles to both columns. That gives the <strong>normal equations</strong> <M>{r`A^\top A\hat{\mathbf x} = A^\top\mathbf b`}</M>.</>}
        steps={[
          { do: <><M>{r`A^\top A`}</M> holds the dot products of the columns with each other.</>, math: r`\begin{pmatrix}1 + 4&2\\2&1 + 1\end{pmatrix} = \begin{pmatrix}5&2\\2&2\end{pmatrix}` },
          { do: <><M>{r`A^\top\mathbf b`}</M> holds the dot products with <M>{r`\mathbf b = (3, 4, 4)`}</M>.</>, math: r`(3 + 8,\ 4 + 4) = (11, 8)` },
          { do: <>Write <M>{r`A^\top A\hat{\mathbf x} = A^\top\mathbf b`}</M> as two ordinary equations.</>, math: r`\begin{cases}5\hat x_1 + 2\hat x_2 = 11 & \quad(1)\\ 2\hat x_1 + 2\hat x_2 = 8 & \quad(2)\end{cases}` },
          { do: <>Subtract (2) from (1). The <M>{r`2\hat x_2`}</M> cancels.</>, math: r`3\hat x_1 = 3 \Rightarrow \hat x_1 = 1, \qquad 2 + 2\hat x_2 = 8 \Rightarrow \hat x_2 = 3` },
          { do: <>Build the projection, and the leftover.</>, math: r`(1, 2, 0) + 3(0, 1, 1) = (1, 5, 3), \qquad (3, 4, 4) - (1, 5, 3) = (2, -1, 1)` },
          { do: <>Square the entries of the leftover, and add.</>, math: r`4 + 1 + 1 = 6` },
        ]}
        check={<>The leftover is at right angles to both columns: <M>{r`2 - 2 + 0 = 0`}</M> and <M>{r`0 - 1 + 1 = 0`}</M>.</>}
      />
    ),
  },
  {
    id: "pj-b3", band: 2, many: true,
    statement: <><M>P</M> and <M>Q</M> are the projection matrices on two subspaces that are perpendicular to each other. Which of these are always projection matrices too?</>,
    options: opts(<M>{r`P + Q`}</M>, <M>{r`P - Q`}</M>, <M>{r`I - P - Q`}</M>, <M>{r`PQ`}</M>),
    verify: "A, C, D",
    solution: (
      <Solve
        idea={<>The two subspaces are perpendicular. So on the first one <M>{r`P`}</M> acts like 1 and <M>{r`Q`}</M> like 0, on the second it’s the other way round, and on everything perpendicular to both, both act like 0. A symmetric matrix is a projection exactly when its factors are only 0 and 1. So put these three pairs into each formula.</>}
        choices={[
          <><M>{r`1 + 0 = 1`}</M>, <M>{r`0 + 1 = 1`}</M>, <M>{r`0 + 0 = 0`}</M>. Only 0 and 1. It projects on both subspaces together.</>,
          <><M>{r`1 - 0 = 1`}</M>, <M>{r`0 - 1 = -1`}</M>. A factor of <M>{r`-1`}</M> is a flip, not a shadow.</>,
          <><M>{r`1 - 1 - 0 = 0`}</M>, <M>{r`1 - 0 - 1 = 0`}</M>, <M>{r`1 - 0 - 0 = 1`}</M>. It projects on what’s perpendicular to both.</>,
          <><M>{r`1 \cdot 0 = 0`}</M>, <M>{r`0 \cdot 1 = 0`}</M>, 0. So <M>{r`PQ = 0`}</M>, the projection on the single point <M>{r`\mathbf 0`}</M>. That counts too.</>,
        ]}
        right="A, C, D"
        check={<>Take the two axes of the plane: <M>{r`P = \begin{pmatrix}1&0\\0&0\end{pmatrix}`}</M> and <M>{r`Q = \begin{pmatrix}0&0\\0&1\end{pmatrix}`}</M>. <M>{r`P + Q = I`}</M>, <M>{r`PQ = 0`}</M> and <M>{r`I - P - Q = 0`}</M> are all projections. <M>{r`P - Q = \begin{pmatrix}1&0\\0&-1\end{pmatrix}`}</M> has the square <M>{r`I`}</M>, so it isn’t one.</>}
      />
    ),
  },
  {
    id: "pj-b4", band: 2,
    statement: <>Let <M>{r`\mathbf x = (2, 5, 8, 1)`}</M> and <M>{r`H = I - \tfrac14\mathbf 1\mathbf 1^\top`}</M>, where <M>{r`\mathbf 1`}</M> is the vector of ones. Find the last entry of <M>{r`H\mathbf x`}</M>, then{" "}
      <M>{r`\mathbf x^\top H\mathbf x`}</M>, and then <M>{r`\mathbf x^\top(I - H)\mathbf x`}</M>.</>,
    answer: r`-3,\ \ 30,\ \ 64`, verify: "-3, 30, 64",
    solution: (
      <Solve
        idea={<><M>{r`\tfrac14\mathbf 1\mathbf 1^\top\mathbf x`}</M> replaces every entry by the mean. So <M>{r`H = I - \tfrac14\mathbf 1\mathbf 1^\top`}</M> subtracts the mean from every entry: it <strong>centres</strong> the data. That’s a projection as well, and so <M>{r`\mathbf x^\top H\mathbf x = |H\mathbf x|^2`}</M>, the sum of the squared deviations.</>}
        steps={[
          { do: <><M>{r`\frac14\mathbf 1\mathbf 1^\top`}</M> takes the mean. So work out the mean first.</>, math: r`\frac{2 + 5 + 8 + 1}{4} = \frac{16}{4} = 4` },
          { do: <>Subtract it from every entry.</>, math: r`H\mathbf x = (2 - 4,\ 5 - 4,\ 8 - 4,\ 1 - 4) = (-2, 1, 4, -3)`, why: <>The last entry is <M>{r`-3`}</M>.</> },
          { do: <><M>{r`H`}</M> is a projection, so the form is the sum of the squared distances from the mean.</>, math: r`\mathbf x^\top H\mathbf x = 4 + 1 + 16 + 9 = 30` },
          { do: <><M>{r`I - H`}</M> gives the mean in every place, <M>{r`(4, 4, 4, 4)`}</M>. Its squared length:</>, math: r`4 \cdot 16 = 64` },
        ]}
        check={<>The two parts are at right angles, so the squares must add up to the whole: <M>{r`\mathbf x^\top\mathbf x = 4 + 25 + 64 + 1 = 94`}</M>, and <M>{r`30 + 64 = 94`}</M>. It’s the split that statistics calls “sum of squares”.</>}
      />
    ),
  },
  {
    id: "pj-b5", band: 2,
    statement: <>For one positive <M>k</M> and one <M>m</M>, <M>{r`\begin{pmatrix}1/5&k\\k&m\end{pmatrix}`}</M> is a projection matrix. Find <M>k</M>, <M>m</M>, and the slope of the line it projects on.</>,
    answer: r`\tfrac25,\ \ \tfrac45,\ \ 2`, verify: "2/5, 4/5, 2",
    solution: (
      <Solve
        idea={<>A projection matrix of size 2 projects on the point 0, on a line, or on the whole plane. The first would be the zero matrix and the last <M>{r`I`}</M>, and this is neither. So it projects on a line: rank 1. Then the trace is 1 and the determinant 0.</>}
        steps={[
          { do: <>The matrix projects on a line, so its rank is 1, and so is its trace.</>, math: r`\frac15 + m = 1 \quad\Rightarrow\quad m = \frac45` },
          { do: <>Rank 1 also means that the determinant is 0.</>, math: r`\frac15 \cdot \frac45 - k^2 = 0 \quad\Rightarrow\quad k^2 = \frac{4}{25}` },
          { do: <><M>{r`k`}</M> was said to be positive. So take the positive root.</>, math: r`k = \frac25` },
          { do: <>The columns lie on the line. The first is <M>{r`\left(\tfrac15, \tfrac25\right)`}</M>. The slope is “up divided by right”.</>, math: r`\frac25 : \frac15 = 2` },
        ]}
        check={<>Build it from the direction <M>{r`(1, 2)`}</M>: <M>{r`\tfrac{\mathbf a\mathbf a^\top}{\mathbf a^\top\mathbf a} = \tfrac15 \begin{pmatrix}1&2\\2&4\end{pmatrix}`}</M>. Its entries are <M>{r`\tfrac15`}</M>, <M>{r`\tfrac25`}</M> and <M>{r`\tfrac45`}</M>.</>}
      />
    ),
  },
  {
    id: "pj-b6", band: 2, many: true,
    statement: <><M>A</M> has 5 rows and 2 independent columns, and <M>{r`P = A(A^\top A)^{-1}A^\top`}</M>. Which are true?</>,
    options: opts(<><M>{r`PA = A`}</M></>, <>With <M>{r`2A`}</M> in place of <M>A</M>, you get the same <M>P</M>.</>, <>Since <M>{r`(A^\top A)^{-1} = A^{-1}(A^\top)^{-1}`}</M>, <M>P</M> is <M>I</M>.</>, <>The five diagonal entries of <M>P</M> add up to 2.</>),
    verify: "A, B, D",
    solution: (
      <Solve
        idea={<><M>{r`P`}</M> takes every vector to the nearest point in the span of the columns of <M>{r`A`}</M>. What matters is the <strong>span</strong>, not the columns that describe it. And be careful with inverses: <M>{r`A`}</M> is 5 by 2, so it has none. Only the small square matrix <M>{r`A^\top A`}</M> does.</>}
        choices={[
          <>Each column of <M>{r`A`}</M> lies in the span already, so it’s its own nearest point. In formulas: <M>{r`A(A^\top A)^{-1}A^\top A = A`}</M>.</>,
          <><M>{r`2A`}</M> has the same span. In formulas the factors are <M>{r`2 \cdot \tfrac14 \cdot 2 = 1`}</M>.</>,
          <><M>{r`A^{-1}`}</M> doesn’t exist, because <M>{r`A`}</M> isn’t square. If <M>{r`P`}</M> were <M>{r`I`}</M>, two columns would reach every point of a space with 5 dimensions.</>,
          <>The diagonal entries add up to the trace. For a projection that’s the rank, so the dimension of the span: 2.</>,
        ]}
        right="A, B, D"
        check={<>Take the first two columns of the 5 by 5 matrix <M>{r`I`}</M> as <M>{r`A`}</M>. Then <M>{r`P`}</M> is diagonal with 1, 1, 0, 0, 0. Its trace is 2, it keeps both columns, and it’s certainly not <M>{r`I`}</M>.</>}
      />
    ),
  },
  {
    id: "pj-b7", band: 2,
    statement: <>A line <M>{r`y = c + mx`}</M> is fitted to five points by least squares. Four of the five residuals are 2, −1, 3 and −5. What is the fifth? The squares of the five fitted values add up to 100. What do the
      squares of the five measured <M>y</M> add up to?</>,
    answer: r`1,\ \ 140`, verify: "1, 140",
    solution: (
      <Solve
        idea={<>Least squares is a projection. The fitted values are the shadow of <M>{r`\mathbf y`}</M> on the span of two columns: the column of ones (for <M>{r`c`}</M>) and the column of the <M>{r`x`}</M>. The residuals are the leftover, at right angles to <strong>both</strong>. Right angle to the column of ones means: the residuals add up to 0.</>}
        steps={[
          { do: <>The five residuals add up to 0.</>, math: r`2 - 1 + 3 - 5 + r_5 = 0 \quad\Rightarrow\quad r_5 = 1` },
          { do: <>Add the squares of the residuals.</>, math: r`4 + 1 + 9 + 25 + 1 = 40` },
          { do: <>Fitted values and residuals are at right angles, and together they give <M>{r`\mathbf y`}</M>. So Pythagoras holds for their squared lengths.</>, math: r`100 + 40 = 140` },
        ]}
        check={<>Without the constant <M>{r`c`}</M> in the line, there’d be no column of ones, and the residuals wouldn’t have to add up to 0. That’s the condition people forget. And 140 must be more than 100, because a shadow is never longer than the thing itself.</>}
      />
    ),
  },
  {
    id: "pj-b8", band: 2, many: true,
    statement: <><M>E</M> is a real square matrix with <M>{r`E^2 = E`}</M>, and it isn&rsquo;t symmetric. Which are true?</>,
    options: opts(<>Its eigenvalues are 0 and 1, and no others.</>, <>Its rank equals its trace.</>, <><M>{r`E\mathbf x`}</M> is always the point of the column space nearest to <M>{r`\mathbf x`}</M>.</>, <><M>{r`E\mathbf x`}</M> is never longer than <M>{r`\mathbf x`}</M>.</>),
    verify: "A, B",
    solution: (
      <Solve
        idea={<><M>{r`E^2 = E`}</M> without symmetry is a <strong>slanted</strong> shadow: the light still falls on the subspace, but not straight. Everything that follows from <M>{r`E^2 = E`}</M> alone stays true. Everything about “nearest” or “length” needs the right angle, and that needs symmetry. A good example is <M>{r`E = \begin{pmatrix}1&1\\0&0\end{pmatrix}`}</M>.</>}
        choices={[
          <><M>{r`E\mathbf v = \lambda\mathbf v`}</M> gives <M>{r`\lambda^2 = \lambda`}</M>, so 0 or 1.</>,
          <>The trace adds up the eigenvalues, so it counts the ones. And that’s the rank.</>,
          <>The example sends <M>{r`(1, 1)`}</M> to <M>{r`(2, 0)`}</M>. The nearest point on the <M>{r`x`}</M>-axis is <M>{r`(1, 0)`}</M>.</>,
          <><M>{r`(2, 0)`}</M> has the length 2, and <M>{r`(1, 1)`}</M> only <M>{r`\sqrt 2`}</M>. So it got longer.</>,
        ]}
        right="A, B"
        check={<>Think of the evening sun: the shadow of a short person can be long. Only light from straight above gives a shadow that’s never longer than the person.</>}
      />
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
      <Solve
        idea={<>You needn’t multiply anything ten times. Every power of <M>{r`P`}</M> is <M>{r`P`}</M>, so <M>{r`(I + P)^{10}`}</M> is <M>{r`I`}</M> plus some multiple of <M>{r`P`}</M>. To find the multiple, look at the two kinds of directions: where <M>{r`P`}</M> acts like 0, and where it acts like 1.</>}
        steps={[
          { do: <>Where <M>{r`P`}</M> acts like 1, <M>{r`I + P`}</M> acts like <M>{r`1 + 1 = 2`}</M>. Ten times gives</>, math: r`2^{10} = 1024` },
          { do: <>On the same directions <M>{r`I + cP`}</M> acts like <M>{r`1 + c`}</M>.</>, math: r`1 + c = 1024 \quad\Rightarrow\quad c = 1023` },
          { do: <>The inverse has to undo the doubling.</>, math: r`1 + d = \frac12 \quad\Rightarrow\quad d = -\frac12`, why: <>Where <M>{r`P`}</M> acts like 0, both sides act like 1, whatever <M>{r`c`}</M> and <M>{r`d`}</M> are. So these directions give no further condition.</> },
        ]}
        check={<>Multiply the second one out: <M>{r`(I + P)(I - \tfrac12P) = I + P - \tfrac12P - \tfrac12P^2 = I + P - \tfrac12P - \tfrac12P = I`}</M>. And test the first with the power 2: <M>{r`(I + P)^2 = I + 2P + P = I + 3P`}</M>, and <M>{r`2^2 - 1 = 3`}</M>.</>}
      />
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
      <Solve
        idea={<><M>{r`P`}</M> and <M>{r`Q`}</M> commute, so they can be made diagonal together. Then each of the 10 directions has a 0 or 1 from <M>{r`P`}</M> and a 0 or 1 from <M>{r`Q`}</M>. <M>{r`PQ`}</M> is 1 where both are 1, and <M>{r`P + Q - PQ`}</M> is 1 where at least one is. So it’s counting with “and” and “or”.</>}
        steps={[
          { do: <><M>{r`P`}</M> has six ones and <M>{r`Q`}</M> has seven. Both are 1 in four directions.</>, math: r`6 + 7 - 4 = 9`, why: <>That’s how many directions have at least one 1. So the rank of <M>{r`P + Q - PQ`}</M> is 9.</> },
          { do: <><M>{r`PQ`}</M> acts like 1 in four directions and like 0 in the other six. So <M>{r`I + PQ`}</M> acts like 2 and like 1.</>, math: r`2^4 \cdot 1^6 = 16` },
        ]}
        check={<>Write it out as diagonal matrices: <M>{r`P`}</M> with ones in places 1 to 6, <M>{r`Q`}</M> with ones in places 3, 4, 5, 6, 7, 8, 9. They share places 3 to 6, four of them. At least one of the two is 1 in places 1 to 9, nine places. It fits into 10.</>}
      />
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
      <Solve
        idea={<>Don’t write down a 9 by 9 matrix. Ask what <M>{r`T`}</M> does. It makes every matrix symmetric, and leaves symmetric ones alone. So doing it twice is the same as doing it once: <M>{r`T^2 = T`}</M>. Then its trace is its rank, the dimension of everything it can produce.</>}
        steps={[
          { do: <><M>{r`T`}</M> produces exactly the symmetric 3 by 3 matrices. Count their free entries: 3 on the diagonal and 3 above it.</>, math: r`3 + 3 = 6`, why: <>So the trace is 6: six eigenvalues are 1, and the other <M>{r`9 - 6 = 3`}</M> are 0.</> },
          { do: <><M>{r`I + T`}</M> has the eigenvalues <M>{r`1 + 1 = 2`}</M> six times and <M>{r`1 + 0 = 1`}</M> three times.</>, math: r`2^6 \cdot 1^3 = 64` },
        ]}
        check={<>Find the trace directly, by asking how much each entry of <M>{r`X`}</M> keeps of itself. The 3 entries on the diagonal keep all of it. The 6 others keep half, because each is averaged with its mirror image. <M>{r`3 \cdot 1 + 6 \cdot \tfrac12 = 6`}</M>.</>}
      />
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
      <Solve
        idea={<>A sum of three squares is a squared distance in space. Here it’s the distance between the fixed point <M>{r`(2, 1, 6)`}</M> and the point <M>{r`(x, y, x + y)`}</M>, which always lies in the plane <M>{r`w = u + v`}</M>. So the question is: which point of this plane is nearest? Go there along the normal. No derivatives needed.</>}
        steps={[
          { do: <>Write the plane with everything on one side, and read off its normal.</>, math: r`u + v - w = 0, \qquad \mathbf n = (1, 1, -1)` },
          { do: <>How far is <M>{r`\mathbf b = (2, 1, 6)`}</M> off the plane, measured in steps of <M>{r`\mathbf n`}</M>?</>, math: r`\frac{\mathbf b \cdot \mathbf n}{\mathbf n \cdot \mathbf n} = \frac{2 + 1 - 6}{3} = -1` },
          { do: <>Take that part away.</>, math: r`(2, 1, 6) - (-1)(1, 1, -1) = (3, 2, 5)`, why: <>So <M>{r`x = 3`}</M> and <M>{r`y = 2`}</M>, and indeed <M>{r`3 + 2 = 5`}</M>.</> },
          { do: <>The squared distance is the squared length of the step.</>, math: r`1 + 1 + 1 = 3` },
        ]}
        check={<>Put the numbers into the question: <M>{r`(3 - 2)^2 + (2 - 1)^2 + (5 - 6)^2 = 3`}</M>. And the derivatives are 0 there: for <M>{r`x`}</M> it’s <M>{r`2(3 - 2) + 2(5 - 6) = 0`}</M>, for <M>{r`y`}</M> it’s <M>{r`2(2 - 1) + 2(5 - 6) = 0`}</M>.</>}
      />
    ),
  },
];
