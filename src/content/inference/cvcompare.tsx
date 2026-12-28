import { Solve } from "@/components/Solve";
import { M } from "@/components/Math";
import type { Problem } from "@/components/Practice";

// Practice set for statistical-inference/comparing-across-folds, to the standard in docs/math-pedagogy-plan.md §5.
// Every `verify` field is parsed out of this file by scripts/math_check.py, which recomputes the answer from the
// statement and fails on a mismatch.
//
// Conventions, as the page states them: a "lead" is the second recipe's accuracy minus the first's on one test fold,
// in points; J leads have mean d̄ and sample standard deviation s; tests are two-sided at 0.05. t points:
// t₄ = 2.776, t₅ = 2.571, t₉ = 2.262, t₁₄ = 2.145, t₉₉ = 1.984; F(10, 5) 95% point 4.735.

const r = String.raw;

export const CVCOMPARE_PROBLEMS: Problem[] = [
  // ---- band 1 · Apply -----------------------------------------------------------------
  {
    id: "c-a1",
    band: 1,
    statement: (
      <>Two recipes go through the same 10-fold cross-validation. The second one&rsquo;s lead on the ten folds, in points,
        is 1, 3, &minus;1, 2, 0, 4, 2, 1, 3, &minus;2. Find the mean lead, its standard deviation and the paired t. Does
        the test reject at 0.05?</>
    ),
    answer: String.raw`\bar d = 1.3,\ s = 1.889,\ t = 2.177;\ \text{no}`,
    verify: "1.3, 1.889, 2.177",
    solution: (
      <Solve
        idea={<>Both recipes use the same ten folds, so compare them <strong>fold by fold</strong>. The ten leads are a sample, and the question is whether their mean is different from 0. That’s a one-sample t-test on the leads, with <M>{r`10 - 1 = 9`}</M> degrees of freedom.</>}
        steps={[
          { do: <>Add the ten leads, and divide by 10.</>, math: r`\frac{1 + 3 - 1 + 2 + 0 + 4 + 2 + 1 + 3 - 2}{10} = \frac{13}{10} = 1.3` },
          { do: <>The spread. The squares of the leads add up to 49, and you take away 10 times the squared mean.</>, math: r`s = \sqrt{\frac{49 - 16.9}{9}} = \sqrt{3.5667} \approx 1.889` },
          { do: <>Divide the mean lead by its standard error.</>, math: r`t = \frac{1.3}{1.8886/\sqrt{10}} \approx 2.177` },
          { do: <>The cutoff for 9 degrees of freedom is 2.262. <M>{r`2.177 < 2.262`}</M>, so it isn’t rejected.</> },
        ]}
        check={<>Seven folds favour the second recipe, two the first, one is a tie. That looks good, but the leads jump between <M>{r`-2`}</M> and 4, and that makes the mean uncertain. The exact value is <M>{r`p \approx 0.057`}</M>, just above the limit.</>}
      />
    ),
  },
  {
    id: "c-a2",
    band: 1,
    statement: (
      <>Fifteen random splits, each training on two thirds of the data and testing on a third, give a mean lead of 1.5
        points with standard deviation 2 points. Find t treating the fifteen leads as independent, and t with the
        Nadeau&ndash;Bengio correction. Which rejects?</>
    ),
    answer: String.raw`2.905\ (\text{rejects});\ \ 0.996\ (\text{does not})`,
    verify: "2.905, 0.996",
    solution: (
      <Solve
        idea={<>The fifteen splits all use the same data, so their leads aren’t independent. The naive test acts as if they were. The <strong>Nadeau–Bengio correction</strong> adds the ratio of test size to training size under the root. That makes the standard error honest.</>}
        steps={[
          { do: <>Naive: only <M>{r`\tfrac{1}{15}`}</M> under the root.</>, math: r`t = \frac{1.5}{2\sqrt{\frac{1}{15}}} = \frac{1.5}{0.51640} \approx 2.905` },
          { do: <>The ratio of test to training.</>, math: r`\frac13 : \frac23 = \frac12` },
          { do: <>The corrected version adds the ratio of test to training under the root.</>, math: r`t = \frac{1.5}{2\sqrt{\frac{1}{15} + \frac12}} = \frac{1.5}{1.50555} \approx 0.996` },
          { do: <>With 14 degrees of freedom the cutoff is 2.145. The naive test rejects, the corrected one doesn’t come close.</> },
        ]}
        check={<>The correction makes the standard error larger by <M>{r`\sqrt{\tfrac{0.5667}{0.0667}} = \sqrt{8.5} \approx 2.915`}</M>, and <M>{r`\tfrac{2.905}{2.915} = 0.997`}</M>. Nearly three times. So most of what looked like evidence was the same data counted again and again.</>}
      />
    ),
  },
  {
    id: "c-a3",
    band: 1,
    statement: (
      <>A dataset of 2,000 rows is cut into 10 folds. How many rows do two of the training sets share, and what fraction
        of a training set is that? What is the fraction with 5 folds?</>
    ),
    answer: String.raw`1{,}600;\ \tfrac89;\ \ \tfrac34`,
    verify: "1600, 8/9, 3/4",
    solution: (
      <Solve
        idea={<>Each training set is all the data without one fold. Two of them leave out two different folds. So what they share is everything except those two folds.</>}
        steps={[
          { do: <>One fold, and one training set.</>, math: r`\frac{2000}{10} = 200, \qquad 2000 - 200 = 1800` },
          { do: <>Shared by two training sets.</>, math: r`2000 - 2 \cdot 200 = 1600` },
          { do: <>Divide the shared rows by the size of one training set.</>, math: r`\frac{1600}{1800} = \frac89` },
          { do: <>With 5 folds: 3 of the 4 folds in a training set are shared.</>, math: r`\frac34` },
        ]}
        check={<>In general it’s <M>{r`\tfrac{k - 2}{k - 1}`}</M>: for 10 that’s <M>{r`\tfrac89`}</M>, for 5 it’s <M>{r`\tfrac34`}</M>, for 2 it’s 0. So with more folds, the models are trained on almost the same rows. No wonder that their scores aren’t independent.</>}
      />
    ),
  },
  {
    id: "c-a4",
    band: 1,
    statement: (
      <>A 5 &times; 2 cross-validation gives these leads, in points, one pair per halving: (2.0, 1.0), (0.5, 2.5), (1.5,
        1.5), (3.0, 0.0), (1.0, 2.0). Find the mean of the five variances and Dietterich&rsquo;s t. Does it reject?</>
    ),
    answer: String.raw`1.5;\ \ t = 1.633,\ \text{no}`,
    verify: "1.5, 1.633",
    solution: (
      <Solve
        idea={<><strong>Dietterich’s 5 × 2 test</strong>: halve the data five times, train on one half and test on the other, then swap. That gives five pairs of leads. In each pair the training halves don’t overlap. The spread comes from the differences <strong>inside</strong> the pairs, and on top stands the very first lead.</>}
        steps={[
          { do: <>The variance of two numbers is half of their squared difference.</>, math: r`\frac{(2 - 1)^2}{2} = 0.5, \quad \frac{(0.5 - 2.5)^2}{2} = 2, \quad 0, \quad \frac{3^2}{2} = 4.5, \quad \frac{(1 - 2)^2}{2} = 0.5` },
          { do: <>Add the five variances, and divide by 5.</>, math: r`\frac{0.5 + 2 + 0 + 4.5 + 0.5}{5} = 1.5` },
          { do: <>The statistic: the first lead over the root.</>, math: r`t = \frac{2.0}{\sqrt{1.5}} \approx 1.633` },
          { do: <>With 5 degrees of freedom the cutoff is 2.571. Not rejected.</> },
        ]}
        check={<>All ten leads are positive or 0, with a mean of 1.5 points, and the test still says no. Its weak point: only the first lead stands on top. If another halving had come first, <M>{r`t`}</M> would be different.</>}
      />
    ),
  },
  {
    id: "c-a5",
    band: 1,
    statement: (
      <>How large must the ratio <M>{String.raw`\bar d / s`}</M> be for each test to reject: the paired t on one 10-fold
        cross-validation, the naive t on the 100 leads of ten repetitions, and the corrected t on the same 100?</>
    ),
    answer: String.raw`0.7153,\ 0.1984,\ 0.6905`,
    verify: "0.7153, 0.1984, 0.6905",
    solution: (
      <Solve
        idea={<>Write each test as “mean lead over spread must be larger than something”. The something is the cutoff times the root part of the standard error. Then you can compare how demanding the three tests are.</>}
        steps={[
          { do: <>One run of 10 folds, 9 degrees of freedom.</>, math: r`\frac{2.262}{\sqrt{10}} \approx 0.7153` },
          { do: <>100 leads taken as independent, 99 degrees of freedom.</>, math: r`\frac{1.984}{\sqrt{100}} = 0.1984` },
          { do: <>The same 100 with the correction. The test share is <M>{r`\tfrac19`}</M> of the training share.</>, math: r`1.984 \cdot \sqrt{\frac{1}{100} + \frac19} = 1.984 \cdot 0.34801 \approx 0.6905` },
        ]}
        check={<>The naive test is content with a lead 3.6 times smaller than one honest run. The corrected one asks for nearly as much as a single run: ten times the computing buys almost nothing.</>}
      />
    ),
  },

  // ---- band 2 · Analyse ---------------------------------------------------------------
  {
    id: "c-b1",
    band: 2,
    statement: (
      <>Alpaydin&rsquo;s combined F test uses all ten 5 &times; 2 leads:{" "}
        <M>{String.raw`F = \sum_{i,j} p_{ij}^2 \big/ \big(2 \sum_i s_i^2\big)`}</M>, on (10, 5) degrees of freedom. Find it
        for the leads on your training rows: (&minus;1.3, 0.7), (&minus;1.2, &minus;3.3), (1.6, &minus;4.6), (&minus;1.8,
        1.2), (&minus;0.7, 0.3). Does it reject?</>
    ),
    answer: String.raw`F = 0.765;\ \text{no}`,
    verify: "0.765",
    solution: (
      <Solve
        idea={<>Alpaydin’s F test repairs the weak point of the 5 × 2 test: it uses <strong>all ten</strong> leads on top, not only the first. Add up all ten squares, and divide by twice the sum of the five variances.</>}
        steps={[
          { do: <>Square all ten leads, and add them.</>, math: r`1.69 + 0.49 + 1.44 + 10.89 + 2.56 + 21.16 + 3.24 + 1.44 + 0.49 + 0.09 = 43.49` },
          { do: <>The five variances: half of the squared difference in each pair.</>, math: r`\frac{2^2}{2} + \frac{2.1^2}{2} + \frac{6.2^2}{2} + \frac{3^2}{2} + \frac{1^2}{2} = 2 + 2.205 + 19.22 + 4.5 + 0.5 = 28.425` },
          { do: <>The statistic is the sum of the squares, divided by twice the sum of the variances.</>, math: r`F = \frac{43.49}{2 \cdot 28.425} = \frac{43.49}{56.85} \approx 0.765` },
          { do: <>The cutoff for (10, 5) degrees of freedom is 4.735. Not rejected.</> },
        ]}
        check={<>If there’s no gap, top and bottom measure the same noise, and <M>{r`F`}</M> is around 1. 0.765 is just that. And it doesn’t matter which halving comes first: every lead counts.</>}
      />
    ),
  },
  {
    id: "c-b2",
    band: 2,
    statement: (
      <>In ten repetitions of 10-fold cross-validation on 2,000 rows, how many times is each row a test case? A test fold
        of one repetition and a test fold of another are each 200 random rows: how many rows do they share on average,
        and what fraction of a fold is that?</>
    ),
    answer: String.raw`10;\ \ 20;\ \ 0.1`,
    verify: "10, 20, 0.1",
    solution: (
      <Solve
        idea={<>Every repetition cuts all the rows into new folds, so every row is tested once per repetition. Now take one test fold from each of two repetitions. They’re two random groups of 200 rows, so a certain overlap is unavoidable.</>}
        steps={[
          { do: <>In each repetition every row lies in exactly one test fold. So in ten repetitions it’s tested</>, math: r`10` },
          { do: <>Each row of the first fold is in the second one with chance <M>{r`\tfrac{200}{2000} = 0.1`}</M>. There are 200 of them.</>, math: r`200 \cdot 0.1 = 20` },
          { do: <>Compare the 20 shared rows with the 200 rows of a fold.</>, math: r`\frac{20}{200} = 0.1` },
        ]}
        check={<>Inside one repetition two test folds share nothing. Across repetitions they share a tenth, always <M>{r`\tfrac1k`}</M>. A case that only one recipe gets right pushes both leads in the same direction, so the leads are correlated.</>}
      />
    ),
  },
  {
    id: "c-b3",
    band: 2,
    statement: (
      <>On your training rows the 100 leads of ten repeated 10-fold runs have mean 0.70 points and standard deviation 2.30.
        However many repetitions you ran, keeping these two figures, what is the largest corrected t you could reach, and
        how large would the mean lead need to be for an unlimited number of repetitions to reject?</>
    ),
    answer: String.raw`0.913;\ \ 1.52\ \text{points}`,
    verify: "0.913, 1.521",
    solution: (
      <Solve
        idea={<>The corrected standard error is <M>{r`s\sqrt{\tfrac1J + \tfrac19}`}</M>. More repetitions make <M>{r`\tfrac1J`}</M> smaller, but the <M>{r`\tfrac19`}</M> stays. So there’s a floor, and with it a largest possible <M>{r`t`}</M>.</>}
        steps={[
          { do: <>For <M>{r`J \to \infty`}</M> the root becomes <M>{r`\tfrac13`}</M>.</>, math: r`\text{SE} \to \frac{2.30}{3} \approx 0.7667` },
          { do: <>The largest possible statistic.</>, math: r`\frac{0.70}{0.76667} \approx 0.913` },
          { do: <>To reject, the lead would have to be</>, math: r`1.984 \cdot 0.76667 \approx 1.521` },
        ]}
        check={<>With 100 leads the root is already <M>{r`\sqrt{0.1211} = 0.348`}</M>, close to the floor of 0.333. So more computing can’t turn this lead into a finding. The luck of the 2,000 rows is in every repetition. Only more <strong>data</strong> helps.</>}
      />
    ),
  },
  {
    id: "c-b4",
    band: 2,
    statement: (
      <>Suppose two fold leads from the same repetition are uncorrelated, and two from different repetitions have
        correlation 0.06. By what factor does averaging all 100 leads of ten repetitions cut the variance of the mean lead,
        compared with one 10-fold run? By what factor does the standard error shrink?</>
    ),
    answer: String.raw`0.64;\ \ 0.8`,
    verify: "0.64, 0.8",
    solution: (
      <Solve
        idea={<>Averaging removes noise only if the values are independent. Here pairs from different repetitions have a correlation of 0.06. Add up all variances and covariances for the mean of 100, and compare with the mean of 10.</>}
        steps={[
          { do: <>Among 100 leads there are 9,900 ordered pairs. <M>{r`10 \cdot 10 \cdot 9 = 900`}</M> are in the same repetition, the other 9,000 aren’t.</>, math: r`\operatorname{Var} = \frac{\sigma^2}{100^2}(100 + 9000 \cdot 0.06) = \frac{640\sigma^2}{10000} = 0.064\sigma^2` },
          { do: <>For comparison, one run with 10 uncorrelated leads has the variance</>, math: r`\frac{\sigma^2}{10} = 0.1\sigma^2` },
          { do: <>Divide the two variances. For the standard error, take the root of that.</>, math: r`\frac{0.064}{0.1} = 0.64, \qquad \sqrt{0.64} = 0.8` },
        ]}
        check={<>If the repetitions were independent, the ratio would be 0.1. So a correlation of only 0.06 eats up nearly all of the gain. Ten times the work makes the standard error a fifth smaller.</>}
      />
    ),
  },

  // ---- band 3 · Prove / extend --------------------------------------------------------
  {
    id: "c-c1",
    band: 3,
    statement: (
      <>J leads each have variance <M>{String.raw`\sigma^2`}</M> and every pair has correlation <M>{String.raw`\rho`}</M>.
        Show that <M>{String.raw`E[s^2] = \sigma^2(1 - \rho)`}</M> and{" "}
        <M>{String.raw`\text{Var}(\bar d) = \sigma^2\big(\rho + (1 - \rho)/J\big)`}</M>, so the right multiplier of{" "}
        <M>{String.raw`s^2`}</M> is <M>{String.raw`1/J + \rho/(1 - \rho)`}</M>. For J = 100 and{" "}
        <M>{String.raw`\rho = 0.1`}</M>, find it. If the true correlation is 0.06, what is the corrected test&rsquo;s real
        chance of a false alarm (use the normal curve)?</>
    ),
    answer: String.raw`0.1211;\ \ \approx 1.1\%`,
    verify: "0.12111, 0.011",
    hints: [
      <span key="h1">Write <M>{String.raw`\sum (d_j - \bar d)^2 = \sum d_j^2 - J\bar d^2`}</M> and take expectations term by term, with
        the mean set to 0.</span>,
      <span key="h2">The corrected statistic divides by a standard error built for <M>{String.raw`\rho = 0.1`}</M>; with the true{" "}
        <M>{String.raw`\rho = 0.06`}</M> it has standard deviation{" "}
        <M>{String.raw`\sqrt{(1/J + \rho/(1-\rho))/(1/J + 1/9)}`}</M>, and the cut-off is 1.984.</span>,
    ],
    solution: (
      <Solve
        idea={<>Two things go wrong when leads are correlated: the variance of the mean is larger, and <M>{r`s^2`}</M> comes out too small, because a common shift moves all leads together and <M>{r`s^2`}</M> can’t see it. Put both into one multiplier for <M>{r`s^2`}</M>. Then ask what happens if the true correlation is smaller than assumed.</>}
        steps={[
          { do: <>The variance of the mean: <M>{r`J`}</M> variances and <M>{r`J(J - 1)`}</M> covariances over <M>{r`J^2`}</M>.</>, math: r`\operatorname{Var}(\bar d) = \sigma^2\left(\rho + \frac{1 - \rho}{J}\right)` },
          { do: <>The average of <M>{r`s^2`}</M>: the sum of squared deviations averages <M>{r`J\sigma^2 - J\operatorname{Var}(\bar d) = (J - 1)\sigma^2(1 - \rho)`}</M>.</>, math: r`E[s^2] = \sigma^2(1 - \rho)` },
          { do: <>Divide the two. For <M>{r`J = 100`}</M> and <M>{r`\rho = 0.1`}</M>:</>, math: r`\frac1J + \frac{\rho}{1 - \rho} = 0.01 + 0.11111 = 0.12111` },
          { do: <>If the truth is <M>{r`\rho = 0.06`}</M>, the right multiplier would be smaller.</>, math: r`0.01 + \frac{0.06}{0.94} = 0.07383, \qquad \sqrt{\frac{0.07383}{0.12111}} \approx 0.7808` },
          { do: <>So the statistic only has the spread 0.7808, and the cutoff lies further out than it should.</>, math: r`2\Phi\left(-\frac{1.984}{0.7808}\right) = 2\Phi(-2.541) \approx 0.011` },
        ]}
        check={<>With <M>{r`\rho = 0`}</M> the multiplier is <M>{r`\tfrac1J`}</M>, the usual one. The correction guesses <M>{r`\rho`}</M> as the test share, <M>{r`\tfrac{1}{10}`}</M>. If the truth is smaller, the test is careful: 1% false alarms instead of 5%. That’s the safe side.</>}
      />
    ),
  },
  {
    id: "c-c2",
    band: 3,
    statement: (
      <>Suppose the ten leads of one 10-fold run have correlation 0.05 for every pair, about what page 9 measured between
        the tree&rsquo;s fold scores. Find the ratio of the real variance of the mean lead to what <M>{String.raw`s^2/10`}</M> estimates on average, and the
        paired t-test&rsquo;s real chance of a false alarm, reading the t curve on 9 degrees of freedom at the cut-off
        divided by the inflation.</>
    ),
    answer: String.raw`1.526;\ \ \approx 10\%`,
    verify: "1.526, 0.100",
    hints: [
      <span key="h1">Use problem 10&rsquo;s formula with J = 10 and <M>{String.raw`\rho = 0.05`}</M>, then compare with the
        multiplier the plain test uses, <M>{String.raw`1/10`}</M>.</span>,
      <span key="h2">The statistic is <M>{String.raw`\sqrt{1.526}`}</M> times a t on 9 degrees of freedom, so it passes 2.262 when the
        t passes <M>{String.raw`2.262/\sqrt{1.526}`}</M>.</span>,
    ],
    solution: (
      <Solve
        idea={<>Use the same formula for one run of 10 folds, with a small correlation of 0.05. The ratio tells you how much the true variance is underestimated. The t statistic is then too spread out by the root of it, so the cutoff is really closer in.</>}
        steps={[
          { do: <>Divide what’s true by what the plain test believes.</>, math: r`10\left(\frac{1}{10} + \frac{0.05}{0.95}\right) = 1 + 0.52632 \approx 1.526` },
          { do: <>The statistic uses the root of the variance. So take the root.</>, math: r`\sqrt{1.52632} \approx 1.2354` },
          { do: <>So the cutoff 2.262 acts like</>, math: r`\frac{2.262}{1.2354} \approx 1.831` },
          { do: <>With 9 degrees of freedom, a <M>{r`t`}</M> beyond 1.831 has the chance</>, math: r`0.100` },
        ]}
        check={<>So a correlation of only 0.05 doubles the false alarms from 5% to 10%. The page measured the ratio for the tree’s fold scores over 2,000 training sets: 1.501, almost the same as 1.526.</>}
      />
    ),
  },
  {
    id: "c-c3",
    band: 3,
    statement: (
      <>You can afford 100 fits of each recipe, as r repetitions of k-fold cross-validation with kr = 100. Suppose the
        variance of one fold&rsquo;s lead is proportional to k (a test fold holds n/k cases) and the corrected multiplier{" "}
        <M>{String.raw`1/(kr) + 1/(k - 1)`}</M> is right. Which k minimises the corrected standard error, among k that
        divide 100, and if k could be any number?</>
    ),
    answer: String.raw`k = 10;\ \ k = 11`,
    verify: "10, 11",
    hints: [
      <span key="h1">Up to a constant the variance is <M>{String.raw`k\big(\tfrac{1}{100} + \tfrac{1}{k - 1}\big) = \tfrac{k}{100} + \tfrac{k}{k - 1}`}</M>.</span>,
      <span key="h2">Write <M>{String.raw`\tfrac{k}{k - 1} = 1 + \tfrac{1}{k - 1}`}</M> and minimise{" "}
        <M>{String.raw`\tfrac{k - 1}{100} + \tfrac{1}{k - 1}`}</M>.</span>,
    ],
    solution: (
      <Solve
        idea={<>You can afford 100 fits. Many folds mean large training sets, but few repetitions and noisy small test folds. Few folds are the opposite. Write the squared standard error as a function of <M>{r`k`}</M>, and find its lowest point.</>}
        steps={[
          { do: <>The variance of a lead goes with <M>{r`k`}</M>. Multiply it by the corrected factor, with <M>{r`kr = 100`}</M>.</>, math: r`g(k) = k\left(\frac{1}{100} + \frac{1}{k - 1}\right) = \frac{k}{100} + \frac{k}{k - 1}` },
          { do: <>Write <M>{r`\tfrac{k}{k - 1} = 1 + \tfrac{1}{k - 1}`}</M>. What still depends on <M>{r`k`}</M> is <M>{r`\tfrac{k - 1}{100} + \tfrac{1}{k - 1}`}</M>. A sum with a fixed product is smallest when both parts are equal.</>, math: r`\frac{k - 1}{100} = \frac{1}{k - 1} \quad\Rightarrow\quad (k - 1)^2 = 100 \quad\Rightarrow\quad k = 11` },
          { do: <>11 doesn’t divide 100. Compare the neighbours that do.</>, math: r`g(5) = 1.300, \qquad g(10) = 0.1 + 1.11111 = 1.2111, \qquad g(20) = 0.2 + 1.05263 = 1.2526` },
          { do: <>Of the numbers of folds that divide 100, the smallest variance is at</>, math: r`k = 10` },
        ]}
        check={<><M>{r`g(11) = 0.11 + 1.1 = 1.21`}</M>, hardly below <M>{r`g(10)`}</M>. The bottom is very flat, so the exact number of folds doesn’t matter much. That’s a good reason for the usual habit of 10 folds.</>}
      />
    ),
  },
  {
    id: "c-c4",
    band: 3,
    statement: (
      <>Over 2,000 fresh 2,000-row datasets from the world, the fitted tree&rsquo;s lead over the fitted logistic model, on
        the world cases each pair never saw, has mean 0.22 points and standard deviation 0.67. Your training rows gave
        +1.36. Treating the leads as normal, how many standard deviations above the mean is yours, and on what share of
        datasets would the tree lead by at least as much?</>
    ),
    answer: String.raw`1.70;\ \ \approx 4.4\%`,
    verify: "1.701, 0.0444",
    hints: [
      <span key="h1">The 2,000 leads describe the recipe pair; yours is one draw from them.</span>,
      <span key="h2">Standardise and read the upper tail of the normal curve.</span>,
    ],
    solution: (
      <Solve
        idea={<>Your 2,000 rows are one dataset of many that could have been drawn. For the fitted pair, the lead over such datasets has a known mean and spread. So ask how unusual your lead is: a <M>{r`z`}</M>-score.</>}
        steps={[
          { do: <>See how many standard deviations 1.36 lies above the average lead.</>, math: r`z = \frac{1.36 - 0.22}{0.67} = \frac{1.14}{0.67} \approx 1.701` },
          { do: <>The share of datasets with at least such a lead.</>, math: r`1 - \Phi(1.701) \approx 0.0444` },
        ]}
        check={<>One in 23. The page drew 20 datasets, and the largest lead among them was 1.0. So your training rows were lucky for the tree. The fitted tree really is better here, but another training set would probably show much less. That’s the difference between testing a <strong>model</strong> and testing a <strong>recipe</strong>.</>}
      />
    ),
  },
];
