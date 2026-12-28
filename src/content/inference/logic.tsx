import { Solve } from "@/components/Solve";
import { M } from "@/components/Math";
import type { Problem } from "@/components/Practice";

// Practice set for statistical-inference/the-logic-of-a-test, to the standard in docs/math-pedagogy-plan.md §5.
// Every `verify` field is parsed out of this file by scripts/math_check.py, which recomputes the answer from
// the statement and fails on a mismatch.
//
// Conventions, as the page states them: a claim (null hypothesis) fixes p = p₀; the count K is
// Binomial(n, p₀) if the claim is true; one-sided p-values are P(K ≤ k) or P(K ≥ k); the two-sided exact
// p-value is 2 min(P(K ≤ k), P(K ≥ k)), capped at 1; the score statistic is (p̂ − p₀)/√(p₀(1 − p₀)/n), read
// against the standard normal; reject when p ≤ α.

const r = String.raw;

export const LOGIC_PROBLEMS: Problem[] = [
  // ---- band 1 · Apply -----------------------------------------------------------------
  {
    id: "h-a1",
    band: 1,
    statement: (
      <>A model gets 9 of 10 cases right. Test the claim that its accuracy is 0.6 against the alternative that it is
        higher: find the exact one-sided p-value. Is the claim rejected at 0.05? At 0.01?</>
    ),
    answer: String.raw`0.0464;\ \text{rejected at 0.05, not at 0.01}`,
    verify: "0.0464",
    solution: (
      <Solve
        idea={<>A <strong><M>{r`p`}</M>-value</strong> answers one question: if the claim were true, how often would you see a result at least this extreme? Here the claim is an accuracy of 0.6, and “at least this extreme” means 9 or 10 right out of 10. The number right is binomial, so add two terms.</>}
        steps={[
          { do: <>Exactly 9 right: choose the one that’s wrong, 10 ways.</>, math: r`10 \cdot 0.6^9 \cdot 0.4 \approx 0.0403` },
          { do: <>All 10 right: ten times a success with the chance 0.6.</>, math: r`0.6^{10} \approx 0.0060` },
          { do: <>“At least 9 right” means 9 or 10, so add the two.</>, math: r`0.040311 + 0.006047 \approx 0.0464` },
          { do: <>Compare with the two levels: it’s below 0.05, so rejected there. It’s above 0.01, so not rejected there.</> },
        ]}
        check={<>If the accuracy were 0.6, you’d expect about 6 right. 9 or more would happen in less than one of twenty tries. So the claim looks doubtful, but not hopeless.</>}
      />
    ),
  },
  {
    id: "h-a2",
    band: 1,
    statement: (
      <>A test statistic has a standard normal distribution when the claim is true, and comes out at{" "}
        <M>{String.raw`z = -2.1`}</M>. Give the one-sided p-value in the direction of the observation, and the
        two-sided p-value.</>
    ),
    answer: String.raw`0.0179;\ \ 0.0357`,
    verify: "0.0179, 0.0357",
    solution: (
      <Solve
        idea={<>The one-sided <M>{r`p`}</M>-value is the area in <strong>one</strong> tail, in the direction you saw. The two-sided one counts results that are equally extreme on the other side too, so it’s twice as large. The bell curve is symmetric.</>}
        steps={[
          { do: <>In the direction of the observation: the area below <M>{r`-2.1`}</M>. By symmetry it’s the area above 2.1.</>, math: r`\Phi(-2.1) = 1 - \Phi(2.1) = 1 - 0.98214 \approx 0.0179` },
          { do: <>For the two-sided value, both directions count. So double it.</>, math: r`2 \cdot 0.017864 \approx 0.0357` },
        ]}
        check={<>The two-sided cutoff for 5% is 1.96, and 2.1 is just beyond. So the two-sided value must be just below 0.05. It is.</>}
      />
    ),
  },
  {
    id: "h-a3",
    band: 1,
    statement: (
      <>A team rejects the claim &ldquo;the accuracy is 0.8&rdquo; whenever 10 test cases show 5 or fewer right. How
        often does this rule reject the claim when it is true?</>
    ),
    answer: String.raw`0.0328`,
    verify: "0.0328",
    solution: (
      <Solve
        idea={<>A rule that rejects too easily raises false alarms. The <strong>type I error</strong> is: rejecting a claim that’s true. So assume that the claim is true (accuracy 0.8), and work out how often the rule “5 or fewer right” is met.</>}
        steps={[
          { do: <>Exactly 5 right: choose which 5, and multiply the chances.</>, math: r`\binom{10}{5} \cdot 0.8^5 \cdot 0.2^5 = 252 \cdot 0.32768 \cdot 0.00032 \approx 0.0264` },
          { do: <>Exactly 4 right goes in the same way.</>, math: r`\binom{10}{4} \cdot 0.8^4 \cdot 0.2^6 = 210 \cdot 0.4096 \cdot 0.000064 \approx 0.0055` },
          { do: <>3, 2, 1 and 0 right add very little.</>, math: r`0.000786 + 0.000074 + 0.000004 + 0.0000001 \approx 0.0009` },
          { do: <>Add the chances of all results that lead to a rejection.</>, math: r`0.026424 + 0.005505 + 0.000864 \approx 0.0328` },
        ]}
        check={<>With a true accuracy of 0.8 you’d expect 8 right with a standard deviation of 1.26. 5 is 2.4 standard deviations below. So a small number like 3% fits.</>}
      />
    ),
  },
  {
    id: "h-a4",
    band: 1,
    statement: (
      <>Wilson&rsquo;s 95% interval for 45 right out of 50 is 0.7864 to 0.9565. Without computing any p-value, which of
        the claims 0.75, 0.80, 0.95 and 0.97 does the two-sided score test reject at 0.05?</>
    ),
    answer: String.raw`0.75\ \text{and}\ 0.97`,
    verify: "0.75, 0.97",
    solution: (
      <Solve
        idea={<>An interval and a test belong together. Wilson’s 95% interval is exactly the list of claims that the score test does <strong>not</strong> reject at 5%. So you only have to look which claims lie inside.</>}
        steps={[
          { do: <>The interval runs from 0.7864 to 0.9565. Inside are 0.80 and 0.95.</> },
          { do: <>Outside are</>, math: r`0.75 \quad \text{and} \quad 0.97`, why: <>Those two are rejected.</> },
        ]}
        check={<>Test two of them with the score test. For 0.97: <M>{r`\tfrac{0.9 - 0.97}{\sqrt{0.97 \cdot 0.03/50}} = \tfrac{-0.07}{0.024125} \approx -2.90`}</M>, beyond <M>{r`-1.96`}</M>. For 0.95: <M>{r`\tfrac{-0.05}{0.030822} \approx -1.62`}</M>, not beyond. It fits.</>}
      />
    ),
  },
  {
    id: "h-a5",
    band: 1,
    statement: (
      <>When the claim is true and the statistic is continuous, the p-value is equally likely to fall anywhere between 0
        and 1. A true claim is tested on 200 independent test sets. How many p-values do you expect below 0.05, and how
        many between 0.4 and 0.6?</>
    ),
    answer: String.raw`10;\ \ 40`,
    verify: "10, 40",
    solution: (
      <Solve
        idea={<>If the claim is true, every <M>{r`p`}</M>-value between 0 and 1 is <strong>equally likely</strong>. So the share that falls into a stretch is just the length of the stretch.</>}
        steps={[
          { do: <>Below 0.05 is a stretch of length 0.05.</>, math: r`200 \cdot 0.05 = 10` },
          { do: <>From 0.4 to 0.6 is a stretch of length 0.2.</>, math: r`200 \cdot 0.2 = 40` },
        ]}
        check={<>So 10 true claims are rejected, just by bad luck. That’s what “level 5%” means, and it’s why a single <M>{r`p`}</M> below 0.05 among many tests says very little.</>}
      />
    ),
  },

  // ---- band 2 · Combine ---------------------------------------------------------------
  {
    id: "h-b1",
    band: 2,
    statement: (
      <>The claim <M>{String.raw`p = 0.9`}</M> is tested against <M>{String.raw`p < 0.9`}</M> on 30 cases with the
        exact test at <M>{String.raw`\alpha = 0.05`}</M>. What is the largest count that rejects the claim, and how
        often does the test reject it when it is true?</>
    ),
    answer: String.raw`K \le 23;\ \ 0.0258`,
    verify: "23, 0.0258",
    solution: (
      <Solve
        idea={<>The claim is 0.9, and you reject if there are too <strong>few</strong> right. Add up the chances from the bottom under the claim, and stop before the total passes 5%. The count is a whole number, so you usually can’t hit 5% exactly.</>}
        steps={[
          { do: <>With 30 cases and accuracy 0.9, a computer gives</>, math: r`P(K \le 23) \approx 0.0258, \qquad P(K = 24) \approx 0.0474` },
          { do: <>Taking 24 in as well would be too much.</>, math: r`0.0258 + 0.0474 = 0.0732 > 0.05` },
          { do: <>So the largest rejecting count is 23, and the true false alarm rate is</>, math: r`0.0258` },
        ]}
        check={<>You’d expect 27 right with a standard deviation of <M>{r`\sqrt{30 \cdot 0.9 \cdot 0.1} \approx 1.64`}</M>. 23 is 2.4 below. The test is stricter than its label: 2.6% instead of 5%, because the next step would jump over the limit.</>}
      />
    ),
  },
  {
    id: "h-b2",
    band: 2,
    statement: (
      <>For the rule in problem 6, how often does it reject the claim when the true accuracy is 0.8? What is its type II
        error rate there?</>
    ),
    answer: String.raw`0.3930;\ \ 0.6070`,
    verify: "0.3930, 0.6070",
    solution: (
      <Solve
        idea={<>Now the claim is <strong>wrong</strong>: the model is really 0.8 accurate. The rule stays the same, reject at 23 or fewer. How often does it notice? And how often does it miss? Missing a wrong claim is the <strong>type II error</strong>.</>}
        steps={[
          { do: <>With 30 cases and accuracy 0.8, a computer adds up the chances of 0 to 23.</>, math: r`P(K \le 23) \approx 0.3930` },
          { do: <>It misses in all other cases.</>, math: r`1 - 0.3930 = 0.6070` },
        ]}
        check={<>At 0.8 you’d expect 24 right with a standard deviation of <M>{r`\sqrt{30 \cdot 0.8 \cdot 0.2} \approx 2.19`}</M>. The limit 23 is just below the middle, so somewhat less than half of the results fall there. A model that’s 10 points worse than claimed slips through in 61% of cases. 30 cases are too few.</>}
      />
    ),
  },
  {
    id: "h-b3",
    band: 2,
    statement: (
      <>An analyst computes both one-sided p-values and reports the smaller, rejecting when it is at most 0.05. Their
        statistic is standard normal when the claim is true and comes out at <M>{String.raw`z = 1.8`}</M>. What do they
        report, and what is the two-sided p-value? When the claim is true, how often does their habit reject it?</>
    ),
    answer: String.raw`0.0359;\ \ 0.0719;\ \ 0.10`,
    verify: "0.0359, 0.0719, 0.10",
    solution: (
      <Solve
        idea={<>Looking at both tails and reporting the smaller one is a trick, even if it’s not meant as one. If either side can trigger a rejection, both sides count. So the honest value is the two-sided one, and the habit has twice the false alarms.</>}
        steps={[
          { do: <>The analyst reports only the tail in the direction that came out.</>, math: r`P(Z \ge 1.8) = 1 - \Phi(1.8) \approx 0.0359` },
          { do: <>The honest two-sided value.</>, math: r`2 \cdot 0.03593 \approx 0.0719` },
          { do: <>The habit rejects if either tail is at most 5%. Under a true claim that’s</>, math: r`2 \cdot 0.05 = 0.10` },
        ]}
        check={<>0.0359 looks significant, 0.0719 doesn’t. The same data. The page’s cell measures the habit on the exact test: 8.7% false alarms against 4.3% for the honest version. Decide the direction before you look.</>}
      />
    ),
  },
  {
    id: "h-b4",
    band: 2,
    statement: (
      <>Five fold scores have mean 0.8300 and standard deviation 0.0235. A claim says the model&rsquo;s cross-validated
        accuracy is 0.86. With <M>{String.raw`t = (\bar x - \mu_0)/(s/\sqrt 5)`}</M>, 4 degrees of freedom and a
        two-sided 5% critical value of 2.776, is the claim rejected? Compare with the 95% t-interval, 0.8008 to
        0.8592.</>
    ),
    answer: String.raw`t = -2.855;\ \text{rejected}`,
    verify: "-2.855",
    solution: (
      <Solve
        idea={<>How many standard errors is the measured mean away from the claim? The standard error of the mean of five folds is <M>{r`\tfrac{s}{\sqrt5}`}</M>. If the distance is more than the cutoff 2.776, the claim is rejected.</>}
        steps={[
          { do: <>The standard error of the mean is the spread divided by the root of 5.</>, math: r`\frac{0.0235}{\sqrt5} \approx 0.01051` },
          { do: <>The statistic is the distance from the claim in standard errors.</>, math: r`t = \frac{0.8300 - 0.86}{0.0105095} \approx -2.855` },
          { do: <>Compare the size.</>, math: r`2.855 > 2.776`, why: <>Rejected, but only just.</> },
        ]}
        check={<>The interval says the same: it stops at 0.8592, and 0.86 lies just outside. The upper end is <M>{r`0.83 + 2.776 \cdot 0.01051 = 0.8592`}</M>, exactly the claim at which <M>{r`t`}</M> would be <M>{r`-2.776`}</M>.</>}
      />
    ),
  },

  // ---- band 3 · Hard ------------------------------------------------------------------
  {
    id: "h-c1",
    band: 3,
    statement: (
      <>On 5 cases, the claim <M>{String.raw`p = 0.5`}</M> is tested against <M>{String.raw`p > 0.5`}</M> with the exact
        p-value <M>{String.raw`P(K \ge k)`}</M>. If the claim is true, how often is the p-value at most 0.05? How often
        at most 0.2?</>
    ),
    hints: [
      <span key="h1">The p-value is a function of the count. List it for k = 5, 4, 3, …: 1/32, 6/32, 16/32, …</span>,
      <span key="h2">p ≤ 0.05 only when k = 5; p ≤ 0.2 when k is 4 or 5. Add the chances of those counts.</span>,
    ],
    answer: String.raw`0.03125;\ \ 0.1875`,
    verify: "0.03125, 0.1875",
    technique: "a p-value is a function of the count: list the counts, then add the chances of those with a small enough p-value",
    solution: (
      <Solve
        idea={<>With 5 cases there are only six possible results, so there are only six possible <M>{r`p`}</M>-values. They can’t be spread evenly over 0 to 1. List them, and see how much probability lies at or below each level.</>}
        steps={[
          { do: <>All 5 right, and 4 or more right.</>, math: r`P(K \ge 5) = \frac{1}{32} = 0.03125, \qquad P(K \ge 4) = \frac{6}{32} = 0.1875` },
          { do: <>The next one is already large.</>, math: r`P(K \ge 3) = \frac{16}{32} = 0.5` },
          { do: <>A <M>{r`p`}</M>-value of at most 0.05 happens only for <M>{r`K = 5`}</M>.</>, math: r`P(K = 5) = 0.03125` },
          { do: <>At most 0.2 happens for <M>{r`K = 4`}</M> or 5.</>, math: r`P(K \ge 4) = 0.1875` },
        ]}
        check={<>For a continuous statistic you’d get exactly 0.05 and 0.2. Here you get less. So an exact test on a few cases is stricter than its label. At a level of 1% it could never reject at all.</>}
      />
    ),
  },
  {
    id: "h-c2",
    band: 3,
    statement: (
      <>The one-sided score test of <M>{String.raw`p = p_0`}</M> against <M>{String.raw`p > p_0`}</M> rejects at 5% when{" "}
        <M>{String.raw`(\hat p - p_0)/\sqrt{p_0(1-p_0)/n} \ge 1.645`}</M>. For your test set&rsquo;s 412 of 500, find the
        smallest claim it does not reject: a one-sided 95% lower bound on the accuracy.</>
    ),
    hints: [
      <span key="h1">On the boundary, square both sides: (p̂ − p₀)² = z²p₀(1 − p₀)/n. That is the last page&rsquo;s quadratic with z = 1.645.</span>,
      <span key="h2">Use Wilson&rsquo;s formula with z² = 2.706025 and take the lower root. Claims above p̂ are never rejected by this side.</span>,
    ],
    answer: String.raw`0.7943`,
    verify: "0.7943",
    technique: "invert the test: a one-sided test gives a one-sided bound",
    solution: (
      <Solve
        idea={<>A one-sided test gives a one-sided bound: the smallest claim that isn’t rejected. For the score test there’s a formula like Wilson’s, with 1.645 in place of 1.96. The centre is pulled a little towards a half, and then you go down by the half-width. <M>{r`1.645^2 = 2.706`}</M>.</>}
        steps={[
          { do: <>Solving the condition for <M>{r`p`}</M> gives an interval. Its centre is</>, math: r`\frac{0.824 + \frac{2.706}{2 \cdot 500}}{1 + \frac{2.706}{500}} = \frac{0.826706}{1.005412} \approx 0.82226` },
          { do: <>The root in the half-width.</>, math: r`\sqrt{\frac{0.824 \cdot 0.176}{500} + \frac{2.706}{4 \cdot 500^2}} = \sqrt{0.000290048 + 0.000002706} \approx 0.017110` },
          { do: <>The half-width is the root times 1.645, divided by the same number as in the centre.</>, math: r`\frac{1.645}{1.005412} \cdot 0.017110 \approx 0.02799` },
          { do: <>Only the lower end is wanted, so go down from the centre.</>, math: r`0.82226 - 0.02799 \approx 0.7943` },
        ]}
        check={<>The exact bound from the binomial is 0.7936, very close. In words: with 95% confidence the model is at least 79.4% accurate. The truth in this world is 0.843, well above.</>}
      />
    ),
  },
  {
    id: "h-c3",
    band: 3,
    statement: (
      <>A team tests a claim that is in fact true. If the p-value is above 0.05 they draw a fresh, independent test set
        and test again, stopping at the first rejection or after two tries. Taking each p-value as uniform, how often do
        they end up rejecting the claim? With up to five tries?</>
    ),
    hints: [
      <span key="h1">They never reject only if every try fails to reject, and each try fails with chance 0.95, independently.</span>,
      <span key="h2">With m tries the chance of a rejection somewhere is 1 − 0.95^m.</span>,
    ],
    answer: String.raw`0.0975;\ \ 0.2262`,
    verify: "0.0975, 0.2262",
    technique: "under a true claim each p-value is uniform; independent tries multiply the chances of not rejecting",
    solution: (
      <Solve
        idea={<>The team stops at the first success. So look at the opposite: they end <strong>without</strong> a rejection only if every single try stays above 0.05. Each try does that with a chance of 0.95, independently.</>}
        steps={[
          { do: <>The team makes no mistake only if both tests stay quiet. So take that chance away from 1.</>, math: r`1 - 0.95^2 = 1 - 0.9025 = 0.0975` },
          { do: <>With five tries, all five have to stay quiet.</>, math: r`1 - 0.95^5 = 1 - 0.77378 \approx 0.2262` },
        ]}
        check={<>One try gives <M>{r`1 - 0.95 = 0.05`}</M>, the level they believe they’re using. With 14 tries it passes one half: <M>{r`1 - 0.95^{14} \approx 0.512`}</M>. So “we repeated it until it worked” turns a careful test into a coin flip.</>}
      />
    ),
  },
  {
    id: "h-c4",
    band: 3,
    statement: (
      <>Model A scores 0.83 on 4,000 cases; model B scores 0.90 on 60 cases. Each is tested against the claim
        &ldquo;accuracy 0.80&rdquo; with <M>{String.raw`z = (\hat p - 0.8)/\sqrt{0.8 \times 0.2/n}`}</M>, one-sided.
        Find both values of <M>z</M>. Which p-value is smaller? What <M>z</M> would a perfect 60 out of 60 give?</>
    ),
    hints: [
      <span key="h1">The standard error under the claim is √(0.16/n): 0.00632 on 4,000 cases and 0.0516 on 60.</span>,
      <span key="h2">z is the gap divided by that standard error; for a perfect score the gap is 0.2.</span>,
    ],
    answer: String.raw`4.743,\ 1.936;\ \text{A};\ \ 3.873`,
    verify: "4.743, 1.936, 3.873",
    technique: "a z is the gap divided by the standard error: n moves it as much as the gap does",
    solution: (
      <Solve
        idea={<>A <M>{r`p`}</M>-value mixes two things: how large the gap is, and how many cases there are. <M>{r`z`}</M> is the gap divided by the standard error, and the standard error shrinks with <M>{r`\sqrt n`}</M>. So a tiny gap with many cases can beat a large gap with few.</>}
        steps={[
          { do: <>Model A: the standard error, and then <M>{r`z`}</M>.</>, math: r`\sqrt{\frac{0.16}{4000}} \approx 0.0063246, \qquad \frac{0.83 - 0.80}{0.0063246} \approx 4.743` },
          { do: <>Model B: the same, but the standard error is far larger with 60 cases.</>, math: r`\sqrt{\frac{0.16}{60}} \approx 0.05164, \qquad \frac{0.90 - 0.80}{0.05164} \approx 1.936` },
          { do: <>A perfect score on 60 cases.</>, math: r`\frac{1 - 0.80}{0.05164} \approx 3.873` },
          { do: <>The larger <M>{r`z`}</M> has the smaller <M>{r`p`}</M>-value, so that’s A’s.</> },
        ]}
        check={<>B’s gap is more than three times as large as A’s, and still its <M>{r`p`}</M>-value (0.026) is far larger than A’s (about 0.000001). Even a perfect score couldn’t beat A. So never compare models by their <M>{r`p`}</M>-values. Compare the gaps, with intervals.</>}
      />
    ),
  },
];
