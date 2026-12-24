import { M, MathBlock } from "@/components/Math";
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
      <>
        <MathBlock>{r`7 - 3 = 4, \qquad \operatorname{rank}A^\top = \operatorname{rank}A = 3, \qquad 4 - 3 = 1.`}</MathBlock>
        <p><strong>Check:</strong> <M>{r`A^\top`}</M> has 4 columns, one for each row of <M>A</M>. So its rank and its nullity must add up to 4.</p>
      </>
    ),
  },
  {
    id: "nu-a2", band: 1, many: true,
    statement: <><M>A</M> has 6 rows and 4 columns. Which are certain?</>,
    options: opts(<>The rank and the nullity of <M>A</M> add up to 6.</>, <>The nullity of <M>{r`A^\top`}</M> is at least 2.</>, <>If the nullity of <M>A</M> is 0, its rank is 4.</>, <>The vectors in the column space have 4 entries.</>),
    verify: "B, C",
    solution: (
      <>
        <p>B: the rank is at most 4, so <M>{r`6 - \operatorname{rank}A`}</M> is at least 2. C: <M>{r`4 - 0 = 4`}</M>.</p>
        <p><strong>A</strong> takes the wrong side. They add up to the number of columns, 4. For the zero matrix that&rsquo;s <M>{r`0 + 4`}</M>.</p>
        <p><strong>D</strong> is wrong as well. Each column has one entry for each of the 6 rows. The vectors with 4 entries are the inputs.</p>
        <p><strong>Check:</strong> six rows with four entries are always dependent. That&rsquo;s another way to see B: at least two of the rows are spare.</p>
      </>
    ),
  },
  {
    id: "nu-a3", band: 1,
    statement: <>The matrix <M>{r`\begin{pmatrix}2&4&6\\3&a&9\\1&2&b\end{pmatrix}`}</M> has rank 1. Find <M>a</M>, <M>b</M> and the nullity.</>,
    answer: r`6,\ \ 3,\ \ 2`, verify: "6, 3, 2",
    solution: (
      <>
        <p>With rank 1, every row is a multiple of the first. The second row is <M>{r`\tfrac32`}</M> times it, so <M>{r`a = 6`}</M>. The third is <M>{r`\tfrac12`}</M> times it, so <M>{r`b = 3`}</M>. The nullity
          is <M>{r`3 - 1 = 2`}</M>.</p>
        <p><strong>Check:</strong> the columns must be multiples of each other too: <M>{r`(4, 6, 2) = 2 \cdot (2, 3, 1)`}</M> and <M>{r`(6, 9, 3) = 3 \cdot (2, 3, 1)`}</M>.</p>
      </>
    ),
  },
  {
    id: "nu-a4", band: 1,
    statement: <>Split <M>{r`(4, 3)`}</M> into a part in the row space and a part in the null space of <M>{r`\begin{pmatrix}1&2\\3&6\end{pmatrix}`}</M>. Give the row space part first.</>,
    answer: r`(2, 4),\ \ (2, -1)`, verify: "2, 4, 2, -1",
    solution: (
      <>
        <p>The row space is the line through <M>{r`(1, 2)`}</M>. Take the shadow of the input on it, and subtract:</p>
        <MathBlock>{r`\frac{4 \cdot 1 + 3 \cdot 2}{1 + 4}\,(1, 2) = (2, 4), \qquad (4, 3) - (2, 4) = (2, -1).`}</MathBlock>
        <p><strong>Check:</strong> <M>{r`(2, -1)`}</M> gives 0 with both rows. So <M>{r`(4, 3)`}</M> and <M>{r`(2, 4)`}</M> have the same output, <M>{r`(10, 30)`}</M>.</p>
      </>
    ),
  },
  {
    id: "nu-a5", band: 1, many: true,
    statement: <><M>A</M> is a square matrix with real entries. Which of these always have the same rank as <M>A</M>?</>,
    options: opts(<M>{r`2A^\top`}</M>, <M>{r`A^2`}</M>, <M>{r`A^\top A`}</M>, <M>{r`A + I`}</M>),
    verify: "A, C",
    solution: (
      <>
        <p>A: transposing keeps the rank, and so does a factor that isn&rsquo;t 0. C: <M>{r`A^\top A`}</M> has the same null space as <M>A</M> and the same number of columns.</p>
        <p><strong>B</strong> fails for <M>{r`N = \begin{pmatrix}0&1\\0&0\end{pmatrix}`}</M>. It has rank 1, and <M>{r`N^2 = 0`}</M>.</p>
        <p><strong>D</strong> fails for <M>{r`A = 0`}</M>. The rank goes from 0 to full.</p>
        <p><strong>Check:</strong> for this <M>N</M>, <M>{r`N^\top N = \begin{pmatrix}0&0\\0&1\end{pmatrix}`}</M> really has rank 1.</p>
      </>
    ),
  },
  {
    id: "nu-b1", band: 2,
    statement: <><M>{r`A = \begin{pmatrix}1&2\\3&1\\1&-3\end{pmatrix}`}</M>. The left null space is a line. Find the first two entries of the vector on it whose last entry is 1. Then find the <M>k</M> for which{" "}
      <M>{r`(5, 5, k)`}</M> is in the column space.</>,
    answer: r`2,\ \ -1,\ \ -5`, verify: "2, -1, -5",
    solution: (
      <>
        <p>You want a combination of the rows that gives 0. Eliminate: <M>{r`R_2 - 3R_1 = (0, -5)`}</M> and <M>{r`R_3 - R_1 = (0, -5)`}</M>. They&rsquo;re equal, so</p>
        <MathBlock>{r`(R_3 - R_1) - (R_2 - 3R_1) = 2R_1 - R_2 + R_3 = \mathbf 0.`}</MathBlock>
        <p>The vector is <M>{r`(2, -1, 1)`}</M>. A reachable output is perpendicular to it: <M>{r`10 - 5 + k = 0`}</M>.</p>
        <p><strong>Check:</strong> <M>{r`(5, 5, -5)`}</M> is the first column plus twice the second.</p>
      </>
    ),
  },
  {
    id: "nu-b2", band: 2, many: true,
    statement: <>Elimination from top to bottom, without swaps, turns the 3 by 4 matrix <M>A</M> into <M>{r`U = \begin{pmatrix}1&2&0&3\\0&0&1&4\\0&0&0&0\end{pmatrix}`}</M>. Which are sure to be a basis?</>,
    options: opts(<>columns 1 and 3 of <M>A</M>, for the column space of <M>A</M></>, <>columns 1 and 3 of <M>U</M>, for the column space of <M>A</M></>, <>rows 1 and 2 of <M>U</M>, for the row space of <M>A</M></>, <>rows 1 and 2 of <M>A</M>, for the row space of <M>A</M></>),
    verify: "A, C, D",
    solution: (
      <>
        <p>A: the pivots tell you which columns of <M>A</M> are independent. C: row moves keep the span of the rows.</p>
        <p>D: without swaps, the first two rows of <M>U</M> are made only from the first two rows of <M>A</M>. So these two span the same plane.</p>
        <p><strong>B</strong> fails when the third row of <M>A</M> equals the first. Then the first column of <M>A</M> is <M>{r`(1, 0, 1)`}</M>, but every column of <M>U</M> ends with 0.</p>
        <p><strong>Check:</strong> D does need the words &ldquo;without swaps&rdquo;. If the first two rows of <M>A</M> were equal, they couldn&rsquo;t be a basis, and you&rsquo;d have to swap to get this <M>U</M>.</p>
      </>
    ),
  },
  {
    id: "nu-b3", band: 2,
    statement: <>For which <M>k</M> does <M>{r`\begin{pmatrix}1&1&2&1\\2&k&4&2\\3&3&k+4&3\end{pmatrix}`}</M> have a rank smaller than 3? What&rsquo;s the rank then?</>,
    answer: r`2,\ \ 1`, verify: "2, 1",
    solution: (
      <>
        <p>Subtract 2 times and 3 times the first row:</p>
        <MathBlock>{r`\begin{pmatrix}1&1&2&1\\0&k-2&0&0\\0&0&k-2&0\end{pmatrix}`}</MathBlock>
        <p>For <M>{r`k = 2`}</M> both of the other pivots disappear at once. One pivot is left.</p>
        <p><strong>Check:</strong> for <M>{r`k = 2`}</M> the rows are <M>{r`(1, 1, 2, 1)`}</M>, twice that and three times that.</p>
      </>
    ),
  },
  {
    id: "nu-b4", band: 2,
    statement: <><M>A</M> is a square matrix with <M>{r`A^2 = 0`}</M>. What&rsquo;s the largest rank it can have if it&rsquo;s 5 by 5? And if it&rsquo;s 8 by 8?</>,
    answer: r`2,\ \ 4`, verify: "2, 4",
    solution: (
      <>
        <p>This is <M>{r`AB = 0`}</M> with <M>{r`B = A`}</M>: every column of <M>A</M> lies in its own null space. So <M>{r`2\operatorname{rank}A \le n`}</M>. That allows 2 for <M>{r`n = 5`}</M> and 4 for{" "}
          <M>{r`n = 8`}</M>.</p>
        <p>Both are reached. Put ones only in the upper right corner, so that the last entries of the input become the first entries of the output and everything else becomes 0. The second time there&rsquo;s
          nothing left to move up.</p>
        <p><strong>Check:</strong> for <M>{r`n = 2`}</M> that&rsquo;s <M>{r`\begin{pmatrix}0&1\\0&0\end{pmatrix}`}</M>, with rank 1.</p>
      </>
    ),
  },
  {
    id: "nu-b5", band: 2,
    statement: <><M>A</M> has real entries, 6 rows, 4 columns and rank 3. Find the nullity of <M>{r`A^\top A`}</M>, the rank of <M>{r`AA^\top`}</M> and the nullity of <M>{r`AA^\top`}</M>.</>,
    answer: r`1,\ \ 3,\ \ 3`, verify: "1, 3, 3",
    solution: (
      <>
        <p>Both products have rank 3, like <M>A</M>. But <M>{r`A^\top A`}</M> is 4 by 4 and <M>{r`AA^\top`}</M> is 6 by 6:</p>
        <MathBlock>{r`4 - 3 = 1, \qquad 6 - 3 = 3.`}</MathBlock>
        <p><strong>Check:</strong> <M>{r`A^\top A`}</M> has the null space of <M>A</M>, and <M>{r`AA^\top`}</M> has the left null space of <M>A</M>. Their dimensions are <M>{r`4 - 3`}</M> and <M>{r`6 - 3`}</M>.</p>
      </>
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
      <>
        <p>A: each piece has rank 1, so together at most 2, and <M>{r`5 - 2 = 3`}</M>. D: <M>{r`A\mathbf x = (\mathbf v \cdot \mathbf x)\,\mathbf u + (\mathbf z \cdot \mathbf x)\,\mathbf w`}</M>, and both numbers are 0.</p>
        <p><strong>B</strong> fails for <M>{r`\mathbf v = \mathbf z`}</M>. Then <M>{r`A = (\mathbf u + \mathbf w)\mathbf v^\top`}</M> has rank 1.</p>
        <p><strong>C</strong> fails as soon as the second piece brings another direction. With <M>{r`\mathbf u = \mathbf v = \mathbf e_1`}</M> and <M>{r`\mathbf w = \mathbf z = \mathbf e_2`}</M>, the second column of{" "}
          <M>A</M> is <M>{r`\mathbf e_2`}</M>.</p>
        <p><strong>Check:</strong> for rank 2 you need both pairs independent, <M>{r`\mathbf u, \mathbf w`}</M> and <M>{r`\mathbf v, \mathbf z`}</M>.</p>
      </>
    ),
  },
  {
    id: "nu-b7", band: 2,
    statement: <>A picture is stored as a 1000 by 500 matrix, one number for each pixel. Its rank is only 10. You keep ten columns and ten rows instead, and rebuild it as a sum of ten pieces{" "}
      <M>{r`\mathbf u\mathbf v^\top`}</M>. How many numbers do you keep? How many percent of the original is that?</>,
    answer: r`15000,\ \ 3`, verify: "15000, 3",
    solution: (
      <>
        <p>Each piece needs a column with 1000 numbers and a row with 500:</p>
        <MathBlock>{r`10 \cdot (1000 + 500) = 15\,000, \qquad \frac{15\,000}{500\,000} = 0.03.`}</MathBlock>
        <p><strong>Check:</strong> it stops paying off when <M>{r`1500r`}</M> reaches 500 000. That&rsquo;s at a rank of about 333.</p>
      </>
    ),
  },
  {
    id: "nu-b8", band: 2, many: true,
    statement: <><M>A</M> has real entries, 7 rows and 3 columns, and its columns are independent. Which are true?</>,
    options: opts(<><M>{r`AA^\top`}</M> has an inverse.</>, <><M>{r`A^\top A`}</M> has an inverse.</>, <>If <M>{r`A\mathbf x = A\mathbf y`}</M>, then <M>{r`\mathbf x = \mathbf y`}</M>.</>, <><M>{r`\operatorname{rank}(AB) = \operatorname{rank}B`}</M> for every matrix <M>B</M> with 3 rows.</>),
    verify: "B, C, D",
    solution: (
      <>
        <p>The rank is 3, so the nullity is 0. B: <M>{r`A^\top A`}</M> is 3 by 3 with rank 3. C: <M>{r`\mathbf x - \mathbf y`}</M> is in the null space, so it&rsquo;s <M>{r`\mathbf 0`}</M>.</p>
        <p>D: <M>{r`AB\mathbf x = \mathbf 0`}</M> forces <M>{r`B\mathbf x = \mathbf 0`}</M>. So <M>{r`AB`}</M> and <M>B</M> have the same null space and the same number of columns, and that means the same rank.</p>
        <p><strong>A</strong> is wrong. <M>{r`AA^\top`}</M> is 7 by 7, and its rank is only 3. If the columns of <M>A</M> are the first three columns of <M>I</M>, then <M>{r`AA^\top`}</M> has four rows of zeros.</p>
        <p><strong>Check:</strong> the bounds agree with D: <M>{r`3 + \operatorname{rank}B - 3 \le \operatorname{rank}(AB) \le \operatorname{rank}B`}</M>.</p>
      </>
    ),
  },
  {
    id: "nu-c1", band: 3,
    statement: <>Three matrices are 100 by 100. In row <M>i</M> and column <M>j</M>, the first has the entry <M>{r`i + j`}</M>, the second <M>{r`(i + j)^2`}</M>, and the third <M>{r`2^{i + j}`}</M>. What are their ranks?</>,
    hints: [<span key="1">Don&rsquo;t eliminate. Try to write each entry as something with <M>i</M>, times something with <M>j</M>.</span>, <span key="2">A product like that is one rank-one piece. How many pieces does each entry need?</span>],
    answer: r`2,\ \ 3,\ \ 1`, verify: "2, 3, 1",
    technique: "split the entry into products of a row part and a column part",
    solution: (
      <>
        <MathBlock>{r`i + j = i \cdot 1 + 1 \cdot j, \qquad (i + j)^2 = i^2 \cdot 1 + 2i \cdot j + 1 \cdot j^2, \qquad 2^{i + j} = 2^i \cdot 2^j.`}</MathBlock>
        <p>So the ranks are at most 2, 3 and 1. They aren&rsquo;t smaller, because the vectors with the entries <M>{r`1`}</M>, <M>{r`i`}</M> and <M>{r`i^2`}</M> are independent: a quadratic that isn&rsquo;t zero
          everywhere has at most two roots, not 100.</p>
        <p><strong>Check:</strong> the upper left corner of the second one, <M>{r`\begin{vmatrix}4&9&16\\9&16&25\\16&25&36\end{vmatrix} = -8`}</M>, isn&rsquo;t 0. So its rank is at least 3.</p>
      </>
    ),
  },
  {
    id: "nu-c2", band: 3,
    statement: <><M>A</M> is 6 by 6 with rank 4. What&rsquo;s the smallest possible rank of <M>{r`A^2`}</M>? And of <M>{r`A^3`}</M>?</>,
    hints: [<span key="1">How many dimensions can <M>A</M> wipe out each time you apply it?</span>, <span key="2">Use the lower bound for a product twice: for <M>{r`A \cdot A`}</M>, and then for <M>{r`A \cdot A^2`}</M>.</span>],
    answer: r`2,\ \ 0`, verify: "2, 0",
    technique: "each application loses at most the nullity",
    solution: (
      <>
        <p>The nullity is 2, so the rank drops by at most 2 each time:</p>
        <MathBlock>{r`4 + 4 - 6 = 2, \qquad 4 + 2 - 6 = 0.`}</MathBlock>
        <p>Both really happen. Let <M>A</M> push <M>{r`\mathbf e_3 \to \mathbf e_2 \to \mathbf e_1 \to \mathbf 0`}</M> and <M>{r`\mathbf e_6 \to \mathbf e_5 \to \mathbf e_4 \to \mathbf 0`}</M>. After one push 4 vectors are left,
          then 2, then none.</p>
        <p><strong>Check:</strong> the rank doesn&rsquo;t have to drop at all. A diagonal matrix with four ones and two zeros is its own square.</p>
      </>
    ),
  },
  {
    id: "nu-c3", band: 3,
    statement: <><M>A</M> is 3 by 5, <M>B</M> is 5 by 3, and <M>{r`AB = I`}</M>. Find the rank, the nullity and the trace of <M>{r`BA`}</M>.</>,
    hints: [<span key="1">You don&rsquo;t need the entries. Put <M>{r`BA`}</M> between two more factors, so that you can use <M>{r`AB = I`}</M>.</span>, <span key="2">What is <M>{r`A(BA)B`}</M>? A product can&rsquo;t have a larger rank than one of its factors.</span>],
    answer: r`3,\ \ 2,\ \ 3`, verify: "3, 2, 3",
    technique: "regroup a product so that the known part appears",
    solution: (
      <>
        <p><M>{r`A(BA)B = (AB)(AB) = I`}</M> has rank 3. So <M>{r`BA`}</M> has rank at least 3. It can&rsquo;t have more, since <M>A</M> has only 3 rows. The nullity is <M>{r`5 - 3 = 2`}</M>.</p>
        <p>And the trace doesn&rsquo;t care about the order: <M>{r`\operatorname{tr}(BA) = \operatorname{tr}(AB) = 3`}</M>.</p>
        <p><strong>Check:</strong> the simplest case. <M>A</M> keeps the first three entries, and <M>B</M> appends two zeros. Then <M>{r`BA`}</M> is diagonal with <M>{r`1, 1, 1, 0, 0`}</M>.</p>
      </>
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
      <>
        <p>All differences are 0 only if everybody has the same age. So the null space is the line through <M>{r`(1, 1, \dots, 1)`}</M>, and the nullity is 1.</p>
        <p>In the sum of all the numbers, each age appears once with a plus and once with a minus. So the sum is always 0, and the vector of ones is in the left null space:</p>
        <MathBlock>{r`1 + 2 + \cdots + 99 = \frac{99 \cdot 100}2 = 4950.`}</MathBlock>
        <p>The last one has to write −4950.</p>
        <p><strong>Check:</strong> the left null space has dimension <M>{r`100 - 99 = 1`}</M>. So there&rsquo;s no second condition hidden somewhere.</p>
      </>
    ),
  },
];
