import { Solve } from "@/components/Solve";
import { M } from "@/components/Math";
import type { Problem } from "@/components/Practice";

// Practice set for statistical-inference/the-cdf, to the standard in docs/math-pedagogy-plan.md §5.
// Every `verify` field is parsed out of this file by scripts/math_check.py, which recomputes the
// answer from the statement and fails on a mismatch.
//
// Conventions, as the page states them: F(x) = P(X ≤ x), and the quantile Q(u) is the smallest x
// with F(x) ≥ u.

const r = String.raw;

export const CDF_PROBLEMS: Problem[] = [
  // ---- band 1 · Apply -----------------------------------------------------------------
  {
    id: "f-a1",
    band: 1,
    statement: (
      <>A new feature is tried on three folds, and <M>X</M> counts the folds on which it helps. <M>X</M> is 0, 1, 2
        or 3 with probabilities 0.1, 0.3, 0.4 and 0.2. Find <M>{String.raw`P(X \le 2)`}</M>,{" "}
        <M>{String.raw`P(X > 1)`}</M> and <M>{String.raw`P(X = 2)`}</M>, each from the CDF.</>
    ),
    answer: String.raw`0.8,\ \ 0.6,\ \ 0.4`,
    verify: "0.8, 0.6, 0.4",
    solution: (
      <Solve
        idea={<>The CDF <M>{r`F(x)`}</M> is the chance of <strong>at most</strong> <M>{r`x`}</M>. You get it by adding up the probabilities from the left. Then every question is one or two readings: “more than” is 1 minus a reading, and a single value is the height of a jump.</>}
        steps={[
          { do: <>The CDF collects everything up to a value. So add the chances from the left.</>, math: r`F(0) = 0.1, \quad F(1) = 0.4, \quad F(2) = 0.8, \quad F(3) = 1` },
          { do: <>“At most 2” is just what the CDF says at 2.</>, math: r`F(2) = 0.8` },
          { do: <>“More than 1” is the opposite of “at most 1”.</>, math: r`1 - F(1) = 1 - 0.4 = 0.6` },
          { do: <>Exactly 2: the jump there.</>, math: r`F(2) - F(1) = 0.8 - 0.4 = 0.4` },
        ]}
        check={<>The last answer is the probability that was given for 2. So nothing is lost when you go from the table to the CDF. And “more than 1” directly is <M>{r`0.4 + 0.2 = 0.6`}</M>.</>}
      />
    ),
  },
  {
    id: "f-a2",
    band: 1,
    statement: (
      <>A training run takes a time <M>T</M> spread evenly between 10 and 30 minutes, so{" "}
        <M>{String.raw`F(t) = (t - 10)/20`}</M> on that range. Find <M>{String.raw`P(15 < T \le 22)`}</M> and the
        90th percentile of <M>T</M>.</>
    ),
    answer: String.raw`0.35,\ \ Q(0.9) = 28`,
    verify: "0.35, 28",
    solution: (
      <Solve
        idea={<>Two directions. From times to a probability: read <M>{r`F`}</M> at both ends and subtract. From a probability to a time: that’s a <strong>percentile</strong>, and you solve <M>{r`F(t) = 0.9`}</M> for <M>{r`t`}</M>.</>}
        steps={[
          { do: <>Put both times into the formula. 22 is 12 minutes after the start at 10, and 15 is 5 minutes after it.</>, math: r`F(22) = \frac{12}{20}, \qquad F(15) = \frac{5}{20}` },
          { do: <>What lies between them is the larger share minus the smaller.</>, math: r`\frac{12}{20} - \frac{5}{20} = \frac{7}{20} = 0.35` },
          { do: <>For the percentile, solve.</>, math: r`\frac{t - 10}{20} = 0.9 \quad\Rightarrow\quad t - 10 = 18 \quad\Rightarrow\quad t = 28` },
        ]}
        check={<>The time is spread evenly over 20 minutes, and from 15 to 22 there are 7 of them: <M>{r`\tfrac{7}{20}`}</M>. The 90th percentile leaves 10% above it, so the last 2 of the 20 minutes: 28 to 30.</>}
      />
    ),
  },
  {
    id: "f-a3",
    band: 1,
    statement: (
      <>For the world&rsquo;s per-case losses, <M>{String.raw`F(0.2) = 0.5310`}</M>, <M>{String.raw`F(0.5) = 0.7753`}</M>,{" "}
        <M>{String.raw`F(1) = 0.9010`}</M> and <M>{String.raw`F(2) = 0.9659`}</M>. What share of cases cost between 0.2
        and 1 (more than 0.2, at most 1)? What share cost more than 2?</>
    ),
    answer: String.raw`0.3700,\ \ 0.0341`,
    verify: "0.3700, 0.0341",
    solution: (
      <Solve
        idea={<>For an interval you need only the CDF at its <strong>two ends</strong>. “More than 0.2, at most 1” is everything up to 1, without everything up to 0.2.</>}
        steps={[
          { do: <>Between two values: take the CDF at the lower end away from that at the upper end.</>, math: r`F(1) - F(0.2) = 0.9010 - 0.5310 = 0.3700` },
          { do: <>“More than 2” is the opposite of “at most 2”.</>, math: r`1 - F(2) = 1 - 0.9659 = 0.0341` },
        ]}
        check={<>The value <M>{r`F(0.5)`}</M> wasn’t needed. It’s there to see whether you know which readings count. The three parts “up to 0.2”, “0.2 to 1” and “above 1” make <M>{r`0.531 + 0.370 + 0.099 = 1`}</M>.</>}
      />
    ),
  },
  {
    id: "f-a4",
    band: 1,
    statement: (
      <>A random variable on <M>{String.raw`[0, 1]`}</M> has CDF <M>{String.raw`F(x) = x^3`}</M>. Find its median and its
        10th percentile, and its density.</>
    ),
    answer: String.raw`Q(0.5) = 0.7937,\ \ Q(0.1) = 0.4642,\ \ f(x) = 3x^2`,
    verify: "0.7937, 0.4642",
    solution: (
      <Solve
        idea={<>The median is the <M>{r`x`}</M> with <M>{r`F(x) = 0.5`}</M>, and the 10th percentile the one with <M>{r`F(x) = 0.1`}</M>. So solve <M>{r`x^3 = u`}</M> for <M>{r`x`}</M>: the third root. The density is the slope of the CDF.</>}
        steps={[
          { do: <>At the median the CDF is one half. Solve for <M>{r`x`}</M> with a cube root.</>, math: r`x^3 = 0.5 \quad\Rightarrow\quad x = \sqrt[3]{0.5} \approx 0.7937` },
          { do: <>At the 10th percentile the CDF is 0.1.</>, math: r`x^3 = 0.1 \quad\Rightarrow\quad x = \sqrt[3]{0.1} \approx 0.4642` },
          { do: <>The density is the slope of the CDF.</>, math: r`f(x) = 3x^2` },
        ]}
        check={<>Put them back: <M>{r`0.7937^3 = 0.5000`}</M> and <M>{r`0.4642^3 = 0.1000`}</M>. The density grows towards 1, so most values are large. That’s why even the 10th percentile is almost halfway up.</>}
      />
    ),
  },
  {
    id: "f-a5",
    band: 1,
    statement: (
      <>A change that does nothing is tried with four random seeds, and on each it beats the baseline by luck with
        probability 0.5, independently. Let <M>X</M> be the number of seeds on which it wins. Find{" "}
        <M>{String.raw`P(X \ge 3)`}</M> and <M>{String.raw`P(1 < X < 4)`}</M>.</>
    ),
    answer: String.raw`0.3125,\ \ 0.625`,
    verify: "0.3125, 0.625",
    solution: (
      <Solve
        idea={<>The number of wins in 4 fair tries is binomial. There are 16 equally likely outcomes, and 0 to 4 wins happen in 1, 4, 6, 4 and 1 of them. Then turn each question into “at most”: be careful with <M>{r`\ge`}</M> and <M>{r`<`}</M>, because on whole numbers they matter.</>}
        steps={[
          { do: <>Add the chances from the left: <M>{r`\frac{1}{16}`}</M>, then 4 more, then 6 more, then 4 more.</>, math: r`F(1) = \frac{5}{16}, \qquad F(2) = \frac{11}{16}, \qquad F(3) = \frac{15}{16}` },
          { do: <>“At least 3” is the opposite of “at most 2”.</>, math: r`1 - F(2) = \frac{5}{16} = 0.3125` },
          { do: <>“More than 1 and less than 4” means 2 or 3.</>, math: r`F(3) - F(1) = \frac{10}{16} = 0.625` },
        ]}
        check={<>Count directly: 3 or 4 wins are <M>{r`4 + 1 = 5`}</M> outcomes, 2 or 3 wins are <M>{r`6 + 4 = 10`}</M>. So a change that does nothing at all still wins on at least three of four seeds almost a third of the time.</>}
      />
    ),
  },

  // ---- band 2 · Combine ---------------------------------------------------------------
  {
    id: "f-b1",
    band: 2,
    statement: (
      <>Ten hyperparameter settings are tried, and each one&rsquo;s validation score is independently at most 0.85 with
        probability 0.9. What is the chance that the best of the ten beats 0.85? At what percentile of a single
        setting&rsquo;s distribution does the best one&rsquo;s median sit?</>
    ),
    answer: String.raw`0.6513;\ \ \text{the }93.3\text{th percentile}`,
    verify: "0.6513, 0.9330",
    solution: (
      <Solve
        idea={<>The best of ten is at most 0.85 only if <strong>all ten</strong> are. Independent chances multiply. So the CDF of the maximum is the single CDF to the power 10. For the second question set that to one half.</>}
        steps={[
          { do: <>The best is at most 0.85 only if all ten are. They’re independent, so multiply.</>, math: r`0.9^{10} \approx 0.3487` },
          { do: <>So the best beats 0.85 with</>, math: r`1 - 0.3487 = 0.6513` },
          { do: <>The median of the best: <M>{r`F^{10} = 0.5`}</M>.</>, math: r`F = 0.5^{1/10} \approx 0.9330` },
        ]}
        check={<>One setting alone beats 0.85 in 10% of cases, the best of ten in 65%. And the median of the best sits at the 93rd percentile of a single setting. So the winner of a search nearly always looks better than it really is.</>}
      />
    ),
  },
  {
    id: "f-b2",
    band: 2,
    statement: (
      <>For a variable that cannot be negative, the mean can be read from the CDF as the area above it:{" "}
        <M>{String.raw`\mathbb E[X] = \sum_{k \ge 0} P(X > k)`}</M> for whole numbers and{" "}
        <M>{String.raw`\int_0^\infty (1 - F(x))\,dx`}</M> in general. Use it to find the mean number of retries when 0, 1, 2
        and 3 retries have probabilities 0.5, 0.3, 0.15 and 0.05, and the mean of a latency with{" "}
        <M>{String.raw`F(t) = 1 - e^{-t/50}`}</M>.</>
    ),
    answer: String.raw`0.75,\ \ 50`,
    verify: "0.75, 50",
    solution: (
      <Solve
        idea={<>There’s a second way to get a mean: add up the <strong>tails</strong> <M>{r`P(X > k)`}</M>. Why does it work? A value of 3 is counted once in “more than 0”, once in “more than 1” and once in “more than 2”, so three times in all. For a continuous variable the sum becomes an integral.</>}
        steps={[
          { do: <>For a count, the mean is the sum of the tails. So write down the chance of more than 0, 1 and 2.</>, math: r`P(X > 0) = 0.5, \qquad P(X > 1) = 0.2, \qquad P(X > 2) = 0.05` },
          { do: <>Add these three.</>, math: r`0.5 + 0.2 + 0.05 = 0.75` },
          { do: <>For the latency the tail is <M>{r`1 - F(t) = e^{-t/50}`}</M>.</>, math: r`\int_0^\infty e^{-t/50}\,dt = \left[-50e^{-t/50}\right]_0^\infty = 50` },
        ]}
        check={<>The usual way for the retries: <M>{r`0 \cdot 0.5 + 1 \cdot 0.3 + 2 \cdot 0.15 + 3 \cdot 0.05 = 0.3 + 0.3 + 0.15 = 0.75`}</M>. The same.</>}
      />
    ),
  },
  {
    id: "f-b3",
    band: 2,
    statement: (
      <>A model is claimed to be right 90% of the time, and you will test the claim on 20 new cases. Under the claim,
        the number right <M>K</M> has <M>{String.raw`P(K = k) = \binom{20}{k}0.9^k\,0.1^{20-k}`}</M>. Find the largest{" "}
        <M>c</M> with <M>{String.raw`P(K \le c) \le 0.05`}</M>, the actual probability of <M>{String.raw`K \le c`}</M>, and
        the chance of a score of 16 or lower.</>
    ),
    answer: String.raw`c = 15,\ \ P(K \le 15) = 0.0432,\ \ P(K \le 16) = 0.133`,
    verify: "15, 0.0432, 0.133",
    solution: (
      <Solve
        idea={<>You want a rule “reject the claim if at most <M>{r`c`}</M> are right”, and it should wrongly reject a true claim in at most 5% of cases. So look for the largest <M>{r`c`}</M> with <M>{r`F(c) \le 0.05`}</M>. The low values have tiny chances, so it’s quicker to start from the top and use the opposite.</>}
        steps={[
          { do: <>The chances from the top, under the claim of 90%.</>, math: r`P(20) = 0.1216, \quad P(19) = 0.2702, \quad P(18) = 0.2852, \quad P(17) = 0.1901` },
          { do: <>At most 16 is the opposite of 17 or more.</>, math: r`F(16) = 1 - (0.1216 + 0.2702 + 0.2852 + 0.1901) = 1 - 0.8671 \approx 0.133`, why: <>That’s more than 0.05. Too much.</> },
          { do: <>Take the bar of 16 away as well. <M>{r`P(16) = 0.0898`}</M>.</>, math: r`F(15) = 0.1330 - 0.0898 = 0.0432`, why: <>Below 0.05. So <M>{r`c = 15`}</M>.</> },
        ]}
        check={<>The CDF jumps from 4.3% straight to 13.3%. So with 20 cases there’s no rule that rejects in exactly 5% of cases. And the average number right is 18, so 15 is already quite low: about 2.2 standard deviations of 1.34 below.</>}
      />
    ),
  },
  {
    id: "f-b4",
    band: 2,
    statement: (
      <>For the number right <M>K</M> on a test set of 500 from the world: <M>{String.raw`F(407) = 0.0450`}</M>,{" "}
        <M>{String.raw`F(408) = 0.0573`}</M>, <M>{String.raw`F(414) = 0.1944`}</M>, <M>{String.raw`F(415) = 0.2292`}</M>,{" "}
        <M>{String.raw`F(429) = 0.8389`}</M>, <M>{String.raw`F(430) = 0.8680`}</M>. Find{" "}
        <M>{String.raw`P(408 \le K \le 430)`}</M>, <M>{String.raw`P(K \ge 415)`}</M> and <M>{String.raw`P(K > 429)`}</M>.</>
    ),
    answer: String.raw`0.8230,\ \ 0.8056,\ \ 0.1611`,
    verify: "0.8230, 0.8056, 0.1611",
    solution: (
      <Solve
        idea={<>The CDF only knows “<strong>at most</strong>”. On whole numbers, “at least 408” is the opposite of “at most 407”, not of “at most 408”. So before you subtract, write down which whole numbers are in.</>}
        steps={[
          { do: <>408 to 430: everything up to 430, without everything up to 407.</>, math: r`F(430) - F(407) = 0.8680 - 0.0450 = 0.8230` },
          { do: <>At least 415: the opposite of at most 414.</>, math: r`1 - F(414) = 1 - 0.1944 = 0.8056` },
          { do: <>More than 429: the opposite of at most 429.</>, math: r`1 - F(429) = 1 - 0.8389 = 0.1611` },
        ]}
        check={<>The tempting readings are <M>{r`F(430) - F(408)`}</M> and <M>{r`1 - F(415)`}</M>. They throw away the bar at the lower end: <M>{r`0.0573 - 0.0450 = 0.0123`}</M> and <M>{r`0.2292 - 0.1944 = 0.0348`}</M>. Two of the six numbers are there only as bait.</>}
      />
    ),
  },

  // ---- band 3 · Outsmart --------------------------------------------------------------
  {
    id: "f-c1",
    band: 3,
    statement: (
      <>Twenty independent experiments each compare a model with a copy of itself, so every difference is luck. Each
        produces a p-value from a continuous test statistic. How many p-values below 0.05 do you expect, and what is the
        chance of at least one?</>
    ),
    hints: [
      <span key="h1">A p-value is a CDF evaluated at the statistic. When the statistic really follows that distribution, what distribution does the p-value have?</span>,
      <span key="h2">F(X) is uniform on [0, 1] when F is continuous. Then &ldquo;at least one&rdquo; is one minus &ldquo;none&rdquo;.</span>,
    ],
    answer: String.raw`1\ \text{expected};\ \ 1 - 0.95^{20} = 0.6415`,
    verify: "1, 0.6415",
    technique: "F(X) is uniform: a p-value under a true null falls below 0.05 with probability 0.05; then the complement for 'at least one'",
    solution: (
      <Solve
        idea={<>If nothing is going on, a <M>{r`p`}</M>-value is <strong>uniform</strong> on 0 to 1: every value is equally likely. So it lands below 0.05 with a chance of exactly 5%. With twenty of them you have twenty tries.</>}
        steps={[
          { do: <>The expected number below 0.05.</>, math: r`20 \cdot 0.05 = 1` },
          { do: <>For “at least one”, take the opposite: all twenty are above 0.05.</>, math: r`0.95^{20} \approx 0.3585` },
          { do: <>Take that away from 1.</>, math: r`1 - 0.3585 = 0.6415` },
        ]}
        check={<>So if you compare twenty things that are all the same, you’ll “find” something in two out of three cases. That’s the problem of many comparisons. With a single test the chance is 5%, with two <M>{r`1 - 0.95^2 = 9.75\%`}</M>.</>}
      />
    ),
  },
  {
    id: "f-c2",
    band: 3,
    statement: (
      <>You have a uniform random number <M>U</M> and want draws from other distributions. Using <M>{String.raw`U = 0.3`}</M>,
        produce a latency from <M>{String.raw`F(t) = 1 - e^{-t/50}`}</M>. Using <M>{String.raw`U = 0.83`}</M>, produce a
        number of retries from the table 0, 1, 2, 3 with probabilities 0.5, 0.3, 0.15, 0.05.</>
    ),
    hints: [
      <span key="h1">Feed U into the quantile function. Why does Q(U) have CDF F?</span>,
      <span key="h2">For the table, Q(u) is the smallest value whose CDF reaches u. Build the running totals.</span>,
    ],
    answer: String.raw`17.83;\ \ 2`,
    verify: "17.83, 2",
    technique: "inverse transform: Q(U) has CDF F, with Q the smallest x such that F(x) ≥ u",
    solution: (
      <Solve
        idea={<>Every distribution can be made from uniform random numbers: put the uniform number <M>{r`U`}</M> into the <strong>inverse</strong> of the CDF. For a formula, solve <M>{r`F(t) = U`}</M>. For a table, walk along the running totals and stop at the first that reaches <M>{r`U`}</M>.</>}
        steps={[
          { do: <>Set the CDF equal to the random number 0.3, and get the power by itself.</>, math: r`1 - e^{-t/50} = 0.3 \quad\Rightarrow\quad e^{-t/50} = 0.7` },
          { do: <>Take the logarithm on both sides, and multiply by <M>{r`-50`}</M>.</>, math: r`t = -50\ln 0.7 = 50 \cdot 0.35667 \approx 17.83` },
          { do: <>The running totals of the table.</>, math: r`0.5, \quad 0.8, \quad 0.95, \quad 1` },
          { do: <>0.83 is above 0.8 and below 0.95. So it stops at the third entry.</>, math: r`2 \text{ retries}` },
        ]}
        check={<>Which <M>{r`U`}</M> give 2 retries? All between 0.8 and 0.95. That’s a stretch of 0.15, exactly the probability in the table. Libraries draw random numbers with given probabilities in just this way.</>}
      />
    ),
  },
  {
    id: "f-c3",
    band: 3,
    statement: (
      <>A request goes to five replicas of a model server at once, and the fastest answer is used. Each replica&rsquo;s
        latency independently has <M>{String.raw`F(t) = 1 - e^{-t/50}`}</M> milliseconds. Find the median of the fastest
        answer, and the chance it arrives within 5 ms.</>
    ),
    hints: [
      <span key="h1">&ldquo;The fastest is slower than t&rdquo; means something about all five. Work with P(min &gt; t).</span>,
      <span key="h2">P(min &gt; t) = (1 − F(t))⁵ = e^(−5t/50). Then invert.</span>,
    ],
    answer: String.raw`6.931\ \text{ms};\ \ 0.3935`,
    verify: "6.931, 0.3935",
    technique: "the minimum exceeds t only if every one does: F_min = 1 − (1 − F)ⁿ",
    solution: (
      <Solve
        idea={<>The fastest of five takes longer than <M>{r`t`}</M> only if <strong>all five</strong> do. So multiply the tails. For exponentials, that adds up the rates, and the result is an exponential again, five times as fast.</>}
        steps={[
          { do: <>The fastest takes longer than <M>{r`t`}</M> only if all five do. So multiply the five tails.</>, math: r`P(\min > t) = \left(e^{-t/50}\right)^5 = e^{-t/10}` },
          { do: <>The median: set it to one half.</>, math: r`e^{-t/10} = 0.5 \quad\Rightarrow\quad t = 10\ln 2 \approx 6.931` },
          { do: <>“Within 5 ms” is the opposite of “longer than 5 ms”.</>, math: r`1 - e^{-5/10} = 1 - 0.60653 \approx 0.3935` },
        ]}
        check={<>One replica has the median <M>{r`50\ln 2 = 34.66`}</M> ms, five times as long. So asking five at once cuts the wait to a fifth. That’s the rule for the maximum turned round: for the largest multiply the CDFs, for the smallest multiply the tails.</>}
      />
    ),
  },
  {
    id: "f-c4",
    band: 3,
    statement: (
      <>Suppose the probability a model gives the true class, <M>P</M>, has CDF <M>{String.raw`G(p) = p^3`}</M> on{" "}
        <M>{String.raw`[0, 1]`}</M>. The loss is <M>{String.raw`L = -\ln P`}</M>. Find the median and the 90th percentile of{" "}
        <M>L</M>, and <M>{String.raw`P(L > 1)`}</M>.</>
    ),
    hints: [
      <span key="h1">−ln is decreasing. A large loss comes from a small P. Which quantile of P matches the 90th percentile of L?</span>,
      <span key="h2">Q_L(u) = −ln Q_P(1 − u), and L &gt; 1 exactly when P &lt; e^(−1).</span>,
    ],
    answer: String.raw`\tfrac{\ln 2}{3} = 0.2310,\ \ \tfrac{\ln 10}{3} = 0.7675,\ \ e^{-3} = 0.0498`,
    verify: "0.2310, 0.7675, 0.0498",
    technique: "quantiles follow a monotone map; a decreasing one swaps u for 1 − u",
    solution: (
      <Solve
        idea={<>The loss is a <strong>falling</strong> function of <M>{r`P`}</M>: a high probability means a low loss. So the order is turned round. The 90th percentile of the loss belongs to the 10th percentile of <M>{r`P`}</M>. Find the percentiles of <M>{r`P`}</M> first, and then send them through <M>{r`-\ln`}</M>.</>}
        steps={[
          { do: <>The percentiles of <M>{r`P`}</M> come from <M>{r`p^3 = u`}</M>, so <M>{r`p = u^{1/3}`}</M>.</> },
          { do: <>The median of <M>{r`L`}</M> belongs to the median of <M>{r`P`}</M>.</>, math: r`-\ln\left(0.5^{1/3}\right) = -\frac13\ln 0.5 = \frac{0.693147}{3} \approx 0.2310` },
          { do: <>The 90th percentile of <M>{r`L`}</M> belongs to the 10th of <M>{r`P`}</M>.</>, math: r`-\frac13\ln 0.1 = \frac{2.302585}{3} \approx 0.7675` },
          { do: <><M>{r`L > 1`}</M> means <M>{r`-\ln P > 1`}</M>, so <M>{r`P < e^{-1}`}</M>.</>, math: r`G(e^{-1}) = (e^{-1})^3 = e^{-3} \approx 0.0498` },
        ]}
        check={<>Find the whole CDF of the loss: <M>{r`P(L > \ell) = P(P < e^{-\ell}) = e^{-3\ell}`}</M>. That’s an exponential with rate 3, and its median is <M>{r`\tfrac{\ln 2}{3} = 0.231`}</M>. It fits.</>}
      />
    ),
  },
];
