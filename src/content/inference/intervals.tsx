import { M, MathBlock } from "@/components/Math";
import type { Problem } from "@/components/Practice";

// Practice set for statistical-inference/what-95-means, to the standard in docs/math-pedagogy-plan.md §5.
// Every `verify` field is parsed out of this file by scripts/math_check.py, which recomputes the answer
// from the statement and fails on a mismatch.
//
// Conventions, as the page states them: the z-interval is x̄ ± z·σ/√n, with z the (1 − α/2)-quantile of
// the standard normal (1.645, 1.960 and 2.576 for 90%, 95% and 99%); for an accuracy p̂ on n cases,
// σ is √(p(1 − p)) and is estimated by √(p̂(1 − p̂)).

export const INTERVAL_PROBLEMS: Problem[] = [
  // ---- band 1 · Apply -----------------------------------------------------------------
  {
    id: "i-a1",
    band: 1,
    statement: (
      <>A model&rsquo;s response time has standard deviation 40 ms, known from long experience. A hundred requests to a new
        build average 212 ms. Give a 95% interval for the new build&rsquo;s mean response time.</>
    ),
    answer: String.raw`204.16\ \text{to}\ 219.84\ \text{ms}`,
    verify: "204.16, 219.84",
    solution: (
      <>
        <p>The standard error is <M>{String.raw`40/\sqrt{100} = 4`}</M> ms, and a 95% interval reaches 1.96 of them each way:</p>
        <MathBlock>{String.raw`212 \pm 1.96 \times 4 = 212 \pm 7.84 = 204.16\ \text{to}\ 219.84.`}</MathBlock>
        <p>
          <strong>Check:</strong> the interval is about the <em>mean</em> response time. Single requests vary far more:
          their own middle 95% is roughly <M>{String.raw`212 \pm 1.96 \times 40`}</M>, from 134 to 290 ms.
        </p>
      </>
    ),
  },
  {
    id: "i-a2",
    band: 1,
    statement: (
      <>An accuracy has standard error 0.02. Find the half-width of its 90%, 95% and 99% intervals.</>
    ),
    answer: String.raw`0.0329,\ \ 0.0392,\ \ 0.0515`,
    verify: "0.0329, 0.0392, 0.0515",
    solution: (
      <>
        <p>The half-width is <M>{String.raw`z \times \text{SE}`}</M>, with <M>z</M> the point that leaves half of the miss rate in each tail:</p>
        <MathBlock>{String.raw`1.645 \times 0.02 = 0.0329, \qquad 1.960 \times 0.02 = 0.0392, \qquad 2.576 \times 0.02 = 0.0515.`}</MathBlock>
        <p>
          <strong>Check:</strong> going from 95% to 99% widens the interval by 31%, from 90% to 95% by 19%. Each extra
          bit of confidence costs more width than the last, because the normal&rsquo;s tails thin out.
        </p>
      </>
    ),
  },
  {
    id: "i-a3",
    band: 1,
    statement: (
      <>A 95% interval for an accuracy from 400 cases is 0.06 wide. About how wide is it from 1,600 cases at the same
        accuracy? How many cases would make it 0.02 wide?</>
    ),
    answer: String.raw`0.03;\ \ 3{,}600`,
    verify: "0.03, 3600",
    solution: (
      <>
        <p>The width is proportional to <M>{String.raw`1/\sqrt n`}</M>:</p>
        <MathBlock>{String.raw`0.06\sqrt{\frac{400}{1600}} = 0.03, \qquad 0.06\sqrt{\frac{400}{n}} = 0.02 \;\Rightarrow\; n = 400 \times 3^2 = 3600.`}</MathBlock>
        <p>
          <strong>Check:</strong> four times the cases halve the width, nine times cut it to a third. Precision is paid
          for in the square.
        </p>
      </>
    ),
  },
  {
    id: "i-a4",
    band: 1,
    statement: (
      <>A model gets 870 of 1,000 test cases right. Give a 95% interval for its true accuracy.</>
    ),
    answer: String.raw`0.8492\ \text{to}\ 0.8908`,
    verify: "0.8492, 0.8908",
    solution: (
      <>
        <MathBlock>{String.raw`\begin{gathered} \hat p = 0.87, \qquad \text{SE} = \sqrt{\frac{0.87 \times 0.13}{1000}} = 0.01063, \\ 0.87 \pm 1.96 \times 0.01063 = 0.87 \pm 0.0208 = 0.8492\ \text{to}\ 0.8908. \end{gathered}`}</MathBlock>
        <p>
          <strong>Check:</strong> a thousand cases pin an accuracy near 0.87 down to about ±2 points. Telling apart two
          models that differ by one point takes many more.
        </p>
      </>
    ),
  },
  {
    id: "i-a5",
    band: 1,
    statement: (
      <>Find the multiplier <M>z</M> for an 80% interval and for a 98% interval.</>
    ),
    answer: String.raw`1.2816;\ \ 2.3263`,
    verify: "1.2816, 2.3263",
    solution: (
      <>
        <p>
          An 80% interval leaves 10% in each tail, so <M>z</M> is the 90% point of the standard normal; a 98% interval
          leaves 1% in each tail:
        </p>
        <MathBlock>{String.raw`z = \Phi^{-1}(0.90) = 1.2816, \qquad z = \Phi^{-1}(0.99) = 2.3263.`}</MathBlock>
        <p>
          <strong>Check:</strong> <M>{String.raw`\Phi(1.2816) - \Phi(-1.2816) = 0.90 - 0.10 = 0.80`}</M>. The level is the
          area between <M>{String.raw`\pm z`}</M>, not beyond it.
        </p>
      </>
    ),
  },

  // ---- band 2 · Connect ---------------------------------------------------------------
  {
    id: "i-b1",
    band: 2,
    statement: (
      <>The lab draws 100 test sets at a time, each with its own 95% interval. Treat the intervals as independent, each
        missing with probability exactly 0.05. Find the expected number of misses in a hundred, its standard deviation,
        and the probability of 9 or more misses.</>
    ),
    answer: String.raw`5;\ \ 2.179;\ \ 0.0631`,
    verify: "5, 2.179, 0.0631",
    solution: (
      <>
        <p>The number of misses is binomial with <M>{String.raw`n = 100`}</M> and <M>{String.raw`p = 0.05`}</M>:</p>
        <MathBlock>{String.raw`\begin{gathered} \mathbb E X = 100 \times 0.05 = 5, \qquad \operatorname{sd} X = \sqrt{100 \times 0.05 \times 0.95} = 2.179, \\ P(X \ge 9) = 1 - \sum_{j=0}^{8}\binom{100}{j}0.05^j\,0.95^{100-j} = 0.0631. \end{gathered}`}</MathBlock>
        <p>
          <strong>Check:</strong> a hundred with 9 misses, or with 1, is no evidence that anything is wrong. The 95% shows
          only over many hundreds, which is what the lab&rsquo;s running tally is for.
        </p>
      </>
    ),
  },
  {
    id: "i-b2",
    band: 2,
    statement: (
      <>A report gives a model&rsquo;s accuracy as <M>{String.raw`0.87 \pm 0.02`}</M> from 870 of 1,000 cases, without
        saying the level. What <M>z</M> does ±0.02 correspond to, and what confidence level is that?</>
    ),
    answer: String.raw`z = 1.881;\ \ 94.00\%`,
    verify: "1.881, 0.9400",
    solution: (
      <>
        <p>The standard error is 0.01063 (problem 4). Divide it into the half-width and read the normal&rsquo;s middle area:</p>
        <MathBlock>{String.raw`z = \frac{0.02}{0.01063} = 1.881, \qquad 2\Phi(1.881) - 1 = 0.9400.`}</MathBlock>
        <p>
          <strong>Check:</strong> the 95% half-width is 0.0208, so ±0.02 had to be a little under 95%. Rounding a
          half-width down silently lowers the level.
        </p>
      </>
    ),
  },
  {
    id: "i-b3",
    band: 2,
    statement: (
      <>Response times have standard deviation 40 ms. How many requests are needed for a 95% interval of ±5 ms (use{" "}
        <M>{String.raw`z = 1.96`}</M>)? How many if the standard deviation were 60 ms?</>
    ),
    answer: String.raw`246;\ \ 554`,
    verify: "246, 554",
    solution: (
      <>
        <p>Solve <M>{String.raw`1.96\,\sigma/\sqrt n \le 5`}</M> for <M>n</M>, rounding up:</p>
        <MathBlock>{String.raw`n \ge \left(\frac{1.96 \times 40}{5}\right)^2 = 245.9 \to 246, \qquad n \ge \left(\frac{1.96 \times 60}{5}\right)^2 = 553.2 \to 554.`}</MathBlock>
        <p>
          <strong>Check:</strong> 1.5 times the spread needs <M>{String.raw`1.5^2 = 2.25`}</M> times the requests. The
          sample size grows with the variance, not the standard deviation.
        </p>
      </>
    ),
  },
  {
    id: "i-b4",
    band: 2,
    statement: (
      <>A symmetric 95% interval for an accuracy is 0.80 to 0.86. Give the one-sided 95% lower bound from the same data.</>
    ),
    answer: String.raw`0.8048`,
    verify: "0.8048",
    solution: (
      <>
        <p>
          The centre is 0.83 and the half-width 0.03, so the standard error is <M>{String.raw`0.03/1.96 = 0.01531`}</M>. A
          one-sided bound puts all 5% in the lower tail and uses the 95% point, 1.645:
        </p>
        <MathBlock>{String.raw`0.83 - 1.645 \times 0.01531 = 0.83 - 0.0252 = 0.8048.`}</MathBlock>
        <p>
          <strong>Check:</strong> the one-sided 95% bound is the lower end of the two-sided 90% interval. It sits above
          0.80 because it spends nothing on the upper side.
        </p>
      </>
    ),
  },

  // ---- band 3 · Hard ------------------------------------------------------------------
  {
    id: "i-c1",
    band: 3,
    statement: (
      <>You and a colleague each score a model on an independent test set of the same size, so both scores are normal
        around the truth with the same standard error <M>{String.raw`\sigma_p`}</M>. How often does the colleague&rsquo;s
        score land inside your interval <M>{String.raw`\hat p_1 \pm 1.96\,\sigma_p`}</M>? What level would your interval
        need for their score to land inside 95% of the time?</>
    ),
    hints: [
      <span key="h1">Their score lands inside exactly when |p̂₂ − p̂₁| ≤ 1.96σₚ. What is the distribution of p̂₂ − p̂₁?</span>,
      <span key="h2">p̂₂ − p̂₁ is normal with mean 0 and standard deviation √2·σₚ, so the chance is 2Φ(1.96/√2) − 1. For the second part you need z/√2 = 1.96.</span>,
    ],
    answer: String.raw`0.8342;\ \ 99.44\%`,
    verify: "0.8342, 0.9944",
    technique: "a difference of two independent estimates has √2 times the standard error of either",
    solution: (
      <>
        <p>
          Both scores are noisy, so their difference has variance <M>{String.raw`2\sigma_p^2`}</M>:
        </p>
        <MathBlock>{String.raw`P\big(|\hat p_2 - \hat p_1| \le 1.96\,\sigma_p\big) = P\!\left(|Z| \le \frac{1.96}{\sqrt2}\right) = 2\Phi(1.386) - 1 = 0.8342.`}</MathBlock>
        <p>For 95% the multiplier must satisfy <M>{String.raw`z/\sqrt2 = 1.96`}</M>:</p>
        <MathBlock>{String.raw`z = 1.96\sqrt2 = 2.772, \qquad 2\Phi(2.772) - 1 = 0.9944.`}</MathBlock>
        <p>
          <strong>Check:</strong> the coverage cell measured 0.836 for test sets of 500 and 0.842 for 2,000. A 95% interval
          is a statement about where the truth is, which does not move; the next score moves as much as yours did.
        </p>
      </>
    ),
  },
  {
    id: "i-c2",
    band: 3,
    statement: (
      <>Drawn without replacement from a world of <M>N</M> cases, any two distinct test cases have covariance{" "}
        <M>{String.raw`-\sigma^2/(N-1)`}</M>. Find the factor by which this shrinks the standard error of the mean of{" "}
        <M>n</M> cases, compared with independent draws. Evaluate it for the world&rsquo;s{" "}
        <M>{String.raw`N = 100{,}000`}</M> at <M>{String.raw`n = 500`}</M> and <M>{String.raw`n = 50{,}000`}</M>.</>
    ),
    hints: [
      <span key="h1">Var(sum) = n variances plus n(n − 1) covariances.</span>,
      <span key="h2">nσ² − n(n − 1)σ²/(N − 1) = nσ²(N − n)/(N − 1). Divide by the independent-draws value nσ² and take the square root.</span>,
    ],
    answer: String.raw`\sqrt{\tfrac{N-n}{N-1}};\ \ 0.9975;\ \ 0.7071`,
    verify: "0.9975, 0.7071",
    technique: "draws without replacement are slightly negatively correlated: the finite-population correction",
    solution: (
      <>
        <MathBlock>{String.raw`\begin{gathered} \operatorname{Var}\sum x_i = n\sigma^2 - n(n-1)\frac{\sigma^2}{N-1} = n\sigma^2\,\frac{N-n}{N-1}, \\ \text{factor} = \sqrt{\frac{N-n}{N-1}}: \qquad \sqrt{\frac{99{,}500}{99{,}999}} = 0.9975, \qquad \sqrt{\frac{50{,}000}{99{,}999}} = 0.7071. \end{gathered}`}</MathBlock>
        <p>
          <strong>Check:</strong> at <M>{String.raw`n = N`}</M> the factor is 0: a test set that is the whole world has no
          sampling error at all. At 500 of 100,000 the correction is a quarter of a percent, which is why drawing test
          cases independently, as the page&rsquo;s cells do, changes nothing that matters.
        </p>
      </>
    ),
  },
  {
    id: "i-c3",
    band: 3,
    statement: (
      <>Some reports use the worst case <M>{String.raw`p(1-p) \le 1/4`}</M> and quote{" "}
        <M>{String.raw`\hat p \pm 1.96 \times 0.5/\sqrt n`}</M> whatever the accuracy. If the true accuracy is 0.84, by what
        factor is that interval wider than one built on <M>{String.raw`\sqrt{p(1-p)}`}</M>, and what level does it really
        have? Treat <M>{String.raw`\hat p`}</M> as normal with its true standard error.</>
    ),
    hints: [
      <span key="h1">Compare 0.5 with √(0.84 × 0.16).</span>,
      <span key="h2">The interval reaches 1.96 × 1.364 true standard errors each way. Its level is 2Φ(1.96 × 1.364) − 1.</span>,
    ],
    answer: String.raw`1.364\ \text{times};\ \ 99.25\%`,
    verify: "1.364, 0.9925",
    technique: "p(1 − p) ≤ 1/4 gives a worst case; standardise the cutoff against the true spread to read its real level",
    solution: (
      <>
        <MathBlock>{String.raw`\begin{gathered} \frac{0.5}{\sqrt{0.84 \times 0.16}} = \frac{0.5}{0.3666} = 1.364, \\ 2\Phi(1.96 \times 1.364) - 1 = 2\Phi(2.673) - 1 = 0.9925. \end{gathered}`}</MathBlock>
        <p>
          <strong>Check:</strong> the worst-case interval is safe, never below 95%, but at 0.84 it is a 99.25% interval
          wearing a 95% label. It is a sound choice for planning before the accuracy is known (worked example 2), and a
          wasteful one for reporting after.
        </p>
      </>
    ),
  },
  {
    id: "i-c4",
    band: 3,
    statement: (
      <>Two models with true accuracies 0.84293 and 0.85656 are each scored on their own independent test set of{" "}
        <M>n</M> cases. Using the true accuracies for the standard errors and <M>{String.raw`z = 1.96`}</M>, how large must{" "}
        <M>n</M> be for the two 95% intervals to stop overlapping when each score lands on its truth? How large for the 95%
        interval for the difference to leave out 0?</>
    ),
    hints: [
      <span key="h1">The intervals stop overlapping when the gap exceeds the sum of the two half-widths.</span>,
      <span key="h2">The difference of independent scores has standard error √(σ₁² + σ₂²)/√n, which is less than (σ₁ + σ₂)/√n.</span>,
    ],
    answer: String.raw`10{,}554;\ \ 5{,}279`,
    verify: "10554, 5279",
    technique: "standard errors of independent estimates add in quadrature, not in a straight line",
    solution: (
      <>
        <p>
          With <M>{String.raw`\sigma_1 = \sqrt{0.84293 \times 0.15707} = 0.3639`}</M> and{" "}
          <M>{String.raw`\sigma_2 = \sqrt{0.85656 \times 0.14344} = 0.3505`}</M>, and a gap of 0.01363:
        </p>
        <MathBlock>{String.raw`\begin{gathered} \text{no overlap: } n \ge \left(\frac{1.96\,(0.3639 + 0.3505)}{0.01363}\right)^2 = 10{,}553.3 \to 10{,}554, \\ \text{difference: } n \ge \left(\frac{1.96\sqrt{0.3639^2 + 0.3505^2}}{0.01363}\right)^2 = 5{,}278.5 \to 5{,}279. \end{gathered}`}</MathBlock>
        <p>
          <strong>Check:</strong> &ldquo;the intervals overlap&rdquo; is a much stricter test than &ldquo;the difference
          is not zero&rdquo;, here by a factor of two in test cases. Overlapping intervals do not show that two models are
          the same. The chapter on comparing models also scores both on the <em>same</em> cases, which needs fewer still.
        </p>
      </>
    ),
  },
];
