import { Solve } from "@/components/Solve";
import { M } from "@/components/Math";
import type { Problem } from "@/components/Practice";

// Practice set for statistical-inference/chi-squared-tests, to the standard in docs/math-pedagogy-plan.md §5. Every
// `verify` field is parsed out of this file by scripts/math_check.py, which recomputes the answer from the
// statement and fails on a mismatch.
//
// Conventions, as the page states them: X² = Σ(O − E)²/E; goodness of fit E = np on k − 1 − m degrees of freedom
// (m parameters estimated from the counts); independence E = row total × column total / n on (r − 1)(c − 1).
// Quantiles of chi-squared are quoted in the statement whenever a problem needs one; p-values in solutions come
// from software.

const r = String.raw;

export const CHI_PROBLEMS: Problem[] = [
  // ---- band 1 · Apply -----------------------------------------------------------------
  {
    id: "m-a1",
    band: 1,
    statement: (
      <>A classifier routes 400 support tickets this week into four queues: 178, 112, 70 and 40. Over the past year the
        queues have taken 40%, 30%, 20% and 10% of tickets. Test whether the mix has changed. The 95% point of{" "}
        <M>{String.raw`\chi^2_3`}</M> is 7.815.</>
    ),
    answer: String.raw`X^2 = 3.808;\ \ p = 0.283`,
    verify: "3.808, 0.283",
    solution: (
      <Solve
        idea={<>The test compares what you <strong>counted</strong> with what you’d <strong>expect</strong> if the mix hadn’t changed. For each queue: difference, squared, divided by the expected number. Add them up. If the total is larger than the cutoff, the mix has changed. Four queues have 3 degrees of freedom, because the counts must add up to 400.</>}
        steps={[
          { do: <>If the claim is right, you’d expect these shares of the 400 cases.</>, math: r`0.4 \cdot 400 = 160, \quad 120, \quad 80, \quad 40` },
          { do: <>Take the expected numbers away from the counted ones.</>, math: r`178 - 160 = 18, \quad 112 - 120 = -8, \quad 70 - 80 = -10, \quad 40 - 40 = 0` },
          { do: <>Square each difference, divide it by its expected number, and add up.</>, math: r`\frac{324}{160} + \frac{64}{120} + \frac{100}{80} + 0 = 2.025 + 0.533 + 1.25 = 3.808` },
          { do: <>Compare: <M>{r`3.808 < 7.815`}</M>. So there’s no evidence for a change. Software gives the exact tail.</>, math: r`p \approx 0.283` },
        ]}
        check={<>The differences add up to 0, as they must. And a chi-squared with 3 degrees of freedom averages 3. So 3.8 is an ordinary value. A <M>{r`p`}</M> of 0.283 says: with the old mix, a sample at least this different comes up in 28% of weeks.</>}
      />
    ),
  },
  {
    id: "m-a2",
    band: 1,
    statement: (
      <>On 300 cases a model is wrong on 30 of the 120 cases from phones and 27 of the 180 from desktops. If the errors
        ignored the device, how many wrong phone cases would you expect? Find <M>{String.raw`X^2`}</M> and the p-value.
        The 95% point of <M>{String.raw`\chi^2_1`}</M> is 3.841.</>
    ),
    answer: String.raw`E = 22.8;\ \ X^2 = 4.678;\ \ p = 0.0305`,
    verify: "22.8, 4.678, 0.0305",
    solution: (
      <Solve
        idea={<>“The errors ignore the device” means that phones and desktops have the same error rate. So take the overall rate and apply it to each group: that’s the expected count. In a 2 by 2 table all four differences have the same size, because the totals are fixed.</>}
        steps={[
          { do: <>Wrong cases in all: 57 of 300, so 19%. Expected among 120 phones:</>, math: r`\frac{120 \cdot 57}{300} = 22.8` },
          { do: <>The other three cells follow from the totals.</>, math: r`120 - 22.8 = 97.2, \qquad 57 - 22.8 = 34.2, \qquad 180 - 34.2 = 145.8` },
          { do: <>The difference is <M>{r`30 - 22.8 = 7.2`}</M>, in every cell. Its square is 51.84.</>, math: r`51.84\left(\frac{1}{22.8} + \frac{1}{97.2} + \frac{1}{34.2} + \frac{1}{145.8}\right) = 51.84 \cdot 0.090243 \approx 4.678` },
          { do: <>Compare: <M>{r`4.678 > 3.841`}</M>. The error rate does depend on the device. The exact tail:</>, math: r`p \approx 0.0305` },
        ]}
        check={<>Do it as a test of two proportions: 25% against 15%, with <M>{r`z = \tfrac{0.10}{0.04623} \approx 2.163`}</M>. And <M>{r`2.163^2 = 4.678`}</M>. For a 2 by 2 table the two tests are the same.</>}
      />
    ),
  },
  {
    id: "m-a3",
    band: 1,
    statement: (
      <>How many degrees of freedom? (a) A test of independence on a 4 &times; 6 table. (b) A goodness-of-fit test with
        12 bins whose expected counts come from a normal curve, its mean and standard deviation estimated from the same
        data. (c) Pearson&rsquo;s test on a 2 &times; 2 table.</>
    ),
    answer: String.raw`15;\ \ 9;\ \ 1`,
    verify: "15, 9, 1",
    solution: (
      <Solve
        idea={<>Count how many cells can still vary freely. Start with the number of cells. Take one off, because the total is fixed. Then take one off for <strong>every quantity you estimated</strong> from the same counts. For a table that works out as (rows − 1) times (columns − 1).</>}
        steps={[
          { do: <>(a) In a table, multiply the rows minus 1 by the columns minus 1.</>, math: r`(4 - 1)(6 - 1) = 3 \cdot 5 = 15` },
          { do: <>(b) 12 bins, one for the total, two for the estimated mean and standard deviation.</>, math: r`12 - 1 - 2 = 9` },
          { do: <>(c) In a 2 by 2 table only one number is free. The others follow from the sums.</>, math: r`(2 - 1)(2 - 1) = 1` },
        ]}
        check={<>Do (a) the long way: 24 cells, minus 1 for the total, minus 3 row shares and 5 column shares that were estimated: <M>{r`24 - 1 - 3 - 5 = 15`}</M>. For (c) picture the table: if the totals are fixed, one cell decides the other three.</>}
      />
    ),
  },
  {
    id: "m-a4",
    band: 1,
    statement: (
      <>Of 400 test cases, 224 are class 1, where the world is exactly half class 1. Find <M>{String.raw`X^2`}</M> for the
        two counts and the <M>z</M>-statistic of the one-proportion test.</>
    ),
    answer: String.raw`X^2 = 5.76;\ \ z = 2.4`,
    verify: "5.76, 2.4",
    solution: (
      <Solve
        idea={<>With only two categories, the chi-squared test and the <M>{r`z`}</M>-test for a proportion ask the same question. So you’ll find that one statistic is the square of the other.</>}
        steps={[
          { do: <>Expected: 200 of each class. The difference is 24, both times.</>, math: r`X^2 = \frac{24^2}{200} + \frac{24^2}{200} = 2.88 + 2.88 = 5.76` },
          { do: <>For the <M>{r`z`}</M>-test: the standard deviation of the count is</>, math: r`\sqrt{400 \cdot \frac12 \cdot \frac12} = 10` },
          { do: <>24 is this many standard deviations. That’s the <M>{r`z`}</M>.</>, math: r`z = \frac{224 - 200}{10} = 2.4` },
        ]}
        check={<><M>{r`2.4^2 = 5.76`}</M>. It fits. The cutoffs fit too: 3.841 is <M>{r`1.96^2`}</M>. So both tests always reach the same verdict here, and both say that this isn’t an even split.</>}
      />
    ),
  },
  {
    id: "m-a5",
    band: 1,
    statement: (
      <>A model&rsquo;s 60 predictions fall into five confidence bands that the world fills with probabilities 0.50, 0.25,
        0.15, 0.06 and 0.04. The observed counts are 27, 18, 7, 5 and 3. Merge bands so that every expected count is at
        least 5, then find the merged expected count, <M>{String.raw`X^2`}</M> and its degrees of freedom.</>
    ),
    answer: String.raw`E = 6;\ \ X^2 = 2.011;\ \ 3 \text{ df}`,
    verify: "6, 2.011, 3",
    solution: (
      <Solve
        idea={<>The chi-squared table is only a good approximation if every <strong>expected</strong> count is at least about 5. If some are smaller, merge neighbouring categories, so that the merged one still means something. Then count the categories that are left.</>}
        steps={[
          { do: <>The expected counts for 60 predictions.</>, math: r`30, \quad 15, \quad 9, \quad 3.6, \quad 2.4` },
          { do: <>The last two are too small. Merge them, in both lists.</>, math: r`3.6 + 2.4 = 6, \qquad 5 + 3 = 8` },
          { do: <>Now the statistic with four categories.</>, math: r`\frac{(-3)^2}{30} + \frac{3^2}{15} + \frac{(-2)^2}{9} + \frac{2^2}{6} = 0.3 + 0.6 + 0.4444 + 0.6667 \approx 2.011` },
          { do: <>Four categories are left, and one is lost because the total is fixed.</>, math: r`4 - 1 = 3` },
        ]}
        check={<>The merged expected counts still add up to <M>{r`30 + 15 + 9 + 6 = 60`}</M>. A value of 2.0 with 3 degrees of freedom is below average, so the counts fit the probabilities well (<M>{r`p \approx 0.57`}</M>).</>}
      />
    ),
  },

  // ---- band 2 · Analyse ---------------------------------------------------------------
  {
    id: "m-b1",
    band: 2,
    statement: (
      <>A model is wrong on 24 of 200 cases from region A, 30 of 150 from region B and 21 of 150 from region C. Test
        whether its error rate depends on the region. The 95% point of <M>{String.raw`\chi^2_2`}</M> is 5.991.</>
    ),
    answer: String.raw`X^2 = 4.471;\ \ p = 0.107`,
    verify: "4.471, 0.107",
    solution: (
      <Solve
        idea={<>If the error rate doesn’t depend on the region, all three share the overall rate. So get that rate from all cases together, work out the expected wrong <strong>and</strong> right cases for each region, and add up six terms.</>}
        steps={[
          { do: <>If all three are equally good, they share one error rate. Work it out from all cases.</>, math: r`\frac{24 + 30 + 21}{500} = \frac{75}{500} = 0.15` },
          { do: <>Expected wrong, and expected right.</>, math: r`30, \ 22.5, \ 22.5 \qquad \text{and} \qquad 170, \ 127.5, \ 127.5` },
          { do: <>The differences are <M>{r`-6`}</M>, 7.5 and <M>{r`-1.5`}</M>, and the opposite for the right ones.</>, math: r`\frac{36}{30} + \frac{56.25}{22.5} + \frac{2.25}{22.5} = 1.2 + 2.5 + 0.1 = 3.8` },
          { do: <>The three terms for the right cases.</>, math: r`\frac{36}{170} + \frac{56.25}{127.5} + \frac{2.25}{127.5} = 0.2118 + 0.4412 + 0.0176 = 0.6706` },
          { do: <>Together, on <M>{r`(3 - 1)(2 - 1) = 2`}</M> degrees of freedom.</>, math: r`3.8 + 0.6706 \approx 4.471 < 5.991, \qquad p \approx 0.107` },
        ]}
        check={<>Region B has 20% errors against 15% overall. It alone brings <M>{r`2.5 + 0.44 = 2.94`}</M> of the 4.47. That looks suspicious, but with 150 cases such a gap can still be chance.</>}
      />
    ),
  },
  {
    id: "m-b2",
    band: 2,
    statement: (
      <>A labelling team checks 80 batches of 5 cases. The numbers of batches with 0, 1, 2, 3, 4 and 5 errors are 30, 30,
        15, 4, 1 and 0. Are these consistent with independent cases sharing one error rate? Estimate the rate from the
        counts, find the expected number of batches with 3 or more errors, merge where needed, and give{" "}
        <M>{String.raw`X^2`}</M> and its p-value.</>
    ),
    answer: String.raw`\hat p = 0.19;\ \ E_{3+} = 4.04;\ \ X^2 = 0.404;\ \ p = 0.525`,
    verify: "0.19, 4.04, 0.404, 0.525",
    solution: (
      <Solve
        idea={<>If cases are independent with one error rate, the number of errors in a batch of 5 is binomial. The rate isn’t given, so <strong>estimate it</strong> from the counts, and pay for it with one degree of freedom. Then compare counted and expected batches, merging the small ones.</>}
        steps={[
          { do: <>All errors, divided by all cases.</>, math: r`\hat p = \frac{0 \cdot 30 + 1 \cdot 30 + 2 \cdot 15 + 3 \cdot 4 + 4 \cdot 1}{80 \cdot 5} = \frac{76}{400} = 0.19` },
          { do: <>Expected batches: 80 times the binomial chances for 0, 1, 2, and 3 or more.</>, math: r`27.89, \quad 32.72, \quad 15.35, \quad 4.04` },
          { do: <>The last is below 5. Merge it with the one before.</>, math: r`E: 27.89, \ 32.72, \ 19.39 \qquad O: 30, \ 30, \ 20` },
          { do: <>The statistic, with the unrounded differences.</>, math: r`\frac{2.106^2}{27.89} + \frac{2.716^2}{32.72} + \frac{0.610^2}{19.39} = 0.1590 + 0.2254 + 0.0192 \approx 0.404` },
          { do: <>Three categories, minus one for the total, minus one for the estimated rate: 1 degree of freedom.</>, math: r`p \approx 0.525` },
        ]}
        check={<>The chance of no error in a batch is <M>{r`0.81^5 = 0.3487`}</M>, and <M>{r`80 \cdot 0.3487 = 27.89`}</M>. Right. If you forget the estimated rate and use 2 degrees of freedom, you get <M>{r`p = 0.817`}</M>: the test would pass too easily.</>}
      />
    ),
  },
  {
    id: "m-b3",
    band: 2,
    statement: (
      <>Your test set&rsquo;s table of class by right or wrong gave <M>{String.raw`X^2 = 0.989`}</M> on 500 cases. A team
        collects 20 times as many cases and finds exactly the same proportions in every cell. What is{" "}
        <M>{String.raw`X^2`}</M> now? What is the size of the association, <M>{String.raw`\varphi = \sqrt{X^2/n}`}</M>, in
        each case?</>
    ),
    answer: String.raw`X^2 = 19.77;\ \ \varphi = 0.0445 \text{ both times}`,
    verify: "19.77, 0.0445",
    solution: (
      <Solve
        idea={<>With the same proportions but 20 times as many cases, every count and every expected count is multiplied by 20. Put that into one term of the sum and see what happens. The <strong>size</strong> of the association, <M>{r`\varphi`}</M>, is made so that it doesn’t grow with the number of cases.</>}
        steps={[
          { do: <>One term with everything times 20.</>, math: r`\frac{(20O - 20E)^2}{20E} = \frac{400(O - E)^2}{20E} = 20 \cdot \frac{(O - E)^2}{E}` },
          { do: <>So the whole statistic is multiplied by 20. (0.9886 has one digit more.)</>, math: r`20 \cdot 0.9886 \approx 19.77` },
          { do: <>To compare sizes, divide by the number of cases and take the root. First for 500:</>, math: r`\sqrt{\frac{0.9886}{500}} \approx 0.0445` },
          { do: <>And for 10,000 cases. The size is the same, only the certainty has grown.</>, math: r`\sqrt{\frac{19.77}{10000}} \approx 0.0445` },
        ]}
        check={<>The <M>{r`p`}</M>-value falls from 0.32 to about 0.00001, although nothing about the pattern has changed. So a tiny <M>{r`p`}</M> says “this isn’t chance”, and not “this is important”. Always look at the size as well.</>}
      />
    ),
  },
  {
    id: "m-b4",
    band: 2,
    statement: (
      <>scikit-learn&rsquo;s <code>chi2</code> feature score treats a non-negative feature&rsquo;s values as counts: for
        each class it compares the feature&rsquo;s sum over that class&rsquo;s cases with the class&rsquo;s share of the
        overall sum. A feature sums to 300 over 200 class-0 cases and to 500 over 200 class-1 cases. Find the score. Then
        find it again after the feature is divided by 10, say by recording centimetres instead of millimetres.</>
    ),
    answer: String.raw`50;\ \ 5`,
    verify: "50, 5",
    solution: (
      <Solve
        idea={<>The score treats the <strong>sum of a feature</strong> as if it were a number of counted things. Both classes have the same number of cases, so you’d expect equal sums. Work it out, then divide everything by 10, and see what a change of units does to the score.</>}
        steps={[
          { do: <>The total is 800, so 400 is expected for each class. The difference is 100.</>, math: r`\frac{100^2}{400} + \frac{100^2}{400} = 25 + 25 = 50` },
          { do: <>After dividing by 10 the sums are 30 and 50, and 40 is expected.</>, math: r`\frac{10^2}{40} + \frac{10^2}{40} = 2.5 + 2.5 = 5` },
        ]}
        check={<>The same data, only in other units, and the score is ten times smaller. A real chi-squared test counts <strong>cases</strong>, and no change of units can alter those. So for measured features these scores aren’t tests. For word counts, where the values really are counts, the score makes sense.</>}
      />
    ),
  },

  // ---- band 3 · Hard ------------------------------------------------------------------
  {
    id: "m-c1",
    band: 3,
    statement: (
      <>When the claim is true, Pearson&rsquo;s <M>{String.raw`X^2`}</M> over <M>k</M> categories with probabilities{" "}
        <M>{String.raw`p_j`}</M> on <M>n</M> cases has mean <M>{String.raw`k - 1`}</M> and variance{" "}
        <M>{String.raw`2(k - 1) + \big(\sum_j 1/p_j - k^2 - 2k + 2\big)/n`}</M>, where <M>{String.raw`\chi^2_{k-1}`}</M> has{" "}
        <M>{String.raw`2(k - 1)`}</M>. Find the variance for ten equal tenths and 500 cases, and for five categories with
        probabilities 0.49, 0.49, 0.01, 0.005 and 0.005 and 100 cases. What do the rarest categories expect?</>
    ),
    hints: [
      <span key="h1">The largest terms of Σ 1/pⱼ come from the smallest pⱼ.</span>,
      <span key="h2">With every pⱼ = 1/k, Σ 1/pⱼ = k², and the correction is −2(k − 1)/n.</span>,
    ],
    answer: String.raw`17.964;\ \ 12.71 \text{ (against 8)};\ \ 0.5`,
    verify: "17.964, 12.71, 0.5",
    technique: "the correction is driven by Σ 1/pⱼ, so a single rare category is enough to give X² a heavier tail than its chi-squared",
    solution: (
      <Solve
        idea={<>The table’s variance <M>{r`2(k - 1)`}</M> is only right for large counts. The formula has a correction with <M>{r`\sum\tfrac{1}{p_j}`}</M>, and that becomes huge if some category is very rare. So work out both cases and compare with the table.</>}
        steps={[
          { do: <>Ten equal tenths: <M>{r`\sum\tfrac{1}{p_j} = 10 \cdot 10 = 100`}</M>, with <M>{r`k = 10`}</M>.</>, math: r`18 + \frac{100 - 100 - 20 + 2}{500} = 18 - 0.036 = 17.964` },
          { do: <>With five uneven categories, the rare ones make the sum large.</>, math: r`\frac{1}{0.49} + \frac{1}{0.49} + \frac{1}{0.01} + \frac{1}{0.005} + \frac{1}{0.005} = 2.041 + 2.041 + 100 + 200 + 200 = 504.08` },
          { do: <>With <M>{r`k = 5`}</M> and 100 cases.</>, math: r`8 + \frac{504.08 - 25 - 10 + 2}{100} = 8 + 4.7108 \approx 12.71` },
          { do: <>The rarest categories expect</>, math: r`100 \cdot 0.005 = 0.5 \text{ cases}` },
        ]}
        check={<>The table says 8, the truth is 12.71, so 59% more. The extra spread sits in the upper tail, and that’s where <M>{r`p`}</M>-values are read. So the test would reject too often. For equal bins the correction is tiny: 17.964 against 18.</>}
      />
    ),
  },
  {
    id: "m-c2",
    band: 3,
    statement: (
      <>Mendel&rsquo;s seed-shape experiment gave 5,474 round seeds and 1,850 wrinkled ones, where his theory predicts 3 :
        1. (a) Find <M>{String.raw`X^2`}</M>. (b) In 1936 Fisher added up the <M>{String.raw`X^2`}</M> of all of
        Mendel&rsquo;s experiments: 41.6 on 84 degrees of freedom. He treated{" "}
        <M>{String.raw`\sqrt{2X^2}`}</M> as normal with mean <M>{String.raw`\sqrt{2k - 1}`}</M> and standard deviation 1.
        How likely is a total this small or smaller if the counts were honest, by his approximation? Software gives the
        exact chi-squared tail; what is it?</>
    ),
    hints: [
      <span key="h1">A chi-squared on 84 degrees of freedom averages 84, with standard deviation √168 ≈ 13. Here the question is about the lower tail.</span>,
      <span key="h2">√(2 × 41.6) = 9.12 and √167 = 12.92.</span>,
    ],
    answer: String.raw`0.263;\ \ z = -3.80;\ \ 0.000072\ /\ 0.000029`,
    verify: "0.263, -3.80, 0.000072, 0.000029",
    technique: "a fit can be too good: independent chi-squareds and their degrees of freedom add, and the lower tail is read like the upper one",
    solution: (
      <Solve
        idea={<>Part (a) is an ordinary goodness-of-fit test. Part (b) looks at the <strong>other</strong> tail: can a fit be too good? If many honest experiments are added up, their total <M>{r`X^2`}</M> should be near the degrees of freedom. A total far <strong>below</strong> that is suspicious as well.</>}
        steps={[
          { do: <>7,324 seeds, expected 3 to 1.</>, math: r`5493 \text{ and } 1831, \qquad \text{difference } 19` },
          { do: <>The statistic of this experiment.</>, math: r`\frac{19^2}{5493} + \frac{19^2}{1831} = 0.0657 + 0.1972 \approx 0.263` },
          { do: <>Fisher’s approximation for the total: <M>{r`\sqrt{2X^2}`}</M> is normal around <M>{r`\sqrt{2k - 1}`}</M>.</>, math: r`z = \sqrt{83.2} - \sqrt{167} = 9.121 - 12.923 \approx -3.80` },
          { do: <>Read off how much of the bell curve lies below that.</>, math: r`\Phi(-3.80) \approx 0.000072` },
          { do: <>Software gives the exact tail.</>, math: r`0.000029` },
        ]}
        check={<>On average 84 would be expected, and it was 41.6. With the standard deviation <M>{r`\sqrt{168} \approx 12.96`}</M> that’s 3.3 standard deviations too low. So honest counts would come this close to the theory only once in about 35,000 tries. Fisher concluded that the numbers had been adjusted, and people still argue about how that happened.</>}
      />
    ),
  },
  {
    id: "m-c3",
    band: 3,
    statement: (
      <>Your 500 cases in the world&rsquo;s ten tenths of loss gave <M>{String.raw`X^2 = 22.2`}</M> on 9 degrees of
        freedom. Merged into fifths they are 95, 78, 102, 109, 116, and into halves 221 and 279. (a) Find{" "}
        <M>{String.raw`X^2`}</M> for the fifths and for the halves. (b) Show that merging two cells can never raise{" "}
        <M>{String.raw`X^2`}</M>. (c) Yet the halves give p = 0.0095 and the fifths p = 0.075. Why?</>
    ),
    hints: [
      <span key="h1">With a = O₁ − E₁ and b = O₂ − E₂, compare a²/E₁ + b²/E₂ with (a + b)²/(E₁ + E₂).</span>,
      <span key="h2">Cauchy–Schwarz: (a + b)² ≤ (a²/E₁ + b²/E₂)(E₁ + E₂).</span>,
    ],
    answer: String.raw`\text{fifths } 8.5;\ \ \text{halves } 6.728`,
    verify: "8.5, 6.728",
    technique: "Cauchy–Schwarz in Engel form: merging loses X² unless the cells deviate in proportion, and it also gives up degrees of freedom",
    solution: (
      <Solve
        idea={<>Three questions. First work out both statistics. Then show why merging can only lose. And then the surprise: a smaller <M>{r`X^2`}</M> can still give a smaller <M>{r`p`}</M>, because there are fewer <strong>degrees of freedom</strong> to compare it with.</>}
        steps={[
          { do: <>Fifths: 100 expected in each. The differences are <M>{r`-5, -22, 2, 9, 16`}</M>.</>, math: r`\frac{25 + 484 + 4 + 81 + 256}{100} = \frac{850}{100} = 8.5` },
          { do: <>Halves: 250 expected in each, with a difference of 29.</>, math: r`\frac{29^2}{250} + \frac{29^2}{250} = \frac{1682}{250} = 6.728` },
          { do: <>Merging two cells with the differences <M>{r`a`}</M> and <M>{r`b`}</M> gives <M>{r`\tfrac{(a + b)^2}{E_1 + E_2}`}</M>. By the Cauchy-Schwarz inequality that’s never more than the two terms before.</>, math: r`(a + b)^2 \le \left(\frac{a^2}{E_1} + \frac{b^2}{E_2}\right)(E_1 + E_2)` },
          { do: <>Why then the smaller <M>{r`p`}</M> for the halves? They keep 6.7 of the 22.2 on a single degree of freedom, where 3.84 is the cutoff. The fifths keep 8.5 on four, where it’s 9.49.</>, math: r`6.728 > 3.84, \qquad 8.5 < 9.49` },
        ]}
        check={<>Test the inequality with the first two fifths, <M>{r`-5`}</M> and <M>{r`-22`}</M>: merged <M>{r`\tfrac{27^2}{200} = 3.645`}</M>, apart <M>{r`0.25 + 4.84 = 5.09`}</M>. It got smaller. The excess of these data sits in the upper half, and halving puts it all into one comparison.</>}
      />
    ),
  },
  {
    id: "m-c4",
    band: 3,
    statement: (
      <>In the world the model&rsquo;s error rate in the five fifths of feature 0 is 0.061, 0.159, 0.263, 0.209 and 0.094;
        in its two halves 0.139 and 0.175; overall 0.157. On a test set of <M>n</M> cases,{" "}
        <M>{String.raw`E[X^2] \approx (k - 1) + \lambda`}</M> with{" "}
        <M>{String.raw`\lambda = n\sum_j w_j (r_j - \bar r)^2/\big(\bar r(1 - \bar r)\big)`}</M>, where{" "}
        <M>{String.raw`w_j`}</M> is slice <M>j</M>&rsquo;s share of the cases. For 500 cases, find{" "}
        <M>{String.raw`\lambda`}</M> with fifths and with halves, and the expected <M>{String.raw`X^2`}</M> each way.
        Which slicing finds the pattern?</>
    ),
    hints: [
      <span key="h1">Halves average the low fifths with the high ones: 0.139 and 0.175 are far closer than 0.061 and 0.263.</span>,
      <span key="h2">r̄(1 − r̄) = 0.157 × 0.843 = 0.13235, and wⱼ = 0.2 for fifths, 0.5 for halves.</span>,
    ],
    answer: String.raw`\lambda = 20.50 \text{ and } 1.224;\ \ E[X^2] \approx 24.50 \text{ and } 2.224`,
    verify: "20.50, 1.224, 24.50, 2.224",
    technique: "a test sees only the differences that survive the grouping: slicing in halves cancels a pattern that rises and falls",
    solution: (
      <Solve
        idea={<>If the claim is false, <M>{r`X^2`}</M> is on average <M>{r`(k - 1) + \lambda`}</M>. <M>{r`\lambda`}</M> measures how strong the pattern is <strong>in the slices you chose</strong>. A pattern that goes up and down again disappears if both parts fall into the same slice. So compare the two slicings.</>}
        steps={[
          { do: <>Every group shares the same variance, <M>{r`p(1 - p)`}</M>. Work it out once.</>, math: r`0.157 \cdot 0.843 \approx 0.13235` },
          { do: <>Fifths: the differences from 0.157 are <M>{r`-0.096`}</M>, 0.002, 0.106, 0.052 and <M>{r`-0.063`}</M>. Their squares add up to 0.027129.</>, math: r`\lambda = 500 \cdot 0.2 \cdot \frac{0.027129}{0.13235} \approx 20.50` },
          { do: <>The average statistic, with 4 degrees of freedom.</>, math: r`4 + 20.50 = 24.50` },
          { do: <>Halves: the differences are <M>{r`-0.018`}</M> and 0.018.</>, math: r`\lambda = 500 \cdot 0.5 \cdot \frac{2 \cdot 0.018^2}{0.13235} \approx 1.224, \qquad 1 + 1.224 = 2.224` },
        ]}
        check={<>For fifths, 24.5 is far beyond the cutoff 9.49, so the pattern is found nearly always. For halves, 2.2 is below 3.84, so it’s usually missed. The error rate rises to the middle and falls again, and with halves the two cancel. So the fifths find it.</>}
      />
    ),
  },
];
