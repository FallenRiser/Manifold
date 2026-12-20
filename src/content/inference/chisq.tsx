import { M, MathBlock } from "@/components/Math";
import type { Problem } from "@/components/Practice";

// Practice set for statistical-inference/the-chi-squared-distribution, to the standard in
// docs/math-pedagogy-plan.md §5. Every `verify` field is parsed out of this file by
// scripts/math_check.py, which recomputes the answer from the statement and fails on a mismatch.
//
// Conventions, as the page states them: χ²ₖ is the distribution of a sum of k independent squared
// standard normals; χ²ₖ,ᵤ is its u-quantile (the page's table gives the 2.5%, 5%, 95% and 97.5% points);
// for a normal sample of n, (n − 1)s²/σ² follows χ²ₙ₋₁.

export const CHISQ_PROBLEMS: Problem[] = [
  // ---- band 1 · Apply -----------------------------------------------------------------
  {
    id: "x-a1",
    band: 1,
    statement: (
      <>For a standard normal <M>Z</M>, find <M>{String.raw`P(Z^2 \le 1)`}</M> and <M>{String.raw`P(Z^2 > 3.8416)`}</M>,
        and the <M>c</M> with <M>{String.raw`P(Z^2 > c) = 0.01`}</M>.</>
    ),
    answer: String.raw`0.6827,\ \ 0.0500,\ \ c = 6.635`,
    verify: "0.6827, 0.0500, 6.635",
    solution: (
      <>
        <p>A square is at most <M>x</M> exactly when the number itself lies between <M>{String.raw`-\sqrt x`}</M> and <M>{String.raw`\sqrt x`}</M>:</p>
        <MathBlock>{String.raw`\begin{gathered} P(Z^2 \le 1) = P(-1 \le Z \le 1) = 0.6827, \\ P(Z^2 > 3.8416) = P(|Z| > 1.96) = 0.0500, \\ P(Z^2 > c) = P(|Z| > \sqrt c) = 0.01 \;\Rightarrow\; \sqrt c = 2.5758,\ c = 6.635. \end{gathered}`}</MathBlock>
        <p>
          <strong>Check:</strong> the table&rsquo;s <M>{String.raw`\chi^2_1`}</M> row has its 95% point at 3.841, which is{" "}
          <M>{String.raw`1.96^2`}</M>. Every <M>{String.raw`\chi^2_1`}</M> quantile is a two-sided normal cutoff, squared.
        </p>
      </>
    ),
  },
  {
    id: "x-a2",
    band: 1,
    statement: (
      <>Find the mean and variance of <M>{String.raw`X \sim \chi^2_{12}`}</M>. If <M>{String.raw`Y \sim \chi^2_8`}</M>{" "}
        is independent of <M>X</M>, find the mean and variance of <M>{String.raw`X + Y`}</M>.</>
    ),
    answer: String.raw`12,\ 24;\ \ 20,\ 40`,
    verify: "12, 24, 20, 40",
    solution: (
      <>
        <p>
          A <M>{String.raw`\chi^2_k`}</M> variable is a sum of <M>k</M> independent <M>{String.raw`Z^2`}</M>, each with
          mean 1 and variance 2, so it has mean <M>k</M> and variance <M>{String.raw`2k`}</M>. And <M>{String.raw`X + Y`}</M>{" "}
          is a sum of <M>{String.raw`12 + 8`}</M> independent squared standard normals, so it is{" "}
          <M>{String.raw`\chi^2_{20}`}</M>:
        </p>
        <MathBlock>{String.raw`\mathbb E X = 12,\quad \operatorname{Var} X = 24, \qquad \mathbb E(X+Y) = 20,\quad \operatorname{Var}(X+Y) = 40.`}</MathBlock>
        <p>
          <strong>Check:</strong> means add for any two variables and variances add for independent ones, so the
          sum&rsquo;s moments are <M>{String.raw`12 + 8`}</M> and <M>{String.raw`24 + 16`}</M> without knowing it is
          chi-squared. Knowing it is <M>{String.raw`\chi^2_{20}`}</M> gives more: its whole distribution, and so its
          table row.
        </p>
      </>
    ),
  },
  {
    id: "x-a3",
    band: 1,
    statement: (
      <>A normal sample of 11 values has <M>{String.raw`s^2 = 2.5`}</M>. Using{" "}
        <M>{String.raw`\chi^2_{10,\,0.025} = 3.247`}</M> and <M>{String.raw`\chi^2_{10,\,0.975} = 20.483`}</M>, give a 95%
        interval for <M>{String.raw`\sigma^2`}</M>.</>
    ),
    answer: String.raw`1.221\ \text{to}\ 7.699`,
    verify: "1.221, 7.699",
    solution: (
      <>
        <p>
          <M>{String.raw`10s^2/\sigma^2`}</M> lies between 3.247 and 20.483 with probability 0.95. Solve both
          inequalities for <M>{String.raw`\sigma^2`}</M>; dividing by the larger point gives the lower end:
        </p>
        <MathBlock>{String.raw`\frac{10 \times 2.5}{20.483} = 1.221 \;\le\; \sigma^2 \;\le\; \frac{10 \times 2.5}{3.247} = 7.699.`}</MathBlock>
        <p>
          <strong>Check:</strong> the interval holds <M>{String.raw`s^2 = 2.5`}</M> but is far from centred on it, from
          half of it to three times it. A variance is estimated much less precisely than a mean from the same 11
          values, and the right tail of the chi-squared makes the interval stretch upwards.
        </p>
      </>
    ),
  },
  {
    id: "x-a4",
    band: 1,
    statement: (
      <>Four independent errors are each normal with mean 0 and variance 9, and <M>S</M> is the sum of their squares.
        Find the mean and variance of <M>S</M>, and the <M>c</M> with <M>{String.raw`P(S > c) = 0.05`}</M>, using{" "}
        <M>{String.raw`\chi^2_{4,\,0.95} = 9.488`}</M>.</>
    ),
    answer: String.raw`36,\ \ 648,\ \ c = 85.39`,
    verify: "36, 648, 85.39",
    solution: (
      <>
        <p>
          Standardise before squaring: <M>{String.raw`e_i/3`}</M> is standard normal, so{" "}
          <M>{String.raw`S/9 = \sum (e_i/3)^2 \sim \chi^2_4`}</M>, with mean 4 and variance 8. Scaling by 9 multiplies
          the mean by 9 and the variance by 81:
        </p>
        <MathBlock>{String.raw`\mathbb E S = 36, \qquad \operatorname{Var} S = 648, \qquad c = 9 \times 9.4877 = 85.39.`}</MathBlock>
        <p>
          <strong>Check:</strong> each <M>{String.raw`e_i^2`}</M> has mean <M>{String.raw`\sigma^2 = 9`}</M>, and four
          of them average to 36. The chi-squared table only speaks of standard normals, so the division by{" "}
          <M>{String.raw`\sigma^2`}</M> always comes first.
        </p>
      </>
    ),
  },
  {
    id: "x-a5",
    band: 1,
    statement: (
      <>A model&rsquo;s errors on 41 new cases are independent normal with mean 0 and variance{" "}
        <M>{String.raw`\sigma^2`}</M>. How many degrees of freedom has <M>{String.raw`\sum e_i^2/\sigma^2`}</M>? How many
        has <M>{String.raw`\sum (e_i - \bar e)^2/\sigma^2`}</M>, where the errors&rsquo; own mean is subtracted first?</>
    ),
    answer: String.raw`41;\ \ 40`,
    verify: "41, 40",
    solution: (
      <>
        <p>
          The first is a sum of 41 independent squared standard normals, <M>{String.raw`e_i/\sigma`}</M>, so it is{" "}
          <M>{String.raw`\chi^2_{41}`}</M>. The second is <M>{String.raw`(n-1)s^2/\sigma^2`}</M> with{" "}
          <M>{String.raw`n = 41`}</M>, which is <M>{String.raw`\chi^2_{40}`}</M>: estimating the mean from the same
          numbers costs one degree of freedom.
        </p>
        <p>
          <strong>Check:</strong> the deviations <M>{String.raw`e_i - \bar e`}</M> always add to zero, so once 40 of them
          are known the 41st is fixed. Their mean, 40, is also smaller than 41 by exactly the{" "}
          <M>{String.raw`n(\bar e)^2/\sigma^2`}</M> that the page on estimators showed the sum of squares gives up when
          the mean is estimated.
        </p>
      </>
    ),
  },

  // ---- band 2 · Connect ---------------------------------------------------------------
  {
    id: "x-b1",
    band: 2,
    statement: (
      <>Starting from <M>{String.raw`P(Z^2 \le x) = 2\Phi(\sqrt x) - 1`}</M>, find the density of{" "}
        <M>{String.raw`\chi^2_1`}</M> and evaluate it at 1. Then find <M>{String.raw`P(Z^2 \le 0.5)`}</M>.</>
    ),
    answer: String.raw`f(x) = \frac{e^{-x/2}}{\sqrt{2\pi x}},\ f(1) = 0.2420;\ \ 0.5205`,
    verify: "0.2420, 0.5205",
    solution: (
      <>
        <p>Differentiate the CDF with the chain rule, using <M>{String.raw`\Phi' = \varphi`}</M>:</p>
        <MathBlock>{String.raw`f(x) = 2\varphi(\sqrt x) \cdot \frac{1}{2\sqrt x} = \frac{e^{-x/2}}{\sqrt{2\pi x}}, \qquad f(1) = \frac{e^{-1/2}}{\sqrt{2\pi}} = 0.2420.`}</MathBlock>
        <MathBlock>{String.raw`P(Z^2 \le 0.5) = 2\Phi(0.7071) - 1 = 0.5205.`}</MathBlock>
        <p>
          <strong>Check:</strong> the density blows up at 0, because <M>Z</M> is often near 0 and squaring crowds those
          values even closer to it. More than half of all <M>{String.raw`Z^2`}</M> lies below 0.5, although its mean is
          1: the first chi-squared is extremely skewed.
        </p>
      </>
    ),
  },
  {
    id: "x-b2",
    band: 2,
    statement: (
      <>Ten training runs with different seeds give test accuracies with standard deviation{" "}
        <M>{String.raw`s = 0.008`}</M>. Assuming the accuracies are normal, give a 95% interval for the true
        seed-to-seed standard deviation <M>{String.raw`\sigma`}</M>, using <M>{String.raw`\chi^2_{9,\,0.025} = 2.700`}</M>{" "}
        and <M>{String.raw`\chi^2_{9,\,0.975} = 19.023`}</M>.</>
    ),
    answer: String.raw`0.0055\ \text{to}\ 0.0146`,
    verify: "0.0055, 0.0146",
    solution: (
      <>
        <p>
          The interval for <M>{String.raw`\sigma^2`}</M> is <M>{String.raw`[9s^2/19.023,\ 9s^2/2.700]`}</M>, and since
          the square root only rises, the interval for <M>{String.raw`\sigma`}</M> is its square root:
        </p>
        <MathBlock>{String.raw`0.008\sqrt{\frac{9}{19.023}} = 0.0055 \;\le\; \sigma \;\le\; 0.008\sqrt{\frac{9}{2.700}} = 0.0146.`}</MathBlock>
        <p>
          <strong>Check:</strong> the interval runs from 0.69 to 1.83 times <M>s</M>. With five runs it ran from 0.60 to
          2.87 times (worked example 2); ten runs narrow it, but the upper end still allows a spread almost twice what
          was seen.
        </p>
      </>
    ),
  },
  {
    id: "x-b3",
    band: 2,
    statement: (
      <>A regression model&rsquo;s errors have long had standard deviation 2. On 16 new cases the sample standard
        deviation is 2.8. If nothing has changed and the errors are normal, compute{" "}
        <M>{String.raw`(n-1)s^2/\sigma_0^2`}</M> and compare it with <M>{String.raw`\chi^2_{15,\,0.95} = 24.996`}</M> and{" "}
        <M>{String.raw`\chi^2_{15,\,0.975} = 27.488`}</M>. What is the exact upper-tail probability?</>
    ),
    answer: String.raw`29.4;\ \ P(\chi^2_{15} \ge 29.4) = 0.0143`,
    verify: "29.4, 0.0143",
    solution: (
      <>
        <MathBlock>{String.raw`\frac{15 \times 2.8^2}{2^2} = \frac{15 \times 7.84}{4} = 29.4.`}</MathBlock>
        <p>
          29.4 is beyond even the 97.5% point, so a spread this large would happen less than 2.5% of the time if nothing
          had changed. A computer gives the exact tail, <M>{String.raw`P(\chi^2_{15} \ge 29.4) = 0.0143`}</M>.
        </p>
        <p>
          <strong>Check:</strong> the statistic&rsquo;s mean under &ldquo;nothing changed&rdquo; is 15, and its standard
          deviation <M>{String.raw`\sqrt{30} = 5.5`}</M>; 29.4 is 2.6 of those above. This test leans entirely on the
          errors being normal; the page&rsquo;s cell shows what happens to it when they are not.
        </p>
      </>
    ),
  },
  {
    id: "x-b4",
    band: 2,
    statement: (
      <>A model&rsquo;s errors on 200 new cases are independent normal with mean 0 and variance 1, so 200 times the
        test MSE is <M>{String.raw`\chi^2_{200}`}</M>. Use the normal approximation to find how often the test MSE comes
        out above 1.2. The exact answer is 0.0279: why is the approximation low?</>
    ),
    answer: String.raw`0.0228\ \text{(normal)};\ \ 0.0279\ \text{(exact)}`,
    verify: "0.0228, 0.0279",
    solution: (
      <>
        <p>
          <M>{String.raw`\chi^2_{200}`}</M> is a sum of 200 independent terms, so by the central limit theorem it is
          close to normal with mean 200 and standard deviation <M>{String.raw`\sqrt{400} = 20`}</M>. An MSE above 1.2 is
          a sum above 240:
        </p>
        <MathBlock>{String.raw`P(\chi^2_{200} > 240) \approx 1 - \Phi\!\left(\frac{240 - 200}{20}\right) = 1 - \Phi(2) = 0.0228.`}</MathBlock>
        <p>
          <strong>Check:</strong> the chi-squared is skewed to the right, so its upper tail is longer than the symmetric
          normal&rsquo;s, and the approximation runs low: 0.0228 against 0.0279. The skew fades as{" "}
          <M>{String.raw`1/\sqrt k`}</M>, the same rate as for the mean loss on the last page.
        </p>
      </>
    ),
  },

  // ---- band 3 · Outsmart --------------------------------------------------------------
  {
    id: "x-c1",
    band: 3,
    statement: (
      <>A localisation model&rsquo;s error has independent east and north components, each normal with mean 0 and
        standard deviation 1 metre. How often is the error more than 2 metres from the truth? Within what radius do 95%
        of errors fall?</>
    ),
    hints: [
      <span key="h1">The squared distance is the sum of two squared standard normals. Which distribution is that?</span>,
      <span key="h2">χ²₂ has density e^(−x/2)/2: it is exponential with mean 2, so P(χ²₂ &gt; x) = e^(−x/2).</span>,
    ],
    answer: String.raw`e^{-2} = 0.1353;\ \ \sqrt{2\ln 20} = 2.448\ \text{m}`,
    verify: "0.1353, 2.448",
    technique: "χ²₂ is exponential with mean 2: its tail is e^(−x/2), so its quantiles need no table",
    solution: (
      <>
        <p>
          The squared distance <M>{String.raw`D^2 = E^2 + N^2`}</M> is <M>{String.raw`\chi^2_2`}</M>, whose density{" "}
          <M>{String.raw`x^{0}e^{-x/2}/(2\,\Gamma(1)) = e^{-x/2}/2`}</M> is an exponential with mean 2. So{" "}
          <M>{String.raw`P(D^2 > x) = e^{-x/2}`}</M>:
        </p>
        <MathBlock>{String.raw`P(D > 2) = P(D^2 > 4) = e^{-2} = 0.1353, \qquad e^{-r^2/2} = 0.05 \;\Rightarrow\; r = \sqrt{2\ln 20} = 2.448.`}</MathBlock>
        <p>
          <strong>Check:</strong> the table&rsquo;s <M>{String.raw`\chi^2_2`}</M> 95% point is 5.991, and{" "}
          <M>{String.raw`\sqrt{5.991} = 2.448`}</M>. In one dimension 95% of errors lie within 1.96; in two, the 95% circle
          needs a radius of 2.45, because there are more ways to be far away.
        </p>
      </>
    ),
  },
  {
    id: "x-c2",
    band: 3,
    statement: (
      <>Five seeds, normal accuracies. How large is the standard deviation of <M>{String.raw`s^2/\sigma^2`}</M>? How
        often does <M>{String.raw`s^2`}</M> come out below half of <M>{String.raw`\sigma^2`}</M>?</>
    ),
    hints: [
      <span key="h1">4s²/σ² is χ²₄, with mean 4 and variance 8. Divide by 4.</span>,
      <span key="h2">χ²₄ is a sum of two χ²₂ terms, each exponential with mean 2. Its CDF is 1 − e^(−x/2)(1 + x/2).</span>,
    ],
    answer: String.raw`\sqrt{1/2} = 0.7071;\ \ 1 - 2e^{-1} = 0.2642`,
    verify: "0.7071, 0.2642",
    technique: "(n − 1)s²/σ² is χ²ₙ₋₁; for even k the χ² CDF has a closed form",
    solution: (
      <>
        <p>
          <M>{String.raw`4s^2/\sigma^2 \sim \chi^2_4`}</M>, so <M>{String.raw`s^2/\sigma^2`}</M> has variance{" "}
          <M>{String.raw`8/16 = 1/2`}</M> and standard deviation 0.7071. And <M>{String.raw`s^2 < \sigma^2/2`}</M> is{" "}
          <M>{String.raw`\chi^2_4 < 2`}</M>. With <M>{String.raw`k = 4`}</M> the density is{" "}
          <M>{String.raw`x e^{-x/2}/4`}</M>, which integrates by parts:
        </p>
        <MathBlock>{String.raw`P(\chi^2_4 < 2) = 1 - e^{-1}\left(1 + 1\right) = 1 - 2e^{-1} = 0.2642.`}</MathBlock>
        <p>
          <strong>Check:</strong> on average <M>{String.raw`s^2`}</M> is exactly right, yet it typically misses by 71% of
          the truth, and a quarter of the time it is less than half the truth. Five runs are enough to estimate an
          average score, and nowhere near enough to estimate how much the score varies.
        </p>
      </>
    ),
  },
  {
    id: "x-c3",
    band: 3,
    statement: (
      <>Two independent normal samples share one variance <M>{String.raw`\sigma^2`}</M>: 6 values with{" "}
        <M>{String.raw`s_1^2 = 4`}</M> and 11 values with <M>{String.raw`s_2^2 = 2.5`}</M>. Combine them into one estimate
        of <M>{String.raw`\sigma^2`}</M> and give a 95% interval, using <M>{String.raw`\chi^2_{15,\,0.025} = 6.262`}</M> and{" "}
        <M>{String.raw`\chi^2_{15,\,0.975} = 27.488`}</M>.</>
    ),
    hints: [
      <span key="h1">Each sample gives its own chi-squared: 5s₁²/σ² and 10s₂²/σ². What happens when you add independent chi-squareds?</span>,
      <span key="h2">(5s₁² + 10s₂²)/σ² is χ²₁₅. Its pooled estimate is (5s₁² + 10s₂²)/15.</span>,
    ],
    answer: String.raw`s_p^2 = 3;\ \ 1.637\ \text{to}\ 7.186`,
    verify: "3, 1.637, 7.186",
    technique: "chi-squareds of independent samples add, degrees of freedom and all: pool the sums of squares, not the variances",
    solution: (
      <>
        <p>
          <M>{String.raw`5s_1^2/\sigma^2 \sim \chi^2_5`}</M> and <M>{String.raw`10s_2^2/\sigma^2 \sim \chi^2_{10}`}</M>,
          independently, so their sum is <M>{String.raw`\chi^2_{15}`}</M>. The pooled variance divides the total sum of
          squares by its degrees of freedom:
        </p>
        <MathBlock>{String.raw`\begin{gathered} s_p^2 = \frac{5 \times 4 + 10 \times 2.5}{15} = \frac{45}{15} = 3, \\ \frac{45}{27.488} = 1.637 \;\le\; \sigma^2 \;\le\; \frac{45}{6.262} = 7.186. \end{gathered}`}</MathBlock>
        <p>
          <strong>Check:</strong> the plain average of the two variances, 3.25, gives the small sample as much weight as
          the large one; pooling weights each by its degrees of freedom. The pooled interval is narrower than either
          sample&rsquo;s alone, which is why the two-sample t-test pools when the variances can be assumed equal.
        </p>
      </>
    ),
  },
  {
    id: "x-c4",
    band: 3,
    statement: (
      <>For data that are not normal, <M>{String.raw`\operatorname{Var}(s^2) = \sigma^4\big(2/(n-1) + \kappa/n\big)`}</M>,
        where <M>{String.raw`\kappa`}</M> is the excess kurtosis (0 for normal data). The world&rsquo;s losses have{" "}
        <M>{String.raw`\kappa = 22.6`}</M>. With <M>{String.raw`n = 30`}</M>, find the standard deviation of{" "}
        <M>{String.raw`(n-1)s^2/\sigma^2`}</M>. For large <M>n</M>, treating that statistic as normal, how often does the
        chi-squared 95% interval for <M>{String.raw`\sigma^2`}</M> cover the truth?</>
    ),
    hints: [
      <span key="h1">Multiply Var(s²)/σ⁴ by (n − 1)². Compare with the √(2k) the χ² table assumes.</span>,
      <span key="h2">For large k the statistic is roughly N(k, k(κ + 2)) while the table&rsquo;s cutoffs sit at k ± 1.96√(2k). Standardise the cutoffs against the true spread.</span>,
    ],
    answer: String.raw`26.30\ \text{(the table assumes 7.62)};\ \ 0.4237`,
    verify: "26.30, 0.4237",
    technique: "standardise the cutoffs against the statistic's true spread, not the one the table assumes",
    solution: (
      <>
        <MathBlock>{String.raw`\operatorname{Var}\!\left(\frac{29 s^2}{\sigma^2}\right) = 29^2\left(\frac{2}{29} + \frac{22.6}{30}\right) = 58 + 633.6 = 691.6, \qquad \sqrt{691.6} = 26.30.`}</MathBlock>
        <p>
          The table assumes a standard deviation of <M>{String.raw`\sqrt{58} = 7.62`}</M>, so the true spread is 3.5
          times wider. For large <M>n</M> the variance is <M>{String.raw`k(\kappa + 2)`}</M> against the
          table&rsquo;s <M>{String.raw`2k`}</M>. The cutoffs <M>{String.raw`k \pm 1.96\sqrt{2k}`}</M> then lie only{" "}
          <M>{String.raw`1.96\sqrt{2/(\kappa+2)}`}</M> true standard deviations from the centre:
        </p>
        <MathBlock>{String.raw`1.96\sqrt{\frac{2}{24.6}} = 0.5589, \qquad 2\Phi(0.5589) - 1 = 0.4237.`}</MathBlock>
        <p>
          <strong>Check:</strong> the page&rsquo;s cell measures a variance of 696 at 30 losses, against the
          formula&rsquo;s 691.6, and coverage of 43% at both 100 and 1,000 losses. More data does not help: the ratio of the true spread to the
          assumed one tends to <M>{String.raw`\sqrt{(\kappa+2)/2}`}</M>, not to 1.
        </p>
      </>
    ),
  },
];
