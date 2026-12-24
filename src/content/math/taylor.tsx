import { M, MathBlock } from "@/components/Math";
import { opts } from "@/components/opts";
import type { Problem } from "@/components/Practice";

// Practice set for math-foundations/taylor-series. Recomputed in scripts/alg_cases/taylor.py.
const r = String.raw;

export const TAYLOR_PROBLEMS: Problem[] = [
  {
    id: "ta-a1", band: 1,
    statement: <>Find <M>{r`3 + 1 + \tfrac13 + \tfrac19 + \cdots`}</M> and <M>{r`1 - \tfrac12 + \tfrac14 - \tfrac18 + \cdots`}</M>.</>,
    answer: r`\tfrac92,\ \ \tfrac23`, verify: "9/2, 2/3",
    solution: (
      <>
        <MathBlock>{r`\frac{3}{1 - \frac13} = \frac92, \qquad \frac{1}{1 + \frac12} = \frac23.`}</MathBlock>
        <p><strong>Check:</strong> the first two terms of the first make 4 already, and the rest is small.</p>
      </>
    ),
  },
  {
    id: "ta-a2", band: 1,
    statement: <>Use the first two terms that aren&rsquo;t 0 to estimate <M>{r`\cos 0.2`}</M> and <M>{r`\sin 0.2`}</M>. Give two decimal places for the first and four for the second.</>,
    answer: r`0.98,\ \ 0.1987`, verify: "0.98, 0.1987",
    solution: (
      <>
        <MathBlock>{r`1 - \frac{0.04}2 = 0.98, \qquad 0.2 - \frac{0.008}6 = 0.19867.`}</MathBlock>
        <p><strong>Check:</strong> the true values are 0.98007 and 0.198669.</p>
      </>
    ),
  },
  {
    id: "ta-a3", band: 1, many: true,
    statement: <>Which of these begin correctly?</>,
    options: opts(<M>{r`e^{-x} = 1 - x + \tfrac{x^2}2 - \tfrac{x^3}6 + \cdots`}</M>, <M>{r`\ln(1 + x) = x - \tfrac{x^2}2 + \tfrac{x^3}3 - \cdots`}</M>, <M>{r`\tfrac{1}{1 + x} = 1 - x + x^2 - x^3 + \cdots`}</M>, <M>{r`\cos x = 1 - x + \tfrac{x^2}2 - \cdots`}</M>),
    verify: "A, B, C",
    solution: (
      <>
        <p>A: put <M>{r`-x`}</M> into <M>{r`e^x`}</M>. C is geometric with <M>{r`q = -x`}</M>. B is C integrated.</p>
        <p><strong>D</strong> can&rsquo;t be right: cosine is even and has no odd powers.</p>
        <p><strong>Check B:</strong> its denominators are 2, 3, 4, and not factorials.</p>
      </>
    ),
  },
  {
    id: "ta-a4", band: 1,
    statement: <>Write down the Taylor polynomial of degree 2 for <M>{r`\sqrt x`}</M> around 4. What does it give for <M>{r`\sqrt{4.4}`}</M>?</>,
    answer: r`2.0975`, verify: "2.0975",
    solution: (
      <>
        <p>At 4: value 2, slope <M>{r`\tfrac1{2 \cdot 2} = \tfrac14`}</M>, second derivative <M>{r`-\tfrac14 \cdot 4^{-3/2} = -\tfrac1{32}`}</M>:</p>
        <MathBlock>{r`2 + \tfrac14(x - 4) - \tfrac1{64}(x-4)^2 \;\Rightarrow\; 2 + 0.1 - 0.0025 = 2.0975.`}</MathBlock>
        <p><strong>Check:</strong> <M>{r`2.0975^2 = 4.3995`}</M>.</p>
      </>
    ),
  },
  {
    id: "ta-a5", band: 1,
    statement: <>Write <M>{r`x^4`}</M> in powers of <M>{r`x - 1`}</M>. What are the coefficients of <M>{r`(x-1)^2`}</M> and <M>{r`(x-1)^3`}</M>?</>,
    answer: r`6,\ \ 4`, verify: "6, 4",
    solution: (
      <>
        <MathBlock>{r`\frac{12 \cdot 1^2}{2!} = 6, \qquad \frac{24 \cdot 1}{3!} = 4.`}</MathBlock>
        <p><strong>Check:</strong> with <M>{r`u = x - 1`}</M> it&rsquo;s <M>{r`(1 + u)^4 = 1 + 4u + 6u^2 + 4u^3 + u^4`}</M>.</p>
      </>
    ),
  },
  {
    id: "ta-b1", band: 2,
    statement: <>Find the 4th and the 8th derivative of <M>{r`\cos(x^2)`}</M> at 0.</>,
    answer: r`-12,\ \ 1680`, verify: "-12, 1680",
    solution: (
      <>
        <MathBlock>{r`\cos(x^2) = 1 - \frac{x^4}{2!} + \frac{x^8}{4!} - \cdots \;\Rightarrow\; -\frac{4!}{2} = -12, \qquad \frac{8!}{4!} = 1680.`}</MathBlock>
        <p><strong>Check:</strong> the 2nd, 3rd and 5th to 7th derivatives are all 0.</p>
      </>
    ),
  },
  {
    id: "ta-b2", band: 2,
    statement: <>Find <M>{r`\displaystyle\sum_{n=0}^\infty\frac{n+1}{3^n}`}</M> and <M>{r`\displaystyle\sum_{n=1}^\infty\frac{n^2}{2^n}`}</M>.</>,
    answer: r`\tfrac94,\ \ 6`, verify: "9/4, 6",
    solution: (
      <>
        <p>The first is <M>{r`\tfrac1{(1-q)^2}`}</M> with <M>{r`q = \tfrac13`}</M>: <M>{r`\tfrac94`}</M>.</p>
        <p>For the second, think of flipping a coin until heads. <M>{r`\sum n^2/2^n = E[T^2] = \operatorname{Var}(T) + E[T]^2 = 2 + 4 = 6`}</M>.</p>
        <p><strong>Check:</strong> or differentiate twice: <M>{r`\sum n^2q^n = \tfrac{q(1+q)}{(1-q)^3} = \tfrac{3/4}{1/8} = 6`}</M>.</p>
      </>
    ),
  },
  {
    id: "ta-b3", band: 2,
    statement: <>Find <M>{r`\displaystyle\sum_{n=0}^\infty\frac{2^n}{n!}`}</M> and <M>{r`\displaystyle 1 - \frac13 + \frac15 - \frac17 + \cdots`}</M> to four decimal places.</>,
    answer: r`7.3891,\ \ 0.7854`, verify: "7.3891, 0.7854",
    solution: (
      <>
        <p>The first is the series of <M>{r`e^x`}</M> at 2: <M>{r`e^2`}</M>. The second is the series of <M>{r`\arctan x`}</M> at 1: <M>{r`\tfrac\pi4`}</M>.</p>
        <p><strong>Check:</strong> recognise the pattern first. Factorials below mean an exponential, a sine or a cosine. Odd numbers below mean an arctangent.</p>
      </>
    ),
  },
  {
    id: "ta-b4", band: 2, many: true,
    statement: <>Which series have a finite sum?</>,
    options: opts(<M>{r`\sum_{n \ge 1} \tfrac1{n^2}`}</M>, <M>{r`\sum_{n \ge 1} \tfrac1n`}</M>, <M>{r`\sum_{n \ge 1} \tfrac{(-1)^n}{n}`}</M>, <M>{r`\sum_{n \ge 1} \tfrac{n}{2^n}`}</M>),
    verify: "A, C, D",
    solution: (
      <>
        <p>A has <M>{r`p = 2 > 1`}</M>. C has signs that take turns and terms that shrink to 0. D: an exponential beats <M>n</M>.</p>
        <p><strong>B</strong> grows for ever, like <M>{r`\ln n`}</M>, although its terms go to 0.</p>
        <p><strong>Check:</strong> C is <M>{r`-\ln 2`}</M> and D is 2.</p>
      </>
    ),
  },
  {
    id: "ta-b5", band: 2, many: true,
    statement: <>For which functions does the Taylor series around 0 give the right value at <M>{r`x = 2`}</M>?</>,
    options: opts(<M>{r`e^x`}</M>, <M>{r`\sin x`}</M>, <M>{r`\tfrac{1}{1 - x}`}</M>, <M>{r`\ln(1 + x)`}</M>),
    verify: "A, B",
    solution: (
      <>
        <p>A and B work everywhere.</p>
        <p><strong>C</strong> blows up at 1 and <strong>D</strong> at −1. So their series reach only as far as 1 from 0. At 2 the terms themselves grow.</p>
        <p><strong>Check C:</strong> the function gives −1 at 2, and the series says <M>{r`1 + 2 + 4 + \cdots`}</M>.</p>
      </>
    ),
  },
  {
    id: "ta-b6", band: 2,
    statement: <>You add <M>{r`1 + 1 + \tfrac1{2!} + \tfrac1{3!} + \cdots`}</M> to get <M>e</M>. How many terms do you need, counting both 1s, for the error to be below 0.001?</>,
    answer: r`7`, verify: "7",
    solution: (
      <>
        <p>After the term <M>{r`\tfrac1{k!}`}</M>, the error is a little more than <M>{r`\tfrac1{(k+1)!}`}</M>. After <M>{r`\tfrac1{5!}`}</M> it&rsquo;s 0.0016, still too much. After{" "}
          <M>{r`\tfrac1{6!}`}</M> it&rsquo;s 0.0002. From <M>{r`k = 0`}</M> to 6 that&rsquo;s 7 terms.</p>
        <p><strong>Check:</strong> the sum is then 2.71806, against 2.71828.</p>
      </>
    ),
  },
  {
    id: "ta-b7", band: 2,
    statement: <>Estimate <M>{r`\displaystyle\int_0^1 e^{-x^2}dx`}</M> with the first four terms of the series, to four decimal places.</>,
    answer: r`0.7429`, verify: "0.7429",
    solution: (
      <>
        <MathBlock>{r`\int_0^1\left(1 - x^2 + \frac{x^4}{2} - \frac{x^6}{6}\right)dx = 1 - \frac13 + \frac1{10} - \frac1{42} = 0.7429.`}</MathBlock>
        <p><strong>Check:</strong> the next term is <M>{r`\tfrac1{216} = 0.0046`}</M>, and the true value, 0.7468, is indeed less than that away.</p>
      </>
    ),
  },
  {
    id: "ta-b8", band: 2, many: true,
    statement: <>Near 0, <M>{r`f(x) = a_0 + a_1x + a_2x^2 + a_3x^3 + \cdots`}</M>. Which are true?</>,
    options: opts(<M>{r`f(0) = a_0`}</M>, <M>{r`f''(0) = 2a_2`}</M>, <>If <M>f</M> is even, then <M>{r`a_1 = a_3 = a_5 = \cdots = 0`}</M>.</>, <M>{r`f'''(0) = 3a_3`}</M>),
    verify: "A, B, C",
    solution: (
      <>
        <p>A and B are <M>{r`n!\,a_n`}</M> for 0 and 2. C: an even function keeps its value when <M>x</M> changes sign, and odd powers don&rsquo;t.</p>
        <p><strong>D</strong> should be <M>{r`3! \cdot a_3 = 6a_3`}</M>. Differentiating <M>{r`x^3`}</M> three times brings down <M>{r`3 \cdot 2 \cdot 1`}</M>.</p>
        <p><strong>Check:</strong> <M>{r`f(x) = x^3`}</M> has <M>{r`f''' = 6`}</M>.</p>
      </>
    ),
  },
  {
    id: "ta-c1", band: 3,
    statement: <>Find <M>{r`\displaystyle\lim_{x \to 0}\left(\frac{1}{\sin^2x} - \frac{1}{x^2}\right)`}</M>.</>,
    hints: [<span key="1">Put it over one fraction line. How high a power is on the bottom?</span>, <span key="2"><M>{r`\sin^2x = x^2 - \tfrac{x^4}3 + \cdots`}</M></span>],
    answer: r`\tfrac13`, verify: "1/3",
    technique: "one fraction, then expand to the power of the bottom",
    solution: (
      <>
        <MathBlock>{r`\frac{x^2 - \sin^2x}{x^2\sin^2x} = \frac{\frac{x^4}3 - \cdots}{x^4 - \cdots} \to \frac13.`}</MathBlock>
        <p><M>{r`\sin^2x = \left(x - \tfrac{x^3}6\right)^2 + \cdots = x^2 - \tfrac{x^4}3 + \cdots`}</M></p>
        <p><strong>Check:</strong> at <M>{r`x = 0.1`}</M> the value is 0.33400.</p>
      </>
    ),
  },
  {
    id: "ta-c2", band: 3,
    statement: <>Find <M>{r`\displaystyle\sum_{n=1}^\infty\frac{1}{n\,2^n}`}</M> to four decimal places.</>,
    hints: [<span key="1">It isn&rsquo;t geometric, because of the <M>n</M> below. What puts an <M>n</M> below?</span>, <span key="2">Integrate <M>{r`1 + x + x^2 + \cdots`}</M> term by term.</span>],
    answer: r`0.6931`, verify: "0.6931",
    technique: "see it as a known series at a particular x",
    solution: (
      <>
        <MathBlock>{r`\int_0^x \frac{dt}{1 - t} = x + \frac{x^2}2 + \frac{x^3}3 + \cdots = -\ln(1 - x). \quad\text{At } x = \tfrac12:\ \ln 2 = 0.6931.`}</MathBlock>
        <p><strong>Check:</strong> the first four terms: <M>{r`0.5 + 0.125 + 0.0417 + 0.0156 = 0.682`}</M>.</p>
      </>
    ),
  },
  {
    id: "ta-c3", band: 3,
    statement: <>A ball falls from 10 metres and bounces back to <M>{r`\tfrac35`}</M> of its height every time. How far does it travel in all, up and down?</>,
    hints: [<span key="1">Every bounce goes up and comes down the same way. Only the first fall is single.</span>, <span key="2">Two geometric series, or one with a correction.</span>],
    answer: r`40`, verify: "40",
    technique: "one geometric series, with the first fall kept apart",
    solution: (
      <>
        <MathBlock>{r`10 + 2\left(6 + 3.6 + \cdots\right) = 10 + 2 \cdot \frac{6}{1 - \frac35} = 10 + 30 = 40.`}</MathBlock>
        <p><strong>Check:</strong> let <M>D</M> be the distance from a height <M>h</M>. Then <M>{r`D(h) = h + \tfrac35h + D(\tfrac35h)`}</M>. With <M>{r`D = ch`}</M>:{" "}
          <M>{r`c = 1.6 + 0.6c`}</M>, so <M>{r`c = 4`}</M>.</p>
      </>
    ),
  },
  {
    id: "ta-c4", band: 3,
    statement: <>Find the 100th derivative of <M>{r`x^2e^x`}</M> at 0.</>,
    hints: [<span key="1">Don&rsquo;t differentiate even once.</span>, <span key="2">Which term of <M>{r`e^x`}</M> becomes <M>{r`x^{100}`}</M> after multiplying by <M>{r`x^2`}</M>?</span>],
    answer: r`9900`, verify: "9900",
    technique: "coefficient times factorial",
    solution: (
      <>
        <MathBlock>{r`x^2e^x = \sum_n \frac{x^{n+2}}{n!}, \quad a_{100} = \frac{1}{98!} \;\Rightarrow\; f^{(100)}(0) = \frac{100!}{98!} = 100 \cdot 99 = 9900.`}</MathBlock>
        <p><strong>Check:</strong> the same way, the second derivative at 0 is <M>{r`2 \cdot 1 = 2`}</M>, which you can test directly.</p>
      </>
    ),
  },
];
