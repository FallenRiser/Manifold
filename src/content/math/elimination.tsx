import { Solve } from "@/components/Solve";
import { M } from "@/components/Math";
import { opts } from "@/components/opts";
import type { Problem } from "@/components/Practice";

// Practice set for math-foundations/gaussian-elimination. Recomputed in scripts/alg_cases/elim.py.
const r = String.raw;

export const ELIMINATION_PROBLEMS: Problem[] = [
  {
    id: "ge-a1", band: 1,
    statement: <>Solve <M>{r`x + 3y = 10`}</M> and <M>{r`2x - y = -1`}</M> by elimination.</>,
    answer: r`1,\ \ 3`, verify: "1, 3",
    solution: (
      <Solve
        idea={<>Two equations with two unknowns. <strong>Elimination</strong> subtracts a multiple of one equation from the other, so that one unknown disappears. You may do that because both sides stay equal. What’s left has one unknown, and you can solve it. Then you go back for the other.</>}
        steps={[
          { do: <>Number the equations, so that you can say what you do with which.</>, math: r`\begin{cases}x + 3y = 10 & \quad(1)\\ 2x - y = -1 & \quad(2)\end{cases}` },
          { do: <>In (2) there are <M>{r`2x`}</M>, in (1) there’s one <M>{r`x`}</M>. So subtract 2 times (1) from (2). Two times (1) is <M>{r`2x + 6y = 20`}</M>.</>, math: r`(2x - y) - (2x + 6y) = -1 - 20` },
          { do: <>The <M>{r`2x`}</M> cancels, and only <M>{r`y`}</M> is left. Divide by <M>{r`-7`}</M>.</>, math: r`-7y = -21 \quad\Rightarrow\quad y = 3` },
          { do: <>Put <M>{r`y = 3`}</M> back into (1).</>, math: r`x + 9 = 10 \quad\Rightarrow\quad x = 1` },
        ]}
        check={<>We used (1) for the last step, so test (2): <M>{r`2 \cdot 1 - 3 = -1`}</M>. It holds. In a picture, the two equations are two straight lines, and <M>{r`(1, 3)`}</M> is the point where they cross.</>}
      />
    ),
  },
  {
    id: "ge-a2", band: 1, many: true,
    statement: <>Which moves on the rows of a system never change its solutions?</>,
    options: opts(<>swapping two rows</>, <>adding 3 times one row to another</>, <>multiplying a row by 0</>, <>multiplying a row by −2</>),
    verify: "A, B, D",
    solution: (
      <Solve
        idea={<>A move is safe if it can be <strong>undone</strong>. Then the old system follows from the new one and the new one from the old, so both have exactly the same solutions. If a move can’t be undone, some information has been lost.</>}
        choices={[
          <>The order in which you write equations doesn’t matter. Swap again, and you’re back.</>,
          <>If you can add 3 times row 1 to row 2, you can also subtract it again. This is the main move of elimination.</>,
          <>Every equation becomes <M>{r`0 = 0`}</M>, which says nothing. You can’t get the old one back, because <M>{r`0 \cdot`}</M> anything is 0. The new system usually has more solutions.</>,
          <>Divide by <M>{r`-2`}</M>, and you’re back. Every number except 0 works.</>,
        ]}
        right="A, B, D"
        check={<>Try C on a tiny system. <M>{r`x = 2`}</M>, <M>{r`y = 5`}</M> has one solution. Multiply the second row by 0, and what’s left is <M>{r`x = 2`}</M> with <M>{r`0 = 0`}</M>. Now <M>{r`y`}</M> can be anything, so there are infinitely many solutions.</>}
      />
    ),
  },
  {
    id: "ge-a3", band: 1,
    statement: <>The rows are <M>{r`(2, 1, -1)`}</M> and <M>{r`(6, 5, 1)`}</M>. How many times do you subtract the first from the second to clear its first entry, and what are the other two entries of the new row?</>,
    answer: r`3,\ \ 2,\ \ 4`, verify: "3, 2, 4",
    solution: (
      <Solve
        idea={<>The <strong>pivot</strong> is the entry you use to clear the ones below it. The multiplier tells you how many times the pivot row fits into the entry you want to get rid of. So divide that entry by the pivot. Then subtract that many times the <strong>whole</strong> pivot row, not only its first entry.</>}
        steps={[
          { do: <>The entry to clear is 6 and the pivot is 2.</>, math: r`\frac62 = 3` },
          { do: <>Multiply the first row by 3.</>, math: r`3 \cdot (2, 1, -1) = (6, 3, -3)` },
          { do: <>Subtract it from the second row, entry by entry. Be careful with the last one: minus a minus is plus.</>, math: r`(6, 5, 1) - (6, 3, -3) = (0, 2, 4)` },
        ]}
        check={<>Go backwards: the new row plus 3 times the first is <M>{r`(0, 2, 4) + (6, 3, -3) = (6, 5, 1)`}</M>, the old second row. The usual mistake is to divide the wrong way round. With <M>{r`\tfrac26`}</M> the first entry wouldn’t become 0.</>}
      />
    ),
  },
  {
    id: "ge-a4", band: 1,
    statement: <>How many pivots does <M>{r`\begin{pmatrix}1&2&0&1&4\\0&0&3&1&0\\0&0&0&0&2\end{pmatrix}`}</M> have, and how many free unknowns does <M>{r`A\mathbf x = \mathbf 0`}</M> have?</>,
    answer: r`3,\ \ 2`, verify: "3, 2",
    solution: (
      <Solve
        idea={<>In echelon form, every row starts further right than the one above it, like a staircase. The first entry of a row that isn’t 0 is its <strong>pivot</strong>. A column with a pivot belongs to an unknown that’s fixed by the others. A column without one belongs to a <strong>free</strong> unknown, which you may choose.</>}
        steps={[
          { do: <>Find the first entry of each row that isn’t 0.</>, math: r`\text{row 1: the 1 in column 1}, \quad \text{row 2: the 3 in column 3}, \quad \text{row 3: the 2 in column 5}` },
          { do: <>Count these first entries. Each is a pivot.</>, math: r`3 \text{ pivots, in columns } 1, 3, 5` },
          { do: <>There are 5 columns. The ones without a pivot are columns 2 and 4.</>, math: r`5 - 3 = 2 \text{ free unknowns}` },
        ]}
        check={<>Read the last row as an equation: <M>{r`2x_5 = 0`}</M>, so <M>{r`x_5`}</M> is fixed. The second says <M>{r`3x_3 + x_4 = 0`}</M>: choose <M>{r`x_4`}</M>, and <M>{r`x_3`}</M> follows. The first says <M>{r`x_1 + 2x_2 + x_4 + 4x_5 = 0`}</M>: choose <M>{r`x_2`}</M> as well, and <M>{r`x_1`}</M> follows. You really choose two numbers.</>}
      />
    ),
  },
  {
    id: "ge-a5", band: 1, many: true,
    statement: <>Which matrices are in <em>reduced</em> echelon form?</>,
    options: opts(<M>{r`\begin{pmatrix}1&0&2\\0&1&3\end{pmatrix}`}</M>, <M>{r`\begin{pmatrix}1&2&0\\0&0&1\end{pmatrix}`}</M>, <M>{r`\begin{pmatrix}1&1&0\\0&1&0\end{pmatrix}`}</M>, <M>{r`\begin{pmatrix}0&1&0\\1&0&0\end{pmatrix}`}</M>),
    verify: "A, B",
    solution: (
      <Solve
        idea={<><strong>Echelon form</strong> means the staircase: each pivot is further right than the one above it. <strong>Reduced</strong> echelon form asks for two more things: every pivot is 1, and it’s the only number in its column that isn’t 0. Then you can read the solution off directly. Columns without a pivot may hold anything.</>}
        choices={[
          <>The pivots are in columns 1 and 2. Both are 1, and each is alone in its column. The 2 and the 3 are in column 3, which has no pivot.</>,
          <>The pivots are in columns 1 and 3. Column 3 has only its 1. The 2 is in column 2, which has no pivot, so it may stay.</>,
          <>The second pivot is the 1 in row 2, column 2. Above it there’s another 1. Subtract row 2 from row 1, and it’s reduced.</>,
          <>The pivot of row 1 is in column 2, and that of row 2 in column 1. The stairs go the wrong way. Swap the rows first.</>,
        ]}
        right="A, B"
        check={<>Read A as a system: <M>{r`x + 2z = 0`}</M> and <M>{r`y + 3z = 0`}</M>. You see at once that <M>{r`x = -2z`}</M> and <M>{r`y = -3z`}</M>. In C you’d first have to put <M>{r`y`}</M> into the first equation. That’s the step that reducing saves you.</>}
      />
    ),
  },
  {
    id: "ge-b1", band: 2,
    statement: <>Solve <M>{r`y + 2z = 7`}</M>, <M>{r`x - y = 3`}</M>, <M>{r`2x + z = 8`}</M>.</>,
    answer: r`(2, -1, 4)`, verify: "2, -1, 4",
    solution: (
      <Solve
        idea={<>Elimination needs an <M>{r`x`}</M> in the first row, to clear the others with. The first equation here has none, so start with the second. After that it’s the same routine: clear <M>{r`x`}</M>, clear <M>{r`y`}</M>, read off <M>{r`z`}</M>, and work backwards.</>}
        steps={[
          { do: <>Write the equation with the simplest <M>{r`x`}</M> first.</>, math: r`\begin{cases}x - y = 3 & \quad(1)\\ y + 2z = 7 & \quad(2)\\ 2x + z = 8 & \quad(3)\end{cases}` },
          { do: <>Clear the <M>{r`x`}</M> in (3): subtract 2 times (1).</>, math: r`(2x + z) - (2x - 2y) = 8 - 6 \quad\Rightarrow\quad 2y + z = 2 \quad (4)` },
          { do: <>Clear the <M>{r`y`}</M> in (4): subtract 2 times (2).</>, math: r`(2y + z) - (2y + 4z) = 2 - 14 \quad\Rightarrow\quad -3z = -12` },
          { do: <>The last equation has only <M>{r`z`}</M> left, so you can read it off.</>, math: r`z = 4` },
          { do: <>Go back to (2). With <M>{r`z = 4`}</M>, <M>{r`2z`}</M> is 8, and <M>{r`y`}</M> follows.</>, math: r`y + 8 = 7 \quad\Rightarrow\quad y = -1` },
          { do: <>Go back to (1). With <M>{r`y = -1`}</M>, <M>{r`x`}</M> follows.</>, math: r`x + 1 = 3 \quad\Rightarrow\quad x = 2` },
        ]}
        check={<>Test the three original equations: <M>{r`-1 + 2 \cdot 4 = 7`}</M>, <M>{r`2 - (-1) = 3`}</M> and <M>{r`2 \cdot 2 + 4 = 8`}</M>. All three hold.</>}
      />
    ),
  },
  {
    id: "ge-b2", band: 2,
    statement: <>Eliminating <M>{r`\begin{pmatrix}1&2&1\\2&k&3\\1&1&5\end{pmatrix}`}</M> needs a row swap for only one value of <M>k</M>. Which one? How many pivots do you get in that case?</>,
    answer: r`4,\ \ 3`, verify: "4, 3",
    solution: (
      <Solve
        idea={<>You need a row swap when a 0 stands in the place of the pivot. So do the first round of elimination with the letter <M>{r`k`}</M> in it, and look at which <M>{r`k`}</M> puts a 0 into the second pivot place.</>}
        steps={[
          { do: <>Clear the first column. Row 2 minus 2 times row 1, and row 3 minus row 1.</>, math: r`\begin{pmatrix}1&2&1\\0&k - 4&1\\0&-1&4\end{pmatrix}` },
          { do: <>The second pivot place holds <M>{r`k - 4`}</M>. It’s 0 for one value.</>, math: r`k = 4` },
          { do: <>With <M>{r`k = 4`}</M> the second row is <M>{r`(0, 0, 1)`}</M>. The row below it has a <M>{r`-1`}</M> in that column, so swap the two.</>, math: r`\begin{pmatrix}1&2&1\\0&-1&4\\0&0&1\end{pmatrix}` },
          { do: <>That’s already a staircase. Count the pivots: 1, <M>{r`-1`}</M> and 1.</>, math: r`3 \text{ pivots}` },
        ]}
        check={<>The determinant tells you whether three pivots are believable. For <M>{r`k = 4`}</M> it’s <M>{r`1(20 - 3) - 2(10 - 3) + 1(2 - 4) = 17 - 14 - 2 = 1`}</M>. It isn’t 0, so there must be three. A 0 in the pivot place isn’t the end, as long as something below it isn’t 0.</>}
      />
    ),
  },
  {
    id: "ge-b3", band: 2,
    statement: <>Find the inverse of <M>{r`\begin{pmatrix}1&2&0\\0&1&3\\0&0&1\end{pmatrix}`}</M>. What are its three entries above the diagonal: first row column 2, first row column 3, second row column 3?</>,
    answer: r`-2,\ \ 6,\ \ -3`, verify: "-2, 6, -3",
    solution: (
      <Solve
        idea={<>To invert a matrix, write <M>{r`I`}</M> next to it and do row operations until the left side has become <M>{r`I`}</M>. The same operations have then turned the right side into the inverse. Here the left side is already triangular with 1s on the diagonal, so you only have to clear the entries <strong>above</strong> the diagonal. Start at the bottom.</>}
        steps={[
          { do: <>Write the matrix and <M>{r`I`}</M> side by side. What you do on the left, you do on the right as well.</>, math: r`\left(\begin{array}{ccc|ccc}1&2&0&1&0&0\\0&1&3&0&1&0\\0&0&1&0&0&1\end{array}\right)` },
          { do: <>Clear the 3 in row 2: subtract 3 times row 3. On the right, row 2 becomes:</>, math: r`(0, 1, 0) - 3(0, 0, 1) = (0, 1, -3)` },
          { do: <>Clear the 2 in row 1: subtract 2 times the <strong>new</strong> row 2. On the right:</>, math: r`(1, 0, 0) - 2(0, 1, -3) = (1, -2, 6)` },
          { do: <>The left side is <M>{r`I`}</M> now. So the right side is the inverse.</>, math: r`\begin{pmatrix}1&-2&6\\0&1&-3\\0&0&1\end{pmatrix}` },
        ]}
        check={<>Multiply the first row of the matrix by the third column of the inverse. It should give 0: <M>{r`1 \cdot 6 + 2 \cdot (-3) + 0 \cdot 1 = 0`}</M>. And first row with second column: <M>{r`1 \cdot (-2) + 2 \cdot 1 = 0`}</M>. The inverse of an upper triangular matrix is upper triangular again.</>}
      />
    ),
  },
  {
    id: "ge-b4", band: 2,
    statement: <>Making a full <M>{r`n \times n`}</M> matrix triangular takes <M>{r`\tfrac{n(n^2 - 1)}3`}</M> multiplications and divisions, and each right side another <M>{r`n^2`}</M>. How many are needed for the matrix
      alone with <M>{r`n = 10`}</M>? How many for the matrix and five right sides?</>,
    answer: r`330,\ \ 830`, verify: "330, 830",
    solution: (
      <Solve
        idea={<>The expensive part of elimination is the matrix. Its cost grows like <M>{r`n^3`}</M>. A right side costs only <M>{r`n^2`}</M>, and it can use the matrix work that’s already done. So with several right sides you pay for the matrix once.</>}
        steps={[
          { do: <>Put <M>{r`n = 10`}</M> into the first formula.</>, math: r`\frac{10(10^2 - 1)}{3} = \frac{10 \cdot 99}{3} = \frac{990}{3} = 330` },
          { do: <>One right side costs <M>{r`n^2`}</M>.</>, math: r`10^2 = 100` },
          { do: <>The matrix once and five right sides:</>, math: r`330 + 5 \cdot 100 = 830` },
        ]}
        check={<>Five separate runs would do the matrix work five times: <M>{r`5 \cdot (330 + 100) = 2150`}</M>. For a larger matrix the difference is even bigger. With <M>{r`n = 1000`}</M> the matrix costs about 333 million and a right side only 1 million.</>}
      />
    ),
  },
  {
    id: "ge-b5", band: 2, many: true,
    statement: <>During elimination on three unknowns <M>{r`x, y, z`}</M> these rows appear. Which readings are right?</>,
    options: opts(<><M>{r`(0\;0\;0 \mid 0)`}</M>: this equation followed from the others.</>, <><M>{r`(0\;0\;0 \mid 5)`}</M>: no solution.</>, <><M>{r`(0\;0\;2 \mid 6)`}</M>: <M>{r`z = 3`}</M>.</>, <><M>{r`(0\;0\;2 \mid 0)`}</M>: no solution.</>),
    verify: "A, B, C",
    solution: (
      <Solve
        idea={<>Each row is an equation written without its unknowns. The numbers left of the bar belong to <M>{r`x`}</M>, <M>{r`y`}</M> and <M>{r`z`}</M>, and the number on the right is the result. So write the equation out in full, and ask what it says.</>}
        choices={[
          <>It says <M>{r`0x + 0y + 0z = 0`}</M>, so <M>{r`0 = 0`}</M>. That’s always true and tells you nothing. The row became empty because it was a combination of the others.</>,
          <>It says <M>{r`0 = 5`}</M>. No values of <M>{r`x`}</M>, <M>{r`y`}</M> and <M>{r`z`}</M> can make that true, so the system has no solution.</>,
          <>Written out, the row says <M>{r`0x + 0y + 2z = 6`}</M>. So <M>{r`2z = 6`}</M>. Divide by 2, and <M>{r`z = 3`}</M>.</>,
          <>It says <M>{r`2z = 0`}</M>, so <M>{r`z = 0`}</M>. Zero is a perfectly good value for an unknown.</>,
        ]}
        right="A, B, C"
        check={<>Say the rule out loud: only zeros on the left <strong>and</strong> something other than 0 on the right is a contradiction. In B both parts are true. In A the right side is 0, and in D the left side isn’t all zeros.</>}
      />
    ),
  },
  {
    id: "ge-b6", band: 2,
    statement: <>For <M>{r`x_1 + x_2 + x_3 + x_4 = 0`}</M> and <M>{r`x_1 + 2x_2 + 3x_3 + 4x_4 = 0`}</M>, find <M>{r`x_1`}</M> and <M>{r`x_2`}</M> in the solution with <M>{r`x_3 = 1, x_4 = 0`}</M>, and then in the one with{" "}
      <M>{r`x_3 = 0, x_4 = 1`}</M>.</>,
    answer: r`1, -2,\ \ 2, -3`, verify: "1, -2, 2, -3",
    solution: (
      <Solve
        idea={<>There are four unknowns and only two equations, so two unknowns stay free. Choose <M>{r`x_3`}</M> and <M>{r`x_4`}</M> as the free ones. Bring the system into reduced form, so that each equation has only one of the others, <M>{r`x_1`}</M> or <M>{r`x_2`}</M>. Then you can read off both for any choice.</>}
        steps={[
          { do: <>Number the equations and clear <M>{r`x_1`}</M> in the second: (2) minus (1).</>, math: r`(x_1 + 2x_2 + 3x_3 + 4x_4) - (x_1 + x_2 + x_3 + x_4) = 0 \quad\Rightarrow\quad x_2 + 2x_3 + 3x_4 = 0` },
          { do: <>Clear <M>{r`x_2`}</M> in the first: subtract the new equation from (1).</>, math: r`x_1 - x_3 - 2x_4 = 0` },
          { do: <>Solve each for its unknown.</>, math: r`x_1 = x_3 + 2x_4, \qquad x_2 = -2x_3 - 3x_4` },
          { do: <>Choose <M>{r`x_3 = 1`}</M> and <M>{r`x_4 = 0`}</M>.</>, math: r`x_1 = 1, \qquad x_2 = -2` },
          { do: <>Choose <M>{r`x_3 = 0`}</M> and <M>{r`x_4 = 1`}</M>.</>, math: r`x_1 = 2, \qquad x_2 = -3` },
        ]}
        check={<>The first solution is <M>{r`(1, -2, 1, 0)`}</M>: <M>{r`1 - 2 + 1 + 0 = 0`}</M> and <M>{r`1 - 4 + 3 + 0 = 0`}</M>. The second is <M>{r`(2, -3, 0, 1)`}</M>: <M>{r`2 - 3 + 0 + 1 = 0`}</M> and <M>{r`2 - 6 + 0 + 4 = 0`}</M>. Every other solution is a mix of these two.</>}
      />
    ),
  },
  {
    id: "ge-b7", band: 2,
    statement: <>In a 100 by 100 matrix, only the diagonal and the entries directly next to it differ from 0. How many times do you have to subtract one row from another to make it triangular, if no swap is needed? How many times
      for a full matrix?</>,
    answer: r`99,\ \ 4950`, verify: "99, 4950",
    solution: (
      <Solve
        idea={<>Count the entries that have to become 0. Each of them costs one subtraction of rows. In the first matrix there’s only one entry below each pivot. In a full matrix everything below the diagonal has to go.</>}
        steps={[
          { do: <>In the first matrix, look below the pivot in column 1. Only the entry right under it isn’t 0. The same is true for columns 2, 3, up to 99. Column 100 has nothing below it.</>, math: r`99 \cdot 1 = 99` },
          { do: <>Does anything fill up on the way? The pivot row has only one entry to the right of its pivot, and it lands on the diagonal of the next row, which isn’t empty anyway. So no new work appears.</> },
          { do: <>In a full matrix there are 99 entries below the first pivot, 98 below the second, and so on down to 1.</>, math: r`99 + 98 + \cdots + 1 = \frac{99 \cdot 100}{2} = 4950` },
        ]}
        check={<>Try it with 4 by 4. With three diagonals you clear 3 entries, and with a full matrix <M>{r`3 + 2 + 1 = 6`}</M>. For 100 the factor between them is 50. That’s why it pays to know which entries are 0.</>}
      />
    ),
  },
  {
    id: "ge-b8", band: 2, many: true,
    statement: <>Row operations turn <M>A</M> into its echelon form <M>U</M>. What is the same for <M>A</M> and <M>U</M>?</>,
    options: opts(<>the solutions of <M>{r`A\mathbf x = \mathbf 0`}</M></>, <>the span of the rows</>, <>the span of the columns</>, <>the number of independent columns</>),
    verify: "A, B, D",
    solution: (
      <Solve
        idea={<>Row operations change the rows, but only into combinations of the old rows, and every step can be undone. So everything that depends on the <strong>equations</strong> stays the same. The columns are a different matter: their entries get mixed from top to bottom, so the columns themselves move.</>}
        choices={[
          <>The rows are equations with 0 on the right. Row operations don’t change the solutions of a system.</>,
          <>Each new row is a combination of the old ones, and because you can go back, each old row is a combination of the new ones. So both sets reach the same vectors.</>,
          <>Take <M>{r`\begin{pmatrix}1&1\\1&1\end{pmatrix}`}</M>. Subtract row 1 from row 2, and you get <M>{r`\begin{pmatrix}1&1\\0&0\end{pmatrix}`}</M>. Before, the columns were multiples of <M>{r`(1, 1)`}</M>. Now they’re multiples of <M>{r`(1, 0)`}</M>. That’s another line.</>,
          <>Whether columns are dependent is a question about the solutions of <M>{r`A\mathbf x = \mathbf 0`}</M>: each solution is a mix of columns that gives <M>{r`\mathbf 0`}</M>. Those solutions stay (A), so the number of independent columns stays too.</>,
        ]}
        right="A, B, D"
        check={<>In the example for C, the columns are equal before and after, so one is independent both times. That’s D. And here’s what it means for your work: use <M>{r`U`}</M> to find out <strong>which</strong> columns have pivots, but take the columns themselves from <M>{r`A`}</M>.</>}
      />
    ),
  },
  {
    id: "ge-c1", band: 3,
    statement: <>Solve <M>{r`x_2 + x_3 + x_4 = 9`}</M>, <M>{r`x_1 + x_3 + x_4 = 8`}</M>, <M>{r`x_1 + x_2 + x_4 = 7`}</M>, <M>{r`x_1 + x_2 + x_3 = 6`}</M>.</>,
    hints: [<span key="1">Each equation leaves out one unknown. How often does each appear in all four together?</span>, <span key="2">Add them, and you know the total of the four unknowns.</span>],
    answer: r`1,\ \ 2,\ \ 3,\ \ 4`, verify: "1, 2, 3, 4",
    technique: "add all equations of a symmetric system",
    solution: (
      <Solve
        idea={<>Each equation leaves out exactly one unknown. So if you knew the sum of all four, each unknown would be “the whole sum minus the equation without it”. And you get the whole sum by adding all equations, because each unknown appears in three of the four.</>}
        steps={[
          { do: <>Add the four left sides and the four right sides.</>, math: r`3x_1 + 3x_2 + 3x_3 + 3x_4 = 9 + 8 + 7 + 6 = 30` },
          { do: <>Each unknown stands three times in this sum. So divide by 3.</>, math: r`x_1 + x_2 + x_3 + x_4 = 10` },
          { do: <>The first equation is the sum without <M>{r`x_1`}</M>, the second the one without <M>{r`x_2`}</M>, and so on. Take each away from 10.</>, math: r`x_1 = 10 - 9 = 1, \quad x_2 = 10 - 8 = 2, \quad x_3 = 10 - 7 = 3, \quad x_4 = 10 - 6 = 4` },
        ]}
        check={<>Test two equations: <M>{r`x_2 + x_3 + x_4 = 2 + 3 + 4 = 9`}</M> and <M>{r`x_1 + x_2 + x_3 = 1 + 2 + 3 = 6`}</M>. Both hold. Ordinary elimination gives the same, with about 30 steps instead of 5.</>}
      />
    ),
  },
  {
    id: "ge-c2", band: 3,
    statement: <>A 10 by 10 matrix is full in the first row, in the first column and on the diagonal, and 0 elsewhere. How many of its zeros fill up when you clear the first column? How many would fill up if you first
      reversed the order of the rows and of the columns?</>,
    hints: [<span key="1">Subtracting the first row touches every column it has an entry in.</span>, <span key="2">After reversing, the full row and the full column come last. What does the first pivot row look like then?</span>],
    answer: r`72,\ \ 0`, verify: "72, 0",
    technique: "eliminate the emptiest rows first",
    solution: (
      <Solve
        idea={<>Subtracting the pivot row changes a zero wherever the pivot row itself has something. This is called <strong>fill-in</strong>. The first row here is full, so it spreads its numbers over all the rows below it. If the full row comes last instead, there’s nothing below it to spoil.</>}
        steps={[
          { do: <>To clear the first column, you subtract row 1 from each of the 9 rows below it. Look at one of them. It had its first entry (which becomes 0), its diagonal entry, and 8 zeros.</>, math: r`10 - 1 - 1 = 8 \text{ zeros per row}` },
          { do: <>Row 1 has a number in every column, so all 8 fill up. That happens in 9 rows.</>, math: r`9 \cdot 8 = 72` },
          { do: <>Now turn the order round. The full row is last and the full column is last. Each pivot row has only its pivot and its last entry.</> },
          { do: <>Subtracting it from the last row clears one entry and changes only the last one, in the corner. That one wasn’t 0 before.</>, math: r`\text{fill-in} = 0` },
        ]}
        check={<>Try 3 by 3. In the first order, rows 2 and 3 have one zero each, and both fill up: <M>{r`2 \cdot 1 = 2`}</M> new entries. In the reversed order none does. It’s the same system with the same solution. Only the order of the unknowns is different.</>}
      />
    ),
  },
  {
    id: "ge-c3", band: 3,
    statement: <>In a system with 50 unknowns, equation number <M>k</M> says that the first <M>k</M> unknowns add up to <M>{r`k^2`}</M>. What is <M>{r`x_{50}`}</M>?</>,
    hints: [<span key="1">Which two equations differ only in <M>{r`x_{50}`}</M>?</span>, <span key="2">Subtract number 49 from number 50.</span>],
    answer: "99", verify: "99",
    technique: "subtract neighbouring equations",
    solution: (
      <Solve
        idea={<>You don’t need all 50 unknowns. Equation 50 is the sum of the first 50, and equation 49 the sum of the first 49. The only thing that’s in one and not in the other is <M>{r`x_{50}`}</M>. So subtract.</>}
        steps={[
          { do: <>Write the two equations below each other.</>, math: r`\begin{cases}x_1 + x_2 + \cdots + x_{49} + x_{50} = 50^2 & \quad(1)\\ x_1 + x_2 + \cdots + x_{49} = 49^2 & \quad(2)\end{cases}` },
          { do: <>Subtract (2) from (1). Everything except <M>{r`x_{50}`}</M> cancels.</>, math: r`x_{50} = 50^2 - 49^2` },
          { do: <>Don’t square. Use <M>{r`a^2 - b^2 = (a - b)(a + b)`}</M>.</>, math: r`(50 - 49)(50 + 49) = 1 \cdot 99 = 99` },
        ]}
        check={<>Work out the first few. <M>{r`x_1 = 1`}</M>. Then <M>{r`x_2 = 4 - 1 = 3`}</M> and <M>{r`x_3 = 9 - 4 = 5`}</M>. So <M>{r`x_k = 2k - 1`}</M>, the odd numbers, and for <M>{r`k = 50`}</M> that’s 99. It fits the well-known fact that the first <M>{r`k`}</M> odd numbers add up to <M>{r`k^2`}</M>.</>}
      />
    ),
  },
  {
    id: "ge-c4", band: 3,
    statement: <>What is the largest number of entries different from 0 that the reduced echelon form of a 3 by 5 matrix can have? And of a 4 by 6 matrix?</>,
    hints: [<span key="1">What must a column with a pivot look like?</span>, <span key="2">One entry in each pivot column, and as much as possible in the others. Where do the others have to stand?</span>],
    answer: r`9,\ \ 12`, verify: "9, 12",
    technique: "pivot columns are forced, so count only the free ones",
    solution: (
      <Solve
        idea={<>In reduced echelon form a pivot column has a single 1, and all its other entries are 0. So pivot columns are nearly empty, and only columns <strong>without</strong> a pivot can be full. But a row without a pivot is all zeros. So you want as many pivots as there are rows, and the pivots as far left as possible, so that the free columns are to the right of all of them.</>}
        steps={[
          { do: <>A 3 by 5 matrix can have 3 pivots, one in each row. Put them in the first three columns.</>, math: r`\begin{pmatrix}1&0&0&*&*\\0&1&0&*&*\\0&0&1&*&*\end{pmatrix}` },
          { do: <>Count: 3 pivots and 2 full columns with 3 entries each.</>, math: r`3 + 2 \cdot 3 = 9` },
          { do: <>A 4 by 6 matrix has 4 pivots, and 2 columns are left with 4 entries each.</>, math: r`4 + 2 \cdot 4 = 12` },
        ]}
        check={<>Would fewer pivots help? With 2 pivots in the 3 by 5 case, the third row is all zeros. The 3 other columns then have 2 entries each: <M>{r`2 + 3 \cdot 2 = 8`}</M>. That’s less than 9.</>}
      />
    ),
  },
];
