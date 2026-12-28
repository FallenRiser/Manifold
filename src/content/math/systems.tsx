import { Solve } from "@/components/Solve";
import { M } from "@/components/Math";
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
      <Solve
        idea={<>The rank is the number of pivots, and two questions decide everything. <strong>Does every row have a pivot?</strong> Then no row can turn into “0 = something”, so there’s a solution for every right side. <strong>Does every column have a pivot?</strong> Then no unknown is free, so there’s never more than one solution.</>}
        steps={[
          { do: <>Count the pivots against the rows.</>, math: r`3 \text{ pivots}, \quad 3 \text{ rows} \quad\Rightarrow\quad \text{every row has one}` },
          { do: <>Count them against the columns.</>, math: r`3 \text{ pivots}, \quad 4 \text{ columns} \quad\Rightarrow\quad 4 - 3 = 1 \text{ free unknown}` },
        ]}
        choices={[
          <>No row is left without a pivot, so no contradiction can appear. There’s always a solution.</>,
          <>One unknown is free. Each value you give it leads to another solution, and there are infinitely many values.</>,
          <>The free unknown is there for every <M>{r`\mathbf b`}</M>. So “exactly one” never happens.</>,
          <>The null space is the set of solutions of <M>{r`A\mathbf x = \mathbf 0`}</M>. One free unknown means one direction.</>,
        ]}
        right="A, B, D"
        check={<>Take the simplest matrix of that kind, <M>{r`\begin{pmatrix}1&0&0&0\\0&1&0&0\\0&0&1&0\end{pmatrix}`}</M>. The system says <M>{r`x_1 = b_1`}</M>, <M>{r`x_2 = b_2`}</M>, <M>{r`x_3 = b_3`}</M>, and nothing at all about <M>{r`x_4`}</M>. So it can always be solved, and always in infinitely many ways.</>}
      />
    ),
  },
  {
    id: "sy-a2", band: 1,
    statement: <>For which <M>k</M> do <M>{r`2x + 3y = 5`}</M> and <M>{r`4x + ky = 1`}</M> have no solution?</>,
    answer: "6", verify: "6",
    solution: (
      <Solve
        idea={<>Two equations with two unknowns are two lines. They have no common point only if they’re parallel: the left sides are multiples of each other, but the right sides don’t follow with the same factor. Elimination shows it as a row “0 = something”.</>}
        steps={[
          { do: <>Clear the <M>{r`x`}</M> in the second equation: subtract 2 times the first.</>, math: r`(4x + ky) - (4x + 6y) = 1 - 10 \quad\Rightarrow\quad (k - 6)y = -9` },
          { do: <>If <M>{r`k - 6`}</M> isn’t 0, you can divide and get exactly one <M>{r`y`}</M>. So the only dangerous value is this one.</>, math: r`k = 6` },
          { do: <>Put it in.</>, math: r`0 \cdot y = -9`, why: <>No <M>{r`y`}</M> can do that. So for <M>{r`k = 6`}</M> there’s no solution.</> },
        ]}
        check={<>With <M>{r`k = 6`}</M> the second left side is <M>{r`4x + 6y = 2(2x + 3y)`}</M>, twice the first. So it would have to be <M>{r`2 \cdot 5 = 10`}</M>. But the equation says 1. Two parallel lines.</>}
      />
    ),
  },
  {
    id: "sy-a3", band: 1,
    statement: <>A solvable system has 4 equations, 5 unknowns and rank 3. What is the dimension of its set of solutions? And with 6 equations, 4 unknowns and rank 4?</>,
    answer: r`2,\ \ 0`, verify: "2, 0",
    solution: (
      <Solve
        idea={<>Each pivot fixes one unknown. The unknowns without a pivot are free, and each free one gives the set of solutions one more dimension. So the dimension is “unknowns minus rank”, provided there’s a solution at all.</>}
        steps={[
          { do: <>First system: 5 unknowns and rank 3.</>, math: r`5 - 3 = 2`, why: <>Two free numbers. The solutions form a plane.</> },
          { do: <>Second system: 4 unknowns and rank 4.</>, math: r`4 - 4 = 0`, why: <>Nothing is free. There’s a single solution, one point.</> },
        ]}
        check={<>The number of equations, 4 and 6, wasn’t needed. In the second system there are 6 equations but only 4 independent ones, so 2 of them merely repeat what the others say. It’s the rank that counts, not the length of the list.</>}
      />
    ),
  },
  {
    id: "sy-a4", band: 1,
    statement: <>Use Cramer&rsquo;s rule on <M>{r`3x + 2y = 12`}</M> and <M>{r`x + 4y = 14`}</M>.</>,
    answer: r`2,\ \ 3`, verify: "2, 3",
    solution: (
      <Solve
        idea={<><strong>Cramer’s rule</strong> writes each unknown as a fraction of two determinants. Below stands the determinant of the matrix. On top stands the same determinant, but with the column of that unknown replaced by the right side. It works whenever the bottom one isn’t 0.</>}
        steps={[
          { do: <>Write the matrix and find its determinant, “down the diagonal minus the other diagonal”.</>, math: r`A = \begin{pmatrix}3&2\\1&4\end{pmatrix}, \qquad \det A = 3 \cdot 4 - 2 \cdot 1 = 10` },
          { do: <>For <M>{r`x`}</M>, replace the first column by the right side <M>{r`(12, 14)`}</M>.</>, math: r`\begin{vmatrix}12&2\\14&4\end{vmatrix} = 12 \cdot 4 - 2 \cdot 14 = 48 - 28 = 20, \qquad x = \frac{20}{10} = 2` },
          { do: <>For <M>{r`y`}</M>, replace the second column.</>, math: r`\begin{vmatrix}3&12\\1&14\end{vmatrix} = 3 \cdot 14 - 12 \cdot 1 = 42 - 12 = 30, \qquad y = \frac{30}{10} = 3` },
        ]}
        check={<>Put <M>{r`(2, 3)`}</M> into both equations: <M>{r`3 \cdot 2 + 2 \cdot 3 = 12`}</M> and <M>{r`2 + 4 \cdot 3 = 14`}</M>.</>}
      />
    ),
  },
  {
    id: "sy-a5", band: 1, many: true,
    statement: <><M>A</M> is square and <M>{r`\det A \ne 0`}</M>. Which are true?</>,
    options: opts(<><M>{r`A\mathbf x = \mathbf 0`}</M> has only the solution <M>{r`\mathbf 0`}</M>.</>, <><M>{r`A\mathbf x = \mathbf b`}</M> has exactly one solution for every <M>{r`\mathbf b`}</M>.</>, <>The columns of <M>A</M> are independent.</>, <>For some <M>{r`\mathbf b`}</M> there&rsquo;s no solution.</>),
    verify: "A, B, C",
    solution: (
      <Solve
        idea={<>For a <strong>square</strong> matrix, one number answers everything. If <M>{r`\det A \ne 0`}</M>, every row and every column has a pivot, and <M>{r`A`}</M> has an inverse. So you can solve <M>{r`A\mathbf x = \mathbf b`}</M> by multiplying with <M>{r`A^{-1}`}</M> from the left: <M>{r`\mathbf x = A^{-1}\mathbf b`}</M>. That gives one answer, and only one.</>}
        choices={[
          <><M>{r`\mathbf x = A^{-1}\mathbf 0 = \mathbf 0`}</M>. There’s nothing else.</>,
          <><M>{r`\mathbf x = A^{-1}\mathbf b`}</M> exists for every <M>{r`\mathbf b`}</M>, and it’s the only one.</>,
          <>Dependent columns would mean that a mix of them, not all amounts 0, gives <M>{r`\mathbf 0`}</M>. Those amounts would be a second solution of <M>{r`A\mathbf x = \mathbf 0`}</M>, and A says there’s none.</>,
          <>That would contradict B. <M>{r`\mathbf x = A^{-1}\mathbf b`}</M> can be worked out for every <M>{r`\mathbf b`}</M>, so there’s always a solution.</>,
        ]}
        right="A, B, C"
        check={<>Try <M>{r`\begin{pmatrix}2&0\\0&3\end{pmatrix}`}</M> with determinant 6. The system is <M>{r`2x = b_1`}</M>, <M>{r`3y = b_2`}</M>. Whatever stands on the right, you divide and get exactly one <M>{r`x`}</M> and one <M>{r`y`}</M>. With a 0 in place of the 3, the determinant is 0, and <M>{r`0 \cdot y = b_2`}</M> causes trouble.</>}
      />
    ),
  },
  {
    id: "sy-b1", band: 2,
    statement: <>For which <M>k</M> does <M>{r`x + 2y = 4`}</M>, <M>{r`2x + y = 5`}</M>, <M>{r`3x + 3y = k`}</M> have a solution, and what is it?</>,
    answer: r`9,\ \ 2,\ \ 1`, verify: "9, 2, 1",
    solution: (
      <Solve
        idea={<>Three equations for two unknowns are usually too many. They fit together only if the third one follows from the others. So look at the left sides first: is the third a mix of the first two? If yes, the right side has to be the same mix.</>}
        steps={[
          { do: <>Add the left sides of the first two equations.</>, math: r`(x + 2y) + (2x + y) = 3x + 3y`, why: <>That’s exactly the left side of the third.</> },
          { do: <>So the third right side must be the sum of the first two.</>, math: r`k = 4 + 5 = 9` },
          { do: <>Now solve the first two. Take the first one twice and subtract the second.</>, math: r`(2x + 4y) - (2x + y) = 8 - 5 \quad\Rightarrow\quad 3y = 3 \quad\Rightarrow\quad y = 1` },
          { do: <>Put <M>{r`y = 1`}</M> into the first.</>, math: r`x + 2 = 4 \quad\Rightarrow\quad x = 2` },
        ]}
        check={<>The third equation: <M>{r`3 \cdot 2 + 3 \cdot 1 = 9`}</M>. As a picture, three lines pass through the one point <M>{r`(2, 1)`}</M>. For any other <M>{r`k`}</M> the third line misses it.</>}
      />
    ),
  },
  {
    id: "sy-b2", band: 2,
    statement: <>For which <M>k</M> do <M>{r`kx + y = 1`}</M> and <M>{r`x + ky = 1`}</M> have infinitely many solutions? For which none?</>,
    answer: r`1,\ \ -1`, verify: "1, -1",
    solution: (
      <Solve
        idea={<>The determinant sorts out the normal case: if it isn’t 0, there’s exactly one solution. The other two cases, none or infinitely many, both have determinant 0. So first find the values of <M>{r`k`}</M> with determinant 0, and then look at each of them separately.</>}
        steps={[
          { do: <>Find the determinant and set it to 0.</>, math: r`\begin{vmatrix}k&1\\1&k\end{vmatrix} = k^2 - 1 = 0 \quad\Rightarrow\quad k = 1 \text{ or } k = -1` },
          { do: <>Put in <M>{r`k = 1`}</M>.</>, math: r`x + y = 1, \qquad x + y = 1`, why: <>Twice the same equation. One line, and every point of it is a solution: infinitely many.</> },
          { do: <>Put in <M>{r`k = -1`}</M>, and add the two equations.</>, math: r`(-x + y) + (x - y) = 1 + 1 \quad\Rightarrow\quad 0 = 2`, why: <>A contradiction. No solution.</> },
        ]}
        check={<>Draw both cases. For <M>{r`k = 1`}</M> the two lines lie on top of each other. For <M>{r`k = -1`}</M> they are <M>{r`y = x + 1`}</M> and <M>{r`y = x - 1`}</M>, with the same slope and different heights: parallel. A determinant of 0 only tells you “not exactly one”. You always have to look further.</>}
      />
    ),
  },
  {
    id: "sy-b3", band: 2, many: true,
    statement: <><M>A</M> has 5 rows, 3 columns and rank 3. Which are true?</>,
    options: opts(<><M>{r`A\mathbf x = \mathbf b`}</M> never has more than one solution.</>, <>It has a solution for every <M>{r`\mathbf b`}</M>.</>, <>For some <M>{r`\mathbf b`}</M> it has none.</>, <><M>{r`A\mathbf x = \mathbf 0`}</M> has only the solution <M>{r`\mathbf 0`}</M>.</>),
    verify: "A, C, D",
    solution: (
      <Solve
        idea={<>A tall matrix has more equations than unknowns. Rank 3 with 3 columns means that every column has a pivot, so nothing is free. But there are 5 rows and only 3 pivots, so 2 rows end up as zeros on the left. Whether they cause a contradiction depends on the right side.</>}
        choices={[
          <>No unknown is free, so if there’s a solution, it’s the only one.</>,
          <>The two zero rows say “0 = something”. For most <M>{r`\mathbf b`}</M> that something isn’t 0. Seen another way: 3 columns reach only a subspace of dimension 3 inside a space of dimension 5.</>,
          <>That’s the same fact, said positively. Any <M>{r`\mathbf b`}</M> outside that subspace has no solution.</>,
          <><M>{r`\mathbf x = \mathbf 0`}</M> is always a solution, because <M>{r`A\mathbf 0 = \mathbf 0`}</M>. By A there’s no second one. So it’s the only one.</>,
        ]}
        right="A, C, D"
        check={<>Take <M>{r`I`}</M> with two rows of zeros below it. The system says <M>{r`x_1 = b_1`}</M>, <M>{r`x_2 = b_2`}</M>, <M>{r`x_3 = b_3`}</M>, <M>{r`0 = b_4`}</M>, <M>{r`0 = b_5`}</M>. It has one solution if <M>{r`b_4 = b_5 = 0`}</M>, and none otherwise. That’s the shape of a regression problem: many examples, few features, and usually no exact fit.</>}
      />
    ),
  },
  {
    id: "sy-b4", band: 2,
    statement: <><M>{r`(1, 2, 0)`}</M> and <M>{r`(3, 0, 4)`}</M> both solve <M>{r`A\mathbf x = \mathbf b`}</M>. Find <M>y</M> and <M>z</M> of the vector with <M>{r`x = 1`}</M> that they give you in the null space. Then find{" "}
      <M>x</M> and <M>y</M> of a solution with <M>{r`z = 2`}</M>.</>,
    answer: r`-1, 2,\ \ 2, 1`, verify: "-1, 2, 2, 1",
    solution: (
      <Solve
        idea={<>Two solutions of the same system differ by a vector of the null space: <M>{r`A\mathbf x_1 - A\mathbf x_2 = \mathbf b - \mathbf b = \mathbf 0`}</M>. And the other way round, if you add a null space vector to a solution, you get another solution. So two solutions give you a whole line of them.</>}
        steps={[
          { do: <>Subtract the first solution from the second.</>, math: r`(3, 0, 4) - (1, 2, 0) = (2, -2, 4)` },
          { do: <>This is in the null space, and so is every multiple of it. The question wants <M>{r`x = 1`}</M>, so halve it.</>, math: r`\frac12(2, -2, 4) = (1, -1, 2)`, why: <>So <M>{r`y = -1`}</M> and <M>{r`z = 2`}</M>.</> },
          { do: <>Now a solution of the system with <M>{r`z = 2`}</M>. Start from <M>{r`(1, 2, 0)`}</M> and add <M>{r`t`}</M> times the null space vector.</>, math: r`(1, 2, 0) + t(1, -1, 2) = (1 + t,\ 2 - t,\ 2t)` },
          { do: <><M>{r`z = 2`}</M> means <M>{r`2t = 2`}</M>, so <M>{r`t = 1`}</M>.</>, math: r`(1 + 1,\ 2 - 1,\ 2) = (2, 1, 2)`, why: <>So <M>{r`x = 2`}</M> and <M>{r`y = 1`}</M>.</> },
        ]}
        check={<><M>{r`t = 0`}</M> gives the first solution and <M>{r`t = 2`}</M> the second. So <M>{r`t = 1`}</M> must be the point halfway between them: <M>{r`\tfrac12(1 + 3) = 2`}</M>, <M>{r`\tfrac12(2 + 0) = 1`}</M> and <M>{r`\tfrac12(0 + 4) = 2`}</M>. It is.</>}
      />
    ),
  },
  {
    id: "sy-b5", band: 2,
    statement: <>For which <M>{r`\lambda`}</M> and <M>{r`\mu`}</M> does <M>{r`x + y + z = 6`}</M>, <M>{r`x + 2y + 3z = 10`}</M>, <M>{r`x + 3y + \lambda z = \mu`}</M> have infinitely many solutions?</>,
    answer: r`5,\ \ 14`, verify: "5, 14",
    solution: (
      <Solve
        idea={<>Three unknowns, three equations. Infinitely many solutions means that the third equation brings nothing new. In elimination that shows up as a last row of zeros, <strong>including</strong> the right side. So eliminate with the letters in, and demand that the whole last row disappears.</>}
        steps={[
          { do: <>Subtract row 1 from rows 2 and 3.</>, math: r`(0, 1, 2 \mid 4), \qquad (0, 2, \lambda - 1 \mid \mu - 6)` },
          { do: <>Subtract 2 times the new row 2 from the new row 3.</>, math: r`(0,\ 0,\ \lambda - 1 - 4 \mid \mu - 6 - 8) = (0,\ 0,\ \lambda - 5 \mid \mu - 14)` },
          { do: <>For infinitely many solutions both numbers must be 0.</>, math: r`\lambda = 5, \qquad \mu = 14`, why: <>With <M>{r`\lambda = 5`}</M> and another <M>{r`\mu`}</M>, the row says “0 = something”: no solution. With <M>{r`\lambda \ne 5`}</M> there’s exactly one.</> },
        ]}
        check={<>With these values the third equation should be a mix of the first two. Take twice the second minus the first: <M>{r`2(x + 2y + 3z) - (x + y + z) = x + 3y + 5z`}</M>, and on the right <M>{r`2 \cdot 10 - 6 = 14`}</M>. That’s exactly the third equation.</>}
      />
    ),
  },
  {
    id: "sy-b6", band: 2,
    statement: <>For which two values of <M>k</M> do <M>{r`(2 - k)x + y = 0`}</M> and <M>{r`x + (2 - k)y = 0`}</M> have a solution other than <M>{r`(0, 0)`}</M>? Give the smaller one first.</>,
    answer: r`1,\ \ 3`, verify: "1, 3",
    solution: (
      <Solve
        idea={<>With zeros on the right, <M>{r`(0, 0)`}</M> is always a solution. A second one exists only if the matrix squashes some direction, so if its determinant is 0. That gives an equation for <M>{r`k`}</M>.</>}
        steps={[
          { do: <>Write the matrix and its determinant.</>, math: r`\begin{vmatrix}2 - k&1\\1&2 - k\end{vmatrix} = (2 - k)^2 - 1` },
          { do: <>Set it to 0. A square is 1 in two cases.</>, math: r`(2 - k)^2 = 1 \quad\Rightarrow\quad 2 - k = 1 \ \text{ or } \ 2 - k = -1` },
          { do: <><M>{r`2 - k`}</M> is either 1 or <M>{r`-1`}</M>. Solve both cases.</>, math: r`k = 1 \quad \text{or} \quad k = 3` },
        ]}
        check={<>Look at the systems. For <M>{r`k = 1`}</M> both equations say <M>{r`x + y = 0`}</M>, so <M>{r`(1, -1)`}</M> is a solution. For <M>{r`k = 3`}</M> they say <M>{r`-x + y = 0`}</M> and <M>{r`x - y = 0`}</M>, so <M>{r`(1, 1)`}</M> is one. These two numbers are called the eigenvalues of <M>{r`\begin{pmatrix}2&1\\1&2\end{pmatrix}`}</M>, and a later page is all about them.</>}
      />
    ),
  },
  {
    id: "sy-b7", band: 2, many: true,
    statement: <><M>A</M> has 3 rows and 5 columns, and you know nothing else. Which are certain?</>,
    options: opts(<><M>{r`A\mathbf x = \mathbf 0`}</M> has a solution other than <M>{r`\mathbf 0`}</M>.</>, <><M>{r`A\mathbf x = \mathbf b`}</M> has a solution for every <M>{r`\mathbf b`}</M>.</>, <>There&rsquo;s never exactly one solution.</>, <>The rank of <M>A</M> is at most 3.</>),
    verify: "A, C, D",
    solution: (
      <Solve
        idea={<>You know only the shape: 3 rows and 5 columns. A pivot needs a row of its own, so there are at most 3 pivots. With 5 unknowns, at least 2 are free. Everything that follows from this is certain. Everything that needs exactly 3 pivots isn’t.</>}
        choices={[
          <>At least 2 unknowns are free. Give one of them the value 1, and you have a solution other than <M>{r`\mathbf 0`}</M>.</>,
          <>That would need a pivot in each row, so rank 3. But the zero matrix also has 3 rows and 5 columns, and it reaches only <M>{r`\mathbf 0`}</M>.</>,
          <>If there’s a solution, the free unknowns give infinitely many. If there’s none, there’s none. Exactly one can’t happen.</>,
          <>Each row can hold at most one pivot. There are 3 rows, so there are at most 3 pivots, and that’s the rank.</>,
        ]}
        right="A, C, D"
        check={<>Test all four with the zero matrix. A holds, since every <M>{r`\mathbf x`}</M> is a solution. B fails. C holds: it’s none or all. D holds, with rank 0. “Wide” rules out a unique solution, but it doesn’t promise that there is one.</>}
      />
    ),
  },
  {
    id: "sy-c1", band: 3,
    statement: <><M>A</M> has three columns and rank 2, and <M>{r`(1, 0, 2)`}</M> and <M>{r`(0, 3, 1)`}</M> solve <M>{r`A\mathbf x = \mathbf b`}</M>. Find the solution whose entries add up to 0.</>,
    hints: [<span key="1">You don&rsquo;t know <M>A</M> or <M>{r`\mathbf b`}</M>. How many free unknowns are there?</span>, <span key="2">One. So the solutions are the line through the two points.</span>],
    answer: r`(4, -9, 5)`, verify: "4, -9, 5",
    technique: "two solutions give the whole line",
    solution: (
      <Solve
        idea={<>You don’t know <M>{r`A`}</M>, and you don’t need it. Two facts are enough. The difference of two solutions lies in the null space. And with 3 columns and rank 2, the null space has dimension <M>{r`3 - 2 = 1`}</M>: it’s just the multiples of one vector. So all solutions lie on one line, and you know two points of it.</>}
        steps={[
          { do: <>Subtract the first solution from the second.</>, math: r`(0, 3, 1) - (1, 0, 2) = (-1, 3, -1)` },
          { do: <>Write down all solutions: the first one plus <M>{r`t`}</M> times this direction.</>, math: r`(1 - t,\ 3t,\ 2 - t)` },
          { do: <>Add the three entries and set the sum to 0.</>, math: r`(1 - t) + 3t + (2 - t) = 3 + t = 0 \quad\Rightarrow\quad t = -3` },
          { do: <>Put <M>{r`t = -3`}</M> into the formula for all solutions.</>, math: r`(1 + 3,\ -9,\ 2 + 3) = (4, -9, 5)` },
        ]}
        check={<>The sum is <M>{r`4 - 9 + 5 = 0`}</M>. And is it on the line? From <M>{r`(1, 0, 2)`}</M> to <M>{r`(4, -9, 5)`}</M> the step is <M>{r`(3, -9, 3)`}</M>, and that’s <M>{r`-3`}</M> times <M>{r`(-1, 3, -1)`}</M>.</>}
      />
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
      <Solve
        idea={<>The three equations have the same pattern, with the <M>{r`k`}</M> moving along. So treat them all alike: add them. That gives the sum <M>{r`s = x + y + z`}</M> at once. And each equation is also “<M>{r`s`}</M> plus <M>{r`(k - 1)`}</M> times one unknown”, so you can read off each unknown from <M>{r`s`}</M>.</>}
        steps={[
          { do: <>Add all three equations. Each unknown appears once with <M>{r`k`}</M> and twice with 1.</>, math: r`(k + 2)(x + y + z) = 3` },
          { do: <>If <M>{r`k = -2`}</M>, this says <M>{r`0 = 3`}</M>. No solution.</>, math: r`k = -2 \text{: none}` },
          { do: <>Rewrite the first equation with <M>{r`s = x + y + z`}</M>.</>, math: r`kx + y + z = s + (k - 1)x = 1` },
          { do: <>For <M>{r`k = 1`}</M> the bracket is 0, and all three equations say <M>{r`s = 1`}</M>. That’s a single plane.</>, math: r`k = 1 \text{: infinitely many}` },
          { do: <>For any other <M>{r`k`}</M> all three unknowns solve the same equation, so they’re equal. Put <M>{r`k = 3`}</M> into the sum.</>, math: r`5 \cdot 3x = 3 \quad\Rightarrow\quad x = \frac15` },
        ]}
        check={<>Put <M>{r`x = y = z = \tfrac15`}</M> into the first equation with <M>{r`k = 3`}</M>: <M>{r`\tfrac35 + \tfrac15 + \tfrac15 = 1`}</M>. And for <M>{r`k = -2`}</M>, add the three left sides once more: <M>{r`-2x + y + z`}</M> and its two partners cancel completely, while the right sides give 3.</>}
      />
    ),
  },
  {
    id: "sy-c3", band: 3,
    statement: <><M>A</M> has 3 columns. For some right side, <M>{r`A\mathbf x = \mathbf b`}</M> has exactly one solution. For another one it has none. What is the smallest number of rows that <M>A</M> can have?</>,
    hints: [<span key="1">What does &ldquo;exactly one&rdquo; say about the columns?</span>, <span key="2">So the rank is 3. When can a matrix of rank 3 miss a right side?</span>],
    answer: "4", verify: "4",
    technique: "translate each sentence into a rank",
    solution: (
      <Solve
        idea={<>Translate each sentence into pivots. “Exactly one solution” means that no unknown is free: every column has a pivot. “None for some right side” means that some row has no pivot. So you need 3 pivots for the 3 columns, and still a row left over.</>}
        steps={[
          { do: <>Three columns with a pivot each give the rank.</>, math: r`\text{rank} = 3` },
          { do: <>With 3 rows, each row would have a pivot as well. Then there’d be a solution for every right side, and the second sentence would be false.</> },
          { do: <>So there must be at least one more row than pivots.</>, math: r`3 + 1 = 4 \text{ rows}` },
        ]}
        check={<>Is 4 really enough? Take <M>{r`I`}</M> with a row of zeros below it: <M>{r`x = b_1`}</M>, <M>{r`y = b_2`}</M>, <M>{r`z = b_3`}</M>, <M>{r`0 = b_4`}</M>. For <M>{r`\mathbf b = (0, 0, 0, 0)`}</M> there’s exactly one solution, and for <M>{r`\mathbf b = (0, 0, 0, 1)`}</M> there’s none. It works.</>}
      />
    ),
  },
  {
    id: "sy-c4", band: 3,
    statement: <>3 pens, 7 pads and 1 bag cost 315. 4 pens, 10 pads and 1 bag cost 420. What do one pen, one pad and one bag cost together?</>,
    hints: [<span key="1">Two equations and three unknowns, so the single prices can&rsquo;t be found. But you don&rsquo;t need them.</span>, <span key="2">Which combination of the two equations has the coefficients 1, 1, 1?</span>],
    answer: "105", verify: "105",
    technique: "build the wanted combination from the equations",
    solution: (
      <Solve
        idea={<>Two equations and three unknown prices: you can’t find each price. But nobody asks for them. You want <M>{r`x + y + z`}</M>, and that may be a mix of the two equations even when the single prices aren’t. So look for amounts <M>{r`a`}</M> and <M>{r`b`}</M> with “<M>{r`a`}</M> times the first plus <M>{r`b`}</M> times the second <M>{r`= x + y + z`}</M>”.</>}
        steps={[
          { do: <>Write both down, with <M>{r`x`}</M> for a pen, <M>{r`y`}</M> for a pad and <M>{r`z`}</M> for a bag.</>, math: r`\begin{cases}3x + 7y + z = 315 & \quad(1)\\ 4x + 10y + z = 420 & \quad(2)\end{cases}` },
          { do: <>Compare the pens and the bags in <M>{r`a \cdot (1) + b \cdot (2)`}</M>. We want one of each.</>, math: r`3a + 4b = 1, \qquad a + b = 1` },
          { do: <>From the second, <M>{r`a = 1 - b`}</M>. Put it into the first: <M>{r`3 - 3b + 4b = 1`}</M>.</>, math: r`b = -2, \qquad a = 3` },
          { do: <>See if the pads fit as well.</>, math: r`3 \cdot 7 - 2 \cdot 10 = 1`, why: <>They do. So 3 times (1) minus 2 times (2) is exactly one of each.</> },
          { do: <>Do the same with the prices.</>, math: r`3 \cdot 315 - 2 \cdot 420 = 945 - 840 = 105` },
        ]}
        check={<>Pick any price for a pad, say <M>{r`y = 10`}</M>. Then (2) minus (1) says <M>{r`x + 3y = 105`}</M>, so <M>{r`x = 75`}</M>, and <M>{r`z = 315 - 225 - 70 = 20`}</M>. The sum is <M>{r`75 + 10 + 20 = 105`}</M>. With <M>{r`y = 20`}</M>: <M>{r`x = 45`}</M>, <M>{r`z = 40`}</M>, and again <M>{r`45 + 20 + 40 = 105`}</M>. The single prices change, and the sum doesn’t.</>}
      />
    ),
  },
];
