import { M, MathBlock } from "@/components/Math";
import type { Problem } from "@/components/Practice";

// Practice set for statistical-inference/the-standard-normal, to the standard in
// docs/math-pedagogy-plan.md §5. Every `verify` field is parsed out of this file by
// scripts/math_check.py, which recomputes the answer from the statement and fails on a mismatch.
//
// Conventions, as the page states them: Z is standard normal with CDF Φ; standardising is
// z = (x − μ)/σ; a quantile of N(μ, σ²) is μ + σΦ⁻¹(u). Φ values are quoted to four or five places,
// and answers are computed from unrounded z.

export const NORMAL_PROBLEMS: Problem[] = [
  // ---- band 1 · Apply -----------------------------------------------------------------
  {
    id: "z-a1",
    band: 1,
    statement: (
      <>Given <M>{String.raw`\Phi(1.5) = 0.9332`}</M>, find <M>{String.raw`P(Z > 1.5)`}</M>,{" "}
        <M>{String.raw`P(Z \le -1.5)`}</M> and <M>{String.raw`P(-1.5 < Z \le 1.5)`}</M> without any other value of{" "}
        <M>{String.raw`\Phi`}</M>.</>
    ),
    answer: String.raw`0.0668,\ \ 0.0668,\ \ 0.8664`,
    verify: "0.0668, 0.0668, 0.8664",
    solution: (
      <>
        <p>The upper tail is the complement, and symmetry turns the left tail into the same upper tail:</p>
        <MathBlock>{String.raw`\begin{gathered} P(Z > 1.5) = 1 - \Phi(1.5) = 0.0668, \\ P(Z \le -1.5) = \Phi(-1.5) = 1 - \Phi(1.5) = 0.0668, \\ P(-1.5 < Z \le 1.5) = \Phi(1.5) - \Phi(-1.5) = 2\Phi(1.5) - 1 = 0.8664. \end{gathered}`}</MathBlock>
        <p>
          <strong>Check:</strong> the three pieces, left tail, middle and right tail, add to{" "}
          <M>{String.raw`0.0668 + 0.8664 + 0.0668 = 1`}</M>. One value of <M>{String.raw`\Phi`}</M> at a positive{" "}
          <M>z</M> answers every question about <M>{String.raw`\pm z`}</M>, which is why printed tables stop at 0.
        </p>
      </>
    ),
  },
  {
    id: "z-a2",
    band: 1,
    statement: (
      <>A training run takes <M>T</M> minutes, normal with mean 50 and standard deviation 8. Find{" "}
        <M>{String.raw`P(T \le 62)`}</M> and <M>{String.raw`P(40 < T \le 62)`}</M>.</>
    ),
    answer: String.raw`0.9332,\ \ 0.8275`,
    verify: "0.9332, 0.8275",
    solution: (
      <>
        <p>Standardise each endpoint, then read <M>{String.raw`\Phi`}</M>:</p>
        <MathBlock>{String.raw`\begin{gathered} z_{62} = \frac{62 - 50}{8} = 1.5, \qquad z_{40} = \frac{40 - 50}{8} = -1.25, \\ P(T \le 62) = \Phi(1.5) = 0.93319, \\ P(40 < T \le 62) = \Phi(1.5) - \Phi(-1.25) = 0.93319 - 0.10565 = 0.82754. \end{gathered}`}</MathBlock>
        <p>
          <strong>Check:</strong> 40 is 1.25 standard deviations below the mean and 62 is 1.5 above, so the interval
          is a little more than the 68% within one standard deviation each way and a little less than the 95% within
          two. Rounding each <M>{String.raw`\Phi`}</M> to four places first gives 0.8276; carry a fifth place when you
          subtract two of them.
        </p>
      </>
    ),
  },
  {
    id: "z-a3",
    band: 1,
    statement: (
      <>Over many retrainings, a model&rsquo;s test accuracy is normal with mean 0.82 and standard deviation 0.01. Find
        its 5th and 97.5th percentiles.</>
    ),
    answer: String.raw`0.8036,\ \ 0.8396`,
    verify: "0.8036, 0.8396",
    solution: (
      <>
        <p>
          A quantile of <M>{String.raw`N(\mu, \sigma^2)`}</M> is the standard one, stretched and shifted:{" "}
          <M>{String.raw`Q(u) = \mu + \sigma\,\Phi^{-1}(u)`}</M>. With <M>{String.raw`\Phi^{-1}(0.05) = -1.6449`}</M> and{" "}
          <M>{String.raw`\Phi^{-1}(0.975) = 1.96`}</M>:
        </p>
        <MathBlock>{String.raw`\begin{gathered} Q(0.05) = 0.82 - 1.6449 \times 0.01 = 0.8036, \\ Q(0.975) = 0.82 + 1.96 \times 0.01 = 0.8396. \end{gathered}`}</MathBlock>
        <p>
          <strong>Check:</strong> <M>{String.raw`\Phi^{-1}(0.05)`}</M> is negative by symmetry, the mirror image of{" "}
          <M>{String.raw`\Phi^{-1}(0.95) = 1.6449`}</M>; a 5th percentile must sit below the mean.
        </p>
      </>
    ),
  },
  {
    id: "z-a4",
    band: 1,
    statement: (
      <>A scaler is fitted on training data where a customer&rsquo;s age has mean 37 and standard deviation 12. What
        z-scores does it give ages 61 and 25? Which age does it map to 1.5?</>
    ),
    answer: String.raw`2,\ \ -1,\ \ 55`,
    verify: "2, -1, 55",
    solution: (
      <>
        <MathBlock>{String.raw`z_{61} = \frac{61 - 37}{12} = 2, \qquad z_{25} = \frac{25 - 37}{12} = -1, \qquad x = 37 + 1.5 \times 12 = 55.`}</MathBlock>
        <p>
          <strong>Check:</strong> undo the first: <M>{String.raw`37 + 2 \times 12 = 61`}</M>. A z-score is a
          position measured in standard deviations from the mean, and the map back is the same line read the other
          way. This is what scikit-learn&rsquo;s <code>StandardScaler</code> does to every column, with the
          training rows&rsquo; mean and standard deviation, and it does it to the test rows too.
        </p>
      </>
    ),
  },
  {
    id: "z-a5",
    band: 1,
    statement: (
      <>A test set of 500 drawn from the world scores <M>K</M> right, with mean 421.465 and standard deviation 8.116.
        Find the z-score of your test set&rsquo;s 412, and the range <M>{String.raw`\mu \pm 1.96\sigma`}</M>.</>
    ),
    answer: String.raw`-1.166;\ \ 405.56\ \text{to}\ 437.37`,
    verify: "-1.166, 405.56, 437.37",
    solution: (
      <>
        <MathBlock>{String.raw`\begin{gathered} z = \frac{412 - 421.465}{8.116} = -1.166, \\ 421.465 \pm 1.96 \times 8.116 = 421.465 \pm 15.907 = 405.56\ \text{to}\ 437.37. \end{gathered}`}</MathBlock>
        <p>
          <strong>Check:</strong> the page&rsquo;s first cell prints the same z, and finds that 95.16% of test sets
          score from 406 to 437, the whole numbers inside the range. Your 412 sits well inside: by the normal, about
          one test set in eight scores 412 or lower, and the exact count on the last page said 13.5%.
        </p>
      </>
    ),
  },

  // ---- band 2 · Connect ---------------------------------------------------------------
  {
    id: "z-b1",
    band: 2,
    statement: (
      <>For the same score (<M>{String.raw`\mu = 421.465`}</M>, <M>{String.raw`\sigma = 8.116`}</M>), approximate{" "}
        <M>{String.raw`P(K \ge 430)`}</M> with the normal, once with the half step and once without. The exact value
        is 0.1611.</>
    ),
    answer: String.raw`0.1611\ \text{(half step)},\ \ 0.1465\ \text{(without)}`,
    verify: "0.1611, 0.1465",
    solution: (
      <>
        <p>
          <M>K</M> is a whole number, so <M>{String.raw`K \ge 430`}</M> is the same event as{" "}
          <M>{String.raw`K > 429.5`}</M>: the bars from 430 up begin at 429.5. Standardise that edge:
        </p>
        <MathBlock>{String.raw`\begin{gathered} 1 - \Phi\!\left(\frac{429.5 - 421.465}{8.116}\right) = 1 - \Phi(0.990) = 0.1611, \\ 1 - \Phi\!\left(\frac{430 - 421.465}{8.116}\right) = 1 - \Phi(1.052) = 0.1465. \end{gathered}`}</MathBlock>
        <p>
          <strong>Check:</strong> the exact value is <M>{String.raw`1 - F(429)`}</M>, read off the last page&rsquo;s
          table: <M>{String.raw`1 - 0.8389 = 0.1611`}</M>. With the half step the normal matches to four places;
          without it, the answer drops the whole bar at 430 and is off by a tenth of itself.
        </p>
      </>
    ),
  },
  {
    id: "z-b2",
    band: 2,
    statement: (
      <>Model A is truly 0.85 accurate and model B 0.84. Each is scored on its own independent test set, and each
        measured accuracy is approximately normal with standard deviation 0.016. How often does B measure higher than
        A? How often if both test sets are four times larger?</>
    ),
    answer: String.raw`0.3293;\ \ 0.1884`,
    verify: "0.3293, 0.1884",
    solution: (
      <>
        <p>
          Look at the difference <M>{String.raw`D = \hat A - \hat B`}</M>. For independent normals the means subtract
          and the variances add, so <M>D</M> is normal with mean 0.01 and standard deviation{" "}
          <M>{String.raw`\sqrt{0.016^2 + 0.016^2} = 0.02263`}</M>. B measures higher when <M>{String.raw`D < 0`}</M>:
        </p>
        <MathBlock>{String.raw`P(D < 0) = \Phi\!\left(\frac{0 - 0.01}{0.02263}\right) = \Phi(-0.442) = 0.3293.`}</MathBlock>
        <p>
          Four times the cases halves each standard deviation, so the difference&rsquo;s halves to 0.01131:
        </p>
        <MathBlock>{String.raw`P(D < 0) = \Phi(-0.884) = 0.1884.`}</MathBlock>
        <p>
          <strong>Check:</strong> the variance of a difference is a sum, never a difference: subtracting the
          variances would give 0 and the absurd answer that B never wins. With a one-point gap and 500-case test sets,
          the worse model comes out ahead one time in three, and quadrupling the test set still leaves it ahead nearly
          one time in five.
        </p>
      </>
    ),
  },
  {
    id: "z-b3",
    band: 2,
    statement: (
      <>A model server&rsquo;s response times have mean 80 ms and standard deviation 40 ms, with a long right tail.
        Approximately, how often is the average of 100 responses above 88 ms? How many responses must be averaged for
        the average&rsquo;s standard deviation to be 2 ms?</>
    ),
    answer: String.raw`0.0228;\ \ 400`,
    verify: "0.0228, 400",
    solution: (
      <>
        <p>
          The average of <M>n</M> independent values has mean 80 and standard deviation{" "}
          <M>{String.raw`40/\sqrt n`}</M>, and by the central limit theorem it is approximately normal even though one
          response is not:
        </p>
        <MathBlock>{String.raw`\begin{gathered} \frac{40}{\sqrt{100}} = 4, \qquad P(\bar X > 88) \approx 1 - \Phi\!\left(\frac{88 - 80}{4}\right) = 1 - \Phi(2) = 0.0228, \\ \frac{40}{\sqrt n} = 2 \;\Rightarrow\; n = 400. \end{gathered}`}</MathBlock>
        <p>
          <strong>Check:</strong> halving the standard deviation from 4 to 2 takes four times the responses, the
          square-root law from the first page. With a long right tail, the true share above 88 is likely a little
          more than 0.0228: the page&rsquo;s mean loss on 100 cases put 3.6% above the normal&rsquo;s upper 2.5%
          point.
        </p>
      </>
    ),
  },
  {
    id: "z-b4",
    band: 2,
    statement: (
      <>Use the normal (<M>{String.raw`\mu = 421.465`}</M>, <M>{String.raw`\sigma = 8.116`}</M>) to approximate the
        chance that a test set scores exactly 412, and exactly 421.</>
    ),
    answer: String.raw`0.0249;\ \ 0.0490`,
    verify: "0.0249, 0.0490",
    solution: (
      <>
        <p>
          A continuous variable gives any single value probability 0, so give the whole number <M>k</M> the bar that
          stands over it, from <M>{String.raw`k - \tfrac12`}</M> to <M>{String.raw`k + \tfrac12`}</M>:
        </p>
        <MathBlock>{String.raw`\begin{gathered} P(K = 412) \approx \Phi\!\left(\frac{412.5 - 421.465}{8.116}\right) - \Phi\!\left(\frac{411.5 - 421.465}{8.116}\right) \\ = \Phi(-1.105) - \Phi(-1.228) = 0.0249, \\ P(K = 421) \approx \Phi(0.0043) - \Phi(-0.1189) = 0.0490. \end{gathered}`}</MathBlock>
        <p>
          <strong>Check:</strong> a bar of width 1 has area close to its height, the density at its centre:{" "}
          <M>{String.raw`\varphi(-1.166)/8.116 = 0.0249`}</M>. The exact values are 0.0243 and 0.0489. Near the centre
          the approximation is almost perfect; out at 412 it is about 3% high.
        </p>
      </>
    ),
  },

  // ---- band 3 · Outsmart --------------------------------------------------------------
  {
    id: "z-c1",
    band: 3,
    statement: (
      <>Over many retrainings, a quarter of a model&rsquo;s runs score below 0.80 and 5% score above 0.86. Assuming the
        scores are normal, find their mean and standard deviation, and the share of runs above 0.85.</>
    ),
    hints: [
      <span key="h1">Every quantile of a normal is μ + σ times a standard-normal quantile. Write that out for both facts you were given.</span>,
      <span key="h2">μ − 0.6745σ = 0.80 and μ + 1.6449σ = 0.86. Subtract to get σ.</span>,
    ],
    answer: String.raw`\mu = 0.8174,\ \ \sigma = 0.0259,\ \ 0.1041`,
    verify: "0.8174, 0.0259, 0.1041",
    technique: "every normal quantile is μ + σΦ⁻¹(u): two known quantiles pin down μ and σ",
    solution: (
      <>
        <p>
          &ldquo;A quarter below 0.80&rdquo; says <M>{String.raw`Q(0.25) = 0.80`}</M>, and &ldquo;5% above 0.86&rdquo; says{" "}
          <M>{String.raw`Q(0.95) = 0.86`}</M>. With <M>{String.raw`\Phi^{-1}(0.25) = -0.6745`}</M> and{" "}
          <M>{String.raw`\Phi^{-1}(0.95) = 1.6449`}</M>, these are two straight-line equations:
        </p>
        <MathBlock>{String.raw`\begin{gathered} \mu - 0.6745\,\sigma = 0.80, \qquad \mu + 1.6449\,\sigma = 0.86, \\ \sigma = \frac{0.06}{2.3194} = 0.0259, \qquad \mu = 0.80 + 0.6745 \times 0.0259 = 0.8174. \end{gathered}`}</MathBlock>
        <MathBlock>{String.raw`P(\text{score} > 0.85) = 1 - \Phi\!\left(\frac{0.85 - 0.8174}{0.0259}\right) = 1 - \Phi(1.258) = 0.1041.`}</MathBlock>
        <p>
          <strong>Check:</strong> 0.85 lies between the 75th and the 95th percentile, and 0.1041 lies between 0.25 and
          0.05. On normal probability paper, where the axis is stretched so that <M>{String.raw`\Phi^{-1}(u)`}</M> is
          even, every normal&rsquo;s quantiles fall on a straight line, and any two points fix it.
        </p>
      </>
    ),
  },
  {
    id: "z-c2",
    band: 3,
    statement: (
      <>How many independent test cases guarantee that 95% of test sets measure the accuracy to within one point of the
        truth, whatever the truth is? How many if the accuracy is known to be at least 0.8?</>
    ),
    hints: [
      <span key="h1">The measured accuracy is roughly normal with standard deviation √(p(1 − p)/n). Within one point 95% of the time means 1.96 standard deviations fit inside 0.01.</span>,
      <span key="h2">You need n ≥ 1.96² p(1 − p) / 0.01². What is the largest p(1 − p) can be, over all p, and over p ≥ 0.8?</span>,
    ],
    answer: String.raw`9{,}604;\ \ 6{,}147`,
    verify: "9604, 6147",
    technique: "p(1 − p) ≤ 1/4 for a worst case; on p ≥ 0.8 it is largest at the boundary",
    solution: (
      <>
        <p>The requirement is <M>{String.raw`1.96\sqrt{p(1-p)/n} \le 0.01`}</M>, that is</p>
        <MathBlock>{String.raw`n \ge \left(\frac{1.96}{0.01}\right)^2 p(1-p) = 38{,}416\, p(1 - p).`}</MathBlock>
        <p>
          The parabola <M>{String.raw`p(1-p)`}</M> peaks at <M>{String.raw`p = \tfrac12`}</M> with value{" "}
          <M>{String.raw`\tfrac14`}</M>, so <M>{String.raw`n \ge 9{,}604`}</M> covers every possible accuracy. For{" "}
          <M>{String.raw`p \ge 0.8`}</M> the parabola is falling, so its largest value is at the boundary,{" "}
          <M>{String.raw`0.8 \times 0.2 = 0.16`}</M>, and <M>{String.raw`n \ge 6{,}146.6`}</M>, so 6,147 cases.
        </p>
        <p>
          <strong>Check:</strong> at the world&rsquo;s own accuracy, <M>{String.raw`p(1-p) = 0.1324`}</M> and 5,087
          cases would do. Knowing the accuracy is high saves more than a third of the worst-case test set. Both are
          far beyond the 500 most test sets have: on 500 cases the 95% margin is 3.2 points.
        </p>
      </>
    ),
  },
  {
    id: "z-c3",
    band: 3,
    statement: (
      <>Twenty configurations are equally good. Each one&rsquo;s measured score, counted in standard deviations from
        the truth, is an independent standard normal, and you keep the best. How often does the best sit more than 1.96
        above the truth? What is the median of the best?</>
    ),
    hints: [
      <span key="h1">The best is at most z only if all twenty are. What is the CDF of the best?</span>,
      <span key="h2">The CDF of the maximum is Φ(z)²⁰. Solve Φ(z)²⁰ = 0.5 for the median.</span>,
    ],
    answer: String.raw`1 - 0.975^{20} = 0.3973;\ \ 1.824`,
    verify: "0.3973, 1.824",
    technique: "the maximum of n is at most z only if every one is: its CDF is Φⁿ",
    solution: (
      <>
        <p>
          The best is at most <M>z</M> exactly when every one of the twenty is, and they are independent, so its CDF is{" "}
          <M>{String.raw`\Phi(z)^{20}`}</M>:
        </p>
        <MathBlock>{String.raw`\begin{gathered} P(\text{best} > 1.96) = 1 - \Phi(1.96)^{20} = 1 - 0.975^{20} = 0.3973, \\ \Phi(z)^{20} = 0.5 \;\Rightarrow\; \Phi(z) = 0.5^{1/20} = 0.96594 \;\Rightarrow\; z = 1.824. \end{gathered}`}</MathBlock>
        <p>
          <strong>Check:</strong> a single configuration exceeds 1.96 only 2.5% of the time; the best of twenty does
          so 40% of the time, and half the time it looks at least 1.82 standard deviations better than it is. This is
          the winner&rsquo;s curse: the score of a configuration chosen <em>because</em> it scored highest is biased
          upward, and only an untouched test set measures it fairly. The many-comparisons page returns to it.
        </p>
      </>
    ),
  },
  {
    id: "z-c4",
    band: 3,
    statement: (
      <>A statistic is standard normal when nothing is going on, and its two-sided p-value is{" "}
        <M>{String.raw`P(|Z| \ge |z|)`}</M>. Find the p-value for your test set&rsquo;s <M>{String.raw`z = -1.166`}</M>,
        and the <M>{String.raw`|z|`}</M> whose p-value is 0.01. If a real effect shifts the statistic to{" "}
        <M>{String.raw`N(2, 1)`}</M>, how often does <M>{String.raw`|z|`}</M> exceed 1.96?</>
    ),
    hints: [
      <span key="h1">By symmetry, P(|Z| ≥ c) = 2(1 − Φ(c)). For the effect, the statistic is 2 + Z: standardise each tail of the rejection region separately.</span>,
      <span key="h2">P(|2 + Z| &gt; 1.96) = P(Z &gt; −0.04) + P(Z &lt; −3.96).</span>,
    ],
    answer: String.raw`0.2436;\ \ 2.576;\ \ 0.5160`,
    verify: "0.2436, 2.576, 0.5160",
    technique: "shift, then standardise: an effect moves the whole curve while the cutoffs stay put",
    solution: (
      <>
        <MathBlock>{String.raw`\begin{gathered} p = 2\,\Phi(-1.166) = 2 \times 0.1218 = 0.2436, \\ 2(1 - \Phi(c)) = 0.01 \;\Rightarrow\; \Phi(c) = 0.995 \;\Rightarrow\; c = 2.576. \end{gathered}`}</MathBlock>
        <p>
          With the effect the statistic is <M>{String.raw`2 + Z`}</M>, and it lands beyond <M>{String.raw`\pm 1.96`}</M>{" "}
          in either tail:
        </p>
        <MathBlock>{String.raw`\begin{gathered} P(2 + Z > 1.96) + P(2 + Z < -1.96) = \Phi(0.04) + \Phi(-3.96) \\ = 0.51595 + 0.00004 = 0.5160. \end{gathered}`}</MathBlock>
        <p>
          <strong>Check:</strong> the effect puts the centre of the curve almost exactly on the cutoff 1.96, so about
          half of it falls beyond: a real effect of two standard errors is detected only about half the time. The power
          page builds on this picture: two curves, one cutoff.
        </p>
      </>
    ),
  },
];
