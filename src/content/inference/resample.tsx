import { M, MathBlock } from "@/components/Math";
import type { Problem } from "@/components/Practice";

// Practice set for statistical-inference/when-there-is-no-formula, to the standard in docs/math-pedagogy-plan.md §5.
// Every `verify` field is parsed out of this file by scripts/math_check.py, which recomputes the answer from the
// statement and fails on a mismatch.
//
// Conventions, as the page states them: F1 is for class 1 at the 0.5 threshold, 2TP/(2TP + FP + FN); the AUC is
// the share of (positive, negative) pairs in which the positive scores higher, ties counting a half; a bootstrap
// resample draws n of the n cases with replacement; a permutation p-value is (1 + k)/(1 + B); z = 1.96.

export const RESAMPLE_PROBLEMS: Problem[] = [
  // ---- band 1 · Apply -----------------------------------------------------------------
  {
    id: "r-a1",
    band: 1,
    statement: (
      <>A test set of 400 cases has 340 right. With very many resamples, what standard deviation will the bootstrap
        accuracies have? Give the interval accuracy &plusmn; 1.96 of them.</>
    ),
    answer: String.raw`0.01785;\ \ 0.8150 \text{ to } 0.8850`,
    verify: "0.01785, 0.8150, 0.8850",
    solution: (
      <>
        <p>
          A resample&rsquo;s number right is binomial: 400 draws, each right with probability{" "}
          <M>{String.raw`\hat p = 0.85`}</M>, the share in the test set. So the resampled accuracy has standard deviation
        </p>
        <MathBlock>{String.raw`\begin{gathered} \sqrt{\frac{\hat p(1 - \hat p)}{n}} = \sqrt{\frac{0.85 \times 0.15}{400}} = 0.01785, \\ 0.85 \pm 1.96 \times 0.01785 = 0.8150 \text{ to } 0.8850. \end{gathered}`}</MathBlock>
        <p>
          <strong>Check:</strong> this is the plug-in standard error from the page on accuracy intervals. For an
          average of right and wrong, the bootstrap rediscovers the formula.
        </p>
      </>
    ),
  },
  {
    id: "r-a2",
    band: 1,
    statement: (
      <>A classifier on 250 cases has 80 true positives, 20 false positives, 30 false negatives and 120 true
        negatives. Find its precision, recall and F1.</>
    ),
    answer: String.raw`0.8,\ 0.7273,\ 0.7619`,
    verify: "0.8, 0.7273, 0.7619",
    solution: (
      <>
        <MathBlock>{String.raw`\begin{gathered} \text{precision} = \frac{80}{100} = 0.8, \qquad \text{recall} = \frac{80}{110} = 0.7273, \\ F_1 = \frac{2 \times 80}{2 \times 80 + 20 + 30} = \frac{160}{210} = 0.7619. \end{gathered}`}</MathBlock>
        <p>
          The 120 true negatives appear nowhere. F1 is a ratio of two counts that both vary from test set to test set,
          which is why it has no simple standard error.
        </p>
        <p>
          <strong>Check:</strong> F1 is the harmonic mean of precision and recall:{" "}
          <M>{String.raw`2 \times 0.8 \times 0.7273/(0.8 + 0.7273) = 0.7619`}</M>.
        </p>
      </>
    ),
  },
  {
    id: "r-a3",
    band: 1,
    statement: (
      <>Three positive cases score 0.9, 0.7 and 0.4; three negative cases score 0.8, 0.3 and 0.2. Find the AUC by
        counting pairs, and check it with the rank sum.</>
    ),
    answer: String.raw`7/9 = 0.778`,
    verify: "7/9",
    solution: (
      <>
        <p>
          There are 3 &times; 3 = 9 (positive, negative) pairs. The positive at 0.9 beats all three negatives; 0.7 beats
          0.3 and 0.2; 0.4 beats 0.3 and 0.2. That is 3 + 2 + 2 = 7 pairs won, so the AUC is 7/9 = 0.778.
        </p>
        <p>
          <strong>Check:</strong> ranked from lowest, the positives hold ranks 3, 4 and 6, sum 13. Subtracting the
          smallest possible sum, 1 + 2 + 3 = 6, leaves 7 pairs won.
        </p>
      </>
    ),
  },
  {
    id: "r-a4",
    band: 1,
    statement: (
      <>A permutation test uses 10,000 random swaps, and 37 of them give a lead at least as large as the observed one.
        What is the p-value? What would it be if none did?</>
    ),
    answer: String.raw`0.0038;\ \ 0.0001`,
    verify: "0.0038, 0.0001",
    solution: (
      <>
        <MathBlock>{String.raw`p = \frac{1 + 37}{1 + 10{,}000} = 0.0038, \qquad \frac{1 + 0}{10{,}001} = 0.0001.`}</MathBlock>
        <p>
          The observed arrangement is itself one of the arrangements the null allows, so it is counted: a random
          permutation test never reports p = 0.
        </p>
        <p>
          <strong>Check:</strong> 37/10,000 = 0.0037 without the added ones; with this many swaps the difference is in the
          fourth decimal.
        </p>
      </>
    ),
  },
  {
    id: "r-a5",
    band: 1,
    statement: (
      <>A test set&rsquo;s F1 is 0.70. Its bootstrap F1s have 2.5% point 0.58 and 97.5% point 0.76. Give the
        percentile interval and the basic interval.</>
    ),
    answer: String.raw`0.58 \text{ to } 0.76;\ \ 0.64 \text{ to } 0.82`,
    verify: "0.64, 0.82",
    solution: (
      <>
        <p>
          The percentile interval reads the two points directly: 0.58 to 0.76. The basic interval reflects them around
          the estimate:
        </p>
        <MathBlock>{String.raw`2 \times 0.70 - 0.76 = 0.64, \qquad 2 \times 0.70 - 0.58 = 0.82.`}</MathBlock>
        <p>
          The resamples spread 0.12 below the estimate and 0.06 above it. The percentile interval keeps that shape; the
          basic interval turns it over, reasoning that if resamples fall short of the sample by up to 0.12, the sample
          may fall short of the truth by as much.
        </p>
        <p>
          <strong>Check:</strong> both intervals are 0.18 wide; only their position differs.
        </p>
      </>
    ),
  },

  // ---- band 2 · Analyse ---------------------------------------------------------------
  {
    id: "r-b1",
    band: 2,
    statement: (
      <>A model predicts class 1 on 100 of 200 test cases, and 100 of the cases are class 1. It is right on 124. In a
        label-permutation test the labels are shuffled and the accuracy recomputed. Find the mean and standard deviation
        of the shuffled accuracy, and how many of those standard deviations 0.62 lies above the mean.</>
    ),
    answer: String.raw`0.5,\ 0.03544,\ 3.386`,
    verify: "0.5, 0.03544, 3.386",
    solution: (
      <>
        <p>
          After shuffling, the number <M>K</M> of predicted-1 cases that are labelled 1 is hypergeometric: 100 draws from
          200 cases of which 100 are class 1. The predicted-0 cases then have <M>{String.raw`100 - K`}</M> class-1 labels,
          so the number right is <M>{String.raw`K + (100 - (100 - K)) = 2K`}</M> and the accuracy is{" "}
          <M>{String.raw`K/100`}</M>.
        </p>
        <MathBlock>{String.raw`\begin{gathered} E[K] = 100 \times \tfrac{100}{200} = 50, \qquad \text{Var}(K) = 100 \times \tfrac12 \times \tfrac12 \times \tfrac{100}{199} = 12.56, \\ \text{sd of the accuracy} = \frac{\sqrt{12.56}}{100} = 0.03544, \qquad \frac{0.62 - 0.5}{0.03544} = 3.386. \end{gathered}`}</MathBlock>
        <p>
          The test answers &ldquo;does the model use the features at all?&rdquo; Almost any model passes it, which is why
          it says little about how good the model is.
        </p>
        <p>
          <strong>Check:</strong> labels drawn independently, each 1 with probability one half, would give{" "}
          <M>{String.raw`\text{Var}(K) = 25`}</M> and an sd of 0.05. A shuffle keeps exactly 100 ones, which roughly halves
          the variance: the factor 100/199.
        </p>
      </>
    ),
  },
  {
    id: "r-b2",
    band: 2,
    statement: (
      <>On your test set only the model is right on 20 cases and only the challenger on 39. Under random swaps, the
        challenger&rsquo;s lead in right answers is <M>{String.raw`2X - 59`}</M> with{" "}
        <M>{String.raw`X \sim \text{Binomial}(59, \tfrac12)`}</M>. Find its standard deviation, the observed lead in
        those units, and the two-sided p-value on the normal curve.</>
    ),
    answer: String.raw`7.681,\ 2.474,\ 0.0134`,
    verify: "7.681, 2.474, 0.0134",
    solution: (
      <>
        <MathBlock>{String.raw`\begin{gathered} \text{sd}(2X - 59) = 2\sqrt{59 \times \tfrac14} = \sqrt{59} = 7.681, \\ z = \frac{39 - 20}{7.681} = 2.474, \qquad p = 2\Phi(-2.474) = 0.0134. \end{gathered}`}</MathBlock>
        <p>
          Only the 59 cases where the two disagree can change under a swap; on the other 441 swapping two equal
          verdicts does nothing. The exact tail gives 0.0183, and the 10,000 random swaps in the cell gave 0.0164.
        </p>
        <p>
          <strong>Check:</strong> with a continuity correction, <M>{String.raw`(19 - 1)/7.681 = 2.343`}</M> and p = 0.019,
          next to the exact value.
        </p>
      </>
    ),
  },
  {
    id: "r-b3",
    band: 2,
    statement: (
      <>Hanley and McNeil&rsquo;s formula gives the standard error of an AUC <M>A</M> from <M>{String.raw`n_1`}</M>{" "}
        positives and <M>{String.raw`n_0`}</M> negatives:
        <MathBlock>{String.raw`\begin{gathered} \text{SE}^2 = \frac{A(1 - A) + (n_1 - 1)(Q_1 - A^2) + (n_0 - 1)(Q_2 - A^2)}{n_1 n_0}, \\ Q_1 = \frac{A}{2 - A}, \qquad Q_2 = \frac{2A^2}{1 + A}. \end{gathered}`}</MathBlock>
        Your test set has <M>{String.raw`A = 0.8854`}</M>, 257 positives and 243 negatives. Find the standard error and
        compare it with the bootstrap&rsquo;s 0.0158.</>
    ),
    answer: String.raw`0.0151`,
    verify: "0.0151",
    solution: (
      <>
        <MathBlock>{String.raw`\begin{gathered} Q_1 = \frac{0.8854}{1.1146} = 0.7944, \quad Q_2 = \frac{2 \times 0.7839}{1.8854} = 0.8316, \quad A^2 = 0.7839, \\ \text{SE}^2 = \frac{0.1015 + 256 \times 0.0104 + 242 \times 0.0476}{257 \times 243} = \frac{14.31}{62{,}451} = 0.000229, \quad \text{SE} = 0.0151. \end{gathered}`}</MathBlock>
        <p>
          A formula exists after all, but <M>{String.raw`Q_1`}</M> and <M>{String.raw`Q_2`}</M> come from assuming the two
          classes&rsquo; scores have exponential-shaped distributions. Here it lands 4% below the bootstrap.
        </p>
        <p>
          <strong>Check:</strong> over fresh 500-case test sets the AUC&rsquo;s real spread is 0.0143; both estimates are
          the right size.
        </p>
      </>
    ),
  },
  {
    id: "r-b4",
    band: 2,
    statement: (
      <>A permutation test&rsquo;s true p-value is near 0.05. How many random permutations make the standard error of
        the estimated p-value 0.0025?</>
    ),
    answer: String.raw`7{,}600`,
    verify: "7600",
    solution: (
      <>
        <p>
          Each permutation either reaches the observed statistic or does not, with probability <M>p</M>, so the share
          that do has standard error <M>{String.raw`\sqrt{p(1 - p)/B}`}</M>:
        </p>
        <MathBlock>{String.raw`B = \frac{p(1 - p)}{\text{SE}^2} = \frac{0.05 \times 0.95}{0.0025^2} = 7{,}600.`}</MathBlock>
        <p>
          Then an estimate of 0.045 or 0.055 is two standard errors from 0.05. With 1,000 permutations the standard error is
          0.0069, and a reported 0.04 says little about which side of 0.05 the test is on.
        </p>
        <p>
          <strong>Check:</strong> <M>{String.raw`\sqrt{0.0475/7600} = 0.0025`}</M>.
        </p>
      </>
    ),
  },

  // ---- band 3 · Hard ------------------------------------------------------------------
  {
    id: "r-c1",
    band: 3,
    statement: (
      <>With very many resamples, the bootstrap standard deviation of a sample mean is{" "}
        <M>{String.raw`\hat\sigma/\sqrt n`}</M>, where <M>{String.raw`\hat\sigma^2`}</M> divides by <M>n</M>. By what
        factor is it smaller than <M>{String.raw`s/\sqrt n`}</M> when <M>{String.raw`n = 10`}</M>? From what <M>n</M> on
        is the shortfall under 1%?</>
    ),
    hints: [
      <span key="h1">Write <M>{String.raw`\hat\sigma^2`}</M> in terms of <M>{String.raw`s^2`}</M>.</span>,
      <span key="h2">You need <M>{String.raw`\sqrt{(n - 1)/n} \ge 0.99`}</M>.</span>,
    ],
    answer: String.raw`0.9487;\ \ n \ge 51`,
    verify: "0.9487, 51",
    solution: (
      <>
        <p>
          A resample draws <M>n</M> values independently from the sample, each with mean <M>{String.raw`\bar x`}</M> and
          variance <M>{String.raw`\hat\sigma^2 = \tfrac1n\sum(x_i - \bar x)^2 = \tfrac{n - 1}{n}s^2`}</M>. So
        </p>
        <MathBlock>{String.raw`\begin{gathered} \frac{\hat\sigma/\sqrt n}{s/\sqrt n} = \sqrt{\frac{n - 1}{n}} = \sqrt{0.9} = 0.9487 \text{ at } n = 10; \\ \sqrt{\frac{n - 1}{n}} \ge 0.99 \iff \frac1n \le 0.0199 \iff n \ge 50.25. \end{gathered}`}</MathBlock>
        <p>
          From <M>{String.raw`n = 51`}</M> on. The bootstrap is the plug-in principle: it treats the sample as the
          population, so it inherits the plug-in variance with its divisor <M>n</M>, the estimator the page on bias
          showed runs low. At the sizes of a test set the difference is negligible; at ten values it is 5%.
        </p>
        <p>
          <strong>Check:</strong> at <M>{String.raw`n = 50`}</M>, <M>{String.raw`\sqrt{0.98} = 0.98995`}</M>, just short of
          0.99.
        </p>
      </>
    ),
  },
  {
    id: "r-c2",
    band: 3,
    statement: (
      <>In one bootstrap resample of your 500 cases, what is the probability that a given case is not drawn at all?
        How many different cases does a resample contain on average?</>
    ),
    hints: [
      <span key="h1">Each of the 500 draws misses the case with probability <M>{String.raw`1 - 1/500`}</M>.</span>,
      <span key="h2">Add up, over the 500 cases, the probability that each one is present.</span>,
    ],
    answer: String.raw`0.3675;\ \ 316.2`,
    verify: "0.3675, 316.2",
    solution: (
      <>
        <MathBlock>{String.raw`\Big(1 - \frac{1}{500}\Big)^{500} = e^{500 \ln 0.998} = e^{-1.001} = 0.3675, \qquad 500 \times (1 - 0.3675) = 316.2.`}</MathBlock>
        <p>
          The second step adds the 500 indicators &ldquo;case <M>i</M> is present&rdquo;, each with mean 0.6325; their sum
          has mean 316.2 whatever the dependence between them. A resample holds about 63% of the cases, many of them
          twice or more, and that duplication is what makes it vary like a fresh test set.
        </p>
        <p>
          <strong>Check:</strong> as <M>n</M> grows, <M>{String.raw`(1 - 1/n)^n \to e^{-1} = 0.3679`}</M>; at 500 the value
          is already within 0.0004 of it.
        </p>
      </>
    ),
  },
  {
    id: "r-c3",
    band: 3,
    statement: (
      <>Use the formula in problem 8 with 15 positives and 15 negatives. Find the standard error of the AUC when the
        true AUC is 0.90 and when a lucky test set shows 0.985. Why do the bootstrap intervals of 30-case test sets miss
        the world&rsquo;s 0.901 mostly by lying above it?</>
    ),
    hints: [
      <span key="h1">Work out <M>{String.raw`Q_1`}</M>, <M>{String.raw`Q_2`}</M> and <M>{String.raw`A^2`}</M> at each value
        first.</span>,
      <span key="h2">The bootstrap measures the spread around the test set&rsquo;s own AUC, not around the truth.</span>,
    ],
    answer: String.raw`0.0597;\ \ 0.0231`,
    verify: "0.0597, 0.0231",
    solution: (
      <>
        <MathBlock>{String.raw`\begin{gathered} A = 0.90:\ \ \text{SE}^2 = \frac{0.09 + 14(0.8182 - 0.81) + 14(0.8526 - 0.81)}{225} \\ = \frac{0.8014}{225}, \qquad \text{SE} = 0.0597; \\ A = 0.985:\ \ \text{SE}^2 = \frac{0.0148 + 14(0.97044 - 0.97023) + 14(0.97756 - 0.97023)}{225} \\ = \frac{0.1205}{225}, \qquad \text{SE} = 0.0231. \end{gathered}`}</MathBlock>
        <p>
          The spread of an AUC shrinks as it nears 1, because there is less room above it. A test set that happens to
          rank its 30 cases almost perfectly also looks precise: its resamples spread about 0.023, so its interval runs
          roughly from 0.94 to 1 and cannot reach 0.90. An unlucky test set at 0.78 gets a wide interval and still
          covers. Misses therefore come almost all from the lucky side.
        </p>
        <p>
          <strong>Check:</strong> over 2,000 test sets of 30, the luckiest tenth averaged AUC 0.985 with intervals 0.056
          wide, the unluckiest tenth 0.783 with intervals 0.36 wide; 10.2% of intervals lay above the truth and 0.65%
          below it. The same thing happens to the plug-in interval for an accuracy near 100%.
        </p>
      </>
    ),
  },
  {
    id: "r-c4",
    band: 3,
    statement: (
      <>A permutation test draws <M>B</M> random permutations, and the null is true, so the observed statistic and the{" "}
        <M>B</M> permuted ones are exchangeable with no ties. With <M>{String.raw`B = 99`}</M>, what is the chance that{" "}
        <M>{String.raw`p = (1 + k)/(1 + B) \le 0.05`}</M>? With <M>{String.raw`B = 10`}</M>, what is the chance that the
        version without the ones, <M>{String.raw`k/B`}</M>, is at most 0.05?</>
    ),
    hints: [
      <span key="h1">The observed statistic&rsquo;s rank among the <M>{String.raw`B + 1`}</M> values is equally likely to
        be any of them.</span>,
      <span key="h2">With <M>{String.raw`B = 10`}</M>, <M>{String.raw`k/10 \le 0.05`}</M> only when <M>{String.raw`k = 0`}</M>.</span>,
    ],
    answer: String.raw`0.05;\ \ 1/11 = 0.0909`,
    verify: "0.05, 0.0909",
    solution: (
      <>
        <p>
          Let <M>k</M> be how many permuted statistics are at least the observed one. By exchangeability the observed
          value is equally likely to sit at any of the <M>{String.raw`B + 1`}</M> ranks, so <M>k</M> is uniform on{" "}
          <M>{String.raw`0, 1, \dots, B`}</M>.
        </p>
        <MathBlock>{String.raw`\begin{gathered} B = 99:\ \ \frac{1 + k}{100} \le 0.05 \iff k \le 4, \qquad P = \frac{5}{100} = 0.05; \\ B = 10:\ \ \frac{k}{10} \le 0.05 \iff k = 0, \qquad P = \frac{1}{11} = 0.0909. \end{gathered}`}</MathBlock>
        <p>
          The ones make the test exact: it rejects a true null with probability at most <M>{String.raw`\alpha`}</M> for any{" "}
          <M>B</M>. Leaving them out lets a small <M>B</M> reject 9% of the time at a nominal 5%.
        </p>
        <p>
          <strong>Check:</strong> with the ones and <M>{String.raw`B = 10`}</M>, <M>{String.raw`(1 + k)/11 \le 0.05`}</M>{" "}
          never holds, since the smallest possible p is 1/11: ten permutations cannot reject at 5% at all.
        </p>
      </>
    ),
  },
];
