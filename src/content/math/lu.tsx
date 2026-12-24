import { M, MathBlock } from "@/components/Math";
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
      <>
        <p>The multiplier is <M>{r`\tfrac42 = 2`}</M>, and <M>{r`7 - 2 \cdot 3 = 1`}</M> remains.</p>
        <p><strong>Check:</strong> <M>{r`\begin{pmatrix}1&0\\2&1\end{pmatrix}\begin{pmatrix}2&3\\0&1\end{pmatrix}`}</M> has the second row <M>{r`(4, 7)`}</M>.</p>
      </>
    ),
  },
  {
    id: "lu-a2", band: 1,
    statement: <>Elimination gives the pivots 2, −1 and 3. What&rsquo;s the determinant if you used two row swaps? And if you used one?</>,
    answer: r`-6,\ \ 6`, verify: "-6, 6",
    solution: (
      <>
        <p>The product of the pivots is −6. Two swaps cancel, and one changes the sign.</p>
        <p><strong>Check:</strong> only whether the number of swaps is even or odd matters.</p>
      </>
    ),
  },
  {
    id: "lu-a3", band: 1, many: true,
    statement: <>You eliminate without swaps, and get <M>{r`A = LU`}</M> with ones on the diagonal of <M>L</M>. Which are true?</>,
    options: opts(<>The entries of <M>L</M> below the diagonal are the multipliers.</>, <><M>U</M> is the echelon form that elimination ends with.</>, <>Every square matrix can be written that way.</>, <><M>{r`\det A`}</M> is the product of the diagonal of <M>U</M>.</>),
    verify: "A, B, D",
    solution: (
      <>
        <p>A and B say what <M>L</M> and <M>U</M> are. D follows because <M>{r`\det L = 1`}</M>.</p>
        <p><strong>C</strong> fails for <M>{r`\begin{pmatrix}0&1\\1&0\end{pmatrix}`}</M>, where you need a swap.</p>
        <p><strong>Check:</strong> with swaps allowed, <M>{r`PA = LU`}</M> does work for every square matrix.</p>
      </>
    ),
  },
  {
    id: "lu-a4", band: 1,
    statement: <>Solve <M>{r`\begin{pmatrix}1&0&0\\2&1&0\\-1&3&1\end{pmatrix}\mathbf y = \begin{pmatrix}1\\5\\6\end{pmatrix}`}</M>.</>,
    answer: r`(1, 3, -2)`, verify: "1, 3, -2",
    solution: (
      <>
        <MathBlock>{r`y_1 = 1, \qquad y_2 = 5 - 2 = 3, \qquad y_3 = 6 + 1 - 9 = -2.`}</MathBlock>
        <p><strong>Check:</strong> from the top down, each line has one new unknown.</p>
      </>
    ),
  },
  {
    id: "lu-a5", band: 1,
    statement: <>For which <M>k</M> does <M>{r`\begin{pmatrix}1&2&3\\2&k&1\\3&1&5\end{pmatrix}`}</M> have no <M>{r`LU`}</M> without a row swap?</>,
    answer: "4", verify: "4",
    solution: (
      <>
        <p>The first pivot is 1. The second is <M>{r`k - 4`}</M>, and there&rsquo;s a −5 below it that has to be cleared.</p>
        <p><strong>Check:</strong> the upper left 2 by 2 determinant is <M>{r`k - 4`}</M> as well.</p>
      </>
    ),
  },
  {
    id: "lu-b1", band: 2,
    statement: <>Find <M>{r`l_{21}, l_{31}, l_{32}`}</M> for <M>{r`\begin{pmatrix}1&2&3\\2&5&8\\3&8&14\end{pmatrix}`}</M>.</>,
    answer: r`2,\ \ 3,\ \ 2`, verify: "2, 3, 2",
    solution: (
      <>
        <p>Column 1: multipliers 2 and 3, and the rows become <M>{r`(0, 1, 2)`}</M> and <M>{r`(0, 2, 5)`}</M>. Column 2: multiplier 2, and <M>{r`(0, 0, 1)`}</M> remains.</p>
        <p><strong>Check:</strong> the matrix is symmetric with pivots 1, 1, 1. So <M>{r`U = L^\top`}</M>, and the first row <M>{r`(1, 2, 3)`}</M> already shows two of the answers.</p>
      </>
    ),
  },
  {
    id: "lu-b2", band: 2,
    statement: <><M>{r`A = \begin{pmatrix}1&0\\3&1\end{pmatrix}\begin{pmatrix}2&1\\0&4\end{pmatrix}`}</M>. Solve <M>{r`A\mathbf x = (4, 20)`}</M> without multiplying the two matrices.</>,
    answer: r`(1, 2)`, verify: "1, 2",
    solution: (
      <>
        <MathBlock>{r`\mathbf y = (4,\ 20 - 12) = (4, 8), \qquad x_2 = \tfrac84 = 2, \qquad x_1 = \tfrac{4 - 2}2 = 1.`}</MathBlock>
        <p><strong>Check:</strong> <M>{r`U\mathbf x = (4, 8)`}</M> and <M>{r`L(4, 8) = (4, 20)`}</M>.</p>
      </>
    ),
  },
  {
    id: "lu-b3", band: 2,
    statement: <>Write <M>{r`\begin{pmatrix}2&4\\6&15\end{pmatrix}`}</M> as <M>{r`LDU`}</M>, with ones on the diagonals of <M>L</M> and <M>U</M>. Find <M>{r`l_{21}`}</M>, the two entries of <M>D</M>, and{" "}
      <M>{r`u_{12}`}</M>.</>,
    answer: r`3,\ \ 2,\ \ 3,\ \ 2`, verify: "3, 2, 3, 2",
    solution: (
      <>
        <p>Multiplier 3, pivots 2 and <M>{r`15 - 12 = 3`}</M>. Then divide the first row of <M>{r`LU`}</M>&rsquo;s right factor by its pivot: <M>{r`(2, 4) = 2(1, 2)`}</M>.</p>
        <p><strong>Check:</strong> <M>{r`l_{21} \cdot 2 \cdot u_{12} + 3 = 12 + 3 = 15`}</M>.</p>
      </>
    ),
  },
  {
    id: "lu-b4", band: 2,
    statement: <>For <M>{r`A = \begin{pmatrix}1&4\\2&2\end{pmatrix}`}</M>, first swap the rows so that the larger entry becomes the pivot. Find the multiplier, the second pivot, and <M>{r`\det A`}</M>.</>,
    answer: r`\tfrac12,\ \ 3,\ \ -6`, verify: "1/2, 3, -6",
    solution: (
      <>
        <MathBlock>{r`PA = \begin{pmatrix}2&2\\1&4\end{pmatrix}, \qquad l = \tfrac12, \qquad 4 - \tfrac12 \cdot 2 = 3, \qquad \det A = -(2 \cdot 3).`}</MathBlock>
        <p><strong>Check:</strong> <M>{r`1 \cdot 2 - 4 \cdot 2 = -6`}</M>. With the largest entry as pivot, no multiplier is ever larger than 1 in size. That keeps rounding errors small.</p>
      </>
    ),
  },
  {
    id: "lu-b5", band: 2, many: true,
    statement: <>Which matrices have an <M>{r`LU`}</M> without row swaps?</>,
    options: opts(<M>{r`\begin{pmatrix}1&2\\2&4\end{pmatrix}`}</M>, <M>{r`\begin{pmatrix}0&1\\1&0\end{pmatrix}`}</M>, <M>{r`\begin{pmatrix}2&1&0\\1&2&1\\0&1&2\end{pmatrix}`}</M>, <M>{r`\begin{pmatrix}1&1&1\\1&1&2\\1&2&1\end{pmatrix}`}</M>),
    verify: "A, C",
    solution: (
      <>
        <p>A has no inverse, and that&rsquo;s fine: <M>{r`U = \begin{pmatrix}1&2\\0&0\end{pmatrix}`}</M>. Only the last pivot is 0, and nothing stands below it. C has the pivots <M>{r`2, \tfrac32, \tfrac43`}</M>.</p>
        <p><strong>B</strong> starts with a 0. In <strong>D</strong> the second pivot is 0, with a 1 below it.</p>
        <p><strong>Check D:</strong> its upper left 2 by 2 determinant is 0.</p>
      </>
    ),
  },
  {
    id: "lu-b6", band: 2, many: true,
    statement: <>You have <M>L</M> and <M>U</M> of a large <M>{r`n \times n`}</M> matrix <M>A</M>. What can you get now with about <M>{r`n^2`}</M> multiplications or fewer?</>,
    options: opts(<>the solution of <M>{r`A\mathbf x = \mathbf b`}</M> for one <M>{r`\mathbf b`}</M></>, <>the determinant of <M>A</M></>, <>all of <M>{r`A^{-1}`}</M></>, <>the last column of <M>{r`A^{-1}`}</M></>),
    verify: "A, B, D",
    solution: (
      <>
        <p>A takes two triangular steps with <M>{r`\tfrac{n^2}2`}</M> each. B multiplies the <M>n</M> pivots. D is the solution for <M>{r`\mathbf b = (0, \dots, 0, 1)`}</M>.</p>
        <p><strong>C</strong> needs <M>n</M> such solutions, one for each column. That&rsquo;s of the order <M>{r`n^3`}</M>.</p>
        <p><strong>Check:</strong> if you double <M>n</M>, A takes 4 times as long, and finding <M>L</M> and <M>U</M> 8 times.</p>
      </>
    ),
  },
  {
    id: "lu-b7", band: 2,
    statement: <><M>{r`A = \begin{pmatrix}1&0&0\\1&1&0\\0&2&1\end{pmatrix}\begin{pmatrix}1&1&0\\0&1&1\\0&0&2\end{pmatrix}`}</M>. Find the third column of <M>{r`A^{-1}`}</M>.</>,
    answer: r`(\tfrac12, -\tfrac12, \tfrac12)`, verify: "1/2, -1/2, 1/2",
    solution: (
      <>
        <p>It solves <M>{r`A\mathbf x = (0, 0, 1)`}</M>. Down: <M>{r`\mathbf y = (0, 0, 1)`}</M>. Up:</p>
        <MathBlock>{r`x_3 = \tfrac12, \qquad x_2 = 0 - x_3 = -\tfrac12, \qquad x_1 = 0 - x_2 = \tfrac12.`}</MathBlock>
        <p><strong>Check:</strong> one column of the inverse costs one solution. You don&rsquo;t need the other two.</p>
      </>
    ),
  },
  {
    id: "lu-b8", band: 2, many: true,
    statement: <><M>A</M> has an inverse, and <M>{r`A = LU`}</M> with ones on the diagonal of <M>L</M>. Which are true?</>,
    options: opts(<>There&rsquo;s no other such <M>L</M> and <M>U</M>.</>, <M>{r`\det A = \det U`}</M>, <M>{r`A^{-1} = L^{-1}U^{-1}`}</M>, <M>{r`A^\top = U^\top L^\top`}</M>),
    verify: "A, B, D",
    solution: (
      <>
        <p>A is the second part of the proof. B: <M>{r`\det L = 1`}</M>. D: transposing reverses the order.</p>
        <p><strong>C</strong> has the wrong order. It&rsquo;s <M>{r`U^{-1}L^{-1}`}</M>.</p>
        <p><strong>Check:</strong> D is also a lower times an upper triangular matrix. But there the ones are on the diagonal of the second factor.</p>
      </>
    ),
  },
  {
    id: "lu-c1", band: 3,
    statement: <>A 10 by 10 matrix has 2 everywhere on the diagonal, −1 directly next to it, and 0 elsewhere. What&rsquo;s its determinant, and what&rsquo;s its last pivot?</>,
    hints: [<span key="1">Work out the first three pivots. Each depends only on the one before.</span>, <span key="2">Next pivot: <M>{r`2 - \tfrac1{\text{last pivot}}`}</M>. You get <M>{r`2, \tfrac32, \tfrac43, \dots`}</M></span>],
    answer: r`11,\ \ \tfrac{11}{10}`, verify: "11, 11/10",
    technique: "find the pattern of the pivots, and the product telescopes",
    solution: (
      <>
        <p>Pivot number <M>k</M> is <M>{r`\tfrac{k+1}k`}</M>, since <M>{r`2 - \tfrac{k}{k+1} = \tfrac{k+2}{k+1}`}</M>. In the product nearly everything cancels:</p>
        <MathBlock>{r`\frac21 \cdot \frac32 \cdot \frac43 \cdots \frac{11}{10} = 11.`}</MathBlock>
        <p><strong>Check:</strong> for 2 by 2 it&rsquo;s <M>{r`4 - 1 = 3`}</M>.</p>
      </>
    ),
  },
  {
    id: "lu-c2", band: 3,
    statement: <>The upper left determinants of a 3 by 3 matrix are 2 (1 by 1), 6 (2 by 2) and −12 (the whole matrix). What are its three pivots?</>,
    hints: [<span key="1">You don&rsquo;t know a single other entry. What&rsquo;s the determinant of the upper left 2 by 2 corner in terms of pivots?</span>, <span key="2">Each corner has its own <M>{r`LU`}</M>, and it&rsquo;s the corner of the big one.</span>],
    answer: r`2,\ \ 3,\ \ -2`, verify: "2, 3, -2",
    technique: "pivots are quotients of leading minors",
    solution: (
      <>
        <MathBlock>{r`2, \qquad \tfrac62 = 3, \qquad \tfrac{-12}6 = -2.`}</MathBlock>
        <p><strong>Check:</strong> the products of the first one, two and three pivots are 2, 6 and −12.</p>
      </>
    ),
  },
  {
    id: "lu-c3", band: 3,
    statement: <><M>A</M> is 5 by 5, and its entry in row <M>i</M> and column <M>j</M> is the smaller of <M>i</M> and <M>j</M>. What&rsquo;s its determinant? What&rsquo;s the sum of all entries of <M>U</M>?</>,
    hints: [<span key="1">Write the matrix down and subtract each row from the one below it.</span>, <span key="2">Row <M>i</M> minus row <M>{r`i - 1`}</M> is 0 up to column <M>{r`i - 1`}</M>, and 1 after that.</span>],
    answer: r`1,\ \ 15`, verify: "1, 15",
    technique: "subtract neighbours, and count ones",
    solution: (
      <>
        <p><M>U</M> has ones on and above the diagonal. All the pivots are 1, so the determinant is 1. And there are <M>{r`5 + 4 + 3 + 2 + 1 = 15`}</M> ones.</p>
        <p><strong>Check:</strong> <M>L</M> has ones on and below the diagonal, so <M>{r`U = L^\top`}</M>. Row <M>i</M> of <M>L</M> and column <M>j</M> of <M>U</M> share exactly{" "}
          <M>{r`\min(i, j)`}</M> ones.</p>
      </>
    ),
  },
  {
    id: "lu-c4", band: 3,
    statement: <><M>A</M> is 3 by 3 with the pivots 2, 3 and 4, without swaps. Someone adds 5 to the entry in the lower right corner. What&rsquo;s the new determinant?</>,
    hints: [<span key="1">Which steps of the elimination use that entry?</span>, <span key="2">Things are only ever subtracted from it. It&rsquo;s never a multiplier, and never in a pivot row that&rsquo;s used.</span>],
    answer: "54", verify: "54",
    technique: "follow one entry through the elimination",
    solution: (
      <>
        <p>All multipliers stay the same, and only the last pivot changes: <M>{r`4 + 5 = 9`}</M>. So <M>{r`2 \cdot 3 \cdot 9 = 54`}</M>.</p>
        <p><strong>Check:</strong> expanding along the last row, the determinant grows by 5 times the upper left 2 by 2 determinant: <M>{r`24 + 5 \cdot 6 = 54`}</M>.</p>
      </>
    ),
  },
];
