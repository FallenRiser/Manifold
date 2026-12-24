import { M, MathBlock } from "@/components/Math";
import { opts } from "@/components/opts";
import type { Problem } from "@/components/Practice";

// Practice set for math-foundations/vectors. Recomputed in scripts/alg_cases/space.py.
const r = String.raw;

export const SPACE_PROBLEMS: Problem[] = [
  {
    id: "vs-a1", band: 1,
    statement: <>Work out <M>{r`2(1, -3) + 3(2, 1)`}</M>.</>,
    answer: r`(8, -3)`, verify: "8, -3",
    solution: (
      <>
        <MathBlock>{r`(2, -6) + (6, 3) = (8, -3).`}</MathBlock>
        <p><strong>Check:</strong> each entry on its own: <M>{r`2 \cdot 1 + 3 \cdot 2`}</M> and <M>{r`2 \cdot (-3) + 3 \cdot 1`}</M>.</p>
      </>
    ),
  },
  {
    id: "vs-a2", band: 1, many: true,
    statement: <>Which sets of points in the plane are subspaces?</>,
    options: opts(<>the line <M>{r`y = 3x`}</M></>, <>the line <M>{r`y = 3x + 1`}</M></>, <>only the point <M>{r`(0, 0)`}</M></>, <>the points with <M>{r`xy = 0`}</M></>),
    verify: "A, C",
    solution: (
      <>
        <p>A is a linear equation with 0 on the right. C is the smallest subspace there is: adding and scaling 0 gives 0.</p>
        <p><strong>B</strong> misses the origin. <strong>D</strong> is the two axes, and <M>{r`(1, 0) + (0, 1)`}</M> leaves them.</p>
        <p><strong>Check:</strong> A, C and D all contain 0. So that test alone isn&rsquo;t enough.</p>
      </>
    ),
  },
  {
    id: "vs-a3", band: 1,
    statement: <>Find <M>a</M> and <M>b</M> with <M>{r`a(1, 2) + b(3, 0) = (5, 4)`}</M>.</>,
    answer: r`2,\ \ 1`, verify: "2, 1",
    solution: (
      <>
        <MathBlock>{r`2a = 4 \Rightarrow a = 2, \qquad a + 3b = 5 \Rightarrow b = 1.`}</MathBlock>
        <p><strong>Check:</strong> <M>{r`(2, 4) + (3, 0) = (5, 4)`}</M>. Start with the equation that has a zero in it.</p>
      </>
    ),
  },
  {
    id: "vs-a4", band: 1,
    statement: <>A plane with the normal <M>{r`(2, -1, 4)`}</M> goes through <M>{r`(1, 2, 3)`}</M>. Its equation is <M>{r`2x - y + 4z = d`}</M>. What is <M>d</M>?</>,
    answer: "12", verify: "12",
    solution: (
      <>
        <MathBlock>{r`2 \cdot 1 - 2 + 4 \cdot 3 = 12.`}</MathBlock>
        <p><strong>Check:</strong> 12 isn&rsquo;t 0, so this plane doesn&rsquo;t pass through the origin, and it&rsquo;s no subspace.</p>
      </>
    ),
  },
  {
    id: "vs-a5", band: 1, many: true,
    statement: <>Let <M>S</M> be the span of <M>{r`(1, 0, 0)`}</M> and <M>{r`(0, 1, 0)`}</M>. Which are true?</>,
    options: opts(<><M>{r`(3, -2, 0)`}</M> is in <M>S</M>.</>, <><M>{r`(0, 0, 1)`}</M> is in <M>S</M>.</>, <><M>{r`(0, 0, 0)`}</M> is in <M>S</M>.</>, <><M>S</M> is the plane <M>{r`z = 0`}</M>.</>),
    verify: "A, C, D",
    solution: (
      <>
        <p>A combination <M>{r`a(1, 0, 0) + b(0, 1, 0)`}</M> is <M>{r`(a, b, 0)`}</M>. So the last entry is always 0, and the first two can be anything.</p>
        <p><strong>B</strong> would need a last entry of 1.</p>
        <p><strong>Check C:</strong> take <M>{r`a = b = 0`}</M>. Every span contains the origin.</p>
      </>
    ),
  },
  {
    id: "vs-b1", band: 2,
    statement: <>For which <M>k</M> is <M>{r`(2, k, 1)`}</M> in the span of <M>{r`(1, 1, 0)`}</M> and <M>{r`(0, 1, 1)`}</M>?</>,
    answer: "3", verify: "3",
    solution: (
      <>
        <p>The first entry says to take the first vector twice, and the last says to take the second once. So <M>{r`k = 2 + 1 = 3`}</M>.</p>
        <p><strong>Check:</strong> the span is the plane <M>{r`x - y + z = 0`}</M>, and <M>{r`2 - 3 + 1 = 0`}</M>.</p>
      </>
    ),
  },
  {
    id: "vs-b2", band: 2, many: true,
    statement: <>Which sets are subspaces of the polynomials of degree at most 2?</>,
    options: opts(<>all <M>p</M> with <M>{r`p(2) = 0`}</M></>, <>all <M>p</M> with <M>{r`p(0) = 1`}</M></>, <>all <M>p</M> with <M>{r`p'(1) = 0`}</M></>, <>all <M>p</M> whose coefficients are whole numbers</>),
    verify: "A, C",
    solution: (
      <>
        <p>A and C are linear in the coefficients: <M>{r`a + 2b + 4c = 0`}</M> and <M>{r`b + 2c = 0`}</M>.</p>
        <p><strong>B</strong> doesn&rsquo;t contain the zero polynomial. <strong>D</strong> survives sums, and half of <M>{r`p(x) = x`}</M> leaves it.</p>
        <p><strong>Check:</strong> for D you need a scale that isn&rsquo;t a whole number. Always try fractions and negative numbers.</p>
      </>
    ),
  },
  {
    id: "vs-b3", band: 2, many: true,
    statement: <><M>B</M> is a fixed 2 by 2 matrix. Which sets of 2 by 2 matrices <M>A</M> are always subspaces?</>,
    options: opts(<>trace 0</>, <M>{r`A^2 = 0`}</M>, <M>{r`AB = BA`}</M>, <M>{r`\det A = 0`}</M>),
    verify: "A, C",
    solution: (
      <>
        <p>C: <M>{r`AB - BA = 0`}</M> is linear in the entries of <M>A</M>. The square and the determinant aren&rsquo;t.</p>
        <p><strong>B</strong> fails for <M>{r`\begin{pmatrix}0&1\\0&0\end{pmatrix} + \begin{pmatrix}0&0\\1&0\end{pmatrix}`}</M>. Its square is <M>I</M>.</p>
        <p><strong>Check:</strong> those two have determinant 0 as well, and their sum has −1. So the same pair rules out <strong>D</strong>.</p>
      </>
    ),
  },
  {
    id: "vs-b4", band: 2,
    statement: <>For which <M>t</M> is the set of all <M>{r`(x, y, z)`}</M> with <M>{r`x + y = t^2 - 4`}</M> and <M>{r`z = (t - 2)y^2`}</M> a subspace?</>,
    answer: "2", verify: "2",
    solution: (
      <>
        <p>The origin must be in it, so <M>{r`t^2 = 4`}</M>. With <M>{r`t = -2`}</M> the second equation is <M>{r`z = -4y^2`}</M>, a square. With <M>{r`t = 2`}</M> it&rsquo;s{" "}
          <M>{r`z = 0`}</M>.</p>
        <p><strong>Check:</strong> for <M>{r`t = 2`}</M> you get the line spanned by <M>{r`(1, -1, 0)`}</M>.</p>
      </>
    ),
  },
  {
    id: "vs-b5", band: 2,
    statement: <>The planes <M>{r`x + 2y - z = 0`}</M> and <M>{r`2x + y + z = 0`}</M> meet in a line. For its vector with <M>{r`z = 3`}</M>, find <M>x</M> and <M>y</M>.</>,
    answer: r`-3,\ \ 3`, verify: "-3, 3",
    solution: (
      <>
        <MathBlock>{r`x + 2y = 3, \qquad 2x + y = -3 \;\Rightarrow\; 3x + 3y = 0, \qquad y = -x = 3.`}</MathBlock>
        <p><strong>Check:</strong> <M>{r`-3 + 6 - 3 = 0`}</M> and <M>{r`-6 + 3 + 3 = 0`}</M>.</p>
      </>
    ),
  },
  {
    id: "vs-b6", band: 2,
    statement: <>The span of <M>{r`(1, 0, 1)`}</M> and <M>{r`(0, 1, 1)`}</M> is the plane <M>{r`x + y + cz = 0`}</M>. Find <M>c</M>, and the <M>k</M> for which <M>{r`(2, 3, k)`}</M> lies in it.</>,
    answer: r`-1,\ \ 5`, verify: "-1, 5",
    solution: (
      <>
        <p>Put in the first vector: <M>{r`1 + c = 0`}</M>. The second agrees. Then <M>{r`2 + 3 - k = 0`}</M>.</p>
        <p><strong>Check:</strong> <M>{r`2(1, 0, 1) + 3(0, 1, 1) = (2, 3, 5)`}</M>.</p>
      </>
    ),
  },
  {
    id: "vs-b7", band: 2, many: true,
    statement: <><M>U</M> and <M>V</M> are subspaces of the same space. Which sets are always subspaces?</>,
    options: opts(<M>{r`U \cap V`}</M>, <M>{r`U \cup V`}</M>, <>all sums <M>{r`\mathbf u + \mathbf v`}</M> with <M>{r`\mathbf u`}</M> in <M>U</M> and <M>{r`\mathbf v`}</M> in <M>V</M></>, <>everything outside <M>U</M></>),
    verify: "A, C",
    solution: (
      <>
        <p>C: two such sums add up to <M>{r`(\mathbf u_1 + \mathbf u_2) + (\mathbf v_1 + \mathbf v_2)`}</M>, which has the same form.</p>
        <p><strong>B</strong> fails for two different lines. <strong>D</strong> misses the origin, since <M>U</M> has it.</p>
        <p><strong>Check:</strong> for two lines in the plane, A is the origin and C is the whole plane.</p>
      </>
    ),
  },
  {
    id: "vs-b8", band: 2,
    statement: <>Where does the line through <M>{r`(1, 2, 0)`}</M> and <M>{r`(3, 0, 4)`}</M> meet the plane <M>{r`x + y + z = 9`}</M>?</>,
    answer: r`(4, -1, 6)`, verify: "4, -1, 6",
    solution: (
      <>
        <MathBlock>{r`(1 + 2t,\ 2 - 2t,\ 4t): \quad 3 + 4t = 9 \;\Rightarrow\; t = \tfrac32.`}</MathBlock>
        <p><strong>Check:</strong> <M>{r`4 - 1 + 6 = 9`}</M>. And <M>t</M> is above 1, so the point lies beyond the second one.</p>
      </>
    ),
  },
  {
    id: "vs-c1", band: 3,
    statement: <>The set of all <M>{r`(x, y, z)`}</M> with <M>{r`(x + y - 2z)^2 + (y - z)^2 = 0`}</M> is a subspace. Find its vector with <M>{r`z = 1`}</M>: <M>x</M> and <M>y</M>.</>,
    hints: [<span key="1">It has squares in it and is a subspace anyway. When is a sum of squares 0?</span>, <span key="2">Only when each square is 0. So you really have two linear equations.</span>],
    answer: r`1,\ \ 1`, verify: "1, 1",
    technique: "a sum of squares is 0 only if every square is",
    solution: (
      <>
        <p><M>{r`y = z = 1`}</M>, and then <M>{r`x = 2z - y = 1`}</M>. The set is the line spanned by <M>{r`(1, 1, 1)`}</M>.</p>
        <p><strong>Check:</strong> this doesn&rsquo;t contradict the warning about squares. It&rsquo;s a warning, not a rule. The same trick shows that <M>{r`A\mathbf x = \mathbf 0`}</M> and{" "}
          <M>{r`|A\mathbf x|^2 = 0`}</M> have the same solutions.</p>
      </>
    ),
  },
  {
    id: "vs-c2", band: 3, many: true,
    statement: <>Which sets of 3 by 3 matrices are subspaces?</>,
    hints: [<span key="1">Write each condition as equations between entries. What stands on the right?</span>, <span key="2">&ldquo;All equal to each other&rdquo; means that differences are 0.</span>],
    options: opts(<>every row sum is 0</>, <>the three row sums are equal to each other</>, <>every row sum is 1</>, <>all row sums and all column sums are equal to each other</>),
    verify: "A, B, D",
    technique: "“equal to each other” is an equation with 0 on the right",
    solution: (
      <>
        <p>B: row 1 minus row 2 has sum 0, and so does row 2 minus row 3. D is the same with more equations.</p>
        <p><strong>C</strong> doesn&rsquo;t contain the zero matrix. Its sums have row sums 2.</p>
        <p><strong>Check:</strong> B allows <em>any</em> common value, and adding two such matrices adds the values.</p>
      </>
    ),
  },
  {
    id: "vs-c3", band: 3,
    statement: <><M>{r`\mathbf u + \mathbf v = (1, 2, 3)`}</M>, <M>{r`\mathbf v + \mathbf w = (3, 2, 1)`}</M> and <M>{r`\mathbf w + \mathbf u = (2, 2, 2)`}</M>. Find <M>{r`\mathbf u`}</M>.</>,
    hints: [<span key="1">You don&rsquo;t need <M>{r`\mathbf v`}</M> or <M>{r`\mathbf w`}</M>. What do you get when you add all three?</span>, <span key="2">Twice the total. Take away the one that has no <M>{r`\mathbf u`}</M>.</span>],
    answer: r`(0, 1, 2)`, verify: "0, 1, 2",
    technique: "add everything, halve, subtract",
    solution: (
      <>
        <MathBlock>{r`\mathbf u + \mathbf v + \mathbf w = \tfrac12(6, 6, 6) = (3, 3, 3), \qquad \mathbf u = (3, 3, 3) - (3, 2, 1) = (0, 1, 2).`}</MathBlock>
        <p><strong>Check:</strong> <M>{r`\mathbf v = (1, 1, 1)`}</M> and <M>{r`\mathbf w = (2, 1, 0)`}</M> fit all three.</p>
      </>
    ),
  },
  {
    id: "vs-c4", band: 3,
    statement: <>A plane contains the origin and the line in which <M>{r`x + y + z = 1`}</M> and <M>{r`2x - y + z = 3`}</M> meet. Its equation is <M>{r`x + by + cz = 0`}</M>. Find <M>b</M> and <M>c</M>.</>,
    hints: [<span key="1">You could find two points of the line. But every point of it satisfies both equations, and so every combination of them.</span>, <span key="2">Combine the two so that the right side becomes 0.</span>],
    answer: r`4,\ \ 2`, verify: "4, 2",
    technique: "combine the equations until the constant is gone",
    solution: (
      <>
        <p>Three times the first minus the second:</p>
        <MathBlock>{r`3x + 3y + 3z - (2x - y + z) = 3 - 3 \;\Rightarrow\; x + 4y + 2z = 0.`}</MathBlock>
        <p><strong>Check:</strong> it contains the origin because of the 0, and the line because it follows from both equations.</p>
      </>
    ),
  },
];
