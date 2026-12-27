import { M, MathBlock } from "@/components/Math";
import { opts } from "@/components/opts";
import type { Problem } from "@/components/Practice";

// Practice set for math-foundations/derivatives. Recomputed in scripts/alg_cases/deriv.py.
const r = String.raw;

export const DERIVATIVE_PROBLEMS: Problem[] = [
  {
    id: "dv-a1", band: 1,
    statement: <><M>{r`f(x) = 4x^3 - 2x^2 + 7x - 1`}</M>. What is its slope at 1, and what is it at 0?</>,
    answer: r`15,\ \ 7`, verify: "15, 7",
    solution: (
      <>
        <MathBlock>{r`f'(x) = 12x^2 - 4x + 7, \qquad f'(1) = 12 - 4 + 7 = 15, \qquad f'(0) = 7.`}</MathBlock>
        <p>Go term by term. The −1 at the end only moves the graph down, so it has no part in any slope.</p>
        <p><strong>Check:</strong> close to 0, only <M>{r`7x - 1`}</M> matters, because <M>{r`x^2`}</M> and <M>{r`x^3`}</M> are tiny there. That line has slope 7.</p>
      </>
    ),
  },
  {
    id: "dv-a2", band: 1,
    statement: <>Take <M>{r`f(x) = \tfrac1x`}</M>. What is the average slope between 2 and 2.5? And what is the slope at 2, from the definition?</>,
    answer: r`-\tfrac15,\ \ -\tfrac14`, verify: "-1/5, -1/4",
    solution: (
      <>
        <p>The average: <M>{r`\tfrac{0.4 - 0.5}{0.5} = -0.2`}</M>. For the slope, take a step <M>h</M> and put the two fractions together:</p>
        <MathBlock>{r`\frac1h\left(\frac{1}{2 + h} - \frac12\right) = \frac1h \cdot \frac{2 - (2 + h)}{2(2 + h)} = \frac{-1}{2(2 + h)} \;\to\; -\frac14.`}</MathBlock>
        <p><strong>Check:</strong> put <M>{r`h = 0.5`}</M> into the last fraction, and you get <M>{r`\tfrac{-1}{5}`}</M>, the average from before.</p>
      </>
    ),
  },
  {
    id: "dv-a3", band: 1,
    statement: <>Find three slopes: <M>{r`\sqrt x`}</M> at 9, <M>{r`\tfrac{1}{x^2}`}</M> at 2, and <M>{r`\ln x`}</M> at 5.</>,
    answer: r`\tfrac16,\ \ -\tfrac14,\ \ \tfrac15`, verify: "1/6, -1/4, 1/5",
    solution: (
      <>
        <MathBlock>{r`\frac{1}{2\sqrt9} = \frac16, \qquad \frac{1}{x^2} = x^{-2} \;\Rightarrow\; -2x^{-3} = -\frac28 = -\frac14, \qquad \frac1x = \frac15.`}</MathBlock>
        <p><strong>Check:</strong> the signs. Roots and logs rise, and one over a square falls for positive <M>x</M>.</p>
        <p><strong>Careful:</strong> the power goes down by one, and one below −2 is −3, not −1.</p>
      </>
    ),
  },
  {
    id: "dv-a4", band: 1, many: true,
    statement: <>Which of these are right?</>,
    options: opts(<M>{r`(\sin x)' = \cos x`}</M>, <M>{r`(\cos x)' = \sin x`}</M>, <M>{r`(e^x)' = x\,e^{x-1}`}</M>, <M>{r`(\ln x)' = \tfrac1x \text{ for } x > 0`}</M>),
    verify: "A, D",
    solution: (
      <>
        <p><strong>B</strong> has the wrong sign: <M>{r`(\cos x)' = -\sin x`}</M>. Just after 0 the cosine falls, while the sine is positive there.</p>
        <p><strong>C</strong> uses the rule for powers. In <M>{r`e^x`}</M> the <M>x</M> stands in the exponent, so that rule doesn&rsquo;t apply. <M>{r`e^x`}</M> is its own slope.</p>
        <p><strong>Check:</strong> C would give the slope 0 at 0, and <M>{r`e^x`}</M> clearly rises there.</p>
      </>
    ),
  },
  {
    id: "dv-a5", band: 1,
    statement: <>The tangent to <M>{r`y = x^2 + 1`}</M> at <M>{r`x = 3`}</M> is the line <M>{r`y = mx + b`}</M>. Find <M>m</M> and <M>b</M>.</>,
    answer: r`6,\ \ -8`, verify: "6, -8",
    solution: (
      <>
        <p>The slope is <M>{r`2x = 6`}</M>, and the point is <M>{r`(3, 10)`}</M>. So <M>{r`y = 10 + 6(x - 3) = 6x - 8`}</M>.</p>
        <p><strong>Check:</strong> the curve minus the line is <M>{r`x^2 - 6x + 9 = (x - 3)^2`}</M>. They touch at 3, and nowhere else do they meet.</p>
      </>
    ),
  },
  {
    id: "dv-a6", band: 1,
    statement: <>A stone has fallen <M>{r`5t^2`}</M> metres after <M>t</M> seconds. How fast is it falling at <M>{r`t = 2`}</M>? What is its average speed between seconds 2 and 3? (Both in metres per second.)</>,
    answer: r`20,\ \ 25`, verify: "20, 25",
    solution: (
      <>
        <MathBlock>{r`(5t^2)' = 10t = 20, \qquad \frac{5 \cdot 9 - 5 \cdot 4}{3 - 2} = 25.`}</MathBlock>
        <p><strong>Check:</strong> it goes 20 at second 2 and 30 at second 3. The average, 25, lies in the middle.</p>
      </>
    ),
  },
  {
    id: "dv-b1", band: 2,
    statement: <>At which two places does <M>{r`x^2e^x`}</M> have slope 0? Give the smaller one first.</>,
    answer: r`-2,\ \ 0`, verify: "-2, 0",
    solution: (
      <>
        <p>A product, so both parts get their turn:</p>
        <MathBlock>{r`2x\,e^x + x^2e^x = x\,e^x(2 + x).`}</MathBlock>
        <p>Factor before you solve. <M>{r`e^x`}</M> is never 0, so only <M>{r`x = 0`}</M> and <M>{r`x = -2`}</M> remain.</p>
        <p><strong>Check:</strong> the function is never negative, and it&rsquo;s 0 at 0. So it has a valley there. Far to the left it shrinks to 0 again, so there must be a hill in between.</p>
      </>
    ),
  },
  {
    id: "dv-b2", band: 2,
    statement: <>Take <M>{r`f(x) = \dfrac{2x + 1}{x - 3}`}</M>. What is its slope at 4? And at how many places is its slope 0?</>,
    answer: r`-7,\ \ 0`, verify: "-7, 0",
    solution: (
      <>
        <MathBlock>{r`f'(x) = \frac{2(x - 3) - (2x + 1) \cdot 1}{(x - 3)^2} = \frac{-7}{(x - 3)^2}.`}</MathBlock>
        <p>At 4 that&rsquo;s −7. A fraction is 0 only if its top is, and −7 never is. So the slope is 0 nowhere.</p>
        <p><strong>Check:</strong> divide out first: <M>{r`f(x) = 2 + \tfrac{7}{x - 3}`}</M>. That&rsquo;s <M>{r`\tfrac7x`}</M>, moved to the right and up, and it falls everywhere.</p>
      </>
    ),
  },
  {
    id: "dv-b3", band: 2,
    statement: <>Where does <M>{r`x\ln x`}</M> have slope 0, and what is its value there? Give four decimal places.</>,
    answer: r`0.3679,\ \ -0.3679`, verify: "0.3679, -0.3679",
    solution: (
      <>
        <MathBlock>{r`1 \cdot \ln x + x \cdot \frac1x = \ln x + 1 = 0 \;\Rightarrow\; x = e^{-1} = 0.3679.`}</MathBlock>
        <p>The value is <M>{r`e^{-1} \cdot (-1) = -0.3679`}</M>.</p>
        <p><strong>Check:</strong> between 0 and 1 the log is negative, so the lowest point has to lie there.</p>
      </>
    ),
  },
  {
    id: "dv-b4", band: 2,
    statement: <>Find the slope of <M>{r`\dfrac{x^3 + 2x}{\sqrt x}`}</M> at 4.</>,
    answer: r`20.5`, verify: "41/2",
    solution: (
      <>
        <p>There&rsquo;s a single term below, so divide first. The quotient rule would work too, with three times the writing.</p>
        <MathBlock>{r`x^{5/2} + 2x^{1/2} \;\Rightarrow\; \tfrac52x^{3/2} + x^{-1/2} = \tfrac52 \cdot 8 + \tfrac12 = 20.5.`}</MathBlock>
        <p><strong>Check:</strong> between 4 and 4.01 the value goes from 36 to 36.2055. That&rsquo;s about 20.5 for each unit.</p>
      </>
    ),
  },
  {
    id: "dv-b5", band: 2,
    statement: <>You know only four numbers: <M>{r`u(2) = 3`}</M>, <M>{r`u'(2) = -1`}</M>, <M>{r`v(2) = 4`}</M> and <M>{r`v'(2) = 5`}</M>. Find the slopes of <M>{r`uv`}</M> and of <M>{r`\tfrac uv`}</M> at 2.</>,
    answer: r`11,\ \ -\tfrac{19}{16}`, verify: "11, -19/16",
    solution: (
      <>
        <MathBlock>{r`u'v + uv' = -4 + 15 = 11, \qquad \frac{u'v - uv'}{v^2} = \frac{-4 - 15}{16} = -\frac{19}{16}.`}</MathBlock>
        <p><strong>Check:</strong> the top falls and the bottom rises, so the quotient has to fall.</p>
        <p><strong>Careful:</strong> in the quotient the order matters. Start with the slope of the top.</p>
      </>
    ),
  },
  {
    id: "dv-b6", band: 2, many: true,
    statement: <><M>f</M> has a derivative everywhere. Which must be true?</>,
    options: opts(<>If <M>{r`f'(3) = 2`}</M>, then <M>{r`f(3.01)`}</M> is about <M>{r`f(3) + 0.02`}</M>.</>, <>If <M>{r`f(3) = 0`}</M>, then <M>{r`f'(3) = 0`}</M>.</>, <><M>{r`f(x)`}</M> and <M>{r`f(x) + 7`}</M> have the same slope at every place.</>, <>If the slope is 0 at every place, <M>f</M> is constant.</>),
    verify: "A, C, D",
    solution: (
      <>
        <p>A is what a slope means: a small step, times the slope. C: lifting a graph tilts nothing. D: if it never rises and never falls, it stays where it is.</p>
        <p><strong>B</strong> mixes up height and slope. <M>{r`f(x) = x - 3`}</M> is 0 at 3, and its slope there is 1.</p>
        <p><strong>Check:</strong> try each one on a straight line, the simplest function there is.</p>
      </>
    ),
  },
  {
    id: "dv-b7", band: 2,
    statement: <>You measure three points: <M>{r`(1, 2)`}</M>, <M>{r`(2, 3)`}</M> and <M>{r`(3, 7)`}</M>. Which <M>w</M> makes the line <M>{r`y = wx`}</M> fit best, so that the sum of the squared misses is smallest?</>,
    answer: r`\tfrac{29}{14}`, verify: "29/14",
    solution: (
      <>
        <p>The unknown is <M>w</M>, and the measured numbers are constants. Multiply the squares out:</p>
        <MathBlock>{r`(2 - w)^2 + (3 - 2w)^2 + (7 - 3w)^2 = 62 - 58w + 14w^2.`}</MathBlock>
        <p>The slope in <M>w</M> is <M>{r`-58 + 28w`}</M>, and it&rsquo;s 0 at <M>{r`w = \tfrac{29}{14}`}</M>. The parabola opens upwards, so that&rsquo;s its lowest point.</p>
        <p><strong>Check:</strong> the three points alone would ask for 2, 1.5 and 2.33. The answer, 2.07, lies between, and nearest to what the far point wants.</p>
      </>
    ),
  },
  {
    id: "dv-b8", band: 2,
    statement: <>At which two places is the tangent to <M>{r`y = x^3 - 3x + 1`}</M> parallel to the line <M>{r`y = 9x + 2`}</M>? Give the smaller <M>x</M> first.</>,
    answer: r`-2,\ \ 2`, verify: "-2, 2",
    solution: (
      <>
        <p>Parallel means the same slope, and the line has slope 9:</p>
        <MathBlock>{r`3x^2 - 3 = 9 \;\Rightarrow\; x^2 = 4.`}</MathBlock>
        <p><strong>Check:</strong> the slope <M>{r`3x^2 - 3`}</M> is even, so its places come in pairs. The +1 and the +2 play no part.</p>
      </>
    ),
  },
  {
    id: "dv-c1", band: 3,
    statement: <>Find <M>{r`f'(1)`}</M> for <M>{r`f(x) = (x - 1)(x - 2)(x - 3) \cdots (x - 10)`}</M>.</>,
    hints: [
      <span key="h1">Multiplying out takes forever. You need the slope at one place only, and that place is special.</span>,
      <span key="h2">In the product rule each factor is differentiated once, and the other nine stay. Which of the ten terms still contain <M>{r`x - 1`}</M>?</span>,
    ],
    answer: r`-362880`, verify: "-362880",
    solution: (
      <>
        <p>All terms but one still contain <M>{r`x - 1`}</M>, and that&rsquo;s 0 at 1. Only the term where <M>{r`x - 1`}</M> itself was differentiated is left:</p>
        <MathBlock>{r`f'(1) = (1 - 2)(1 - 3) \cdots (1 - 10) = (-1)(-2) \cdots (-9) = -9!`}</MathBlock>
        <p><strong>Check:</strong> nine negative factors, so the sign is minus. And <M>{r`9! = 362880`}</M>.</p>
      </>
    ),
    technique: "at a root of a product, only the term that differentiates that factor survives",
  },
  {
    id: "dv-c2", band: 3,
    statement: <>Find <M>{r`\displaystyle\lim_{h \to 0}\frac{(2 + h)^{10} - 2^{10}}{h}`}</M>.</>,
    hints: [
      <span key="h1">You could expand the bracket. But you&rsquo;ve seen this fraction before.</span>,
      <span key="h2">Compare it with the definition of a slope. Which function is it, and at which place?</span>,
    ],
    answer: r`5120`, verify: "5120",
    solution: (
      <>
        <p>It&rsquo;s the definition of the slope of <M>{r`x^{10}`}</M> at 2. So it&rsquo;s <M>{r`10 \cdot 2^9 = 5120`}</M>.</p>
        <p><strong>Check:</strong> when you expand, only the term with a single <M>h</M> survives: <M>{r`10 \cdot 2^9h`}</M>.</p>
      </>
    ),
    technique: "read a limit backwards as the slope of a function you know",
  },
  {
    id: "dv-c3", band: 3,
    statement: <>Two tangents to <M>{r`y = x^2`}</M> pass through the point <M>{r`(1, -3)`}</M>. At which <M>x</M> do they touch the curve? Give the smaller one first.</>,
    hints: [
      <span key="h1">The point isn&rsquo;t on the curve, so you can&rsquo;t put 1 into the slope. What don&rsquo;t you know?</span>,
      <span key="h2">Call the touching place <M>a</M>. Write down the tangent there, and ask when it passes through the point.</span>,
    ],
    answer: r`-1,\ \ 3`, verify: "-1, 3",
    solution: (
      <>
        <p>The tangent at <M>a</M> is <M>{r`y = a^2 + 2a(x - a)`}</M>. Put in the point:</p>
        <MathBlock>{r`-3 = a^2 + 2a(1 - a) \;\Rightarrow\; a^2 - 2a - 3 = (a - 3)(a + 1) = 0.`}</MathBlock>
        <p><strong>Check:</strong> the tangent at 3 is <M>{r`6x - 9`}</M>, and at 1 that gives −3. The one at −1 is <M>{r`-2x - 1`}</M>, and it gives −3 as well.</p>
      </>
    ),
    technique: "make the touching place the unknown",
  },
  {
    id: "dv-c4", band: 3,
    statement: <><M>f</M> has a derivative everywhere, it isn&rsquo;t 0 everywhere, and <M>{r`f(x + y) = f(x)\,f(y)`}</M> for all <M>x</M> and <M>y</M>. You also know that <M>{r`f'(0) = 2`}</M>. Find <M>{r`f(0)`}</M>, and <M>{r`f(1)`}</M> to four decimal places.</>,
    hints: [
      <span key="h1">There&rsquo;s no formula to differentiate. Go back to the definition, and use the rule on <M>{r`f(x + h)`}</M>.</span>,
      <span key="h2"><M>{r`f(x)`}</M> comes out of the fraction as a factor. What is the limit that&rsquo;s left?</span>,
    ],
    answer: r`1,\ \ 7.3891`, verify: "1, 7.3891",
    solution: (
      <>
        <p><M>{r`f(0) = f(0)^2`}</M>, so it&rsquo;s 0 or 1. With 0, <M>{r`f(x) = f(x)f(0)`}</M> would be 0 everywhere. So <M>{r`f(0) = 1`}</M>, and then</p>
        <MathBlock>{r`f'(x) = \lim_{h \to 0}\frac{f(x)f(h) - f(x)}{h} = f(x) \cdot \lim_{h \to 0}\frac{f(h) - f(0)}{h} = 2f(x).`}</MathBlock>
        <p>The slope is always twice the height. <M>{r`e^{2x}`}</M> does that and starts at 1, and it&rsquo;s the only one that does. So <M>{r`f(1) = e^2 = 7.3891`}</M>.</p>
        <p><strong>Check:</strong> <M>{r`e^{2(x + y)} = e^{2x}e^{2y}`}</M>.</p>
      </>
    ),
    technique: "no formula: put the given rule into the definition",
  },
];
