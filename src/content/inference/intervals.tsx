import { Solve } from "@/components/Solve";
import { M } from "@/components/Math";
import type { Problem } from "@/components/Practice";

// Practice set for statistical-inference/what-95-means, to the standard in docs/math-pedagogy-plan.md §5.
// Every `verify` field is parsed out of this file by scripts/math_check.py, which recomputes the answer
// from the statement and fails on a mismatch.
//
// Conventions, as the page states them: the z-interval is x̄ ± z·σ/√n, with z the (1 − α/2)-quantile of
// the standard normal (1.645, 1.960 and 2.576 for 90%, 95% and 99%); for an accuracy p̂ on n cases,
// σ is √(p(1 − p)) and is estimated by √(p̂(1 − p̂)).

const r = String.raw;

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
      <Solve
        idea={<>The average of 100 requests isn’t exactly the truth, but you know how far it usually strays: one standard error is <M>{r`\tfrac{\sigma}{\sqrt n}`}</M>. In 95% of cases it’s within 1.96 standard errors. So go that far to both sides.</>}
        steps={[
          { do: <>The standard error is the standard deviation divided by the root of <M>{r`n`}</M>.</>, math: r`\frac{40}{\sqrt{100}} = 4` },
          { do: <>For 95%, go 1.96 standard errors to each side.</>, math: r`1.96 \cdot 4 = 7.84` },
          { do: <>Down and up from the average.</>, math: r`212 - 7.84 = 204.16, \qquad 212 + 7.84 = 219.84` },
        ]}
        check={<>This interval is about the <strong>mean</strong> response time. Single requests vary much more: 95% of them would lie within <M>{r`1.96 \cdot 40 \approx 78`}</M> ms of the mean, not within 8.</>}
      />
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
      <Solve
        idea={<>The half-width of an interval is a multiplier times the standard error. The multiplier comes from the bell curve: how far out do you have to go to leave only 10%, 5% or 1% outside, shared by both tails?</>}
        steps={[
          { do: <>90%: 5% in each tail, <M>{r`z = 1.6449`}</M>.</>, math: r`1.6449 \cdot 0.02 \approx 0.0329` },
          { do: <>95%: 2.5% in each tail, <M>{r`z = 1.96`}</M>.</>, math: r`1.96 \cdot 0.02 = 0.0392` },
          { do: <>99%: 0.5% in each tail, <M>{r`z = 2.5758`}</M>.</>, math: r`2.5758 \cdot 0.02 \approx 0.0515` },
        ]}
        check={<>More confidence always costs width. From 90% to 95% it’s 19% wider, from 95% to 99% 31%. The last bits are the most expensive, because the tails of the bell get thin.</>}
      />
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
      <Solve
        idea={<>The width is a multiple of <M>{r`\tfrac{1}{\sqrt n}`}</M>. So if the number of cases is multiplied by 4, the width is divided by 2. And to divide the width by 3, you need <M>{r`3^2 = 9`}</M> times the cases.</>}
        steps={[
          { do: <>From 400 to 1,600 is a factor of 4.</>, math: r`\frac{0.06}{\sqrt4} = 0.03` },
          { do: <>From 0.06 to 0.02 is a factor of 3 in the width.</>, math: r`400 \cdot 3^2 = 3600` },
        ]}
        check={<>Test the second: from 400 to 3,600 is a factor of 9, and <M>{r`\tfrac{0.06}{\sqrt9} = 0.02`}</M>. The usual slip is to think that three times the cases are enough.</>}
      />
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
      <Solve
        idea={<>Each case is right or wrong, so the accuracy is an average of 0s and 1s. Its standard error is <M>{r`\sqrt{\tfrac{\hat p(1 - \hat p)}{n}}`}</M>. Then go 1.96 of them to both sides.</>}
        steps={[
          { do: <>Divide the right answers by all cases.</>, math: r`\hat p = \frac{870}{1000} = 0.87` },
          { do: <>For a share, the standard error is <M>{r`\sqrt{\frac{\hat p(1 - \hat p)}{n}}`}</M>.</>, math: r`\sqrt{\frac{0.87 \cdot 0.13}{1000}} = \sqrt{0.0001131} \approx 0.01063` },
          { do: <>For 95%, take 1.96 standard errors.</>, math: r`1.96 \cdot 0.01063 \approx 0.0208` },
          { do: <>Go this far down and up from the accuracy.</>, math: r`0.87 - 0.0208 = 0.8492, \qquad 0.87 + 0.0208 = 0.8908` },
        ]}
        check={<>So 1,000 cases pin the accuracy down to about 2 points on each side. If a second model scores 0.88 on such a test set, you can’t tell from that alone whether it’s better.</>}
      />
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
      <Solve
        idea={<>The level is the area <strong>between</strong> <M>{r`-z`}</M> and <M>{r`z`}</M>. What’s left over is shared by the two tails. So for 80%, 10% lies in each tail, and <M>{r`z`}</M> is the point with 90% to its left.</>}
        steps={[
          { do: <>For 80%, 10% is left over in each tail. So 90% must lie on the left of <M>{r`z`}</M>.</>, math: r`\Phi(z) = 0.90 \quad\Rightarrow\quad z \approx 1.2816` },
          { do: <>For 98%, 1% is left over in each tail. So 99% must lie on the left of <M>{r`z`}</M>.</>, math: r`\Phi(z) = 0.99 \quad\Rightarrow\quad z \approx 2.3263` },
        ]}
        check={<>Go back: <M>{r`\Phi(1.2816) - \Phi(-1.2816) = 0.90 - 0.10 = 0.80`}</M>. The typical mistake is to look up 0.80 directly: that gives <M>{r`z = 0.84`}</M>, and an interval with only 60%.</>}
      />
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
      <Solve
        idea={<>Each interval either misses or it doesn’t, with a chance of 5% each time. So the number of misses in a hundred is binomial. Then you know its mean, its standard deviation, and how unusual 9 misses would be.</>}
        steps={[
          { do: <>Each of the 100 intervals misses with the chance 5%. So the mean is</>, math: r`100 \cdot 0.05 = 5` },
          { do: <>The number of misses is binomial. So its standard deviation is <M>{r`\sqrt{np(1 - p)}`}</M>.</>, math: r`\sqrt{100 \cdot 0.05 \cdot 0.95} = \sqrt{4.75} \approx 2.179` },
          { do: <>For “9 or more” take the opposite: 0 up to 8 misses. A computer adds up those nine terms.</>, math: r`1 - \sum_{j=0}^{8}\binom{100}{j}0.05^j\,0.95^{100 - j} \approx 0.0631` },
        ]}
        check={<>9 misses are <M>{r`\tfrac{9 - 5}{2.179} \approx 1.8`}</M> standard deviations above the mean. So it’s a bit unusual and not alarming. That a method is right “95% of the time” shows only over many hundreds.</>}
      />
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
      <Solve
        idea={<>Go backwards. The half-width is <M>{r`z`}</M> times the standard error. You can work out the standard error from the counts, so divide to get <M>{r`z`}</M>. Then the level is the area between <M>{r`-z`}</M> and <M>{r`z`}</M>.</>}
        steps={[
          { do: <>The standard error, as before.</>, math: r`\sqrt{\frac{0.87 \cdot 0.13}{1000}} \approx 0.010635` },
          { do: <>See how many standard errors fit into 0.02.</>, math: r`z = \frac{0.02}{0.010635} \approx 1.881` },
          { do: <>The level is the area between <M>{r`-z`}</M> and <M>{r`z`}</M>.</>, math: r`2\Phi(1.881) - 1 = 2 \cdot 0.9700 - 1 = 0.9400` },
        ]}
        check={<>The half-width for 95% would be 0.0208. With 0.02 it’s a little less, so the level must be a little below 95%. Rounding the half-width down has quietly made the claim weaker.</>}
      />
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
      <Solve
        idea={<>The half-width <M>{r`1.96 \cdot \tfrac{\sigma}{\sqrt n}`}</M> should be at most 5. Solve for <M>{r`n`}</M>. The <M>{r`\sqrt n`}</M> means that you square at the end, and you always round <strong>up</strong>.</>}
        steps={[
          { do: <>The half-width <M>{r`\frac{1.96\sigma}{\sqrt n}`}</M> must be at most 5. Solve for <M>{r`n`}</M>, with <M>{r`\sigma = 40`}</M>.</>, math: r`\sqrt n \ge \frac{1.96 \cdot 40}{5} = 15.68 \quad\Rightarrow\quad n \ge 245.9` },
          { do: <>The number of cases must be whole, and enough. So round up.</>, math: r`246` },
          { do: <>For <M>{r`\sigma = 60`}</M>, solve in the same way.</>, math: r`\sqrt n \ge \frac{1.96 \cdot 60}{5} = 23.52 \quad\Rightarrow\quad n \ge 553.2 \quad\Rightarrow\quad 554` },
        ]}
        check={<>The spread grew by the factor 1.5, and the cases by <M>{r`1.5^2 = 2.25`}</M>: <M>{r`245.9 \cdot 2.25 = 553.2`}</M>. The number of cases goes with the variance, not with the standard deviation.</>}
      />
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
      <Solve
        idea={<>A two-sided interval spends 2.5% on each side. A one-sided bound spends all 5% on one side, so it can come closer to the centre: 1.645 instead of 1.96 standard errors. First get the standard error back from the interval.</>}
        steps={[
          { do: <>The centre and the half-width.</>, math: r`\frac{0.80 + 0.86}{2} = 0.83, \qquad 0.86 - 0.83 = 0.03` },
          { do: <>The half-width is 1.96 standard errors. So divide by 1.96.</>, math: r`\frac{0.03}{1.96} \approx 0.01531` },
          { do: <>If only one side may fail, the 5% all lie there. That needs only 1.645 standard errors.</>, math: r`0.83 - 1.645 \cdot 0.01531 = 0.83 - 0.0252 = 0.8048` },
        ]}
        check={<>It lies above 0.80, as it should: it makes no statement about the upper side, and in return it can say a bit more about the lower one. It’s the same as the lower end of a two-sided 90% interval.</>}
      />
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
      <Solve
        idea={<>Your interval is built to catch the <strong>truth</strong>, which stands still. Your colleague’s score moves about as much as yours. So the distance between the two scores has twice the variance, and your interval catches it less often.</>}
        steps={[
          { do: <>The difference of two independent scores has the standard deviation</>, math: r`\sqrt{\sigma_p^2 + \sigma_p^2} = \sqrt2\,\sigma_p` },
          { do: <>1.96 of the old standard errors are this many of the new ones.</>, math: r`\frac{1.96}{\sqrt2} \approx 1.386` },
          { do: <>The level is the area between <M>{r`-1.386`}</M> and 1.386.</>, math: r`2\Phi(1.386) - 1 \approx 0.8342` },
          { do: <>To catch the other score in 95% of cases, the multiplier must be larger by <M>{r`\sqrt2`}</M>.</>, math: r`1.96 \cdot \sqrt2 \approx 2.772, \qquad 2\Phi(2.772) - 1 \approx 0.9944` },
        ]}
        check={<>So “95% interval” doesn’t mean “95% of new scores land in it”. That’s a common misreading. The page’s cell measured 0.836 for test sets of 500, close to 0.834.</>}
      />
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
      <Solve
        idea={<>Without putting back, the cases are slightly opposed: a high one leaves lower ones. So the variance of the sum is smaller. Add <M>{r`n`}</M> variances and <M>{r`n(n - 1)`}</M> covariances, and simplify.</>}
        steps={[
          { do: <>Put in the covariance for each of the <M>{r`n(n - 1)`}</M> ordered pairs, and write it as one fraction.</>, math: r`n\sigma^2 - n(n - 1)\frac{\sigma^2}{N - 1} = n\sigma^2 \cdot \frac{(N - 1) - (n - 1)}{N - 1} = n\sigma^2 \cdot \frac{N - n}{N - 1}` },
          { do: <>Independent draws have <M>{r`n\sigma^2`}</M>. So the standard error shrinks by the root of the fraction.</>, math: r`\sqrt{\frac{N - n}{N - 1}}` },
          { do: <>500 out of 100,000: the factor is almost 1.</>, math: r`\sqrt{\frac{99500}{99999}} \approx 0.9975` },
          { do: <>If you take half of the world, it makes a real difference.</>, math: r`\sqrt{\frac{50000}{99999}} \approx 0.7071` },
        ]}
        check={<>If you test the <strong>whole</strong> world, <M>{r`n = N`}</M>, the factor is 0: no error at all. And if you take only a tiny part of it, the factor is nearly 1, and you may calculate as if the draws were independent.</>}
      />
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
      <Solve
        idea={<>The cautious formula uses 0.5 in place of <M>{r`\sqrt{p(1 - p)}`}</M>, because that’s the largest value possible. If the true accuracy is 0.84, the interval is wider than needed. Work out by how much, and what level such a wide interval really has.</>}
        steps={[
          { do: <>The true standard deviation of one case is <M>{r`\sqrt{p(1 - p)}`}</M>.</>, math: r`\sqrt{0.84 \cdot 0.16} = \sqrt{0.1344} \approx 0.3666` },
          { do: <>See how much larger 0.5 is.</>, math: r`\frac{0.5}{0.3666} \approx 1.364` },
          { do: <>So the interval really reaches this many standard errors.</>, math: r`1.96 \cdot 1.3639 \approx 2.673` },
          { do: <>Look up the area between <M>{r`-2.673`}</M> and 2.673.</>, math: r`2\Phi(2.673) - 1 \approx 0.9925` },
        ]}
        check={<>So it’s a 99% interval with a 95% label. That’s safe, and wasteful. For planning, before you know the accuracy, it’s a sensible choice. For reporting afterwards, use the real standard error.</>}
      />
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
      <Solve
        idea={<>Two different questions. “Do the two intervals overlap?” compares the gap with the <strong>sum</strong> of the two half-widths. “Is the difference 0?” compares it with the half-width of the difference, and there the standard errors combine like the sides of a right triangle, which is less than their sum.</>}
        steps={[
          { do: <>The spread of a single case for each model.</>, math: r`\sqrt{0.84293 \cdot 0.15707} \approx 0.36387, \qquad \sqrt{0.85656 \cdot 0.14344} \approx 0.35052` },
          { do: <>Take the smaller score away from the larger.</>, math: r`0.85656 - 0.84293 = 0.01363` },
          { do: <>No overlap: the gap must hold both half-widths.</>, math: r`n \ge \left(\frac{1.96 \cdot (0.36387 + 0.35052)}{0.01363}\right)^2 \approx 10553.3 \quad\Rightarrow\quad 10554` },
          { do: <>For the difference: the root of the sum of the squares is <M>{r`\sqrt{0.1324 + 0.12286} \approx 0.50524`}</M>.</>, math: r`n \ge \left(\frac{1.96 \cdot 0.50524}{0.01363}\right)^2 \approx 5278.5 \quad\Rightarrow\quad 5279` },
        ]}
        check={<>The first needs twice as many cases as the second. So “the intervals overlap” does <strong>not</strong> mean “no difference”. It’s a much stricter test, and people use it wrongly all the time.</>}
      />
    ),
  },
];
