import { M, MathBlock } from "@/components/Math";
import { opts } from "@/components/opts";
import type { Problem } from "@/components/Practice";

// Practice set for math-foundations/rank-and-systems. Recomputed in scripts/alg_cases/solve.py.
const r = String.raw;

export const SYSTEM_PROBLEMS: Problem[] = [
  {
    id: "sy-a1", band: 1, many: true,
    statement: <><M>A</M> has 3 rows, 4 columns and rank 3. Which are true?</>,
    options: opts(<><M>{r`A\mathbf x = \mathbf b`}</M> has a solution for every <M>{r`\mathbf b`}</M>.</>, <>If there&rsquo;s a solution, there are infinitely many.</>, <>For some <M>{r`\mathbf b`}</M> there&rsquo;s exactly one.</>, <>The null space of <M>A</M> has dimension 1.</>),
    verify: "A, B, D",
    solution: (
      <>
        <p>A pivot in each row, so no row can turn into a contradiction. And one of the four columns has no pivot, so one unknown is free.</p>
        <p><strong>C</strong> is impossible with a free unknown.</p>
        <p><strong>Check:</strong> <M>{r`4 - 3 = 1`}</M>, the dimension of the null space.</p>
      </>
    ),
  },
  {
    id: "sy-a2", band: 1,
    statement: <>For which <M>k</M> do <M>{r`2x + 3y = 5`}</M> and <M>{r`4x + ky = 1`}</M> have no solution?</>,
    answer: "6", verify: "6",
    solution: (
      <>
        <p>Second minus twice the first: <M>{r`(k - 6)y = -9`}</M>. For <M>{r`k = 6`}</M> that says <M>{r`0 = -9`}</M>.</p>
        <p><strong>Check:</strong> the left sides are then multiples of each other and the right sides aren&rsquo;t. Parallel lines.</p>
      </>
    ),
  },
  {
    id: "sy-a3", band: 1,
    statement: <>A solvable system has 4 equations, 5 unknowns and rank 3. What is the dimension of its set of solutions? And with 6 equations, 4 unknowns and rank 4?</>,
    answer: r`2,\ \ 0`, verify: "2, 0",
    solution: (
      <>
        <p>Unknowns minus rank: <M>{r`5 - 3 = 2`}</M>, a plane. And <M>{r`4 - 4 = 0`}</M>, a single point.</p>
        <p><strong>Check:</strong> the number of equations doesn&rsquo;t matter. Only the independent ones count.</p>
      </>
    ),
  },
  {
    id: "sy-a4", band: 1,
    statement: <>Use Cramer&rsquo;s rule on <M>{r`3x + 2y = 12`}</M> and <M>{r`x + 4y = 14`}</M>.</>,
    answer: r`2,\ \ 3`, verify: "2, 3",
    solution: (
      <>
        <MathBlock>{r`\det A = 10, \qquad x = \frac{12 \cdot 4 - 2 \cdot 14}{10} = 2, \qquad y = \frac{3 \cdot 14 - 12 \cdot 1}{10} = 3.`}</MathBlock>
        <p><strong>Check:</strong> <M>{r`3 \cdot 2 + 2 \cdot 3 = 12`}</M>.</p>
      </>
    ),
  },
  {
    id: "sy-a5", band: 1, many: true,
    statement: <><M>A</M> is square and <M>{r`\det A \ne 0`}</M>. Which are true?</>,
    options: opts(<><M>{r`A\mathbf x = \mathbf 0`}</M> has only the solution <M>{r`\mathbf 0`}</M>.</>, <><M>{r`A\mathbf x = \mathbf b`}</M> has exactly one solution for every <M>{r`\mathbf b`}</M>.</>, <>The columns of <M>A</M> are independent.</>, <>For some <M>{r`\mathbf b`}</M> there&rsquo;s no solution.</>),
    verify: "A, B, C",
    solution: (
      <>
        <p>All three say the same thing as &ldquo;there&rsquo;s an inverse&rdquo;. The one solution is <M>{r`A^{-1}\mathbf b`}</M>.</p>
        <p><strong>D</strong> contradicts B.</p>
        <p><strong>Check:</strong> for a square matrix, one of these statements brings all the others with it.</p>
      </>
    ),
  },
  {
    id: "sy-b1", band: 2,
    statement: <>For which <M>k</M> does <M>{r`x + 2y = 4`}</M>, <M>{r`2x + y = 5`}</M>, <M>{r`3x + 3y = k`}</M> have a solution, and what is it?</>,
    answer: r`9,\ \ 2,\ \ 1`, verify: "9, 2, 1",
    solution: (
      <>
        <p>The third left side is the sum of the other two, so <M>{r`k = 4 + 5 = 9`}</M>. The first two give <M>{r`x = 2`}</M>, <M>{r`y = 1`}</M>.</p>
        <p><strong>Check:</strong> three equations, but only two independent ones.</p>
      </>
    ),
  },
  {
    id: "sy-b2", band: 2,
    statement: <>For which <M>k</M> do <M>{r`kx + y = 1`}</M> and <M>{r`x + ky = 1`}</M> have infinitely many solutions? For which none?</>,
    answer: r`1,\ \ -1`, verify: "1, -1",
    solution: (
      <>
        <p>The determinant <M>{r`k^2 - 1`}</M> is 0 for 1 and −1. For 1 both equations are the same. For −1 they read <M>{r`-x + y = 1`}</M> and <M>{r`x - y = 1`}</M>, and adding them gives{" "}
          <M>{r`0 = 2`}</M>.</p>
        <p><strong>Check:</strong> a determinant of 0 only says &ldquo;not exactly one&rdquo;. You always have to look further.</p>
      </>
    ),
  },
  {
    id: "sy-b3", band: 2, many: true,
    statement: <><M>A</M> has 5 rows, 3 columns and rank 3. Which are true?</>,
    options: opts(<><M>{r`A\mathbf x = \mathbf b`}</M> never has more than one solution.</>, <>It has a solution for every <M>{r`\mathbf b`}</M>.</>, <>For some <M>{r`\mathbf b`}</M> it has none.</>, <><M>{r`A\mathbf x = \mathbf 0`}</M> has only the solution <M>{r`\mathbf 0`}</M>.</>),
    verify: "A, C, D",
    solution: (
      <>
        <p>Every column has a pivot, so nothing is free: A and D. Two rows have none, so some right sides lead to a contradiction: C.</p>
        <p><strong>B:</strong> three columns span a subspace of dimension 3, and <M>{r`\mathbf b`}</M> has 5 entries.</p>
        <p><strong>Check:</strong> this is the shape of a regression problem with clean features.</p>
      </>
    ),
  },
  {
    id: "sy-b4", band: 2,
    statement: <><M>{r`(1, 2, 0)`}</M> and <M>{r`(3, 0, 4)`}</M> both solve <M>{r`A\mathbf x = \mathbf b`}</M>. Find <M>y</M> and <M>z</M> of the vector with <M>{r`x = 1`}</M> that they give you in the null space. Then find{" "}
      <M>x</M> and <M>y</M> of a solution with <M>{r`z = 2`}</M>.</>,
    answer: r`-1, 2,\ \ 2, 1`, verify: "-1, 2, 2, 1",
    solution: (
      <>
        <p>The difference <M>{r`(2, -2, 4)`}</M> lies in the null space, and so does half of it, <M>{r`(1, -1, 2)`}</M>. Add it to the first solution: <M>{r`(2, 1, 2)`}</M>.</p>
        <p><strong>Check:</strong> that&rsquo;s the point halfway between the two. All of the line through them solves the system.</p>
      </>
    ),
  },
  {
    id: "sy-b5", band: 2,
    statement: <>For which <M>{r`\lambda`}</M> and <M>{r`\mu`}</M> does <M>{r`x + y + z = 6`}</M>, <M>{r`x + 2y + 3z = 10`}</M>, <M>{r`x + 3y + \lambda z = \mu`}</M> have infinitely many solutions?</>,
    answer: r`5,\ \ 14`, verify: "5, 14",
    solution: (
      <>
        <p>After the first column: <M>{r`(0, 1, 2 \mid 4)`}</M> and <M>{r`(0, 2, \lambda - 1 \mid \mu - 6)`}</M>. The last row then becomes <M>{r`(0, 0, \lambda - 5 \mid \mu - 14)`}</M>, and it must vanish
          completely.</p>
        <p><strong>Check:</strong> the third equation is then twice the second minus the first: <M>{r`20 - 6 = 14`}</M>.</p>
      </>
    ),
  },
  {
    id: "sy-b6", band: 2,
    statement: <>For which two values of <M>k</M> do <M>{r`(2 - k)x + y = 0`}</M> and <M>{r`x + (2 - k)y = 0`}</M> have a solution other than <M>{r`(0, 0)`}</M>? Give the smaller one first.</>,
    answer: r`1,\ \ 3`, verify: "1, 3",
    solution: (
      <>
        <MathBlock>{r`(2 - k)^2 - 1 = 0 \;\Rightarrow\; 2 - k = \pm 1.`}</MathBlock>
        <p><strong>Check:</strong> for <M>{r`k = 1`}</M> it&rsquo;s <M>{r`x + y = 0`}</M> twice, and for <M>{r`k = 3`}</M> it&rsquo;s <M>{r`x = y`}</M>. These are the eigenvalues of{" "}
          <M>{r`\begin{pmatrix}2&1\\1&2\end{pmatrix}`}</M>.</p>
      </>
    ),
  },
  {
    id: "sy-b7", band: 2, many: true,
    statement: <><M>A</M> has 3 rows and 5 columns, and you know nothing else. Which are certain?</>,
    options: opts(<><M>{r`A\mathbf x = \mathbf 0`}</M> has a solution other than <M>{r`\mathbf 0`}</M>.</>, <><M>{r`A\mathbf x = \mathbf b`}</M> has a solution for every <M>{r`\mathbf b`}</M>.</>, <>There&rsquo;s never exactly one solution.</>, <>The rank of <M>A</M> is at most 3.</>),
    verify: "A, C, D",
    solution: (
      <>
        <p>At most 3 pivots for 5 unknowns, so at least 2 are free. That gives A and C.</p>
        <p><strong>B</strong> needs rank 3. The zero matrix has 3 rows and 5 columns as well.</p>
        <p><strong>Check:</strong> &ldquo;wide&rdquo; rules out uniqueness. It doesn&rsquo;t promise a solution.</p>
      </>
    ),
  },
  {
    id: "sy-c1", band: 3,
    statement: <><M>A</M> has three columns and rank 2, and <M>{r`(1, 0, 2)`}</M> and <M>{r`(0, 3, 1)`}</M> solve <M>{r`A\mathbf x = \mathbf b`}</M>. Find the solution whose entries add up to 0.</>,
    hints: [<span key="1">You don&rsquo;t know <M>A</M> or <M>{r`\mathbf b`}</M>. How many free unknowns are there?</span>, <span key="2">One. So the solutions are the line through the two points.</span>],
    answer: r`(4, -9, 5)`, verify: "4, -9, 5",
    technique: "two solutions give the whole line",
    solution: (
      <>
        <p>All solutions: <M>{r`(1, 0, 2) + t(-1, 3, -1)`}</M>. Their entries add up to <M>{r`3 + t`}</M>, so <M>{r`t = -3`}</M>.</p>
        <p><strong>Check:</strong> <M>{r`4 - 9 + 5 = 0`}</M>.</p>
      </>
    ),
  },
  {
    id: "sy-c2", band: 3,
    statement: <>The system is <M>{r`kx + y + z = 1`}</M>, <M>{r`x + ky + z = 1`}</M>, <M>{r`x + y + kz = 1`}</M>. For which <M>k</M> are there infinitely many solutions? For which none? What is <M>x</M> for{" "}
      <M>{r`k = 3`}</M>?</>,
    hints: [<span key="1">Add all three equations. What do you learn about <M>{r`x + y + z`}</M>?</span>, <span key="2"><M>{r`(k + 2)(x + y + z) = 3`}</M>. And the difference of two equations is <M>{r`(k - 1)(x - y) = 0`}</M>.</span>],
    answer: r`1,\ \ -2,\ \ \tfrac15`, verify: "1, -2, 1/5",
    technique: "in a symmetric system, use the sum and the differences",
    solution: (
      <>
        <p>For <M>{r`k = 1`}</M> all three equations are the same: infinitely many. For <M>{r`k = -2`}</M> the sum says <M>{r`0 = 3`}</M>: none. Otherwise <M>{r`x = y = z`}</M>, and each is{" "}
          <M>{r`\tfrac1{k + 2}`}</M>.</p>
        <p><strong>Check:</strong> <M>{r`3 \cdot \tfrac15 + \tfrac15 + \tfrac15 = 1`}</M>.</p>
      </>
    ),
  },
  {
    id: "sy-c3", band: 3,
    statement: <><M>A</M> has 3 columns. For some right side, <M>{r`A\mathbf x = \mathbf b`}</M> has exactly one solution. For another one it has none. What is the smallest number of rows that <M>A</M> can have?</>,
    hints: [<span key="1">What does &ldquo;exactly one&rdquo; say about the columns?</span>, <span key="2">So the rank is 3. When can a matrix of rank 3 miss a right side?</span>],
    answer: "4", verify: "4",
    technique: "translate each sentence into a rank",
    solution: (
      <>
        <p>Exactly one means independent columns, rank 3. If there were 3 rows, <M>A</M> would be square with full rank, and every right side would have a solution. So there are at least 4, and 4 are
          enough.</p>
        <p><strong>Check:</strong> take <M>I</M> with a row of zeros below it. <M>{r`(0, 0, 0, 0)`}</M> has one solution and <M>{r`(0, 0, 0, 1)`}</M> none.</p>
      </>
    ),
  },
  {
    id: "sy-c4", band: 3,
    statement: <>3 pens, 7 pads and 1 bag cost 315. 4 pens, 10 pads and 1 bag cost 420. What do one pen, one pad and one bag cost together?</>,
    hints: [<span key="1">Two equations and three unknowns, so the single prices can&rsquo;t be found. But you don&rsquo;t need them.</span>, <span key="2">Which combination of the two equations has the coefficients 1, 1, 1?</span>],
    answer: "105", verify: "105",
    technique: "build the wanted combination from the equations",
    solution: (
      <>
        <p>Three times the first minus twice the second: <M>{r`9 - 8 = 1`}</M> pen, <M>{r`21 - 20 = 1`}</M> pad, <M>{r`3 - 2 = 1`}</M> bag. So <M>{r`945 - 840 = 105`}</M>.</p>
        <p><strong>Check:</strong> it works because <M>{r`(1, 1, 1)`}</M> lies in the span of the two rows. For other combinations, such as 1 pen alone, it wouldn&rsquo;t.</p>
      </>
    ),
  },
];
