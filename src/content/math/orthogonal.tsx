import { M, MathBlock } from "@/components/Math";
import { opts } from "@/components/opts";
import type { Problem } from "@/components/Practice";

// Practice set for math-foundations/orthogonal-matrices. Recomputed in scripts/alg_cases/ortho.py.
const r = String.raw;

export const ORTHOGONAL_PROBLEMS: Problem[] = [
  {
    id: "oq-a1", band: 1,
    statement: <>For one positive number <M>c</M>, <M>{r`Q = c\begin{pmatrix}6&-8\\8&6\end{pmatrix}`}</M> is an orthogonal matrix. Find <M>c</M>, and then the two entries in the first row of <M>{r`Q^{-1}`}</M>.</>,
    answer: r`\tfrac1{10},\ \ \tfrac35,\ \ \tfrac45`, verify: "1/10, 3/5, 4/5",
    solution: (
      <>
        <p>The columns already stand at right angles: <M>{r`6 \cdot (-8) + 8 \cdot 6 = 0`}</M>. Each has the length <M>{r`\sqrt{36 + 64} = 10`}</M>, so <M>{r`c = \tfrac1{10}`}</M>.</p>
        <p>The inverse is the transpose. Its first row is the first column of <M>Q</M>: <M>{r`\tfrac1{10}(6, 8)`}</M>.</p>
        <p><strong>Check:</strong> that row times the second column of <M>Q</M> is <M>{r`\tfrac{-48 + 48}{100} = 0`}</M>, as it should be for <M>{r`Q^{-1}Q = I`}</M>.</p>
      </>
    ),
  },
  {
    id: "oq-a2", band: 1, many: true,
    statement: <>Which of these are orthogonal matrices?</>,
    options: opts(<M>{r`\begin{pmatrix}1&1\\1&-1\end{pmatrix}`}</M>, <M>{r`\begin{pmatrix}0&0&1\\1&0&0\\0&1&0\end{pmatrix}`}</M>, <M>{r`\tfrac1{13}\begin{pmatrix}5&-12\\12&5\end{pmatrix}`}</M>, <M>{r`\tfrac15\begin{pmatrix}3&4\\4&3\end{pmatrix}`}</M>),
    verify: "B, C",
    solution: (
      <>
        <p>B: the columns are the three axes in a new order. C: <M>{r`5^2 + 12^2 = 13^2`}</M> gives length 1, and <M>{r`-60 + 60 = 0`}</M> gives the right angle.</p>
        <p><strong>A</strong> has columns at right angles, but their length is <M>{r`\sqrt2`}</M>. In <strong>D</strong> both have length 1, but their dot product is{" "}
          <M>{r`\tfrac{12 + 12}{25}`}</M>, not 0.</p>
        <p><strong>Check:</strong> you need both conditions. A and D each fail in one of them.</p>
      </>
    ),
  },
  {
    id: "oq-a3", band: 1,
    statement: <>One matrix turns the plane by 60°. Another flips it in the line at 30° to the <M>x</M>-axis. Give the determinant and the trace of the first, and then the determinant and the trace of the second.</>,
    answer: r`1,\ \ 1,\ \ -1,\ \ 0`, verify: "1, 1, -1, 0",
    solution: (
      <>
        <p>A turn has determinant 1 and trace <M>{r`2\cos 60^\circ = 1`}</M>. A flip has determinant −1 and trace 0, whatever its line is.</p>
        <p><strong>Check:</strong> both send the first axis to <M>{r`(\tfrac12, \tfrac{\sqrt3}2)`}</M>, so their first columns are equal. Only the signs in the second column differ.</p>
      </>
    ),
  },
  {
    id: "oq-a4", band: 1,
    statement: <><M>{r`\mathbf q_1, \mathbf q_2, \mathbf q_3`}</M> are orthonormal, <M>{r`\mathbf x = 2\mathbf q_1 - 3\mathbf q_2 + 6\mathbf q_3`}</M> and <M>{r`\mathbf y = \mathbf q_1 + 4\mathbf q_2 + 2\mathbf q_3`}</M>. How long
      is <M>{r`\mathbf x`}</M>, and what is <M>{r`\mathbf x^\top\mathbf y`}</M>?</>,
    answer: r`7,\ \ 2`, verify: "7, 2",
    solution: (
      <>
        <p>In orthonormal vectors you calculate with the coordinates as usual:</p>
        <MathBlock>{r`\sqrt{4 + 9 + 36} = 7, \qquad 2 \cdot 1 - 3 \cdot 4 + 6 \cdot 2 = 2.`}</MathBlock>
        <p><strong>Check:</strong> nobody told you what the <M>{r`\mathbf q`}</M>&rsquo;s are, or how many entries they have. It doesn&rsquo;t matter.</p>
      </>
    ),
  },
  {
    id: "oq-a5", band: 1, many: true,
    statement: <><M>P</M> and <M>Q</M> are orthogonal matrices of the same size. Which of these are always orthogonal matrices too?</>,
    options: opts(<M>{r`PQ`}</M>, <M>{r`P + Q`}</M>, <M>{r`Q^\top`}</M>, <M>{r`-Q`}</M>),
    verify: "A, C, D",
    solution: (
      <>
        <p>A: <M>{r`(PQ)^\top PQ = Q^\top P^\top P\,Q = Q^\top Q = I`}</M>. C: the rows of <M>Q</M> are orthonormal as well. D: changing every sign changes no length and no dot product.</p>
        <p><strong>B</strong> fails for <M>{r`P = Q = I`}</M>, where the sum doubles every vector. For <M>{r`P = -Q`}</M> the sum is 0, and it sends everything to the origin.</p>
        <p><strong>Check:</strong> ask of each one whether it still keeps every length.</p>
      </>
    ),
  },
  {
    id: "oq-b1", band: 2,
    statement: <><M>A</M> has the columns <M>{r`(2, -1, 2)`}</M> and <M>{r`(6, 0, 3)`}</M>. In <M>{r`A = QR`}</M> with a positive diagonal, find <M>{r`r_{11}, r_{12}, r_{22}`}</M>. Then use it to find the{" "}
      <M>{r`x_1`}</M> and <M>{r`x_2`}</M> that bring <M>{r`A\mathbf x`}</M> as close as possible to <M>{r`\mathbf b = (-1, -1, 5)`}</M>.</>,
    answer: r`3,\ \ 6,\ \ 3,\ \ 3,\ \ -1`, verify: "3, 6, 3, 3, -1",
    solution: (
      <>
        <p><M>{r`\mathbf q_1 = \tfrac13(2, -1, 2)`}</M> with <M>{r`r_{11} = 3`}</M>, and <M>{r`r_{12} = \tfrac{12 + 0 + 6}3 = 6`}</M>. What&rsquo;s left of the second column is{" "}
          <M>{r`(6, 0, 3) - (4, -2, 4) = (2, 2, -1)`}</M>, so <M>{r`r_{22} = 3`}</M>.</p>
        <MathBlock>{r`Q^\top\mathbf b = \left(\tfrac{-2 + 1 + 10}3,\ \tfrac{-2 - 2 - 5}3\right) = (3, -3)`}</MathBlock>
        <p>So <M>{r`3x_2 = -3`}</M> and <M>{r`3x_1 + 6x_2 = 3`}</M>, which gives <M>{r`x_2 = -1`}</M> and <M>{r`x_1 = 3`}</M>.</p>
        <p><strong>Check:</strong> the miss is <M>{r`\mathbf b - A\mathbf x = (-1, 2, 2)`}</M>. Its dot products with the two columns are <M>{r`-2 - 2 + 4 = 0`}</M> and{" "}
          <M>{r`-6 + 0 + 6 = 0`}</M>.</p>
      </>
    ),
  },
  {
    id: "oq-b2", band: 2,
    statement: <>The first two columns of an orthogonal 3 by 3 matrix are <M>{r`\tfrac17(2, 3, 6)`}</M> and <M>{r`\tfrac17(3, -6, 2)`}</M>. Find the third, if its first entry is positive.</>,
    answer: r`\tfrac67,\ \ \tfrac27,\ \ -\tfrac37`, verify: "6/7, 2/7, -3/7",
    solution: (
      <>
        <p>It has dot product 0 with both, so <M>{r`2x + 3y + 6z = 0`}</M> and <M>{r`3x - 6y + 2z = 0`}</M>. Twice the first plus the second: <M>{r`7x + 14z = 0`}</M>, so <M>{r`x = -2z`}</M> and{" "}
          <M>{r`y = -\tfrac23z`}</M>.</p>
        <p>With <M>{r`z = -3`}</M> that&rsquo;s <M>{r`(6, 2, -3)`}</M>, of length 7. Divide by it.</p>
        <p><strong>Check:</strong> the rows must have length 1 as well. The first is <M>{r`\tfrac17(2, 3, 6)`}</M>, and <M>{r`4 + 9 + 36 = 49`}</M>.</p>
      </>
    ),
  },
  {
    id: "oq-b3", band: 2, many: true,
    statement: <><M>Q</M> has 4 rows and 2 columns, and <M>{r`Q^\top Q = I`}</M>. Which are true?</>,
    options: opts(<><M>Q</M> has rank 2.</>, <><M>{r`QQ^\top = I`}</M>.</>, <>Every row of <M>Q</M> has length 1.</>, <>The squares of the eight entries of <M>Q</M> add up to 2.</>),
    verify: "A, D",
    solution: (
      <>
        <p>A: orthonormal columns are independent. D: each of the two columns contributes 1.</p>
        <p>For <strong>B</strong> and <strong>C</strong> take the first two columns of the 4 by 4 matrix <M>I</M>. Rows 3 and 4 are 0, and <M>{r`QQ^\top`}</M> has only two ones on its diagonal.</p>
        <p><strong>Check:</strong> B can never hold. The columns of <M>{r`QQ^\top`}</M> are combinations of the two columns of <M>Q</M>, so its rank is at most 2, and <M>I</M> would need 4.</p>
      </>
    ),
  },
  {
    id: "oq-b4", band: 2,
    statement: <><M>S</M> flips the plane in the line at 10° to the <M>x</M>-axis, and <M>T</M> flips it in the line at 60°. By how many degrees (anticlockwise, between 0 and 360) has everything turned after first{" "}
      <M>S</M> and then <M>T</M>? And after first <M>T</M> and then <M>S</M>? How many times do you have to do the first combination until everything is back for the first time?</>,
    answer: r`100,\ \ 260,\ \ 18`, verify: "100, 260, 18",
    solution: (
      <>
        <p>Two flips turn by twice the angle from the first line to the second: <M>{r`2(60 - 10) = 100`}</M>. In the other order it&rsquo;s <M>{r`2(10 - 60) = -100`}</M>, and that&rsquo;s the same as 260.</p>
        <p>After <M>n</M> times you&rsquo;ve turned by <M>{r`100n`}</M> degrees. The first multiple of 360 among these is 1800, with <M>{r`n = 18`}</M>.</p>
        <p><strong>Check:</strong> <M>{r`TS`}</M> and <M>{r`ST`}</M> undo each other, since <M>{r`(TS)(ST) = T\,S^2\,T = T^2 = I`}</M>. And <M>{r`100 + 260 = 360`}</M>.</p>
      </>
    ),
  },
  {
    id: "oq-b5", band: 2,
    statement: <>In space, do a quarter turn about the <M>x</M>-axis that takes the <M>y</M>-axis to the <M>z</M>-axis. Then do a quarter turn about the <M>y</M>-axis that takes the <M>z</M>-axis to the{" "}
      <M>x</M>-axis. Together that&rsquo;s a single turn. Find its angle between 0° and 180°, and the <M>b</M> and <M>c</M> for which its axis has the direction <M>{r`(1, b, c)`}</M>.</>,
    answer: r`120,\ \ 1,\ \ -1`, verify: "120, 1, -1",
    solution: (
      <>
        <p>Follow the axes. The second turn takes <M>x</M> to <M>{r`-z`}</M>. So <M>{r`\mathbf e_1 \to \mathbf e_1 \to -\mathbf e_3`}</M>, then <M>{r`\mathbf e_2 \to \mathbf e_3 \to \mathbf e_1`}</M>, and{" "}
          <M>{r`\mathbf e_3 \to -\mathbf e_2 \to -\mathbf e_2`}</M>.</p>
        <MathBlock>{r`Q = \begin{pmatrix}0&1&0\\0&0&-1\\-1&0&0\end{pmatrix}, \qquad \operatorname{tr}Q = 0 = 1 + 2\cos\theta`}</MathBlock>
        <p>So <M>{r`\cos\theta = -\tfrac12`}</M> and the angle is 120°. The axis solves <M>{r`Q\mathbf x = \mathbf x`}</M>: <M>{r`y = x`}</M> and <M>{r`-z = y`}</M>. That&rsquo;s{" "}
          <M>{r`(1, 1, -1)`}</M>.</p>
        <p><strong>Check:</strong> <M>{r`\mathbf e_1 \to -\mathbf e_3 \to \mathbf e_2 \to \mathbf e_1`}</M>. Three times and you&rsquo;re back, which fits a third of a full turn.</p>
      </>
    ),
  },
  {
    id: "oq-b6", band: 2, many: true,
    statement: <><M>{r`\mathbf u`}</M> is a vector of length 1 in space, and <M>{r`H = I - 2\mathbf u\mathbf u^\top`}</M>. Which are true?</>,
    options: opts(<><M>{r`H^2 = I`}</M></>, <><M>{r`H\mathbf u = \mathbf u`}</M></>, <>The eigenvalues of <M>H</M> are 1, 1 and −1.</>, <><M>H</M> is the turn by 180° about <M>{r`\mathbf u`}</M>.</>),
    verify: "A, C",
    solution: (
      <>
        <p>A: <M>{r`H^2 = I - 4\mathbf u\mathbf u^\top + 4\mathbf u(\mathbf u^\top\mathbf u)\mathbf u^\top = I`}</M>. C: <M>H</M> leaves the whole plane perpendicular to <M>{r`\mathbf u`}</M> alone, which gives 1 twice, and{" "}
          <M>{r`\mathbf u`}</M> belongs to −1.</p>
        <p><strong>B</strong> misses a sign: <M>{r`H\mathbf u = \mathbf u - 2\mathbf u(\mathbf u^\top\mathbf u) = -\mathbf u`}</M>. <strong>D</strong> is the opposite of what <M>H</M> does. That turn keeps{" "}
          <M>{r`\mathbf u`}</M> and sends everything perpendicular to it to its negative. It&rsquo;s <M>{r`-H`}</M>.</p>
        <p><strong>Check:</strong> the product of the eigenvalues is −1, so <M>H</M> is a mirror and can&rsquo;t be a turn.</p>
      </>
    ),
  },
  {
    id: "oq-b7", band: 2,
    statement: <>Use Gram-Schmidt on <M>{r`\mathbf a_1 = (1, 1, 1, 1)`}</M>, <M>{r`\mathbf a_2 = (5, 1, 3, 3)`}</M>, <M>{r`\mathbf a_3 = (4, 0, 1, 7)`}</M>, without dividing by any length. So{" "}
      <M>{r`\mathbf w_1 = \mathbf a_1`}</M>, and <M>{r`\mathbf w_2`}</M> and <M>{r`\mathbf w_3`}</M> are what&rsquo;s left of the other two. Find the four entries of <M>{r`\mathbf w_3`}</M>.</>,
    answer: r`-1,\ \ -1,\ \ -2,\ \ 4`, verify: "-1, -1, -2, 4",
    solution: (
      <>
        <p><M>{r`\mathbf w_2 = \mathbf a_2 - \tfrac{12}4\mathbf w_1 = (2, -2, 0, 0)`}</M>. Then take both parts out of <M>{r`\mathbf a_3`}</M>. The numbers are <M>{r`\tfrac{12}4 = 3`}</M> and{" "}
          <M>{r`\tfrac{8 - 0}8 = 1`}</M>:</p>
        <MathBlock>{r`\mathbf w_3 = (4, 0, 1, 7) - 3(1, 1, 1, 1) - (2, -2, 0, 0) \qquad = (-1, -1, -2, 4)`}</MathBlock>
        <p><strong>Check:</strong> the entries add up to 0, so it&rsquo;s perpendicular to <M>{r`\mathbf w_1`}</M>. The first two are equal, so it&rsquo;s perpendicular to <M>{r`\mathbf w_2`}</M>.</p>
      </>
    ),
  },
  {
    id: "oq-b8", band: 2, many: true,
    statement: <><M>A</M> is a real square matrix. Which of these facts, each on its own, prove that <M>A</M> is orthogonal?</>,
    options: opts(<>The rows of <M>A</M> have length 1 and are perpendicular to each other.</>, <><M>{r`\det A = 1`}</M></>, <>Every eigenvalue of <M>A</M> has size 1.</>, <><M>{r`(A\mathbf x)^\top(A\mathbf y) = \mathbf x^\top\mathbf y`}</M> for all <M>{r`\mathbf x`}</M> and <M>{r`\mathbf y`}</M>.</>),
    verify: "A, D",
    solution: (
      <>
        <p>A says <M>{r`AA^\top = I`}</M>. So <M>{r`A^\top`}</M> is the inverse, and <M>{r`A^\top A = I`}</M> too. D: put two axes in for <M>{r`\mathbf x`}</M> and <M>{r`\mathbf y`}</M>. Then the left
          side is the dot product of two columns, and the right side is 1 or 0.</p>
        <p><strong>B</strong> and <strong>C</strong> both hold for the shear <M>{r`\begin{pmatrix}1&1\\0&1\end{pmatrix}`}</M>. Its determinant is 1, its only eigenvalue is 1, and its second column has the
          length <M>{r`\sqrt2`}</M>.</p>
        <p><strong>Check:</strong> all four hold for every turn. The question is which of them hold for no other matrices.</p>
      </>
    ),
  },
  {
    id: "oq-c1", band: 3,
    statement: <>A mirror stands in space. It&rsquo;s a plane through the origin, and it takes <M>{r`(1, 2, 2)`}</M> to <M>{r`(3, 0, 0)`}</M>. Where does it take <M>{r`(0, 3, 0)`}</M>?</>,
    hints: [<span key="1">You don&rsquo;t need the whole matrix. How does the line from a point to its mirror image meet the mirror?</span>, <span key="2">At a right angle. So the difference of the two points is a normal <M>{r`\mathbf n`}</M>. Use{" "}
      <M>{r`\mathbf x - 2\tfrac{\mathbf n^\top\mathbf x}{\mathbf n^\top\mathbf n}\mathbf n`}</M>.</span>],
    answer: r`(2, 1, -2)`, verify: "2, 1, -2",
    technique: "a point minus its mirror image is a normal of the mirror",
    solution: (
      <>
        <p>The difference is <M>{r`(3, 0, 0) - (1, 2, 2) = (2, -2, -2)`}</M>. Take the shorter normal <M>{r`\mathbf n = (1, -1, -1)`}</M>, with <M>{r`\mathbf n^\top\mathbf n = 3`}</M>.</p>
        <MathBlock>{r`(0, 3, 0) - 2 \cdot \tfrac{-3}3(1, -1, -1) = (0, 3, 0) + (2, -2, -2) \qquad = (2, 1, -2)`}</MathBlock>
        <p><strong>Check:</strong> the length is still 3. And the dot product with the other point is kept: <M>{r`(1, 2, 2) \cdot (0, 3, 0) = 6`}</M> and{" "}
          <M>{r`(3, 0, 0) \cdot (2, 1, -2) = 6`}</M>.</p>
      </>
    ),
  },
  {
    id: "oq-c2", band: 3,
    statement: <>How many orthogonal 3 by 3 matrices have only whole numbers as entries? How many of them are turns?</>,
    hints: [<span key="1">Look at one column. Its squares add up to 1.</span>, <span key="2">So each column holds a single 1 or −1. Where may the three of them stand, and how do you pair up the ones with determinant 1 and −1?</span>],
    answer: r`48,\ \ 24`, verify: "48, 24",
    technique: "whole numbers whose squares add up to 1 leave one entry",
    solution: (
      <>
        <p>Whole numbers whose squares add up to 1: one of them is <M>{r`\pm1`}</M> and the rest are 0. Two columns can&rsquo;t use the same row, or their dot product wouldn&rsquo;t be 0. That&rsquo;s{" "}
          <M>{r`3! = 6`}</M> ways to place them and <M>{r`2^3 = 8`}</M> ways to choose the signs, so 48.</p>
        <p>Changing the sign of the first column changes the sign of the determinant. That pairs every turn with a matrix of determinant −1, so half of them are turns.</p>
        <p><strong>Check:</strong> the 24 turns are the ways to put a cube back into its box: 6 faces can point up, and then there are 4 ways to turn it.</p>
      </>
    ),
  },
  {
    id: "oq-c3", band: 3,
    statement: <>Solve <M>{r`x + y + z + w = 8`}</M>, <M>{r`x - y + z - w = 2`}</M>, <M>{r`x + y - z - w = -4`}</M>, <M>{r`x - y - z + w = 6`}</M>.</>,
    hints: [<span key="1">You don&rsquo;t need to eliminate anything. Compare the four columns of the coefficients.</span>, <span key="2">They&rsquo;re perpendicular, each with the length 2. So the matrix is twice an orthogonal one, and you know its inverse.</span>],
    answer: r`3,\ \ -1,\ \ 2,\ \ 4`, verify: "3, -1, 2, 4",
    technique: "perpendicular columns: each unknown is one dot product",
    solution: (
      <>
        <p>The columns <M>{r`(1, 1, 1, 1)`}</M>, <M>{r`(1, -1, 1, -1)`}</M>, <M>{r`(1, 1, -1, -1)`}</M>, <M>{r`(1, -1, -1, 1)`}</M> are perpendicular to each other. So each unknown is the right side
          dotted with its column, divided by 4:</p>
        <MathBlock>{r`x = \tfrac{8 + 2 - 4 + 6}4 = 3, \qquad y = \tfrac{8 - 2 - 4 - 6}4 = -1, \qquad z = \tfrac{8 + 2 + 4 - 6}4 = 2, \qquad w = \tfrac{8 - 2 + 4 + 6}4 = 4`}</MathBlock>
        <p><strong>Check:</strong> the matrix doubles every length, so the squares on the right must add up to 4 times those of the solution. <M>{r`64 + 4 + 16 + 36 = 120`}</M> and{" "}
          <M>{r`9 + 1 + 4 + 16 = 30`}</M>.</p>
      </>
    ),
  },
  {
    id: "oq-c4", band: 3,
    statement: <>The columns of a 3 by 3 matrix have the lengths 2, 3 and 5. How large can its determinant be at most? And how large can the determinant of a 4 by 4 matrix be, if every entry is 1 or −1?</>,
    hints: [<span key="1">A determinant is a volume, and the lengths of the edges are given. When is a box with these edges largest?</span>, <span key="2">In <M>{r`A = QR`}</M> the size of the determinant is the product of the diagonal of{" "}
      <M>R</M>. Compare each of these numbers with the length of its column.</span>],
    answer: r`30,\ \ 16`, verify: "30, 16",
    technique: "the determinant is at most the product of the column lengths",
    solution: (
      <>
        <p>On the diagonal of <M>R</M> stands what&rsquo;s left of each column after its parts along the earlier ones are taken out. That&rsquo;s never longer than the column itself. So{" "}
          <M>{r`|\det A| \le 2 \cdot 3 \cdot 5 = 30`}</M>, and perpendicular columns reach it.</p>
        <p>A column of four entries <M>{r`\pm1`}</M> has the length 2. So the determinant is at most <M>{r`2^4 = 16`}</M>. The four columns <M>{r`(1, 1, 1, 1)`}</M>, <M>{r`(1, -1, 1, -1)`}</M>,{" "}
          <M>{r`(1, 1, -1, -1)`}</M>, <M>{r`(1, -1, -1, 1)`}</M> are perpendicular, so they give 16 or −16, and swapping two of them turns one into the other.</p>
        <p><strong>Check:</strong> the bound isn&rsquo;t always reached. Three columns of three entries <M>{r`\pm1`}</M> can&rsquo;t be perpendicular, because a sum of three odd numbers is never 0. There the
          largest determinant is 4, below <M>{r`\sqrt3^{\,3} \approx 5.2`}</M>.</p>
      </>
    ),
  },
];
