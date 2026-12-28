import { Solve } from "@/components/Solve";
import { M } from "@/components/Math";
import type { Problem } from "@/components/Practice";

// Practice set for statistical-inference/which-test, to the standard in docs/math-pedagogy-plan.md §5.
// Every `verify` field is parsed out of this file by scripts/math_check.py, which recomputes the answer from the
// statement and fails on a mismatch.
//
// These problems are mixed on purpose: no statement names its method, because choosing it is what the page teaches.
//
// Conventions, as the page states them: tests are two-sided at 0.05 unless a problem says otherwise; z = 1.96 for 95%
// and 0.8416 for 80% power; 95% points: t on 9 df 2.262, on 24 df 2.064; chi-squared on 1 df 3.841, on 2 df 5.991.

const r = String.raw;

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
      <Solve
        idea={<>First choose the tool: one model, one rate, close to the edge at 1. There the simple interval is lopsided and too optimistic, so use <strong>Wilson’s</strong>. It pulls the centre a little towards one half. With <M>{r`z = 1.96`}</M>, <M>{r`z^2 = 3.8416`}</M>.</>}
        steps={[
          { do: <>First the share of right answers.</>, math: r`\hat p = \frac{186}{200} = 0.93` },
          { do: <>Close to 1 the plain interval fails, so use Wilson’s. Its centre is pulled a little towards one half.</>, math: r`\frac{0.93 + \frac{3.8416}{400}}{1 + \frac{3.8416}{200}} = \frac{0.939604}{1.019208} \approx 0.9219` },
          { do: <>Wilson’s half-width has an extra term under the root.</>, math: r`\frac{1.96}{1.019208}\sqrt{\frac{0.93 \cdot 0.07}{200} + \frac{3.8416}{4 \cdot 200^2}} = 1.92306 \cdot 0.018697 \approx 0.0360` },
          { do: <>Go down and up from the centre.</>, math: r`0.92190 - 0.03596 \approx 0.8859, \qquad 0.92190 + 0.03596 \approx 0.9578` },
        ]}
        check={<>The simple interval would be 0.8946 to 0.9654. Wilson’s reaches further down and less far up. That’s sensible: near the edge, the truth is more likely to be somewhat worse than what you saw.</>}
      />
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
      <Solve
        idea={<>Same cases, right or wrong: that’s <strong>McNemar’s</strong> test. Only the disagreements count, 9 and 21. The other 770 cases say nothing about which model is better.</>}
        steps={[
          { do: <>The same cases, right or wrong: that’s McNemar. Only the disagreements count.</>, math: r`\frac{(21 - 9)^2}{21 + 9} = \frac{144}{30} = 4.8` },
          { do: <>With one degree of freedom, the root of the statistic is a <M>{r`z`}</M> value.</>, math: r`\sqrt{4.8} \approx 2.191` },
          { do: <>Both directions count, so double the tail.</>, math: r`2\Phi(-2.1909) \approx 0.0285` },
        ]}
        check={<>The cutoff is 3.8415, so 4.8 rejects. And the 800? You need it for the size of the lead: <M>{r`\tfrac{21 - 9}{800} = 0.015`}</M>, so 1.5 points. Always report both, the <M>{r`p`}</M>-value and the size.</>}
      />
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
      <Solve
        idea={<>Different people saw the two versions, so there are no pairs. It’s a comparison of two rates from separate groups: the <strong>two-proportion z-test</strong> with a pooled rate.</>}
        steps={[
          { do: <>The two rates, and the pooled one.</>, math: r`0.870, \qquad 0.895, \qquad \frac{870 + 895}{2000} = 0.8825` },
          { do: <>Two separate groups share the pooled rate. Both bring their variance.</>, math: r`\sqrt{0.8825 \cdot 0.1175 \cdot \frac{2}{1000}} \approx 0.014401` },
          { do: <>Divide the difference of the rates by the standard error.</>, math: r`z = \frac{0.025}{0.014401} \approx 1.736` },
          { do: <>Both directions count, so double the tail.</>, math: r`2\Phi(-1.736) \approx 0.0826` },
        ]}
        check={<>1.74 is below 1.96, so it isn’t rejected. You might wish for the paired test, which is stronger. But nobody saw both versions, so there’s nothing to pair.</>}
      />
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
      <Solve
        idea={<>Same cases, and a <strong>number</strong> for each case, not just right or wrong. So take the difference case by case and do a paired t-test. With 900 cases the t distribution is practically the normal one.</>}
        steps={[
          { do: <>The standard error of the mean difference.</>, math: r`\frac{0.18}{\sqrt{900}} = \frac{0.18}{30} = 0.006` },
          { do: <>Divide the mean difference by its standard error.</>, math: r`t = \frac{0.012}{0.006} = 2` },
          { do: <>For the interval, go 1.96 standard errors to each side.</>, math: r`0.012 - 1.96 \cdot 0.006 = 0.00024, \qquad 0.012 + 1.96 \cdot 0.006 = 0.02376` },
        ]}
        check={<>2 is just above 1.96, and the interval just misses 0. They must agree, and they do. An honest summary: there’s probably a gap, but it could be tiny.</>}
      />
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
      <Solve
        idea={<>Three groups and one question: does the error rate depend on the group? That’s a table of counts, so use <strong>Pearson’s chi-squared test</strong>. If the device doesn’t matter, all three have the same expected errors.</>}
        steps={[
          { do: <>The expected errors and right answers.</>, math: r`\frac{30 + 20 + 40}{3} = 30, \qquad 200 - 30 = 170` },
          { do: <>The differences are 0, <M>{r`-10`}</M> and 10, for errors and for right answers.</>, math: r`\frac{0 + 100 + 100}{30} + \frac{0 + 100 + 100}{170} = 6.6667 + 1.1765 \approx 7.843` },
          { do: <>In a table, multiply the rows minus 1 by the columns minus 1.</>, math: r`(3 - 1)(2 - 1) = 2` },
          { do: <>On 2 degrees of freedom, the area beyond <M>{r`x`}</M> is <M>{r`e^{-x/2}`}</M>.</>, math: r`e^{-7.8431/2} = e^{-3.92157} \approx 0.0198` },
        ]}
        check={<>The 95% point for 2 degrees of freedom is 5.991, and 7.843 is above it. So the device matters. The test doesn’t say <strong>which</strong> device is different. For that you’d compare them in pairs, with a correction for three tests.</>}
      />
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
      <Solve
        idea={<>The same data, analysed rightly and wrongly. The models share their test cases, so McNemar’s test is right. From the lead and the number of disagreements you can get back how they split.</>}
        steps={[
          { do: <>The lead of 2 points, turned into cases.</>, math: r`0.02 \cdot 2000 = 40` },
          { do: <>200 disagreements with a difference of 40.</>, math: r`c - b = 40, \quad c + b = 200 \quad\Rightarrow\quad c = 120, \quad b = 80` },
          { do: <>McNemar’s <M>{r`z`}</M> divides the difference by the root of the disagreements.</>, math: r`\frac{120 - 80}{\sqrt{200}} \approx 2.828` },
          { do: <>As if they were separate cases, with the pooled rate 0.87.</>, math: r`\frac{0.02}{\sqrt{0.87 \cdot 0.13 \cdot \frac{2}{2000}}} = \frac{0.02}{0.010635} \approx 1.881` },
        ]}
        check={<>One says “clearly”, the other “not shown”. The wrong formula adds the noise of both scores, although most of it is shared. The ratio is <M>{r`\tfrac{2.828}{1.881} \approx 1.50`}</M>: like throwing away more than half of the cases.</>}
      />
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
      <Solve
        idea={<>Ten folds share training data, so the leads aren’t independent. The correction adds <M>{r`\tfrac{n_{\text{test}}}{n_{\text{train}}} = \tfrac19`}</M> under the root. Compute <M>{r`t`}</M> with and without it, and compare both with 2.262.</>}
        steps={[
          { do: <>The plain version has only <M>{r`\frac{1}{10}`}</M> under the root.</>, math: r`\frac{1.2}{1.6\sqrt{\frac{1}{10}}} = \frac{1.2}{0.50596} \approx 2.372` },
          { do: <>The corrected one adds the ratio of test to training rows, <M>{r`\frac19`}</M>.</>, math: r`\frac{1.2}{1.6\sqrt{\frac{1}{10} + \frac19}} = \frac{1.2}{0.73515} \approx 1.632` },
          { do: <>Only the first is above 2.262.</> },
        ]}
        check={<>The ratio of the two is always <M>{r`\sqrt{1 + \tfrac{10}{9}} \approx 1.453`}</M>, whatever the data. So a plain <M>{r`t`}</M> from ten folds must be above <M>{r`2.262 \cdot 1.453 = 3.29`}</M> before you should believe it.</>}
      />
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
      <Solve
        idea={<>Three metrics in five groups are 15 looks at the data. If you report the best of them, correct for all 15. Bonferroni multiplies the <M>{r`p`}</M>-value by the number of looks, or divides the limit by it.</>}
        steps={[
          { do: <>The best of fifteen has to be multiplied by 15.</>, math: r`15 \cdot 0.004 = 0.06` },
          { do: <>The limit for a single one.</>, math: r`\frac{0.05}{15} \approx 0.00333` },
        ]}
        check={<>0.004 alone looks strong, and it isn’t enough. If the metric had been fixed beforehand, there would be only 5 looks: <M>{r`5 \cdot 0.004 = 0.02`}</M>, and it would pass. So decide what you’ll measure before you measure it.</>}
      />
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
      <Solve
        idea={<>Both plans have the same form: 1.96 standard errors must fit into 0.01. For an accuracy the variance of one case is <M>{r`p(1 - p)`}</M>. For a lead, each case is <M>{r`-1`}</M>, 0 or 1, and the variance is the disagreement rate (if the lead is near 0).</>}
        steps={[
          { do: <>For the accuracy, the half-width <M>{r`1.96\sqrt{\frac{p(1 - p)}{n}}`}</M> must be at most 0.01.</>, math: r`n \ge \frac{1.96^2 \cdot 0.92 \cdot 0.08}{0.01^2} = 38416 \cdot 0.0736 \approx 2827.4 \quad\Rightarrow\quad 2828` },
          { do: <>For the lead on the same cases, the variance per case is about the share of disagreements, 0.06.</>, math: r`n \ge 38416 \cdot 0.06 = 2304.96 \quad\Rightarrow\quad 2305` },
        ]}
        check={<>The lead needs <strong>fewer</strong> cases than the accuracy itself, because 0.06 is less than 0.0736. So you may know quite well which of two similar models is better, while being less sure how good either is.</>}
      />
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
      <Solve
        idea={<>On a 2 by 2 table the chi-squared statistic is the square of the <M>{r`z`}</M> from the two-proportion test. And if you multiply all counts by the same number while the shares stay, the statistic grows by that number.</>}
        steps={[
          { do: <>With one degree of freedom, chi-squared is the square of <M>{r`z`}</M>. So take the root.</>, math: r`|z| = \sqrt{5.29} = 2.3` },
          { do: <>Each term is <M>{r`\tfrac{(O - E)^2}{E}`}</M>. With four times the counts the top gets the factor 16 and the bottom 4.</>, math: r`\frac{16}{4} = 4, \qquad 4 \cdot 5.29 = 21.16` },
        ]}
        check={<>With <M>{r`z`}</M>: four times the cases halve the standard error, so <M>{r`z`}</M> doubles to 4.6, and <M>{r`4.6^2 = 21.16`}</M>. A chi-squared value alone never tells you how large an effect is, because it grows with the number of cases.</>}
      />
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
      <Solve
        idea={<>An interval contains everything you need for a test. Its half-width is 1.96 standard errors. So <M>{r`z`}</M> is “lead divided by half-width, times 1.96”. And the half-width shrinks like <M>{r`\tfrac{1}{\sqrt n}`}</M>, so you can also work out other sample sizes.</>}
        steps={[
          { do: <>The half-width is half the distance between the two ends.</>, math: r`\frac{2.2 - 0.2}{2} = 1.0` },
          { do: <>The half-width is 1.96 standard errors. So see how many standard errors the lead is.</>, math: r`z = 1.96 \cdot \frac{1.2}{1.0} = 2.352` },
          { do: <>Both directions count, so double the tail.</>, math: r`2\Phi(-2.352) \approx 0.0187` },
          { do: <>With <M>{r`n`}</M> cases the half-width is <M>{r`1.0\sqrt{\tfrac{400}{n}}`}</M>. It must stay below 1.2.</>, math: r`n > \frac{400}{1.2^2} \approx 277.8 \quad\Rightarrow\quad 278` },
        ]}
        check={<>At 278 the half-width is <M>{r`\sqrt{400/278} = 1.1995`}</M>, just under 1.2. It doesn’t work the other way round: from <M>{r`p = 0.0187`}</M> alone you couldn’t tell how large the lead is. So report intervals.</>}
      />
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
      <Solve
        idea={<>Two honest ways to choose the best of many candidates and then test it. <strong>Plan A</strong> splits the data: choose on one half, test on the other. That halves the cases for the test. <strong>Plan B</strong> uses all cases and pays with a stricter cutoff. Work out the power of both.</>}
        steps={[
          { do: <>A: with half the cases, the <M>{r`z`}</M> of 3 becomes <M>{r`\tfrac{3}{\sqrt2} \approx 2.1213`}</M>.</>, math: r`\Phi(2.1213 - 1.96) = \Phi(0.1613) \approx 0.564` },
          { do: <>B: all the cases, but the cutoff for 20 candidates is 3.023.</>, math: r`\Phi(3 - 3.023) = \Phi(-0.023) \approx 0.491` },
          { do: <>They’re equally strong when B’s cutoff is</>, math: r`3 - 0.1613 \approx 2.839` },
          { do: <>That cutoff has the two-sided tail 0.00453. So</>, math: r`m \le \frac{0.05}{0.00453} \approx 11.04 \quad\Rightarrow\quad 11` },
        ]}
        check={<>With a single candidate, B is an ordinary test with <M>{r`\Phi(3 - 1.96) = 0.851`}</M>, far ahead of A. So with a few candidates correct, and with many split.</>}
      />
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
      <Solve
        idea={<>Two sources of luck again: the <strong>seeds</strong> and the <strong>cases</strong>. The standard error from the ten scores only knows the seeds. The luck of the 500 cases is the same for all ten, so it doesn’t show up in their spread at all.</>}
        steps={[
          { do: <>The spread between the seeds, divided by the root of 10. That’s the number in the report.</>, math: r`\frac{0.006}{\sqrt{10}} \approx 0.0019` },
          { do: <>But all seeds share the same 500 cases, and the luck of these cases is much larger.</>, math: r`\sqrt{\frac{0.908 \cdot 0.092}{500}} \approx 0.0129` },
        ]}
        check={<>The second is nearly seven times as large. A thousand seeds would make the first tiny and leave the second as it is. So the report “0.908 ± 0.0019” sounds seven times more certain than it is. The way out is more test cases, not more seeds.</>}
      />
    ),
    technique: "name what varied before dividing by √n",
  },
];
