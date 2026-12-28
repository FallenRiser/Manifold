import { RowTable } from "@/components/dbDraw";
import { Solve } from "@/components/Solve";
import { M } from "@/components/Math";
import { opts } from "@/components/opts";
import type { Problem } from "@/components/Practice";

// Mixed set for math-foundations/mixed-linear-algebra-and-calculus: matrices, limits, derivatives and extremes, in no order, and
// some that need two of them at once. Recomputed in scripts/alg_cases/mixlin.py.
const r = String.raw;
const mf = (slug: string, label: string) => ({ href: `/learn/math-foundations/${slug}`, label });

export const MIXED_LINEAR: Problem[] = [
  {
    id: "xl-1", band: 1, from: mf("rank-and-systems", "When Ax = b has a solution"),
    statement: <><M>A</M> has 4 rows and 6 columns, and <M>{r`A\mathbf x = \mathbf b`}</M> can be solved for <em>every</em> <M>{r`\mathbf b`}</M>. What is the rank of <M>A</M>? And what is the dimension of the set of solutions of <M>{r`A\mathbf x = \mathbf 0`}</M>?</>,
    answer: r`4,\ \ 2`, verify: "4, 2",
    solution: (
      <Solve
        idea={<>“Solvable for every <M>{r`\mathbf b`}</M>” means that the columns reach every vector with 4 entries, so every row has a pivot. That gives the rank. The free unknowns are the ones without a pivot, and they give the dimension of the null space.</>}
        steps={[
          { do: <>Every one of the 4 rows has a pivot.</>, math: r`\operatorname{rank}A = 4` },
          { do: <>There are 6 unknowns and 4 of them have a pivot.</>, math: r`6 - 4 = 2` },
        ]}
        check={<>The simplest example is <M>{r`I`}</M> with two more columns of zeros. It reaches everything, and the last two unknowns can be anything. With 6 rows and 4 columns it couldn’t happen: 4 columns never fill a space with 6 dimensions.</>}
      />
    ),
  },
  {
    id: "xl-2", band: 2, from: mf("maxima-and-minima", "Maxima and minima"),
    statement: <>For how many whole numbers <M>k</M> does <M>{r`x^3 - 3x^2 + k = 0`}</M> have three different real solutions? And how many different real solutions are there for <M>{r`k = 4`}</M>?</>,
    answer: r`3,\ \ 2`, verify: "3, 2",
    solution: (
      <Solve
        idea={<>You don’t need the solutions, only their number. The constant <M>{r`k`}</M> lifts the whole graph up or down. So find the hilltop and the valley. Three crossings happen when the hilltop is above the axis <strong>and</strong> the valley below it.</>}
        steps={[
          { do: <>First find the hilltop and the valley. There the slope is 0.</>, math: r`3x^2 - 6x = 3x(x - 2) = 0 \quad\Rightarrow\quad x = 0 \text{ or } x = 2` },
          { do: <>Put both places into the function. The heights depend on <M>{r`k`}</M>.</>, math: r`f(0) = k, \qquad f(2) = 8 - 12 + k = k - 4` },
          { do: <>Hilltop above and valley below the axis.</>, math: r`k > 0 \text{ and } k - 4 < 0 \quad\Rightarrow\quad 0 < k < 4` },
          { do: <>Whole numbers in between: 1, 2, 3.</>, math: r`3` },
          { do: <>For <M>{r`k = 4`}</M> the valley has the height 0, so the curve touches the axis there. And it crosses once more, on the left of the hilltop.</>, math: r`2 \text{ solutions}` },
        ]}
        check={<>For <M>{r`k = 4`}</M> the polynomial factors: <M>{r`(x - 2)^2(x + 1) = (x^2 - 4x + 4)(x + 1) = x^3 - 3x^2 + 4`}</M>. So the solutions are 2 and <M>{r`-1`}</M>.</>}
      />
    ),
  },
  {
    id: "xl-3", band: 2, from: mf("eigenvectors", "Eigenvalues and eigenvectors"),
    statement: <>A 2 by 2 matrix <M>A</M> has trace 5 and determinant 6. Find <M>{r`\det(A^2 + I)`}</M> and the trace of <M>{r`A^{-1}`}</M>.</>,
    answer: r`50,\ \ \tfrac56`, verify: "50, 5/6",
    solution: (
      <Solve
        idea={<>Trace and determinant give you the eigenvalues. After that, treat an expression in <M>{r`A`}</M> like one in numbers: put each eigenvalue in. The determinant is the product of the new eigenvalues, the trace their sum.</>}
        steps={[
          { do: <>The eigenvalues have the sum 5 (the trace) and the product 6 (the determinant). So they’re</>, math: r`2 \text{ and } 3` },
          { do: <><M>{r`A^2 + I`}</M> has <M>{r`\lambda^2 + 1`}</M>.</>, math: r`4 + 1 = 5, \qquad 9 + 1 = 10` },
          { do: <>The determinant is the product of these two.</>, math: r`5 \cdot 10 = 50` },
          { do: <><M>{r`A^{-1}`}</M> has <M>{r`\tfrac12`}</M> and <M>{r`\tfrac13`}</M>. Its trace:</>, math: r`\frac12 + \frac13 = \frac56` },
        ]}
        check={<>For a 2 by 2 matrix the trace of the inverse is always “trace divided by determinant”, because the recipe swaps the diagonal and divides by the determinant: <M>{r`\tfrac56`}</M>. And the diagonal matrix with 2 and 3 gives <M>{r`A^2 + I`}</M> with 5 and 10.</>}
      />
    ),
  },
  {
    id: "xl-4", band: 2, many: true, from: mf("limits", "Limits"),
    statement: <>Which of these go to 0 as <M>{r`x \to \infty`}</M>?</>,
    options: opts(<M>{r`\dfrac{\ln x}{\sqrt x}`}</M>, <M>{r`\left(1 + \tfrac1x\right)^x - e`}</M>, <M>{r`\sqrt{x^2 + x} - x`}</M>, <M>{r`x\sin\tfrac1x`}</M>),
    verify: "A, B",
    solution: (
      <Solve
        idea={<>Each one needs its own look. The growth order (a logarithm loses to every power). The definition of <M>{r`e`}</M>. For a difference of a root and <M>{r`x`}</M>: multiply and divide by the sum. For <M>{r`x\sin\tfrac1x`}</M>: put <M>{r`u = \tfrac1x`}</M>.</>}
        choices={[
          <><M>{r`\sqrt x`}</M> is a power, and every power beats the logarithm. It goes to 0.</>,
          <><M>{r`\left(1 + \tfrac1x\right)^x \to e`}</M>. Take away <M>{r`e`}</M>, and 0 is left.</>,
          <>Multiply and divide by <M>{r`\sqrt{x^2 + x} + x`}</M>: the top becomes <M>{r`x^2 + x - x^2 = x`}</M>. So it’s <M>{r`\tfrac{x}{\sqrt{x^2 + x} + x} = \tfrac{1}{\sqrt{1 + 1/x} + 1} \to \tfrac12`}</M>.</>,
          <>Put <M>{r`u = \tfrac1x`}</M>. If <M>{r`x`}</M> gets huge, <M>{r`u`}</M> goes to 0. The product becomes <M>{r`\tfrac{\sin u}{u}`}</M>, and that goes to 1, not to 0.</>,
        ]}
        right="A, B"
        check={<>Put in <M>{r`x = 10000`}</M>. A: <M>{r`\tfrac{9.21}{100} = 0.092`}</M>. B: <M>{r`2.718146 - 2.718282 = -0.000136`}</M>. C: <M>{r`\sqrt{100010000} - 10000 = 0.49999`}</M>. D: <M>{r`10000\sin 0.0001 = 1.0000`}</M>.</>}
      />
    ),
  },
  {
    id: "xl-5", band: 2, from: mf("projections", "Projections and idempotent matrices"),
    statement: <>Which point of the plane spanned by <M>{r`(1, 0, 1)`}</M> and <M>{r`(0, 1, 1)`}</M> is closest to <M>{r`(3, 1, 2)`}</M>?</>,
    answer: r`\left(\tfrac73,\ \tfrac13,\ \tfrac83\right)`, verify: "7/3, 1/3, 8/3",
    solution: (
      <Solve
        idea={<>The nearest point lies straight below, along the <strong>normal</strong> of the plane. So find the normal, see how much of the given point goes along it, and take that part away. With a plane in space that’s quicker than projecting on two directions.</>}
        steps={[
          { do: <>A normal <M>{r`(a, b, c)`}</M> is at 90° to both directions: <M>{r`a + c = 0`}</M> and <M>{r`b + c = 0`}</M>.</>, math: r`\mathbf n = (1, 1, -1)` },
          { do: <>How much of <M>{r`(3, 1, 2)`}</M> goes along <M>{r`\mathbf n`}</M>?</>, math: r`\frac{3 + 1 - 2}{1 + 1 + 1} = \frac23` },
          { do: <>Take the part along the normal away, and the nearest point in the plane is left.</>, math: r`(3, 1, 2) - \frac23(1, 1, -1) = \left(\frac73, \frac13, \frac83\right)` },
        ]}
        check={<>The plane is <M>{r`x + y - z = 0`}</M>, and <M>{r`\tfrac73 + \tfrac13 - \tfrac83 = 0`}</M>. So the point is in the plane, and we got there along the normal. That’s the nearest one.</>}
      />
    ),
  },
  {
    id: "xl-6", band: 1, from: mf("functions-and-growth", "Functions: shape, inverse and growth"),
    statement: <><M>{r`f(x) = \dfrac{3x + 1}{x - 2}`}</M>. Find <M>{r`f^{-1}(4)`}</M>. Which value does <M>f</M> never take?</>,
    answer: r`9,\ \ 3`, verify: "9, 3",
    solution: (
      <Solve
        idea={<><M>{r`f^{-1}(4)`}</M> is the <M>{r`x`}</M> with <M>{r`f(x) = 4`}</M>, so solve that equation. For the second question, do the same with a general height <M>{r`y`}</M>: solve for <M>{r`x`}</M> and see for which <M>{r`y`}</M> that’s impossible.</>}
        steps={[
          { do: <>Set <M>{r`f(x) = 4`}</M> and multiply by <M>{r`x - 2`}</M>.</>, math: r`3x + 1 = 4x - 8 \quad\Rightarrow\quad x = 9` },
          { do: <>Now the same with a general <M>{r`y`}</M> in place of the 4.</>, math: r`3x + 1 = yx - 2y \quad\Rightarrow\quad x(y - 3) = 2y + 1` },
          { do: <>Divide.</>, math: r`x = \frac{2y + 1}{y - 3}` },
          { do: <>That works for every <M>{r`y`}</M> except one.</>, math: r`y = 3` },
        ]}
        check={<><M>{r`f(9) = \tfrac{28}{7} = 4`}</M>. And divide out: <M>{r`f(x) = 3 + \tfrac{7}{x - 2}`}</M>. The second part is never 0, so the value 3 is never reached. For large <M>{r`x`}</M> the function comes close to it.</>}
      />
    ),
  },
  {
    id: "xl-7", band: 1, many: true, from: mf("determinants", "Determinants"),
    statement: <><M>A</M> is a 3 by 3 matrix with real entries and determinant 2. Which are true?</>,
    options: opts(<M>{r`\det(2A) = 4`}</M>, <M>{r`\det(A^\top A) = 4`}</M>, <><M>{r`A\mathbf x = \mathbf 0`}</M> has only one solution.</>, <><M>A</M> has at least one real eigenvalue.</>),
    verify: "B, C, D",
    solution: (
      <Solve
        idea={<>One number, the determinant, decides a lot. A factor in front of the matrix comes out once for <strong>each row</strong>. The transpose has the same determinant. A determinant that isn’t 0 means: there’s an inverse. And for the eigenvalues, look at the degree of the equation.</>}
        choices={[
          <>There’s a 2 in each of the three rows, so it’s <M>{r`2^3 \cdot 2 = 16`}</M>.</>,
          <><M>{r`\det(A^\top A) = \det A^\top \cdot \det A = 2 \cdot 2 = 4`}</M>.</>,
          <>The determinant isn’t 0, so the columns are independent, and only <M>{r`\mathbf x = \mathbf 0`}</M> gives <M>{r`\mathbf 0`}</M>.</>,
          <>The equation for the eigenvalues has degree 3. A cubic goes from <M>{r`-\infty`}</M> to <M>{r`+\infty`}</M>, so it crosses 0 somewhere.</>,
        ]}
        right="B, C, D"
        check={<>Take the diagonal matrix with 1, 1 and 2. <M>{r`2A`}</M> has 2, 2 and 4 with the product 16. <M>{r`A^\top A`}</M> has 1, 1 and 4. For 2 by 2 matrices D would fail: a turn by 90° leaves no direction where it was.</>}
      />
    ),
  },
  {
    id: "xl-8", band: 2, from: mf("taylor-series", "Series and Taylor expansion"),
    statement: <><M>{r`f(x) = x^2\sin x`}</M>. Find the third and the fifth derivative at 0.</>,
    answer: r`6,\ \ -20`, verify: "6, -20",
    solution: (
      <Solve
        idea={<>Read the derivatives at 0 off the series: the number in front of <M>{r`x^n`}</M> is <M>{r`\tfrac{f^{(n)}(0)}{n!}`}</M>. So take the series of the sine, multiply it by <M>{r`x^2`}</M>, and multiply the numbers you need by the factorial.</>}
        steps={[
          { do: <>Multiply the series of the sine by <M>{r`x^2`}</M>.</>, math: r`x^2\left(x - \frac{x^3}{6} + \cdots\right) = x^3 - \frac{x^5}{6} + \cdots` },
          { do: <>The number in front of <M>{r`x^3`}</M> is 1.</>, math: r`f'''(0) = 3! \cdot 1 = 6` },
          { do: <>The number in front of <M>{r`x^5`}</M> is <M>{r`-\tfrac16`}</M>.</>, math: r`f^{(5)}(0) = 5! \cdot \left(-\frac16\right) = -\frac{120}{6} = -20` },
        ]}
        check={<>Differentiate three times by hand: <M>{r`f''' = 6\cos x - 6x\sin x - x^2\cos x`}</M>, which is 6 at 0. And the function is odd, so all even derivatives at 0 are 0. That fits: there’s no <M>{r`x^4`}</M> in the series.</>}
      />
    ),
  },
  {
    id: "xl-9", band: 2, from: mf("basis-and-dimension", "Basis and dimension"),
    statement: <>What is the dimension of the space of all 2 by 2 matrices that commute with <M>{r`\begin{pmatrix}1&1\\0&1\end{pmatrix}`}</M>? And of the space of upper triangular 3 by 3 matrices with trace 0?</>,
    answer: r`2,\ \ 5`, verify: "2, 5",
    solution: (
      <Solve
        idea={<>The dimension is the number of entries you can still choose. So write a general matrix with letters, write down the condition, and see which entries it ties up.</>}
        steps={[
          { do: <>Write the given matrix as <M>{r`I + N`}</M> with <M>{r`N = \begin{pmatrix}0&1\\0&0\end{pmatrix}`}</M>. Everything commutes with <M>{r`I`}</M>, so only <M>{r`XN = NX`}</M> matters.</>, math: r`\begin{pmatrix}a&b\\c&d\end{pmatrix} \begin{pmatrix}0&1\\0&0\end{pmatrix} = \begin{pmatrix}0&a\\0&c\end{pmatrix}, \qquad \begin{pmatrix}0&1\\0&0\end{pmatrix} \begin{pmatrix}a&b\\c&d\end{pmatrix} = \begin{pmatrix}c&d\\0&0\end{pmatrix}` },
          { do: <>Compare the entries.</>, math: r`c = 0, \qquad a = d` },
          { do: <><M>{r`a`}</M> and <M>{r`b`}</M> may be chosen freely, and the rest follows. So</>, math: r`\text{dimension } 2` },
          { do: <>An upper triangular 3 by 3 matrix has 3 entries on the diagonal and 3 above it. Trace 0 is one condition.</>, math: r`6 - 1 = 5` },
        ]}
        check={<>The matrices that commute are <M>{r`\begin{pmatrix}a&b\\0&a\end{pmatrix} = aI + bN`}</M>, a mix of two matrices. And <M>{r`I`}</M> and <M>{r`N`}</M> really commute with the given one. In the second space you choose the 3 entries above the diagonal and two on it, and the last one follows.</>}
      />
    ),
  },
  {
    id: "xl-10", band: 2, from: mf("optimising-on-an-interval", "Optimising over an interval"),
    statement: <>Find the smallest and the largest value of <M>{r`|x^2 - 4| + x`}</M> on −3 to 3, ends included.</>,
    answer: r`-2,\ \ 8`, verify: "-2, 8",
    solution: (
      <Solve
        idea={<>On an interval with ends, collect all candidates: the ends, the places with slope 0, <strong>and the corners</strong>. An absolute value makes a corner where its inside is 0. So split the function there, and look at each piece.</>}
        steps={[
          { do: <>The inside <M>{r`x^2 - 4`}</M> is 0 at <M>{r`-2`}</M> and 2. Between them it’s negative, so the function is <M>{r`4 - x^2 + x`}</M>. Its slope:</>, math: r`1 - 2x = 0 \quad\Rightarrow\quad x = \frac12` },
          { do: <>Outside it’s <M>{r`x^2 - 4 + x`}</M>, with the slope <M>{r`2x + 1`}</M>. That’s 0 at <M>{r`-\tfrac12`}</M>, and that isn’t outside. So nothing comes from there.</> },
          { do: <>Work out all five candidates.</>, why: <><RowTable cols="x value" rows="−3 5_−_3_=_2 | −2 0_−_2_=_−2 | 1/2 3.75_+_0.5_=_4.25 | 2 0_+_2_=_2 | 3 5_+_3_=_8" /></> },
          { do: <>The smallest and the largest.</>, math: r`-2 \quad \text{and} \quad 8` },
        ]}
        check={<>The smallest value is at a corner and the largest at an end. If you only look for slope 0, you find 4.25 and miss both answers.</>}
      />
    ),
  },
  {
    id: "xl-11", band: 1, from: mf("lu-decomposition", "LU decomposition"),
    statement: <>Elimination without row swaps turns a 3 by 3 matrix into a triangular one with the pivots 2, 3 and 5. Then somebody doubles the <em>last row</em> of the original matrix. What are its determinant and its last pivot now?</>,
    answer: r`60,\ \ 10`, verify: "60, 10",
    solution: (
      <Solve
        idea={<>Two facts about elimination without swaps. The determinant is the product of the pivots. And the first two pivots depend only on the first two rows. Doubling a row doubles the determinant.</>}
        steps={[
          { do: <>The old determinant is the product of the pivots.</>, math: r`2 \cdot 3 \cdot 5 = 30` },
          { do: <>Doubling one row doubles the determinant.</>, math: r`2 \cdot 30 = 60` },
          { do: <>The first two rows are the same as before, so the first two pivots are too. The third must make up for the rest.</>, math: r`\frac{60}{2 \cdot 3} = 10` },
        ]}
        check={<>Follow the last row through elimination. If the row is twice as large, you subtract twice as much of the others, and what’s left is twice as large too: <M>{r`2 \cdot 5 = 10`}</M>.</>}
      />
    ),
  },
  {
    id: "xl-12", band: 2, from: mf("determinants", "Determinants"),
    statement: <>The determinant of <M>{r`\begin{pmatrix}x&1&1\\1&x&1\\1&1&x\end{pmatrix}`}</M> is a function of <M>x</M>. Where does it have its local maximum, and what is its value there?</>,
    answer: r`-1,\ \ 4`, verify: "-1, 4",
    solution: (
      <Solve
        idea={<>Work out the determinant, and you have an ordinary function of <M>{r`x`}</M>. Then it’s the usual routine: slope 0, and the second derivative to tell a hill from a valley.</>}
        steps={[
          { do: <>Expand along the first row.</>, math: r`x(x^2 - 1) - 1(x - 1) + 1(1 - x) = x^3 - 3x + 2` },
          { do: <>Now it’s an ordinary function of <M>{r`x`}</M>. Take the slope and set it to 0.</>, math: r`3x^2 - 3 = 0 \quad\Rightarrow\quad x = -1 \text{ or } x = 1` },
          { do: <>The second derivative is <M>{r`6x`}</M>. At <M>{r`-1`}</M> it’s <M>{r`-6`}</M>, so there’s the hill.</>, math: r`x = -1` },
          { do: <>Put <M>{r`-1`}</M> into the function.</>, math: r`-1 + 3 + 2 = 4` },
        ]}
        check={<>At <M>{r`x = 1`}</M> all rows are the same, so the determinant must be 0: <M>{r`1 - 3 + 2 = 0`}</M>. That’s the valley. And at <M>{r`x = -1`}</M> directly: <M>{r`-1(1 - 1) - 1(-1 - 1) + 1(1 + 1) = 0 + 2 + 2 = 4`}</M>.</>}
      />
    ),
  },
  {
    id: "xl-13", band: 2, many: true, from: mf("four-subspaces", "Rank, nullity and the four subspaces"),
    statement: <>For a matrix <M>A</M> with real entries and <em>one</em> particular <M>{r`\mathbf b`}</M>, the system <M>{r`A\mathbf x = \mathbf b`}</M> has exactly one solution. Which must be true?</>,
    options: opts(<>The columns of <M>A</M> are independent.</>, <><M>{r`A^\top A`}</M> has an inverse.</>, <><M>{r`A\mathbf x = \mathbf c`}</M> has a solution for every <M>{r`\mathbf c`}</M>.</>, <><M>A</M> has at least as many rows as columns.</>),
    verify: "A, B, D",
    solution: (
      <Solve
        idea={<>Separate two questions. <strong>How many</strong> solutions there are is about the null space, and that’s the same for every right side. <strong>Whether</strong> there’s a solution is about the column space, and that depends on <M>{r`\mathbf b`}</M>. “Exactly one” for a single <M>{r`\mathbf b`}</M> tells you everything about the first question, and little about the second.</>}
        choices={[
          <>If a mix of the columns gave <M>{r`\mathbf 0`}</M>, you could add it to the solution and get a second one. So there’s none, and the columns are independent.</>,
          <><M>{r`A^\top A`}</M> is square and has the same null space as <M>{r`A`}</M>, only <M>{r`\mathbf 0`}</M>. So it has an inverse.</>,
          <>Take the single column <M>{r`(1, 0)`}</M>. It reaches <M>{r`(3, 0)`}</M> in exactly one way, and <M>{r`(0, 1)`}</M> in none.</>,
          <>Independent columns can’t be more numerous than the entries they have. So there are at least as many rows.</>,
        ]}
        right="A, B, D"
        check={<>The example in C fits A, B and D: one independent column, <M>{r`A^\top A = (1)`}</M>, and 2 rows for 1 column. Only C fails.</>}
      />
    ),
  },
  {
    id: "xl-14", band: 2, from: mf("diagonalisation", "Diagonalising a matrix"),
    statement: <><M>{r`A = \begin{pmatrix}2&1\\0&3\end{pmatrix}`}</M>. What is the upper right entry of <M>{r`A^5`}</M>? And what is the smallest <M>n</M> for which the upper right entry of <M>{r`A^n`}</M> is above 1,000?</>,
    answer: r`211,\ \ 7`, verify: "211, 7",
    solution: (
      <Solve
        idea={<>For a power of a matrix, every entry has the form <M>{r`a\lambda_1^n + b\lambda_2^n`}</M> with the eigenvalues. So you need only two known values to find <M>{r`a`}</M> and <M>{r`b`}</M>, and the simplest powers are <M>{r`n = 0`}</M> (the matrix <M>{r`I`}</M>) and <M>{r`n = 1`}</M>.</>}
        steps={[
          { do: <>The matrix is triangular, so its eigenvalues are 2 and 3. The entry is</>, math: r`a \cdot 2^n + b \cdot 3^n` },
          { do: <>For <M>{r`n = 0`}</M> it’s 0 (from <M>{r`I`}</M>), and for <M>{r`n = 1`}</M> it’s 1.</>, math: r`\begin{cases}a + b = 0 & \quad(1)\\ 2a + 3b = 1 & \quad(2)\end{cases}` },
          { do: <>From (1), <M>{r`a = -b`}</M>. Then (2) gives <M>{r`b = 1`}</M>. So the entry is</>, math: r`3^n - 2^n` },
          { do: <>So the entry is <M>{r`3^n - 2^n`}</M>. For <M>{r`n = 5`}</M>:</>, math: r`243 - 32 = 211` },
          { do: <>Go on until it passes 1,000.</>, math: r`3^6 - 2^6 = 729 - 64 = 665, \qquad 3^7 - 2^7 = 2187 - 128 = 2059`, why: <>So <M>{r`n = 7`}</M>.</> },
        ]}
        check={<>Do <M>{r`A^2`}</M> by hand: the upper right entry is <M>{r`2 \cdot 1 + 1 \cdot 3 = 5`}</M>, and the formula gives <M>{r`9 - 4 = 5`}</M>.</>}
      />
    ),
  },
  {
    id: "xl-15", band: 2, from: mf("continuity-and-differentiability", "Continuity and differentiability"),
    statement: <>For which <M>k</M> is <M>{r`f(x) = |x - 1|\,(x^2 + kx - 6)`}</M> differentiable at 1? And what is <M>{r`f'(1)`}</M> then?</>,
    answer: r`5,\ \ 0`, verify: "5, 0",
    solution: (
      <Solve
        idea={<><M>{r`|x - 1|`}</M> has a corner at 1. The second factor can smooth it away, but only if it’s 0 there. Look at the slope from each side: since <M>{r`f(1) = 0`}</M>, it’s the limit of <M>{r`\tfrac{f(x)}{x - 1}`}</M>.</>}
        steps={[
          { do: <>From the right <M>{r`|x - 1| = x - 1`}</M>, so the quotient is just the bracket. At 1:</>, math: r`1 + k - 6 = k - 5` },
          { do: <>From the left <M>{r`|x - 1| = -(x - 1)`}</M>, so it’s the opposite.</>, math: r`-(k - 5)` },
          { do: <>The two agree only if both are 0.</>, math: r`k - 5 = 0 \quad\Rightarrow\quad k = 5` },
          { do: <>With <M>{r`k = 5`}</M>, both one-sided slopes are 0. So</>, math: r`f'(1) = 0` },
        ]}
        check={<>For <M>{r`k = 5`}</M> the bracket is <M>{r`x^2 + 5x - 6 = (x - 1)(x + 6)`}</M>. So <M>{r`f(x) = |x - 1|(x - 1)(x + 6)`}</M>, and <M>{r`|x - 1|(x - 1)`}</M> is the smooth curve that looks like <M>{r`x|x|`}</M>, flat at its middle.</>}
      />
    ),
  },
  {
    id: "xl-16", band: 3, from: mf("partitioned-matrices", "Partitioned matrices"),
    statement: <><M>A</M> is a 2 by 2 matrix with the singular values <M>{r`\tfrac12`}</M> and 3, and <M>{r`M = \begin{pmatrix}I&A\\A^\top&I\end{pmatrix}`}</M>. Find the smallest and the largest eigenvalue of <M>M</M>, and its determinant.</>,
    hints: [<span key="1">What does <M>M</M> do to a vector made of <M>{r`\mathbf u`}</M> above and <M>{r`\mathbf v`}</M> below, if <M>{r`A\mathbf v = \sigma\mathbf u`}</M> and <M>{r`A^\top\mathbf u = \sigma\mathbf v`}</M>?</span>, <span key="2">Try <M>{r`-\mathbf v`}</M> below as well. Each singular value gives two eigenvalues.</span>],
    answer: r`-2,\ \ 4,\ \ -6`, verify: "-2, 4, -6",
    technique: "stack the singular vectors",
    solution: (
      <Solve
        idea={<>Look for eigenvectors that are built from the singular vectors. <M>{r`A\mathbf v = \sigma\mathbf u`}</M> and <M>{r`A^\top\mathbf u = \sigma\mathbf v`}</M>. So put <M>{r`\mathbf u`}</M> on top and <M>{r`\mathbf v`}</M> (or <M>{r`-\mathbf v`}</M>) below, and see what <M>{r`M`}</M> does.</>}
        steps={[
          { do: <>Multiply <M>{r`M`}</M> by <M>{r`\mathbf u`}</M> above <M>{r`\mathbf v`}</M>.</>, math: r`\begin{pmatrix}I & A\\A^\top & I\end{pmatrix}\begin{pmatrix}\mathbf u\\\mathbf v\end{pmatrix} = \begin{pmatrix}\mathbf u + \sigma\mathbf u\\\sigma\mathbf v + \mathbf v\end{pmatrix} = (1 + \sigma)\begin{pmatrix}\mathbf u\\\mathbf v\end{pmatrix}` },
          { do: <>With <M>{r`-\mathbf v`}</M> below you get <M>{r`1 - \sigma`}</M> in the same way. So the four eigenvalues are</>, math: r`1 + 3 = 4, \quad 1 - 3 = -2, \quad 1 + \frac12 = \frac32, \quad 1 - \frac12 = \frac12` },
          { do: <>The smallest and the largest.</>, math: r`-2 \quad \text{and} \quad 4` },
          { do: <>The determinant is their product.</>, math: r`4 \cdot (-2) \cdot \frac32 \cdot \frac12 = -6` },
        ]}
        check={<>The trace of <M>{r`M`}</M> is <M>{r`1 + 1 + 1 + 1 = 4`}</M>, and the eigenvalues add up to <M>{r`4 - 2 + 1.5 + 0.5 = 4`}</M>. With 1 by 1 blocks it’s <M>{r`\begin{pmatrix}1&a\\a&1\end{pmatrix}`}</M>, with the eigenvalues <M>{r`1 + a`}</M> and <M>{r`1 - a`}</M>.</>}
      />
    ),
  },
  {
    id: "xl-17", band: 2, from: mf("derivatives", "Derivatives: the rate of change"),
    statement: <>The tangent to <M>{r`y = x^3`}</M> at <M>{r`x = 2`}</M> meets the curve at one more point. Give its <M>x</M> and its <M>y</M>.</>,
    answer: r`-4,\ \ -64`, verify: "-4, -64",
    solution: (
      <Solve
        idea={<>Write down the tangent, and set it equal to the curve. That’s a cubic equation, but you already know one solution, and it even counts <strong>twice</strong>, because the line touches the curve there. So divide it out, and the third one is left.</>}
        steps={[
          { do: <>The point is <M>{r`(2, 8)`}</M> and the slope is <M>{r`3 \cdot 2^2 = 12`}</M>.</>, math: r`y = 8 + 12(x - 2) = 12x - 16` },
          { do: <>Set it equal to the curve.</>, math: r`x^3 - 12x + 16 = 0` },
          { do: <>2 is a double solution, so there’s a factor <M>{r`(x - 2)^2 = x^2 - 4x + 4`}</M>. The constant 16 needs another factor with <M>{r`+4`}</M>.</>, math: r`(x - 2)^2(x + 4) = 0 \quad\Rightarrow\quad x = -4` },
          { do: <>The height, from the curve.</>, math: r`(-4)^3 = -64` },
        ]}
        check={<>The tangent gives the same height: <M>{r`12 \cdot (-4) - 16 = -64`}</M>. And a rule for cubics without <M>{r`x^2`}</M>: the three solutions add up to 0. <M>{r`2 + 2 - 4 = 0`}</M>.</>}
      />
    ),
  },
  {
    id: "xl-18", band: 2, from: mf("svd", "The singular value decomposition"),
    statement: <>A symmetric 2 by 2 matrix has the singular values 6 and 2. Its trace is positive and its determinant is negative. Find its eigenvalues, the larger one first.</>,
    answer: r`6,\ \ -2`, verify: "6, -2",
    solution: (
      <Solve
        idea={<>For a symmetric matrix the singular values are the eigenvalues without their signs. So you know the sizes, 6 and 2, and only the signs are open. The determinant is the product and the trace is the sum. They tell you the signs.</>}
        steps={[
          { do: <>For a symmetric matrix, the singular values are the sizes of the eigenvalues.</>, math: r`\pm 6 \quad \text{and} \quad \pm 2` },
          { do: <>The determinant is negative, so the two signs are different.</>, math: r`6 \text{ and } -2, \quad \text{or} \quad -6 \text{ and } 2` },
          { do: <>The trace is their sum, and it’s positive. That decides which one is negative.</>, math: r`6 - 2 = 4 > 0, \qquad -6 + 2 = -4 < 0` },
          { do: <>So they are</>, math: r`6 \text{ and } -2` },
        ]}
        check={<>The diagonal matrix with 6 and <M>{r`-2`}</M> is symmetric, has the trace 4, the determinant <M>{r`-12`}</M> and the singular values 6 and 2. The minus is a flip, and lengths don’t notice it.</>}
      />
    ),
  },
  {
    id: "xl-19", band: 2, from: mf("gaussian-elimination", "Gaussian elimination"),
    statement: <>The parabola <M>{r`y = a + bx + cx^2`}</M> goes through <M>{r`(1, 4)`}</M>, <M>{r`(2, 3)`}</M> and <M>{r`(3, 6)`}</M>. Find <M>a</M>, <M>b</M> and <M>c</M>, and the <M>x</M> where it&rsquo;s lowest.</>,
    answer: r`9,\ \ -7,\ \ 2,\ \ \tfrac74`, verify: "9, -7, 2, 7/4",
    solution: (
      <Solve
        idea={<>Each point gives one equation for <M>{r`a`}</M>, <M>{r`b`}</M> and <M>{r`c`}</M>. In all three <M>{r`a`}</M> stands alone, so subtracting neighbours removes it. Doing that once more removes <M>{r`b`}</M>. For the lowest point, set the slope to 0.</>}
        steps={[
          { do: <>Each point has to fulfil the equation. That gives three equations.</>, math: r`\begin{cases}a + b + c = 4 & \quad(1)\\ a + 2b + 4c = 3 & \quad(2)\\ a + 3b + 9c = 6 & \quad(3)\end{cases}` },
          { do: <>Subtract (1) from (2), and (2) from (3).</>, math: r`b + 3c = -1, \qquad b + 5c = 3` },
          { do: <>Subtract the first of these from the second. Then <M>{r`b`}</M> cancels too.</>, math: r`2c = 4 \quad\Rightarrow\quad c = 2` },
          { do: <>Go back.</>, math: r`b = -1 - 6 = -7, \qquad a = 4 + 7 - 2 = 9` },
          { do: <>The slope of <M>{r`9 - 7x + 2x^2`}</M>.</>, math: r`-7 + 4x = 0 \quad\Rightarrow\quad x = \frac74` },
        ]}
        check={<>Test the points: at 1 it’s <M>{r`9 - 7 + 2 = 4`}</M>, at 2 it’s <M>{r`9 - 14 + 8 = 3`}</M>, at 3 it’s <M>{r`9 - 21 + 18 = 6`}</M>. The lowest point at 1.75 lies next to 2, where the smallest of the three values is.</>}
      />
    ),
  },
  {
    id: "xl-20", band: 3, many: true, from: mf("orthogonal-matrices", "Orthogonal matrices and rotations"),
    statement: <><M>Q</M> is an orthogonal 3 by 3 matrix with real entries and determinant −1. Which must be true?</>,
    hints: [<span key="1">A real eigenvalue of an orthogonal matrix can only be 1 or −1, and complex ones come in pairs with product 1.</span>, <span key="2">So the eigenvalues are −1 and a pair <M>{r`\cos\theta \pm i\sin\theta`}</M>. What is the trace then?</span>],
    options: opts(<>−1 is an eigenvalue of <M>Q</M>.</>, <><M>Q</M> flips space in some plane, and does nothing else.</>, <><M>{r`Q^2`}</M> is a rotation.</>, <>The trace of <M>Q</M> lies between −3 and 1.</>),
    verify: "A, C, D",
    technique: "list the possible eigenvalues first",
    solution: (
      <Solve
        idea={<>All eigenvalues of an orthogonal matrix have size 1. Their product is the determinant, <M>{r`-1`}</M>. For a real 3 by 3 matrix there’s either a pair <M>{r`\cos\theta \pm i\sin\theta`}</M> (product 1) with one real one, or three real ones. Either way, what’s left over must be <M>{r`-1`}</M>.</>}
        choices={[
          <>The pair has the product 1, so the third is <M>{r`-1`}</M>. With three real ones of size 1, an odd number of them is <M>{r`-1`}</M>.</>,
          <>Take <M>{r`-I`}</M>. It turns every vector round, while a plain flip leaves a whole plane alone. In general there’s a flip <strong>and</strong> a turn.</>,
          <><M>{r`Q^2`}</M> is orthogonal with the determinant <M>{r`(-1)^2 = 1`}</M>. That’s a rotation.</>,
          <>The trace is <M>{r`-1 + 2\cos\theta`}</M>. With <M>{r`\cos\theta`}</M> between <M>{r`-1`}</M> and 1, that’s between <M>{r`-3`}</M> and 1.</>,
        ]}
        right="A, C, D"
        check={<>The two ends of D: for <M>{r`-I`}</M> the trace is <M>{r`-3`}</M>, and for the flip with 1, 1, <M>{r`-1`}</M> on the diagonal it’s 1. Both have determinant <M>{r`-1`}</M>.</>}
      />
    ),
  },
  {
    id: "xl-21", band: 2, from: mf("spd-matrices", "Quadratic forms"),
    statement: <>For how many whole numbers <M>k</M> is <M>{r`x^2 + kxy + 4y^2`}</M> positive at every point except <M>{r`(0, 0)`}</M>? And for the largest of these <M>k</M>, what is the determinant of the symmetric matrix?</>,
    answer: r`7,\ \ \tfrac74`, verify: "7, 7/4",
    solution: (
      <Solve
        idea={<>“Positive at every point except the origin” means positive definite. Write the symmetric matrix (half of the mixed term on each side) and use the test for 2 by 2: the upper left entry and the determinant must be positive.</>}
        steps={[
          { do: <>Write the form as a symmetric matrix. The <M>{r`kxy`}</M> is shared between two places.</>, math: r`\begin{pmatrix}1&k/2\\k/2&4\end{pmatrix}` },
          { do: <>The upper left entry is 1, fine. The determinant:</>, math: r`4 - \frac{k^2}{4} > 0 \quad\Rightarrow\quad k^2 < 16` },
          { do: <>Whole numbers from <M>{r`-3`}</M> to 3.</>, math: r`7` },
          { do: <>For <M>{r`k = 3`}</M> the determinant is</>, math: r`4 - \frac94 = \frac74` },
        ]}
        check={<>At the border, <M>{r`k = 4`}</M>: <M>{r`x^2 + 4xy + 4y^2 = (x + 2y)^2`}</M>, and that’s 0 at <M>{r`(2, -1)`}</M>. So 4 is just out, and so is <M>{r`-4`}</M>. For <M>{r`k = 3`}</M>, at the same point: <M>{r`4 - 6 + 4 = 2`}</M>, positive.</>}
      />
    ),
  },
  {
    id: "xl-22", band: 2, many: true, from: mf("diagonalisation", "Diagonalising a matrix"),
    statement: <><M>A</M> is a real symmetric 3 by 3 matrix with trace 0, and it isn&rsquo;t the zero matrix. Which must be true?</>,
    options: opts(<>It has a positive and a negative eigenvalue.</>, <M>{r`\det A = 0`}</M>, <><M>{r`A^2`}</M> has a positive trace.</>, <>There&rsquo;s a vector <M>{r`\mathbf x \ne \mathbf 0`}</M> with <M>{r`\mathbf x^\top A\mathbf x = 0`}</M>.</>),
    verify: "A, C, D",
    solution: (
      <Solve
        idea={<>A symmetric matrix has three real eigenvalues, and here they add up to 0. They can’t all be 0, because a symmetric matrix with only zeros is the zero matrix. So at least one is positive and at least one is negative. The rest follows from that.</>}
        choices={[
          <>If the sum is 0 and not all are 0, there must be both signs.</>,
          <>Take the diagonal matrix with 1, 1, <M>{r`-2`}</M>. The trace is 0 and the determinant <M>{r`-2`}</M>.</>,
          <>The trace of <M>{r`A^2`}</M> is the sum of the squares of the eigenvalues. Not all are 0, so it’s positive.</>,
          <>The form is positive along one eigenvector and negative along another. Turn slowly from one to the other, and somewhere on the way it’s 0.</>,
        ]}
        right="A, C, D"
        check={<>Test D with the diagonal matrix 1, 1, <M>{r`-2`}</M>: the form is <M>{r`x^2 + y^2 - 2z^2`}</M>, and at <M>{r`(1, 1, 1)`}</M> it’s <M>{r`1 + 1 - 2 = 0`}</M>. For C: <M>{r`1 + 1 + 4 = 6`}</M>.</>}
      />
    ),
  },
  {
    id: "xl-23", band: 3, from: mf("limits", "Limits"),
    statement: <>A sequence starts with <M>{r`x_0 = 0`}</M> and goes on with <M>{r`x_{n+1} = \sqrt{6 + x_n}`}</M>. What is its limit? And by which factor does the distance to the limit shrink with each step, in the long run?</>,
    hints: [<span key="1">If it has a limit <M>L</M>, then <M>L</M> doesn&rsquo;t change any more when you apply the rule.</span>, <span key="2">Close to <M>L</M>, the rule behaves like its tangent. A small distance is multiplied by the slope.</span>],
    answer: r`3,\ \ \tfrac16`, verify: "3, 1/6",
    technique: "fixed point for the limit, slope for the speed",
    solution: (
      <Solve
        idea={<>At the limit, one more step changes nothing: <M>{r`L = \sqrt{6 + L}`}</M>. That’s an equation for <M>{r`L`}</M>. How fast you get there is decided by the slope of the step function at the limit: a small distance is multiplied by it in every step.</>}
        steps={[
          { do: <>In the limit, <M>{r`x_{n+1}`}</M> and <M>{r`x_n`}</M> are the same number <M>{r`L`}</M>. Square the equation.</>, math: r`L^2 = 6 + L \quad\Rightarrow\quad L^2 - L - 6 = (L - 3)(L + 2) = 0` },
          { do: <>A root isn’t negative.</>, math: r`L = 3` },
          { do: <>The slope of <M>{r`\sqrt{6 + x}`}</M> is <M>{r`\tfrac{1}{2\sqrt{6 + x}}`}</M>. At 3:</>, math: r`\frac{1}{2\sqrt 9} = \frac16` },
        ]}
        check={<>Follow the sequence: 0, 2.449, 2.907, 2.984, 2.997. The distances to 3 are 0.551, 0.093, 0.016, 0.003. Each is about a sixth of the one before.</>}
      />
    ),
  },
  {
    id: "xl-24", band: 2, from: mf("integrals", "Integrals you need for probability"),
    statement: <><M>{r`F(x) = \displaystyle\int_0^x (t^2 - 4)\,dt`}</M> for <M>{r`x \ge 0`}</M>. Where is <M>F</M> smallest, and what is its value there?</>,
    answer: r`2,\ \ -\tfrac{16}3`, verify: "2, -16/3",
    solution: (
      <Solve
        idea={<><M>{r`F`}</M> is an area with a moving right end. By the fundamental theorem its slope is the height of the curve at that end, <M>{r`x^2 - 4`}</M>. So you know where <M>{r`F`}</M> is smallest without integrating anything. For the value you do need the integral.</>}
        steps={[
          { do: <>The slope of <M>{r`F`}</M>.</>, math: r`F'(x) = x^2 - 4 = 0 \quad\Rightarrow\quad x = 2`, why: <>Before 2 it’s negative, after it positive. So <M>{r`F`}</M> falls and then rises: a minimum.</> },
          { do: <>The slope is 0 at <M>{r`x = 2`}</M>. Work out the integral up to there.</>, math: r`F(2) = \left[\frac{t^3}{3} - 4t\right]_0^2 = \frac83 - 8` },
          { do: <>Put both on the same fraction line.</>, math: r`\frac83 - \frac{24}{3} = -\frac{16}{3}` },
        ]}
        check={<>Up to 2 the curve <M>{r`t^2 - 4`}</M> lies below the axis, so the area counts as negative, and it adds up to the lowest value at 2. It fits in a box 2 wide and 4 deep, with the area 8, and fills two thirds of it: <M>{r`\tfrac{16}{3}`}</M>.</>}
      />
    ),
  },
  {
    id: "xl-25", band: 3, from: mf("matrix-multiplication", "Matrix algebra"),
    statement: <><M>{r`A^2 = 2A - I`}</M>. Then <M>{r`A^{10} = aA + bI`}</M>. Find <M>a</M> and <M>b</M>. If <M>A</M> is 3 by 3, what is its trace?</>,
    hints: [<span key="1">Bring everything to one side. Does it look like a square?</span>, <span key="2">Write <M>{r`A = I + N`}</M>. What is <M>{r`N^2`}</M>, and what is left of <M>{r`(I + N)^{10}`}</M>?</span>],
    answer: r`10,\ \ -9,\ \ 3`, verify: "10, -9, 3",
    technique: "split off the part whose square is 0",
    solution: (
      <Solve
        idea={<><M>{r`A^2 = 2A - I`}</M> can be written as <M>{r`(A - I)^2 = 0`}</M>. So <M>{r`A = I + N`}</M> with <M>{r`N^2 = 0`}</M>. Then the tenth power is easy: in <M>{r`(I + N)^{10}`}</M> every term with <M>{r`N^2`}</M> or more disappears.</>}
        steps={[
          { do: <>Expand and keep two terms.</>, math: r`A^{10} = I + 10N` },
          { do: <>Put <M>{r`N = A - I`}</M> back in.</>, math: r`I + 10(A - I) = 10A - 9I`, why: <>So <M>{r`a = 10`}</M> and <M>{r`b = -9`}</M>.</> },
          { do: <>For the trace: every eigenvalue solves <M>{r`\lambda^2 = 2\lambda - 1`}</M>, so <M>{r`(\lambda - 1)^2 = 0`}</M> and <M>{r`\lambda = 1`}</M>. All three are 1.</>, math: r`1 + 1 + 1 = 3` },
        ]}
        check={<>Test it on <M>{r`\begin{pmatrix}1&1\\0&1\end{pmatrix}`}</M>, which fits the equation. Its tenth power is <M>{r`\begin{pmatrix}1&10\\0&1\end{pmatrix}`}</M>, and <M>{r`10A - 9I = \begin{pmatrix}10 - 9&10\\0&10 - 9\end{pmatrix} = \begin{pmatrix}1&10\\0&1\end{pmatrix}`}</M>.</>}
      />
    ),
  },
];
