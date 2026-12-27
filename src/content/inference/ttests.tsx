import { M, MathBlock } from "@/components/Math";
import type { Problem } from "@/components/Practice";

// Practice set for statistical-inference/t-tests, to the standard in docs/math-pedagogy-plan.md §5. Every
// `verify` field is parsed out of this file by scripts/math_check.py, which recomputes the answer from the
// statement and fails on a mismatch.
//
// Conventions, as the page states them: s is the n − 1 standard deviation; one sample and paired: t = (mean −
// claim)/(s/√n) on n − 1 degrees of freedom; pooled: s_p² = ((n₁ − 1)s₁² + (n₂ − 1)s₂²)/(n₁ + n₂ − 2) on
// n₁ + n₂ − 2; Welch: SE = √(s₁²/n₁ + s₂²/n₂) with the Welch–Satterthwaite ν. Quantiles of t are quoted in the
// statement whenever a problem needs one; p-values in solutions come from software.

export const TTEST_PROBLEMS: Problem[] = [
  // ---- band 1 · Apply -----------------------------------------------------------------
  {
    id: "p-a1",
    band: 1,
    statement: (
      <>A model&rsquo;s mean loss on ten independent batches averages 0.62, with <M>s = 0.09</M> across the batches.
        Test the claim that its mean loss is 0.58: find <M>t</M> and decide at 0.05, two-sided. The 97.5% point of{" "}
        <M>{String.raw`t_9`}</M> is 2.262.</>
    ),
    answer: String.raw`t = 1.405;\ \ p = 0.193`,
    verify: "1.405, 0.193",
    solution: (
      <>
        <MathBlock>{String.raw`t = \frac{0.62 - 0.58}{0.09/\sqrt{10}} = \frac{0.04}{0.02846} = 1.405 < 2.262.`}</MathBlock>
        <p>Not rejected. Software gives the two-sided p = 0.193.</p>
        <p>
          <strong>Check:</strong> the normal&rsquo;s 1.96 would also not reject. The t cut-off matters only for{" "}
          <M>t</M> between 1.96 and 2.262.
        </p>
      </>
    ),
  },
  {
    id: "p-a2",
    band: 1,
    statement: (
      <>Two versions of a pipeline are each scored on 12 fresh test sets of their own. The old one averages 0.810 with{" "}
        <M>s = 0.040</M>; the new one 0.840 with <M>s = 0.030</M>. Find the pooled <M>{String.raw`s_p`}</M>, the pooled{" "}
        <M>t</M> and the two-sided p. The 97.5% point of <M>{String.raw`t_{22}`}</M> is 2.074.</>
    ),
    answer: String.raw`s_p = 0.0354;\ \ t = 2.078;\ \ p = 0.0495`,
    verify: "0.0354, 2.078, 0.0495",
    solution: (
      <>
        <MathBlock>{String.raw`\begin{gathered} s_p^2 = \frac{11 \times 0.0009 + 11 \times 0.0016}{22} = 0.00125, \qquad s_p = 0.0354, \\ t = \frac{0.840 - 0.810}{0.0354\sqrt{1/12 + 1/12}} = \frac{0.030}{0.01443} = 2.078 > 2.074. \end{gathered}`}</MathBlock>
        <p>Rejected, by a hair: p = 0.0495.</p>
        <p>
          <strong>Check:</strong> with equal sizes, <M>{String.raw`s_p^2(1/n + 1/n) = (s_1^2 + s_2^2)/n`}</M>, so
          Welch&rsquo;s <M>t</M> is the same 2.078. Only the degrees of freedom differ (20.4 instead of 22).
        </p>
      </>
    ),
  },
  {
    id: "p-a3",
    band: 1,
    statement: (
      <>Both models are scored on each of six fresh test sets. The differences in accuracy, new minus old, in points,
        are 1.2, 0.4, 2.0, &minus;0.3, 1.1 and 0.8. Find the mean difference, its <M>s</M>, and the paired{" "}
        <M>t</M>. The 97.5% point of <M>{String.raw`t_5`}</M> is 2.571.</>
    ),
    answer: String.raw`\bar d = 0.867;\ \ s_d = 0.779;\ \ t = 2.726`,
    verify: "0.867, 0.779, 2.726",
    solution: (
      <>
        <MathBlock>{String.raw`\begin{gathered} \bar d = \frac{5.2}{6} = 0.867, \qquad s_d^2 = \frac{\sum (d_i - \bar d)^2}{5} = \frac{3.0333}{5} = 0.6067, \qquad s_d = 0.779, \\ t = \frac{0.867}{0.779/\sqrt 6} = 2.726 > 2.571. \end{gathered}`}</MathBlock>
        <p>The new model is better, at 0.05. A paired test is a one-sample test of the differences.</p>
        <p>
          <strong>Check:</strong> five of the six differences are positive, and the negative one is small.
        </p>
      </>
    ),
  },
  {
    id: "p-a4",
    band: 1,
    statement: (
      <>Group 1 has <M>{String.raw`n_1 = 10`}</M> and <M>{String.raw`s_1^2 = 0.4`}</M>; group 2 has{" "}
        <M>{String.raw`n_2 = 30`}</M> and <M>{String.raw`s_2^2 = 0.3`}</M>. Find Welch&rsquo;s standard error of the
        difference in means and its degrees of freedom <M>{String.raw`\nu`}</M>.</>
    ),
    answer: String.raw`\text{SE} = 0.2236;\ \ \nu = 13.79`,
    verify: "0.2236, 13.79",
    solution: (
      <>
        <MathBlock>{String.raw`\begin{gathered} \frac{s_1^2}{n_1} = 0.04, \quad \frac{s_2^2}{n_2} = 0.01, \qquad \text{SE} = \sqrt{0.05} = 0.2236, \\ \nu = \frac{0.05^2}{0.04^2/9 + 0.01^2/29} = \frac{0.0025}{0.00018123} = 13.79. \end{gathered}`}</MathBlock>
        <p>
          The small group carries 80% of the variance, so <M>{String.raw`\nu`}</M> sits near its 9 degrees of freedom,
          far below the pooled 38.
        </p>
        <p>
          <strong>Check:</strong> <M>{String.raw`\nu`}</M> must lie between 9 (the smaller group&rsquo;s) and 38 (the
          pooled count). It does.
        </p>
      </>
    ),
  },
  {
    id: "p-a5",
    band: 1,
    statement: (
      <>Two models&rsquo; losses on the same 400 cases each have <M>s = 0.60</M>, and their correlation is 0.95. Find the
        standard error of the mean difference if you wrongly treat them as independent samples, the standard error the
        paired test uses, and how many times larger the first is.</>
    ),
    answer: String.raw`0.0424;\ \ 0.00949;\ \ 4.472`,
    verify: "0.0424, 0.00949, 4.472",
    solution: (
      <>
        <MathBlock>{String.raw`\begin{gathered} \sqrt{\frac{0.36}{400} + \frac{0.36}{400}} = 0.04243, \qquad s_d = \sqrt{0.36 + 0.36 - 2 \times 0.95 \times 0.36} = 0.1897, \\ \frac{0.1897}{\sqrt{400}} = 0.009487, \qquad \frac{0.04243}{0.009487} = 4.472. \end{gathered}`}</MathBlock>
        <p>The covariance term removes 95% of the variance of the difference.</p>
        <p>
          <strong>Check:</strong> with equal spreads the ratio is <M>{String.raw`1/\sqrt{1 - \rho} = \sqrt{20} = 4.472`}</M>.
        </p>
      </>
    ),
  },

  // ---- band 2 · Combine ---------------------------------------------------------------
  {
    id: "p-b1",
    band: 2,
    statement: (
      <>Two models&rsquo; losses on the same six cases are A: 0.20, 0.90, 0.35, 1.60, 0.10, 0.55 and B: 0.15, 0.80, 0.30,
        1.45, 0.05, 0.55. Find the mean difference A &minus; B, the paired <M>t</M>, and Welch&rsquo;s <M>t</M> for the
        same numbers treated as two samples.</>
    ),
    answer: String.raw`\bar d = 0.0667;\ \ t = 3.162;\ \ t_{\text{W}} = 0.214`,
    verify: "0.0667, 3.162, 0.214",
    solution: (
      <>
        <MathBlock>{String.raw`\begin{gathered} d = 0.05, 0.10, 0.05, 0.15, 0.05, 0, \qquad \bar d = 0.06667, \quad s_d = 0.05164, \\ t = \frac{0.06667}{0.05164/\sqrt 6} = 3.162. \end{gathered}`}</MathBlock>
        <p>
          As two samples, <M>{String.raw`s_A = 0.559`}</M> and <M>{String.raw`s_B = 0.519`}</M>, so
        </p>
        <MathBlock>{String.raw`t_{\text{W}} = \frac{0.6167 - 0.55}{\sqrt{(0.3127 + 0.269)/6}} = \frac{0.0667}{0.3114} = 0.214.`}</MathBlock>
        <p>
          Paired: rejected (p = 0.025 on 5 degrees of freedom). Unpaired: nowhere near. The cases differ from each other
          far more than the models do, and only pairing takes that variation out.
        </p>
        <p>
          <strong>Check:</strong> B is lower than A on five cases and ties on the sixth: a sign that pairing should find
          something.
        </p>
      </>
    ),
  },
  {
    id: "p-b2",
    band: 2,
    statement: (
      <>Six requests to a new server average 5.0 s with <M>s = 0.5</M>; thirty to the old one average 3.5 s with{" "}
        <M>s = 2.0</M>. Find the pooled <M>t</M>, Welch&rsquo;s <M>t</M> and Welch&rsquo;s <M>{String.raw`\nu`}</M>. The
        97.5% points are 2.032 on 34 degrees of freedom and 2.037 on 32. Which verdict do you trust?</>
    ),
    answer: String.raw`t_{\text{pool}} = 1.806;\ \ t_{\text{W}} = 3.586;\ \ \nu = 31.89`,
    verify: "1.806, 3.586, 31.89",
    solution: (
      <>
        <MathBlock>{String.raw`\begin{gathered} s_p^2 = \frac{5 \times 0.25 + 29 \times 4}{34} = 3.4485, \qquad t_{\text{pool}} = \frac{1.5}{\sqrt{3.4485 \times 0.2}} = 1.806, \\ t_{\text{W}} = \frac{1.5}{\sqrt{0.25/6 + 4/30}} = \frac{1.5}{0.4183} = 3.586, \\ \nu = \frac{0.175^2}{0.04167^2/5 + 0.1333^2/29} = 31.89. \end{gathered}`}</MathBlock>
        <p>
          Pooled: not rejected. Welch: rejected. Trust Welch. Pooling lends the small, tight group the old server&rsquo;s
          large spread, so it overstates the standard error and misses a real gap.
        </p>
        <p>
          <strong>Check:</strong> this is the reverse of worked example 2. The cell&rsquo;s second row of the size table
          shows the same thing: pooling rejects 0.13% of true claims there, far below 5%.
        </p>
      </>
    ),
  },
  {
    id: "p-b3",
    band: 2,
    statement: (
      <>A 95% t-interval for a model&rsquo;s accuracy, from ten independent scores, runs from 0.812 to 0.848, and its
        multiplier was 2.262. Test the claim that the accuracy is 0.80: find the standard error and <M>t</M>.</>
    ),
    answer: String.raw`\text{SE} = 0.00796;\ \ t = 3.77`,
    verify: "0.00796, 3.77",
    solution: (
      <>
        <MathBlock>{String.raw`\text{SE} = \frac{0.848 - 0.812}{2 \times 2.262} = 0.00796, \qquad t = \frac{0.830 - 0.80}{0.00796} = 3.77.`}</MathBlock>
        <p>Rejected at 0.05: software gives p = 0.0044.</p>
        <p>
          <strong>Check:</strong> 0.80 lies outside the interval, so the test at 0.05 had to reject. An interval is the
          set of claims its test would keep.
        </p>
      </>
    ),
  },
  {
    id: "p-b4",
    band: 2,
    statement: (
      <>Twenty losses average 0.30 with <M>s = 0.20</M>. Find the one-sample <M>t</M> against a target of 0.40; the 95%
        point of <M>{String.raw`t_{19}`}</M> is 1.729, for the one-sided claim that the mean loss is below the target.
        Then a twenty-first case arrives with a loss of 4.0. Find the new mean, the new <M>s</M> and the new{" "}
        <M>t</M>.</>
    ),
    answer: String.raw`-2.236;\ \ 0.4762;\ \ 0.8306;\ \ 0.420`,
    verify: "-2.236, 0.4762, 0.8306, 0.420",
    solution: (
      <>
        <MathBlock>{String.raw`t = \frac{0.30 - 0.40}{0.20/\sqrt{20}} = -2.236 < -1.729.`}</MathBlock>
        <p>
          On twenty cases the claim &ldquo;below target&rdquo; is supported. Recover the sum of squares, add the new case,
          and recompute:
        </p>
        <MathBlock>{String.raw`\begin{gathered} \sum x^2 = 19 \times 0.04 + 20 \times 0.09 = 2.56, \qquad \bar x = \frac{6 + 4}{21} = 0.4762, \\ s^2 = \frac{2.56 + 16 - 21 \times 0.4762^2}{20} = 0.6899, \qquad s = 0.8306, \\ t = \frac{0.0762}{0.8306/\sqrt{21}} = 0.420. \end{gathered}`}</MathBlock>
        <p>
          One case moved the mean past the target and quadrupled <M>s</M>. A lopsided sample that has not yet met its
          rare large values has a mean and a spread that are both too small, so its <M>t</M> is too far below zero.
        </p>
        <p>
          <strong>Check:</strong> the new case alone adds <M>{String.raw`(4 - 0.30)/21 = 0.176`}</M> to the mean.
        </p>
      </>
    ),
  },

  // ---- band 3 · Outsmart --------------------------------------------------------------
  {
    id: "p-c1",
    band: 3,
    statement: (
      <>Two models&rsquo; per-case losses have the same spread <M>{String.raw`\sigma`}</M> and correlation{" "}
        <M>{String.raw`\rho`}</M>. Scoring both on the same <M>n</M> cases gives the same standard error for the gap as
        scoring each on <M>m</M> separate cases of its own. Find <M>m</M> in terms of <M>n</M> and{" "}
        <M>{String.raw`\rho`}</M>, and its value for <M>n = 500</M> and <M>{String.raw`\rho = 0.968`}</M>.</>
    ),
    hints: [
      <span key="h1">Write both squared standard errors. The separate design has no covariance term.</span>,
      <span key="h2">Paired: 2σ²(1 − ρ)/n. Separate: 2σ²/m. Set them equal.</span>,
    ],
    answer: String.raw`m = \frac{n}{1-\rho} = 15{,}625`,
    verify: "15625",
    technique: "the variance of a difference subtracts the covariance: write both designs' variances and set them equal",
    solution: (
      <>
        <MathBlock>{String.raw`\frac{2\sigma^2(1-\rho)}{n} = \frac{2\sigma^2}{m} \quad\Longrightarrow\quad m = \frac{n}{1-\rho} = \frac{500}{0.032} = 15{,}625.`}</MathBlock>
        <p>
          Five hundred shared cases are worth more than fifteen thousand cases for each model, scored apart. With{" "}
          <M>{String.raw`\rho < 0`}</M> the factor drops below 1 and pairing would hurt, but two models&rsquo; losses on
          the same cases are almost never negatively correlated: hard cases are hard for both.
        </p>
        <p>
          <strong>Check:</strong> the page&rsquo;s table agrees in spirit: at 2,000 cases each, separate test sets find
          the gap 23% of the time, against 93% for 500 paired cases.
        </p>
      </>
    ),
  },
  {
    id: "p-c2",
    band: 3,
    statement: (
      <>Write <M>{String.raw`a = s_1^2/n_1`}</M> and <M>{String.raw`b = s_2^2/n_2`}</M>, so Welch&rsquo;s degrees of
        freedom are <M>{String.raw`\nu = (a+b)^2 / \left(\frac{a^2}{n_1-1} + \frac{b^2}{n_2-1}\right)`}</M>. For{" "}
        <M>{String.raw`n_1 = 5`}</M> and <M>{String.raw`n_2 = 50`}</M>, which ratio <M>a/b</M> makes{" "}
        <M>{String.raw`\nu`}</M> largest, and what is that largest value? What does <M>{String.raw`\nu`}</M> tend to as{" "}
        <M>{String.raw`a/b \to \infty`}</M>?</>
    ),
    hints: [
      <span key="h1">The denominator is a weighted sum of squares. Cauchy–Schwarz bounds (a + b)² by it.</span>,
      <span key="h2">(a + b)² ≤ (a²/(n₁ − 1) + b²/(n₂ − 1))(n₁ − 1 + n₂ − 1), with equality when a/(n₁ − 1) = b/(n₂ − 1).</span>,
    ],
    answer: String.raw`a/b = 4/49;\ \ \nu = 53;\ \ \nu \to 4`,
    verify: "4/49, 53, 4",
    technique: "Cauchy–Schwarz: ν never exceeds the pooled degrees of freedom, and reaches them only in proportion",
    solution: (
      <>
        <MathBlock>{String.raw`\begin{gathered} (a + b)^2 = \left(\frac{a}{\sqrt{n_1-1}}\sqrt{n_1-1} + \frac{b}{\sqrt{n_2-1}}\sqrt{n_2-1}\right)^2 \\ \le \left(\frac{a^2}{n_1-1} + \frac{b^2}{n_2-1}\right)(n_1 + n_2 - 2), \\ \nu \le n_1 + n_2 - 2 = 53, \quad \text{with equality at } \frac{a}{b} = \frac{n_1-1}{n_2-1} = \frac{4}{49}. \end{gathered}`}</MathBlock>
        <p>
          As <M>{String.raw`a/b \to \infty`}</M> the small group&rsquo;s variance is everything, and{" "}
          <M>{String.raw`\nu \to a^2/(a^2/4) = 4`}</M>: the test is only as sure as its least certain group.
        </p>
        <p>
          <strong>Check:</strong> at <M>{String.raw`a = 4, b = 49`}</M>,{" "}
          <M>{String.raw`\nu = 53^2/(16/4 + 2401/49) = 2809/53 = 53`}</M>.
        </p>
      </>
    ),
  },
  {
    id: "p-c3",
    band: 3,
    statement: (
      <>Ten values have spread 3 and forty have spread 1, and the two means are equal. Replace{" "}
        <M>{String.raw`s_p^2`}</M> by its expected value to find the ratio of the pooled squared standard error to the
        true variance of <M>{String.raw`\bar x_1 - \bar x_2`}</M>. A pooled test at 1.96 then rejects when the
        difference passes how many <em>true</em> standard errors, and roughly how often?</>
    ),
    hints: [
      <span key="h1">E[s_p²] weights each group&rsquo;s variance by its degrees of freedom: (9 × 9 + 39 × 1)/48.</span>,
      <span key="h2">The true variance is 9/10 + 1/40 = 0.925; the pooled one is 2.5 × (1/10 + 1/40).</span>,
    ],
    answer: String.raw`0.3378;\ \ 1.139;\ \ 0.2546`,
    verify: "0.3378, 1.139, 0.2546",
    technique: "pooling weights the variances by degrees of freedom, while the standard error weights them by 1/n",
    solution: (
      <>
        <MathBlock>{String.raw`\begin{gathered} E[s_p^2] = \frac{9 \times 9 + 39 \times 1}{48} = 2.5, \qquad 2.5\left(\tfrac{1}{10} + \tfrac{1}{40}\right) = 0.3125, \qquad \frac{0.3125}{0.925} = 0.3378, \\ 1.96\sqrt{0.3378} = 1.139, \qquad 2\Phi(-1.139) = 0.2546. \end{gathered}`}</MathBlock>
        <p>
          The big group&rsquo;s small spread dominates the pooled variance, while the small group&rsquo;s large spread
          dominates the true one. The pooled standard error is 58% of the truth, so a 5% test rejects a quarter of true
          claims.
        </p>
        <p>
          <strong>Check:</strong> the cell&rsquo;s simulation measures 25.6% for exactly this case.
        </p>
      </>
    ),
  },
  {
    id: "p-c4",
    band: 3,
    statement: (
      <>Pairing spends degrees of freedom: <M>n</M> pairs give <M>n - 1</M>, two independent samples of <M>n</M> give{" "}
        <M>2n - 2</M>. With <M>n = 5</M> and equal spreads, how large must the correlation be before the paired 95%
        interval for the gap is narrower than the unpaired one? The 97.5% points are 2.776 on 4 degrees of freedom and
        2.306 on 8.</>
    ),
    hints: [
      <span key="h1">Compare the half-widths: multiplier times standard error, for each design.</span>,
      <span key="h2">2.776 · σ√(2(1 − ρ)/5) against 2.306 · σ√(2/5).</span>,
    ],
    answer: String.raw`\rho > 0.310`,
    verify: "0.310",
    technique: "compare whole half-widths, multiplier and standard error together, and solve for the break-even",
    solution: (
      <>
        <MathBlock>{String.raw`2.776\sqrt{1-\rho} < 2.306 \quad\Longleftrightarrow\quad \rho > 1 - \left(\frac{2.306}{2.776}\right)^2 = 0.310.`}</MathBlock>
        <p>
          Below a correlation of about 0.31, five pairs do worse than ten separate measurements: the heavier tails of{" "}
          <M>{String.raw`t_4`}</M> cost more than the covariance saves. At 50 pairs the multipliers are 2.010 and 1.984
          and the break-even is under 0.03, so for any real test set it vanishes.
        </p>
        <p>
          <strong>Check:</strong> at <M>{String.raw`\rho = 0.310`}</M>,{" "}
          <M>{String.raw`2.776\sqrt{0.690} = 2.306`}</M>.
        </p>
      </>
    ),
  },
];
