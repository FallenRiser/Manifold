import { M, MathBlock } from "@/components/Math";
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
      <>
        <p>The rows of <M>B</M> must be cut like the columns of <M>A</M>, into 2 + 4. The columns of <M>B</M> are free, and leaving them in one piece is fine too.</p>
        <p><strong>C</strong> has the right numbers in the wrong order. <M>{r`A_{11}`}</M> has 2 columns and would meet a block with 4 rows.</p>
        <p><strong>D</strong>: 2 columns would meet 3 rows. The rows of <M>A</M> are cut into 3 + 2, but they don&rsquo;t matter here.</p>
        <p><strong>Check:</strong> with A, the upper left block of the product is (3 by 2)(2 by 1) + (3 by 4)(4 by 1). Both parts are 3 by 1.</p>
      </>
    ),
  },
  {
    id: "bk-a2", band: 1,
    statement: <>Use the cut to find <M>{r`\left(\begin{array}{cc|c}1&0&2\\0&1&-1\end{array}\right)\left(\begin{array}{cc}3&1\\0&4\\\hline5&-2\end{array}\right)`}</M>, row by row.</>,
    answer: r`13,\ \ -3,\ \ -5,\ \ 6`, verify: "13, -3, -5, 6",
    solution: (
      <>
        <p>The first block is <M>I</M>, so it only copies. The second part is a column times a row:</p>
        <MathBlock>{r`\begin{pmatrix}3&1\\0&4\end{pmatrix} + \begin{pmatrix}2\\-1\end{pmatrix}\begin{pmatrix}5&-2\end{pmatrix} \qquad = \begin{pmatrix}3&1\\0&4\end{pmatrix} + \begin{pmatrix}10&-4\\-5&2\end{pmatrix}`}</MathBlock>
        <p><strong>Check:</strong> row 1 with column 1 in one go: <M>{r`3 + 0 + 10 = 13`}</M>.</p>
      </>
    ),
  },
  {
    id: "bk-a3", band: 1,
    statement: <>What are the four eigenvalues of <M>{r`\begin{pmatrix}2&1&5&7\\1&2&-4&9\\0&0&4&1\\0&0&2&3\end{pmatrix}`}</M>, in increasing order?</>,
    answer: r`1,\ \ 2,\ \ 3,\ \ 5`, verify: "1, 2, 3, 5",
    solution: (
      <>
        <p>It&rsquo;s block triangular, so 5, 7, −4 and 9 don&rsquo;t matter. The upper block has trace 4 and determinant 3: 1 and 3. The lower block has trace 7 and determinant 10: 2 and 5.</p>
        <p><strong>Check:</strong> the sum is <M>{r`1 + 2 + 3 + 5 = 11`}</M>, and so is the trace <M>{r`2 + 2 + 4 + 3`}</M>.</p>
      </>
    ),
  },
  {
    id: "bk-a4", band: 1, many: true,
    statement: <>All the blocks have fitting sizes. Which matrices are symmetric, whatever <M>A</M>, <M>B</M> and <M>D</M> are?</>,
    options: opts(<M>{r`\begin{pmatrix}0&B\\B^\top&0\end{pmatrix}`}</M>, <M>{r`\begin{pmatrix}I&B\\B&I\end{pmatrix}`}</M>, <M>{r`\begin{pmatrix}A^\top A&A^\top B\\B^\top A&B^\top B\end{pmatrix}`}</M>, <M>{r`\begin{pmatrix}A&B\\B^\top&D\end{pmatrix}`}</M>),
    verify: "A, C",
    solution: (
      <>
        <p>Transposing turns the blocks round and lets the outer two change places. So the diagonal blocks must be symmetric, and the other two must be each other&rsquo;s transpose.</p>
        <p>C passes, since <M>{r`(A^\top B)^\top = B^\top A`}</M>.</p>
        <p><strong>B</strong> fails for <M>{r`B = \begin{pmatrix}0&1\\0&0\end{pmatrix}`}</M>. Its transpose isn&rsquo;t <M>B</M>.</p>
        <p><strong>D</strong> fails as soon as <M>A</M> itself isn&rsquo;t symmetric, for instance <M>{r`A = \begin{pmatrix}0&1\\0&0\end{pmatrix}`}</M>.</p>
        <p><strong>Check:</strong> C is a matrix times its own transpose in disguise: with <M>{r`X = (A \;\; B)`}</M> it&rsquo;s <M>{r`X^\top X`}</M>.</p>
      </>
    ),
  },
  {
    id: "bk-a5", band: 1,
    statement: <><M>{r`M = \left(\begin{array}{c|cc}4&2&6\\\hline2&5&1\\6&1&10\end{array}\right)`}</M>. Find the Schur complement <M>S</M> of the block <M>{r`A = (4)`}</M>: upper left entry, the entry off the diagonal, lower right entry.
      Then give the rank of <M>M</M>.</>,
    answer: r`4,\ \ -2,\ \ 1,\ \ 2`, verify: "4, -2, 1, 2",
    solution: (
      <>
        <MathBlock>{r`S = \begin{pmatrix}5&1\\1&10\end{pmatrix} - \tfrac14\begin{pmatrix}2\\6\end{pmatrix}\begin{pmatrix}2&6\end{pmatrix} \qquad = \begin{pmatrix}5&1\\1&10\end{pmatrix} - \begin{pmatrix}1&3\\3&9\end{pmatrix} = \begin{pmatrix}4&-2\\-2&1\end{pmatrix}`}</MathBlock>
        <p><M>S</M> has determinant 0 and isn&rsquo;t 0 itself, so its rank is 1. Together: <M>{r`1 + 1 = 2`}</M>.</p>
        <p><strong>Check:</strong> <M>M</M> is symmetric, and so is <M>S</M>. That always happens, and it saves you an entry.</p>
      </>
    ),
  },
  {
    id: "bk-b1", band: 2,
    statement: <><M>{r`M = \left(\begin{array}{cc|c}1&1&4\\0&1&3\\\hline0&0&0\end{array}\right)`}</M>. What are the first two entries in the last column of <M>{r`M^{10}`}</M>?</>,
    answer: r`31,\ \ 3`, verify: "31, 3",
    solution: (
      <>
        <p>With <M>{r`M = \begin{pmatrix}A&B\\0&0\end{pmatrix}`}</M>, the corner of <M>{r`M^2`}</M> is <M>{r`AB + B \cdot 0 = AB`}</M>. Every further factor puts one more <M>A</M> in front, so for{" "}
          <M>{r`M^{10}`}</M> it&rsquo;s <M>{r`A^9B`}</M>:</p>
        <MathBlock>{r`A^9B = \begin{pmatrix}1&9\\0&1\end{pmatrix}\begin{pmatrix}4\\3\end{pmatrix} = \begin{pmatrix}31\\3\end{pmatrix}`}</MathBlock>
        <p><strong>Check:</strong> watch the count. <M>{r`M^1`}</M> has <M>B</M> with no <M>A</M> in front, so the tenth power has nine.</p>
      </>
    ),
  },
  {
    id: "bk-b2", band: 2,
    statement: <>In the system <M>{r`2x + w = 4`}</M>, <M>{r`4y + 2w = 12`}</M>, <M>{r`5z + 5w = 20`}</M>, <M>{r`x + y + z + 3w = 11`}</M>, treat <M>{r`x, y, z`}</M> as one block. Which number is the Schur complement of their
      3 by 3 block? And what&rsquo;s <M>w</M>?</>,
    answer: r`1,\ \ 2`, verify: "1, 2",
    solution: (
      <>
        <p>The block <M>A</M> is diagonal with 2, 4, 5, so <M>{r`A^{-1}`}</M> costs nothing.</p>
        <MathBlock>{r`S = 3 - \left(\tfrac12 \cdot 1 + \tfrac14 \cdot 2 + \tfrac15 \cdot 5\right) = 1, \qquad Sw = 11 - \left(\tfrac42 + \tfrac{12}4 + \tfrac{20}5\right) = 2.`}</MathBlock>
        <p><strong>Check:</strong> <M>{r`w = 2`}</M> gives <M>{r`x = 1, y = 2, z = 2`}</M>, and the last equation reads <M>{r`1 + 2 + 2 + 6 = 11`}</M>.</p>
      </>
    ),
  },
  {
    id: "bk-b3", band: 2, many: true,
    statement: <><M>A</M>, <M>B</M>, <M>C</M>, <M>D</M> are 3 by 3. Which equations always hold?</>,
    options: opts(<M>{r`\det\begin{pmatrix}A&B\\0&D\end{pmatrix} = \det A\,\det D`}</M>, <M>{r`\det\begin{pmatrix}0&B\\C&0\end{pmatrix} = \det B\,\det C`}</M>, <M>{r`\det\begin{pmatrix}A&B\\C&D\end{pmatrix} = \det A\det D - \det B\det C`}</M>, <M>{r`\det\begin{pmatrix}A&A\\A&A\end{pmatrix} = 0`}</M>),
    verify: "A, D",
    solution: (
      <>
        <p>A is the rule for block triangular matrices. In D the first and the fourth column are the same.</p>
        <p><strong>B</strong>: it takes 3 column swaps to bring <M>B</M> and <M>C</M> onto the diagonal, so there&rsquo;s a minus sign. With <M>{r`B = C = I`}</M> the left side is −1 and the right side 1.</p>
        <p><strong>C</strong>: take the 6 by 6 identity and swap rows 3 and 4. Each of the four blocks then has a row of zeros, so the right side is 0. The left side is −1.</p>
        <p><strong>Check:</strong> for 2 by 2 blocks, B would be right: two swaps, no sign.</p>
      </>
    ),
  },
  {
    id: "bk-b4", band: 2,
    statement: <>Inverting an <M>{r`n \times n`}</M> matrix takes about <M>{r`n^3`}</M> multiplications, and an <M>{r`n \times n`}</M> matrix times another one also takes <M>{r`n^3`}</M>. In{" "}
      <M>{r`M = \begin{pmatrix}A&B\\0&D\end{pmatrix}`}</M> all the blocks are 100 by 100. How many million multiplications do you need for <M>{r`M^{-1}`}</M> by blocks? How many without using the zeros?</>,
    answer: r`4,\ \ 8`, verify: "4, 8",
    solution: (
      <>
        <p>By blocks: two inverses, and two products for the corner <M>{r`A^{-1}BD^{-1}`}</M>. That&rsquo;s four times <M>{r`100^3`}</M>, or 4 million. As a whole: <M>{r`200^3 = 8`}</M> million.</p>
        <p><strong>Check:</strong> if <M>B</M> were 0 too, two inverses would do, and 2 million are enough. That&rsquo;s the rule <M>{r`n^3/k^2`}</M> for <M>{r`k = 2`}</M> equal blocks on the diagonal.</p>
      </>
    ),
  },
  {
    id: "bk-b5", band: 2, many: true,
    statement: <><M>{r`M = \begin{pmatrix}A&B\\0&D\end{pmatrix}`}</M> with square <M>A</M> and <M>D</M>. Which statements are always true?</>,
    options: opts(<><M>M</M> has an inverse exactly when <M>A</M> and <M>D</M> both have one.</>, <><M>{r`\operatorname{rank}M = \operatorname{rank}A + \operatorname{rank}D`}</M></>, <>Changing <M>B</M> never changes the eigenvalues of <M>M</M>.</>, <>If <M>A</M> and <M>D</M> can be diagonalised, so can <M>M</M>.</>),
    verify: "A, C",
    solution: (
      <>
        <p>A: <M>{r`\det M = \det A\det D`}</M> differs from 0 exactly when both factors do. C: the eigenvalues are those of <M>A</M> and <M>D</M>.</p>
        <p><strong>B</strong> fails for <M>{r`\begin{pmatrix}0&1\\0&0\end{pmatrix}`}</M>, cut into numbers: <M>{r`0 + 0`}</M> against rank 1.</p>
        <p><strong>D</strong> fails for <M>{r`\begin{pmatrix}1&1\\0&1\end{pmatrix}`}</M>. The blocks 1 and 1 are diagonal already, but <M>M</M> has only one direction of eigenvectors.</p>
        <p><strong>Check:</strong> <M>B</M> shows up in the rank and in the eigenvectors, never in the determinant.</p>
      </>
    ),
  },
  {
    id: "bk-b6", band: 2,
    statement: <><M>{r`\mathbf u = (1, 2, 3, 4)`}</M> and <M>{r`\mathbf v = (2, 0, -1, 1)`}</M>. What is <M>{r`\det(I + \mathbf u\mathbf v^\top)`}</M>? For which number <M>t</M> does <M>{r`I + t\,\mathbf u\mathbf v^\top`}</M> have no
      inverse?</>,
    answer: r`4,\ \ -\tfrac13`, verify: "4, -1/3",
    solution: (
      <>
        <p><M>{r`\mathbf v^\top\mathbf u = 2 + 0 - 3 + 4 = 3`}</M>. So the determinant is <M>{r`1 + 3 = 4`}</M>, and with a <M>t</M> it&rsquo;s <M>{r`1 + 3t`}</M>. That&rsquo;s 0 for <M>{r`t = -\tfrac13`}</M>.</p>
        <p><strong>Check:</strong> for this <M>t</M> the vector <M>{r`\mathbf u`}</M> goes to <M>{r`\mathbf u + t\,\mathbf u \cdot 3 = \mathbf 0`}</M>.</p>
      </>
    ),
  },
  {
    id: "bk-b7", band: 2,
    statement: <>Two computers hold different rows of the same data, and you want the least squares weights <M>{r`\mathbf w`}</M> from <M>{r`X^\top X\,\mathbf w = X^\top\mathbf y`}</M>. They send you{" "}
      <M>{r`X_1^\top X_1 = \begin{pmatrix}2&1\\1&1\end{pmatrix}`}</M>, <M>{r`X_1^\top\mathbf y_1 = \begin{pmatrix}3\\1\end{pmatrix}`}</M> and{" "}
      <M>{r`X_2^\top X_2 = \begin{pmatrix}2&5\\5&13\end{pmatrix}`}</M>, <M>{r`X_2^\top\mathbf y_2 = \begin{pmatrix}13\\33\end{pmatrix}`}</M>. Find <M>{r`w_1`}</M> and <M>{r`w_2`}</M>.</>,
    answer: r`1,\ \ 2`, verify: "1, 2",
    solution: (
      <>
        <p>Batches add up, on both sides:</p>
        <MathBlock>{r`\begin{pmatrix}4&6\\6&14\end{pmatrix}\mathbf w = \begin{pmatrix}16\\34\end{pmatrix}`}</MathBlock>
        <p>Twice the second row minus three times the first: <M>{r`10w_2 = 20`}</M>. So <M>{r`w_2 = 2`}</M> and <M>{r`w_1 = 1`}</M>.</p>
        <p><strong>Check:</strong> you can&rsquo;t solve on each computer and take the average. The first one alone gets <M>{r`(2, -1)`}</M> and the second <M>{r`(4, 1)`}</M>, and their average is <M>{r`(3, 0)`}</M>.</p>
      </>
    ),
  },
  {
    id: "bk-b8", band: 2, many: true,
    statement: <><M>{r`M = \begin{pmatrix}A&B\\C&D\end{pmatrix}`}</M> and <M>A</M> have inverses, and <M>{r`S = D - CA^{-1}B`}</M>. Which statements are always true?</>,
    options: opts(<><M>{r`\det M = \det A\,\det S`}</M></>, <>The lower right block of <M>{r`M^{-1}`}</M> is <M>{r`S^{-1}`}</M>.</>, <>The upper left block of <M>{r`M^{-1}`}</M> is <M>{r`A^{-1}`}</M>.</>, <><M>S</M> has an inverse.</>),
    verify: "A, B, D",
    solution: (
      <>
        <p>Block elimination turns <M>M</M> into a block triangular matrix with <M>A</M> and <M>S</M> on the diagonal. That gives A. D follows from it, since <M>{r`\det S = \det M/\det A \ne 0`}</M>. For B, solve with the right
          side <M>{r`(\mathbf 0, \mathbf g)`}</M>: the lower part is <M>{r`S^{-1}\mathbf g`}</M>.</p>
        <p><strong>C</strong> fails for <M>{r`\begin{pmatrix}2&1\\1&1\end{pmatrix}`}</M>. Its inverse is <M>{r`\begin{pmatrix}1&-1\\-1&2\end{pmatrix}`}</M>, with 1 in the corner and not <M>{r`\tfrac12`}</M>.</p>
        <p><strong>Check:</strong> in that example <M>{r`S = 1 - \tfrac12 = \tfrac12`}</M>, and the lower right entry of the inverse is 2.</p>
      </>
    ),
  },
  {
    id: "bk-c1", band: 3,
    statement: <>Find all eigenvalues of <M>{r`\begin{pmatrix}5&1&2&3\\1&5&3&2\\2&3&5&1\\3&2&1&5\end{pmatrix}`}</M>, in increasing order.</>,
    hints: [<span key="1">Cut it in the middle, both ways. What do you notice about the four blocks?</span>, <span key="2">The shape is <M>{r`\begin{pmatrix}A&B\\B&A\end{pmatrix}`}</M>. Look at <M>{r`A + B`}</M> and <M>{r`A - B`}</M>.</span>],
    answer: r`1,\ \ 3,\ \ 5,\ \ 11`, verify: "1, 3, 5, 11",
    technique: "two blocks, each of them twice",
    solution: (
      <>
        <MathBlock>{r`A + B = \begin{pmatrix}7&4\\4&7\end{pmatrix}, \qquad A - B = \begin{pmatrix}3&-2\\-2&3\end{pmatrix}`}</MathBlock>
        <p>The first has <M>{r`7 \pm 4`}</M>, so 3 and 11. The second has <M>{r`3 \pm 2`}</M>, so 1 and 5.</p>
        <p><strong>Check:</strong> the sum is 20, the trace. And 11 is the sum of every row, with the eigenvector of all ones.</p>
      </>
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
      <>
        <p><M>{r`\mathbf 1^\top A^{-1}\mathbf 1`}</M> is the sum <M>s</M> of all entries of the inverse. So <M>{r`5(1 + s) = 12`}</M> and <M>{r`s = \tfrac75`}</M>. With 3 instead of 1, <M>s</M> gets the factor 3:</p>
        <MathBlock>{r`5\left(1 + 3 \cdot \tfrac75\right) = 5 + 21 = 26`}</MathBlock>
        <p><strong>Check:</strong> the determinant grows by 7 for every 1 that you add: 5, 12, 19, 26. It&rsquo;s linear, though the matrix may be of any size.</p>
      </>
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
      <>
        <MathBlock>{r`\det(I_2 + X^\top X) = \det\begin{pmatrix}4&1\\1&3\end{pmatrix} = 11`}</MathBlock>
        <p><M>{r`X^\top X`}</M> has determinant 5, so <M>X</M> has rank 2, and so has <M>{r`XX^\top`}</M>. It&rsquo;s symmetric, so 48 of its 50 eigenvalues are 0. The <M>I</M> turns those into 1.</p>
        <p><strong>Check:</strong> the other two are 1 plus the eigenvalues of <M>{r`X^\top X`}</M>. Those are positive, with the sum 5 and the product 5. So the determinant is <M>{r`1 + 5 + 5 = 11`}</M>.</p>
      </>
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
      <>
        <p>Subtract <M>A</M> times the first block row from the second:</p>
        <MathBlock>{r`\begin{pmatrix}I&B\\A&0\end{pmatrix} \to \begin{pmatrix}I&B\\0&-AB\end{pmatrix}`}</MathBlock>
        <p>Here <M>I</M> is 3 by 3. So the rank is <M>{r`3 + \operatorname{rank}(AB) = 5`}</M>. In the square case, <M>{r`\det(-AB) = (-1)^3 \cdot 2 \cdot 5 = -10`}</M>.</p>
        <p><strong>Check:</strong> the upper right and lower left block alone would give <M>{r`(-1)^3\det B\det A`}</M> as well. With a 0 in the lower right corner, the <M>I</M> plays no part.</p>
      </>
    ),
  },
];
