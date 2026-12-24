import { M, MathBlock } from "@/components/Math";
import { opts } from "@/components/opts";
import type { Problem } from "@/components/Practice";

// Practice set for math-foundations/basis-and-dimension. Recomputed in scripts/alg_cases/basis.py.
const r = String.raw;

export const BASIS_PROBLEMS: Problem[] = [
  {
    id: "bd-a1", band: 1,
    statement: <>For which <M>k</M> are <M>{r`(3, 6)`}</M> and <M>{r`(1, k)`}</M> dependent? For which <M>k</M> are <M>{r`(2, 3, 1)`}</M> and <M>{r`(6, 9, k)`}</M>?</>,
    answer: r`2,\ \ 3`, verify: "2, 3",
    solution: (
      <>
        <p>Two vectors are dependent when one is a multiple of the other. <M>{r`(3, 6) = 3(1, 2)`}</M>, and <M>{r`(6, 9, 3) = 3(2, 3, 1)`}</M>.</p>
        <p><strong>Check:</strong> every entry must use the same factor.</p>
      </>
    ),
  },
  {
    id: "bd-a2", band: 1, many: true,
    statement: <>Which sets are a basis of the plane?</>,
    options: opts(<M>{r`(1, 0), (1, 1)`}</M>, <M>{r`(1, 2), (2, 4)`}</M>, <M>{r`(1, 0), (0, 1), (1, 1)`}</M>, <M>{r`(2, 3), (3, 2)`}</M>),
    verify: "A, D",
    solution: (
      <>
        <p>A basis of the plane has exactly two vectors, and neither is a multiple of the other.</p>
        <p><strong>B</strong> has a multiple. <strong>C</strong> has one vector too many: it spans, and there&rsquo;s more than one way to reach each point.</p>
        <p><strong>Check D:</strong> <M>{r`2 \cdot 2 - 3 \cdot 3 = -5 \ne 0`}</M>.</p>
      </>
    ),
  },
  {
    id: "bd-a3", band: 1,
    statement: <>What is the dimension of the space of 2 by 3 matrices? Of the polynomials of degree at most 4?</>,
    answer: r`6,\ \ 5`, verify: "6, 5",
    solution: (
      <>
        <p>Six entries to choose. And five coefficients: those of <M>{r`1, x, x^2, x^3, x^4`}</M>.</p>
        <p><strong>Check:</strong> degree 4 gives dimension 5, because the constant counts too.</p>
      </>
    ),
  },
  {
    id: "bd-a4", band: 1,
    statement: <>What are the coordinates of <M>{r`(4, 2)`}</M> in the basis <M>{r`(1, 1)`}</M>, <M>{r`(2, 0)`}</M>?</>,
    answer: r`2,\ \ 1`, verify: "2, 1",
    solution: (
      <>
        <p>The second entry comes from the first basis vector alone: 2. Then <M>{r`2 + 2b = 4`}</M> gives 1.</p>
        <p><strong>Check:</strong> <M>{r`2(1, 1) + 1(2, 0) = (4, 2)`}</M>.</p>
      </>
    ),
  },
  {
    id: "bd-a5", band: 1, many: true,
    statement: <>Which are always true for vectors with three entries?</>,
    options: opts(<>Four of them are dependent.</>, <>Two of them can span the whole space.</>, <>A set that contains <M>{r`\mathbf 0`}</M> is dependent.</>, <>Three independent ones are a basis.</>),
    verify: "A, C, D",
    solution: (
      <>
        <p>All of them are counts against the dimension, 3. D: with exactly 3 vectors, independent is enough.</p>
        <p><strong>B:</strong> two vectors span a plane at most.</p>
        <p><strong>Check C:</strong> <M>{r`1 \cdot \mathbf 0 + 0 \cdot \mathbf v = \mathbf 0`}</M>, and not all coefficients are 0.</p>
      </>
    ),
  },
  {
    id: "bd-b1", band: 2,
    statement: <>For which two values of <M>k</M> are <M>{r`(1, 1, k)`}</M>, <M>{r`(1, k, 1)`}</M> and <M>{r`(k, 1, 1)`}</M> dependent? Give the smaller one first.</>,
    answer: r`-2,\ \ 1`, verify: "-2, 1",
    solution: (
      <>
        <p>With <M>{r`k = 1`}</M> all three are the same vector. And their sum is <M>{r`(k + 2)(1, 1, 1)`}</M>, which is <M>{r`\mathbf 0`}</M> for <M>{r`k = -2`}</M>.</p>
        <p>No other value works: the determinant is <M>{r`-(k - 1)^2(k + 2)`}</M>.</p>
        <p><strong>Check:</strong> for <M>{r`k = -2`}</M>: <M>{r`(1, 1, -2) + (1, -2, 1) + (-2, 1, 1) = \mathbf 0`}</M>.</p>
      </>
    ),
  },
  {
    id: "bd-b2", band: 2,
    statement: <>What are the coordinates of <M>{r`3 + 4x + 5x^2`}</M> in the basis <M>{r`1 + x`}</M>, <M>{r`x + x^2`}</M>, <M>{r`1 + x^2`}</M>?</>,
    answer: r`1,\ \ 3,\ \ 2`, verify: "1, 3, 2",
    solution: (
      <>
        <MathBlock>{r`a + c = 3, \qquad a + b = 4, \qquad b + c = 5.`}</MathBlock>
        <p>Add them: <M>{r`a + b + c = 6`}</M>. So <M>{r`b = 3`}</M>, <M>{r`c = 2`}</M>, <M>{r`a = 1`}</M>.</p>
        <p><strong>Check:</strong> <M>{r`(1 + x) + 3(x + x^2) + 2(1 + x^2) = 3 + 4x + 5x^2`}</M>.</p>
      </>
    ),
  },
  {
    id: "bd-b3", band: 2,
    statement: <>What is the dimension of the space of all <M>{r`(x_1, x_2, x_3, x_4)`}</M> with <M>{r`x_1 + x_2 + x_3 + x_4 = 0`}</M> and <M>{r`x_1 = x_2`}</M>? And if <M>{r`2x_1 + x_3 + x_4 = 0`}</M> is required
      as well?</>,
    answer: r`2,\ \ 2`, verify: "2, 2",
    solution: (
      <>
        <p>Two independent equations in four unknowns leave <M>{r`4 - 2 = 2`}</M>.</p>
        <p>The third equation isn&rsquo;t new: put <M>{r`x_2 = x_1`}</M> into the first and you have it. So nothing changes.</p>
        <p><strong>Check:</strong> only <em>independent</em> equations take away a dimension.</p>
      </>
    ),
  },
  {
    id: "bd-b4", band: 2, many: true,
    statement: <><M>{r`\mathbf u, \mathbf v, \mathbf w`}</M> are independent. Which sets are independent too?</>,
    options: opts(<M>{r`\mathbf u + \mathbf v,\ \mathbf v + \mathbf w,\ \mathbf w + \mathbf u`}</M>, <M>{r`\mathbf u - \mathbf v,\ \mathbf v - \mathbf w,\ \mathbf w - \mathbf u`}</M>, <M>{r`\mathbf u,\ \mathbf u + \mathbf v,\ \mathbf u + \mathbf v + \mathbf w`}</M>, <M>{r`\mathbf u + \mathbf v,\ \mathbf u - \mathbf v,\ \mathbf v`}</M>),
    verify: "A, C",
    solution: (
      <>
        <p>C: you get <M>{r`\mathbf u`}</M>, then <M>{r`\mathbf v`}</M>, then <M>{r`\mathbf w`}</M> back by subtracting. A: half the total minus one of them gives each back. So both sets span the same space of dimension 3.</p>
        <p><strong>B</strong> adds up to <M>{r`\mathbf 0`}</M>. <strong>D</strong> lives in the span of only two vectors.</p>
        <p><strong>Check:</strong> &ldquo;can I get the old ones back?&rdquo; is the quickest test.</p>
      </>
    ),
  },
  {
    id: "bd-b5", band: 2,
    statement: <>What is the dimension of the span of <M>{r`(1, 0, 1)`}</M>, <M>{r`(0, 1, 1)`}</M>, <M>{r`(1, 1, 2)`}</M> and <M>{r`(1, -1, 0)`}</M>? How many of the four can you drop without making the span smaller?</>,
    answer: r`2,\ \ 2`, verify: "2, 2",
    solution: (
      <>
        <p>The third is the sum of the first two, and the fourth their difference. So two are enough.</p>
        <p><strong>Check:</strong> all four satisfy <M>{r`x + y = z`}</M>, so they lie in one plane.</p>
      </>
    ),
  },
  {
    id: "bd-b6", band: 2,
    statement: <><M>U</M> and <M>V</M> are subspaces of a space of dimension 7, with dimensions 5 and 4. What is the smallest possible dimension of <M>{r`U \cap V`}</M>? If the intersection has dimension 3, what is the dimension of{" "}
      <M>{r`U + V`}</M>?</>,
    answer: r`2,\ \ 6`, verify: "2, 6",
    solution: (
      <>
        <MathBlock>{r`5 + 4 - 7 = 2, \qquad 5 + 4 - 3 = 6.`}</MathBlock>
        <p><strong>Check:</strong> the sum contains <M>U</M> and fits into the space, so it&rsquo;s between 5 and 7.</p>
      </>
    ),
  },
  {
    id: "bd-b7", band: 2,
    statement: <>For 4 by 4 matrices, what are the dimensions of the symmetric ones, the skew-symmetric ones, and those with trace 0?</>,
    answer: r`10,\ \ 6,\ \ 15`, verify: "10, 6, 15",
    solution: (
      <>
        <p>There are 6 entries above the diagonal and 4 on it: <M>{r`6 + 4`}</M>, <M>{r`6`}</M>, and <M>{r`16 - 1`}</M>.</p>
        <p><strong>Check:</strong> <M>{r`10 + 6 = 16`}</M>.</p>
      </>
    ),
  },
  {
    id: "bd-b8", band: 2, many: true,
    statement: <>A space has dimension 5. Which are true?</>,
    options: opts(<>Any 6 vectors in it are dependent.</>, <>5 vectors that span it are independent.</>, <>Any 4 independent vectors can be completed to a basis.</>, <>Any 4 vectors span a subspace of dimension 4.</>),
    verify: "A, B, C",
    solution: (
      <>
        <p>B: if one of the five were spare, four would span, and four are too few. C: something lies outside their span, so add it.</p>
        <p><strong>D</strong> forgets that the four may be dependent. Four copies of one vector span a line.</p>
        <p><strong>Check:</strong> the word &ldquo;independent&rdquo; is what separates C from D.</p>
      </>
    ),
  },
  {
    id: "bd-c1", band: 3,
    statement: <>What is the dimension of the space of polynomials of degree at most 3 with <M>{r`p(1) = p(2) = 0`}</M>? And of those that satisfy <M>{r`p'(1) = 0`}</M> as well?</>,
    hints: [<span key="1">You don&rsquo;t need the coefficients. What does <M>{r`p(1) = 0`}</M> say about factors?</span>, <span key="2">Such a <M>p</M> is <M>{r`(x - 1)(x - 2)`}</M> times something. How much freedom is left in the something?</span>],
    answer: r`2,\ \ 1`, verify: "2, 1",
    technique: "factor the condition out, and count what is left",
    solution: (
      <>
        <p><M>{r`p(x) = (x - 1)(x - 2)(ax + b)`}</M>: two free numbers. With <M>{r`p'(1) = 0`}</M>, 1 is a double root, so <M>{r`p(x) = a(x - 1)^2(x - 2)`}</M>: one.</p>
        <p><strong>Check:</strong> <M>{r`4 - 2 = 2`}</M> and <M>{r`4 - 3 = 1`}</M>. Each condition took one dimension away.</p>
      </>
    ),
  },
  {
    id: "bd-c2", band: 3,
    statement: <>Let <M>{r`\mathbf e_1, \dots, \mathbf e_6`}</M> be the usual basis of the vectors with 6 entries. How many differences <M>{r`\mathbf e_i - \mathbf e_j`}</M> with <M>{r`i < j`}</M> are there, and what is the dimension of
      their span?</>,
    hints: [<span key="1">What do all these vectors have in common? Add up their entries.</span>, <span key="2">They lie in the space where the entries add to 0. Do they fill it?</span>],
    answer: r`15,\ \ 5`, verify: "15, 5",
    technique: "find an equation they all satisfy, then find that many independent ones",
    solution: (
      <>
        <p>There are <M>{r`\tfrac{6 \cdot 5}2 = 15`}</M>. In each the entries add up to 0, so the dimension is at most <M>{r`6 - 1 = 5`}</M>. And{" "}
          <M>{r`\mathbf e_1 - \mathbf e_2, \dots, \mathbf e_1 - \mathbf e_6`}</M> are five independent ones.</p>
        <p><strong>Check:</strong> <M>{r`\mathbf e_2 - \mathbf e_3 = (\mathbf e_1 - \mathbf e_3) - (\mathbf e_1 - \mathbf e_2)`}</M>, so the others add nothing.</p>
      </>
    ),
  },
  {
    id: "bd-c3", band: 3,
    statement: <>What is the dimension of the space of 3 by 3 matrices in which every row and every column adds up to 0? And of those in which all six sums are equal, whatever their value?</>,
    hints: [<span key="1">Fill in the upper left 2 by 2 corner in any way you like. How much is still free?</span>, <span key="2">Six equations, but the row sums and the column sums have the same total. So one equation follows from the others.</span>],
    answer: r`4,\ \ 5`, verify: "4, 5",
    technique: "choose freely, and see what the rest is forced to be",
    solution: (
      <>
        <p>The 2 by 2 corner decides the last column and the last row, and the bottom right entry comes out the same from both. So 4. If the common sum may be anything, that&rsquo;s one more free
          number: 5.</p>
        <p><strong>Check:</strong> <M>{r`9 - 5 = 4`}</M>, since only five of the six equations are independent.</p>
      </>
    ),
  },
  {
    id: "bd-c4", band: 3,
    statement: <>Find the coordinates of <M>{r`(5, 1, 0)`}</M> in the basis <M>{r`(1, 1, 1)`}</M>, <M>{r`(1, 1, -2)`}</M>, <M>{r`(1, -1, 0)`}</M>.</>,
    hints: [<span key="1">Before you solve three equations: work out the dot products between the basis vectors.</span>, <span key="2">They&rsquo;re all 0. So take the dot product of the whole equation with one basis vector, and two terms vanish.</span>],
    answer: r`2,\ \ 1,\ \ 2`, verify: "2, 1, 2",
    technique: "in a perpendicular basis, each coordinate is one division",
    solution: (
      <>
        <MathBlock>{r`\frac{\mathbf x \cdot \mathbf b_1}{\mathbf b_1 \cdot \mathbf b_1} = \frac63 = 2, \qquad \frac{\mathbf x \cdot \mathbf b_2}{\mathbf b_2 \cdot \mathbf b_2} = \frac66 = 1, \qquad \frac{\mathbf x \cdot \mathbf b_3}{\mathbf b_3 \cdot \mathbf b_3} = \frac42 = 2.`}</MathBlock>
        <p><strong>Check:</strong> <M>{r`2(1, 1, 1) + (1, 1, -2) + 2(1, -1, 0) = (5, 1, 0)`}</M>.</p>
      </>
    ),
  },
];
