import { M, MathBlock } from "@/components/Math";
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
      <>
        <p>Second minus twice the first: <M>{r`-7y = -21`}</M>, so <M>{r`y = 3`}</M> and <M>{r`x = 10 - 9 = 1`}</M>.</p>
        <p><strong>Check:</strong> <M>{r`2 - 3 = -1`}</M>.</p>
      </>
    ),
  },
  {
    id: "ge-a2", band: 1, many: true,
    statement: <>Which moves on the rows of a system never change its solutions?</>,
    options: opts(<>swapping two rows</>, <>adding 3 times one row to another</>, <>multiplying a row by 0</>, <>multiplying a row by −2</>),
    verify: "A, B, D",
    solution: (
      <>
        <p>Each of the three can be undone, so nothing is lost and nothing is added.</p>
        <p><strong>C</strong> throws an equation away. The new system usually has more solutions.</p>
        <p><strong>Check:</strong> ask of any move whether you can get back.</p>
      </>
    ),
  },
  {
    id: "ge-a3", band: 1,
    statement: <>The rows are <M>{r`(2, 1, -1)`}</M> and <M>{r`(6, 5, 1)`}</M>. How many times do you subtract the first from the second to clear its first entry, and what are the other two entries of the new row?</>,
    answer: r`3,\ \ 2,\ \ 4`, verify: "3, 2, 4",
    solution: (
      <>
        <MathBlock>{r`\tfrac62 = 3, \qquad (6, 5, 1) - 3(2, 1, -1) = (0, 2, 4).`}</MathBlock>
        <p><strong>Check:</strong> the multiplier is the entry to clear divided by the pivot, not the other way round.</p>
      </>
    ),
  },
  {
    id: "ge-a4", band: 1,
    statement: <>How many pivots does <M>{r`\begin{pmatrix}1&2&0&1&4\\0&0&3&1&0\\0&0&0&0&2\end{pmatrix}`}</M> have, and how many free unknowns does <M>{r`A\mathbf x = \mathbf 0`}</M> have?</>,
    answer: r`3,\ \ 2`, verify: "3, 2",
    solution: (
      <>
        <p>It&rsquo;s in echelon form. The pivots are the first entries of the rows, in columns 1, 3 and 5. Columns 2 and 4 are free.</p>
        <p><strong>Check:</strong> pivots plus free unknowns is always the number of columns: <M>{r`3 + 2 = 5`}</M>.</p>
      </>
    ),
  },
  {
    id: "ge-a5", band: 1, many: true,
    statement: <>Which matrices are in <em>reduced</em> echelon form?</>,
    options: opts(<M>{r`\begin{pmatrix}1&0&2\\0&1&3\end{pmatrix}`}</M>, <M>{r`\begin{pmatrix}1&2&0\\0&0&1\end{pmatrix}`}</M>, <M>{r`\begin{pmatrix}1&1&0\\0&1&0\end{pmatrix}`}</M>, <M>{r`\begin{pmatrix}0&1&0\\1&0&0\end{pmatrix}`}</M>),
    verify: "A, B",
    solution: (
      <>
        <p>Every pivot is 1, and it&rsquo;s alone in its column. B may keep its 2, since column 2 has no pivot.</p>
        <p><strong>C</strong> has a 1 above its second pivot. In <strong>D</strong> the steps go the wrong way.</p>
        <p><strong>Check:</strong> C is in echelon form, just not in the reduced one.</p>
      </>
    ),
  },
  {
    id: "ge-b1", band: 2,
    statement: <>Solve <M>{r`y + 2z = 7`}</M>, <M>{r`x - y = 3`}</M>, <M>{r`2x + z = 8`}</M>.</>,
    answer: r`(2, -1, 4)`, verify: "2, -1, 4",
    solution: (
      <>
        <p>The first row has no <M>x</M>, so start with the second. Third minus twice that: <M>{r`2y + z = 2`}</M>. Minus twice the first: <M>{r`-3z = -12`}</M>.</p>
        <MathBlock>{r`z = 4, \qquad y = 7 - 8 = -1, \qquad x = 3 + y = 2.`}</MathBlock>
        <p><strong>Check:</strong> <M>{r`2 \cdot 2 + 4 = 8`}</M>.</p>
      </>
    ),
  },
  {
    id: "ge-b2", band: 2,
    statement: <>Eliminating <M>{r`\begin{pmatrix}1&2&1\\2&k&3\\1&1&5\end{pmatrix}`}</M> needs a row swap for only one value of <M>k</M>. Which one? How many pivots do you get in that case?</>,
    answer: r`4,\ \ 3`, verify: "4, 3",
    solution: (
      <>
        <p>After the first column the second row is <M>{r`(0, k - 4, 1)`}</M> and the third <M>{r`(0, -1, 4)`}</M>. For <M>{r`k = 4`}</M> the pivot position holds 0. Swap, and you have three
          pivots: 1, −1 and 1.</p>
        <p><strong>Check:</strong> a zero in the pivot position isn&rsquo;t the end, as long as something below it isn&rsquo;t 0.</p>
      </>
    ),
  },
  {
    id: "ge-b3", band: 2,
    statement: <>Find the inverse of <M>{r`\begin{pmatrix}1&2&0\\0&1&3\\0&0&1\end{pmatrix}`}</M>. What are its three entries above the diagonal: first row column 2, first row column 3, second row column 3?</>,
    answer: r`-2,\ \ 6,\ \ -3`, verify: "-2, 6, -3",
    solution: (
      <>
        <p>Only clearing upwards is needed: <M>{r`R_2 - 3R_3`}</M> and then <M>{r`R_1 - 2R_2`}</M>. Do the same to <M>I</M>:</p>
        <MathBlock>{r`(0, 1, -3), \qquad (1, 0, 0) - 2(0, 1, -3) = (1, -2, 6).`}</MathBlock>
        <p><strong>Check:</strong> <M>{r`1 \cdot 0 - 2 \cdot 3 + 6 \cdot 1 = 0`}</M>. The inverse of a triangular matrix is triangular too.</p>
      </>
    ),
  },
  {
    id: "ge-b4", band: 2,
    statement: <>Making a full <M>{r`n \times n`}</M> matrix triangular takes <M>{r`\tfrac{n(n^2 - 1)}3`}</M> multiplications and divisions, and each right side another <M>{r`n^2`}</M>. How many are needed for the matrix
      alone with <M>{r`n = 10`}</M>? How many for the matrix and five right sides?</>,
    answer: r`330,\ \ 830`, verify: "330, 830",
    solution: (
      <>
        <MathBlock>{r`\frac{10 \cdot 99}3 = 330, \qquad 330 + 5 \cdot 100 = 830.`}</MathBlock>
        <p><strong>Check:</strong> five separate runs would take <M>{r`5 \cdot 430 = 2150`}</M>. Do all the right sides together.</p>
      </>
    ),
  },
  {
    id: "ge-b5", band: 2, many: true,
    statement: <>During elimination on three unknowns <M>{r`x, y, z`}</M> these rows appear. Which readings are right?</>,
    options: opts(<><M>{r`(0\;0\;0 \mid 0)`}</M>: this equation followed from the others.</>, <><M>{r`(0\;0\;0 \mid 5)`}</M>: no solution.</>, <><M>{r`(0\;0\;2 \mid 6)`}</M>: <M>{r`z = 3`}</M>.</>, <><M>{r`(0\;0\;2 \mid 0)`}</M>: no solution.</>),
    verify: "A, B, C",
    solution: (
      <>
        <p>Read each row as an equation: <M>{r`0 = 0`}</M>, <M>{r`0 = 5`}</M>, <M>{r`2z = 6`}</M>.</p>
        <p><strong>D</strong> says <M>{r`2z = 0`}</M>, so <M>{r`z = 0`}</M>. That&rsquo;s a perfectly good answer.</p>
        <p><strong>Check:</strong> only zeros on the left <em>and</em> something on the right is a contradiction.</p>
      </>
    ),
  },
  {
    id: "ge-b6", band: 2,
    statement: <>For <M>{r`x_1 + x_2 + x_3 + x_4 = 0`}</M> and <M>{r`x_1 + 2x_2 + 3x_3 + 4x_4 = 0`}</M>, find <M>{r`x_1`}</M> and <M>{r`x_2`}</M> in the solution with <M>{r`x_3 = 1, x_4 = 0`}</M>, and then in the one with{" "}
      <M>{r`x_3 = 0, x_4 = 1`}</M>.</>,
    answer: r`1, -2,\ \ 2, -3`, verify: "1, -2, 2, -3",
    solution: (
      <>
        <p>Reduced form: <M>{r`x_2 + 2x_3 + 3x_4 = 0`}</M> and <M>{r`x_1 - x_3 - 2x_4 = 0`}</M>. So <M>{r`x_2 = -2x_3 - 3x_4`}</M> and <M>{r`x_1 = x_3 + 2x_4`}</M>.</p>
        <p><strong>Check:</strong> <M>{r`(1, -2, 1, 0)`}</M> and <M>{r`(2, -3, 0, 1)`}</M> both add up to 0. Together they&rsquo;re a basis of all solutions.</p>
      </>
    ),
  },
  {
    id: "ge-b7", band: 2,
    statement: <>In a 100 by 100 matrix, only the diagonal and the entries directly next to it differ from 0. How many times do you have to subtract one row from another to make it triangular, if no swap is needed? How many times
      for a full matrix?</>,
    answer: r`99,\ \ 4950`, verify: "99, 4950",
    solution: (
      <>
        <p>With three diagonals there&rsquo;s a single entry to clear below each pivot: 99. A full matrix has <M>{r`99 + 98 + \cdots + 1 = 4950`}</M>.</p>
        <p><strong>Check:</strong> nothing fills up on the way, because the pivot row has only one entry to the right of the pivot.</p>
      </>
    ),
  },
  {
    id: "ge-b8", band: 2, many: true,
    statement: <>Row operations turn <M>A</M> into its echelon form <M>U</M>. What is the same for <M>A</M> and <M>U</M>?</>,
    options: opts(<>the solutions of <M>{r`A\mathbf x = \mathbf 0`}</M></>, <>the span of the rows</>, <>the span of the columns</>, <>the number of independent columns</>),
    verify: "A, B, D",
    solution: (
      <>
        <p>B: the new rows are combinations of the old ones, and the other way round. D: independent or not depends only on the solutions of <M>{r`A\mathbf x = \mathbf 0`}</M>, and those stay.</p>
        <p><strong>C</strong> fails for <M>{r`\begin{pmatrix}1&1\\1&1\end{pmatrix} \to \begin{pmatrix}1&1\\0&0\end{pmatrix}`}</M>. The span moves from one line to another.</p>
        <p><strong>Check:</strong> for a basis of the column span, note the pivot columns and take those columns from <M>A</M>, not from <M>U</M>.</p>
      </>
    ),
  },
  {
    id: "ge-c1", band: 3,
    statement: <>Solve <M>{r`x_2 + x_3 + x_4 = 9`}</M>, <M>{r`x_1 + x_3 + x_4 = 8`}</M>, <M>{r`x_1 + x_2 + x_4 = 7`}</M>, <M>{r`x_1 + x_2 + x_3 = 6`}</M>.</>,
    hints: [<span key="1">Each equation leaves out one unknown. How often does each appear in all four together?</span>, <span key="2">Add them, and you know the total of the four unknowns.</span>],
    answer: r`1,\ \ 2,\ \ 3,\ \ 4`, verify: "1, 2, 3, 4",
    technique: "add all equations of a symmetric system",
    solution: (
      <>
        <p>Adding gives <M>{r`3(x_1 + x_2 + x_3 + x_4) = 30`}</M>, so the total is 10. Each unknown is 10 minus the sum in which it&rsquo;s missing.</p>
        <p><strong>Check:</strong> <M>{r`2 + 3 + 4 = 9`}</M>.</p>
      </>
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
      <>
        <p>Every one of the 9 other rows gets 8 new entries, off the diagonal and right of the first column: <M>{r`9 \cdot 8 = 72`}</M>.</p>
        <p>Reversed, each pivot row has only its pivot and the entry in the last column. Subtracting it changes only the lower right corner, and that wasn&rsquo;t 0. Nothing fills up.</p>
        <p><strong>Check:</strong> the same system, and the order of the unknowns decides between a full matrix and an almost empty one.</p>
      </>
    ),
  },
  {
    id: "ge-c3", band: 3,
    statement: <>In a system with 50 unknowns, equation number <M>k</M> says that the first <M>k</M> unknowns add up to <M>{r`k^2`}</M>. What is <M>{r`x_{50}`}</M>?</>,
    hints: [<span key="1">Which two equations differ only in <M>{r`x_{50}`}</M>?</span>, <span key="2">Subtract number 49 from number 50.</span>],
    answer: "99", verify: "99",
    technique: "subtract neighbouring equations",
    solution: (
      <>
        <MathBlock>{r`x_{50} = 50^2 - 49^2 = (50 - 49)(50 + 49) = 99.`}</MathBlock>
        <p><strong>Check:</strong> in general <M>{r`x_k = 2k - 1`}</M>. The first odd numbers add up to squares: <M>{r`1 + 3 + 5 = 9`}</M>.</p>
      </>
    ),
  },
  {
    id: "ge-c4", band: 3,
    statement: <>What is the largest number of entries different from 0 that the reduced echelon form of a 3 by 5 matrix can have? And of a 4 by 6 matrix?</>,
    hints: [<span key="1">What must a column with a pivot look like?</span>, <span key="2">One entry in each pivot column, and as much as possible in the others. Where do the others have to stand?</span>],
    answer: r`9,\ \ 12`, verify: "9, 12",
    technique: "pivot columns are forced, so count only the free ones",
    solution: (
      <>
        <p>With 3 pivots in the first three columns: <M>{r`3 + 2 \cdot 3 = 9`}</M>. With 4: <M>{r`4 + 2 \cdot 4 = 12`}</M>.</p>
        <p><strong>Check:</strong> fewer pivots make rows of zeros. Two pivots in the 3 by 5 case give at most <M>{r`2 + 3 \cdot 2 = 8`}</M>.</p>
      </>
    ),
  },
];
