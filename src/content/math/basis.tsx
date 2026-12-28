import { Solve } from "@/components/Solve";
import { M } from "@/components/Math";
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
      <Solve
        idea={<>Two vectors are <strong>dependent</strong> when one is a multiple of the other, so when they lie on the same line. Then there’s one number that turns every entry of the first into the matching entry of the second. One pair of entries tells you that number, and all the others have to use it too.</>}
        steps={[
          { do: <>Compare the first entries of <M>{r`(3, 6)`}</M> and <M>{r`(1, k)`}</M>. To get from 1 to 3 you multiply by 3.</>, math: r`(3, 6) = 3 \cdot (1, k) = (3, 3k)` },
          { do: <>The second entries must agree as well.</>, math: r`3k = 6 \quad\Rightarrow\quad k = 2` },
          { do: <>Now <M>{r`(2, 3, 1)`}</M> and <M>{r`(6, 9, k)`}</M>. From 2 to 6 the factor is 3, and from 3 to 9 it’s 3 as well, so they fit so far.</>, math: r`(6, 9, k) = 3 \cdot (2, 3, 1) = (6, 9, 3)` },
          { do: <>The whole vector was tripled, so the last entry is 3 times 1.</>, math: r`k = 3` },
        ]}
        check={<>With <M>{r`k = 2`}</M> the first pair is <M>{r`(3, 6)`}</M> and <M>{r`(1, 2)`}</M>, and both have a second entry that’s twice the first. With <M>{r`k = 3`}</M> the second pair is <M>{r`(2, 3, 1)`}</M> and <M>{r`(6, 9, 3)`}</M>, each entry tripled. For any other <M>{r`k`}</M> the last entry would need another factor, and then the vectors point in different directions.</>}
      />
    ),
  },
  {
    id: "bd-a2", band: 1, many: true,
    statement: <>Which sets are a basis of the plane?</>,
    options: opts(<M>{r`(1, 0), (1, 1)`}</M>, <M>{r`(1, 2), (2, 4)`}</M>, <M>{r`(1, 0), (0, 1), (1, 1)`}</M>, <M>{r`(2, 3), (3, 2)`}</M>),
    verify: "A, D",
    solution: (
      <Solve
        idea={<>A <strong>basis</strong> of a space is a set of vectors that reaches everything (it spans the space) with nothing to spare (it’s independent). The plane has dimension 2, so every basis of it has exactly 2 vectors. And two vectors are independent if neither is a multiple of the other.</>}
        choices={[
          <>Two vectors, and <M>{r`(1, 1)`}</M> isn’t a multiple of <M>{r`(1, 0)`}</M>, since that would have a 0 at the end. You can reach any point: <M>{r`(x, y) = (x - y)(1, 0) + y(1, 1)`}</M>.</>,
          <><M>{r`(2, 4) = 2(1, 2)`}</M>. Both lie on one line, so all their combinations stay on that line.</>,
          <>Three vectors are one too many. They do reach everything, but <M>{r`(1, 1) = (1, 0) + (0, 1)`}</M> is spare. Then each point can be reached in more than one way, and that’s what a basis rules out.</>,
          <>If <M>{r`(3, 2)`}</M> were <M>{r`c \cdot (2, 3)`}</M>, the first entries would say <M>{r`c = 1.5`}</M> and the second <M>{r`c = \tfrac23`}</M>. So they’re independent, and two of them are enough.</>,
        ]}
        right="A, D"
        check={<>For two vectors in the plane there’s a quick number: “first times fourth minus second times third”. It’s 0 exactly when they lie on one line. A: <M>{r`1 \cdot 1 - 0 \cdot 1 = 1`}</M>. B: <M>{r`1 \cdot 4 - 2 \cdot 2 = 0`}</M>. D: <M>{r`2 \cdot 2 - 3 \cdot 3 = -5`}</M>. Only B gives 0.</>}
      />
    ),
  },
  {
    id: "bd-a3", band: 1,
    statement: <>What is the dimension of the space of 2 by 3 matrices? Of the polynomials of degree at most 4?</>,
    answer: r`6,\ \ 5`, verify: "6, 5",
    solution: (
      <Solve
        idea={<>The <strong>dimension</strong> is how many numbers you can choose freely to describe one member of the space. For arrows with 3 entries it’s 3. Matrices and polynomials work the same way: count the free numbers.</>}
        steps={[
          { do: <>A 2 by 3 matrix has 2 rows with 3 entries each. Every entry is free.</>, math: r`2 \cdot 3 = 6`, why: <>A basis is the six matrices with a single 1 and zeros everywhere else.</> },
          { do: <>A polynomial of degree at most 4 is written with these coefficients.</>, math: r`a_0 + a_1x + a_2x^2 + a_3x^3 + a_4x^4` },
          { do: <>Count them, from <M>{r`a_0`}</M> to <M>{r`a_4`}</M>.</>, math: r`5`, why: <>A basis is <M>{r`1, x, x^2, x^3, x^4`}</M>.</> },
        ]}
        check={<>The usual slip is to say 4 for the polynomials, because the degree is 4. Try degree at most 1: those are the straight lines <M>{r`a_0 + a_1x`}</M>, with two free numbers, the start and the slope. So it’s always one more than the degree, because of the constant.</>}
      />
    ),
  },
  {
    id: "bd-a4", band: 1,
    statement: <>What are the coordinates of <M>{r`(4, 2)`}</M> in the basis <M>{r`(1, 1)`}</M>, <M>{r`(2, 0)`}</M>?</>,
    answer: r`2,\ \ 1`, verify: "2, 1",
    solution: (
      <Solve
        idea={<>The <strong>coordinates</strong> of a vector in a basis are the amounts you need: how much of the first basis vector, how much of the second. So write the vector as a mix with unknown amounts <M>{r`a`}</M> and <M>{r`b`}</M>, and solve.</>}
        steps={[
          { do: <>Coordinates are the amounts in a mix. So write down the mix with two unknown amounts.</>, math: r`a(1, 1) + b(2, 0) = (4, 2)` },
          { do: <>Work out the left side: <M>{r`(a + 2b,\ a)`}</M>. Compare the entries.</>, math: r`\begin{cases}a + 2b = 4 & \quad(1)\\ a = 2 & \quad(2)\end{cases}` },
          { do: <>Equation (2) gives <M>{r`a`}</M> straight away. Put it into (1).</>, math: r`2 + 2b = 4 \quad\Rightarrow\quad 2b = 2 \quad\Rightarrow\quad b = 1` },
        ]}
        check={<>Build the vector: <M>{r`2(1, 1) + 1(2, 0) = (2, 2) + (2, 0) = (4, 2)`}</M>. The coordinates <M>{r`(2, 1)`}</M> and the vector <M>{r`(4, 2)`}</M> describe the same arrow. Only the measuring sticks are different.</>}
      />
    ),
  },
  {
    id: "bd-a5", band: 1, many: true,
    statement: <>Which are always true for vectors with three entries?</>,
    options: opts(<>Four of them are dependent.</>, <>Two of them can span the whole space.</>, <>A set that contains <M>{r`\mathbf 0`}</M> is dependent.</>, <>Three independent ones are a basis.</>),
    verify: "A, C, D",
    solution: (
      <Solve
        idea={<>Vectors with three entries live in a space of dimension 3. That one number answers a lot of questions. <strong>More</strong> than 3 vectors are always dependent. <strong>Fewer</strong> than 3 can’t reach everything. And with <strong>exactly</strong> 3, being independent and spanning the space come together: one gives you the other.</>}
        choices={[
          <>There’s only room for 3 independent directions. A fourth vector is always a mix of others, or the first three were dependent already.</>,
          <>Two vectors reach a plane at most, or a line if they’re multiples of each other. The space around that plane is out of reach.</>,
          <>Dependent means: some amounts, not all 0, give the zero vector. Take the amount 1 of <M>{r`\mathbf 0`}</M> and the amount 0 of everything else. The result is <M>{r`\mathbf 0`}</M>, and one amount isn’t 0.</>,
          <>Three independent vectors give three separate directions, so they reach a space of dimension 3. That’s everything.</>,
        ]}
        right="A, C, D"
        check={<>Picture a room. Two directions, say along two walls, let you reach every spot on the floor and never the ceiling (B). Add “up”, and you reach the whole room (D). Any fourth direction, such as a diagonal, is already a mix of those three (A).</>}
      />
    ),
  },
  {
    id: "bd-b1", band: 2,
    statement: <>For which two values of <M>k</M> are <M>{r`(1, 1, k)`}</M>, <M>{r`(1, k, 1)`}</M> and <M>{r`(k, 1, 1)`}</M> dependent? Give the smaller one first.</>,
    answer: r`-2,\ \ 1`, verify: "-2, 1",
    solution: (
      <Solve
        idea={<>Three vectors are dependent if some mix of them, not with all amounts 0, gives <M>{r`\mathbf 0`}</M>. These three have a pattern: the same numbers 1, 1 and <M>{r`k`}</M>, only shifted round. So before you calculate anything, try the obvious mixes: are two of them equal? What does their sum look like?</>}
        steps={[
          { do: <>Look for equal vectors. The first and second are equal if <M>{r`k = 1`}</M>, and then all three are <M>{r`(1, 1, 1)`}</M>.</>, math: r`k = 1: \quad (1, 1, 1) - (1, 1, 1) = (0, 0, 0)` },
          { do: <>Now add all three. In each entry you get two 1s and one <M>{r`k`}</M>.</>, math: r`(1, 1, k) + (1, k, 1) + (k, 1, 1) = (k + 2,\ k + 2,\ k + 2)` },
          { do: <>That’s <M>{r`\mathbf 0`}</M> if <M>{r`k + 2 = 0`}</M>.</>, math: r`k = -2` },
          { do: <>The question says that there are two values, so we have both. In order of size they are <M>{r`-2`}</M> and <M>{r`1`}</M>.</>, math: r`-2, \quad 1` },
        ]}
        check={<>The determinant proves that there are no others. It works out as <M>{r`-(k - 1)^2(k + 2)`}</M>, and it’s 0 only for <M>{r`k = 1`}</M> and <M>{r`k = -2`}</M>. Test <M>{r`k = -2`}</M> with real numbers: <M>{r`(1, 1, -2) + (1, -2, 1) + (-2, 1, 1) = (0, 0, 0)`}</M>.</>}
      />
    ),
  },
  {
    id: "bd-b2", band: 2,
    statement: <>What are the coordinates of <M>{r`3 + 4x + 5x^2`}</M> in the basis <M>{r`1 + x`}</M>, <M>{r`x + x^2`}</M>, <M>{r`1 + x^2`}</M>?</>,
    answer: r`1,\ \ 3,\ \ 2`, verify: "1, 3, 2",
    solution: (
      <Solve
        idea={<>A polynomial is a list of coefficients, so this is the same task as with arrows. Write the polynomial as a mix of the three basis polynomials with unknown amounts <M>{r`a`}</M>, <M>{r`b`}</M> and <M>{r`c`}</M>. Then compare the constants, the <M>{r`x`}</M>-terms and the <M>{r`x^2`}</M>-terms.</>}
        steps={[
          { do: <>Write the mix and sort it by powers of <M>{r`x`}</M>.</>, math: r`a(1 + x) + b(x + x^2) + c(1 + x^2) = (a + c) + (a + b)x + (b + c)x^2` },
          { do: <>It has to equal <M>{r`3 + 4x + 5x^2`}</M>. Compare.</>, math: r`\begin{cases}a + c = 3 & \quad(1)\\ a + b = 4 & \quad(2)\\ b + c = 5 & \quad(3)\end{cases}` },
          { do: <>Each unknown appears exactly twice, so add all three equations and halve.</>, math: r`2a + 2b + 2c = 12 \quad\Rightarrow\quad a + b + c = 6` },
          { do: <>Take each equation away from that sum. What’s left is the unknown it doesn’t contain.</>, math: r`b = 6 - 3 = 3, \qquad c = 6 - 4 = 2, \qquad a = 6 - 5 = 1` },
        ]}
        check={<>Multiply it out: <M>{r`(1 + x) + 3(x + x^2) + 2(1 + x^2)`}</M>. The constants give <M>{r`1 + 2 = 3`}</M>, the <M>{r`x`}</M>-terms <M>{r`1 + 3 = 4`}</M>, and the <M>{r`x^2`}</M>-terms <M>{r`3 + 2 = 5`}</M>.</>}
      />
    ),
  },
  {
    id: "bd-b3", band: 2,
    statement: <>What is the dimension of the space of all <M>{r`(x_1, x_2, x_3, x_4)`}</M> with <M>{r`x_1 + x_2 + x_3 + x_4 = 0`}</M> and <M>{r`x_1 = x_2`}</M>? And if <M>{r`2x_1 + x_3 + x_4 = 0`}</M> is required
      as well?</>,
    answer: r`2,\ \ 2`, verify: "2, 2",
    solution: (
      <Solve
        idea={<>Without conditions, four unknowns are four free numbers, so the dimension is 4. Each <strong>new</strong> equation takes one freedom away. The word “new” matters: an equation that already follows from the others changes nothing.</>}
        steps={[
          { do: <>There are 4 unknowns and 2 equations. The second, <M>{r`x_1 = x_2`}</M>, doesn’t follow from the first. So both count.</>, math: r`4 - 2 = 2` },
          { do: <>Now look at the third equation. Is it new? Use <M>{r`x_2 = x_1`}</M> in the first equation.</>, math: r`x_1 + x_1 + x_3 + x_4 = 0 \quad\Rightarrow\quad 2x_1 + x_3 + x_4 = 0` },
          { do: <>That’s exactly the third equation. It followed from the other two, so it takes nothing away.</>, math: r`\text{still } 2` },
        ]}
        check={<>Write down the free numbers. Choose <M>{r`x_1 = s`}</M> and <M>{r`x_3 = t`}</M>. Then <M>{r`x_2 = s`}</M> and <M>{r`x_4 = -2s - t`}</M>. So every solution is <M>{r`s(1, 1, 0, -2) + t(0, 0, 1, -1)`}</M>: two directions, dimension 2. Both of them also fit the third equation: <M>{r`2 + 0 - 2 = 0`}</M> and <M>{r`0 + 1 - 1 = 0`}</M>.</>}
      />
    ),
  },
  {
    id: "bd-b4", band: 2, many: true,
    statement: <><M>{r`\mathbf u, \mathbf v, \mathbf w`}</M> are independent. Which sets are independent too?</>,
    options: opts(<M>{r`\mathbf u + \mathbf v,\ \mathbf v + \mathbf w,\ \mathbf w + \mathbf u`}</M>, <M>{r`\mathbf u - \mathbf v,\ \mathbf v - \mathbf w,\ \mathbf w - \mathbf u`}</M>, <M>{r`\mathbf u,\ \mathbf u + \mathbf v,\ \mathbf u + \mathbf v + \mathbf w`}</M>, <M>{r`\mathbf u + \mathbf v,\ \mathbf u - \mathbf v,\ \mathbf v`}</M>),
    verify: "A, C",
    solution: (
      <Solve
        idea={<>The quickest test for new vectors made from old ones: <strong>can I get the old ones back?</strong> If three new vectors let you rebuild <M>{r`\mathbf u`}</M>, <M>{r`\mathbf v`}</M> and <M>{r`\mathbf w`}</M>, they span the same space of dimension 3. And three vectors that span dimension 3 are independent. To show that a set is dependent, find a mix that gives <M>{r`\mathbf 0`}</M>.</>}
        choices={[
          <>Add all three: <M>{r`2(\mathbf u + \mathbf v + \mathbf w)`}</M>. Half of it is the total. The total minus <M>{r`(\mathbf v + \mathbf w)`}</M> is <M>{r`\mathbf u`}</M>, and the other two come back in the same way.</>,
          <>Add them: <M>{r`(\mathbf u - \mathbf v) + (\mathbf v - \mathbf w) + (\mathbf w - \mathbf u) = \mathbf 0`}</M>. Everything cancels. The amounts are 1, 1, 1, so they’re dependent.</>,
          <>You have <M>{r`\mathbf u`}</M>. The second minus the first gives <M>{r`\mathbf v`}</M>. The third minus the second gives <M>{r`\mathbf w`}</M>. All three are back.</>,
          <>No <M>{r`\mathbf w`}</M> appears anywhere. So all three live in the span of <M>{r`\mathbf u`}</M> and <M>{r`\mathbf v`}</M>, which has dimension 2, and three vectors are too many for it. For example <M>{r`(\mathbf u + \mathbf v) - (\mathbf u - \mathbf v) - 2\mathbf v = \mathbf 0`}</M>.</>,
        ]}
        right="A, C"
        check={<>Try it with <M>{r`\mathbf u = (1, 0, 0)`}</M>, <M>{r`\mathbf v = (0, 1, 0)`}</M> and <M>{r`\mathbf w = (0, 0, 1)`}</M>. B becomes <M>{r`(1, -1, 0)`}</M>, <M>{r`(0, 1, -1)`}</M>, <M>{r`(-1, 0, 1)`}</M>. In each the entries add up to 0, so they lie in one plane. In A the entries add up to 2 in all of them, and <M>{r`(1, 1, 0) + (0, 1, 1) + (1, 0, 1) = (2, 2, 2)`}</M> isn’t <M>{r`\mathbf 0`}</M>.</>}
      />
    ),
  },
  {
    id: "bd-b5", band: 2,
    statement: <>What is the dimension of the span of <M>{r`(1, 0, 1)`}</M>, <M>{r`(0, 1, 1)`}</M>, <M>{r`(1, 1, 2)`}</M> and <M>{r`(1, -1, 0)`}</M>? How many of the four can you drop without making the span smaller?</>,
    answer: r`2,\ \ 2`, verify: "2, 2",
    solution: (
      <Solve
        idea={<>The dimension of a span is the number of vectors you really need. Go through the list from the front, and drop each vector that’s already a mix of the ones before it. What stays is a basis of the span.</>}
        steps={[
          { do: <>Keep the first, <M>{r`(1, 0, 1)`}</M>. The second, <M>{r`(0, 1, 1)`}</M>, isn’t a multiple of it, so keep it too.</>, math: r`(1, 0, 1), \quad (0, 1, 1)` },
          { do: <>Is the third a mix of those two? Its first entry 1 needs one of the first, and its second entry 1 needs one of the second.</>, math: r`(1, 0, 1) + (0, 1, 1) = (1, 1, 2)`, why: <>It is. So drop it.</> },
          { do: <>The fourth, <M>{r`(1, -1, 0)`}</M>, needs one of the first and minus one of the second.</>, math: r`(1, 0, 1) - (0, 1, 1) = (1, -1, 0)`, why: <>Drop it too. Two vectors stay and two can go.</> },
        ]}
        check={<>In all four the third entry is the sum of the first two: <M>{r`1 + 0 = 1`}</M>, <M>{r`0 + 1 = 1`}</M>, <M>{r`1 + 1 = 2`}</M> and <M>{r`1 - 1 = 0`}</M>. So they all lie in the plane <M>{r`z = x + y`}</M>, and a plane has dimension 2.</>}
      />
    ),
  },
  {
    id: "bd-b6", band: 2,
    statement: <><M>U</M> and <M>V</M> are subspaces of a space of dimension 7, with dimensions 5 and 4. What is the smallest possible dimension of <M>{r`U \cap V`}</M>? If the intersection has dimension 3, what is the dimension of{" "}
      <M>{r`U + V`}</M>?</>,
    answer: r`2,\ \ 6`, verify: "2, 6",
    solution: (
      <Solve
        idea={<><p>Take a basis of <M>{r`U`}</M> and a basis of <M>{r`V`}</M> and put them together. That’s <M>{r`5 + 4 = 9`}</M> vectors, and they span <M>{r`U + V`}</M>. But directions that are in both were counted twice. So</p><p><M>{r`\dim(U + V) = \dim U + \dim V - \dim(U \cap V)`}</M>. It’s the same rule as for counting two groups of people who overlap.</p></>}
        steps={[
          { do: <>Name the unknown: let <M>{r`d`}</M> be the dimension of <M>{r`U \cap V`}</M>.</>, math: r`\dim(U + V) = 5 + 4 - d = 9 - d` },
          { do: <><M>{r`U + V`}</M> lies inside a space of dimension 7, so it can’t be larger than that.</>, math: r`9 - d \le 7 \quad\Rightarrow\quad d \ge 2`, why: <>So the two must share at least 2 dimensions. There isn’t room for less.</> },
          { do: <>For the second question, put in <M>{r`d = 3`}</M>.</>, math: r`\dim(U + V) = 9 - 3 = 6` },
        ]}
        check={<>You know this from ordinary space. Two planes through the origin have dimensions 2 and 2 in a space of 3, so they share at least <M>{r`2 + 2 - 3 = 1`}</M> dimension: they always meet in a line. And 6 is believable, because <M>{r`U + V`}</M> contains <M>{r`U`}</M> (dimension 5) and fits into 7.</>}
      />
    ),
  },
  {
    id: "bd-b7", band: 2,
    statement: <>For 4 by 4 matrices, what are the dimensions of the symmetric ones, the skew-symmetric ones, and those with trace 0?</>,
    answer: r`10,\ \ 6,\ \ 15`, verify: "10, 6, 15",
    solution: (
      <Solve
        idea={<>Count the entries you can choose freely. A condition on the matrix makes some entries follow from others, and those don’t count. A 4 by 4 matrix has 16 entries: 4 on the diagonal, 6 above it and 6 below.</>}
        steps={[
          { do: <>Symmetric means that the entry below the diagonal equals its mirror image above it. So you choose the diagonal and the part above.</>, math: r`4 + 6 = 10` },
          { do: <>Skew-symmetric means that the mirror image has the opposite sign. An entry on the diagonal is its own mirror image, so it must be 0. Only the part above is free.</>, math: r`0 + 6 = 6` },
          { do: <>Trace 0 is one equation: the four diagonal entries add up to 0. You choose 15 entries, and the last one follows.</>, math: r`16 - 1 = 15` },
        ]}
        check={<>Every matrix is a symmetric one plus a skew-symmetric one, in exactly one way. So their dimensions must add up to 16, and <M>{r`10 + 6 = 16`}</M>. Where do 6 entries above the diagonal come from? The first row has 3, the second 2 and the third 1.</>}
      />
    ),
  },
  {
    id: "bd-b8", band: 2, many: true,
    statement: <>A space has dimension 5. Which are true?</>,
    options: opts(<>Any 6 vectors in it are dependent.</>, <>5 vectors that span it are independent.</>, <>Any 4 independent vectors can be completed to a basis.</>, <>Any 4 vectors span a subspace of dimension 4.</>),
    verify: "A, B, C",
    solution: (
      <Solve
        idea={<>In a space of dimension 5, the number 5 is a limit on both sides. More than 5 vectors can’t be independent, and fewer than 5 can’t span everything. With exactly 5, one property gives you the other. But a statement about “any 4 vectors” has to hold for bad choices too, such as four copies of the same one.</>}
        choices={[
          <>Six are more than five, so one of them is always a mix of the others.</>,
          <>Suppose one of the five were a mix of the other four. Then you could drop it, and four vectors would still span everything. But four are too few for dimension 5. So none is spare.</>,
          <>Four independent vectors span only dimension 4, so something in the space lies outside. Add it. Now you have five independent vectors, and that’s a basis.</>,
          <>Only if the four are independent, and nobody said so. Four copies of one vector span a line, with dimension 1.</>,
        ]}
        right="A, B, C"
        check={<>Compare C and D word by word. The only difference is “independent”, and it decides everything. In ordinary space the same trap reads: “any two vectors span a plane”. They don’t, if one is a multiple of the other.</>}
      />
    ),
  },
  {
    id: "bd-c1", band: 3,
    statement: <>What is the dimension of the space of polynomials of degree at most 3 with <M>{r`p(1) = p(2) = 0`}</M>? And of those that satisfy <M>{r`p'(1) = 0`}</M> as well?</>,
    hints: [<span key="1">You don&rsquo;t need the coefficients. What does <M>{r`p(1) = 0`}</M> say about factors?</span>, <span key="2">Such a <M>p</M> is <M>{r`(x - 1)(x - 2)`}</M> times something. How much freedom is left in the something?</span>],
    answer: r`2,\ \ 1`, verify: "2, 1",
    technique: "factor the condition out, and count what is left",
    solution: (
      <Solve
        idea={<><M>{r`p(1) = 0`}</M> means that <M>{r`(x - 1)`}</M> is a factor of <M>{r`p`}</M>, and <M>{r`p(2) = 0`}</M> means that <M>{r`(x - 2)`}</M> is one. So write <M>{r`p`}</M> with those two factors in front and see what’s left to choose. That’s faster than turning each condition into an equation for four coefficients.</>}
        steps={[
          { do: <>Take out both factors. The degree may be 3 at most, so what’s left has degree 1 at most.</>, math: r`p(x) = (x - 1)(x - 2)(ax + b)` },
          { do: <>The free numbers are <M>{r`a`}</M> and <M>{r`b`}</M>.</>, math: r`\text{dimension } 2` },
          { do: <>Now <M>{r`p'(1) = 0`}</M> as well. A value of 0 together with a slope of 0 means that the curve only touches the axis at 1, so <M>{r`(x - 1)`}</M> is a factor twice.</>, math: r`p(x) = a(x - 1)^2(x - 2)` },
          { do: <>The condition has used up one of the two free numbers. Only <M>{r`a`}</M> is left.</>, math: r`\text{dimension } 1` },
        ]}
        check={<>Count the other way. Polynomials of degree at most 3 have 4 coefficients. Each new condition takes one away: <M>{r`4 - 2 = 2`}</M> and <M>{r`4 - 3 = 1`}</M>. Both routes agree.</>}
      />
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
      <Solve
        idea={<>The number of vectors and the dimension of their span are two different things. 15 vectors can live in a small space. To find the dimension, look for something that’s true for all of them (that gives an upper limit), and then for enough independent ones (that gives a lower limit). If the limits meet, you’re done.</>}
        steps={[
          { do: <>Count the pairs <M>{r`i < j`}</M> among 6 numbers. There are 6 choices for one and 5 for the other, and each pair is counted twice.</>, math: r`\frac{6 \cdot 5}{2} = 15` },
          { do: <>What do all of them have in common? <M>{r`\mathbf e_i - \mathbf e_j`}</M> has one 1, one <M>{r`-1`}</M> and zeros. So the entries add up to 0. That’s one equation for 6 numbers.</>, math: r`\text{dimension} \le 6 - 1 = 5` },
          { do: <>Now find independent ones. Take the five that start with <M>{r`\mathbf e_1`}</M>.</>, math: r`\mathbf e_1 - \mathbf e_2, \quad \mathbf e_1 - \mathbf e_3, \quad \ldots, \quad \mathbf e_1 - \mathbf e_6`, why: <>Each of them has its <M>{r`-1`}</M> in a place where all the others have 0. So none is a mix of the others, and the dimension is at least 5.</> },
          { do: <>There are at least 5 independent ones, and there can’t be more than 5. So the dimension is</>, math: r`\text{dimension} = 5` },
        ]}
        check={<>The other ten must be mixes of those five. Try one: <M>{r`(\mathbf e_1 - \mathbf e_3) - (\mathbf e_1 - \mathbf e_2) = \mathbf e_2 - \mathbf e_3`}</M>. It is. A small version you can see: with 3 entries there are 3 differences, and they all lie in the plane <M>{r`x + y + z = 0`}</M>, so the dimension is 2.</>}
      />
    ),
  },
  {
    id: "bd-c3", band: 3,
    statement: <>What is the dimension of the space of 3 by 3 matrices in which every row and every column adds up to 0? And of those in which all six sums are equal, whatever their value?</>,
    hints: [<span key="1">Fill in the upper left 2 by 2 corner in any way you like. How much is still free?</span>, <span key="2">Six equations, but the row sums and the column sums have the same total. So one equation follows from the others.</span>],
    answer: r`4,\ \ 5`, verify: "4, 5",
    technique: "choose freely, and see what the rest is forced to be",
    solution: (
      <Solve
        idea={<>Count free choices, but be careful with the conditions: three row sums and three column sums are six equations, and they aren’t all new. So don’t subtract 6 from 9. Instead, fill in a matrix step by step and see at which entries you still have a choice.</>}
        steps={[
          { do: <>Choose the four entries in the upper left corner freely.</>, math: r`\begin{pmatrix}a&b&\cdot\\c&d&\cdot\\\cdot&\cdot&\cdot\end{pmatrix}` },
          { do: <>Rows 1 and 2 must add up to 0, so their last entries follow. Columns 1 and 2 as well, so the last entries there follow too.</>, math: r`\begin{pmatrix}a&b&-a - b\\c&d&-c - d\\-a - c&-b - d&\cdot\end{pmatrix}` },
          { do: <>One entry is left, bottom right. The last row wants <M>{r`a + b + c + d`}</M> there. The last column wants <M>{r`a + b + c + d`}</M> as well, so they agree.</>, math: r`\text{dimension } 4` },
          { do: <>If the common sum may be any number <M>{r`s`}</M>, you choose <M>{r`s`}</M> as well as the four entries. Everything else follows as before.</>, math: r`4 + 1 = 5` },
        ]}
        check={<>Why aren’t the six equations independent? The three row sums together and the three column sums together both give the sum of all nine entries. So the sixth equation follows from the other five, and <M>{r`9 - 5 = 4`}</M>.</>}
      />
    ),
  },
  {
    id: "bd-c4", band: 3,
    statement: <>Find the coordinates of <M>{r`(5, 1, 0)`}</M> in the basis <M>{r`(1, 1, 1)`}</M>, <M>{r`(1, 1, -2)`}</M>, <M>{r`(1, -1, 0)`}</M>.</>,
    hints: [<span key="1">Before you solve three equations: work out the dot products between the basis vectors.</span>, <span key="2">They&rsquo;re all 0. So take the dot product of the whole equation with one basis vector, and two terms vanish.</span>],
    answer: r`2,\ \ 1,\ \ 2`, verify: "2, 1, 2",
    technique: "in a perpendicular basis, each coordinate is one division",
    solution: (
      <Solve
        idea={<>Normally you’d solve three equations with three unknowns. But look at the basis: every two of these vectors have the dot product 0, so they stand at right angles to each other. Then each coordinate can be found alone. Take the dot product of <M>{r`\mathbf x = c_1\mathbf b_1 + c_2\mathbf b_2 + c_3\mathbf b_3`}</M> with <M>{r`\mathbf b_1`}</M>, and the other two terms disappear.</>}
        steps={[
          { do: <>Make sure that they’re at right angles.</>, math: r`\begin{gathered}(1, 1, 1) \cdot (1, 1, -2) = 1 + 1 - 2 = 0\\ (1, 1, 1) \cdot (1, -1, 0) = 1 - 1 + 0 = 0\\ (1, 1, -2) \cdot (1, -1, 0) = 1 - 1 + 0 = 0\end{gathered}` },
          { do: <>So <M>{r`\mathbf x \cdot \mathbf b_1 = c_1(\mathbf b_1 \cdot \mathbf b_1)`}</M>. Divide.</>, math: r`c_1 = \frac{(5, 1, 0) \cdot (1, 1, 1)}{1 + 1 + 1} = \frac{6}{3} = 2` },
          { do: <>The second amount is found in the same way: dot product with <M>{r`\mathbf b_2`}</M>, divided by its squared length.</>, math: r`c_2 = \frac{(5, 1, 0) \cdot (1, 1, -2)}{1 + 1 + 4} = \frac{6}{6} = 1` },
          { do: <>And the third amount with <M>{r`\mathbf b_3`}</M>.</>, math: r`c_3 = \frac{(5, 1, 0) \cdot (1, -1, 0)}{1 + 1 + 0} = \frac{4}{2} = 2` },
        ]}
        check={<>Build the vector: <M>{r`2(1, 1, 1) + (1, 1, -2) + 2(1, -1, 0)`}</M>. First entries <M>{r`2 + 1 + 2 = 5`}</M>, second <M>{r`2 + 1 - 2 = 1`}</M>, third <M>{r`2 - 2 + 0 = 0`}</M>. That’s <M>{r`(5, 1, 0)`}</M>.</>}
      />
    ),
  },
];
