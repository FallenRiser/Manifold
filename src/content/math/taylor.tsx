import { RowTable } from "@/components/dbDraw";
import { Solve } from "@/components/Solve";
import { M } from "@/components/Math";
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
      <Solve
        idea={<>In a <strong>geometric series</strong> each term is the one before times the same number <M>{r`q`}</M>. If <M>{r`q`}</M> is smaller than 1 in size, the infinite sum is <M>{r`\tfrac{\text{first term}}{1 - q}`}</M>. Why? Call the sum <M>{r`S`}</M>. Then <M>{r`S = \text{first} + qS`}</M>, because everything after the first term is the whole series again, times <M>{r`q`}</M>.</>}
        steps={[
          { do: <>The first series: the first term is 3 and each term is a third of the one before.</>, math: r`q = \frac13, \qquad \frac{3}{1 - \frac13} = 3 : \frac23 = \frac92` },
          { do: <>The second: the first term is 1, and each term is the one before times <M>{r`-\tfrac12`}</M>.</>, math: r`q = -\frac12, \qquad \frac{1}{1 + \frac12} = \frac23` },
        ]}
        check={<>Add a few terms. <M>{r`3 + 1 + 0.333 + 0.111 = 4.444`}</M>, close to 4.5. And <M>{r`1 - 0.5 + 0.25 - 0.125 + 0.0625 = 0.6875`}</M>, close to 0.667. The second one jumps above and below its goal.</>}
      />
    ),
  },
  {
    id: "ta-a2", band: 1,
    statement: <>Use the first two terms that aren&rsquo;t 0 to estimate <M>{r`\cos 0.2`}</M> and <M>{r`\sin 0.2`}</M>. Give two decimal places for the first and four for the second.</>,
    answer: r`0.98,\ \ 0.1987`, verify: "0.98, 0.1987",
    solution: (
      <Solve
        idea={<>Near 0 the cosine and the sine are nearly polynomials: <M>{r`\cos x = 1 - \tfrac{x^2}{2} + \cdots`}</M> (even powers) and <M>{r`\sin x = x - \tfrac{x^3}{6} + \cdots`}</M> (odd powers). For a small <M>{r`x`}</M> the first two terms are already very good, because <M>{r`0.2^4`}</M> and <M>{r`0.2^5`}</M> are tiny.</>}
        steps={[
          { do: <>The cosine begins with <M>{r`1 - \frac{x^2}{2}`}</M>. Put in 0.2.</>, math: r`1 - \frac{0.2^2}{2} = 1 - \frac{0.04}{2} = 0.98` },
          { do: <>The sine begins with <M>{r`x - \frac{x^3}{6}`}</M>.</>, math: r`0.2 - \frac{0.2^3}{6} = 0.2 - \frac{0.008}{6} = 0.2 - 0.00133 = 0.19867 \approx 0.1987` },
        ]}
        check={<>The next term of the cosine is <M>{r`\tfrac{0.2^4}{24} = 0.00007`}</M>, and the true value is 0.98007. For the sine the next one is <M>{r`\tfrac{0.2^5}{120} = 0.000003`}</M>, and the true value is 0.198669.</>}
      />
    ),
  },
  {
    id: "ta-a3", band: 1, many: true,
    statement: <>Which of these begin correctly?</>,
    options: opts(<M>{r`e^{-x} = 1 - x + \tfrac{x^2}2 - \tfrac{x^3}6 + \cdots`}</M>, <M>{r`\ln(1 + x) = x - \tfrac{x^2}2 + \tfrac{x^3}3 - \cdots`}</M>, <M>{r`\tfrac{1}{1 + x} = 1 - x + x^2 - x^3 + \cdots`}</M>, <M>{r`\cos x = 1 - x + \tfrac{x^2}2 - \cdots`}</M>),
    verify: "A, B, C",
    solution: (
      <Solve
        idea={<>Learn four series by heart: <M>{r`e^x`}</M>, <M>{r`\sin x`}</M>, <M>{r`\cos x`}</M> and <M>{r`\tfrac{1}{1 - x}`}</M>. Get the others from them by putting something in, or by integrating. And use symmetry as a quick test: an even function has only even powers.</>}
        choices={[
          <>Put <M>{r`-x`}</M> into <M>{r`e^x = 1 + x + \tfrac{x^2}{2} + \tfrac{x^3}{6} + \cdots`}</M>. The odd powers turn their sign.</>,
          <>The slope of <M>{r`\ln(1 + x)`}</M> is <M>{r`\tfrac{1}{1 + x} = 1 - x + x^2 - \cdots`}</M>. Integrate each term: <M>{r`x - \tfrac{x^2}{2} + \tfrac{x^3}{3} - \cdots`}</M>.</>,
          <>Start from the geometric series <M>{r`\tfrac{1}{1 - q} = 1 + q + q^2 + \cdots`}</M> and put in <M>{r`q = -x`}</M>. The odd powers get a minus: <M>{r`1 - x + x^2 - x^3 + \cdots`}</M>.</>,
          <>The cosine is even, so there can’t be a term with <M>{r`x`}</M>. It’s <M>{r`1 - \tfrac{x^2}{2} + \tfrac{x^4}{24} - \cdots`}</M>.</>,
        ]}
        right="A, B, C"
        check={<>Put in <M>{r`x = 0.1`}</M>. A: <M>{r`1 - 0.1 + 0.005 - 0.00017 = 0.90483`}</M>, and <M>{r`e^{-0.1} = 0.90484`}</M>. B: <M>{r`0.1 - 0.005 + 0.00033 = 0.09533`}</M>, and <M>{r`\ln 1.1 = 0.09531`}</M>. D would give 0.905, but <M>{r`\cos 0.1 = 0.995`}</M>.</>}
      />
    ),
  },
  {
    id: "ta-a4", band: 1,
    statement: <>Write down the Taylor polynomial of degree 2 for <M>{r`\sqrt x`}</M> around 4. What does it give for <M>{r`\sqrt{4.4}`}</M>?</>,
    answer: r`2.0975`, verify: "2.0975",
    solution: (
      <Solve
        idea={<>The <strong>Taylor polynomial</strong> around 4 copies the function near 4: the same height, the same slope, the same bend. It’s <M>{r`f(4) + f'(4)(x - 4) + \tfrac{f''(4)}{2}(x - 4)^2`}</M>. Write powers of <M>{r`(x - 4)`}</M>, not of <M>{r`x`}</M>, because that’s the distance from the place you know.</>}
        steps={[
          { do: <>The three numbers at 4. <M>{r`f(x) = x^{1/2}`}</M>.</>, math: r`f(4) = 2, \qquad f'(4) = \frac{1}{2\sqrt4} = \frac14, \qquad f''(4) = -\frac14 \cdot 4^{-3/2} = -\frac{1}{32}` },
          { do: <>Put them in. The last one gets halved.</>, math: r`2 + \frac14(x - 4) - \frac{1}{64}(x - 4)^2` },
          { do: <>For 4.4 the distance is 0.4.</>, math: r`2 + 0.1 - \frac{0.16}{64} = 2 + 0.1 - 0.0025 = 2.0975` },
        ]}
        check={<>Square it: <M>{r`2.0975^2 = 4.3995`}</M>, almost 4.4. The true root is 2.09762.</>}
      />
    ),
  },
  {
    id: "ta-a5", band: 1,
    statement: <>Write <M>{r`x^4`}</M> in powers of <M>{r`x - 1`}</M>. What are the coefficients of <M>{r`(x-1)^2`}</M> and <M>{r`(x-1)^3`}</M>?</>,
    answer: r`6,\ \ 4`, verify: "6, 4",
    solution: (
      <Solve
        idea={<>Every polynomial can be written in powers of <M>{r`x - 1`}</M> as well. The number in front of <M>{r`(x - 1)^n`}</M> is <M>{r`\tfrac{f^{(n)}(1)}{n!}`}</M>. Why the factorial? If you differentiate <M>{r`(x - 1)^3`}</M> three times, <M>{r`3 \cdot 2 \cdot 1`}</M> comes down, and the factorial takes it away again.</>}
        steps={[
          { do: <>The second derivative of <M>{r`x^4`}</M> is <M>{r`12x^2`}</M>. At 1, divided by <M>{r`2!`}</M>:</>, math: r`\frac{12}{2} = 6` },
          { do: <>The third derivative is <M>{r`24x`}</M>. At 1, divided by <M>{r`3!`}</M>:</>, math: r`\frac{24}{6} = 4` },
        ]}
        check={<>Without derivatives: put <M>{r`u = x - 1`}</M>, so <M>{r`x = 1 + u`}</M>. Then <M>{r`x^4 = (1 + u)^4 = 1 + 4u + 6u^2 + 4u^3 + u^4`}</M>. The numbers in front of <M>{r`u^2`}</M> and <M>{r`u^3`}</M> are 6 and 4, the row of Pascal’s triangle.</>}
      />
    ),
  },
  {
    id: "ta-b1", band: 2,
    statement: <>Find the 4th and the 8th derivative of <M>{r`\cos(x^2)`}</M> at 0.</>,
    answer: r`-12,\ \ 1680`, verify: "-12, 1680",
    solution: (
      <Solve
        idea={<>Differentiating <M>{r`\cos(x^2)`}</M> eight times by hand is awful. But the derivatives at 0 are hidden in the series: the number in front of <M>{r`x^n`}</M> is <M>{r`\tfrac{f^{(n)}(0)}{n!}`}</M>. So write the series by putting <M>{r`x^2`}</M> into the cosine series, and multiply by <M>{r`n!`}</M>.</>}
        steps={[
          { do: <>Put <M>{r`x^2`}</M> into <M>{r`\cos u = 1 - \tfrac{u^2}{2!} + \tfrac{u^4}{4!} - \cdots`}</M>.</>, math: r`\cos(x^2) = 1 - \frac{x^4}{2} + \frac{x^8}{24} - \cdots` },
          { do: <>The number in front of <M>{r`x^4`}</M> is <M>{r`-\tfrac12`}</M>. Multiply by <M>{r`4!`}</M>.</>, math: r`-\frac12 \cdot 24 = -12` },
          { do: <>The number in front of <M>{r`x^8`}</M> is <M>{r`\tfrac{1}{24}`}</M>. Multiply by <M>{r`8!`}</M>.</>, math: r`\frac{40320}{24} = 1680` },
        ]}
        check={<>There’s no <M>{r`x^2`}</M>, <M>{r`x^3`}</M>, <M>{r`x^5`}</M>, <M>{r`x^6`}</M> or <M>{r`x^7`}</M> in the series, so those derivatives are 0 at 0. That fits the graph: near 0, <M>{r`\cos(x^2)`}</M> is extremely flat. At <M>{r`x = 0.5`}</M> it’s <M>{r`0.9689`}</M>, and <M>{r`1 - \tfrac{0.0625}{2} = 0.9688`}</M>.</>}
      />
    ),
  },
  {
    id: "ta-b2", band: 2,
    statement: <>Find <M>{r`\displaystyle\sum_{n=0}^\infty\frac{n+1}{3^n}`}</M> and <M>{r`\displaystyle\sum_{n=1}^\infty\frac{n^2}{2^n}`}</M>.</>,
    answer: r`\tfrac94,\ \ 6`, verify: "9/4, 6",
    solution: (
      <Solve
        idea={<>Start from the geometric series <M>{r`\sum q^n = \tfrac{1}{1 - q}`}</M> and differentiate both sides in <M>{r`q`}</M>: that brings a factor <M>{r`n`}</M> down. So <M>{r`\sum (n + 1)q^n = \tfrac{1}{(1 - q)^2}`}</M>. Doing it once more gives sums with <M>{r`n^2`}</M>: <M>{r`\sum n^2q^n = \tfrac{q(1 + q)}{(1 - q)^3}`}</M>.</>}
        steps={[
          { do: <>The first has <M>{r`q = \tfrac13`}</M>.</>, math: r`\frac{1}{\left(1 - \frac13\right)^2} = 1 : \frac49 = \frac94` },
          { do: <>The second has <M>{r`q = \tfrac12`}</M>. The top:</>, math: r`\frac12 \cdot \frac32 = \frac34` },
          { do: <>The bottom is <M>{r`(1 - q)^3`}</M>.</>, math: r`\left(\frac12\right)^3 = \frac18` },
          { do: <>Divide the top by the bottom.</>, math: r`\frac34 : \frac18 = 6` },
        ]}
        check={<>The first by adding: <M>{r`1 + \tfrac23 + \tfrac39 + \tfrac{4}{27} + \tfrac{5}{81} = 2.21`}</M>, on its way to 2.25. The second has a meaning: flip a coin until heads, and take the average of the squared number of flips. That’s variance plus mean squared, <M>{r`2 + 2^2 = 6`}</M>.</>}
      />
    ),
  },
  {
    id: "ta-b3", band: 2,
    statement: <>Find <M>{r`\displaystyle\sum_{n=0}^\infty\frac{2^n}{n!}`}</M> and <M>{r`\displaystyle 1 - \frac13 + \frac15 - \frac17 + \cdots`}</M> to four decimal places.</>,
    answer: r`7.3891,\ \ 0.7854`, verify: "7.3891, 0.7854",
    solution: (
      <Solve
        idea={<>Don’t add. <strong>Recognise.</strong> Factorials below point to <M>{r`e^x`}</M>, <M>{r`\sin x`}</M> or <M>{r`\cos x`}</M>. Odd numbers below with changing signs point to <M>{r`\arctan x = x - \tfrac{x^3}{3} + \tfrac{x^5}{5} - \cdots`}</M>. Then ask which <M>{r`x`}</M> was put in.</>}
        steps={[
          { do: <><M>{r`\sum \tfrac{2^n}{n!}`}</M> is the series of <M>{r`e^x`}</M> with <M>{r`x = 2`}</M>.</>, math: r`e^2 \approx 7.3891` },
          { do: <><M>{r`1 - \tfrac13 + \tfrac15 - \cdots`}</M> is the series of <M>{r`\arctan x`}</M> with <M>{r`x = 1`}</M>.</>, math: r`\arctan 1 = \frac\pi4 \approx 0.7854`, why: <>Which angle has the tangent 1? That’s 45°, or <M>{r`\tfrac\pi4`}</M>.</> },
        ]}
        check={<>Add the first few of the first: <M>{r`1 + 2 + 2 + 1.3333 + 0.6667 + 0.2667 = 7.267`}</M>. The rest is small. The second comes in slowly: <M>{r`1 - 0.333 + 0.2 - 0.143 + 0.111 = 0.835`}</M>, and the sums keep jumping around 0.785.</>}
      />
    ),
  },
  {
    id: "ta-b4", band: 2, many: true,
    statement: <>Which series have a finite sum?</>,
    options: opts(<M>{r`\sum_{n \ge 1} \tfrac1{n^2}`}</M>, <M>{r`\sum_{n \ge 1} \tfrac1n`}</M>, <M>{r`\sum_{n \ge 1} \tfrac{(-1)^n}{n}`}</M>, <M>{r`\sum_{n \ge 1} \tfrac{n}{2^n}`}</M>),
    verify: "A, C, D",
    solution: (
      <Solve
        idea={<>For the sum to be finite, the terms must go to 0, but that alone isn’t enough. Three facts to use: <M>{r`\sum\tfrac{1}{n^p}`}</M> is finite only for <M>{r`p > 1`}</M>. If the signs <strong>alternate</strong> and the terms shrink to 0, the sum is finite. And an exponential below beats any power on top.</>}
        choices={[
          <>The sum of <M>{r`\tfrac{1}{n^p}`}</M> is finite exactly if <M>{r`p`}</M> is above 1. Here <M>{r`p = 2`}</M>, so it is.</>,
          <><M>{r`p = 1`}</M>, exactly on the border, and that’s not enough. Group the terms: <M>{r`\tfrac13 + \tfrac14 > \tfrac12`}</M>, the next four are more than <M>{r`\tfrac12`}</M> together, the next eight again. You collect halves for ever.</>,
          <>The signs alternate and <M>{r`\tfrac1n`}</M> shrinks to 0. Each step back is smaller than the step before, so the sums close in on a number.</>,
          <>From one term to the next you multiply by <M>{r`\tfrac{n + 1}{2n}`}</M>, and that comes close to <M>{r`\tfrac12`}</M>. So in the long run the terms shrink like those of a geometric series, and the sum is finite.</>,
        ]}
        right="A, C, D"
        check={<>Partial sums. B: after 1000 terms it’s 7.49, after a million 14.4, and still growing. C closes in on <M>{r`-\ln 2 = -0.693`}</M>. D: <M>{r`\tfrac12 + \tfrac24 + \tfrac38 + \tfrac{4}{16} + \tfrac{5}{32} = 1.78`}</M>, on its way to 2.</>}
      />
    ),
  },
  {
    id: "ta-b5", band: 2, many: true,
    statement: <>For which functions does the Taylor series around 0 give the right value at <M>{r`x = 2`}</M>?</>,
    options: opts(<M>{r`e^x`}</M>, <M>{r`\sin x`}</M>, <M>{r`\tfrac{1}{1 - x}`}</M>, <M>{r`\ln(1 + x)`}</M>),
    verify: "A, B",
    solution: (
      <Solve
        idea={<>A Taylor series around 0 works as far as the <strong>nearest trouble spot</strong> of the function. <M>{r`e^x`}</M> and <M>{r`\sin x`}</M> have none, so their series work everywhere. If the function blows up at a distance of 1 from 0, the series gives up there, on <strong>both</strong> sides.</>}
        choices={[
          <>Works everywhere, because <M>{r`n!`}</M> below beats every power <M>{r`2^n`}</M> on top.</>,
          <><M>{r`\sin x`}</M> has no trouble spot anywhere either. Its series also has <M>{r`n!`}</M> below, and that beats every power of 2 on top. So it gives the right value at 2.</>,
          <><M>{r`\tfrac{1}{1 - x}`}</M> blows up at 1. So its series is good only for <M>{r`x`}</M> between <M>{r`-1`}</M> and 1.</>,
          <><M>{r`\ln(1 + x)`}</M> runs to <M>{r`-\infty`}</M> at <M>{r`-1`}</M>. That’s also at distance 1.</>,
        ]}
        right="A, B"
        check={<>Put 2 into C: the series says <M>{r`1 + 2 + 4 + 8 + \cdots`}</M>, which explodes, while the function is <M>{r`\tfrac{1}{1 - 2} = -1`}</M>. And D: the terms <M>{r`\tfrac{2^n}{n}`}</M> are 2, 2, 2.67, 4, 6.4 and keep growing, so nothing can settle.</>}
      />
    ),
  },
  {
    id: "ta-b6", band: 2,
    statement: <>You add <M>{r`1 + 1 + \tfrac1{2!} + \tfrac1{3!} + \cdots`}</M> to get <M>e</M>. How many terms do you need, counting both 1s, for the error to be below 0.001?</>,
    answer: r`7`, verify: "7",
    solution: (
      <Solve
        idea={<>When you stop adding, the error is everything you’ve left out. For <M>{r`\sum\tfrac{1}{n!}`}</M> the terms fall so fast that the error is only a little more than the <strong>first term left out</strong>. So look for the first term that’s below 0.001, and check with some room.</>}
        steps={[
          { do: <>Write down how large the terms are.</>, why: <><RowTable cols="n 1/n!" rows="4 0.041667 | 5 0.008333 | 6 0.001389 | 7 0.000198" /></> },
          { do: <>If you stop after <M>{r`\tfrac{1}{5!}`}</M>, the first term left out is 0.0014. Too much.</> },
          { do: <>If you stop after <M>{r`\tfrac{1}{6!}`}</M>, the first one left out is 0.0002, and all the rest together is about 0.0002 as well.</>, math: r`0.0002 < 0.001` },
          { do: <>Count the terms from <M>{r`n = 0`}</M> to <M>{r`n = 6`}</M>.</>, math: r`7` },
        ]}
        check={<>The sum of the seven terms is <M>{r`1 + 1 + 0.5 + 0.166667 + 0.041667 + 0.008333 + 0.001389 = 2.718056`}</M>. The true <M>{r`e`}</M> is 2.718282, so the error is 0.00023. With six terms it’s 2.716667, off by 0.0016.</>}
      />
    ),
  },
  {
    id: "ta-b7", band: 2,
    statement: <>Estimate <M>{r`\displaystyle\int_0^1 e^{-x^2}dx`}</M> with the first four terms of the series, to four decimal places.</>,
    answer: r`0.7429`, verify: "0.7429",
    solution: (
      <Solve
        idea={<><M>{r`e^{-x^2}`}</M> has no antiderivative that you can write down. But its series is a polynomial, and polynomials are easy to integrate, term by term. Put <M>{r`-x^2`}</M> into the series of <M>{r`e^x`}</M>.</>}
        steps={[
          { do: <>Put <M>{r`-x^2`}</M> into the series of the exponential function.</>, math: r`e^{-x^2} \approx 1 - x^2 + \frac{x^4}{2} - \frac{x^6}{6}` },
          { do: <>Integrate each from 0 to 1. <M>{r`x^n`}</M> gives <M>{r`\tfrac{1}{n + 1}`}</M>.</>, math: r`1 - \frac13 + \frac{1}{2 \cdot 5} - \frac{1}{6 \cdot 7} = 1 - \frac13 + \frac{1}{10} - \frac{1}{42}` },
          { do: <>Work them out as decimals, and add.</>, math: r`1 - 0.33333 + 0.1 - 0.02381 = 0.74286 \approx 0.7429` },
        ]}
        check={<>The signs alternate and the terms shrink, so the error is smaller than the next term: <M>{r`\tfrac{1}{24 \cdot 9} = 0.0046`}</M>. The true value is 0.7468, and that’s 0.0039 away.</>}
      />
    ),
  },
  {
    id: "ta-b8", band: 2, many: true,
    statement: <>Near 0, <M>{r`f(x) = a_0 + a_1x + a_2x^2 + a_3x^3 + \cdots`}</M>. Which are true?</>,
    options: opts(<M>{r`f(0) = a_0`}</M>, <M>{r`f''(0) = 2a_2`}</M>, <>If <M>f</M> is even, then <M>{r`a_1 = a_3 = a_5 = \cdots = 0`}</M>.</>, <M>{r`f'''(0) = 3a_3`}</M>),
    verify: "A, B, C",
    solution: (
      <Solve
        idea={<>The number in front of <M>{r`x^n`}</M> and the <M>{r`n`}</M>th derivative at 0 are linked: <M>{r`f^{(n)}(0) = n! \cdot a_n`}</M>. You see it by differentiating: the constant and all lower powers disappear, the higher powers still contain an <M>{r`x`}</M> and are 0 at 0, and <M>{r`x^n`}</M> itself leaves <M>{r`n \cdot (n - 1) \cdots 1`}</M>.</>}
        choices={[
          <>Put in <M>{r`x = 0`}</M>. Every term with an <M>{r`x`}</M> disappears, and only the constant <M>{r`a_0`}</M> is left.</>,
          <>Differentiate twice, and <M>{r`a_2x^2`}</M> becomes <M>{r`2a_2`}</M>. The terms before it are gone, and all later ones still have an <M>{r`x`}</M>, so they’re 0 at 0. That leaves <M>{r`f''(0) = 2a_2`}</M>.</>,
          <>An even function stays the same when you replace <M>{r`x`}</M> by <M>{r`-x`}</M>. The odd powers would turn their sign, so they can’t be there.</>,
          <>It’s <M>{r`3! \cdot a_3 = 6a_3`}</M>. Differentiating <M>{r`x^3`}</M> three times gives <M>{r`3 \cdot 2 \cdot 1 = 6`}</M>, not 3.</>,
        ]}
        right="A, B, C"
        check={<>Try <M>{r`f(x) = 5 + x^2 + x^3`}</M>. <M>{r`f(0) = 5`}</M>. <M>{r`f''(x) = 2 + 6x`}</M> is 2 at 0, and <M>{r`2a_2 = 2`}</M>. <M>{r`f'''(x) = 6`}</M>, and <M>{r`6a_3 = 6`}</M>.</>}
      />
    ),
  },
  {
    id: "ta-c1", band: 3,
    statement: <>Find <M>{r`\displaystyle\lim_{x \to 0}\left(\frac{1}{\sin^2x} - \frac{1}{x^2}\right)`}</M>.</>,
    hints: [<span key="1">Put it over one fraction line. How high a power is on the bottom?</span>, <span key="2"><M>{r`\sin^2x = x^2 - \tfrac{x^4}3 + \cdots`}</M></span>],
    answer: r`\tfrac13`, verify: "1/3",
    technique: "one fraction, then expand to the power of the bottom",
    solution: (
      <Solve
        idea={<>Both terms run to infinity, and you want their difference. Put them over one fraction line first. Then replace the sine by its series and keep only as many terms as you need. The top turns out to be of size <M>{r`x^4`}</M>, so go that far.</>}
        steps={[
          { do: <>Put both on one fraction line.</>, math: r`\frac{x^2 - \sin^2 x}{x^2\sin^2 x}` },
          { do: <>Square the series of the sine, <M>{r`x - \tfrac{x^3}{6} + \cdots`}</M>. The first two terms are <M>{r`x^2`}</M> and <M>{r`-2 \cdot x \cdot \tfrac{x^3}{6}`}</M>.</>, math: r`\sin^2 x = x^2 - \frac{x^4}{3} + \cdots` },
          { do: <>The top is then <M>{r`\tfrac{x^4}{3}`}</M> plus smaller terms. The bottom is <M>{r`x^2 \cdot x^2 = x^4`}</M> plus smaller terms.</>, math: r`\frac{\frac{x^4}{3}}{x^4} \to \frac13` },
        ]}
        check={<>Put in <M>{r`x = 0.1`}</M>: <M>{r`\sin 0.1 = 0.0998334`}</M>, squared 0.00996671. So <M>{r`\tfrac{1}{0.00996671} - 100 = 100.3340 - 100 = 0.334`}</M>. Close to a third.</>}
      />
    ),
  },
  {
    id: "ta-c2", band: 3,
    statement: <>Find <M>{r`\displaystyle\sum_{n=1}^\infty\frac{1}{n\,2^n}`}</M> to four decimal places.</>,
    hints: [<span key="1">It isn&rsquo;t geometric, because of the <M>n</M> below. What puts an <M>n</M> below?</span>, <span key="2">Integrate <M>{r`1 + x + x^2 + \cdots`}</M> term by term.</span>],
    answer: r`0.6931`, verify: "0.6931",
    technique: "see it as a known series at a particular x",
    solution: (
      <Solve
        idea={<>The terms look like <M>{r`\tfrac{x^n}{n}`}</M> with <M>{r`x = \tfrac12`}</M>. Where does an <M>{r`n`}</M> below come from? From <strong>integrating</strong> <M>{r`x^{n - 1}`}</M>. So integrate the geometric series term by term, and you get a function whose series has exactly these terms.</>}
        steps={[
          { do: <>Start with the geometric series.</>, math: r`1 + t + t^2 + t^3 + \cdots = \frac{1}{1 - t}` },
          { do: <>Integrate both sides from 0 to <M>{r`x`}</M>.</>, math: r`x + \frac{x^2}{2} + \frac{x^3}{3} + \cdots = -\ln(1 - x)` },
          { do: <>Put in <M>{r`x = \tfrac12`}</M>. The left side is the sum we want.</>, math: r`-\ln\frac12 = \ln 2 \approx 0.6931` },
        ]}
        check={<>Add the first few terms: <M>{r`0.5 + 0.125 + 0.041667 + 0.015625 + 0.00625 = 0.68854`}</M>. The next ones are 0.0026, 0.0011 and so on, so 0.6931 is right.</>}
      />
    ),
  },
  {
    id: "ta-c3", band: 3,
    statement: <>A ball falls from 10 metres and bounces back to <M>{r`\tfrac35`}</M> of its height every time. How far does it travel in all, up and down?</>,
    hints: [<span key="1">Every bounce goes up and comes down the same way. Only the first fall is single.</span>, <span key="2">Two geometric series, or one with a correction.</span>],
    answer: r`40`, verify: "40",
    technique: "one geometric series, with the first fall kept apart",
    solution: (
      <Solve
        idea={<>Write down the distance piece by piece: the first fall counts once, but every bounce counts <strong>twice</strong>, up and down again. The bounces form a geometric series with <M>{r`q = \tfrac35`}</M>.</>}
        steps={[
          { do: <>First the ball simply falls.</>, math: r`10` },
          { do: <>The heights of the bounces are <M>{r`6`}</M>, <M>{r`3.6`}</M>, <M>{r`2.16`}</M> and so on. Their sum:</>, math: r`\frac{6}{1 - \frac35} = \frac{6}{0.4} = 15` },
          { do: <>Each is walked up and down.</>, math: r`2 \cdot 15 = 30` },
          { do: <>Add the first fall and all the bounces.</>, math: r`10 + 30 = 40` },
        ]}
        check={<>Another way: let <M>{r`D`}</M> be the distance from a height of 10. After the first fall and the first bounce up (<M>{r`10 + 6`}</M>), the ball is at height 6, and from there it’s the same story, only <M>{r`\tfrac35`}</M> as large. So <M>{r`D = 16 + 0.6D`}</M>, <M>{r`0.4D = 16`}</M>, and <M>{r`D = 40`}</M>.</>}
      />
    ),
  },
  {
    id: "ta-c4", band: 3,
    statement: <>Find the 100th derivative of <M>{r`x^2e^x`}</M> at 0.</>,
    hints: [<span key="1">Don&rsquo;t differentiate even once.</span>, <span key="2">Which term of <M>{r`e^x`}</M> becomes <M>{r`x^{100}`}</M> after multiplying by <M>{r`x^2`}</M>?</span>],
    answer: r`9900`, verify: "9900",
    technique: "coefficient times factorial",
    solution: (
      <Solve
        idea={<>Nobody differentiates a hundred times. The 100th derivative at 0 is <M>{r`100!`}</M> times the number in front of <M>{r`x^{100}`}</M> in the series. So find that number. Multiplying the series of <M>{r`e^x`}</M> by <M>{r`x^2`}</M> just moves every power up by two.</>}
        steps={[
          { do: <>Take the series of <M>{r`e^x`}</M>, and multiply every term by <M>{r`x^2`}</M>.</>, math: r`x^2e^x = x^2\left(1 + x + \frac{x^2}{2!} + \cdots\right) = \sum_{n} \frac{x^{n + 2}}{n!}` },
          { do: <>For <M>{r`x^{100}`}</M> you need <M>{r`n + 2 = 100`}</M>, so <M>{r`n = 98`}</M>.</>, math: r`a_{100} = \frac{1}{98!}` },
          { do: <>Multiply by <M>{r`100!`}</M>. Nearly everything cancels.</>, math: r`\frac{100!}{98!} = 100 \cdot 99 = 9900` },
        ]}
        check={<>Try the same recipe with a small number: the second derivative at 0 should be <M>{r`\tfrac{2!}{0!} = 2`}</M>. Directly: <M>{r`(x^2e^x)'' = (2 + 4x + x^2)e^x`}</M>, which is 2 at 0.</>}
      />
    ),
  },
];
