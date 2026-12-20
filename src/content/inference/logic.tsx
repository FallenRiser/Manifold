import { M, MathBlock } from "@/components/Math";
import type { Problem } from "@/components/Practice";

// Practice set for statistical-inference/the-logic-of-a-test, to the standard in docs/math-pedagogy-plan.md §5.
// Every `verify` field is parsed out of this file by scripts/math_check.py, which recomputes the answer from
// the statement and fails on a mismatch.
//
// Conventions, as the page states them: a claim (null hypothesis) fixes p = p₀; the count K is
// Binomial(n, p₀) if the claim is true; one-sided p-values are P(K ≤ k) or P(K ≥ k); the two-sided exact
// p-value is 2 min(P(K ≤ k), P(K ≥ k)), capped at 1; the score statistic is (p̂ − p₀)/√(p₀(1 − p₀)/n), read
// against the standard normal; reject when p ≤ α.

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
      <>
        <p>The p-value is the chance of 9 or more right if the accuracy is 0.6:</p>
        <MathBlock>{String.raw`P(K \ge 9) = 10 \times 0.6^9 \times 0.4 + 0.6^{10} = 0.040311 + 0.006047 = 0.0464.`}</MathBlock>
        <p>It is below 0.05 and above 0.01.</p>
        <p>
          <strong>Check:</strong> under the claim the most likely count is 6. Nine or more right turns up a little less
          than one time in twenty.
        </p>
      </>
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
      <>
        <MathBlock>{String.raw`\Phi(-2.1) = 1 - \Phi(2.1) = 1 - 0.9821 = 0.0179, \qquad 2 \times 0.0179 = 0.0357.`}</MathBlock>
        <p>
          <strong>Check:</strong> <M>{String.raw`|z| = 2.1`}</M> is past 1.96, so the two-sided p-value must be under
          0.05, and it is.
        </p>
      </>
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
      <>
        <MathBlock>{String.raw`\begin{gathered} P(K \le 5) = \sum_{j=0}^{5}\binom{10}{j}0.8^j\,0.2^{10-j} \\ = 0.026424 + 0.005505 + 0.000786 + 0.000074 + 0.000004 + 0.0000001 = 0.0328. \end{gathered}`}</MathBlock>
        <p>That is the rule&rsquo;s type I error rate.</p>
        <p>
          <strong>Check:</strong> the count 5 alone carries 0.0264 of it. The rule is a test at level 0.05, and it is
          also a test at any level down to 0.0328.
        </p>
      </>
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
      <>
        <p>
          Wilson&rsquo;s interval is exactly the set of claims the score test does not reject at 0.05. 0.80 and 0.95
          are inside it; 0.75 and 0.97 are outside, so those two are rejected.
        </p>
        <p>
          <strong>Check:</strong> at 0.97,{" "}
          <M>{String.raw`z = (0.9 - 0.97)/\sqrt{0.97 \times 0.03/50} = -0.07/0.0241 = -2.90`}</M>, past &minus;1.96. At
          0.95, <M>{String.raw`z = -0.05/0.0308 = -1.62`}</M>, inside.
        </p>
      </>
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
      <>
        <MathBlock>{String.raw`200 \times 0.05 = 10, \qquad 200 \times (0.6 - 0.4) = 40.`}</MathBlock>
        <p>
          <strong>Check:</strong> ten rejections of a claim that is true, by luck alone. The exact test on 500 cases
          gave 4.3% rather than 5%, since a count moves in steps.
        </p>
      </>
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
      <>
        <p>The test rejects at count <M>k</M> when <M>{String.raw`P(K \le k) \le 0.05`}</M> under the claim:</p>
        <MathBlock>{String.raw`P(K \le 23) = 0.0258, \qquad P(K = 24) = 0.0474, \qquad P(K \le 24) = 0.0732.`}</MathBlock>
        <p>
          So it rejects for 23 or fewer, and a true claim is rejected 2.58% of the time, not 5%: no cut-off gives 5%
          exactly.
        </p>
        <p>
          <strong>Check:</strong> the count most likely under the claim is 27. Rejecting at 24 would push the false
          alarms to 7.3%, over the level.
        </p>
      </>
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
      <>
        <MathBlock>{String.raw`P(K \le 23 \mid p = 0.8) = \sum_{j=0}^{23}\binom{30}{j}0.8^j\,0.2^{30-j} = 0.3930, \qquad 1 - 0.3930 = 0.6070.`}</MathBlock>
        <p>
          A model 10 points worse than claimed slips through 61% of the time.
        </p>
        <p>
          <strong>Check:</strong> at 0.8 the average count is 24 with a standard deviation of{" "}
          <M>{String.raw`\sqrt{30 \times 0.8 \times 0.2} = 2.19`}</M>. The cut-off 23 sits just below the middle, so
          somewhat under half the counts fall at or below it.
        </p>
      </>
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
      <>
        <MathBlock>{String.raw`P(Z \ge 1.8) = 0.0359, \qquad 2 \times 0.0359 = 0.0719.`}</MathBlock>
        <p>
          Their habit rejects whenever either tail is at most 0.05, that is whenever{" "}
          <M>{String.raw`|Z| \ge 1.645`}</M>, which has chance <M>{String.raw`2 \times 0.05 = 0.10`}</M>. It is a
          two-sided test at 0.10 labelled 0.05, and its honest p-value here is 0.0719: not rejected.
        </p>
        <p>
          <strong>Check:</strong> the cell measured the same habit on the exact test at 500 cases: 8.7% false alarms
          against 4.3% for the two-sided test.
        </p>
      </>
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
      <>
        <MathBlock>{String.raw`t = \frac{0.8300 - 0.86}{0.0235/\sqrt 5} = \frac{-0.03}{0.01051} = -2.855, \qquad |t| > 2.776.`}</MathBlock>
        <p>
          The claim is rejected, and it lies just outside the t-interval, which stops at 0.8592. The interval is the set
          of claims this t-test does not reject.
        </p>
        <p>
          <strong>Check:</strong> the interval&rsquo;s upper end is <M>{String.raw`0.83 + 2.776 \times 0.01051`}</M>, the
          claim at which <M>{String.raw`t = -2.776`}</M> exactly. 0.86 is past it by 0.0008.
        </p>
      </>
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
      <>
        <MathBlock>{String.raw`\begin{gathered} k = 5{:}\ \tfrac{1}{32} = 0.03125, \quad k = 4{:}\ \tfrac{6}{32} = 0.1875, \quad k = 3{:}\ \tfrac{16}{32}, \quad k = 2{:}\ \tfrac{26}{32}, \quad \dots \\ P(p \le 0.05) = P(K = 5) = 0.03125, \qquad P(p \le 0.2) = P(K \ge 4) = 0.1875. \end{gathered}`}</MathBlock>
        <p>
          The p-value takes only six values, so it cannot be uniform. The chance of <M>{String.raw`p \le u`}</M> equals{" "}
          <M>u</M> when <M>u</M> is one of those values and falls short of <M>u</M> everywhere else.
        </p>
        <p>
          <strong>Check:</strong> a test &ldquo;at 0.05&rdquo; on 5 cases rejects a true claim 3.1% of the time. At 0.01
          it never rejects: no count gives a p-value that small.
        </p>
      </>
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
      <>
        <MathBlock>{String.raw`\begin{gathered} \text{centre} = \frac{0.824 + 2.706025/1000}{1 + 2.706025/500} = \frac{0.826706}{1.005412} = 0.82226, \\ \text{half-width} = \frac{1.645}{1.005412}\sqrt{\frac{0.824 \times 0.176}{500} + \frac{2.706025}{10^6}} \\ = 1.63614 \times 0.017110 = 0.02799, \qquad 0.82226 - 0.02799 = 0.7943. \end{gathered}`}</MathBlock>
        <p>
          Every claim from 0.7943 up survives; claims below it are rejected. One-sided tests give one-sided bounds.
        </p>
        <p>
          <strong>Check:</strong> the exact one-sided bound, from the binomial tail, is 0.7936. The truth, 0.84293, is
          well above both.
        </p>
      </>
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
      <>
        <MathBlock>{String.raw`1 - 0.95^2 = 0.0975, \qquad 1 - 0.95^5 = 0.2262.`}</MathBlock>
        <p>
          The p-value from the try that finally rejected is below 0.05, but the procedure rejects a true claim 22.6% of
          the time. Fourteen tries take it past one half: <M>{String.raw`1 - 0.95^{14} = 0.512`}</M>.
        </p>
        <p>
          <strong>Check:</strong> with one try the formula gives 0.05, the level the team thinks it is using.
        </p>
      </>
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
      <>
        <MathBlock>{String.raw`\begin{gathered} z_A = \frac{0.03}{\sqrt{0.16/4000}} = \frac{0.03}{0.006325} = 4.743, \qquad z_B = \frac{0.10}{\sqrt{0.16/60}} = \frac{0.10}{0.05164} = 1.936, \\ z_{60/60} = \frac{0.2}{0.05164} = 3.873. \end{gathered}`}</MathBlock>
        <p>
          A&rsquo;s p-value is about <M>{String.raw`10^{-6}`}</M>, B&rsquo;s 0.026, though B&rsquo;s gap is more than
          three times A&rsquo;s. No score on 60 cases can match A&rsquo;s p-value: even a perfect one gives{" "}
          <M>{String.raw`z = 3.873`}</M>.
        </p>
        <p>
          <strong>Check:</strong> to match <M>{String.raw`z = 4.743`}</M> on 60 cases the gap would have to be{" "}
          <M>{String.raw`4.743 \times 0.05164 = 0.245`}</M>, an accuracy of 1.045.
        </p>
      </>
    ),
  },
];
