import { M, MathBlock } from "@/components/Math";
import type { Problem } from "@/components/Practice";

// Practice set for statistical-inference/power-and-sample-size, to the standard in docs/math-pedagogy-plan.md §5.
// Every `verify` field is parsed out of this file by scripts/math_check.py, which recomputes the answer from the
// statement and fails on a mismatch.
//
// Conventions, as the page states them: two-sided tests at 0.05 unless a problem says otherwise; z₀.₀₂₅ = 1.96,
// z₀.₂ = 0.8416, z₀.₁ = 1.2816, z₀.₀₀₅ = 2.5758; power = Φ(δ/SE − z) + Φ(−δ/SE − z), and "ignore the far tail"
// drops the second term; n = (z_{α/2} + z_β)² σ²/δ², rounded up.

export const POWER_PROBLEMS: Problem[] = [
  // ---- band 1 · Apply -----------------------------------------------------------------
  {
    id: "b-a1",
    band: 1,
    statement: (
      <>A two-sided z-test at 0.05 compares two error rates, and the estimated gap has standard error 0.01 whatever the
        truth. Find the test&rsquo;s power when the true gap is 0.03, and when it is 0.01.</>
    ),
    answer: String.raw`0.851;\ \ 0.170`,
    verify: "0.851, 0.170",
    solution: (
      <>
        <MathBlock>{String.raw`\begin{gathered} \delta/\text{SE} = 3{:}\quad \Phi(3 - 1.96) + \Phi(-3 - 1.96) \\ = \Phi(1.04) + \Phi(-4.96) = 0.8508 + 0.0000004 = 0.851, \\ \delta/\text{SE} = 1{:}\quad \Phi(-0.96) + \Phi(-2.96) = 0.1685 + 0.0015 = 0.170. \end{gathered}`}</MathBlock>
        <p>
          The statistic is centred at <M>{String.raw`\delta/\text{SE}`}</M> instead of 0, and power is its chance of
          landing beyond either cut-off. The far tail counts for a little only when the gap is small.
        </p>
        <p>
          <strong>Check:</strong> at a true gap of 0 the same sum is <M>{String.raw`2\Phi(-1.96) = 0.05`}</M>: with no gap,
          power is <M>{String.raw`\alpha`}</M>.
        </p>
      </>
    ),
  },
  {
    id: "b-a2",
    band: 1,
    statement: (
      <>You want a test of a claimed accuracy of 0.85 to detect a true accuracy of 0.83, two-sided at 0.05 with 80%
        power. Using <M>{String.raw`\sigma = \sqrt{0.85 \times 0.15}`}</M> for both curves, how many test cases? How many
        for 90% power?</>
    ),
    answer: String.raw`2{,}502;\ \ 3{,}350`,
    verify: "2502, 3350",
    solution: (
      <>
        <MathBlock>{String.raw`\begin{gathered} n = \frac{(1.96 + 0.8416)^2 \times 0.1275}{0.02^2} = 7.849 \times 318.75 = 2501.9 \;\to\; 2{,}502, \\ n_{90} = (1.96 + 1.2816)^2 \times 318.75 = 10.508 \times 318.75 = 3349.4 \;\to\; 3{,}350. \end{gathered}`}</MathBlock>
        <p>Round up: the formula gives the size at which power just reaches the target.</p>
        <p>
          <strong>Check:</strong> going from 80% to 90% multiplies <M>n</M> by{" "}
          <M>{String.raw`10.508/7.849 = 1.34`}</M> at any gap and any spread.
        </p>
      </>
    ),
  },
  {
    id: "b-a3",
    band: 1,
    statement: (
      <>A test has 80% power at <M>{String.raw`n = 1{,}000`}</M> for a gap <M>{String.raw`\delta`}</M>. (a) How many cases
        give it 80% power for a gap of <M>{String.raw`\delta/2`}</M>? (b) What is its power for{" "}
        <M>{String.raw`\delta/2`}</M> at <M>{String.raw`n = 1{,}000`}</M>? Ignore the far tail.</>
    ),
    answer: String.raw`4{,}000;\ \ 0.288`,
    verify: "4000, 0.288",
    solution: (
      <>
        <MathBlock>{String.raw`\begin{gathered} n \propto 1/\delta^2 \;\Rightarrow\; 4 \times 1000 = 4000, \\ \frac{\delta}{\text{SE}} = 1.96 + 0.8416 = 2.8016 \;\to\; \frac{2.8016}{2} = 1.4008, \\ \Phi(1.4008 - 1.96) = \Phi(-0.559) = 0.288. \end{gathered}`}</MathBlock>
        <p>Halving the gap halves the shift of the curve; it takes four times the cases to put it back.</p>
        <p>
          <strong>Check:</strong> the far tail, <M>{String.raw`\Phi(-3.36) = 0.0004`}</M>, would not change the third
          decimal.
        </p>
      </>
    ),
  },
  {
    id: "b-a4",
    band: 1,
    statement: (
      <>An A/B test gives each arm 2,000 cases, and both rates are near 0.85. What is the smallest true gap it detects
        with 80% power at 0.05? (A problem on the z-tests page found it calls an observed gap of 2.21 points
        significant.)</>
    ),
    answer: String.raw`0.0316`,
    verify: "0.0316",
    solution: (
      <>
        <MathBlock>{String.raw`(1.96 + 0.8416)\sqrt{0.85 \times 0.15 \times \tfrac{2}{2000}} = 2.8016 \times 0.011292 = 0.0316.`}</MathBlock>
        <p>
          A true gap of 3.2 points. The 2.2-point threshold is where an observed gap starts to count; a true gap must sit
          0.84 standard errors beyond it to clear it 80% of the time.
        </p>
        <p>
          <strong>Check:</strong> <M>{String.raw`0.0221 \times 2.8016/1.96 = 0.0316`}</M>.
        </p>
      </>
    ),
  },
  {
    id: "b-a5",
    band: 1,
    statement: (
      <>A test has 80% power at <M>{String.raw`\alpha = 0.05`}</M>, two-sided. Keeping <M>n</M> fixed, what is its power
        at <M>{String.raw`\alpha = 0.01`}</M>? By what factor must <M>n</M> grow to bring it back to 80%? Ignore the far
        tail.</>
    ),
    answer: String.raw`0.589;\ \ 1.488`,
    verify: "0.589, 1.488",
    solution: (
      <>
        <MathBlock>{String.raw`\begin{gathered} \frac{\delta}{\text{SE}} = 2.8016{:}\quad \Phi(2.8016 - 2.5758) = \Phi(0.226) = 0.589, \\ \frac{(2.5758 + 0.8416)^2}{(1.96 + 0.8416)^2} = \frac{11.679}{7.849} = 1.488. \end{gathered}`}</MathBlock>
        <p>
          The stricter level moves the cut-off outwards while the curve stays where the gap put it, so power falls; half
          as many cases again restore it.
        </p>
        <p>
          <strong>Check:</strong> fewer false alarms cost misses at a fixed <M>n</M>. Only more cases lower both.
        </p>
      </>
    ),
  },

  // ---- band 2 · Analyse ---------------------------------------------------------------
  {
    id: "b-b1",
    band: 2,
    statement: (
      <>A test of a product metric needs 12,000 users per arm for 80% power at 0.05. Subtracting from each user&rsquo;s
        metric the best multiple of their value from the month before leaves the gap unchanged and multiplies the
        variance by <M>{String.raw`1 - \rho^2`}</M>, where <M>{String.raw`\rho = 0.6`}</M> is the correlation between the two
        months. (a) How many users per arm now give 80% power? (b) What power do 12,000 per arm give now? (c) What
        correlation would halve the requirement?</>
    ),
    answer: String.raw`7{,}680;\ \ 0.938;\ \ 0.707`,
    verify: "7680, 0.938, 0.707",
    solution: (
      <>
        <MathBlock>{String.raw`\begin{gathered} n \propto \sigma^2{:}\quad 12000 \times (1 - 0.36) = 7680, \\ \text{SE} \times \sqrt{0.64} = 0.8\,\text{SE}{:}\quad \Phi\Big(\frac{2.8016}{0.8} - 1.96\Big) = \Phi(1.542) = 0.938, \\ 1 - \rho^2 = \tfrac12 \;\Rightarrow\; \rho = 0.707. \end{gathered}`}</MathBlock>
        <p>
          The adjustment removes the part of each user&rsquo;s metric that last month already predicted. That part is
          noise for the comparison, and noise is what the cases were paying for.
        </p>
        <p>
          <strong>Check:</strong> at <M>{String.raw`\rho = 0`}</M> nothing changes, and as <M>{String.raw`\rho \to 1`}</M>{" "}
          the requirement falls towards zero.
        </p>
      </>
    ),
  },
  {
    id: "b-b2",
    band: 2,
    statement: (
      <>A 2 &times; 2 chi-squared test has noncentrality <M>{String.raw`\lambda = n\varphi^2`}</M>, where{" "}
        <M>{String.raw`\varphi`}</M> is the table&rsquo;s association in the world; the world&rsquo;s table of class by
        right or wrong has <M>{String.raw`\varphi = 0.0666`}</M>. (a) Explain why <M>{String.raw`\lambda = 7.849`}</M> gives
        80% power at 0.05 on one degree of freedom. (b) How many cases make <M>{String.raw`\lambda = 7.849`}</M>? (c) What
        power do 500 cases have?</>
    ),
    answer: String.raw`1{,}770;\ \ 0.319`,
    verify: "1770, 0.319",
    solution: (
      <>
        <p>
          (a) On one degree of freedom the statistic is <M>{String.raw`(Z + \sqrt\lambda)^2`}</M>, and it passes 3.841 when{" "}
          <M>{String.raw`|Z + \sqrt\lambda| > 1.96`}</M>: the z-test with its curve shifted by <M>{String.raw`\sqrt\lambda`}</M>.
          80% power needs a shift of <M>{String.raw`1.96 + 0.8416`}</M>, so{" "}
          <M>{String.raw`\lambda = 2.8016^2 = 7.849`}</M>.
        </p>
        <MathBlock>{String.raw`\begin{gathered} n = \frac{7.849}{0.0666^2} = 1769.6 \;\to\; 1{,}770, \\ \lambda = 500 \times 0.0666^2 = 2.218,\ \ \sqrt\lambda = 1.489{:}\quad \Phi(-0.471) + \Phi(-3.449) = 0.319. \end{gathered}`}</MathBlock>
        <p>
          <strong>Check:</strong> the page&rsquo;s two-proportion formula gives 1,771 cases and 0.318 for the same gap: one
          test, two descriptions of its effect.
        </p>
      </>
    ),
  },
  {
    id: "b-b3",
    band: 2,
    statement: (
      <>A test set will check the claim &ldquo;the model is 86% accurate&rdquo;, and it is really 84.29% accurate. The
        score test&rsquo;s cut-off uses the claim&rsquo;s <M>{String.raw`\sigma_0 = \sqrt{0.86 \times 0.14}`}</M>, while the
        estimate spreads with the truth&rsquo;s <M>{String.raw`\sigma_1 = \sqrt{0.8429 \times 0.1571}`}</M>. How many cases
        give 80% power at 0.05, two-sided, ignoring the far tail? How many if you use <M>{String.raw`\sigma_0`}</M> for
        both?</>
    ),
    answer: String.raw`3{,}328;\ \ 3{,}232`,
    verify: "3328, 3232",
    solution: (
      <>
        <MathBlock>{String.raw`\begin{gathered} n = \frac{(1.96\,\sigma_0 + 0.8416\,\sigma_1)^2}{\delta^2} = \frac{(0.68009 + 0.30625)^2}{0.0171^2} \\ = \frac{0.97288}{0.00029241} = 3327.1 \;\to\; 3{,}328, \\ \frac{7.849 \times 0.1204}{0.00029241} = 3231.8 \;\to\; 3{,}232. \end{gathered}`}</MathBlock>
        <p>
          The truth sits further from 0.5 than the claim does in spread terms, so its curve is wider and needs more cases
          to clear the cut-off. With one <M>{String.raw`\sigma`}</M> the formula is 3% short.
        </p>
        <p>
          <strong>Check:</strong> the page&rsquo;s cell, with the unrounded truth 0.84293, gives 3,339; the exact binomial
          test on the logic-of-a-test page rejected this claim 56% of the time at 2,000 cases and 92% at 5,000.
        </p>
      </>
    ),
  },
  {
    id: "b-b4",
    band: 2,
    statement: (
      <>Your 500 cases split 243 and 257 between the classes, with an overall error rate of 0.176. Using that rate for
        both curves, what is the smallest gap between the classes&rsquo; error rates that a test on 500 cases like these
        finds with 80% power? Is the world&rsquo;s gap of 4.84 points above it?</>
    ),
    answer: String.raw`0.0955`,
    verify: "0.0955",
    solution: (
      <>
        <MathBlock>{String.raw`2.8016\sqrt{0.176 \times 0.824\left(\tfrac{1}{243} + \tfrac{1}{257}\right)} = 2.8016 \times 0.03407 = 0.0955.`}</MathBlock>
        <p>
          9.5 points: twice the world&rsquo;s gap. The chi-squared page&rsquo;s verdict on your table, p = 0.32, came from a
          test that could reliably see only gaps twice as large as the one that is there.
        </p>
        <p>
          <strong>Check:</strong> the same standard error, 0.0341, sits under that page&rsquo;s worked example 2, and{" "}
          <M>{String.raw`0.0484/0.0341 = 1.42`}</M> standard errors gives power{" "}
          <M>{String.raw`\Phi(1.42 - 1.96) \approx 0.29`}</M>.
        </p>
      </>
    ),
  },

  // ---- band 3 · Hard ------------------------------------------------------------------
  {
    id: "b-c1",
    band: 3,
    statement: (
      <>Two groups have outcome spreads <M>{String.raw`\sigma_1`}</M> and <M>{String.raw`\sigma_2`}</M>, and a case costs{" "}
        <M>{String.raw`c_1`}</M> in group 1 and <M>{String.raw`c_2`}</M> in group 2. The gap&rsquo;s standard error is{" "}
        <M>{String.raw`\sqrt{\sigma_1^2/n_1 + \sigma_2^2/n_2}`}</M>. (a) Show that for a fixed budget it is smallest when{" "}
        <M>{String.raw`n_1/n_2 = (\sigma_1/\sigma_2)\sqrt{c_2/c_1}`}</M>. (b) Class-0 cases (error rate 0.18) cost 1 to
        label, class-1 cases (error rate 0.13) cost 4. What ratio <M>{String.raw`n_1/n_2`}</M> is best, and what share of
        the budget does it save over equal groups with the same standard error?</>
    ),
    hints: [
      <span key="h1">Write the budget as B = c₁n₁ + c₂n₂ and the variance as V = σ₁²/n₁ + σ₂²/n₂, and look at the product BV.</span>,
      <span key="h2">Cauchy–Schwarz: (c₁n₁ + c₂n₂)(σ₁²/n₁ + σ₂²/n₂) ≥ (σ₁√c₁ + σ₂√c₂)², with equality when nᵢ√cᵢ is proportional to σᵢ/√cᵢ.</span>,
    ],
    answer: String.raw`2.285;\ \ 0.143`,
    verify: "2.285, 0.143",
    technique: "Cauchy–Schwarz on budget × variance: the best split puts cases where the spread is large and the price is low",
    solution: (
      <>
        <MathBlock>{String.raw`\begin{gathered} BV = (c_1n_1 + c_2n_2)\Big(\frac{\sigma_1^2}{n_1} + \frac{\sigma_2^2}{n_2}\Big) \ge (\sigma_1\sqrt{c_1} + \sigma_2\sqrt{c_2})^2, \\ \text{equality when } \frac{\sqrt{c_1 n_1}}{\sigma_1/\sqrt{n_1}} = \frac{\sqrt{c_2 n_2}}{\sigma_2/\sqrt{n_2}} \;\Leftrightarrow\; \frac{n_1}{n_2} = \frac{\sigma_1}{\sigma_2}\sqrt{\frac{c_2}{c_1}}. \end{gathered}`}</MathBlock>
        <p>
          The bound does not depend on the split, so attaining it minimises the budget for a given variance (and the
          variance for a given budget). With <M>{String.raw`\sigma_1 = \sqrt{0.1476} = 0.3842`}</M> and{" "}
          <M>{String.raw`\sigma_2 = \sqrt{0.1131} = 0.3363`}</M>:
        </p>
        <MathBlock>{String.raw`\begin{gathered} \frac{n_1}{n_2} = 1.1424 \times 2 = 2.285, \\ \frac{BV_{\text{best}}}{BV_{\text{equal}}} = \frac{(0.3842 + 2 \times 0.3363)^2}{(0.1476 + 0.1131)(1 + 4)} = \frac{1.1168}{1.3035} = 0.857. \end{gathered}`}</MathBlock>
        <p>A saving of 14.3%: label 2.3 cheap cases for every expensive one.</p>
        <p>
          <strong>Check:</strong> with equal costs the rule gives <M>{String.raw`n_1/n_2 = \sigma_1/\sigma_2 = 1.14`}</M>,
          close to equal groups, which is why splitting a test set evenly is rarely far from best.
        </p>
      </>
    ),
  },
  {
    id: "b-c2",
    band: 3,
    statement: (
      <>Test cases come in groups of <M>m</M> from one source, and two outcomes in the same group have correlation{" "}
        <M>{String.raw`\rho`}</M>. (a) Show that the error count of <M>k</M> groups has variance{" "}
        <M>{String.raw`np(1-p)\,[1 + (m-1)\rho]`}</M> with <M>{String.raw`n = km`}</M>. (b) On the chi-squared page, test sets
        of 50 groups of 10 had an error-count variance of 296 against 66 for independent cases. Find{" "}
        <M>{String.raw`\rho`}</M>. (c) A test needs 1,800 independent cases. How many cases in groups of 10 match it? (d)
        Show that 50 groups, however large, are worth at most <M>{String.raw`50/\rho`}</M> independent cases, and find
        it.</>
    ),
    hints: [
      <span key="h1">The variance of a sum is the sum of all the covariances: m variances and m(m − 1) covariances inside each group, none between groups.</span>,
      <span key="h2">Effective cases = n/[1 + (m − 1)ρ] = km/[1 + (m − 1)ρ]. Let m grow.</span>,
    ],
    answer: String.raw`\rho = 0.387;\ \ 8{,}080;\ \ 129`,
    verify: "0.387, 8080, 129",
    technique: "the variance of a sum counts every covariance: correlation inside a group multiplies the variance by the design effect 1 + (m − 1)ρ",
    solution: (
      <>
        <MathBlock>{String.raw`\begin{gathered} \operatorname{Var}\Big(\sum_{g}\sum_{i} Y_{gi}\Big) = k\,[\,m\,p(1-p) + m(m-1)\rho\,p(1-p)\,] \\ = np(1-p)\,[1 + (m-1)\rho], \\ 1 + 9\rho = \frac{296}{66} = 4.485 \;\Rightarrow\; \rho = 0.387. \end{gathered}`}</MathBlock>
        <p>
          The required <M>n</M> grows with the variance, so it grows by the same factor:{" "}
          <M>{String.raw`1800 \times 4.485 = 8073`}</M> cases, which is 808 whole groups, 8,080 cases.
        </p>
        <MathBlock>{String.raw`n_{\text{eff}} = \frac{km}{1 + (m-1)\rho} = \frac{k}{\rho + (1 - \rho)/m} \;\uparrow\; \frac{k}{\rho} = \frac{50}{0.387} = 129.`}</MathBlock>
        <p>
          Fifty sources are worth at most 129 independent cases however many each one supplies. When the cases cluster,
          more sources help and more cases per source barely do.
        </p>
        <p>
          <strong>Check:</strong> the page&rsquo;s 500 clustered cases were worth <M>{String.raw`500/4.485 = 111`}</M>{" "}
          independent ones, already close to the ceiling of 129.
        </p>
      </>
    ),
  },
  {
    id: "b-c3",
    band: 3,
    statement: (
      <>Some reports follow a test with its &ldquo;observed power&rdquo;: the power the test would have if the true effect
        equalled the observed one. For a two-sided z-test at 0.05, (a) show that observed power depends only on the
        p-value, (b) find it at p = 0.32 and at p = 0.01, and (c) show that it is below one half whenever the test does
        not reject.</>
    ),
    hints: [
      <span key="h1">The observed effect divided by its standard error is the observed z, and |z| = Φ⁻¹(1 − p/2).</span>,
      <span key="h2">Observed power is Φ(|z| − 1.96) + Φ(−|z| − 1.96), which increases with |z|; at |z| = 1.96 the first term is exactly ½.</span>,
    ],
    answer: String.raw`0.169;\ \ 0.731`,
    verify: "0.169, 0.731",
    technique: "a quantity computed from the p-value alone is a relabelling of the p-value: it cannot add evidence",
    solution: (
      <>
        <MathBlock>{String.raw`\begin{gathered} \text{observed power} = \Phi(|z| - 1.96) + \Phi(-|z| - 1.96), \qquad |z| = \Phi^{-1}(1 - p/2), \\ p = 0.32{:}\ |z| = 0.9945,\ \ \Phi(-0.966) + \Phi(-2.954) = 0.1671 + 0.0016 = 0.169, \\ p = 0.01{:}\ |z| = 2.5758,\ \ \Phi(0.616) + \Phi(-4.536) = 0.731. \end{gathered}`}</MathBlock>
        <p>
          (a) The formula has <M>p</M> as its only input. (c) It increases with <M>|z|</M>, and a test that does not
          reject has <M>{String.raw`|z| < 1.96`}</M>, so observed power is below{" "}
          <M>{String.raw`\Phi(0) + \Phi(-3.92) = 0.50004`}</M>, and at most one half once the far tail is dropped.
          &ldquo;Not significant, and the observed power was low&rdquo; says the same thing twice; it is no evidence that
          the effect is absent.
        </p>
        <p>
          <strong>Check:</strong> the chi-squared page&rsquo;s class test gave p = 0.32 and so observed power 0.17, while
          the true power for the world&rsquo;s gap on those cases is 0.32. Power belongs to a planned gap, not to the
          data.
        </p>
      </>
    ),
  },
  {
    id: "b-c4",
    band: 3,
    statement: (
      <>A team sizes a test set so that the 95% interval for a gap has half-width <M>h</M>, using{" "}
        <M>{String.raw`n = 1.96^2\sigma^2/h^2`}</M>. (a) If the true gap is exactly <M>h</M>, how often does the interval
        exclude 0? (b) How many times as many cases give 80% power for a gap of <M>h</M>? (c) At that size, what is the
        interval&rsquo;s half-width, as a multiple of <M>h</M>?</>
    ),
    hints: [
      <span key="h1">The interval excludes 0 exactly when the two-sided test rejects. At the planned size, h is 1.96 standard errors.</span>,
      <span key="h2">80% power needs h = 2.8016 standard errors, and the half-width is always 1.96 standard errors.</span>,
    ],
    answer: String.raw`0.500;\ \ 2.043;\ \ 0.700\,h`,
    verify: "0.500, 2.043, 0.700",
    technique: "an interval and a test are one object: sizing for a margin of h gives a coin flip's chance of detecting a gap of h",
    solution: (
      <>
        <MathBlock>{String.raw`\begin{gathered} \frac{h}{\text{SE}} = 1.96{:}\quad \Phi(1.96 - 1.96) + \Phi(-3.92) = 0.5 + 0.00004 = 0.500, \\ \frac{(1.96 + 0.8416)^2}{1.96^2} = \frac{7.849}{3.842} = 2.043, \qquad \frac{1.96}{2.8016} = 0.700. \end{gathered}`}</MathBlock>
        <p>
          A test set built to measure a gap to within <M>h</M> detects a true gap of <M>h</M> only half the time: the
          estimate lands below <M>h</M> half the time, and then the interval reaches 0. Detecting it 80% of the time takes
          twice the cases and an interval 30% narrower.
        </p>
        <p>
          <strong>Check:</strong> the &ldquo;how many cases for &plusmn;1 point&rdquo; table on the What 95% means page
          plans an interval, not a detection; read it as a coin flip for a 1-point gap.
        </p>
      </>
    ),
  },
];
