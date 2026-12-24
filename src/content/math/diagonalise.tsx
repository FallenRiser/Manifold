import { M, MathBlock } from "@/components/Math";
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
      <>
        <p>The columns of <M>P</M> are eigenvectors, so multiply each one by <M>A</M>:</p>
        <MathBlock>{r`A(1, -2) = (-1, 2) = -1 \cdot (1, -2), \qquad A(1, 2) = (3, 6) = 3 \cdot (1, 2).`}</MathBlock>
        <p>The first column has the factor −1, so −1 stands first.</p>
        <p><strong>Check:</strong> their sum is the trace 2 and their product the determinant −3. That tells you the two numbers, but not the order. The order comes from <M>P</M>.</p>
      </>
    ),
  },
  {
    id: "dg-a2", band: 1,
    statement: <>A 2 by 2 matrix has the eigenvector <M>{r`(1, 0)`}</M> with the eigenvalue 2, and the eigenvector <M>{r`(1, 1)`}</M> with the eigenvalue 5. Find its first row, then its second row.</>,
    answer: r`2, 3,\ \ 0, 5`, verify: "2, 3, 0, 5",
    solution: (
      <>
        <p>The columns of <M>A</M> are where <M>{r`(1, 0)`}</M> and <M>{r`(0, 1)`}</M> go. The first goes to <M>{r`(2, 0)`}</M>. For the second, split it into eigenvectors:</p>
        <MathBlock>{r`(0, 1) = (1, 1) - (1, 0) \;\to\; (5, 5) - (2, 0) = (3, 5).`}</MathBlock>
        <p><strong>Check:</strong> <M>{r`\begin{pmatrix}2&3\\0&5\end{pmatrix}`}</M> is triangular, and 2 and 5 are on its diagonal. You get the same from <M>{r`PDP^{-1}`}</M>, with more writing.</p>
      </>
    ),
  },
  {
    id: "dg-a3", band: 1, many: true,
    statement: <>Which of these matrices can be diagonalised?</>,
    options: opts(<M>{r`\begin{pmatrix}3&1\\0&4\end{pmatrix}`}</M>, <M>{r`\begin{pmatrix}1&2\\2&1\end{pmatrix}`}</M>, <M>{r`\begin{pmatrix}3&1\\0&3\end{pmatrix}`}</M>, <M>{r`\begin{pmatrix}3&0\\0&3\end{pmatrix}`}</M>),
    verify: "A, B, D",
    solution: (
      <>
        <p>A has the different eigenvalues 3 and 4, and B is symmetric with 3 and −1. D has 3 twice, but every direction is an eigenvector. It&rsquo;s diagonal already.</p>
        <p><strong>C</strong> has 3 twice, and <M>{r`C - 3I = \begin{pmatrix}0&1\\0&0\end{pmatrix}`}</M> has rank 1. So there&rsquo;s only one direction, <M>{r`(1, 0)`}</M>.</p>
        <p><strong>Check:</strong> if C could be diagonalised, then <M>{r`C = P(3I)P^{-1} = 3I`}</M>, and it isn&rsquo;t.</p>
      </>
    ),
  },
  {
    id: "dg-a4", band: 1,
    statement: <>Each day, a share of the bikes changes between two stations: <M>{r`\mathbf x \to \begin{pmatrix}0.7&0.2\\0.3&0.8\end{pmatrix}\mathbf x`}</M>. There are 1000 bikes. How many are at the first station in the long run? By which factor does
      the distance to that number shrink each day?</>,
    answer: r`400,\ \ 0.5`, verify: "400, 0.5",
    solution: (
      <>
        <p>Every column adds up to 1, so 1 is an eigenvalue. The trace is 1.5, so the other one is 0.5.</p>
        <p>For 1, the first row of <M>{r`A - I`}</M> says <M>{r`-0.3x + 0.2y = 0`}</M>. That&rsquo;s the direction <M>{r`(2, 3)`}</M>, and with 1000 bikes it&rsquo;s <M>{r`(400, 600)`}</M>. The rest of the start vector fades like{" "}
          <M>{r`0.5^k`}</M>.</p>
        <p><strong>Check:</strong> with 400 and 600, <M>{r`0.3 \cdot 400 = 120`}</M> bikes leave the first station and <M>{r`0.2 \cdot 600 = 120`}</M> arrive.</p>
      </>
    ),
  },
  {
    id: "dg-a5", band: 1, many: true,
    statement: <><M>A</M> is any symmetric matrix with real entries. Which are always true?</>,
    options: opts(<>All its eigenvalues are real.</>, <>It can be diagonalised.</>, <>All its eigenvalues are positive.</>, <>Any two independent eigenvectors are perpendicular.</>),
    verify: "A, B",
    solution: (
      <>
        <p>A and B are the spectral theorem.</p>
        <p><strong>C</strong> fails for <M>{r`\begin{pmatrix}0&1\\1&0\end{pmatrix}`}</M>, which has 1 and −1.</p>
        <p><strong>D</strong> fails for <M>I</M>: <M>{r`(1, 0)`}</M> and <M>{r`(1, 1)`}</M> are independent eigenvectors, and not perpendicular. They belong to the same eigenvalue.</p>
        <p><strong>Check:</strong> D is right for eigenvectors with <em>different</em> eigenvalues. Within one eigenspace you <em>can</em> choose perpendicular ones, but you don&rsquo;t have to.</p>
      </>
    ),
  },
  {
    id: "dg-b1", band: 2,
    statement: <><M>{r`A = \begin{pmatrix}0&1\\2&1\end{pmatrix}`}</M>, and <M>{r`B = S^{-1}AS`}</M> for some invertible <M>S</M>. Find the first row of <M>{r`A^8`}</M>, and the trace of <M>{r`B^8`}</M>.</>,
    answer: r`86, 85,\ \ 257`, verify: "86, 85, 257",
    solution: (
      <>
        <p>Trace 1 and determinant −2 give the eigenvalues 2 and −1, with the eigenvectors <M>{r`(1, 2)`}</M> and <M>{r`(1, -1)`}</M>.</p>
        <MathBlock>{r`P = \begin{pmatrix}1&1\\2&-1\end{pmatrix}, \qquad P^{-1} = \tfrac13\begin{pmatrix}1&1\\2&-1\end{pmatrix}, \qquad D^8 = \begin{pmatrix}256&0\\0&1\end{pmatrix}.`}</MathBlock>
        <p>The first row of <M>{r`PD^8`}</M> is <M>{r`(256, 1)`}</M>. Times <M>{r`P^{-1}`}</M>, that&rsquo;s <M>{r`\tfrac13(256 + 2,\ 256 - 1) = (86, 85)`}</M>.</p>
        <p><M>{r`B^8 = S^{-1}A^8S`}</M> is similar to <M>{r`A^8`}</M>, so its trace is <M>{r`256 + 1 = 257`}</M>, whatever <M>S</M> is.</p>
        <p><strong>Check:</strong> the same formula with the power 1 gives <M>{r`\tfrac13(2 - 2,\ 2 + 1) = (0, 1)`}</M>, the first row of <M>A</M>.</p>
      </>
    ),
  },
  {
    id: "dg-b2", band: 2,
    statement: <>A sequence starts with <M>{r`x_0 = 1`}</M> and <M>{r`x_1 = 4`}</M>, and goes on with <M>{r`x_{n+1} = 5x_n - 6x_{n-1}`}</M>. Then <M>{r`x_n = a\lambda_1^n + b\lambda_2^n`}</M> with <M>{r`\lambda_1 < \lambda_2`}</M>. Find{" "}
      <M>{r`\lambda_1`}</M>, <M>{r`\lambda_2`}</M>, <M>a</M> and <M>b</M>.</>,
    answer: r`2,\ \ 3,\ \ -1,\ \ 2`, verify: "2, 3, -1, 2",
    solution: (
      <>
        <p>The matrix is <M>{r`\begin{pmatrix}5&-6\\1&0\end{pmatrix}`}</M>, with <M>{r`\lambda^2 - 5\lambda + 6 = 0`}</M>. So the factors are 2 and 3. The two start values give <M>a</M> and <M>b</M>:</p>
        <MathBlock>{r`a + b = 1, \qquad 2a + 3b = 4 \qquad\Rightarrow\qquad b = 2,\ a = -1.`}</MathBlock>
        <p><strong>Check:</strong> the recursion gives <M>{r`x_2 = 20 - 6 = 14`}</M>, and the formula <M>{r`-4 + 18 = 14`}</M>.</p>
      </>
    ),
  },
  {
    id: "dg-b3", band: 2, many: true,
    statement: <>For which <M>A</M> do the powers <M>{r`A^k`}</M> settle down to a fixed matrix as <M>k</M> grows?</>,
    options: opts(<M>{r`\begin{pmatrix}1&1\\0&1\end{pmatrix}`}</M>, <M>{r`\begin{pmatrix}0.5&3\\0&0.2\end{pmatrix}`}</M>, <M>{r`\begin{pmatrix}0&1\\1&0\end{pmatrix}`}</M>, <M>{r`\begin{pmatrix}1&0\\0&0.3\end{pmatrix}`}</M>),
    verify: "B, D",
    solution: (
      <>
        <p>B has the factors 0.5 and 0.2. Both parts die out, so <M>{r`A^k \to 0`}</M>, even with a 3 in the corner. D keeps its first direction and loses the second: the limit is{" "}
          <M>{r`\begin{pmatrix}1&0\\0&0\end{pmatrix}`}</M>.</p>
        <p><strong>A</strong> has only the factor 1, but too few directions: <M>{r`A^k = \begin{pmatrix}1&k\\0&1\end{pmatrix}`}</M> grows without end.</p>
        <p><strong>C</strong> has the factor −1. Its powers jump between itself and <M>I</M> for ever.</p>
        <p><strong>Check:</strong> a factor of size 1 is harmless only if it&rsquo;s 1 itself, with as many directions as it counts.</p>
      </>
    ),
  },
  {
    id: "dg-b4", band: 2, many: true,
    statement: <>In which cases are the two matrices similar?</>,
    options: opts(<><M>{r`\begin{pmatrix}1&1\\0&1\end{pmatrix}`}</M> and <M>{r`\begin{pmatrix}1&0\\0&1\end{pmatrix}`}</M></>, <><M>{r`\begin{pmatrix}1&0\\0&2\end{pmatrix}`}</M> and <M>{r`\begin{pmatrix}2&0\\0&1\end{pmatrix}`}</M></>, <><M>{r`\begin{pmatrix}0&1\\0&0\end{pmatrix}`}</M> and <M>{r`\begin{pmatrix}0&0\\1&0\end{pmatrix}`}</M></>, <><M>{r`\begin{pmatrix}1&5\\0&2\end{pmatrix}`}</M> and <M>{r`\begin{pmatrix}1&0\\0&2\end{pmatrix}`}</M></>),
    verify: "B, C, D",
    solution: (
      <>
        <p>B, C: with <M>{r`S = \begin{pmatrix}0&1\\1&0\end{pmatrix}`}</M>, <M>{r`S^{-1}AS`}</M> swaps the two axes, and turns each matrix into the other. D: the first matrix has the different eigenvalues 1 and 2, so it can be
          diagonalised, and the second is its diagonal form.</p>
        <p><strong>A</strong> has the same trace, determinant, rank and eigenvalues on both sides. Yet <M>{r`S^{-1}IS = I`}</M> for every <M>S</M>, so <M>I</M> is similar only to itself.</p>
        <p><strong>Check:</strong> in A the number of directions differs, one against two. That number is shared by similar matrices too.</p>
      </>
    ),
  },
  {
    id: "dg-b5", band: 2,
    statement: <>For one value of <M>k</M>, <M>{r`\begin{pmatrix}3&k&1\\6&2k&2\\3&k&1\end{pmatrix}`}</M> can&rsquo;t be diagonalised. Which one? How many independent eigenvectors are there in that case?</>,
    answer: r`-2,\ \ 2`, verify: "-2, 2",
    solution: (
      <>
        <p>It&rsquo;s <M>{r`\mathbf u\mathbf v^\top`}</M> with <M>{r`\mathbf u = (1, 2, 1)`}</M> and <M>{r`\mathbf v = (3, k, 1)`}</M>. So 0 always has <M>{r`3 - 1 = 2`}</M> directions, and one eigenvalue is the trace{" "}
          <M>{r`4 + 2k`}</M>.</p>
        <p>If that isn&rsquo;t 0, it brings the third direction. For <M>{r`k = -2`}</M> it is 0. Then 0 counts three times and has only two directions.</p>
        <p><strong>Check:</strong> for <M>{r`k = -2`}</M> the matrix has the square 0, because <M>{r`\mathbf v^\top\mathbf u = 0`}</M> stands in the middle. A diagonalisable matrix with the only eigenvalue 0 would itself be 0.</p>
      </>
    ),
  },
  {
    id: "dg-b6", band: 2,
    statement: <>A symmetric 3 by 3 matrix <M>A</M> stretches <M>{r`(1, 1, 1)`}</M> by 6, and every vector perpendicular to it by 3. Find the upper left entry of <M>A</M>, the entry beside it, and <M>{r`\det A`}</M>.</>,
    answer: r`4,\ \ 1,\ \ 54`, verify: "4, 1, 54",
    solution: (
      <>
        <p>Take <M>{r`3I`}</M>, which stretches everything by 3. Along <M>{r`\mathbf q = \tfrac1{\sqrt3}(1, 1, 1)`}</M> there&rsquo;s 3 more:</p>
        <MathBlock>{r`A = 3I + 3\,\mathbf q\mathbf q^\top = 3I + 3 \cdot \tfrac13\begin{pmatrix}1&1&1\\1&1&1\\1&1&1\end{pmatrix}.`}</MathBlock>
        <p>So the diagonal is 4 and everything else 1. The determinant is <M>{r`6 \cdot 3 \cdot 3 = 54`}</M>.</p>
        <p><strong>Check:</strong> each row adds up to 6, and the trace is <M>{r`12 = 6 + 3 + 3`}</M>.</p>
      </>
    ),
  },
  {
    id: "dg-b7", band: 2,
    statement: <>A 2 by 2 matrix <M>A</M> has trace 4 and determinant 1. Then <M>{r`A^{-1} = aI + bA`}</M> and <M>{r`A^3 = cA + dI`}</M>. Find <M>a</M>, <M>b</M>, <M>c</M> and <M>d</M>.</>,
    answer: r`4,\ \ -1,\ \ 15,\ \ -4`, verify: "4, -1, 15, -4",
    solution: (
      <>
        <p>Cayley-Hamilton says <M>{r`A^2 - 4A + I = 0`}</M>. Written as <M>{r`A(4I - A) = I`}</M>, it gives the inverse <M>{r`4I - A`}</M>. For the cube, replace <M>{r`A^2`}</M> by <M>{r`4A - I`}</M> twice:</p>
        <MathBlock>{r`A^3 = 4A^2 - A = 4(4A - I) - A = 15A - 4I.`}</MathBlock>
        <p><strong>Check:</strong> the trace of <M>{r`A^3`}</M> should be <M>{r`15 \cdot 4 - 4 \cdot 2 = 52`}</M>. For <M>{r`\begin{pmatrix}4&-1\\1&0\end{pmatrix}`}</M>, the cube is <M>{r`\begin{pmatrix}56&-15\\15&-4\end{pmatrix}`}</M>.</p>
      </>
    ),
  },
  {
    id: "dg-b8", band: 2, many: true,
    statement: <><M>N</M> is a 3 by 3 matrix with <M>{r`N \ne 0`}</M> and <M>{r`N^2 = 0`}</M>. Which are always true?</>,
    options: opts(<>The only eigenvalue of <M>N</M> is 0.</>, <><M>N</M> can be diagonalised.</>, <>The inverse of <M>{r`I + N`}</M> is <M>{r`I - N`}</M>.</>, <><M>N</M> has rank 1.</>),
    verify: "A, C, D",
    solution: (
      <>
        <p>A: <M>{r`N\mathbf v = \lambda\mathbf v`}</M> gives <M>{r`\lambda^2\mathbf v = \mathbf 0`}</M>, so <M>{r`\lambda = 0`}</M>. C: <M>{r`(I + N)(I - N) = I - N^2 = I`}</M>.</p>
        <p>D: everything that <M>N</M> reaches is squashed by the second <M>N</M>. So the column space lies inside the null space, and <M>{r`\operatorname{rank}N \le 3 - \operatorname{rank}N`}</M>. That leaves only rank 1.</p>
        <p><strong>B</strong> is always false. With <M>{r`D = 0`}</M>, <M>{r`PDP^{-1}`}</M> would be 0. One such matrix is <M>{r`\begin{pmatrix}0&0&1\\0&0&0\\0&0&0\end{pmatrix}`}</M>.</p>
        <p><strong>Check:</strong> for size 4, rank 2 is possible as well. Then D is no longer certain.</p>
      </>
    ),
  },
  {
    id: "dg-c1", band: 3,
    statement: <>A 5 by 5 matrix satisfies <M>{r`A^2 = 3A - 2I`}</M>, and its trace is 7. How often does it have the eigenvalue 1, how often 2, and what is <M>{r`\det A`}</M>?</>,
    hints: [<span key="1">What does the equation say about a single eigenvalue?</span>, <span key="2">Only 1 and 2 are possible. Let 1 appear <M>p</M> times and 2 appear <M>q</M> times. You know two sums.</span>],
    answer: r`3,\ \ 2,\ \ 4`, verify: "3, 2, 4",
    technique: "the equation gives the values, the trace counts them",
    solution: (
      <>
        <p>Each eigenvalue solves <M>{r`\lambda^2 - 3\lambda + 2 = 0`}</M>, so it&rsquo;s 1 or 2. There are five in all, and they add up to 7:</p>
        <MathBlock>{r`p + q = 5, \qquad p + 2q = 7 \qquad\Rightarrow\qquad q = 2,\ p = 3.`}</MathBlock>
        <p>The determinant is <M>{r`1^3 \cdot 2^2 = 4`}</M>.</p>
        <p><strong>Check:</strong> the equation has two different roots, so <M>A</M> can be diagonalised. Then <M>{r`A - I`}</M> has rank 2, and its trace is <M>{r`7 - 5 = 2`}</M> too.</p>
      </>
    ),
  },
  {
    id: "dg-c2", band: 3,
    statement: <>In a sequence, every number from the third on is the average of the two before it. It starts with 0, 9. Which number does it approach? And if it starts with 9, 0?</>,
    hints: [<span key="1">Write it as a recursion, and find its two factors.</span>, <span key="2">The factors are 1 and <M>{r`-\tfrac12`}</M>. Only the part with 1 survives. How large is it?</span>],
    answer: r`6,\ \ 3`, verify: "6, 3",
    technique: "keep only the part with the factor 1",
    solution: (
      <>
        <p><M>{r`x_{n+1} = \tfrac12x_n + \tfrac12x_{n-1}`}</M> gives <M>{r`\lambda^2 = \tfrac12\lambda + \tfrac12`}</M>, so <M>{r`\lambda = 1`}</M> or <M>{r`-\tfrac12`}</M>, and <M>{r`x_n = a + b(-\tfrac12)^n`}</M>. The second part dies out, so the limit
          is <M>a</M>.</p>
        <MathBlock>{r`a + b = 0,\ \ a - \tfrac12b = 9: \quad a = 6, \qquad a + b = 9,\ \ a - \tfrac12b = 0: \quad a = 3.`}</MathBlock>
        <p><strong>Check:</strong> <M>{r`x_n + 2x_{n+1}`}</M> never changes along the sequence. It starts as 18 or 9, and ends as three times the limit.</p>
      </>
    ),
  },
  {
    id: "dg-c3", band: 3,
    statement: <><M>{r`A = \begin{pmatrix}2&-2&-2\\1&-1&0\\-1&2&1\end{pmatrix}`}</M> and <M>{r`\mathbf x = (2, 2, -1)`}</M>. Find <M>{r`A^{99}\mathbf x`}</M>.</>,
    hints: [<span key="1">Before you look for eigenvalues, apply <M>A</M> to this vector. Then once more.</span>, <span key="2"><M>{r`A^2\mathbf x = \mathbf x`}</M>. What does that say about the 99th step?</span>],
    answer: r`(2, 0, 1)`, verify: "2, 0, 1",
    technique: "follow the vector, not the matrix",
    solution: (
      <>
        <MathBlock>{r`A\mathbf x = (4 - 4 + 2,\ 2 - 2,\ -2 + 4 - 1) = (2, 0, 1), \qquad A(2, 0, 1) = (4 - 2,\ 2,\ -2 + 1) = (2, 2, -1).`}</MathBlock>
        <p>After two steps you&rsquo;re back at the start. So every even power gives <M>{r`\mathbf x`}</M>, and every odd one <M>{r`(2, 0, 1)`}</M>.</p>
        <p><strong>Check:</strong> the eigenvalues are 1, −1 and 2, and <M>{r`A^{99}`}</M> itself contains <M>{r`2^{99}`}</M>. But <M>{r`\mathbf x = (2, 1, 0) + (0, 1, -1)`}</M> uses only the directions for 1 and −1.</p>
      </>
    ),
  },
  {
    id: "dg-c4", band: 3,
    statement: <>Find the matrix <M>B</M> with <M>{r`B^2 = \begin{pmatrix}-1&5\\-10&14\end{pmatrix}`}</M> whose eigenvalues are both positive. Give its first row, then its second row.</>,
    hints: [<span key="1">What are the eigenvalues of the given matrix, and so those of <M>B</M>?</span>, <span key="2">With 2 and 3 you know the trace and the determinant of <M>B</M>. So you know its characteristic equation, and <M>B</M> solves that itself.</span>],
    answer: r`1, 1,\ \ -2, 4`, verify: "1, 1, -2, 4",
    technique: "Cayley-Hamilton for a square root",
    solution: (
      <>
        <p>Trace 13 and determinant <M>{r`-14 + 50 = 36`}</M> give 4 and 9. So <M>B</M> has the eigenvalues 2 and 3, the trace 5 and the determinant 6. Cayley-Hamilton says <M>{r`B^2 - 5B + 6I = 0`}</M>, and that&rsquo;s an equation for <M>B</M>{" "}
          with <M>{r`B^2`}</M> known:</p>
        <MathBlock>{r`B = \tfrac15(B^2 + 6I) = \tfrac15\begin{pmatrix}5&5\\-10&20\end{pmatrix} = \begin{pmatrix}1&1\\-2&4\end{pmatrix}.`}</MathBlock>
        <p><strong>Check:</strong> the first row of <M>{r`B^2`}</M> is <M>{r`(1 - 2,\ 1 + 4) = (-1, 5)`}</M>. The long way is <M>{r`P\sqrt D\,P^{-1}`}</M>, and it gives the same.</p>
      </>
    ),
  },
];
