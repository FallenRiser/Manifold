import { M, MathBlock } from "@/components/Math";
import { opts } from "@/components/opts";
import type { Problem } from "@/components/Practice";

// Practice set for math-foundations/limits. Recomputed by sympy and by coming close in scripts/alg_cases/limit.py.
const r = String.raw;

export const LIMIT_PROBLEMS: Problem[] = [
  {
    id: "li-a1", band: 1,
    statement: <>Find <M>{r`\displaystyle\lim_{x \to 2}\frac{x^3 - 8}{x - 2}`}</M> and <M>{r`\displaystyle\lim_{x \to 1}\frac{x^2 + 3}{x + 1}`}</M>.</>,
    answer: r`12,\ \ 2`, verify: "12, 2",
    solution: (
      <>
        <p><M>{r`x^3 - 8 = (x - 2)(x^2 + 2x + 4)`}</M>, and at 2 the second bracket is 12. The other one needs no work: <M>{r`\tfrac42`}</M>.</p>
        <p><strong>Check:</strong> the first is the slope of <M>{r`x^3`}</M> at 2, <M>{r`3 \cdot 2^2`}</M>.</p>
      </>
    ),
  },
  {
    id: "li-a2", band: 1,
    statement: <>What are the limits of <M>{r`\dfrac{|x - 2|}{x - 2}`}</M> at 2, from the left and from the right?</>,
    answer: r`-1,\ \ 1`, verify: "-1, 1",
    solution: (
      <>
        <p>Left of 2 the bottom is negative, so the ratio is −1. Right of 2 it&rsquo;s 1. The two-sided limit doesn&rsquo;t exist.</p>
        <p><strong>Check:</strong> the function takes no other values at all. It&rsquo;s a step.</p>
      </>
    ),
  },
  {
    id: "li-a3", band: 1,
    statement: <>Find <M>{r`\displaystyle\lim_{x \to \infty}\frac{5x^3 - 2x}{1 - 2x^3}`}</M> and <M>{r`\displaystyle\lim_{x \to \infty}\frac{x + 1}{x^2}`}</M>.</>,
    answer: r`-\tfrac52,\ \ 0`, verify: "-5/2, 0",
    solution: (
      <>
        <p>Equal powers on top and below: the ratio of their coefficients, <M>{r`\tfrac{5}{-2}`}</M>. When the bottom has the higher power: 0.</p>
        <p><strong>Check:</strong> the 1 in <M>{r`1 - 2x^3`}</M> stands first, and it still doesn&rsquo;t count.</p>
      </>
    ),
  },
  {
    id: "li-a4", band: 1, many: true,
    statement: <>Which of these go to 1 as <M>{r`x \to 0`}</M>?</>,
    options: opts(<M>{r`\dfrac{\sin x}{x}`}</M>, <M>{r`\dfrac{e^x - 1}{x}`}</M>, <M>{r`\dfrac{\tan x}{x}`}</M>, <M>{r`\dfrac{1 - \cos x}{x}`}</M>),
    verify: "A, B, C",
    solution: (
      <>
        <p>A and B are standard. C is A divided by <M>{r`\cos x`}</M>, which goes to 1.</p>
        <p><strong>D</strong> behaves like <M>{r`\tfrac{x^2/2}{x} = \tfrac x2`}</M> and goes to 0.</p>
        <p><strong>Check:</strong> each is the slope of the top at 0: 1, 1, 1 and 0.</p>
      </>
    ),
  },
  {
    id: "li-a5", band: 1,
    statement: <>Find <M>{r`\displaystyle\lim_{x \to 0}\frac{\sin 4x}{7x}`}</M> and <M>{r`\displaystyle\lim_{x \to 0}\frac{\ln(1 + 3x)}{x}`}</M>.</>,
    answer: r`\tfrac47,\ \ 3`, verify: "4/7, 3",
    solution: (
      <>
        <MathBlock>{r`\frac{\sin 4x}{4x} \cdot \frac47 \to \frac47, \qquad \frac{\ln(1 + 3x)}{3x} \cdot 3 \to 3.`}</MathBlock>
        <p><strong>Check:</strong> near 0, <M>{r`\sin 4x \approx 4x`}</M> and <M>{r`\ln(1 + 3x) \approx 3x`}</M>.</p>
      </>
    ),
  },
  {
    id: "li-b1", band: 2,
    statement: <>Find <M>{r`\displaystyle\lim_{x \to 0}\frac{\sqrt{1 + x} - \sqrt{1 - x}}{x}`}</M> and <M>{r`\displaystyle\lim_{x \to 2}\frac{x - \sqrt{3x - 2}}{x^2 - 4}`}</M>.</>,
    answer: r`1,\ \ \tfrac1{16}`, verify: "1, 1/16",
    solution: (
      <>
        <MathBlock>{r`\frac{2x}{x(\sqrt{1+x} + \sqrt{1-x})} \to \frac22 = 1, \qquad \frac{x^2 - 3x + 2}{(x^2 - 4)(x + \sqrt{3x - 2})} = \frac{x - 1}{(x + 2)(x + \sqrt{3x-2})} \to \frac{1}{4 \cdot 4}.`}</MathBlock>
        <p>In the second, <M>{r`x^2 - 3x + 2 = (x - 1)(x - 2)`}</M> gives the factor to cancel.</p>
        <p><strong>Check:</strong> by L&rsquo;Hôpital, <M>{r`\tfrac{1 - 3/(2 \cdot 2)}{4} = \tfrac1{16}`}</M>.</p>
      </>
    ),
  },
  {
    id: "li-b2", band: 2,
    statement: <>Find <M>{r`\displaystyle\lim_{x \to 0}\frac{e^{2x} - 1 - 2x}{x^2}`}</M>.</>,
    answer: r`2`, verify: "2",
    solution: (
      <>
        <p><M>{r`\tfrac00`}</M>, twice in a row:</p>
        <MathBlock>{r`\frac{2e^{2x} - 2}{2x} \to \frac{4e^{2x}}{2} \to 2.`}</MathBlock>
        <p><strong>Check:</strong> replacing <M>{r`e^{2x}`}</M> by <M>{r`1 + 2x`}</M> gives 0 on top, which is wrong. The next term, <M>{r`\tfrac{(2x)^2}2 = 2x^2`}</M>, is the whole
          answer.</p>
      </>
    ),
  },
  {
    id: "li-b3", band: 2,
    statement: <>Find <M>{r`\displaystyle\lim_{x \to 0^+} x\ln x`}</M> and <M>{r`\displaystyle\lim_{x \to 0^+} x^x`}</M>.</>,
    answer: r`0,\ \ 1`, verify: "0, 1",
    solution: (
      <>
        <MathBlock>{r`x \ln x = \frac{\ln x}{1/x} \to \frac{1/x}{-1/x^2} = -x \to 0, \qquad x^x = e^{x\ln x} \to e^0 = 1.`}</MathBlock>
        <p><strong>Check:</strong> a log loses to every power, near 0 as well as far out. And <M>{r`0.01^{0.01} = 0.955`}</M>.</p>
      </>
    ),
  },
  {
    id: "li-b4", band: 2,
    statement: <>Find <M>{r`\displaystyle\lim_{n \to \infty}\left(1 - \frac1n\right)^n`}</M> to four decimal places, and{" "}
      <M>{r`\displaystyle\lim_{x \to \infty}\left(1 + \frac2x\right)^{3x}`}</M> to two.</>,
    answer: r`0.3679,\ \ 403.43`, verify: "0.3679, 403.43",
    solution: (
      <>
        <p>Exponent times base minus 1: <M>{r`n \cdot (-\tfrac1n) = -1`}</M>, and <M>{r`3x \cdot \tfrac2x = 6`}</M>. So <M>{r`e^{-1}`}</M> and <M>{r`e^6`}</M>.</p>
        <p><strong>Check:</strong> the first is the chance that a bootstrap sample misses a given row, about 37%.</p>
      </>
    ),
  },
  {
    id: "li-b5", band: 2, many: true,
    statement: <>Which of these have a limit as <M>{r`x \to 0`}</M>?</>,
    options: opts(<M>{r`x\sin\dfrac1x`}</M>, <M>{r`\sin\dfrac1x`}</M>, <M>{r`\dfrac{|x|}{x}`}</M>, <M>{r`\dfrac{x^2}{|x|}`}</M>),
    verify: "A, D",
    solution: (
      <>
        <p>A is squeezed between <M>{r`-|x|`}</M> and <M>{r`|x|`}</M>. D is just <M>{r`|x|`}</M>. Both go to 0.</p>
        <p><strong>B</strong> takes every value between −1 and 1, however close you come. <strong>C</strong> has two different sides.</p>
        <p><strong>Check:</strong> none of the four is defined at 0, and that has nothing to do with it.</p>
      </>
    ),
  },
  {
    id: "li-b6", band: 2,
    statement: <>For which <M>a</M> does <M>{r`\dfrac{x^2 + ax - 10}{x - 2}`}</M> have a finite limit at 2, and what is that limit?</>,
    answer: r`3,\ \ 7`, verify: "3, 7",
    solution: (
      <>
        <p>The bottom goes to 0, so the top must too: <M>{r`4 + 2a - 10 = 0`}</M>, so <M>{r`a = 3`}</M>. Then</p>
        <MathBlock>{r`\frac{(x - 2)(x + 5)}{x - 2} \to 7.`}</MathBlock>
        <p><strong>Check:</strong> for any other <M>a</M> you&rsquo;d have a nonzero number over 0, which runs off to infinity.</p>
      </>
    ),
  },
  {
    id: "li-b7", band: 2, many: true,
    statement: <>Where may you use L&rsquo;Hôpital&rsquo;s rule directly?</>,
    options: opts(<><M>{r`\dfrac{\sin x}{x}`}</M> at 0</>, <><M>{r`\dfrac{x^2 + 1}{x + 1}`}</M> at 0</>, <><M>{r`\dfrac{\ln x}{x}`}</M> at infinity</>, <><M>{r`\dfrac{e^x}{x^2}`}</M> at 0</>),
    verify: "A, C",
    solution: (
      <>
        <p>A is <M>{r`\tfrac00`}</M> and C is <M>{r`\tfrac\infty\infty`}</M>.</p>
        <p><strong>B</strong> is <M>{r`\tfrac11`}</M>, just a number. <strong>D</strong> is <M>{r`\tfrac10`}</M> and goes to infinity. The rule would give{" "}
          <M>{r`\tfrac{e^x}{2x}`}</M>, which even has two different sides.</p>
        <p><strong>Check:</strong> put the number in first, every time.</p>
      </>
    ),
  },
  {
    id: "li-b8", band: 2, many: true,
    statement: <>Which are true as <M>{r`x \to \infty`}</M>?</>,
    options: opts(<M>{r`\dfrac{x^{100}}{1.01^x} \to 0`}</M>, <M>{r`\dfrac{\ln x}{x^{0.01}} \to 0`}</M>, <M>{r`\dfrac{x + \sin x}{x} \to 1`}</M>, <M>{r`\dfrac{e^{x+1}}{e^x} \to 1`}</M>),
    verify: "A, B, C",
    solution: (
      <>
        <p>A and B are the growth order. C: <M>{r`\tfrac{\sin x}{x}`}</M> is squeezed to 0.</p>
        <p><strong>D</strong> is <M>e</M> for every <M>x</M>. A small step in the exponent is a constant factor, not a small change.</p>
        <p><strong>Check C:</strong> L&rsquo;Hôpital would give <M>{r`1 + \cos x`}</M>, which has no limit. The rule says nothing then, and the limit still exists.</p>
      </>
    ),
  },
  {
    id: "li-c1", band: 3,
    statement: <>Find <M>{r`\displaystyle\lim_{n \to \infty}\frac{1 + 2 + \cdots + n}{n^2}`}</M> and{" "}
      <M>{r`\displaystyle\lim_{n \to \infty}\frac{1^4 + 2^4 + \cdots + n^4}{n^5}`}</M>.</>,
    hints: [<span key="1">You know a formula for the first sum. For the second, avoid looking one up.</span>, <span key="2">Write it as <M>{r`\tfrac1n\sum (\tfrac kn)^4`}</M>. What area do these thin strips fill?</span>],
    answer: r`\tfrac12,\ \ \tfrac15`, verify: "1/2, 1/5",
    technique: "read the sum as strips under a curve",
    solution: (
      <>
        <MathBlock>{r`\frac1n\sum_{k=1}^n \left(\frac kn\right)^4 \to \int_0^1 x^4dx = \frac15.`}</MathBlock>
        <p>In the same way the first is <M>{r`\int_0^1 x\,dx = \tfrac12`}</M>.</p>
        <p><strong>Check:</strong> by the formula, <M>{r`\tfrac{n(n+1)}{2n^2} \to \tfrac12`}</M>.</p>
      </>
    ),
  },
  {
    id: "li-c2", band: 3,
    statement: <>Find <M>{r`\displaystyle\lim_{n \to \infty}\left(2^n + 3^n + 5^n\right)^{1/n}`}</M>.</>,
    hints: [<span key="1">For large <M>n</M>, one of the three makes the others look tiny.</span>, <span key="2">Pull it out in front of the bracket.</span>],
    answer: r`5`, verify: "5",
    technique: "factor out the largest term",
    solution: (
      <>
        <MathBlock>{r`5\left(1 + (\tfrac35)^n + (\tfrac25)^n\right)^{1/n} \to 5 \cdot 1^0 = 5.`}</MathBlock>
        <p><strong>Check:</strong> squeezed: the sum lies between <M>{r`5^n`}</M> and <M>{r`3 \cdot 5^n`}</M>, and <M>{r`3^{1/n} \to 1`}</M>. This is why a high power of a sum picks out the
          largest entry, as softmax does.</p>
      </>
    ),
  },
  {
    id: "li-c3", band: 3,
    statement: <>Find <M>{r`\displaystyle\lim_{x \to 0}\frac{\tan x - \sin x}{x^3}`}</M>.</>,
    hints: [<span key="1">Replacing both by <M>x</M> gives 0 on top. In a difference that&rsquo;s not allowed.</span>, <span key="2">Take out <M>{r`\tan x`}</M>. Then only products are left.</span>],
    answer: r`\tfrac12`, verify: "1/2",
    technique: "factor first, then replace",
    solution: (
      <>
        <MathBlock>{r`\frac{\tan x\,(1 - \cos x)}{x^3} = \frac{\tan x}{x} \cdot \frac{1 - \cos x}{x^2} \to 1 \cdot \frac12.`}</MathBlock>
        <p><strong>Check:</strong> at <M>{r`x = 0.1`}</M> the value is 0.5013.</p>
      </>
    ),
  },
  {
    id: "li-c4", band: 3,
    statement: <>Find <M>{r`\displaystyle\lim_{n \to \infty} n\left(\sqrt[n]{2} - 1\right)`}</M> to four decimal places.</>,
    hints: [<span key="1">Write <M>{r`\sqrt[n]2`}</M> as a power of <M>e</M>.</span>, <span key="2">Let <M>{r`x = \tfrac1n`}</M>. Which standard limit do you see?</span>],
    answer: r`0.6931`, verify: "0.6931",
    technique: "substitute 1/n, and meet a standard limit",
    solution: (
      <>
        <p>With <M>{r`x = \tfrac1n \to 0`}</M>:</p>
        <MathBlock>{r`\frac{2^x - 1}{x} = \frac{e^{x\ln2} - 1}{x\ln 2} \cdot \ln 2 \to \ln 2 = 0.6931.`}</MathBlock>
        <p><strong>Check:</strong> at <M>{r`n = 1`}</M> it&rsquo;s 1, at <M>{r`n = 2`}</M> it&rsquo;s 0.828, at <M>{r`n = 10`}</M> it&rsquo;s 0.718. It comes down towards 0.693.</p>
      </>
    ),
  },
];
