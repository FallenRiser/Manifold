import { Solve } from "@/components/Solve";
import { M } from "@/components/Math";
import type { Problem } from "@/components/Practice";

// Practice set for statistical-inference/intervals-when-sigma-is-unknown, to the standard in
// docs/math-pedagogy-plan.md §5. Every `verify` field is parsed out of this file by scripts/math_check.py,
// which recomputes the answer from the statement and fails on a mismatch.
//
// Conventions, as the page states them: the t-interval is x̄ ± t·s/√n, with s the n − 1 standard deviation
// and t the 97.5% point of Student's t on n − 1 degrees of freedom (2.776 for 5 scores, 2.262 for 10);
// problems give the multipliers they need, taken from the table on the Student's t page.

const r = String.raw;

export const T_INTERVAL_PROBLEMS: Problem[] = [
  // ---- band 1 · Apply -----------------------------------------------------------------
  {
    id: "k-a1",
    band: 1,
    statement: (
      <>Four forests that differ only in their seed are each scored on a test set of their own: 0.81, 0.84, 0.83 and
        0.86. Find the mean, the standard deviation <M>s</M>, and a 95% t-interval for the forests&rsquo; average true
        accuracy (<M>{String.raw`t_3 = 3.182`}</M>).</>
    ),
    answer: String.raw`0.835;\ \ s = 0.0208;\ \ 0.8019\ \text{to}\ 0.8681`,
    verify: "0.835, 0.0208, 0.8019, 0.8681",
    solution: (
      <Solve
        idea={<>With only four scores you don’t know the spread exactly either. So the interval uses the <strong>t</strong> multiplier, which is larger than 1.96. For 4 scores there are 3 degrees of freedom, and the multiplier is 3.182.</>}
        steps={[
          { do: <>Add the four scores, and divide by 4.</>, math: r`\frac{0.81 + 0.84 + 0.83 + 0.86}{4} = \frac{3.34}{4} = 0.835` },
          { do: <>The deviations are <M>{r`-0.025`}</M>, 0.005, <M>{r`-0.005`}</M>, 0.025. Square, add, divide by 3.</>, math: r`s^2 = \frac{0.000625 + 0.000025 + 0.000025 + 0.000625}{3} \approx 0.000433, \qquad s \approx 0.0208` },
          { do: <>The standard error of the mean.</>, math: r`\frac{0.020817}{\sqrt4} \approx 0.010408` },
          { do: <>The half-width, and the two ends.</>, math: r`3.182 \cdot 0.010408 \approx 0.0331, \qquad 0.8019 \text{ to } 0.8681` },
        ]}
        check={<>With 1.96 the half-width would be only 0.0204, and the interval would miss the truth far more often than it promises. Four scores need 62% more room.</>}
      />
    ),
  },
  {
    id: "k-a2",
    band: 1,
    statement: (
      <>With <M>n</M> independent scores of spread <M>s</M>, the 95% t-interval reaches{" "}
        <M>{String.raw`(t_{n-1}/\sqrt n)\, s`}</M> each way. Find the factor <M>{String.raw`t_{n-1}/\sqrt n`}</M> for{" "}
        <M>{String.raw`n = 3`}</M>, 5 and 10 (the multipliers are 4.303, 2.776 and 2.262).</>
    ),
    answer: String.raw`2.484,\ \ 1.241,\ \ 0.715`,
    verify: "2.484, 1.241, 0.715",
    solution: (
      <Solve
        idea={<>The interval reaches <M>{r`\tfrac{t}{\sqrt n}`}</M> times <M>{r`s`}</M> to each side. When <M>{r`n`}</M> grows, two things help: <M>{r`\sqrt n`}</M> gets larger, <strong>and</strong> the multiplier <M>{r`t`}</M> gets smaller. So work out the factor for each.</>}
        steps={[
          { do: <>The half-width is <M>{r`t^* \cdot \frac{s}{\sqrt n}`}</M>. For 3 scores, the factor in front of <M>{r`s`}</M> is</>, math: r`\frac{4.303}{\sqrt3} \approx 2.484` },
          { do: <>For 5 scores, both parts get smaller: the number from the table, and the fraction.</>, math: r`\frac{2.776}{\sqrt5} \approx 1.241` },
          { do: <>For 10 scores, it’s smaller still.</>, math: r`\frac{2.262}{\sqrt{10}} \approx 0.715` },
        ]}
        check={<>From 3 to 10 scores the interval becomes 3.5 times narrower. <M>{r`\sqrt n`}</M> alone would give only <M>{r`\sqrt{10/3} \approx 1.83`}</M>. The rest comes from the smaller multiplier. With few scores, each extra one is worth a lot.</>}
      />
    ),
  },
  {
    id: "k-a3",
    band: 1,
    statement: (
      <>Ten-fold cross-validation gives fold scores with mean 0.852 and <M>{String.raw`s = 0.031`}</M>. Give the 95%
        t-interval (<M>{String.raw`t_9 = 2.262`}</M>).</>
    ),
    answer: String.raw`0.8298\ \text{to}\ 0.8742`,
    verify: "0.8298, 0.8742",
    solution: (
      <Solve
        idea={<>The mean of ten folds has the standard error <M>{r`\tfrac{s}{\sqrt{10}}`}</M>. With ten scores there are 9 degrees of freedom, so the multiplier is 2.262. Then go that far to both sides.</>}
        steps={[
          { do: <>The standard error of the mean is the spread divided by the root of 10.</>, math: r`\frac{0.031}{\sqrt{10}} \approx 0.00980` },
          { do: <>Multiply it by the number from the <M>{r`t`}</M> table for 9 degrees of freedom.</>, math: r`2.262 \cdot 0.00980 \approx 0.0222` },
          { do: <>Go this far down and up from the mean.</>, math: r`0.852 - 0.0222 = 0.8298, \qquad 0.852 + 0.0222 = 0.8742` },
        ]}
        check={<>Reports often say “0.852 ± 0.031”. That’s the spread of a <strong>single</strong> fold, not the uncertainty of the mean. The honest half-width is 0.022. Always say which of the two you mean.</>}
      />
    ),
  },
  {
    id: "k-a4",
    band: 1,
    statement: (
      <>A report gives an accuracy of 0.912 ± 0.009 as a 95% t-interval from five independent runs. What standard
        deviation <M>s</M> did the five runs have?</>
    ),
    answer: String.raw`s = 0.00725`,
    verify: "0.00725",
    solution: (
      <Solve
        idea={<>Go backwards from the interval. The half-width is <M>{r`t \cdot \tfrac{s}{\sqrt n}`}</M>. Five runs have 4 degrees of freedom, with <M>{r`t = 2.776`}</M>. Solve for <M>{r`s`}</M>.</>}
        steps={[
          { do: <>The half-width is known, and the spread isn’t. Write the formula as an equation for <M>{r`s`}</M>.</>, math: r`2.776 \cdot \frac{s}{\sqrt5} = 0.009` },
          { do: <>Multiply by the root of 5, and divide by 2.776.</>, math: r`s = \frac{0.009 \cdot 2.23607}{2.776} = \frac{0.020125}{2.776} \approx 0.00725` },
        ]}
        check={<>Forwards: <M>{r`2.776 \cdot \tfrac{0.00725}{2.236} = 0.0090`}</M>. If you want to combine this result with others, you need <M>{r`s`}</M> and <M>{r`n`}</M>. That’s why a report should always give them.</>}
      />
    ),
  },
  {
    id: "k-a5",
    band: 1,
    statement: (
      <>Five folds of 400 cases are scored by a model whose accuracy is about 0.85. If the only noise were which cases
        landed in each fold, what standard deviation would the fold scores have? What with ten folds of 200?</>
    ),
    answer: String.raw`0.0179;\ \ 0.0252`,
    verify: "0.0179, 0.0252",
    solution: (
      <Solve
        idea={<>A fold score is an accuracy on <M>{r`m`}</M> cases. If only the luck of the cases counts, its standard deviation is <M>{r`\sqrt{\tfrac{p(1 - p)}{m}}`}</M>. More folds mean fewer cases in each, so noisier scores.</>}
        steps={[
          { do: <>The accuracy on a fold is a share. With 400 cases, its standard error is</>, math: r`\sqrt{\frac{0.85 \cdot 0.15}{400}} = \sqrt{0.00031875} \approx 0.0179` },
          { do: <>With 200 cases in a fold it’s larger.</>, math: r`\sqrt{\frac{0.85 \cdot 0.15}{200}} = \sqrt{0.0006375} \approx 0.0252` },
        ]}
        check={<>Half the cases make the spread <M>{r`\sqrt2`}</M> times as large: <M>{r`0.017854 \cdot 1.4142 \approx 0.0252`}</M>. So scores that jump around by 2 points from fold to fold are quite normal, and they don’t mean that something is wrong.</>}
      />
    ),
  },

  // ---- band 2 · Combine ---------------------------------------------------------------
  {
    id: "k-b1",
    band: 2,
    statement: (
      <>Ten seeds of a model are all scored on one test set of 1,000 cases: mean 0.874, <M>{String.raw`s = 0.004`}</M>.
        (a) What is the half-width of the 95% t-interval (<M>{String.raw`t_9 = 2.262`}</M>)? (b) What is the test
        set&rsquo;s own standard error at 0.874? (c) Taking <M>s</M> as the seeds&rsquo; spread, combine the two noises
        into a 95% half-width for the model&rsquo;s average accuracy.</>
    ),
    answer: String.raw`0.00286;\ \ 0.0105;\ \ 0.0207`,
    verify: "0.00286, 0.0105, 0.0207",
    solution: (
      <Solve
        idea={<>Two different kinds of luck: which <strong>seed</strong> you got, and which <strong>test cases</strong> you got. The ten seeds average out the first. But all ten are scored on the same test set, so its luck is in every score and doesn’t average out. An interval from the ten scores sees only the first kind.</>}
        steps={[
          { do: <>(a) The t-interval only knows the spread between the ten seeds.</>, math: r`2.262 \cdot \frac{0.004}{\sqrt{10}} \approx 0.00286` },
          { do: <>(b) The luck of the test set.</>, math: r`\sqrt{\frac{0.874 \cdot 0.126}{1000}} \approx 0.0105` },
          { do: <>(c) Put both together: variances add. The seeds’ part is divided by 10, the test set’s isn’t.</>, math: r`\sqrt{0.010494^2 + \frac{0.004^2}{10}} \approx 0.01057, \qquad 1.96 \cdot 0.01057 \approx 0.0207` },
        ]}
        check={<>The honest half-width is seven times that of (a). Nearly all of it comes from the test set. So ten seeds have measured very precisely the part that hardly matters.</>}
      />
    ),
  },
  {
    id: "k-b2",
    band: 2,
    statement: (
      <>On your training set, the five fold scores have <M>{String.raw`s = 0.0235`}</M> and the ten fold scores{" "}
        <M>{String.raw`s = 0.0284`}</M>. Find the half-width of each 95% t-interval (<M>{String.raw`t_4 = 2.776`}</M>,{" "}
        <M>{String.raw`t_9 = 2.262`}</M>). Why is <M>s</M> larger with ten folds?</>
    ),
    answer: String.raw`0.0292;\ \ 0.0203`,
    verify: "0.0292, 0.0203",
    solution: (
      <Solve
        idea={<>Work out both half-widths. Then compare: with ten folds <M>{r`s`}</M> is larger, but the mean still uses the same 2,000 cases. Why is <M>{r`s`}</M> larger? Because each fold has only half as many cases, so each score is noisier.</>}
        steps={[
          { do: <>Five folds: the number from the table times the standard error.</>, math: r`2.776 \cdot \frac{0.0235}{\sqrt5} \approx 0.0292` },
          { do: <>Ten folds: more folds, a smaller number from the table, and a narrower interval.</>, math: r`2.262 \cdot \frac{0.0284}{\sqrt{10}} \approx 0.0203` },
          { do: <>The luck of the cases alone: 400 in a fold, or 200.</>, math: r`\sqrt{\frac{0.83 \cdot 0.17}{400}} \approx 0.0188, \qquad \sqrt{\frac{0.83 \cdot 0.17}{200}} \approx 0.0266` },
        ]}
        check={<>So a larger <M>{r`s`}</M> with ten folds is expected and isn’t bad news. The interval is still narrower, because <M>{r`\sqrt{10}`}</M> is larger than <M>{r`\sqrt5`}</M> and the multiplier is smaller. Don’t compare the <M>{r`s`}</M> of different fold numbers directly.</>}
      />
    ),
  },
  {
    id: "k-b3",
    band: 2,
    statement: (
      <>A model ships only if its accuracy is at least 0.81 with 95% confidence. Five independent test sets score 0.83,
        0.81, 0.84, 0.82 and 0.85. Find the mean, <M>s</M>, and the one-sided 95% lower bound (the one-sided 95% point of{" "}
        <M>{String.raw`t_4`}</M> is 2.132). Does it ship?</>
    ),
    answer: String.raw`0.83;\ \ s = 0.0158;\ \ 0.8149:\ \text{it ships}`,
    verify: "0.83, 0.0158, 0.8149",
    solution: (
      <Solve
        idea={<>The rule only cares about one side: is the accuracy <strong>at least</strong> 0.81? So use a one-sided bound: all 5% in the lower tail, with the multiplier 2.132 for 4 degrees of freedom. Ship if the bound is above 0.81.</>}
        steps={[
          { do: <>Add the five scores, and divide by 5.</>, math: r`\frac{0.83 + 0.81 + 0.84 + 0.82 + 0.85}{5} = 0.83` },
          { do: <>The deviations are 0, <M>{r`-0.02`}</M>, 0.01, <M>{r`-0.01`}</M>, 0.02.</>, math: r`s = \sqrt{\frac{0 + 0.0004 + 0.0001 + 0.0001 + 0.0004}{4}} = \sqrt{0.00025} \approx 0.0158` },
          { do: <>For a one-sided bound, take 2.132 from the table, and go down only.</>, math: r`0.83 - 2.132 \cdot \frac{0.015811}{\sqrt5} = 0.83 - 0.0151 \approx 0.8149` },
          { do: <>Compare the bound with the claim.</>, math: r`0.8149 \ge 0.81`, why: <>It ships.</> },
        ]}
        check={<>The two-sided interval, with 2.776, would start at <M>{r`0.83 - 0.0196 = 0.8104`}</M>. That’s just above the bar as well, but it’s stricter than the rule asks. Decide which one you use before you see the scores.</>}
      />
    ),
  },
  {
    id: "k-b4",
    band: 2,
    statement: (
      <>Over 2,000 training sets, the tree&rsquo;s five-fold 95% t-interval covered its truth 0.909 of the time.
        If the recipe really covered 95%, what standard error would a rate measured on 2,000 independent intervals have?
        How many standard errors from 0.95 is the measured rate?</>
    ),
    answer: String.raw`0.00487;\ \ -8.4`,
    verify: "0.00487, -8.4",
    solution: (
      <Solve
        idea={<>How often an interval covers is itself measured, with noise. Each of the 2,000 intervals covers or misses. So the measured rate is a proportion, and you know its standard error. Then see whether the gap to 0.95 is more than noise.</>}
        steps={[
          { do: <>The standard error if 95% were right.</>, math: r`\sqrt{\frac{0.95 \cdot 0.05}{2000}} \approx 0.00487` },
          { do: <>The gap, in standard errors.</>, math: r`\frac{0.909 - 0.95}{0.004873} \approx -8.4` },
        ]}
        check={<>A gap of 8 standard errors isn’t luck. So the recipe really covers less than it promises, because folds share training data. After only 100 intervals the standard error is 0.022, and then 91 or 98 covers would both be ordinary.</>}
      />
    ),
  },

  // ---- band 3 · Hard ------------------------------------------------------------------
  {
    id: "k-c1",
    band: 3,
    statement: (
      <>Seeds scored on one shared test set: score <M>{String.raw`j = \mu + c + e_j`}</M>, where <M>c</M>, the test
        set&rsquo;s luck, is the same for every seed and normal with sd <M>{String.raw`\tau = 0.015`}</M>, and the{" "}
        <M>{String.raw`e_j`}</M> are independent with sd <M>{String.raw`\sigma = 0.007`}</M>. Treat <M>s</M> as exactly{" "}
        <M>{String.raw`\sigma`}</M>. How often does the <M>n</M>-seed 95% t-interval contain <M>{String.raw`\mu`}</M> at{" "}
        <M>{String.raw`n = 5`}</M> (2.776) and <M>{String.raw`n = 10`}</M> (2.262)? What happens as <M>n</M> grows?</>
    ),
    hints: [
      <span key="h1">The interval is centred on x̄ = μ + c + ē. What is the standard deviation of x̄ − μ?</span>,
      <span key="h2">x̄ − μ is normal with sd √(τ² + σ²/n), and the half-width is t·σ/√n. The chance is 2Φ(half-width ÷ that sd) − 1.</span>,
    ],
    answer: String.raw`0.429;\ \ 0.259;\ \ \to 0`,
    verify: "0.429, 0.259",
    technique: "averaging more draws of one noise leaves an error they all share untouched",
    solution: (
      <Solve
        idea={<>The distance of the mean from the truth has two parts: the luck <M>{r`c`}</M> of the test set, which all seeds share, and the seeds’ own noise, which is divided by <M>{r`n`}</M>. The interval only knows the second. So compare its half-width with the true standard deviation.</>}
        steps={[
          { do: <><M>{r`n = 5`}</M>: the half-width of the interval.</>, math: r`2.776 \cdot \frac{0.007}{\sqrt5} \approx 0.00869` },
          { do: <>The true standard deviation of the mean.</>, math: r`\sqrt{0.015^2 + \frac{0.007^2}{5}} \approx 0.01532` },
          { do: <>So the interval reaches <M>{r`\tfrac{0.00869}{0.01532} \approx 0.567`}</M> true standard deviations.</>, math: r`2\Phi(0.567) - 1 \approx 0.429` },
          { do: <><M>{r`n = 10`}</M>: the same with 2.262.</>, math: r`\frac{0.005007}{0.015162} \approx 0.330, \qquad 2\Phi(0.330) - 1 \approx 0.259` },
          { do: <>As <M>{r`n`}</M> grows, the half-width goes to 0 while the shared part <M>{r`\tau`}</M> stays. So the coverage goes to 0.</> },
        ]}
        check={<>More seeds, <strong>less</strong> coverage. A hundred seeds give a very precise answer to the wrong question: how good is the model on this one test set? The page’s cell measured 0.419 and 0.318, in the same direction.</>}
      />
    ),
  },
  {
    id: "k-c2",
    band: 3,
    statement: (
      <>Fold scores share a standard deviation <M>{String.raw`\sigma`}</M> and every pair has correlation{" "}
        <M>{String.raw`\rho`}</M>. Show that <M>{String.raw`\operatorname{Var}\bar x = \sigma^2(1 + (k-1)\rho)/k`}</M> and{" "}
        <M>{String.raw`\mathbb E\, s^2 = \sigma^2(1 - \rho)`}</M>. Over 2,000 training sets the tree&rsquo;s fold means had{" "}
        <M>{String.raw`q = k\operatorname{Var}\bar x / \mathbb E\, s^2`}</M> equal to 1.269 at five folds and 1.501 at ten.
        Find <M>{String.raw`\rho`}</M> for each.</>
    ),
    hints: [
      <span key="h1">Var Σx = kσ² + k(k − 1)ρσ². For s², use E Σ(x − x̄)² = E Σx² − k E x̄², with means subtracted.</span>,
      <span key="h2">q = (1 + (k − 1)ρ)/(1 − ρ). Solve for ρ: ρ = (q − 1)/(q + k − 1).</span>,
    ],
    answer: String.raw`\rho = 0.051\ \text{and}\ 0.048`,
    verify: "0.051, 0.048",
    technique: "correlation between scores shows up as the ratio of the mean's variance to s²/k",
    solution: (
      <Solve
        idea={<>Write both variances with the correlation in them. The variance of the mean goes <strong>up</strong> with <M>{r`\rho`}</M>, because the scores move together. The average of <M>{r`s^2`}</M> goes <strong>down</strong>, for the same reason: scores that move together look alike. Their ratio <M>{r`q`}</M> therefore tells you <M>{r`\rho`}</M>.</>}
        steps={[
          { do: <>The variance of the mean: <M>{r`k`}</M> variances and <M>{r`k(k - 1)`}</M> covariances, divided by <M>{r`k^2`}</M>.</>, math: r`\operatorname{Var}\bar x = \frac{\sigma^2(1 + (k - 1)\rho)}{k}` },
          { do: <>The sum of the squared deviations averages <M>{r`k\sigma^2 - k\operatorname{Var}\bar x`}</M>.</>, math: r`k\sigma^2 - \sigma^2(1 + (k - 1)\rho) = (k - 1)\sigma^2(1 - \rho) \quad\Rightarrow\quad E[s^2] = \sigma^2(1 - \rho)` },
          { do: <>So <M>{r`q = \tfrac{1 + (k - 1)\rho}{1 - \rho}`}</M>. Solve for <M>{r`\rho`}</M>.</>, math: r`q - q\rho = 1 + (k - 1)\rho \quad\Rightarrow\quad \rho = \frac{q - 1}{q + k - 1}` },
          { do: <>Put in <M>{r`k = 5`}</M>, and then <M>{r`k = 10`}</M>.</>, math: r`\frac{0.269}{5.269} \approx 0.051, \qquad \frac{0.501}{10.501} \approx 0.048` },
        ]}
        check={<>With independent folds <M>{r`q`}</M> would be 1 and <M>{r`\rho`}</M> would be 0. A correlation of 0.05 looks harmless, but it counts twice: it raises the true variance and lowers the estimated one.</>}
      />
    ),
  },
  {
    id: "k-c3",
    band: 3,
    statement: (
      <>Five forests are each scored on their own test set: score <M>{String.raw`j = a_j + e_j`}</M>, where{" "}
        <M>{String.raw`a_j`}</M> is forest <M>j</M>&rsquo;s true accuracy (spread <M>{String.raw`\sigma = 0.0055`}</M>{" "}
        across seeds) and <M>{String.raw`e_j`}</M> its test set&rsquo;s luck (sd <M>{String.raw`\tau = 0.015`}</M>), all
        independent and normal. The interval targets <M>{String.raw`\bar a`}</M>, the five forests&rsquo; average true
        accuracy. Show that <M>{String.raw`(\bar x - \bar a)/(s/\sqrt5) = rT`}</M> with <M>{String.raw`T \sim t_4`}</M> and{" "}
        <M>{String.raw`r = \tau/\sqrt{\tau^2 + \sigma^2}`}</M>, and find <M>r</M> and the coverage of the 95% t-interval.</>
    ),
    hints: [
      <span key="h1">x̄ − ā is the mean of the eᵢ alone, while s is the spread of aᵢ + eᵢ.</span>,
      <span key="h2">The deviations of aᵢ + eᵢ from their mean are independent of ē. So x̄ − ā = ē and s² (n − 1)/(τ² + σ²) ~ χ²₄ independently, and the interval covers when |T| ≤ 2.776/r.</span>,
    ],
    answer: String.raw`r = 0.9389;\ \ 0.9583`,
    verify: "0.9389, 0.9583",
    technique: "an interval is too wide when s carries noise that the target does not",
    solution: (
      <Solve
        idea={<>Each score has two parts: the forest’s own true accuracy <M>{r`a_j`}</M> and the luck <M>{r`e_j`}</M> of its test set. The interval aims at the average of these five forests. So only the luck counts as error, but <M>{r`s`}</M> measures <strong>both</strong> spreads. That makes the interval a bit too wide.</>}
        steps={[
          { do: <>The error of the mean is <M>{r`\bar e`}</M>, with the variance <M>{r`\tfrac{\tau^2}{5}`}</M>. The deviations of the scores are uncorrelated with it, since the covariance is <M>{r`\tfrac{\tau^2}{5} - \tfrac{\tau^2}{5} = 0`}</M>. For normals that means independent.</> },
          { do: <><M>{r`s`}</M> estimates <M>{r`\sqrt{\tau^2 + \sigma^2}`}</M>, while the error only has <M>{r`\tau`}</M>. So the ratio is a <M>{r`t`}</M> variable times</>, math: r`r = \frac{\tau}{\sqrt{\tau^2 + \sigma^2}} = \frac{0.015}{\sqrt{0.015^2 + 0.0055^2}} = \frac{0.015}{0.015976} \approx 0.9389` },
          { do: <>The interval covers when <M>{r`r|T| \le 2.776`}</M>.</>, math: r`|T| \le \frac{2.776}{0.9389} \approx 2.957` },
          { do: <>For <M>{r`t`}</M> with 4 degrees of freedom that has the chance</>, math: r`0.9583` },
        ]}
        check={<>A little more than 95%, because the interval is a little too wide. The page’s cell measured 0.954. If you aim at the average over <strong>all</strong> seeds instead of these five, it’s exactly 95%.</>}
      />
    ),
  },
  {
    id: "k-c4",
    band: 3,
    statement: (
      <>You repeat five-fold cross-validation ten times on the same 2,000 cases, reshuffling the folds each time, and get
        50 scores with <M>{String.raw`s = 0.022`}</M>. (a) Find the half-width of the naive 95% t-interval
        (<M>{String.raw`t_{49} = 2.010`}</M>). (b) For a stable model whose prediction on each case hardly depends on the
        folds, every repetition gives the same mean. What 95% half-width do the 2,000 cases themselves allow at an
        accuracy of 0.84?</>
    ),
    hints: [
      <span key="h1">(a) is the usual formula with n = 50.</span>,
      <span key="h2">If every repetition gives the same mean, the 50 scores average to the accuracy on the 2,000 cases, scored once each. Its standard error is √(p(1 − p)/2000).</span>,
    ],
    answer: String.raw`0.00625;\ \ 0.0161`,
    verify: "0.00625, 0.0161",
    technique: "re-using the same cases adds no information",
    solution: (
      <Solve
        idea={<>Repeating cross-validation on the same cases gives many scores, but no new cases. The naive interval divides by <M>{r`\sqrt{50}`}</M> as if there were 50 independent scores. The real limit is set by the 2,000 cases, and no repetition changes that.</>}
        steps={[
          { do: <>(a) The naive way treats the 50 scores as independent.</>, math: r`2.010 \cdot \frac{0.022}{\sqrt{50}} \approx 0.00625` },
          { do: <>(b) What 2,000 cases allow at 0.84.</>, math: r`\sqrt{\frac{0.84 \cdot 0.16}{2000}} \approx 0.0082` },
          { do: <>For 95%, take 1.96 of those.</>, math: r`1.96 \cdot 0.008198 \approx 0.0161` },
        ]}
        check={<>The naive interval is <M>{r`\tfrac{0.0161}{0.00625} \approx 2.6`}</M> times too narrow. With a hundred repetitions it would be even narrower, and (b) wouldn’t move at all. Averaging the same cases again and again adds no information.</>}
      />
    ),
  },
];
