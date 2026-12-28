import { Solve } from "@/components/Solve";
import { M } from "@/components/Math";
import type { Problem } from "@/components/Practice";

// Practice set for statistical-inference/the-standard-normal, to the standard in
// docs/math-pedagogy-plan.md §5. Every `verify` field is parsed out of this file by
// scripts/math_check.py, which recomputes the answer from the statement and fails on a mismatch.
//
// Conventions, as the page states them: Z is standard normal with CDF Φ; standardising is
// z = (x − μ)/σ; a quantile of N(μ, σ²) is μ + σΦ⁻¹(u). Φ values are quoted to four or five places,
// and answers are computed from unrounded z.

const r = String.raw;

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
      <Solve
        idea={<><M>{r`\Phi(z)`}</M> is the area under the bell curve to the <strong>left</strong> of <M>{r`z`}</M>. Two facts turn one value into many. The whole area is 1, so the right tail is <M>{r`1 - \Phi(z)`}</M>. And the curve is symmetric, so the left tail beyond <M>{r`-1.5`}</M> is as large as the right tail beyond 1.5.</>}
        steps={[
          { do: <>The table gives the area on the left. So take it away from 1.</>, math: r`P(Z > 1.5) = 1 - 0.9332 = 0.0668` },
          { do: <>The left tail is its mirror image.</>, math: r`P(Z \le -1.5) = 0.0668` },
          { do: <>The middle is what’s left.</>, math: r`1 - 0.0668 - 0.0668 = 0.8664` },
        ]}
        check={<>The three pieces make <M>{r`0.0668 + 0.8664 + 0.0668 = 1`}</M>. So one value of <M>{r`\Phi`}</M> answers every question about <M>{r`-1.5`}</M> and 1.5. That’s why printed tables only list positive <M>{r`z`}</M>.</>}
      />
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
      <Solve
        idea={<>Every normal distribution is the standard one, moved and stretched. So turn each time into a <M>{r`z`}</M>-score, “how many standard deviations from the mean”, and read the standard table. For a range, subtract two readings.</>}
        steps={[
          { do: <>Take away the mean, and divide by the standard deviation. First for 62:</>, math: r`\frac{62 - 50}{8} = 1.5` },
          { do: <>The same for 40. It lies below the mean, so it’s negative.</>, math: r`\frac{40 - 50}{8} = -1.25` },
          { do: <>Look up the area on the left of 1.5.</>, math: r`\Phi(1.5) = 0.93319 \approx 0.9332` },
          { do: <>Between the two: the area on the left of 62 minus the area on the left of 40.</>, math: r`\Phi(1.5) - \Phi(-1.25) = 0.93319 - 0.10565 \approx 0.8275` },
        ]}
        check={<>One standard deviation to each side holds 68%, two hold 95%. Here it’s 1.25 down and 1.5 up, so something in between. 83% fits. (When you subtract two table values, carry one digit more than you want in the end.)</>}
      />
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
      <Solve
        idea={<>A percentile goes the other way: from an area to a value. First find the <M>{r`z`}</M> that belongs to the area in the standard table. Then stretch and move it: <M>{r`\text{value} = \mu + z\sigma`}</M>. A 5th percentile lies below the mean, so its <M>{r`z`}</M> is negative.</>}
        steps={[
          { do: <>5% to the left: <M>{r`z = -1.6449`}</M>.</>, math: r`0.82 - 1.6449 \cdot 0.01 = 0.82 - 0.0164 = 0.8036` },
          { do: <>97.5% to the left: <M>{r`z = 1.96`}</M>.</>, math: r`0.82 + 1.96 \cdot 0.01 = 0.82 + 0.0196 = 0.8396` },
        ]}
        check={<>The first is a bit more than 1.6 standard deviations below the mean, the second almost 2 above. So 5% of the retrainings score below 0.8036, although nothing about the model has changed except luck.</>}
      />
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
      <Solve
        idea={<>A <M>{r`z`}</M>-score measures a value in standard deviations from the mean: subtract the mean, divide by the standard deviation. To go back, do the opposite: multiply by the standard deviation, add the mean.</>}
        steps={[
          { do: <>For age 61, take away the mean and divide by the standard deviation.</>, math: r`\frac{61 - 37}{12} = \frac{24}{12} = 2` },
          { do: <>For age 25, the same. It’s below the mean.</>, math: r`\frac{25 - 37}{12} = \frac{-12}{12} = -1` },
          { do: <>Now backwards: go 1.5 standard deviations up from the mean.</>, math: r`37 + 1.5 \cdot 12 = 37 + 18 = 55` },
        ]}
        check={<>Undo the first: <M>{r`37 + 2 \cdot 12 = 61`}</M>. This is exactly what a <code>StandardScaler</code> does to every column. And it uses the mean and standard deviation of the training rows for the test rows too.</>}
      />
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
      <Solve
        idea={<>The number of right answers is nearly normal, with a known mean and standard deviation. The <M>{r`z`}</M>-score says how unusual 412 is. And 95% of all test sets land within 1.96 standard deviations of the mean.</>}
        steps={[
          { do: <>How far is 412 from the mean?</>, math: r`\frac{412 - 421.465}{8.116} = \frac{-9.465}{8.116} \approx -1.166` },
          { do: <>95% of the area lies within 1.96 standard deviations. That’s this distance:</>, math: r`1.96 \cdot 8.116 \approx 15.907` },
          { do: <>Down and up from the mean.</>, math: r`421.465 - 15.907 \approx 405.56, \qquad 421.465 + 15.907 \approx 437.37` },
        ]}
        check={<>412 lies well inside this range, so it’s an ordinary result. A <M>{r`z`}</M> of <M>{r`-1.17`}</M> or lower comes up in about 12% of test sets: one in eight.</>}
      />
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
      <Solve
        idea={<>The count takes whole numbers, and the normal curve is continuous. Give each whole number a bar of width 1: the bar of 430 runs from 429.5 to 430.5. “At least 430” starts at the <strong>left</strong> edge of that bar. That’s the half step.</>}
        steps={[
          { do: <>With the half step, “at least 430” begins at 429.5.</>, math: r`z = \frac{429.5 - 421.465}{8.116} = 0.990, \qquad 1 - \Phi(0.990) \approx 0.1611` },
          { do: <>Without it, you start at 430 and lose half a bar.</>, math: r`z = \frac{430 - 421.465}{8.116} = 1.0516, \qquad 1 - \Phi(1.0516) \approx 0.1465` },
        ]}
        check={<>The exact value is 0.1611, so the half step gets it right to four places. Without it you cut the bar of 430 in half and lose about 0.015, a tenth of the answer.</>}
      />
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
      <Solve
        idea={<>“B measures higher than A” is a question about the <strong>difference</strong> of the two scores. The difference of two independent normals is normal: the means subtract, and the variances <strong>add</strong>. So find the chance that the difference is below 0.</>}
        steps={[
          { do: <>The mean of the difference A minus B.</>, math: r`0.85 - 0.84 = 0.01` },
          { do: <>For independent scores the variances add. Take the root of the sum.</>, math: r`\sqrt{0.016^2 + 0.016^2} \approx 0.02263` },
          { do: <>How far is 0 below the mean?</>, math: r`z = \frac{0 - 0.01}{0.02263} \approx -0.442, \qquad \Phi(-0.442) \approx 0.3293` },
          { do: <>Four times the cases halve every standard deviation.</>, math: r`\frac{0.02263}{2} \approx 0.01131, \qquad \Phi(-0.884) \approx 0.1884` },
        ]}
        check={<>So the worse model wins one time in three with 500 cases, and still one time in five with 2,000. A tempting mistake is to subtract the variances: that would give 0, and B could never win.</>}
      />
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
      <Solve
        idea={<>Single response times aren’t normal: they have a long tail. But the <strong>average</strong> of 100 of them nearly is, by the central limit theorem. Its mean is 80, and its standard deviation is 40 divided by <M>{r`\sqrt{100}`}</M>.</>}
        steps={[
          { do: <>The standard deviation of the average.</>, math: r`\frac{40}{\sqrt{100}} = 4` },
          { do: <>How far is 88 above the mean?</>, math: r`z = \frac{88 - 80}{4} = 2, \qquad 1 - \Phi(2) \approx 0.0228` },
          { do: <>For a standard deviation of 2, solve.</>, math: r`\frac{40}{\sqrt n} = 2 \quad\Rightarrow\quad \sqrt n = 20 \quad\Rightarrow\quad n = 400` },
        ]}
        check={<>Half the spread needs four times the data: <M>{r`100 \cdot 4 = 400`}</M>. Because of the long tail to the right, the true chance to be above 88 is probably a little larger than 0.0228.</>}
      />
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
      <Solve
        idea={<>A continuous curve gives any single point the probability 0. So give the whole number <M>{r`k`}</M> its bar, from <M>{r`k - 0.5`}</M> to <M>{r`k + 0.5`}</M>, and take the area of the curve over that bar.</>}
        steps={[
          { do: <>The bar of 412 runs from 411.5 to 412.5.</>, math: r`z = \frac{411.5 - 421.465}{8.116} \approx -1.2278, \qquad z = \frac{412.5 - 421.465}{8.116} \approx -1.1046` },
          { do: <>Take the area left of the lower edge away from that left of the upper edge.</>, math: r`0.13466 - 0.10976 \approx 0.0249` },
          { do: <>The bar of 421, from 420.5 to 421.5.</>, math: r`z \approx -0.1189 \text{ to } 0.0043, \qquad 0.50172 - 0.45268 \approx 0.0490` },
        ]}
        check={<>A bar of width 1 has nearly the area of its height: <M>{r`\varphi(-1.166)/8.116 = \tfrac{0.2022}{8.116} \approx 0.0249`}</M>. The exact values are 0.0243 and 0.0489. In the middle the curve fits almost perfectly, and further out it’s a little off.</>}
      />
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
      <Solve
        idea={<>Each statement about a share is a statement about a percentile. “A quarter below 0.80” is the 25th percentile, “5% above 0.86” is the 95th. Each gives an equation <M>{r`\mu + z\sigma = \text{value}`}</M>. Two equations, two unknowns.</>}
        steps={[
          { do: <>The <M>{r`z`}</M> values from the table are <M>{r`-0.6745`}</M> and <M>{r`1.6449`}</M>.</>, math: r`\begin{cases}\mu - 0.6745\sigma = 0.80 & \quad(1)\\ \mu + 1.6449\sigma = 0.86 & \quad(2)\end{cases}` },
          { do: <>Subtract (1) from (2). The <M>{r`\mu`}</M> disappears.</>, math: r`2.3194\sigma = 0.06 \quad\Rightarrow\quad \sigma \approx 0.0259` },
          { do: <>Put this <M>{r`\sigma`}</M> into (1), and solve for <M>{r`\mu`}</M>.</>, math: r`\mu = 0.80 + 0.6745 \cdot 0.02587 \approx 0.8174` },
          { do: <>See how many standard deviations 0.85 lies above the mean, and take the area beyond.</>, math: r`z = \frac{0.85 - 0.81745}{0.02587} \approx 1.258, \qquad 1 - \Phi(1.258) \approx 0.1041` },
        ]}
        check={<>0.85 lies between the 75th and the 95th percentile, so between 25% and 5% of the runs should be above it. 10.4% fits.</>}
      />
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
      <Solve
        idea={<>“Within one point with 95%” means that 1.96 standard errors must fit into 0.01. The standard error of an accuracy is <M>{r`\sqrt{\tfrac{p(1 - p)}{n}}`}</M>, and it depends on the unknown <M>{r`p`}</M>. So use the <strong>worst</strong> <M>{r`p`}</M> that’s possible.</>}
        steps={[
          { do: <>Solve <M>{r`1.96\sqrt{\tfrac{p(1 - p)}{n}} \le 0.01`}</M> for <M>{r`n`}</M>.</>, math: r`n \ge \left(\frac{1.96}{0.01}\right)^2 p(1 - p) = 38416 \cdot p(1 - p)` },
          { do: <>Without any knowledge, <M>{r`p(1 - p)`}</M> is largest at <M>{r`\tfrac12`}</M>, where it’s <M>{r`\tfrac14`}</M>.</>, math: r`\frac{38416}{4} = 9604` },
          { do: <>If <M>{r`p`}</M> is at least 0.8, the largest value is at 0.8 itself, since the parabola falls there.</>, math: r`38416 \cdot 0.8 \cdot 0.2 = 38416 \cdot 0.16 = 6146.56` },
          { do: <>The number of cases must be whole, and enough. So round up.</>, math: r`6147` },
        ]}
        check={<>Knowing that the model is good saves more than a third of the cases. Both numbers are far more than the 500 that many test sets have. With 500 cases at 0.84 the margin is <M>{r`1.96 \cdot 0.0164 \approx 0.032`}</M>, so 3 points.</>}
      />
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
      <Solve
        idea={<>The best of twenty is at most <M>{r`z`}</M> only if <strong>all twenty</strong> are. They’re independent, so the CDFs multiply: <M>{r`\Phi(z)^{20}`}</M>. That works for both questions.</>}
        steps={[
          { do: <>All twenty are at most 1.96.</>, math: r`0.975^{20} \approx 0.6027` },
          { do: <>So the best is above it with</>, math: r`1 - 0.6027 = 0.3973` },
          { do: <>The median of the best: set <M>{r`\Phi(z)^{20} = 0.5`}</M> and take the 20th root.</>, math: r`\Phi(z) = 0.5^{1/20} \approx 0.96594` },
          { do: <>Find the <M>{r`z`}</M> with this area on its left.</>, math: r`z \approx 1.824` },
        ]}
        check={<>A single setting is above 1.96 in only 2.5% of cases, the best of twenty in 40%. So the winner of a search looks good partly because it was lucky. That’s the winner’s curse, and only a fresh test set shows how good it really is.</>}
      />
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
      <Solve
        idea={<>A two-sided <M>{r`p`}</M>-value counts both tails, so it’s twice the smaller one. Going backwards from a <M>{r`p`}</M>-value, halve it first. In the last part there’s a real effect: the curve is centred at 2 instead of 0, but the cutoffs stay where they are.</>}
        steps={[
          { do: <>The <M>{r`p`}</M>-value of <M>{r`-1.166`}</M>.</>, math: r`2 \cdot \Phi(-1.166) = 2 \cdot 0.1218 = 0.2436` },
          { do: <>A <M>{r`p`}</M>-value of 0.01 means 0.005 in each tail, so 0.995 to the left.</>, math: r`\Phi(c) = 0.995 \quad\Rightarrow\quad c \approx 2.576` },
          { do: <>With the effect: above 1.96 means that the noise is above <M>{r`1.96 - 2 = -0.04`}</M>.</>, math: r`\Phi(0.04) \approx 0.5160` },
          { do: <>The other side is <M>{r`\Phi(-3.96)`}</M>, almost nothing.</>, math: r`0.51595 + 0.00004 \approx 0.5160` },
        ]}
        check={<>The centre of the shifted curve lies almost exactly on the cutoff, so about half of it falls beyond. That means: a real effect of two standard errors is found only every second time. The page on power is about exactly this.</>}
      />
    ),
  },
];
