import { M, MathBlock } from "@/components/Math";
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
      <>
        <p>Multiply each one: <M>{r`(4, 6) \to (16, 24)`}</M>, which is 4 times the vector. And <M>{r`(-2, 2) \to (2, -2)`}</M>, which is −1 times the vector.</p>
        <p><strong>B</strong> goes to <M>{r`(3, 5)`}</M>, and that&rsquo;s no multiple of <M>{r`(1, 1)`}</M>. <strong>D</strong> is the zero vector, which never counts.</p>
        <p><strong>Check:</strong> the factors 4 and −1 add up to the trace 3, so there&rsquo;s no third one to look for.</p>
      </>
    ),
  },
  {
    id: "ev-a2", band: 1,
    statement: <>Find both eigenvalues of <M>{r`\begin{pmatrix}1&3\\4&2\end{pmatrix}`}</M>, the larger one first. Then find <M>y</M> so that <M>{r`(1, y)`}</M> is an eigenvector for the smaller one.</>,
    answer: r`5,\ \ -2,\ \ -1`, verify: "5, -2, -1",
    solution: (
      <>
        <p>Trace 3 and determinant <M>{r`2 - 12 = -10`}</M>. Two numbers with sum 3 and product −10 are 5 and −2.</p>
        <MathBlock>{r`A + 2I = \begin{pmatrix}3&3\\4&4\end{pmatrix}, \qquad 3x + 3y = 0, \qquad y = -x.`}</MathBlock>
        <p><strong>Check:</strong> <M>{r`(1, -1)`}</M> goes to <M>{r`(-2, 2)`}</M>.</p>
      </>
    ),
  },
  {
    id: "ev-a3", band: 1,
    statement: <>A 3 by 3 matrix has trace 6 and determinant 0, and one of its eigenvalues is 4. Find the other two, the larger one first.</>,
    answer: r`2,\ \ 0`, verify: "2, 0",
    solution: (
      <>
        <p>The product of all three is 0, so one of them is 0. The sum is 6, which leaves <M>{r`6 - 4 - 0 = 2`}</M>.</p>
        <p><strong>Check:</strong> <M>{r`\begin{pmatrix}4&0&0\\0&2&0\\0&0&0\end{pmatrix}`}</M> is such a matrix. It has no inverse, as an eigenvalue 0 says.</p>
      </>
    ),
  },
  {
    id: "ev-a4", band: 1,
    statement: <>Find the eigenvalues of <M>{r`A^{-1}`}</M> for <M>{r`A = \begin{pmatrix}2&0&0\\7&-1&0\\1&3&4\end{pmatrix}`}</M>, from the smallest to the largest.</>,
    answer: r`-1,\ \ \tfrac14,\ \ \tfrac12`, verify: "-1, 1/4, 1/2",
    solution: (
      <>
        <p><M>A</M> is triangular, so its eigenvalues are on the diagonal: 2, −1 and 4. The inverse has their reciprocals <M>{r`\tfrac12, -1, \tfrac14`}</M>.</p>
        <p><strong>Check:</strong> their product is <M>{r`-\tfrac18`}</M>, and <M>{r`\det A = -8`}</M>. You never needed the inverse itself.</p>
      </>
    ),
  },
  {
    id: "ev-a5", band: 1, many: true,
    statement: <><M>A</M> is a square matrix, <M>{r`\mathbf v \ne \mathbf 0`}</M> and <M>{r`A\mathbf v = 2\mathbf v`}</M>. Which are always true?</>,
    options: opts(<><M>{r`\mathbf v`}</M> is an eigenvector of <M>{r`A^2`}</M> for the eigenvalue 4.</>, <><M>{r`-3\mathbf v`}</M> is an eigenvector of <M>A</M> for the eigenvalue −6.</>, <><M>{r`A - 2I`}</M> has no inverse.</>, <><M>{r`\mathbf v`}</M> is an eigenvector of <M>{r`A^\top`}</M>.</>),
    verify: "A, C",
    solution: (
      <>
        <p>A: <M>{r`A(A\mathbf v) = 2A\mathbf v = 4\mathbf v`}</M>. C: <M>{r`(A - 2I)\mathbf v = \mathbf 0`}</M> with <M>{r`\mathbf v \ne \mathbf 0`}</M>, so <M>{r`A - 2I`}</M> squashes a direction.</p>
        <p><strong>B</strong> has the right vector and the wrong number. <M>{r`A(-3\mathbf v) = -6\mathbf v = 2(-3\mathbf v)`}</M>, so the eigenvalue is still 2.</p>
        <p><strong>D</strong> fails for <M>{r`A = \begin{pmatrix}2&1\\0&1\end{pmatrix}`}</M> and <M>{r`\mathbf v = (1, 0)`}</M>. There <M>{r`A^\top\mathbf v = (2, 1)`}</M>.</p>
        <p><strong>Check:</strong> 2 <em>is</em> an eigenvalue of <M>{r`A^\top`}</M>. Its eigenvector is usually another one.</p>
      </>
    ),
  },
  {
    id: "ev-b1", band: 2,
    statement: <>Find the three eigenvalues of <M>{r`\begin{pmatrix}0&1&0\\4&1&2\\-1&1&1\end{pmatrix}`}</M>, from the smallest to the largest. Then find <M>y</M> and <M>z</M> so that <M>{r`(1, y, z)`}</M> is an eigenvector for the
      largest one.</>,
    answer: r`-2,\ \ 1,\ \ 3,\ \ 3,\ \ 1`, verify: "-2, 1, 3, 3, 1",
    solution: (
      <>
        <p>The trace is 2. The three small determinants are <M>{r`0 - 4 = -4`}</M>, <M>{r`0 - 0 = 0`}</M> and <M>{r`1 - 2 = -1`}</M>, together −5. The determinant is <M>{r`-1 \cdot (4 + 2) = -6`}</M>.</p>
        <MathBlock>{r`\lambda^3 - 2\lambda^2 - 5\lambda + 6 = (\lambda - 1)(\lambda + 2)(\lambda - 3).`}</MathBlock>
        <p>For <M>{r`\lambda = 3`}</M> the first row of <M>{r`A - 3I`}</M> says <M>{r`-3x + y = 0`}</M>, and the last one <M>{r`-x + y - 2z = 0`}</M>. With <M>{r`x = 1`}</M> that&rsquo;s <M>{r`y = 3`}</M> and{" "}
          <M>{r`z = 1`}</M>.</p>
        <p><strong>Check:</strong> every <em>column</em> adds up to 3, so 3 had to be there. That would have left you with sum −1 and product −2 for the other two.</p>
      </>
    ),
  },
  {
    id: "ev-b2", band: 2,
    statement: <>For <M>{r`A = \begin{pmatrix}3&1&-1\\6&2&-2\\6&2&-2\end{pmatrix}`}</M>, find the only eigenvalue that isn&rsquo;t 0, the number of independent eigenvectors for the eigenvalue 0, and{" "}
      <M>{r`\det(A + 2I)`}</M>.</>,
    answer: r`3,\ \ 2,\ \ 20`, verify: "3, 2, 20",
    solution: (
      <>
        <p>Every row is a multiple of <M>{r`(3, 1, -1)`}</M>, so <M>{r`A = \mathbf u\mathbf v^\top`}</M> with <M>{r`\mathbf u = (1, 2, 2)`}</M> and <M>{r`\mathbf v = (3, 1, -1)`}</M>. The eigenvalue is{" "}
          <M>{r`\mathbf v^\top\mathbf u = 3 + 2 - 2 = 3`}</M>.</p>
        <p>The rank is 1, so the null space has dimension <M>{r`3 - 1 = 2`}</M>. And <M>{r`A + 2I`}</M> has the eigenvalues 5, 2, 2, with product 20.</p>
        <p><strong>Check:</strong> the trace is <M>{r`3 + 2 - 2 = 3`}</M> as well. With rank 1, the trace is the only eigenvalue that can differ from 0.</p>
      </>
    ),
  },
  {
    id: "ev-b3", band: 2,
    statement: <>In the magic square <M>{r`\begin{pmatrix}2&7&6\\9&5&1\\4&3&8\end{pmatrix}`}</M> all rows, columns and diagonals have the same sum. That gives you one eigenvalue. The other two are <M>q</M> and{" "}
      <M>{r`-q`}</M>. Find the first one, and <M>{r`q^2`}</M>.</>,
    answer: r`15,\ \ 24`, verify: "15, 24",
    solution: (
      <>
        <p>Every row adds up to 15, so 15 is an eigenvalue with the vector <M>{r`(1, 1, 1)`}</M>. The trace is 15 too, so the other two add up to 0.</p>
        <p>For their product, use the three small determinants along the diagonal. Their sum is that of the products in pairs, <M>{r`15q - 15q - q^2`}</M>:</p>
        <MathBlock>{r`(10 - 63) + (16 - 24) + (40 - 3) = -24 = -q^2.`}</MathBlock>
        <p><strong>Check:</strong> the determinant should be <M>{r`15 \cdot (-24) = -360`}</M>. Expanded along the first row: <M>{r`2 \cdot 37 - 7 \cdot 68 + 6 \cdot 7 = -360`}</M>.</p>
      </>
    ),
  },
  {
    id: "ev-b4", band: 2, many: true,
    statement: <><M>A</M> and <M>B</M> are any two 2 by 2 matrices. Which are always true?</>,
    options: opts(<><M>{r`AB`}</M> and <M>{r`BA`}</M> have the same eigenvalues.</>, <><M>A</M> and <M>{r`A^\top`}</M> have the same eigenvectors.</>, <>Every eigenvalue of <M>{r`A + B`}</M> is one of <M>A</M> plus one of <M>B</M>.</>, <>If <M>{r`\lambda`}</M> is an eigenvalue of <M>A</M>, then <M>{r`\lambda^2 + 1`}</M> is one of <M>{r`A^2 + I`}</M>.</>),
    verify: "A, D",
    solution: (
      <>
        <p>A: the traces of <M>{r`AB`}</M> and <M>{r`BA`}</M> are equal, and so are the determinants. For 2 by 2 matrices these two numbers decide the equation. D: the same vector works, because{" "}
          <M>{r`(A^2 + I)\mathbf v = \lambda^2\mathbf v + \mathbf v`}</M>.</p>
        <p><strong>B</strong> fails for <M>{r`\begin{pmatrix}1&1\\0&2\end{pmatrix}`}</M>, which stretches <M>{r`(1, 0)`}</M>. Its transpose sends <M>{r`(1, 0)`}</M> to <M>{r`(1, 1)`}</M>.</p>
        <p><strong>C</strong> fails for <M>{r`\begin{pmatrix}0&1\\0&0\end{pmatrix}`}</M> and <M>{r`\begin{pmatrix}0&0\\1&0\end{pmatrix}`}</M>. Both have only the eigenvalue 0, and their sum has 1 and −1.</p>
        <p><strong>Check:</strong> C would need a vector that both matrices stretch. In general there isn&rsquo;t one.</p>
      </>
    ),
  },
  {
    id: "ev-b5", band: 2,
    statement: <>Find the four eigenvalues of <M>{r`\begin{pmatrix}2&1&7&3\\4&-1&0&5\\0&0&5&1\\0&0&-1&3\end{pmatrix}`}</M>, from the smallest to the largest. If one counts twice, write it twice.</>,
    answer: r`-2,\ \ 3,\ \ 4,\ \ 4`, verify: "-2, 3, 4, 4",
    solution: (
      <>
        <p>There&rsquo;s a block of zeros at the lower left, so only the two diagonal blocks matter.</p>
        <MathBlock>{r`\begin{pmatrix}2&1\\4&-1\end{pmatrix}: \lambda^2 - \lambda - 6 = 0, \qquad \begin{pmatrix}5&1\\-1&3\end{pmatrix}: \lambda^2 - 8\lambda + 16 = 0.`}</MathBlock>
        <p>The first gives 3 and −2, the second 4 twice.</p>
        <p><strong>Check:</strong> <M>{r`-2 + 3 + 4 + 4 = 9`}</M>, and the trace is <M>{r`2 - 1 + 5 + 3 = 9`}</M>. The entries 7, 3, 0, 5 could be anything.</p>
      </>
    ),
  },
  {
    id: "ev-b6", band: 2,
    statement: <>For which <M>k</M> does <M>{r`\begin{pmatrix}1&k\\2&3\end{pmatrix}`}</M> have only one eigenvalue, and which one is it? For <M>{r`k = -5`}</M> the eigenvalues are <M>{r`a \pm bi`}</M> with{" "}
      <M>{r`b > 0`}</M>. Find <M>a</M> and <M>b</M>.</>,
    answer: r`-\tfrac12,\ \ 2,\ \ 2,\ \ 3`, verify: "-1/2, 2, 2, 3",
    solution: (
      <>
        <p>Trace 4, determinant <M>{r`3 - 2k`}</M>. Under the root stands <M>{r`4^2 - 4(3 - 2k) = 4 + 8k`}</M>. That&rsquo;s 0 for <M>{r`k = -\tfrac12`}</M>, and then{" "}
          <M>{r`\lambda = \tfrac42 = 2`}</M>.</p>
        <MathBlock>{r`k = -5: \quad 4 + 8k = -36, \qquad \lambda = \frac{4 \pm \sqrt{-36}}2 = 2 \pm 3i.`}</MathBlock>
        <p><strong>Check:</strong> the product is <M>{r`(2 + 3i)(2 - 3i) = 4 + 9 = 13`}</M>, and the determinant is <M>{r`3 + 10 = 13`}</M>.</p>
      </>
    ),
  },
  {
    id: "ev-b7", band: 2, many: true,
    statement: <>Which of these can be the three eigenvalues of a 3 by 3 matrix with real entries?</>,
    options: opts(<M>{r`-1,\ 3,\ 3`}</M>, <M>{r`1 + i,\ 1 - i,\ 4`}</M>, <M>{r`1 + i,\ 2,\ 3`}</M>, <M>{r`i,\ 2i,\ -3i`}</M>),
    verify: "A, B",
    solution: (
      <>
        <p>A belongs to a diagonal matrix. B belongs to the block <M>{r`\begin{pmatrix}1&-1\\1&1\end{pmatrix}`}</M> with a 4 beside it on the diagonal.</p>
        <p><strong>C</strong> has <M>{r`1 + i`}</M> without its partner <M>{r`1 - i`}</M>. The trace would be <M>{r`6 + i`}</M>, and that isn&rsquo;t real.</p>
        <p><strong>D</strong> has the real sum 0, but no partners either. The determinant would be <M>{r`i \cdot 2i \cdot (-3i) = 6i`}</M>.</p>
        <p><strong>Check:</strong> complex ones come in pairs, so of three eigenvalues at least one is real.</p>
      </>
    ),
  },
  {
    id: "ev-b8", band: 2, many: true,
    statement: <>A 3 by 3 matrix <M>A</M> has the eigenvalues −1, 1 and 2. Which of these matrices have an inverse?</>,
    options: opts(<M>A</M>, <M>{r`A + I`}</M>, <M>{r`A^2 - 4I`}</M>, <M>{r`A^2 + I`}</M>),
    verify: "A, D",
    solution: (
      <>
        <p>A matrix has an inverse exactly when 0 isn&rsquo;t among its eigenvalues. Put −1, 1 and 2 into each expression:</p>
        <p>A gives −1, 1, 2. D gives <M>{r`\lambda^2 + 1`}</M>, so 2, 2, 5. No zero in either.</p>
        <p><strong>B</strong> gives 0, 2, 3, and the 0 comes from −1. <strong>C</strong> gives <M>{r`\lambda^2 - 4`}</M>, so −3, −3, 0.</p>
        <p><strong>Check:</strong> for C you can also factor: <M>{r`(A - 2I)(A + 2I)`}</M>. The first factor already has no inverse, because 2 is an eigenvalue.</p>
      </>
    ),
  },
  {
    id: "ev-c1", band: 3,
    statement: <>Find the largest and the smallest eigenvalue of <M>{r`\begin{pmatrix}0&0&0&0&1\\0&0&0&0&1\\0&0&0&0&3\\0&0&0&0&5\\1&1&3&5&0\end{pmatrix}`}</M>, and the number of independent eigenvectors for the eigenvalue 0.</>,
    hints: [<span key="1">How many independent rows are there? So how many eigenvalues can be different from 0?</span>, <span key="2">Two are left. The trace gives you their sum, and the trace of <M>{r`A^2`}</M> the sum of their squares.</span>],
    answer: r`6,\ \ -6,\ \ 3`, verify: "6, -6, 3",
    technique: "rank for the zeros, then tr A and tr A²",
    solution: (
      <>
        <p>The first four rows are multiples of one row, and the last one is new. So the rank is 2, and the null space has dimension <M>{r`5 - 2 = 3`}</M>. That uses up three of the five eigenvalues.</p>
        <p>The trace is 0, so the other two are <M>{r`\lambda`}</M> and <M>{r`-\lambda`}</M>. The matrix is symmetric, so the trace of <M>{r`A^2`}</M> is the sum of the squares of all its entries:</p>
        <MathBlock>{r`2\lambda^2 = 2(1 + 1 + 9 + 25) = 72, \qquad \lambda = \pm 6.`}</MathBlock>
        <p><strong>Check:</strong> <M>{r`(1, 1, 3, 5, 6)`}</M> goes to <M>{r`(6, 6, 18, 30, 36)`}</M>.</p>
      </>
    ),
  },
  {
    id: "ev-c2", band: 3,
    statement: <><M>A</M> is 3 by 2 and <M>B</M> is 2 by 3. Their product is <M>{r`AB = \begin{pmatrix}2&3&3\\1&2&3\\0&1&3\end{pmatrix}`}</M>. Find the trace and the determinant of the 2 by 2 matrix <M>{r`BA`}</M>.</>,
    hints: [<span key="1">You don&rsquo;t need <M>A</M> and <M>B</M>. What do <M>{r`AB`}</M> and <M>{r`BA`}</M> have in common?</span>, <span key="2">The same eigenvalues, apart from one 0. So the determinant of <M>{r`BA`}</M> is the product of the other two eigenvalues of <M>{r`AB`}</M>.</span>],
    answer: r`7,\ \ 10`, verify: "7, 10",
    technique: "AB and BA share their nonzero eigenvalues",
    solution: (
      <>
        <p>The trace is the same: <M>{r`2 + 2 + 3 = 7`}</M>.</p>
        <p><M>{r`AB`}</M> has rank 2 at most, so its eigenvalues are 0, <M>{r`\lambda_1`}</M> and <M>{r`\lambda_2`}</M>. In its characteristic equation, the number in front of <M>{r`\lambda`}</M> is the sum of the
          products in pairs, and only <M>{r`\lambda_1\lambda_2`}</M> remains:</p>
        <MathBlock>{r`\lambda_1\lambda_2 = (4 - 3) + (6 - 0) + (6 - 3) = 10.`}</MathBlock>
        <p><strong>Check:</strong> sum 7 and product 10 belong to 2 and 5. And <M>{r`AB - 2I`}</M> has the row <M>{r`(0, 3, 3)`}</M>, which is 3 times its last row <M>{r`(0, 1, 1)`}</M>. So 2 really is an eigenvalue of{" "}
          <M>{r`AB`}</M>.</p>
      </>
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
      <>
        <p>For 1 the list must read the same both ways: <M>{r`(a, b, c, d, c, b, a)`}</M>. Four free numbers. For −1 the second half is minus the first, and the middle one is 0:{" "}
          <M>{r`(a, b, c, 0, -c, -b, -a)`}</M>. Three free numbers.</p>
        <p>Together that&rsquo;s 7 independent directions, so there&rsquo;s nothing else. The determinant is <M>{r`1^4 \cdot (-1)^3 = -1`}</M>.</p>
        <p><strong>Check:</strong> the trace is <M>{r`4 - 3 = 1`}</M>. On the diagonal of <M>P</M> there&rsquo;s a single 1, in the middle.</p>
      </>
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
      <>
        <p>The three vectors are stretched by 2, −1 and 3. Three different eigenvalues, so those are all of them.</p>
        <MathBlock>{r`2 - 1 + 3 = 4, \qquad 2 \cdot (-1) \cdot 3 = -6, \qquad \tfrac12 - 1 + \tfrac13 = -\tfrac16.`}</MathBlock>
        <p><strong>Check:</strong> all of them are different from 0, so <M>{r`A^{-1}`}</M> does exist.</p>
      </>
    ),
  },
];
