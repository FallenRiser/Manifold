import { Solve } from "@/components/Solve";
import { M } from "@/components/Math";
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
      <Solve
        idea={<>A square matrix is <strong>orthogonal</strong> if its columns are at right angles to each other and all have length 1. Such a matrix only turns or flips things, so it keeps every length. The best part: its inverse is simply its transpose.</>}
        steps={[
          { do: <>Are the columns <M>{r`(6, 8)`}</M> and <M>{r`(-8, 6)`}</M> at right angles? Their dot product must be 0.</>, math: r`6 \cdot (-8) + 8 \cdot 6 = -48 + 48 = 0` },
          { do: <>How long is a column? Take the root of the sum of its squares.</>, math: r`\sqrt{6^2 + 8^2} = \sqrt{100} = 10` },
          { do: <>It has to be 1, so divide by 10.</>, math: r`c = \frac{1}{10}` },
          { do: <>The inverse is the transpose, so rows and columns change places. Its first row is the first column of <M>{r`Q`}</M>.</>, math: r`\frac{1}{10}(6, 8) = \left(\frac35, \frac45\right)` },
        ]}
        check={<>First row of <M>{r`Q^{-1}`}</M> times the first column of <M>{r`Q`}</M>: <M>{r`\tfrac35 \cdot \tfrac35 + \tfrac45 \cdot \tfrac45 = \tfrac{9 + 16}{25} = 1`}</M>. Times the second column: <M>{r`\tfrac35 \cdot \left(-\tfrac45\right) + \tfrac45 \cdot \tfrac35 = 0`}</M>. That’s the first row of <M>{r`I`}</M>.</>}
      />
    ),
  },
  {
    id: "oq-a2", band: 1, many: true,
    statement: <>Which of these are orthogonal matrices?</>,
    options: opts(<M>{r`\begin{pmatrix}1&1\\1&-1\end{pmatrix}`}</M>, <M>{r`\begin{pmatrix}0&0&1\\1&0&0\\0&1&0\end{pmatrix}`}</M>, <M>{r`\tfrac1{13}\begin{pmatrix}5&-12\\12&5\end{pmatrix}`}</M>, <M>{r`\tfrac15\begin{pmatrix}3&4\\4&3\end{pmatrix}`}</M>),
    verify: "B, C",
    solution: (
      <Solve
        idea={<>Two tests, and both have to pass. (1) Every two columns have the dot product 0. (2) Every column has the length 1.</>}
        choices={[
          <>Test 1: <M>{r`1 \cdot 1 + 1 \cdot (-1) = 0`}</M>, fine. Test 2: the length is <M>{r`\sqrt{1 + 1} = \sqrt 2`}</M>, not 1. You’d have to divide by <M>{r`\sqrt 2`}</M> first.</>,
          <>The columns are the three axes, only in a new order. They have length 1 and stand at right angles.</>,
          <>Test 1: <M>{r`5 \cdot (-12) + 12 \cdot 5 = 0`}</M>. Test 2: <M>{r`5^2 + 12^2 = 25 + 144 = 169 = 13^2`}</M>, and the <M>{r`\tfrac{1}{13}`}</M> in front makes the length 1.</>,
          <>Test 2 passes: <M>{r`3^2 + 4^2 = 5^2`}</M>. Test 1 fails: <M>{r`3 \cdot 4 + 4 \cdot 3 = 24`}</M>, not 0.</>,
        ]}
        right="B, C"
        check={<>Look at what they do to lengths. A sends <M>{r`(1, 0)`}</M> to <M>{r`(1, 1)`}</M>, which is longer. D sends <M>{r`(1, 1)`}</M> to <M>{r`\tfrac15(7, 7)`}</M>, with the length <M>{r`\tfrac75\sqrt 2`}</M> instead of <M>{r`\sqrt 2`}</M>. An orthogonal matrix never changes a length.</>}
      />
    ),
  },
  {
    id: "oq-a3", band: 1,
    statement: <>One matrix turns the plane by 60°. Another flips it in the line at 30° to the <M>x</M>-axis. Give the determinant and the trace of the first, and then the determinant and the trace of the second.</>,
    answer: r`1,\ \ 1,\ \ -1,\ \ 0`, verify: "1, 1, -1, 0",
    solution: (
      <Solve
        idea={<>In the plane there are only two kinds of orthogonal matrices. A <strong>turn</strong> by <M>{r`\theta`}</M> is <M>{r`\begin{pmatrix}\cos\theta&-\sin\theta\\\sin\theta&\cos\theta\end{pmatrix}`}</M>, with determinant 1 and trace <M>{r`2\cos\theta`}</M>. A <strong>flip</strong> in the line at angle <M>{r`\alpha`}</M> is <M>{r`\begin{pmatrix}\cos 2\alpha&\sin 2\alpha\\\sin 2\alpha&-\cos 2\alpha\end{pmatrix}`}</M>, with determinant <M>{r`-1`}</M> and trace 0.</>}
        steps={[
          { do: <>The turn by 60°: a turn keeps the orientation, so its determinant is 1. The trace is</>, math: r`2\cos 60° = 2 \cdot \frac12 = 1` },
          { do: <>The flip: it turns the plane over, so its determinant is <M>{r`-1`}</M>. On the diagonal stand <M>{r`\cos 60°`}</M> and <M>{r`-\cos 60°`}</M>.</>, math: r`\frac12 - \frac12 = 0` },
        ]}
        check={<>Think in eigenvalues for the flip. A vector on the line stays (factor 1), and one at right angles to it turns round (factor <M>{r`-1`}</M>). Their sum is 0 and their product <M>{r`-1`}</M>, for every line. And both matrices here have the same first column, <M>{r`\left(\tfrac12, \tfrac{\sqrt3}{2}\right)`}</M>. Only the signs of the second column tell them apart.</>}
      />
    ),
  },
  {
    id: "oq-a4", band: 1,
    statement: <><M>{r`\mathbf q_1, \mathbf q_2, \mathbf q_3`}</M> are orthonormal, <M>{r`\mathbf x = 2\mathbf q_1 - 3\mathbf q_2 + 6\mathbf q_3`}</M> and <M>{r`\mathbf y = \mathbf q_1 + 4\mathbf q_2 + 2\mathbf q_3`}</M>. How long
      is <M>{r`\mathbf x`}</M>, and what is <M>{r`\mathbf x^\top\mathbf y`}</M>?</>,
    answer: r`7,\ \ 2`, verify: "7, 2",
    solution: (
      <Solve
        idea={<><strong>Orthonormal</strong> means: length 1 and at right angles to each other. In such a system you calculate lengths and dot products with the coordinates, exactly as with the usual axes, because all the mixed products <M>{r`\mathbf q_i \cdot \mathbf q_j`}</M> are 0 and each <M>{r`\mathbf q_i \cdot \mathbf q_i`}</M> is 1.</>}
        steps={[
          { do: <>The length of <M>{r`\mathbf x`}</M> comes from its coordinates 2, <M>{r`-3`}</M> and 6.</>, math: r`\sqrt{2^2 + (-3)^2 + 6^2} = \sqrt{4 + 9 + 36} = \sqrt{49} = 7` },
          { do: <>For <M>{r`\mathbf x^\top\mathbf y`}</M>, multiply coordinate by coordinate and add. <M>{r`\mathbf y`}</M> has 1, 4 and 2.</>, math: r`2 \cdot 1 + (-3) \cdot 4 + 6 \cdot 2 = 2 - 12 + 12 = 2` },
        ]}
        check={<>The simplest orthonormal vectors are the three axes. Then <M>{r`\mathbf x = (2, -3, 6)`}</M> and <M>{r`\mathbf y = (1, 4, 2)`}</M>, and you get the same two numbers. Nobody told you what the <M>{r`\mathbf q`}</M>’s are, and it doesn’t matter.</>}
      />
    ),
  },
  {
    id: "oq-a5", band: 1, many: true,
    statement: <><M>P</M> and <M>Q</M> are orthogonal matrices of the same size. Which of these are always orthogonal matrices too?</>,
    options: opts(<M>{r`PQ`}</M>, <M>{r`P + Q`}</M>, <M>{r`Q^\top`}</M>, <M>{r`-Q`}</M>),
    verify: "A, C, D",
    solution: (
      <Solve
        idea={<>An orthogonal matrix keeps every length. Ask that of each candidate: if you put a vector in, does it come out equally long? In formulas, the test is <M>{r`X^\top X = I`}</M>.</>}
        choices={[
          <>First <M>{r`Q`}</M> keeps the length, then <M>{r`P`}</M> does. In formulas: <M>{r`(PQ)^\top PQ = Q^\top P^\top PQ = Q^\top Q = I`}</M>.</>,
          <>Take <M>{r`P = Q = I`}</M>. The sum <M>{r`2I`}</M> doubles every vector. And with <M>{r`P = -Q`}</M> the sum is 0, and everything lands in the origin.</>,
          <><M>{r`Q^\top`}</M> is the inverse of <M>{r`Q`}</M>. If <M>{r`Q`}</M> keeps lengths, then undoing it keeps them as well.</>,
          <>Changing every sign turns each vector round, but its length stays. <M>{r`(-Q)^\top(-Q) = Q^\top Q = I`}</M>.</>,
        ]}
        right="A, C, D"
        check={<>In pictures: two turns in a row are a turn (A), a turn backwards is a turn (C), and a turn followed by “point the other way” keeps lengths too (D). Adding two turned copies of a vector gives something of another length (B).</>}
      />
    ),
  },
  {
    id: "oq-b1", band: 2,
    statement: <><M>A</M> has the columns <M>{r`(2, -1, 2)`}</M> and <M>{r`(6, 0, 3)`}</M>. In <M>{r`A = QR`}</M> with a positive diagonal, find <M>{r`r_{11}, r_{12}, r_{22}`}</M>. Then use it to find the{" "}
      <M>{r`x_1`}</M> and <M>{r`x_2`}</M> that bring <M>{r`A\mathbf x`}</M> as close as possible to <M>{r`\mathbf b = (-1, -1, 5)`}</M>.</>,
    answer: r`3,\ \ 6,\ \ 3,\ \ 3,\ \ -1`, verify: "3, 6, 3, 3, -1",
    solution: (
      <Solve
        idea={<><M>{r`A = QR`}</M> is <strong>Gram-Schmidt</strong>, written down. <M>{r`Q`}</M> has orthonormal columns, and <M>{r`R`}</M> remembers the numbers: how long each column was, and how much of the earlier ones was in it. It’s useful for least squares, because <M>{r`A^\top A\mathbf x = A^\top\mathbf b`}</M> then becomes the triangular system <M>{r`R\mathbf x = Q^\top\mathbf b`}</M>.</>}
        steps={[
          { do: <>The length of the first column is <M>{r`r_{11}`}</M>. Divide by it.</>, math: r`r_{11} = \sqrt{4 + 1 + 4} = 3, \qquad \mathbf q_1 = \frac13(2, -1, 2)` },
          { do: <>How much of <M>{r`\mathbf q_1`}</M> is in the second column? Take the dot product.</>, math: r`r_{12} = \frac{2 \cdot 6 + (-1) \cdot 0 + 2 \cdot 3}{3} = \frac{18}{3} = 6` },
          { do: <>Subtract that part, and take the length of what’s left.</>, math: r`(6, 0, 3) - 6\mathbf q_1 = (6, 0, 3) - (4, -2, 4) = (2, 2, -1), \qquad r_{22} = 3` },
          { do: <>For least squares, work out <M>{r`Q^\top\mathbf b`}</M> with <M>{r`\mathbf q_2 = \tfrac13(2, 2, -1)`}</M>.</>, math: r`\mathbf q_1 \cdot \mathbf b = \frac{-2 + 1 + 10}{3} = 3, \qquad \mathbf q_2 \cdot \mathbf b = \frac{-2 - 2 - 5}{3} = -3` },
          { do: <>Solve <M>{r`R\mathbf x = (3, -3)`}</M> from the bottom up.</>, math: r`3x_2 = -3 \Rightarrow x_2 = -1, \qquad 3x_1 + 6 \cdot (-1) = 3 \Rightarrow x_1 = 3` },
        ]}
        check={<><M>{r`A\mathbf x = 3(2, -1, 2) - (6, 0, 3) = (0, -3, 3)`}</M>. The error <M>{r`\mathbf b - A\mathbf x = (-1, 2, 2)`}</M> must be at right angles to both columns: <M>{r`-2 - 2 + 4 = 0`}</M> and <M>{r`-6 + 0 + 6 = 0`}</M>. It is, so this is the closest point.</>}
      />
    ),
  },
  {
    id: "oq-b2", band: 2,
    statement: <>The first two columns of an orthogonal 3 by 3 matrix are <M>{r`\tfrac17(2, 3, 6)`}</M> and <M>{r`\tfrac17(3, -6, 2)`}</M>. Find the third, if its first entry is positive.</>,
    answer: r`\tfrac67,\ \ \tfrac27,\ \ -\tfrac37`, verify: "6/7, 2/7, -3/7",
    solution: (
      <Solve
        idea={<>The third column has to be at right angles to the first two, and its length must be 1. The first condition gives two equations, and they fix the direction. The second gives the length. The sign is left open, and that’s why the question says “positive”.</>}
        steps={[
          { do: <>Leave out the factor <M>{r`\tfrac17`}</M> for now. Let the direction be <M>{r`(x, y, z)`}</M>.</>, math: r`\begin{cases}2x + 3y + 6z = 0 & \quad(1)\\ 3x - 6y + 2z = 0 & \quad(2)\end{cases}` },
          { do: <>Add 2 times (1) to (2). The <M>{r`y`}</M> disappears.</>, math: r`7x + 14z = 0 \quad\Rightarrow\quad x = -2z` },
          { do: <>Put that into (1), and express <M>{r`y`}</M> by <M>{r`z`}</M>.</>, math: r`-4z + 3y + 6z = 0 \quad\Rightarrow\quad y = -\frac23 z` },
          { do: <>Choose <M>{r`z = -3`}</M>, so that there are no fractions and <M>{r`x`}</M> is positive.</>, math: r`(6, 2, -3), \qquad \sqrt{36 + 4 + 9} = 7` },
          { do: <>The column has the length 7. Divide by it, so that it becomes 1.</>, math: r`\left(\frac67, \frac27, -\frac37\right)` },
        ]}
        check={<>The <strong>rows</strong> of an orthogonal matrix have length 1 as well. The first row is <M>{r`\tfrac17(2, 3, 6)`}</M>, and <M>{r`4 + 9 + 36 = 49 = 7^2`}</M>. The second is <M>{r`\tfrac17(3, -6, 2)`}</M> with <M>{r`9 + 36 + 4 = 49`}</M>, and the third <M>{r`\tfrac17(6, 2, -3)`}</M> with 49 again.</>}
      />
    ),
  },
  {
    id: "oq-b3", band: 2, many: true,
    statement: <><M>Q</M> has 4 rows and 2 columns, and <M>{r`Q^\top Q = I`}</M>. Which are true?</>,
    options: opts(<><M>Q</M> has rank 2.</>, <><M>{r`QQ^\top = I`}</M>.</>, <>Every row of <M>Q</M> has length 1.</>, <>The squares of the eight entries of <M>Q</M> add up to 2.</>),
    verify: "A, D",
    solution: (
      <Solve
        idea={<><M>{r`Q^\top Q = I`}</M> says that the <strong>columns</strong> are orthonormal. <M>{r`Q`}</M> isn’t square here, so nothing follows for the rows. The two columns live in a space of dimension 4 and span only a plane in it. The simplest example is the first two columns of the 4 by 4 matrix <M>{r`I`}</M>.</>}
        choices={[
          <>Columns at right angles are independent, and there are two.</>,
          <><M>{r`QQ^\top`}</M> is 4 by 4, but its columns are mixes of the two columns of <M>{r`Q`}</M>. So its rank is at most 2, and <M>{r`I`}</M> would need 4. This one is never true.</>,
          <>Only the <strong>columns</strong> have to have length 1. In the example the rows 3 and 4 are <M>{r`(0, 0)`}</M>, and they have length 0.</>,
          <>Each column has length 1, so its squares add up to 1. Two columns make 2.</>,
        ]}
        right="A, D"
        check={<>For the example, <M>{r`QQ^\top`}</M> is diagonal with 1, 1, 0, 0. It isn’t <M>{r`I`}</M>, it’s the projection on the plane that the columns span. Only for a <strong>square</strong> <M>{r`Q`}</M> does <M>{r`Q^\top Q = I`}</M> give you <M>{r`QQ^\top = I`}</M> as well.</>}
      />
    ),
  },
  {
    id: "oq-b4", band: 2,
    statement: <><M>S</M> flips the plane in the line at 10° to the <M>x</M>-axis, and <M>T</M> flips it in the line at 60°. By how many degrees (anticlockwise, between 0 and 360) has everything turned after first{" "}
      <M>S</M> and then <M>T</M>? And after first <M>T</M> and then <M>S</M>? How many times do you have to do the first combination until everything is back for the first time?</>,
    answer: r`100,\ \ 260,\ \ 18`, verify: "100, 260, 18",
    solution: (
      <Solve
        idea={<>Flip twice, and nothing is turned over any more, so two flips together are a turn. The angle is <strong>twice</strong> the angle from the first line to the second. The order matters: if you change it, you turn the other way.</>}
        steps={[
          { do: <>First <M>{r`S`}</M> (line at 10°), then <M>{r`T`}</M> (line at 60°).</>, math: r`2 \cdot (60 - 10) = 100°` },
          { do: <>In the other order the turn goes the other way.</>, math: r`2 \cdot (10 - 60) = -100°` },
          { do: <>Give it as an angle between 0 and 360.</>, math: r`-100 + 360 = 260°` },
          { do: <>After <M>{r`n`}</M> times the first combination you’ve turned by <M>{r`100n`}</M> degrees. You’re back when that’s a multiple of 360. Look for the smallest number that both 100 and 360 divide.</>, math: r`1800 = 18 \cdot 100 = 5 \cdot 360 \quad\Rightarrow\quad n = 18` },
        ]}
        check={<>Follow one point, at 0°. <M>{r`S`}</M> mirrors it in the line at 10°, so it goes to 20°. <M>{r`T`}</M> mirrors that in the line at 60°: 20° is 40° below the line, so it goes 40° above, to 100°. Turned by 100°, as the formula says.</>}
      />
    ),
  },
  {
    id: "oq-b5", band: 2,
    statement: <>In space, do a quarter turn about the <M>x</M>-axis that takes the <M>y</M>-axis to the <M>z</M>-axis. Then do a quarter turn about the <M>y</M>-axis that takes the <M>z</M>-axis to the{" "}
      <M>x</M>-axis. Together that&rsquo;s a single turn. Find its angle between 0° and 180°, and the <M>b</M> and <M>c</M> for which its axis has the direction <M>{r`(1, b, c)`}</M>.</>,
    answer: r`120,\ \ 1,\ \ -1`, verify: "120, 1, -1",
    solution: (
      <Solve
        idea={<>Follow the three axes through both turns. Where an axis ends is a column of the matrix. For a turn in space, the trace is <M>{r`1 + 2\cos\theta`}</M>, which gives the angle. The axis of the turn is the direction that stays where it is: <M>{r`Q\mathbf x = \mathbf x`}</M>.</>}
        steps={[
          { do: <>The first turn: <M>{r`x`}</M> stays, <M>{r`y \to z`}</M>, <M>{r`z \to -y`}</M>. The second: <M>{r`y`}</M> stays, <M>{r`z \to x`}</M>, <M>{r`x \to -z`}</M>. Follow each axis through both.</>, math: r`\begin{gathered}\mathbf e_1 \to \mathbf e_1 \to -\mathbf e_3\\ \mathbf e_2 \to \mathbf e_3 \to \mathbf e_1\\ \mathbf e_3 \to -\mathbf e_2 \to -\mathbf e_2\end{gathered}` },
          { do: <>Write the results as columns.</>, math: r`Q = \begin{pmatrix}0&1&0\\0&0&-1\\-1&0&0\end{pmatrix}` },
          { do: <>The trace of a turn is <M>{r`1 + 2\cos\theta`}</M>. Here it’s 0, so solve for the angle.</>, math: r`1 + 2\cos\theta = 0 \quad\Rightarrow\quad \cos\theta = -\frac12 \quad\Rightarrow\quad \theta = 120°` },
          { do: <>For the axis, solve <M>{r`Q\mathbf x = \mathbf x`}</M>. The rows say <M>{r`y = x`}</M> and <M>{r`-z = y`}</M>. With <M>{r`x = 1`}</M>:</>, math: r`(1, 1, -1)`, why: <>So <M>{r`b = 1`}</M> and <M>{r`c = -1`}</M>.</> },
        ]}
        check={<>Three turns by 120° are a full turn, so three steps must bring every axis back. <M>{r`\mathbf e_1 \to -\mathbf e_3 \to \mathbf e_2 \to \mathbf e_1`}</M>. They do.</>}
      />
    ),
  },
  {
    id: "oq-b6", band: 2, many: true,
    statement: <><M>{r`\mathbf u`}</M> is a vector of length 1 in space, and <M>{r`H = I - 2\mathbf u\mathbf u^\top`}</M>. Which are true?</>,
    options: opts(<><M>{r`H^2 = I`}</M></>, <><M>{r`H\mathbf u = \mathbf u`}</M></>, <>The eigenvalues of <M>H</M> are 1, 1 and −1.</>, <><M>H</M> is the turn by 180° about <M>{r`\mathbf u`}</M>.</>),
    verify: "A, C",
    solution: (
      <Solve
        idea={<><M>{r`\mathbf u\mathbf u^\top\mathbf x`}</M> is the part of <M>{r`\mathbf x`}</M> along <M>{r`\mathbf u`}</M>. So <M>{r`H\mathbf x = \mathbf x - 2(\text{that part})`}</M>: take it away once, and you’re on the plane perpendicular to <M>{r`\mathbf u`}</M>. Take it away twice, and you’re just as far on the other side. <M>{r`H`}</M> is a <strong>mirror</strong>, and <M>{r`\mathbf u`}</M> points straight out of the mirror.</>}
        choices={[
          <>Mirror twice, and you’re back. In formulas: <M>{r`I - 4\mathbf u\mathbf u^\top + 4\mathbf u(\mathbf u^\top\mathbf u)\mathbf u^\top = I`}</M>, since <M>{r`\mathbf u^\top\mathbf u = 1`}</M>.</>,
          <><M>{r`H\mathbf u = \mathbf u - 2\mathbf u(\mathbf u^\top\mathbf u) = \mathbf u - 2\mathbf u = -\mathbf u`}</M>. What points out of the mirror is turned round.</>,
          <>Two independent directions lie in the mirror and stay (1 and 1). <M>{r`\mathbf u`}</M> turns round (<M>{r`-1`}</M>).</>,
          <>The turn by 180° about <M>{r`\mathbf u`}</M> keeps <M>{r`\mathbf u`}</M> and turns everything perpendicular to it round. That’s exactly the opposite, <M>{r`-H`}</M>.</>,
        ]}
        right="A, C"
        check={<>Take <M>{r`\mathbf u = (0, 0, 1)`}</M>. Then <M>{r`H`}</M> is diagonal with 1, 1, <M>{r`-1`}</M>: a mirror lying on the floor, which turns up into down. The product of the eigenvalues is <M>{r`-1`}</M>, so <M>{r`H`}</M> can’t be a turn. Turns have determinant 1.</>}
      />
    ),
  },
  {
    id: "oq-b7", band: 2,
    statement: <>Use Gram-Schmidt on <M>{r`\mathbf a_1 = (1, 1, 1, 1)`}</M>, <M>{r`\mathbf a_2 = (5, 1, 3, 3)`}</M>, <M>{r`\mathbf a_3 = (4, 0, 1, 7)`}</M>, without dividing by any length. So{" "}
      <M>{r`\mathbf w_1 = \mathbf a_1`}</M>, and <M>{r`\mathbf w_2`}</M> and <M>{r`\mathbf w_3`}</M> are what&rsquo;s left of the other two. Find the four entries of <M>{r`\mathbf w_3`}</M>.</>,
    answer: r`-1,\ \ -1,\ \ -2,\ \ 4`, verify: "-1, -1, -2, 4",
    solution: (
      <Solve
        idea={<>Gram-Schmidt makes vectors perpendicular by taking parts away. <M>{r`\mathbf w_1`}</M> stays as it is. From <M>{r`\mathbf a_2`}</M> you subtract its shadow on <M>{r`\mathbf w_1`}</M>. From <M>{r`\mathbf a_3`}</M> you subtract its shadows on <M>{r`\mathbf w_1`}</M> <strong>and</strong> <M>{r`\mathbf w_2`}</M>. The shadow of <M>{r`\mathbf a`}</M> on <M>{r`\mathbf w`}</M> is <M>{r`\tfrac{\mathbf a \cdot \mathbf w}{\mathbf w \cdot \mathbf w}\,\mathbf w`}</M>.</>}
        steps={[
          { do: <>The shadow of <M>{r`\mathbf a_2`}</M> on <M>{r`\mathbf w_1 = (1, 1, 1, 1)`}</M> has this number in front.</>, math: r`\frac{5 + 1 + 3 + 3}{4} = \frac{12}{4} = 3` },
          { do: <>Subtract the shadow, and what’s left is at a right angle to <M>{r`\mathbf w_1`}</M>.</>, math: r`\mathbf w_2 = (5, 1, 3, 3) - 3(1, 1, 1, 1) = (2, -2, 0, 0)` },
          { do: <>Now <M>{r`\mathbf a_3`}</M>. Its number for <M>{r`\mathbf w_1`}</M>:</>, math: r`\frac{4 + 0 + 1 + 7}{4} = 3` },
          { do: <>And its number for <M>{r`\mathbf w_2`}</M>.</>, math: r`\frac{4 \cdot 2 + 0 \cdot (-2) + 0 + 0}{4 + 4} = \frac88 = 1` },
          { do: <>Subtract both shadows from <M>{r`\mathbf a_3`}</M>.</>, math: r`\mathbf w_3 = (4, 0, 1, 7) - (3, 3, 3, 3) - (2, -2, 0, 0) = (-1, -1, -2, 4)` },
        ]}
        check={<>It must be perpendicular to both. With <M>{r`\mathbf w_1`}</M>: <M>{r`-1 - 1 - 2 + 4 = 0`}</M>. With <M>{r`\mathbf w_2`}</M>: <M>{r`-2 + 2 = 0`}</M>.</>}
      />
    ),
  },
  {
    id: "oq-b8", band: 2, many: true,
    statement: <><M>A</M> is a real square matrix. Which of these facts, each on its own, prove that <M>A</M> is orthogonal?</>,
    options: opts(<>The rows of <M>A</M> have length 1 and are perpendicular to each other.</>, <><M>{r`\det A = 1`}</M></>, <>Every eigenvalue of <M>A</M> has size 1.</>, <><M>{r`(A\mathbf x)^\top(A\mathbf y) = \mathbf x^\top\mathbf y`}</M> for all <M>{r`\mathbf x`}</M> and <M>{r`\mathbf y`}</M>.</>),
    verify: "A, D",
    solution: (
      <Solve
        idea={<>“Prove” means: every matrix with this property is orthogonal. To knock a statement out, one matrix is enough that has the property and isn’t orthogonal. A good candidate is the shear <M>{r`\begin{pmatrix}1&1\\0&1\end{pmatrix}`}</M>, because its determinant and eigenvalues look harmless, while it stretches vectors.</>}
        choices={[
          <>It says <M>{r`AA^\top = I`}</M>. So <M>{r`A^\top`}</M> is the inverse of <M>{r`A`}</M>, and then <M>{r`A^\top A = I`}</M> holds as well.</>,
          <>The shear has determinant 1. But its second column is <M>{r`(1, 1)`}</M> with length <M>{r`\sqrt 2`}</M>.</>,
          <>The shear has only the eigenvalue 1, and it isn’t orthogonal.</>,
          <>Put two axes in for <M>{r`\mathbf x`}</M> and <M>{r`\mathbf y`}</M>. The left side is the dot product of two columns of <M>{r`A`}</M>. The right side is 1 if you took the same axis twice, and 0 otherwise. So the columns are orthonormal.</>,
        ]}
        right="A, D"
        check={<>All four are true for every turn. That’s the trap: a fact about turns isn’t automatically a fact that only turns have. <M>{r`\det A = 1`}</M> keeps areas, and only A and D keep lengths.</>}
      />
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
      <Solve
        idea={<>A mirror sends a point straight across. So the step from a point to its image is at right angles to the mirror: it’s a <strong>normal</strong> of the plane. One pair of points is enough to know the whole mirror. Then use <M>{r`\mathbf x \to \mathbf x - 2\tfrac{\mathbf x \cdot \mathbf n}{\mathbf n \cdot \mathbf n}\,\mathbf n`}</M>: take the part along the normal away twice.</>}
        steps={[
          { do: <>The step from the point to its image.</>, math: r`(3, 0, 0) - (1, 2, 2) = (2, -2, -2)` },
          { do: <>Any multiple does as a normal, so take a shorter one.</>, math: r`\mathbf n = (1, -1, -1), \qquad \mathbf n \cdot \mathbf n = 3` },
          { do: <>For <M>{r`\mathbf x = (0, 3, 0)`}</M>, find the part along <M>{r`\mathbf n`}</M>.</>, math: r`\frac{\mathbf x \cdot \mathbf n}{\mathbf n \cdot \mathbf n} = \frac{-3}{3} = -1` },
          { do: <>Take it away twice. Minus 2 times <M>{r`-1`}</M> is <M>{r`+2`}</M>.</>, math: r`(0, 3, 0) + 2(1, -1, -1) = (2, 1, -2)` },
        ]}
        check={<>A mirror keeps lengths: <M>{r`\sqrt{4 + 1 + 4} = 3`}</M>, like <M>{r`(0, 3, 0)`}</M>. And it keeps dot products: <M>{r`(1, 2, 2) \cdot (0, 3, 0) = 6`}</M> before, <M>{r`(3, 0, 0) \cdot (2, 1, -2) = 6`}</M> after.</>}
      />
    ),
  },
  {
    id: "oq-c2", band: 3,
    statement: <>How many orthogonal 3 by 3 matrices have only whole numbers as entries? How many of them are turns?</>,
    hints: [<span key="1">Look at one column. Its squares add up to 1.</span>, <span key="2">So each column holds a single 1 or −1. Where may the three of them stand, and how do you pair up the ones with determinant 1 and −1?</span>],
    answer: r`48,\ \ 24`, verify: "48, 24",
    technique: "whole numbers whose squares add up to 1 leave one entry",
    solution: (
      <Solve
        idea={<>Each column has length 1, so its squares add up to 1. With whole numbers there’s only one way: one entry is 1 or <M>{r`-1`}</M>, and the others are 0. So count: where can the entry stand in each column, and which signs can it have?</>}
        steps={[
          { do: <>Two columns can’t have their entry in the same row, because then their dot product would be 1 or <M>{r`-1`}</M>. So the first column has 3 rows to choose from, the second 2, the last 1.</>, math: r`3 \cdot 2 \cdot 1 = 6` },
          { do: <>Each of the three entries is 1 or <M>{r`-1`}</M>.</>, math: r`2 \cdot 2 \cdot 2 = 8` },
          { do: <>The choices of places and of signs don’t depend on each other. So multiply.</>, math: r`6 \cdot 8 = 48` },
          { do: <>A turn has determinant 1. If you change the sign of the first column, the determinant changes its sign. So the matrices come in pairs, one with 1 and one with <M>{r`-1`}</M>.</>, math: r`\frac{48}{2} = 24` },
        ]}
        check={<>The 24 turns are the ways to put a cube back into its box. Any of the 6 faces can point up, and then you can turn it into 4 positions: <M>{r`6 \cdot 4 = 24`}</M>.</>}
      />
    ),
  },
  {
    id: "oq-c3", band: 3,
    statement: <>Solve <M>{r`x + y + z + w = 8`}</M>, <M>{r`x - y + z - w = 2`}</M>, <M>{r`x + y - z - w = -4`}</M>, <M>{r`x - y - z + w = 6`}</M>.</>,
    hints: [<span key="1">You don&rsquo;t need to eliminate anything. Compare the four columns of the coefficients.</span>, <span key="2">They&rsquo;re perpendicular, each with the length 2. So the matrix is twice an orthogonal one, and you know its inverse.</span>],
    answer: r`3,\ \ -1,\ \ 2,\ \ 4`, verify: "3, -1, 2, 4",
    technique: "perpendicular columns: each unknown is one dot product",
    solution: (
      <Solve
        idea={<>You could eliminate for a long time. But look at the columns: they hold only 1 and <M>{r`-1`}</M>, and every two of them have the dot product 0. So each unknown can be found alone: take the dot product of the right side with its column, and divide by the column’s squared length, which is 4.</>}
        steps={[
          { do: <>Write down the columns that belong to <M>{r`x`}</M>, <M>{r`y`}</M>, <M>{r`z`}</M> and <M>{r`w`}</M>, and test one pair.</>, math: r`(1, 1, 1, 1), \ (1, -1, 1, -1), \ (1, 1, -1, -1), \ (1, -1, -1, 1), \qquad 1 - 1 + 1 - 1 = 0` },
          { do: <>The right side is <M>{r`(8, 2, -4, 6)`}</M>. Take it with the first column.</>, math: r`x = \frac{8 + 2 - 4 + 6}{4} = \frac{12}{4} = 3` },
          { do: <>The second column gives <M>{r`y`}</M> in the same way.</>, math: r`y = \frac{8 - 2 - 4 - 6}{4} = \frac{-4}{4} = -1` },
          { do: <>The third column gives <M>{r`z`}</M>.</>, math: r`z = \frac{8 + 2 + 4 - 6}{4} = \frac84 = 2` },
          { do: <>The fourth column gives <M>{r`w`}</M>.</>, math: r`w = \frac{8 - 2 + 4 + 6}{4} = \frac{16}{4} = 4` },
        ]}
        check={<>First equation: <M>{r`3 - 1 + 2 + 4 = 8`}</M>. Second: <M>{r`3 + 1 + 2 - 4 = 2`}</M>. Third: <M>{r`3 - 1 - 2 - 4 = -4`}</M>. Fourth: <M>{r`3 + 1 - 2 + 4 = 6`}</M>. All right.</>}
      />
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
      <Solve
        idea={<>The size of the determinant is the volume of the slanted box that the columns span. If the edges have given lengths, the box is largest when it isn’t slanted, so when the edges are at right angles. Then the volume is just the product of the lengths. (In <M>{r`A = QR`}</M>: the diagonal of <M>{r`R`}</M> holds what’s left of each column, and that’s never longer than the column.)</>}
        steps={[
          { do: <>The three columns have the lengths 2, 3 and 5.</>, math: r`2 \cdot 3 \cdot 5 = 30`, why: <>Three perpendicular columns with these lengths reach it.</> },
          { do: <>In the 4 by 4 case, a column with four entries 1 or <M>{r`-1`}</M> has the length</>, math: r`\sqrt{1 + 1 + 1 + 1} = 2` },
          { do: <>So the determinant is at most</>, math: r`2^4 = 16` },
          { do: <>Is there such a matrix with perpendicular columns? Yes: <M>{r`(1, 1, 1, 1)`}</M>, <M>{r`(1, -1, 1, -1)`}</M>, <M>{r`(1, 1, -1, -1)`}</M>, <M>{r`(1, -1, -1, 1)`}</M>. They give 16 or <M>{r`-16`}</M>, and swapping two of them turns the sign.</> },
        ]}
        check={<>The limit isn’t always reached. In the 3 by 3 case with entries 1 and <M>{r`-1`}</M>, two columns have a dot product with three odd terms, and that’s never 0. The limit would be <M>{r`\sqrt3 \cdot \sqrt3 \cdot \sqrt3 \approx 5.2`}</M>, and the largest determinant is only 4.</>}
      />
    ),
  },
];
