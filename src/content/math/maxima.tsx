import { M, MathBlock } from "@/components/Math";
import { opts } from "@/components/opts";
import type { Problem } from "@/components/Practice";

// Practice set for math-foundations/maxima-and-minima. Recomputed in scripts/alg_cases/peaks.py.
const r = String.raw;

export const MAXIMA_PROBLEMS: Problem[] = [
  {
    id: "mx-a1", band: 1,
    statement: <>Where does <M>{r`x^2 - 8x + 3`}</M> have its minimum, and what is its value there?</>,
    answer: r`4,\ \ -13`, verify: "4, -13",
    solution: (
      <>
        <MathBlock>{r`2x - 8 = 0 \;\Rightarrow\; x = 4, \qquad 16 - 32 + 3 = -13.`}</MathBlock>
        <p><strong>Check:</strong> <M>{r`(x - 4)^2 - 13`}</M>. For a parabola the turning point is at <M>{r`-\tfrac b{2a}`}</M>.</p>
      </>
    ),
  },
  {
    id: "mx-a2", band: 1,
    statement: <>Where does <M>{r`x e^{-x}`}</M> have its maximum, and what is the value, to four decimal places?</>,
    answer: r`1,\ \ 0.3679`, verify: "1, 0.3679",
    solution: (
      <>
        <MathBlock>{r`f'(x) = e^{-x}(1 - x) = 0 \;\Rightarrow\; x = 1, \qquad f(1) = e^{-1} = 0.3679.`}</MathBlock>
        <p><strong>Check:</strong> the slope is positive before 1 and negative after it.</p>
      </>
    ),
  },
  {
    id: "mx-a3", band: 1, many: true,
    statement: <>Which are true for <M>{r`f(x) = x^4 - 4x^3`}</M>?</>,
    options: opts(<>Its critical points are 0 and 3.</>, <>It has a local minimum at 3.</>, <>It has a local maximum at 0.</>, <>It has inflection points at 0 and 2.</>),
    verify: "A, B, D",
    solution: (
      <>
        <p><M>{r`f'(x) = 4x^2(x - 3)`}</M> and <M>{r`f''(x) = 12x(x - 2)`}</M>. At 3 the slope goes from minus to plus. <M>{r`f''`}</M> changes sign at 0 and at 2.</p>
        <p><strong>C:</strong> <M>{r`x^2`}</M> keeps the sign at 0. The function falls, pauses, and falls on.</p>
        <p><strong>Check:</strong> 0 is a level inflection point: a ledge.</p>
      </>
    ),
  },
  {
    id: "mx-a4", band: 1,
    statement: <>For <M>{r`x > 0`}</M>, where is <M>{r`x + \dfrac9x`}</M> smallest, and how small is it?</>,
    answer: r`3,\ \ 6`, verify: "3, 6",
    solution: (
      <>
        <MathBlock>{r`1 - \frac{9}{x^2} = 0 \;\Rightarrow\; x = 3, \qquad 3 + 3 = 6.`}</MathBlock>
        <p><strong>Check:</strong> a sum of two positive numbers with a fixed product is smallest when they&rsquo;re equal.</p>
      </>
    ),
  },
  {
    id: "mx-a5", band: 1,
    statement: <>Where does <M>{r`2x^3 - 3x^2 - 36x + 7`}</M> have its local maximum? Its local minimum?</>,
    answer: r`-2,\ \ 3`, verify: "-2, 3",
    solution: (
      <>
        <MathBlock>{r`f'(x) = 6(x^2 - x - 6) = 6(x + 2)(x - 3), \qquad f''(x) = 12x - 6.`}</MathBlock>
        <p><M>{r`f''(-2) = -30`}</M>, a maximum. <M>{r`f''(3) = 30`}</M>, a minimum.</p>
        <p><strong>Check:</strong> a cubic with a positive leading term climbs, dips and climbs, so the maximum comes first.</p>
      </>
    ),
  },
  {
    id: "mx-b1", band: 2,
    statement: <><M>{r`f(x) = x^3 + ax^2 + bx`}</M> has local extremes at 1 and at 3. Find <M>a</M> and <M>b</M>.</>,
    answer: r`-6,\ \ 9`, verify: "-6, 9",
    solution: (
      <>
        <p>The slope has zeros 1 and 3 and leading coefficient 3:</p>
        <MathBlock>{r`3x^2 + 2ax + b = 3(x - 1)(x - 3) = 3x^2 - 12x + 9 \;\Rightarrow\; a = -6, \; b = 9.`}</MathBlock>
        <p><strong>Check:</strong> the two are different simple zeros, so both really are extremes.</p>
      </>
    ),
  },
  {
    id: "mx-b2", band: 2,
    statement: <>Where does <M>{r`\dfrac{\ln x}{x}`}</M> have its maximum, and how large is it? Give four decimal places for both.</>,
    answer: r`2.7183,\ \ 0.3679`, verify: "2.7183, 0.3679",
    solution: (
      <>
        <MathBlock>{r`f'(x) = \frac{1 - \ln x}{x^2} = 0 \;\Rightarrow\; x = e, \qquad f(e) = \frac1e.`}</MathBlock>
        <p><strong>Check:</strong> it settles which is larger, <M>{r`e^\pi`}</M> or <M>{r`\pi^e`}</M>. <M>{r`\tfrac{\ln\pi}\pi < \tfrac{\ln e}e`}</M> gives{" "}
          <M>{r`\pi^e < e^\pi`}</M>.</p>
      </>
    ),
  },
  {
    id: "mx-b3", band: 2, many: true,
    statement: <><M>{r`f'(c) = 0`}</M> and <M>{r`f''(c) = 0`}</M>. What can happen at <M>c</M>?</>,
    options: opts(<>a local maximum</>, <>a local minimum</>, <>neither</>, <>It has to be an inflection point.</>),
    verify: "A, B, C",
    solution: (
      <>
        <p><M>{r`-x^4`}</M>, <M>{r`x^4`}</M> and <M>{r`x^3`}</M> show A, B and C at 0.</p>
        <p><strong>D</strong> fails for <M>{r`x^4`}</M>, which bends upwards on both sides.</p>
        <p><strong>Check:</strong> the test stays silent, and silence isn&rsquo;t an answer. Use the sign of the slope.</p>
      </>
    ),
  },
  {
    id: "mx-b4", band: 2,
    statement: <>Where are the two inflection points of the bell curve <M>{r`e^{-x^2/2}`}</M>?</>,
    answer: r`-1,\ \ 1`, verify: "-1, 1",
    solution: (
      <>
        <MathBlock>{r`f'(x) = -xe^{-x^2/2}, \qquad f''(x) = (x^2 - 1)e^{-x^2/2}.`}</MathBlock>
        <p>The sign changes at −1 and at 1.</p>
        <p><strong>Check:</strong> that&rsquo;s one standard deviation from the middle. You can read <M>{r`\sigma`}</M> off a bell curve as the place where it&rsquo;s steepest.</p>
      </>
    ),
  },
  {
    id: "mx-b5", band: 2,
    statement: <>How many critical points does <M>{r`|x^2 - 4x + 3|`}</M> have, and what is its value at the local maximum?</>,
    answer: r`3,\ \ 1`, verify: "3, 1",
    solution: (
      <>
        <p>The parabola is 0 at 1 and 3 and has its bottom, −1, at 2. Folding turns the zeros into corners (minima with value 0) and the bottom into a hilltop with value 1.</p>
        <p><strong>Check:</strong> the corners count as critical points because there&rsquo;s no derivative there.</p>
      </>
    ),
  },
  {
    id: "mx-b6", band: 2, many: true,
    statement: <><M>{r`f'(x) = (x - 1)^2(x - 2)(x - 3)^3`}</M>. Which are true?</>,
    options: opts(<>There&rsquo;s no extreme at 1.</>, <>There&rsquo;s a local maximum at 2.</>, <>There&rsquo;s a local minimum at 3.</>, <><M>f</M> is increasing on all real numbers.</>),
    verify: "A, B, C",
    solution: (
      <>
        <p>The square keeps the sign at 1. The odd powers change it at 2 and 3. For large <M>x</M> it&rsquo;s plus, so from right to left: + beyond 3, − between 2 and 3, + below 2.</p>
        <p>So plus to minus at 2, minus to plus at 3. <strong>D</strong> fails between 2 and 3.</p>
        <p><strong>Check:</strong> at <M>{r`x = 2.5`}</M>: positive times 0.5 times <M>{r`(-0.5)^3`}</M>, which is negative.</p>
      </>
    ),
  },
  {
    id: "mx-b7", band: 2,
    statement: <>How many real roots does <M>{r`3x^4 - 4x^3 - 12x^2 + 6`}</M> have? And <M>{r`3x^4 - 4x^3 - 12x^2 + 4`}</M>?</>,
    answer: r`2,\ \ 4`, verify: "2, 4",
    solution: (
      <>
        <p><M>{r`f'(x) = 12x(x - 2)(x + 1)`}</M>. Without the constant, the heights at −1, 0 and 2 are −5, 0 and −32.</p>
        <p>With 6: <M>{r`+\infty, 1, 6, -26, +\infty`}</M>, two changes of sign. With 4: <M>{r`+\infty, -1, 4, -28, +\infty`}</M>, four.</p>
        <p><strong>Check:</strong> at 5 the left valley would just touch zero, and that&rsquo;s where the count changes.</p>
      </>
    ),
  },
  {
    id: "mx-b8", band: 2, many: true,
    statement: <><M>f</M> is differentiable everywhere and has exactly one critical point, and it&rsquo;s a local minimum. Which must be true?</>,
    options: opts(<>It&rsquo;s the smallest value of <M>f</M> anywhere.</>, <><M>f</M> has no local maximum.</>, <><M>{r`f''(x) > 0`}</M> for every <M>x</M>.</>, <><M>f</M> goes to infinity on both sides.</>),
    verify: "A, B",
    solution: (
      <>
        <p>A: to get lower again, <M>f</M> would first have to turn, and that would be a second critical point. B: a maximum would be one too.</p>
        <p><strong>C and D</strong> fail for <M>{r`-e^{-x^2/2}`}</M>. It has a single valley at 0, bends down further out, and stays below 0.</p>
        <p><strong>Check:</strong> A is special to one variable. With two variables, a single local minimum needn&rsquo;t be the lowest point.</p>
      </>
    ),
  },
  {
    id: "mx-c1", band: 3,
    statement: <>For which <M>c</M> is <M>{r`(2 - c)^2 + (3 - c)^2 + (7 - c)^2 + (12 - c)^2`}</M> smallest, and what is the smallest value?</>,
    hints: [<span key="1">You needn&rsquo;t multiply out. What is the slope as a function of <M>c</M>?</span>, <span key="2">It&rsquo;s 0 when the distances above and below cancel. Which average does that?</span>],
    answer: r`6,\ \ 62`, verify: "6, 62",
    technique: "the slope is a sum of distances, so the best c is the mean",
    solution: (
      <>
        <MathBlock>{r`-2\sum(x_i - c) = 0 \;\Rightarrow\; c = \frac{24}4 = 6, \qquad 16 + 9 + 1 + 36 = 62.`}</MathBlock>
        <p><strong>Check:</strong> the second derivative is 8, always positive. This is why least squares leads to means.</p>
      </>
    ),
  },
  {
    id: "mx-c2", band: 3,
    statement: <>A cubic has a local maximum with value 4 at <M>{r`x = -1`}</M> and a local minimum with value 0 at <M>{r`x = 1`}</M>. What is its value at 2?</>,
    hints: [<span key="1">Four unknown coefficients and four conditions, or something much shorter.</span>, <span key="2">You know the two zeros of the slope. And what does a minimum with value 0 say about the root there?</span>],
    answer: r`4`, verify: "4",
    technique: "build the slope from its zeros, or the cubic from its double root",
    solution: (
      <>
        <p>The slope is <M>{r`k(x^2 - 1)`}</M>, so <M>{r`f(x) = k\left(\tfrac{x^3}3 - x\right) + d`}</M>. From −1 to 1 it falls by <M>{r`\tfrac43k = 4`}</M>, so{" "}
          <M>{r`k = 3`}</M> and <M>{r`f(x) = x^3 - 3x + 2`}</M>. At 2: <M>{r`8 - 6 + 2 = 4`}</M>.</p>
        <p><strong>Check:</strong> <M>{r`f(x) = (x-1)^2(x+2)`}</M>. At 2 that&rsquo;s <M>{r`1 \cdot 4`}</M>. Every cubic returns to its hilltop&rsquo;s height just as far beyond the valley as
          the inflection point is before it.</p>
      </>
    ),
  },
  {
    id: "mx-c3", band: 3,
    statement: <>For which whole number <M>{r`n \ge 1`}</M> is <M>{r`\sqrt[n]{n}`}</M> largest, and what is it, to four decimal places?</>,
    hints: [<span key="1">You can&rsquo;t differentiate a sequence. Which function passes through its values?</span>, <span key="2">Take the log of <M>{r`x^{1/x}`}</M>. You&rsquo;ve met it in this set.</span>],
    answer: r`3,\ \ 1.4422`, verify: "3, 1.4422",
    technique: "take the log, find the peak, then compare the two whole neighbours",
    solution: (
      <>
        <p><M>{r`\ln x^{1/x} = \tfrac{\ln x}x`}</M> peaks at <M>{r`e = 2.718`}</M>. So the best whole number is 2 or 3:</p>
        <MathBlock>{r`\sqrt2 = 1.4142, \qquad \sqrt[3]3 = 1.4422.`}</MathBlock>
        <p><strong>Check:</strong> raise both to the 6th power: 8 against 9.</p>
      </>
    ),
  },
  {
    id: "mx-c4", band: 3,
    statement: <>For which <M>{r`k > 0`}</M> does <M>{r`e^x = kx`}</M> have exactly one real solution (four decimal places)? How many solutions are there for <M>{r`k = 3`}</M>?</>,
    hints: [<span key="1">Get <M>k</M> alone on one side.</span>, <span key="2">Where is <M>{r`\tfrac{e^x}{x}`}</M> smallest for <M>{r`x > 0`}</M>?</span>],
    answer: r`2.7183,\ \ 2`, verify: "2.7183, 2",
    technique: "isolate the parameter and look at the range of the other side",
    solution: (
      <>
        <p><M>{r`k = \tfrac{e^x}x`}</M>. For <M>{r`x > 0`}</M>, its slope <M>{r`\tfrac{e^x(x-1)}{x^2}`}</M> is 0 at 1, and the smallest value is <M>e</M>. Below <M>e</M> there&rsquo;s no
          solution, at <M>e</M> one, and above it two.</p>
        <p><strong>Check:</strong> <M>{r`y = ex`}</M> is the tangent to <M>{r`e^x`}</M> at 1. A steeper line through 0 cuts the curve twice.</p>
      </>
    ),
  },
];
