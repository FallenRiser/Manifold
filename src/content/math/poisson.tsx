import { M, MathBlock } from "@/components/Math";
import { opts } from "@/components/opts";
import type { Problem } from "@/components/Practice";

// Practice set for math-foundations/poisson. Recomputed from long sums of the mass function in
// scripts/alg_cases/poiss.py.
const r = String.raw;

export const POISSON_PROBLEMS: Problem[] = [
  {
    id: "po-a1", band: 1,
    statement: <><M>X</M> is Poisson with rate 2. Find <M>{r`P(X = 0)`}</M> and <M>{r`P(X \le 1)`}</M> to four decimal places.</>,
    answer: r`0.1353,\ \ 0.4060`, verify: "0.1353, 0.4060",
    solution: (
      <>
        <MathBlock>{r`e^{-2} = 0.1353, \qquad e^{-2}(1 + 2) = 0.4060.`}</MathBlock>
        <p><strong>Check:</strong> the bar at 1 is the bar at 0 times <M>{r`\tfrac21`}</M>, so the two together are three times the first.</p>
      </>
    ),
  },
  {
    id: "po-a2", band: 1,
    statement: <><M>X</M> is Poisson with mean 5. What is its standard deviation (two decimal places)? What is <M>{r`E[X^2]`}</M>?</>,
    answer: r`2.24,\ \ 30`, verify: "2.24, 30",
    solution: (
      <>
        <MathBlock>{r`\sqrt5 = 2.24, \qquad E[X^2] = \operatorname{Var}(X) + E[X]^2 = 5 + 25 = 30.`}</MathBlock>
        <p><strong>Check:</strong> the mean equals the variance, not the standard deviation.</p>
      </>
    ),
  },
  {
    id: "po-a3", band: 1,
    statement: <>Taxis pass a corner at random, 12 per hour on average. What is the chance that exactly 3 pass in the next 10 minutes? Give four decimal
      places.</>,
    answer: r`0.1804`, verify: "0.1804",
    solution: (
      <>
        <p>Ten minutes is a sixth of an hour, so <M>{r`\lambda = 2`}</M>:</p>
        <MathBlock>{r`e^{-2}\,\frac{2^3}{3!} = \frac43\,e^{-2} = 0.1804.`}</MathBlock>
        <p><strong>Check:</strong> the bars for rate 2 are 0.135, 0.271, 0.271, 0.180. Three is past the peak and still common.</p>
      </>
    ),
  },
  {
    id: "po-a4", band: 1, many: true,
    statement: <><M>X</M> is Poisson with rate 4. Which are true?</>,
    options: opts(<>Its mean and variance are equal.</>, <>There is no largest value it can take.</>, <><M>{r`X/2`}</M> is Poisson with rate 2.</>, <M>{r`P(X = 3) = P(X = 4)`}</M>),
    verify: "A, B, D",
    solution: (
      <>
        <p>D: <M>{r`P(4) = P(3) \cdot \tfrac44`}</M>.</p>
        <p><strong>C fails.</strong> <M>{r`X/2`}</M> can be 0.5, and no count can. Its mean is 2 and its variance is only 1.</p>
        <p><strong>Check:</strong> what does have rate 2 is the count over half the time, or keeping each event with probability a half.</p>
      </>
    ),
  },
  {
    id: "po-a5", band: 1,
    statement: <>One hour in five has no customers at all. If customers arrive as a Poisson stream, what is the average number per hour, and what is the
      chance of exactly one in an hour? Give four decimal places.</>,
    answer: r`1.6094,\ \ 0.3219`, verify: "1.6094, 0.3219",
    solution: (
      <>
        <MathBlock>{r`e^{-\lambda} = 0.2 \;\Rightarrow\; \lambda = \ln 5 = 1.6094, \qquad P(X = 1) = \lambda e^{-\lambda} = 0.2 \ln 5 = 0.3219.`}</MathBlock>
        <p><strong>Check:</strong> the chance of an empty window always gives the rate: <M>{r`\lambda = -\ln P(\text{none})`}</M>.</p>
      </>
    ),
  },
  {
    id: "po-b1", band: 2,
    statement: <>A factory makes 250 chips, each faulty with probability 0.004, independently. Use a Poisson stand-in to find the chance of at most one
      faulty chip, to three decimal places.</>,
    answer: r`0.736`, verify: "0.736",
    solution: (
      <>
        <p><M>{r`\lambda = 250 \times 0.004 = 1`}</M>, so</p>
        <MathBlock>{r`e^{-1}(1 + 1) = 0.736.`}</MathBlock>
        <p><strong>Check:</strong> the exact bars are <M>{r`0.996^{250} = 0.3671`}</M> and <M>{r`250(0.004)(0.996)^{249} = 0.3686`}</M>, against 0.3679 for
          both. One is a little low and the other a little high, and the sum comes out the same.</p>
      </>
    ),
  },
  {
    id: "po-b2", band: 2,
    statement: <><M>X</M> and <M>Y</M> are independent Poisson counts with rates 2 and 3. Find <M>{r`P(X + Y = 4)`}</M> and{" "}
      <M>{r`P(X = 1 \mid X + Y = 4)`}</M> to four decimal places.</>,
    answer: r`0.1755,\ \ 0.3456`, verify: "0.1755, 0.3456",
    solution: (
      <>
        <MathBlock>{r`e^{-5}\,\frac{5^4}{4!} = 0.1755, \qquad \binom41 \left(\tfrac25\right)\left(\tfrac35\right)^3 = 0.3456.`}</MathBlock>
        <p><strong>Check:</strong> given the total, each event came from <M>X</M> with probability <M>{r`\tfrac25`}</M>. The expected share of{" "}
          <M>X</M> is 1.6 of the 4, so 1 is one of the likelier values.</p>
      </>
    ),
  },
  {
    id: "po-b3", band: 2,
    statement: <>A shop sells on average 2 lamps a week, and sales are Poisson. What is the smallest stock for which the chance of running short during the
      week (more than the stock is asked for) stays below 5%?</>,
    answer: r`5`, verify: "5",
    solution: (
      <>
        <p>Build the bars by the ratio <M>{r`\tfrac2k`}</M> and add as you go:</p>
        <MathBlock>{r`\begin{aligned} p &: \; 0.1353,\ 0.2707,\ 0.2707,\ 0.1804,\ 0.0902,\ 0.0361 \\ F &: \; 0.1353,\ 0.4060,\ 0.6767,\ 0.8571,\ 0.9473,\ 0.9834 \end{aligned}`}</MathBlock>
        <p>A stock of 4 runs short 5.3% of the time, just too often. A stock of 5 runs short 1.7% of the time.</p>
        <p><strong>Check:</strong> five lamps is about two standard deviations above the mean of 2, a sensible safety stock.</p>
      </>
    ),
  },
  {
    id: "po-b4", band: 2, many: true,
    statement: <>Visitors arrive as a Poisson stream at 10 per hour, and each buys something with probability 0.3, independently. Which are true for one
      hour?</>,
    options: opts(<>The number of buyers is Poisson with rate 3.</>, <>The number of buyers and the number of non-buyers are independent.</>, <>If exactly 10 visitors came, the number of buyers is Poisson with rate 3.</>, <>The number of buyers has variance 2.1.</>),
    verify: "A, B",
    solution: (
      <>
        <p>A and B are the splitting rule.</p>
        <p><strong>C:</strong> once the 10 is known, buyers are binomial with 10 tries. Then more than 10 is impossible, and the variance is{" "}
          <M>{r`10(0.3)(0.7) = 2.1`}</M>. <strong>D</strong> uses that number where it doesn&rsquo;t belong: with a random number of visitors the
          variance is 3.</p>
        <p><strong>Check:</strong> not knowing how many come adds uncertainty, so 3 has to be larger than 2.1.</p>
      </>
    ),
  },
  {
    id: "po-b5", band: 2,
    statement: <><M>X</M> is Poisson with rate 1. Find <M>{r`E[2^X]`}</M> and <M>{r`E\!\left[\tfrac{1}{X+1}\right]`}</M> to four decimal places.</>,
    answer: r`2.7183,\ \ 0.6321`, verify: "2.7183, 0.6321",
    solution: (
      <>
        <MathBlock>{r`E[2^X] = e^{-1}\sum_k \frac{2^k}{k!} = e^{-1}e^{2} = e = 2.7183.`}</MathBlock>
        <p>In the second, <M>{r`(k+1)\,k! = (k+1)!`}</M>, so the sum is the exponential series without its first term:</p>
        <MathBlock>{r`e^{-1}\sum_{k \ge 0} \frac{1}{(k+1)!} = e^{-1}(e - 1) = 1 - e^{-1} = 0.6321.`}</MathBlock>
        <p><strong>Check:</strong> <M>{r`2^{E[X]} = 2`}</M> and <M>{r`\tfrac{1}{E[X]+1} = \tfrac12`}</M>. Both true answers are larger, as they must be for
          curves that bend upwards.</p>
      </>
    ),
  },
  {
    id: "po-b6", band: 2, many: true,
    statement: <><M>X</M> is Poisson with rate <M>{r`\lambda`}</M>. Which are true for every <M>{r`\lambda > 0`}</M>?</>,
    options: opts(<M>{r`P(X \ge 1) \le \lambda`}</M>, <M>{r`P(X = 1) \le \tfrac1e`}</M>, <>Doubling <M>{r`\lambda`}</M> halves <M>{r`P(X = 0)`}</M>.</>, <M>{r`P(X \le \lambda) = \tfrac12`}</M>),
    verify: "A, B",
    solution: (
      <>
        <p>A: <M>{r`1 - e^{-\lambda} \le \lambda`}</M>, since the curve <M>{r`e^{-\lambda}`}</M> lies above its tangent <M>{r`1 - \lambda`}</M>. B:{" "}
          <M>{r`\lambda e^{-\lambda}`}</M> is largest at <M>{r`\lambda = 1`}</M>.</p>
        <p><strong>C:</strong> <M>{r`e^{-2\lambda} = (e^{-\lambda})^2`}</M>. The probability gets squared. <strong>D:</strong> the mean isn&rsquo;t the median. For{" "}
          <M>{r`\lambda = 1`}</M> it&rsquo;s <M>{r`\tfrac2e = 0.736`}</M>.</p>
        <p><strong>Check:</strong> A also follows from averages. A count is at least 1 whenever it isn&rsquo;t 0, so{" "}
          <M>{r`P(X \ge 1) \le E[X]`}</M>.</p>
      </>
    ),
  },
  {
    id: "po-b7", band: 2, many: true,
    statement: <>Letters arrive as a Poisson stream at 2 an hour, starting at 9:00. Which are true?</>,
    options: opts(<>The counts for 9 to 10 and for 10 to 11 are independent.</>, <>The counts for 9 to 10 and for 9 to 11 are independent.</>, <>If exactly one letter came between 9 and 11, it came before 10 with probability <M>{r`\tfrac12`}</M>.</>, <>The first letter comes after 10 with probability <M>{r`e^{-2}`}</M>.</>),
    verify: "A, C, D",
    solution: (
      <>
        <p>A: the windows don&rsquo;t overlap. C: given the total, each event picks its place evenly. D: &ldquo;no letter before 10&rdquo; is an empty window with rate
          2.</p>
        <p><strong>B fails:</strong> the second window contains the first. Five letters before 10 mean at least five before 11.</p>
        <p><strong>Check:</strong> C by the formula: <M>{r`\frac{2e^{-2} \cdot e^{-2}}{4e^{-4}} = \tfrac12`}</M>.</p>
      </>
    ),
  },
  {
    id: "po-c1", band: 3,
    statement: <><M>X</M> is Poisson with rate 1. What is the chance that <M>X</M> is even (0 included)? Give four decimal places.</>,
    hints: [<span key="1">You want every other term of the exponential series.</span>, <span key="2">Compare the series for <M>{r`e^{\lambda}`}</M> and <M>{r`e^{-\lambda}`}</M>. What happens when you add them?</span>],
    answer: r`0.5677`, verify: "0.5677",
    technique: "add the series for the exponential of plus and minus the rate",
    solution: (
      <>
        <MathBlock>{r`P(\text{even}) = e^{-\lambda} \cdot \frac{e^{\lambda} + e^{-\lambda}}{2} = \frac{1 + e^{-2\lambda}}{2} = \frac{1 + e^{-2}}{2} = 0.5677.`}</MathBlock>
        <p><strong>Check:</strong> the first terms: <M>{r`e^{-1}(1 + \tfrac12 + \tfrac1{24}) = 0.5671`}</M>, and the rest is tiny. For a large rate the answer
          goes to one half.</p>
      </>
    ),
  },
  {
    id: "po-c2", band: 3,
    statement: <>A nest is only noticed if it has at least one egg. The number of eggs in a nest is Poisson with rate 2. Among nests that are noticed, what
      share have exactly one egg, and what is the average number of eggs? Give four decimal places.</>,
    hints: [<span key="1">Condition on &ldquo;not zero&rdquo;. What does that divide every bar by?</span>, <span key="2">For the average, the zeros never contributed anything to the sum.</span>],
    answer: r`0.3130,\ \ 2.3130`, verify: "0.3130, 2.3130",
    technique: "drop the zero and rescale; the sum for the mean hasn't changed",
    solution: (
      <>
        <MathBlock>{r`\frac{2e^{-2}}{1 - e^{-2}} = \frac{0.2707}{0.8647} = 0.3130, \qquad \frac{2}{1 - e^{-2}} = 2.3130.`}</MathBlock>
        <p>The second top line is still 2, because nests without eggs added 0 to the average.</p>
        <p><strong>Check:</strong> it&rsquo;s no accident that they differ by exactly 2.{" "}
          <M>{r`\tfrac{\lambda}{1 - e^{-\lambda}} - \tfrac{\lambda e^{-\lambda}}{1 - e^{-\lambda}} = \lambda`}</M>.</p>
      </>
    ),
  },
  {
    id: "po-c3", band: 3,
    statement: <>In a match, each team scores a Poisson number of goals with rate 1, independently. What is the chance of a draw? That the first team wins?
      Give four decimal places.</>,
    hints: [<span key="1">Add the chances of 0 : 0, 1 : 1, 2 : 2 and so on. How fast do they shrink?</span>, <span key="2">For the second part, don&rsquo;t add anything new. What do the two teams have in common?</span>],
    answer: r`0.3085,\ \ 0.3457`, verify: "0.3085, 0.3457",
    technique: "a fast series for the draw, symmetry for the win",
    solution: (
      <>
        <MathBlock>{r`P(\text{draw}) = e^{-2}\left(1 + 1 + \tfrac14 + \tfrac1{36} + \tfrac{1}{576} + \cdots\right) = 0.1353 \times 2.2796 = 0.3085.`}</MathBlock>
        <p>The teams are alike, so they share the rest equally: <M>{r`\tfrac{1 - 0.3085}{2} = 0.3457`}</M>.</p>
        <p><strong>Check:</strong> five terms are enough. The next one is <M>{r`\tfrac1{14400}`}</M>.</p>
      </>
    ),
  },
  {
    id: "po-c4", band: 3,
    statement: <>Blue cars pass at 3 a minute and red ones at 1 a minute, two independent Poisson streams. What is the chance that the next two cars are both
      blue? How many blue cars do you expect to see before the first red one?</>,
    hints: [<span key="1">Forget the times. Look only at the order of the colours.</span>, <span key="2">Join the streams. Each car in the joined stream is blue with a fixed chance, independently of the others.</span>],
    answer: r`\tfrac9{16},\ \ 3`, verify: "9/16, 3",
    technique: "read the splitting rule backwards: the colours are independent tosses",
    solution: (
      <>
        <p>In the joined stream at 4 a minute, each car is blue with probability <M>{r`\tfrac34`}</M>. So two blues in a row have chance{" "}
          <M>{r`\tfrac9{16}`}</M>.</p>
        <p>The first red comes at car number 4 on average, by the geometric wait with chance <M>{r`\tfrac14`}</M>. That leaves 3 blue cars before
          it.</p>
        <p><strong>Check:</strong> the first red takes 1 minute on average, and in one minute 3 blue cars pass.</p>
      </>
    ),
  },
];
