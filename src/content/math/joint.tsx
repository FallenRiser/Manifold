import { Solve } from "@/components/Solve";
import { M } from "@/components/Math";
import { opts } from "@/components/opts";
import type { Problem } from "@/components/Practice";

// Practice set for math-foundations/joint-distributions. Recomputed in scripts/alg_cases/joint.py.
const r = String.raw;

export const JOINT_PROBLEMS: Problem[] = [
  {
    id: "jo-a1", band: 1,
    statement: <><M>X</M> and <M>Y</M> are each 0 or 1, with <M>{r`p(0,0) = 0.2,\ p(0,1) = 0.1,\ p(1,0) = 0.3`}</M>. Find <M>{r`p(1,1)`}</M>,{" "}
      <M>{r`P(Y = 0)`}</M> and <M>{r`P(X = 0 \mid Y = 1)`}</M>.</>,
    answer: r`0.4,\ \ 0.5,\ \ 0.2`, verify: "0.4, 0.5, 0.2",
    solution: (
      <Solve
        idea={<>A <strong>joint</strong> table gives the chance of each pair of values. All cells together make 1. To get the chances of one variable alone, add over the other. And for a condition, divide the cell by the total of the row or column that you know.</>}
        steps={[
          { do: <>All four cells together must make 1.</>, math: r`p(1,1) = 1 - 0.2 - 0.1 - 0.3 = 0.4` },
          { do: <><M>{r`Y = 0`}</M>: add the two cells with <M>{r`y = 0`}</M>.</>, math: r`P(Y = 0) = 0.2 + 0.3 = 0.5` },
          { do: <>Given <M>{r`Y = 1`}</M>: those cells are 0.1 and 0.4.</>, math: r`P(X = 0 \mid Y = 1) = \frac{0.1}{0.1 + 0.4} = 0.2` },
        ]}
        check={<><M>{r`P(X = 0)`}</M> on its own is <M>{r`0.2 + 0.1 = 0.3`}</M>. Given <M>{r`Y = 1`}</M> it’s only 0.2. So knowing <M>{r`Y`}</M> changes the chance of <M>{r`X`}</M>: the two are dependent.</>}
      />
    ),
  },
  {
    id: "jo-a2", band: 1,
    statement: <>The density of <M>{r`(X, Y)`}</M> is a constant <M>c</M> on <M>{r`0 < x < 2,\ 0 < y < 3`}</M>. Find <M>c</M> and{" "}
      <M>{r`P(X + Y < 2)`}</M>.</>,
    answer: r`\tfrac16,\ \ \tfrac13`, verify: "1/6, 1/3",
    solution: (
      <Solve
        idea={<>If the joint density is constant, probability is just <strong>area</strong> divided by the whole area. The density must have the volume 1 over the rectangle, so it’s one over the area. For the event, draw it in the rectangle.</>}
        steps={[
          { do: <>The area of the rectangle.</>, math: r`2 \cdot 3 = 6 \quad\Rightarrow\quad c = \frac16` },
          { do: <><M>{r`x + y < 2`}</M> is a triangle in the corner at the origin, with both legs 2.</>, math: r`\frac12 \cdot 2 \cdot 2 = 2` },
          { do: <>The density is constant. So the chance is the part of the area.</>, math: r`\frac26 = \frac13` },
        ]}
        check={<>Does the triangle fit inside the rectangle? Its legs are 2 and 2, and the sides are 2 and 3. Yes. If one leg were longer than its side, you’d have to cut a piece off.</>}
      />
    ),
  },
  {
    id: "jo-a3", band: 1, many: true,
    statement: <><M>X</M> and <M>Y</M> are each 0 or 1, with <M>{r`p(0,0) = 0.12,\ p(0,1) = 0.28,\ p(1,0) = 0.18,\ p(1,1) = 0.42`}</M>. Which are true?</>,
    options: opts(<>They&rsquo;re independent.</>, <M>{r`P(Y = 1 \mid X = 0) = 0.7`}</M>, <M>{r`P(X = Y) = 0.54`}</M>, <M>{r`P(X = 0) = 0.3`}</M>),
    verify: "A, B, C",
    solution: (
      <Solve
        idea={<>Independent means: <strong>every cell is the product</strong> of its row total and its column total. So find the totals first, then test. In a 2 by 2 table one cell is enough, because the totals then fix the other three.</>}
        steps={[
          { do: <>For <M>{r`X`}</M> alone, add up the cells in each row.</>, math: r`P(X = 0) = 0.12 + 0.28 = 0.4, \qquad P(X = 1) = 0.6` },
          { do: <>For <M>{r`Y`}</M> alone, add up the cells in each column.</>, math: r`P(Y = 0) = 0.12 + 0.18 = 0.3, \qquad P(Y = 1) = 0.7` },
        ]}
        choices={[
          <>Test one cell: <M>{r`0.4 \cdot 0.3 = 0.12`}</M>. That’s <M>{r`p(0,0)`}</M>. So they’re independent.</>,
          <><M>{r`\tfrac{0.28}{0.4} = 0.7`}</M>, the same as <M>{r`P(Y = 1)`}</M>. With independence, knowing <M>{r`X`}</M> changes nothing.</>,
          <>Equal means that both are 0 or both are 1. Add the chances of these two cells: <M>{r`0.12 + 0.42 = 0.54`}</M>.</>,
          <>For <M>{r`P(X = 0)`}</M> you have to add up the row of <M>{r`X = 0`}</M>, and that gives 0.4. The 0.3 belongs to <M>{r`P(Y = 0)`}</M>.</>,
        ]}
        right="A, B, C"
        check={<>Test another cell: <M>{r`0.6 \cdot 0.7 = 0.42 = p(1,1)`}</M>. Fine. And all four cells add up to <M>{r`0.12 + 0.28 + 0.18 + 0.42 = 1`}</M>.</>}
      />
    ),
  },
  {
    id: "jo-a4", band: 1, many: true,
    statement: <>For which of these joint densities are <M>X</M> and <M>Y</M> independent?</>,
    options: opts(<><M>{r`4xy`}</M> on <M>{r`0 < x < 1,\ 0 < y < 1`}</M></>, <><M>{r`8xy`}</M> on <M>{r`0 < x < y < 1`}</M></>, <><M>{r`e^{-x-y}`}</M> on <M>{r`x > 0,\ y > 0`}</M></>, <><M>{r`x + y`}</M> on <M>{r`0 < x < 1,\ 0 < y < 1`}</M></>),
    verify: "A, C",
    solution: (
      <Solve
        idea={<>Two conditions for independence, and both are needed. The <strong>formula</strong> splits into a function of <M>{r`x`}</M> times a function of <M>{r`y`}</M>. And the <strong>region</strong> is a rectangle (it may be endless), so that the range of <M>{r`y`}</M> doesn’t depend on <M>{r`x`}</M>.</>}
        choices={[
          <><M>{r`4xy`}</M> splits into <M>{r`2x`}</M> times <M>{r`2y`}</M>, so a part with only <M>{r`x`}</M> and a part with only <M>{r`y`}</M>. And the region is a square. Both conditions hold, so they’re independent.</>,
          <>The formula splits, but the region is a triangle. If <M>{r`Y = 0.1`}</M>, then <M>{r`X`}</M> must be below 0.1. So <M>{r`Y`}</M> says a lot about <M>{r`X`}</M>.</>,
          <><M>{r`e^{-x - y} = e^{-x} \cdot e^{-y}`}</M> on a quarter plane. Both hold.</>,
          <>The region is fine, but a sum doesn’t split into a product.</>,
        ]}
        right="A, C"
        check={<>For D find the two marginals: <M>{r`\int_0^1(x + y)\,dy = x + \tfrac12`}</M>, and the other is <M>{r`y + \tfrac12`}</M>. Their product is <M>{r`xy + \tfrac x2 + \tfrac y2 + \tfrac14`}</M>, and that isn’t <M>{r`x + y`}</M>. At <M>{r`(0, 0)`}</M> it’s <M>{r`\tfrac14`}</M> against 0.</>}
      />
    ),
  },
  {
    id: "jo-a5", band: 1,
    statement: <>Two fair dice are rolled. <M>S</M> is the smaller number and <M>L</M> the larger. Find <M>{r`P(S = 2, L = 5)`}</M> and{" "}
      <M>{r`P(L = 5 \mid S = 2)`}</M>.</>,
    answer: r`\tfrac1{18},\ \ \tfrac29`, verify: "1/18, 2/9",
    solution: (
      <Solve
        idea={<>Work with the 36 pairs of the two dice. “Smaller 2, larger 5” happens for two of them, because either die may show the 2. For the condition, list all pairs whose smaller number is 2, and look at that smaller world.</>}
        steps={[
          { do: <>The pairs <M>{r`(2, 5)`}</M> and <M>{r`(5, 2)`}</M>.</>, math: r`\frac{2}{36} = \frac{1}{18}` },
          { do: <>All pairs with the smaller number 2: <M>{r`(2, 2)`}</M> once, and two pairs each with 3, 4, 5 and 6.</>, math: r`1 + 4 \cdot 2 = 9` },
          { do: <>Two of these nine have the larger number 5.</>, math: r`\frac29` },
        ]}
        check={<>Get the 9 another way: both dice at least 2, minus both at least 3: <M>{r`25 - 16 = 9`}</M>. And notice that <M>{r`(2, 2)`}</M> counts only once, so a larger number of 2 is half as likely as each of the others.</>}
      />
    ),
  },
  {
    id: "jo-b1", band: 2,
    statement: <><M>{r`f(x, y) = c\,xy`}</M> on <M>{r`0 < x < y < 2`}</M>. Find <M>c</M> and <M>{r`P(Y < 1)`}</M>.</>,
    answer: r`\tfrac12,\ \ \tfrac1{16}`, verify: "1/2, 1/16",
    solution: (
      <Solve
        idea={<>The region <M>{r`0 < x < y < 2`}</M> is a triangle. So the inner limits depend on the outer variable: for a fixed <M>{r`y`}</M>, <M>{r`x`}</M> runs from 0 to <M>{r`y`}</M>. The whole volume must be 1, and that gives <M>{r`c`}</M>. Then integrate only up to <M>{r`y = 1`}</M>.</>}
        steps={[
          { do: <>For a fixed <M>{r`y`}</M>, add along <M>{r`x`}</M>.</>, math: r`\int_0^y xy\,dx = y \cdot \frac{y^2}{2} = \frac{y^3}{2}` },
          { do: <>Then add along <M>{r`y`}</M>, from 0 to 2. With <M>{r`c`}</M> in front, it has to be 1.</>, math: r`\int_0^2 \frac{y^3}{2}\,dy = \left[\frac{y^4}{8}\right]_0^2 = 2 \quad\Rightarrow\quad c = \frac12` },
          { do: <>With <M>{r`c`}</M>, the density of <M>{r`Y`}</M> alone is <M>{r`\tfrac{y^3}{4}`}</M>. Up to 1:</>, math: r`\int_0^1 \frac{y^3}{4}\,dy = \frac{1}{16}` },
        ]}
        check={<>Halving both lengths shrinks everything by a power of 2: twice from the area, and twice from the product <M>{r`xy`}</M>. So <M>{r`\left(\tfrac12\right)^4 = \tfrac{1}{16}`}</M> of the volume lies in the small triangle.</>}
      />
    ),
  },
  {
    id: "jo-b2", band: 2,
    statement: <><M>X</M> is uniform on 0 to 1, and <M>Y</M> is exponential with mean 1, independently. Find <M>{r`P(Y > X)`}</M> to four decimal places.</>,
    answer: r`0.6321`, verify: "0.6321",
    solution: (
      <Solve
        idea={<>Fix one variable and average over it. If <M>{r`X`}</M> is known to be <M>{r`x`}</M>, then <M>{r`P(Y > x)`}</M> is just a tail of the exponential, <M>{r`e^{-x}`}</M>. Then average that over all <M>{r`x`}</M>, which are spread evenly over 0 to 1.</>}
        steps={[
          { do: <>First hold <M>{r`x`}</M> fixed. An exponential wait with mean 1 is longer than <M>{r`x`}</M> with the chance</>, math: r`P(Y > x) = e^{-x}` },
          { do: <>Average over <M>{r`x`}</M> from 0 to 1.</>, math: r`\int_0^1 e^{-x}\,dx = \left[-e^{-x}\right]_0^1 = 1 - e^{-1} \approx 0.6321` },
        ]}
        check={<>At <M>{r`x = 0`}</M> the chance is 1, and at <M>{r`x = 1`}</M> it’s <M>{r`e^{-1} = 0.37`}</M>. The average has to lie between them. It makes sense that <M>{r`Y`}</M> usually wins: its mean is 1, and that of <M>{r`X`}</M> is only a half.</>}
      />
    ),
  },
  {
    id: "jo-b3", band: 2,
    statement: <>A point is chosen evenly inside the triangle <M>{r`0 < x < y < 1`}</M>. Find the marginal density of <M>Y</M> at 0.8, and{" "}
      <M>{r`P(X > 0.2 \mid Y = 0.8)`}</M>.</>,
    answer: r`1.6,\ \ \tfrac34`, verify: "1.6, 3/4",
    solution: (
      <Solve
        idea={<>The point is spread evenly over a triangle. For the marginal density of <M>{r`Y`}</M>, measure how long the triangle is at the height <M>{r`y`}</M>: long slices carry more probability. For the condition, stay on that slice: a flat density has flat slices, so <M>{r`X`}</M> is uniform there.</>}
        steps={[
          { do: <>The triangle has the area <M>{r`\tfrac12`}</M>, so the joint density is 2.</>, math: r`2 \cdot \frac12 = 1` },
          { do: <>At the height <M>{r`y`}</M>, <M>{r`x`}</M> runs from 0 to <M>{r`y`}</M>. The slice is <M>{r`y`}</M> long.</>, math: r`f_Y(y) = 2y, \qquad f_Y(0.8) = 1.6` },
          { do: <>On the slice at 0.8, <M>{r`X`}</M> is uniform on 0 to 0.8.</>, math: r`P(X > 0.2 \mid Y = 0.8) = \frac{0.8 - 0.2}{0.8} = \frac34` },
        ]}
        check={<>Is <M>{r`2y`}</M> a density? <M>{r`\int_0^1 2y\,dy = 1`}</M>. Yes. So a flat joint density needn’t have flat marginals: the triangle is wider at the top, and high values of <M>{r`Y`}</M> are more likely.</>}
      />
    ),
  },
  {
    id: "jo-b4", band: 2,
    statement: <>You roll a fair die, and then flip a fair coin as many times as the die shows. What is the chance of no heads at all? Given that there were none, what is the
      chance that the die showed 1?</>,
    answer: r`\tfrac{21}{128},\ \ \tfrac{32}{63}`, verify: "21/128, 32/63",
    solution: (
      <Solve
        idea={<>Two stages again: the die, then the coins. The chance for “die shows <M>{r`k`}</M> <strong>and</strong> no heads” is <M>{r`\tfrac16 \cdot \left(\tfrac12\right)^k`}</M>. Add over all six for the chance of no heads. Then use Bayes: which share comes from the 1?</>}
        steps={[
          { do: <>If the die shows <M>{r`k`}</M>, all <M>{r`k`}</M> coins must be tails. Average over the six faces.</>, math: r`\frac16\left(\frac12 + \frac14 + \frac18 + \frac{1}{16} + \frac{1}{32} + \frac{1}{64}\right) = \frac16 \cdot \frac{63}{64}` },
          { do: <>Multiply, and cancel by 3.</>, math: r`\frac{63}{384} = \frac{21}{128}` },
          { do: <>The part from a 1 is <M>{r`\tfrac16 \cdot \tfrac12 = \tfrac{1}{12}`}</M>. Its share:</>, math: r`\frac{1}{12} : \frac{21}{128} = \frac{128}{252} = \frac{32}{63}` },
        ]}
        check={<>The bracket adds up to <M>{r`\tfrac{63}{64}`}</M>, and the 1 contributes <M>{r`\tfrac12`}</M> of it: <M>{r`\tfrac12 : \tfrac{63}{64} = \tfrac{32}{63}`}</M>, just over a half. Each further value of the die is half as likely as the one before, because it needs one more tail.</>}
      />
    ),
  },
  {
    id: "jo-b5", band: 2, many: true,
    statement: <><M>X</M> and <M>Y</M> are each 0 or 1, with <M>{r`P(X = 1) = 0.7`}</M> and <M>{r`P(Y = 1) = 0.6`}</M>. Which values of{" "}
      <M>{r`P(X = 1,\ Y = 1)`}</M> are possible?</>,
    options: opts(<>0.30</>, <>0.42</>, <>0.60</>, <>0.65</>),
    verify: "A, B, C",
    solution: (
      <Solve
        idea={<>The totals are fixed, but the overlap isn’t. It can’t be larger than the rarer event. And it can’t be so small that the two events together need more than 1. Everything in between is possible.</>}
        steps={[
          { do: <>The overlap can’t be larger than the smaller of the two.</>, math: r`\min(0.7,\ 0.6) = 0.6` },
          { do: <>The smallest: together they can’t cover more than 1.</>, math: r`0.7 + 0.6 - 1 = 0.3` },
        ]}
        choices={[
          <>That’s exactly the smallest. The cell for 0, 0 is then 0.</>,
          <>That’s the independent case: <M>{r`0.7 \cdot 0.6 = 0.42`}</M>. It lies between the smallest and the largest possible value.</>,
          <>That’s exactly the largest. <M>{r`Y = 1`}</M> then happens only together with <M>{r`X = 1`}</M>.</>,
          <>“Both are 1” is a part of “<M>{r`Y`}</M> is 1”, and that has only the chance 0.6. So the chance can’t be 0.65.</>,
        ]}
        right="A, B, C"
        check={<>For D fill in the table: the cell for <M>{r`X = 0`}</M>, <M>{r`Y = 1`}</M> would be <M>{r`0.6 - 0.65 = -0.05`}</M>. For A: the cells are 0.3, 0.4, 0.3 and 0, all fine.</>}
      />
    ),
  },
  {
    id: "jo-b6", band: 2, many: true,
    statement: <><M>{r`(X, Y)`}</M> has joint density <M>f</M>. Which are always true?</>,
    options: opts(<M>{r`f_X(x) = \int_{-\infty}^\infty f(x, y)\,dy`}</M>, <><M>{r`f(x \mid y)`}</M> has area 1 as a function of <M>x</M>.</>, <><M>{r`f(x \mid y)`}</M> has area 1 as a function of <M>y</M>.</>, <>If <M>{r`f(x, y) = g(x)h(y)`}</M> for all <M>x</M> and <M>y</M>, they&rsquo;re independent.</>),
    verify: "A, B, D",
    solution: (
      <Solve
        idea={<>The <strong>marginal</strong> of <M>{r`X`}</M> adds up over all <M>{r`y`}</M>. The <strong>conditional</strong> density of <M>{r`X`}</M> given <M>{r`y`}</M> is one slice of the joint density, rescaled so that its area is 1. So it’s a density in <M>{r`x`}</M>, for each fixed <M>{r`y`}</M>. In <M>{r`y`}</M> it’s nothing special.</>}
        choices={[
          <>To get the density of <M>{r`X`}</M> alone, add up over all values that <M>{r`Y`}</M> can take. For densities, adding up means integrating. That’s the marginal.</>,
          <>The slice was divided by its own area for exactly this purpose.</>,
          <>If you change <M>{r`y`}</M>, you jump from slice to slice. Each was rescaled by a different number, so nothing makes them add up to 1.</>,
          <>That’s the splitting rule. “For all <M>{r`x`}</M> and <M>{r`y`}</M>” includes that the region is a rectangle.</>,
        ]}
        right="A, B, D"
        check={<>For C take the flat triangle <M>{r`0 < x < y < 1`}</M>. Then <M>{r`f(x \mid y) = \tfrac1y`}</M>. Over <M>{r`x`}</M> from 0 to <M>{r`y`}</M> that’s 1, right. Over <M>{r`y`}</M> from <M>{r`x`}</M> to 1 it’s <M>{r`-\ln x`}</M>, and for <M>{r`x = 0.1`}</M> that’s 2.3.</>}
      />
    ),
  },
  {
    id: "jo-b7", band: 2,
    statement: <>A point is chosen evenly inside a disc with radius 1 around the origin. Find <M>{r`P(|X| + |Y| < 1)`}</M> to four decimal places, and{" "}
      <M>{r`P(X > 0.3 \mid Y = 0.8)`}</M>.</>,
    answer: r`0.6366,\ \ \tfrac14`, verify: "0.6366, 1/4",
    solution: (
      <Solve
        idea={<>Even spread means area over area. The shape <M>{r`|x| + |y| < 1`}</M> is a square standing on its corner. For the condition, cut the disc at the height 0.8: on that slice <M>{r`X`}</M> is uniform, and Pythagoras gives its ends.</>}
        steps={[
          { do: <>The square has two diagonals of length 2. Its area is half their product.</>, math: r`\frac{2 \cdot 2}{2} = 2` },
          { do: <>The disc has the area <M>{r`\pi`}</M>.</>, math: r`\frac2\pi \approx 0.6366` },
          { do: <>The ends of the slice at <M>{r`y = 0.8`}</M>.</>, math: r`x^2 = 1 - 0.8^2 = 0.36 \quad\Rightarrow\quad x = \pm 0.6` },
          { do: <>From 0.3 to 0.6, out of the whole length 1.2.</>, math: r`\frac{0.3}{1.2} = \frac14` },
        ]}
        check={<>The square on its corner has the side <M>{r`\sqrt2`}</M>, and <M>{r`(\sqrt2)^2 = 2`}</M>. It fits into the disc and touches it at four points, so a share of 64% is believable.</>}
      />
    ),
  },
  {
    id: "jo-c1", band: 3,
    statement: <><M>X</M>, <M>Y</M> and <M>Z</M> are independent and uniform on 0 to 1. Find <M>{r`P(X < Y < Z)`}</M> and <M>{r`P(Z > XY)`}</M>.</>,
    hints: [<span key="1">Neither needs a triple integral. For the first, how many orders are there?</span>, <span key="2">For the second, suppose <M>X</M> and <M>Y</M> are known. What is the chance then, and what is its average?</span>],
    answer: r`\tfrac16,\ \ \tfrac34`, verify: "1/6, 3/4",
    technique: "symmetry for an order; condition on two and average the third",
    solution: (
      <Solve
        idea={<>Three independent variables with the same distribution can come in 6 orders, and none is special. So each has the chance <M>{r`\tfrac16`}</M>. For the second, fix <M>{r`X`}</M> and <M>{r`Y`}</M> first: then <M>{r`P(Z > xy) = 1 - xy`}</M>, because <M>{r`Z`}</M> is uniform. Then average.</>}
        steps={[
          { do: <>One of six equally likely orders.</>, math: r`\frac{1}{3!} = \frac16` },
          { do: <>Hold <M>{r`X`}</M> and <M>{r`Y`}</M> fixed. <M>{r`Z`}</M> is uniform, so it’s above <M>{r`XY`}</M> with the chance</>, math: r`P(Z > XY) = 1 - XY` },
          { do: <>The average of a product of independent variables is the product of the averages.</>, math: r`1 - \frac12 \cdot \frac12 = \frac34` },
        ]}
        check={<><M>{r`XY`}</M> is smaller than <M>{r`X`}</M> and smaller than <M>{r`Y`}</M>, so it’s usually small. <M>{r`Z`}</M> should beat it much more often than half of the time. Against a single uniform variable it would be <M>{r`\tfrac12`}</M>.</>}
      />
    ),
  },
  {
    id: "jo-c2", band: 3,
    statement: <><M>X</M> and <M>Y</M> are independent exponential waits with the same mean. What is <M>{r`P(X > 2Y)`}</M>?</>,
    hints: [<span key="1">The mean can&rsquo;t matter, because only the ratio does.</span>, <span key="2">What kind of variable is <M>{r`2Y`}</M>? Then it&rsquo;s a race.</span>],
    answer: r`\tfrac13`, verify: "1/3",
    technique: "rescale one variable and call it a race",
    solution: (
      <Solve
        idea={<>Turn it into a race. <M>{r`2Y`}</M> is again an exponential wait, only twice as slow. So the question “<M>{r`X > 2Y`}</M>” asks whether <M>{r`2Y`}</M> comes <strong>before</strong> <M>{r`X`}</M>. In a race of two exponentials the chance is proportional to the rates.</>}
        steps={[
          { do: <>Let the common mean be 1. Then <M>{r`X`}</M> has the rate 1 and <M>{r`2Y`}</M> the rate <M>{r`\tfrac12`}</M>.</> },
          { do: <><M>{r`2Y`}</M> comes first with the chance</>, math: r`\frac{\frac12}{\frac12 + 1} = \frac{\frac12}{\frac32} = \frac13` },
        ]}
        check={<>With an integral: for given <M>{r`y`}</M>, <M>{r`P(X > 2y) = e^{-2y}`}</M>, and <M>{r`\int_0^\infty e^{-y}e^{-2y}\,dy = \int_0^\infty e^{-3y}\,dy = \tfrac13`}</M>. By symmetry <M>{r`P(Y > 2X) = \tfrac13`}</M> too. So one of the two waits is more than twice the other in two thirds of the cases.</>}
      />
    ),
  },
  {
    id: "jo-c3", band: 3,
    statement: <><M>B</M> and <M>C</M> are independent and uniform on 0 to 1. What is the chance that <M>{r`t^2 + 2Bt + C = 0`}</M> has real solutions? What if both are uniform on 0
      to 4?</>,
    hints: [<span key="1">When does a quadratic have real solutions? Turn it into a region in the <M>{r`(B, C)`}</M> square.</span>, <span key="2">The region lies under <M>{r`c = b^2`}</M>. On the larger square the curve leaves through the top. Where?</span>],
    answer: r`\tfrac13,\ \ \tfrac23`, verify: "1/3, 2/3",
    technique: "write the condition as a region and measure its area",
    solution: (
      <Solve
        idea={<>A quadratic <M>{r`t^2 + 2Bt + C`}</M> has real solutions if the number under the root isn’t negative: <M>{r`4B^2 - 4C \ge 0`}</M>, so <M>{r`C \le B^2`}</M>. Draw that in the square of all <M>{r`(B, C)`}</M>: it’s the area <strong>under the parabola</strong> <M>{r`c = b^2`}</M>. In the large square the parabola leaves through the top, so split there.</>}
        steps={[
          { do: <>There are real solutions if <M>{r`b^2 \ge c`}</M>. On the unit square, that’s the area under the parabola.</>, math: r`\int_0^1 b^2\,db = \frac13` },
          { do: <>On the 4 by 4 square, the parabola reaches the height 4 at <M>{r`b = 2`}</M>. Up to there:</>, math: r`\int_0^2 b^2\,db = \frac83` },
          { do: <>From 2 to 4 every <M>{r`c`}</M> up to 4 works.</>, math: r`2 \cdot 4 = 8` },
          { do: <>Divide by the whole area, 16.</>, math: r`\frac{1}{16}\left(\frac83 + 8\right) = \frac{1}{16} \cdot \frac{32}{3} = \frac23` },
        ]}
        check={<>On larger and larger squares the answer goes to 1, because <M>{r`b^2`}</M> outgrows <M>{r`c`}</M>. <M>{r`\tfrac13`}</M>, then <M>{r`\tfrac23`}</M>: it goes the right way.</>}
      />
    ),
  },
  {
    id: "jo-c4", band: 3,
    statement: <>A stick is broken at two independent points, each chosen evenly along it. What is the chance that the three pieces can form a triangle?</>,
    hints: [<span key="1">Three lengths form a triangle when none of them is too long. How long is too long?</span>, <span key="2">Mark the two break points as a point in the unit square, and shade where each piece is longer than a half.</span>],
    answer: r`\tfrac14`, verify: "1/4",
    technique: "count what fails: one piece longer than half the stick",
    solution: (
      <Solve
        idea={<>Three pieces form a triangle unless one of them is longer than the other two together. The pieces add up to 1, so that means: a piece <strong>longer than a half</strong>. At most one piece can be that long. So work out the chance for each piece and add.</>}
        steps={[
          { do: <>The left piece is longer than <M>{r`\tfrac12`}</M> if both breaks lie in the right half.</>, math: r`\frac12 \cdot \frac12 = \frac14` },
          { do: <>The right piece, if both lie in the left half.</>, math: r`\frac14` },
          { do: <>The middle piece, if the breaks are more than <M>{r`\tfrac12`}</M> apart. In the unit square that’s two corner triangles with legs <M>{r`\tfrac12`}</M>.</>, math: r`2 \cdot \frac12 \cdot \frac12 \cdot \frac12 = \frac14` },
          { do: <>A triangle is possible exactly if no piece is longer than half of the stick.</>, math: r`1 - \frac34 = \frac14` },
        ]}
        check={<>The three pieces are alike: random points cut a line into gaps that all have the same distribution. So the three failures had to have the same chance, and they do.</>}
      />
    ),
  },
];
