import { M, MathBlock } from "@/components/Math";
import type { Problem } from "@/components/Practice";

// Practice set for statistical-inference/chi-squared-tests, to the standard in docs/math-pedagogy-plan.md §5. Every
// `verify` field is parsed out of this file by scripts/math_check.py, which recomputes the answer from the
// statement and fails on a mismatch.
//
// Conventions, as the page states them: X² = Σ(O − E)²/E; goodness of fit E = np on k − 1 − m degrees of freedom
// (m parameters estimated from the counts); independence E = row total × column total / n on (r − 1)(c − 1).
// Quantiles of chi-squared are quoted in the statement whenever a problem needs one; p-values in solutions come
// from software.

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
      <>
        <MathBlock>{String.raw`\begin{gathered} E = 160,\ 120,\ 80,\ 40, \\ X^2 = \frac{18^2}{160} + \frac{8^2}{120} + \frac{10^2}{80} + \frac{0^2}{40} = 2.025 + 0.533 + 1.25 + 0 = 3.808 < 7.815. \end{gathered}`}</MathBlock>
        <p>Not rejected; software gives p = 0.283. Four categories, nothing estimated: 3 degrees of freedom.</p>
        <p>
          <strong>Check:</strong> a chi-squared on 3 degrees of freedom averages 3, so 3.8 is an ordinary value.
        </p>
      </>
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
      <>
        <MathBlock>{String.raw`\begin{gathered} 57 \text{ wrong of } 300: \quad E_{\text{phone, wrong}} = \frac{120 \times 57}{300} = 22.8, \\ \text{and } 97.2,\ 34.2,\ 145.8 \text{ for the others}, \\ X^2 = 7.2^2\left(\frac{1}{22.8} + \frac{1}{97.2} + \frac{1}{34.2} + \frac{1}{145.8}\right) = 51.84 \times 0.09025 = 4.678 > 3.841. \end{gathered}`}</MathBlock>
        <p>
          Rejected, p = 0.0305. In a 2 &times; 2 table every <M>{String.raw`|O - E|`}</M> is the same, here 7.2, because
          the margins are fixed.
        </p>
        <p>
          <strong>Check:</strong> the error rates are 25% and 15%; the pooled two-proportion test gives{" "}
          <M>{String.raw`z = 0.10/0.04623 = 2.163`}</M>, and <M>{String.raw`2.163^2 = 4.678`}</M>.
        </p>
      </>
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
      <>
        <MathBlock>{String.raw`(4-1)(6-1) = 15, \qquad 12 - 1 - 2 = 9, \qquad (2-1)(2-1) = 1.`}</MathBlock>
        <p>Every quantity estimated from the counts costs one, on top of the one the fixed total costs.</p>
        <p>
          <strong>Check:</strong> for (a), the 24 cells less the fixed total leave 23; the margins estimate 3 row shares
          and 5 column shares, and <M>{String.raw`23 - 8 = 15`}</M>.
        </p>
      </>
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
      <>
        <MathBlock>{String.raw`X^2 = \frac{24^2}{200} + \frac{24^2}{200} = 5.76, \qquad z = \frac{224 - 200}{\sqrt{400 \times \tfrac14}} = \frac{24}{10} = 2.4.`}</MathBlock>
        <p>
          <M>{String.raw`2.4^2 = 5.76`}</M>: with two categories the chi-squared test is the two-sided z-test, squared.
        </p>
        <p>
          <strong>Check:</strong> the 95% point of <M>{String.raw`\chi^2_1`}</M>, 3.841, is <M>{String.raw`1.96^2`}</M>.
        </p>
      </>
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
      <>
        <MathBlock>{String.raw`\begin{gathered} E = 30,\ 15,\ 9,\ 3.6,\ 2.4 \;\to\; 30,\ 15,\ 9,\ 6, \qquad O = 27,\ 18,\ 7,\ 8, \\ X^2 = \frac{9}{30} + \frac{9}{15} + \frac{4}{9} + \frac{4}{6} = 2.011 \text{ on } 4 - 1 = 3 \text{ df}. \end{gathered}`}</MathBlock>
        <p>p = 0.570. Merge neighbouring bands, so that the merged category still means something.</p>
        <p>
          <strong>Check:</strong> the merged expected counts still add to 60, as they must.
        </p>
      </>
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
      <>
        <MathBlock>{String.raw`\begin{gathered} \tfrac{75}{500} = 0.15: \quad E_{\text{wrong}} = 30,\ 22.5,\ 22.5, \qquad E_{\text{right}} = 170,\ 127.5,\ 127.5, \\ X^2 = \frac{36}{30} + \frac{36}{170} + \frac{56.25}{22.5} + \frac{56.25}{127.5} + \frac{2.25}{22.5} + \frac{2.25}{127.5} = 4.471 < 5.991. \end{gathered}`}</MathBlock>
        <p>Not shown at 0.05: p = 0.107, on <M>{String.raw`(3-1)(2-1) = 2`}</M> degrees of freedom.</p>
        <p>
          <strong>Check:</strong> region B, at 20% against 15% overall, contributes 2.94 of the 4.47.
        </p>
      </>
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
      <>
        <MathBlock>{String.raw`\begin{gathered} \hat p = \frac{30 + 30 + 12 + 4}{400} = 0.19, \\ 80 \times \text{Bin}(5, 0.19) = 27.89,\ 32.72,\ 15.35,\ 4.04 \ (0, 1, 2, 3{+}), \\ \text{merge } 2{+}{:}\ O = 30,\ 30,\ 20, \quad E = 27.89,\ 32.72,\ 19.39, \\ X^2 = \frac{2.106^2}{27.89} + \frac{2.716^2}{32.72} + \frac{0.610^2}{19.39} = 0.404. \end{gathered}`}</MathBlock>
        <p>
          Three categories, less one for the total and one for the estimated rate: 1 degree of freedom, p = 0.525. The
          batches look like independent cases.
        </p>
        <p>
          <strong>Check:</strong> forgetting the estimated rate would use 2 degrees of freedom and give p = 0.817, an even
          easier pass. A test that always passes more easily than it should is not cautious; it is blunt.
        </p>
      </>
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
      <>
        <MathBlock>{String.raw`\begin{gathered} \frac{(20O - 20E)^2}{20E} = 20\,\frac{(O - E)^2}{E} \;\Rightarrow\; X^2 = 20 \times 0.989 = 19.77, \\ \varphi = \sqrt{\frac{0.989}{500}} = \sqrt{\frac{19.77}{10{,}000}} = 0.0445. \end{gathered}`}</MathBlock>
        <p>
          The same pattern goes from p = 0.32 to p &asymp; 0.00001. <M>{String.raw`X^2`}</M> grows with <M>n</M>; the
          association it measures does not.
        </p>
        <p>
          <strong>Check:</strong> the world&rsquo;s error rates, 18.1% and 13.3%, give <M>{String.raw`\varphi = 0.067`}</M>:
          a large enough test set will always find that gap. Whether 4.8 points matters is a question about the model,
          not about <M>{String.raw`X^2`}</M>.
        </p>
      </>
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
      <>
        <MathBlock>{String.raw`\begin{gathered} E = 400,\ 400: \quad \frac{100^2}{400} + \frac{100^2}{400} = 50 \quad (p = 1.5 \times 10^{-12}), \\ E = 40,\ 40: \quad \frac{10^2}{40} + \frac{10^2}{40} = 5 \quad (p = 0.025). \end{gathered}`}</MathBlock>
        <p>
          Multiplying a feature by <M>c</M> multiplies its score by <M>c</M>. A real chi-squared statistic is built from
          counts of cases, which no change of units can alter, so these p-values are not tests for measured features.
        </p>
        <p>
          <strong>Check:</strong> for word counts in documents, the use the score was built for, the values really are
          counts, and ranking features by it is reasonable.
        </p>
      </>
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
      <>
        <MathBlock>{String.raw`\begin{gathered} \text{tenths: } 18 + \frac{100 - 100 - 20 + 2}{500} = 17.964, \\ \text{rare: } \sum \frac{1}{p_j} = 2.04 + 2.04 + 100 + 200 + 200 = 504.08, \\ 8 + \frac{504.08 - 25 - 10 + 2}{100} = 12.71. \end{gathered}`}</MathBlock>
        <p>
          The rarest categories expect 0.5 cases each, and the variance is 59% larger than the chi-squared&rsquo;s. The
          extra spread sits in the upper tail, where p-values are read, so the test rejects more often than it says. Equal
          bins hardly suffer; one category with an expected count below 1 does.
        </p>
        <p>
          <strong>Check:</strong> the page&rsquo;s 20,000 random test sets gave a variance of 18.24 for the tenths, within
          sampling noise of 17.964.
        </p>
      </>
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
      <>
        <MathBlock>{String.raw`\begin{gathered} E = 5493,\ 1831: \quad X^2 = \frac{19^2}{5493} + \frac{19^2}{1831} = 0.066 + 0.197 = 0.263, \\ z = \sqrt{83.2} - \sqrt{167} = 9.122 - 12.923 = -3.80, \qquad \Phi(-3.80) = 0.000072. \end{gathered}`}</MathBlock>
        <p>
          One experiment fits well (p = 0.61). All of them together fit too well: honest counts would come this close to
          the theory about once in 14,000 tries by Fisher&rsquo;s approximation, and once in 35,000 by the exact tail,
          0.000029. Fisher reported the complement, 0.99993, and concluded that the data had been adjusted to agree with
          what Mendel expected; how that happened has been argued over ever since.
        </p>
        <p>
          <strong>Check:</strong> 41.6 is <M>{String.raw`(41.6 - 84)/\sqrt{168} = -3.3`}</M> standard deviations below
          the mean. A chi-squared&rsquo;s lower tail is shorter than a normal&rsquo;s, so the exact chance is smaller still.
        </p>
      </>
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
      <>
        <MathBlock>{String.raw`\begin{gathered} \text{fifths: } \frac{25 + 484 + 4 + 81 + 256}{100} = 8.5 \text{ on 4 df}, \qquad \text{halves: } \frac{29^2}{250} \times 2 = 6.728 \text{ on 1 df}, \\ (a + b)^2 = \Big(\tfrac{a}{\sqrt{E_1}}\sqrt{E_1} + \tfrac{b}{\sqrt{E_2}}\sqrt{E_2}\Big)^2 \le \Big(\frac{a^2}{E_1} + \frac{b^2}{E_2}\Big)(E_1 + E_2). \end{gathered}`}</MathBlock>
        <p>
          So merged, the pair contributes no more than it did apart, with equality only when{" "}
          <M>{String.raw`a/E_1 = b/E_2`}</M>. But the p-value depends on the degrees of freedom too. The halves keep 6.7 of
          the 22.2 on one degree of freedom, where the 95% point is 3.84; the fifths keep 8.5 on four, where it is 9.49.
          Your test set&rsquo;s excess sits in the upper half (the 73), and halving concentrates it into a single
          comparison.
        </p>
        <p>
          <strong>Check:</strong> the cell prints p = 0.0095 for the halves and 0.0749 for the fifths.
        </p>
      </>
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
      <>
        <MathBlock>{String.raw`\begin{gathered} \text{fifths: } 500 \times 0.2 \times \frac{0.096^2 + 0.002^2 + 0.106^2 + 0.052^2 + 0.063^2}{0.13235} \\ = 100 \times \frac{0.02713}{0.13235} = 20.50, \\ \text{halves: } 500 \times 0.5 \times \frac{2 \times 0.018^2}{0.13235} = 1.224. \end{gathered}`}</MathBlock>
        <p>
          With fifths <M>{String.raw`X^2`}</M> averages about 24.5, far past the 95% point of{" "}
          <M>{String.raw`\chi^2_4`}</M>, 9.49. With halves it averages 2.2, below the 3.84 of{" "}
          <M>{String.raw`\chi^2_1`}</M>: the rise and the fall land in the same half and cancel. Seen in fifths, the
          pattern is 17 times stronger.
        </p>
        <p>
          <strong>Check:</strong> the lab&rsquo;s 20,000 test sets of 500 average 24.28 with fifths and 2.23 with halves,
          and reject 97.7% and 20.1% of the time.
        </p>
      </>
    ),
  },
];
