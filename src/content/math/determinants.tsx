import { Solve } from "@/components/Solve";
import { M } from "@/components/Math";
import { opts } from "@/components/opts";
import type { Problem } from "@/components/Practice";

// Practice set for math-foundations/determinants. Recomputed in scripts/alg_cases/det.py.
const r = String.raw;

export const DETERMINANT_PROBLEMS: Problem[] = [
  {
    id: "dt-a1", band: 1,
    statement: <>What&rsquo;s the determinant of <M>{r`\begin{pmatrix}2&-1\\3&4\end{pmatrix}`}</M>? The matrix moves every point of a drawing with area 5. What&rsquo;s the area afterwards?</>,
    answer: r`11,\ \ 55`, verify: "11, 55",
    solution: (
      <Solve
        idea={<>For a 2 by 2 matrix the determinant is “down the diagonal minus the other diagonal”, <M>{r`ad - bc`}</M>. It has a meaning: it’s the factor by which the matrix changes <strong>every</strong> area. It doesn’t matter which shape you draw.</>}
        steps={[
          { do: <>Multiply down the diagonal, 2 and 4, and subtract the other product.</>, math: r`2 \cdot 4 - (-1) \cdot 3` },
          { do: <>Be careful with the signs. Minus times minus is plus.</>, math: r`8 + 3 = 11` },
          { do: <>Every area becomes 11 times as large. The drawing had area 5.</>, math: r`5 \cdot 11 = 55` },
        ]}
        check={<>The unit square becomes the slanted box with the edges <M>{r`(2, 3)`}</M> and <M>{r`(-1, 4)`}</M>. Its area should be 11. Put it into a rectangle: the box reaches from <M>{r`x = -1`}</M> to <M>{r`x = 2`}</M> and from <M>{r`y = 0`}</M> to <M>{r`y = 7`}</M>, so <M>{r`3 \cdot 7 = 21`}</M>. Cut off the four corner triangles: <M>{r`\tfrac12 \cdot 2 \cdot 3 = 3`}</M> twice and <M>{r`\tfrac12 \cdot 1 \cdot 4 = 2`}</M> twice. <M>{r`21 - 6 - 4 = 11`}</M>.</>}
      />
    ),
  },
  {
    id: "dt-a2", band: 1,
    statement: <>A slanted box has the edges <M>{r`(4, 0, 3)`}</M>, <M>{r`(7, -2, 5)`}</M> and <M>{r`(1, 0, 2)`}</M>. Write them as the columns of a matrix, in this order. What&rsquo;s its determinant, and what&rsquo;s the
      volume of the box?</>,
    answer: r`-10,\ \ 10`, verify: "-10, 10",
    solution: (
      <Solve
        idea={<>The determinant of three edges gives the volume of the slanted box they span. Its sign only says in which order (left-handed or right-handed) you listed the edges, so the volume is the size without the sign. To find a 3 by 3 determinant, expand along the row or column with the most zeros: each entry times the 2 by 2 determinant that’s left when you cross out its row and column. The signs go like a chessboard, starting with plus in the corner.</>}
        steps={[
          { do: <>Write the edges as columns.</>, math: r`\begin{vmatrix}4&7&1\\0&-2&0\\3&5&2\end{vmatrix}` },
          { do: <>The second row has two zeros. Only the <M>{r`-2`}</M> in the middle counts, and the middle place has a plus.</>, math: r`-2 \cdot \begin{vmatrix}4&1\\3&2\end{vmatrix}` },
          { do: <>Work out the 2 by 2 determinant that’s left, and multiply by the <M>{r`-2`}</M>.</>, math: r`4 \cdot 2 - 1 \cdot 3 = 5, \qquad -2 \cdot 5 = -10` },
          { do: <>A volume is never negative. So take the size of the determinant.</>, math: r`|-10| = 10` },
        ]}
        check={<>Expand along the first row instead: <M>{r`4(-2 \cdot 2 - 0) - 7(0 \cdot 2 - 0 \cdot 3) + 1(0 \cdot 5 - (-2) \cdot 3) = -16 - 0 + 6 = -10`}</M>. The same. And if you list two edges the other way round, you get 10. The box hasn’t changed, so its volume can’t depend on that sign.</>}
      />
    ),
  },
  {
    id: "dt-a3", band: 1, many: true,
    statement: <>The columns <M>{r`\mathbf a, \mathbf b, \mathbf c`}</M> have three entries each, and <M>{r`\det(\mathbf a, \mathbf b, \mathbf c) = 6`}</M>. Which of these are 6 as well?</>,
    options: opts(<M>{r`\det(\mathbf b, \mathbf c, \mathbf a)`}</M>, <M>{r`\det(\mathbf c, \mathbf b, \mathbf a)`}</M>, <M>{r`\det(\mathbf a, \mathbf b, 2\mathbf c)`}</M>, <M>{r`\det(\mathbf a, \mathbf b + 4\mathbf a, \mathbf c)`}</M>),
    verify: "A, D",
    solution: (
      <Solve
        idea={<>Three rules tell you what happens to a determinant when you change its columns. <strong>Swapping</strong> two columns turns the sign. <strong>Multiplying</strong> one column by a number multiplies the determinant by it. <strong>Adding</strong> a multiple of one column to another changes nothing, because the box is only sheared and keeps its volume.</>}
        choices={[
          <>Get from <M>{r`(\mathbf a, \mathbf b, \mathbf c)`}</M> to <M>{r`(\mathbf b, \mathbf c, \mathbf a)`}</M> by swaps. First swap <M>{r`\mathbf a`}</M> and <M>{r`\mathbf b`}</M>: <M>{r`(\mathbf b, \mathbf a, \mathbf c)`}</M>. Then swap <M>{r`\mathbf a`}</M> and <M>{r`\mathbf c`}</M>: <M>{r`(\mathbf b, \mathbf c, \mathbf a)`}</M>. Two swaps, so the sign turns twice and 6 stays 6.</>,
          <>One swap, <M>{r`\mathbf a`}</M> with <M>{r`\mathbf c`}</M>, turns the old order into this one. Each swap turns the sign round. So it’s <M>{r`-6`}</M>, not 6.</>,
          <>One edge is twice as long, so the volume doubles: <M>{r`2 \cdot 6 = 12`}</M>.</>,
          <>4 times the first column is added to the second. That’s a shear, and 6 stays 6.</>,
        ]}
        right="A, D"
        check={<>Try it with <M>{r`\mathbf a = (6, 0, 0)`}</M>, <M>{r`\mathbf b = (0, 1, 0)`}</M>, <M>{r`\mathbf c = (0, 0, 1)`}</M>. The box is 6 by 1 by 1. In D the second edge becomes <M>{r`(24, 1, 0)`}</M>: the matrix is still triangular, with 6, 1 and 1 on its diagonal.</>}
      />
    ),
  },
  {
    id: "dt-a4", band: 1,
    statement: <>For columns with three entries, <M>{r`\det(\mathbf a, \mathbf b, \mathbf c) = 2`}</M> and <M>{r`\det(\mathbf a, \mathbf b, \mathbf d) = 5`}</M>. Find <M>{r`\det(\mathbf a, \mathbf b, \mathbf c + \mathbf d)`}</M>, then{" "}
      <M>{r`\det(\mathbf a, \mathbf b, 3\mathbf c - \mathbf d)`}</M>, and then <M>{r`\det(\mathbf d, \mathbf b, \mathbf a)`}</M>.</>,
    answer: r`7,\ \ 1,\ \ -5`, verify: "7, 1, -5",
    solution: (
      <Solve
        idea={<>Hold all columns except one. Then the determinant is <strong>linear</strong> in that one: a sum in the column becomes a sum of determinants, and a factor comes out in front. If the columns only stand in another order, count the swaps.</>}
        steps={[
          { do: <>The first two columns are the same, and the third is a sum. Split it.</>, math: r`\det(\mathbf a, \mathbf b, \mathbf c + \mathbf d) = \det(\mathbf a, \mathbf b, \mathbf c) + \det(\mathbf a, \mathbf b, \mathbf d) = 2 + 5 = 7` },
          { do: <>The same with <M>{r`3\mathbf c - \mathbf d`}</M>. The factors come out.</>, math: r`3 \cdot 2 - 5 = 1` },
          { do: <><M>{r`\det(\mathbf d, \mathbf b, \mathbf a)`}</M> is the known <M>{r`\det(\mathbf a, \mathbf b, \mathbf d)`}</M> with <M>{r`\mathbf a`}</M> and <M>{r`\mathbf d`}</M> swapped. One swap turns the sign.</>, math: r`-5` },
        ]}
        check={<>Make an example: <M>{r`\mathbf a = (1, 0, 0)`}</M>, <M>{r`\mathbf b = (0, 1, 0)`}</M>, <M>{r`\mathbf c = (0, 0, 2)`}</M>, <M>{r`\mathbf d = (0, 0, 5)`}</M>. The determinants are 2 and 5, as wanted. <M>{r`\mathbf c + \mathbf d = (0, 0, 7)`}</M> gives 7, and <M>{r`3\mathbf c - \mathbf d = (0, 0, 1)`}</M> gives 1. The rule works for <strong>one</strong> column at a time only: with two sums at once you’d get four determinants.</>}
      />
    ),
  },
  {
    id: "dt-a5", band: 1, many: true,
    statement: <>Which of these are right?</>,
    options: opts(<M>{r`\begin{vmatrix}2&7&1\\0&3&9\\0&0&5\end{vmatrix} = 30`}</M>, <M>{r`\begin{vmatrix}0&0&2\\0&3&0\\4&0&0\end{vmatrix} = 24`}</M>, <M>{r`\begin{vmatrix}1&2&3\\4&5&6\\2&4&6\end{vmatrix} = 0`}</M>, <M>{r`\begin{vmatrix}2&4\\6&8\end{vmatrix} = 2\begin{vmatrix}1&2\\3&4\end{vmatrix}`}</M>),
    verify: "A, C",
    solution: (
      <Solve
        idea={<>Before you expand, look for a shortcut. A <strong>triangular</strong> matrix: multiply the diagonal. A row that’s a <strong>multiple</strong> of another: the determinant is 0. A <strong>factor</strong> in one row comes out once, so a factor in all rows comes out once for each row.</>}
        choices={[
          <>Only zeros below the diagonal, so <M>{r`2 \cdot 3 \cdot 5 = 30`}</M>.</>,
          <>Swap the first and the third row, and you have a diagonal matrix with 4, 3 and 2, with the product 24. But that was one swap, so the original is <M>{r`-24`}</M>.</>,
          <>The third row <M>{r`(2, 4, 6)`}</M> is 2 times the first. So the three edges lie in one plane, and the box is flat.</>,
          <>The left side is <M>{r`2 \cdot 8 - 4 \cdot 6 = -8`}</M>. The right side is <M>{r`2(1 \cdot 4 - 2 \cdot 3) = -4`}</M>. There’s a 2 in <strong>both</strong> rows, so you’d have to take out <M>{r`2 \cdot 2 = 4`}</M>: <M>{r`4 \cdot (-2) = -8`}</M>.</>,
        ]}
        right="A, C"
        check={<>For B, expand along the first row. Only the 2 in the last place counts, and its sign is plus: <M>{r`2(0 \cdot 0 - 3 \cdot 4) = -24`}</M>. A slanted diagonal gives a minus for size 2 and 3, because it takes one swap. For size 4 it takes two, and the minus is gone.</>}
      />
    ),
  },
  {
    id: "dt-b1", band: 2,
    statement: <>Find the determinant of <M>{r`\begin{pmatrix}0&0&5&1\\1&2&7&9\\0&0&2&3\\3&4&8&5\end{pmatrix}`}</M>.</>,
    answer: "26", verify: "26",
    solution: (
      <Solve
        idea={<>Zeros are worth moving around. If you can bring them together into a block at the lower left, the determinant is just the product of the two blocks on the diagonal. Swapping rows is allowed, and each swap turns the sign.</>}
        steps={[
          { do: <>Rows 1 and 3 begin with two zeros, rows 2 and 4 don’t. Bring rows 2 and 4 to the top. First swap rows 1 and 2, then rows 2 and 4.</>, math: r`\begin{vmatrix}1&2&7&9\\3&4&8&5\\0&0&2&3\\0&0&5&1\end{vmatrix}`, why: <>Two swaps, so the sign turned twice and is as before.</> },
          { do: <>Now there’s a block of zeros at the lower left. Multiply the determinants of the two blocks on the diagonal.</>, math: r`\begin{vmatrix}1&2\\3&4\end{vmatrix} = 4 - 6 = -2, \qquad \begin{vmatrix}2&3\\5&1\end{vmatrix} = 2 - 15 = -13` },
          { do: <>The product is the answer.</>, math: r`(-2) \cdot (-13) = 26`, why: <>The entries 7, 9, 8 and 5 at the upper right play no part.</> },
        ]}
        check={<>Swap the last two rows as well. Then the lower block is <M>{r`\begin{vmatrix}5&1\\2&3\end{vmatrix} = 15 - 2 = 13`}</M>, and there are three swaps, so one minus: <M>{r`-(-2) \cdot 13 = 26`}</M>. The same.</>}
      />
    ),
  },
  {
    id: "dt-b2", band: 2,
    statement: <>For which two values of <M>k</M> are the columns of <M>{r`\begin{pmatrix}1&2&0&1\\2&5&1&3\\0&1&k&2\\1&1&1&k\end{pmatrix}`}</M> dependent? Give the smaller one first.</>,
    answer: r`-1,\ \ 2`, verify: "-1, 2",
    solution: (
      <Solve
        idea={<>Square matrix, dependent columns: that’s the same as determinant 0. So find the determinant with the letter <M>{r`k`}</M> in it. Use row operations to make zeros first, because they don’t change the determinant.</>}
        steps={[
          { do: <>Clear the first column: row 2 minus 2 times row 1, and row 4 minus row 1.</>, math: r`\begin{vmatrix}1&2&0&1\\0&1&1&1\\0&1&k&2\\0&-1&1&k - 1\end{vmatrix}` },
          { do: <>Clear the second column with the row <M>{r`(0, 1, 1, 1)`}</M>: subtract it from row 3, and add it to row 4.</>, math: r`\begin{vmatrix}1&2&0&1\\0&1&1&1\\0&0&k - 1&1\\0&0&2&k\end{vmatrix}` },
          { do: <>The first two pivots are 1, so what counts is the 2 by 2 block at the lower right.</>, math: r`(k - 1)k - 1 \cdot 2 = k^2 - k - 2` },
          { do: <>Set it to 0. Two numbers with the product <M>{r`-2`}</M> and the sum 1 are 2 and <M>{r`-1`}</M>.</>, math: r`(k - 2)(k + 1) = 0 \quad\Rightarrow\quad k = -1 \text{ or } k = 2` },
        ]}
        check={<>Put each value into the last block. For <M>{r`k = 2`}</M> it’s <M>{r`\begin{pmatrix}1&1\\2&2\end{pmatrix}`}</M>, where one row is twice the other. For <M>{r`k = -1`}</M> it’s <M>{r`\begin{pmatrix}-2&1\\2&-1\end{pmatrix}`}</M>, where one row is minus the other. Both are dependent.</>}
      />
    ),
  },
  {
    id: "dt-b3", band: 2,
    statement: <>A triangle has the corners <M>{r`(1, 2)`}</M>, <M>{r`(5, 3)`}</M> and <M>{r`(3, 8)`}</M>. What&rsquo;s its area? And what&rsquo;s the area after moving every point with{" "}
      <M>{r`\begin{pmatrix}0&2\\1&3\end{pmatrix}`}</M>?</>,
    answer: r`11,\ \ 22`, verify: "11, 22",
    solution: (
      <Solve
        idea={<>Two sides of a triangle that start at the same corner span a slanted box (a parallelogram), and the triangle is half of it. The area of the box is the determinant of the two sides. And if a matrix moves the points, every area is multiplied by the size of its determinant.</>}
        steps={[
          { do: <>Subtract the first corner from the other two. That gives the two sides.</>, math: r`(5, 3) - (1, 2) = (4, 1), \qquad (3, 8) - (1, 2) = (2, 6)` },
          { do: <>The determinant of the two arrows is the area of the parallelogram they span.</>, math: r`\begin{vmatrix}4&2\\1&6\end{vmatrix} = 24 - 2 = 22` },
          { do: <>The triangle is half of that parallelogram.</>, math: r`\frac{22}{2} = 11` },
          { do: <>The matrix has the determinant <M>{r`0 \cdot 3 - 2 \cdot 1 = -2`}</M>. Its size is 2, so areas double.</>, math: r`2 \cdot 11 = 22`, why: <>The minus means that the triangle is turned over, like a sheet of paper. Its area doesn’t mind.</> },
        ]}
        check={<>Put a rectangle round the triangle: from <M>{r`x = 1`}</M> to 5 and from <M>{r`y = 2`}</M> to 8, so <M>{r`4 \cdot 6 = 24`}</M>. Cut off the three corners: <M>{r`\tfrac12 \cdot 4 \cdot 1 = 2`}</M>, <M>{r`\tfrac12 \cdot 2 \cdot 5 = 5`}</M> and <M>{r`\tfrac12 \cdot 2 \cdot 6 = 6`}</M>. <M>{r`24 - 2 - 5 - 6 = 11`}</M>.</>}
      />
    ),
  },
  {
    id: "dt-b4", band: 2, many: true,
    statement: <><M>A</M> and <M>B</M> are 3 by 3 matrices, and both have an inverse. Which are always true?</>,
    options: opts(<M>{r`\det(-A) = \det A`}</M>, <M>{r`\det(A + B) = \det A + \det B`}</M>, <M>{r`\det(A^{-1}BA) = \det B`}</M>, <>If all entries of <M>A</M> are whole numbers and <M>{r`\det A = -1`}</M>, then all entries of <M>{r`A^{-1}`}</M> are whole numbers.</>),
    verify: "C, D",
    solution: (
      <Solve
        idea={<>The determinant is friendly to <strong>products</strong>: <M>{r`\det(XY) = \det X \cdot \det Y`}</M>. It isn’t friendly to sums. And a factor in front of the whole matrix comes out once for <strong>each</strong> row. For an inverse, <M>{r`\det A^{-1} = \tfrac{1}{\det A}`}</M>.</>}
        choices={[
          <><M>{r`-A`}</M> has a minus in each of its three rows, so <M>{r`\det(-A) = (-1)^3\det A = -\det A`}</M>. It would only be right if <M>{r`\det A`}</M> were 0.</>,
          <>Take <M>{r`A = B = I`}</M>. Then <M>{r`\det(2I) = 2 \cdot 2 \cdot 2 = 8`}</M>, but <M>{r`\det I + \det I = 2`}</M>.</>,
          <>Use the product rule: <M>{r`\tfrac{1}{\det A} \cdot \det B \cdot \det A`}</M>. These are plain numbers, so <M>{r`\det A`}</M> cancels and <M>{r`\det B`}</M> is left.</>,
          <><M>{r`A^{-1}`}</M> is the adjugate divided by <M>{r`\det A`}</M>. The adjugate is made of products and sums of whole numbers, so it has whole numbers. Dividing by <M>{r`-1`}</M> only turns the signs.</>,
        ]}
        right="C, D"
        check={<>Test D on a small one: <M>{r`\begin{pmatrix}1&2\\1&1\end{pmatrix}`}</M> has determinant <M>{r`-1`}</M>, and its inverse is <M>{r`\begin{pmatrix}-1&2\\1&-1\end{pmatrix}`}</M>. Whole numbers, as promised. And A would be right for 4 by 4 matrices, because <M>{r`(-1)^4 = 1`}</M>.</>}
      />
    ),
  },
  {
    id: "dt-b5", band: 2,
    statement: <><M>{r`A = \begin{pmatrix}1&2&0\\3&1&4\\2&5&1\end{pmatrix}`}</M>. Find the entry of <M>{r`A^{-1}`}</M> in row 2 and column 3, and find <M>{r`\det(\operatorname{adj}A)`}</M>.</>,
    answer: r`\tfrac49,\ \ 81`, verify: "4/9, 81",
    solution: (
      <Solve
        idea={<><M>{r`A^{-1} = \tfrac{1}{\det A}\operatorname{adj}A`}</M>. The adjugate holds the cofactors, but <strong>transposed</strong>. So for the entry in row 2, column 3 of the inverse, you cross out row 3 and column 2 of <M>{r`A`}</M>, not the other way round. And since <M>{r`A \cdot \operatorname{adj}A = \det A \cdot I`}</M>, the determinant of the adjugate is a power of <M>{r`\det A`}</M>.</>}
        steps={[
          { do: <>Find <M>{r`\det A`}</M> along the first row, which has a 0.</>, math: r`1(1 \cdot 1 - 4 \cdot 5) - 2(3 \cdot 1 - 4 \cdot 2) = -19 + 10 = -9` },
          { do: <>Cross out row 3 and column 2 of <M>{r`A`}</M>.</>, math: r`\begin{vmatrix}1&0\\3&4\end{vmatrix} = 4` },
          { do: <>The chessboard sign for row 3, column 2 is minus, since <M>{r`3 + 2`}</M> is odd. So the cofactor is <M>{r`-4`}</M>. Divide by <M>{r`\det A`}</M>.</>, math: r`\frac{-4}{-9} = \frac49` },
          { do: <>For the adjugate, take the determinant of <M>{r`A \cdot \operatorname{adj}A = -9I`}</M> on both sides. On the right there are three factors.</>, math: r`-9 \cdot \det(\operatorname{adj}A) = (-9)^3 \quad\Rightarrow\quad \det(\operatorname{adj}A) = (-9)^2 = 81` },
        ]}
        check={<>The third column of the inverse is <M>{r`-\tfrac19(8, -4, -5)`}</M>. The first row of <M>{r`A`}</M>, <M>{r`(1, 2, 0)`}</M>, times it must be 0: <M>{r`8 - 8 + 0 = 0`}</M>. If you got <M>{r`\tfrac19`}</M>, you crossed out row 2 and column 3.</>}
      />
    ),
  },
  {
    id: "dt-b6", band: 2, many: true,
    statement: <><M>M</M> is 4 by 4, with <M>x</M> on the diagonal and 1 everywhere else. Which are true?</>,
    options: opts(<>For <M>{r`x = 0`}</M> it has no inverse.</>, <>For <M>{r`x = -3`}</M> its columns are dependent.</>, <>For <M>{r`x = 2`}</M> its determinant is 5.</>, <>For <M>{r`x = 1`}</M> its rank is 1.</>),
    verify: "B, C, D",
    solution: (
      <Solve
        idea={<>Add all columns to the first one. Then every entry of the first column is the row sum, <M>{r`x + 3`}</M>, and you can take it out. That’s the trick for matrices with the same number everywhere except on the diagonal.</>}
        steps={[
          { do: <>Each row holds one <M>{r`x`}</M> and three 1s, so the first column becomes <M>{r`x + 3`}</M> everywhere. Take it out.</>, math: r`\det M = (x + 3) \cdot \begin{vmatrix}1&1&1&1\\1&x&1&1\\1&1&x&1\\1&1&1&x\end{vmatrix}` },
          { do: <>Subtract the first row from the others. What’s left is triangular.</>, math: r`\begin{vmatrix}1&1&1&1\\0&x - 1&0&0\\0&0&x - 1&0\\0&0&0&x - 1\end{vmatrix} = (x - 1)^3` },
          { do: <>Multiply what was taken out by the determinant of the triangular rest.</>, math: r`\det M = (x + 3)(x - 1)^3` },
        ]}
        choices={[
          <>For <M>{r`x = 0`}</M> the determinant is <M>{r`3 \cdot (-1)^3 = -3`}</M>. That isn’t 0, so there is an inverse. Zeros on the diagonal don’t make a determinant 0.</>,
          <>For <M>{r`x = -3`}</M> the first bracket is 0, so the columns are dependent.</>,
          <>Put <M>{r`x = 2`}</M> into <M>{r`(x + 3)(x - 1)^3`}</M>. That gives <M>{r`5 \cdot 1^3 = 5`}</M>.</>,
          <>For <M>{r`x = 1`}</M> all four rows are <M>{r`(1, 1, 1, 1)`}</M>. Only one independent row, so rank 1.</>,
        ]}
        right="B, C, D"
        check={<>See B without the formula: for <M>{r`x = -3`}</M> each row adds up to <M>{r`-3 + 1 + 1 + 1 = 0`}</M>. That says that the four columns add up to the zero column, and this is a dependence.</>}
      />
    ),
  },
  {
    id: "dt-b7", band: 2, many: true,
    statement: <>Which of these are 0, whatever <M>a</M>, <M>b</M> and <M>c</M> are?</>,
    options: opts(<M>{r`\begin{vmatrix}1&a&a^2\\1&b&b^2\\1&c&c^2\end{vmatrix}`}</M>, <M>{r`\begin{vmatrix}0&a&b\\-a&0&c\\-b&-c&0\end{vmatrix}`}</M>, <M>{r`\begin{vmatrix}1&a&b+c\\1&b&c+a\\1&c&a+b\end{vmatrix}`}</M>, <M>{r`\begin{vmatrix}0&a\\-a&0\end{vmatrix}`}</M>),
    verify: "B, C",
    solution: (
      <Solve
        idea={<>A determinant with letters can be 0 for a hidden reason. Look for two of them. Two columns that become multiples of each other after a column operation. Or a <strong>skew-symmetric</strong> matrix (<M>{r`A^\top = -A`}</M>) of <strong>odd</strong> size: then <M>{r`\det A = \det A^\top = \det(-A) = -\det A`}</M>, and only 0 equals its own negative.</>}
        choices={[
          <>Put in 0, 1 and 2 for <M>{r`a`}</M>, <M>{r`b`}</M>, <M>{r`c`}</M>: <M>{r`\begin{vmatrix}1&0&0\\1&1&1\\1&2&4\end{vmatrix} = 1(4 - 2) = 2`}</M>. Not 0. In general it’s <M>{r`(b - a)(c - a)(c - b)`}</M>.</>,
          <>Mirror it along the diagonal and every sign turns, so it’s skew-symmetric. Its size, 3, is odd. So it’s 0.</>,
          <>Add the second column to the third. Then the third column is <M>{r`a + b + c`}</M> in every row, and that’s a multiple of the first column of ones.</>,
          <>It’s <M>{r`0 \cdot 0 - a \cdot (-a) = a^2`}</M>. Skew-symmetric as well, but the size is even, so the argument doesn’t work. For <M>{r`a = 1`}</M> it’s 1.</>,
        ]}
        right="B, C"
        check={<>Expand B along the first row: <M>{r`0 - a(-a \cdot 0 - c \cdot (-b)) + b(-a \cdot (-c) - 0) = -abc + abc = 0`}</M>. And C with 1, 2, 3: the rows are <M>{r`(1, 1, 5)`}</M>, <M>{r`(1, 2, 4)`}</M>, <M>{r`(1, 3, 3)`}</M>, and the first plus the third is <M>{r`(2, 4, 8)`}</M>, twice the second. Dependent.</>}
      />
    ),
  },
  {
    id: "dt-b8", band: 2,
    statement: <>The <M>{r`n \times n`}</M> matrix <M>{r`A_n`}</M> has 3 on the diagonal, 1 directly above the diagonal, 2 directly below it, and 0 elsewhere. Find its determinant for <M>{r`n = 2`}</M>, <M>{r`n = 3`}</M> and{" "}
      <M>{r`n = 6`}</M>.</>,
    answer: r`7,\ \ 15,\ \ 127`, verify: "7, 15, 127",
    solution: (
      <Solve
        idea={<>Only three diagonals have entries. Expand along the last row, and each determinant is built from the two smaller ones before it: <M>{r`D_n = a D_{n - 1} - bc \, D_{n - 2}`}</M>. Here <M>{r`a`}</M> is on the diagonal, and <M>{r`b`}</M> and <M>{r`c`}</M> stand next to it. So start small and climb.</>}
        steps={[
          { do: <>Put in <M>{r`a = 3`}</M> and <M>{r`bc = 1 \cdot 2 = 2`}</M>.</>, math: r`D_n = 3D_{n - 1} - 2D_{n - 2}` },
          { do: <>The two starts are the 1 by 1 and the 2 by 2 determinant.</>, math: r`D_1 = 3, \qquad D_2 = 3 \cdot 3 - 1 \cdot 2 = 7` },
          { do: <>Climb, one size at a time.</>, math: r`\begin{gathered}D_3 = 3 \cdot 7 - 2 \cdot 3 = 15\\ D_4 = 3 \cdot 15 - 2 \cdot 7 = 31\\ D_5 = 3 \cdot 31 - 2 \cdot 15 = 63\\ D_6 = 3 \cdot 63 - 2 \cdot 31 = 127\end{gathered}` },
        ]}
        check={<>Look at the numbers 3, 7, 15, 31, 63, 127. Each is one less than a power of 2, so <M>{r`D_n = 2^{n + 1} - 1`}</M>. For <M>{r`n = 6`}</M> that’s <M>{r`128 - 1 = 127`}</M>.</>}
      />
    ),
  },
  {
    id: "dt-c1", band: 3,
    statement: <>Write the numbers 1 to 9 row by row into a 3 by 3 grid, and change the 9 to a 10. What&rsquo;s the determinant? Now do the same with 1 to 16 in a 4 by 4 grid, and change the 16 to a 17. What&rsquo;s the determinant now?</>,
    hints: [<span key="1">What was the determinant before the change? Compare the differences between neighbouring rows.</span>, <span key="2">Only one entry grows by 1. If you expand along its row, what does that add?</span>],
    answer: r`-3,\ \ 0`, verify: "-3, 0",
    technique: "changing one entry adds that change times its cofactor",
    solution: (
      <Solve
        idea={<>Don’t work out the 4 by 4 determinant with the big numbers. Look at two facts. In the untouched grid each row is the one above plus a constant, and that makes the rows dependent, so the determinant is 0. And the determinant is linear in the corner entry: raise it by 1, and you add exactly its cofactor.</>}
        steps={[
          { do: <>In the untouched 3 by 3 grid, the differences between the rows are equal.</>, math: r`(4, 5, 6) - (1, 2, 3) = (3, 3, 3), \qquad (7, 8, 9) - (4, 5, 6) = (3, 3, 3)`, why: <>Equal differences mean that the rows are dependent. The determinant is 0. In the 4 by 4 grid the same happens, with <M>{r`(4, 4, 4, 4)`}</M>.</> },
          { do: <>Raise the 9 to 10. The determinant grows by the cofactor of the corner: cross out its row and column. Its sign is plus.</>, math: r`\begin{vmatrix}1&2\\4&5\end{vmatrix} = 5 - 8 = -3, \qquad 0 + (-3) = -3` },
          { do: <>In the 4 by 4 grid, the cofactor of the corner is this one.</>, math: r`\begin{vmatrix}1&2&3\\5&6&7\\9&10&11\end{vmatrix}` },
          { do: <>Its rows have equal differences too, <M>{r`(4, 4, 4)`}</M> both times. So it’s 0, and the determinant stays 0.</>, math: r`0 + 0 = 0` },
        ]}
        check={<>Work out the small one directly: <M>{r`1(5 \cdot 10 - 6 \cdot 8) - 2(4 \cdot 10 - 6 \cdot 7) + 3(4 \cdot 8 - 5 \cdot 7) = 2 + 4 - 9 = -3`}</M>.</>}
      />
    ),
  },
  {
    id: "dt-c2", band: 3,
    statement: <><M>A</M> and <M>B</M> are 4 by 4, with <M>{r`\det A = 2`}</M>, <M>{r`\det B = -3`}</M> and <M>{r`\det(A + B) = 12`}</M>. Find <M>{r`\det(A^{-1} + B^{-1})`}</M> and <M>{r`\det(AB^{-1} + I)`}</M>.</>,
    hints: [<span key="1">There&rsquo;s no rule for the determinant of a sum. So turn each sum into a product.</span>, <span key="2">What do you get when you multiply out <M>{r`A^{-1}(A + B)B^{-1}`}</M>?</span>],
    answer: r`-2,\ \ -4`, verify: "-2, -4",
    technique: "factor the sum, and then take determinants",
    solution: (
      <Solve
        idea={<>There’s no rule for the determinant of a sum. But you may be able to turn the sum into a <strong>product</strong> that contains <M>{r`A + B`}</M>, because that determinant is given. Think of fractions: <M>{r`\tfrac1a + \tfrac1b = \tfrac{a + b}{ab}`}</M>. For matrices it works too, if you keep the order.</>}
        steps={[
          { do: <>Multiply <M>{r`A + B`}</M> by <M>{r`A^{-1}`}</M> from the left and by <M>{r`B^{-1}`}</M> from the right.</>, math: r`A^{-1}(A + B)B^{-1} = A^{-1}AB^{-1} + A^{-1}BB^{-1} = B^{-1} + A^{-1}` },
          { do: <>So the first determinant is a product of three known ones.</>, math: r`\frac{1}{\det A} \cdot \det(A + B) \cdot \frac{1}{\det B} = \frac12 \cdot 12 \cdot \left(-\frac13\right) = -2` },
          { do: <>In the second expression, write <M>{r`I`}</M> as <M>{r`BB^{-1}`}</M> and take <M>{r`B^{-1}`}</M> out on the right.</>, math: r`AB^{-1} + BB^{-1} = (A + B)B^{-1}` },
          { do: <>Again it’s a product, so multiply the determinants.</>, math: r`12 \cdot \left(-\frac13\right) = -4` },
        ]}
        check={<>Try the first identity with plain numbers, <M>{r`a = 2`}</M> and <M>{r`b = -3`}</M>: <M>{r`\tfrac12 - \tfrac13 = \tfrac16`}</M>, and <M>{r`\tfrac{a + b}{ab} = \tfrac{-1}{-6} = \tfrac16`}</M>. And compare the two results: the second is the first times <M>{r`\det A = 2`}</M>, because <M>{r`AB^{-1} + I = A(B^{-1} + A^{-1})`}</M>. Indeed <M>{r`2 \cdot (-2) = -4`}</M>.</>}
      />
    ),
  },
  {
    id: "dt-c3", band: 3,
    statement: <>All entries of a matrix are 1 or −1. What&rsquo;s the largest determinant it can have if it&rsquo;s 3 by 3? And what&rsquo;s the largest number that divides the determinant of <em>every</em> 5 by 5 matrix of this kind?</>,
    hints: [<span key="1">There are 512 such 3 by 3 matrices, and you don&rsquo;t want to try them. Which slides leave only 0, 2 and −2 below the first row?</span>, <span key="2">Add or subtract the first row. Then take a 2 out of every other row.</span>],
    answer: r`4,\ \ 16`, verify: "4, 16",
    technique: "make zeros, and see which factor comes out",
    solution: (
      <Solve
        idea={<>You can’t try all matrices: there are <M>{r`2^9 = 512`}</M> of size 3 and over 33 million of size 5. Look for a factor that must be in every such determinant. Adding or subtracting the first row turns every other entry into 0, 2 or <M>{r`-2`}</M>, and then a 2 comes out of each of those rows.</>}
        steps={[
          { do: <>Take any row below the first. If its first entry equals that of row 1, subtract row 1, otherwise add it. The first entry becomes 0, and the others are now 0, 2 or <M>{r`-2`}</M>.</>, math: r`1 - 1 = 0, \qquad 1 + 1 = 2, \qquad -1 - 1 = -2` },
          { do: <>So you can take a 2 out of each of these <M>{r`n - 1`}</M> rows, and what’s left has whole numbers. The determinant is a multiple of</>, math: r`2^{n - 1}` },
          { do: <>For 3 by 3 that’s a multiple of 4. The expansion has 6 products, and each is 1 or <M>{r`-1`}</M>. So it’s at most 6.</>, math: r`\text{multiple of 4, at most 6} \quad\Rightarrow\quad \text{at most } 4` },
          { do: <>It’s reached. Subtract the first row from the others.</>, math: r`\begin{vmatrix}1&1&1\\1&-1&1\\1&1&-1\end{vmatrix} = \begin{vmatrix}1&1&1\\0&-2&0\\0&0&-2\end{vmatrix} = 4` },
          { do: <>For 5 by 5 every determinant is a multiple of <M>{r`2^4 = 16`}</M>. The same pattern gives exactly <M>{r`(-2)^4 = 16`}</M>, so no larger number divides them all.</>, math: r`16` },
        ]}
        check={<>Test the rule on 2 by 2, where it promises multiples of 2. <M>{r`ad - bc`}</M> with entries 1 and <M>{r`-1`}</M> is a difference of two numbers that are 1 or <M>{r`-1`}</M>. So it’s <M>{r`-2`}</M>, 0 or 2. All of them are even.</>}
      />
    ),
  },
  {
    id: "dt-c4", band: 3,
    statement: <>The corners of a triangle lie on the curve <M>{r`y = x^2`}</M>, at <M>{r`x = 101`}</M>, <M>{r`x = 104`}</M> and <M>{r`x = 110`}</M>. What&rsquo;s its area? And if they have the same three values of <M>x</M>, but lie on{" "}
      <M>{r`y = 2x^2 + 5x + 7`}</M>?</>,
    hints: [<span key="1">You don&rsquo;t need the square of 101. Write the area as half of a 3 by 3 determinant.</span>, <span key="2">The rows are <M>{r`(1, x, x^2)`}</M>. For the second curve, which column moves turn <M>{r`2x^2 + 5x + 7`}</M> back into <M>{r`x^2`}</M>?</span>],
    answer: r`81,\ \ 162`, verify: "81, 162",
    technique: "rows of 1, x, x²: only the differences matter",
    solution: (
      <Solve
        idea={<>The area of a triangle is half of a determinant with the rows <M>{r`(1, x, y)`}</M>. On the curve <M>{r`y = x^2`}</M> the rows are <M>{r`(1, x, x^2)`}</M>, and that’s the determinant that equals the <strong>product of the differences</strong>. So the large numbers 101, 104 and 110 don’t matter, only the gaps between them.</>}
        steps={[
          { do: <>Write the area as a determinant.</>, math: r`\frac12 \begin{vmatrix}1&101&101^2\\1&104&104^2\\1&110&110^2\end{vmatrix}` },
          { do: <>Use the product of the differences.</>, math: r`\frac12(104 - 101)(110 - 101)(110 - 104) = \frac12 \cdot 3 \cdot 9 \cdot 6 = 81` },
          { do: <>On the second curve the last column holds <M>{r`2x^2 + 5x + 7`}</M>. Subtract 5 times the column of <M>{r`x`}</M> and 7 times the column of ones. That changes nothing in the determinant, and only <M>{r`2x^2`}</M> is left.</> },
          { do: <>The factor 2 comes out of that column.</>, math: r`2 \cdot 81 = 162` },
        ]}
        check={<>The long way for the first curve. The sides from the first corner are <M>{r`(3,\ 104^2 - 101^2) = (3, 615)`}</M> and <M>{r`(9,\ 110^2 - 101^2) = (9, 1899)`}</M>. Half the determinant is <M>{r`\tfrac12(3 \cdot 1899 - 9 \cdot 615) = \tfrac12(5697 - 5535) = \tfrac12 \cdot 162 = 81`}</M>.</>}
      />
    ),
  },
];
