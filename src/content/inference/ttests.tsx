import { Solve } from "@/components/Solve";
import { M } from "@/components/Math";
import type { Problem } from "@/components/Practice";

// Practice set for statistical-inference/t-tests, to the standard in docs/math-pedagogy-plan.md §5. Every
// `verify` field is parsed out of this file by scripts/math_check.py, which recomputes the answer from the
// statement and fails on a mismatch.
//
// Conventions, as the page states them: s is the n − 1 standard deviation; one sample and paired: t = (mean −
// claim)/(s/√n) on n − 1 degrees of freedom; pooled: s_p² = ((n₁ − 1)s₁² + (n₂ − 1)s₂²)/(n₁ + n₂ − 2) on
// n₁ + n₂ − 2; Welch: SE = √(s₁²/n₁ + s₂²/n₂) with the Welch–Satterthwaite ν. Quantiles of t are quoted in the
// statement whenever a problem needs one; p-values in solutions come from software.

const r = String.raw;

export const TTEST_PROBLEMS: Problem[] = [
  // ---- band 1 · Apply -----------------------------------------------------------------
  {
    id: "p-a1",
    band: 1,
    statement: (
      <>A model&rsquo;s mean loss on ten independent batches averages 0.62, with <M>s = 0.09</M> across the batches.
        Test the claim that its mean loss is 0.58: find <M>t</M> and decide at 0.05, two-sided. The 97.5% point of{" "}
        <M>{String.raw`t_9`}</M> is 2.262.</>
    ),
    answer: String.raw`t = 1.405;\ \ p = 0.193`,
    verify: "1.405, 0.193",
    solution: (
      <Solve
        idea={<>A <strong>t-test</strong> asks: how far is the sample mean from the claim, measured in standard errors? If that’s more than the table’s cutoff, the claim doesn’t fit the data. With ten batches there are 9 degrees of freedom and the cutoff is 2.262.</>}
        steps={[
          { do: <>The standard error is the spread divided by the root of the number of batches.</>, math: r`\frac{0.09}{\sqrt{10}} \approx 0.02846` },
          { do: <>The distance in standard errors.</>, math: r`t = \frac{0.62 - 0.58}{0.02846} \approx 1.405` },
          { do: <>Compare: <M>{r`1.405 < 2.262`}</M>. The claim isn’t rejected. Software gives the exact chance.</>, math: r`p \approx 0.193` },
        ]}
        check={<>A <M>{r`p`}</M> of 0.193 means: if the true mean were 0.58, ten batches would be at least this far off in 19% of cases. That’s nothing unusual. It doesn’t prove the claim either. It only says that the data don’t speak against it.</>}
      />
    ),
  },
  {
    id: "p-a2",
    band: 1,
    statement: (
      <>Two versions of a pipeline are each scored on 12 fresh test sets of their own. The old one averages 0.810 with{" "}
        <M>s = 0.040</M>; the new one 0.840 with <M>s = 0.030</M>. Find the pooled <M>{String.raw`s_p`}</M>, the pooled{" "}
        <M>t</M> and the two-sided p. The 97.5% point of <M>{String.raw`t_{22}`}</M> is 2.074.</>
    ),
    answer: String.raw`s_p = 0.0354;\ \ t = 2.078;\ \ p = 0.0495`,
    verify: "0.0354, 2.078, 0.0495",
    solution: (
      <Solve
        idea={<>Two independent groups. If their spreads can be taken as equal, combine the two variances into one <strong>pooled</strong> estimate. Then divide the difference of the means by its standard error. The degrees of freedom are <M>{r`12 + 12 - 2 = 22`}</M>.</>}
        steps={[
          { do: <>Both groups are the same size, so the pooled variance is the average of the two.</>, math: r`\frac{11 \cdot 0.03^2 + 11 \cdot 0.04^2}{22} = \frac{0.0009 + 0.0016}{2} = 0.00125, \qquad s_p \approx 0.0354` },
          { do: <>The standard error of the difference.</>, math: r`0.035355 \cdot \sqrt{\frac{1}{12} + \frac{1}{12}} \approx 0.01443` },
          { do: <>Divide the difference of the means by its standard error.</>, math: r`t = \frac{0.840 - 0.810}{0.014434} \approx 2.078` },
          { do: <>Compare: <M>{r`2.078 > 2.074`}</M>. Just rejected.</>, math: r`p \approx 0.0495` },
        ]}
        check={<>With equal group sizes, the pooled test and Welch’s test give the same <M>{r`t`}</M>. And be careful with such close calls: 0.0495 and 0.0505 are practically the same evidence, although one is “significant” and the other isn’t.</>}
      />
    ),
  },
  {
    id: "p-a3",
    band: 1,
    statement: (
      <>Both models are scored on each of six fresh test sets. The differences in accuracy, new minus old, in points,
        are 1.2, 0.4, 2.0, &minus;0.3, 1.1 and 0.8. Find the mean difference, its <M>s</M>, and the paired{" "}
        <M>t</M>. The 97.5% point of <M>{String.raw`t_5`}</M> is 2.571.</>
    ),
    answer: String.raw`\bar d = 0.867;\ \ s_d = 0.779;\ \ t = 2.726`,
    verify: "0.867, 0.779, 2.726",
    solution: (
      <Solve
        idea={<>Both models were scored on the <strong>same</strong> six test sets. So pair them: take the difference on each set. Then it’s a one-sample test: is the average difference 0? Pairing removes the fact that some test sets are harder than others.</>}
        steps={[
          { do: <>Take the six differences, add them, and divide by 6.</>, math: r`\frac{1.2 + 0.4 + 2.0 - 0.3 + 1.1 + 0.8}{6} = \frac{5.2}{6} \approx 0.867` },
          { do: <>The spread: the squared deviations from it add up to 3.0333. Divide by 5.</>, math: r`s = \sqrt{\frac{3.0333}{5}} = \sqrt{0.60667} \approx 0.779` },
          { do: <>Divide the mean difference by its standard error.</>, math: r`t = \frac{0.86667}{0.77889/\sqrt6} \approx 2.726` },
          { do: <>Compare: <M>{r`2.726 > 2.571`}</M>. The new model is better at the 5% level.</> },
        ]}
        check={<>Five of the six differences are positive, and the negative one is small. That agrees with the verdict. The sum of the squares is <M>{r`1.44 + 0.16 + 4 + 0.09 + 1.21 + 0.64 = 7.54`}</M>, and <M>{r`7.54 - 6 \cdot 0.7511 = 3.033`}</M>.</>}
      />
    ),
  },
  {
    id: "p-a4",
    band: 1,
    statement: (
      <>Group 1 has <M>{String.raw`n_1 = 10`}</M> and <M>{String.raw`s_1^2 = 0.4`}</M>; group 2 has{" "}
        <M>{String.raw`n_2 = 30`}</M> and <M>{String.raw`s_2^2 = 0.3`}</M>. Find Welch&rsquo;s standard error of the
        difference in means and its degrees of freedom <M>{String.raw`\nu`}</M>.</>
    ),
    answer: String.raw`\text{SE} = 0.2236;\ \ \nu = 13.79`,
    verify: "0.2236, 13.79",
    solution: (
      <Solve
        idea={<><strong>Welch’s</strong> test doesn’t assume equal spreads. Each group brings its own <M>{r`\tfrac{s^2}{n}`}</M>, and these add up. The degrees of freedom come from a formula, and the group with the larger share of the variance dominates it.</>}
        steps={[
          { do: <>Each group brings its own variance, divided by its own size.</>, math: r`\frac{0.4}{10} = 0.04, \qquad \frac{0.3}{30} = 0.01` },
          { do: <>Add the two parts, and take the root.</>, math: r`\sqrt{0.04 + 0.01} = \sqrt{0.05} \approx 0.2236` },
          { do: <>Put both parts into Welch’s formula for the degrees of freedom.</>, math: r`\nu = \frac{0.05^2}{\frac{0.04^2}{9} + \frac{0.01^2}{29}} = \frac{0.0025}{0.00017778 + 0.00000345} \approx 13.79` },
        ]}
        check={<><M>{r`\nu`}</M> must lie between 9 (the smaller group alone) and 38 (both together). It’s close to 9, because the small group brings 80% of the variance: <M>{r`\tfrac{0.04}{0.05}`}</M>.</>}
      />
    ),
  },
  {
    id: "p-a5",
    band: 1,
    statement: (
      <>Two models&rsquo; losses on the same 400 cases each have <M>s = 0.60</M>, and their correlation is 0.95. Find the
        standard error of the mean difference if you wrongly treat them as independent samples, the standard error the
        paired test uses, and how many times larger the first is.</>
    ),
    answer: String.raw`0.0424;\ \ 0.00949;\ \ 4.472`,
    verify: "0.0424, 0.00949, 4.472",
    solution: (
      <Solve
        idea={<>Both models see the same cases, so their losses go up and down together. When you take the difference, most of that common part cancels: <M>{r`\operatorname{Var}(A - B) = \operatorname{Var}A + \operatorname{Var}B - 2\operatorname{Cov}`}</M>. If you treat them as independent, you forget the last term.</>}
        steps={[
          { do: <>As if they were independent, the two variances simply add.</>, math: r`\sqrt{\frac{0.36}{400} + \frac{0.36}{400}} = \sqrt{0.0018} \approx 0.0424` },
          { do: <>The variance of the difference on one case.</>, math: r`0.36 + 0.36 - 2 \cdot 0.95 \cdot 0.36 = 0.036, \qquad \sqrt{0.036} \approx 0.18974` },
          { do: <>The paired standard error.</>, math: r`\frac{0.18974}{\sqrt{400}} \approx 0.00949` },
          { do: <>Divide the two standard errors to see how much the pairing helps.</>, math: r`\frac{0.042426}{0.009487} \approx 4.472` },
        ]}
        check={<>With equal spreads the ratio is <M>{r`\tfrac{1}{\sqrt{1 - \rho}} = \sqrt{20} \approx 4.472`}</M>. So the paired test sees differences that are 4.5 times smaller, with the same data. It only costs the thought of pairing.</>}
      />
    ),
  },

  // ---- band 2 · Combine ---------------------------------------------------------------
  {
    id: "p-b1",
    band: 2,
    statement: (
      <>Two models&rsquo; losses on the same six cases are A: 0.20, 0.90, 0.35, 1.60, 0.10, 0.55 and B: 0.15, 0.80, 0.30,
        1.45, 0.05, 0.55. Find the mean difference A &minus; B, the paired <M>t</M>, and Welch&rsquo;s <M>t</M> for the
        same numbers treated as two samples.</>
    ),
    answer: String.raw`\bar d = 0.0667;\ \ t = 3.162;\ \ t_{\text{W}} = 0.214`,
    verify: "0.0667, 3.162, 0.214",
    solution: (
      <Solve
        idea={<>The same twelve numbers, tested in two ways. Paired: take the differences case by case. Unpaired: compare two groups. The cases themselves are very different (from 0.10 to 1.60), and only pairing takes that out.</>}
        steps={[
          { do: <>The differences A minus B.</>, math: r`0.05, \ 0.10, \ 0.05, \ 0.15, \ 0.05, \ 0 \qquad \text{mean } \frac{0.40}{6} \approx 0.0667` },
          { do: <>Their spread is 0.05164. The paired statistic:</>, math: r`t = \frac{0.066667}{0.05164/\sqrt6} \approx 3.162` },
          { do: <>As two groups, the variances are 0.3127 and 0.2690, much larger.</>, math: r`\sqrt{\frac{0.3127 + 0.2690}{6}} \approx 0.3114` },
          { do: <>Welch’s statistic: the same difference of 0.0667, divided by the much larger standard error.</>, math: r`t = \frac{0.066667}{0.3114} \approx 0.214` },
        ]}
        check={<>With 5 degrees of freedom the cutoff is 2.571. Paired: rejected. Unpaired: nowhere near. B is lower on five of the six cases and equal on the sixth, so there is something to find, and only the paired test finds it.</>}
      />
    ),
  },
  {
    id: "p-b2",
    band: 2,
    statement: (
      <>Six requests to a new server average 5.0 s with <M>s = 0.5</M>; thirty to the old one average 3.5 s with{" "}
        <M>s = 2.0</M>. Find the pooled <M>t</M>, Welch&rsquo;s <M>t</M> and Welch&rsquo;s <M>{String.raw`\nu`}</M>. The
        97.5% points are 2.032 on 34 degrees of freedom and 2.037 on 32. Which verdict do you trust?</>
    ),
    answer: String.raw`t_{\text{pool}} = 1.806;\ \ t_{\text{W}} = 3.586;\ \ \nu = 31.89`,
    verify: "1.806, 3.586, 31.89",
    solution: (
      <Solve
        idea={<>The two groups have very different sizes <strong>and</strong> very different spreads. Pooling mixes the two variances, weighted by size, so here the old server’s large spread dominates. Welch keeps them apart. See what each says.</>}
        steps={[
          { do: <>The pooled variance weights each group’s variance by its degrees of freedom, 5 and 29.</>, math: r`\frac{5 \cdot 0.25 + 29 \cdot 4}{34} = \frac{117.25}{34} \approx 3.4485` },
          { do: <>The pooled statistic. <M>{r`\tfrac16 + \tfrac{1}{30} = 0.2`}</M>.</>, math: r`t = \frac{1.5}{\sqrt{3.4485 \cdot 0.2}} \approx 1.806` },
          { do: <>Welch: each group with its own variance.</>, math: r`t = \frac{1.5}{\sqrt{\frac{0.25}{6} + \frac{4}{30}}} = \frac{1.5}{\sqrt{0.175}} \approx 3.586` },
          { do: <>Welch’s degrees of freedom.</>, math: r`\nu = \frac{0.175^2}{\frac{0.041667^2}{5} + \frac{0.133333^2}{29}} = \frac{0.030625}{0.00096025} \approx 31.89` },
          { do: <>Pooled: <M>{r`1.806 < 2.032`}</M>, not rejected. Welch: <M>{r`3.586 > 2.037`}</M>, rejected. Trust Welch.</> },
        ]}
        check={<>Why is pooling wrong here? It gives the small, steady group the large spread of the other one, so the standard error comes out too large, and a real gap is missed. If in doubt, always use Welch: with equal spreads it costs almost nothing.</>}
      />
    ),
  },
  {
    id: "p-b3",
    band: 2,
    statement: (
      <>A 95% t-interval for a model&rsquo;s accuracy, from ten independent scores, runs from 0.812 to 0.848, and its
        multiplier was 2.262. Test the claim that the accuracy is 0.80: find the standard error and <M>t</M>.</>
    ),
    answer: String.raw`\text{SE} = 0.00796;\ \ t = 3.77`,
    verify: "0.00796, 3.77",
    solution: (
      <Solve
        idea={<>An interval and a test are two views of the same thing. From the interval you can get back the centre and the standard error, and then test any claim. A claim outside the 95% interval is always rejected at 5%.</>}
        steps={[
          { do: <>The centre of the interval is the mean of the ten scores.</>, math: r`\frac{0.812 + 0.848}{2} = 0.830` },
          { do: <>The half-width is 2.262 standard errors.</>, math: r`\frac{0.018}{2.262} \approx 0.00796` },
          { do: <>The statistic for the claim 0.80.</>, math: r`t = \frac{0.830 - 0.80}{0.0079576} \approx 3.77` },
        ]}
        check={<>0.80 lies outside the interval from 0.812 to 0.848. So the test had to reject, and it does: <M>{r`3.77 > 2.262`}</M>. The interval is simply the list of all claims that the test would accept.</>}
      />
    ),
  },
  {
    id: "p-b4",
    band: 2,
    statement: (
      <>Twenty losses average 0.30 with <M>s = 0.20</M>. Find the one-sample <M>t</M> against a target of 0.40; the 95%
        point of <M>{String.raw`t_{19}`}</M> is 1.729, for the one-sided claim that the mean loss is below the target.
        Then a twenty-first case arrives with a loss of 4.0. Find the new mean, the new <M>s</M> and the new{" "}
        <M>t</M>.</>
    ),
    answer: String.raw`-2.236;\ \ 0.4762;\ \ 0.8306;\ \ 0.420`,
    verify: "-2.236, 0.4762, 0.8306, 0.420",
    solution: (
      <Solve
        idea={<>First an ordinary one-sided test. Then a single extreme case arrives. To update mean and spread, go back to the two sums, the sum of the values and the sum of the squares, and add the new case to each.</>}
        steps={[
          { do: <>The first test.</>, math: r`t = \frac{0.30 - 0.40}{0.20/\sqrt{20}} = \frac{-0.10}{0.044721} \approx -2.236`, why: <>Below <M>{r`-1.729`}</M>. So “the loss is below the target” is supported.</> },
          { do: <>The two sums of the twenty cases.</>, math: r`20 \cdot 0.30 = 6, \qquad 19 \cdot 0.04 + 20 \cdot 0.09 = 0.76 + 1.8 = 2.56` },
          { do: <>Add the new case, 4.0. The new mean:</>, math: r`\frac{6 + 4}{21} \approx 0.4762` },
          { do: <>For the new spread, take the new sum of squares, and subtract 21 times the squared new mean.</>, math: r`s^2 = \frac{2.56 + 16 - 21 \cdot 0.226757}{20} \approx 0.6899, \qquad s \approx 0.8306` },
          { do: <>The new statistic: distance to the target, divided by the new standard error.</>, math: r`t = \frac{0.476190 - 0.40}{0.8306/\sqrt{21}} \approx 0.420` },
        ]}
        check={<>One case has moved the mean above the target and made the spread four times as large. Losses often have such a long tail. A small sample that hasn’t met a rare large value yet looks better <strong>and</strong> steadier than the truth.</>}
      />
    ),
  },

  // ---- band 3 · Outsmart --------------------------------------------------------------
  {
    id: "p-c1",
    band: 3,
    statement: (
      <>Two models&rsquo; per-case losses have the same spread <M>{String.raw`\sigma`}</M> and correlation{" "}
        <M>{String.raw`\rho`}</M>. Scoring both on the same <M>n</M> cases gives the same standard error for the gap as
        scoring each on <M>m</M> separate cases of its own. Find <M>m</M> in terms of <M>n</M> and{" "}
        <M>{String.raw`\rho`}</M>, and its value for <M>n = 500</M> and <M>{String.raw`\rho = 0.968`}</M>.</>
    ),
    hints: [
      <span key="h1">Write both squared standard errors. The separate design has no covariance term.</span>,
      <span key="h2">Paired: 2σ²(1 − ρ)/n. Separate: 2σ²/m. Set them equal.</span>,
    ],
    answer: String.raw`m = \frac{n}{1-\rho} = 15{,}625`,
    verify: "15625",
    technique: "the variance of a difference subtracts the covariance: write both designs' variances and set them equal",
    solution: (
      <Solve
        idea={<>Write down both standard errors and set them equal. Paired: the variance of the difference is <M>{r`2\sigma^2(1 - \rho)`}</M>, divided by <M>{r`n`}</M>. Separate test sets: <M>{r`2\sigma^2`}</M>, divided by <M>{r`m`}</M>. Then solve for <M>{r`m`}</M>.</>}
        steps={[
          { do: <>The two ways are equally good if their squared standard errors are equal.</>, math: r`\frac{2\sigma^2(1 - \rho)}{n} = \frac{2\sigma^2}{m}` },
          { do: <>The <M>{r`2\sigma^2`}</M> cancels. Solve for <M>{r`m`}</M>.</>, math: r`m = \frac{n}{1 - \rho}` },
          { do: <>Put in 500 pairs and the correlation 0.968.</>, math: r`\frac{500}{1 - 0.968} = \frac{500}{0.032} = 15625` },
        ]}
        check={<>So 500 shared cases are worth as much as 15,625 separate cases for each model. With <M>{r`\rho = 0`}</M> both would be the same, <M>{r`m = n`}</M>. The more alike the two models are, the more pairing helps.</>}
      />
    ),
  },
  {
    id: "p-c2",
    band: 3,
    statement: (
      <>Write <M>{String.raw`a = s_1^2/n_1`}</M> and <M>{String.raw`b = s_2^2/n_2`}</M>, so Welch&rsquo;s degrees of
        freedom are <M>{String.raw`\nu = (a+b)^2 / \left(\frac{a^2}{n_1-1} + \frac{b^2}{n_2-1}\right)`}</M>. For{" "}
        <M>{String.raw`n_1 = 5`}</M> and <M>{String.raw`n_2 = 50`}</M>, which ratio <M>a/b</M> makes{" "}
        <M>{String.raw`\nu`}</M> largest, and what is that largest value? What does <M>{String.raw`\nu`}</M> tend to as{" "}
        <M>{String.raw`a/b \to \infty`}</M>?</>
    ),
    hints: [
      <span key="h1">The denominator is a weighted sum of squares. Cauchy–Schwarz bounds (a + b)² by it.</span>,
      <span key="h2">(a + b)² ≤ (a²/(n₁ − 1) + b²/(n₂ − 1))(n₁ − 1 + n₂ − 1), with equality when a/(n₁ − 1) = b/(n₂ − 1).</span>,
    ],
    answer: String.raw`a/b = 4/49;\ \ \nu = 53;\ \ \nu \to 4`,
    verify: "4/49, 53, 4",
    technique: "Cauchy–Schwarz: ν never exceeds the pooled degrees of freedom, and reaches them only in proportion",
    solution: (
      <Solve
        idea={<>You want an upper limit for a fraction. The Cauchy-Schwarz inequality gives it: <M>{r`(\sum xy)^2 \le \sum x^2 \cdot \sum y^2`}</M>. Write <M>{r`a + b`}</M> as a sum of two products so that the bottom of <M>{r`\nu`}</M> appears. Equality tells you which ratio is best.</>}
        steps={[
          { do: <>Split <M>{r`a = \tfrac{a}{\sqrt{n_1 - 1}} \cdot \sqrt{n_1 - 1}`}</M>, and <M>{r`b`}</M> in the same way. Then</>, math: r`(a + b)^2 \le \left(\frac{a^2}{n_1 - 1} + \frac{b^2}{n_2 - 1}\right)(n_1 - 1 + n_2 - 1)` },
          { do: <>Divide by the bracket: that’s <M>{r`\nu`}</M> on the left.</>, math: r`\nu \le n_1 + n_2 - 2 = 5 + 50 - 2 = 53` },
          { do: <>Equality holds when the two factors are in the same ratio.</>, math: r`\frac ab = \frac{n_1 - 1}{n_2 - 1} = \frac{4}{49}` },
          { do: <>If <M>{r`\tfrac ab`}</M> grows without limit, only <M>{r`a`}</M> counts.</>, math: r`\nu \to \frac{a^2}{a^2/4} = 4` },
        ]}
        check={<>Put <M>{r`a = 4`}</M> and <M>{r`b = 49`}</M> in: <M>{r`\tfrac{53^2}{\frac{16}{4} + \frac{2401}{49}} = \tfrac{2809}{4 + 49} = 53`}</M>. And the lower limit is the degrees of freedom of the small group: the test is only as sure as its least certain part.</>}
      />
    ),
  },
  {
    id: "p-c3",
    band: 3,
    statement: (
      <>Ten values have spread 3 and forty have spread 1, and the two means are equal. Replace{" "}
        <M>{String.raw`s_p^2`}</M> by its expected value to find the ratio of the pooled squared standard error to the
        true variance of <M>{String.raw`\bar x_1 - \bar x_2`}</M>. A pooled test at 1.96 then rejects when the
        difference passes how many <em>true</em> standard errors, and roughly how often?</>
    ),
    hints: [
      <span key="h1">E[s_p²] weights each group&rsquo;s variance by its degrees of freedom: (9 × 9 + 39 × 1)/48.</span>,
      <span key="h2">The true variance is 9/10 + 1/40 = 0.925; the pooled one is 2.5 × (1/10 + 1/40).</span>,
    ],
    answer: String.raw`0.3378;\ \ 1.139;\ \ 0.2546`,
    verify: "0.3378, 1.139, 0.2546",
    technique: "pooling weights the variances by degrees of freedom, while the standard error weights them by 1/n",
    solution: (
      <Solve
        idea={<>The small group has the large spread. Pooling weighs the variances by group size, so the large, calm group dominates, and the pooled standard error comes out too small. Work out how much too small, and then how often the test wrongly rejects.</>}
        steps={[
          { do: <>The pooled variance on average.</>, math: r`\frac{9 \cdot 9 + 39 \cdot 1}{48} = \frac{120}{48} = 2.5` },
          { do: <>The squared standard error that the pooled test uses.</>, math: r`2.5 \cdot \left(\frac{1}{10} + \frac{1}{40}\right) = 0.3125` },
          { do: <>The true variance of the difference.</>, math: r`\frac{9}{10} + \frac{1}{40} = 0.925` },
          { do: <>Divide what the test believes by what’s true.</>, math: r`\frac{0.3125}{0.925} \approx 0.3378` },
          { do: <>The test rejects beyond 1.96 of its own standard errors. In true ones:</>, math: r`1.96 \cdot \sqrt{0.33784} \approx 1.139, \qquad 2\Phi(-1.1392) \approx 0.2546` },
        ]}
        check={<>A test that promises 5% false alarms gives 25%. The page’s simulation measures 25.6% for exactly this case. That’s the dangerous direction: small group with a large spread. In the opposite case pooling is too timid.</>}
      />
    ),
  },
  {
    id: "p-c4",
    band: 3,
    statement: (
      <>Pairing spends degrees of freedom: <M>n</M> pairs give <M>n - 1</M>, two independent samples of <M>n</M> give{" "}
        <M>2n - 2</M>. With <M>n = 5</M> and equal spreads, how large must the correlation be before the paired 95%
        interval for the gap is narrower than the unpaired one? The 97.5% points are 2.776 on 4 degrees of freedom and
        2.306 on 8.</>
    ),
    hints: [
      <span key="h1">Compare the half-widths: multiplier times standard error, for each design.</span>,
      <span key="h2">2.776 · σ√(2(1 − ρ)/5) against 2.306 · σ√(2/5).</span>,
    ],
    answer: String.raw`\rho > 0.310`,
    verify: "0.310",
    technique: "compare whole half-widths, multiplier and standard error together, and solve for the break-even",
    solution: (
      <Solve
        idea={<>Pairing has a price: 5 pairs leave only 4 degrees of freedom, two groups of 5 leave 8. So the multiplier is larger, 2.776 against 2.306. In return the standard error gets the factor <M>{r`\sqrt{1 - \rho}`}</M>. When is it worth it?</>}
        steps={[
          { do: <>The paired interval is narrower if</>, math: r`2.776 \cdot \sqrt{1 - \rho} < 2.306` },
          { do: <>Divide by 2.776, and square both sides to get rid of the root.</>, math: r`1 - \rho < \left(\frac{2.306}{2.776}\right)^2 \approx 0.690` },
          { do: <>Bring <M>{r`\rho`}</M> to one side. So the correlation must be above</>, math: r`\rho > 0.310` },
        ]}
        check={<>At <M>{r`\rho = 0.31`}</M> both are equally wide: <M>{r`2.776 \cdot \sqrt{0.69} = 2.306`}</M>. With 50 pairs the two multipliers are nearly the same, 2.010 and 1.984, and a correlation of 0.03 is already enough. So for real test sets, pairing nearly always wins.</>}
      />
    ),
  },
];
