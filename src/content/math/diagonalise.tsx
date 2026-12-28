import { Solve } from "@/components/Solve";
import { M } from "@/components/Math";
import { opts } from "@/components/opts";
import type { Problem } from "@/components/Practice";

// Practice set for math-foundations/diagonalisation. Recomputed in scripts/alg_cases/diag.py.
const r = String.raw;

export const DIAGONAL_PROBLEMS: Problem[] = [
  {
    id: "dg-a1", band: 1,
    statement: <>For <M>{r`A = \begin{pmatrix}1&1\\4&1\end{pmatrix}`}</M> and <M>{r`P = \begin{pmatrix}1&1\\-2&2\end{pmatrix}`}</M>, <M>{r`P^{-1}AP`}</M> is diagonal. What are its two diagonal entries, from the top down?</>,
    answer: r`-1,\ \ 3`, verify: "-1, 3",
    solution: (
      <Solve
        idea={<>If the columns of <M>{r`P`}</M> are eigenvectors of <M>{r`A`}</M>, then <M>{r`P^{-1}AP`}</M> is diagonal, and it holds the eigenvalues <strong>in the order of the columns</strong>. So you don’t have to work out <M>{r`P^{-1}`}</M>. Multiply each column of <M>{r`P`}</M> by <M>{r`A`}</M> and read off the stretch factor.</>}
        steps={[
          { do: <>The first column is <M>{r`(1, -2)`}</M>.</>, math: r`A(1, -2) = (1 - 2,\ 4 - 2) = (-1, 2) = -1 \cdot (1, -2)` },
          { do: <>The second column is <M>{r`(1, 2)`}</M>.</>, math: r`A(1, 2) = (1 + 2,\ 4 + 2) = (3, 6) = 3 \cdot (1, 2)` },
          { do: <>Write the factors in the order of the columns.</>, math: r`P^{-1}AP = \begin{pmatrix}-1&0\\0&3\end{pmatrix}` },
        ]}
        check={<>The sum is <M>{r`-1 + 3 = 2`}</M>, the trace of <M>{r`A`}</M>. The product is <M>{r`-3`}</M>, and <M>{r`\det A = 1 - 4 = -3`}</M>. That confirms the two numbers, but not the order. If you swapped the columns of <M>{r`P`}</M>, the 3 would come first.</>}
      />
    ),
  },
  {
    id: "dg-a2", band: 1,
    statement: <>A 2 by 2 matrix has the eigenvector <M>{r`(1, 0)`}</M> with the eigenvalue 2, and the eigenvector <M>{r`(1, 1)`}</M> with the eigenvalue 5. Find its first row, then its second row.</>,
    answer: r`2, 3,\ \ 0, 5`, verify: "2, 3, 0, 5",
    solution: (
      <Solve
        idea={<>The columns of a matrix are the places where <M>{r`(1, 0)`}</M> and <M>{r`(0, 1)`}</M> go. If you know the eigenvectors, you know where <strong>they</strong> go, so write <M>{r`(1, 0)`}</M> and <M>{r`(0, 1)`}</M> as mixes of eigenvectors.</>}
        steps={[
          { do: <><M>{r`(1, 0)`}</M> is an eigenvector itself.</>, math: r`A(1, 0) = 2(1, 0) = (2, 0)` },
          { do: <>Write <M>{r`(0, 1)`}</M> as a mix of the two eigenvectors.</>, math: r`(0, 1) = (1, 1) - (1, 0)` },
          { do: <>Apply <M>{r`A`}</M> to each part: the first is stretched by 5, the second by 2.</>, math: r`A(0, 1) = 5(1, 1) - 2(1, 0) = (5, 5) - (2, 0) = (3, 5)` },
          { do: <>These two results are the columns.</>, math: r`A = \begin{pmatrix}2&3\\0&5\end{pmatrix}` },
        ]}
        check={<>The matrix is triangular with 2 and 5 on the diagonal, the right eigenvalues. And <M>{r`A(1, 1) = (2 + 3,\ 5) = (5, 5)`}</M>, which is 5 times <M>{r`(1, 1)`}</M>.</>}
      />
    ),
  },
  {
    id: "dg-a3", band: 1, many: true,
    statement: <>Which of these matrices can be diagonalised?</>,
    options: opts(<M>{r`\begin{pmatrix}3&1\\0&4\end{pmatrix}`}</M>, <M>{r`\begin{pmatrix}1&2\\2&1\end{pmatrix}`}</M>, <M>{r`\begin{pmatrix}3&1\\0&3\end{pmatrix}`}</M>, <M>{r`\begin{pmatrix}3&0\\0&3\end{pmatrix}`}</M>),
    verify: "A, B, D",
    solution: (
      <Solve
        idea={<>A 2 by 2 matrix can be diagonalised if it has <strong>two independent eigenvectors</strong>. With two different eigenvalues you’re sure to have them. A symmetric matrix always has them too. Only when an eigenvalue appears twice do you have to look at how many directions it brings.</>}
        choices={[
          <>Triangular, with the eigenvalues 3 and 4. They’re different, so there are two directions.</>,
          <>Symmetric, so yes. Its eigenvalues are 3 and <M>{r`-1`}</M>, with <M>{r`(1, 1)`}</M> and <M>{r`(1, -1)`}</M>.</>,
          <>The eigenvalue 3 appears twice. <M>{r`C - 3I = \begin{pmatrix}0&1\\0&0\end{pmatrix}`}</M> has rank 1, so the null space has dimension <M>{r`2 - 1 = 1`}</M>. There’s only one direction, <M>{r`(1, 0)`}</M>.</>,
          <>Also 3 twice, but here <M>{r`D - 3I = 0`}</M>, and every vector is an eigenvector. The matrix is diagonal already.</>,
        ]}
        right="A, B, D"
        check={<>Suppose C could be diagonalised. Its diagonal form would be <M>{r`3I`}</M>, and then <M>{r`C = P(3I)P^{-1} = 3PP^{-1} = 3I`}</M>. But C isn’t <M>{r`3I`}</M>. So it can’t be.</>}
      />
    ),
  },
  {
    id: "dg-a4", band: 1,
    statement: <>Each day, a share of the bikes changes between two stations: <M>{r`\mathbf x \to \begin{pmatrix}0.7&0.2\\0.3&0.8\end{pmatrix}\mathbf x`}</M>. There are 1000 bikes. How many are at the first station in the long run? By which factor does
      the distance to that number shrink each day?</>,
    answer: r`400,\ \ 0.5`, verify: "400, 0.5",
    solution: (
      <Solve
        idea={<>Each column of this matrix adds up to 1, because every bike goes somewhere. Such a matrix always has the eigenvalue 1, and its eigenvector is the split that doesn’t change any more. All other parts of the start fade away, each by the factor of its own eigenvalue.</>}
        steps={[
          { do: <>One eigenvalue is 1. The trace gives the other.</>, math: r`0.7 + 0.8 - 1 = 0.5` },
          { do: <>Find the split that stays: <M>{r`(A - I)\mathbf x = \mathbf 0`}</M>. The first row says</>, math: r`-0.3x + 0.2y = 0 \quad\Rightarrow\quad 3x = 2y` },
          { do: <>So <M>{r`x`}</M> and <M>{r`y`}</M> are in the ratio 2 to 3. Share out 1000 bikes in 5 parts.</>, math: r`x = \frac25 \cdot 1000 = 400, \qquad y = 600` },
          { do: <>The rest of the start vector is multiplied by the other eigenvalue every day.</>, math: r`0.5` },
        ]}
        check={<>With 400 and 600, <M>{r`0.3 \cdot 400 = 120`}</M> bikes leave the first station and <M>{r`0.2 \cdot 600 = 120`}</M> arrive. So nothing changes. Start with 1000 and 0: after one day there are 700 at the first station. The distance to 400 went from 600 to 300, half.</>}
      />
    ),
  },
  {
    id: "dg-a5", band: 1, many: true,
    statement: <><M>A</M> is any symmetric matrix with real entries. Which are always true?</>,
    options: opts(<>All its eigenvalues are real.</>, <>It can be diagonalised.</>, <>All its eigenvalues are positive.</>, <>Any two independent eigenvectors are perpendicular.</>),
    verify: "A, B",
    solution: (
      <Solve
        idea={<>The <strong>spectral theorem</strong> says: a symmetric matrix with real entries has only real eigenvalues, and you can <strong>choose</strong> a full set of perpendicular eigenvectors. Read the statements against exactly these words. It says nothing about signs, and “can choose” isn’t “always are”.</>}
        choices={[
          <>That’s part of the spectral theorem: a symmetric matrix with real entries has only real eigenvalues. A turning matrix can have complex ones, but it isn’t symmetric.</>,
          <>A full set of eigenvectors is what you need to diagonalise.</>,
          <><M>{r`\begin{pmatrix}0&1\\1&0\end{pmatrix}`}</M> is symmetric, and its eigenvalues are 1 and <M>{r`-1`}</M>. Only the positive definite ones have all eigenvalues positive.</>,
          <>Take <M>{r`I`}</M>. Every vector is an eigenvector, for example <M>{r`(1, 0)`}</M> and <M>{r`(1, 1)`}</M>. They’re independent, but their dot product is 1, not 0.</>,
        ]}
        right="A, B"
        check={<>D would be right for two <strong>different</strong> eigenvalues: <M>{r`\lambda(\mathbf v \cdot \mathbf w) = (A\mathbf v) \cdot \mathbf w = \mathbf v \cdot (A\mathbf w) = \mu(\mathbf v \cdot \mathbf w)`}</M>, and with <M>{r`\lambda \ne \mu`}</M> the dot product has to be 0. In <M>{r`I`}</M> both vectors have the same eigenvalue, and the argument breaks down.</>}
      />
    ),
  },
  {
    id: "dg-b1", band: 2,
    statement: <><M>{r`A = \begin{pmatrix}0&1\\2&1\end{pmatrix}`}</M>, and <M>{r`B = S^{-1}AS`}</M> for some invertible <M>S</M>. Find the first row of <M>{r`A^8`}</M>, and the trace of <M>{r`B^8`}</M>.</>,
    answer: r`86, 85,\ \ 257`, verify: "86, 85, 257",
    solution: (
      <Solve
        idea={<>Powers are easy for a diagonal matrix: raise each entry. So write <M>{r`A = PDP^{-1}`}</M>. Then <M>{r`A^8 = PD^8P^{-1}`}</M>, because all the <M>{r`P^{-1}P`}</M> in the middle cancel. And similar matrices, like <M>{r`A^8`}</M> and <M>{r`B^8 = S^{-1}A^8S`}</M>, have the same trace.</>}
        steps={[
          { do: <>Trace 1 and determinant <M>{r`-2`}</M> give the eigenvalues.</>, math: r`\lambda^2 - \lambda - 2 = (\lambda - 2)(\lambda + 1) = 0 \quad\Rightarrow\quad 2 \text{ and } -1` },
          { do: <>The first row of <M>{r`A\mathbf v = \lambda\mathbf v`}</M> says <M>{r`y = \lambda x`}</M>. So the eigenvectors are <M>{r`(1, 2)`}</M> and <M>{r`(1, -1)`}</M>. Put them into <M>{r`P`}</M>.</>, math: r`P = \begin{pmatrix}1&1\\2&-1\end{pmatrix}, \qquad P^{-1} = \frac13 \begin{pmatrix}1&1\\2&-1\end{pmatrix}` },
          { do: <>Raise the eigenvalues to the power 8.</>, math: r`2^8 = 256, \qquad (-1)^8 = 1` },
          { do: <>The first row of <M>{r`PD^8`}</M> is <M>{r`(256, 1)`}</M>. Multiply it by <M>{r`P^{-1}`}</M>.</>, math: r`\frac13(256 + 2,\ 256 - 1) = \left(\frac{258}{3}, \frac{255}{3}\right) = (86, 85)` },
          { do: <>The trace of <M>{r`B^8`}</M> is the trace of <M>{r`A^8`}</M>, so the sum of its eigenvalues.</>, math: r`256 + 1 = 257` },
        ]}
        check={<>Try the same formula with the power 1: <M>{r`\tfrac13(2 - 2,\ 2 + 1) = (0, 1)`}</M>. That’s the first row of <M>{r`A`}</M>, as it should be.</>}
      />
    ),
  },
  {
    id: "dg-b2", band: 2,
    statement: <>A sequence starts with <M>{r`x_0 = 1`}</M> and <M>{r`x_1 = 4`}</M>, and goes on with <M>{r`x_{n+1} = 5x_n - 6x_{n-1}`}</M>. Then <M>{r`x_n = a\lambda_1^n + b\lambda_2^n`}</M> with <M>{r`\lambda_1 < \lambda_2`}</M>. Find{" "}
      <M>{r`\lambda_1`}</M>, <M>{r`\lambda_2`}</M>, <M>a</M> and <M>b</M>.</>,
    answer: r`2,\ \ 3,\ \ -1,\ \ 2`, verify: "2, 3, -1, 2",
    solution: (
      <Solve
        idea={<>A rule like <M>{r`x_{n + 1} = 5x_n - 6x_{n - 1}`}</M> has solutions of the form <M>{r`\lambda^n`}</M>. Put <M>{r`\lambda^n`}</M> in and divide by <M>{r`\lambda^{n - 1}`}</M>: you get <M>{r`\lambda^2 = 5\lambda - 6`}</M>. The two solutions are the growth factors. The start values then tell you how much of each is in the sequence.</>}
        steps={[
          { do: <>Solve the equation for the factors. Sum 5 and product 6:</>, math: r`\lambda^2 - 5\lambda + 6 = (\lambda - 2)(\lambda - 3) = 0 \quad\Rightarrow\quad \lambda_1 = 2, \quad \lambda_2 = 3` },
          { do: <>Put the start values into <M>{r`x_n = a \cdot 2^n + b \cdot 3^n`}</M>.</>, math: r`\begin{cases}a + b = 1 & \quad(1)\\ 2a + 3b = 4 & \quad(2)\end{cases}` },
          { do: <>Subtract 2 times (1) from (2).</>, math: r`b = 4 - 2 = 2` },
          { do: <>Put <M>{r`b = 2`}</M> into (1).</>, math: r`a = 1 - 2 = -1` },
        ]}
        check={<>The next number by the rule is <M>{r`x_2 = 5 \cdot 4 - 6 \cdot 1 = 14`}</M>. The formula says <M>{r`-1 \cdot 4 + 2 \cdot 9 = 14`}</M>.</>}
      />
    ),
  },
  {
    id: "dg-b3", band: 2, many: true,
    statement: <>For which <M>A</M> do the powers <M>{r`A^k`}</M> settle down to a fixed matrix as <M>k</M> grows?</>,
    options: opts(<M>{r`\begin{pmatrix}1&1\\0&1\end{pmatrix}`}</M>, <M>{r`\begin{pmatrix}0.5&3\\0&0.2\end{pmatrix}`}</M>, <M>{r`\begin{pmatrix}0&1\\1&0\end{pmatrix}`}</M>, <M>{r`\begin{pmatrix}1&0\\0&0.3\end{pmatrix}`}</M>),
    verify: "B, D",
    solution: (
      <Solve
        idea={<>In the directions of the eigenvectors, <M>{r`A^k`}</M> multiplies by <M>{r`\lambda^k`}</M>. If <M>{r`\lambda`}</M> is smaller than 1 in size, that dies out. If it’s larger, it explodes. A factor of exactly 1 stays, and a factor of <M>{r`-1`}</M> jumps back and forth for ever. For a repeated 1 you also need enough directions.</>}
        choices={[
          <>The only eigenvalue is 1, but there’s only one direction. <M>{r`A^2 = \begin{pmatrix}1&2\\0&1\end{pmatrix}`}</M>, <M>{r`A^3 = \begin{pmatrix}1&3\\0&1\end{pmatrix}`}</M>: the corner grows without end.</>,
          <>The eigenvalues are 0.5 and 0.2, both below 1. So <M>{r`A^k \to 0`}</M>. The 3 in the corner makes no difference in the long run.</>,
          <>The eigenvalues are 1 and <M>{r`-1`}</M>. It swaps the two entries, so <M>{r`A^2 = I`}</M>, <M>{r`A^3 = A`}</M>, <M>{r`A^4 = I`}</M> and so on. It never settles.</>,
          <>The first direction stays, and the second fades like <M>{r`0.3^k`}</M>. The limit is <M>{r`\begin{pmatrix}1&0\\0&0\end{pmatrix}`}</M>.</>,
        ]}
        right="B, D"
        check={<>Work out the first powers of B: <M>{r`A^2 = \begin{pmatrix}0.25&2.1\\0&0.04\end{pmatrix}`}</M> and <M>{r`A^4`}</M> has the corner <M>{r`2.1 \cdot (0.25 + 0.04) = 0.609`}</M>. It’s falling, although it started at 3.</>}
      />
    ),
  },
  {
    id: "dg-b4", band: 2, many: true,
    statement: <>In which cases are the two matrices similar?</>,
    options: opts(<><M>{r`\begin{pmatrix}1&1\\0&1\end{pmatrix}`}</M> and <M>{r`\begin{pmatrix}1&0\\0&1\end{pmatrix}`}</M></>, <><M>{r`\begin{pmatrix}1&0\\0&2\end{pmatrix}`}</M> and <M>{r`\begin{pmatrix}2&0\\0&1\end{pmatrix}`}</M></>, <><M>{r`\begin{pmatrix}0&1\\0&0\end{pmatrix}`}</M> and <M>{r`\begin{pmatrix}0&0\\1&0\end{pmatrix}`}</M></>, <><M>{r`\begin{pmatrix}1&5\\0&2\end{pmatrix}`}</M> and <M>{r`\begin{pmatrix}1&0\\0&2\end{pmatrix}`}</M></>),
    verify: "B, C, D",
    solution: (
      <Solve
        idea={<>Two matrices are <strong>similar</strong> if <M>{r`B = S^{-1}AS`}</M>. They do the same thing, seen in different coordinates. So everything that belongs to the action itself has to agree: trace, determinant, rank, eigenvalues, and the number of independent eigenvectors. If two matrices can both be diagonalised and have the same eigenvalues, they’re similar.</>}
        choices={[
          <>Trace, determinant, rank and eigenvalues all agree. But <M>{r`S^{-1}IS = I`}</M> for every <M>{r`S`}</M>, so <M>{r`I`}</M> is similar only to itself.</>,
          <>Swapping the names of the two axes, with <M>{r`S = \begin{pmatrix}0&1\\1&0\end{pmatrix}`}</M>, turns one into the other. Both have the eigenvalues 1 and 2.</>,
          <>The same swap does it here: the 1 moves from the upper right to the lower left.</>,
          <>The first matrix is triangular with the different eigenvalues 1 and 2. So it can be diagonalised, and the second matrix is its diagonal form.</>,
        ]}
        right="B, C, D"
        check={<>What betrays A is the number of independent eigenvectors: <M>{r`\begin{pmatrix}1&1\\0&1\end{pmatrix}`}</M> has only the direction <M>{r`(1, 0)`}</M>, and <M>{r`I`}</M> has two. So equal eigenvalues alone are never enough to say yes.</>}
      />
    ),
  },
  {
    id: "dg-b5", band: 2,
    statement: <>For one value of <M>k</M>, <M>{r`\begin{pmatrix}3&k&1\\6&2k&2\\3&k&1\end{pmatrix}`}</M> can&rsquo;t be diagonalised. Which one? How many independent eigenvectors are there in that case?</>,
    answer: r`-2,\ \ 2`, verify: "-2, 2",
    solution: (
      <Solve
        idea={<>All rows are multiples of <M>{r`(3, k, 1)`}</M>, so the rank is 1. Then the eigenvalue 0 has <M>{r`3 - 1 = 2`}</M> independent directions, and you need just one more. The last eigenvalue is the trace. If it isn’t 0, it brings a third direction. If it is 0, nothing new comes.</>}
        steps={[
          { do: <>The matrix has rank 1. So two eigenvalues are 0, and the third is the trace.</>, math: r`3 + 2k + 1 = 4 + 2k` },
          { do: <>It can go wrong only if that’s 0.</>, math: r`4 + 2k = 0 \quad\Rightarrow\quad k = -2` },
          { do: <>Then all three eigenvalues are 0, and the only eigenvectors are those in the null space.</>, math: r`3 - 1 = 2 \text{ independent eigenvectors}`, why: <>For a 3 by 3 matrix you’d need 3. So it can’t be diagonalised.</> },
        ]}
        check={<>Suppose the matrix for <M>{r`k = -2`}</M> could be diagonalised. Its diagonal form would be 0, and <M>{r`P \cdot 0 \cdot P^{-1} = 0`}</M>. But the matrix isn’t 0. So it’s impossible.</>}
      />
    ),
  },
  {
    id: "dg-b6", band: 2,
    statement: <>A symmetric 3 by 3 matrix <M>A</M> stretches <M>{r`(1, 1, 1)`}</M> by 6, and every vector perpendicular to it by 3. Find the upper left entry of <M>A</M>, the entry beside it, and <M>{r`\det A`}</M>.</>,
    answer: r`4,\ \ 1,\ \ 54`, verify: "4, 1, 54",
    solution: (
      <Solve
        idea={<>“Stretches everything perpendicular to <M>{r`(1, 1, 1)`}</M> by 3 and <M>{r`(1, 1, 1)`}</M> itself by 6.” Start with <M>{r`3I`}</M>, which stretches everything by 3. Then add 3 more, but only along <M>{r`(1, 1, 1)`}</M>. The matrix that picks out the part along a unit vector <M>{r`\mathbf q`}</M> is <M>{r`\mathbf q\mathbf q^\top`}</M>.</>}
        steps={[
          { do: <>Make a unit vector. <M>{r`(1, 1, 1)`}</M> has the length <M>{r`\sqrt 3`}</M>.</>, math: r`\mathbf q = \frac{1}{\sqrt 3}(1, 1, 1), \qquad \mathbf q\mathbf q^\top = \frac13 \begin{pmatrix}1&1&1\\1&1&1\\1&1&1\end{pmatrix}` },
          { do: <>Put the two parts together.</>, math: r`A = 3I + 3 \cdot \frac13 \begin{pmatrix}1&1&1\\1&1&1\\1&1&1\end{pmatrix} = \begin{pmatrix}4&1&1\\1&4&1\\1&1&4\end{pmatrix}`, why: <>The upper left entry is 4 and the one beside it 1.</> },
          { do: <>The eigenvalues are 6, 3 and 3, since two independent directions are perpendicular to <M>{r`(1, 1, 1)`}</M>.</>, math: r`\det A = 6 \cdot 3 \cdot 3 = 54` },
        ]}
        check={<><M>{r`A(1, 1, 1) = (6, 6, 6)`}</M>, stretched by 6. And <M>{r`(1, -1, 0)`}</M> is perpendicular: <M>{r`A(1, -1, 0) = (3, -3, 0)`}</M>, stretched by 3. The trace is <M>{r`4 + 4 + 4 = 12 = 6 + 3 + 3`}</M>.</>}
      />
    ),
  },
  {
    id: "dg-b7", band: 2,
    statement: <>A 2 by 2 matrix <M>A</M> has trace 4 and determinant 1. Then <M>{r`A^{-1} = aI + bA`}</M> and <M>{r`A^3 = cA + dI`}</M>. Find <M>a</M>, <M>b</M>, <M>c</M> and <M>d</M>.</>,
    answer: r`4,\ \ -1,\ \ 15,\ \ -4`, verify: "4, -1, 15, -4",
    solution: (
      <Solve
        idea={<>The <strong>Cayley-Hamilton theorem</strong> says that a matrix solves its own equation for the eigenvalues. For 2 by 2 that’s <M>{r`A^2 - tA + dI = 0`}</M> with the trace <M>{r`t`}</M> and the determinant <M>{r`d`}</M>. So you can replace <M>{r`A^2`}</M> by something with only <M>{r`A`}</M> and <M>{r`I`}</M>, and every power becomes <M>{r`cA + dI`}</M>.</>}
        steps={[
          { do: <>Put in trace 4 and determinant 1.</>, math: r`A^2 - 4A + I = 0` },
          { do: <>For the inverse, bring it into the form “<M>{r`A`}</M> times something is <M>{r`I`}</M>”.</>, math: r`4A - A^2 = I \quad\Rightarrow\quad A(4I - A) = I \quad\Rightarrow\quad A^{-1} = 4I - A`, why: <>So <M>{r`a = 4`}</M> and <M>{r`b = -1`}</M>.</> },
          { do: <>For the cube, use <M>{r`A^2 = 4A - I`}</M> and multiply by <M>{r`A`}</M>.</>, math: r`A^3 = 4A^2 - A` },
          { do: <>Replace <M>{r`A^2`}</M> once more.</>, math: r`4(4A - I) - A = 16A - 4I - A = 15A - 4I`, why: <>So <M>{r`c = 15`}</M> and <M>{r`d = -4`}</M>.</> },
        ]}
        check={<>Take a matrix with that trace and determinant: <M>{r`A = \begin{pmatrix}4&-1\\1&0\end{pmatrix}`}</M>. <M>{r`A^2 = \begin{pmatrix}15&-4\\4&-1\end{pmatrix}`}</M> and <M>{r`A^3 = \begin{pmatrix}56&-15\\15&-4\end{pmatrix}`}</M>. And <M>{r`15A - 4I = \begin{pmatrix}60 - 4&-15\\15&-4\end{pmatrix} = \begin{pmatrix}56&-15\\15&-4\end{pmatrix}`}</M>.</>}
      />
    ),
  },
  {
    id: "dg-b8", band: 2, many: true,
    statement: <><M>N</M> is a 3 by 3 matrix with <M>{r`N \ne 0`}</M> and <M>{r`N^2 = 0`}</M>. Which are always true?</>,
    options: opts(<>The only eigenvalue of <M>N</M> is 0.</>, <><M>N</M> can be diagonalised.</>, <>The inverse of <M>{r`I + N`}</M> is <M>{r`I - N`}</M>.</>, <><M>N</M> has rank 1.</>),
    verify: "A, C, D",
    solution: (
      <Solve
        idea={<><M>{r`N^2 = 0`}</M> says: everything that comes out of <M>{r`N`}</M> is turned into <M>{r`\mathbf 0`}</M> by the second <M>{r`N`}</M>. So the column space lies inside the null space. From this one sentence you get the eigenvalues, the rank and the inverse of <M>{r`I + N`}</M>.</>}
        choices={[
          <>If <M>{r`N\mathbf v = \lambda\mathbf v`}</M>, then <M>{r`N^2\mathbf v = \lambda^2\mathbf v`}</M>. That’s <M>{r`\mathbf 0`}</M>, and <M>{r`\mathbf v`}</M> isn’t, so <M>{r`\lambda^2 = 0`}</M> and <M>{r`\lambda = 0`}</M>.</>,
          <>With 0 as the only eigenvalue, the diagonal form would be the zero matrix, and <M>{r`P \cdot 0 \cdot P^{-1} = 0`}</M>. But <M>{r`N \ne 0`}</M>. So this is always false.</>,
          <>Multiply out: <M>{r`(I + N)(I - N) = I - N + N - N^2 = I - 0 = I`}</M>.</>,
          <>The column space fits into the null space, so <M>{r`\operatorname{rank}N \le 3 - \operatorname{rank}N`}</M>. That gives a rank of at most 1.5, so at most 1. And it isn’t 0, since <M>{r`N \ne 0`}</M>.</>,
        ]}
        right="A, C, D"
        check={<>Take <M>{r`N = \begin{pmatrix}0&0&1\\0&0&0\\0&0&0\end{pmatrix}`}</M>. It sends <M>{r`(x, y, z)`}</M> to <M>{r`(z, 0, 0)`}</M> and then to <M>{r`\mathbf 0`}</M>. Rank 1, and only the eigenvalue 0. For 4 by 4 matrices rank 2 would be possible too, so D depends on the size.</>}
      />
    ),
  },
  {
    id: "dg-c1", band: 3,
    statement: <>A 5 by 5 matrix satisfies <M>{r`A^2 = 3A - 2I`}</M>, and its trace is 7. How often does it have the eigenvalue 1, how often 2, and what is <M>{r`\det A`}</M>?</>,
    hints: [<span key="1">What does the equation say about a single eigenvalue?</span>, <span key="2">Only 1 and 2 are possible. Let 1 appear <M>p</M> times and 2 appear <M>q</M> times. You know two sums.</span>],
    answer: r`3,\ \ 2,\ \ 4`, verify: "3, 2, 4",
    technique: "the equation gives the values, the trace counts them",
    solution: (
      <Solve
        idea={<>An equation for the matrix is also an equation for its eigenvalues: apply both sides to an eigenvector, and <M>{r`A`}</M> turns into <M>{r`\lambda`}</M>. So you know which eigenvalues are possible. The trace tells you how often each one appears.</>}
        steps={[
          { do: <>Turn the equation into one for <M>{r`\lambda`}</M>.</>, math: r`\lambda^2 = 3\lambda - 2 \quad\Rightarrow\quad (\lambda - 1)(\lambda - 2) = 0 \quad\Rightarrow\quad \lambda = 1 \text{ or } 2` },
          { do: <>Let 1 appear <M>{r`p`}</M> times and 2 appear <M>{r`q`}</M> times. There are five in all, and they add up to the trace.</>, math: r`\begin{cases}p + q = 5 & \quad(1)\\ p + 2q = 7 & \quad(2)\end{cases}` },
          { do: <>Subtract (1) from (2), and the <M>{r`p`}</M> cancels.</>, math: r`q = 2, \qquad p = 3` },
          { do: <>The determinant is the product.</>, math: r`1^3 \cdot 2^2 = 4` },
        ]}
        check={<>The diagonal matrix with 1, 1, 1, 2, 2 does it: its trace is 7. And <M>{r`A^2 = 3A - 2I`}</M> on the diagonal reads <M>{r`1 = 3 - 2`}</M> and <M>{r`4 = 6 - 2`}</M>. Both hold.</>}
      />
    ),
  },
  {
    id: "dg-c2", band: 3,
    statement: <>In a sequence, every number from the third on is the average of the two before it. It starts with 0, 9. Which number does it approach? And if it starts with 9, 0?</>,
    hints: [<span key="1">Write it as a recursion, and find its two factors.</span>, <span key="2">The factors are 1 and <M>{r`-\tfrac12`}</M>. Only the part with 1 survives. How large is it?</span>],
    answer: r`6,\ \ 3`, verify: "6, 3",
    technique: "keep only the part with the factor 1",
    solution: (
      <Solve
        idea={<>The rule “average of the two before” is <M>{r`x_{n + 1} = \tfrac12x_n + \tfrac12x_{n - 1}`}</M>. Its growth factors solve <M>{r`\lambda^2 = \tfrac12\lambda + \tfrac12`}</M>. One of them will be 1, and that part stays for ever. The other is smaller in size, so it dies out. The limit is the amount of the part that stays.</>}
        steps={[
          { do: <>The rule gives an equation for the factors. Bring everything to one side and factor.</>, math: r`2\lambda^2 - \lambda - 1 = (2\lambda + 1)(\lambda - 1) = 0 \quad\Rightarrow\quad \lambda = 1 \text{ or } -\frac12` },
          { do: <>So <M>{r`x_n = a + b\left(-\tfrac12\right)^n`}</M>, and the limit is <M>{r`a`}</M>. Put in the start 0, 9.</>, math: r`\begin{cases}a + b = 0 & \quad(1)\\ a - \tfrac12 b = 9 & \quad(2)\end{cases}` },
          { do: <>From (1), <M>{r`b = -a`}</M>. Put it into (2).</>, math: r`a + \frac12 a = 9 \quad\Rightarrow\quad a = 6` },
          { do: <>For the start 9, 0 the two equations are <M>{r`a + b = 9`}</M> and <M>{r`a - \tfrac12 b = 0`}</M>, so <M>{r`b = 2a`}</M>.</>, math: r`3a = 9 \quad\Rightarrow\quad a = 3` },
        ]}
        check={<>Write out the first sequence: 0, 9, 4.5, 6.75, 5.625, 6.1875. It closes in on 6 from both sides. There’s also a number that never changes along the way: <M>{r`x_n + 2x_{n + 1}`}</M>. It starts as <M>{r`0 + 18 = 18`}</M> and ends as three times the limit, so the limit is 6. For the second start it’s <M>{r`9 + 0 = 9`}</M>, so 3.</>}
      />
    ),
  },
  {
    id: "dg-c3", band: 3,
    statement: <><M>{r`A = \begin{pmatrix}2&-2&-2\\1&-1&0\\-1&2&1\end{pmatrix}`}</M> and <M>{r`\mathbf x = (2, 2, -1)`}</M>. Find <M>{r`A^{99}\mathbf x`}</M>.</>,
    hints: [<span key="1">Before you look for eigenvalues, apply <M>A</M> to this vector. Then once more.</span>, <span key="2"><M>{r`A^2\mathbf x = \mathbf x`}</M>. What does that say about the 99th step?</span>],
    answer: r`(2, 0, 1)`, verify: "2, 0, 1",
    technique: "follow the vector, not the matrix",
    solution: (
      <Solve
        idea={<>Nobody multiplies a matrix 99 times. Before you look for eigenvalues, just try two steps, since the vector was given for a reason. If you come back to the start, the whole future is known.</>}
        steps={[
          { do: <>Do one step, and see what comes out.</>, math: r`A(2, 2, -1) = (4 - 4 + 2,\ 2 - 2 + 0,\ -2 + 4 - 1) = (2, 0, 1)` },
          { do: <>A second step, from there.</>, math: r`A(2, 0, 1) = (4 - 0 - 2,\ 2 - 0 + 0,\ -2 + 0 + 1) = (2, 2, -1)` },
          { do: <>That’s the start again. So an even number of steps gives <M>{r`(2, 2, -1)`}</M>, and an odd number gives <M>{r`(2, 0, 1)`}</M>. 99 is odd.</>, math: r`A^{99}\mathbf x = (2, 0, 1)` },
        ]}
        check={<>Why does it work? The average of the two vectors, <M>{r`(2, 1, 0)`}</M>, is an eigenvector for 1, and half their difference, <M>{r`(0, 1, -1)`}</M>, is one for <M>{r`-1`}</M>: <M>{r`A(0, 1, -1) = (-2 + 2,\ -1,\ 2 - 1) = (0, -1, 1)`}</M>. The matrix also has the eigenvalue 2, and <M>{r`A^{99}`}</M> contains the giant <M>{r`2^{99}`}</M>. But this start vector has no part in that direction.</>}
      />
    ),
  },
  {
    id: "dg-c4", band: 3,
    statement: <>Find the matrix <M>B</M> with <M>{r`B^2 = \begin{pmatrix}-1&5\\-10&14\end{pmatrix}`}</M> whose eigenvalues are both positive. Give its first row, then its second row.</>,
    hints: [<span key="1">What are the eigenvalues of the given matrix, and so those of <M>B</M>?</span>, <span key="2">With 2 and 3 you know the trace and the determinant of <M>B</M>. So you know its characteristic equation, and <M>B</M> solves that itself.</span>],
    answer: r`1, 1,\ \ -2, 4`, verify: "1, 1, -2, 4",
    technique: "Cayley-Hamilton for a square root",
    solution: (
      <Solve
        idea={<>The eigenvalues of <M>{r`B^2`}</M> are the squares of those of <M>{r`B`}</M>. So you can find the eigenvalues of <M>{r`B`}</M>, and from them its trace and determinant. Then Cayley-Hamilton gives an equation between <M>{r`B^2`}</M> (known), <M>{r`B`}</M> (wanted) and <M>{r`I`}</M>. You can solve it for <M>{r`B`}</M> directly.</>}
        steps={[
          { do: <>Trace and determinant of <M>{r`B^2`}</M>.</>, math: r`-1 + 14 = 13, \qquad -14 + 50 = 36` },
          { do: <>Sum 13 and product 36: the eigenvalues of <M>{r`B^2`}</M> are 4 and 9. Those of <M>{r`B`}</M> are positive, so</>, math: r`2 \text{ and } 3` },
          { do: <>So <M>{r`B`}</M> has trace 5 and determinant 6. Cayley-Hamilton:</>, math: r`B^2 - 5B + 6I = 0 \quad\Rightarrow\quad B = \frac15(B^2 + 6I)` },
          { do: <>Put in <M>{r`B^2`}</M> and add 6 on the diagonal.</>, math: r`B = \frac15 \begin{pmatrix}-1 + 6&5\\-10&14 + 6\end{pmatrix} = \frac15 \begin{pmatrix}5&5\\-10&20\end{pmatrix} = \begin{pmatrix}1&1\\-2&4\end{pmatrix}` },
        ]}
        check={<>Square it: <M>{r`\begin{pmatrix}1&1\\-2&4\end{pmatrix} \begin{pmatrix}1&1\\-2&4\end{pmatrix} = \begin{pmatrix}1 - 2&1 + 4\\-2 - 8&-2 + 16\end{pmatrix} = \begin{pmatrix}-1&5\\-10&14\end{pmatrix}`}</M>. That’s the matrix from the question.</>}
      />
    ),
  },
];
