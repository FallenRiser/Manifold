import { Solve } from "@/components/Solve";
import { M } from "@/components/Math";
import type { Problem } from "@/components/Practice";

// Practice set for statistical-inference/power-and-sample-size, to the standard in docs/math-pedagogy-plan.md §5.
// Every `verify` field is parsed out of this file by scripts/math_check.py, which recomputes the answer from the
// statement and fails on a mismatch.
//
// Conventions, as the page states them: two-sided tests at 0.05 unless a problem says otherwise; z₀.₀₂₅ = 1.96,
// z₀.₂ = 0.8416, z₀.₁ = 1.2816, z₀.₀₀₅ = 2.5758; power = Φ(δ/SE − z) + Φ(−δ/SE − z), and "ignore the far tail"
// drops the second term; n = (z_{α/2} + z_β)² σ²/δ², rounded up.

const r = String.raw;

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
      <Solve
        idea={<><strong>Power</strong> is the chance that the test finds a gap that’s really there. If the true gap is <M>{r`\delta`}</M>, the statistic is centred at <M>{r`\tfrac{\delta}{\text{SE}}`}</M> instead of 0. The cutoffs stay at <M>{r`-1.96`}</M> and 1.96. So power is the area of the shifted bell beyond them.</>}
        steps={[
          { do: <>A gap of 0.03: the shift is</>, math: r`\frac{0.03}{0.01} = 3` },
          { do: <>The area above 1.96 of a bell centred at 3. (The other side is almost nothing.)</>, math: r`\Phi(3 - 1.96) = \Phi(1.04) \approx 0.851` },
          { do: <>A gap of 0.01: the shift is 1.</>, math: r`\Phi(1 - 1.96) = \Phi(-0.96) \approx 0.1685` },
          { do: <>Now the other side counts a little.</>, math: r`\Phi(-1 - 1.96) = \Phi(-2.96) \approx 0.0015, \qquad 0.1685 + 0.0015 = 0.170` },
        ]}
        check={<>Without any gap, the shift is 0, and the same sum gives <M>{r`2\Phi(-1.96) = 0.05`}</M>. So power starts at the level of the test and grows with the gap. A gap of one standard error is found in only one of six tries.</>}
      />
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
      <Solve
        idea={<>For 80% power the bell has to be shifted far enough: 1.96 to reach the cutoff, plus 0.8416 more, so that 80% lies beyond it. So the gap must be 2.8016 standard errors. Write <M>{r`\delta = 2.8016 \cdot \tfrac{\sigma}{\sqrt n}`}</M>, solve for <M>{r`n`}</M>, and round up.</>}
        steps={[
          { do: <>Write down the variance of one case, and the gap that the test should find.</>, math: r`\sigma^2 = 0.85 \cdot 0.15 = 0.1275, \qquad \delta = 0.02` },
          { do: <>For 80% power, the formula needs 1.96 for the level and 0.8416 for the power.</>, math: r`n = \frac{(1.96 + 0.8416)^2 \cdot 0.1275}{0.02^2} = 7.849 \cdot 318.75 \approx 2501.9 \quad\Rightarrow\quad 2502` },
          { do: <>90% power: 1.2816 in place of 0.8416.</>, math: r`n = (1.96 + 1.2816)^2 \cdot 318.75 = 10.508 \cdot 318.75 \approx 3349.4 \quad\Rightarrow\quad 3350` },
        ]}
        check={<>From 80% to 90% you need the factor <M>{r`\tfrac{10.508}{7.849} \approx 1.34`}</M>, whatever the gap. And to find a difference of just two points you need thousands of cases. Most test sets are far smaller.</>}
      />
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
      <Solve
        idea={<>The needed <M>{r`n`}</M> goes with <M>{r`\tfrac{1}{\delta^2}`}</M>. So half the gap needs four times the cases. If you keep <M>{r`n`}</M> instead, the shift of the bell is halved, and you can work out what power is left.</>}
        steps={[
          { do: <>(a) <M>{r`n`}</M> goes with <M>{r`\frac{1}{\delta^2}`}</M>. For half the gap you need four times as many.</>, math: r`4 \cdot 1000 = 4000` },
          { do: <>(b) At 80% power the shift is <M>{r`1.96 + 0.8416 = 2.8016`}</M>. For half the gap:</>, math: r`\frac{2.8016}{2} = 1.4008` },
          { do: <>The area beyond the cutoff.</>, math: r`\Phi(1.4008 - 1.96) = \Phi(-0.5592) \approx 0.288` },
        ]}
        check={<>Half the gap doesn’t mean half the power. It falls from 80% to 29%. That’s why planning for the gap you hope for, instead of the one that’s likely, leads to tests that find nothing.</>}
      />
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
      <Solve
        idea={<>Turn the formula round: with <M>{r`n`}</M> given, which gap is found with 80% power? It’s 2.8016 standard errors. For two arms, the standard error of the difference has both arms in it.</>}
        steps={[
          { do: <>For the difference of two shares, both arms bring their variance.</>, math: r`\sqrt{0.85 \cdot 0.15 \cdot \frac{2}{2000}} = \sqrt{0.0001275} \approx 0.011292` },
          { do: <>For 80% power the gap must be <M>{r`1.96 + 0.8416 = 2.8016`}</M> standard errors.</>, math: r`2.8016 \cdot 0.011292 \approx 0.0316` },
        ]}
        check={<>Compare with the smallest gap that’s called significant when you <strong>see</strong> it: <M>{r`1.96 \cdot 0.011292 = 0.0221`}</M>. A true gap must be larger than that, because chance may make the observed one smaller. So the test sees gaps of 3 points reliably, not of 2.</>}
      />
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
      <Solve
        idea={<>A stricter level moves the cutoff outwards, from 1.96 to 2.5758. The bell stays where the gap has put it. So less of it lies beyond the cutoff. To repair that, you need more cases.</>}
        steps={[
          { do: <>The shift belongs to 80% power at 5%.</>, math: r`1.96 + 0.8416 = 2.8016` },
          { do: <>The power with the new cutoff.</>, math: r`\Phi(2.8016 - 2.5758) = \Phi(0.2258) \approx 0.589` },
          { do: <>To get 80% back, the shift must be <M>{r`2.5758 + 0.8416 = 3.4174`}</M>. The cases grow with the square.</>, math: r`\left(\frac{3.4174}{2.8016}\right)^2 \approx 1.488` },
        ]}
        check={<>With the same number of cases you can only trade: fewer false alarms, more misses. Only more cases reduce both. Here it takes about half as many again.</>}
      />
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
      <Solve
        idea={<>The needed number of users goes with the <strong>variance</strong>. If you can explain a part of each user’s behaviour by last month’s value, that part is no longer noise. The variance shrinks by the factor <M>{r`1 - \rho^2`}</M>, and with it the experiment.</>}
        steps={[
          { do: <>(a) The variance shrinks by the factor <M>{r`1 - \rho^2`}</M>, and so does the number of users.</>, math: r`12000 \cdot (1 - 0.36) = 12000 \cdot 0.64 = 7680` },
          { do: <>(b) With 12,000 users the standard error is smaller by <M>{r`\sqrt{0.64} = 0.8`}</M>. So the shift is larger.</>, math: r`\frac{2.8016}{0.8} = 3.502, \qquad \Phi(3.502 - 1.96) = \Phi(1.542) \approx 0.938` },
          { do: <>(c) Half as many users means that <M>{r`1 - \rho^2 = \tfrac12`}</M>.</>, math: r`\rho = \sqrt{0.5} \approx 0.707` },
        ]}
        check={<>With <M>{r`\rho = 0`}</M>, last month says nothing, and nothing changes. The closer <M>{r`\rho`}</M> is to 1, the less noise is left. The method is known as CUPED, and it’s free: you already have last month’s data.</>}
      />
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
      <Solve
        idea={<>With one degree of freedom, a chi-squared statistic is the square of a <M>{r`z`}</M>. If there’s a real association, that <M>{r`z`}</M> is shifted by <M>{r`\sqrt\lambda`}</M>. So you can use everything you know about the power of a <M>{r`z`}</M>-test, with <M>{r`\sqrt\lambda`}</M> as the shift.</>}
        steps={[
          { do: <>(a) <M>{r`(Z + \sqrt\lambda)^2`}</M> is above 3.841 exactly when <M>{r`|Z + \sqrt\lambda|`}</M> is above 1.96. For 80% power the shift must be 2.8016.</>, math: r`\lambda = 2.8016^2 \approx 7.849` },
          { do: <>(b) <M>{r`\lambda = n\varphi^2`}</M>. Solve for <M>{r`n`}</M>.</>, math: r`n = \frac{7.849}{0.0666^2} \approx 1769.6 \quad\Rightarrow\quad 1770` },
          { do: <>(c) Put in 500 cases, and take the root.</>, math: r`\lambda = 500 \cdot 0.0666^2 \approx 2.218, \qquad \sqrt\lambda \approx 1.489` },
          { do: <>The power is the area beyond the cutoffs on both sides, seen from the shifted centre.</>, math: r`\Phi(1.489 - 1.96) + \Phi(-1.489 - 1.96) = 0.3188 + 0.0003 \approx 0.319` },
        ]}
        check={<>The formula for two proportions gives 1,771 cases for the same gap. It’s the same test, described in two ways. And it explains why 500 cases found nothing: they’d find this association only one time in three.</>}
      />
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
      <Solve
        idea={<>Two different spreads matter. The <strong>cutoff</strong> is set under the claim, with <M>{r`\sigma_0`}</M>. The bell of the estimate sits at the <strong>truth</strong>, with <M>{r`\sigma_1`}</M>. So the gap has to hold 1.96 standard errors of the first kind plus 0.8416 of the second.</>}
        steps={[
          { do: <>Under the claim, one case has the first spread. In truth it has the second.</>, math: r`\sigma_0 = \sqrt{0.86 \cdot 0.14} \approx 0.34699, \qquad \sigma_1 = \sqrt{0.8429 \cdot 0.1571} \approx 0.36390` },
          { do: <>The gap is the difference between the claim and the truth.</>, math: r`\delta = 0.86 - 0.8429 = 0.0171` },
          { do: <>The cutoff uses <M>{r`\sigma_0`}</M> and the power uses <M>{r`\sigma_1`}</M>. Put in both.</>, math: r`n = \left(\frac{1.96 \cdot 0.34699 + 0.8416 \cdot 0.36390}{0.0171}\right)^2 = \left(\frac{0.98636}{0.0171}\right)^2 \approx 3327 \quad\Rightarrow\quad 3328` },
          { do: <>The usual shortcut takes <M>{r`\sigma_0`}</M> for both.</>, math: r`n = \frac{7.849 \cdot 0.1204}{0.0171^2} \approx 3232` },
        ]}
        check={<>The truth, 0.843, is closer to a half than the claim, so its bell is a little wider. That costs 3% more cases. For planning, the simple formula with one <M>{r`\sigma`}</M> is nearly always good enough.</>}
      />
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
      <Solve
        idea={<>Which gap can a test with these group sizes find reliably? 2.8016 standard errors, as before. Then compare it with the gap that’s really there. If the real one is much smaller, “nothing found” says nothing.</>}
        steps={[
          { do: <>The standard error of the difference.</>, math: r`\sqrt{0.176 \cdot 0.824 \cdot \left(\frac{1}{243} + \frac{1}{257}\right)} \approx 0.03407` },
          { do: <>The gap that’s found with 80% power.</>, math: r`2.8016 \cdot 0.03407 \approx 0.0955` },
          { do: <>The real gap is 0.0484, about half of that. So no, it isn’t above.</>, math: r`0.0484 < 0.0955` },
        ]}
        check={<>What power does the test have for the real gap? <M>{r`\tfrac{0.0484}{0.03407} \approx 1.42`}</M>, and <M>{r`\Phi(1.42 - 1.96) \approx 0.29`}</M>. So the earlier verdict “no difference shown” came from a test that would have missed it in 7 of 10 cases.</>}
      />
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
      <Solve
        idea={<>You have a budget, and two groups with different costs and spreads. You want the smallest variance for the money. Multiply budget by variance: by the Cauchy-Schwarz inequality this product can’t go below a fixed number, and equality tells you the best split.</>}
        steps={[
          { do: <>(a) The product, and its lower limit.</>, math: r`(c_1n_1 + c_2n_2)\left(\frac{\sigma_1^2}{n_1} + \frac{\sigma_2^2}{n_2}\right) \ge \left(\sigma_1\sqrt{c_1} + \sigma_2\sqrt{c_2}\right)^2` },
          { do: <>Equality holds when both pairs have the same ratio: <M>{r`\tfrac{\sqrt{c_1n_1}}{\sigma_1/\sqrt{n_1}} = \tfrac{\sqrt{c_2n_2}}{\sigma_2/\sqrt{n_2}}`}</M>. Solve it for the ratio of the sizes.</>, math: r`\frac{n_1}{n_2} = \frac{\sigma_1}{\sigma_2}\sqrt{\frac{c_2}{c_1}}` },
          { do: <>(b) For a yes-or-no outcome, the spread is <M>{r`\sqrt{p(1 - p)}`}</M>. Work it out for both groups.</>, math: r`\sigma_1 = \sqrt{0.18 \cdot 0.82} \approx 0.38419, \qquad \sigma_2 = \sqrt{0.13 \cdot 0.87} \approx 0.33630` },
          { do: <>The best ratio is that of the spreads, times the root of the ratio of the costs.</>, math: r`\frac{0.38419}{0.33630} \cdot \sqrt{\frac41} = 1.1424 \cdot 2 \approx 2.285` },
          { do: <>Compare the products: best, and with equal groups.</>, math: r`\frac{(0.38419 + 2 \cdot 0.33630)^2}{(0.1476 + 0.1131)(1 + 4)} = \frac{1.11681}{1.3035} \approx 0.857` },
          { do: <>What’s missing to 1 is the saving.</>, math: r`1 - 0.857 = 0.143` },
        ]}
        check={<>With equal costs the rule gives <M>{r`\tfrac{\sigma_1}{\sigma_2} \approx 1.14`}</M>, almost equal groups. So splitting evenly is rarely far from best. It’s worth thinking about when one kind of case is much more expensive.</>}
      />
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
      <Solve
        idea={<>Cases from the same source are alike, so ten of them are worth less than ten independent ones. The variance grows by the <strong>design effect</strong> <M>{r`1 + (m - 1)\rho`}</M>. That one factor answers all the questions.</>}
        steps={[
          { do: <>(a) Inside a group there are <M>{r`m`}</M> variances and <M>{r`m(m - 1)`}</M> covariances. For <M>{r`k`}</M> groups:</>, math: r`k\big(m + m(m - 1)\rho\big)p(1 - p) = np(1 - p)\big(1 + (m - 1)\rho\big)` },
          { do: <>(b) The factor is the ratio of the two variances.</>, math: r`1 + 9\rho = \frac{296}{66} \approx 4.485 \quad\Rightarrow\quad \rho \approx 0.387` },
          { do: <>(c) The needed cases grow by the same factor.</>, math: r`1800 \cdot 4.4848 \approx 8073` },
          { do: <>In whole groups of 10 that’s 808 groups.</>, math: r`8080` },
          { do: <>(d) <M>{r`k`}</M> groups of size <M>{r`m`}</M> are worth <M>{r`\tfrac{km}{1 + (m - 1)\rho}`}</M> independent cases. As <M>{r`m`}</M> grows, that approaches</>, math: r`\frac{k}{\rho} = \frac{50}{0.387} \approx 129` },
        ]}
        check={<>The 500 clustered cases were worth <M>{r`\tfrac{500}{4.485} \approx 111`}</M>, already close to the limit of 129. So collecting more cases from the same 50 sources hardly helps. Collect more sources.</>}
      />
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
      <Solve
        idea={<>“Observed power” pretends that the true gap is exactly the one you saw. Then the shift is your own <M>{r`|z|`}</M>. But <M>{r`|z|`}</M> and the <M>{r`p`}</M>-value are the same information in different clothes. So observed power can’t tell you anything new.</>}
        steps={[
          { do: <>(a) The formula has only <M>{r`|z|`}</M> in it, and <M>{r`|z|`}</M> comes from <M>{r`p`}</M> alone.</>, math: r`\Phi(|z| - 1.96) + \Phi(-|z| - 1.96), \qquad |z| = \Phi^{-1}\left(1 - \frac p2\right)` },
          { do: <>(b) For <M>{r`p = 0.32`}</M>, <M>{r`|z| \approx 0.9945`}</M>.</>, math: r`\Phi(-0.9655) + \Phi(-2.9545) = 0.1671 + 0.0016 \approx 0.169` },
          { do: <>For <M>{r`p = 0.01`}</M>, <M>{r`|z| \approx 2.5758`}</M>.</>, math: r`\Phi(0.6158) + \Phi(-4.5358) \approx 0.731` },
          { do: <>(c) If the test doesn’t reject, <M>{r`|z|`}</M> is below 1.96. Then the first term is below <M>{r`\Phi(0) = \tfrac12`}</M>, and the second is tiny.</> },
        ]}
        check={<>So “not significant, and the observed power was low” says the same thing twice. For the class table, the observed power is 0.17, while the true power for the world’s gap was 0.32. Work out power <strong>before</strong> the test, for a gap that would matter to you.</>}
      />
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
      <Solve
        idea={<>Planning for a <strong>narrow interval</strong> isn’t the same as planning to <strong>find</strong> a gap. If the half-width equals the true gap, then the estimate lands above or below <M>{r`h`}</M> with equal chances, and in half of the cases the interval still reaches 0.</>}
        steps={[
          { do: <>(a) The shift is 1.96, exactly at the cutoff.</>, math: r`\Phi(1.96 - 1.96) = \Phi(0) = 0.500` },
          { do: <>(b) For 80% power the shift must be 2.8016. The cases grow with the square.</>, math: r`\left(\frac{2.8016}{1.96}\right)^2 \approx 2.043` },
          { do: <>(c) The half-width shrinks accordingly.</>, math: r`\frac{1.96}{2.8016} \approx 0.700` },
        ]}
        check={<>So if you want to detect a gap of 1 point, an interval of ±1 point isn’t enough. You need ±0.7 points, with twice as many cases. Many tables with “cases needed for ±1 point” are read wrongly in just this way.</>}
      />
    ),
  },
];
