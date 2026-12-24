import { M, MathBlock } from "@/components/Math";
import type { Problem } from "@/components/Practice";

// Practice set for statistical-inference/which-test, to the standard in docs/math-pedagogy-plan.md §5.
// Every `verify` field is parsed out of this file by scripts/math_check.py, which recomputes the answer from the
// statement and fails on a mismatch.
//
// These problems are mixed on purpose: no statement names its method, because choosing it is what the page teaches.
//
// Conventions, as the page states them: tests are two-sided at 0.05 unless a problem says otherwise; z = 1.96 for 95%
// and 0.8416 for 80% power; 95% points: t on 9 df 2.262, on 24 df 2.064; chi-squared on 1 df 3.841, on 2 df 5.991.

export const VERDICT_PROBLEMS: Problem[] = [
  // ---- band 1 · Apply -----------------------------------------------------------------
  {
    id: "v-a1",
    band: 1,
    statement: (
      <>A classifier gets 186 of 200 independent test cases right. Give a 95% interval for its accuracy that behaves
        well this close to 1.</>
    ),
    answer: String.raw`0.8859 \text{ to } 0.9578`,
    verify: "0.8859, 0.9578",
    solution: (
      <>
        <p>
          One rate, one model, near the edge: Wilson&rsquo;s interval, with <M>{String.raw`\hat p = 0.93`}</M> and{" "}
          <M>{String.raw`z^2 = 3.8416`}</M>.
        </p>
        <MathBlock>{String.raw`\begin{gathered} \text{centre } \frac{0.93 + 3.8416/400}{1 + 3.8416/200} = \frac{0.939604}{1.019208} = 0.9219, \\ \text{half-width } \frac{1.96\sqrt{0.93 \times 0.07/200 + 3.8416/160000}}{1.019208} = 0.0360. \end{gathered}`}</MathBlock>
        <p>
          <strong>Check:</strong> the plug-in interval is 0.8946 to 0.9654, centred on 0.93. Wilson&rsquo;s centre is pulled
          towards one half, so it reaches further down and less far up, as it should next to an edge.
        </p>
      </>
    ),
    technique: "one rate → Wilson",
  },
  {
    id: "v-a2",
    band: 1,
    statement: (
      <>Two classifiers are run on the same 800 cases. On 9 of them only the old one is right, on 21 only the new one.
        Compute the test statistic, without a continuity correction, and its p-value.</>
    ),
    answer: String.raw`4.8;\ \ p = 0.0285`,
    verify: "4.8, 0.0285",
    solution: (
      <>
        <p>Same cases, right or wrong: McNemar&rsquo;s test, and only the 30 disagreements count.</p>
        <MathBlock>{String.raw`X^2 = \frac{(21 - 9)^2}{21 + 9} = \frac{144}{30} = 4.8, \qquad P(\chi^2_1 \ge 4.8) = 2\Phi(-\sqrt{4.8}) = 0.0285.`}</MathBlock>
        <p>
          The number 800 was not needed for the test. It is needed for the size of the lead,{" "}
          <M>{String.raw`12/800 = 1.5`}</M> points.
        </p>
        <p>
          <strong>Check:</strong> <M>{String.raw`\sqrt{4.8} = 2.19`}</M>, a little beyond 1.96, so p is a little under 0.05.
        </p>
      </>
    ),
    technique: "same cases, right or wrong → McNemar",
  },
  {
    id: "v-a3",
    band: 1,
    statement: (
      <>Visitors are sent at random to an old or a new version of a model, 1,000 to each. The old one answers 870 of
        its visitors correctly, the new one 895 of its own. Compute the z statistic and the p-value.</>
    ),
    answer: String.raw`1.736;\ \ p = 0.0826`,
    verify: "1.736, 0.0826",
    solution: (
      <>
        <p>Different cases for each version, and a rate: the two-proportion z-test, with the pooled rate 0.8825.</p>
        <MathBlock>{String.raw`z = \frac{0.895 - 0.870}{\sqrt{0.8825 \times 0.1175 \times \tfrac{2}{1000}}} = \frac{0.025}{0.0144} = 1.736, \qquad p = 0.0826.`}</MathBlock>
        <p>
          <strong>Check:</strong> the pairs cannot be used here because there are none: no visitor saw both versions.
        </p>
      </>
    ),
    technique: "separate cases, a rate → two-proportion z",
  },
  {
    id: "v-a4",
    band: 1,
    statement: (
      <>Two models score the same 900 cases. Subtracting their log-losses case by case gives a mean of 0.012 and a
        standard deviation of 0.18. Compute the test statistic and the 95% interval for the gap (use 1.96).</>
    ),
    answer: String.raw`2;\ \ 0.00024 \text{ to } 0.02376`,
    verify: "2, 0.00024, 0.02376",
    solution: (
      <>
        <p>Same cases, a number per case: the paired t-test on the 900 differences.</p>
        <MathBlock>{String.raw`\text{SE} = \frac{0.18}{\sqrt{900}} = 0.006, \quad t = \frac{0.012}{0.006} = 2, \quad 0.012 \pm 1.96 \times 0.006 = 0.012 \pm 0.01176.`}</MathBlock>
        <p>
          <strong>Check:</strong> a statistic just above 1.96 must go with an interval that just misses 0, and it does.
        </p>
      </>
    ),
    technique: "same cases, a number per case → paired t",
  },
  {
    id: "v-a5",
    band: 1,
    statement: (
      <>A model makes 30, 20 and 40 errors on 200 cases from each of three devices. Compute the statistic that asks
        whether the error rate depends on the device, and its p-value. (On 2 degrees of freedom the chi-squared tail is{" "}
        <M>{String.raw`e^{-x/2}`}</M>.)</>
    ),
    answer: String.raw`7.843;\ \ p = 0.0198`,
    verify: "7.843, 0.0198",
    solution: (
      <>
        <p>
          One question about a table of counts: Pearson&rsquo;s chi-squared test. If the device does not matter, each
          expects 30 errors and 170 right answers.
        </p>
        <MathBlock>{String.raw`\begin{gathered} X^2 = \frac{0 + 100 + 100}{30} + \frac{0 + 100 + 100}{170} = 6.667 + 1.176 = 7.843, \\ (3 - 1)(2 - 1) = 2 \text{ df}, \qquad p = e^{-3.9216} = 0.0198. \end{gathered}`}</MathBlock>
        <p>
          <strong>Check:</strong> 7.843 is above the 95% point, 5.991. It says some device differs, not which.
        </p>
      </>
    ),
    technique: "a table of counts → chi-squared",
  },

  // ---- band 2 · Combine ---------------------------------------------------------------
  {
    id: "v-b1",
    band: 2,
    statement: (
      <>Two models score 0.86 and 0.88 on the same 2,000 cases and disagree on 200 of them. Compute the right z
        statistic, and the one an analyst gets by treating the two scores as coming from separate cases.</>
    ),
    answer: String.raw`2.828;\ \ 1.881`,
    verify: "2.828, 1.881",
    solution: (
      <>
        <p>
          The lead is <M>{String.raw`0.02 \times 2000 = 40`}</M> cases, so the 200 disagreements split 80 to 120. McNemar&rsquo;s{" "}
          <M>z</M> is
        </p>
        <MathBlock>{String.raw`z = \frac{120 - 80}{\sqrt{200}} = 2.828, \qquad z_{\text{separate}} = \frac{0.02}{\sqrt{0.87 \times 0.13 \times 2/2000}} = \frac{0.02}{0.010635} = 1.881.`}</MathBlock>
        <p>
          The same data are decisive one way and inconclusive the other. The unpaired formula adds up the noise of both
          scores, most of which the two models share.
        </p>
        <p>
          <strong>Check:</strong> the variances per case are 0.10 (the disagreement rate) against{" "}
          <M>{String.raw`2 \times 0.1131 = 0.2262`}</M>, and <M>{String.raw`\sqrt{2.262} = 1.504 = 2.828/1.881`}</M>.
        </p>
      </>
    ),
    technique: "the lead and the disagreements are enough to rebuild the paired test",
  },
  {
    id: "v-b2",
    band: 2,
    statement: (
      <>One run of 10-fold cross-validation gives ten leads of recipe B over recipe A, with mean 1.2 points and standard
        deviation 1.6. Compute the plain paired t and the t with the resampling correction. The 95% point of t on 9
        degrees of freedom is 2.262: which of the two clears it?</>
    ),
    answer: String.raw`2.372;\ \ 1.632`,
    verify: "2.372, 1.632",
    solution: (
      <>
        <MathBlock>{String.raw`\begin{gathered} t = \frac{1.2}{1.6/\sqrt{10}} = \frac{1.2}{0.50596} = 2.372, \\ t_{\text{corr}} = \frac{1.2}{1.6\sqrt{1/10 + 1/9}} = \frac{1.2}{0.73515} = 1.632. \end{gathered}`}</MathBlock>
        <p>
          Only the plain one clears 2.262. The extra <M>{String.raw`1/9 = n_{\text{test}}/n_{\text{train}}`}</M> stands for
          the training rows that the ten fits share.
        </p>
        <p>
          <strong>Check:</strong> the ratio of the two is <M>{String.raw`\sqrt{1 + 10/9} = 1.453`}</M>, whatever the data.
        </p>
      </>
    ),
    technique: "only training rows → the corrected resampled t",
  },
  {
    id: "v-b3",
    band: 2,
    statement: (
      <>A comparison is reported on three metrics in each of five customer groups. The best of the fifteen results has
        p = 0.004. What is its p-value after correcting for all fifteen, and what would the smallest p have needed to be to
        reach 0.05?</>
    ),
    answer: String.raw`0.06;\ \ 0.00333`,
    verify: "0.06, 0.00333",
    solution: (
      <>
        <MathBlock>{String.raw`15 \times 0.004 = 0.06, \qquad 0.05/15 = 0.00333.`}</MathBlock>
        <p>
          Bonferroni needs no assumption about how the metrics and groups depend on each other. Holm would not help: its
          first step is Bonferroni&rsquo;s.
        </p>
        <p>
          <strong>Check:</strong> had the metric been fixed in advance there would be five results, and{" "}
          <M>{String.raw`5 \times 0.004 = 0.02`}</M> would pass.
        </p>
      </>
    ),
    technique: "many results, one reported → correct for all of them",
  },
  {
    id: "v-b4",
    band: 2,
    statement: (
      <>You expect an accuracy near 0.92 and want its 95% interval to be about ±1 point. How many test cases? The same
        cases will also compare the model with an old one that you expect to disagree with it on 6% of them. How many
        cases put ±1 point on the lead (treat the lead as near 0)?</>
    ),
    answer: String.raw`2{,}828;\ \ 2{,}305`,
    verify: "2828, 2305",
    solution: (
      <>
        <MathBlock>{String.raw`\begin{gathered} n \ge \frac{1.96^2 \times 0.92 \times 0.08}{0.01^2} = 2{,}827.4, \\ n \ge \frac{1.96^2 \times 0.06}{0.01^2} = 2{,}304.96. \end{gathered}`}</MathBlock>
        <p>
          A lead is a mean of values <M>{String.raw`-1, 0, +1`}</M>, whose variance is the disagreement rate when the lead is
          near 0.
        </p>
        <p>
          <strong>Check:</strong> the lead needs fewer cases than the score because 0.06 is below{" "}
          <M>{String.raw`0.92 \times 0.08 = 0.0736`}</M>. The gap between two similar models can be known better than either
          model&rsquo;s own score.
        </p>
      </>
    ),
    technique: "size = z² × variance per case ÷ width²",
  },

  // ---- band 3 · Outsmart --------------------------------------------------------------
  {
    id: "v-c1",
    band: 3,
    statement: (
      <>On a 2 × 2 table of right and wrong answers from two separate groups, a colleague reports a chi-squared statistic of
        5.29 with no correction. What would the two-proportion z-test have given, in absolute value? And what would the
        chi-squared statistic be if every count in the table were four times larger?</>
    ),
    hints: [
      <span key="h1">You do not need the table.</span>,
      <span key="h2">On one degree of freedom the two tests are one test. Then ask how <M>z</M> grows with{" "}
        <M>n</M>.</span>,
    ],
    answer: String.raw`2.3;\ \ 21.16`,
    verify: "2.3, 21.16",
    solution: (
      <>
        <MathBlock>{String.raw`|z| = \sqrt{5.29} = 2.3, \qquad X^2 \to 4 \times 5.29 = 21.16.`}</MathBlock>
        <p>
          <M>{String.raw`X^2 = z^2`}</M> on a 2 × 2 table. With the same rates and four times the cases the standard error
          halves, so <M>z</M> doubles and its square is multiplied by 4. Every chi-squared statistic for a fixed pattern
          of proportions grows in proportion to <M>n</M>.
        </p>
        <p>
          <strong>Check:</strong> directly, each term <M>{String.raw`(O - E)^2/E`}</M> scales as{" "}
          <M>{String.raw`4^2/4 = 4`}</M>.
        </p>
      </>
    ),
    technique: "a chi-squared on one degree of freedom is a squared z",
  },
  {
    id: "v-c2",
    band: 3,
    statement: (
      <>A report gives a lead of 1.2 points on 400 shared cases with a 95% interval of 0.2 to 2.2, and no test. What are
        its z statistic and p-value? With the same lead and the same spread per case, on how few cases would the interval
        still exclude 0?</>
    ),
    hints: [
      <span key="h1">The interval already contains the standard error.</span>,
      <span key="h2"><M>{String.raw`z = 1.96 \times \text{lead}/\text{half-width}`}</M>, and the half-width goes like{" "}
        <M>{String.raw`1/\sqrt n`}</M>.</span>,
    ],
    answer: String.raw`2.352;\ \ p = 0.0187;\ \ 278`,
    verify: "2.352, 0.0187, 278",
    solution: (
      <>
        <MathBlock>{String.raw`\begin{gathered} z = 1.96 \times \frac{1.2}{1.0} = 2.352, \qquad p = 2\Phi(-2.352) = 0.0187, \\ 1.0\sqrt{\frac{400}{n}} < 1.2 \iff n > \frac{400}{1.44} = 277.8. \end{gathered}`}</MathBlock>
        <p>
          No standard error, disagreement count or accuracy was needed. An interval and its test carry the same
          information, so a report that gives the interval has given the test as well. The reverse fails: p = 0.0187
          alone does not say how big the lead is.
        </p>
        <p>
          <strong>Check:</strong> at 278 cases the half-width is <M>{String.raw`\sqrt{400/278} = 1.1995`}</M>, just under 1.2.
        </p>
      </>
    ),
    technique: "read the test off the interval",
  },
  {
    id: "v-c3",
    band: 3,
    statement: (
      <>One of <M>m</M> candidates is truly better than the shipped model, by an amount that gives a z statistic of 3
        on average on all your labelled cases. Assume it is always the candidate chosen. Plan A chooses on half the cases
        and tests once, at 0.05, on the other half. Plan B uses all the cases for both and corrects for{" "}
        <M>{String.raw`m = 20`}</M>, so it needs <M>{String.raw`z > 3.023`}</M>. What is the power of each, ignoring the far
        tail? Up to how many candidates does plan B have at least the power of plan A? (The two-sided tail beyond 2.839 is
        0.00453.)</>
    ),
    hints: [
      <span key="h1">Half the cases divide the average z by <M>{String.raw`\sqrt2`}</M>.</span>,
      <span key="h2">The plans tie when both cut-offs sit equally far from their average z. That fixes plan B&rsquo;s
        cut-off, and the cut-off fixes <M>m</M>.</span>,
    ],
    answer: String.raw`0.564;\ \ 0.491;\ \ 11`,
    verify: "0.564, 0.491, 11",
    solution: (
      <>
        <MathBlock>{String.raw`\begin{gathered} \text{A: } P\big(Z > 1.96 - 3/\sqrt2\big) = \Phi(0.161) = 0.564, \\ \text{B: } P(Z > 3.023 - 3) = \Phi(-0.023) = 0.491. \end{gathered}`}</MathBlock>
        <p>
          They tie when plan B&rsquo;s cut-off is <M>{String.raw`3 - 0.161 = 2.839`}</M>, and{" "}
          <M>{String.raw`0.05/m \ge 0.00453`}</M> gives <M>{String.raw`m \le 11.04`}</M>: up to 11 candidates.
        </p>
        <p>
          Splitting costs a fixed factor of <M>{String.raw`\sqrt2`}</M> in z; correcting costs a cut-off that creeps up with{" "}
          <M>m</M>. With a few candidates it is cheaper to correct, with many to split. In the page&rsquo;s projects all
          twenty candidates were better than the 10-tree forest, so whichever scored highest would do, and that moves the
          balance towards correcting.
        </p>
        <p>
          <strong>Check:</strong> at <M>{String.raw`m = 1`}</M> plan B is an ordinary test on all the cases, with power{" "}
          <M>{String.raw`\Phi(1.04) = 0.851`}</M>, far ahead.
        </p>
      </>
    ),
    technique: "compare plans by how far each cut-off sits from its average z",
  },
  {
    id: "v-c4",
    band: 3,
    statement: (
      <>Ten seeds of one recipe are scored on the same 500 test cases. They average 0.908 with a standard deviation of
        0.006, and the report says 0.908 ± 0.0019, one standard error. Reproduce that number, then give the standard error
        that the 500 cases alone put on any one of these scores.</>
    ),
    hints: [
      <span key="h1">Ask what was drawn again ten times, and what was drawn once.</span>,
      <span key="h2">The test set is one draw of 500 cases. More seeds do not draw it again.</span>,
    ],
    answer: String.raw`0.0019;\ \ 0.0129`,
    verify: "0.0019, 0.0129",
    solution: (
      <>
        <MathBlock>{String.raw`\frac{0.006}{\sqrt{10}} = 0.0019, \qquad \sqrt{\frac{0.908 \times 0.092}{500}} = 0.0129.`}</MathBlock>
        <p>
          The first number is the noise of the seeds, the second the noise of the cases, nearly seven times larger. Because
          all ten seeds share the 500 cases, averaging them leaves almost all of the second in place. A thousand seeds would
          make the first number tiny and change nothing about the second.
        </p>
        <p>
          <strong>Check:</strong> the seeds&rsquo; own spread, 0.006, is smaller than 0.0129. If their scores were independent
          they would spread by at least 0.0129, so they must be moving together.
        </p>
      </>
    ),
    technique: "name what varied before dividing by √n",
  },
];
