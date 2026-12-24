import { M, MathBlock } from "@/components/Math";
import { opts } from "@/components/opts";
import type { Problem } from "@/components/Practice";

// Practice set for math-foundations/integrals. Recomputed in scripts/alg_cases/area.py, by sympy and by strips.
const r = String.raw;

export const INTEGRAL_PROBLEMS: Problem[] = [
  {
    id: "in-a1", band: 1,
    statement: <>Find <M>{r`\int_1^3 \left(2x + \tfrac1x\right)dx`}</M> to four decimal places.</>,
    answer: r`9.0986`, verify: "9.0986",
    solution: (
      <>
        <MathBlock>{r`\big[x^2 + \ln x\big]_1^3 = (9 + \ln 3) - (1 + 0) = 8 + 1.0986 = 9.0986.`}</MathBlock>
        <p><strong>Check:</strong> the curve goes from 3 to about 6.3 over a width of 2. An average height of 4.55 is in range.</p>
      </>
    ),
  },
  {
    id: "in-a2", band: 1,
    statement: <>Find <M>{r`\int_0^\infty 5e^{-5x}dx`}</M>, and the part of it from <M>{r`x = \tfrac15`}</M> on, to four decimal places.</>,
    answer: r`1,\ \ 0.3679`, verify: "1, 0.3679",
    solution: (
      <>
        <MathBlock>{r`\big[-e^{-5x}\big]_0^\infty = 0 - (-1) = 1, \qquad \big[-e^{-5x}\big]_{1/5}^\infty = e^{-1} = 0.3679.`}</MathBlock>
        <p><strong>Check:</strong> the rest, from 0 to <M>{r`\tfrac15`}</M>, is <M>{r`1 - e^{-1} = 0.6321`}</M>.</p>
      </>
    ),
  },
  {
    id: "in-a3", band: 1,
    statement: <>What is the area enclosed by <M>{r`y = x^2`}</M> and the line <M>{r`y = 4`}</M>?</>,
    answer: r`\tfrac{32}3`, verify: "32/3",
    solution: (
      <>
        <p>They meet at <M>{r`x = \pm 2`}</M>, and the line is on top. The gap is even, so double the right half:</p>
        <MathBlock>{r`2\int_0^2 (4 - x^2)\,dx = 2\left(8 - \tfrac83\right) = \tfrac{32}3.`}</MathBlock>
        <p><strong>Check:</strong> that&rsquo;s two thirds of the 4 by 4 box around it, which is true for every parabola.</p>
      </>
    ),
  },
  {
    id: "in-a4", band: 1, many: true,
    statement: <>Which of these are finite?</>,
    options: opts(<M>{r`\int_1^\infty \frac{dx}{x^{3/2}}`}</M>, <M>{r`\int_0^1 \frac{dx}{\sqrt x}`}</M>, <M>{r`\int_1^\infty \frac{dx}{\sqrt x}`}</M>, <M>{r`\int_0^1 \frac{dx}{x^2}`}</M>),
    verify: "A, B",
    solution: (
      <>
        <p>Going to infinity you need a power above 1, and near 0 a power below 1. A has <M>{r`\tfrac32`}</M> and gives 2. B has{" "}
          <M>{r`\tfrac12`}</M> and gives 2.</p>
        <p><strong>C</strong> grows like <M>{r`2\sqrt b`}</M>. <strong>D</strong> grows like <M>{r`\tfrac1\varepsilon`}</M>.</p>
        <p><strong>Check:</strong> A and B are the same region, turned over the diagonal, with one square more or less at the corner.</p>
      </>
    ),
  },
  {
    id: "in-a5", band: 1,
    statement: <>Find <M>{r`\int_{-2}^{2} (x^3 + 3x^2)\,dx`}</M>.</>,
    answer: r`16`, verify: "16",
    solution: (
      <>
        <p><M>{r`x^3`}</M> is odd and contributes nothing. <M>{r`3x^2`}</M> is even:</p>
        <MathBlock>{r`2\int_0^2 3x^2dx = 2 \times 8 = 16.`}</MathBlock>
        <p><strong>Check:</strong> the long way: <M>{r`\big[\tfrac{x^4}4 + x^3\big]_{-2}^2 = (4 + 8) - (4 - 8) = 16`}</M>.</p>
      </>
    ),
  },
  {
    id: "in-b1", band: 2,
    statement: <>Find <M>{r`\int_0^1 x(1 - x)^5dx`}</M>.</>,
    answer: r`\tfrac1{42}`, verify: "1/42",
    solution: (
      <>
        <p>Flip the interval, so that the fifth power sits on the plain <M>x</M>:</p>
        <MathBlock>{r`\int_0^1 (1 - x)x^5dx = \tfrac16 - \tfrac17 = \tfrac1{42}.`}</MathBlock>
        <p><strong>Check:</strong> multiplying out <M>{r`(1-x)^5`}</M> gives six terms and the same answer.</p>
      </>
    ),
  },
  {
    id: "in-b2", band: 2,
    statement: <>Find <M>{r`\int_0^1 x\,e^x dx`}</M> and <M>{r`\int_1^e \ln x\,dx`}</M>.</>,
    answer: r`1,\ \ 1`, verify: "1, 1",
    solution: (
      <>
        <p>By parts in both. For the second, take <M>{r`u = \ln x`}</M> and <M>{r`v' = 1`}</M>:</p>
        <MathBlock>{r`\big[xe^x\big]_0^1 - \int_0^1 e^xdx = e - (e - 1) = 1, \qquad \big[x\ln x\big]_1^e - \int_1^e 1\,dx = e - (e - 1) = 1.`}</MathBlock>
        <p><strong>Check:</strong> the same answer isn&rsquo;t luck. Put <M>{r`x = e^t`}</M> in the second and it becomes the first.</p>
      </>
    ),
  },
  {
    id: "in-b3", band: 2,
    statement: <>For which <M>c</M> is <M>{r`\int_0^\infty c\,x\,e^{-x/2}dx = 1`}</M>? With that <M>c</M>, find{" "}
      <M>{r`\int_0^\infty c\,x^2e^{-x/2}dx`}</M>.</>,
    answer: r`\tfrac14,\ \ 4`, verify: "1/4, 4",
    solution: (
      <>
        <p>With <M>{r`a = \tfrac12`}</M>:</p>
        <MathBlock>{r`\frac{1!}{(1/2)^2} = 4 \;\Rightarrow\; c = \tfrac14, \qquad \tfrac14 \cdot \frac{2!}{(1/2)^3} = \tfrac14 \times 16 = 4.`}</MathBlock>
        <p><strong>Check:</strong> substituting <M>{r`x = 2t`}</M> stretches the first by <M>{r`2 \times 2`}</M> and the second by{" "}
          <M>{r`2 \times 2 \times 2`}</M>.</p>
      </>
    ),
  },
  {
    id: "in-b4", band: 2,
    statement: <>Integrate <M>{r`x + y`}</M> over the square <M>{r`0 < x < 1,\ 0 < y < 1`}</M>, and then over the part where{" "}
      <M>{r`x + y < 1`}</M>.</>,
    answer: r`1,\ \ \tfrac13`, verify: "1, 1/3",
    solution: (
      <>
        <p>Over the square, <M>x</M> and <M>y</M> each give <M>{r`\tfrac12`}</M>. In the triangle, <M>y</M> stops at <M>{r`1 - x`}</M>:</p>
        <MathBlock>{r`\int_0^1\left(x(1-x) + \tfrac{(1-x)^2}2\right)dx = \tfrac16 + \tfrac16 = \tfrac13.`}</MathBlock>
        <p><strong>Check:</strong> the triangle has area <M>{r`\tfrac12`}</M>, and the average of <M>{r`x + y`}</M> on it is{" "}
          <M>{r`\tfrac13 + \tfrac13 = \tfrac23`}</M>, from its centre of mass.</p>
      </>
    ),
  },
  {
    id: "in-b5", band: 2, many: true,
    statement: <>Which hold for all continuous <M>f</M> and <M>g</M>?</>,
    options: opts(<M>{r`\int_a^b f = -\int_b^a f`}</M>, <M>{r`\int_0^a f(x)\,dx = \int_0^a f(a - x)\,dx`}</M>, <M>{r`\int_0^1 fg = \int_0^1 f \cdot \int_0^1 g`}</M>, <>If <M>{r`\int_0^1 f = 0`}</M>, then <M>f</M> is zero on <M>{r`(0, 1)`}</M></>),
    verify: "A, B",
    solution: (
      <>
        <p>A: <M>{r`F(b) - F(a)`}</M> changes sign when the limits swap. B: the same area, read from right to left.</p>
        <p><strong>C fails</strong> for <M>{r`f = g = x`}</M>: <M>{r`\tfrac13`}</M> against <M>{r`\tfrac14`}</M>. <strong>D fails</strong> for{" "}
          <M>{r`f = x - \tfrac12`}</M>, where a negative part cancels a positive one.</p>
        <p><strong>Check:</strong> D would be true if you also knew that <M>{r`f \ge 0`}</M>.</p>
      </>
    ),
  },
  {
    id: "in-b6", band: 2, many: true,
    statement: <>Which of these are zero?</>,
    options: opts(<M>{r`\int_{-1}^{1} x\,e^{x^2}dx`}</M>, <M>{r`\int_0^{2\pi} \sin x\,dx`}</M>, <M>{r`\int_{-1}^{1} |x|\,x^2dx`}</M>, <M>{r`\int_{-3}^{3} \frac{x^3}{1 + x^4}\,dx`}</M>),
    verify: "A, B, D",
    solution: (
      <>
        <p>A and D are odd functions over an interval that&rsquo;s symmetric about 0. B: one hill and one valley of the same size.</p>
        <p><strong>C is even</strong> and positive: <M>{r`2\int_0^1 x^3dx = \tfrac12`}</M>.</p>
        <p><strong>Check:</strong> odd times even is odd, and even times even is even. In A, <M>x</M> is odd and <M>{r`e^{x^2}`}</M> is even.</p>
      </>
    ),
  },
  {
    id: "in-b7", band: 2, many: true,
    statement: <>A region lies under the curve <M>{r`y = x^2`}</M>, above the <M>x</M> axis, between <M>{r`x = 0`}</M> and <M>{r`x = 1`}</M>. Which give the integral of{" "}
      <M>{r`f(x, y)`}</M> over it?</>,
    options: opts(<M>{r`\int_0^1\!\int_0^{x^2} f\,dy\,dx`}</M>, <M>{r`\int_0^1\!\int_{\sqrt y}^{1} f\,dx\,dy`}</M>, <M>{r`\int_0^1\!\int_0^{\sqrt y} f\,dx\,dy`}</M>, <M>{r`\int_0^{x^2}\!\int_0^1 f\,dx\,dy`}</M>),
    verify: "A, B",
    solution: (
      <>
        <p>A takes vertical slices, from the axis up to the curve. B takes horizontal ones: at height <M>y</M> the region starts at the curve, where{" "}
          <M>{r`x = \sqrt y`}</M>, and goes right to <M>{r`x = 1`}</M>.</p>
        <p><strong>C</strong> covers the part <em>above</em> the curve. <strong>D</strong> has a variable in the outer limits, so its value isn&rsquo;t even a
          number.</p>
        <p><strong>Check:</strong> with <M>{r`f = 1`}</M>, A gives <M>{r`\tfrac13`}</M>, B gives <M>{r`1 - \tfrac23 = \tfrac13`}</M> and C gives{" "}
          <M>{r`\tfrac23`}</M>.</p>
      </>
    ),
  },
  {
    id: "in-c1", band: 3,
    statement: <>Find <M>{r`\displaystyle\int_0^4 \frac{\sqrt x}{\sqrt x + \sqrt{4 - x}}\,dx`}</M>.</>,
    hints: [<span key="1">Don&rsquo;t look for an antiderivative. What does the function look like when you read it from right to left?</span>, <span key="2">Add the integral to its flipped version. The two tops add up to the bottom.</span>],
    answer: r`2`, verify: "2",
    technique: "add the integral to its own reflection",
    solution: (
      <>
        <p>Replace <M>x</M> by <M>{r`4 - x`}</M>. The value stays the same and the top becomes <M>{r`\sqrt{4-x}`}</M>. Add the two:</p>
        <MathBlock>{r`2I = \int_0^4 \frac{\sqrt x + \sqrt{4-x}}{\sqrt x + \sqrt{4-x}}\,dx = \int_0^4 1\,dx = 4 \;\Rightarrow\; I = 2.`}</MathBlock>
        <p><strong>Check:</strong> the function climbs from 0 to 1 and is exactly <M>{r`\tfrac12`}</M> in the middle. An average of one half over a width of
          4 is 2.</p>
      </>
    ),
  },
  {
    id: "in-c2", band: 3,
    statement: <>Let <M>{r`G(x) = \int_0^{x^2} e^{-t}\cos(\pi t)\,dt`}</M>. Find <M>{r`G'(1)`}</M> to four decimal places.</>,
    hints: [<span key="1">You don&rsquo;t need the integral. You need how fast it grows.</span>, <span key="2">The area grows at the height of the curve at its right end. How fast is the right end moving?</span>],
    answer: r`-0.7358`, verify: "-0.7358",
    technique: "differentiate the area: height at the moving end times the speed of that end",
    solution: (
      <>
        <MathBlock>{r`G'(x) = e^{-x^2}\cos(\pi x^2)\cdot 2x \;\Rightarrow\; G'(1) = e^{-1}\cos(\pi)\cdot 2 = -\tfrac2e = -0.7358.`}</MathBlock>
        <p><strong>Check:</strong> at <M>{r`t = 1`}</M> the curve is below the axis, so moving the end to the right takes area away. Negative is
          right.</p>
      </>
    ),
  },
  {
    id: "in-c3", band: 3,
    statement: <>Find <M>{r`\displaystyle\int_0^1\!\int_y^1 e^{x^2}dx\,dy`}</M> to four decimal places.</>,
    hints: [<span key="1">The inner integral has no antiderivative you can write down. Do you have to start with that one?</span>, <span key="2">Sketch the region, and slice it the other way.</span>],
    answer: r`0.8591`, verify: "0.8591",
    technique: "swap the order, and the missing factor appears",
    solution: (
      <>
        <p>The region is <M>{r`0 < y < x < 1`}</M>. Fix <M>x</M> instead, and <M>y</M> runs from 0 to <M>x</M>. Nothing depends on <M>y</M>, so the inner
          integral is just the length <M>x</M>:</p>
        <MathBlock>{r`\int_0^1 x\,e^{x^2}dx = \tfrac12\big[e^{x^2}\big]_0^1 = \frac{e - 1}{2} = 0.8591.`}</MathBlock>
        <p><strong>Check:</strong> the triangle has area <M>{r`\tfrac12`}</M>, and the function lies between 1 and <M>e</M> on it. So the answer is between 0.5
          and 1.36.</p>
      </>
    ),
  },
  {
    id: "in-c4", band: 3,
    statement: <>Find <M>{r`\int_0^\infty x^3e^{-x^2}dx`}</M> and <M>{r`\int_{-\infty}^{\infty} x^2e^{-x^2/2}\,\tfrac{1}{\sqrt{2\pi}}\,dx`}</M>.</>,
    hints: [<span key="1">For the first, one factor of <M>x</M> belongs to the substitution. What&rsquo;s left?</span>, <span key="2">For the second, split <M>{r`x^2 e^{-x^2/2}`}</M> as <M>x</M> times <M>{r`x\,e^{-x^2/2}`}</M> and go by parts. You already know the area under the bell.</span>],
    answer: r`\tfrac12,\ \ 1`, verify: "1/2, 1",
    technique: "keep one x for the substitution; by parts, down to an integral you know",
    solution: (
      <>
        <p>With <M>{r`u = x^2`}</M> and <M>{r`x\,dx = \tfrac12du`}</M>, the first is{" "}
          <M>{r`\tfrac12\int_0^\infty u\,e^{-u}du = \tfrac12`}</M>.</p>
        <p>For the second, <M>{r`x\,e^{-x^2/2}`}</M> integrates to <M>{r`-e^{-x^2/2}`}</M>:</p>
        <MathBlock>{r`\frac{1}{\sqrt{2\pi}}\left(\big[-x\,e^{-x^2/2}\big]_{-\infty}^{\infty} + \int_{-\infty}^\infty e^{-x^2/2}dx\right) = \frac{0 + \sqrt{2\pi}}{\sqrt{2\pi}} = 1.`}</MathBlock>
        <p><strong>Check:</strong> the second one is the variance of a standard normal, and that has to be 1.</p>
      </>
    ),
  },
];
