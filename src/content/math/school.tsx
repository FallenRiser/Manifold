import { Solve } from "@/components/Solve";
import { M } from "@/components/Math";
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
      <Solve
        idea={<>The sign <M>{r`\sum`}</M> means “add up”. Below it stands where the counter <M>{r`i`}</M> starts, above it where it stops. For each value of <M>{r`i`}</M> you put that number into the expression, and then you add all the results.</>}
        steps={[
          { do: <>Put in <M>{r`i = 1, 2, 3, 4, 5`}</M>, one after the other.</>, math: r`\begin{gathered}2 \cdot 1 + 1 = 3\\ 2 \cdot 2 + 1 = 5\\ 2 \cdot 3 + 1 = 7\\ 2 \cdot 4 + 1 = 9\\ 2 \cdot 5 + 1 = 11\end{gathered}` },
          { do: <>Add the five results.</>, math: r`3 + 5 + 7 + 9 + 11 = 35` },
        ]}
        check={<>Split the sum into two easier ones. The part <M>{r`2i`}</M> gives <M>{r`2(1 + 2 + 3 + 4 + 5) = 2 \cdot 15 = 30`}</M>. The part <M>{r`+1`}</M> is added five times, once for each <M>{r`i`}</M>, so it gives 5. Together <M>{r`30 + 5 = 35`}</M>.</>}
      />
    ),
  },
  {
    id: "sc-a2", band: 1,
    statement: <>Find <M>{r`2^{-3}`}</M>, <M>{r`16^{3/4}`}</M> and <M>{r`9^{-1/2}`}</M>.</>,
    answer: r`\tfrac18,\ \ 8,\ \ \tfrac13`, verify: "1/8, 8, 1/3",
    solution: (
      <Solve
        idea={<>Three rules for exponents. A <strong>minus</strong> turns the number over: <M>{r`a^{-n} = \tfrac{1}{a^n}`}</M>. A <strong>fraction</strong> is a root: <M>{r`a^{1/n}`}</M> is the <M>{r`n`}</M>th root of <M>{r`a`}</M>. And with <M>{r`a^{m/n}`}</M> you do both, root first and power after, because then the numbers stay small.</>}
        steps={[
          { do: <><M>{r`2^{-3}`}</M> has a minus, so turn <M>{r`2^3`}</M> over.</>, math: r`2^{-3} = \frac{1}{2^3} = \frac{1}{2 \cdot 2 \cdot 2} = \frac18` },
          { do: <><M>{r`16^{3/4}`}</M> has a 4 below, so take the fourth root: which number times itself four times is 16? That’s 2. Then the 3 on top: take the third power.</>, math: r`16^{3/4} = \left(\sqrt[4]{16}\right)^3 = 2^3 = 8` },
          { do: <><M>{r`9^{-1/2}`}</M> has both. The <M>{r`\tfrac12`}</M> is a square root, and the minus turns the result over.</>, math: r`9^{-1/2} = \frac{1}{\sqrt 9} = \frac13` },
        ]}
        check={<>Undo each one. <M>{r`\tfrac18 \cdot 2^3 = 1`}</M>, as it should be, since <M>{r`2^{-3} \cdot 2^3 = 2^0 = 1`}</M>. <M>{r`8^4 = 4096`}</M> and <M>{r`16^3 = 4096`}</M>. And <M>{r`\tfrac13 \cdot \sqrt 9 = 1`}</M>. Notice that no result is negative: a minus in the exponent only turns a number over.</>}
      />
    ),
  },
  {
    id: "sc-a3", band: 1,
    statement: <>Find <M>{r`\log_2 32`}</M>, <M>{r`\ln e^3`}</M> and <M>{r`\log_{10} 0.01`}</M>.</>,
    answer: r`5,\ \ 3,\ \ -2`, verify: "5, 3, -2",
    solution: (
      <Solve
        idea={<>A logarithm asks a question about powers. <M>{r`\log_2 32`}</M> means: “2 to <strong>which power</strong> is 32?” The small number is the base. <M>{r`\ln`}</M> is the logarithm with the base <M>{r`e = 2.718\ldots`}</M>. So don’t calculate, write each one as a power and read off the exponent.</>}
        steps={[
          { do: <>For <M>{r`\log_2 32`}</M>, multiply 2s until you reach 32: 2, 4, 8, 16, 32. That’s five of them.</>, math: r`2^5 = 32 \quad\Rightarrow\quad \log_2 32 = 5` },
          { do: <>For <M>{r`\ln e^3`}</M> the base is <M>{r`e`}</M>, and the number is already written as a power of <M>{r`e`}</M>.</>, math: r`e^3 = e^3 \quad\Rightarrow\quad \ln e^3 = 3` },
          { do: <>For <M>{r`\log_{10} 0.01`}</M>, write 0.01 as a fraction, and then as a power of 10.</>, math: r`0.01 = \frac{1}{100} = \frac{1}{10^2} = 10^{-2} \quad\Rightarrow\quad \log_{10} 0.01 = -2` },
        ]}
        check={<>Look at the signs. <M>{r`\log 1`}</M> is 0 in every base, because any number to the power 0 is 1. So numbers above 1 have a positive logarithm and numbers below 1 a negative one. 32 and <M>{r`e^3`}</M> are above 1, and 0.01 is below.</>}
      />
    ),
  },
  {
    id: "sc-a4", band: 1, many: true,
    statement: <>Which of these hold for all positive numbers <M>a</M> and <M>b</M>?</>,
    options: opts(<M>{r`\sqrt{ab} = \sqrt a\,\sqrt b`}</M>, <M>{r`\sqrt{a + b} = \sqrt a + \sqrt b`}</M>, <M>{r`\ln(ab) = \ln a + \ln b`}</M>, <M>{r`(a + b)^2 = a^2 + b^2`}</M>),
    verify: "A, C",
    solution: (
      <Solve
        idea={<>Roots and squares go through <strong>products</strong>, not through sums. Logarithms turn products <strong>into</strong> sums. If you aren’t sure about a rule, put in two easy numbers and work out both sides. One pair that doesn’t fit is enough to throw the rule away.</>}
        steps={[
          { do: <>Take <M>{r`a = 9`}</M> and <M>{r`b = 16`}</M>, because their roots are easy, and test the two rules with <M>{r`a + b`}</M>.</>, math: r`\sqrt{9 + 16} = \sqrt{25} = 5, \qquad \sqrt 9 + \sqrt{16} = 3 + 4 = 7` },
          { do: <>Now test the claim about the square with the same two numbers.</>, math: r`(9 + 16)^2 = 25^2 = 625, \qquad 9^2 + 16^2 = 81 + 256 = 337` },
        ]}
        choices={[
          <>Square the right side: <M>{r`(\sqrt a\,\sqrt b)^2 = a \cdot b`}</M>. So it’s the positive number whose square is <M>{r`ab`}</M>, and that’s what <M>{r`\sqrt{ab}`}</M> means. With 9 and 16: <M>{r`\sqrt{144} = 12 = 3 \cdot 4`}</M>.</>,
          <>The test gives 5 on the left and 7 on the right. So it isn’t a rule.</>,
          <>Write <M>{r`a = e^p`}</M> and <M>{r`b = e^q`}</M>. Then <M>{r`ab = e^p e^q = e^{p + q}`}</M>, because you add exponents when you multiply. The exponent of <M>{r`ab`}</M> is <M>{r`p + q`}</M>, and that’s <M>{r`\ln a + \ln b`}</M>.</>,
          <>The test gives 625 and 337. What’s missing is <M>{r`2ab = 2 \cdot 9 \cdot 16 = 288`}</M>, and <M>{r`337 + 288 = 625`}</M>. The true rule is <M>{r`(a + b)^2 = a^2 + 2ab + b^2`}</M>.</>,
        ]}
        right="A, C"
        check={<>One example can kill a rule, but it can’t prove one. That’s why A and C have a reason that works for all numbers, while for B and D one pair was enough.</>}
      />
    ),
  },
  {
    id: "sc-a5", band: 1,
    statement: <>150° is how many times <M>π</M> in radians? What is <M>{r`\sin 150°`}</M>, and what is <M>{r`\cos 150°`}</M> to four decimal places?</>,
    answer: r`\tfrac56,\ \ \tfrac12,\ \ -0.8660`, verify: "5/6, 1/2, -0.8660",
    solution: (
      <Solve
        idea={<>Angles have two units. Half a turn is 180° or <M>{r`\pi`}</M> radians. To change degrees into radians, ask what part of half a turn it is. For the sine and cosine, think of a point that runs round a circle with radius 1: the cosine is how far right it is, the sine how high it is. Left of the middle the cosine is negative.</>}
        steps={[
          { do: <>Turn 150° into radians: what part of 180° is it?</>, math: r`\frac{150}{180} = \frac56 \quad\Rightarrow\quad 150° = \frac56 \pi` },
          { do: <>Find an angle you know. 150° is 30° short of half a turn, so the point is a mirror image of the point at 30°: equally high, and on the other side.</>, math: r`\sin 150° = \sin 30° = \frac12` },
          { do: <>The distance to the side is the same as at 30°, but to the left, so it gets a minus.</>, math: r`\cos 150° = -\cos 30° = -\frac{\sqrt 3}{2} \approx -0.8660` },
        ]}
        check={<>The point is at distance 1 from the middle, so <M>{r`\sin^2 + \cos^2`}</M> must be 1. Here <M>{r`\left(\tfrac12\right)^2 = \tfrac14`}</M> and <M>{r`\left(\tfrac{\sqrt3}{2}\right)^2 = \tfrac34`}</M>, and <M>{r`\tfrac14 + \tfrac34 = 1`}</M>.</>}
      />
    ),
  },
  {
    id: "sc-a6", band: 1,
    statement: <><M>A</M> is <M>{r`\{2, 4, 6, 8\}`}</M>, and <M>B</M> is the set of all whole numbers <M>x</M> with <M>{r`1 \le x < 6`}</M>. How many elements has <M>{r`A \cap B`}</M>, and how many has <M>{r`A \cup B`}</M>?</>,
    answer: r`2,\ \ 7`, verify: "2, 7",
    solution: (
      <Solve
        idea={<><M>{r`A \cap B`}</M> (say “and”) holds what is in both sets. <M>{r`A \cup B`}</M> (say “or”) holds what is in at least one of them, and everything counts only once. Watch the signs in <M>{r`1 \le x < 6`}</M>: the first one lets 1 in, the second keeps 6 out.</>}
        steps={[
          { do: <><M>{r`B`}</M> holds the whole numbers from 1 up to, but not including, 6. Write it as a list.</>, math: r`B = \{1, 2, 3, 4, 5\}` },
          { do: <>For “and”, go through <M>{r`A = \{2, 4, 6, 8\}`}</M> and keep what is in <M>{r`B`}</M> too. 2 is, 4 is, 6 isn’t and 8 isn’t.</>, math: r`A \cap B = \{2, 4\}, \quad \text{so 2 elements}` },
          { do: <>For “or”, start with <M>{r`B`}</M> and add what <M>{r`A`}</M> has on top: 6 and 8.</>, math: r`A \cup B = \{1, 2, 3, 4, 5, 6, 8\}, \quad \text{so 7 elements}` },
        ]}
        check={<>Count without the lists. <M>{r`A`}</M> has 4 elements and <M>{r`B`}</M> has 5, which makes 9. But 2 and 4 were counted twice, once in each set, so take 2 away: <M>{r`4 + 5 - 2 = 7`}</M>.</>}
      />
    ),
  },
  {
    id: "sc-b1", band: 2,
    statement: <>Work out <M>{r`\displaystyle\sum_{i=1}^{10}(i^2 - i)`}</M>.</>,
    answer: r`330`, verify: "330",
    solution: (
      <Solve
        idea={<>A sum of differences can be taken apart: first add up all the <M>{r`i^2`}</M>, then all the <M>{r`i`}</M>, and subtract. For both there are formulas, so you needn’t write out ten terms.</>}
        steps={[
          { do: <>A sum of differences may be split into two sums.</>, math: r`\sum_{i=1}^{10}(i^2 - i) = \sum_{i=1}^{10} i^2 - \sum_{i=1}^{10} i` },
          { do: <>The sum of the first <M>{r`n`}</M> squares is <M>{r`\tfrac{n(n + 1)(2n + 1)}{6}`}</M>. Put in <M>{r`n = 10`}</M>.</>, math: r`\frac{10 \cdot 11 \cdot 21}{6} = \frac{2310}{6} = 385` },
          { do: <>The sum of the first <M>{r`n`}</M> numbers is <M>{r`\tfrac{n(n + 1)}{2}`}</M>. Put in <M>{r`n = 10`}</M>.</>, math: r`\frac{10 \cdot 11}{2} = 55` },
          { do: <>Subtract.</>, math: r`385 - 55 = 330` },
        ]}
        check={<>Write the terms out after all. <M>{r`i^2 - i`}</M> is <M>{r`i(i - 1)`}</M>, so they are 0, 2, 6, 12, 20, 30, 42, 56, 72 and 90. In pairs from both ends: <M>{r`0 + 90 = 90`}</M>, <M>{r`2 + 72 = 74`}</M>, <M>{r`6 + 56 = 62`}</M>, <M>{r`12 + 42 = 54`}</M> and <M>{r`20 + 30 = 50`}</M>. Together <M>{r`90 + 74 + 62 + 54 + 50 = 330`}</M>.</>}
      />
    ),
  },
  {
    id: "sc-b2", band: 2,
    statement: <>Solve <M>{r`x^2 - 7x + 10 = 0`}</M>, the smaller solution first. Then find the sum of the squares of the two solutions of <M>{r`x^2 - 5x + 3 = 0`}</M>.</>,
    answer: r`2,\ \ 5,\ \ 19`, verify: "2, 5, 19",
    solution: (
      <Solve
        idea={<>If <M>{r`p`}</M> and <M>{r`q`}</M> solve <M>{r`x^2 - sx + m = 0`}</M>, then the equation is the same as <M>{r`(x - p)(x - q) = 0`}</M>. Multiply that out: <M>{r`x^2 - (p + q)x + pq = 0`}</M>. So the sum of the solutions is the middle number with its sign turned, and the product is the last number. Often that’s all you need, and you never have to find the solutions.</>}
        steps={[
          { do: <>For <M>{r`x^2 - 7x + 10 = 0`}</M>, look for two numbers with sum 7 and product 10. The pairs with product 10 are <M>{r`1 \cdot 10`}</M> and <M>{r`2 \cdot 5`}</M>, and <M>{r`2 + 5 = 7`}</M>.</>, math: r`x = 2 \quad \text{or} \quad x = 5` },
          { do: <>For <M>{r`x^2 - 5x + 3 = 0`}</M>, read off the sum and the product. The solutions themselves are ugly, and nobody asked for them.</>, math: r`p + q = 5, \qquad pq = 3` },
          { do: <>We want <M>{r`p^2 + q^2`}</M>. Start from the square of the sum, which contains it.</>, math: r`(p + q)^2 = p^2 + 2pq + q^2 \quad\Rightarrow\quad p^2 + q^2 = (p + q)^2 - 2pq` },
          { do: <>Put in the sum 5 and the product 3.</>, math: r`p^2 + q^2 = 5^2 - 2 \cdot 3 = 25 - 6 = 19` },
        ]}
        check={<>Find the solutions with the formula anyway: <M>{r`\tfrac{5 \pm \sqrt{25 - 12}}{2}`}</M>, about 4.303 and 0.697. Their squares are about 18.51 and 0.49, which adds up to 19.00. For the first equation, <M>{r`2^2 - 7 \cdot 2 + 10 = 0`}</M> and <M>{r`5^2 - 7 \cdot 5 + 10 = 0`}</M>.</>}
      />
    ),
  },
  {
    id: "sc-b3", band: 2,
    statement: <>How many digits does <M>{r`2^{100}`}</M> have? (<M>{r`\log_{10} 2 = 0.30103`}</M>)</>,
    answer: r`31`, verify: "31",
    solution: (
      <Solve
        idea={<>The number of digits tells you between which powers of 10 a number lies. Everything from <M>{r`10^3 = 1000`}</M> up to just below <M>{r`10^4`}</M> has 4 digits, one more than the exponent. The logarithm with base 10 gives that exponent. And it turns the power 100 into a plain factor, which is why you can handle a number as large as <M>{r`2^{100}`}</M>.</>}
        steps={[
          { do: <>Take the logarithm. An exponent comes down in front: <M>{r`\log(a^n) = n \log a`}</M>.</>, math: r`\log_{10} 2^{100} = 100 \cdot \log_{10} 2 = 100 \cdot 0.30103 = 30.103` },
          { do: <>Read that as a power of 10.</>, math: r`2^{100} = 10^{30.103}, \qquad 10^{30} < 2^{100} < 10^{31}` },
          { do: <><M>{r`10^{30}`}</M> is a 1 with 30 zeros, so it has 31 digits. All numbers from there up to just below <M>{r`10^{31}`}</M> have 31 digits as well.</>, math: r`\text{digits} = 30 + 1 = 31` },
        ]}
        check={<>Try the recipe on a number you know. <M>{r`2^{10} = 1024`}</M> has 4 digits, and <M>{r`10 \cdot 0.30103 = 3.0103`}</M> leads to <M>{r`3 + 1 = 4`}</M>. A rough count fits too: <M>{r`2^{100} = 1024^{10}`}</M> is a little more than <M>{r`1000^{10} = 10^{30}`}</M>.</>}
      />
    ),
  },
  {
    id: "sc-b4", band: 2,
    statement: <>The numbers <M>{r`x_1, \dots, x_4`}</M> are 3, 5, 7 and 9, and <M>{r`\bar x`}</M> is their average. Find <M>{r`\sum (x_i - \bar x)`}</M> and <M>{r`\sum (x_i - \bar x)^2`}</M>.</>,
    answer: r`0,\ \ 20`, verify: "0, 20",
    solution: (
      <Solve
        idea={<><M>{r`\bar x`}</M> (say “x bar”) is the average. <M>{r`x_i - \bar x`}</M> is how far number <M>{r`i`}</M> lies from it, with a minus if it’s below. The first sum adds these distances, the second adds their squares. Squaring gets rid of the signs, so the second one measures how spread out the numbers are.</>}
        steps={[
          { do: <>Find the average: add the four numbers and divide by 4.</>, math: r`\bar x = \frac{3 + 5 + 7 + 9}{4} = \frac{24}{4} = 6` },
          { do: <>Subtract it from each number.</>, math: r`3 - 6 = -3, \qquad 5 - 6 = -1, \qquad 7 - 6 = 1, \qquad 9 - 6 = 3` },
          { do: <>Add the four distances. The pluses and minuses cancel, and that’s always so around the average.</>, math: r`-3 - 1 + 1 + 3 = 0` },
          { do: <>Square each distance first, and add after that.</>, math: r`(-3)^2 + (-1)^2 + 1^2 + 3^2 = 9 + 1 + 1 + 9 = 20` },
        ]}
        check={<>The first sum is always 0, for any numbers, because <M>{r`\sum(x_i - \bar x) = \sum x_i - n\bar x`}</M>, and <M>{r`n\bar x`}</M> is just the sum again. For the second there’s a short route: <M>{r`\sum x_i^2 - n\bar x^2 = (9 + 25 + 49 + 81) - 4 \cdot 36 = 164 - 144 = 20`}</M>.</>}
      />
    ),
  },
  {
    id: "sc-b5", band: 2, many: true,
    statement: <>All sums run from 1 to <M>n</M>. Which hold for any numbers <M>{r`a_i`}</M>, <M>{r`b_i`}</M> and <M>c</M>?</>,
    options: opts(<M>{r`\sum(a_i + b_i) = \sum a_i + \sum b_i`}</M>, <M>{r`\sum a_ib_i = \sum a_i \cdot \sum b_i`}</M>, <M>{r`\sum c\,a_i = c\sum a_i`}</M>, <M>{r`\sum c = c`}</M>),
    verify: "A, C",
    solution: (
      <Solve
        idea={<>A sum sign is only a short way to write a long addition. So a rule for sums is true if it’s true for the long version. Write each one out for <M>{r`n = 2`}</M> and look which laws of ordinary addition it uses: you may add in any order, and you may take out a common factor.</>}
        choices={[
          <>For <M>{r`n = 2`}</M> the left side is <M>{r`(a_1 + b_1) + (a_2 + b_2)`}</M>, and the right side is <M>{r`(a_1 + a_2) + (b_1 + b_2)`}</M>. The same four numbers in another order.</>,
          <>The left side is <M>{r`a_1b_1 + a_2b_2`}</M>. The right side is <M>{r`(a_1 + a_2)(b_1 + b_2)`}</M>, and that has <M>{r`a_1b_2`}</M> and <M>{r`a_2b_1`}</M> on top. With all four numbers equal to 1 you get 2 on the left and 4 on the right.</>,
          <>The left side is <M>{r`ca_1 + ca_2`}</M>, the right side is <M>{r`c(a_1 + a_2)`}</M>. That’s taking out a common factor.</>,
          <>There’s no <M>{r`i`}</M> in it, so each step adds <M>{r`c`}</M> once more: <M>{r`c + c = 2c`}</M> for <M>{r`n = 2`}</M>. In general <M>{r`\sum c = nc`}</M>.</>,
        ]}
        right="A, C"
        check={<>Put numbers in for <M>{r`n = 3`}</M>: <M>{r`a = (1, 2, 3)`}</M>, <M>{r`b = (4, 5, 6)`}</M>, <M>{r`c = 2`}</M>. A: <M>{r`5 + 7 + 9 = 21`}</M> and <M>{r`6 + 15 = 21`}</M>. B: <M>{r`4 + 10 + 18 = 32`}</M>, but <M>{r`6 \cdot 15 = 90`}</M>. C: <M>{r`2 + 4 + 6 = 12`}</M> and <M>{r`2 \cdot 6 = 12`}</M>. D: <M>{r`2 + 2 + 2 = 6`}</M>, not 2.</>}
      />
    ),
  },
  {
    id: "sc-b6", band: 2,
    statement: <>For which <M>x</M> is <M>{r`3x^2 + 12x + 7`}</M> smallest, and how small is it? Don&rsquo;t use a derivative.</>,
    answer: r`-2,\ \ -5`, verify: "-2, -5",
    solution: (
      <Solve
        idea={<>A square is never negative, and it’s 0 only when its bracket is 0. So if you can write the expression as “a number times a square, plus a constant”, you can read off the lowest point. Rewriting it like that is called <strong>completing the square</strong>.</>}
        steps={[
          { do: <>Take the 3 out of the two terms with <M>{r`x`}</M>.</>, math: r`3x^2 + 12x + 7 = 3(x^2 + 4x) + 7` },
          { do: <>Make <M>{r`x^2 + 4x`}</M> into a square. Half of 4 is 2, and <M>{r`(x + 2)^2 = x^2 + 4x + 4`}</M>. That’s 4 too much, so take it away again.</>, math: r`x^2 + 4x = (x + 2)^2 - 4` },
          { do: <>Put that in and multiply out only the <M>{r`-4`}</M>.</>, math: r`3\big((x + 2)^2 - 4\big) + 7 = 3(x + 2)^2 - 12 + 7 = 3(x + 2)^2 - 5` },
          { do: <>The square is 0 for <M>{r`x = -2`}</M>, and positive everywhere else. So the smallest value is there.</>, math: r`x = -2, \qquad \text{value } 3 \cdot 0 - 5 = -5` },
        ]}
        check={<>Put <M>{r`x = -2`}</M> into the original: <M>{r`3 \cdot 4 - 24 + 7 = -5`}</M>. And look one step to each side: at <M>{r`-1`}</M> it’s <M>{r`3 - 12 + 7 = -2`}</M>, and at <M>{r`-3`}</M> it’s <M>{r`27 - 36 + 7 = -2`}</M>. Equal on both sides and higher, so the lowest point is right in the middle.</>}
      />
    ),
  },
  {
    id: "sc-b7", band: 2,
    statement: <><M>{r`\sin x = \tfrac35`}</M>, and <M>x</M> lies between 90° and 180°. Find <M>{r`\cos x`}</M> and <M>{r`\sin 2x`}</M>.</>,
    answer: r`-\tfrac45,\ \ -\tfrac{24}{25}`, verify: "-4/5, -24/25",
    solution: (
      <Solve
        idea={<>Sine and cosine are the height and the sideways position of a point on a circle with radius 1. So <M>{r`\sin^2 x + \cos^2 x = 1`}</M>, and one of them gives you the size of the other. It doesn’t give the sign. For that you need to know where the point is: between 90° and 180° it’s left of the middle, so the cosine is negative.</>}
        steps={[
          { do: <>Put <M>{r`\sin x = \tfrac35`}</M> into <M>{r`\sin^2 x + \cos^2 x = 1`}</M>.</>, math: r`\cos^2 x = 1 - \frac{9}{25} = \frac{16}{25}` },
          { do: <>Take the root. There are two candidates, and the angle picks the negative one.</>, math: r`\cos x = -\frac45` },
          { do: <>For the double angle use <M>{r`\sin 2x = 2 \sin x \cos x`}</M>.</>, math: r`\sin 2x = 2 \cdot \frac35 \cdot \left(-\frac45\right) = -\frac{24}{25}` },
        ]}
        check={<>Find the angle roughly. The angle with sine 0.6 in the first quarter is about 36.9°, so here <M>{r`x`}</M> is about <M>{r`180° - 36.9° = 143.1°`}</M>. Twice that is 286.2°, which is in the lower half of the circle, so its sine is negative. Its size: <M>{r`\tfrac{24}{25} = 0.96`}</M>, and <M>{r`\sin 286.2° \approx -0.96`}</M>.</>}
      />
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
      <Solve
        idea={<>Adding 99 numbers one by one would take ages. Look for groups that all give the same. Here a plus is always followed by a minus that’s one larger, so each pair gives <M>{r`-1`}</M>. Then only two questions are left: how many pairs are there, and what’s left over at the end?</>}
        steps={[
          { do: <>Put the numbers into pairs from the front.</>, math: r`(1 - 2) + (3 - 4) + (5 - 6) + \cdots + (97 - 98) + 99` },
          { do: <>Each pair gives <M>{r`-1`}</M>. The second numbers are 2, 4, 6, up to 98, so there are <M>{r`98 : 2 = 49`}</M> pairs.</>, math: r`49 \cdot (-1) = -49` },
          { do: <>The 99 has no partner. Add it.</>, math: r`-49 + 99 = 50` },
        ]}
        check={<>Stop early and look for a pattern. Up to 3 you get <M>{r`1 - 2 + 3 = 2`}</M>. Up to 5 it’s 3, up to 7 it’s 4. So up to an odd number <M>{r`n`}</M> it’s <M>{r`\tfrac{n + 1}{2}`}</M>, and for 99 that’s 50.</>}
      />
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
      <Solve
        idea={<>Roots in the bottom of a fraction can be moved away with a trick. <M>{r`(p + q)(p - q) = p^2 - q^2`}</M>, and squaring makes roots disappear. So multiply top and bottom by the same two roots with a minus between them. After that the sum turns out to be a <strong>telescope</strong>: each term cancels a piece of the one before.</>}
        steps={[
          { do: <>Take one term and multiply top and bottom by <M>{r`\sqrt{k + 1} - \sqrt k`}</M>.</>, math: r`\frac{1}{\sqrt k + \sqrt{k + 1}} = \frac{\sqrt{k + 1} - \sqrt k}{(k + 1) - k} = \frac{\sqrt{k + 1} - \sqrt k}{1}` },
          { do: <>So every term is a difference of two neighbouring roots. Write down the first few and the last.</>, math: r`(\sqrt 2 - \sqrt 1) + (\sqrt 3 - \sqrt 2) + (\sqrt 4 - \sqrt 3) + \cdots + (\sqrt{25} - \sqrt{24})` },
          { do: <><M>{r`\sqrt 2`}</M> appears once with a plus and once with a minus, and so do <M>{r`\sqrt 3`}</M>, <M>{r`\sqrt 4`}</M> and all the others up to <M>{r`\sqrt{24}`}</M>. Only the two ends are left.</>, math: r`\sqrt{25} - \sqrt 1 = 5 - 1 = 4` },
        ]}
        check={<>Try the first three terms with a calculator: <M>{r`0.414 + 0.318 + 0.268 = 1.000`}</M>. The telescope says <M>{r`\sqrt 4 - \sqrt 1 = 1`}</M>. And the whole sum has 24 terms, falling from 0.41 to 0.10, so an average of <M>{r`4 : 24 \approx 0.17`}</M> is believable.</>}
      />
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
      <Solve
        idea={<>None of these squares is a nice number by itself. But <M>{r`\sin^2 x + \cos^2 x = 1`}</M>, and the cosine of an angle is the sine of what’s missing to 90°: <M>{r`\sin 89° = \cos 1°`}</M>. So the first and the last term belong together, and so do the second and the second last.</>}
        steps={[
          { do: <>Pair the first with the last.</>, math: r`\sin^2 1° + \sin^2 89° = \sin^2 1° + \cos^2 1° = 1` },
          { do: <>The same works for 2° with 88°, for 3° with 87°, and so on, up to 44° with 46°. That’s 44 pairs.</>, math: r`44 \cdot 1 = 44` },
          { do: <>The term in the middle, 45°, has no partner.</>, math: r`\sin^2 45° = \left(\frac{1}{\sqrt 2}\right)^2 = \frac12` },
          { do: <>Add the 44 pairs, each worth 1, and the middle term.</>, math: r`44 + \frac12 = \frac{89}{2} = 44.5` },
        ]}
        check={<>Count the terms: 44 pairs and one in the middle make <M>{r`2 \cdot 44 + 1 = 89`}</M>, so none is missing. And try a small version with three terms: <M>{r`\sin^2 30° + \sin^2 45° + \sin^2 60° = 0.25 + 0.5 + 0.75 = 1.5`}</M>. That’s 3 halves, just as 89 terms gave 89 halves.</>}
      />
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
      <Solve
        idea={<>A long product is easy if neighbours cancel. For that, every bracket has to be one fraction with factors on top and below. <M>{r`1 - \tfrac{1}{k^2} = \tfrac{k^2 - 1}{k^2}`}</M>, and the top can be split: <M>{r`k^2 - 1 = (k - 1)(k + 1)`}</M>.</>}
        steps={[
          { do: <>Put one factor on a single fraction line, and split the top as a difference of squares.</>, math: r`1 - \frac{1}{k^2} = \frac{(k - 1)(k + 1)}{k \cdot k} = \frac{k - 1}{k} \cdot \frac{k + 1}{k}` },
          { do: <>Collect the left fractions of all factors, for <M>{r`k = 2`}</M> up to 50. Each top cancels the bottom before it.</>, math: r`\frac12 \cdot \frac23 \cdot \frac34 \cdots \frac{49}{50} = \frac{1}{50}` },
          { do: <>Collect the right fractions. Here each top cancels the bottom after it.</>, math: r`\frac32 \cdot \frac43 \cdot \frac54 \cdots \frac{51}{50} = \frac{51}{2}` },
          { do: <>Multiply the two results from (2) and (3).</>, math: r`\frac{1}{50} \cdot \frac{51}{2} = \frac{51}{100}` },
        ]}
        check={<>Stop early. Up to <M>{r`k = 2`}</M> the product is <M>{r`1 - \tfrac14 = \tfrac34`}</M>. Up to 3 it’s <M>{r`\tfrac34 \cdot \tfrac89 = \tfrac23`}</M>, which is <M>{r`\tfrac46`}</M>. So the pattern is <M>{r`\tfrac{n + 1}{2n}`}</M>: <M>{r`\tfrac{3}{4}`}</M>, <M>{r`\tfrac46`}</M>, and for <M>{r`n = 50`}</M> it’s <M>{r`\tfrac{51}{100}`}</M>.</>}
      />
    ),
    technique: "factor each term, and let the product collapse",
  },
];
