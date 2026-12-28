import { Solve } from "@/components/Solve";
import { M } from "@/components/Math";
import { opts } from "@/components/opts";
import type { Problem } from "@/components/Practice";

// Practice set for math-foundations/four-subspaces. Recomputed in scripts/alg_cases/nullity.py.
const r = String.raw;

export const FOUR_SPACES_PROBLEMS: Problem[] = [
  {
    id: "nu-a1", band: 1,
    statement: <><M>A</M> has 4 rows, 7 columns and rank 3. What&rsquo;s the nullity of <M>A</M>, what&rsquo;s the rank of <M>{r`A^\top`}</M>, and what&rsquo;s the nullity of <M>{r`A^\top`}</M>?</>,
    answer: r`4,\ \ 3,\ \ 1`, verify: "4, 3, 1",
    solution: (
      <Solve
        idea={<>The <strong>nullity</strong> is the dimension of the null space, so the number of free unknowns. Every column either has a pivot or is free. So rank plus nullity is the number of <strong>columns</strong>. And the transpose has the same rank as the matrix.</>}
        steps={[
          { do: <><M>{r`A`}</M> has 7 columns and rank 3.</>, math: r`7 - 3 = 4` },
          { do: <>Transposing doesn’t change the rank.</>, math: r`\operatorname{rank}A^\top = 3` },
          { do: <><M>{r`A^\top`}</M> has as many columns as <M>{r`A`}</M> has rows, so 4.</>, math: r`4 - 3 = 1` },
        ]}
        check={<>For <M>{r`A`}</M>: <M>{r`3 + 4 = 7`}</M> columns. For <M>{r`A^\top`}</M>: <M>{r`3 + 1 = 4`}</M> columns. A nullity of 1 for <M>{r`A^\top`}</M> says that the 4 rows of <M>{r`A`}</M> have one dependence between them, and that fits: 4 rows, but only 3 independent ones.</>}
      />
    ),
  },
  {
    id: "nu-a2", band: 1, many: true,
    statement: <><M>A</M> has 6 rows and 4 columns. Which are certain?</>,
    options: opts(<>The rank and the nullity of <M>A</M> add up to 6.</>, <>The nullity of <M>{r`A^\top`}</M> is at least 2.</>, <>If the nullity of <M>A</M> is 0, its rank is 4.</>, <>The vectors in the column space have 4 entries.</>),
    verify: "B, C",
    solution: (
      <Solve
        idea={<>Keep the two sides apart. The input <M>{r`\mathbf x`}</M> has one entry for each <strong>column</strong>, here 4. The output <M>{r`A\mathbf x`}</M> has one entry for each <strong>row</strong>, here 6. Rank plus nullity of <M>{r`A`}</M> gives the number of columns, and for <M>{r`A^\top`}</M> it gives the number of rows of <M>{r`A`}</M>.</>}
        choices={[
          <>They add up to the number of columns, so to 4. The 6 is the number of rows.</>,
          <>The nullity of <M>{r`A^\top`}</M> is <M>{r`6 - \operatorname{rank}A`}</M>. The rank is at most 4, because there are only 4 columns. So it’s at least <M>{r`6 - 4 = 2`}</M>.</>,
          <>Each of the 4 columns either has a pivot or gives a free variable. So rank plus nullity is 4, and with nullity 0 the rank is <M>{r`4 - 0 = 4`}</M>.</>,
          <>The columns have one entry for each of the 6 rows. So the column space lives among vectors with 6 entries. The vectors with 4 entries are the inputs.</>,
        ]}
        right="B, C"
        check={<>See B with the rows: six rows with four entries each live in a space of dimension 4. So at least two of them are spare, and each spare row gives one independent combination that adds up to zero.</>}
      />
    ),
  },
  {
    id: "nu-a3", band: 1,
    statement: <>The matrix <M>{r`\begin{pmatrix}2&4&6\\3&a&9\\1&2&b\end{pmatrix}`}</M> has rank 1. Find <M>a</M>, <M>b</M> and the nullity.</>,
    answer: r`6,\ \ 3,\ \ 2`, verify: "6, 3, 2",
    solution: (
      <Solve
        idea={<>Rank 1 means that there’s only one independent row. So every row is a multiple of the first. For each row, one known pair of entries gives you the factor, and the factor gives you the missing entry.</>}
        steps={[
          { do: <>Row 2 against row 1: the first entries are 3 and 2.</>, math: r`\frac32, \qquad a = \frac32 \cdot 4 = 6` },
          { do: <>Test the factor on the last entry of row 2.</>, math: r`\frac32 \cdot 6 = 9`, why: <>That’s what stands there, so the factor is right.</> },
          { do: <>Row 3 against row 1: the first entries are 1 and 2.</>, math: r`\frac12, \qquad b = \frac12 \cdot 6 = 3` },
          { do: <>The nullity is the number of columns minus the rank.</>, math: r`3 - 1 = 2` },
        ]}
        check={<>With rank 1 the columns must be multiples of each other too. They are <M>{r`(2, 3, 1)`}</M>, <M>{r`(4, 6, 2)`}</M> and <M>{r`(6, 9, 3)`}</M>: the first one times 1, 2 and 3.</>}
      />
    ),
  },
  {
    id: "nu-a4", band: 1,
    statement: <>Split <M>{r`(4, 3)`}</M> into a part in the row space and a part in the null space of <M>{r`\begin{pmatrix}1&2\\3&6\end{pmatrix}`}</M>. Give the row space part first.</>,
    answer: r`(2, 4),\ \ (2, -1)`, verify: "2, 4, 2, -1",
    solution: (
      <Solve
        idea={<>Every input splits into two parts at right angles: one in the row space, which the matrix sees, and one in the null space, which it turns into <M>{r`\mathbf 0`}</M>. The row space part is the <strong>shadow</strong> of the input on the row space. The rest is what’s left when you subtract it.</>}
        steps={[
          { do: <>Both rows are multiples of <M>{r`(1, 2)`}</M>, so the row space is the line through <M>{r`(1, 2)`}</M>. The shadow of <M>{r`\mathbf x`}</M> on a line through <M>{r`\mathbf r`}</M> is <M>{r`\tfrac{\mathbf x \cdot \mathbf r}{\mathbf r \cdot \mathbf r}\,\mathbf r`}</M>.</>, math: r`\frac{4 \cdot 1 + 3 \cdot 2}{1 \cdot 1 + 2 \cdot 2} = \frac{10}{5} = 2` },
          { do: <>Multiply this number by the direction <M>{r`(1, 2)`}</M>. That’s the row space part.</>, math: r`2(1, 2) = (2, 4)` },
          { do: <>Subtract it from the input for the other part.</>, math: r`(4, 3) - (2, 4) = (2, -1)` },
        ]}
        check={<>The second part must give 0 with both rows: <M>{r`1 \cdot 2 + 2 \cdot (-1) = 0`}</M> and <M>{r`3 \cdot 2 + 6 \cdot (-1) = 0`}</M>. So the matrix makes the same of <M>{r`(4, 3)`}</M> and of <M>{r`(2, 4)`}</M>: <M>{r`(4 + 6,\ 12 + 18) = (10, 30)`}</M> and <M>{r`(2 + 8,\ 6 + 24) = (10, 30)`}</M>.</>}
      />
    ),
  },
  {
    id: "nu-a5", band: 1, many: true,
    statement: <><M>A</M> is a square matrix with real entries. Which of these always have the same rank as <M>A</M>?</>,
    options: opts(<M>{r`2A^\top`}</M>, <M>{r`A^2`}</M>, <M>{r`A^\top A`}</M>, <M>{r`A + I`}</M>),
    verify: "A, C",
    solution: (
      <Solve
        idea={<>The rank counts independent rows or columns. Transposing keeps it, and so does multiplying by a number that isn’t 0. To compare two matrices with the same number of columns, compare their null spaces: the same null space means the same rank. To rule a statement out, try very simple matrices such as 0 or <M>{r`N = \begin{pmatrix}0&1\\0&0\end{pmatrix}`}</M>.</>}
        choices={[
          <><M>{r`A^\top`}</M> has the rank of <M>{r`A`}</M>, and doubling every entry doesn’t make independent rows dependent.</>,
          <>Try <M>{r`N = \begin{pmatrix}0&1\\0&0\end{pmatrix}`}</M> with rank 1. Its square is <M>{r`N^2 = \begin{pmatrix}0&0\\0&0\end{pmatrix}`}</M>, and that has rank 0. So squaring can lower the rank.</>,
          <>If <M>{r`A^\top A\mathbf x = \mathbf 0`}</M>, multiply by <M>{r`\mathbf x^\top`}</M> from the left: <M>{r`|A\mathbf x|^2 = 0`}</M>, so <M>{r`A\mathbf x = \mathbf 0`}</M>. So <M>{r`A^\top A`}</M> and <M>{r`A`}</M> have the same null space and the same number of columns, and with that the same rank.</>,
          <>Take <M>{r`A = 0`}</M>, with the rank 0. Then <M>{r`A + I = I`}</M>, and that has full rank. So adding <M>{r`I`}</M> can change the rank.</>,
        ]}
        right="A, C"
        check={<>Test C on <M>{r`N`}</M>, where B failed: <M>{r`N^\top N = \begin{pmatrix}0&0\\1&0\end{pmatrix} \begin{pmatrix}0&1\\0&0\end{pmatrix} = \begin{pmatrix}0&0\\0&1\end{pmatrix}`}</M>. That has rank 1, like <M>{r`N`}</M>.</>}
      />
    ),
  },
  {
    id: "nu-b1", band: 2,
    statement: <><M>{r`A = \begin{pmatrix}1&2\\3&1\\1&-3\end{pmatrix}`}</M>. The left null space is a line. Find the first two entries of the vector on it whose last entry is 1. Then find the <M>k</M> for which{" "}
      <M>{r`(5, 5, k)`}</M> is in the column space.</>,
    answer: r`2,\ \ -1,\ \ -5`, verify: "2, -1, -5",
    solution: (
      <Solve
        idea={<>The left null space holds the combinations of the <strong>rows</strong> that give <M>{r`\mathbf 0`}</M>. You find one by eliminating and remembering what you did. It also gives you a test: an output <M>{r`\mathbf b`}</M> can be reached exactly when it’s perpendicular to the left null space, because every column is.</>}
        steps={[
          { do: <>Clear the first entries of rows 2 and 3.</>, math: r`R_2 - 3R_1 = (3, 1) - (3, 6) = (0, -5), \qquad R_3 - R_1 = (1, -3) - (1, 2) = (0, -5)` },
          { do: <>They’re equal, so their difference is <M>{r`\mathbf 0`}</M>.</>, math: r`(R_3 - R_1) - (R_2 - 3R_1) = 2R_1 - R_2 + R_3 = \mathbf 0` },
          { do: <>Read off the amounts. The last one is 1, as wanted.</>, math: r`(2, -1, 1)` },
          { do: <><M>{r`(5, 5, k)`}</M> is reachable if its dot product with this vector is 0.</>, math: r`2 \cdot 5 - 5 + k = 0 \quad\Rightarrow\quad k = -5` },
        ]}
        check={<>Build the output from the columns: <M>{r`1 \cdot (1, 3, 1) + 2 \cdot (2, 1, -3) = (5, 5, -5)`}</M>. It works, with <M>{r`\mathbf x = (1, 2)`}</M>.</>}
      />
    ),
  },
  {
    id: "nu-b2", band: 2, many: true,
    statement: <>Elimination from top to bottom, without swaps, turns the 3 by 4 matrix <M>A</M> into <M>{r`U = \begin{pmatrix}1&2&0&3\\0&0&1&4\\0&0&0&0\end{pmatrix}`}</M>. Which are sure to be a basis?</>,
    options: opts(<>columns 1 and 3 of <M>A</M>, for the column space of <M>A</M></>, <>columns 1 and 3 of <M>U</M>, for the column space of <M>A</M></>, <>rows 1 and 2 of <M>U</M>, for the row space of <M>A</M></>, <>rows 1 and 2 of <M>A</M>, for the row space of <M>A</M></>),
    verify: "A, C, D",
    solution: (
      <Solve
        idea={<>Row operations keep the span of the <strong>rows</strong>, but they move the <strong>columns</strong>. So for the row space you may take the rows of <M>{r`U`}</M> that aren’t zero. For the column space, <M>{r`U`}</M> only tells you <strong>which</strong> columns to take. You have to take them from <M>{r`A`}</M> itself.</>}
        choices={[
          <>The pivots of <M>{r`U`}</M> are in columns 1 and 3. So these columns of <M>{r`A`}</M> are independent, and the other two are mixes of them.</>,
          <>Every column of <M>{r`U`}</M> ends with a 0. If the third row of <M>{r`A`}</M> equals the first, the first column of <M>{r`A`}</M> is <M>{r`(1, 0, 1)`}</M>, for example, and no mix of the columns of <M>{r`U`}</M> can reach it.</>,
          <>Each step replaces a row by a mix of rows, and it can be undone. So the span stays the same, and the two rows of <M>{r`U`}</M> that aren’t zero are independent.</>,
          <>Without swaps, rows 1 and 2 of <M>{r`U`}</M> were made only from rows 1 and 2 of <M>{r`A`}</M>. So those two rows of <M>{r`A`}</M> span the same plane, and two vectors that span a plane are a basis of it.</>,
        ]}
        right="A, C, D"
        check={<>D really needs “without swaps”. Suppose rows 1 and 2 of <M>{r`A`}</M> are equal. Then row 2 becomes zeros at once, and you’d have to swap row 3 up to get this <M>{r`U`}</M>. In that case rows 1 and 2 of <M>{r`A`}</M> span only a line.</>}
      />
    ),
  },
  {
    id: "nu-b3", band: 2,
    statement: <>For which <M>k</M> does <M>{r`\begin{pmatrix}1&1&2&1\\2&k&4&2\\3&3&k+4&3\end{pmatrix}`}</M> have a rank smaller than 3? What&rsquo;s the rank then?</>,
    answer: r`2,\ \ 1`, verify: "2, 1",
    solution: (
      <Solve
        idea={<>The rank is the number of pivots. So eliminate with the letter <M>{r`k`}</M> in the matrix, and look at when a pivot disappears.</>}
        steps={[
          { do: <>Subtract 2 times row 1 from row 2, and 3 times row 1 from row 3.</>, math: r`\begin{pmatrix}1&1&2&1\\0&k - 2&0&0\\0&0&k - 2&0\end{pmatrix}` },
          { do: <>It’s already a staircase. The pivots are 1, <M>{r`k - 2`}</M> and <M>{r`k - 2`}</M>. The last two disappear for the same value.</>, math: r`k = 2` },
          { do: <>Then only the first row is left.</>, math: r`\text{rank } 1`, why: <>So the rank jumps from 3 straight to 1. It’s never 2.</> },
        ]}
        check={<>Put <M>{r`k = 2`}</M> into the original matrix. The rows are <M>{r`(1, 1, 2, 1)`}</M>, <M>{r`(2, 2, 4, 2)`}</M> and <M>{r`(3, 3, 6, 3)`}</M>: the first one times 1, 2 and 3.</>}
      />
    ),
  },
  {
    id: "nu-b4", band: 2,
    statement: <><M>A</M> is a square matrix with <M>{r`A^2 = 0`}</M>. What&rsquo;s the largest rank it can have if it&rsquo;s 5 by 5? And if it&rsquo;s 8 by 8?</>,
    answer: r`2,\ \ 4`, verify: "2, 4",
    solution: (
      <Solve
        idea={<><M>{r`A^2 = 0`}</M> means: whatever comes out of <M>{r`A`}</M> is turned into <M>{r`\mathbf 0`}</M> if you put it in again. So the column space (what comes out) lies inside the null space (what becomes <M>{r`\mathbf 0`}</M>). That limits its size.</>}
        steps={[
          { do: <>Write that with dimensions.</>, math: r`\operatorname{rank}A \le \operatorname{nullity}A = n - \operatorname{rank}A \quad\Rightarrow\quad 2\operatorname{rank}A \le n` },
          { do: <>For <M>{r`n = 5`}</M> the rank is a whole number of at most 2.5.</>, math: r`2` },
          { do: <>For <M>{r`n = 8`}</M>, half of 8 is</>, math: r`4` },
          { do: <>Both can be reached. For <M>{r`n = 8`}</M> let <M>{r`A`}</M> move the last four entries of the input into the first four places, and fill the rest with 0. Do it twice, and only zeros are left to move up.</> },
        ]}
        check={<>The smallest example is <M>{r`\begin{pmatrix}0&1\\0&0\end{pmatrix}`}</M> for <M>{r`n = 2`}</M>. Its rank is 1, half of 2. It sends <M>{r`(x, y)`}</M> to <M>{r`(y, 0)`}</M>, and that to <M>{r`(0, 0)`}</M>.</>}
      />
    ),
  },
  {
    id: "nu-b5", band: 2,
    statement: <><M>A</M> has real entries, 6 rows, 4 columns and rank 3. Find the nullity of <M>{r`A^\top A`}</M>, the rank of <M>{r`AA^\top`}</M> and the nullity of <M>{r`AA^\top`}</M>.</>,
    answer: r`1,\ \ 3,\ \ 3`, verify: "1, 3, 3",
    solution: (
      <Solve
        idea={<><M>{r`A^\top A`}</M> and <M>{r`AA^\top`}</M> always have the same rank as <M>{r`A`}</M>. But they have different <strong>sizes</strong>, so they have different nullities. First write down the sizes.</>}
        steps={[
          { do: <><M>{r`A`}</M> is 6 by 4. First see which sizes the two products have.</>, math: r`A^\top A: (4 \times 6)(6 \times 4) \to 4 \times 4, \qquad AA^\top: (6 \times 4)(4 \times 6) \to 6 \times 6` },
          { do: <>Both have rank 3. The nullity of <M>{r`A^\top A`}</M> is its size minus the rank.</>, math: r`4 - 3 = 1` },
          { do: <>The rank of <M>{r`AA^\top`}</M> is 3, and its nullity is</>, math: r`6 - 3 = 3` },
        ]}
        check={<><M>{r`A^\top A`}</M> has the same null space as <M>{r`A`}</M>, with dimension <M>{r`4 - 3 = 1`}</M>. <M>{r`AA^\top`}</M> has the null space of <M>{r`A^\top`}</M>, with dimension <M>{r`6 - 3 = 3`}</M>. Both agree.</>}
      />
    ),
  },
  {
    id: "nu-b6", band: 2, many: true,
    statement: <><M>{r`\mathbf u, \mathbf v, \mathbf w, \mathbf z`}</M> have 5 entries each, and none of them is <M>{r`\mathbf 0`}</M>. Let <M>{r`A = \mathbf u\mathbf v^\top + \mathbf w\mathbf z^\top`}</M>. Which are always
      true?</>,
    options: opts(<>The nullity of <M>A</M> is at least 3.</>, <>If <M>{r`\mathbf u`}</M> and <M>{r`\mathbf w`}</M> are independent, the rank is 2.</>, <>Every column of <M>A</M> is a multiple of <M>{r`\mathbf u`}</M>.</>, <>If <M>{r`\mathbf x`}</M> is perpendicular to{" "}
      <M>{r`\mathbf v`}</M> and to <M>{r`\mathbf z`}</M>, then <M>{r`A\mathbf x = \mathbf 0`}</M>.</>),
    verify: "A, D",
    solution: (
      <Solve
        idea={<>A column times a row, <M>{r`\mathbf u\mathbf v^\top`}</M>, is a matrix with rank 1: every column is a multiple of <M>{r`\mathbf u`}</M>, and every row a multiple of <M>{r`\mathbf v^\top`}</M>. Adding two such pieces gives rank 2 at most. And <M>{r`(\mathbf u\mathbf v^\top)\mathbf x = (\mathbf v \cdot \mathbf x)\,\mathbf u`}</M>: the row asks the input a question, and the column carries the answer.</>}
        choices={[
          <>The rank is at most <M>{r`1 + 1 = 2`}</M>, and there are 5 columns. So the nullity is at least <M>{r`5 - 2 = 3`}</M>.</>,
          <>It also depends on <M>{r`\mathbf v`}</M> and <M>{r`\mathbf z`}</M>. If <M>{r`\mathbf v = \mathbf z`}</M>, then <M>{r`A = (\mathbf u + \mathbf w)\mathbf v^\top`}</M>, a single piece with rank 1.</>,
          <>The second piece brings columns in the direction of <M>{r`\mathbf w`}</M>. With <M>{r`\mathbf u = \mathbf v = \mathbf e_1`}</M> and <M>{r`\mathbf w = \mathbf z = \mathbf e_2`}</M>, the second column of <M>{r`A`}</M> is <M>{r`\mathbf e_2`}</M>, no multiple of <M>{r`\mathbf e_1`}</M>.</>,
          <><M>{r`A\mathbf x = (\mathbf v \cdot \mathbf x)\,\mathbf u + (\mathbf z \cdot \mathbf x)\,\mathbf w`}</M>. Both dot products are 0, so nothing is left.</>,
        ]}
        right="A, D"
        check={<>D also explains A. Being perpendicular to <M>{r`\mathbf v`}</M> and <M>{r`\mathbf z`}</M> is two equations for five unknowns, so at least <M>{r`5 - 2 = 3`}</M> directions fulfil them. For rank exactly 2 you need both pairs to be independent, <M>{r`\mathbf u, \mathbf w`}</M> and <M>{r`\mathbf v, \mathbf z`}</M>.</>}
      />
    ),
  },
  {
    id: "nu-b7", band: 2,
    statement: <>A picture is stored as a 1000 by 500 matrix, one number for each pixel. Its rank is only 10. You keep ten columns and ten rows instead, and rebuild it as a sum of ten pieces{" "}
      <M>{r`\mathbf u\mathbf v^\top`}</M>. How many numbers do you keep? How many percent of the original is that?</>,
    answer: r`15000,\ \ 3`, verify: "15000, 3",
    solution: (
      <Solve
        idea={<>A matrix with rank <M>{r`r`}</M> is a sum of <M>{r`r`}</M> pieces “column times row”. So you don’t have to store every entry, only <M>{r`r`}</M> columns and <M>{r`r`}</M> rows. That’s how pictures and big tables get compressed.</>}
        steps={[
          { do: <>One piece needs a column with 1000 numbers and a row with 500.</>, math: r`1000 + 500 = 1500` },
          { do: <>Rank 10 means ten such pieces.</>, math: r`10 \cdot 1500 = 15000` },
          { do: <>The full picture has this many numbers.</>, math: r`1000 \cdot 500 = 500000` },
          { do: <>Divide the two numbers to compare them.</>, math: r`\frac{15000}{500000} = 0.03 = 3\%` },
        ]}
        check={<>At what rank does it stop paying off? When <M>{r`1500r = 500000`}</M>, so <M>{r`r \approx 333`}</M>. Rank 10 is far below that, so a small percentage is believable. As a rough check, 1500 of 500000 is 0.3%, and ten times that is 3%.</>}
      />
    ),
  },
  {
    id: "nu-b8", band: 2, many: true,
    statement: <><M>A</M> has real entries, 7 rows and 3 columns, and its columns are independent. Which are true?</>,
    options: opts(<><M>{r`AA^\top`}</M> has an inverse.</>, <><M>{r`A^\top A`}</M> has an inverse.</>, <>If <M>{r`A\mathbf x = A\mathbf y`}</M>, then <M>{r`\mathbf x = \mathbf y`}</M>.</>, <><M>{r`\operatorname{rank}(AB) = \operatorname{rank}B`}</M> for every matrix <M>B</M> with 3 rows.</>),
    verify: "B, C, D",
    solution: (
      <Solve
        idea={<>Independent columns mean rank 3, so nullity <M>{r`3 - 3 = 0`}</M>: only <M>{r`\mathbf 0`}</M> is squashed. So <M>{r`A`}</M> loses nothing, and different inputs have different outputs. But <M>{r`A`}</M> can’t reach everything, since 3 columns fill only a small part of a space with 7 dimensions.</>}
        choices={[
          <><M>{r`AA^\top`}</M> is 7 by 7, but its rank is only 3. A square matrix with an inverse needs full rank, 7.</>,
          <><M>{r`A^\top A`}</M> is 3 by 3 and has rank 3, full rank. So it has an inverse.</>,
          <><M>{r`A\mathbf x = A\mathbf y`}</M> gives <M>{r`A(\mathbf x - \mathbf y) = \mathbf 0`}</M>. The null space holds only <M>{r`\mathbf 0`}</M>, so <M>{r`\mathbf x = \mathbf y`}</M>.</>,
          <><M>{r`AB\mathbf x = \mathbf 0`}</M> forces <M>{r`B\mathbf x = \mathbf 0`}</M>, for the same reason. So <M>{r`AB`}</M> and <M>{r`B`}</M> have the same null space and the same number of columns, and therefore the same rank.</>,
        ]}
        right="B, C, D"
        check={<>Take the first three columns of the 7 by 7 matrix <M>{r`I`}</M> as <M>{r`A`}</M>. Then <M>{r`A^\top A = I`}</M> with 3 rows, which has an inverse, and <M>{r`AA^\top`}</M> is diagonal with 1, 1, 1, 0, 0, 0, 0, which has none.</>}
      />
    ),
  },
  {
    id: "nu-c1", band: 3,
    statement: <>Three matrices are 100 by 100. In row <M>i</M> and column <M>j</M>, the first has the entry <M>{r`i + j`}</M>, the second <M>{r`(i + j)^2`}</M>, and the third <M>{r`2^{i + j}`}</M>. What are their ranks?</>,
    hints: [<span key="1">Don&rsquo;t eliminate. Try to write each entry as something with <M>i</M>, times something with <M>j</M>.</span>, <span key="2">A product like that is one rank-one piece. How many pieces does each entry need?</span>],
    answer: r`2,\ \ 3,\ \ 1`, verify: "2, 3, 1",
    technique: "split the entry into products of a row part and a column part",
    solution: (
      <Solve
        idea={<>Don’t eliminate a 100 by 100 matrix. Write the entry as a sum of products “something with <M>{r`i`}</M> times something with <M>{r`j`}</M>”. Each such product is one piece of rank 1. So the number of products is an upper limit for the rank. Then make sure that none of them is spare.</>}
        steps={[
          { do: <>The first entry is a sum of two products.</>, math: r`i + j = i \cdot 1 + 1 \cdot j \quad\Rightarrow\quad \text{rank} \le 2` },
          { do: <>Multiply out the second entry. It’s a sum of three products, each a number from <M>{r`i`}</M> times one from <M>{r`j`}</M>.</>, math: r`(i + j)^2 = i^2 \cdot 1 + 2i \cdot j + 1 \cdot j^2 \quad\Rightarrow\quad \text{rank} \le 3` },
          { do: <>The third is a single product.</>, math: r`2^{i + j} = 2^i \cdot 2^j \quad\Rightarrow\quad \text{rank } 1` },
          { do: <>Are the limits reached? The columns that appear hold <M>{r`1`}</M>, <M>{r`i`}</M> and <M>{r`i^2`}</M>. If a mix <M>{r`a + bi + ci^2`}</M> were 0 for all 100 values of <M>{r`i`}</M>, a quadratic would have 100 roots. It can have 2 at most. So they’re independent, and the ranks are</>, math: r`2, \quad 3, \quad 1` },
        ]}
        check={<>Look at the upper left corners. For the first matrix, <M>{r`\begin{vmatrix}2&3\\3&4\end{vmatrix} = 8 - 9 = -1`}</M> isn’t 0, so its rank is at least 2. For the second, <M>{r`\begin{vmatrix}4&9&16\\9&16&25\\16&25&36\end{vmatrix} = -8`}</M> isn’t 0, so its rank is at least 3.</>}
      />
    ),
  },
  {
    id: "nu-c2", band: 3,
    statement: <><M>A</M> is 6 by 6 with rank 4. What&rsquo;s the smallest possible rank of <M>{r`A^2`}</M>? And of <M>{r`A^3`}</M>?</>,
    hints: [<span key="1">How many dimensions can <M>A</M> wipe out each time you apply it?</span>, <span key="2">Use the lower bound for a product twice: for <M>{r`A \cdot A`}</M>, and then for <M>{r`A \cdot A^2`}</M>.</span>],
    answer: r`2,\ \ 0`, verify: "2, 0",
    technique: "each application loses at most the nullity",
    solution: (
      <Solve
        idea={<>When <M>{r`A`}</M> acts once more, it can only lose what lies in its null space. The null space has dimension <M>{r`6 - 4 = 2`}</M>. So each further multiplication can lower the rank by 2 at most.</>}
        steps={[
          { do: <>Rank and nullity add up to 6. So the nullity of <M>{r`A`}</M> is</>, math: r`6 - 4 = 2` },
          { do: <>From <M>{r`A`}</M> to <M>{r`A^2`}</M> the rank falls by at most 2.</>, math: r`4 - 2 = 2` },
          { do: <>From <M>{r`A^2`}</M> to <M>{r`A^3`}</M> again by at most 2.</>, math: r`2 - 2 = 0` },
          { do: <>Can it really fall that fast? Let <M>{r`A`}</M> push the basis vectors along two chains.</>, math: r`\mathbf e_3 \to \mathbf e_2 \to \mathbf e_1 \to \mathbf 0, \qquad \mathbf e_6 \to \mathbf e_5 \to \mathbf e_4 \to \mathbf 0`, why: <>After one push, <M>{r`\mathbf e_2, \mathbf e_1, \mathbf e_5, \mathbf e_4`}</M> are left: rank 4. After two, <M>{r`\mathbf e_1`}</M> and <M>{r`\mathbf e_4`}</M>: rank 2. After three, nothing.</> },
        ]}
        check={<>“Smallest possible” doesn’t mean “always”. A diagonal matrix with four ones and two zeros has rank 4, and it’s its own square. So there the rank never falls.</>}
      />
    ),
  },
  {
    id: "nu-c3", band: 3,
    statement: <><M>A</M> is 3 by 5, <M>B</M> is 5 by 3, and <M>{r`AB = I`}</M>. Find the rank, the nullity and the trace of <M>{r`BA`}</M>.</>,
    hints: [<span key="1">You don&rsquo;t need the entries. Put <M>{r`BA`}</M> between two more factors, so that you can use <M>{r`AB = I`}</M>.</span>, <span key="2">What is <M>{r`A(BA)B`}</M>? A product can&rsquo;t have a larger rank than one of its factors.</span>],
    answer: r`3,\ \ 2,\ \ 3`, verify: "3, 2, 3",
    technique: "regroup a product so that the known part appears",
    solution: (
      <Solve
        idea={<>You don’t know <M>{r`A`}</M> or <M>{r`B`}</M>, only that <M>{r`AB = I`}</M>. For <M>{r`BA`}</M>, three facts help. A product has at most the rank of each factor. Rank plus nullity is the number of columns. And the trace doesn’t care about the order: <M>{r`\operatorname{tr}(BA) = \operatorname{tr}(AB)`}</M>.</>}
        steps={[
          { do: <><M>{r`BA`}</M> is <M>{r`(5 \times 3)(3 \times 5)`}</M>, so it’s 5 by 5. The inner size is 3, so its rank is at most 3.</>, math: r`\operatorname{rank}(BA) \le 3` },
          { do: <>Put <M>{r`BA`}</M> between <M>{r`A`}</M> and <M>{r`B`}</M>.</>, math: r`A(BA)B = (AB)(AB) = I`, why: <><M>{r`I`}</M> has rank 3, and a product can’t have more rank than any of its factors. So <M>{r`BA`}</M> has at least rank 3.</> },
          { do: <>So the rank is 3, and the nullity is</>, math: r`5 - 3 = 2` },
          { do: <>The trace is the trace of the 3 by 3 matrix <M>{r`I`}</M>.</>, math: r`\operatorname{tr}(BA) = \operatorname{tr}(AB) = 1 + 1 + 1 = 3` },
        ]}
        check={<>The simplest case: <M>{r`A`}</M> keeps the first three entries of its input, and <M>{r`B`}</M> appends two zeros. Then <M>{r`AB = I`}</M>, and <M>{r`BA`}</M> is diagonal with 1, 1, 1, 0, 0. Rank 3, nullity 2, trace 3.</>}
      />
    ),
  },
  {
    id: "nu-c4", band: 3,
    statement: <>100 people sit in a circle. Each writes down how many days older the next person is than they are (negative if younger). A 100 by 100 matrix <M>D</M> turns the ages into these 100 numbers. What&rsquo;s its nullity? If the
      first 99 people write 1, 2, 3, and so on up to 99, what must the last one write?</>,
    hints: [<span key="1">Which ages would <M>D</M> turn into nothing but zeros?</span>, <span key="2">Rank 99 leaves one condition on the outputs. What happens if you add up all 100 numbers?</span>],
    answer: r`1,\ \ -4950`, verify: "1, -4950",
    technique: "the left null space says which outputs are possible",
    solution: (
      <Solve
        idea={<>You could write a 100 by 100 matrix. But think about what it does. The <strong>null space</strong> answers: for which ages are all differences 0? The <strong>left null space</strong> answers: which combination of the 100 answers is always 0? In a circle, the second question has an obvious answer.</>}
        steps={[
          { do: <>All differences are 0 only if each person is as old as the next. So all 100 ages are equal, and only that common age is free.</>, math: r`\text{nullity} = 1` },
          { do: <>Add up all 100 answers. Each age appears once with a plus (as “the next person”) and once with a minus (as “oneself”). So the sum is always 0.</>, math: r`(x_2 - x_1) + (x_3 - x_2) + \cdots + (x_1 - x_{100}) = 0` },
          { do: <>The first 99 answers add up to</>, math: r`1 + 2 + \cdots + 99 = \frac{99 \cdot 100}{2} = 4950` },
          { do: <>The last one has to bring the sum back to 0.</>, math: r`-4950` },
        ]}
        check={<>Try three people. If the first two write 1 and 2, their ages are <M>{r`x`}</M>, <M>{r`x + 1`}</M> and <M>{r`x + 3`}</M>. The last one looks at the first: <M>{r`x - (x + 3) = -3`}</M>. And <M>{r`1 + 2 - 3 = 0`}</M>.</>}
      />
    ),
  },
];
