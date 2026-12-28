import { Solve } from "@/components/Solve";
import { M } from "@/components/Math";
import { opts } from "@/components/opts";
import type { Problem } from "@/components/Practice";

// Practice set for math-foundations/lu-decomposition. Recomputed in scripts/alg_cases/lu.py.
const r = String.raw;

export const LU_PROBLEMS: Problem[] = [
  {
    id: "lu-a1", band: 1,
    statement: <>For <M>{r`\begin{pmatrix}2&3\\4&7\end{pmatrix} = LU`}</M>, find <M>{r`l_{21}`}</M> and <M>{r`u_{22}`}</M>.</>,
    answer: r`2,\ \ 1`, verify: "2, 1",
    solution: (
      <Solve
        idea={<><M>{r`A = LU`}</M> is elimination, written down. <M>{r`U`}</M> is the triangular matrix that’s left at the end. <M>{r`L`}</M> has ones on the diagonal, and below it the <strong>multipliers</strong>: how many times you subtracted which row. So don’t solve for <M>{r`L`}</M> and <M>{r`U`}</M>. Eliminate, and write down what you do.</>}
        steps={[
          { do: <>The multiplier is the entry to clear divided by the pivot.</>, math: r`l_{21} = \frac42 = 2` },
          { do: <>Subtract 2 times row 1 from row 2.</>, math: r`(4, 7) - 2(2, 3) = (4, 7) - (4, 6) = (0, 1)` },
          { do: <>That’s the second row of <M>{r`U`}</M>.</>, math: r`U = \begin{pmatrix}2&3\\0&1\end{pmatrix}, \qquad u_{22} = 1` },
        ]}
        check={<>Multiply back: <M>{r`\begin{pmatrix}1&0\\2&1\end{pmatrix} \begin{pmatrix}2&3\\0&1\end{pmatrix} = \begin{pmatrix}2&3\\4&7\end{pmatrix}`}</M>. The second row is 2 times <M>{r`(2, 3)`}</M> plus <M>{r`(0, 1)`}</M>. So <M>{r`L`}</M> puts back exactly what elimination took away.</>}
      />
    ),
  },
  {
    id: "lu-a2", band: 1,
    statement: <>Elimination gives the pivots 2, −1 and 3. What&rsquo;s the determinant if you used two row swaps? And if you used one?</>,
    answer: r`-6,\ \ 6`, verify: "-6, 6",
    solution: (
      <Solve
        idea={<>Subtracting a multiple of one row from another never changes the determinant. Swapping two rows turns its sign. So after elimination the determinant is the product of the pivots, with one minus for every swap.</>}
        steps={[
          { do: <>The determinant is the product of the pivots, apart from the sign.</>, math: r`2 \cdot (-1) \cdot 3 = -6` },
          { do: <>Two swaps bring two minus signs, and those cancel.</>, math: r`(-1)^2 \cdot (-6) = -6` },
          { do: <>One swap brings one minus sign.</>, math: r`(-1) \cdot (-6) = 6` },
        ]}
        check={<>Only “even or odd” matters, not the exact number of swaps. The smallest case shows the sign: <M>{r`\begin{pmatrix}0&1\\1&0\end{pmatrix}`}</M> needs one swap to become <M>{r`I`}</M>, whose pivots have the product 1. And its determinant is <M>{r`0 \cdot 0 - 1 \cdot 1 = -1`}</M>.</>}
      />
    ),
  },
  {
    id: "lu-a3", band: 1, many: true,
    statement: <>You eliminate without swaps, and get <M>{r`A = LU`}</M> with ones on the diagonal of <M>L</M>. Which are true?</>,
    options: opts(<>The entries of <M>L</M> below the diagonal are the multipliers.</>, <><M>U</M> is the echelon form that elimination ends with.</>, <>Every square matrix can be written that way.</>, <><M>{r`\det A`}</M> is the product of the diagonal of <M>U</M>.</>),
    verify: "A, B, D",
    solution: (
      <Solve
        idea={<>Elimination without swaps turns <M>{r`A`}</M> into <M>{r`U`}</M>. <M>{r`L`}</M> is the diary of that work: ones on the diagonal, and the multipliers below it. The one weak point is a 0 in the place of a pivot. Then you’d need a swap, and <M>{r`LU`}</M> alone can’t write a swap down.</>}
        choices={[
          <>That’s how <M>{r`L`}</M> is made. The multiplier that cleared row <M>{r`i`}</M> with the pivot of column <M>{r`j`}</M> stands in row <M>{r`i`}</M>, column <M>{r`j`}</M>.</>,
          <>Yes. <M>{r`U`}</M> is where elimination stops, with the pivots on its diagonal.</>,
          <><M>{r`\begin{pmatrix}0&1\\1&0\end{pmatrix}`}</M> has a 0 as its first pivot and a 1 below it. No multiple of 0 clears a 1, so there’s no <M>{r`LU`}</M>.</>,
          <><M>{r`\det A = \det L \cdot \det U`}</M>. <M>{r`L`}</M> is triangular with ones on the diagonal, so <M>{r`\det L = 1`}</M>, and the determinant of <M>{r`U`}</M> is the product of its diagonal.</>,
        ]}
        right="A, B, D"
        check={<>Try C with letters: <M>{r`l_{11}u_{11} = 0`}</M> with <M>{r`l_{11} = 1`}</M> gives <M>{r`u_{11} = 0`}</M>. But the entry below should be <M>{r`l_{21}u_{11} = 1`}</M>, and <M>{r`l_{21} \cdot 0`}</M> is 0. Impossible. If you may swap rows first, <M>{r`PA = LU`}</M> works for every square matrix.</>}
      />
    ),
  },
  {
    id: "lu-a4", band: 1,
    statement: <>Solve <M>{r`\begin{pmatrix}1&0&0\\2&1&0\\-1&3&1\end{pmatrix}\mathbf y = \begin{pmatrix}1\\5\\6\end{pmatrix}`}</M>.</>,
    answer: r`(1, 3, -2)`, verify: "1, 3, -2",
    solution: (
      <Solve
        idea={<>A lower triangular system is solved from the top down. The first equation has only one unknown. The second has one new one, the third one new one. At each line you put in what you already know. This is called forward substitution.</>}
        steps={[
          { do: <>Write the three equations.</>, math: r`\begin{cases}y_1 = 1 & \quad(1)\\ 2y_1 + y_2 = 5 & \quad(2)\\ -y_1 + 3y_2 + y_3 = 6 & \quad(3)\end{cases}` },
          { do: <>(1) gives <M>{r`y_1`}</M> straight away. Put it into (2).</>, math: r`2 \cdot 1 + y_2 = 5 \quad\Rightarrow\quad y_2 = 3` },
          { do: <>Put both known values into (3), and solve for <M>{r`y_3`}</M>.</>, math: r`-1 + 3 \cdot 3 + y_3 = 6 \quad\Rightarrow\quad 8 + y_3 = 6 \quad\Rightarrow\quad y_3 = -2` },
        ]}
        check={<>Test the last line with all three: <M>{r`-1 + 9 - 2 = 6`}</M>. No division was needed anywhere, because the diagonal of <M>{r`L`}</M> is all ones.</>}
      />
    ),
  },
  {
    id: "lu-a5", band: 1,
    statement: <>For which <M>k</M> does <M>{r`\begin{pmatrix}1&2&3\\2&k&1\\3&1&5\end{pmatrix}`}</M> have no <M>{r`LU`}</M> without a row swap?</>,
    answer: "4", verify: "4",
    solution: (
      <Solve
        idea={<>You need a row swap when a pivot place holds a 0 while something below it isn’t 0. So run elimination with the letter <M>{r`k`}</M> in it, and look at the second pivot.</>}
        steps={[
          { do: <>The first pivot is 1. Clear below it: row 2 minus 2 times row 1, and row 3 minus 3 times row 1.</>, math: r`\begin{pmatrix}1&2&3\\0&k - 4&-5\\0&-5&-4\end{pmatrix}` },
          { do: <>The second pivot place holds <M>{r`k - 4`}</M>, and there’s a <M>{r`-5`}</M> below it that has to go.</>, math: r`k - 4 = 0 \quad\Rightarrow\quad k = 4`, why: <>With a 0 as pivot, no multiple can clear the <M>{r`-5`}</M>.</> },
        ]}
        check={<>There’s a rule without elimination: every upper left corner needs a determinant that isn’t 0. The 1 by 1 corner is 1, and the 2 by 2 corner is <M>{r`\begin{vmatrix}1&2\\2&k\end{vmatrix} = k - 4`}</M>. It’s 0 for the same <M>{r`k = 4`}</M>.</>}
      />
    ),
  },
  {
    id: "lu-b1", band: 2,
    statement: <>Find <M>{r`l_{21}, l_{31}, l_{32}`}</M> for <M>{r`\begin{pmatrix}1&2&3\\2&5&8\\3&8&14\end{pmatrix}`}</M>.</>,
    answer: r`2,\ \ 3,\ \ 2`, verify: "2, 3, 2",
    solution: (
      <Solve
        idea={<>Do elimination column by column, and write down each multiplier. <M>{r`l_{21}`}</M> and <M>{r`l_{31}`}</M> clear the first column, and <M>{r`l_{32}`}</M> clears the second. The numbers below the diagonal of <M>{r`L`}</M> are just these three.</>}
        steps={[
          { do: <>Clear column 1. The pivot is 1, so the multipliers are the entries themselves.</>, math: r`l_{21} = \frac21 = 2, \qquad l_{31} = \frac31 = 3` },
          { do: <>Subtract the multiples of row 1.</>, math: r`\begin{gathered}(2, 5, 8) - 2(1, 2, 3) = (0, 1, 2)\\ (3, 8, 14) - 3(1, 2, 3) = (0, 2, 5)\end{gathered}` },
          { do: <>Clear column 2. The pivot is now the 1 in <M>{r`(0, 1, 2)`}</M>, and the entry to clear is 2.</>, math: r`l_{32} = \frac21 = 2` },
          { do: <>Subtract 2 times the second row from the last one. Now everything below the diagonal is 0.</>, math: r`(0, 2, 5) - 2(0, 1, 2) = (0, 0, 1)` },
        ]}
        check={<>The matrix is symmetric and all pivots are 1, so <M>{r`U`}</M> must be the mirror image of <M>{r`L`}</M>. <M>{r`U = \begin{pmatrix}1&2&3\\0&1&2\\0&0&1\end{pmatrix}`}</M>, and its rows show 2, 3 and 2 above the diagonal: the same three numbers.</>}
      />
    ),
  },
  {
    id: "lu-b2", band: 2,
    statement: <><M>{r`A = \begin{pmatrix}1&0\\3&1\end{pmatrix}\begin{pmatrix}2&1\\0&4\end{pmatrix}`}</M>. Solve <M>{r`A\mathbf x = (4, 20)`}</M> without multiplying the two matrices.</>,
    answer: r`(1, 2)`, verify: "1, 2",
    solution: (
      <Solve
        idea={<><M>{r`A\mathbf x = LU\mathbf x`}</M>. Call the part <M>{r`U\mathbf x`}</M> by a new name, <M>{r`\mathbf y`}</M>. Then you have two easy triangular systems instead of one hard one: first <M>{r`L\mathbf y = \mathbf b`}</M> from the top down, then <M>{r`U\mathbf x = \mathbf y`}</M> from the bottom up.</>}
        steps={[
          { do: <>Solve <M>{r`L\mathbf y = \mathbf b`}</M>. The first line gives <M>{r`y_1`}</M>.</>, math: r`y_1 = 4` },
          { do: <>The second line is <M>{r`3y_1 + y_2 = 20`}</M>.</>, math: r`y_2 = 20 - 12 = 8` },
          { do: <>Now solve <M>{r`U\mathbf x = \mathbf y`}</M>, starting at the bottom: <M>{r`4x_2 = 8`}</M>.</>, math: r`x_2 = 2` },
          { do: <>The first line is <M>{r`2x_1 + x_2 = 4`}</M>.</>, math: r`2x_1 = 4 - 2 = 2 \quad\Rightarrow\quad x_1 = 1` },
        ]}
        check={<>Go through both factors with <M>{r`(1, 2)`}</M>. <M>{r`U`}</M> gives <M>{r`(2 + 2,\ 8) = (4, 8)`}</M>. Then <M>{r`L`}</M> gives <M>{r`(4,\ 12 + 8) = (4, 20)`}</M>, the right side we wanted.</>}
      />
    ),
  },
  {
    id: "lu-b3", band: 2,
    statement: <>Write <M>{r`\begin{pmatrix}2&4\\6&15\end{pmatrix}`}</M> as <M>{r`LDU`}</M>, with ones on the diagonals of <M>L</M> and <M>U</M>. Find <M>{r`l_{21}`}</M>, the two entries of <M>D</M>, and{" "}
      <M>{r`u_{12}`}</M>.</>,
    answer: r`3,\ \ 2,\ \ 3,\ \ 2`, verify: "3, 2, 3, 2",
    solution: (
      <Solve
        idea={<><M>{r`LDU`}</M> is <M>{r`LU`}</M> with the pivots taken out. In <M>{r`LU`}</M> the pivots stand on the diagonal of <M>{r`U`}</M>. Divide each row of <M>{r`U`}</M> by its pivot, and collect the pivots in a diagonal matrix <M>{r`D`}</M> in the middle. Now both triangular matrices have ones on their diagonals.</>}
        steps={[
          { do: <>Eliminate. The multiplier is the entry to clear divided by the pivot.</>, math: r`l_{21} = \frac62 = 3` },
          { do: <>Subtract 3 times row 1 from row 2.</>, math: r`(6, 15) - 3(2, 4) = (0, 3)` },
          { do: <>The pivots are 2 and 3. They go into <M>{r`D`}</M>.</>, math: r`D = \begin{pmatrix}2&0\\0&3\end{pmatrix}` },
          { do: <>Divide the first row by its pivot 2, and the second row by 3.</>, math: r`(2, 4) : 2 = (1, 2), \qquad (0, 3) : 3 = (0, 1)`, why: <>So <M>{r`u_{12} = 2`}</M>.</> },
        ]}
        check={<>Build the lower right entry of the original from the parts: <M>{r`l_{21} \cdot 2 \cdot u_{12} + 3 = 3 \cdot 2 \cdot 2 + 3 = 15`}</M>. And the upper right one is <M>{r`2 \cdot u_{12} = 4`}</M>. Both are right.</>}
      />
    ),
  },
  {
    id: "lu-b4", band: 2,
    statement: <>For <M>{r`A = \begin{pmatrix}1&4\\2&2\end{pmatrix}`}</M>, first swap the rows so that the larger entry becomes the pivot. Find the multiplier, the second pivot, and <M>{r`\det A`}</M>.</>,
    answer: r`\tfrac12,\ \ 3,\ \ -6`, verify: "1/2, 3, -6",
    solution: (
      <Solve
        idea={<>Any entry that isn’t 0 can be a pivot, but computers take the <strong>largest</strong> in the column. Then no multiplier is larger than 1 in size, and rounding errors don’t get blown up. The price is a row swap, and each swap turns the sign of the determinant.</>}
        steps={[
          { do: <>The first column holds 1 and 2. The larger is 2, so swap the rows.</>, math: r`PA = \begin{pmatrix}2&2\\1&4\end{pmatrix}` },
          { do: <>The multiplier is the entry below the pivot, divided by the pivot.</>, math: r`l = \frac12` },
          { do: <>Subtract half of row 1 from row 2.</>, math: r`(1, 4) - \frac12(2, 2) = (0, 3)`, why: <>The second pivot is 3.</> },
          { do: <>The determinant is the product of the pivots, with a minus for the one swap.</>, math: r`\det A = -(2 \cdot 3) = -6` },
        ]}
        check={<>Take the determinant of the original directly: <M>{r`1 \cdot 2 - 4 \cdot 2 = 2 - 8 = -6`}</M>.</>}
      />
    ),
  },
  {
    id: "lu-b5", band: 2, many: true,
    statement: <>Which matrices have an <M>{r`LU`}</M> without row swaps?</>,
    options: opts(<M>{r`\begin{pmatrix}1&2\\2&4\end{pmatrix}`}</M>, <M>{r`\begin{pmatrix}0&1\\1&0\end{pmatrix}`}</M>, <M>{r`\begin{pmatrix}2&1&0\\1&2&1\\0&1&2\end{pmatrix}`}</M>, <M>{r`\begin{pmatrix}1&1&1\\1&1&2\\1&2&1\end{pmatrix}`}</M>),
    verify: "A, C",
    solution: (
      <Solve
        idea={<><M>{r`LU`}</M> without swaps fails only if a pivot place holds 0 while something below it isn’t 0. A 0 as the <strong>last</strong> pivot does no harm, since nothing stands below it. So eliminate each matrix far enough to see its pivots.</>}
        choices={[
          <>The first pivot is 1 and the multiplier 2. Then <M>{r`(2, 4) - 2(1, 2) = (0, 0)`}</M>, so <M>{r`U = \begin{pmatrix}1&2\\0&0\end{pmatrix}`}</M>. The second pivot is 0, but nothing below it has to be cleared.</>,
          <>The first pivot place holds 0, with a 1 below it. No multiple of 0 clears a 1.</>,
          <>The first pivot is 2. The second is <M>{r`2 - \tfrac12 = \tfrac32`}</M>. The third is <M>{r`2 - \tfrac23 = \tfrac43`}</M>. None is 0, so nothing stops you.</>,
          <>After the first column the rows are <M>{r`(0, 0, 1)`}</M> and <M>{r`(0, 1, 0)`}</M>. The second pivot place holds 0, with a 1 below it. You’d have to swap.</>,
        ]}
        right="A, C"
        check={<>Use the corners: every upper left determinant except the last must not be 0. A has 1. B has 0, so it’s out. C has 2 and <M>{r`\begin{vmatrix}2&1\\1&2\end{vmatrix} = 3`}</M>. D has 1 and <M>{r`\begin{vmatrix}1&1\\1&1\end{vmatrix} = 0`}</M>, so it’s out.</>}
      />
    ),
  },
  {
    id: "lu-b6", band: 2, many: true,
    statement: <>You have <M>L</M> and <M>U</M> of a large <M>{r`n \times n`}</M> matrix <M>A</M>. What can you get now with about <M>{r`n^2`}</M> multiplications or fewer?</>,
    options: opts(<>the solution of <M>{r`A\mathbf x = \mathbf b`}</M> for one <M>{r`\mathbf b`}</M></>, <>the determinant of <M>A</M></>, <>all of <M>{r`A^{-1}`}</M></>, <>the last column of <M>{r`A^{-1}`}</M></>),
    verify: "A, B, D",
    solution: (
      <Solve
        idea={<>Finding <M>{r`L`}</M> and <M>{r`U`}</M> is the expensive part, about <M>{r`\tfrac{n^3}{3}`}</M> multiplications, and it’s done. What’s left is cheap: solving one triangular system takes about <M>{r`\tfrac{n^2}{2}`}</M>. So ask how many systems each task needs.</>}
        choices={[
          <>Two triangular systems, one with <M>{r`L`}</M> and one with <M>{r`U`}</M>: <M>{r`\tfrac{n^2}{2} + \tfrac{n^2}{2} = n^2`}</M>.</>,
          <>Multiply the <M>{r`n`}</M> pivots on the diagonal of <M>{r`U`}</M>. That’s only about <M>{r`n`}</M> multiplications.</>,
          <>The inverse has <M>{r`n`}</M> columns, and each is the solution of one system. That’s <M>{r`n \cdot n^2 = n^3`}</M>, far more than <M>{r`n^2`}</M>.</>,
          <>The last column of <M>{r`A^{-1}`}</M> is the solution of <M>{r`A\mathbf x = (0, \ldots, 0, 1)`}</M>. One system, so <M>{r`n^2`}</M> again.</>,
        ]}
        right="A, B, D"
        check={<>Take <M>{r`n = 1000`}</M>. A needs about a million multiplications, B a thousand, D a million, and C a thousand million. That’s why you never compute an inverse just to solve one system.</>}
      />
    ),
  },
  {
    id: "lu-b7", band: 2,
    statement: <><M>{r`A = \begin{pmatrix}1&0&0\\1&1&0\\0&2&1\end{pmatrix}\begin{pmatrix}1&1&0\\0&1&1\\0&0&2\end{pmatrix}`}</M>. Find the third column of <M>{r`A^{-1}`}</M>.</>,
    answer: r`(\tfrac12, -\tfrac12, \tfrac12)`, verify: "1/2, -1/2, 1/2",
    solution: (
      <Solve
        idea={<>Column 3 of <M>{r`A^{-1}`}</M> is what <M>{r`A^{-1}`}</M> makes of <M>{r`(0, 0, 1)`}</M>. So it’s the <M>{r`\mathbf x`}</M> with <M>{r`A\mathbf x = (0, 0, 1)`}</M>. With <M>{r`L`}</M> and <M>{r`U`}</M> given, that’s two triangular systems. The other two columns of the inverse aren’t needed.</>}
        steps={[
          { do: <>Solve <M>{r`L\mathbf y = (0, 0, 1)`}</M> from the top down.</>, math: r`y_1 = 0, \qquad y_2 = 0 - y_1 = 0, \qquad y_3 = 1 - 2y_2 = 1` },
          { do: <>Solve <M>{r`U\mathbf x = (0, 0, 1)`}</M> from the bottom up. The last line is <M>{r`2x_3 = 1`}</M>.</>, math: r`x_3 = \frac12` },
          { do: <>The second line is <M>{r`x_2 + x_3 = 0`}</M>.</>, math: r`x_2 = -\frac12` },
          { do: <>The first line is <M>{r`x_1 + x_2 = 0`}</M>.</>, math: r`x_1 = \frac12` },
        ]}
        check={<>Send <M>{r`(\tfrac12, -\tfrac12, \tfrac12)`}</M> through <M>{r`U`}</M>: <M>{r`\tfrac12 - \tfrac12 = 0`}</M>, <M>{r`-\tfrac12 + \tfrac12 = 0`}</M>, <M>{r`2 \cdot \tfrac12 = 1`}</M>. That’s <M>{r`(0, 0, 1)`}</M>, and <M>{r`L`}</M> leaves it as it is.</>}
      />
    ),
  },
  {
    id: "lu-b8", band: 2, many: true,
    statement: <><M>A</M> has an inverse, and <M>{r`A = LU`}</M> with ones on the diagonal of <M>L</M>. Which are true?</>,
    options: opts(<>There&rsquo;s no other such <M>L</M> and <M>U</M>.</>, <M>{r`\det A = \det U`}</M>, <M>{r`A^{-1} = L^{-1}U^{-1}`}</M>, <M>{r`A^\top = U^\top L^\top`}</M>),
    verify: "A, B, D",
    solution: (
      <Solve
        idea={<>Use what you know about products. The determinant of a product is the product of the determinants. The inverse and the transpose of a product turn the order round. And <M>{r`L`}</M> with ones on its diagonal has determinant 1.</>}
        choices={[
          <>Suppose <M>{r`L_1U_1 = L_2U_2`}</M>. Then <M>{r`L_2^{-1}L_1 = U_2U_1^{-1}`}</M>. The left side is lower triangular with ones on the diagonal, and the right side is upper triangular. The only matrix that’s both is <M>{r`I`}</M>. So <M>{r`L_1 = L_2`}</M> and <M>{r`U_1 = U_2`}</M>.</>,
          <>The determinant of a product is the product of the determinants: <M>{r`\det A = \det L \cdot \det U`}</M>. <M>{r`L`}</M> has ones on its diagonal, so <M>{r`\det L = 1`}</M>, and <M>{r`\det U`}</M> is left.</>,
          <>The order is wrong. <M>{r`(LU)^{-1} = U^{-1}L^{-1}`}</M>: to undo two steps, undo the last one first.</>,
          <>Transposing a product turns the order round: <M>{r`(LU)^\top = U^\top L^\top`}</M>. So this is right.</>,
        ]}
        right="A, B, D"
        check={<>Test C and its correction with <M>{r`L = \begin{pmatrix}1&0\\1&1\end{pmatrix}`}</M> and <M>{r`U = \begin{pmatrix}1&1\\0&1\end{pmatrix}`}</M>. <M>{r`A = \begin{pmatrix}1&1\\1&2\end{pmatrix}`}</M> and <M>{r`A^{-1} = \begin{pmatrix}2&-1\\-1&1\end{pmatrix}`}</M>. <M>{r`U^{-1}L^{-1} = \begin{pmatrix}1&-1\\0&1\end{pmatrix} \begin{pmatrix}1&0\\-1&1\end{pmatrix} = \begin{pmatrix}2&-1\\-1&1\end{pmatrix}`}</M>. That fits. <M>{r`L^{-1}U^{-1} = \begin{pmatrix}1&-1\\-1&2\end{pmatrix}`}</M> doesn’t.</>}
      />
    ),
  },
  {
    id: "lu-c1", band: 3,
    statement: <>A 10 by 10 matrix has 2 everywhere on the diagonal, −1 directly next to it, and 0 elsewhere. What&rsquo;s its determinant, and what&rsquo;s its last pivot?</>,
    hints: [<span key="1">Work out the first three pivots. Each depends only on the one before.</span>, <span key="2">Next pivot: <M>{r`2 - \tfrac1{\text{last pivot}}`}</M>. You get <M>{r`2, \tfrac32, \tfrac43, \dots`}</M></span>],
    answer: r`11,\ \ \tfrac{11}{10}`, verify: "11, 11/10",
    technique: "find the pattern of the pivots, and the product telescopes",
    solution: (
      <Solve
        idea={<>Eliminating a 10 by 10 matrix by hand is a lot of work, but this one repeats itself. In each column there’s only one entry to clear, a <M>{r`-1`}</M>, so each pivot depends only on the one before it. Find the first few pivots and look for a pattern.</>}
        steps={[
          { do: <>The first pivot is 2. The entry below is <M>{r`-1`}</M>, so the multiplier is <M>{r`-\tfrac12`}</M>. The next pivot is</>, math: r`2 - \frac12 = \frac32` },
          { do: <>Every further pivot is made the same way: 2 minus “1 over the pivot before”.</>, math: r`2 - \frac23 = \frac43, \qquad 2 - \frac34 = \frac54` },
          { do: <>So pivot number <M>{r`k`}</M> is <M>{r`\tfrac{k + 1}{k}`}</M>. Pivot number 10 is</>, math: r`\frac{11}{10}` },
          { do: <>The determinant is the product of all pivots. Each top cancels the next bottom.</>, math: r`\frac21 \cdot \frac32 \cdot \frac43 \cdots \frac{11}{10} = \frac{11}{1} = 11` },
        ]}
        check={<>Small cases: for 1 by 1 the determinant is 2, for 2 by 2 it’s <M>{r`4 - 1 = 3`}</M>, and for 3 by 3 it’s <M>{r`2 \cdot 3 - 2 = 4`}</M>. So for size <M>{r`n`}</M> it’s <M>{r`n + 1`}</M>, and for 10 that’s 11.</>}
      />
    ),
  },
  {
    id: "lu-c2", band: 3,
    statement: <>The upper left determinants of a 3 by 3 matrix are 2 (1 by 1), 6 (2 by 2) and −12 (the whole matrix). What are its three pivots?</>,
    hints: [<span key="1">You don&rsquo;t know a single other entry. What&rsquo;s the determinant of the upper left 2 by 2 corner in terms of pivots?</span>, <span key="2">Each corner has its own <M>{r`LU`}</M>, and it&rsquo;s the corner of the big one.</span>],
    answer: r`2,\ \ 3,\ \ -2`, verify: "2, 3, -2",
    technique: "pivots are quotients of leading minors",
    solution: (
      <Solve
        idea={<>Row operations without swaps don’t change the determinant of any upper left corner, because each row only gets multiples of rows <strong>above</strong> it. So the 2 by 2 corner has determinant “pivot 1 times pivot 2”, and the whole matrix “pivot 1 times pivot 2 times pivot 3”. To get a single pivot, divide neighbours.</>}
        steps={[
          { do: <>The 1 by 1 corner is the first pivot itself.</>, math: r`d_1 = 2` },
          { do: <>The 2 by 2 corner is <M>{r`d_1d_2 = 6`}</M>.</>, math: r`d_2 = \frac62 = 3` },
          { do: <>The whole matrix is <M>{r`d_1d_2d_3 = -12`}</M>.</>, math: r`d_3 = \frac{-12}{6} = -2` },
        ]}
        check={<>Multiply up again: 2, then <M>{r`2 \cdot 3 = 6`}</M>, then <M>{r`6 \cdot (-2) = -12`}</M>. Those are the three numbers from the question.</>}
      />
    ),
  },
  {
    id: "lu-c3", band: 3,
    statement: <><M>A</M> is 5 by 5, and its entry in row <M>i</M> and column <M>j</M> is the smaller of <M>i</M> and <M>j</M>. What&rsquo;s its determinant? What&rsquo;s the sum of all entries of <M>U</M>?</>,
    hints: [<span key="1">Write the matrix down and subtract each row from the one below it.</span>, <span key="2">Row <M>i</M> minus row <M>{r`i - 1`}</M> is 0 up to column <M>{r`i - 1`}</M>, and 1 after that.</span>],
    answer: r`1,\ \ 15`, verify: "1, 15",
    technique: "subtract neighbours, and count ones",
    solution: (
      <Solve
        idea={<>Write the matrix down first. Entry (row <M>{r`i`}</M>, column <M>{r`j`}</M>) is the smaller of the two numbers. The rows are nearly equal: each row is the one above it, plus ones from a certain column on. So subtracting neighbours makes it very simple.</>}
        steps={[
          { do: <>Write the matrix out: in row <M>{r`i`}</M> and column <M>{r`j`}</M> stands the smaller of the two numbers.</>, math: r`\begin{pmatrix}1&1&1&1&1\\1&2&2&2&2\\1&2&3&3&3\\1&2&3&4&4\\1&2&3&4&5\end{pmatrix}` },
          { do: <>Clear the first column. The first row, all ones, goes away from every other row, so all their entries fall by 1.</>, math: r`\begin{pmatrix}1&1&1&1&1\\0&1&1&1&1\\0&1&2&2&2\\0&1&2&3&3\\0&1&2&3&4\end{pmatrix}` },
          { do: <>The lower right part is the same kind of matrix again, one size smaller. So the same happens four times, and every row ends up as ones from the diagonal on.</>, math: r`U = \begin{pmatrix}1&1&1&1&1\\0&1&1&1&1\\0&0&1&1&1\\0&0&0&1&1\\0&0&0&0&1\end{pmatrix}` },
          { do: <>All pivots are 1, so the determinant is 1. Count the ones in <M>{r`U`}</M>.</>, math: r`5 + 4 + 3 + 2 + 1 = 15` },
        ]}
        check={<>All multipliers were 1, so <M>{r`L`}</M> has ones on and below the diagonal, the mirror image of <M>{r`U`}</M>. Multiply row 3 of <M>{r`L`}</M>, <M>{r`(1, 1, 1, 0, 0)`}</M>, by column 2 of <M>{r`U`}</M>, <M>{r`(1, 1, 0, 0, 0)`}</M>: that gives 2, the smaller of 3 and 2.</>}
      />
    ),
  },
  {
    id: "lu-c4", band: 3,
    statement: <><M>A</M> is 3 by 3 with the pivots 2, 3 and 4, without swaps. Someone adds 5 to the entry in the lower right corner. What&rsquo;s the new determinant?</>,
    hints: [<span key="1">Which steps of the elimination use that entry?</span>, <span key="2">Things are only ever subtracted from it. It&rsquo;s never a multiplier, and never in a pivot row that&rsquo;s used.</span>],
    answer: "54", verify: "54",
    technique: "follow one entry through the elimination",
    solution: (
      <Solve
        idea={<>Follow the changed number through elimination. The lower right entry is never used to clear anything. It isn’t a pivot until the very end, and no multiplier depends on it. All that happens to it is that fixed amounts are subtracted. So a change of 5 arrives at the last pivot as a change of 5.</>}
        steps={[
          { do: <>The first two pivots and all multipliers stay as they are.</>, math: r`d_1 = 2, \qquad d_2 = 3` },
          { do: <>The last pivot grows by 5.</>, math: r`d_3 = 4 + 5 = 9` },
          { do: <>The determinant is the product of the pivots. So the new one is</>, math: r`2 \cdot 3 \cdot 9 = 54` },
        ]}
        check={<>Expand the determinant along the last row instead. The corner entry is multiplied by the determinant of the upper left 2 by 2 corner, and that’s <M>{r`2 \cdot 3 = 6`}</M>. So adding 5 to the entry adds <M>{r`5 \cdot 6 = 30`}</M> to the determinant: <M>{r`24 + 30 = 54`}</M>.</>}
      />
    ),
  },
];
