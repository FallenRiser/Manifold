import { M, MathBlock } from "@/components/Math";
import type { Problem } from "@/components/Practice";

// Practice set for statistical-inference/intervals-when-sigma-is-unknown, to the standard in
// docs/math-pedagogy-plan.md §5. Every `verify` field is parsed out of this file by scripts/math_check.py,
// which recomputes the answer from the statement and fails on a mismatch.
//
// Conventions, as the page states them: the t-interval is x̄ ± t·s/√n, with s the n − 1 standard deviation
// and t the 97.5% point of Student's t on n − 1 degrees of freedom (2.776 for 5 scores, 2.262 for 10);
// problems give the multipliers they need, taken from the table on the Student's t page.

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
      <>
        <p>The deviations from 0.835 are −0.025, 0.005, −0.005 and 0.025:</p>
        <MathBlock>{String.raw`\begin{gathered} s^2 = \frac{0.000625 + 0.000025 + 0.000025 + 0.000625}{3} = 0.000433, \qquad s = 0.0208, \\ 0.835 \pm 3.182 \times \frac{0.0208}{\sqrt4} = 0.835 \pm 0.0331 = 0.8019\ \text{to}\ 0.8681. \end{gathered}`}</MathBlock>
        <p>
          <strong>Check:</strong> with 1.96 in place of 3.182 the half-width would be 0.0204. Four scores need 62% more
          room than the normal gives them. Because each forest had its own test set, <M>s</M> already contains the
          test-set noise, which is what lets the interval cover.
        </p>
      </>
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
      <>
        <MathBlock>{String.raw`\frac{4.303}{\sqrt3} = 2.484, \qquad \frac{2.776}{\sqrt5} = 1.241, \qquad \frac{2.262}{\sqrt{10}} = 0.715.`}</MathBlock>
        <p>
          <strong>Check:</strong> from three scores to ten, the interval narrows 3.5 times at the same <M>s</M>. The square
          root accounts for <M>{String.raw`\sqrt{10/3} = 1.83`}</M> of that and the smaller multiplier for 1.90. With few
          scores, each extra one buys more than the <M>{String.raw`\sqrt n`}</M> law alone suggests.
        </p>
      </>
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
      <>
        <MathBlock>{String.raw`\begin{gathered} \text{SE} = \frac{0.031}{\sqrt{10}} = 0.00980, \\ 0.852 \pm 2.262 \times 0.00980 = 0.852 \pm 0.0222 = 0.8298\ \text{to}\ 0.8742. \end{gathered}`}</MathBlock>
        <p>
          <strong>Check:</strong> the common report &ldquo;0.852 ± 0.031&rdquo; quotes the spread of single folds. The
          mean&rsquo;s uncertainty is the standard error, <M>{String.raw`\sqrt{10}`}</M> times smaller, and the interval
          multiplies that by 2.262.
        </p>
      </>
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
      <>
        <p>The half-width is <M>{String.raw`2.776\, s/\sqrt5`}</M>, so</p>
        <MathBlock>{String.raw`s = \frac{0.009\sqrt5}{2.776} = \frac{0.02012}{2.776} = 0.00725.`}</MathBlock>
        <p>
          <strong>Check:</strong> <M>{String.raw`2.776 \times 0.00725/2.236 = 0.0090`}</M>. A reader who wants to combine
          this result with others needs <M>s</M> and <M>n</M>, which is why a report should give them rather than only the
          interval.
        </p>
      </>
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
      <>
        <p>Each fold score is an accuracy on <M>m</M> cases, with standard deviation <M>{String.raw`\sqrt{p(1-p)/m}`}</M>:</p>
        <MathBlock>{String.raw`\sqrt{\frac{0.85 \times 0.15}{400}} = 0.0179, \qquad \sqrt{\frac{0.85 \times 0.15}{200}} = 0.0252.`}</MathBlock>
        <p>
          <strong>Check:</strong> your training set&rsquo;s five fold scores had <M>{String.raw`s = 0.0235`}</M> at an
          accuracy of 0.83, where this formula gives 0.0188. The rest is the fold models differing from one another, and
          the luck of an <M>s</M> on four degrees of freedom, which is large.
        </p>
      </>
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
      <>
        <MathBlock>{String.raw`\begin{gathered} \text{(a)}\ \ 2.262 \times \frac{0.004}{\sqrt{10}} = 0.00286, \qquad \text{(b)}\ \ \sqrt{\frac{0.874 \times 0.126}{1000}} = 0.0105, \\ \text{(c)}\ \ 1.96\sqrt{0.0105^2 + \frac{0.004^2}{10}} = 1.96 \times 0.01057 = 0.0207. \end{gathered}`}</MathBlock>
        <p>
          The test set&rsquo;s luck is shared by all ten seeds, so it enters once and does not shrink with more seeds; the
          seeds&rsquo; own noise averages over ten.
        </p>
        <p>
          <strong>Check:</strong> the honest half-width is seven times the t-interval&rsquo;s, and nearly all of it is the
          test set. Ten seeds measured the one noise that hardly mattered.
        </p>
      </>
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
      <>
        <MathBlock>{String.raw`2.776 \times \frac{0.0235}{\sqrt5} = 0.0292, \qquad 2.262 \times \frac{0.0284}{\sqrt{10}} = 0.0203.`}</MathBlock>
        <p>
          Ten folds hold 200 cases each instead of 400, so each fold score is noisier: at 0.83 the binomial spread is
          0.0266 on 200 cases and 0.0188 on 400.
        </p>
        <p>
          <strong>Check:</strong> the ten-fold interval is narrower despite its larger <M>s</M>. The mean still averages
          the same 2,000 cases, and the smaller multiplier helps too. Both intervals contain the truth, 0.84293.
        </p>
      </>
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
      <>
        <MathBlock>{String.raw`\begin{gathered} s = \sqrt{\frac{0 + 0.0004 + 0.0001 + 0.0001 + 0.0004}{4}} = 0.0158, \\ 0.83 - 2.132 \times \frac{0.0158}{\sqrt5} = 0.83 - 0.0151 = 0.8149 \ge 0.81. \end{gathered}`}</MathBlock>
        <p>
          <strong>Check:</strong> the two-sided 95% interval would have used 2.776 and given 0.8104, which also clears
          the bar but is stricter than the rule asks. With 1.96 the bound would be 0.8161, too generous on five
          scores.
        </p>
      </>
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
      <>
        <p>Each interval covers or misses, independently, so the count of covers is binomial:</p>
        <MathBlock>{String.raw`\sqrt{\frac{0.95 \times 0.05}{2000}} = 0.00487, \qquad \frac{0.909 - 0.95}{0.00487} = -8.4.`}</MathBlock>
        <p>
          <strong>Check:</strong> a gap that size is not luck. The same yardstick reads the lab: after a single hundred
          intervals the standard error is 0.022, so 91 or 98 covers out of 100 are both ordinary.
        </p>
      </>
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
      <>
        <MathBlock>{String.raw`\begin{gathered} n = 5{:}\ \ \frac{2.776 \times 0.007/\sqrt5}{\sqrt{0.015^2 + 0.007^2/5}} = \frac{0.00869}{0.01532} = 0.567, \qquad 2\Phi(0.567) - 1 = 0.429, \\ n = 10{:}\ \ \frac{2.262 \times 0.007/\sqrt{10}}{\sqrt{0.015^2 + 0.007^2/10}} = \frac{0.00501}{0.01516} = 0.330, \qquad 2\Phi(0.330) - 1 = 0.259. \end{gathered}`}</MathBlock>
        <p>
          As <M>n</M> grows the half-width shrinks like <M>{String.raw`1/\sqrt n`}</M> while the shared error keeps its sd{" "}
          <M>{String.raw`\tau`}</M>, so the coverage falls to 0. A hundred seeds give a very precise estimate of the wrong
          thing: the accuracy on this test set.
        </p>
        <p>
          <strong>Check:</strong> the seeds cell measured 0.419 and 0.318 for the world&rsquo;s forests, whose
          spreads differ between the five-seed and ten-seed groups. The direction is the same: more seeds, less coverage.
        </p>
      </>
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
      <>
        <MathBlock>{String.raw`\begin{gathered} \operatorname{Var}\bar x = \frac{1}{k^2}\big(k\sigma^2 + k(k-1)\rho\sigma^2\big) = \frac{\sigma^2(1 + (k-1)\rho)}{k}, \\ \mathbb E\sum (x_j - \bar x)^2 = k\sigma^2 - k\operatorname{Var}\bar x = \sigma^2(k-1)(1-\rho), \qquad \mathbb E\, s^2 = \sigma^2(1-\rho). \end{gathered}`}</MathBlock>
        <p>So <M>{String.raw`q = (1 + (k-1)\rho)/(1-\rho)`}</M>, which solves to <M>{String.raw`\rho = (q-1)/(q+k-1)`}</M>:</p>
        <MathBlock>{String.raw`\rho_5 = \frac{1.269 - 1}{1.269 + 4} = 0.051, \qquad \rho_{10} = \frac{1.501 - 1}{1.501 + 9} = 0.048.`}</MathBlock>
        <p>
          <strong>Check:</strong> a correlation under 0.1 looks harmless, but it enters twice, raising the mean&rsquo;s
          variance and lowering <M>s</M>. For logistic regression the same calculation gives 0.020: its fold models
          barely differ, so the folds behave as independent.
        </p>
      </>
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
      <>
        <p>
          The scores are normal with variance <M>{String.raw`\tau^2 + \sigma^2`}</M>, and <M>{String.raw`\bar x - \bar a = \bar e`}</M>{" "}
          has variance <M>{String.raw`\tau^2/5`}</M>. Each deviation <M>{String.raw`a_j + e_j - \bar x`}</M> is
          uncorrelated with <M>{String.raw`\bar e`}</M> (the covariance is <M>{String.raw`\tau^2/5 - \tau^2/5 = 0`}</M>), so
          for normals they are independent, and
        </p>
        <MathBlock>{String.raw`\begin{gathered} \frac{\bar x - \bar a}{s/\sqrt5} = \frac{\tau}{\sqrt{\tau^2 + \sigma^2}} \cdot \frac{\bar e/(\tau/\sqrt5)}{s/\sqrt{\tau^2 + \sigma^2}} = r\,T, \qquad r = \frac{0.015}{\sqrt{0.015^2 + 0.0055^2}} = 0.9389, \\ P\!\left(|T| \le \frac{2.776}{0.9389}\right) = P(|T| \le 2.957) = 0.9583. \end{gathered}`}</MathBlock>
        <p>
          <strong>Check:</strong> the seeds cell measured 0.954 for five forests with their own test sets. Here{" "}
          <M>s</M> also measures how the forests differ, which the target averages away, so the interval is slightly
          wider than it needs to be. Aimed at the forest recipe&rsquo;s average over all seeds, it would be exact.
        </p>
      </>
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
      <>
        <MathBlock>{String.raw`\text{(a)}\ \ 2.010 \times \frac{0.022}{\sqrt{50}} = 0.00625, \qquad \text{(b)}\ \ 1.96\sqrt{\frac{0.84 \times 0.16}{2000}} = 1.96 \times 0.0082 = 0.0161.`}</MathBlock>
        <p>
          The naive interval is 2.6 times too narrow, and a hundred repetitions would make it narrower still, while (b)
          does not move: repetition re-averages the same 2,000 cases, and no amount of re-averaging adds a case.
        </p>
        <p>
          <strong>Check:</strong> across 2,000 training sets, the logistic regression&rsquo;s five-fold mean missed its
          truth with sd 0.0084, close to the 0.0082 that 2,000 cases allow. The page on comparing across folds builds intervals that
          respect this.
        </p>
      </>
    ),
  },
];
