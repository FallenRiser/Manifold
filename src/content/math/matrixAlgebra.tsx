import { M, MathBlock } from "@/components/Math";
import { opts } from "@/components/opts";
import type { Problem } from "@/components/Practice";

// Practice set for math-foundations/matrix-multiplication. Recomputed in scripts/alg_cases/matalg.py.
const r = String.raw;

export const MATRIX_PROBLEMS: Problem[] = [
  {
    id: "ma-a1", band: 1,
    statement: <><M>A</M> is 3 by 5 and <M>B</M> is 5 by 2. How many rows and how many columns does <M>{r`AB`}</M> have, and how many multiplications does it take?</>,
    answer: r`3,\ \ 2,\ \ 30`, verify: "3, 2, 30",
    solution: (
      <>
        <p>The inner 5s match and disappear: 3 by 2. Each of the 6 entries takes 5 multiplications.</p>
        <p><strong>Check:</strong> <M>{r`3 \cdot 5 \cdot 2 = 30`}</M>. The product <M>{r`BA`}</M> doesn&rsquo;t exist, since 2 isn&rsquo;t 3.</p>
      </>
    ),
  },
  {
    id: "ma-a2", band: 1,
    statement: <>Work out <M>{r`\begin{pmatrix}1&2\\3&4\end{pmatrix}\begin{pmatrix}0&1\\1&1\end{pmatrix}`}</M>. Give the first row, then the second.</>,
    answer: r`2, 3,\ \ 4, 7`, verify: "2, 3, 4, 7",
    solution: (
      <>
        <p>By columns: the first is the second column of the left matrix, <M>{r`(2, 4)`}</M>. The second is the sum of both, <M>{r`(3, 7)`}</M>.</p>
        <p><strong>Check:</strong> the other order gives <M>{r`\begin{pmatrix}3&4\\4&6\end{pmatrix}`}</M>.</p>
      </>
    ),
  },
  {
    id: "ma-a3", band: 1, many: true,
    statement: <>Which rules hold for all square matrices for which both sides make sense?</>,
    options: opts(<M>{r`(AB)^\top = B^\top A^\top`}</M>, <M>{r`(A + B)^2 = A^2 + 2AB + B^2`}</M>, <M>{r`\operatorname{tr}(AB) = \operatorname{tr}(BA)`}</M>, <M>{r`(AB)^{-1} = A^{-1}B^{-1}`}</M>),
    verify: "A, C",
    solution: (
      <>
        <p><strong>B</strong> needs <M>{r`AB = BA`}</M>. <strong>D</strong> has the wrong order: it should be <M>{r`B^{-1}A^{-1}`}</M>.</p>
        <p><strong>Check:</strong> transposes and inverses both reverse the order.</p>
      </>
    ),
  },
  {
    id: "ma-a4", band: 1,
    statement: <>Find the inverse of <M>{r`\begin{pmatrix}4&7\\2&6\end{pmatrix}`}</M>. What are the two entries in its first row?</>,
    answer: r`0.6,\ \ -0.7`, verify: "0.6, -0.7",
    solution: (
      <>
        <MathBlock>{r`\frac1{24 - 14}\begin{pmatrix}6&-7\\-2&4\end{pmatrix}.`}</MathBlock>
        <p><strong>Check:</strong> first row times first column of the original: <M>{r`0.6 \cdot 4 - 0.7 \cdot 2 = 1`}</M>.</p>
      </>
    ),
  },
  {
    id: "ma-a5", band: 1, many: true,
    statement: <><M>A</M> is any square matrix. Which of these are always symmetric?</>,
    options: opts(<M>{r`A + A^\top`}</M>, <M>{r`A - A^\top`}</M>, <M>{r`AA^\top`}</M>, <M>{r`A^2`}</M>),
    verify: "A, C",
    solution: (
      <>
        <p>Transpose each: <M>{r`(A + A^\top)^\top = A^\top + A`}</M> and <M>{r`(AA^\top)^\top = AA^\top`}</M>.</p>
        <p><strong>B</strong> changes its sign, so it&rsquo;s skew-symmetric. <strong>D</strong> turns into <M>{r`(A^\top)^2`}</M>.</p>
        <p><strong>Check:</strong> C works even when <M>A</M> isn&rsquo;t square.</p>
      </>
    ),
  },
  {
    id: "ma-b1", band: 2,
    statement: <>Write <M>{r`\begin{pmatrix}1&6\\2&3\end{pmatrix}`}</M> as a symmetric plus a skew-symmetric matrix. What&rsquo;s the upper right entry of each?</>,
    answer: r`4,\ \ 2`, verify: "4, 2",
    solution: (
      <>
        <p>Half the sum and half the difference of 6 and 2:</p>
        <MathBlock>{r`\begin{pmatrix}1&4\\4&3\end{pmatrix} + \begin{pmatrix}0&2\\-2&0\end{pmatrix}.`}</MathBlock>
        <p><strong>Check:</strong> the diagonal goes to the symmetric part completely.</p>
      </>
    ),
  },
  {
    id: "ma-b2", band: 2,
    statement: <>For which <M>k</M> do <M>{r`\begin{pmatrix}1&1\\0&2\end{pmatrix}`}</M> and <M>{r`\begin{pmatrix}3&k\\0&5\end{pmatrix}`}</M> commute?</>,
    answer: "2", verify: "2",
    solution: (
      <>
        <p>Only the upper right entries can differ: <M>{r`k + 5`}</M> in one order and <M>{r`3 + 2k`}</M> in the other. They&rsquo;re equal for <M>{r`k = 2`}</M>.</p>
        <p><strong>Check:</strong> the second matrix is then <M>{r`I + 2A`}</M>, where <M>A</M> is the first. And <M>A</M> commutes with every expression in <M>A</M>.</p>
      </>
    ),
  },
  {
    id: "ma-b3", band: 2,
    statement: <><M>A</M> is 10 by 100, <M>B</M> is 100 by 5 and <M>C</M> is 5 by 50. How many multiplications does <M>{r`(AB)C`}</M> take, and how many does <M>{r`A(BC)`}</M>?</>,
    answer: r`7500,\ \ 75000`, verify: "7500, 75000",
    solution: (
      <>
        <MathBlock>{r`10 \cdot 100 \cdot 5 + 10 \cdot 5 \cdot 50 = 7500, \qquad 100 \cdot 5 \cdot 50 + 10 \cdot 100 \cdot 50 = 75000.`}</MathBlock>
        <p><strong>Check:</strong> the result is the same matrix. Get rid of the large inner size early.</p>
      </>
    ),
  },
  {
    id: "ma-b4", band: 2, many: true,
    statement: <><M>A</M> and <M>B</M> are square with <M>{r`AB = 0`}</M>. Which are true?</>,
    options: opts(<><M>A</M> and <M>B</M> may both be different from 0.</>, <>If <M>A</M> has an inverse, then <M>{r`B = 0`}</M>.</>, <><M>{r`BA = 0`}</M> as well.</>, <M>{r`(BA)^2 = 0`}</M>),
    verify: "A, B, D",
    solution: (
      <>
        <p>B: multiply by <M>{r`A^{-1}`}</M> from the left. D: <M>{r`BABA = B(AB)A = 0`}</M>.</p>
        <p><strong>C</strong> fails for <M>{r`A = \begin{pmatrix}0&1\\0&0\end{pmatrix}`}</M>, <M>{r`B = \begin{pmatrix}1&0\\0&0\end{pmatrix}`}</M>: here{" "}
          <M>{r`BA = A`}</M>.</p>
        <p><strong>Check:</strong> the same pair is an example for A.</p>
      </>
    ),
  },
  {
    id: "ma-b5", band: 2,
    statement: <><M>{r`A^2 - 3A + 2I = 0`}</M>. Then <M>{r`A^{-1} = aI + bA`}</M>. Find <M>a</M> and <M>b</M>.</>,
    answer: r`1.5,\ \ -0.5`, verify: "1.5, -0.5",
    solution: (
      <>
        <MathBlock>{r`2I = 3A - A^2 = A(3I - A) \;\Rightarrow\; A^{-1} = \tfrac12(3I - A).`}</MathBlock>
        <p><strong>Check:</strong> with the number 2 in place of <M>A</M>, which solves the equation: <M>{r`1.5 - 0.5 \cdot 2 = \tfrac12`}</M>.</p>
      </>
    ),
  },
  {
    id: "ma-b6", band: 2,
    statement: <><M>A</M> and <M>B</M> are 3 by 3 with traces 4 and −1, and <M>A</M> has an inverse. Find the traces of <M>{r`2A - 3B^\top`}</M> and of <M>{r`ABA^{-1}`}</M>.</>,
    answer: r`11,\ \ -1`, verify: "11, -1",
    solution: (
      <>
        <p>The trace is linear and doesn&rsquo;t notice a transpose: <M>{r`8 + 3 = 11`}</M>. And turning in a circle, <M>{r`\operatorname{tr}(ABA^{-1}) = \operatorname{tr}(A^{-1}AB) = \operatorname{tr}B`}</M>.</p>
        <p><strong>Check:</strong> the trace of a product isn&rsquo;t the product of the traces. You can&rsquo;t say anything about <M>{r`\operatorname{tr}(AB)`}</M> here.</p>
      </>
    ),
  },
  {
    id: "ma-b7", band: 2,
    statement: <><M>A</M> and <M>B</M> are upper triangular, with the diagonals <M>{r`2, 3, 5`}</M> and <M>{r`1, 4, 2`}</M>. Find the traces of <M>{r`AB`}</M> and of <M>{r`A^2`}</M>.</>,
    answer: r`24,\ \ 38`, verify: "24, 38",
    solution: (
      <>
        <p>On the diagonal of a product of triangular matrices, only the diagonal entries meet:</p>
        <MathBlock>{r`2 + 12 + 10 = 24, \qquad 4 + 9 + 25 = 38.`}</MathBlock>
        <p><strong>Check:</strong> the entries above the diagonal weren&rsquo;t given, and they don&rsquo;t matter.</p>
      </>
    ),
  },
  {
    id: "ma-b8", band: 2, many: true,
    statement: <><M>N</M> is a 3 by 3 matrix whose only entries that aren&rsquo;t 0 lie above the diagonal. Which are true?</>,
    options: opts(<M>{r`N^3 = 0`}</M>, <M>{r`(I - N)(I + N + N^2) = I`}</M>, <><M>{r`N^2`}</M> can be different from 0.</>, <><M>N</M> can have an inverse.</>),
    verify: "A, B, C",
    solution: (
      <>
        <p>Each multiplication pushes the entries one step further from the diagonal, and after three steps none are left. B: expand it, and <M>{r`I - N^3`}</M> remains.</p>
        <p><strong>D:</strong> if <M>N</M> had an inverse, so would <M>{r`N^3 = 0`}</M>.</p>
        <p><strong>Check:</strong> B is <M>{r`1 + q + q^2 + \cdots = \tfrac1{1 - q}`}</M> again, and here it stops by itself.</p>
      </>
    ),
  },
  {
    id: "ma-c1", band: 3,
    statement: <><M>{r`A = \begin{pmatrix}1&4\\2&1\\3&0\end{pmatrix}`}</M> and <M>{r`B = \begin{pmatrix}2&1&0\\5&-1&3\end{pmatrix}`}</M>. What is the sum of all nine entries of <M>{r`AB`}</M>?</>,
    hints: [<span key="1">You don&rsquo;t need a single entry of the product. How do you write &ldquo;add up everything&rdquo; with vectors of ones?</span>, <span key="2"><M>{r`\mathbf 1^\top AB\,\mathbf 1`}</M>, and you may regroup.</span>],
    answer: "53", verify: "53",
    technique: "regroup: column sums of A with row sums of B",
    solution: (
      <>
        <p><M>{r`\mathbf 1^\top A = (6, 5)`}</M> holds the column sums, and <M>{r`B\mathbf 1 = (3, 7)`}</M> the row sums. So <M>{r`6 \cdot 3 + 5 \cdot 7 = 53`}</M>.</p>
        <p><strong>Check:</strong> 2 multiplications instead of 18.</p>
      </>
    ),
  },
  {
    id: "ma-c2", band: 3,
    statement: <><M>J</M> is the 3 by 3 matrix of ones. Then <M>{r`J^5 = aJ`}</M> and <M>{r`(I + J)^{-1} = I + bJ`}</M>. Find <M>a</M> and <M>b</M>.</>,
    hints: [<span key="1">What&rsquo;s <M>{r`J^2`}</M>?</span>, <span key="2">Multiply <M>{r`(I + J)(I + bJ)`}</M> out, and use it.</span>],
    answer: r`81,\ \ -\tfrac14`, verify: "81, -1/4",
    technique: "everything in I and J reduces to two numbers",
    solution: (
      <>
        <p><M>{r`J^2 = 3J`}</M>, so <M>{r`J^5 = 3^4J`}</M>. And</p>
        <MathBlock>{r`(I + J)(I + bJ) = I + (1 + b + 3b)J = I \;\Rightarrow\; 1 + 4b = 0.`}</MathBlock>
        <p><strong>Check:</strong> <M>{r`I + J`}</M> sends <M>{r`(1, 1, 1)`}</M> to four times itself, and <M>{r`I - \tfrac14J`}</M> sends it to <M>{r`1 - \tfrac34 = \tfrac14`}</M> of itself.</p>
      </>
    ),
  },
  {
    id: "ma-c3", band: 3,
    statement: <><M>{r`A = \begin{pmatrix}3&1\\1&1\end{pmatrix}`}</M>, and <M>B</M> satisfies <M>{r`AB = A + B`}</M>. Find the first row of <M>B</M> and its lower right entry.</>,
    hints: [<span key="1">With numbers, how would you factor <M>{r`ab - a - b = 0`}</M>?</span>, <span key="2">Add 1 on both sides: <M>{r`(a - 1)(b - 1) = 1`}</M>. Now with <M>I</M>.</span>],
    answer: r`1,\ \ 1,\ \ -1`, verify: "1, 1, -1",
    technique: "add I to both sides, and it factors",
    solution: (
      <>
        <MathBlock>{r`(A - I)(B - I) = I \;\Rightarrow\; B = I + \begin{pmatrix}2&1\\1&0\end{pmatrix}^{-1} = I + \begin{pmatrix}0&1\\1&-2\end{pmatrix} = \begin{pmatrix}1&1\\1&-1\end{pmatrix}.`}</MathBlock>
        <p><strong>Check:</strong> <M>{r`AB = \begin{pmatrix}4&2\\2&0\end{pmatrix} = A + B`}</M>. The factored form also shows that <M>A</M> and <M>B</M> commute.</p>
      </>
    ),
  },
  {
    id: "ma-c4", band: 3,
    statement: <>Find the two entries in the first row of <M>{r`\begin{pmatrix}1&1\\1&0\end{pmatrix}^{10}`}</M>.</>,
    hints: [<span key="1">Work out the 2nd, 3rd and 4th power. Which numbers appear?</span>, <span key="2">Each power&rsquo;s first row comes from the one before: <M>{r`(a, b) \to (a + b, a)`}</M>.</span>],
    answer: r`89,\ \ 55`, verify: "89, 55",
    technique: "find the recurrence hidden in one multiplication",
    solution: (
      <>
        <p>Multiplying a row <M>{r`(a, b)`}</M> by the matrix gives <M>{r`(a + b, a)`}</M>. Those are the Fibonacci numbers:{" "}
          <M>{r`(1, 1), (2, 1), (3, 2), (5, 3), (8, 5), (13, 8), (21, 13), (34, 21), (55, 34), (89, 55)`}</M>.</p>
        <p><strong>Check:</strong> or square your way up. The 5th power is <M>{r`\begin{pmatrix}8&5\\5&3\end{pmatrix}`}</M>, and its square starts with <M>{r`64 + 25 = 89`}</M>.</p>
      </>
    ),
  },
];
