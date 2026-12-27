import { M, MathBlock } from "@/components/Math";
import { opts } from "@/components/opts";
import type { Problem } from "@/components/Practice";

// Practice set for math-foundations/chain-rule. Recomputed in scripts/alg_cases/chain.py.
const r = String.raw;

export const CHAIN_PROBLEMS: Problem[] = [
  {
    id: "ch-a1", band: 1,
    statement: <>What is the slope of <M>{r`(3x - 2)^4`}</M> at 1?</>,
    answer: r`12`, verify: "12",
    solution: (
      <>
        <MathBlock>{r`4(3x - 2)^3 \cdot 3 = 4 \cdot 1 \cdot 3 = 12.`}</MathBlock>
        <p><strong>Check:</strong> close to 1, the inside is close to 1, and it grows three times as fast as <M>x</M>. The fourth power grows four times as fast as that.</p>
      </>
    ),
  },
  {
    id: "ch-a2", band: 1,
    statement: <>Find three slopes: <M>{r`e^{5x}`}</M> at 0, <M>{r`\ln(2x + 1)`}</M> at 1, and <M>{r`\sqrt{x^2 + 9}`}</M> at 4.</>,
    answer: r`5,\ \ \tfrac23,\ \ \tfrac45`, verify: "5, 2/3, 4/5",
    solution: (
      <>
        <MathBlock>{r`5e^{5x} = 5, \qquad \frac{2}{2x + 1} = \frac23, \qquad \frac{2x}{2\sqrt{x^2 + 9}} = \frac{x}{\sqrt{x^2 + 9}} = \frac45.`}</MathBlock>
        <p><strong>Check:</strong> for large <M>x</M> the root is almost <M>x</M>, so its slope has to stay below 1.</p>
      </>
    ),
  },
  {
    id: "ch-a3", band: 1,
    statement: <>What is the slope of <M>{r`\sin 3x`}</M> at 0? And of <M>{r`\cos^2x`}</M> at <M>{r`\tfrac\pi4`}</M>?</>,
    answer: r`3,\ \ -1`, verify: "3, -1",
    solution: (
      <>
        <p>First: <M>{r`\cos(3x) \cdot 3 = 3`}</M>. In the second, the inside is the cosine and the outside is the square:</p>
        <MathBlock>{r`2\cos x \cdot (-\sin x) = -2 \cdot \tfrac{1}{\sqrt2} \cdot \tfrac{1}{\sqrt2} = -1.`}</MathBlock>
        <p><strong>Check:</strong> <M>{r`\cos^2x = \tfrac12 + \tfrac12\cos 2x`}</M> has the slope <M>{r`-\sin 2x`}</M>, and that&rsquo;s −1 there.</p>
      </>
    ),
  },
  {
    id: "ch-a4", band: 1, many: true,
    statement: <>Which of these are right?</>,
    options: opts(<M>{r`\left(e^{x^2}\right)' = 2x\,e^{x^2}`}</M>, <M>{r`(\ln 5x)' = \tfrac1x`}</M>, <M>{r`(\sin 2x)' = \cos 2x`}</M>, <M>{r`\left((1 - x)^3\right)' = 3(1 - x)^2`}</M>),
    verify: "A, B",
    solution: (
      <>
        <p>B looks odd, and it&rsquo;s right: <M>{r`\tfrac{5}{5x} = \tfrac1x`}</M>. You also see it from <M>{r`\ln 5x = \ln 5 + \ln x`}</M>.</p>
        <p><strong>C</strong> forgets the inside slope 2. <strong>D</strong> forgets the inside slope −1.</p>
        <p><strong>Check:</strong> <M>{r`(1 - x)^3`}</M> falls, so its slope can&rsquo;t be positive.</p>
      </>
    ),
  },
  {
    id: "ch-a5", band: 1,
    statement: <>You know <M>{r`g(1) = 2`}</M>, <M>{r`g'(1) = 4`}</M>, <M>{r`f'(1) = 7`}</M> and <M>{r`f'(2) = 3`}</M>. What is the slope of <M>{r`f(g(x))`}</M> at 1?</>,
    answer: r`12`, verify: "12",
    solution: (
      <>
        <MathBlock>{r`f'(g(1)) \cdot g'(1) = f'(2) \cdot 4 = 12.`}</MathBlock>
        <p>At <M>{r`x = 1`}</M> the outer function gets a 2. So its slope is taken at 2. The 7 is there to mislead you.</p>
        <p><strong>Check:</strong> try <M>{r`g(x) = 4x - 2`}</M> and an <M>f</M> with slope 3 at 2.</p>
      </>
    ),
  },
  {
    id: "ch-b1", band: 2,
    statement: <>Where is <M>{r`x\sqrt{8 - x^2}`}</M> largest, and what is its largest value?</>,
    answer: r`2,\ \ 4`, verify: "2, 4",
    solution: (
      <>
        <p>A product, with an inside in its second part:</p>
        <MathBlock>{r`\sqrt{8 - x^2} + x \cdot \frac{-2x}{2\sqrt{8 - x^2}} = \frac{8 - 2x^2}{\sqrt{8 - x^2}} = 0 \;\Rightarrow\; x = 2.`}</MathBlock>
        <p>The value is <M>{r`2 \cdot \sqrt4 = 4`}</M>. At −2 it&rsquo;s −4, the lowest.</p>
        <p><strong>Check:</strong> the square of the function is <M>{r`x^2(8 - x^2)`}</M>: two numbers with the sum 8, and their product is largest at 4 and 4.</p>
      </>
    ),
  },
  {
    id: "ch-b2", band: 2,
    statement: <>Air flows into a round balloon, 100 cubic centimetres every second. How fast does its radius grow at the moment when it&rsquo;s 5 cm? Give four decimal places, in cm per second. (<M>{r`V = \tfrac43\pi R^3`}</M>)</>,
    answer: r`0.3183`, verify: "0.3183",
    solution: (
      <>
        <p>The volume depends on the radius, and the radius on time. So the speeds multiply:</p>
        <MathBlock>{r`\frac{dV}{dt} = 4\pi R^2 \cdot \frac{dR}{dt} \;\Rightarrow\; \frac{dR}{dt} = \frac{100}{4\pi \cdot 25} = \frac1\pi = 0.3183.`}</MathBlock>
        <p><strong>Check:</strong> <M>{r`4\pi R^2`}</M> is the surface. New air is spread over it in a thin layer, 314 square centimetres of it, and the layer is <M>{r`\tfrac{100}{314}`}</M> thick.</p>
      </>
    ),
  },
  {
    id: "ch-b3", band: 2,
    statement: <>What is the slope of <M>{r`\ln\dfrac{1 + x}{1 - x}`}</M> at <M>{r`\tfrac12`}</M>?</>,
    answer: r`\tfrac83`, verify: "8/3",
    solution: (
      <>
        <p>Use the log rule first. Then there&rsquo;s no quotient any more:</p>
        <MathBlock>{r`\ln(1 + x) - \ln(1 - x) \;\Rightarrow\; \frac{1}{1 + x} + \frac{1}{1 - x} = \frac23 + 2 = \frac83.`}</MathBlock>
        <p>The plus comes from the inside slope −1 of <M>{r`1 - x`}</M>, times the minus in front.</p>
        <p><strong>Check:</strong> both together make <M>{r`\tfrac{2}{1 - x^2} = \tfrac{2}{3/4}`}</M>.</p>
      </>
    ),
  },
  {
    id: "ch-b4", band: 2,
    statement: <>Find the slope of <M>{r`(1 + x)^x`}</M> at 1, to four decimal places.</>,
    answer: r`2.3863`, verify: "2.3863",
    solution: (
      <>
        <p>There&rsquo;s an <M>x</M> below and above, so take the log:</p>
        <MathBlock>{r`\ln y = x\ln(1 + x) \;\Rightarrow\; \frac{y'}{y} = \ln(1 + x) + \frac{x}{1 + x} = \ln 2 + \frac12.`}</MathBlock>
        <p>At 1, <M>{r`y = 2`}</M>, so <M>{r`y' = 2\ln 2 + 1 = 2.3863`}</M>.</p>
        <p><strong>Check:</strong> at 1.01 the value is <M>{r`2.01^{1.01} \approx 2.0241`}</M>. That&rsquo;s 0.0241 more for a step of 0.01.</p>
      </>
    ),
  },
  {
    id: "ch-b5", band: 2,
    statement: <><M>{r`f(x) = x^5 + 2x + 1`}</M> only rises, so it has an inverse. Find the slope of <M>{r`f^{-1}`}</M> at 4, and at 1.</>,
    answer: r`\tfrac17,\ \ \tfrac12`, verify: "1/7, 1/2",
    solution: (
      <>
        <p>You can&rsquo;t write the inverse down, and you don&rsquo;t need to. Which <M>x</M> gives 4? That&rsquo;s 1. Which gives 1? That&rsquo;s 0. With <M>{r`f'(x) = 5x^4 + 2`}</M>:</p>
        <MathBlock>{r`\frac{1}{f'(1)} = \frac17, \qquad \frac{1}{f'(0)} = \frac12.`}</MathBlock>
        <p><strong>Check:</strong> where <M>f</M> is steep, its mirror image is flat.</p>
        <p><strong>Careful:</strong> <M>{r`\tfrac{1}{f'(4)}`}</M> would be the slope of <M>f</M> at the wrong place.</p>
      </>
    ),
  },
  {
    id: "ch-b6", band: 2, many: true,
    statement: <>Let <M>{r`\sigma(x) = \dfrac{1}{1 + e^{-x}}`}</M>, the sigmoid. Which are true?</>,
    options: opts(<>Its slope is never above <M>{r`\tfrac14`}</M>.</>, <>Its slopes at <M>x</M> and at <M>{r`-x`}</M> are equal.</>, <>The slope of <M>{r`\sigma(2x)`}</M> at 0 is <M>{r`\tfrac12`}</M>.</>, <>The slope of <M>{r`\ln\sigma(x)`}</M> is <M>{r`\sigma(x)`}</M>.</>),
    verify: "A, B, C",
    solution: (
      <>
        <p>The slope is <M>{r`\sigma(1 - \sigma)`}</M>. A product of two numbers with the sum 1 is at most <M>{r`\tfrac14`}</M>. Going from <M>x</M> to <M>{r`-x`}</M> swaps the two numbers. And in C the inside brings a factor 2.</p>
        <p><strong>D:</strong> <M>{r`\tfrac{\sigma(1 - \sigma)}{\sigma} = 1 - \sigma(x)`}</M>, not <M>{r`\sigma(x)`}</M>.</p>
        <p><strong>Check:</strong> far to the right <M>{r`\ln\sigma`}</M> is flat at 0, so its slope must go to 0 there. <M>{r`1 - \sigma`}</M> does, and <M>{r`\sigma`}</M> doesn&rsquo;t.</p>
      </>
    ),
  },
  {
    id: "ch-b7", band: 2,
    statement: <>A model predicts <M>{r`wx + b`}</M>, and its loss on one example is <M>{r`L = (wx + b - y)^2`}</M>. The example has <M>{r`x = 2`}</M> and <M>{r`y = 1`}</M>, and right now <M>{r`w = 1`}</M> and <M>{r`b = 1`}</M>. What is the slope of <M>L</M> in <M>w</M>, and what is it in <M>b</M>?</>,
    answer: r`8,\ \ 4`, verify: "8, 4",
    solution: (
      <>
        <p>The inside is the miss: <M>{r`2 + 1 - 1 = 2`}</M>. The outside slope is twice the miss, so 4. Then comes the inside slope, and that&rsquo;s <M>x</M> for <M>w</M> and 1 for <M>b</M>:</p>
        <MathBlock>{r`2 \cdot 2 \cdot x = 8, \qquad 2 \cdot 2 \cdot 1 = 4.`}</MathBlock>
        <p><strong>Check:</strong> the prediction, 3, is too high. Both slopes are positive, so both numbers should go down.</p>
      </>
    ),
  },
  {
    id: "ch-b8", band: 2,
    statement: <>Let <M>{r`f(x) = e^{-x^2}`}</M>. Differentiate twice, and find <M>{r`f''(0)`}</M> and <M>{r`f''(1)`}</M>. Give four decimal places for the second.</>,
    answer: r`-2,\ \ 0.7358`, verify: "-2, 0.7358",
    solution: (
      <>
        <MathBlock>{r`f'(x) = -2x\,e^{-x^2}, \qquad f''(x) = -2e^{-x^2} + 4x^2e^{-x^2} = (4x^2 - 2)\,e^{-x^2}.`}</MathBlock>
        <p>The second time it&rsquo;s a product. At 1 that&rsquo;s <M>{r`2e^{-1} = 0.7358`}</M>.</p>
        <p><strong>Check:</strong> at 0 the bell bends down, and further out it bends up. The signs agree.</p>
      </>
    ),
  },
  {
    id: "ch-c1", band: 3,
    statement: <>Let <M>{r`f(x) = x^2 - x`}</M>. You apply <M>f</M> five times in a row: <M>{r`g(x) = f(f(f(f(f(x)))))`}</M>. What is <M>{r`g'(2)`}</M>?</>,
    hints: [
      <span key="h1">Don&rsquo;t write <M>g</M> out. It has degree 32. What does <M>f</M> do to the number 2?</span>,
      <span key="h2"><M>{r`f(2) = 2`}</M>. So at which place is each of the five slopes taken?</span>,
    ],
    answer: r`243`, verify: "243",
    solution: (
      <>
        <p>2 goes to 2, every time. So all five slopes are taken at 2, and each is <M>{r`2 \cdot 2 - 1 = 3`}</M>:</p>
        <MathBlock>{r`g'(2) = 3^5 = 243.`}</MathBlock>
        <p><strong>Check:</strong> start at 2.001. The distance to 2 triples each time, and after five rounds it&rsquo;s about 0.243.</p>
      </>
    ),
    technique: "at a point that stays put, repeated steps just multiply one slope",
  },
  {
    id: "ch-c2", band: 3,
    statement: <>Find <M>{r`f'(0)`}</M> for <M>{r`f(x) = (x + 1)(x + 2)^2(x + 3)^3`}</M>.</>,
    hints: [
      <span key="h1">The product rule with six factors gives a long sum. What turns products into sums?</span>,
      <span key="h2">Take the log. The slope of <M>{r`\ln f`}</M> is <M>{r`\tfrac{f'}{f}`}</M>.</span>,
    ],
    answer: r`324`, verify: "324",
    solution: (
      <>
        <MathBlock>{r`\frac{f'(x)}{f(x)} = \frac{1}{x + 1} + \frac{2}{x + 2} + \frac{3}{x + 3} \;\to\; 1 + 1 + 1 = 3 \text{ at } 0.`}</MathBlock>
        <p>And <M>{r`f(0) = 1 \cdot 4 \cdot 27 = 108`}</M>. So <M>{r`f'(0) = 3 \cdot 108 = 324`}</M>.</p>
        <p><strong>Check:</strong> a relative growth of 3 is 3% for a step of 0.01. And <M>{r`f(0.01)`}</M> is about 111.3.</p>
      </>
    ),
    technique: "logs turn a product into a sum, and f′ = f · (ln f)′",
  },
  {
    id: "ch-c3", band: 3,
    statement: <><M>f</M> is even and <M>g</M> is odd, and both have a slope everywhere. You know that <M>{r`f'(3) = 5`}</M> and <M>{r`g'(3) = 5`}</M>. Find <M>{r`f'(-3)`}</M>, <M>{r`g'(-3)`}</M> and <M>{r`f'(0)`}</M>.</>,
    hints: [
      <span key="h1">You have no formula, but you have an equation that holds for every <M>x</M>.</span>,
      <span key="h2">Differentiate both sides of <M>{r`f(-x) = f(x)`}</M>. The left side has an inside.</span>,
    ],
    answer: r`-5,\ \ 5,\ \ 0`, verify: "-5, 5, 0",
    solution: (
      <>
        <MathBlock>{r`-f'(-x) = f'(x), \qquad g(-x) = -g(x) \;\Rightarrow\; -g'(-x) = -g'(x).`}</MathBlock>
        <p>So the slope of an even function is odd, and that of an odd one is even. That gives −5 and 5. At 0 the first equation says <M>{r`-f'(0) = f'(0)`}</M>, so it&rsquo;s 0.</p>
        <p><strong>Check:</strong> <M>{r`x^2`}</M> has the odd slope <M>{r`2x`}</M>, and <M>{r`x^3`}</M> has the even slope <M>{r`3x^2`}</M>.</p>
      </>
    ),
    technique: "an equation that holds everywhere may be differentiated on both sides",
  },
  {
    id: "ch-c4", band: 3,
    statement: <>For <M>{r`x > 0`}</M>, the slope of <M>{r`f(x^2)`}</M> is <M>{r`10x^4`}</M>. What is <M>{r`f'(4)`}</M>?</>,
    hints: [
      <span key="h1">Don&rsquo;t look for <M>f</M> first. Write the slope of <M>{r`f(x^2)`}</M> with the chain rule.</span>,
      <span key="h2"><M>{r`f'(x^2) \cdot 2x = 10x^4`}</M>. Which <M>x</M> puts a 4 into <M>{r`f'`}</M>?</span>,
    ],
    answer: r`40`, verify: "40",
    solution: (
      <>
        <MathBlock>{r`f'(x^2) \cdot 2x = 10x^4 \;\Rightarrow\; f'(x^2) = 5x^3, \qquad x = 2: \; f'(4) = 40.`}</MathBlock>
        <p><strong>Check:</strong> <M>{r`f(t) = 2t^{5/2}`}</M> fits: <M>{r`f(x^2) = 2x^5`}</M> has the slope <M>{r`10x^4`}</M>. And <M>{r`f'(4) = 5 \cdot 4^{3/2} = 40`}</M>.</p>
        <p><strong>Careful:</strong> <M>{r`10 \cdot 4^4`}</M> answers a different question. The 4 goes into <M>f</M>, not into <M>x</M>.</p>
      </>
    ),
    technique: "divide the inside slope out, then choose the x that hits the place you want",
  },
];
