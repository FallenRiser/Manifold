import { M, MathBlock } from "@/components/Math";
import type { Problem } from "@/components/Practice";

// Practice set for statistical-inference/z-tests, to the standard in docs/math-pedagogy-plan.md §5. Every
// `verify` field is parsed out of this file by scripts/math_check.py, which recomputes the answer from the
// statement and fails on a mismatch.
//
// Conventions, as the page states them: z = (estimate − claimed value)/SE, with the SE worked out as the claim
// implies; one proportion: SE = √(p₀(1 − p₀)/n); one mean with σ known: SE = σ/√n; two proportions: the pooled
// p̂ = (k₁ + k₂)/(n₁ + n₂) and SE = √(p̂(1 − p̂)(1/n₁ + 1/n₂)). Two-sided p = 2Φ(−|z|); 1.96 is the two-sided 5% point.

export const ZTEST_PROBLEMS: Problem[] = [
  // ---- band 1 · Apply -----------------------------------------------------------------
  {
    id: "g-a1",
    band: 1,
    statement: (
      <>A model gets 270 of 300 test cases right. Test the claim that its accuracy is 0.85 with the one-proportion
        z-test: find <M>z</M> and the two-sided p-value.</>
    ),
    answer: String.raw`z = 2.425;\ \ p = 0.0153`,
    verify: "2.425, 0.0153",
    solution: (
      <>
        <MathBlock>{String.raw`z = \frac{0.9 - 0.85}{\sqrt{0.85 \times 0.15/300}} = \frac{0.05}{0.020616} = 2.425, \qquad p = 2\Phi(-2.425) = 0.0153.`}</MathBlock>
        <p>The claim is rejected at 0.05.</p>
        <p>
          <strong>Check:</strong> the rule of thumb holds comfortably, <M>{String.raw`n(1-p_0) = 45 \ge 10`}</M>, so the
          normal approximation should be close to the exact test.
        </p>
      </>
    ),
  },
  {
    id: "g-a2",
    band: 1,
    statement: (
      <>In an A/B test, version A gets 90 successes from 200 users and version B gets 120 from 200. Find the pooled
        two-proportion <M>z</M> and the two-sided p-value.</>
    ),
    answer: String.raw`z = 3.004;\ \ p = 0.0027`,
    verify: "3.004, 0.0027",
    solution: (
      <>
        <MathBlock>{String.raw`\begin{gathered} \hat p = \frac{210}{400} = 0.525, \qquad \text{SE} = \sqrt{0.525 \times 0.475 \times \left(\tfrac{1}{200} + \tfrac{1}{200}\right)} = 0.049937, \\ z = \frac{0.60 - 0.45}{0.049937} = 3.004, \qquad p = 2\Phi(-3.004) = 0.0027. \end{gathered}`}</MathBlock>
        <p>
          <strong>Check:</strong> the unpooled standard error,{" "}
          <M>{String.raw`\sqrt{0.6 \times 0.4/200 + 0.45 \times 0.55/200} = 0.04937`}</M>, gives{" "}
          <M>{String.raw`z = 3.04`}</M>: with equal arms the two barely differ.
        </p>
      </>
    ),
  },
  {
    id: "g-a3",
    band: 1,
    statement: (
      <>A feature&rsquo;s values have a known standard deviation of 1.2. A batch of 64 new cases has mean 10.3, and the
        claim is that the mean is still 10. Find <M>z</M> and the two-sided p-value.</>
    ),
    answer: String.raw`z = 2;\ \ p = 0.0455`,
    verify: "2, 0.0455",
    solution: (
      <>
        <MathBlock>{String.raw`z = \frac{10.3 - 10}{1.2/\sqrt{64}} = \frac{0.3}{0.15} = 2, \qquad p = 2\Phi(-2) = 0.0455.`}</MathBlock>
        <p>
          <strong>Check:</strong> <M>{String.raw`|z| = 2`}</M> is just past 1.96, so p is just under 0.05.
        </p>
      </>
    ),
  },
  {
    id: "g-a4",
    band: 1,
    statement: (
      <>A common rule for the one-proportion z-test asks for <M>{String.raw`np_0 \ge 10`}</M> and{" "}
        <M>{String.raw`n(1-p_0) \ge 10`}</M>. What is the smallest <M>n</M> that meets it for a claimed accuracy of
        0.84293, and for 0.97?</>
    ),
    answer: String.raw`64;\ \ 334`,
    verify: "64, 334",
    solution: (
      <>
        <p>The binding side is the smaller of <M>{String.raw`p_0`}</M> and <M>{String.raw`1 - p_0`}</M>:</p>
        <MathBlock>{String.raw`n \ge \frac{10}{0.15707} = 63.7 \to 64, \qquad n \ge \frac{10}{0.03} = 333.3 \to 334.`}</MathBlock>
        <p>
          <strong>Check:</strong> the closer the claim is to 1, the more cases the approximation needs. A claim of 97%
          needs over five times as many as a claim of 84%.
        </p>
      </>
    ),
  },
  {
    id: "g-a5",
    band: 1,
    statement: (
      <>A report gives a 95% interval for an accuracy of 0.70 to 0.78. What standard error does it imply? What are{" "}
        <M>z</M> and the two-sided p-value for the claim 0.80?</>
    ),
    answer: String.raw`0.0204;\ \ z = -2.94;\ \ p = 0.0033`,
    verify: "0.0204, -2.94, 0.0033",
    solution: (
      <>
        <MathBlock>{String.raw`\text{SE} = \frac{0.04}{1.96} = 0.0204, \qquad z = \frac{0.74 - 0.80}{0.0204} = -2.94, \qquad p = 2\Phi(-2.94) = 0.0033.`}</MathBlock>
        <p>
          <strong>Check:</strong> 0.80 lies outside the 95% interval, so its p-value must be below 0.05.
        </p>
      </>
    ),
  },

  // ---- band 2 · Combine ---------------------------------------------------------------
  {
    id: "g-b1",
    band: 2,
    statement: (
      <>Your first 50 cases score 46. Test the claim 0.80 two ways: with the standard error at the claim, and with the
        standard error at <M>{String.raw`\hat p`}</M>. Give <M>z</M> and the two-sided p-value for each. The exact test
        gives 0.0370.</>
    ),
    answer: String.raw`2.121,\ 0.0339;\ \ 3.128,\ 0.0018`,
    verify: "2.121, 0.0339, 3.128, 0.0018",
    solution: (
      <>
        <MathBlock>{String.raw`\begin{gathered} \frac{0.92 - 0.80}{\sqrt{0.8 \times 0.2/50}} = \frac{0.12}{0.05657} = 2.121,\ \ p = 0.0339, \\ \frac{0.12}{\sqrt{0.92 \times 0.08/50}} = \frac{0.12}{0.03837} = 3.128,\ \ p = 0.0018. \end{gathered}`}</MathBlock>
        <p>
          The first is close to the exact 0.0370. The second is twenty times smaller, because a score near the edge has a
          small <M>{String.raw`\hat p(1-\hat p)`}</M>, and so a small standard error, exactly where the evidence is
          thinnest.
        </p>
        <p>
          <strong>Check:</strong> the cell&rsquo;s table prints the same two p-values on this row.
        </p>
      </>
    ),
  },
  {
    id: "g-b2",
    band: 2,
    statement: (
      <>Model A gets 40 of 50 cases right and model B, scored on 50 different cases, gets 48. Find the two-proportion{" "}
        <M>z</M> with the pooled standard error and with the unpooled one,{" "}
        <M>{String.raw`\sqrt{\hat p_A\hat q_A/n_A + \hat p_B\hat q_B/n_B}`}</M>, where{" "}
        <M>{String.raw`\hat q = 1 - \hat p`}</M>.</>
    ),
    answer: String.raw`2.462;\ \ 2.540`,
    verify: "2.462, 2.540",
    solution: (
      <>
        <MathBlock>{String.raw`\begin{gathered} \hat p = 0.88,\ \ \text{SE}_{\text{pooled}} = \sqrt{0.88 \times 0.12 \times 0.04} = 0.06499,\ \ z = \frac{0.16}{0.06499} = 2.462, \\ \text{SE}_{\text{unpooled}} = \sqrt{0.0032 + 0.000768} = 0.06299,\ \ z = \frac{0.16}{0.06299} = 2.540. \end{gathered}`}</MathBlock>
        <p>
          The pooled version uses what the claim implies: if the two rates are equal, both arms estimate one rate, 0.88.
          The unpooled version lets B&rsquo;s near-perfect 0.96 shrink its own variance.
        </p>
        <p>
          <strong>Check:</strong> both reject at 0.05; the unpooled one is a little more eager, as it usually is when one
          arm is near an edge.
        </p>
      </>
    ),
  },
  {
    id: "g-b3",
    band: 2,
    statement: (
      <>A model gives each of 400 cases a confidence of 0.9 and gets 344 right. Test the claim that it is calibrated,
        that each case is right with probability 0.9: find <M>z</M> and the two-sided p-value.</>
    ),
    answer: String.raw`z = -2.667;\ \ p = 0.0077`,
    verify: "-2.667, 0.0077",
    solution: (
      <>
        <MathBlock>{String.raw`\begin{gathered} \mathbb E[K] = 360, \qquad \text{sd}(K) = \sqrt{400 \times 0.9 \times 0.1} = 6, \\ z = \frac{344 - 360}{6} = -2.667, \qquad p = 0.0077. \end{gathered}`}</MathBlock>
        <p>The model is overconfident: it is right 86% of the time while claiming 90%.</p>
        <p>
          <strong>Check:</strong> with every confidence equal, this is the one-proportion test of{" "}
          <M>{String.raw`p_0 = 0.9`}</M> on 344 of 400.
        </p>
      </>
    ),
  },
  {
    id: "g-b4",
    band: 2,
    statement: (
      <>An A/B test gives each arm 2,000 cases, and both rates are near 0.85. What is the smallest difference between
        the two arms that the pooled z-test calls significant at 0.05?</>
    ),
    answer: String.raw`0.0221`,
    verify: "0.0221",
    solution: (
      <>
        <MathBlock>{String.raw`1.96 \times \sqrt{0.85 \times 0.15 \times \frac{2}{2000}} = 1.96 \times 0.011292 = 0.0221.`}</MathBlock>
        <p>
          A gap of 2.2 points or more. The challenger&rsquo;s real lead is 1.36 points, so even when an experiment of
          this size sees exactly the true gap, it cannot call it.
        </p>
        <p>
          <strong>Check:</strong> the cell measured 23% power at 2,000 per arm; the test succeeds only when chance
          widens the observed gap past 2.2 points.
        </p>
      </>
    ),
  },

  // ---- band 3 · Hard ------------------------------------------------------------------
  {
    id: "g-c1",
    band: 3,
    statement: (
      <>An A/B test has 5,000 cases in total and both rates are near 0.85. Find the standard error of the difference
        when the arms get 1,000 and 4,000 cases, and when they get 2,500 each.</>
    ),
    hints: [
      <span key="h1">The variances of two independent estimates add: SE² = p(1 − p)(1/n₁ + 1/n₂).</span>,
      <span key="h2">1/1000 + 1/4000 = 0.00125; 1/2500 + 1/2500 = 0.0008.</span>,
    ],
    answer: String.raw`0.01262;\ \ 0.01010`,
    verify: "0.01262, 0.01010",
    technique: "variances of independent estimates add; for a fixed total, equal arms make 1/n₁ + 1/n₂ smallest",
    solution: (
      <>
        <MathBlock>{String.raw`\begin{gathered} \sqrt{0.1275 \times 0.00125} = 0.01262, \qquad \sqrt{0.1275 \times 0.0008} = 0.01010, \\ \frac{1}{n_1} + \frac{1}{N - n_1} = \frac{N}{n_1(N - n_1)},\ \text{smallest when } n_1 = N/2. \end{gathered}`}</MathBlock>
        <p>
          The lopsided split has a standard error 25% larger, so it needs a gap 25% larger to reach significance.
        </p>
        <p>
          <strong>Check:</strong> to match the 1:4 split&rsquo;s precision with equal arms needs only{" "}
          <M>{String.raw`2/0.00125 = 1{,}600`}</M> per arm, 3,200 in all.
        </p>
      </>
    ),
  },
  {
    id: "g-c2",
    band: 3,
    statement: (
      <>An A/A experiment looks at its z-statistic after half its cases and again at the end. Show that, if the two
        rates really are equal, the two statistics have correlation <M>{String.raw`\sqrt{1/2}`}</M>. If they were
        independent instead, what would be the chance that at least one of them reaches <M>{String.raw`|z| \ge 1.96`}</M>?</>
    ),
    hints: [
      <span key="h1">Write the full-data statistic in terms of the first half&rsquo;s and the second half&rsquo;s, each standard normal and independent.</span>,
      <span key="h2">Z_full = (Z₁ + Z₂)/√2, so Cov(Z₁, Z_full) = 1/√2. Independent looks would give 1 − 0.95².</span>,
    ],
    answer: String.raw`\sqrt{1/2} = 0.7071;\ \ 0.0975`,
    verify: "0.7071, 0.0975",
    technique: "the statistic at the end contains the statistic at the half: write one as a sum of independent pieces",
    solution: (
      <>
        <MathBlock>{String.raw`\begin{gathered} Z_{\text{full}} = \frac{Z_1 + Z_2}{\sqrt 2}, \qquad \operatorname{Cov}(Z_1, Z_{\text{full}}) = \frac{\operatorname{Var}(Z_1)}{\sqrt 2} = \frac{1}{\sqrt 2} = 0.7071, \\ 1 - 0.95^2 = 0.0975. \end{gathered}`}</MathBlock>
        <p>
          The true chance lies between 0.05 and 0.0975, because the two looks share half their data: it is about 0.083.
          Each extra look adds less than the one before, but never nothing.
        </p>
        <p>
          <strong>Check:</strong> the cell&rsquo;s row for two looks measures 0.08.
        </p>
      </>
    ),
  },
  {
    id: "g-c3",
    band: 3,
    statement: (
      <>A count lives on steps of width <M>{String.raw`1/n`}</M>, so a common correction shrinks{" "}
        <M>{String.raw`|\hat p - p_0|`}</M> by <M>{String.raw`1/(2n)`}</M> before dividing by the standard error. Apply
        it to 16 right out of 20 against the claim 0.95. The exact two-sided p-value is 0.0318.</>
    ),
    hints: [
      <span key="h1">|0.80 − 0.95| = 0.15; take away 1/40 = 0.025.</span>,
      <span key="h2">The standard error at the claim is √(0.95 × 0.05/20) = 0.048734.</span>,
    ],
    answer: String.raw`z = 2.565;\ \ p = 0.0103`,
    verify: "2.565, 0.0103",
    technique: "a count is a bar of width 1/n: measure to the bar's near edge, half a step closer",
    solution: (
      <>
        <MathBlock>{String.raw`z = \frac{0.15 - 0.025}{0.048734} = 2.565, \qquad p = 2\Phi(-2.565) = 0.0103.`}</MathBlock>
        <p>
          Without the correction <M>{String.raw`z = 3.078`}</M> and <M>{String.raw`p = 0.0021`}</M>, fifteen times too
          small. The correction cuts the error to a factor of three, but with{" "}
          <M>{String.raw`n(1-p_0) = 1`}</M> no normal curve fits this count: use the exact test.
        </p>
        <p>
          <strong>Check:</strong> the cell prints 0.0103 in the corrected column of the same row.
        </p>
      </>
    ),
  },
  {
    id: "g-c4",
    band: 3,
    statement: (
      <>A model gives 200 cases a confidence of 0.6 and 300 cases a confidence of 0.95, and gets 400 right in all. Test
        calibration: find the variance of the count if the model is calibrated, and <M>z</M>. What variance would you
        get by wrongly treating all 500 cases as having the average confidence?</>
    ),
    hints: [
      <span key="h1">Each case is its own Bernoulli: the expected count is Σc and the variance is Σc(1 − c).</span>,
      <span key="h2">Σc = 120 + 285 = 405; Σc(1 − c) = 200 × 0.24 + 300 × 0.0475. The average confidence is 0.81.</span>,
    ],
    answer: String.raw`62.25;\ \ z = -0.634;\ \ 76.95`,
    verify: "-0.634, 62.25, 76.95",
    technique: "a sum of independent Bernoullis has variance Σp(1 − p), never more than n p̄(1 − p̄)",
    solution: (
      <>
        <MathBlock>{String.raw`\begin{gathered} \operatorname{Var}(K) = 200 \times 0.24 + 300 \times 0.0475 = 48 + 14.25 = 62.25, \\ z = \frac{400 - 405}{\sqrt{62.25}} = -0.634, \qquad 500 \times 0.81 \times 0.19 = 76.95. \end{gathered}`}</MathBlock>
        <p>
          The pretend-binomial variance is 24% too large, and it would make every z too small. Mixing confident and
          unsure cases gives less spread than one middling rate, because{" "}
          <M>{String.raw`c(1-c)`}</M> is concave.
        </p>
        <p>
          <strong>Check:</strong> the difference, 76.95 − 62.25 = 14.70, is <M>n</M> times the variance of the
          confidences: <M>{String.raw`500 \times 0.4 \times 0.6 \times 0.35^2 = 14.70`}</M>.
        </p>
      </>
    ),
  },
];
