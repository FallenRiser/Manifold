import { M, MathBlock } from "@/components/Math";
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
      <>
        <MathBlock>{r`1 - 0.6 = 0.4, \qquad 0.2 + 0.3 = 0.5, \qquad \frac{0.1}{0.1 + 0.4} = 0.2.`}</MathBlock>
        <p><strong>Check:</strong> <M>{r`P(X = 0) = 0.3`}</M>, and given <M>{r`Y = 1`}</M> it&rsquo;s 0.2. So the two are dependent.</p>
      </>
    ),
  },
  {
    id: "jo-a2", band: 1,
    statement: <>The density of <M>{r`(X, Y)`}</M> is a constant <M>c</M> on <M>{r`0 < x < 2,\ 0 < y < 3`}</M>. Find <M>c</M> and{" "}
      <M>{r`P(X + Y < 2)`}</M>.</>,
    answer: r`\tfrac16,\ \ \tfrac13`, verify: "1/6, 1/3",
    solution: (
      <>
        <p>The area is 6, so <M>{r`c = \tfrac16`}</M>. The event is a triangle with legs 2 and 2, area 2:</p>
        <MathBlock>{r`\tfrac26 = \tfrac13.`}</MathBlock>
        <p><strong>Check:</strong> the triangle fits inside the rectangle, since both legs are at most the sides. If it stuck out, you&rsquo;d have to cut it.</p>
      </>
    ),
  },
  {
    id: "jo-a3", band: 1, many: true,
    statement: <><M>X</M> and <M>Y</M> are each 0 or 1, with <M>{r`p(0,0) = 0.12,\ p(0,1) = 0.28,\ p(1,0) = 0.18,\ p(1,1) = 0.42`}</M>. Which are true?</>,
    options: opts(<>They&rsquo;re independent.</>, <M>{r`P(Y = 1 \mid X = 0) = 0.7`}</M>, <M>{r`P(X = Y) = 0.54`}</M>, <M>{r`P(X = 0) = 0.3`}</M>),
    verify: "A, B, C",
    solution: (
      <>
        <p>Row totals 0.4 and 0.6, column totals 0.3 and 0.7. Every cell is the product: <M>{r`0.4 \times 0.3 = 0.12`}</M>, and so on.</p>
        <p>B is then just <M>{r`P(Y = 1)`}</M>. C is <M>{r`0.12 + 0.42`}</M>. <strong>D</strong> is the total for <M>{r`Y = 0`}</M>. For <M>X</M> it&rsquo;s 0.4.</p>
        <p><strong>Check:</strong> in a 2 by 2 table one matching cell is enough, because the totals then fix the other three.</p>
      </>
    ),
  },
  {
    id: "jo-a4", band: 1, many: true,
    statement: <>For which of these joint densities are <M>X</M> and <M>Y</M> independent?</>,
    options: opts(<><M>{r`4xy`}</M> on <M>{r`0 < x < 1,\ 0 < y < 1`}</M></>, <><M>{r`8xy`}</M> on <M>{r`0 < x < y < 1`}</M></>, <><M>{r`e^{-x-y}`}</M> on <M>{r`x > 0,\ y > 0`}</M></>, <><M>{r`x + y`}</M> on <M>{r`0 < x < 1,\ 0 < y < 1`}</M></>),
    verify: "A, C",
    solution: (
      <>
        <p>A and C split into a function of <M>x</M> times a function of <M>y</M>, on a rectangle (C&rsquo;s has no end).</p>
        <p><strong>B</strong> has the right formula on a triangle. <strong>D</strong> has a square, but a sum doesn&rsquo;t split.</p>
        <p><strong>Check D:</strong> <M>{r`f_X(x) = x + \tfrac12`}</M> and <M>{r`f_Y(y) = y + \tfrac12`}</M>, and their product isn&rsquo;t{" "}
          <M>{r`x + y`}</M>.</p>
      </>
    ),
  },
  {
    id: "jo-a5", band: 1,
    statement: <>Two fair dice are rolled. <M>S</M> is the smaller number and <M>L</M> the larger. Find <M>{r`P(S = 2, L = 5)`}</M> and{" "}
      <M>{r`P(L = 5 \mid S = 2)`}</M>.</>,
    answer: r`\tfrac1{18},\ \ \tfrac29`, verify: "1/18, 2/9",
    solution: (
      <>
        <p>(2, 5) and (5, 2) give <M>{r`\tfrac2{36} = \tfrac1{18}`}</M>. For <M>{r`S = 2`}</M> there are 9 pairs: (2, 2), and two each for 3, 4, 5 and 6 as the larger.
          So <M>{r`\tfrac29`}</M>.</p>
        <p><strong>Check:</strong> <M>{r`P(S = 2) = \left(\tfrac56\right)^2 - \left(\tfrac46\right)^2 = \tfrac9{36}`}</M>.</p>
      </>
    ),
  },
  {
    id: "jo-b1", band: 2,
    statement: <><M>{r`f(x, y) = c\,xy`}</M> on <M>{r`0 < x < y < 2`}</M>. Find <M>c</M> and <M>{r`P(Y < 1)`}</M>.</>,
    answer: r`\tfrac12,\ \ \tfrac1{16}`, verify: "1/2, 1/16",
    solution: (
      <>
        <MathBlock>{r`\int_0^2\!\!\int_0^y xy\,dx\,dy = \int_0^2 \tfrac{y^3}{2}\,dy = 2 \;\Rightarrow\; c = \tfrac12.`}</MathBlock>
        <p>The marginal is <M>{r`f_Y(y) = \tfrac{y^3}4`}</M>, so <M>{r`P(Y < 1) = \tfrac1{16}`}</M>.</p>
        <p><strong>Check:</strong> halving both axes shrinks the volume by <M>{r`2^4`}</M>: two powers from <M>{r`xy`}</M> and two from the area.</p>
      </>
    ),
  },
  {
    id: "jo-b2", band: 2,
    statement: <><M>X</M> is uniform on 0 to 1, and <M>Y</M> is exponential with mean 1, independently. Find <M>{r`P(Y > X)`}</M> to four decimal places.</>,
    answer: r`0.6321`, verify: "0.6321",
    solution: (
      <>
        <p>For a given <M>x</M> the chance is <M>{r`e^{-x}`}</M>. Average it over <M>x</M>:</p>
        <MathBlock>{r`\int_0^1 e^{-x}dx = 1 - e^{-1} = 0.6321.`}</MathBlock>
        <p><strong>Check:</strong> it has to lie between <M>{r`e^{-1} = 0.37`}</M> and 1, the values at the two ends.</p>
      </>
    ),
  },
  {
    id: "jo-b3", band: 2,
    statement: <>A point is chosen evenly inside the triangle <M>{r`0 < x < y < 1`}</M>. Find the marginal density of <M>Y</M> at 0.8, and{" "}
      <M>{r`P(X > 0.2 \mid Y = 0.8)`}</M>.</>,
    answer: r`1.6,\ \ \tfrac34`, verify: "1.6, 3/4",
    solution: (
      <>
        <p>The area is a half, so the density is 2. The slice at height <M>y</M> has length <M>y</M>, so <M>{r`f_Y(y) = 2y`}</M>, which is 1.6 at 0.8.</p>
        <p>On that slice <M>X</M> is uniform on 0 to 0.8: <M>{r`\tfrac{0.8 - 0.2}{0.8} = \tfrac34`}</M>.</p>
        <p><strong>Check:</strong> a flat joint density always has flat slices. The marginals needn&rsquo;t be flat, and <M>{r`2y`}</M> isn&rsquo;t.</p>
      </>
    ),
  },
  {
    id: "jo-b4", band: 2,
    statement: <>You roll a fair die, and then flip a fair coin as many times as the die shows. What is the chance of no heads at all? Given that there were none, what is the
      chance that the die showed 1?</>,
    answer: r`\tfrac{21}{128},\ \ \tfrac{32}{63}`, verify: "21/128, 32/63",
    solution: (
      <>
        <p>The joint chance of &ldquo;die <M>k</M>, no heads&rdquo; is <M>{r`\tfrac16 \cdot 2^{-k}`}</M>. Add over <M>k</M>:</p>
        <MathBlock>{r`\tfrac16\left(\tfrac12 + \tfrac14 + \cdots + \tfrac1{64}\right) = \tfrac16 \cdot \tfrac{63}{64} = \tfrac{21}{128}, \qquad \frac{1/12}{21/128} = \frac{32}{63}.`}</MathBlock>
        <p><strong>Check:</strong> just over a half. Given no heads, each value of the die is half as likely as the one before.</p>
      </>
    ),
  },
  {
    id: "jo-b5", band: 2, many: true,
    statement: <><M>X</M> and <M>Y</M> are each 0 or 1, with <M>{r`P(X = 1) = 0.7`}</M> and <M>{r`P(Y = 1) = 0.6`}</M>. Which values of{" "}
      <M>{r`P(X = 1,\ Y = 1)`}</M> are possible?</>,
    options: opts(<>0.30</>, <>0.42</>, <>0.60</>, <>0.65</>),
    verify: "A, B, C",
    solution: (
      <>
        <p>Both can&rsquo;t happen more often than the rarer one: at most 0.6. And <M>{r`0.7 + 0.6 - 1 = 0.3`}</M> is the least overlap that fits into probability 1. Every
          value between works.</p>
        <p>B is the independent case, <M>{r`0.7 \times 0.6`}</M>.</p>
        <p><strong>Check D:</strong> with 0.65 the cell for <M>{r`X = 0, Y = 1`}</M> would be <M>{r`0.6 - 0.65 < 0`}</M>.</p>
      </>
    ),
  },
  {
    id: "jo-b6", band: 2, many: true,
    statement: <><M>{r`(X, Y)`}</M> has joint density <M>f</M>. Which are always true?</>,
    options: opts(<M>{r`f_X(x) = \int_{-\infty}^\infty f(x, y)\,dy`}</M>, <><M>{r`f(x \mid y)`}</M> has area 1 as a function of <M>x</M>.</>, <><M>{r`f(x \mid y)`}</M> has area 1 as a function of <M>y</M>.</>, <>If <M>{r`f(x, y) = g(x)h(y)`}</M> for all <M>x</M> and <M>y</M>, they&rsquo;re independent.</>),
    verify: "A, B, D",
    solution: (
      <>
        <p>A is the definition of a marginal. B: each slice was rescaled for just that purpose. D is the splitting rule, with &ldquo;for all <M>x</M> and <M>y</M>&rdquo;
          taking care of the region.</p>
        <p><strong>C</strong> adds up numbers from different slices, and nothing makes them add to 1.</p>
        <p><strong>Check C:</strong> for the flat triangle <M>{r`0 < x < y < 1`}</M>, <M>{r`f(x \mid y) = \tfrac1y`}</M>. Over <M>y</M> from <M>x</M> to 1 that gives{" "}
          <M>{r`-\ln x`}</M>.</p>
      </>
    ),
  },
  {
    id: "jo-b7", band: 2,
    statement: <>A point is chosen evenly inside a disc with radius 1 around the origin. Find <M>{r`P(|X| + |Y| < 1)`}</M> to four decimal places, and{" "}
      <M>{r`P(X > 0.3 \mid Y = 0.8)`}</M>.</>,
    answer: r`0.6366,\ \ \tfrac14`, verify: "0.6366, 1/4",
    solution: (
      <>
        <p><M>{r`|x| + |y| < 1`}</M> is a square standing on its corner, with diagonals of 2 and area 2:</p>
        <MathBlock>{r`\frac{2}{\pi} = 0.6366.`}</MathBlock>
        <p>At <M>{r`y = 0.8`}</M> the slice runs from −0.6 to 0.6, and <M>X</M> is uniform on it: <M>{r`\tfrac{0.3}{1.2} = \tfrac14`}</M>.</p>
        <p><strong>Check:</strong> <M>{r`0.6^2 + 0.8^2 = 1`}</M>, so the ends of the slice are on the circle.</p>
      </>
    ),
  },
  {
    id: "jo-c1", band: 3,
    statement: <><M>X</M>, <M>Y</M> and <M>Z</M> are independent and uniform on 0 to 1. Find <M>{r`P(X < Y < Z)`}</M> and <M>{r`P(Z > XY)`}</M>.</>,
    hints: [<span key="1">Neither needs a triple integral. For the first, how many orders are there?</span>, <span key="2">For the second, suppose <M>X</M> and <M>Y</M> are known. What is the chance then, and what is its average?</span>],
    answer: r`\tfrac16,\ \ \tfrac34`, verify: "1/6, 3/4",
    technique: "symmetry for an order; condition on two and average the third",
    solution: (
      <>
        <p>All six orders are equally likely, so the first is <M>{r`\tfrac16`}</M>.</p>
        <p>Given <M>X</M> and <M>Y</M>, <M>{r`P(Z > XY) = 1 - XY`}</M>. Its average is</p>
        <MathBlock>{r`1 - E[XY] = 1 - \tfrac12 \cdot \tfrac12 = \tfrac34.`}</MathBlock>
        <p><strong>Check:</strong> <M>{r`XY`}</M> is smaller than either factor, so <M>Z</M> should beat it well over half the time.</p>
      </>
    ),
  },
  {
    id: "jo-c2", band: 3,
    statement: <><M>X</M> and <M>Y</M> are independent exponential waits with the same mean. What is <M>{r`P(X > 2Y)`}</M>?</>,
    hints: [<span key="1">The mean can&rsquo;t matter, because only the ratio does.</span>, <span key="2">What kind of variable is <M>{r`2Y`}</M>? Then it&rsquo;s a race.</span>],
    answer: r`\tfrac13`, verify: "1/3",
    technique: "rescale one variable and call it a race",
    solution: (
      <>
        <p>With mean 1, <M>{r`2Y`}</M> is exponential with rate <M>{r`\tfrac12`}</M>. It has to come before <M>X</M>, with rate 1:</p>
        <MathBlock>{r`\frac{1/2}{1/2 + 1} = \frac13.`}</MathBlock>
        <p><strong>Check:</strong> by the integral: <M>{r`\int_0^\infty e^{-y}e^{-2y}dy = \tfrac13`}</M>. By symmetry <M>{r`P(Y > 2X)`}</M> is{" "}
          <M>{r`\tfrac13`}</M> too, so the two waits are within a factor of 2 only a third of the time.</p>
      </>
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
      <>
        <p>You need <M>{r`B^2 \ge C`}</M>. On the unit square that&rsquo;s the area under a parabola: <M>{r`\int_0^1 b^2db = \tfrac13`}</M>.</p>
        <p>On the 4 by 4 square, the parabola reaches the top at <M>{r`b = 2`}</M>. Beyond that every <M>c</M> works:</p>
        <MathBlock>{r`\frac{1}{16}\left(\int_0^2 b^2db + 2 \times 4\right) = \frac{1}{16}\left(\tfrac83 + 8\right) = \frac23.`}</MathBlock>
        <p><strong>Check:</strong> on ever larger squares the answer goes to 1, since <M>{r`b^2`}</M> outgrows <M>c</M>.</p>
      </>
    ),
  },
  {
    id: "jo-c4", band: 3,
    statement: <>A stick is broken at two independent points, each chosen evenly along it. What is the chance that the three pieces can form a triangle?</>,
    hints: [<span key="1">Three lengths form a triangle when none of them is too long. How long is too long?</span>, <span key="2">Mark the two break points as a point in the unit square, and shade where each piece is longer than a half.</span>],
    answer: r`\tfrac14`, verify: "1/4",
    technique: "count what fails: one piece longer than half the stick",
    solution: (
      <>
        <p>It works unless some piece is longer than <M>{r`\tfrac12`}</M>, and only one can be. The first piece is longer than a half when both breaks lie in the right half:{" "}
          <M>{r`\tfrac14`}</M>. The last is, when both lie in the left half: <M>{r`\tfrac14`}</M>. The middle is, when the breaks are more than{" "}
          <M>{r`\tfrac12`}</M> apart: two triangles with total area <M>{r`\tfrac14`}</M>.</p>
        <MathBlock>{r`1 - \tfrac34 = \tfrac14.`}</MathBlock>
        <p><strong>Check:</strong> the three pieces are alike, as the gaps between random points always are, so the three failures had to have the same chance.</p>
      </>
    ),
  },
];
