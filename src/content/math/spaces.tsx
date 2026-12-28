import { Solve } from "@/components/Solve";
import { M } from "@/components/Math";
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
      <Solve
        idea={<>There are only two moves with vectors. <strong>Scaling</strong>: a number in front of a vector multiplies every entry. <strong>Adding</strong>: two vectors are added entry by entry, the first entries together and the second entries together. Scaling comes before adding, just like <M>{r`2 \cdot 5 + 3 \cdot 4`}</M> is <M>{r`10 + 12`}</M>.</>}
        steps={[
          { do: <>Scale the first vector. The 2 multiplies both of its entries.</>, math: r`2(1, -3) = (2 \cdot 1,\ 2 \cdot (-3)) = (2, -6)` },
          { do: <>Scale the second vector. The 3 multiplies both of its entries.</>, math: r`3(2, 1) = (3 \cdot 2,\ 3 \cdot 1) = (6, 3)` },
          { do: <>Now add the two results, entry by entry.</>, math: r`(2, -6) + (6, 3) = (2 + 6,\ -6 + 3) = (8, -3)` },
        ]}
        check={<>Walk it on paper. From the origin go 2 right and 6 down, and from there 6 right and 3 up. You’ve gone 8 to the right in all, and you’re 3 below the start. That’s <M>{r`(8, -3)`}</M>.</>}
      />
    ),
  },
  {
    id: "vs-a2", band: 1, many: true,
    statement: <>Which sets of points in the plane are subspaces?</>,
    options: opts(<>the line <M>{r`y = 3x`}</M></>, <>the line <M>{r`y = 3x + 1`}</M></>, <>only the point <M>{r`(0, 0)`}</M></>, <>the points with <M>{r`xy = 0`}</M></>),
    verify: "A, C",
    solution: (
      <Solve
        idea={<>A <strong>subspace</strong> is a set of vectors that you can’t leave by adding or scaling. There are three tests. (1) The zero vector is in it. (2) If two vectors are in it, so is their sum. (3) If a vector is in it, so is every multiple of it, negative ones too. One failed test is enough to rule a set out. In the plane, only three kinds of sets pass: the origin alone, a line through the origin, and the whole plane.</>}
        choices={[
          <>The points look like <M>{r`(x, 3x)`}</M>. Zero: <M>{r`(0, 0)`}</M> is there, with <M>{r`x = 0`}</M>. Sum: <M>{r`(a, 3a) + (b, 3b) = (a + b,\ 3(a + b))`}</M>, so the second entry is 3 times the first again. Multiple: <M>{r`c(a, 3a) = (ca, 3ca)`}</M>, the same form. All three tests pass.</>,
          <>Put in <M>{r`x = 0`}</M> and you get <M>{r`y = 1`}</M>, not 0. The line misses the origin, so test 1 fails already. You can leave it by scaling too: <M>{r`(0, 1)`}</M> is on the line, and <M>{r`2(0, 1) = (0, 2)`}</M> isn’t.</>,
          <>The smallest subspace there is. <M>{r`(0, 0) + (0, 0) = (0, 0)`}</M>, and any multiple of <M>{r`(0, 0)`}</M> is <M>{r`(0, 0)`}</M>. You never leave it.</>,
          <><M>{r`xy = 0`}</M> means that <M>{r`x = 0`}</M> or <M>{r`y = 0`}</M>, so this set is the two axes. The origin is there, and multiples stay on their axis. But <M>{r`(1, 0) + (0, 1) = (1, 1)`}</M>, and there <M>{r`xy = 1`}</M>. The sum has left the set, so test 2 fails.</>,
        ]}
        right="A, C"
        check={<>Draw them. A is a straight line through the origin and C is the origin itself, two of the three kinds on the list. B is a line that misses the origin, and D is a cross. Neither is on the list. Notice that D contains the origin and still fails: test 1 alone is never enough to say yes.</>}
      />
    ),
  },
  {
    id: "vs-a3", band: 1,
    statement: <>Find <M>a</M> and <M>b</M> with <M>{r`a(1, 2) + b(3, 0) = (5, 4)`}</M>.</>,
    answer: r`2,\ \ 1`, verify: "2, 1",
    solution: (
      <Solve
        idea={<>Two vectors are equal only if all their entries are equal. So one equation between vectors with two entries is really two ordinary equations: one for the first entries, one for the second.</>}
        steps={[
          { do: <>Work out the left side. Scale each vector, then add entry by entry.</>, math: r`a(1, 2) + b(3, 0) = (a, 2a) + (3b, 0) = (a + 3b,\ 2a)` },
          { do: <>Set it equal to <M>{r`(5, 4)`}</M>, first entry with first entry and second with second.</>, math: r`\begin{cases}a + 3b = 5 & \quad(1)\\ 2a = 4 & \quad(2)\end{cases}` },
          { do: <>Equation (2) has only one unknown, because of the 0 in <M>{r`(3, 0)`}</M>. So start there.</>, math: r`2a = 4 \quad\Rightarrow\quad a = 2` },
          { do: <>Put <M>{r`a = 2`}</M> into equation (1).</>, math: r`2 + 3b = 5 \quad\Rightarrow\quad 3b = 3 \quad\Rightarrow\quad b = 1` },
        ]}
        check={<>Put both numbers back into the question: <M>{r`2(1, 2) + 1(3, 0) = (2, 4) + (3, 0) = (5, 4)`}</M>. That’s the vector we wanted.</>}
      />
    ),
  },
  {
    id: "vs-a4", band: 1,
    statement: <>A plane with the normal <M>{r`(2, -1, 4)`}</M> goes through <M>{r`(1, 2, 3)`}</M>. Its equation is <M>{r`2x - y + 4z = d`}</M>. What is <M>d</M>?</>,
    answer: "12", verify: "12",
    solution: (
      <Solve
        idea={<>The equation <M>{r`2x - y + 4z = d`}</M> is a test for points. Put in a point’s three numbers: if the left side gives <M>{r`d`}</M>, the point is on the plane. The numbers in front of <M>{r`x`}</M>, <M>{r`y`}</M> and <M>{r`z`}</M> are the normal, the arrow at 90° to the plane, and it only fixes the tilt. Many parallel planes share that tilt. One point is enough to say which of them it is.</>}
        steps={[
          { do: <>The point <M>{r`(1, 2, 3)`}</M> is on the plane, so its numbers must fit the equation. Put in <M>{r`x = 1`}</M>, <M>{r`y = 2`}</M> and <M>{r`z = 3`}</M>.</>, math: r`d = 2 \cdot 1 - 2 + 4 \cdot 3`, why: <>The normal has <M>{r`-1`}</M> in the middle. That’s why <M>{r`y`}</M> is subtracted once.</> },
          { do: <>Multiply first, then add and subtract from left to right.</>, math: r`d = 2 - 2 + 12 = 12` },
        ]}
        check={<>Take a step inside the plane and see if you’re still on it. A direction at 90° to the normal is <M>{r`(1, 2, 0)`}</M>, because <M>{r`2 \cdot 1 - 1 \cdot 2 + 4 \cdot 0 = 0`}</M>. From <M>{r`(1, 2, 3)`}</M> it leads to <M>{r`(2, 4, 3)`}</M>, and <M>{r`2 \cdot 2 - 4 + 4 \cdot 3 = 12`}</M> again.</>}
      />
    ),
  },
  {
    id: "vs-a5", band: 1, many: true,
    statement: <>Let <M>S</M> be the span of <M>{r`(1, 0, 0)`}</M> and <M>{r`(0, 1, 0)`}</M>. Which are true?</>,
    options: opts(<><M>{r`(3, -2, 0)`}</M> is in <M>S</M>.</>, <><M>{r`(0, 0, 1)`}</M> is in <M>S</M>.</>, <><M>{r`(0, 0, 0)`}</M> is in <M>S</M>.</>, <><M>S</M> is the plane <M>{r`z = 0`}</M>.</>),
    verify: "A, C, D",
    solution: (
      <Solve
        idea={<>The <strong>span</strong> of some vectors is everything you can build from them by scaling and adding. So write down a general mix with unknown amounts <M>{r`a`}</M> and <M>{r`b`}</M>, and look at what comes out. Every question about the span is then a question about that one formula.</>}
        steps={[
          { do: <>Scale both vectors by unknown amounts and add.</>, math: r`a(1, 0, 0) + b(0, 1, 0) = (a, 0, 0) + (0, b, 0) = (a, b, 0)` },
          { do: <>Read the result. The first entry is <M>{r`a`}</M> and the second is <M>{r`b`}</M>, and both can be any number you like. The third is 0, whatever you choose.</> },
        ]}
        choices={[
          <>Its last entry is 0, and that’s what S asks for. You can build it with <M>{r`a = 3`}</M> and <M>{r`b = -2`}</M>. So it’s in S.</>,
          <>Its last entry is 1. Every mix has a 0 there, so no choice of <M>{r`a`}</M> and <M>{r`b`}</M> can reach it.</>,
          <>Take <M>{r`a = 0`}</M> and <M>{r`b = 0`}</M>. This works for any vectors, so every span contains the origin.</>,
          <>The plane <M>{r`z = 0`}</M> is all points with last entry 0 and free first and second entries. That’s exactly the form <M>{r`(a, b, 0)`}</M>.</>,
        ]}
        right="A, C, D"
        check={<>Think of a room. <M>{r`(1, 0, 0)`}</M> is one step east and <M>{r`(0, 1, 0)`}</M> is one step north. With those two moves you can reach every spot on the floor, and never the lamp. The floor is <M>{r`z = 0`}</M>, and <M>{r`(0, 0, 1)`}</M> is a point above it.</>}
      />
    ),
  },
  {
    id: "vs-b1", band: 2,
    statement: <>For which <M>k</M> is <M>{r`(2, k, 1)`}</M> in the span of <M>{r`(1, 1, 0)`}</M> and <M>{r`(0, 1, 1)`}</M>?</>,
    answer: "3", verify: "3",
    solution: (
      <Solve
        idea={<>“In the span” means that the vector can be built from the other two. So write that sentence as an equation with unknown amounts <M>{r`a`}</M> and <M>{r`b`}</M>. It becomes three equations, one for each entry. Two of them give you <M>{r`a`}</M> and <M>{r`b`}</M>, and the third gives <M>{r`k`}</M>.</>}
        steps={[
          { do: <>Write down what “in the span” says.</>, math: r`a(1, 1, 0) + b(0, 1, 1) = (2, k, 1)` },
          { do: <>Work out the left side: multiply each vector by its amount, and add entry by entry.</>, math: r`(a, a, 0) + (0, b, b) = (a,\ a + b,\ b)` },
          { do: <>Compare it with <M>{r`(2, k, 1)`}</M>, entry by entry.</>, math: r`\begin{cases}a = 2 & \quad(1)\\ a + b = k & \quad(2)\\ b = 1 & \quad(3)\end{cases}` },
          { do: <>Equations (1) and (3) give both amounts straight away. Put them into equation (2).</>, math: r`k = 2 + 1 = 3` },
        ]}
        check={<>Use the plane instead of the amounts. Every mix is <M>{r`(a,\ a + b,\ b)`}</M>, so its middle entry is the sum of the outer two. In <M>{r`(2, 3, 1)`}</M> it is: <M>{r`2 + 1 = 3`}</M>. With any other middle number the vector would stick out of the plane.</>}
      />
    ),
  },
  {
    id: "vs-b2", band: 2, many: true,
    statement: <>Which sets are subspaces of the polynomials of degree at most 2?</>,
    options: opts(<>all <M>p</M> with <M>{r`p(2) = 0`}</M></>, <>all <M>p</M> with <M>{r`p(0) = 1`}</M></>, <>all <M>p</M> with <M>{r`p'(1) = 0`}</M></>, <>all <M>p</M> whose coefficients are whole numbers</>),
    verify: "A, C",
    solution: (
      <Solve
        idea={<>Polynomials are vectors too, since you can add them and scale them. A polynomial of degree at most 2 is <M>{r`p(x) = a + bx + cx^2`}</M>, so it’s really the list <M>{r`(a, b, c)`}</M>. The tests are the same as for arrows: the zero polynomial must be in the set, sums must stay in it, and so must all multiples. A condition of the form “something added up is 0” always passes, because <M>{r`0 + 0 = 0`}</M> and <M>{r`5 \cdot 0 = 0`}</M>.</>}
        choices={[
          <>Take two such polynomials: <M>{r`p(2) = 0`}</M> and <M>{r`q(2) = 0`}</M>. Their sum at 2 is <M>{r`p(2) + q(2) = 0 + 0 = 0`}</M>, and <M>{r`c \cdot p`}</M> at 2 is <M>{r`c \cdot 0 = 0`}</M>. In coefficients the condition is <M>{r`a + 2b + 4c = 0`}</M>, an equation with 0 on the right.</>,
          <>The zero polynomial has <M>{r`p(0) = 0`}</M>, not 1, so it’s missing. Sums leave the set as well: <M>{r`1 + 1 = 2`}</M>.</>,
          <>The derivative of a sum is the sum of the derivatives. So if <M>{r`p'(1) = 0`}</M> and <M>{r`q'(1) = 0`}</M>, then <M>{r`(p + q)'(1) = 0 + 0 = 0`}</M>. In coefficients: <M>{r`p'(x) = b + 2cx`}</M>, so <M>{r`p'(1) = b + 2c = 0`}</M>.</>,
          <>Sums are fine, since whole numbers add up to whole numbers. But you may scale by <em>any</em> number. Half of <M>{r`p(x) = x`}</M> is <M>{r`0.5x`}</M>, and 0.5 isn’t a whole number.</>,
        ]}
        right="A, C"
        check={<>Try one example each. For A take <M>{r`x - 2`}</M> and <M>{r`x^2 - 4`}</M>. Both are 0 at <M>{r`x = 2`}</M>, and their sum <M>{r`x^2 + x - 6`}</M> gives <M>{r`4 + 2 - 6 = 0`}</M> there. For D the trap is to test only with scales like 2 or 3. Always try a fraction and a negative number too.</>}
      />
    ),
  },
  {
    id: "vs-b3", band: 2, many: true,
    statement: <><M>B</M> is a fixed 2 by 2 matrix. Which sets of 2 by 2 matrices <M>A</M> are always subspaces?</>,
    options: opts(<>trace 0</>, <M>{r`A^2 = 0`}</M>, <M>{r`AB = BA`}</M>, <M>{r`\det A = 0`}</M>),
    verify: "A, C",
    solution: (
      <Solve
        idea={<>Matrices of one size can be added and scaled entry by entry, so they form a space as well. A condition gives a subspace if it stays true for sums and multiples. Conditions with “the sum of some entries is 0” do. Conditions with squares or products of entries usually don’t. To rule one out, find two matrices that fit the condition while their sum doesn’t.</>}
        steps={[
          { do: <>Get a pair ready that will help twice. Each of these has a single 1 and zeros everywhere else.</>, math: r`P = \begin{pmatrix}0&1\\0&0\end{pmatrix}, \qquad Q = \begin{pmatrix}0&0\\1&0\end{pmatrix}, \qquad P + Q = \begin{pmatrix}0&1\\1&0\end{pmatrix}` },
          { do: <>Square all three. A row of the left matrix goes along a column of the right one.</>, math: r`P^2 = \begin{pmatrix}0&0\\0&0\end{pmatrix}, \qquad Q^2 = \begin{pmatrix}0&0\\0&0\end{pmatrix}, \qquad (P + Q)^2 = \begin{pmatrix}1&0\\0&1\end{pmatrix}` },
          { do: <>And their determinants, “down the diagonal minus the other diagonal”.</>, math: r`\det P = 0 \cdot 0 - 1 \cdot 0 = 0, \qquad \det Q = 0, \qquad \det(P + Q) = 0 \cdot 0 - 1 \cdot 1 = -1` },
        ]}
        choices={[
          <>The trace is the sum of the two diagonal entries. If two matrices have trace 0, the sum of the matrices has trace <M>{r`0 + 0 = 0`}</M>, and a multiple has trace <M>{r`c \cdot 0 = 0`}</M>.</>,
          <><M>{r`P`}</M> and <M>{r`Q`}</M> both have the square 0, so both are in the set. Their sum has the square <M>{r`I`}</M>, so it isn’t.</>,
          <>Suppose <M>{r`A_1 B = B A_1`}</M> and <M>{r`A_2 B = B A_2`}</M>. Then <M>{r`(A_1 + A_2)B = A_1 B + A_2 B = B A_1 + B A_2 = B(A_1 + A_2)`}</M>. A number in front can be moved past <M>{r`B`}</M> as well. The zero matrix fits too: both sides are 0.</>,
          <><M>{r`P`}</M> and <M>{r`Q`}</M> have determinant 0, and their sum has <M>{r`-1`}</M>. The sum has left the set.</>,
        ]}
        right="A, C"
        check={<>Look at how the entries appear. “Trace 0” is <M>{r`a + d = 0`}</M>, and <M>{r`AB = BA`}</M> gives four equations in which each entry of <M>{r`A`}</M> stands alone, times a fixed number of <M>{r`B`}</M>. The determinant is <M>{r`ad - bc`}</M>, with entries multiplied by each other, and <M>{r`A^2`}</M> has products too. Products are what breaks the sum test.</>}
      />
    ),
  },
  {
    id: "vs-b4", band: 2,
    statement: <>For which <M>t</M> is the set of all <M>{r`(x, y, z)`}</M> with <M>{r`x + y = t^2 - 4`}</M> and <M>{r`z = (t - 2)y^2`}</M> a subspace?</>,
    answer: "2", verify: "2",
    solution: (
      <Solve
        idea={<>Use the cheapest test first. A subspace must contain the origin, so <M>{r`(0, 0, 0)`}</M> has to fit both equations. That leaves only a few values of <M>{r`t`}</M>. Then look at each one closely, because containing the origin isn’t enough: a square like <M>{r`y^2`}</M> usually breaks the other two tests.</>}
        steps={[
          { do: <>Put <M>{r`(0, 0, 0)`}</M> into the first equation. Its left side becomes 0.</>, math: r`0 + 0 = t^2 - 4 \quad\Rightarrow\quad t^2 = 4 \quad\Rightarrow\quad t = 2 \text{ or } t = -2`, why: <>The second equation holds at the origin for every <M>{r`t`}</M>, since <M>{r`0 = (t - 2) \cdot 0`}</M>. So it doesn’t rule out anything yet.</> },
          { do: <>Try <M>{r`t = -2`}</M>. The bracket is <M>{r`-2 - 2 = -4`}</M>, so the set is <M>{r`x + y = 0`}</M> with <M>{r`z = -4y^2`}</M>. Take the point with <M>{r`y = 1`}</M> and double it.</>, math: r`(-1, 1, -4) \quad\longrightarrow\quad 2(-1, 1, -4) = (-2, 2, -8), \qquad \text{but } -4 \cdot 2^2 = -16`, why: <>The doubled point would need <M>{r`z = -16`}</M>, and it has <M>{r`-8`}</M>. So the set isn’t closed under scaling, and <M>{r`t = -2`}</M> is out.</> },
          { do: <>Try <M>{r`t = 2`}</M>. The bracket is 0, so the square disappears.</>, math: r`x + y = 0, \qquad z = 0`, why: <>Both equations are plain sums with 0 on the right. That always gives a subspace.</> },
        ]}
        check={<>Describe the set for <M>{r`t = 2`}</M>. From <M>{r`x + y = 0`}</M> you get <M>{r`y = -x`}</M>, so its points are <M>{r`(x, -x, 0) = x(1, -1, 0)`}</M>. That’s all multiples of one vector, a line through the origin.</>}
      />
    ),
  },
  {
    id: "vs-b5", band: 2,
    statement: <>The planes <M>{r`x + 2y - z = 0`}</M> and <M>{r`2x + y + z = 0`}</M> meet in a line. For its vector with <M>{r`z = 3`}</M>, find <M>x</M> and <M>y</M>.</>,
    answer: r`-3,\ \ 3`, verify: "-3, 3",
    solution: (
      <Solve
        idea={<>A point on both planes has to fit both equations. That’s two equations for three unknowns, so one number stays free, and that’s why the planes meet in a whole line. The question fixes the free one, <M>{r`z = 3`}</M>. What’s left is two equations with two unknowns.</>}
        steps={[
          { do: <>Put <M>{r`z = 3`}</M> into the first equation and move the 3 to the right.</>, math: r`x + 2y - 3 = 0 \quad\Rightarrow\quad x + 2y = 3 \quad (1)` },
          { do: <>Do the same with the second.</>, math: r`2x + y + 3 = 0 \quad\Rightarrow\quad 2x + y = -3 \quad (2)` },
          { do: <>Add (1) and (2), left sides and right sides.</>, math: r`3x + 3y = 0 \quad\Rightarrow\quad y = -x \quad (3)`, why: <>Adding is a good move here, because the numbers in front of <M>{r`x`}</M> and <M>{r`y`}</M> come out equal.</> },
          { do: <>Put (3), so <M>{r`y = -x`}</M>, into (1). Then only <M>{r`x`}</M> is left.</>, math: r`x + 2(-x) = 3 \quad\Rightarrow\quad -x = 3 \quad\Rightarrow\quad x = -3` },
          { do: <>Go back to (3) with <M>{r`x = -3`}</M>.</>, math: r`y = -(-3) = 3` },
        ]}
        check={<>Put <M>{r`(-3, 3, 3)`}</M> into both planes: <M>{r`-3 + 2 \cdot 3 - 3 = 0`}</M> and <M>{r`2 \cdot (-3) + 3 + 3 = 0`}</M>. Both hold. Every other vector on that line is a multiple of it, such as <M>{r`(-1, 1, 1)`}</M>.</>}
      />
    ),
  },
  {
    id: "vs-b6", band: 2,
    statement: <>The span of <M>{r`(1, 0, 1)`}</M> and <M>{r`(0, 1, 1)`}</M> is the plane <M>{r`x + y + cz = 0`}</M>. Find <M>c</M>, and the <M>k</M> for which <M>{r`(2, 3, k)`}</M> lies in it.</>,
    answer: r`-1,\ \ 5`, verify: "-1, 5",
    solution: (
      <Solve
        idea={<>Both vectors lie in the plane, so both must fit its equation. That finds the missing number <M>{r`c`}</M>. Once the equation is known, it’s a quick test for any other vector: put it in and look whether you get 0.</>}
        steps={[
          { do: <>Put the first vector <M>{r`(1, 0, 1)`}</M> into <M>{r`x + y + cz = 0`}</M>.</>, math: r`1 + 0 + c \cdot 1 = 0 \quad\Rightarrow\quad c = -1` },
          { do: <>Make sure the second one agrees, <M>{r`(0, 1, 1)`}</M> with <M>{r`c = -1`}</M>.</>, math: r`0 + 1 - 1 = 0`, why: <>It does. If it didn’t, you’d have made a mistake, because a plane through both vectors must fit both.</> },
          { do: <>Now the equation is <M>{r`x + y - z = 0`}</M>. Put in <M>{r`(2, 3, k)`}</M>.</>, math: r`2 + 3 - k = 0 \quad\Rightarrow\quad k = 5` },
        ]}
        check={<>Build the vector from the two directions. Its first entry 2 can only come from <M>{r`(1, 0, 1)`}</M>, and its second entry 3 only from <M>{r`(0, 1, 1)`}</M>. So the mix is <M>{r`2(1, 0, 1) + 3(0, 1, 1) = (2, 3, 2 + 3) = (2, 3, 5)`}</M>, and the last entry is 5.</>}
      />
    ),
  },
  {
    id: "vs-b7", band: 2, many: true,
    statement: <><M>U</M> and <M>V</M> are subspaces of the same space. Which sets are always subspaces?</>,
    options: opts(<M>{r`U \cap V`}</M>, <M>{r`U \cup V`}</M>, <>all sums <M>{r`\mathbf u + \mathbf v`}</M> with <M>{r`\mathbf u`}</M> in <M>U</M> and <M>{r`\mathbf v`}</M> in <M>V</M></>, <>everything outside <M>U</M></>),
    verify: "A, C",
    solution: (
      <Solve
        idea={<>Read the signs first. <M>{r`U \cap V`}</M> is everything that’s in <em>both</em>. <M>{r`U \cup V`}</M> is everything that’s in at least one of them. Then run the three tests on a general member: is zero in it, does a sum stay in it, does a multiple stay in it? To rule a set out, two lines in the plane are a good example to try.</>}
        choices={[
          <>Zero is in both, so it’s in <M>{r`U \cap V`}</M>. If two vectors are in both, their sum is in <M>{r`U`}</M> (because <M>{r`U`}</M> is a subspace) and in <M>{r`V`}</M> (because <M>{r`V`}</M> is one). So it’s in both again. The same goes for multiples.</>,
          <>Let <M>{r`U`}</M> be the <M>{r`x`}</M>-axis and <M>{r`V`}</M> the <M>{r`y`}</M>-axis. <M>{r`(1, 0)`}</M> is in the union and so is <M>{r`(0, 1)`}</M>. Their sum <M>{r`(1, 1)`}</M> is on neither axis. It only works if one of the two lies inside the other.</>,
          <>Take two such sums and add them: <M>{r`(\mathbf u_1 + \mathbf v_1) + (\mathbf u_2 + \mathbf v_2) = (\mathbf u_1 + \mathbf u_2) + (\mathbf v_1 + \mathbf v_2)`}</M>. The first bracket is in <M>{r`U`}</M> and the second is in <M>{r`V`}</M>, so the result has the same form. Zero is <M>{r`\mathbf 0 + \mathbf 0`}</M>, and a multiple is <M>{r`c\mathbf u + c\mathbf v`}</M>.</>,
          <><M>{r`U`}</M> contains the zero vector, so what’s outside <M>{r`U`}</M> doesn’t. Test 1 fails.</>,
        ]}
        right="A, C"
        check={<>Look at all four for the two axes. A gives only the origin, a subspace. B gives a cross, which isn’t one. C gives every <M>{r`(a, 0) + (0, b) = (a, b)`}</M>, so the whole plane, a subspace. D gives the plane with a line cut out of it, which isn’t one.</>}
      />
    ),
  },
  {
    id: "vs-b8", band: 2,
    statement: <>Where does the line through <M>{r`(1, 2, 0)`}</M> and <M>{r`(3, 0, 4)`}</M> meet the plane <M>{r`x + y + z = 9`}</M>?</>,
    answer: r`(4, -1, 6)`, verify: "4, -1, 6",
    solution: (
      <Solve
        idea={<>A line through two points <M>{r`P`}</M> and <M>{r`Q`}</M> is “start at <M>{r`P`}</M> and walk some amount <M>{r`t`}</M> in the direction from <M>{r`P`}</M> to <M>{r`Q`}</M>”. Every point of it then has just one unknown, <M>{r`t`}</M>. The plane is a test: its equation tells you for which <M>{r`t`}</M> you’ve arrived.</>}
        steps={[
          { do: <>Find the direction. Subtract the start from the goal, entry by entry.</>, math: r`(3, 0, 4) - (1, 2, 0) = (2, -2, 4)` },
          { do: <>Write down a general point of the line: the start plus <M>{r`t`}</M> times the direction.</>, math: r`(1, 2, 0) + t(2, -2, 4) = (1 + 2t,\ 2 - 2t,\ 4t)` },
          { do: <>This point is on the plane if its three entries add up to 9.</>, math: r`(1 + 2t) + (2 - 2t) + 4t = 9` },
          { do: <>Collect. The <M>{r`2t`}</M> and the <M>{r`-2t`}</M> cancel.</>, math: r`3 + 4t = 9 \quad\Rightarrow\quad 4t = 6 \quad\Rightarrow\quad t = 1.5` },
          { do: <>Put <M>{r`t = 1.5`}</M> into the general point.</>, math: r`(1 + 2 \cdot 1.5,\ 2 - 2 \cdot 1.5,\ 4 \cdot 1.5) = (4, -1, 6)` },
        ]}
        check={<>The sum is <M>{r`4 - 1 + 6 = 9`}</M>, so it’s on the plane. Is 1.5 believable? At the first point (<M>{r`t = 0`}</M>) the entries add up to 3, and at the second (<M>{r`t = 1`}</M>) to 7. Each step adds 4, so 9 comes half a step after the second point.</>}
      />
    ),
  },
  {
    id: "vs-c1", band: 3,
    statement: <>The set of all <M>{r`(x, y, z)`}</M> with <M>{r`(x + y - 2z)^2 + (y - z)^2 = 0`}</M> is a subspace. Find its vector with <M>{r`z = 1`}</M>: <M>x</M> and <M>y</M>.</>,
    hints: [<span key="1">It has squares in it and is a subspace anyway. When is a sum of squares 0?</span>, <span key="2">Only when each square is 0. So you really have two linear equations.</span>],
    answer: r`1,\ \ 1`, verify: "1, 1",
    technique: "a sum of squares is 0 only if every square is",
    solution: (
      <Solve
        idea={<>A square is never negative. So if two squares add up to 0, neither of them can be above 0: both have to be exactly 0. One ugly equation with squares turns into two simple ones. That’s why this set is a subspace although you see squares in it.</>}
        steps={[
          { do: <>Two squares add up to 0 only if both are 0. So each bracket has to be 0.</>, math: r`\begin{cases}x + y - 2z = 0 & \quad(1)\\ y - z = 0 & \quad(2)\end{cases}` },
          { do: <>The question wants <M>{r`z = 1`}</M>. Put it into equation (2).</>, math: r`y - 1 = 0 \quad\Rightarrow\quad y = 1` },
          { do: <>Put <M>{r`y = 1`}</M> and <M>{r`z = 1`}</M> into equation (1).</>, math: r`x + 1 - 2 = 0 \quad\Rightarrow\quad x = 1` },
        ]}
        check={<>Put <M>{r`(1, 1, 1)`}</M> into the original: <M>{r`(1 + 1 - 2)^2 + (1 - 1)^2 = 0 + 0 = 0`}</M>. And why is the whole set a subspace? With any <M>{r`z`}</M> you get <M>{r`y = z`}</M> and <M>{r`x = z`}</M>, so its points are <M>{r`z(1, 1, 1)`}</M>, a line through the origin. Machine learning uses the same trick: the squared length of <M>{r`A\mathbf x`}</M> is 0 exactly when <M>{r`A\mathbf x`}</M> itself is <M>{r`\mathbf 0`}</M>.</>}
      />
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
      <Solve
        idea={<>Turn each condition into equations and look at the right-hand side. If every equation says “a sum of entries is 0”, the set is a subspace: adding two matrices adds their sums, <M>{r`0 + 0 = 0`}</M>. “These sums are equal” is such an equation as well, because you can subtract: row sum 1 minus row sum 2 is 0. “The sum is 1” isn’t.</>}
        choices={[
          <>Add two such matrices, and each row sum becomes <M>{r`0 + 0 = 0`}</M>. Scale one by <M>{r`c`}</M>, and each row sum becomes <M>{r`c \cdot 0 = 0`}</M>.</>,
          <>If all rows of the first matrix add up to 5, and all rows of the second to 7, then all rows of their sum add up to 12. They are still equal to each other. The common number may change, and nobody asked for it to stay.</>,
          <>The zero matrix has row sums 0, not 1, so it’s missing. Add two matrices with row sums 1, and the row sums are 2.</>,
          <>The same reasoning as for B, only with six sums instead of three. If they’re all 5 in the first matrix and all 7 in the second, they’re all 12 in the sum. Magic squares are matrices like that.</>,
        ]}
        right="A, B, D"
        check={<>Try one matrix for B and C. The matrix full of ones has row sums 3, 3, 3, so it’s in B. Double it: 6, 6, 6, still equal. Divide it by 3 and it’s in C, with row sums 1, 1, 1. Double that: 2, 2, 2, and it’s out of C.</>}
      />
    ),
  },
  {
    id: "vs-c3", band: 3,
    statement: <><M>{r`\mathbf u + \mathbf v = (1, 2, 3)`}</M>, <M>{r`\mathbf v + \mathbf w = (3, 2, 1)`}</M> and <M>{r`\mathbf w + \mathbf u = (2, 2, 2)`}</M>. Find <M>{r`\mathbf u`}</M>.</>,
    hints: [<span key="1">You don&rsquo;t need <M>{r`\mathbf v`}</M> or <M>{r`\mathbf w`}</M>. What do you get when you add all three?</span>, <span key="2">Twice the total. Take away the one that has no <M>{r`\mathbf u`}</M>.</span>],
    answer: r`(0, 1, 2)`, verify: "0, 1, 2",
    technique: "add everything, halve, subtract",
    solution: (
      <Solve
        idea={<>You could write nine equations for nine unknown numbers. But look at the left sides together: each of <M>{r`\mathbf u`}</M>, <M>{r`\mathbf v`}</M> and <M>{r`\mathbf w`}</M> appears in exactly two of them. So add all three equations. That gives twice the sum of everything, and from the whole you get each part by taking the other two away.</>}
        steps={[
          { do: <>Add the three left sides and the three right sides.</>, math: r`\begin{gathered}2\mathbf u + 2\mathbf v + 2\mathbf w = (1, 2, 3) + (3, 2, 1) + (2, 2, 2)\\ = (6, 6, 6)\end{gathered}` },
          { do: <>On the left each vector stands twice. So halve both sides.</>, math: r`\mathbf u + \mathbf v + \mathbf w = (3, 3, 3)` },
          { do: <>We want <M>{r`\mathbf u`}</M> alone, so <M>{r`\mathbf v + \mathbf w`}</M> has to go. We know it: it’s the second equation.</>, math: r`\mathbf u = (3, 3, 3) - (3, 2, 1) = (0, 1, 2)` },
        ]}
        check={<>Find the other two the same way. <M>{r`\mathbf v = (3, 3, 3) - (2, 2, 2) = (1, 1, 1)`}</M> and <M>{r`\mathbf w = (3, 3, 3) - (1, 2, 3) = (2, 1, 0)`}</M>. Now test the first equation: <M>{r`\mathbf u + \mathbf v = (0, 1, 2) + (1, 1, 1) = (1, 2, 3)`}</M>. It fits.</>}
      />
    ),
  },
  {
    id: "vs-c4", band: 3,
    statement: <>A plane contains the origin and the line in which <M>{r`x + y + z = 1`}</M> and <M>{r`2x - y + z = 3`}</M> meet. Its equation is <M>{r`x + by + cz = 0`}</M>. Find <M>b</M> and <M>c</M>.</>,
    hints: [<span key="1">You could find two points of the line. But every point of it satisfies both equations, and so every combination of them.</span>, <span key="2">Combine the two so that the right side becomes 0.</span>],
    answer: r`4,\ \ 2`, verify: "4, 2",
    technique: "combine the equations until the constant is gone",
    solution: (
      <Solve
        idea={<>A point on the line fits both equations. So it also fits every combination of them, for example “3 times the first minus the second”. Each combination is another plane through the same line. We want the one plane among them that contains the origin, and that’s the one with 0 on the right. So combine the two equations until the right side is 0.</>}
        steps={[
          { do: <>The right sides are 1 and 3. Multiply the first equation by 3, so that both are 3.</>, math: r`3x + 3y + 3z = 3` },
          { do: <>Subtract the second equation. On the right you get <M>{r`3 - 3 = 0`}</M>.</>, math: r`(3x + 3y + 3z) - (2x - y + z) = 0` },
          { do: <>Collect the left side. Minus a minus is plus, so <M>{r`3y - (-y) = 4y`}</M>.</>, math: r`x + 4y + 2z = 0`, why: <>It’s already in the form <M>{r`x + by + cz = 0`}</M>, so <M>{r`b = 4`}</M> and <M>{r`c = 2`}</M>.</> },
        ]}
        check={<>Take a point of the line. With <M>{r`y = 0`}</M> the two equations are <M>{r`x + z = 1`}</M> and <M>{r`2x + z = 3`}</M>, so <M>{r`x = 2`}</M> and <M>{r`z = -1`}</M>. The point <M>{r`(2, 0, -1)`}</M> gives <M>{r`2 + 4 \cdot 0 + 2 \cdot (-1) = 0`}</M>, so it’s in the new plane too.</>}
      />
    ),
  },
];
