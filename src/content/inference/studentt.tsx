import { M, MathBlock } from "@/components/Math";
import type { Problem } from "@/components/Practice";

// Practice set for statistical-inference/students-t, to the standard in docs/math-pedagogy-plan.md §5.
// Every `verify` field is parsed out of this file by scripts/math_check.py, which recomputes the answer
// from the statement and fails on a mismatch.
//
// Conventions, as the page states them: tₖ is the distribution of Z/√(V/k) for independent Z ~ N(0, 1)
// and V ~ χ²ₖ; tₖ,ᵤ is its u-quantile (the page's table gives the 90%, 95%, 97.5%, 99% and 99.5%
// points); for a normal sample of n, (x̄ − μ)/(s/√n) follows tₙ₋₁.

export const STUDENT_PROBLEMS: Problem[] = [
  // ---- band 1 · Apply -----------------------------------------------------------------
  {
    id: "t-a1",
    band: 1,
    statement: (
      <>Ten independent test sets give accuracies with mean 0.812 and standard deviation <M>{String.raw`s = 0.015`}</M>.
        Using <M>{String.raw`t_{9,\,0.975} = 2.262`}</M>, give a 95% interval for the model&rsquo;s true accuracy.</>
    ),
    answer: String.raw`0.8013\ \text{to}\ 0.8227`,
    verify: "0.8013, 0.8227",
    solution: (
      <>
        <p>
          Ten scores leave <M>{String.raw`10 - 1 = 9`}</M> degrees of freedom. The standard error is{" "}
          <M>{String.raw`s/\sqrt{10}`}</M>, and the interval reaches 2.262 of them each way:
        </p>
        <MathBlock>{String.raw`0.812 \pm 2.262 \times \frac{0.015}{\sqrt{10}} = 0.812 \pm 0.0107 = 0.8013\ \text{to}\ 0.8227.`}</MathBlock>
        <p>
          <strong>Check:</strong> with 1.96 in place of 2.262 the half-width would be 0.0093, about 13% narrower,
          and it would cover the truth about 92% of the time rather than 95% (problem 6).
        </p>
      </>
    ),
  },
  {
    id: "t-a2",
    band: 1,
    statement: (
      <>Sixteen training seeds give a mean score of 0.871 with <M>{String.raw`s = 0.02`}</M>. A paper reports 0.86 for
        the same setup. Find the t-statistic <M>{String.raw`(\bar x - 0.86)/(s/\sqrt n)`}</M>, and the 95% interval for the
        mean over seeds, using <M>{String.raw`t_{15,\,0.975} = 2.131`}</M>.</>
    ),
    answer: String.raw`T = 2.2;\ \ 0.8603\ \text{to}\ 0.8817`,
    verify: "2.2, 0.8603, 0.8817",
    solution: (
      <>
        <p>The standard error is <M>{String.raw`0.02/\sqrt{16} = 0.005`}</M>:</p>
        <MathBlock>{String.raw`\begin{gathered} T = \frac{0.871 - 0.86}{0.005} = 2.2, \\ 0.871 \pm 2.131 \times 0.005 = 0.871 \pm 0.0107 = 0.8603\ \text{to}\ 0.8817. \end{gathered}`}</MathBlock>
        <p>
          <strong>Check:</strong> the two answers agree, as they must. <M>T</M> is beyond 2.131, so 0.86 is outside
          the interval, but only just: the interval&rsquo;s lower end is 0.8603.
        </p>
      </>
    ),
  },
  {
    id: "t-a3",
    band: 1,
    statement: (
      <>Ten-fold cross-validation gives ten scores. Treating them as independent and normal, which t distribution does the
        95% interval for their mean use, and with what multiplier? What fraction of the t interval&rsquo;s width is the
        width of the interval built with 1.96?</>
    ),
    answer: String.raw`t_9;\ \ 2.262;\ \ 0.87`,
    verify: "9, 2.262, 0.87",
    solution: (
      <>
        <p>
          Ten scores and one estimated mean leave 9 degrees of freedom, and the table&rsquo;s 97.5% point in the{" "}
          <M>{String.raw`k = 9`}</M> row is 2.262. Both intervals are centred on <M>{String.raw`\bar x`}</M> and
          scale with <M>{String.raw`s/\sqrt{10}`}</M>, so their widths are in the ratio of the multipliers:
        </p>
        <MathBlock>{String.raw`\frac{1.96}{2.262} = 0.87.`}</MathBlock>
        <p>
          <strong>Check:</strong> ten fold scores are not really independent, because the folds&rsquo; training sets
          overlap. Problem 13 shows that this makes even the t interval too narrow.
        </p>
      </>
    ),
  },
  {
    id: "t-a4",
    band: 1,
    statement: (
      <>Use the density in the statement box to find the height of the <M>{String.raw`t_4`}</M> density at{" "}
        <M>{String.raw`t = 3`}</M>. Compare it with the standard normal density there,{" "}
        <M>{String.raw`\varphi(3)`}</M>: how many times taller is the t curve?</>
    ),
    answer: String.raw`0.0197;\ \ 0.00443;\ \ 4.44\ \text{times}`,
    verify: "0.0197, 0.00443, 4.44",
    solution: (
      <>
        <p>
          With <M>{String.raw`k = 4`}</M> the constant is <M>{String.raw`\Gamma(5/2)/\big(\sqrt{4\pi}\,\Gamma(2)\big)`}</M>,
          and <M>{String.raw`\Gamma(5/2) = \tfrac34\sqrt\pi`}</M>, so it is <M>{String.raw`3/8`}</M>:
        </p>
        <MathBlock>{String.raw`\begin{gathered} f_4(3) = \frac38\left(1 + \frac94\right)^{-5/2} = \frac38\left(\frac{4}{13}\right)^{5/2} = 0.01969, \\ \varphi(3) = \frac{e^{-4.5}}{\sqrt{2\pi}} = 0.004432, \qquad \frac{0.01969}{0.004432} = 4.44. \end{gathered}`}</MathBlock>
        <p>
          <strong>Check:</strong> at the centre the order is reversed: <M>{String.raw`f_4(0) = 3/8 = 0.375`}</M> against{" "}
          <M>{String.raw`\varphi(0) = 0.399`}</M>. Both curves hold an area of 1, so the t curve gives up height in the
          middle to pay for its tails.
        </p>
      </>
    ),
  },
  {
    id: "t-a5",
    band: 1,
    statement: (
      <>Using <M>{String.raw`\operatorname{Var} T = k/(k-2)`}</M>, find the variance of <M>{String.raw`t_5`}</M> and
        of <M>{String.raw`t_{30}`}</M>, as fractions.</>
    ),
    answer: String.raw`\tfrac53 \approx 1.667;\ \ \tfrac{15}{14} \approx 1.071`,
    verify: "5/3, 15/14",
    solution: (
      <>
        <MathBlock>{String.raw`\operatorname{Var} t_5 = \frac{5}{3} \approx 1.667, \qquad \operatorname{Var} t_{30} = \frac{30}{28} = \frac{15}{14} \approx 1.071.`}</MathBlock>
        <p>
          <strong>Check:</strong> as <M>k</M> grows the variance falls towards the normal&rsquo;s 1, and with 30
          degrees of freedom it is within 7%. The 97.5% point closes in on 1.96 in the same way: it is 2.045 at{" "}
          <M>{String.raw`k = 29`}</M>.
        </p>
      </>
    ),
  },

  // ---- band 2 · Connect ---------------------------------------------------------------
  {
    id: "t-b1",
    band: 2,
    statement: (
      <>For ten normal scores, the interval <M>{String.raw`\bar x \pm 1.96\,s/\sqrt{10}`}</M> is sometimes used out of
        habit. Given <M>{String.raw`P(t_9 \le 1.96) = 0.9592`}</M>, how often does it contain the true mean? What
        multiplier would make it 95%?</>
    ),
    answer: String.raw`0.9184;\ \ 2.262`,
    verify: "0.9184, 2.262",
    solution: (
      <>
        <p>
          The interval contains <M>{String.raw`\mu`}</M> exactly when{" "}
          <M>{String.raw`|\bar x - \mu|/(s/\sqrt{10}) \le 1.96`}</M>, and that ratio is <M>{String.raw`t_9`}</M>:
        </p>
        <MathBlock>{String.raw`P(|t_9| \le 1.96) = 2 \times 0.9592 - 1 = 0.9184.`}</MathBlock>
        <p>
          A 95% interval needs the point that leaves 2.5% in each tail, <M>{String.raw`t_{9,\,0.975} = 2.262`}</M>.
        </p>
        <p>
          <strong>Check:</strong> the page&rsquo;s coverage cell measured 0.9227 for the 1.96 interval with ten test-set
          scores, and the lab measures 0.9194 for ten values of the noise feature, both close to 0.9184.
        </p>
      </>
    ),
  },
  {
    id: "t-b2",
    band: 2,
    statement: (
      <>Five scores gave a 95% t interval of half-width <M>{String.raw`2.776\,s/\sqrt5`}</M>. If <M>s</M> came out the
        same, what is the smallest number of scores whose t interval would be at most half as wide?</>
    ),
    answer: String.raw`13`,
    verify: "13",
    solution: (
      <>
        <p>
          The target is <M>{String.raw`t_{n-1,\,0.975}/\sqrt n \le 2.776/(2\sqrt5) = 0.6208`}</M>. The multiplier falls as{" "}
          <M>n</M> grows, so try values near the answer:
        </p>
        <MathBlock>{String.raw`n = 12:\ \frac{2.201}{\sqrt{12}} = 0.6354, \qquad n = 13:\ \frac{2.179}{\sqrt{13}} = 0.6043.`}</MathBlock>
        <p>
          <strong>Check:</strong> with a fixed multiplier, halving the width would take four times the data, 20 scores.
          Thirteen is enough because the multiplier also falls, from 2.776 to 2.179. With very few scores, each extra
          one buys more than the <M>{String.raw`\sqrt n`}</M> rule suggests.
        </p>
      </>
    ),
  },
  {
    id: "t-b3",
    band: 2,
    statement: (
      <>Five seeds give a mean score of 0.84 with <M>{String.raw`s = 0.01`}</M>. Give a one-sided 95% lower bound for
        the mean over seeds, using <M>{String.raw`t_{4,\,0.95} = 2.132`}</M>.</>
    ),
    answer: String.raw`0.8305`,
    verify: "0.8305",
    solution: (
      <>
        <p>
          A one-sided bound puts all 5% in one tail, so it uses the 95% point, not the 97.5% one:
        </p>
        <MathBlock>{String.raw`0.84 - 2.132 \times \frac{0.01}{\sqrt5} = 0.84 - 0.0095 = 0.8305.`}</MathBlock>
        <p>
          <strong>Check:</strong> the two-sided interval&rsquo;s lower end, with 2.776, is 0.8276. The one-sided bound
          is higher because it does not spend any of its 5% on the upper side.
        </p>
      </>
    ),
  },
  {
    id: "t-b4",
    band: 2,
    statement: (
      <>With two degrees of freedom the t distribution has the closed-form CDF{" "}
        <M>{String.raw`F(t) = \tfrac12 + t\big/\big(2\sqrt{2 + t^2}\big)`}</M>. Find <M>{String.raw`P(t_2 > 1)`}</M> and
        the 95% point <M>{String.raw`t_{2,\,0.95}`}</M>.</>
    ),
    answer: String.raw`0.2113;\ \ 2.920`,
    verify: "0.2113, 2.920",
    solution: (
      <>
        <p>The tail first, then solve <M>{String.raw`F(t) = 0.95`}</M>, which means <M>{String.raw`t/\sqrt{2 + t^2} = 0.9`}</M>:</p>
        <MathBlock>{String.raw`\begin{gathered} P(t_2 > 1) = \frac12 - \frac{1}{2\sqrt3} = 0.2113, \\ t^2 = 0.81\,(2 + t^2) \;\Rightarrow\; t^2 = \frac{1.62}{0.19} = 8.526,\quad t = 2.920. \end{gathered}`}</MathBlock>
        <p>
          <strong>Check:</strong> the table&rsquo;s <M>{String.raw`k = 2`}</M> row gives 2.920. The normal&rsquo;s 95%
          point is 1.645, so three scores need a multiplier 1.8 times as large even for a 90% interval.
        </p>
      </>
    ),
  },

  // ---- band 3 · Hard ------------------------------------------------------------------
  {
    id: "t-c1",
    band: 3,
    statement: (
      <>For <M>{String.raw`V \sim \chi^2_4`}</M>, whose density is <M>{String.raw`v e^{-v/2}/4`}</M>, find{" "}
        <M>{String.raw`\mathbb E[1/V]`}</M> by integrating. Hence find the variance of{" "}
        <M>{String.raw`T = Z/\sqrt{V/4}`}</M>. Why does the same calculation fail for two degrees of freedom?</>
    ),
    hints: [
      <span key="h1">T² = Z² · 4/V, and Z and V are independent. What does independence do to the expectation of a product?</span>,
      <span key="h2">E[1/V] = ∫ (1/v) · v e^(−v/2)/4 dv. For k = 2 the density is e^(−v/2)/2: look at the integrand of E[1/V] near v = 0.</span>,
    ],
    answer: String.raw`\mathbb E[1/V] = \tfrac12;\ \ \operatorname{Var} T = 2`,
    verify: "1/2, 2",
    technique: "independence splits E[Z² · k/V] into E[Z²] · k · E[1/V]; the tails of t are the small values of V",
    solution: (
      <>
        <MathBlock>{String.raw`\mathbb E\!\left[\frac1V\right] = \int_0^\infty \frac1v \cdot \frac{v e^{-v/2}}{4}\,dv = \int_0^\infty \frac{e^{-v/2}}{4}\,dv = \frac12.`}</MathBlock>
        <p>
          <M>T</M> has mean 0 by symmetry, so its variance is <M>{String.raw`\mathbb E T^2`}</M>, and independence lets the
          expectation of the product split:
        </p>
        <MathBlock>{String.raw`\operatorname{Var} T = \mathbb E\!\left[Z^2 \cdot \frac4V\right] = \mathbb E[Z^2] \cdot 4\,\mathbb E\!\left[\frac1V\right] = 1 \times 4 \times \frac12 = 2.`}</MathBlock>
        <p>
          For <M>{String.raw`k = 2`}</M> the density is <M>{String.raw`e^{-v/2}/2`}</M>, so{" "}
          <M>{String.raw`\mathbb E[1/V] = \int_0^\infty e^{-v/2}/(2v)\,dv`}</M>, and near <M>{String.raw`v = 0`}</M> the
          integrand behaves like <M>{String.raw`1/(2v)`}</M>, whose integral diverges. <M>{String.raw`t_2`}</M> has
          infinite variance.
        </p>
        <p>
          <strong>Check:</strong> the formula <M>{String.raw`k/(k-2)`}</M> gives <M>{String.raw`4/2 = 2`}</M>. The
          divergence has a plain meaning: with three scores, <M>s</M> is too often close to zero, and dividing by it
          throws <M>T</M> out so far that its average square is infinite.
        </p>
      </>
    ),
  },
  {
    id: "t-c2",
    band: 3,
    statement: (
      <>With only two normal values <M>{String.raw`x_1, x_2`}</M>, show that <M>{String.raw`s/\sqrt2 = |x_1 - x_2|/2`}</M>,
        so the t interval is <M>{String.raw`\bar x \pm m\,|x_1 - x_2|/2`}</M>. How often does the interval between the two
        values (<M>{String.raw`m = 1`}</M>) contain <M>{String.raw`\mu`}</M>? What <M>m</M> gives 95%?</>
    ),
    hints: [
      <span key="h1">With two values each deviation from x̄ is ±|x₁ − x₂|/2, so s² = (x₁ − x₂)²/2.</span>,
      <span key="h2">The interval between the two values contains μ exactly when one value falls on each side of μ. For the multiplier, use t₁&rsquo;s CDF, ½ + arctan(t)/π.</span>,
    ],
    answer: String.raw`\tfrac12;\ \ m = \tan(0.475\pi) = 12.706`,
    verify: "0.5000, 12.706",
    technique: "count the arrangements: the range of two draws covers the centre when they fall on opposite sides",
    solution: (
      <>
        <p>
          Both deviations from <M>{String.raw`\bar x`}</M> are <M>{String.raw`\pm d/2`}</M> with{" "}
          <M>{String.raw`d = |x_1 - x_2|`}</M>, so <M>{String.raw`s^2 = 2(d/2)^2/1 = d^2/2`}</M> and{" "}
          <M>{String.raw`s/\sqrt2 = d/2`}</M>. With <M>{String.raw`m = 1`}</M> the interval runs from the smaller value to
          the larger. It contains <M>{String.raw`\mu`}</M> when one value is below <M>{String.raw`\mu`}</M> and the other
          above, and each value is on either side with probability <M>{String.raw`\tfrac12`}</M>:
        </p>
        <MathBlock>{String.raw`P = 2 \times \tfrac12 \times \tfrac12 = \tfrac12, \qquad \tfrac12 + \frac{\arctan m}{\pi} = 0.975 \;\Rightarrow\; m = \tan(0.475\pi) = 12.706.`}</MathBlock>
        <p>
          <strong>Check:</strong> the t route gives the first answer as well: <M>{String.raw`P(|t_1| \le 1) = 2\arctan(1)/\pi = \tfrac12`}</M>.
          The counting argument does not even need normal data, only that each value is equally likely to fall on
          either side of <M>{String.raw`\mu`}</M>. A 95% interval from two seeds stretches 12.7 half-gaps each way,
          which is why two runs settle almost nothing.
        </p>
      </>
    ),
  },
  {
    id: "t-c3",
    band: 3,
    statement: (
      <>For a normal sample of 5, find <M>{String.raw`\mathbb E[s]/\sigma`}</M>, using{" "}
        <M>{String.raw`s/\sigma = \sqrt{V/4}`}</M> with <M>{String.raw`V \sim \chi^2_4`}</M> (density{" "}
        <M>{String.raw`v e^{-v/2}/4`}</M>). On average, how many times wider is the 95% t interval than the interval{" "}
        <M>{String.raw`\bar x \pm 1.96\,\sigma/\sqrt5`}</M> that a known <M>{String.raw`\sigma`}</M> would give?</>
    ),
    hints: [
      <span key="h1">E√V = ∫ √v · v e^(−v/2)/4 dv. Substitute v = 2u to reach a gamma integral.</span>,
      <span key="h2">∫ v^(3/2) e^(−v/2) dv = 2^(5/2) Γ(5/2), and Γ(5/2) = (3/4)√π. The average t half-width is 2.776 · E[s]/√5.</span>,
    ],
    answer: String.raw`\mathbb E s = 0.9400\,\sigma;\ \ 1.33\ \text{times}`,
    verify: "0.9400, 1.33",
    technique: "moments of s come from the chi-squared density: E√V is a gamma integral",
    solution: (
      <>
        <MathBlock>{String.raw`\begin{gathered} \mathbb E\sqrt V = \frac14\int_0^\infty v^{3/2}e^{-v/2}\,dv = \frac14 \cdot 2^{5/2}\,\Gamma(5/2) = \frac14 \cdot 4\sqrt2 \cdot \frac{3\sqrt\pi}{4} = 1.880, \\ \frac{\mathbb E s}{\sigma} = \frac{\mathbb E\sqrt V}{2} = 0.9400. \end{gathered}`}</MathBlock>
        <p>The ratio of the average t half-width to the known-<M>{String.raw`\sigma`}</M> one is</p>
        <MathBlock>{String.raw`\frac{2.776 \times 0.9400\,\sigma/\sqrt5}{1.96\,\sigma/\sqrt5} = 1.33.`}</MathBlock>
        <p>
          <strong>Check:</strong> <M>{String.raw`s^2`}</M> is unbiased, but <M>s</M> is not: the average of a square root
          is less than the square root of the average, so <M>{String.raw`\mathbb E s < \sqrt{\mathbb E s^2} = \sigma`}</M>.
          The bigger multiplier more than makes up for it. Not knowing <M>{String.raw`\sigma`}</M> costs a third of the width
          with five scores, the price of an honest 95%.
        </p>
      </>
    ),
  },
  {
    id: "t-c4",
    band: 3,
    statement: (
      <>Ten fold scores are normal with common variance <M>{String.raw`\sigma^2`}</M>, and every pair has correlation{" "}
        <M>{String.raw`\rho = 0.1`}</M> because the folds share training data. Find{" "}
        <M>{String.raw`\operatorname{Var}\bar x`}</M> and <M>{String.raw`\mathbb E s^2`}</M>, and the factor by which{" "}
        <M>{String.raw`s/\sqrt{10}`}</M> understates the true standard error. The usual t-statistic is then exactly that
        factor times a <M>{String.raw`t_9`}</M> variable. How often does the usual t interval cover the true mean?</>
    ),
    hints: [
      <span key="h1">Var x̄ = (1/n²) Σᵢ Σⱼ Cov(xᵢ, xⱼ): n variances and n(n − 1) covariances. For E s², use E Σ(xᵢ − x̄)² = Σ E(xᵢ − μ)² − n E(x̄ − μ)².</span>,
      <span key="h2">Var x̄ = σ²(1 + 9ρ)/10 and E s² = σ²(1 − ρ). The factor is √((1 + 9ρ)/(1 − ρ)); coverage is P(|t₉| ≤ 2.262/factor), from a computer.</span>,
    ],
    answer: String.raw`\text{factor } 1.453;\ \ \text{coverage } 0.8461`,
    verify: "1.453, 0.8461",
    technique: "with equal correlations the chi-squared survives but the mean's variance grows: scale the t, then read its new coverage",
    solution: (
      <>
        <MathBlock>{String.raw`\begin{gathered} \operatorname{Var}\bar x = \frac{1}{100}\big(10\sigma^2 + 90\rho\sigma^2\big) = \frac{\sigma^2(1 + 9\rho)}{10} = 0.19\,\sigma^2, \\ \mathbb E\sum(x_i - \bar x)^2 = 10\sigma^2 - 10 \times 0.19\,\sigma^2 = 8.1\,\sigma^2 \;\Rightarrow\; \mathbb E s^2 = \frac{8.1\,\sigma^2}{9} = 0.9\,\sigma^2. \end{gathered}`}</MathBlock>
        <p>
          So <M>{String.raw`s/\sqrt{10}`}</M> estimates <M>{String.raw`\sqrt{0.09}\,\sigma`}</M> while the true standard
          error is <M>{String.raw`\sqrt{0.19}\,\sigma`}</M>:
        </p>
        <MathBlock>{String.raw`\sqrt{\frac{0.19}{0.09}} = 1.453, \qquad P\!\left(|t_9| \le \frac{2.262}{1.453}\right) = P(|t_9| \le 1.557) = 0.8461.`}</MathBlock>
        <p>
          <strong>Check:</strong> a correlation of 0.1 looks harmless, yet it moves the true standard error up and the
          estimated one down, and the &ldquo;95%&rdquo; interval covers 85%. With more folds the effect grows, because{" "}
          <M>{String.raw`(n - 1)\rho`}</M> grows. This is why fold scores need more than the t table, and the page on
          comparing across folds builds the correction.
        </p>
      </>
    ),
  },
];
