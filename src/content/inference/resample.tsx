import { Solve } from "@/components/Solve";
import { M, MathBlock } from "@/components/Math";
import type { Problem } from "@/components/Practice";

// Practice set for statistical-inference/when-there-is-no-formula, to the standard in docs/math-pedagogy-plan.md §5.
// Every `verify` field is parsed out of this file by scripts/math_check.py, which recomputes the answer from the
// statement and fails on a mismatch.
//
// Conventions, as the page states them: F1 is for class 1 at the 0.5 threshold, 2TP/(2TP + FP + FN); the AUC is
// the share of (positive, negative) pairs in which the positive scores higher, ties counting a half; a bootstrap
// resample draws n of the n cases with replacement; a permutation p-value is (1 + k)/(1 + B); z = 1.96.

const r = String.raw;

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
      <Solve
        idea={<>The <strong>bootstrap</strong> draws new test sets from your own test set, with putting back. In each draw a case is right with the chance that the share in your set has, 0.85. So the number right in a resample is binomial, and you know its spread without drawing anything.</>}
        steps={[
          { do: <>First the share of right answers.</>, math: r`\frac{340}{400} = 0.85` },
          { do: <>The standard deviation of the resampled accuracy.</>, math: r`\sqrt{\frac{0.85 \cdot 0.15}{400}} \approx 0.01785` },
          { do: <>1.96 of them to both sides.</>, math: r`0.85 - 0.03499 \approx 0.8150, \qquad 0.85 + 0.03499 \approx 0.8850` },
        ]}
        check={<>That’s exactly the ordinary formula for the standard error of an accuracy. So for a simple share you don’t need the bootstrap. Its use begins where there’s no formula, like for F1 or the AUC.</>}
      />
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
      <Solve
        idea={<><strong>Precision</strong>: of those that the model called positive, how many are? <strong>Recall</strong>: of the real positives, how many did it find? <strong>F1</strong> combines the two into one number. The true negatives appear in none of them.</>}
        steps={[
          { do: <>Called positive: <M>{r`80 + 20 = 100`}</M>.</>, math: r`\frac{80}{100} = 0.8` },
          { do: <>Really positive: <M>{r`80 + 30 = 110`}</M>.</>, math: r`\frac{80}{110} \approx 0.7273` },
          { do: <>F1: twice the hits, over twice the hits plus both kinds of errors.</>, math: r`\frac{2 \cdot 80}{2 \cdot 80 + 20 + 30} = \frac{160}{210} \approx 0.7619` },
        ]}
        check={<>F1 is the harmonic mean of the two: <M>{r`\tfrac{2 \cdot 0.8 \cdot 0.7273}{0.8 + 0.7273} = 0.7619`}</M>. It lies between them, a little closer to the smaller one.</>}
      />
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
      <Solve
        idea={<>The <strong>AUC</strong> is a chance: pick a random positive and a random negative case. How often does the positive one get the higher score? With few cases, just count all the pairs.</>}
        steps={[
          { do: <>Every positive case meets every negative one.</>, math: r`3 \cdot 3 = 9` },
          { do: <>0.9 beats all three negatives (0.8, 0.3, 0.2). 0.7 beats 0.3 and 0.2. 0.4 beats 0.3 and 0.2.</>, math: r`3 + 2 + 2 = 7` },
          { do: <>The AUC is the share of the pairs that are won.</>, math: r`\frac79 \approx 0.778` },
        ]}
        check={<>With ranks: sort all six from low to high: 0.2, 0.3, 0.4, 0.7, 0.8, 0.9. The positives have the ranks 3, 4 and 6, with the sum 13. Take away the smallest possible sum, <M>{r`1 + 2 + 3 = 6`}</M>: 7 pairs.</>}
      />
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
      <Solve
        idea={<>A <strong>permutation test</strong> asks: if the labels (or the two models) could be swapped freely, how often would the lead be at least this large? The arrangement you really saw is one of the possible ones as well, so it counts too: 1 on top and 1 below.</>}
        steps={[
          { do: <>The observed lead counts as one more swap, on top and below.</>, math: r`\frac{1 + 37}{1 + 10000} = \frac{38}{10001} \approx 0.0038` },
          { do: <>If none of the swaps reaches the lead, only the observed one is left on top.</>, math: r`\frac{1}{10001} \approx 0.0001` },
        ]}
        check={<>Without the added 1, the second would be 0, and a chance of exactly 0 can’t be true: at least the arrangement you saw is possible. So the smallest value that such a test can report is about one over the number of swaps.</>}
      />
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
      <Solve
        idea={<>Two ways to turn bootstrap values into an interval. The <strong>percentile</strong> interval just reads off the two points. The <strong>basic</strong> interval reasons like this: if resamples stray by so much from my sample, then my sample strays by as much from the truth, in the <strong>opposite</strong> direction. So it mirrors the points.</>}
        steps={[
          { do: <>The percentile interval simply takes the two points as they are.</>, math: r`0.58 \quad \text{to} \quad 0.76` },
          { do: <>Basic, lower end: mirror the upper point.</>, math: r`2 \cdot 0.70 - 0.76 = 0.64` },
          { do: <>Basic, upper end: mirror the lower point.</>, math: r`2 \cdot 0.70 - 0.58 = 0.82` },
        ]}
        check={<>Both are 0.18 wide. The resamples reached 0.12 down and 0.06 up. The percentile interval keeps that shape, the basic one turns it over: 0.06 down and 0.12 up.</>}
      />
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
      <Solve
        idea={<>If you shuffle the labels, any link between features and labels is gone. So the shuffled accuracy shows what pure chance gives. The number of matches is hypergeometric: drawing without putting back. Then see how far the real 124 is from that.</>}
        steps={[
          { do: <>Let <M>{r`K`}</M> be the predicted 1s that really are 1. By symmetry the number right is <M>{r`2K`}</M>, and the accuracy is <M>{r`\tfrac{2K}{200} = \tfrac{K}{100}`}</M>. <M>{r`K`}</M> has the mean</>, math: r`100 \cdot \frac{100}{200} = 50 \quad\Rightarrow\quad \text{mean accuracy } 0.5` },
          { do: <>The variance of <M>{r`K`}</M>, with the factor for not putting back.</>, math: r`100 \cdot \frac12 \cdot \frac12 \cdot \frac{200 - 100}{200 - 1} = 25 \cdot \frac{100}{199} \approx 12.563` },
          { do: <>The standard deviation of the accuracy.</>, math: r`\frac{\sqrt{12.563}}{100} \approx 0.03544` },
          { do: <>See how many standard deviations 0.62 lies above the mean, 0.5.</>, math: r`\frac{0.62 - 0.5}{0.035444} \approx 3.386` },
        ]}
        check={<>3.4 standard deviations: the model does use the features. But that’s a low bar. Almost any model passes it, so it says little about how <strong>good</strong> the model is.</>}
      />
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
      <Solve
        idea={<>Swapping the two models on a case changes something only where they disagree. So only those 59 cases matter, and each swap is a coin flip. The lead is “heads minus tails” of 59 flips.</>}
        steps={[
          { do: <>The lead is <M>{r`2X - 59`}</M>. The factor 2 doubles the standard deviation.</>, math: r`2 \cdot \sqrt{59 \cdot \frac14} = \sqrt{59} \approx 7.681` },
          { do: <>Divide the observed lead by its standard deviation.</>, math: r`z = \frac{39 - 20}{7.681} \approx 2.474` },
          { do: <>Both directions count, so double the tail.</>, math: r`2\Phi(-2.4736) \approx 0.0134` },
        ]}
        check={<>This is McNemar’s test once more: <M>{r`\tfrac{c - b}{\sqrt{b + c}}`}</M>. The exact value is 0.0183, and 10,000 random swaps gave 0.0164. With the correction, <M>{r`\tfrac{18}{7.681} = 2.343`}</M> gives 0.019, very close.</>}
      />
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
      <Solve
        idea={<>There is a formula for the standard error of an AUC. It looks long, but it’s only putting numbers in. Do it in small steps: <M>{r`A^2`}</M>, <M>{r`Q_1`}</M>, <M>{r`Q_2`}</M>, then the three terms on top.</>}
        steps={[
          { do: <>Put <M>{r`A = 0.8854`}</M> into the formulas for <M>{r`Q_1`}</M> and <M>{r`Q_2`}</M>.</>, math: r`A^2 \approx 0.78393, \qquad Q_1 = \frac{0.8854}{1.1146} \approx 0.79436, \qquad Q_2 = \frac{2 \cdot 0.78393}{1.8854} \approx 0.83158` },
          { do: <>Now the three terms of the sum, one after the other.</>, math: r`0.8854 \cdot 0.1146 \approx 0.10147, \qquad 256 \cdot 0.01043 \approx 2.670, \qquad 242 \cdot 0.04765 \approx 11.531` },
          { do: <>Add them, and divide by <M>{r`257 \cdot 243 = 62451`}</M>.</>, math: r`\frac{14.303}{62451} \approx 0.000229` },
          { do: <>That was the squared standard error. Take the root.</>, math: r`\sqrt{0.000229} \approx 0.0151` },
        ]}
        check={<>The bootstrap gave 0.0158, and the real spread over fresh test sets is 0.0143. So both are the right size. The formula assumes a certain shape for the scores, and the bootstrap doesn’t.</>}
      />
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
      <Solve
        idea={<>A permutation <M>{r`p`}</M>-value is itself a measured share: so many of <M>{r`B`}</M> swaps reached the lead. So it has a standard error, <M>{r`\sqrt{\tfrac{p(1 - p)}{B}}`}</M>. Set that to the target and solve for <M>{r`B`}</M>.</>}
        steps={[
          { do: <>The estimated p-value is a share of <M>{r`B`}</M> swaps. Square its standard error, and solve for <M>{r`B`}</M>.</>, math: r`B = \frac{p(1 - p)}{\text{SE}^2} = \frac{0.05 \cdot 0.95}{0.0025^2}` },
          { do: <>Put in the numbers.</>, math: r`\frac{0.0475}{0.00000625} = 7600` },
        ]}
        check={<>Put it back: <M>{r`\sqrt{0.0475/7600} = 0.0025`}</M>. With only 1,000 swaps the standard error is 0.0069. Then a reported 0.04 could just as well be 0.05 or 0.03. So near the limit, use many swaps.</>}
      />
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
      <Solve
        idea={<>The bootstrap treats your sample as if it were the whole population. So its variance is the one that divides by <M>{r`n`}</M>, not by <M>{r`n - 1`}</M>. That’s a little too small, by a factor that depends only on <M>{r`n`}</M>.</>}
        steps={[
          { do: <>The ratio of the two variances is <M>{r`\tfrac{n - 1}{n}`}</M>. For the standard deviations take the root.</>, math: r`\sqrt{\frac{9}{10}} \approx 0.9487` },
          { do: <>Less than 1% missing means that the root is above 0.99.</>, math: r`1 - \frac1n > 0.9801 \quad\Rightarrow\quad \frac1n < 0.0199 \quad\Rightarrow\quad n > 50.25` },
          { do: <>The number must be larger than 50.25, so take the next whole one.</>, math: r`51` },
        ]}
        check={<>At 50 it’s <M>{r`\sqrt{0.98} = 0.98995`}</M>, just short. So with ten values the bootstrap is 5% too confident, and with a test set of hundreds you’ll never notice.</>}
      />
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
      <Solve
        idea={<>A resample has 500 draws, and each misses a given case with chance <M>{r`\tfrac{499}{500}`}</M>. So the chance of missing it every time is that to the power 500. For the average number of different cases, add up the chances “is in” over all cases.</>}
        steps={[
          { do: <>One draw misses the case with the chance <M>{r`1 - \frac{1}{500}`}</M>. All 500 draws have to miss it.</>, math: r`\left(1 - \frac{1}{500}\right)^{500} \approx 0.3675` },
          { do: <>So each case is present with the chance</>, math: r`1 - 0.3675 = 0.6325` },
          { do: <>Means add up. So multiply by the 500 cases.</>, math: r`500 \cdot 0.63248 \approx 316.2` },
        ]}
        check={<>For large <M>{r`n`}</M> the first number goes to <M>{r`\tfrac1e = 0.3679`}</M>. So a bootstrap sample holds about 63% of the cases, some of them twice or more. Random forests use the other 37% as a free test set: the “out-of-bag” cases.</>}
      />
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
      <Solve
        idea={<>Near 1 there’s little room above, so the AUC varies less there. A test set that was <strong>lucky</strong> and shows 0.985 therefore also looks <strong>precise</strong>. Its interval is short and can’t reach down to the truth. Work out both standard errors to see it.</>}
        steps={[
          { do: <>At <M>{r`A = 0.90`}</M>: <M>{r`A^2 = 0.81`}</M>, <M>{r`Q_1 = \tfrac{0.9}{1.1} \approx 0.81818`}</M>, <M>{r`Q_2 = \tfrac{1.62}{1.9} \approx 0.85263`}</M>.</>, math: r`\frac{0.09 + 14 \cdot 0.00818 + 14 \cdot 0.04263}{225} = \frac{0.80137}{225} \approx 0.0035616, \qquad \text{SE} \approx 0.0597` },
          { do: <>At <M>{r`A = 0.985`}</M>: <M>{r`A^2 = 0.970225`}</M>, <M>{r`Q_1 \approx 0.970443`}</M>, <M>{r`Q_2 \approx 0.977557`}</M>.</>, math: r`\frac{0.014775 + 14 \cdot 0.000218 + 14 \cdot 0.007332}{225} = \frac{0.120475}{225} \approx 0.00053544, \qquad \text{SE} \approx 0.0231` },
          { do: <>So the lucky test set has an interval of roughly 0.94 to 1. The truth, 0.90, is outside. An unlucky one, at 0.78, has a wide interval and still contains it.</> },
        ]}
        check={<>Over 2,000 test sets of 30 cases, 10.2% of the intervals lay above the truth and only 0.65% below. The same happens with an accuracy near 100%: a perfect score has no spread at all.</>}
      />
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
      <Solve
        idea={<>If nothing is going on, the real arrangement is just one of <M>{r`B + 1`}</M> equally likely ones. So the number <M>{r`k`}</M> of permuted values that reach it is equally likely to be 0, 1, up to <M>{r`B`}</M>. Count which <M>{r`k`}</M> lead to a rejection.</>}
        steps={[
          { do: <>With the ones and <M>{r`B = 99`}</M>.</>, math: r`\frac{1 + k}{100} \le 0.05 \quad\Rightarrow\quad k \le 4` },
          { do: <>That’s 5 of the 100 possible values.</>, math: r`\frac{5}{100} = 0.05` },
          { do: <>Without the ones and <M>{r`B = 10`}</M>.</>, math: r`\frac{k}{10} \le 0.05 \quad\Rightarrow\quad k = 0` },
          { do: <>That’s 1 of the 11 possible places, so the chance is</>, math: r`\frac{1}{11} \approx 0.0909` },
        ]}
        check={<>So the added ones make the test exact, and leaving them out nearly doubles the false alarms with few swaps. With the ones and <M>{r`B = 10`}</M> the smallest possible value is <M>{r`\tfrac{1}{11} = 0.09`}</M>: ten swaps can never reject at 5%. That’s honest.</>}
      />
    ),
  },
];
