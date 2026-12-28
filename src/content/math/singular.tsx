import { Solve } from "@/components/Solve";
import { M } from "@/components/Math";
import { opts } from "@/components/opts";
import type { Problem } from "@/components/Practice";

// Practice set for math-foundations/svd. Recomputed in scripts/alg_cases/svd.py.
const r = String.raw;

export const SINGULAR_PROBLEMS: Problem[] = [
  {
    id: "sv-a1", band: 1,
    statement: <>What are the singular values of <M>{r`\begin{pmatrix}3&0&0\\0&-5&0\\0&0&0\end{pmatrix}`}</M>, from the largest to the smallest?</>,
    answer: r`5,\ \ 3,\ \ 0`, verify: "5, 3, 0",
    solution: (
      <Solve
        idea={<>The <strong>singular values</strong> say how much a matrix stretches along its main perpendicular directions. They’re never negative and are sorted from large to small. For a diagonal matrix the main directions are the axes, so you only have to take the sizes of the diagonal entries.</>}
        steps={[
          { do: <>The first axis is stretched by 3, the second by 5 and turned round, and the third is squashed to nothing.</>, math: r`3, \quad 5, \quad 0` },
          { do: <>Sort them.</>, math: r`5, \quad 3, \quad 0`, why: <>The minus sign isn’t lost. It moves into <M>{r`U`}</M>, the matrix that turns the output.</> },
        ]}
        check={<>The singular values are the roots of the eigenvalues of <M>{r`A^\top A`}</M>. Here <M>{r`A^\top A`}</M> is diagonal with <M>{r`9`}</M>, <M>{r`25`}</M> and <M>{r`0`}</M>, and the roots are 3, 5 and 0.</>}
      />
    ),
  },
  {
    id: "sv-a2", band: 1,
    statement: <>Find the singular values of <M>{r`\begin{pmatrix}3&1\\-1&-3\end{pmatrix}`}</M>, the larger one first.</>,
    answer: r`4,\ \ 2`, verify: "4, 2",
    solution: (
      <Solve
        idea={<>Singular values are the roots of the eigenvalues of <M>{r`A^\top A`}</M>. Why this matrix? The squared length of the output is <M>{r`|A\mathbf x|^2 = \mathbf x^\top A^\top A\mathbf x`}</M>, so <M>{r`A^\top A`}</M> knows how much each direction is stretched.</>}
        steps={[
          { do: <>Work out <M>{r`A^\top A`}</M>: the dot products of the columns <M>{r`(3, -1)`}</M> and <M>{r`(1, -3)`}</M>.</>, math: r`A^\top A = \begin{pmatrix}9 + 1&3 + 3\\3 + 3&1 + 9\end{pmatrix} = \begin{pmatrix}10&6\\6&10\end{pmatrix}` },
          { do: <>A matrix with equal diagonal entries <M>{r`a`}</M> and equal entries <M>{r`b`}</M> beside them has the eigenvalues <M>{r`a + b`}</M> and <M>{r`a - b`}</M>.</>, math: r`10 + 6 = 16, \qquad 10 - 6 = 4` },
          { do: <>The singular values are the roots of these eigenvalues.</>, math: r`\sqrt{16} = 4, \qquad \sqrt4 = 2` },
        ]}
        check={<>Their product must be the size of the determinant: <M>{r`4 \cdot 2 = 8`}</M> and <M>{r`\det A = -9 + 1 = -8`}</M>. The sum of their squares must be the sum of the squares of all entries: <M>{r`16 + 4 = 20`}</M> and <M>{r`9 + 1 + 1 + 9 = 20`}</M>. (The eigenvalues of <M>{r`A`}</M> are something else: <M>{r`\pm\sqrt 8`}</M>.)</>}
      />
    ),
  },
  {
    id: "sv-a3", band: 1, many: true,
    statement: <><M>A</M> has 4 rows, 7 columns and rank 3. In its full decomposition <M>{r`A = U\Sigma V^\top`}</M>, which are true?</>,
    options: opts(<><M>U</M> is 4 by 4.</>, <><M>{r`\Sigma`}</M> is 4 by 7.</>, <><M>A</M> sends four of the columns of <M>V</M> to 0.</>, <>All four numbers on the diagonal of <M>{r`\Sigma`}</M> are positive.</>),
    verify: "A, B, C",
    solution: (
      <Solve
        idea={<><M>{r`A = U\Sigma V^\top`}</M> does three things in a row. <M>{r`V^\top`}</M> turns the <strong>input</strong>, so its size is the number of columns, 7. <M>{r`\Sigma`}</M> stretches and has the shape of <M>{r`A`}</M>. <M>{r`U`}</M> turns the <strong>output</strong>, so its size is the number of rows, 4. The rank tells you how many singular values are positive.</>}
        choices={[
          <><M>{r`A`}</M> sends 7 numbers to 4 numbers. <M>{r`U`}</M> turns the output, and that has 4 entries. So <M>{r`U`}</M> is 4 by 4.</>,
          <><M>{r`U`}</M> is 4 by 4 and <M>{r`V`}</M> is 7 by 7. So that the product <M>{r`U \Sigma V^\top`}</M> fits, <M>{r`\Sigma`}</M> must be 4 by 7. It always has the shape of <M>{r`A`}</M>.</>,
          <><M>{r`V`}</M> has 7 columns. Three belong to positive singular values, and <M>{r`A`}</M> sends the other <M>{r`7 - 3 = 4`}</M> to <M>{r`\mathbf 0`}</M>. They’re a basis of the null space.</>,
          <>The rank is 3, so there are three positive ones. The fourth place on the diagonal holds a 0.</>,
        ]}
        right="A, B, C"
        check={<>Put the shapes next to each other: <M>{r`(4 \times 4)(4 \times 7)(7 \times 7)`}</M>. All the inner numbers match, and the result is 4 by 7, the shape of <M>{r`A`}</M>.</>}
      />
    ),
  },
  {
    id: "sv-a4", band: 1,
    statement: <>A 2 by 3 matrix of rank 2 stretches no vector by more than 7. (Some vector does get stretched by 7.) The squares of its six entries add up to 50. What are its two singular values, the larger one first?</>,
    answer: r`7,\ \ 1`, verify: "7, 1",
    solution: (
      <Solve
        idea={<>Two facts about singular values. The largest one is the most that any vector gets stretched. And the squares of all entries of the matrix add up to the squares of all singular values, because turning the input or output changes neither sum.</>}
        steps={[
          { do: <>“No vector by more than 7, and some by 7” is the first fact.</>, math: r`\sigma_1 = 7` },
          { do: <>Rank 2 means two positive singular values. Use the second fact.</>, math: r`\sigma_1^2 + \sigma_2^2 = 50` },
          { do: <>The larger one is 7. Put in <M>{r`7^2 = 49`}</M>.</>, math: r`\sigma_2^2 = 50 - 49 = 1 \quad\Rightarrow\quad \sigma_2 = 1` },
        ]}
        check={<>Such a matrix exists: <M>{r`\begin{pmatrix}7&0&0\\0&1&0\end{pmatrix}`}</M>. Its rank is 2, it stretches <M>{r`(1, 0, 0)`}</M> by 7, and the squares of its entries add up to <M>{r`49 + 1 = 50`}</M>.</>}
      />
    ),
  },
  {
    id: "sv-a5", band: 1, many: true,
    statement: <><M>A</M> is any square matrix with an inverse, and <M>Q</M> is orthogonal. Which of these always have the same singular values as <M>A</M>?</>,
    options: opts(<M>{r`A^\top`}</M>, <M>{r`-A`}</M>, <M>{r`A^{-1}`}</M>, <M>{r`QA`}</M>),
    verify: "A, B, D",
    solution: (
      <Solve
        idea={<>Singular values measure stretching only. So whatever leaves all lengths alone, before or after <M>{r`A`}</M>, leaves them alone too: turning, flipping, changing all signs. Undoing the matrix doesn’t, since it has to shrink what was stretched.</>}
        choices={[
          <><M>{r`A^\top = V\Sigma^\top U^\top`}</M>. The same numbers stand in the middle, only the input and the output have changed places.</>,
          <>The minus turns every output round, but it doesn’t change its length. The singular values are lengths, so they stay.</>,
          <>If <M>{r`A`}</M> stretches a direction by 2, <M>{r`A^{-1}`}</M> halves it. So the singular values are <M>{r`\tfrac{1}{\sigma}`}</M>. For <M>{r`A = 2I`}</M> that’s <M>{r`\tfrac12`}</M> instead of 2.</>,
          <><M>{r`Q`}</M> turns or flips the output after <M>{r`A`}</M> has done its work. In formulas: <M>{r`(QA)^\top(QA) = A^\top Q^\top QA = A^\top A`}</M>.</>,
        ]}
        right="A, B, D"
        check={<>Take <M>{r`A = \begin{pmatrix}2&0\\0&3\end{pmatrix}`}</M> with 3 and 2. <M>{r`A^\top`}</M> is the same matrix, <M>{r`-A`}</M> has the sizes 2 and 3 on its diagonal, and <M>{r`A^{-1}`}</M> has <M>{r`\tfrac12`}</M> and <M>{r`\tfrac13`}</M>. Only the inverse is different.</>}
      />
    ),
  },
  {
    id: "sv-b1", band: 2,
    statement: <>For <M>{r`A = \begin{pmatrix}1&1\\1&0\\0&1\end{pmatrix}`}</M>, give <M>{r`\sigma_1^2`}</M> and <M>{r`\sigma_2^2`}</M>. The third column of <M>U</M> is a multiple of <M>{r`(1, a, b)`}</M>. Find <M>a</M> and <M>b</M>.</>,
    answer: r`3,\ \ 1,\ \ -1,\ \ -1`, verify: "3, 1, -1, -1",
    solution: (
      <Solve
        idea={<>The singular values come from the small matrix <M>{r`A^\top A`}</M>. The columns of <M>{r`U`}</M> live among the outputs, which have 3 entries. Only two of them belong to singular values. The third must be perpendicular to both, so to everything that <M>{r`A`}</M> can reach, and that means to both <strong>columns of <M>{r`A`}</M></strong>.</>}
        steps={[
          { do: <>The dot products of the columns <M>{r`(1, 1, 0)`}</M> and <M>{r`(1, 0, 1)`}</M>.</>, math: r`A^\top A = \begin{pmatrix}2&1\\1&2\end{pmatrix}` },
          { do: <>Its eigenvalues are <M>{r`2 + 1`}</M> and <M>{r`2 - 1`}</M>. Those are already the squares of the singular values.</>, math: r`\sigma_1^2 = 3, \qquad \sigma_2^2 = 1` },
          { do: <><M>{r`(1, a, b)`}</M> is perpendicular to the first column.</>, math: r`1 + a = 0 \quad\Rightarrow\quad a = -1` },
          { do: <>It’s also perpendicular to the second column.</>, math: r`1 + b = 0 \quad\Rightarrow\quad b = -1` },
        ]}
        check={<>Take <M>{r`(1, -1, -1)`}</M> with both columns: <M>{r`1 - 1 + 0 = 0`}</M> and <M>{r`1 + 0 - 1 = 0`}</M>. And the squares of all entries of <M>{r`A`}</M> add up to 4, which is <M>{r`3 + 1`}</M>.</>}
      />
    ),
  },
  {
    id: "sv-b2", band: 2,
    statement: <>Find the matrix <M>B</M> of rank 1 that&rsquo;s closest to <M>{r`A = \begin{pmatrix}2&2\\2&1\\1&2\end{pmatrix}`}</M>. Give the first column of <M>B</M> from top to bottom, and then the sum of the squares of all entries of <M>{r`A - B`}</M>.</>,
    answer: r`2,\ \ \tfrac32,\ \ \tfrac32,\ \ 1`, verify: "2, 3/2, 3/2, 1",
    solution: (
      <Solve
        idea={<>The decomposition writes <M>{r`A`}</M> as a sum of layers <M>{r`\sigma_i\mathbf u_i\mathbf v_i^\top`}</M>, each with rank 1, from the most important down. The best matrix of rank 1 is the first layer alone. What you leave out is measured by the other singular values: the squares of the missing part add up to <M>{r`\sigma_2^2`}</M>.</>}
        steps={[
          { do: <>The dot products of the columns <M>{r`(2, 2, 1)`}</M> and <M>{r`(2, 1, 2)`}</M>.</>, math: r`A^\top A = \begin{pmatrix}9&8\\8&9\end{pmatrix}, \qquad \sigma_1^2 = 9 + 8 = 17, \qquad \sigma_2^2 = 9 - 8 = 1` },
          { do: <>The direction for 17 is <M>{r`(1, 1)`}</M>. Give it the length 1.</>, math: r`\mathbf v_1 = \frac{1}{\sqrt 2}(1, 1)` },
          { do: <>You don’t need <M>{r`\sqrt{17}`}</M>, because <M>{r`\sigma_1\mathbf u_1 = A\mathbf v_1`}</M>. So the first layer is <M>{r`A\mathbf v_1\mathbf v_1^\top`}</M>. <M>{r`A(1, 1)`}</M> adds up each row: <M>{r`(4, 3, 3)`}</M>.</>, math: r`B = \frac12 \begin{pmatrix}4\\3\\3\end{pmatrix} \begin{pmatrix}1&1\end{pmatrix} = \begin{pmatrix}2&2\\1.5&1.5\\1.5&1.5\end{pmatrix}`, why: <>The first column is 2, 1.5, 1.5.</> },
          { do: <>The missing part has the squares</>, math: r`\sigma_2^2 = 1` },
        ]}
        check={<>Subtract: <M>{r`A - B = \begin{pmatrix}0&0\\0.5&-0.5\\-0.5&0.5\end{pmatrix}`}</M>. The squares add up to <M>{r`4 \cdot 0.25 = 1`}</M>.</>}
      />
    ),
  },
  {
    id: "sv-b3", band: 2, many: true,
    statement: <><M>A</M> is any square matrix with real entries. Which are always true?</>,
    options: opts(<>If <M>A</M> is symmetric, its singular values are the absolute values of its eigenvalues.</>, <>0 is a singular value of <M>A</M> exactly when 0 is an eigenvalue of <M>A</M>.</>, <>No real eigenvalue is larger than <M>{r`\sigma_1`}</M>.</>, <>The singular values of <M>{r`A + I`}</M> are those of <M>A</M>, each plus 1.</>),
    verify: "A, B, C",
    solution: (
      <Solve
        idea={<>Keep the two kinds of numbers apart. An <strong>eigenvalue</strong> belongs to a vector that keeps its line. A <strong>singular value</strong> measures stretching, and the output may point anywhere. For symmetric matrices they nearly agree. In general they only have a few things in common.</>}
        choices={[
          <>For a symmetric matrix <M>{r`A^\top A = A^2`}</M>, with the eigenvalues <M>{r`\lambda^2`}</M>. The root of <M>{r`\lambda^2`}</M> is <M>{r`|\lambda|`}</M>.</>,
          <>Both say the same: <M>{r`A`}</M> sends some vector other than <M>{r`\mathbf 0`}</M> to <M>{r`\mathbf 0`}</M>.</>,
          <>An eigenvector is stretched by <M>{r`|\lambda|`}</M>, and no vector is stretched by more than <M>{r`\sigma_1`}</M>.</>,
          <>Take <M>{r`A = -I`}</M>. Its singular values are 1 and 1. <M>{r`A + I = 0`}</M> has 0 and 0, not 2 and 2.</>,
        ]}
        right="A, B, C"
        check={<>For D, it’s the <strong>eigenvalues</strong> that move by 1 when you add <M>{r`I`}</M>: from <M>{r`-1`}</M> to 0. That’s the rule you may have had in mind. Singular values don’t follow it, because <M>{r`\mathbf v`}</M> and <M>{r`A\mathbf v`}</M> usually point in different directions, and then lengths don’t simply add.</>}
      />
    ),
  },
  {
    id: "sv-b4", band: 2,
    statement: <>Write <M>{r`\kappa`}</M> for the condition number. For <M>{r`A = \begin{pmatrix}2&-2\\1&2\end{pmatrix}`}</M>, find <M>{r`\kappa(A)`}</M>, <M>{r`\kappa(A^\top A)`}</M> and <M>{r`\kappa(10A)`}</M>.</>,
    answer: r`\tfrac32,\ \ \tfrac94,\ \ \tfrac32`, verify: "3/2, 9/4, 3/2",
    solution: (
      <Solve
        idea={<>The <strong>condition number</strong> is the largest singular value divided by the smallest: <M>{r`\kappa = \tfrac{\sigma_1}{\sigma_n}`}</M>. It says how unevenly a matrix stretches, and how much it can blow up small errors. A factor in front changes both singular values alike, so it cancels.</>}
        steps={[
          { do: <>The dot products of the columns <M>{r`(2, 1)`}</M> and <M>{r`(-2, 2)`}</M>.</>, math: r`A^\top A = \begin{pmatrix}5&-2\\-2&8\end{pmatrix}` },
          { do: <>Trace 13 and determinant <M>{r`40 - 4 = 36`}</M>. Sum 13, product 36:</>, math: r`9 \text{ and } 4 \quad\Rightarrow\quad \sigma_1 = 3, \quad \sigma_2 = 2, \quad \kappa(A) = \frac32` },
          { do: <><M>{r`A^\top A`}</M> is symmetric with positive eigenvalues, so these are also its singular values.</>, math: r`\kappa(A^\top A) = \frac94`, why: <>That’s the square of <M>{r`\tfrac32`}</M>. So the normal equations are more sensitive than the problem itself.</> },
          { do: <><M>{r`10A`}</M> has the singular values 30 and 20.</>, math: r`\kappa(10A) = \frac{30}{20} = \frac32` },
        ]}
        check={<>The product of the singular values must be <M>{r`|\det A|`}</M>: <M>{r`3 \cdot 2 = 6`}</M>, and <M>{r`\det A = 4 + 2 = 6`}</M>.</>}
      />
    ),
  },
  {
    id: "sv-b5", band: 2,
    statement: <>Let <M>{r`A = \begin{pmatrix}1&1\\1&1\end{pmatrix}`}</M> and <M>{r`\mathbf b = (3, 5)`}</M>. Find <M>{r`A^+\mathbf b`}</M>, and the squared length of the error <M>{r`\mathbf b - AA^+\mathbf b`}</M>.</>,
    answer: r`(2, 2),\ \ 2`, verify: "2, 2, 2",
    solution: (
      <Solve
        idea={<>The <strong>pseudo-inverse</strong> does the best it can when there’s no inverse. <M>{r`A^+\mathbf b`}</M> is the shortest <M>{r`\mathbf x`}</M> that comes as close to <M>{r`\mathbf b`}</M> as possible. In the layers it’s easy: turn each positive <M>{r`\sigma`}</M> into <M>{r`\tfrac1\sigma`}</M>, and leave the zeros out.</>}
        steps={[
          { do: <><M>{r`A`}</M> is symmetric with rank 1. Its only layer is along <M>{r`(1, 1)`}</M>, with the stretch <M>{r`1 + 1 = 2`}</M>.</>, math: r`A = 2\,\mathbf q\mathbf q^\top, \qquad \mathbf q = \frac{1}{\sqrt2}(1, 1), \qquad \mathbf q\mathbf q^\top = \frac12 \begin{pmatrix}1&1\\1&1\end{pmatrix}` },
          { do: <>Turn the 2 into <M>{r`\tfrac12`}</M>.</>, math: r`A^+ = \frac12\,\mathbf q\mathbf q^\top = \frac14 \begin{pmatrix}1&1\\1&1\end{pmatrix}` },
          { do: <>Multiply this matrix by <M>{r`(3, 5)`}</M>.</>, math: r`A^+\mathbf b = \frac14(8, 8) = (2, 2)` },
          { do: <>See where that leads, and what’s missing.</>, math: r`A(2, 2) = (4, 4), \qquad (3, 5) - (4, 4) = (-1, 1)` },
          { do: <>The squared length of the error.</>, math: r`1 + 1 = 2` },
        ]}
        check={<><M>{r`A`}</M> reaches only points with two equal entries. The one nearest to <M>{r`(3, 5)`}</M> is <M>{r`(4, 4)`}</M>, the average twice. Every <M>{r`\mathbf x`}</M> with <M>{r`x_1 + x_2 = 4`}</M> gets there, such as <M>{r`(4, 0)`}</M>, and <M>{r`(2, 2)`}</M> is the shortest of them.</>}
      />
    ),
  },
  {
    id: "sv-b6", band: 2, many: true,
    statement: <>Which are true for every matrix <M>{r`A \ne 0`}</M> and its pseudo-inverse?</>,
    options: opts(<><M>{r`A^+`}</M> has the same rank as <M>A</M>.</>, <><M>{r`AA^+`}</M> is a projection onto the column space of <M>A</M>.</>, <><M>{r`(2A)^+ = 2A^+`}</M></>, <>If the columns of <M>A</M> are independent, <M>{r`A^+A = I`}</M>.</>),
    verify: "A, B, D",
    solution: (
      <Solve
        idea={<><M>{r`A^+`}</M> has the same layers as <M>{r`A`}</M>, with input and output swapped and each <M>{r`\sigma`}</M> replaced by <M>{r`\tfrac1\sigma`}</M>. When <M>{r`A`}</M> and <M>{r`A^+`}</M> meet, the numbers cancel to 1, and only the directions are left: a projection.</>}
        choices={[
          <>One layer for each layer of <M>{r`A`}</M>, so the same number of them.</>,
          <>In <M>{r`AA^+`}</M> the factors become <M>{r`\sigma_i \cdot \tfrac{1}{\sigma_i} = 1`}</M>. What’s left is <M>{r`\mathbf u_1\mathbf u_1^\top + \cdots + \mathbf u_r\mathbf u_r^\top`}</M>, the projection on the span of the <M>{r`\mathbf u`}</M>’s, and that’s the column space.</>,
          <>For <M>{r`A = I`}</M>, the left side is <M>{r`(2I)^+ = \tfrac12I`}</M> and the right side is <M>{r`2I`}</M>. If you stretch twice as much, you have to go back <strong>half</strong> as much.</>,
          <>The other way round, <M>{r`A^+A = \mathbf v_1\mathbf v_1^\top + \cdots`}</M>. With independent columns there are as many <M>{r`\mathbf v`}</M>’s as columns, a full set, and then the sum is <M>{r`I`}</M>.</>,
        ]}
        right="A, B, D"
        check={<>Use the matrix of ones, 2 by 2. <M>{r`A^+ = \tfrac14A`}</M>, so <M>{r`AA^+ = \tfrac14A^2 = \tfrac12 \begin{pmatrix}1&1\\1&1\end{pmatrix}`}</M>. That’s the projection on the line through <M>{r`(1, 1)`}</M>, and not <M>{r`I`}</M>. Its columns are dependent, so D doesn’t apply.</>}
      />
    ),
  },
  {
    id: "sv-b7", band: 2,
    statement: <>Of all solutions of <M>{r`x + 2y + 2z = 18`}</M>, which one is closest to the origin? Give it as <M>{r`(x, y, z)`}</M>, and then its distance.</>,
    answer: r`(2, 4, 4),\ \ 6`, verify: "2, 4, 4, 6",
    solution: (
      <Solve
        idea={<>The solutions form a plane. The point of a plane that’s nearest to the origin lies straight above it, so in the direction of the <strong>normal</strong>, <M>{r`(1, 2, 2)`}</M>. So the solution is a multiple of the normal, and there’s only one unknown. (The pseudo-inverse formula <M>{r`A^\top(AA^\top)^{-1}`}</M> says exactly this.)</>}
        steps={[
          { do: <>Write the point as a multiple of the normal.</>, math: r`(x, y, z) = t(1, 2, 2)` },
          { do: <>It has to be on the plane.</>, math: r`t + 2 \cdot 2t + 2 \cdot 2t = 9t = 18 \quad\Rightarrow\quad t = 2` },
          { do: <>So put <M>{r`t = 2`}</M> into the multiple of the normal.</>, math: r`(2, 4, 4)` },
          { do: <>Its distance from the origin.</>, math: r`\sqrt{4 + 16 + 16} = \sqrt{36} = 6` },
        ]}
        check={<><M>{r`2 + 8 + 8 = 18`}</M>, so it’s on the plane. Compare with another solution, <M>{r`(18, 0, 0)`}</M>: that’s 18 away. And <M>{r`(0, 0, 9)`}</M> is 9 away. Both are further.</>}
      />
    ),
  },
  {
    id: "sv-b8", band: 2,
    statement: <>A grey photo is a matrix with 1,000 rows and 800 columns. You keep only the first <M>k</M> layers <M>{r`\sigma_i\mathbf u_i\mathbf v_i^\top`}</M>, and store <M>{r`\sigma_i`}</M>, <M>{r`\mathbf u_i`}</M> and <M>{r`\mathbf v_i`}</M> for each. How many numbers is that for <M>{r`k = 50`}</M>? What&rsquo;s the
      largest <M>k</M> for which you store fewer numbers than the photo has?</>,
    answer: r`90{,}050,\ \ 444`, verify: "90050, 444",
    solution: (
      <Solve
        idea={<>Each layer needs one number <M>{r`\sigma`}</M>, one column with an entry for each row of the photo, and one row with an entry for each of its columns. So count the numbers per layer, and compare with the number of pixels.</>}
        steps={[
          { do: <>One layer needs its number and both of its vectors.</>, math: r`1 + 1000 + 800 = 1801` },
          { do: <>Fifty layers need fifty times as much.</>, math: r`50 \cdot 1801 = 90050` },
          { do: <>The photo itself has one number for each pixel.</>, math: r`1000 \cdot 800 = 800000` },
          { do: <>How many layers fit below that?</>, math: r`\frac{800000}{1801} \approx 444.2`, why: <>So at most 444 layers.</> },
        ]}
        check={<><M>{r`444 \cdot 1801 = 799644`}</M> is still below 800,000, and one more layer makes 801,445, which is above. With 50 layers you store about 11% of the photo.</>}
      />
    ),
  },
  {
    id: "sv-c1", band: 3,
    statement: <>Find the singular values of <M>{r`\begin{pmatrix}1&4&6\\2&2&-6\\2&-4&3\end{pmatrix}`}</M>, from the largest to the smallest.</>,
    hints: [<span key="1">Before you multiply anything, look at the columns in pairs.</span>, <span key="2">All dot products between them are 0. What does <M>{r`A^\top A`}</M> look like then?</span>],
    answer: r`9,\ \ 6,\ \ 3`, verify: "9, 6, 3",
    technique: "perpendicular columns: their lengths are the singular values",
    solution: (
      <Solve
        idea={<>Before you set up <M>{r`A^\top A`}</M> and an equation of degree 3, take the dot products of the columns. If they’re all 0, the axes themselves are the main directions, <M>{r`A^\top A`}</M> is diagonal, and the singular values are just the <strong>lengths of the columns</strong>.</>}
        steps={[
          { do: <>Test the three pairs of columns <M>{r`(1, 2, 2)`}</M>, <M>{r`(4, 2, -4)`}</M> and <M>{r`(6, -6, 3)`}</M>.</>, math: r`4 + 4 - 8 = 0, \qquad 6 - 12 + 6 = 0, \qquad 24 - 12 - 12 = 0` },
          { do: <>All perpendicular. Now the lengths.</>, math: r`\sqrt{1 + 4 + 4} = 3, \qquad \sqrt{16 + 4 + 16} = 6, \qquad \sqrt{36 + 36 + 9} = 9` },
          { do: <>Sort them.</>, math: r`9, \quad 6, \quad 3` },
        ]}
        check={<>The product must be the size of the determinant, <M>{r`9 \cdot 6 \cdot 3 = 162`}</M>. Along the first row: <M>{r`1(6 - 24) - 4(6 + 12) + 6(-8 - 4) = -18 - 72 - 72 = -162`}</M>. It fits.</>}
      />
    ),
  },
  {
    id: "sv-c2", band: 3,
    statement: <>You may change all four entries of <M>{r`A = \begin{pmatrix}1&7\\5&5\end{pmatrix}`}</M>, until it has no inverse any more. How small can the sum of the squares of your changes be? Give that number, and then the matrix you end with: first row, second row.</>,
    hints: [<span key="1">A 2 by 2 matrix without an inverse has rank 1 or 0. So which matrix are you looking for?</span>, <span key="2">The closest one of rank 1. What you take away is the last layer, with the squares <M>{r`\sigma_2^2`}</M>.</span>],
    answer: r`10,\ \ 3, 6,\ \ 3, 6`, verify: "10, 3, 6, 3, 6",
    technique: "the nearest matrix without an inverse is A minus its last layer",
    solution: (
      <Solve
        idea={<>A matrix without an inverse has rank 1 here. The nearest one is what’s left when you throw away the smallest layer. So the smallest possible change has the squares <M>{r`\sigma_2^2`}</M>, and the matrix you end with is the first layer.</>}
        steps={[
          { do: <>The dot products of the columns <M>{r`(1, 5)`}</M> and <M>{r`(7, 5)`}</M>.</>, math: r`A^\top A = \begin{pmatrix}26&32\\32&74\end{pmatrix}` },
          { do: <>Trace 100 and determinant <M>{r`1924 - 1024 = 900`}</M>. Sum 100, product 900:</>, math: r`90 \text{ and } 10 \quad\Rightarrow\quad \sigma_2^2 = 10` },
          { do: <>The direction for 90: the first row of <M>{r`A^\top A - 90I`}</M> says <M>{r`-64x + 32y = 0`}</M>, so <M>{r`y = 2x`}</M>.</>, math: r`\mathbf v_1 = \frac{1}{\sqrt5}(1, 2)` },
          { do: <>The first layer is <M>{r`A\mathbf v_1\mathbf v_1^\top`}</M>. <M>{r`A(1, 2) = (1 + 14,\ 5 + 10) = (15, 15)`}</M>.</>, math: r`\frac15 \begin{pmatrix}15\\15\end{pmatrix} \begin{pmatrix}1&2\end{pmatrix} = \begin{pmatrix}3&6\\3&6\end{pmatrix}` },
        ]}
        check={<>The changes are <M>{r`3 - 1 = 2`}</M>, <M>{r`6 - 7 = -1`}</M>, <M>{r`3 - 5 = -2`}</M> and <M>{r`6 - 5 = 1`}</M>. Their squares add up to <M>{r`4 + 1 + 4 + 1 = 10`}</M>. And the new matrix has two equal rows, so it has no inverse.</>}
      />
    ),
  },
  {
    id: "sv-c3", band: 3,
    statement: <>A 2 by 2 matrix has two equal singular values, both 5. Its first row is <M>{r`(3, a)`}</M> with <M>{r`a > 0`}</M>, and its determinant is negative. Find <M>a</M>, and then the second row.</>,
    hints: [<span key="1">If both singular values are 5, what happens to the unit circle?</span>, <span key="2"><M>{r`A^\top A = 25I`}</M>. So <M>{r`\tfrac15A`}</M> is orthogonal, and you know what the rows of such a matrix look like.</span>],
    answer: r`4,\ \ 4, -3`, verify: "4, 4, -3",
    technique: "equal singular values mean a multiple of an orthogonal matrix",
    solution: (
      <Solve
        idea={<>Equal singular values mean that every direction is stretched by the same factor 5: a circle becomes a circle. So <M>{r`A`}</M> is 5 times an orthogonal matrix. Then its rows are perpendicular, and each has the length 5. The sign of the determinant says whether it turns or flips.</>}
        steps={[
          { do: <>The first row has length 5.</>, math: r`9 + a^2 = 25 \quad\Rightarrow\quad a^2 = 16 \quad\Rightarrow\quad a = 4` },
          { do: <>The second row is perpendicular to <M>{r`(3, 4)`}</M> and has the length 5 too. There are two such vectors.</>, math: r`(-4, 3) \quad \text{or} \quad (4, -3)` },
          { do: <>Find the determinant for each.</>, math: r`3 \cdot 3 - 4 \cdot (-4) = 25, \qquad 3 \cdot (-3) - 4 \cdot 4 = -25` },
          { do: <>The determinant has to be negative. So take the second of the two rows.</>, math: r`(4, -3)` },
        ]}
        check={<>Its size, 25, is the product of the singular values, <M>{r`5 \cdot 5`}</M>. And <M>{r`A^\top A`}</M> is <M>{r`\begin{pmatrix}9 + 16&12 - 12\\12 - 12&16 + 9\end{pmatrix} = \begin{pmatrix}25&0\\0&25\end{pmatrix}`}</M>, so both singular values are 5.</>}
      />
    ),
  },
  {
    id: "sv-c4", band: 3, many: true,
    statement: <>A 2 by 2 matrix with real entries has the eigenvalues 1 and 4. Which pairs can be its singular values?</>,
    hints: [<span key="1">You know the determinant. And the matrix stretches one vector by 4.</span>, <span key="2">So <M>{r`\sigma_1\sigma_2 = 4`}</M> and <M>{r`\sigma_1 \ge 4`}</M>. Test each pair against both.</span>],
    options: opts(<>4 and 1</>, <>8 and <M>{r`\tfrac12`}</M></>, <>2 and 2</>, <>5 and 1</>),
    verify: "A, B",
    technique: "the determinant fixes the product, an eigenvector bounds the largest",
    solution: (
      <Solve
        idea={<>Two conditions are certain. The product of the singular values is <M>{r`|\det A|`}</M>, and the determinant is the product of the eigenvalues, <M>{r`1 \cdot 4 = 4`}</M>. And the largest singular value is at least as large as every eigenvalue in size, so at least 4. To show that a pair is possible, you need an example.</>}
        choices={[
          <>The product is 4 and the largest is 4. The diagonal matrix with 4 and 1 does it.</>,
          <><M>{r`8 \cdot \tfrac12 = 4`}</M>, and 8 is above 4. Take <M>{r`\begin{pmatrix}1&t\\0&4\end{pmatrix}`}</M>, which has the eigenvalues 1 and 4 for every <M>{r`t`}</M>. The squares of its entries add up to <M>{r`17 + t^2`}</M>, and they should be <M>{r`64 + \tfrac14`}</M>. So choose <M>{r`t^2 = 47.25`}</M>.</>,
          <>The product is right. But no vector would be stretched by more than 2, while the eigenvector for 4 is stretched by 4.</>,
          <>The product of the singular values is the size of the determinant. The determinant is the product of the eigenvalues, <M>{r`1 \cdot 4 = 4`}</M>. But <M>{r`5 \cdot 1 = 5`}</M>, so this pair is impossible.</>,
        ]}
        right="A, B"
        check={<>In B, the two conditions fix the pair completely: product 4 and squares adding up to 64.25 give <M>{r`(\sigma_1 + \sigma_2)^2 = 64.25 + 8 = 72.25 = 8.5^2`}</M>, so the sum is 8.5, and the numbers are 8 and 0.5. With an even larger <M>{r`t`}</M>, <M>{r`\sigma_1`}</M> grows without limit, while the eigenvalues stay 1 and 4.</>}
      />
    ),
  },
];
