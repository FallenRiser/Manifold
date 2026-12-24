import { M, MathBlock } from "@/components/Math";
import { opts } from "@/components/opts";
import type { Problem } from "@/components/Practice";

// Practice set for math-foundations/conditional-expectation. Recomputed in scripts/alg_cases/cond.py.
const r = String.raw;

export const CONDITIONAL_PROBLEMS: Problem[] = [
  {
    id: "ce-a1", band: 1,
    statement: <><M>X</M> is 0 or 1 and <M>Y</M> is 0 or 2, with <M>{r`p(0,0) = 0.3,\ p(0,2) = 0.1,\ p(1,0) = 0.2,\ p(1,2) = 0.4`}</M>. Find{" "}
      <M>{r`E[Y \mid X = 0]`}</M>, <M>{r`E[Y \mid X = 1]`}</M> and <M>{r`E[Y]`}</M>.</>,
    answer: r`\tfrac12,\ \ \tfrac43,\ \ 1`, verify: "1/2, 4/3, 1",
    solution: (
      <>
        <MathBlock>{r`\frac{2(0.1)}{0.4} = \tfrac12, \qquad \frac{2(0.4)}{0.6} = \tfrac43, \qquad 0.4 \cdot \tfrac12 + 0.6 \cdot \tfrac43 = 1.`}</MathBlock>
        <p><strong>Check:</strong> directly, <M>{r`P(Y = 2) = 0.5`}</M>, and <M>{r`2 \times 0.5 = 1`}</M>.</p>
      </>
    ),
  },
  {
    id: "ce-a2", band: 1,
    statement: <>30% of orders are express and take 2 days on average. The others take 6. What is the average delivery time? If only express orders got twice as fast, what would it
      be?</>,
    answer: r`4.8,\ \ 4.5`, verify: "4.8, 4.5",
    solution: (
      <>
        <MathBlock>{r`0.3(2) + 0.7(6) = 4.8, \qquad 0.3(1) + 0.7(6) = 4.5.`}</MathBlock>
        <p><strong>Check:</strong> speeding up a 30% share by 1 day saves 0.3 days on average.</p>
      </>
    ),
  },
  {
    id: "ce-a3", band: 1,
    statement: <><M>X</M> is uniform on 0 to 1. Given <M>{r`X = x`}</M>, <M>Y</M> is uniform on 0 to <M>x</M>. Find <M>{r`E[Y \mid X = 0.6]`}</M> and{" "}
      <M>{r`E[Y]`}</M>.</>,
    answer: r`0.3,\ \ \tfrac14`, verify: "0.3, 1/4",
    solution: (
      <>
        <p>The middle of 0 to 0.6 is 0.3. In general <M>{r`E[Y \mid X] = \tfrac X2`}</M>, so</p>
        <MathBlock>{r`E[Y] = \tfrac12 E[X] = \tfrac14.`}</MathBlock>
        <p><strong>Check:</strong> you never needed the density of <M>Y</M>. It&rsquo;s <M>{r`-\ln y`}</M>, and <M>{r`\int_0^1 -y\ln y\,dy = \tfrac14`}</M>.</p>
      </>
    ),
  },
  {
    id: "ce-a4", band: 1, many: true,
    statement: <>Which hold for all <M>X</M> and <M>Y</M> with finite variances?</>,
    options: opts(<><M>{r`E[Y \mid X]`}</M> is a function of <M>X</M>.</>, <M>{r`E\big[E[Y \mid X]\big] = E[Y]`}</M>, <M>{r`\operatorname{Var}\big(E[Y \mid X]\big) \le \operatorname{Var}(Y)`}</M>, <M>{r`E[Y \mid X] = E[X \mid Y]`}</M>),
    verify: "A, B, C",
    solution: (
      <>
        <p>A is what the notation means, and B is the total expectation rule. C: the variance of <M>Y</M> has that part in it, plus something that isn&rsquo;t negative.</p>
        <p><strong>D:</strong> one side is a function of <M>X</M> and the other of <M>Y</M>. They aren&rsquo;t even in the same units.</p>
        <p><strong>Check C:</strong> averaging inside groups smooths things out, and smoothing can&rsquo;t add spread.</p>
      </>
    ),
  },
  {
    id: "ce-a5", band: 1,
    statement: <>You roll a die and then flip that many fair coins. Find the mean and the variance of the number of heads.</>,
    answer: r`\tfrac74,\ \ \tfrac{77}{48}`, verify: "7/4, 77/48",
    solution: (
      <>
        <p>With <M>X</M> on the die: mean <M>{r`\tfrac X2`}</M> and variance <M>{r`\tfrac X4`}</M>. The die has mean <M>{r`\tfrac72`}</M> and variance{" "}
          <M>{r`\tfrac{35}{12}`}</M>:</p>
        <MathBlock>{r`E = \tfrac74, \qquad \operatorname{Var} = \tfrac14 \cdot \tfrac72 + \tfrac14 \cdot \tfrac{35}{12} = \tfrac78 + \tfrac{35}{48} = \tfrac{77}{48}.`}</MathBlock>
        <p><strong>Check:</strong> for exactly 3.5 coins it would be <M>{r`\tfrac78`}</M>. Not knowing how many nearly doubles it.</p>
      </>
    ),
  },
  {
    id: "ce-b1", band: 2,
    statement: <>Ten customers are insured. Each makes a claim with probability 0.2, independently, and a claim costs an exponential amount with mean 3. Find the mean and the variance of the
      total cost.</>,
    answer: r`6,\ \ 32.4`, verify: "6, 32.4",
    solution: (
      <>
        <p>The number of claims is binomial: mean 2, variance 1.6. A claim has mean 3 and variance 9.</p>
        <MathBlock>{r`2 \times 3 = 6, \qquad 2 \times 9 + 1.6 \times 3^2 = 18 + 14.4 = 32.4.`}</MathBlock>
        <p><strong>Check:</strong> customer by customer, each has variance <M>{r`0.2(18) - 0.6^2 = 3.24`}</M>, since <M>{r`E[\text{cost}^2] = 2 \cdot 3^2 = 18`}</M>. Ten of them give
          32.4.</p>
      </>
    ),
  },
  {
    id: "ce-b2", band: 2,
    statement: <>A web page&rsquo;s daily rate <M>L</M> varies: it&rsquo;s exponential with mean 4. Given <M>L</M>, the number of visits is Poisson with rate <M>L</M>. Find the mean and the
      variance of the number of visits.</>,
    answer: r`4,\ \ 20`, verify: "4, 20",
    solution: (
      <>
        <p>Given <M>L</M>, mean and variance are both <M>L</M>:</p>
        <MathBlock>{r`E[Y] = E[L] = 4, \qquad \operatorname{Var}(Y) = E[L] + \operatorname{Var}(L) = 4 + 16 = 20.`}</MathBlock>
        <p><strong>Check:</strong> a plain Poisson with mean 4 would have variance 4. A rate that changes from day to day is the usual reason why real counts are more spread out than
          that.</p>
      </>
    ),
  },
  {
    id: "ce-b3", band: 2,
    statement: <><M>T</M> is exponential with mean 5. Find <M>{r`E[T \mid T > 3]`}</M>, and <M>{r`E[T \mid T < 5]`}</M> to two decimal places.</>,
    answer: r`8,\ \ 2.09`, verify: "8, 2.09",
    solution: (
      <>
        <p>It doesn&rsquo;t remember, so after 3 it needs 5 more on average: 8.</p>
        <p>For the second, <M>{r`E[T \mid T > 5] = 10`}</M> in the same way. Now put the two cases together and solve:</p>
        <MathBlock>{r`5 = (1 - e^{-1})\,m + e^{-1} \cdot 10 \;\Rightarrow\; m = \frac{5 - 3.679}{0.632} = 2.09.`}</MathBlock>
        <p><strong>Check:</strong> short waits lean towards 0, so <M>m</M> must be below the middle, 2.5.</p>
      </>
    ),
  },
  {
    id: "ce-b4", band: 2, many: true,
    statement: <>Look at <M>{r`\operatorname{Var}(Y) = E[\operatorname{Var}(Y \mid X)] + \operatorname{Var}(E[Y \mid X])`}</M>. Which are true?</>,
    options: opts(<>If <M>X</M> and <M>Y</M> are independent, the second part is 0.</>, <>If <M>Y</M> is a function of <M>X</M>, the first part is 0.</>, <><M>{r`\operatorname{Var}(Y \mid X = x) \le \operatorname{Var}(Y)`}</M> for every <M>x</M>.</>, <>Neither part can be negative.</>),
    verify: "A, B, D",
    solution: (
      <>
        <p>A: then <M>{r`E[Y \mid X]`}</M> is always <M>{r`E[Y]`}</M>, a constant. B: once <M>X</M> is known, nothing is left to vary. D: one is an average of variances and the other is a
          variance.</p>
        <p><strong>C fails.</strong> Knowing <M>X</M> reduces the spread on average, not every time. A calm market and a crash: hearing &ldquo;crash&rdquo; leaves you with more spread than
          before.</p>
        <p><strong>Check C:</strong> let <M>Y</M> be always 0 if <M>{r`X = 0`}</M>, and ±10 if <M>{r`X = 1`}</M>, with <M>{r`P(X = 1) = 0.1`}</M>. Overall the variance is 10. Given{" "}
          <M>{r`X = 1`}</M> it&rsquo;s 100.</p>
      </>
    ),
  },
  {
    id: "ce-b5", band: 2,
    statement: <>A coin&rsquo;s chance of heads is drawn uniformly from 0 to 1, and then the coin is flipped 10 times. Find the mean and the variance of the number of heads.</>,
    answer: r`5,\ \ 10`, verify: "5, 10",
    solution: (
      <>
        <p>Given <M>P</M>: mean <M>{r`10P`}</M>, variance <M>{r`10P(1 - P)`}</M>. For a uniform, <M>{r`E[P(1-P)] = \tfrac12 - \tfrac13 = \tfrac16`}</M>:</p>
        <MathBlock>{r`E = 5, \qquad \operatorname{Var} = \tfrac{10}{6} + 100 \cdot \tfrac1{12} = \tfrac{10}6 + \tfrac{50}6 = 10.`}</MathBlock>
        <p><strong>Check:</strong> all 11 counts turn out equally likely here, and a uniform on 0 to 10 has variance <M>{r`\tfrac{11^2 - 1}{12} = 10`}</M>. A fair coin would give only
          2.5.</p>
      </>
    ),
  },
  {
    id: "ce-b6", band: 2, many: true,
    statement: <>You predict <M>Y</M> and pay the squared miss. Which are true?</>,
    options: opts(<>Without any information, the best guess is <M>{r`E[Y]`}</M>.</>, <>If you know <M>X</M>, the best guess is <M>{r`E[Y \mid X]`}</M>.</>, <>The miss <M>{r`Y - E[Y \mid X]`}</M> averages 0 for every value of <M>X</M>.</>, <>The miss <M>{r`Y - E[Y \mid X]`}</M> is always independent of <M>X</M>.</>),
    verify: "A, B, C",
    solution: (
      <>
        <p>A and B are the best-guess result, without and with <M>X</M>. C: given <M>X</M>, you&rsquo;re subtracting the average in that very world.</p>
        <p><strong>D fails.</strong> The <em>size</em> of the miss can depend on <M>X</M>. Expensive houses are harder to price than cheap ones.</p>
        <p><strong>Check D:</strong> in the calm market and crash example, the miss is 0 in one case and ±10 in the other.</p>
      </>
    ),
  },
  {
    id: "ce-b7", band: 2,
    statement: <>Two fair dice are rolled and the total is 8. Find the mean and the variance of the first die now.</>,
    answer: r`4,\ \ 2`, verify: "4, 2",
    solution: (
      <>
        <p>The pairs are (2, 6), (3, 5), (4, 4), (5, 3), (6, 2). So the first die is equally likely to be 2 to 6: mean 4, variance <M>{r`\tfrac{5^2 - 1}{12} = 2`}</M>.</p>
        <p><strong>Check:</strong> by symmetry both dice have the same average, and they add to 8.</p>
      </>
    ),
  },
  {
    id: "ce-b8", band: 2, many: true,
    statement: <><M>S</M> is the total of <M>N</M> independent amounts, each with mean <M>{r`\mu`}</M> and variance <M>{r`\sigma^2`}</M>, and <M>N</M> is random and independent of
      them. Which are true?</>,
    options: opts(<M>{r`E[S] = E[N]\,\mu`}</M>, <>If every amount is exactly <M>{r`\mu`}</M>, then <M>{r`\operatorname{Var}(S) = \operatorname{Var}(N)\,\mu^2`}</M>.</>, <>If <M>N</M> is always the same, then <M>{r`\operatorname{Var}(S) = N\sigma^2`}</M>.</>, <><M>{r`\operatorname{Var}(S) = E[N]\,\sigma^2`}</M>, whatever <M>N</M> does.</>),
    verify: "A, B, C",
    solution: (
      <>
        <p>All from <M>{r`\operatorname{Var}(S) = E[N]\sigma^2 + \operatorname{Var}(N)\mu^2`}</M>. In B the first part is 0, and then <M>{r`S = N\mu`}</M>. In C the second
          part is 0.</p>
        <p><strong>D</strong> forgets that nobody knows how many there will be. It&rsquo;s right only if <M>N</M> is fixed or <M>{r`\mu = 0`}</M>.</p>
        <p><strong>Check:</strong> when <M>{r`\mu = 0`}</M>, an extra amount doesn&rsquo;t push the total either way, so an uncertain <M>N</M> does no extra harm.</p>
      </>
    ),
  },
  {
    id: "ce-c1", band: 3,
    statement: <>A stick of length 1 is broken at a random point and you keep the left piece. You break that at a random point and keep the left piece, and then once more. Find the mean and the
      variance of the length you have after three breaks.</>,
    hints: [<span key="1">Don&rsquo;t look for the density. What does one break do to the average length? To the average <em>squared</em> length?</span>, <span key="2">The length is a product of three independent uniform numbers.</span>],
    answer: r`\tfrac18,\ \ \tfrac{37}{1728}`, verify: "1/8, 37/1728",
    technique: "follow the mean and the mean square through each stage",
    solution: (
      <>
        <p>Given the length <M>L</M>, the next one averages <M>{r`\tfrac L2`}</M>, and its square averages <M>{r`\tfrac{L^2}3`}</M>. Three stages:</p>
        <MathBlock>{r`E[L_3] = \left(\tfrac12\right)^3 = \tfrac18, \qquad E[L_3^2] = \left(\tfrac13\right)^3 = \tfrac1{27}, \qquad \operatorname{Var} = \tfrac1{27} - \tfrac1{64} = \tfrac{37}{1728}.`}</MathBlock>
        <p><strong>Check:</strong> the standard deviation is 0.146, more than the mean. Most sticks are tiny, and a few are still long.</p>
      </>
    ),
  },
  {
    id: "ce-c2", band: 3,
    statement: <>You roll a die until the first six and add up everything you rolled, including the six. What is the expected total? What is it, given that you needed exactly 3 rolls?</>,
    hints: [<span key="1">Once you know the number of rolls, what do you know about the earlier ones?</span>, <span key="2">Every roll before the last is a 1, 2, 3, 4 or 5. What does such a roll average?</span>],
    answer: r`21,\ \ 12`, verify: "21, 12",
    technique: "condition on the number of rolls",
    solution: (
      <>
        <p>Given <M>N</M> rolls, the first <M>{r`N - 1`}</M> average 3 each and the last is 6: <M>{r`3(N - 1) + 6`}</M>. For three rolls that&rsquo;s 12. On average{" "}
          <M>{r`N = 6`}</M>:</p>
        <MathBlock>{r`3 \times 5 + 6 = 21.`}</MathBlock>
        <p><strong>Check:</strong> <M>{r`6 \times 3.5 = 21`}</M> as well. That shortcut is safe even though <M>N</M> depends on the rolls, because you decide to stop without seeing the
          future. For a <em>given</em> <M>N</M> it&rsquo;s not: <M>{r`3 \times 3.5 = 10.5`}</M> is wrong.</p>
      </>
    ),
  },
  {
    id: "ce-c3", band: 3,
    statement: <><M>X</M> and <M>Y</M> are independent Poisson counts. Find <M>{r`E[X \mid X + Y = 10]`}</M> if both have rate 3, and if <M>X</M> has rate 2 and <M>Y</M> has rate 3.</>,
    hints: [<span key="1">For the first, don&rsquo;t calculate. What does the sum say about each of two alike variables?</span>, <span key="2">For the second, remember what a known total does to two Poisson streams.</span>],
    answer: r`5,\ \ 4`, verify: "5, 4",
    technique: "symmetry, then the binomial inside a joined stream",
    solution: (
      <>
        <p>Alike and independent, so given the total they have the same average, and those add to 10: 5. That works for any distribution, not only this one.</p>
        <p>With rates 2 and 3, each of the 10 events belongs to <M>X</M> with chance <M>{r`\tfrac25`}</M>: <M>{r`10 \times \tfrac25 = 4`}</M>.</p>
        <p><strong>Check:</strong> the rule covers the first as well: <M>{r`10 \times \tfrac36 = 5`}</M>.</p>
      </>
    ),
  },
  {
    id: "ce-c4", band: 3,
    statement: <>A post is shared by 0, 1 or 2 new people with chances <M>{r`\tfrac14, \tfrac12, \tfrac14`}</M>, and each of them passes it on in the same way, independently. It starts with one
      person. Find the mean and the variance of the number of people reached in the third round.</>,
    hints: [<span key="1">Round <M>{r`n + 1`}</M> is a random number of random things, and that number is the size of round <M>n</M>.</span>, <span key="2">Write the variance of the next round in terms of this one. With a mean of 1 per person it&rsquo;s very simple.</span>],
    answer: r`1,\ \ \tfrac32`, verify: "1, 3/2",
    technique: "one round at a time, with the two rules",
    solution: (
      <>
        <p>Each person passes it to 1 on average, with variance <M>{r`\tfrac12`}</M>. So the mean stays 1, and</p>
        <MathBlock>{r`V_{n+1} = E[Z_n] \cdot \tfrac12 + V_n \cdot 1^2 = V_n + \tfrac12 \;\Rightarrow\; V_3 = \tfrac32.`}</MathBlock>
        <p><strong>Check:</strong> the mean holds steady while the variance keeps growing. Most posts die out, and a few spread widely.</p>
      </>
    ),
  },
];
