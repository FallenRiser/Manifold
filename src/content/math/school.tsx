import { M, MathBlock } from "@/components/Math";
import { opts } from "@/components/opts";
import type { Problem } from "@/components/Practice";

// Practice set for math-foundations/symbols-and-school-maths. Recomputed in scripts/alg_cases/school.py.
const r = String.raw;

export const SCHOOL_PROBLEMS: Problem[] = [
  {
    id: "sc-a1", band: 1,
    statement: <>Work out <M>{r`\displaystyle\sum_{i=1}^{5}(2i + 1)`}</M>.</>,
    answer: r`35`, verify: "35",
    solution: (
      <>
        <p>Put in 1, 2, 3, 4 and 5, one after the other: <M>{r`3 + 5 + 7 + 9 + 11 = 35`}</M>.</p>
        <p><strong>Check:</strong> split it. <M>{r`2 \cdot 15`}</M> for the part with <M>i</M>, and five times 1.</p>
      </>
    ),
  },
  {
    id: "sc-a2", band: 1,
    statement: <>Find <M>{r`2^{-3}`}</M>, <M>{r`16^{3/4}`}</M> and <M>{r`9^{-1/2}`}</M>.</>,
    answer: r`\tfrac18,\ \ 8,\ \ \tfrac13`, verify: "1/8, 8, 1/3",
    solution: (
      <>
        <MathBlock>{r`\frac{1}{2^3} = \frac18, \qquad \left(\sqrt[4]{16}\right)^3 = 2^3 = 8, \qquad \frac{1}{\sqrt9} = \frac13.`}</MathBlock>
        <p><strong>Check:</strong> a minus in the exponent never makes the number negative. It turns it over.</p>
      </>
    ),
  },
  {
    id: "sc-a3", band: 1,
    statement: <>Find <M>{r`\log_2 32`}</M>, <M>{r`\ln e^3`}</M> and <M>{r`\log_{10} 0.01`}</M>.</>,
    answer: r`5,\ \ 3,\ \ -2`, verify: "5, 3, -2",
    solution: (
      <>
        <p>Ask each time: which power? <M>{r`2^5 = 32`}</M>, <M>{r`e^3 = e^3`}</M> and <M>{r`10^{-2} = 0.01`}</M>.</p>
        <p><strong>Check:</strong> the log of a number below 1 is negative.</p>
      </>
    ),
  },
  {
    id: "sc-a4", band: 1, many: true,
    statement: <>Which of these hold for all positive numbers <M>a</M> and <M>b</M>?</>,
    options: opts(<M>{r`\sqrt{ab} = \sqrt a\,\sqrt b`}</M>, <M>{r`\sqrt{a + b} = \sqrt a + \sqrt b`}</M>, <M>{r`\ln(ab) = \ln a + \ln b`}</M>, <M>{r`(a + b)^2 = a^2 + b^2`}</M>),
    verify: "A, C",
    solution: (
      <>
        <p>Try 9 and 16. <strong>B</strong> says <M>{r`5 = 7`}</M>. <strong>D</strong> says <M>{r`625 = 337`}</M>.</p>
        <p>Roots and squares go through products. They don&rsquo;t go through sums.</p>
        <p><strong>Check:</strong> one pair of numbers is enough to break a false rule. It can never prove a true one.</p>
      </>
    ),
  },
  {
    id: "sc-a5", band: 1,
    statement: <>150° is how many times <M>π</M> in radians? What is <M>{r`\sin 150°`}</M>, and what is <M>{r`\cos 150°`}</M> to four decimal places?</>,
    answer: r`\tfrac56,\ \ \tfrac12,\ \ -0.8660`, verify: "5/6, 1/2, -0.8660",
    solution: (
      <>
        <p>Half a turn is 180° or <M>π</M>, so 150° is <M>{r`\tfrac{150}{180}\pi = \tfrac56\pi`}</M>. It&rsquo;s 30° short of half a turn. So it&rsquo;s as high as 30°, on the other side:</p>
        <MathBlock>{r`\sin 150° = \sin 30° = \tfrac12, \qquad \cos 150° = -\cos 30° = -\tfrac{\sqrt3}{2} = -0.8660.`}</MathBlock>
        <p><strong>Check:</strong> <M>{r`\tfrac14 + \tfrac34 = 1`}</M>.</p>
      </>
    ),
  },
  {
    id: "sc-a6", band: 1,
    statement: <><M>A</M> is <M>{r`\{2, 4, 6, 8\}`}</M>, and <M>B</M> is the set of all whole numbers <M>x</M> with <M>{r`1 \le x < 6`}</M>. How many elements has <M>{r`A \cap B`}</M>, and how many has <M>{r`A \cup B`}</M>?</>,
    answer: r`2,\ \ 7`, verify: "2, 7",
    solution: (
      <>
        <p><M>B</M> is <M>{r`\{1, 2, 3, 4, 5\}`}</M>. In both: 2 and 4. In at least one: 1, 2, 3, 4, 5, 6 and 8.</p>
        <p><strong>Check:</strong> <M>{r`4 + 5 - 2 = 7`}</M>. Those in both would be counted twice.</p>
      </>
    ),
  },
  {
    id: "sc-b1", band: 2,
    statement: <>Work out <M>{r`\displaystyle\sum_{i=1}^{10}(i^2 - i)`}</M>.</>,
    answer: r`330`, verify: "330",
    solution: (
      <>
        <MathBlock>{r`\sum i^2 - \sum i = \frac{10 \cdot 11 \cdot 21}{6} - \frac{10 \cdot 11}{2} = 385 - 55 = 330.`}</MathBlock>
        <p><strong>Check:</strong> the terms are 0, 2, 6, 12, 20, 30, 42, 56, 72 and 90.</p>
      </>
    ),
  },
  {
    id: "sc-b2", band: 2,
    statement: <>Solve <M>{r`x^2 - 7x + 10 = 0`}</M>, the smaller solution first. Then find the sum of the squares of the two solutions of <M>{r`x^2 - 5x + 3 = 0`}</M>.</>,
    answer: r`2,\ \ 5,\ \ 19`, verify: "2, 5, 19",
    solution: (
      <>
        <p>Two numbers with the sum 7 and the product 10: 2 and 5.</p>
        <p>In the second, the solutions are ugly, and nobody asked for them. Their sum is 5 and their product is 3:</p>
        <MathBlock>{r`p^2 + q^2 = (p + q)^2 - 2pq = 25 - 6 = 19.`}</MathBlock>
        <p><strong>Check:</strong> they&rsquo;re about 4.30 and 0.70, with the squares 18.5 and 0.5.</p>
      </>
    ),
  },
  {
    id: "sc-b3", band: 2,
    statement: <>How many digits does <M>{r`2^{100}`}</M> have? (<M>{r`\log_{10} 2 = 0.30103`}</M>)</>,
    answer: r`31`, verify: "31",
    solution: (
      <>
        <MathBlock>{r`\log_{10} 2^{100} = 100 \cdot 0.30103 = 30.103.`}</MathBlock>
        <p>So it lies between <M>{r`10^{30}`}</M> and <M>{r`10^{31}`}</M>. The number <M>{r`10^{30}`}</M> is a 1 with 30 zeros, and that&rsquo;s 31 digits.</p>
        <p><strong>Check:</strong> <M>{r`2^{10} = 1024`}</M> has 4 digits, and <M>{r`10 \cdot 0.30103 = 3.01`}</M>.</p>
      </>
    ),
  },
  {
    id: "sc-b4", band: 2,
    statement: <>The numbers <M>{r`x_1, \dots, x_4`}</M> are 3, 5, 7 and 9, and <M>{r`\bar x`}</M> is their average. Find <M>{r`\sum (x_i - \bar x)`}</M> and <M>{r`\sum (x_i - \bar x)^2`}</M>.</>,
    answer: r`0,\ \ 20`, verify: "0, 20",
    solution: (
      <>
        <p>The average is 6. The distances are −3, −1, 1 and 3. They add up to 0, and their squares are 9, 1, 1 and 9.</p>
        <p><strong>Check:</strong> the first one is always 0. That&rsquo;s what makes the average the middle.</p>
      </>
    ),
  },
  {
    id: "sc-b5", band: 2, many: true,
    statement: <>All sums run from 1 to <M>n</M>. Which hold for any numbers <M>{r`a_i`}</M>, <M>{r`b_i`}</M> and <M>c</M>?</>,
    options: opts(<M>{r`\sum(a_i + b_i) = \sum a_i + \sum b_i`}</M>, <M>{r`\sum a_ib_i = \sum a_i \cdot \sum b_i`}</M>, <M>{r`\sum c\,a_i = c\sum a_i`}</M>, <M>{r`\sum c = c`}</M>),
    verify: "A, C",
    solution: (
      <>
        <p>You may add in any order (A), and take out a common factor (C).</p>
        <p><strong>B</strong> fails for <M>{r`a = b = (1, 1)`}</M>: 2 on the left, and 4 on the right. <strong>D</strong> forgets that you add <M>c</M> once in every step, which gives <M>{r`nc`}</M>.</p>
        <p><strong>Check:</strong> write each one out for <M>{r`n = 2`}</M>. That settles nearly any question about sums.</p>
      </>
    ),
  },
  {
    id: "sc-b6", band: 2,
    statement: <>For which <M>x</M> is <M>{r`3x^2 + 12x + 7`}</M> smallest, and how small is it? Don&rsquo;t use a derivative.</>,
    answer: r`-2,\ \ -5`, verify: "-2, -5",
    solution: (
      <>
        <MathBlock>{r`3(x^2 + 4x) + 7 = 3\big((x + 2)^2 - 4\big) + 7 = 3(x + 2)^2 - 5.`}</MathBlock>
        <p>A square is never negative. So the lowest value is −5, where the bracket is 0.</p>
        <p><strong>Check:</strong> at −1 and at −3 the value is −2 both times. The lowest point lies halfway between.</p>
      </>
    ),
  },
  {
    id: "sc-b7", band: 2,
    statement: <><M>{r`\sin x = \tfrac35`}</M>, and <M>x</M> lies between 90° and 180°. Find <M>{r`\cos x`}</M> and <M>{r`\sin 2x`}</M>.</>,
    answer: r`-\tfrac45,\ \ -\tfrac{24}{25}`, verify: "-4/5, -24/25",
    solution: (
      <>
        <p><M>{r`\cos^2x = 1 - \tfrac{9}{25} = \tfrac{16}{25}`}</M>. So the cosine is <M>{r`\tfrac45`}</M> or <M>{r`-\tfrac45`}</M>. Between 90° and 180° you&rsquo;re left of the middle, so it&rsquo;s the negative one.</p>
        <MathBlock>{r`\sin 2x = 2 \cdot \tfrac35 \cdot \left(-\tfrac45\right) = -\tfrac{24}{25}.`}</MathBlock>
        <p><strong>Check:</strong> <M>{r`2x`}</M> lies between 180° and 360°, where the sine is negative.</p>
      </>
    ),
  },
  {
    id: "sc-c1", band: 3,
    statement: <>Work out <M>{r`1 - 2 + 3 - 4 + 5 - \cdots + 99`}</M>.</>,
    hints: [
      <span key="h1">Don&rsquo;t add up from the left. What do two neighbours give together?</span>,
      <span key="h2"><M>{r`(1 - 2) + (3 - 4) + \cdots`}</M>. How many pairs are there, and what&rsquo;s left over?</span>,
    ],
    answer: r`50`, verify: "50",
    solution: (
      <>
        <p>There are 49 pairs, up to <M>{r`97 - 98`}</M>, and each gives −1. The 99 is left over: <M>{r`-49 + 99 = 50`}</M>.</p>
        <p><strong>Check:</strong> up to 3 you get 2, up to 5 you get 3, and up to 7 you get 4. So up to 99 it&rsquo;s 50.</p>
      </>
    ),
    technique: "pair up neighbours",
  },
  {
    id: "sc-c2", band: 3,
    statement: <>Work out <M>{r`\displaystyle\sum_{k=1}^{24}\frac{1}{\sqrt k + \sqrt{k + 1}}`}</M>.</>,
    hints: [
      <span key="h1">Get rid of the roots below. Which bracket turns a sum of roots into a difference of squares?</span>,
      <span key="h2">Multiply top and bottom by <M>{r`\sqrt{k + 1} - \sqrt k`}</M>, and write down the first three terms.</span>,
    ],
    answer: r`4`, verify: "4",
    solution: (
      <>
        <p>The bottom becomes <M>{r`(k + 1) - k = 1`}</M>. So each term is <M>{r`\sqrt{k + 1} - \sqrt k`}</M>:</p>
        <MathBlock>{r`(\sqrt2 - \sqrt1) + (\sqrt3 - \sqrt2) + \cdots + (\sqrt{25} - \sqrt{24}) = 5 - 1 = 4.`}</MathBlock>
        <p>Everything in between cancels.</p>
        <p><strong>Check:</strong> the first term is 0.41 and the last about 0.10. An average of <M>{r`\tfrac{4}{24} \approx 0.17`}</M> fits.</p>
      </>
    ),
    technique: "turn each term into a difference, so that neighbours cancel",
  },
  {
    id: "sc-c3", band: 3,
    statement: <>Work out <M>{r`\sin^2 1° + \sin^2 2° + \sin^2 3° + \cdots + \sin^2 89°`}</M>.</>,
    hints: [
      <span key="h1">You don&rsquo;t need a single one of these sines. Which two terms fit together?</span>,
      <span key="h2"><M>{r`\sin 89° = \cos 1°`}</M>.</span>,
    ],
    answer: r`44.5`, verify: "89/2",
    solution: (
      <>
        <p>Pair the first with the last: <M>{r`\sin^2 1° + \sin^2 89° = \sin^2 1° + \cos^2 1° = 1`}</M>. That gives 44 pairs, from 1° up to 44°. In the middle, <M>{r`\sin^2 45° = \tfrac12`}</M> is left.</p>
        <p><strong>Check:</strong> 89 terms, and on average each is a half.</p>
      </>
    ),
    technique: "pair the first with the last, and use sin² + cos² = 1",
  },
  {
    id: "sc-c4", band: 3,
    statement: <><M>{r`\prod`}</M> is like <M>{r`\sum`}</M>, but it multiplies. Work out <M>{r`\displaystyle\prod_{k=2}^{50}\left(1 - \frac{1}{k^2}\right)`}</M>.</>,
    hints: [
      <span key="h1">Multiplying 49 numbers is hopeless. What is <M>{r`1 - \tfrac{1}{k^2}`}</M> as a difference of squares?</span>,
      <span key="h2"><M>{r`\tfrac{(k - 1)(k + 1)}{k \cdot k}`}</M>. Write out the first three factors and cancel.</span>,
    ],
    answer: r`\tfrac{51}{100}`, verify: "51/100",
    solution: (
      <>
        <MathBlock>{r`\frac{1 \cdot 3}{2 \cdot 2} \cdot \frac{2 \cdot 4}{3 \cdot 3} \cdot \frac{3 \cdot 5}{4 \cdot 4} \cdots \frac{49 \cdot 51}{50 \cdot 50}`}</MathBlock>
        <p>The left factors on top cancel all but <M>{r`\tfrac{1}{50}`}</M>. The right ones leave <M>{r`\tfrac{51}{2}`}</M>. Together that&rsquo;s <M>{r`\tfrac{51}{100}`}</M>.</p>
        <p><strong>Check:</strong> stop at 2 and you get <M>{r`\tfrac34`}</M>. Stop at 3 and you get <M>{r`\tfrac46`}</M>. The pattern is <M>{r`\tfrac{n + 1}{2n}`}</M>.</p>
      </>
    ),
    technique: "factor each term, and let the product collapse",
  },
];
