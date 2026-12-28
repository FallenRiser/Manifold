import { Solve } from "@/components/Solve";
import { M } from "@/components/Math";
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
      <Solve
        idea={<>To multiply matrices, take a <strong>row</strong> of the left one and a <strong>column</strong> of the right one, multiply them entry by entry, and add. That only works if the row is as long as the column. So write the sizes next to each other: the two inner numbers must match, and the two outer ones are the size of the result.</>}
        steps={[
          { do: <>Write the sizes next to each other.</>, math: r`(3 \times 5) \cdot (5 \times 2) \;\longrightarrow\; 3 \times 2`, why: <>The inner 5s match, so the product exists. The outer numbers say: 3 rows and 2 columns.</> },
          { do: <>Count the entries of the result.</>, math: r`3 \cdot 2 = 6` },
          { do: <>Each entry is a row with 5 numbers times a column with 5 numbers. That’s 5 multiplications.</>, math: r`6 \cdot 5 = 30` },
        ]}
        check={<>Multiply all three sizes that appear: <M>{r`3 \cdot 5 \cdot 2 = 30`}</M>. That’s always the count. And try the other order: <M>{r`BA`}</M> would be <M>{r`(5 \times 2) \cdot (3 \times 5)`}</M>, where the inner numbers are 2 and 3. They don’t match, so <M>{r`BA`}</M> doesn’t exist.</>}
      />
    ),
  },
  {
    id: "ma-a2", band: 1,
    statement: <>Work out <M>{r`\begin{pmatrix}1&2\\3&4\end{pmatrix}\begin{pmatrix}0&1\\1&1\end{pmatrix}`}</M>. Give the first row, then the second.</>,
    answer: r`2, 3,\ \ 4, 7`, verify: "2, 3, 4, 7",
    solution: (
      <Solve
        idea={<>Each entry of the product answers “which row on the left meets which column on the right”. Entry (row 1, column 2) is row 1 of the left matrix times column 2 of the right one: multiply entry by entry, and add.</>}
        steps={[
          { do: <>Row 1 is <M>{r`(1, 2)`}</M> and column 1 is <M>{r`(0, 1)`}</M>.</>, math: r`1 \cdot 0 + 2 \cdot 1 = 2` },
          { do: <>Row 1 with column 2, which is <M>{r`(1, 1)`}</M>.</>, math: r`1 \cdot 1 + 2 \cdot 1 = 3` },
          { do: <>Row 2 is <M>{r`(3, 4)`}</M>. Take it with column 1.</>, math: r`3 \cdot 0 + 4 \cdot 1 = 4` },
          { do: <>Row 2 with column 2, which is <M>{r`(1, 1)`}</M>.</>, math: r`3 \cdot 1 + 4 \cdot 1 = 7` },
          { do: <>Put the four numbers in their places.</>, math: r`\begin{pmatrix}1&2\\3&4\end{pmatrix} \begin{pmatrix}0&1\\1&1\end{pmatrix} = \begin{pmatrix}2&3\\4&7\end{pmatrix}` },
        ]}
        check={<>Look at it by columns. The right matrix tells you how to mix the columns of the left one, <M>{r`(1, 3)`}</M> and <M>{r`(2, 4)`}</M>. Its first column <M>{r`(0, 1)`}</M> says “none of the first, one of the second”: <M>{r`(2, 4)`}</M>. Its second column <M>{r`(1, 1)`}</M> says “one of each”: <M>{r`(3, 7)`}</M>. Those are the two columns of the result.</>}
      />
    ),
  },
  {
    id: "ma-a3", band: 1, many: true,
    statement: <>Which rules hold for all square matrices for which both sides make sense?</>,
    options: opts(<M>{r`(AB)^\top = B^\top A^\top`}</M>, <M>{r`(A + B)^2 = A^2 + 2AB + B^2`}</M>, <M>{r`\operatorname{tr}(AB) = \operatorname{tr}(BA)`}</M>, <M>{r`(AB)^{-1} = A^{-1}B^{-1}`}</M>),
    verify: "A, C",
    solution: (
      <Solve
        idea={<>Most rules for numbers survive for matrices, except the ones that swap two factors. <M>{r`AB`}</M> and <M>{r`BA`}</M> are usually different. So for each rule, ask whether it quietly swaps an <M>{r`A`}</M> with a <M>{r`B`}</M>.</>}
        choices={[
          <>The entry in row <M>{r`i`}</M>, column <M>{r`j`}</M> of <M>{r`(AB)^\top`}</M> is the entry in row <M>{r`j`}</M>, column <M>{r`i`}</M> of <M>{r`AB`}</M>, so row <M>{r`j`}</M> of <M>{r`A`}</M> times column <M>{r`i`}</M> of <M>{r`B`}</M>. In <M>{r`B^\top A^\top`}</M> it’s row <M>{r`i`}</M> of <M>{r`B^\top`}</M> (column <M>{r`i`}</M> of <M>{r`B`}</M>) times column <M>{r`j`}</M> of <M>{r`A^\top`}</M> (row <M>{r`j`}</M> of <M>{r`A`}</M>). The same numbers.</>,
          <>Multiply out and keep the order: <M>{r`(A + B)(A + B) = A^2 + AB + BA + B^2`}</M>. You may write <M>{r`2AB`}</M> only if <M>{r`AB = BA`}</M>.</>,
          <>The trace of <M>{r`AB`}</M> adds up all products <M>{r`a_{ij}b_{ji}`}</M>. The trace of <M>{r`BA`}</M> adds up all products <M>{r`b_{ji}a_{ij}`}</M>. Those are products of numbers, and numbers may swap.</>,
          <>Test it: <M>{r`(AB)(A^{-1}B^{-1})`}</M> doesn’t simplify, because <M>{r`B`}</M> and <M>{r`A^{-1}`}</M> stand between the partners. With <M>{r`B^{-1}A^{-1}`}</M> it works: <M>{r`ABB^{-1}A^{-1} = AIA^{-1} = I`}</M>. So the order must be turned round.</>,
        ]}
        right="A, C"
        check={<>Think of socks and shoes. You put on the socks first and the shoes after. To undo it, the shoes come off first. That’s why both the inverse and the transpose of a product turn the order round.</>}
      />
    ),
  },
  {
    id: "ma-a4", band: 1,
    statement: <>Find the inverse of <M>{r`\begin{pmatrix}4&7\\2&6\end{pmatrix}`}</M>. What are the two entries in its first row?</>,
    answer: r`0.6,\ \ -0.7`, verify: "0.6, -0.7",
    solution: (
      <Solve
        idea={<>For a 2 by 2 matrix there’s a recipe. Swap the two entries on the diagonal, change the sign of the other two, and divide everything by the determinant <M>{r`ad - bc`}</M>. If the determinant is 0, there’s no inverse.</>}
        steps={[
          { do: <>Work out the determinant first: down the diagonal, minus the other product.</>, math: r`4 \cdot 6 - 7 \cdot 2 = 24 - 14 = 10` },
          { do: <>Swap 4 and 6, and change the signs of 7 and 2.</>, math: r`\begin{pmatrix}6&-7\\-2&4\end{pmatrix}` },
          { do: <>Divide each entry by 10.</>, math: r`\frac{1}{10} \begin{pmatrix}6&-7\\-2&4\end{pmatrix} = \begin{pmatrix}0.6&-0.7\\-0.2&0.4\end{pmatrix}`, why: <>The first row is 0.6 and <M>{r`-0.7`}</M>.</> },
        ]}
        check={<>The inverse times the matrix must be <M>{r`I`}</M>. First row times first column: <M>{r`0.6 \cdot 4 - 0.7 \cdot 2 = 2.4 - 1.4 = 1`}</M>. First row times second column: <M>{r`0.6 \cdot 7 - 0.7 \cdot 6 = 4.2 - 4.2 = 0`}</M>. That’s the first row of <M>{r`I`}</M>.</>}
      />
    ),
  },
  {
    id: "ma-a5", band: 1, many: true,
    statement: <><M>A</M> is any square matrix. Which of these are always symmetric?</>,
    options: opts(<M>{r`A + A^\top`}</M>, <M>{r`A - A^\top`}</M>, <M>{r`AA^\top`}</M>, <M>{r`A^2`}</M>),
    verify: "A, C",
    solution: (
      <Solve
        idea={<>A matrix is <strong>symmetric</strong> if it equals its own transpose, so if it’s its own mirror image along the diagonal. To test an expression, transpose it and see whether the same expression comes back. Two rules are enough: <M>{r`(X + Y)^\top = X^\top + Y^\top`}</M>, and <M>{r`(XY)^\top = Y^\top X^\top`}</M> with the order turned round. Transposing twice brings you back.</>}
        choices={[
          <><M>{r`(A + A^\top)^\top = A^\top + A`}</M>. The order in a sum doesn’t matter, so that’s the same matrix.</>,
          <><M>{r`(A - A^\top)^\top = A^\top - A`}</M>. That’s the same matrix with a minus in front. Such a matrix is called skew-symmetric.</>,
          <><M>{r`(AA^\top)^\top = (A^\top)^\top A^\top = AA^\top`}</M>. The order turns round, and the transposes trade places. The result is the same.</>,
          <><M>{r`(A^2)^\top = (AA)^\top = A^\top A^\top = (A^\top)^2`}</M>. That’s the square of a different matrix, unless <M>{r`A`}</M> was symmetric already.</>,
        ]}
        right="A, C"
        check={<>Try <M>{r`A = \begin{pmatrix}0&1\\0&0\end{pmatrix}`}</M>. <M>{r`A + A^\top = \begin{pmatrix}0&1\\1&0\end{pmatrix}`}</M> is symmetric, and <M>{r`AA^\top = \begin{pmatrix}1&0\\0&0\end{pmatrix}`}</M> is too. <M>{r`A - A^\top = \begin{pmatrix}0&1\\-1&0\end{pmatrix}`}</M> isn’t. For D take <M>{r`\begin{pmatrix}1&1\\0&1\end{pmatrix}`}</M>, whose square is <M>{r`\begin{pmatrix}1&2\\0&1\end{pmatrix}`}</M>: not symmetric.</>}
      />
    ),
  },
  {
    id: "ma-b1", band: 2,
    statement: <>Write <M>{r`\begin{pmatrix}1&6\\2&3\end{pmatrix}`}</M> as a symmetric plus a skew-symmetric matrix. What&rsquo;s the upper right entry of each?</>,
    answer: r`4,\ \ 2`, verify: "4, 2",
    solution: (
      <Solve
        idea={<>Every square matrix is a symmetric one plus a skew-symmetric one. The symmetric part is <M>{r`S = \tfrac12(A + A^\top)`}</M>, the average of <M>{r`A`}</M> and its mirror image. The rest is <M>{r`K = \tfrac12(A - A^\top)`}</M>. Added together, the two halves of <M>{r`A^\top`}</M> cancel, and <M>{r`A`}</M> is left.</>}
        steps={[
          { do: <>Write the transpose: rows become columns.</>, math: r`A = \begin{pmatrix}1&6\\2&3\end{pmatrix}, \qquad A^\top = \begin{pmatrix}1&2\\6&3\end{pmatrix}` },
          { do: <>Average the two for the symmetric part.</>, math: r`S = \frac12 \begin{pmatrix}1 + 1&6 + 2\\2 + 6&3 + 3\end{pmatrix} = \begin{pmatrix}1&4\\4&3\end{pmatrix}` },
          { do: <>Take half the difference for the skew-symmetric part.</>, math: r`K = \frac12 \begin{pmatrix}1 - 1&6 - 2\\2 - 6&3 - 3\end{pmatrix} = \begin{pmatrix}0&2\\-2&0\end{pmatrix}`, why: <>The upper right entries are 4 and 2.</> },
        ]}
        check={<>Add them: <M>{r`4 + 2 = 6`}</M> and <M>{r`4 - 2 = 2`}</M>, the two entries you started with. The diagonal is all in <M>{r`S`}</M>, because a skew-symmetric matrix always has zeros there.</>}
      />
    ),
  },
  {
    id: "ma-b2", band: 2,
    statement: <>For which <M>k</M> do <M>{r`\begin{pmatrix}1&1\\0&2\end{pmatrix}`}</M> and <M>{r`\begin{pmatrix}3&k\\0&5\end{pmatrix}`}</M> commute?</>,
    answer: "2", verify: "2",
    solution: (
      <Solve
        idea={<>Two matrices <strong>commute</strong> if <M>{r`AB = BA`}</M>. That’s rare, so work out both products and compare them entry by entry. Wherever they differ, you get an equation for <M>{r`k`}</M>.</>}
        steps={[
          { do: <>Multiply in the first order.</>, math: r`\begin{pmatrix}1&1\\0&2\end{pmatrix} \begin{pmatrix}3&k\\0&5\end{pmatrix} = \begin{pmatrix}3&k + 5\\0&10\end{pmatrix}` },
          { do: <>Multiply in the other order.</>, math: r`\begin{pmatrix}3&k\\0&5\end{pmatrix} \begin{pmatrix}1&1\\0&2\end{pmatrix} = \begin{pmatrix}3&3 + 2k\\0&10\end{pmatrix}` },
          { do: <>Three entries agree already. The upper right one has to agree as well.</>, math: r`k + 5 = 3 + 2k \quad\Rightarrow\quad k = 2` },
        ]}
        check={<>Why just this value? With <M>{r`k = 2`}</M> the second matrix is <M>{r`\begin{pmatrix}3&2\\0&5\end{pmatrix} = I + 2 \begin{pmatrix}1&1\\0&2\end{pmatrix}`}</M>. So it’s built from <M>{r`I`}</M> and the first matrix <M>{r`A`}</M> alone. And <M>{r`A(I + 2A) = A + 2A^2 = (I + 2A)A`}</M>: everything that’s built from <M>{r`A`}</M> commutes with <M>{r`A`}</M>.</>}
      />
    ),
  },
  {
    id: "ma-b3", band: 2,
    statement: <><M>A</M> is 10 by 100, <M>B</M> is 100 by 5 and <M>C</M> is 5 by 50. How many multiplications does <M>{r`(AB)C`}</M> take, and how many does <M>{r`A(BC)`}</M>?</>,
    answer: r`7500,\ \ 75000`, verify: "7500, 75000",
    solution: (
      <Solve
        idea={<>You may set the brackets as you like, since <M>{r`(AB)C = A(BC)`}</M>. The result is the same, but the work isn’t. A <M>{r`p \times q`}</M> matrix times a <M>{r`q \times r`}</M> matrix takes <M>{r`p \cdot q \cdot r`}</M> multiplications. Add up the two steps for each way.</>}
        steps={[
          { do: <>First way: <M>{r`AB`}</M> is <M>{r`(10 \times 100)(100 \times 5)`}</M>, and the result is <M>{r`10 \times 5`}</M>.</>, math: r`10 \cdot 100 \cdot 5 = 5000` },
          { do: <>Then that result times <M>{r`C`}</M>: <M>{r`(10 \times 5)(5 \times 50)`}</M>.</>, math: r`10 \cdot 5 \cdot 50 = 2500, \qquad 5000 + 2500 = 7500` },
          { do: <>Second way: <M>{r`BC`}</M> is <M>{r`(100 \times 5)(5 \times 50)`}</M>, and the result is <M>{r`100 \times 50`}</M>.</>, math: r`100 \cdot 5 \cdot 50 = 25000` },
          { do: <>Then <M>{r`A`}</M> times that result: <M>{r`(10 \times 100)(100 \times 50)`}</M>.</>, math: r`10 \cdot 100 \cdot 50 = 50000, \qquad 25000 + 50000 = 75000` },
        ]}
        check={<>The second way costs ten times as much, and the sizes show why. The largest number, 100, is an inner size. In the first way it disappears after one step. In the second it stays, and both steps have to pay for it. So get rid of the large inner size early.</>}
      />
    ),
  },
  {
    id: "ma-b4", band: 2, many: true,
    statement: <><M>A</M> and <M>B</M> are square with <M>{r`AB = 0`}</M>. Which are true?</>,
    options: opts(<><M>A</M> and <M>B</M> may both be different from 0.</>, <>If <M>A</M> has an inverse, then <M>{r`B = 0`}</M>.</>, <><M>{r`BA = 0`}</M> as well.</>, <M>{r`(BA)^2 = 0`}</M>),
    verify: "A, B, D",
    solution: (
      <Solve
        idea={<>For numbers, <M>{r`ab = 0`}</M> means that one of them is 0. For matrices that isn’t so: two matrices can wipe each other out. What you may still do is multiply an equation by the same matrix <strong>on the same side</strong>, and move brackets.</>}
        steps={[
          { do: <>Find a small pair to test with.</>, math: r`A = \begin{pmatrix}0&1\\0&0\end{pmatrix}, \qquad B = \begin{pmatrix}1&0\\0&0\end{pmatrix}, \qquad AB = \begin{pmatrix}0&0\\0&0\end{pmatrix}` },
          { do: <>Multiply them in the other order.</>, math: r`BA = \begin{pmatrix}1&0\\0&0\end{pmatrix} \begin{pmatrix}0&1\\0&0\end{pmatrix} = \begin{pmatrix}0&1\\0&0\end{pmatrix}` },
        ]}
        choices={[
          <>That’s what the pair above shows. Neither is 0, and <M>{r`AB`}</M> is.</>,
          <>Multiply <M>{r`AB = 0`}</M> by <M>{r`A^{-1}`}</M> from the left: <M>{r`A^{-1}AB = A^{-1}0`}</M>, so <M>{r`B = 0`}</M>.</>,
          <>For the pair from A, <M>{r`BA = \begin{pmatrix}0&1\\0&0\end{pmatrix}`}</M>. That isn’t 0, although <M>{r`AB = 0`}</M>. The order of a product matters.</>,
          <>Write it out and move the brackets: <M>{r`(BA)(BA) = B(AB)A = B \cdot 0 \cdot A = 0`}</M>. The <M>{r`AB`}</M> in the middle is 0.</>,
        ]}
        right="A, B, D"
        check={<>For the pair, D says that <M>{r`BA`}</M> squared is 0: <M>{r`\begin{pmatrix}0&1\\0&0\end{pmatrix} \begin{pmatrix}0&1\\0&0\end{pmatrix} = \begin{pmatrix}0&0\\0&0\end{pmatrix}`}</M>. It is. So <M>{r`BA`}</M> needn’t be 0, but it’s never far from it.</>}
      />
    ),
  },
  {
    id: "ma-b5", band: 2,
    statement: <><M>{r`A^2 - 3A + 2I = 0`}</M>. Then <M>{r`A^{-1} = aI + bA`}</M>. Find <M>a</M> and <M>b</M>.</>,
    answer: r`1.5,\ \ -0.5`, verify: "1.5, -0.5",
    solution: (
      <Solve
        idea={<>The inverse is whatever you multiply <M>{r`A`}</M> with to get <M>{r`I`}</M>. So take the given equation and try to bring it into the form “<M>{r`A`}</M> times something equals <M>{r`I`}</M>”. The something is the inverse. No entries of <M>{r`A`}</M> are needed.</>}
        steps={[
          { do: <>Put the part without <M>{r`A`}</M> alone on one side.</>, math: r`A^2 - 3A + 2I = 0 \quad\Rightarrow\quad 2I = 3A - A^2` },
          { do: <>Take <M>{r`A`}</M> out of the right side. What’s left of <M>{r`3A`}</M> is <M>{r`3I`}</M>, not the number 3.</>, math: r`2I = A(3I - A)` },
          { do: <>Divide both sides by 2, so that <M>{r`I`}</M> stands alone.</>, math: r`I = A \cdot \frac12(3I - A)` },
          { do: <>So the bracket with the half in front is the inverse. Compare it with <M>{r`aI + bA`}</M>.</>, math: r`A^{-1} = \frac32 I - \frac12 A \quad\Rightarrow\quad a = 1.5, \quad b = -0.5` },
        ]}
        check={<>Numbers are 1 by 1 matrices. <M>{r`x^2 - 3x + 2 = 0`}</M> has the solutions 1 and 2. For <M>{r`x = 2`}</M> the formula gives <M>{r`1.5 - 0.5 \cdot 2 = 0.5`}</M>, and that’s <M>{r`\tfrac12`}</M>. For <M>{r`x = 1`}</M> it gives <M>{r`1.5 - 0.5 = 1`}</M>, right again.</>}
      />
    ),
  },
  {
    id: "ma-b6", band: 2,
    statement: <><M>A</M> and <M>B</M> are 3 by 3 with traces 4 and −1, and <M>A</M> has an inverse. Find the traces of <M>{r`2A - 3B^\top`}</M> and of <M>{r`ABA^{-1}`}</M>.</>,
    answer: r`11,\ \ -1`, verify: "11, -1",
    solution: (
      <Solve
        idea={<>The trace is the sum of the diagonal entries. Three rules are all you need. It’s <strong>linear</strong>: <M>{r`\operatorname{tr}(cX + dY) = c\operatorname{tr}X + d\operatorname{tr}Y`}</M>. A <strong>transpose</strong> keeps it, since the diagonal stays where it is. And in a product you may move the last factor to the <strong>front</strong>: <M>{r`\operatorname{tr}(XY) = \operatorname{tr}(YX)`}</M>.</>}
        steps={[
          { do: <>Use the first two rules on <M>{r`2A - 3B^\top`}</M>.</>, math: r`\operatorname{tr}(2A - 3B^\top) = 2\operatorname{tr}A - 3\operatorname{tr}B = 2 \cdot 4 - 3 \cdot (-1)` },
          { do: <>Work it out. Minus times minus is plus.</>, math: r`8 + 3 = 11` },
          { do: <>For <M>{r`ABA^{-1}`}</M>, move the last factor to the front.</>, math: r`\operatorname{tr}(ABA^{-1}) = \operatorname{tr}(A^{-1}AB)` },
          { do: <>Now <M>{r`A^{-1}A = I`}</M>, and only <M>{r`B`}</M> is left.</>, math: r`\operatorname{tr}(IB) = \operatorname{tr}B = -1` },
        ]}
        check={<>Test the second result on a small pair: <M>{r`A = \begin{pmatrix}1&1\\0&1\end{pmatrix}`}</M>, <M>{r`A^{-1} = \begin{pmatrix}1&-1\\0&1\end{pmatrix}`}</M> and <M>{r`B = \begin{pmatrix}2&0\\0&5\end{pmatrix}`}</M>. Then <M>{r`ABA^{-1} = \begin{pmatrix}2&3\\0&5\end{pmatrix}`}</M>, with trace 7, the same as <M>{r`B`}</M>. And a warning: the trace of a product is <strong>not</strong> the product of the traces. About <M>{r`\operatorname{tr}(AB)`}</M> you can’t say anything here.</>}
      />
    ),
  },
  {
    id: "ma-b7", band: 2,
    statement: <><M>A</M> and <M>B</M> are upper triangular, with the diagonals <M>{r`2, 3, 5`}</M> and <M>{r`1, 4, 2`}</M>. Find the traces of <M>{r`AB`}</M> and of <M>{r`A^2`}</M>.</>,
    answer: r`24,\ \ 38`, verify: "24, 38",
    solution: (
      <Solve
        idea={<>An upper triangular matrix has only zeros below the diagonal. When you multiply two of them, look at what happens on the diagonal: row <M>{r`i`}</M> of the left starts with zeros up to place <M>{r`i`}</M>, and column <M>{r`i`}</M> of the right ends with zeros after place <M>{r`i`}</M>. Only at place <M>{r`i`}</M> itself do two numbers meet.</>}
        steps={[
          { do: <>See it for the middle entry of a 3 by 3 product. A star stands for a number that we don’t know.</>, math: r`(0,\ 3,\ *) \cdot (*,\ 4,\ 0) = 0 \cdot * + 3 \cdot 4 + * \cdot 0 = 12` },
          { do: <>So the diagonal of <M>{r`AB`}</M> is made of the products of the diagonal entries.</>, math: r`2 \cdot 1 = 2, \qquad 3 \cdot 4 = 12, \qquad 5 \cdot 2 = 10` },
          { do: <>Add them for the trace of <M>{r`AB`}</M>.</>, math: r`2 + 12 + 10 = 24` },
          { do: <><M>{r`A^2`}</M> is <M>{r`A`}</M> times <M>{r`A`}</M>, so its diagonal has the squares.</>, math: r`2^2 + 3^2 + 5^2 = 4 + 9 + 25 = 38` },
        ]}
        check={<>Fill in any number above the diagonal and try 2 by 2: <M>{r`\begin{pmatrix}2&7\\0&3\end{pmatrix} \begin{pmatrix}1&9\\0&4\end{pmatrix} = \begin{pmatrix}2&46\\0&12\end{pmatrix}`}</M>. The diagonal is <M>{r`2 \cdot 1`}</M> and <M>{r`3 \cdot 4`}</M>. The 7 and the 9 only changed the corner. That’s why the question didn’t have to tell you those entries.</>}
      />
    ),
  },
  {
    id: "ma-b8", band: 2, many: true,
    statement: <><M>N</M> is a 3 by 3 matrix whose only entries that aren&rsquo;t 0 lie above the diagonal. Which are true?</>,
    options: opts(<M>{r`N^3 = 0`}</M>, <M>{r`(I - N)(I + N + N^2) = I`}</M>, <><M>{r`N^2`}</M> can be different from 0.</>, <><M>N</M> can have an inverse.</>),
    verify: "A, B, C",
    solution: (
      <Solve
        idea={<>Entries above the diagonal lead from a row to a column with a <strong>larger</strong> number. If you multiply <M>{r`N`}</M> by itself, you chain such steps: from 1 to 2, then from 2 to 3. With only three numbers you can’t take three steps upwards. So the powers of <M>{r`N`}</M> run empty.</>}
        steps={[
          { do: <>Write <M>{r`N`}</M> with letters and square it.</>, math: r`N = \begin{pmatrix}0&a&b\\0&0&c\\0&0&0\end{pmatrix}, \qquad N^2 = \begin{pmatrix}0&0&ac\\0&0&0\\0&0&0\end{pmatrix}`, why: <>Only one entry survives: the way from 1 over 2 to 3.</> },
          { do: <>Multiply by <M>{r`N`}</M> once more. Row 1 of <M>{r`N^2`}</M> is <M>{r`(0, 0, ac)`}</M>, and it meets the last row of <M>{r`N`}</M>, which is all zeros.</>, math: r`N^3 = 0` },
        ]}
        choices={[
          <>The calculation above gives only zeros for <M>{r`N^3`}</M>, whatever <M>{r`a`}</M>, <M>{r`b`}</M> and <M>{r`c`}</M> are. So it always holds.</>,
          <>Multiply out: <M>{r`I + N + N^2 - N - N^2 - N^3`}</M>. Everything in the middle cancels and <M>{r`I - N^3`}</M> is left. Since <M>{r`N^3 = 0`}</M>, that’s <M>{r`I`}</M>.</>,
          <>If <M>{r`a`}</M> and <M>{r`c`}</M> aren’t 0, the corner entry <M>{r`ac`}</M> isn’t 0 either.</>,
          <>If <M>{r`N`}</M> had an inverse, you could multiply <M>{r`N^3 = 0`}</M> by it three times and get <M>{r`I = 0`}</M>. That’s impossible. (Its first column is all zeros too.)</>,
        ]}
        right="A, B, C"
        check={<>Put in <M>{r`a = c = 1`}</M> and <M>{r`b = 0`}</M>. Then <M>{r`I + N + N^2 = \begin{pmatrix}1&1&1\\0&1&1\\0&0&1\end{pmatrix}`}</M>, and <M>{r`I - N = \begin{pmatrix}1&-1&0\\0&1&-1\\0&0&1\end{pmatrix}`}</M>. First row times third column: <M>{r`1 \cdot 1 - 1 \cdot 1 = 0`}</M>, as it should be in <M>{r`I`}</M>. It’s the series <M>{r`1 + q + q^2 + \cdots = \tfrac{1}{1 - q}`}</M> again, and here it stops by itself.</>}
      />
    ),
  },
  {
    id: "ma-c1", band: 3,
    statement: <><M>{r`A = \begin{pmatrix}1&4\\2&1\\3&0\end{pmatrix}`}</M> and <M>{r`B = \begin{pmatrix}2&1&0\\5&-1&3\end{pmatrix}`}</M>. What is the sum of all nine entries of <M>{r`AB`}</M>?</>,
    hints: [<span key="1">You don&rsquo;t need a single entry of the product. How do you write &ldquo;add up everything&rdquo; with vectors of ones?</span>, <span key="2"><M>{r`\mathbf 1^\top AB\,\mathbf 1`}</M>, and you may regroup.</span>],
    answer: "53", verify: "53",
    technique: "regroup: column sums of A with row sums of B",
    solution: (
      <Solve
        idea={<>Nobody asked for the nine entries, only for their sum. Let <M>{r`\mathbf 1`}</M> be a column of ones. Then <M>{r`\mathbf 1^\top X \mathbf 1`}</M> adds up all entries of <M>{r`X`}</M>. For <M>{r`X = AB`}</M> you may set the brackets as you like: <M>{r`(\mathbf 1^\top A)(B\mathbf 1)`}</M>. The first bracket holds the column sums of <M>{r`A`}</M>, the second the row sums of <M>{r`B`}</M>.</>}
        steps={[
          { do: <>Add up each column of <M>{r`A`}</M>.</>, math: r`1 + 2 + 3 = 6, \qquad 4 + 1 + 0 = 5` },
          { do: <>Add up each row of <M>{r`B`}</M>.</>, math: r`2 + 1 + 0 = 3, \qquad 5 - 1 + 3 = 7` },
          { do: <>Multiply row times column.</>, math: r`6 \cdot 3 + 5 \cdot 7 = 18 + 35 = 53` },
        ]}
        check={<>Do it the long way once. <M>{r`AB = \begin{pmatrix}22&-3&12\\9&1&3\\6&3&0\end{pmatrix}`}</M>. The row sums are <M>{r`31`}</M>, <M>{r`13`}</M> and <M>{r`9`}</M>, and <M>{r`31 + 13 + 9 = 53`}</M>. That took 18 multiplications instead of 2.</>}
      />
    ),
  },
  {
    id: "ma-c2", band: 3,
    statement: <><M>J</M> is the 3 by 3 matrix of ones. Then <M>{r`J^5 = aJ`}</M> and <M>{r`(I + J)^{-1} = I + bJ`}</M>. Find <M>a</M> and <M>b</M>.</>,
    hints: [<span key="1">What&rsquo;s <M>{r`J^2`}</M>?</span>, <span key="2">Multiply <M>{r`(I + J)(I + bJ)`}</M> out, and use it.</span>],
    answer: r`81,\ \ -\tfrac14`, verify: "81, -1/4",
    technique: "everything in I and J reduces to two numbers",
    solution: (
      <Solve
        idea={<><M>{r`J`}</M> is a very simple matrix, and its square is simple too: each entry of <M>{r`J \cdot J`}</M> is <M>{r`1 + 1 + 1 = 3`}</M>. So <M>{r`J^2 = 3J`}</M>, and every power of <M>{r`J`}</M> is a multiple of <M>{r`J`}</M>. That also tells you how to multiply anything of the form <M>{r`I + bJ`}</M>.</>}
        steps={[
          { do: <>Square <M>{r`J`}</M>, and keep going. Each further factor <M>{r`J`}</M> brings another 3.</>, math: r`J^2 = 3J, \qquad J^3 = 3J^2 = 9J, \qquad J^4 = 27J, \qquad J^5 = 81J`, why: <>So <M>{r`a = 81`}</M>.</> },
          { do: <>For the inverse, multiply <M>{r`I + J`}</M> by <M>{r`I + bJ`}</M> and use <M>{r`J^2 = 3J`}</M>.</>, math: r`(I + J)(I + bJ) = I + bJ + J + bJ^2 = I + (b + 1 + 3b)J` },
          { do: <>That must be <M>{r`I`}</M>, so the number in front of <M>{r`J`}</M> has to be 0.</>, math: r`4b + 1 = 0 \quad\Rightarrow\quad b = -\frac14` },
        ]}
        check={<>Let both matrices work on <M>{r`(1, 1, 1)`}</M>. <M>{r`J`}</M> turns it into <M>{r`(3, 3, 3)`}</M>, so <M>{r`I + J`}</M> makes it 4 times as long. The inverse has to undo that: <M>{r`I - \tfrac14 J`}</M> gives <M>{r`1 - \tfrac34 = \tfrac14`}</M> of it. And <M>{r`4 \cdot \tfrac14 = 1`}</M>.</>}
      />
    ),
  },
  {
    id: "ma-c3", band: 3,
    statement: <><M>{r`A = \begin{pmatrix}3&1\\1&1\end{pmatrix}`}</M>, and <M>B</M> satisfies <M>{r`AB = A + B`}</M>. Find the first row of <M>B</M> and its lower right entry.</>,
    hints: [<span key="1">With numbers, how would you factor <M>{r`ab - a - b = 0`}</M>?</span>, <span key="2">Add 1 on both sides: <M>{r`(a - 1)(b - 1) = 1`}</M>. Now with <M>I</M>.</span>],
    answer: r`1,\ \ 1,\ \ -1`, verify: "1, 1, -1",
    technique: "add I to both sides, and it factors",
    solution: (
      <Solve
        idea={<>You could write <M>{r`B`}</M> with four unknown entries and solve four equations. But the equation <M>{r`AB = A + B`}</M> can be turned into a product. For numbers you’d write <M>{r`ab - a - b = 0`}</M>, add 1 on both sides, and get <M>{r`(a - 1)(b - 1) = 1`}</M>. With matrices the same works, and <M>{r`I`}</M> plays the part of the 1.</>}
        steps={[
          { do: <>Bring everything to one side and add <M>{r`I`}</M>.</>, math: r`AB - A - B + I = I` },
          { do: <>The left side is a product. Multiply out <M>{r`(A - I)(B - I)`}</M> and you’ll see it.</>, math: r`(A - I)(B - I) = I` },
          { do: <>So <M>{r`B - I`}</M> is the inverse of <M>{r`A - I`}</M>.</>, math: r`A - I = \begin{pmatrix}2&1\\1&0\end{pmatrix}, \qquad \det = 2 \cdot 0 - 1 \cdot 1 = -1` },
          { do: <>Use the recipe for 2 by 2: swap the diagonal, change the other signs, divide by <M>{r`-1`}</M>.</>, math: r`B - I = \frac{1}{-1} \begin{pmatrix}0&-1\\-1&2\end{pmatrix} = \begin{pmatrix}0&1\\1&-2\end{pmatrix}` },
          { do: <>That was <M>{r`B - I`}</M>. So add <M>{r`I`}</M> again to get <M>{r`B`}</M>.</>, math: r`B = \begin{pmatrix}1&1\\1&-1\end{pmatrix}` },
        ]}
        check={<>Put it into the question. <M>{r`AB = \begin{pmatrix}3&1\\1&1\end{pmatrix} \begin{pmatrix}1&1\\1&-1\end{pmatrix} = \begin{pmatrix}4&2\\2&0\end{pmatrix}`}</M>, and <M>{r`A + B = \begin{pmatrix}3 + 1&1 + 1\\1 + 1&1 - 1\end{pmatrix} = \begin{pmatrix}4&2\\2&0\end{pmatrix}`}</M>. They’re equal.</>}
      />
    ),
  },
  {
    id: "ma-c4", band: 3,
    statement: <>Find the two entries in the first row of <M>{r`\begin{pmatrix}1&1\\1&0\end{pmatrix}^{10}`}</M>.</>,
    hints: [<span key="1">Work out the 2nd, 3rd and 4th power. Which numbers appear?</span>, <span key="2">Each power&rsquo;s first row comes from the one before: <M>{r`(a, b) \to (a + b, a)`}</M>.</span>],
    answer: r`89,\ \ 55`, verify: "89, 55",
    technique: "find the recurrence hidden in one multiplication",
    solution: (
      <Solve
        idea={<>Don’t multiply ten full matrices. See what one more factor does to a row: <M>{r`(a, b) \begin{pmatrix}1&1\\1&0\end{pmatrix} = (a + b,\ a)`}</M>. So the new first entry is the sum of the two old ones, and the old first entry moves to the second place. That’s the rule that makes the Fibonacci numbers.</>}
        steps={[
          { do: <>The first row of the matrix itself is <M>{r`(1, 1)`}</M>. Apply the rule again and again. Each arrow is one more power.</>, math: r`\begin{gathered}(1, 1) \to (2, 1) \to (3, 2) \to (5, 3) \to (8, 5)\\ \to (13, 8) \to (21, 13) \to (34, 21) \to (55, 34) \to (89, 55)\end{gathered}` },
          { do: <>Count: the first pair belongs to the power 1, so the tenth belongs to the power 10.</>, math: r`(89, 55)` },
        ]}
        check={<>There’s a shorter way for large powers: square your way up. The 5th power is <M>{r`\begin{pmatrix}8&5\\5&3\end{pmatrix}`}</M>, and its square is the 10th. First entry: <M>{r`8 \cdot 8 + 5 \cdot 5 = 64 + 25 = 89`}</M>. Second: <M>{r`8 \cdot 5 + 5 \cdot 3 = 40 + 15 = 55`}</M>.</>}
      />
    ),
  },
];
