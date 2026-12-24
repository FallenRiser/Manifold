import { M, MathBlock } from "@/components/Math";
import { opts } from "@/components/opts";
import type { Problem } from "@/components/Practice";

// Practice set for math-foundations/optimising-on-an-interval. Recomputed in scripts/alg_cases/interval.py.
const r = String.raw;

export const OPTIMISING_PROBLEMS: Problem[] = [
  {
    id: "op-a1", band: 1,
    statement: <>Find the smallest and the largest value of <M>{r`x^2 - 6x + 5`}</M> on 0 to 4, ends included.</>,
    answer: r`-4,\ \ 5`, verify: "-4, 5",
    solution: (
      <>
        <MathBlock>{r`f(3) = -4, \qquad f(0) = 5, \qquad f(4) = -3.`}</MathBlock>
        <p><strong>Check:</strong> the end farther from the vertex at 3 wins. That&rsquo;s 0.</p>
      </>
    ),
  },
  {
    id: "op-a2", band: 1,
    statement: <>Find the largest and the smallest value of <M>{r`x^3 - 12x`}</M> on −3 to 5, ends included.</>,
    answer: r`65,\ \ -16`, verify: "65, -16",
    solution: (
      <>
        <p>Critical at −2 and 2. The four candidates: <M>{r`f(-3) = 9,\ f(-2) = 16,\ f(2) = -16,\ f(5) = 65`}</M>.</p>
        <p><strong>Check:</strong> the local maximum, 16, isn&rsquo;t even close to the global one.</p>
      </>
    ),
  },
  {
    id: "op-a3", band: 1, many: true,
    statement: <>Which functions are convex on all real numbers?</>,
    options: opts(<M>{r`e^{-x}`}</M>, <M>{r`x^4`}</M>, <M>{r`|x|`}</M>, <M>{r`x^3`}</M>),
    verify: "A, B, C",
    solution: (
      <>
        <p>A and B have second derivatives that are never negative. C has no second derivative at 0, and the line between two of its points still never runs below the graph.</p>
        <p><strong>D</strong> bends down on the left of 0.</p>
        <p><strong>Check:</strong> <M>{r`x^4`}</M> has <M>{r`f''(0) = 0`}</M>. Convex allows that.</p>
      </>
    ),
  },
  {
    id: "op-a4", band: 1,
    statement: <>You have 100 metres of fence for a rectangular field along a straight river. The river side needs no fence. What is the largest area you can enclose, in square metres?</>,
    answer: r`1250`, verify: "1250",
    solution: (
      <>
        <p>With <M>x</M> for the two sides away from the river, the third is <M>{r`100 - 2x`}</M>:</p>
        <MathBlock>{r`A = x(100 - 2x), \quad A' = 100 - 4x = 0 \;\Rightarrow\; x = 25, \quad 25 \times 50 = 1250.`}</MathBlock>
        <p><strong>Check:</strong> mirror the field in the river. You get a full rectangle with 200 metres of fence, and the best one is a square of 50 by 50. Half of 2500 is 1250.</p>
      </>
    ),
  },
  {
    id: "op-a5", band: 1, many: true,
    statement: <>Which functions have a largest value on 0 to 1, with both ends left out?</>,
    options: opts(<M>{r`x`}</M>, <M>{r`x(1 - x)`}</M>, <>the constant 5</>, <M>{r`\tfrac1x`}</M>),
    verify: "B, C",
    solution: (
      <>
        <p>B peaks at <M>{r`\tfrac12`}</M>, inside. C is 5 everywhere, so every point is a largest one.</p>
        <p><strong>A</strong> comes as close to 1 as you like without reaching it. <strong>D</strong> has no upper limit at all.</p>
        <p><strong>Check:</strong> with the ends included, A would have one, at 1.</p>
      </>
    ),
  },
  {
    id: "op-b1", band: 2,
    statement: <>Which point of the curve <M>{r`y = \sqrt x`}</M> is closest to <M>{r`(4, 0)`}</M>? Give its <M>x</M>, and the distance to four decimal places.</>,
    answer: r`3.5,\ \ 1.9365`, verify: "3.5, 1.9365",
    solution: (
      <>
        <p>Minimise the <em>squared</em> distance. The root would only get in the way:</p>
        <MathBlock>{r`(x - 4)^2 + x = x^2 - 7x + 16 \;\Rightarrow\; x = 3.5, \qquad \sqrt{0.25 + 3.5} = 1.9365.`}</MathBlock>
        <p><strong>Check:</strong> the point right above, <M>{r`(4, 2)`}</M>, is 2 away, a little farther.</p>
      </>
    ),
  },
  {
    id: "op-b2", band: 2,
    statement: <>A closed can must hold <M>{r`16\pi`}</M> cubic centimetres. Which radius and which height need the least metal?</>,
    answer: r`2,\ \ 4`, verify: "2, 4",
    solution: (
      <>
        <p><M>{r`h = \tfrac{16}{r^2}`}</M>, so the surface is <M>{r`2\pi r^2 + 2\pi rh = 2\pi\left(r^2 + \tfrac{16}r\right)`}</M>. Its slope is 0 when</p>
        <MathBlock>{r`2r = \frac{16}{r^2} \;\Rightarrow\; r^3 = 8, \quad r = 2, \quad h = 4.`}</MathBlock>
        <p><strong>Check:</strong> the best can is always as high as it is wide.</p>
      </>
    ),
  },
  {
    id: "op-b3", band: 2,
    statement: <>A rectangle has its base on the <M>x</M> axis and its two upper corners on the parabola <M>{r`y = 12 - x^2`}</M>. How large can its area be?</>,
    answer: r`32`, verify: "32",
    solution: (
      <>
        <MathBlock>{r`A = 2x(12 - x^2), \quad A' = 24 - 6x^2 = 0 \;\Rightarrow\; x = 2, \quad 4 \times 8 = 32.`}</MathBlock>
        <p><strong>Check:</strong> the range is 0 to <M>{r`\sqrt{12}`}</M>, and at both ends the area is 0.</p>
      </>
    ),
  },
  {
    id: "op-b4", band: 2,
    statement: <><M>f</M> is convex and differentiable, with <M>{r`f(0) = 4`}</M>, <M>{r`f(10) = 2`}</M> and <M>{r`f'(0) = -1`}</M>. What is the largest value that <M>{r`f(5)`}</M> can have?
      Below which value can it certainly not fall?</>,
    answer: r`3,\ \ -1`, verify: "3, -1",
    solution: (
      <>
        <p>The graph lies below the line through its two points: at 5 that&rsquo;s <M>{r`\tfrac{4 + 2}2 = 3`}</M>. And it lies above its tangent at 0: <M>{r`4 - 5 = -1`}</M>.</p>
        <p><strong>Check:</strong> so <M>{r`-1 \le f(5) \le 3`}</M>, without knowing any formula.</p>
      </>
    ),
  },
  {
    id: "op-b5", band: 2, many: true,
    statement: <><M>f</M> is convex and continuous on 0 to 10, ends included. Which are always true?</>,
    options: opts(<>The largest value is at 0 or at 10.</>, <>The smallest value is at 0 or at 10.</>, <>If <M>{r`f(2) = f(8) = 1`}</M>, then <M>{r`f(5) \le 1`}</M>.</>, <>If <M>{r`f(2) = f(8) = 1`}</M>, then <M>{r`f(10) \ge 1`}</M>.</>),
    verify: "A, C, D",
    solution: (
      <>
        <p>A: every point inside lies below the line between the two ends, so it can&rsquo;t beat the higher one. C: 5 lies between 2 and 8, so the graph is on or below the line at height 1.</p>
        <p>D: if <M>{r`f(10)`}</M> were below 1, the line from 2 to 10 would pass below 1 at 8, and <M>{r`f(8)`}</M> would be above it.</p>
        <p><strong>B</strong> fails for any bowl with its bottom inside, such as <M>{r`(x - 5)^2`}</M>.</p>
        <p><strong>Check:</strong> between two equal heights a convex function is lower, and outside them it&rsquo;s higher.</p>
      </>
    ),
  },
  {
    id: "op-b6", band: 2,
    statement: <>Newton&rsquo;s step for solving <M>{r`g(x) = 0`}</M> is <M>{r`x \leftarrow x - \tfrac{g(x)}{g'(x)}`}</M>. Use it on <M>{r`x^2 - 7`}</M>, starting at 3. What do you have after one step and after
      two? Give four decimal places.</>,
    answer: r`2.6667,\ \ 2.6458`, verify: "2.6667, 2.6458",
    solution: (
      <>
        <MathBlock>{r`x - \frac{x^2 - 7}{2x} = \frac12\left(x + \frac7x\right): \qquad \tfrac12\left(3 + \tfrac73\right) = 2.6667, \qquad 2.6458.`}</MathBlock>
        <p><strong>Check:</strong> <M>{r`\sqrt7 = 2.64575`}</M>. To minimise <M>f</M>, take <M>{r`g = f'`}</M> and you have the step from the page.</p>
      </>
    ),
  },
  {
    id: "op-b7", band: 2,
    statement: <>At a price of <M>p</M> you sell <M>{r`200 - 4p`}</M> pieces, and each costs you 10. Which price gives the largest profit, and how large is it?</>,
    answer: r`30,\ \ 1600`, verify: "30, 1600",
    solution: (
      <>
        <MathBlock>{r`(p - 10)(200 - 4p): \quad \text{zeros at } 10 \text{ and } 50 \;\Rightarrow\; \text{peak halfway, at } 30, \quad 20 \times 80 = 1600.`}</MathBlock>
        <p><strong>Check:</strong> the slope is <M>{r`240 - 8p`}</M>, which is 0 at 30.</p>
      </>
    ),
  },
  {
    id: "op-b8", band: 2, many: true,
    statement: <>Gradient descent on <M>{r`f(x) = x^2`}</M> starts at 1 and uses the step <M>{r`x \leftarrow x - \eta f'(x)`}</M>. For which <M>{r`\eta`}</M> does it approach the minimum?</>,
    options: opts(<>0.1</>, <>0.5</>, <>0.9</>, <>1</>),
    verify: "A, B, C",
    solution: (
      <>
        <p>Each step multiplies <M>x</M> by <M>{r`1 - 2\eta`}</M>: 0.8, 0, −0.8 and −1. It approaches 0 when that factor is below 1 in size.</p>
        <p>With 0.5 it arrives in a single step. With 0.9 it jumps from side to side and still closes in. With <strong>1</strong> it jumps between 1 and −1 for ever.</p>
        <p><strong>Check:</strong> the limit is <M>{r`\eta < \tfrac{2}{f''}`}</M>, which is 1 here.</p>
      </>
    ),
  },
  {
    id: "op-c1", band: 3,
    statement: <>Find the smallest value of <M>{r`x^2 + y^2`}</M> for all <M>x</M> and <M>y</M> with <M>{r`x + 2y = 5`}</M>.</>,
    hints: [<span key="1">What does <M>{r`x^2 + y^2`}</M> measure in a picture?</span>, <span key="2">It&rsquo;s the squared distance from the origin to a line.</span>],
    answer: r`5`, verify: "5",
    technique: "read it as the distance from a point to a line",
    solution: (
      <>
        <p>The distance from the origin to the line is <M>{r`\tfrac{5}{\sqrt{1^2 + 2^2}} = \sqrt5`}</M>. So the smallest value is 5, at <M>{r`(1, 2)`}</M>.</p>
        <p><strong>Check:</strong> with one variable: <M>{r`(5 - 2y)^2 + y^2`}</M> has slope <M>{r`-4(5 - 2y) + 2y = 0`}</M> at <M>{r`y = 2`}</M>.</p>
      </>
    ),
  },
  {
    id: "op-c2", band: 3,
    statement: <>Where on 0 to 10 is <M>{r`x^3(10 - x)^2`}</M> largest, and what is the largest value?</>,
    hints: [<span key="1">Don&rsquo;t multiply out. Take the log first: the peak stays where it is.</span>, <span key="2"><M>{r`\tfrac3x = \tfrac{2}{10 - x}`}</M></span>],
    answer: r`6,\ \ 3456`, verify: "6, 3456",
    technique: "maximise the log of a product",
    solution: (
      <>
        <p><M>{r`3\ln x + 2\ln(10 - x)`}</M> has slope 0 when <M>{r`3(10 - x) = 2x`}</M>, so <M>{r`x = 6`}</M>. The value is <M>{r`216 \times 16 = 3456`}</M>.</p>
        <p><strong>Check:</strong> the 10 is shared out in the ratio of the exponents, 3 to 2. That&rsquo;s how <M>{r`p^k(1-p)^{n-k}`}</M> leads to the estimate <M>{r`\tfrac kn`}</M>.</p>
      </>
    ),
  },
  {
    id: "op-c3", band: 3,
    statement: <>Two villages lie on the same side of a straight river, 3 km and 5 km from it. Along the river they&rsquo;re 6 km apart. A pipe runs from the first village to a point on the river and on to the
      second. How long must it be at least?</>,
    hints: [<span key="1">With one variable you get a sum of two square roots. There&rsquo;s a way without calculus.</span>, <span key="2">Mirror one village in the river. How do the lengths change?</span>],
    answer: r`10`, verify: "10",
    technique: "reflect one point, and the shortest way is a straight line",
    solution: (
      <>
        <p>Mirror the first village to the other bank. The way from there to any point of the river is just as long. So the shortest pipe is as long as the straight line:</p>
        <MathBlock>{r`\sqrt{6^2 + (3 + 5)^2} = 10.`}</MathBlock>
        <p><strong>Check:</strong> the line crosses the river 2.25 km along. <M>{r`\sqrt{3^2 + 2.25^2} + \sqrt{5^2 + 3.75^2} = 3.75 + 6.25`}</M>.</p>
      </>
    ),
  },
  {
    id: "op-c4", band: 3,
    statement: <>For which <M>x</M> is the larger of the two numbers <M>{r`2x + 1`}</M> and <M>{r`7 - x`}</M> as small as possible, and how small is it?</>,
    hints: [<span key="1">Sketch both lines, and trace the upper one of the two.</span>, <span key="2">One rises and the other falls. Where is the lowest point of that path?</span>],
    answer: r`2,\ \ 5`, verify: "2, 5",
    technique: "the best worst case is where the two are equal",
    solution: (
      <>
        <p>The upper path falls along <M>{r`7 - x`}</M> until the lines cross, and rises along <M>{r`2x + 1`}</M> after that. So the lowest point is the crossing:</p>
        <MathBlock>{r`2x + 1 = 7 - x \;\Rightarrow\; x = 2, \text{ with value } 5.`}</MathBlock>
        <p><strong>Check:</strong> there&rsquo;s no slope at that point. Setting a derivative to 0 finds nothing, and the corner is the answer.</p>
      </>
    ),
  },
];
