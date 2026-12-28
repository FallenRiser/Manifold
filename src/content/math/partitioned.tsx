import { Solve } from "@/components/Solve";
import { M } from "@/components/Math";
import { opts } from "@/components/opts";
import type { Problem } from "@/components/Practice";

// Practice set for math-foundations/partitioned-matrices. Recomputed in scripts/alg_cases/blocks.py.
const r = String.raw;

export const BLOCK_PROBLEMS: Problem[] = [
  {
    id: "bk-a1", band: 1, many: true,
    statement: <><M>A</M> is 5 by 6, with its rows cut into 3 + 2 and its columns into 2 + 4. <M>B</M> is 6 by 4. Which ways to cut <M>B</M> let you multiply <M>{r`AB`}</M> in blocks?</>,
    options: opts(<>rows 2 + 4, columns 1 + 3</>, <>rows 2 + 4, columns not cut</>, <>rows 4 + 2, columns 2 + 2</>, <>rows 3 + 3, columns 1 + 3</>),
    verify: "A, B",
    solution: (
      <Solve
        idea={<>You may multiply blocks like numbers if every single block product fits. A block of <M>{r`A`}</M> has some columns, and the block of <M>{r`B`}</M> that it meets must have as many rows. So there’s one rule: the <strong>columns of <M>{r`A`}</M> and the rows of <M>{r`B`}</M> must be cut in the same way</strong>. How you cut the rows of <M>{r`A`}</M> and the columns of <M>{r`B`}</M> is up to you.</>}
        choices={[
          <>The rows of <M>{r`B`}</M> are cut into 2 + 4, like the columns of <M>{r`A`}</M>. The columns of <M>{r`B`}</M> are free.</>,
          <>2 + 4 again. Leaving the columns in one piece is allowed too.</>,
          <>The numbers are right but in the wrong order. The first block of <M>{r`A`}</M> has 2 columns and would meet a block with 4 rows.</>,
          <>The first block of columns of <M>{r`A`}</M> has 2 columns. It would meet a block with 3 rows, and then the product isn’t defined.</>,
        ]}
        right="A, B"
        check={<>Follow the sizes for A. The upper left block of the product is <M>{r`(3 \times 2)(2 \times 1) + (3 \times 4)(4 \times 1)`}</M>. Both parts are 3 by 1, so they can be added.</>}
      />
    ),
  },
  {
    id: "bk-a2", band: 1,
    statement: <>Use the cut to find <M>{r`\left(\begin{array}{cc|c}1&0&2\\0&1&-1\end{array}\right)\left(\begin{array}{cc}3&1\\0&4\\\hline5&-2\end{array}\right)`}</M>, row by row.</>,
    answer: r`13,\ \ -3,\ \ -5,\ \ 6`, verify: "13, -3, -5, 6",
    solution: (
      <Solve
        idea={<>With the cut, the left matrix is <M>{r`(I \mid \mathbf c)`}</M> and the right one is a 2 by 2 block <M>{r`B_1`}</M> above a row <M>{r`\mathbf r`}</M>. So the product is <M>{r`I \cdot B_1 + \mathbf c \cdot \mathbf r`}</M>: a copy, plus a column times a row.</>}
        steps={[
          { do: <>The first part: <M>{r`I`}</M> only copies.</>, math: r`\begin{pmatrix}3&1\\0&4\end{pmatrix}` },
          { do: <>The second part: the column <M>{r`(2, -1)`}</M> times the row <M>{r`(5, -2)`}</M>. Each entry is one product.</>, math: r`\begin{pmatrix}2\\-1\end{pmatrix} \begin{pmatrix}5&-2\end{pmatrix} = \begin{pmatrix}10&-4\\-5&2\end{pmatrix}` },
          { do: <>Add the two parts, entry by entry.</>, math: r`\begin{pmatrix}3 + 10&1 - 4\\0 - 5&4 + 2\end{pmatrix} = \begin{pmatrix}13&-3\\-5&6\end{pmatrix}` },
        ]}
        check={<>One entry the usual way: row 1, <M>{r`(1, 0, 2)`}</M>, times column 1, <M>{r`(3, 0, 5)`}</M>: <M>{r`3 + 0 + 10 = 13`}</M>. The same.</>}
      />
    ),
  },
  {
    id: "bk-a3", band: 1,
    statement: <>What are the four eigenvalues of <M>{r`\begin{pmatrix}2&1&5&7\\1&2&-4&9\\0&0&4&1\\0&0&2&3\end{pmatrix}`}</M>, in increasing order?</>,
    answer: r`1,\ \ 2,\ \ 3,\ \ 5`, verify: "1, 2, 3, 5",
    solution: (
      <Solve
        idea={<>A block of zeros at the lower left makes the matrix <strong>block triangular</strong>. Then its eigenvalues are those of the two blocks on the diagonal, together. The block at the upper right plays no part.</>}
        steps={[
          { do: <>The upper block <M>{r`\begin{pmatrix}2&1\\1&2\end{pmatrix}`}</M>: trace 4, determinant 3. Sum 4 and product 3:</>, math: r`1 \text{ and } 3` },
          { do: <>The lower block <M>{r`\begin{pmatrix}4&1\\2&3\end{pmatrix}`}</M>: trace 7, determinant <M>{r`12 - 2 = 10`}</M>. Sum 7 and product 10:</>, math: r`2 \text{ and } 5` },
          { do: <>Sort all four.</>, math: r`1, \quad 2, \quad 3, \quad 5` },
        ]}
        check={<>Their sum is 11. The trace of the whole matrix is <M>{r`2 + 2 + 4 + 3 = 11`}</M>.</>}
      />
    ),
  },
  {
    id: "bk-a4", band: 1, many: true,
    statement: <>All the blocks have fitting sizes. Which matrices are symmetric, whatever <M>A</M>, <M>B</M> and <M>D</M> are?</>,
    options: opts(<M>{r`\begin{pmatrix}0&B\\B^\top&0\end{pmatrix}`}</M>, <M>{r`\begin{pmatrix}I&B\\B&I\end{pmatrix}`}</M>, <M>{r`\begin{pmatrix}A^\top A&A^\top B\\B^\top A&B^\top B\end{pmatrix}`}</M>, <M>{r`\begin{pmatrix}A&B\\B^\top&D\end{pmatrix}`}</M>),
    verify: "A, C",
    solution: (
      <Solve
        idea={<>To transpose a block matrix, do two things: the two outer blocks change places, <strong>and</strong> every block is transposed itself. For the result to be the same matrix, the diagonal blocks must be symmetric, and the outer blocks must be each other’s transpose.</>}
        choices={[
          <>The diagonal blocks are 0, which is symmetric. The outer ones are <M>{r`B`}</M> and <M>{r`B^\top`}</M>, each other’s transpose.</>,
          <>The outer blocks are both <M>{r`B`}</M>. You’d need <M>{r`B = B^\top`}</M>, and that isn’t promised: take <M>{r`B = \begin{pmatrix}0&1\\0&0\end{pmatrix}`}</M>.</>,
          <><M>{r`A^\top A`}</M> and <M>{r`B^\top B`}</M> are symmetric, and <M>{r`(A^\top B)^\top = B^\top A`}</M>. It fits.</>,
          <>The outer blocks fit, but <M>{r`A`}</M> and <M>{r`D`}</M> must be symmetric themselves, and nobody said so.</>,
        ]}
        right="A, C"
        check={<>See C in one go: with <M>{r`X = (A \;\; B)`}</M> side by side, it’s <M>{r`X^\top X`}</M>, and that’s always symmetric. For D, with <M>{r`A = \begin{pmatrix}0&1\\0&0\end{pmatrix}`}</M> the whole matrix has a 1 above its diagonal and a 0 in the mirrored place.</>}
      />
    ),
  },
  {
    id: "bk-a5", band: 1,
    statement: <><M>{r`M = \left(\begin{array}{c|cc}4&2&6\\\hline2&5&1\\6&1&10\end{array}\right)`}</M>. Find the Schur complement <M>S</M> of the block <M>{r`A = (4)`}</M>: upper left entry, the entry off the diagonal, lower right entry.
      Then give the rank of <M>M</M>.</>,
    answer: r`4,\ \ -2,\ \ 1,\ \ 2`, verify: "4, -2, 1, 2",
    solution: (
      <Solve
        idea={<>The <strong>Schur complement</strong> is what’s left of the lower right block after you’ve cleared the block below <M>{r`A`}</M> by elimination: <M>{r`S = D - CA^{-1}B`}</M>. It works like ordinary elimination, only with blocks. And the rank of the whole is the rank of <M>{r`A`}</M> plus the rank of <M>{r`S`}</M>.</>}
        steps={[
          { do: <>Here <M>{r`A = (4)`}</M>, the block to its right is <M>{r`(2, 6)`}</M> and the one below it the same as a column. So subtract the column times the row, divided by 4.</>, math: r`\frac14 \begin{pmatrix}2\\6\end{pmatrix} \begin{pmatrix}2&6\end{pmatrix} = \frac14 \begin{pmatrix}4&12\\12&36\end{pmatrix} = \begin{pmatrix}1&3\\3&9\end{pmatrix}` },
          { do: <>Subtract that from the lower right block.</>, math: r`S = \begin{pmatrix}5&1\\1&10\end{pmatrix} - \begin{pmatrix}1&3\\3&9\end{pmatrix} = \begin{pmatrix}4&-2\\-2&1\end{pmatrix}` },
          { do: <>Its determinant is <M>{r`4 \cdot 1 - 4 = 0`}</M>, and it isn’t the zero matrix.</>, math: r`\operatorname{rank}S = 1` },
          { do: <>Add the rank of the block <M>{r`A`}</M>, which is 1.</>, math: r`\operatorname{rank}M = 1 + 1 = 2` },
        ]}
        check={<>Do one step of ordinary elimination: row 2 minus <M>{r`\tfrac12`}</M> times row 1 is <M>{r`(0, 4, -2)`}</M>, and row 3 minus <M>{r`\tfrac32`}</M> times row 1 is <M>{r`(0, -2, 1)`}</M>. Those two rows are <M>{r`S`}</M>, and the second is <M>{r`-\tfrac12`}</M> times the first. So two pivots.</>}
      />
    ),
  },
  {
    id: "bk-b1", band: 2,
    statement: <><M>{r`M = \left(\begin{array}{cc|c}1&1&4\\0&1&3\\\hline0&0&0\end{array}\right)`}</M>. What are the first two entries in the last column of <M>{r`M^{10}`}</M>?</>,
    answer: r`31,\ \ 3`, verify: "31, 3",
    solution: (
      <Solve
        idea={<>Write <M>{r`M = \begin{pmatrix}A&B\\0&0\end{pmatrix}`}</M> and multiply it by itself. The corner of <M>{r`M^2`}</M> is <M>{r`AB + B \cdot 0 = AB`}</M>. Every further factor puts one more <M>{r`A`}</M> in front. So <M>{r`M^{10}`}</M> has <M>{r`A^9B`}</M> in the corner, with one <M>{r`A`}</M> fewer than the power.</>}
        steps={[
          { do: <>For <M>{r`A = \begin{pmatrix}1&1\\0&1\end{pmatrix}`}</M>, each multiplication adds 1 to the corner.</>, math: r`A^2 = \begin{pmatrix}1&2\\0&1\end{pmatrix}, \qquad A^3 = \begin{pmatrix}1&3\\0&1\end{pmatrix}, \qquad A^9 = \begin{pmatrix}1&9\\0&1\end{pmatrix}` },
          { do: <>Multiply it by <M>{r`B = (4, 3)`}</M>.</>, math: r`A^9B = (4 + 9 \cdot 3,\ 3) = (31, 3)` },
        ]}
        check={<>Test the count with <M>{r`M^2`}</M>: the corner should be <M>{r`A^1B = (4 + 3,\ 3) = (7, 3)`}</M>. Directly, row 1 of <M>{r`M`}</M> times column 3 of <M>{r`M`}</M>: <M>{r`1 \cdot 4 + 1 \cdot 3 + 4 \cdot 0 = 7`}</M>. It fits, so the tenth power has nine <M>{r`A`}</M>s.</>}
      />
    ),
  },
  {
    id: "bk-b2", band: 2,
    statement: <>In the system <M>{r`2x + w = 4`}</M>, <M>{r`4y + 2w = 12`}</M>, <M>{r`5z + 5w = 20`}</M>, <M>{r`x + y + z + 3w = 11`}</M>, treat <M>{r`x, y, z`}</M> as one block. Which number is the Schur complement of their
      3 by 3 block? And what&rsquo;s <M>w</M>?</>,
    answer: r`1,\ \ 2`, verify: "1, 2",
    solution: (
      <Solve
        idea={<>The first three equations hang together only through <M>{r`w`}</M>. So solve each of them for its own unknown, and put all three into the last equation. In blocks: <M>{r`A`}</M> is diagonal, its inverse costs nothing, and the number in front of <M>{r`w`}</M> that’s left is the Schur complement.</>}
        steps={[
          { do: <>Solve each of the first three equations for its own unknown.</>, math: r`x = 2 - \frac12w, \qquad y = 3 - \frac12w, \qquad z = 4 - w` },
          { do: <>Put them into <M>{r`x + y + z + 3w = 11`}</M>.</>, math: r`(2 + 3 + 4) - \left(\frac12 + \frac12 + 1\right)w + 3w = 11` },
          { do: <>Collect the numbers in front of <M>{r`w`}</M>. That’s the Schur complement.</>, math: r`S = 3 - 2 = 1` },
          { do: <>Now only <M>{r`w`}</M> is unknown. The number in front of it is 1.</>, math: r`9 + w = 11 \quad\Rightarrow\quad w = 2` },
        ]}
        check={<><M>{r`w = 2`}</M> gives <M>{r`x = 1`}</M>, <M>{r`y = 2`}</M>, <M>{r`z = 2`}</M>. The last equation: <M>{r`1 + 2 + 2 + 6 = 11`}</M>. The first: <M>{r`2 + 2 = 4`}</M>. Both hold.</>}
      />
    ),
  },
  {
    id: "bk-b3", band: 2, many: true,
    statement: <><M>A</M>, <M>B</M>, <M>C</M>, <M>D</M> are 3 by 3. Which equations always hold?</>,
    options: opts(<M>{r`\det\begin{pmatrix}A&B\\0&D\end{pmatrix} = \det A\,\det D`}</M>, <M>{r`\det\begin{pmatrix}0&B\\C&0\end{pmatrix} = \det B\,\det C`}</M>, <M>{r`\det\begin{pmatrix}A&B\\C&D\end{pmatrix} = \det A\det D - \det B\det C`}</M>, <M>{r`\det\begin{pmatrix}A&A\\A&A\end{pmatrix} = 0`}</M>),
    verify: "A, D",
    solution: (
      <Solve
        idea={<>The rule “product of the diagonal minus product of the other diagonal” is for <strong>numbers</strong>. For blocks it’s false in general. What does hold: with a block of zeros below the diagonal, the determinant is the product of the two diagonal blocks. Everything else you bring into that form by swapping columns, and each swap turns the sign.</>}
        choices={[
          <>The 0 in the corner makes the matrix block triangular. Then the determinant is the product of those of the diagonal blocks. No other condition is needed.</>,
          <>You have to move <M>{r`B`}</M> and <M>{r`C`}</M> onto the diagonal. That takes 3 swaps of columns, so there’s a minus: it’s <M>{r`-\det B\det C`}</M>. With <M>{r`B = C = I`}</M> the left side is <M>{r`-1`}</M>.</>,
          <>Take the 6 by 6 matrix <M>{r`I`}</M> and swap rows 3 and 4. The determinant is <M>{r`-1`}</M>. But each of the four blocks now has a row of zeros, so the right side is <M>{r`0 - 0 = 0`}</M>.</>,
          <>The first and the fourth column are the same, so the columns are dependent.</>,
        ]}
        right="A, D"
        check={<>Test B with 1 by 1 blocks: <M>{r`\begin{vmatrix}0&b\\c&0\end{vmatrix} = -bc`}</M>, one swap and one minus. With 2 by 2 blocks it takes two swaps, and the minus is gone. So the sign depends on the size.</>}
      />
    ),
  },
  {
    id: "bk-b4", band: 2,
    statement: <>Inverting an <M>{r`n \times n`}</M> matrix takes about <M>{r`n^3`}</M> multiplications, and an <M>{r`n \times n`}</M> matrix times another one also takes <M>{r`n^3`}</M>. In{" "}
      <M>{r`M = \begin{pmatrix}A&B\\0&D\end{pmatrix}`}</M> all the blocks are 100 by 100. How many million multiplications do you need for <M>{r`M^{-1}`}</M> by blocks? How many without using the zeros?</>,
    answer: r`4,\ \ 8`, verify: "4, 8",
    solution: (
      <Solve
        idea={<>The inverse of a block triangular matrix is <M>{r`\begin{pmatrix}A^{-1} & -A^{-1}BD^{-1}\\0 & D^{-1}\end{pmatrix}`}</M>. So count the pieces of work: how many inverses, and how many products of 100 by 100 matrices? Each costs <M>{r`100^3`}</M>, one million.</>}
        steps={[
          { do: <>Two inverses, <M>{r`A^{-1}`}</M> and <M>{r`D^{-1}`}</M>.</>, math: r`2 \text{ million}` },
          { do: <>The corner needs two products: <M>{r`A^{-1}B`}</M>, and that times <M>{r`D^{-1}`}</M>.</>, math: r`2 \text{ million}` },
          { do: <>Add the inverses and the products.</>, math: r`2 + 2 = 4 \text{ million}` },
          { do: <>If you treat it as one 200 by 200 matrix, it costs</>, math: r`200^3 = 8000000, \text{ so } 8 \text{ million}` },
        ]}
        check={<>Doubling the size makes the work <M>{r`2^3 = 8`}</M> times as large, which is the second number. And the formula for the inverse is right: the corner of <M>{r`M M^{-1}`}</M> is <M>{r`-AA^{-1}BD^{-1} + BD^{-1} = 0`}</M>.</>}
      />
    ),
  },
  {
    id: "bk-b5", band: 2, many: true,
    statement: <><M>{r`M = \begin{pmatrix}A&B\\0&D\end{pmatrix}`}</M> with square <M>A</M> and <M>D</M>. Which statements are always true?</>,
    options: opts(<><M>M</M> has an inverse exactly when <M>A</M> and <M>D</M> both have one.</>, <><M>{r`\operatorname{rank}M = \operatorname{rank}A + \operatorname{rank}D`}</M></>, <>Changing <M>B</M> never changes the eigenvalues of <M>M</M>.</>, <>If <M>A</M> and <M>D</M> can be diagonalised, so can <M>M</M>.</>),
    verify: "A, C",
    solution: (
      <Solve
        idea={<>For a block triangular matrix the <strong>determinant</strong> and the <strong>eigenvalues</strong> depend only on the diagonal blocks. The <strong>rank</strong> and the <strong>eigenvectors</strong> can depend on the corner <M>{r`B`}</M> too. To knock a statement out, try blocks that are just numbers.</>}
        choices={[
          <><M>{r`\det M = \det A \cdot \det D`}</M>. A product is different from 0 exactly when both factors are.</>,
          <>Cut <M>{r`\begin{pmatrix}0&1\\0&0\end{pmatrix}`}</M> into four numbers. <M>{r`A`}</M> and <M>{r`D`}</M> are 0 with rank <M>{r`0 + 0`}</M>, but <M>{r`M`}</M> has rank 1. The corner brought something in.</>,
          <>The eigenvalues of a block triangular matrix are those of <M>{r`A`}</M> together with those of <M>{r`D`}</M>. The block <M>{r`B`}</M> doesn’t appear, so you may change it as you like.</>,
          <><M>{r`\begin{pmatrix}1&1\\0&1\end{pmatrix}`}</M> has the blocks 1 and 1, which are diagonal already. But <M>{r`M`}</M> has only one direction of eigenvectors, <M>{r`(1, 0)`}</M>.</>,
        ]}
        right="A, C"
        check={<>Take <M>{r`\begin{pmatrix}2&b\\0&3\end{pmatrix}`}</M> and change <M>{r`b`}</M>. The eigenvalues stay 2 and 3 for every <M>{r`b`}</M>. The eigenvector for 3 is <M>{r`(b, 1)`}</M>, and that one does move.</>}
      />
    ),
  },
  {
    id: "bk-b6", band: 2,
    statement: <><M>{r`\mathbf u = (1, 2, 3, 4)`}</M> and <M>{r`\mathbf v = (2, 0, -1, 1)`}</M>. What is <M>{r`\det(I + \mathbf u\mathbf v^\top)`}</M>? For which number <M>t</M> does <M>{r`I + t\,\mathbf u\mathbf v^\top`}</M> have no
      inverse?</>,
    answer: r`4,\ \ -\tfrac13`, verify: "4, -1/3",
    solution: (
      <Solve
        idea={<><M>{r`I`}</M> plus a column times a row changes only one direction. Try it on <M>{r`\mathbf u`}</M>: <M>{r`(I + \mathbf u\mathbf v^\top)\mathbf u = \mathbf u + \mathbf u(\mathbf v \cdot \mathbf u)`}</M>, so <M>{r`\mathbf u`}</M> is stretched by <M>{r`1 + \mathbf v \cdot \mathbf u`}</M>. Every vector perpendicular to <M>{r`\mathbf v`}</M> stays as it is. So the determinant is <M>{r`1 + \mathbf v \cdot \mathbf u`}</M>.</>}
        steps={[
          { do: <>The rule: <M>{r`\det(I + \mathbf u\mathbf v^\top) = 1 + \mathbf v \cdot \mathbf u`}</M>. So first the dot product.</>, math: r`1 \cdot 2 + 2 \cdot 0 + 3 \cdot (-1) + 4 \cdot 1 = 3` },
          { do: <>Add 1, and that’s the determinant.</>, math: r`1 + 3 = 4` },
          { do: <>With a factor <M>{r`t`}</M> in front, the dot product gets the same factor.</>, math: r`1 + 3t` },
          { do: <>There’s no inverse if that’s 0.</>, math: r`1 + 3t = 0 \quad\Rightarrow\quad t = -\frac13` },
        ]}
        check={<>For <M>{r`t = -\tfrac13`}</M> the vector <M>{r`\mathbf u`}</M> goes to <M>{r`\mathbf u - \tfrac13 \cdot 3\,\mathbf u = \mathbf 0`}</M>. A matrix that sends something else than <M>{r`\mathbf 0`}</M> to <M>{r`\mathbf 0`}</M> can’t be undone.</>}
      />
    ),
  },
  {
    id: "bk-b7", band: 2,
    statement: <>Two computers hold different rows of the same data, and you want the least squares weights <M>{r`\mathbf w`}</M> from <M>{r`X^\top X\,\mathbf w = X^\top\mathbf y`}</M>. They send you{" "}
      <M>{r`X_1^\top X_1 = \begin{pmatrix}2&1\\1&1\end{pmatrix}`}</M>, <M>{r`X_1^\top\mathbf y_1 = \begin{pmatrix}3\\1\end{pmatrix}`}</M> and{" "}
      <M>{r`X_2^\top X_2 = \begin{pmatrix}2&5\\5&13\end{pmatrix}`}</M>, <M>{r`X_2^\top\mathbf y_2 = \begin{pmatrix}13\\33\end{pmatrix}`}</M>. Find <M>{r`w_1`}</M> and <M>{r`w_2`}</M>.</>,
    answer: r`1,\ \ 2`, verify: "1, 2",
    solution: (
      <Solve
        idea={<>If you cut <M>{r`X`}</M> into two blocks of rows, then <M>{r`X^\top X = X_1^\top X_1 + X_2^\top X_2`}</M>, and the same goes for <M>{r`X^\top\mathbf y`}</M>. So the computers only have to send these small sums, never the data. <strong>Add first, solve after.</strong></>}
        steps={[
          { do: <>The two computers hold different rows, and their parts simply add up. First the matrices:</>, math: r`\begin{pmatrix}2&1\\1&1\end{pmatrix} + \begin{pmatrix}2&5\\5&13\end{pmatrix} = \begin{pmatrix}4&6\\6&14\end{pmatrix}` },
          { do: <>And in the same way the right sides:</>, math: r`(3, 1) + (13, 33) = (16, 34)` },
          { do: <>Write the equations.</>, math: r`\begin{cases}4w_1 + 6w_2 = 16 & \quad(1)\\ 6w_1 + 14w_2 = 34 & \quad(2)\end{cases}` },
          { do: <>Take 2 times (2) minus 3 times (1). The <M>{r`w_1`}</M> cancels.</>, math: r`28w_2 - 18w_2 = 68 - 48 \quad\Rightarrow\quad 10w_2 = 20 \quad\Rightarrow\quad w_2 = 2` },
          { do: <>Put <M>{r`w_2 = 2`}</M> into (1).</>, math: r`4w_1 + 12 = 16 \quad\Rightarrow\quad w_1 = 1` },
        ]}
        check={<>Test (2): <M>{r`6 + 28 = 34`}</M>. And don’t solve on each computer and average: the first alone gets <M>{r`(2, -1)`}</M> and the second <M>{r`(4, 1)`}</M>. Their average is <M>{r`(3, 0)`}</M>, far from <M>{r`(1, 2)`}</M>.</>}
      />
    ),
  },
  {
    id: "bk-b8", band: 2, many: true,
    statement: <><M>{r`M = \begin{pmatrix}A&B\\C&D\end{pmatrix}`}</M> and <M>A</M> have inverses, and <M>{r`S = D - CA^{-1}B`}</M>. Which statements are always true?</>,
    options: opts(<><M>{r`\det M = \det A\,\det S`}</M></>, <>The lower right block of <M>{r`M^{-1}`}</M> is <M>{r`S^{-1}`}</M>.</>, <>The upper left block of <M>{r`M^{-1}`}</M> is <M>{r`A^{-1}`}</M>.</>, <><M>S</M> has an inverse.</>),
    verify: "A, B, D",
    solution: (
      <Solve
        idea={<>Clear the block below <M>{r`A`}</M> by block elimination: subtract <M>{r`CA^{-1}`}</M> times the first block row from the second. What’s left is <M>{r`\begin{pmatrix}A & B\\0 & S\end{pmatrix}`}</M>. So <M>{r`M`}</M> behaves like a block triangular matrix with <M>{r`A`}</M> and <M>{r`S`}</M> on the diagonal, and most statements follow from that.</>}
        choices={[
          <>Elimination doesn’t change the determinant, and for a block triangular matrix it’s the product of the diagonal blocks.</>,
          <>Solve <M>{r`M\mathbf z = (\mathbf 0, \mathbf g)`}</M>. After elimination the lower part reads <M>{r`S\mathbf y = \mathbf g`}</M>, so <M>{r`\mathbf y = S^{-1}\mathbf g`}</M>. So <M>{r`S^{-1}`}</M> is the lower right block.</>,
          <>Take <M>{r`\begin{pmatrix}2&1\\1&1\end{pmatrix}`}</M> with determinant 1. Its inverse is <M>{r`\begin{pmatrix}1&-1\\-1&2\end{pmatrix}`}</M>. The upper left entry is 1, not <M>{r`\tfrac12`}</M>.</>,
          <>By A, <M>{r`\det S = \tfrac{\det M}{\det A}`}</M>, and both are different from 0.</>,
        ]}
        right="A, B, D"
        check={<>In the example, <M>{r`S = 1 - 1 \cdot \tfrac12 \cdot 1 = \tfrac12`}</M>. The lower right entry of the inverse is 2, which is <M>{r`S^{-1}`}</M>. And <M>{r`\det A \cdot \det S = 2 \cdot \tfrac12 = 1`}</M>.</>}
      />
    ),
  },
  {
    id: "bk-c1", band: 3,
    statement: <>Find all eigenvalues of <M>{r`\begin{pmatrix}5&1&2&3\\1&5&3&2\\2&3&5&1\\3&2&1&5\end{pmatrix}`}</M>, in increasing order.</>,
    hints: [<span key="1">Cut it in the middle, both ways. What do you notice about the four blocks?</span>, <span key="2">The shape is <M>{r`\begin{pmatrix}A&B\\B&A\end{pmatrix}`}</M>. Look at <M>{r`A + B`}</M> and <M>{r`A - B`}</M>.</span>],
    answer: r`1,\ \ 3,\ \ 5,\ \ 11`, verify: "1, 3, 5, 11",
    technique: "two blocks, each of them twice",
    solution: (
      <Solve
        idea={<>Look at the pattern: the matrix is <M>{r`\begin{pmatrix}A & B\\B & A\end{pmatrix}`}</M>. Try vectors of the form <M>{r`(\mathbf x, \mathbf x)`}</M>: both halves become <M>{r`(A + B)\mathbf x`}</M>. And with <M>{r`(\mathbf x, -\mathbf x)`}</M> you get <M>{r`(A - B)\mathbf x`}</M> and its negative. So the eigenvalues are those of <M>{r`A + B`}</M> and <M>{r`A - B`}</M>, two small matrices.</>}
        steps={[
          { do: <>The matrix is made of two blocks: <M>{r`A`}</M> on the diagonal and <M>{r`B`}</M> beside it.</>, math: r`A = \begin{pmatrix}5&1\\1&5\end{pmatrix}, \qquad B = \begin{pmatrix}2&3\\3&2\end{pmatrix}` },
          { do: <>For such a matrix, the eigenvalues are those of <M>{r`A + B`}</M> and of <M>{r`A - B`}</M>.</>, math: r`A + B = \begin{pmatrix}7&4\\4&7\end{pmatrix}, \qquad A - B = \begin{pmatrix}3&-2\\-2&3\end{pmatrix}` },
          { do: <>With equal diagonal entries, the eigenvalues are “diagonal plus or minus the entry beside it”.</>, math: r`7 + 4 = 11, \quad 7 - 4 = 3, \quad 3 + 2 = 5, \quad 3 - 2 = 1` },
          { do: <>Sort them.</>, math: r`1, \quad 3, \quad 5, \quad 11` },
        ]}
        check={<>The sum is 20, the trace <M>{r`4 \cdot 5`}</M>. And every row adds up to <M>{r`5 + 1 + 2 + 3 = 11`}</M>, so 11 had to be there, with the vector <M>{r`(1, 1, 1, 1)`}</M>.</>}
      />
    ),
  },
  {
    id: "bk-c2", band: 3,
    statement: <>A matrix <M>A</M> has determinant 5. If you add 1 to every one of its entries, the determinant becomes 12. What is the sum of all entries of <M>{r`A^{-1}`}</M>? And what&rsquo;s the determinant if you add 3 to every
      entry of <M>A</M> instead?</>,
    hints: [<span key="1">Adding the same number everywhere means adding a matrix of rank one. Which <M>{r`\mathbf u`}</M> and <M>{r`\mathbf v`}</M>?</span>, <span key="2">With <M>{r`\mathbf u = \mathbf v = \mathbf 1`}</M>, a vector of ones, the determinant changes by the factor <M>{r`1 + \mathbf 1^\top A^{-1}\mathbf 1`}</M>.</span>],
    answer: r`\tfrac75,\ \ 26`, verify: "7/5, 26",
    technique: "the determinant after a rank-one change",
    solution: (
      <Solve
        idea={<>Adding 1 to every entry means adding <M>{r`\mathbf 1\mathbf 1^\top`}</M>, a column of ones times a row of ones. For such a change there’s a rule: <M>{r`\det(A + \mathbf u\mathbf v^\top) = \det A \cdot (1 + \mathbf v^\top A^{-1}\mathbf u)`}</M>. And <M>{r`\mathbf 1^\top A^{-1}\mathbf 1`}</M> is just the sum of all entries of <M>{r`A^{-1}`}</M>. Call it <M>{r`s`}</M>.</>}
        steps={[
          { do: <>Adding 1 to every entry multiplies the determinant by <M>{r`1 + s`}</M>, where <M>{r`s`}</M> is the sum we want.</>, math: r`5(1 + s) = 12` },
          { do: <>Solve for <M>{r`s`}</M>.</>, math: r`1 + s = \frac{12}{5} \quad\Rightarrow\quad s = \frac75` },
          { do: <>Adding 3 to every entry multiplies the change by 3.</>, math: r`5(1 + 3s) = 5\left(1 + \frac{21}{5}\right) = 5 + 21 = 26` },
        ]}
        check={<>The determinant is a straight line in the number you add: 5 for 0, 12 for 1, so it grows by 7 each time. For 2 it’s 19, and for 3 it’s 26. The size of the matrix never mattered.</>}
      />
    ),
  },
  {
    id: "bk-c3", band: 3,
    statement: <><M>X</M> has 50 rows and 2 columns, and <M>{r`X^\top X = \begin{pmatrix}3&1\\1&2\end{pmatrix}`}</M>. What is the determinant of the 50 by 50 matrix <M>{r`I + XX^\top`}</M>? How many of its eigenvalues are equal
      to 1?</>,
    hints: [<span key="1">You don&rsquo;t know <M>X</M>, and you don&rsquo;t need it. Which small determinant is the same?</span>, <span key="2"><M>{r`\det(I_{50} + XX^\top) = \det(I_2 + X^\top X)`}</M>. For the second question, what&rsquo;s the rank of <M>{r`XX^\top`}</M>?</span>],
    answer: r`11,\ \ 48`, verify: "11, 48",
    technique: "trade the large size for the small one",
    solution: (
      <Solve
        idea={<>A 50 by 50 determinant would be hopeless. But <M>{r`\det(I + XX^\top) = \det(I + X^\top X)`}</M>: you may swap the two factors, and the <M>{r`I`}</M> changes its size with them. So the big determinant equals a 2 by 2 one.</>}
        steps={[
          { do: <>Swap the factors: <M>{r`\det(I + XX^\top) = \det(I + X^\top X)`}</M>. That’s only 2 by 2.</>, math: r`\det(I + X^\top X) = \begin{vmatrix}3 + 1&1\\1&2 + 1\end{vmatrix} = \begin{vmatrix}4&1\\1&3\end{vmatrix}` },
          { do: <>Work it out.</>, math: r`4 \cdot 3 - 1 = 11` },
          { do: <><M>{r`X^\top X`}</M> has determinant <M>{r`6 - 1 = 5`}</M>, so it has rank 2. <M>{r`X`}</M> and <M>{r`XX^\top`}</M> have rank 2 as well.</> },
          { do: <>So the symmetric matrix <M>{r`XX^\top`}</M> has the eigenvalue 0 this many times:</>, math: r`50 - 2 = 48` },
          { do: <>The <M>{r`I`}</M> adds 1 to every eigenvalue. The zeros become ones.</>, math: r`48 \text{ eigenvalues are } 1` },
        ]}
        check={<>The other two are <M>{r`1 + \mu`}</M>, with the eigenvalues <M>{r`\mu`}</M> of <M>{r`X^\top X`}</M>. Those have the sum 5 and the product 5. So the determinant is <M>{r`(1 + \mu_1)(1 + \mu_2) = 1 + 5 + 5 = 11`}</M>.</>}
      />
    ),
  },
  {
    id: "bk-c4", band: 3,
    statement: <><M>A</M> is 4 by 3, <M>B</M> is 3 by 4, and <M>{r`AB`}</M> has rank 2. What is the rank of the 7 by 7 matrix <M>{r`M = \begin{pmatrix}I&B\\A&0\end{pmatrix}`}</M>? And if <M>A</M> and <M>B</M> are 3 by 3 instead, with{" "}
      <M>{r`\det A = 2`}</M> and <M>{r`\det B = 5`}</M>, what is <M>{r`\det M`}</M>?</>,
    hints: [<span key="1">The block <M>I</M> has an inverse. Eliminate with it.</span>, <span key="2">The Schur complement of <M>I</M> is <M>{r`0 - A \cdot I \cdot B`}</M>.</span>],
    answer: r`5,\ \ -10`, verify: "5, -10",
    technique: "eliminate with the block that's easy to invert",
    solution: (
      <Solve
        idea={<>Eliminate with blocks. The upper left block is <M>{r`I`}</M>, a perfect pivot: subtract <M>{r`A`}</M> times the first block row from the second. That turns <M>{r`M`}</M> into a block triangular matrix, and rank and determinant can be read off.</>}
        steps={[
          { do: <>Do the block step. The new lower right block is <M>{r`0 - A \cdot B`}</M>.</>, math: r`\begin{pmatrix}I&B\\A&0\end{pmatrix} \to \begin{pmatrix}I&B\\0&-AB\end{pmatrix}` },
          { do: <><M>{r`A`}</M> has 3 columns, so <M>{r`I`}</M> is 3 by 3 and has rank 3. The rank of the whole is the sum.</>, math: r`3 + \operatorname{rank}(AB) = 3 + 2 = 5` },
          { do: <>In the square case the determinant is the product of the diagonal blocks.</>, math: r`\det I \cdot \det(-AB)` },
          { do: <>A minus comes out of each of the three rows.</>, math: r`(-1)^3 \cdot 2 \cdot 5 = -10` },
        ]}
        check={<>Try it with numbers, 1 by 1 blocks: <M>{r`\begin{vmatrix}1&b\\a&0\end{vmatrix} = -ab`}</M>. With one row there’s one minus, with three rows there are three, and <M>{r`(-1)^3 = -1`}</M> as well.</>}
      />
    ),
  },
];
