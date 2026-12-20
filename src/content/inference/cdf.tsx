import { M, MathBlock } from "@/components/Math";
import type { Problem } from "@/components/Practice";

// Practice set for statistical-inference/the-cdf, to the standard in docs/math-pedagogy-plan.md §5.
// Every `verify` field is parsed out of this file by scripts/math_check.py, which recomputes the
// answer from the statement and fails on a mismatch.
//
// Conventions, as the page states them: F(x) = P(X ≤ x), and the quantile Q(u) is the smallest x
// with F(x) ≥ u.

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
      <>
        <p>Add the probabilities from the left to get the CDF at each value:</p>
        <MathBlock>{String.raw`F(0) = 0.1, \quad F(1) = 0.4, \quad F(2) = 0.8, \quad F(3) = 1.`}</MathBlock>
        <p>Then each question is one or two readings:</p>
        <MathBlock>{String.raw`\begin{gathered} P(X \le 2) = F(2) = 0.8, \\ P(X > 1) = 1 - F(1) = 0.6, \\ P(X = 2) = F(2) - F(1) = 0.4. \end{gathered}`}</MathBlock>
        <p>
          <strong>Check:</strong> the last answer is the probability you started with for 2, recovered as the height
          of the CDF&rsquo;s jump there. A discrete CDF stores the whole distribution in its jumps.
        </p>
      </>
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
      <>
        <MathBlock>{String.raw`P(15 < T \le 22) = F(22) - F(15) = \frac{12}{20} - \frac{5}{20} = 0.35.`}</MathBlock>
        <p>For the percentile, solve <M>{String.raw`F(t) = 0.9`}</M>:</p>
        <MathBlock>{String.raw`\frac{t - 10}{20} = 0.9 \;\Rightarrow\; t = 28.`}</MathBlock>
        <p>
          <strong>Check:</strong> the 7 minutes from 15 to 22 are 7 of the 20 the time can take, and an even spread
          gives each minute the same share: <M>{String.raw`7/20 = 0.35`}</M>. Nine runs in ten finish by 28 minutes,
          which leaves the last 2 of the 20 minutes for the slowest tenth.
        </p>
      </>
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
      <>
        <MathBlock>{String.raw`\begin{gathered} P(0.2 < L \le 1) = F(1) - F(0.2) = 0.9010 - 0.5310 = 0.3700, \\ P(L > 2) = 1 - F(2) = 0.0341. \end{gathered}`}</MathBlock>
        <p>
          <strong>Check:</strong> set the lab to one case&rsquo;s loss and the between question, with{" "}
          <M>{String.raw`a = 0.2`}</M> and <M>{String.raw`b = 1`}</M>. The shaded area and the bracket on the CDF both
          read 0.3699; the lab works from unrounded values, and the last digit is the table&rsquo;s rounding. Note that <M>{String.raw`F(0.5)`}</M> was not needed: a CDF answers an interval question with
          its two endpoints alone.
        </p>
      </>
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
      <>
        <p>A continuous, strictly increasing CDF is inverted by solving <M>{String.raw`F(x) = u`}</M>:</p>
        <MathBlock>{String.raw`x^3 = u \;\Rightarrow\; Q(u) = u^{1/3}, \qquad Q(0.5) = 0.7937, \qquad Q(0.1) = 0.4642.`}</MathBlock>
        <p>The density is the slope of the CDF: <M>{String.raw`f(x) = F'(x) = 3x^2`}</M>.</p>
        <p>
          <strong>Check:</strong> the density grows toward 1, so the mass is crowded at the top and even the 10th
          percentile sits almost halfway up the range. <M>{String.raw`0.4642^3 = 0.1000`}</M>.
        </p>
      </>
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
      <>
        <p>
          <M>X</M> counts successes in 4 fair trials, so <M>{String.raw`P(X = k) = \binom4k/16`}</M>: that is 1, 4, 6,
          4 and 1 sixteenths, and <M>{String.raw`F(1) = 5/16`}</M>, <M>{String.raw`F(2) = 11/16`}</M>,{" "}
          <M>{String.raw`F(3) = 15/16`}</M>. Turn each event into a CDF reading, minding the inequalities:
        </p>
        <MathBlock>{String.raw`\begin{gathered} P(X \ge 3) = 1 - F(2) = \tfrac{5}{16} = 0.3125, \\ P(1 < X < 4) = P(X \le 3) - P(X \le 1) = F(3) - F(1) = \tfrac{10}{16} = 0.625. \end{gathered}`}</MathBlock>
        <p>
          <strong>Check:</strong> list them. Three or more wins happen 4 + 1 = 5 ways out of 16, and 2 or 3 wins 6 + 4
          = 10 ways. A change that does nothing wins on at least three of four seeds almost a third of the time.
        </p>
      </>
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
      <>
        <p>
          The best is at most 0.85 only if every one of the ten is. So the CDF of the maximum is the single CDF raised
          to the tenth power:
        </p>
        <MathBlock>{String.raw`P(\max \le 0.85) = 0.9^{10} = 0.3487, \qquad P(\max > 0.85) = 0.6513.`}</MathBlock>
        <p>The best one&rsquo;s median is where <M>{String.raw`F(x)^{10} = 0.5`}</M>:</p>
        <MathBlock>{String.raw`F(x) = 0.5^{1/10} = 0.9330.`}</MathBlock>
        <p>
          <strong>Check:</strong> a score that one setting beats only one time in ten is beaten by the best of ten
          about two times in three. Picking the best of many is picking from the top tail, which is why the winner of a
          search looks better than it will be on fresh data, and why that comes back in the last chapter.
        </p>
      </>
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
      <>
        <p>The tails are <M>{String.raw`P(X > 0) = 0.5`}</M>, <M>{String.raw`P(X > 1) = 0.2`}</M>, <M>{String.raw`P(X > 2) = 0.05`}</M> and 0 after that:</p>
        <MathBlock>{String.raw`\mathbb E[X] = 0.5 + 0.2 + 0.05 = 0.75, \qquad \mathbb E[T] = \int_0^\infty e^{-t/50}\,dt = 50.`}</MathBlock>
        <p>
          <strong>Check:</strong> the retries answer matches the direct sum{" "}
          <M>{String.raw`0 \times 0.5 + 1 \times 0.3 + 2 \times 0.15 + 3 \times 0.05 = 0.75`}</M> from the last-but-one
          page. The tail sum works because a value of 3 is counted once in each of <M>{String.raw`P(X>0)`}</M>,{" "}
          <M>{String.raw`P(X>1)`}</M> and <M>{String.raw`P(X>2)`}</M>: three times, as its size requires.
        </p>
      </>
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
      <>
        <p>The left tail is tiny, so work from the top and use the complement:</p>
        <MathBlock>{String.raw`P(20) = 0.1216,\ P(19) = 0.2702,\ P(18) = 0.2852,\ P(17) = 0.1901,\ P(16) = 0.0898,`}</MathBlock>
        <MathBlock>{String.raw`\begin{gathered} F(16) = 1 - (0.1216 + 0.2702 + 0.2852 + 0.1901) = 0.1330, \\ F(15) = 0.1330 - 0.0898 = 0.0432. \end{gathered}`}</MathBlock>
        <p>
          <M>{String.raw`F(15) \le 0.05 < F(16)`}</M>, so <M>{String.raw`c = 15`}</M>: a rule that rejects the claim
          at 15 or fewer right is wrong about a true claim 4.32% of the time, not 5%.
        </p>
        <p>
          <strong>Check:</strong> the 5% quantile is <M>{String.raw`Q(0.05) = 16`}</M>, the smallest score with{" "}
          <M>{String.raw`F \ge 0.05`}</M>, one above the critical value. The CDF jumps from 0.0432 straight to 0.1330,
          and no rule on 20 cases rejects a true claim exactly 5% of the time.
        </p>
      </>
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
      <>
        <p>
          Every event has to become &ldquo;at most something&rdquo;. On whole numbers, <M>{String.raw`K \ge 408`}</M> is
          the complement of <M>{String.raw`K \le 407`}</M>, and <M>{String.raw`K > 429`}</M> the complement of{" "}
          <M>{String.raw`K \le 429`}</M>:
        </p>
        <MathBlock>{String.raw`\begin{gathered} P(408 \le K \le 430) = F(430) - F(407) = 0.8230, \\ P(K \ge 415) = 1 - F(414) = 0.8056, \\ P(K > 429) = 1 - F(429) = 0.1611. \end{gathered}`}</MathBlock>
        <p>
          <strong>Check:</strong> the tempting wrong readings, <M>{String.raw`F(430) - F(408)`}</M> and{" "}
          <M>{String.raw`1 - F(415)`}</M>, drop the endpoint&rsquo;s own probability: 0.0123 and 0.0348. On a discrete
          variable, &le; and &lt; differ by a whole jump; two of the six numbers given were there to tempt you.
        </p>
      </>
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
      <>
        <p>
          If <M>X</M> has a continuous CDF <M>F</M>, then <M>{String.raw`P(F(X) \le u) = u`}</M> for every{" "}
          <M>u</M>: <M>{String.raw`F(X)`}</M> is uniform on <M>{String.raw`[0, 1]`}</M> (the proof is at the bottom of
          the page). With nothing going on, each p-value is such an <M>{String.raw`F(X)`}</M>, so each lands below
          0.05 with probability exactly 0.05:
        </p>
        <MathBlock>{String.raw`\mathbb E[\#\{p < 0.05\}] = 20 \times 0.05 = 1, \qquad P(\text{at least one}) = 1 - 0.95^{20} = 0.6415.`}</MathBlock>
        <p>
          <strong>Check:</strong> the page&rsquo;s own 500 test cases pushed through the world&rsquo;s CDF landed
          roughly evenly across ten bins. Two experiments in three &ldquo;find something&rdquo; among twenty that contain
          nothing; the chapter on many comparisons starts here.
        </p>
      </>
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
      <>
        <p>
          <M>{String.raw`Q(U) \le x`}</M> happens exactly when <M>{String.raw`U \le F(x)`}</M>, which has probability{" "}
          <M>{String.raw`F(x)`}</M>, so <M>{String.raw`Q(U)`}</M> has CDF <M>F</M>. For the latency, solve{" "}
          <M>{String.raw`F(t) = 0.3`}</M>:
        </p>
        <MathBlock>{String.raw`1 - e^{-t/50} = 0.3 \;\Rightarrow\; t = -50\ln 0.7 = 17.83.`}</MathBlock>
        <p>
          For the table the running totals are 0.5, 0.8, 0.95, 1. The first to reach 0.83 is 0.95, at 2 retries.
        </p>
        <p>
          <strong>Check:</strong> a <M>U</M> between 0.8 and 0.95 gives 2, which happens 15% of the time, as the
          table asks. numpy&rsquo;s <code>rng.choice</code> with probabilities does exactly this: running totals, a
          uniform number, a search.
        </p>
      </>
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
      <>
        <MathBlock>{String.raw`P(\min > t) = \big(e^{-t/50}\big)^5 = e^{-t/10}, \qquad F_{\min}(t) = 1 - e^{-t/10}.`}</MathBlock>
        <p>The median solves <M>{String.raw`e^{-t/10} = 0.5`}</M>, and the second answer is one reading:</p>
        <MathBlock>{String.raw`t = 10\ln 2 = 6.931\ \text{ms}, \qquad F_{\min}(5) = 1 - e^{-0.5} = 0.3935.`}</MathBlock>
        <p>
          <strong>Check:</strong> the fastest of five is again exponential, with a mean of 10 ms instead of 50; a
          single replica&rsquo;s median is <M>{String.raw`50\ln 2 = 34.66`}</M> ms, five times longer. This is the
          maximum&rsquo;s rule from problem 6 turned upside down.
        </p>
      </>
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
      <>
        <p>
          A decreasing map reverses the order, so the case at rank <M>u</M> from the bottom in <M>L</M> sits at rank{" "}
          <M>{String.raw`1-u`}</M> in <M>P</M>: <M>{String.raw`Q_L(u) = -\ln Q_P(1-u)`}</M>, with{" "}
          <M>{String.raw`Q_P(v) = v^{1/3}`}</M>:
        </p>
        <MathBlock>{String.raw`\begin{gathered} Q_L(0.5) = -\tfrac13\ln 0.5 = 0.2310, \\ Q_L(0.9) = -\tfrac13 \ln 0.1 = 0.7675, \\ P(L > 1) = P(P < e^{-1}) = e^{-3} = 0.0498. \end{gathered}`}</MathBlock>
        <p>
          <strong>Check:</strong> the whole CDF of the loss is <M>{String.raw`P(L \le \ell) = P(P \ge e^{-\ell}) = 1 - e^{-3\ell}`}</M>,
          an exponential with mean <M>{String.raw`1/3`}</M>, and its median <M>{String.raw`\ln 2/3`}</M> agrees. The same
          swap holds in the world: the model is right exactly when it gives the true class more than half, so the
          share of losses at most <M>{String.raw`\ln 2`}</M> is the accuracy, 0.84293. Means do not follow the map:{" "}
          <M>{String.raw`-\ln \mathbb E[P] \ne \mathbb E[L]`}</M>.
        </p>
      </>
    ),
  },
];
