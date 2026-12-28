import { Solve } from "@/components/Solve";
import { M } from "@/components/Math";
import type { Problem } from "@/components/Practice";

// Practice set for statistical-inference/z-tests, to the standard in docs/math-pedagogy-plan.md §5. Every
// `verify` field is parsed out of this file by scripts/math_check.py, which recomputes the answer from the
// statement and fails on a mismatch.
//
// Conventions, as the page states them: z = (estimate − claimed value)/SE, with the SE worked out as the claim
// implies; one proportion: SE = √(p₀(1 − p₀)/n); one mean with σ known: SE = σ/√n; two proportions: the pooled
// p̂ = (k₁ + k₂)/(n₁ + n₂) and SE = √(p̂(1 − p̂)(1/n₁ + 1/n₂)). Two-sided p = 2Φ(−|z|); 1.96 is the two-sided 5% point.

const r = String.raw;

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
      <Solve
        idea={<>The one-proportion test: how far is the measured share from the claimed one, in standard errors? Use the standard error <strong>under the claim</strong>, because the test asks what would happen if the claim were true.</>}
        steps={[
          { do: <>First the share of right answers.</>, math: r`\frac{270}{300} = 0.9` },
          { do: <>The standard error under the claim.</>, math: r`\sqrt{\frac{0.85 \cdot 0.15}{300}} \approx 0.020616` },
          { do: <>See how many standard errors 0.9 lies above the claim.</>, math: r`z = \frac{0.9 - 0.85}{0.020616} \approx 2.425` },
          { do: <>Both directions count, so take the area below <M>{r`-2.4254`}</M> twice.</>, math: r`p = 2\Phi(-2.4254) \approx 0.0153` },
        ]}
        check={<>2.4 is beyond 1.96, so <M>{r`p`}</M> must be below 0.05. In counts: you’d expect 255 right with a standard deviation of 6.18, and you saw 270, which is <M>{r`\tfrac{15}{6.18} = 2.43`}</M> of them more.</>}
      />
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
      <Solve
        idea={<>Two groups, two shares. The claim says that both have the <strong>same</strong> rate, so estimate that one rate from all cases together. That’s the pooled rate, and it goes into the standard error of the difference.</>}
        steps={[
          { do: <>The two shares, and the pooled rate.</>, math: r`\frac{90}{200} = 0.45, \qquad \frac{120}{200} = 0.60, \qquad \frac{210}{400} = 0.525` },
          { do: <>The standard error of the difference.</>, math: r`\sqrt{0.525 \cdot 0.475 \cdot \left(\frac{1}{200} + \frac{1}{200}\right)} \approx 0.049937` },
          { do: <>Divide the difference of the shares by its standard error.</>, math: r`z = \frac{0.60 - 0.45}{0.049937} \approx 3.004` },
          { do: <>Both directions count, so double the tail.</>, math: r`p = 2\Phi(-3.004) \approx 0.0027` },
        ]}
        check={<>With separate rates for the two groups the standard error is <M>{r`\sqrt{0.0012 + 0.0012375} \approx 0.04937`}</M>, and <M>{r`z \approx 3.04`}</M>. Nearly the same. With equal group sizes it hardly matters which one you use.</>}
      />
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
      <Solve
        idea={<>The standard deviation is known, so the mean of 64 cases has the standard error <M>{r`\tfrac{\sigma}{\sqrt{64}}`}</M>. How many of those is the measured mean away from the claimed one?</>}
        steps={[
          { do: <>The standard error is the known spread divided by the root of 64.</>, math: r`\frac{1.2}{\sqrt{64}} = \frac{1.2}{8} = 0.15` },
          { do: <>See how many standard errors 10.3 lies above 10.</>, math: r`z = \frac{10.3 - 10}{0.15} = 2` },
          { do: <>Both directions count, so double the tail.</>, math: r`p = 2\Phi(-2) \approx 0.0455` },
        ]}
        check={<>2 is just beyond 1.96, so <M>{r`p`}</M> is just below 0.05. A single case at 10.3 would mean nothing: that’s only a quarter of a standard deviation away. It’s the average of 64 that makes it stand out.</>}
      />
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
      <Solve
        idea={<>The <M>{r`z`}</M>-test replaces the binomial by a bell curve. That’s fine only if the bell isn’t squeezed against the edge: at least 10 expected right <strong>and</strong> at least 10 expected wrong. The smaller of the two decides.</>}
        steps={[
          { do: <>For 0.84293 the wrong ones are rarer.</>, math: r`n \ge \frac{10}{0.15707} \approx 63.7 \quad\Rightarrow\quad 64` },
          { do: <>For 0.97 only 3% are wrong. At least 10 wrong ones are needed.</>, math: r`n \ge \frac{10}{0.03} \approx 333.3 \quad\Rightarrow\quad 334` },
        ]}
        check={<>Check the other side for 64 cases: about 54 expected right, plenty. The closer the claim is to 1, the more cases you need, because errors get rare. With fewer, use the exact test.</>}
      />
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
      <Solve
        idea={<>An interval contains the standard error: its half-width is 1.96 of them. Get it back, and you can test any claim.</>}
        steps={[
          { do: <>The centre and the half-width.</>, math: r`\frac{0.70 + 0.78}{2} = 0.74, \qquad 0.78 - 0.74 = 0.04` },
          { do: <>The half-width is 1.96 standard errors. So divide by 1.96.</>, math: r`\frac{0.04}{1.96} \approx 0.0204` },
          { do: <>See how many standard errors the claim 0.80 is away from the centre.</>, math: r`z = \frac{0.74 - 0.80}{0.020408} = -2.94` },
          { do: <>Both directions count, so double the tail.</>, math: r`p = 2\Phi(-2.94) \approx 0.0033` },
        ]}
        check={<>0.80 lies outside the 95% interval, so its <M>{r`p`}</M>-value had to be below 0.05. If a claim lies exactly at the edge of the interval, its <M>{r`p`}</M>-value is exactly 0.05.</>}
      />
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
      <Solve
        idea={<>Two versions of the standard error: with the <strong>claimed</strong> rate, or with the <strong>measured</strong> one. The test asks “what if the claim were true?”, so the first is right. Near the edge the second goes badly wrong, because a high score has a small <M>{r`\hat p(1 - \hat p)`}</M>.</>}
        steps={[
          { do: <>First the share of right answers.</>, math: r`\frac{46}{50} = 0.92` },
          { do: <>The usual way: work out the standard error with the claim, 0.8.</>, math: r`\sqrt{\frac{0.8 \cdot 0.2}{50}} \approx 0.05657, \qquad z = \frac{0.12}{0.05657} \approx 2.121, \qquad p \approx 0.0339` },
          { do: <>The other way uses the measured 0.92. The standard error gets smaller, and <M>{r`z`}</M> gets larger.</>, math: r`\sqrt{\frac{0.92 \cdot 0.08}{50}} \approx 0.03837, \qquad z = \frac{0.12}{0.03837} \approx 3.128, \qquad p \approx 0.0018` },
        ]}
        check={<>The exact test says 0.0370. The first version is close, the second is twenty times too small. It makes weak evidence look strong, just where there’s least of it: at a score close to 1 on few cases.</>}
      />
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
      <Solve
        idea={<>Two ways to get the standard error of a difference. <strong>Pooled</strong>: the claim says that both rates are equal, so use one common rate. <strong>Unpooled</strong>: each arm uses its own. The numerator is the same, so only the bottom changes.</>}
        steps={[
          { do: <>The two shares and the pooled rate.</>, math: r`\frac{40}{50} = 0.80, \qquad \frac{48}{50} = 0.96, \qquad \frac{88}{100} = 0.88` },
          { do: <>Pooled: both models share the common rate 0.88.</>, math: r`\sqrt{0.88 \cdot 0.12 \cdot \left(\frac{1}{50} + \frac{1}{50}\right)} \approx 0.06499, \qquad z = \frac{0.16}{0.06499} \approx 2.462` },
          { do: <>Unpooled: each model brings its own variance.</>, math: r`\sqrt{\frac{0.80 \cdot 0.20}{50} + \frac{0.96 \cdot 0.04}{50}} = \sqrt{0.0032 + 0.000768} \approx 0.06299, \qquad z = \frac{0.16}{0.06299} \approx 2.540` },
        ]}
        check={<>Both are beyond 1.96, so both reject. The unpooled one is a bit more eager, because the near-perfect 0.96 brings almost no variance of its own. For a <strong>test</strong>, take the pooled one. For an <strong>interval</strong>, the unpooled one.</>}
      />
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
      <Solve
        idea={<><strong>Calibrated</strong> means: when the model says 90%, it’s right in 90% of cases. If that were true, the number right among 400 would be binomial with 0.9. So compare what you saw with what it promised.</>}
        steps={[
          { do: <>If the model keeps its promise, you’d expect this many right:</>, math: r`400 \cdot 0.9 = 360` },
          { do: <>The standard deviation of the count.</>, math: r`\sqrt{400 \cdot 0.9 \cdot 0.1} = \sqrt{36} = 6` },
          { do: <>See how many standard deviations 344 lies below that.</>, math: r`z = \frac{344 - 360}{6} \approx -2.667` },
          { do: <>Both directions count, so double the tail.</>, math: r`p = 2\Phi(-2.6667) \approx 0.0077` },
        ]}
        check={<>The model is right in <M>{r`\tfrac{344}{400} = 86\%`}</M> of cases and says 90%. So it’s overconfident, and with 400 cases that’s more than bad luck. Many neural networks do this.</>}
      />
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
      <Solve
        idea={<>The test calls a difference significant when it’s more than 1.96 standard errors. So work out the standard error for these two arms, and multiply.</>}
        steps={[
          { do: <>For the difference of two shares, both arms bring their variance.</>, math: r`\sqrt{0.85 \cdot 0.15 \cdot \frac{2}{2000}} = \sqrt{0.0001275} \approx 0.011292` },
          { do: <>The test calls it significant from 1.96 standard errors on.</>, math: r`1.96 \cdot 0.011292 \approx 0.0221` },
        ]}
        check={<>So differences below 2.2 points can’t be told from chance with 2,000 cases in each arm. If the challenger is really 1.4 points better, the experiment only succeeds when luck makes the lead look larger than it is.</>}
      />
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
      <Solve
        idea={<>The standard error of the difference contains <M>{r`\tfrac{1}{n_1} + \tfrac{1}{n_2}`}</M>. With a fixed total that sum is smallest when both arms are <strong>equally large</strong>. The small arm of a lopsided split dominates the noise.</>}
        steps={[
          { do: <>First with 1,000 and 4,000 cases. The small arm decides nearly everything.</>, math: r`\frac{1}{1000} + \frac{1}{4000} = 0.00125, \qquad \sqrt{0.1275 \cdot 0.00125} \approx 0.01262` },
          { do: <>Now with 2,500 in each arm. The sum of the fractions is smaller, and so is the standard error.</>, math: r`\frac{2}{2500} = 0.0008, \qquad \sqrt{0.1275 \cdot 0.0008} \approx 0.01010` },
        ]}
        check={<>Why equal? <M>{r`\tfrac{1}{n_1} + \tfrac{1}{N - n_1} = \tfrac{N}{n_1(N - n_1)}`}</M>, and a product of two numbers with a fixed sum is largest when they’re equal. The lopsided split wastes a lot: equal arms with <M>{r`\tfrac{2}{0.00125} = 1600`}</M> each, 3,200 in all, would do the same job.</>}
      />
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
      <Solve
        idea={<>The final statistic is made of two halves: <M>{r`Z_{\text{full}} = \tfrac{Z_1 + Z_2}{\sqrt2}`}</M>. The first look sees only <M>{r`Z_1`}</M>. So the two looks share half of their data, and that gives the correlation. If they were independent, you’d have two separate chances for a false alarm.</>}
        steps={[
          { do: <>The covariance of the first look with the final one.</>, math: r`\operatorname{Cov}\left(Z_1, \frac{Z_1 + Z_2}{\sqrt2}\right) = \frac{\operatorname{Var}(Z_1)}{\sqrt2} = \frac{1}{\sqrt2} \approx 0.7071` },
          { do: <>Both have the variance 1, so that’s also the correlation.</> },
          { do: <>If the two looks were independent, both would have to stay quiet:</>, math: r`1 - 0.95^2 = 0.0975` },
        ]}
        check={<>The truth lies between 0.05 (completely the same) and 0.0975 (independent). The page’s cell measures about 0.08. So even a single extra look raises the false alarms by more than half. If you want to peek, plan for it.</>}
      />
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
      <Solve
        idea={<>The count moves in whole steps, so the share moves in steps of <M>{r`\tfrac1n`}</M>. The <strong>continuity correction</strong> takes half a step off the distance before dividing. It’s the same half step as with the bars of the binomial.</>}
        steps={[
          { do: <>The share, and the distance to the claim.</>, math: r`\frac{16}{20} = 0.80, \qquad 0.95 - 0.80 = 0.15` },
          { do: <>Half a step is <M>{r`\frac{1}{2n}`}</M>. Take it away from the distance.</>, math: r`\frac{1}{2 \cdot 20} = 0.025, \qquad 0.15 - 0.025 = 0.125` },
          { do: <>The standard error under the claim.</>, math: r`\sqrt{\frac{0.95 \cdot 0.05}{20}} \approx 0.048734` },
          { do: <>The statistic and the <M>{r`p`}</M>-value.</>, math: r`z = \frac{0.125}{0.048734} \approx 2.565, \qquad p = 2\Phi(-2.565) \approx 0.0103` },
        ]}
        check={<>The exact value is 0.0318. Without the correction it would be 0.0021, fifteen times too small. With it, it’s still three times too small. The reason: only <M>{r`20 \cdot 0.05 = 1`}</M> error is expected, and no bell curve fits that. Use the exact test here.</>}
      />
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
      <Solve
        idea={<>Different cases have different confidences. If the model is calibrated, each case is its own coin with its own chance <M>{r`c`}</M>, and the variances <M>{r`c(1 - c)`}</M> add up. Using one average confidence for all would be wrong: it gives too much variance.</>}
        steps={[
          { do: <>The expected number right.</>, math: r`200 \cdot 0.6 + 300 \cdot 0.95 = 120 + 285 = 405` },
          { do: <>Each case has the variance <M>{r`p(1 - p)`}</M>, so 0.24 or 0.0475. Add up all 500.</>, math: r`200 \cdot 0.24 + 300 \cdot 0.0475 = 48 + 14.25 = 62.25` },
          { do: <>Divide the distance from the expected 405 by the root of the variance.</>, math: r`z = \frac{400 - 405}{\sqrt{62.25}} = \frac{-5}{7.8899} \approx -0.634` },
          { do: <>The wrong way, with the average confidence <M>{r`\tfrac{405}{500} = 0.81`}</M>.</>, math: r`500 \cdot 0.81 \cdot 0.19 = 76.95` },
        ]}
        check={<><M>{r`-0.63`}</M> is far from 1.96, so nothing speaks against calibration. The wrong variance is 24% too large. Why? Very confident cases hardly vary at all, and one middling rate for everybody hides that.</>}
      />
    ),
  },
];
