import { M, MathBlock } from "@/components/Math";
import { opts } from "@/components/opts";
import type { Problem } from "@/components/Practice";

// Practice set for math-foundations/continuity-and-differentiability. Recomputed in scripts/alg_cases/smooth.py.
const r = String.raw;

export const CONTINUITY_PROBLEMS: Problem[] = [
  {
    id: "co-a1", band: 1,
    statement: <>Which value at 0 makes <M>{r`\dfrac{\sin 5x}{x}`}</M> continuous there? And which one for <M>{r`\dfrac{1 - \cos x}{x^2}`}</M>?</>,
    answer: r`5,\ \ \tfrac12`, verify: "5, 1/2",
    solution: (
      <>
        <p>The value has to be the limit: <M>{r`5 \cdot \tfrac{\sin 5x}{5x} \to 5`}</M>, and <M>{r`\tfrac12`}</M> is a standard one.</p>
        <p><strong>Check:</strong> both are holes, so one number mends them.</p>
      </>
    ),
  },
  {
    id: "co-a2", band: 1,
    statement: <><M>{r`\dfrac{x + 1}{x^2 - x - 2}`}</M> has two breaks. One is a hole. Which value fills it, and at which <M>x</M> does the function run off to infinity?</>,
    answer: r`-\tfrac13,\ \ 2`, verify: "-1/3, 2",
    solution: (
      <>
        <p>The bottom is <M>{r`(x + 1)(x - 2)`}</M>. At −1 the factor cancels and leaves <M>{r`\tfrac1{x - 2} \to -\tfrac13`}</M>. At 2 nothing cancels.</p>
        <p><strong>Check:</strong> 0 over 0 may be mended. A nonzero number over 0 can&rsquo;t.</p>
      </>
    ),
  },
  {
    id: "co-a3", band: 1, many: true,
    statement: <>Which of these are <em>not</em> differentiable at 0?</>,
    options: opts(<M>{r`|x|`}</M>, <M>{r`x^{1/3}`}</M>, <M>{r`x|x|`}</M>, <M>{r`|x|^3`}</M>),
    verify: "A, B",
    solution: (
      <>
        <p>A has a corner, and B a vertical tangent: <M>{r`\tfrac{h^{1/3}}h = h^{-2/3} \to \infty`}</M>.</p>
        <p><strong>C and D</strong> have quotients <M>{r`|h|`}</M> and <M>{r`h|h|`}</M>, which go to 0 from both sides.</p>
        <p><strong>Check:</strong> all four are continuous. An absolute value makes a corner only if what&rsquo;s inside arrives with a slope.</p>
      </>
    ),
  },
  {
    id: "co-a4", band: 1,
    statement: <>Which <M>c</M> does the mean value theorem promise for <M>{r`x^2 - 4x`}</M> on 1 to 5?</>,
    answer: r`3`, verify: "3",
    solution: (
      <>
        <MathBlock>{r`\frac{5 - (-3)}{4} = 2 = 2c - 4 \;\Rightarrow\; c = 3.`}</MathBlock>
        <p><strong>Check:</strong> for a parabola it&rsquo;s always the midpoint.</p>
      </>
    ),
  },
  {
    id: "co-a5", band: 1, many: true,
    statement: <><M>f</M> is continuous on 0 to 1, with <M>{r`f(0) = -1`}</M> and <M>{r`f(1) = 2`}</M>. Which must be true?</>,
    options: opts(<><M>f</M> has a zero between 0 and 1.</>, <><M>f</M> takes the value 1 somewhere.</>, <>The largest value of <M>f</M> is 2.</>, <><M>f</M> has a largest value.</>),
    verify: "A, B, D",
    solution: (
      <>
        <p>A and B: 0 and 1 lie between −1 and 2. D: a continuous function on a closed interval always has a largest value.</p>
        <p><strong>C:</strong> it may climb above 2 in between and come back.</p>
        <p><strong>Check:</strong> without continuity all of them can fail. A step from −1 to 2 has no zero.</p>
      </>
    ),
  },
  {
    id: "co-b1", band: 2,
    statement: <><M>{r`f(x) = ax^2 + b`}</M> for <M>{r`x < 1`}</M>, and <M>{r`f(x) = \ln x + 3`}</M> for <M>{r`x \ge 1`}</M>. Which <M>a</M> and <M>b</M> make <M>f</M> differentiable
      at 1?</>,
    answer: r`\tfrac12,\ \ \tfrac52`, verify: "1/2, 5/2",
    solution: (
      <>
        <MathBlock>{r`2a \cdot 1 = \tfrac11 \;\Rightarrow\; a = \tfrac12, \qquad a + b = 3 \;\Rightarrow\; b = \tfrac52.`}</MathBlock>
        <p><strong>Check:</strong> both sides have value 3 and slope 1 at the seam.</p>
      </>
    ),
  },
  {
    id: "co-b2", band: 2,
    statement: <>Find <M>{r`f'(0)`}</M> for <M>{r`f(x) = x(x+1)(x+2)(x+3)(x+4)(x+5)`}</M>.</>,
    answer: r`120`, verify: "120",
    solution: (
      <>
        <p>Don&rsquo;t multiply out. <M>{r`f(0) = 0`}</M>, so</p>
        <MathBlock>{r`\frac{f(h) - 0}{h} = (h+1)(h+2)(h+3)(h+4)(h+5) \to 5! = 120.`}</MathBlock>
        <p><strong>Check:</strong> in the product rule every other term still contains the factor <M>x</M>, and is 0.</p>
      </>
    ),
  },
  {
    id: "co-b3", band: 2,
    statement: <>Find the derivative of <M>{r`x^x`}</M> at 2, to four decimal places. For <M>{r`f(x) = x^3 + x`}</M>, find <M>{r`(f^{-1})'(10)`}</M>.</>,
    answer: r`6.7726,\ \ \tfrac1{13}`, verify: "6.7726, 1/13",
    solution: (
      <>
        <MathBlock>{r`\left(e^{x\ln x}\right)' = x^x(\ln x + 1) \;\Rightarrow\; 4(0.69315 + 1) = 6.7726.`}</MathBlock>
        <p><M>{r`f(2) = 10`}</M>, so <M>{r`f^{-1}`}</M> passes there with slope <M>{r`\tfrac1{f'(2)} = \tfrac1{13}`}</M>.</p>
        <p><strong>Check:</strong> neither <M>{r`x \cdot x^{x-1}`}</M> nor <M>{r`x^x\ln x`}</M> is right for the first. The true answer is their sum.</p>
      </>
    ),
  },
  {
    id: "co-b4", band: 2,
    statement: <><M>{r`f(0) = 3`}</M> and <M>{r`|f'(x)| \le 2`}</M> everywhere. What are the smallest and the largest possible values of <M>{r`f(5)`}</M>?</>,
    answer: r`-7,\ \ 13`, verify: "-7, 13",
    solution: (
      <>
        <p>By the mean value theorem, <M>{r`f(5) - f(0) = 5f'(c)`}</M>, which lies between −10 and 10.</p>
        <p><strong>Check:</strong> both are reached, by the lines <M>{r`3 \pm 2x`}</M>. A speed limit gives a distance limit.</p>
      </>
    ),
  },
  {
    id: "co-b5", band: 2, many: true,
    statement: <>Which functions are differentiable at 0, although <M>{r`|x|`}</M> isn&rsquo;t?</>,
    options: opts(<M>{r`x + |x|`}</M>, <M>{r`x\,|x|`}</M>, <M>{r`|x|^2`}</M>, <M>{r`|x^3|`}</M>),
    verify: "B, C, D",
    solution: (
      <>
        <p>For B the quotient at 0 is <M>{r`\tfrac{h|h|}h = |h| \to 0`}</M>. C is just <M>{r`x^2`}</M>. For D it&rsquo;s <M>{r`\tfrac{|h|^3}h \to 0`}</M>.</p>
        <p><strong>A</strong> has slope 0 on the left and 2 on the right. A corner stays when you add something smooth.</p>
        <p><strong>Check:</strong> the rules say when a derivative is certain. If one part has none, the result may still have one, so go back to the limit.</p>
      </>
    ),
  },
  {
    id: "co-b6", band: 2,
    statement: <>For <M>{r`f(x) = \ln(1 + e^x)`}</M>, find <M>{r`f'(0)`}</M> and <M>{r`f''(0)`}</M>.</>,
    answer: r`\tfrac12,\ \ \tfrac14`, verify: "1/2, 1/4",
    solution: (
      <>
        <MathBlock>{r`f'(x) = \frac{e^x}{1 + e^x}, \qquad f''(x) = \frac{e^x}{(1 + e^x)^2}.`}</MathBlock>
        <p>At 0 they&rsquo;re <M>{r`\tfrac12`}</M> and <M>{r`\tfrac14`}</M>.</p>
        <p><strong>Check:</strong> <M>{r`f'`}</M> is the sigmoid <M>s</M>, and its slope is <M>{r`s(1 - s) = \tfrac12 \cdot \tfrac12`}</M>.</p>
      </>
    ),
  },
  {
    id: "co-b7", band: 2, many: true,
    statement: <><M>{r`|f(x)| \le x^2`}</M> for every <M>x</M>. Which must be true?</>,
    options: opts(<M>{r`f(0) = 0`}</M>, <><M>f</M> is continuous at 0.</>, <><M>{r`f'(0) = 0`}</M></>, <><M>{r`f''(0)`}</M> exists.</>),
    verify: "A, B, C",
    solution: (
      <>
        <p>A: <M>{r`|f(0)| \le 0`}</M>. B: squeezed between <M>{r`-x^2`}</M> and <M>{r`x^2`}</M>. C: <M>{r`\left|\tfrac{f(h) - 0}h\right| \le |h| \to 0`}</M>.</p>
        <p><strong>D fails.</strong> <M>f</M> could be <M>{r`x^2`}</M> at fractions and 0 elsewhere. Then it isn&rsquo;t even continuous at any other point.</p>
        <p><strong>Check:</strong> nothing at all was said about a formula. The bound alone gives the derivative.</p>
      </>
    ),
  },
  {
    id: "co-b8", band: 2,
    statement: <>In how many points between 0 and 2 (ends not included) does <M>{r`\lfloor x^2 \rfloor`}</M> jump? In how many points between 0 and 3 (ends not included) is{" "}
      <M>{r`\lfloor x \rfloor + |x - \tfrac12|`}</M> not differentiable?</>,
    answer: r`3,\ \ 3`, verify: "3, 3",
    solution: (
      <>
        <p>The first jumps where <M>{r`x^2`}</M> is whole: 1, 2 and 3, so at <M>{r`1, \sqrt2, \sqrt3`}</M>.</p>
        <p>The second has a corner at <M>{r`\tfrac12`}</M> and jumps at 1 and 2.</p>
        <p><strong>Check:</strong> <M>{r`x^2 = 4`}</M> happens only at 2, which isn&rsquo;t included.</p>
      </>
    ),
  },
  {
    id: "co-c1", band: 3,
    statement: <>For all <M>x</M> and <M>y</M>, <M>{r`f(x + y) = f(x) + f(y) + 2xy`}</M>, and <M>{r`f'(0) = 3`}</M>. Find <M>{r`f(2)`}</M>.</>,
    hints: [<span key="1">You have no formula. Write the derivative at <M>x</M> from its definition.</span>, <span key="2">Put <M>{r`y = h`}</M>. What is <M>{r`f(0)`}</M>?</span>],
    answer: r`10`, verify: "10",
    technique: "put a small step into the equation and read off the derivative",
    solution: (
      <>
        <p><M>{r`x = y = 0`}</M> gives <M>{r`f(0) = 0`}</M>. Then</p>
        <MathBlock>{r`\frac{f(x + h) - f(x)}{h} = \frac{f(h)}{h} + 2x \;\to\; 3 + 2x \;\Rightarrow\; f(x) = 3x + x^2, \quad f(2) = 10.`}</MathBlock>
        <p><strong>Check:</strong> <M>{r`3(x + y) + (x+y)^2 = (3x + x^2) + (3y + y^2) + 2xy`}</M>.</p>
      </>
    ),
  },
  {
    id: "co-c2", band: 3,
    statement: <>How many real solutions does <M>{r`x^5 + 5x = 6`}</M> have? At most how many can <M>{r`x^4 + ax + b = 0`}</M> have, whatever <M>a</M> and <M>b</M> are?</>,
    hints: [<span key="1">Between two zeros of a function there&rsquo;s a zero of its slope.</span>, <span key="2">How many zeros does <M>{r`4x^3 + a`}</M> have?</span>],
    answer: r`1,\ \ 2`, verify: "1, 2",
    technique: "count zeros of the derivative (Rolle)",
    solution: (
      <>
        <p>The slope <M>{r`5x^4 + 5`}</M> is never 0, so there&rsquo;s at most one zero, and <M>{r`x = 1`}</M> is one.</p>
        <p><M>{r`4x^3 + a = 0`}</M> has exactly one solution. Three zeros of the quartic would need two. So two is the most.</p>
        <p><strong>Check:</strong> <M>{r`x^4 - 1`}</M> has two, and <M>{r`x^4 + 1`}</M> none.</p>
      </>
    ),
  },
  {
    id: "co-c3", band: 3,
    statement: <>What is the largest <M>n</M> for which <M>{r`f(x) = x^3|x|`}</M> has an <M>n</M>-th derivative at 0?</>,
    hints: [<span key="1">Write <M>f</M> without the bars, once for each side.</span>, <span key="2">Each derivative keeps the form of a number times a power times <M>{r`|x|`}</M>. When is only <M>{r`|x|`}</M> left?</span>],
    answer: r`3`, verify: "3",
    technique: "differentiate until the corner comes to the surface",
    solution: (
      <>
        <p>On the right it&rsquo;s <M>{r`x^4`}</M>, on the left <M>{r`-x^4`}</M>. Differentiate:</p>
        <MathBlock>{r`4x^2|x|, \qquad 12x|x|, \qquad 24|x|.`}</MathBlock>
        <p>The third derivative is <M>{r`24|x|`}</M>, with a corner at 0. So there&rsquo;s no fourth.</p>
        <p><strong>Check:</strong> in the same way <M>{r`x|x|`}</M> has only a first derivative there.</p>
      </>
    ),
  },
  {
    id: "co-c4", band: 3,
    statement: <>How many real solutions does <M>{r`\sin x = \dfrac{x}{10}`}</M> have?</>,
    hints: [<span key="1">Outside a certain interval there can&rsquo;t be any. Which one?</span>, <span key="2">Count crossings for <M>{r`x > 0`}</M> hill by hill. Then use symmetry.</span>],
    answer: r`7`, verify: "7",
    technique: "bound the region, count crossings, use oddness",
    solution: (
      <>
        <p>Solutions need <M>{r`|x| \le 10`}</M>. For <M>{r`x > 0`}</M>, the line crosses the first hill (0 to <M>{r`\pi`}</M>) once on its way down. The valley lies below the axis. The second
          hill, from <M>{r`2\pi`}</M> to <M>{r`3\pi`}</M>, reaches 1 at 7.85, where the line is at 0.785. So it&rsquo;s crossed twice. The third begins at 12.6, too late.</p>
        <p>Three positive ones, three negative ones, and 0: 7.</p>
        <p><strong>Check:</strong> both sides are odd functions, so the count had to be odd.</p>
      </>
    ),
  },
];
