import { Solve } from "@/components/Solve";
import { M } from "@/components/Math";
import { opts } from "@/components/opts";
import type { Problem } from "@/components/Practice";

// Practice set for math-foundations/eigenvectors. Recomputed in scripts/alg_cases/eigen.py.
const r = String.raw;

export const EIGEN_PROBLEMS: Problem[] = [
  {
    id: "ev-a1", band: 1, many: true,
    statement: <>Which of these are eigenvectors of <M>{r`A = \begin{pmatrix}1&2\\3&2\end{pmatrix}`}</M>?</>,
    options: opts(<M>{r`(4, 6)`}</M>, <M>{r`(1, 1)`}</M>, <M>{r`(-2, 2)`}</M>, <M>{r`(0, 0)`}</M>),
    verify: "A, C",
    solution: (
      <Solve
        idea={<>An <strong>eigenvector</strong> is a vector that the matrix only stretches: <M>{r`A\mathbf v = \lambda\mathbf v`}</M>. It keeps its line, and the stretch factor <M>{r`\lambda`}</M> is the eigenvalue. So multiply each candidate by <M>{r`A`}</M>, and look whether the result is a multiple of it. The zero vector never counts, because it would fit every factor.</>}
        choices={[
          <><M>{r`A(4, 6) = (4 + 12,\ 12 + 12) = (16, 24)`}</M>, and that’s <M>{r`4 \cdot (4, 6)`}</M>.</>,
          <><M>{r`A(1, 1) = (1 + 2,\ 3 + 2) = (3, 5)`}</M>. The first entry says “times 3”, the second “times 5”. It isn’t a multiple.</>,
          <><M>{r`A(-2, 2) = (-2 + 4,\ -6 + 4) = (2, -2)`}</M>, and that’s <M>{r`-1 \cdot (-2, 2)`}</M>. A negative factor is allowed: the vector turns round, but it stays on its line.</>,
          <><M>{r`A\mathbf 0 = \mathbf 0`}</M>, but the zero vector is excluded by definition.</>,
        ]}
        right="A, C"
        check={<>The eigenvalues must add up to the trace, <M>{r`1 + 2 = 3`}</M>, and multiply to the determinant, <M>{r`1 \cdot 2 - 2 \cdot 3 = -4`}</M>. The factors we found are 4 and <M>{r`-1`}</M>: <M>{r`4 - 1 = 3`}</M> and <M>{r`4 \cdot (-1) = -4`}</M>. So there’s no third one to look for.</>}
      />
    ),
  },
  {
    id: "ev-a2", band: 1,
    statement: <>Find both eigenvalues of <M>{r`\begin{pmatrix}1&3\\4&2\end{pmatrix}`}</M>, the larger one first. Then find <M>y</M> so that <M>{r`(1, y)`}</M> is an eigenvector for the smaller one.</>,
    answer: r`5,\ \ -2,\ \ -1`, verify: "5, -2, -1",
    solution: (
      <Solve
        idea={<>For a 2 by 2 matrix, two numbers are enough. The eigenvalues add up to the <strong>trace</strong> and multiply to the <strong>determinant</strong>. After that, an eigenvector for <M>{r`\lambda`}</M> is a solution of <M>{r`(A - \lambda I)\mathbf v = \mathbf 0`}</M>.</>}
        steps={[
          { do: <>The trace is the sum of the two eigenvalues, the determinant their product.</>, math: r`1 + 2 = 3, \qquad 1 \cdot 2 - 3 \cdot 4 = -10` },
          { do: <>Look for two numbers with the sum 3 and the product <M>{r`-10`}</M>.</>, math: r`5 \text{ and } -2` },
          { do: <>For the smaller one, subtract <M>{r`-2`}</M> on the diagonal. That means adding 2.</>, math: r`A + 2I = \begin{pmatrix}3&3\\4&4\end{pmatrix}` },
          { do: <>The first row says <M>{r`3x + 3y = 0`}</M>. The second says the same.</>, math: r`y = -x, \qquad x = 1 \Rightarrow y = -1` },
        ]}
        check={<>Multiply: <M>{r`A(1, -1) = (1 - 3,\ 4 - 2) = (-2, 2)`}</M>, and that’s <M>{r`-2 \cdot (1, -1)`}</M>.</>}
      />
    ),
  },
  {
    id: "ev-a3", band: 1,
    statement: <>A 3 by 3 matrix has trace 6 and determinant 0, and one of its eigenvalues is 4. Find the other two, the larger one first.</>,
    answer: r`2,\ \ 0`, verify: "2, 0",
    solution: (
      <Solve
        idea={<>For any size, the sum of all eigenvalues is the trace, and their product is the determinant. You know one of them, so two unknowns are left, and you have two equations.</>}
        steps={[
          { do: <>Write both facts down. Let the others be <M>{r`p`}</M> and <M>{r`q`}</M>.</>, math: r`\begin{cases}4 + p + q = 6 & \quad(1)\\ 4 \cdot p \cdot q = 0 & \quad(2)\end{cases}` },
          { do: <>(2) says that one of them is 0, because 4 isn’t.</>, math: r`q = 0` },
          { do: <>Put that into (1), and only the last one is unknown.</>, math: r`p = 6 - 4 - 0 = 2` },
        ]}
        check={<>A diagonal matrix with 4, 2 and 0 has trace 6 and determinant 0, as wanted. And a determinant of 0 always means that 0 is an eigenvalue: some direction is squashed to nothing.</>}
      />
    ),
  },
  {
    id: "ev-a4", band: 1,
    statement: <>Find the eigenvalues of <M>{r`A^{-1}`}</M> for <M>{r`A = \begin{pmatrix}2&0&0\\7&-1&0\\1&3&4\end{pmatrix}`}</M>, from the smallest to the largest.</>,
    answer: r`-1,\ \ \tfrac14,\ \ \tfrac12`, verify: "-1, 1/4, 1/2",
    solution: (
      <Solve
        idea={<>Two shortcuts. A <strong>triangular</strong> matrix shows its eigenvalues on the diagonal. And the <strong>inverse</strong> has the same eigenvectors with the reciprocal eigenvalues: if <M>{r`A`}</M> stretches a direction by 4, then <M>{r`A^{-1}`}</M> has to shrink it to a quarter. So you never need the inverse itself.</>}
        steps={[
          { do: <>Read off the diagonal of <M>{r`A`}</M>. There are only zeros above it.</>, math: r`2, \quad -1, \quad 4` },
          { do: <>The inverse shrinks where <M>{r`A`}</M> stretched. So take the reciprocal of each.</>, math: r`\frac12, \quad -1, \quad \frac14` },
          { do: <>Sort them.</>, math: r`-1, \quad \frac14, \quad \frac12` },
        ]}
        check={<>The product of these is <M>{r`-1 \cdot \tfrac14 \cdot \tfrac12 = -\tfrac18`}</M>. The determinant of <M>{r`A`}</M> is <M>{r`2 \cdot (-1) \cdot 4 = -8`}</M>, and the determinant of the inverse is its reciprocal, <M>{r`-\tfrac18`}</M>. They agree.</>}
      />
    ),
  },
  {
    id: "ev-a5", band: 1, many: true,
    statement: <><M>A</M> is a square matrix, <M>{r`\mathbf v \ne \mathbf 0`}</M> and <M>{r`A\mathbf v = 2\mathbf v`}</M>. Which are always true?</>,
    options: opts(<><M>{r`\mathbf v`}</M> is an eigenvector of <M>{r`A^2`}</M> for the eigenvalue 4.</>, <><M>{r`-3\mathbf v`}</M> is an eigenvector of <M>A</M> for the eigenvalue −6.</>, <><M>{r`A - 2I`}</M> has no inverse.</>, <><M>{r`\mathbf v`}</M> is an eigenvector of <M>{r`A^\top`}</M>.</>),
    verify: "A, C",
    solution: (
      <Solve
        idea={<>Start from <M>{r`A\mathbf v = 2\mathbf v`}</M> and do to it what each statement describes. A statement that needs something else, like the transpose, isn’t covered by that equation, so look for an example against it.</>}
        choices={[
          <>Apply <M>{r`A`}</M> twice: <M>{r`A^2\mathbf v = A(2\mathbf v) = 2A\mathbf v = 4\mathbf v`}</M>. The same vector, with the factor squared.</>,
          <>The vector is fine, but not the number: <M>{r`A(-3\mathbf v) = -3A\mathbf v = -6\mathbf v = 2 \cdot (-3\mathbf v)`}</M>. So the factor is still 2. A longer vector on the same line has the same eigenvalue.</>,
          <><M>{r`(A - 2I)\mathbf v = 2\mathbf v - 2\mathbf v = \mathbf 0`}</M>, with <M>{r`\mathbf v \ne \mathbf 0`}</M>. A matrix that turns something else than <M>{r`\mathbf 0`}</M> into <M>{r`\mathbf 0`}</M> can’t be undone.</>,
          <>Take <M>{r`A = \begin{pmatrix}2&1\\0&1\end{pmatrix}`}</M> and <M>{r`\mathbf v = (1, 0)`}</M>. Then <M>{r`A\mathbf v = (2, 0)`}</M>, as wanted. But <M>{r`A^\top\mathbf v = (2, 1)`}</M> isn’t a multiple of <M>{r`(1, 0)`}</M>.</>,
        ]}
        right="A, C"
        check={<>For D, the <strong>number</strong> 2 is an eigenvalue of <M>{r`A^\top`}</M> as well, since both have the same trace and determinant. In the example its eigenvector is <M>{r`(1, 1)`}</M>: <M>{r`A^\top(1, 1) = (2, 1 + 1) = (2, 2)`}</M>. So the eigenvalues survive a transpose, and the vectors usually don’t.</>}
      />
    ),
  },
  {
    id: "ev-b1", band: 2,
    statement: <>Find the three eigenvalues of <M>{r`\begin{pmatrix}0&1&0\\4&1&2\\-1&1&1\end{pmatrix}`}</M>, from the smallest to the largest. Then find <M>y</M> and <M>z</M> so that <M>{r`(1, y, z)`}</M> is an eigenvector for the
      largest one.</>,
    answer: r`-2,\ \ 1,\ \ 3,\ \ 3,\ \ 1`, verify: "-2, 1, 3, 3, 1",
    solution: (
      <Solve
        idea={<>The eigenvalues solve <M>{r`\det(A - \lambda I) = 0`}</M>. For 3 by 3 there’s a quick way to write that equation: <M>{r`\lambda^3 - (\text{trace})\lambda^2 + (\text{sum of the three diagonal 2 by 2 determinants})\lambda - \det = 0`}</M>.</>}
        steps={[
          { do: <>The trace is the sum of the diagonal, and the sum of the eigenvalues.</>, math: r`0 + 1 + 1 = 2` },
          { do: <>The three small determinants. Cross out row and column 3, then 2, then 1.</>, math: r`\begin{vmatrix}0&1\\4&1\end{vmatrix} = -4, \qquad \begin{vmatrix}0&0\\-1&1\end{vmatrix} = 0, \qquad \begin{vmatrix}1&2\\1&1\end{vmatrix} = -1, \qquad \text{sum } -5` },
          { do: <>The determinant, along the first row. Only the 1 counts, and its sign is minus.</>, math: r`-1 \cdot \begin{vmatrix}4&2\\-1&1\end{vmatrix} = -(4 + 2) = -6` },
          { do: <>Put them in, and try small whole numbers. <M>{r`\lambda = 1`}</M> works: <M>{r`1 - 2 - 5 + 6 = 0`}</M>. Take that factor out.</>, math: r`\lambda^3 - 2\lambda^2 - 5\lambda + 6 = (\lambda - 1)(\lambda^2 - \lambda - 6) = (\lambda - 1)(\lambda + 2)(\lambda - 3)`, why: <>The eigenvalues are <M>{r`-2`}</M>, 1 and 3.</> },
          { do: <>For <M>{r`\lambda = 3`}</M> look at the rows of <M>{r`A - 3I`}</M>. The first says <M>{r`-3x + y = 0`}</M>. With <M>{r`x = 1`}</M>:</>, math: r`y = 3` },
          { do: <>The last row says <M>{r`-x + y - 2z = 0`}</M>.</>, math: r`-1 + 3 - 2z = 0 \quad\Rightarrow\quad z = 1` },
        ]}
        check={<>Multiply: <M>{r`A(1, 3, 1) = (3,\ 4 + 3 + 2,\ -1 + 3 + 1) = (3, 9, 3)`}</M>, which is <M>{r`3 \cdot (1, 3, 1)`}</M>. There was a hint as well: every <strong>column</strong> of <M>{r`A`}</M> adds up to 3, so 3 had to be an eigenvalue.</>}
      />
    ),
  },
  {
    id: "ev-b2", band: 2,
    statement: <>For <M>{r`A = \begin{pmatrix}3&1&-1\\6&2&-2\\6&2&-2\end{pmatrix}`}</M>, find the only eigenvalue that isn&rsquo;t 0, the number of independent eigenvectors for the eigenvalue 0, and{" "}
      <M>{r`\det(A + 2I)`}</M>.</>,
    answer: r`3,\ \ 2,\ \ 20`, verify: "3, 2, 20",
    solution: (
      <Solve
        idea={<>Look at the rows first: each is a multiple of <M>{r`(3, 1, -1)`}</M>. So the rank is 1, and <M>{r`A = \mathbf u\mathbf v^\top`}</M> with a column <M>{r`\mathbf u`}</M> and that row. A matrix with rank 1 has the eigenvalue 0 in all directions but one, and the last eigenvalue must then be the trace.</>}
        steps={[
          { do: <>Write it as column times row. The rows are 1, 2 and 2 times <M>{r`(3, 1, -1)`}</M>.</>, math: r`\mathbf u = (1, 2, 2), \qquad \mathbf v = (3, 1, -1)` },
          { do: <><M>{r`A\mathbf u = \mathbf u(\mathbf v \cdot \mathbf u)`}</M>, so <M>{r`\mathbf u`}</M> is stretched by this number.</>, math: r`\mathbf v \cdot \mathbf u = 3 + 2 - 2 = 3` },
          { do: <>The null space has dimension “columns minus rank”.</>, math: r`3 - 1 = 2`, why: <>So there are 2 independent eigenvectors for 0.</> },
          { do: <><M>{r`A + 2I`}</M> has the same eigenvectors, with 2 added to each eigenvalue: 5, 2 and 2.</>, math: r`\det(A + 2I) = 5 \cdot 2 \cdot 2 = 20` },
        ]}
        check={<>The trace is <M>{r`3 + 2 - 2 = 3`}</M>, the sum of 3, 0 and 0. It fits.</>}
      />
    ),
  },
  {
    id: "ev-b3", band: 2,
    statement: <>In the magic square <M>{r`\begin{pmatrix}2&7&6\\9&5&1\\4&3&8\end{pmatrix}`}</M> all rows, columns and diagonals have the same sum. That gives you one eigenvalue. The other two are <M>q</M> and{" "}
      <M>{r`-q`}</M>. Find the first one, and <M>{r`q^2`}</M>.</>,
    answer: r`15,\ \ 24`, verify: "15, 24",
    solution: (
      <Solve
        idea={<>If every row adds up to the same number <M>{r`s`}</M>, then <M>{r`A(1, 1, 1) = (s, s, s)`}</M>. So <M>{r`s`}</M> is an eigenvalue. The question says that the other two are <M>{r`q`}</M> and <M>{r`-q`}</M>, and to find <M>{r`q^2`}</M> you need one more fact: the sum of the products in pairs is the sum of the three diagonal 2 by 2 determinants.</>}
        steps={[
          { do: <>All rows have the same sum, and this sum is an eigenvalue. Add up the first row.</>, math: r`2 + 7 + 6 = 15` },
          { do: <>The products in pairs of 15, <M>{r`q`}</M> and <M>{r`-q`}</M>:</>, math: r`15q - 15q - q^2 = -q^2` },
          { do: <>The three small determinants along the diagonal.</>, math: r`\begin{vmatrix}2&7\\9&5\end{vmatrix} = 10 - 63 = -53, \qquad \begin{vmatrix}2&6\\4&8\end{vmatrix} = 16 - 24 = -8, \qquad \begin{vmatrix}5&1\\3&8\end{vmatrix} = 40 - 3 = 37` },
          { do: <>Add these three determinants, and compare with <M>{r`-q^2`}</M>.</>, math: r`-53 - 8 + 37 = -24 = -q^2 \quad\Rightarrow\quad q^2 = 24` },
        ]}
        check={<>The product of all three must be the determinant: <M>{r`15 \cdot (-24) = -360`}</M>. Along the first row it’s <M>{r`2 \cdot 37 - 7(72 - 4) + 6(27 - 20) = 74 - 476 + 42 = -360`}</M>.</>}
      />
    ),
  },
  {
    id: "ev-b4", band: 2, many: true,
    statement: <><M>A</M> and <M>B</M> are any two 2 by 2 matrices. Which are always true?</>,
    options: opts(<><M>{r`AB`}</M> and <M>{r`BA`}</M> have the same eigenvalues.</>, <><M>A</M> and <M>{r`A^\top`}</M> have the same eigenvectors.</>, <>Every eigenvalue of <M>{r`A + B`}</M> is one of <M>A</M> plus one of <M>B</M>.</>, <>If <M>{r`\lambda`}</M> is an eigenvalue of <M>A</M>, then <M>{r`\lambda^2 + 1`}</M> is one of <M>{r`A^2 + I`}</M>.</>),
    verify: "A, D",
    solution: (
      <Solve
        idea={<>For 2 by 2 matrices, trace and determinant decide the eigenvalues completely. So “same eigenvalues” can be shown with those two numbers. For the other statements, ask whether there’s one vector for which the claim can be shown. If two matrices are involved that share no eigenvector, expect it to fail.</>}
        choices={[
          <><M>{r`\operatorname{tr}(AB) = \operatorname{tr}(BA)`}</M>, and <M>{r`\det(AB) = \det A\det B = \det(BA)`}</M>. Both numbers agree, so the eigenvalues do.</>,
          <>The eigenvalues agree, but not the vectors. <M>{r`\begin{pmatrix}1&1\\0&2\end{pmatrix}`}</M> sends <M>{r`(1, 0)`}</M> to <M>{r`(1, 0)`}</M>, so it’s an eigenvector. Its transpose <M>{r`\begin{pmatrix}1&0\\1&2\end{pmatrix}`}</M> sends <M>{r`(1, 0)`}</M> to <M>{r`(1, 1)`}</M>.</>,
          <><M>{r`\begin{pmatrix}0&1\\0&0\end{pmatrix}`}</M> and <M>{r`\begin{pmatrix}0&0\\1&0\end{pmatrix}`}</M> both have only the eigenvalue 0. Their sum <M>{r`\begin{pmatrix}0&1\\1&0\end{pmatrix}`}</M> has 1 and <M>{r`-1`}</M>, and <M>{r`0 + 0`}</M> is neither.</>,
          <>Take the eigenvector <M>{r`\mathbf v`}</M> of <M>{r`A`}</M>. Then <M>{r`(A^2 + I)\mathbf v = \lambda^2\mathbf v + \mathbf v = (\lambda^2 + 1)\mathbf v`}</M>.</>,
        ]}
        right="A, D"
        check={<>The difference between C and D: in D there’s only one matrix, so one eigenvector serves the whole expression. In C you’d need a vector that both <M>{r`A`}</M> and <M>{r`B`}</M> only stretch, and in general there isn’t one.</>}
      />
    ),
  },
  {
    id: "ev-b5", band: 2,
    statement: <>Find the four eigenvalues of <M>{r`\begin{pmatrix}2&1&7&3\\4&-1&0&5\\0&0&5&1\\0&0&-1&3\end{pmatrix}`}</M>, from the smallest to the largest. If one counts twice, write it twice.</>,
    answer: r`-2,\ \ 3,\ \ 4,\ \ 4`, verify: "-2, 3, 4, 4",
    solution: (
      <Solve
        idea={<>There’s a 2 by 2 block of zeros at the lower left. Then the determinant of <M>{r`A - \lambda I`}</M> is the product of the two blocks on the diagonal, and the eigenvalues of <M>{r`A`}</M> are those of the two blocks together. The block at the upper right doesn’t matter.</>}
        steps={[
          { do: <>The upper block has trace 1 and determinant <M>{r`-2 - 4 = -6`}</M>.</>, math: r`\begin{pmatrix}2&1\\4&-1\end{pmatrix}: \quad \lambda^2 - \lambda - 6 = (\lambda - 3)(\lambda + 2) = 0`, why: <>That gives 3 and <M>{r`-2`}</M>.</> },
          { do: <>The lower block has trace 8 and determinant <M>{r`15 + 1 = 16`}</M>.</>, math: r`\begin{pmatrix}5&1\\-1&3\end{pmatrix}: \quad \lambda^2 - 8\lambda + 16 = (\lambda - 4)^2 = 0`, why: <>That gives 4, and it counts twice.</> },
          { do: <>Sort all four.</>, math: r`-2, \quad 3, \quad 4, \quad 4` },
        ]}
        check={<>Their sum is <M>{r`-2 + 3 + 4 + 4 = 9`}</M>. The trace of the whole matrix is <M>{r`2 - 1 + 5 + 3 = 9`}</M>.</>}
      />
    ),
  },
  {
    id: "ev-b6", band: 2,
    statement: <>For which <M>k</M> does <M>{r`\begin{pmatrix}1&k\\2&3\end{pmatrix}`}</M> have only one eigenvalue, and which one is it? For <M>{r`k = -5`}</M> the eigenvalues are <M>{r`a \pm bi`}</M> with{" "}
      <M>{r`b > 0`}</M>. Find <M>a</M> and <M>b</M>.</>,
    answer: r`-\tfrac12,\ \ 2,\ \ 2,\ \ 3`, verify: "-1/2, 2, 2, 3",
    solution: (
      <Solve
        idea={<>For 2 by 2, the eigenvalues come from <M>{r`\lambda^2 - t\lambda + d = 0`}</M> with the trace <M>{r`t`}</M> and the determinant <M>{r`d`}</M>. The number under the root, <M>{r`t^2 - 4d`}</M>, decides: positive means two real eigenvalues, 0 means only one, and negative means a complex pair.</>}
        steps={[
          { do: <>Trace and determinant, with <M>{r`k`}</M> in it.</>, math: r`t = 4, \qquad d = 3 - 2k` },
          { do: <>The number under the root.</>, math: r`16 - 4(3 - 2k) = 4 + 8k` },
          { do: <>Only one eigenvalue: set it to 0. Then <M>{r`\lambda`}</M> is half the trace.</>, math: r`4 + 8k = 0 \quad\Rightarrow\quad k = -\frac12, \qquad \lambda = \frac42 = 2` },
          { do: <>For <M>{r`k = -5`}</M> it’s negative.</>, math: r`4 - 40 = -36, \qquad \lambda = \frac{4 \pm \sqrt{-36}}{2} = \frac{4 \pm 6i}{2} = 2 \pm 3i`, why: <>So <M>{r`a = 2`}</M> and <M>{r`b = 3`}</M>.</> },
        ]}
        check={<>Sum and product: <M>{r`(2 + 3i) + (2 - 3i) = 4`}</M>, the trace. And <M>{r`(2 + 3i)(2 - 3i) = 4 + 9 = 13`}</M>, the determinant <M>{r`3 + 10 = 13`}</M>.</>}
      />
    ),
  },
  {
    id: "ev-b7", band: 2, many: true,
    statement: <>Which of these can be the three eigenvalues of a 3 by 3 matrix with real entries?</>,
    options: opts(<M>{r`-1,\ 3,\ 3`}</M>, <M>{r`1 + i,\ 1 - i,\ 4`}</M>, <M>{r`1 + i,\ 2,\ 3`}</M>, <M>{r`i,\ 2i,\ -3i`}</M>),
    verify: "A, B",
    solution: (
      <Solve
        idea={<>If a matrix has real entries, its equation for <M>{r`\lambda`}</M> has real numbers in it. Then complex solutions come in <strong>pairs</strong>: with <M>{r`a + bi`}</M> there’s always <M>{r`a - bi`}</M>. That’s why the trace and the determinant come out real. So check whether each complex number has its partner.</>}
        choices={[
          <>All real. The diagonal matrix with <M>{r`-1`}</M>, 3 and 3 has them. A repeated eigenvalue is fine.</>,
          <><M>{r`1 + i`}</M> and <M>{r`1 - i`}</M> are partners, and 4 is real. The block <M>{r`\begin{pmatrix}1&-1\\1&1\end{pmatrix}`}</M> gives the pair, and a 4 beside it on the diagonal gives the rest.</>,
          <><M>{r`1 + i`}</M> is there without <M>{r`1 - i`}</M>. The trace would be <M>{r`1 + i + 2 + 3 = 6 + i`}</M>, and a real matrix can’t have that.</>,
          <>The sum is <M>{r`i + 2i - 3i = 0`}</M>, which is real. But <M>{r`i`}</M> would need the partner <M>{r`-i`}</M>, and it isn’t there. The determinant would be <M>{r`i \cdot 2i \cdot (-3i) = 6i`}</M>.</>,
        ]}
        right="A, B"
        check={<>Test the block in B: trace 2, determinant <M>{r`1 + 1 = 2`}</M>, so <M>{r`\lambda^2 - 2\lambda + 2 = 0`}</M> and <M>{r`\lambda = \tfrac{2 \pm \sqrt{-4}}{2} = 1 \pm i`}</M>. A real matrix of odd size always has at least one real eigenvalue, because the others leave in pairs.</>}
      />
    ),
  },
  {
    id: "ev-b8", band: 2, many: true,
    statement: <>A 3 by 3 matrix <M>A</M> has the eigenvalues −1, 1 and 2. Which of these matrices have an inverse?</>,
    options: opts(<M>A</M>, <M>{r`A + I`}</M>, <M>{r`A^2 - 4I`}</M>, <M>{r`A^2 + I`}</M>),
    verify: "A, D",
    solution: (
      <Solve
        idea={<>A matrix has an inverse exactly when 0 isn’t one of its eigenvalues. And you can put the eigenvalues into an expression in <M>{r`A`}</M> like numbers: <M>{r`A + I`}</M> has the eigenvalues <M>{r`\lambda + 1`}</M>, <M>{r`A^2 - 4I`}</M> has <M>{r`\lambda^2 - 4`}</M>. So put <M>{r`-1`}</M>, 1 and 2 into each, and look for a 0.</>}
        choices={[
          <>A matrix has an inverse exactly if 0 isn’t one of its eigenvalues. These are <M>{r`-1`}</M>, 1 and 2, and none of them is 0. (The determinant is their product, <M>{r`-2`}</M>.)</>,
          <><M>{r`-1 + 1 = 0`}</M>, <M>{r`1 + 1 = 2`}</M>, <M>{r`2 + 1 = 3`}</M>. There’s a 0, so no inverse.</>,
          <>The eigenvalues are squared, and then 4 is taken away: <M>{r`1 - 4 = -3`}</M>, again <M>{r`1 - 4 = -3`}</M>, and <M>{r`4 - 4 = 0`}</M>. There’s a 0 among them, so this matrix has no inverse.</>,
          <><M>{r`1 + 1 = 2`}</M>, <M>{r`1 + 1 = 2`}</M>, <M>{r`4 + 1 = 5`}</M>. No 0. For real eigenvalues <M>{r`\lambda^2 + 1`}</M> is always at least 1.</>,
        ]}
        right="A, D"
        check={<>See C with a factorisation: <M>{r`A^2 - 4I = (A - 2I)(A + 2I)`}</M>. Since 2 is an eigenvalue, <M>{r`A - 2I`}</M> squashes a direction, and a product with such a factor can’t have an inverse.</>}
      />
    ),
  },
  {
    id: "ev-c1", band: 3,
    statement: <>Find the largest and the smallest eigenvalue of <M>{r`\begin{pmatrix}0&0&0&0&1\\0&0&0&0&1\\0&0&0&0&3\\0&0&0&0&5\\1&1&3&5&0\end{pmatrix}`}</M>, and the number of independent eigenvectors for the eigenvalue 0.</>,
    hints: [<span key="1">How many independent rows are there? So how many eigenvalues can be different from 0?</span>, <span key="2">Two are left. The trace gives you their sum, and the trace of <M>{r`A^2`}</M> the sum of their squares.</span>],
    answer: r`6,\ \ -6,\ \ 3`, verify: "6, -6, 3",
    technique: "rank for the zeros, then tr A and tr A²",
    solution: (
      <Solve
        idea={<>Don’t expand a 5 by 5 determinant. Collect facts that are easy to see: the rank gives the number of zeros among the eigenvalues, the trace gives the sum, and for a <strong>symmetric</strong> matrix the sum of the squares of the eigenvalues is the sum of the squares of all entries (that’s the trace of <M>{r`A^2`}</M>).</>}
        steps={[
          { do: <>The first four rows are <M>{r`(0, 0, 0, 0, 1)`}</M> times 1, 1, 3 and 5, so only one is independent. The last row is new.</>, math: r`\text{rank} = 2` },
          { do: <>So the null space has this dimension.</>, math: r`5 - 2 = 3`, why: <>Three independent eigenvectors for 0. Two eigenvalues are left.</> },
          { do: <>The diagonal is all zeros, so the trace is 0. The two others must cancel.</>, math: r`\lambda \text{ and } -\lambda` },
          { do: <>Add up the squares of all entries. Each of 1, 1, 3 and 5 stands there twice.</>, math: r`2\lambda^2 = 2(1 + 1 + 9 + 25) = 72 \quad\Rightarrow\quad \lambda^2 = 36 \quad\Rightarrow\quad \lambda = \pm 6` },
        ]}
        check={<>Find an eigenvector for 6. Try <M>{r`(1, 1, 3, 5, 6)`}</M>: the first four rows give 6, 6, 18 and 30, and the last gives <M>{r`1 + 1 + 9 + 25 = 36`}</M>. That’s 6 times the vector.</>}
      />
    ),
  },
  {
    id: "ev-c2", band: 3,
    statement: <><M>A</M> is 3 by 2 and <M>B</M> is 2 by 3. Their product is <M>{r`AB = \begin{pmatrix}2&3&3\\1&2&3\\0&1&3\end{pmatrix}`}</M>. Find the trace and the determinant of the 2 by 2 matrix <M>{r`BA`}</M>.</>,
    hints: [<span key="1">You don&rsquo;t need <M>A</M> and <M>B</M>. What do <M>{r`AB`}</M> and <M>{r`BA`}</M> have in common?</span>, <span key="2">The same eigenvalues, apart from one 0. So the determinant of <M>{r`BA`}</M> is the product of the other two eigenvalues of <M>{r`AB`}</M>.</span>],
    answer: r`7,\ \ 10`, verify: "7, 10",
    technique: "AB and BA share their nonzero eigenvalues",
    solution: (
      <Solve
        idea={<><M>{r`AB`}</M> and <M>{r`BA`}</M> share all eigenvalues that aren’t 0. <M>{r`AB`}</M> is 3 by 3, but its rank is at most 2, because <M>{r`A`}</M> has only 2 columns. So one eigenvalue of <M>{r`AB`}</M> is 0, and the other two are those of the small matrix <M>{r`BA`}</M>. You never need <M>{r`A`}</M> or <M>{r`B`}</M>.</>}
        steps={[
          { do: <><M>{r`AB`}</M> and <M>{r`BA`}</M> have the same trace.</>, math: r`\operatorname{tr}(BA) = \operatorname{tr}(AB) = 2 + 2 + 3 = 7` },
          { do: <>The determinant of <M>{r`BA`}</M> is <M>{r`\lambda_1\lambda_2`}</M>. In <M>{r`AB`}</M>, the sum of the products in pairs is <M>{r`\lambda_1\lambda_2 + 0 + 0`}</M>, and it’s also the sum of the three diagonal 2 by 2 determinants.</>, math: r`\begin{vmatrix}2&3\\1&2\end{vmatrix} = 1, \qquad \begin{vmatrix}2&3\\0&3\end{vmatrix} = 6, \qquad \begin{vmatrix}2&3\\1&3\end{vmatrix} = 3` },
          { do: <>Add the three small determinants.</>, math: r`\det(BA) = 1 + 6 + 3 = 10` },
        ]}
        check={<>Sum 7 and product 10 give the eigenvalues 2 and 5. Is 2 an eigenvalue of <M>{r`AB`}</M>? <M>{r`AB - 2I = \begin{pmatrix}0&3&3\\1&0&3\\0&1&1\end{pmatrix}`}</M>, and its first row is 3 times its last. So its determinant is 0. Yes.</>}
      />
    ),
  },
  {
    id: "ev-c3", band: 3,
    statement: <>The matrix <M>P</M> turns a list of seven numbers round: <M>{r`P(x_1, x_2, \dots, x_7) = (x_7, \dots, x_2, x_1)`}</M>. How many independent eigenvectors does it have for the eigenvalue 1, how many for −1, and what is{" "}
      <M>{r`\det P`}</M>?</>,
    hints: [<span key="1">Don&rsquo;t write the matrix down. Which lists stay the same when you turn them round?</span>, <span key="2">For 1, choose the first four numbers freely. For −1, what must stand in the middle?</span>],
    answer: r`4,\ \ 3,\ \ -1`, verify: "4, 3, -1",
    technique: "find the eigenvectors by what the matrix does",
    solution: (
      <Solve
        idea={<>Think about what the matrix does, not about its entries. An eigenvector for 1 is a list that <strong>stays the same</strong> when you turn it round. An eigenvector for <M>{r`-1`}</M> is a list where every sign flips. Count the free numbers in each kind of list.</>}
        steps={[
          { do: <>For the eigenvalue 1 the list must read the same from both ends.</>, math: r`(a, b, c, d, c, b, a) \quad\Rightarrow\quad 4 \text{ free numbers}` },
          { do: <>For <M>{r`-1`}</M> the second half is minus the first. The middle entry must equal minus itself, so it’s 0.</>, math: r`(a, b, c, 0, -c, -b, -a) \quad\Rightarrow\quad 3 \text{ free numbers}` },
          { do: <>Together that’s 7 independent directions, as many as there are entries. So there are no other eigenvalues.</>, math: r`4 + 3 = 7` },
          { do: <>The determinant is the product of all seven eigenvalues.</>, math: r`1^4 \cdot (-1)^3 = -1` },
        ]}
        check={<>The trace should be <M>{r`4 \cdot 1 + 3 \cdot (-1) = 1`}</M>. On the diagonal of <M>{r`P`}</M> stands a 1 wherever an entry keeps its place, and only the middle one does. So the trace is 1. The determinant fits as well: turning seven entries round takes 3 swaps, and that’s odd.</>}
      />
    ),
  },
  {
    id: "ev-c4", band: 3,
    statement: <>A 3 by 3 matrix <M>A</M> sends <M>{r`(1, 1, 0)`}</M> to <M>{r`(2, 2, 0)`}</M>, <M>{r`(1, 0, 1)`}</M> to <M>{r`(-1, 0, -1)`}</M> and <M>{r`(0, 1, 1)`}</M> to <M>{r`(0, 3, 3)`}</M>. Find the trace of{" "}
      <M>A</M>, its determinant, and the trace of <M>{r`A^{-1}`}</M>.</>,
    hints: [<span key="1">You could work out all nine entries. But compare each vector with where it goes.</span>, <span key="2">These are three eigenvectors. What are the factors?</span>],
    answer: r`4,\ \ -6,\ \ -\tfrac16`, verify: "4, -6, -1/6",
    technique: "spot the eigenvectors in the data",
    solution: (
      <Solve
        idea={<>You could set up nine equations for the nine entries of <M>{r`A`}</M>. But look at the three pairs: each output is a multiple of its input. So you’ve been given three eigenvectors with their eigenvalues. Trace, determinant and the trace of the inverse need nothing else.</>}
        steps={[
          { do: <>Read off the three factors.</>, math: r`(1, 1, 0) \to 2 \text{ times}, \qquad (1, 0, 1) \to -1 \text{ times}, \qquad (0, 1, 1) \to 3 \text{ times}` },
          { do: <>Three different eigenvalues for a 3 by 3 matrix, so those are all. The trace is their sum.</>, math: r`2 - 1 + 3 = 4` },
          { do: <>The determinant is their product.</>, math: r`2 \cdot (-1) \cdot 3 = -6` },
          { do: <>The inverse has the reciprocals.</>, math: r`\frac12 - 1 + \frac13 = \frac{3 - 6 + 2}{6} = -\frac16` },
        ]}
        check={<>None of the eigenvalues is 0, so the inverse does exist. And there’s a second route to the last number: the sum of the products in pairs divided by the determinant. <M>{r`2 \cdot (-1) + 2 \cdot 3 + (-1) \cdot 3 = 1`}</M>, and <M>{r`1 : (-6) = -\tfrac16`}</M>.</>}
      />
    ),
  },
];
