import { M, MathBlock } from "@/components/Math";
import { opts } from "@/components/opts";
import type { Problem } from "@/components/Practice";

// Practice set for math-foundations/functions-and-growth. Recomputed in scripts/alg_cases/func.py.
const r = String.raw;

export const FUNCTION_PROBLEMS: Problem[] = [
  {
    id: "fn-a1", band: 1,
    statement: <>What is the smallest number you may put into <M>{r`\dfrac{\sqrt{x - 2}}{x - 5}`}</M>, and which larger number is forbidden?</>,
    answer: r`2,\ \ 5`, verify: "2, 5",
    solution: (
      <>
        <p>The root needs <M>{r`x \ge 2`}</M>, and the fraction line needs <M>{r`x \ne 5`}</M>.</p>
        <p><strong>Check:</strong> at 2 the value is <M>{r`0/(-3) = 0`}</M>, which is fine. Zero on top is no problem.</p>
      </>
    ),
  },
  {
    id: "fn-a2", band: 1,
    statement: <><M>{r`f(x) = x^2 + 1`}</M> and <M>{r`g(x) = 2x - 3`}</M>. Find <M>{r`f(g(2))`}</M> and <M>{r`g(f(2))`}</M>.</>,
    answer: r`2,\ \ 7`, verify: "2, 7",
    solution: (
      <>
        <MathBlock>{r`g(2) = 1, \; f(1) = 2, \qquad f(2) = 5, \; g(5) = 7.`}</MathBlock>
        <p><strong>Check:</strong> the inner function always goes first, and the two orders give different results.</p>
      </>
    ),
  },
  {
    id: "fn-a3", band: 1, many: true,
    statement: <>Which of these functions are odd?</>,
    options: opts(<M>{r`x^3 - x`}</M>, <M>{r`x^2\sin x`}</M>, <M>{r`|x|`}</M>, <><M>{r`\ln\dfrac{1 + x}{1 - x}`}</M> on <M>{r`(-1, 1)`}</M></>),
    verify: "A, B, D",
    solution: (
      <>
        <p>A: only odd powers. B: even times odd. D: putting in <M>{r`-x`}</M> turns the fraction upside down, and <M>{r`\ln(1/u) = -\ln u`}</M>.</p>
        <p><strong>C is even:</strong> a distance doesn&rsquo;t care about direction.</p>
        <p><strong>Check:</strong> an odd function that&rsquo;s defined at 0 must be 0 there. All three are.</p>
      </>
    ),
  },
  {
    id: "fn-a4", band: 1,
    statement: <>Find <M>{r`\lfloor 2.7 \rfloor + \lfloor -2.7 \rfloor`}</M>. For how many whole numbers <M>x</M> is <M>{r`\lfloor x/3 \rfloor = 4`}</M>?</>,
    answer: r`-1,\ \ 3`, verify: "-1, 3",
    solution: (
      <>
        <p><M>{r`2 + (-3) = -1`}</M>. And <M>{r`4 \le x/3 < 5`}</M> means <M>{r`12 \le x < 15`}</M>: 12, 13 and 14.</p>
        <p><strong>Check:</strong> floor goes down, not towards zero. That&rsquo;s why −2.7 becomes −3.</p>
      </>
    ),
  },
  {
    id: "fn-a5", band: 1,
    statement: <>Solve <M>{r`|2x - 3| = 7`}</M> (smaller solution first). What is the smallest value of <M>{r`|x - 3| + |x - 7|`}</M>?</>,
    answer: r`-2,\ \ 5,\ \ 4`, verify: "-2, 5, 4",
    solution: (
      <>
        <p><M>{r`2x - 3 = \pm7`}</M> gives 5 and −2.</p>
        <p>The sum is the distance from <M>x</M> to 3 plus the distance to 7. Anywhere between them it&rsquo;s exactly 4, and outside it&rsquo;s more.</p>
        <p><strong>Check:</strong> at <M>{r`x = 3`}</M> it&rsquo;s <M>{r`0 + 4`}</M>, and at 8 it&rsquo;s <M>{r`5 + 1`}</M>.</p>
      </>
    ),
  },
  {
    id: "fn-b1", band: 2,
    statement: <><M>{r`f(x) = x^3 + x + 1`}</M>. Find <M>{r`f^{-1}(11)`}</M> and <M>{r`f^{-1}(1)`}</M>.</>,
    answer: r`2,\ \ 0`, verify: "2, 0",
    solution: (
      <>
        <p>No formula is needed. Which <M>x</M> gives 11? <M>{r`8 + 2 + 1 = 11`}</M>, so 2. And <M>{r`f(0) = 1`}</M>.</p>
        <p><strong>Check:</strong> <M>f</M> only rises, so each value comes from just one <M>x</M>, and there&rsquo;s nothing more to find.</p>
      </>
    ),
  },
  {
    id: "fn-b2", band: 2,
    statement: <>Find the period of <M>{r`\sin 3x`}</M> and of <M>{r`\sin 2x + \cos 3x`}</M>, to four decimal places.</>,
    answer: r`2.0944,\ \ 6.2832`, verify: "2.0944, 6.2832",
    solution: (
      <>
        <p><M>{r`2\pi/3 = 2.0944`}</M>. In the sum, the parts repeat after <M>{r`\pi`}</M> and after <M>{r`2\pi/3`}</M>. The first length that holds a whole number of both is{" "}
          <M>{r`2\pi = 2 \cdot \pi = 3 \cdot \tfrac{2\pi}3`}</M>.</p>
        <p><strong>Check:</strong> <M>{r`\pi`}</M> alone isn&rsquo;t enough, because <M>{r`\cos 3x`}</M> turns into its opposite there.</p>
      </>
    ),
  },
  {
    id: "fn-b3", band: 2, many: true,
    statement: <>Which of these grow faster than <M>{r`x^2`}</M> in the long run (the ratio to <M>{r`x^2`}</M> goes to infinity)?</>,
    options: opts(<M>{r`1.01^x`}</M>, <M>{r`x^2\ln x`}</M>, <M>{r`100x^2`}</M>, <M>{r`x^{2.1}`}</M>),
    verify: "A, B, D",
    solution: (
      <>
        <p>Divide by <M>{r`x^2`}</M>. A is an exponential over a power, B leaves <M>{r`\ln x`}</M>, and D leaves <M>{r`x^{0.1}`}</M>. All three grow without limit.</p>
        <p><strong>C</strong> leaves 100 for ever. A constant factor isn&rsquo;t faster growth.</p>
        <p><strong>Check:</strong> A is behind for a long time. At <M>{r`x = 1000`}</M> it&rsquo;s about 21,000 against a million.</p>
      </>
    ),
  },
  {
    id: "fn-b4", band: 2,
    statement: <>Solve <M>{r`4^x - 6 \cdot 2^x + 8 = 0`}</M>, smaller solution first. Then solve <M>{r`\log_2 x + \log_2(x - 2) = 3`}</M>.</>,
    answer: r`1,\ \ 2,\ \ 4`, verify: "1, 2, 4",
    solution: (
      <>
        <p>With <M>{r`u = 2^x`}</M> the first is <M>{r`u^2 - 6u + 8 = (u-2)(u-4)`}</M>, so <M>{r`2^x = 2`}</M> or 4.</p>
        <p>The second says <M>{r`x(x - 2) = 8`}</M>, so <M>{r`x = 4`}</M> or −2. Only 4 may go into the logs.</p>
        <p><strong>Check:</strong> <M>{r`\log_2 4 + \log_2 2 = 2 + 1`}</M>. Always test solutions of log equations against the domain.</p>
      </>
    ),
  },
  {
    id: "fn-b5", band: 2,
    statement: <>Find the smallest and the largest value of <M>{r`\dfrac{x}{x^2 + 1}`}</M>.</>,
    answer: r`-\tfrac12,\ \ \tfrac12`, verify: "-1/2, 1/2",
    solution: (
      <>
        <p>Which <M>y</M> have a solution? <M>{r`yx^2 - x + y = 0`}</M> needs <M>{r`1 - 4y^2 \ge 0`}</M>, so <M>{r`-\tfrac12 \le y \le \tfrac12`}</M>.</p>
        <p><strong>Check:</strong> <M>{r`x = 1`}</M> gives <M>{r`\tfrac12`}</M> and <M>{r`x = -1`}</M> gives <M>{r`-\tfrac12`}</M>. The function is odd, so the range had to be
          symmetric.</p>
      </>
    ),
  },
  {
    id: "fn-b6", band: 2, many: true,
    statement: <>Which are one to one on all real numbers?</>,
    options: opts(<M>{r`x^3 + x`}</M>, <M>{r`x^2`}</M>, <M>{r`e^{-x}`}</M>, <M>{r`x + \sin x`}</M>),
    verify: "A, C, D",
    solution: (
      <>
        <p>A only rises and C only falls. D has slope <M>{r`1 + \cos x \ge 0`}</M>, which is 0 only at separate points, so it never goes back down.</p>
        <p><strong>B</strong> gives 9 for 3 and for −3.</p>
        <p><strong>Check D:</strong> between any two different points the slope is positive almost everywhere. So the values can&rsquo;t be equal.</p>
      </>
    ),
  },
  {
    id: "fn-b7", band: 2, many: true,
    statement: <><M>f</M> and <M>g</M> have inverses. Which are always true?</>,
    options: opts(<>The graph of <M>{r`f^{-1}`}</M> is the graph of <M>f</M> mirrored in the line <M>{r`y = x`}</M>.</>, <M>{r`f^{-1}(x) = \tfrac1{f(x)}`}</M>, <>If <M>f</M> is increasing, so is <M>{r`f^{-1}`}</M>.</>, <M>{r`(f \circ g)^{-1} = f^{-1} \circ g^{-1}`}</M>),
    verify: "A, C",
    solution: (
      <>
        <p>A: the pair <M>{r`(a, b)`}</M> becomes <M>{r`(b, a)`}</M>. C: larger outputs came from larger inputs.</p>
        <p><strong>B</strong> mixes up two uses of −1. <strong>D</strong> has the wrong order: the last thing done must be undone first.</p>
        <p><strong>Check D:</strong> <M>{r`f(x) = 2x`}</M>, <M>{r`g(x) = x + 1`}</M>. Then <M>{r`f(g(x)) = 2x + 2`}</M> has inverse <M>{r`\tfrac x2 - 1`}</M>, not{" "}
          <M>{r`\tfrac{x - 1}2`}</M>.</p>
      </>
    ),
  },
  {
    id: "fn-c1", band: 3,
    statement: <>For every <M>{r`x \ne 0`}</M>, <M>{r`f(x) + 2f\!\left(\tfrac1x\right) = 3x`}</M>. Find <M>{r`f(2)`}</M>.</>,
    hints: [<span key="1">The equation holds for every <M>x</M>. Which other <M>x</M> brings in the same two unknown values?</span>, <span key="2">Put in <M>{r`x = 2`}</M> and <M>{r`x = \tfrac12`}</M>.</span>],
    answer: r`-1`, verify: "-1",
    technique: "use the equation twice, and get two equations for two unknowns",
    solution: (
      <>
        <MathBlock>{r`f(2) + 2f(\tfrac12) = 6, \qquad f(\tfrac12) + 2f(2) = \tfrac32.`}</MathBlock>
        <p>Twice the second minus the first: <M>{r`3f(2) = 3 - 6`}</M>, so <M>{r`f(2) = -1`}</M>.</p>
        <p><strong>Check:</strong> in general <M>{r`f(x) = \tfrac2x - x`}</M>, and <M>{r`f(\tfrac12) = \tfrac72`}</M>. Then <M>{r`-1 + 7 = 6`}</M>.</p>
      </>
    ),
  },
  {
    id: "fn-c2", band: 3,
    statement: <>How many real solutions does <M>{r`2^x = x^2`}</M> have? What is the sum of the positive ones?</>,
    hints: [<span key="1">You can&rsquo;t solve it with algebra. Sketch both, and count crossings.</span>, <span key="2">Who is ahead at −1, 0, 1, 3 and 5? Each change of leader is a crossing.</span>],
    answer: r`3,\ \ 6`, verify: "3, 6",
    technique: "count changes of leader",
    solution: (
      <>
        <p>At <M>{r`x = -1`}</M> the square leads, 1 against <M>{r`\tfrac12`}</M>. At 0 the exponential does. At 3 the square leads again, 9 against 8. At 5 the exponential does, for good.
          That makes three crossings. The positive ones are 2 and 4, as you can test: 6.</p>
        <p><strong>Check:</strong> the negative one is near −0.767. On the left the square falls and the exponential rises, so they cross only once.</p>
      </>
    ),
  },
  {
    id: "fn-c3", band: 3,
    statement: <>Find <M>{r`\lfloor\sqrt1\rfloor + \lfloor\sqrt2\rfloor + \cdots + \lfloor\sqrt{100}\rfloor`}</M>.</>,
    hints: [<span key="1">Don&rsquo;t add 100 terms. How often does each value appear?</span>, <span key="2">The value <M>m</M> appears from <M>{r`m^2`}</M> up to <M>{r`(m+1)^2 - 1`}</M>.</span>],
    answer: r`625`, verify: "625",
    technique: "group by value instead of by position",
    solution: (
      <>
        <p><M>m</M> appears <M>{r`2m + 1`}</M> times, for <M>m</M> from 1 to 9, and 10 appears once:</p>
        <MathBlock>{r`\sum_{m=1}^{9} m(2m+1) + 10 = 2(285) + 45 + 10 = 625.`}</MathBlock>
        <p><strong>Check:</strong> the average is 6.25, close to the average of <M>{r`\sqrt x`}</M>, about 6.7, minus half a step.</p>
      </>
    ),
  },
  {
    id: "fn-c4", band: 3,
    statement: <>For which <M>x</M> is <M>{r`|x - 1| + |x - 2| + \cdots + |x - 9|`}</M> smallest, and what is the smallest value?</>,
    hints: [<span key="1">Pair up the first and the last term. When is that pair smallest?</span>, <span key="2">You solved <M>{r`|x - 3| + |x - 7|`}</M> above. Every pair can be made smallest at once.</span>],
    answer: r`5,\ \ 20`, verify: "5, 20",
    technique: "pair the distances, and stand in the middle",
    solution: (
      <>
        <p><M>{r`|x - 1| + |x - 9|`}</M> is smallest anywhere between 1 and 9, with value 8. The other pairs give 6, 4 and 2. The point 5 lies in all of them, and there the last term{" "}
          <M>{r`|x - 5|`}</M> is 0:</p>
        <MathBlock>{r`8 + 6 + 4 + 2 = 20.`}</MathBlock>
        <p><strong>Check:</strong> 5 is the median of the nine numbers. The median always makes the total distance smallest.</p>
      </>
    ),
  },
];
