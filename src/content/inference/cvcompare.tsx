import { M, MathBlock } from "@/components/Math";
import type { Problem } from "@/components/Practice";

// Practice set for statistical-inference/comparing-across-folds, to the standard in docs/math-pedagogy-plan.md §5.
// Every `verify` field is parsed out of this file by scripts/math_check.py, which recomputes the answer from the
// statement and fails on a mismatch.
//
// Conventions, as the page states them: a "lead" is the second recipe's accuracy minus the first's on one test fold,
// in points; J leads have mean d̄ and sample standard deviation s; tests are two-sided at 0.05. t points:
// t₄ = 2.776, t₅ = 2.571, t₉ = 2.262, t₁₄ = 2.145, t₉₉ = 1.984; F(10, 5) 95% point 4.735.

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
      <>
        <MathBlock>{String.raw`\begin{gathered} \bar d = \frac{13}{10} = 1.3, \qquad \sum (d_j - \bar d)^2 = \sum d_j^2 - 10\bar d^2 = 49 - 16.9 = 32.1, \\ s = \sqrt{32.1/9} = 1.889, \qquad t = \frac{1.3}{1.889/\sqrt{10}} = \frac{1.3}{0.5972} = 2.177. \end{gathered}`}</MathBlock>
        <p>
          The cut-off on 9 degrees of freedom is 2.262, so the test does not reject (p = 0.057). Seven folds favour the
          second recipe and one is a tie, but the leads run from &minus;2 to +4, and that spread keeps <M>s</M> large.
        </p>
        <p>
          <strong>Check:</strong> the sign test on the folds that are not ties, 7 against 2, gives{" "}
          <M>{String.raw`2 \times 46/512 = 0.18`}</M>: no rejection there either.
        </p>
      </>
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
      <>
        <MathBlock>{String.raw`\begin{gathered} t_{\text{naive}} = \frac{1.5}{2\sqrt{1/15}} = \frac{1.5}{0.5164} = 2.905, \\ t_{\text{corr}} = \frac{1.5}{2\sqrt{1/15 + 1/2}} = \frac{1.5}{2 \times 0.7528} = 0.996. \end{gathered}`}</MathBlock>
        <p>
          The test-to-train ratio is (1/3)/(2/3) = 1/2. On 14 degrees of freedom the cut-off is 2.145: the naive test
          rejects, the corrected one is nowhere near.
        </p>
        <p>
          <strong>Check:</strong> the correction multiplies the standard error by{" "}
          <M>{String.raw`\sqrt{(1/15 + 1/2)/(1/15)} = \sqrt{8.5} = 2.915`}</M>, and 2.905/2.915 = 0.996.
        </p>
      </>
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
      <>
        <MathBlock>{String.raw`\begin{gathered} \text{each training set leaves out one fold: } 1{,}800 \text{ rows}; \\ \text{two of them leave out two folds between them,} \\ 2{,}000 - 2 \times 200 = 1{,}600 \text{ shared}, \qquad \frac{1600}{1800} = \frac89; \qquad k = 5{:}\ \frac{k - 2}{k - 1} = \frac34. \end{gathered}`}</MathBlock>
        <p>
          Any two of the models being compared were fitted to mostly the same rows, so their fold scores cannot be
          independent samples. The more folds, the more they share.
        </p>
        <p>
          <strong>Check:</strong> with 2 folds the formula gives 0, and indeed the two halves of a 5 &times; 2 split train
          on disjoint rows.
        </p>
      </>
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
      <>
        <MathBlock>{String.raw`\begin{gathered} s_i^2 = \tfrac12 (p_{i1} - p_{i2})^2{:}\quad 0.5,\ 2,\ 0,\ 4.5,\ 0.5, \qquad \tfrac15 \textstyle\sum s_i^2 = 1.5, \\ t = \frac{p_{11}}{\sqrt{1.5}} = \frac{2.0}{1.2247} = 1.633. \end{gathered}`}</MathBlock>
        <p>
          The cut-off on 5 degrees of freedom is 2.571, so no. All ten leads are positive or zero, and the mean lead is
          1.5 points, yet the statistic looks only at the first.
        </p>
        <p>
          <strong>Check:</strong> for two numbers the sample variance with divisor 1 is{" "}
          <M>{String.raw`(p_1 - \bar p)^2 + (p_2 - \bar p)^2 = \tfrac12 (p_1 - p_2)^2`}</M>, the form used above.
        </p>
      </>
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
      <>
        <MathBlock>{String.raw`\begin{gathered} \frac{2.262}{\sqrt{10}} = 0.7153, \qquad \frac{1.984}{\sqrt{100}} = 0.1984, \\ 1.984\sqrt{\tfrac{1}{100} + \tfrac19} = 1.984 \times 0.3480 = 0.6905. \end{gathered}`}</MathBlock>
        <p>
          The naive test asks for a lead 3.6 times smaller, relative to its spread, than one 10-fold run does. The
          corrected test asks for nearly the same as one 10-fold run: ten repetitions buy it little.
        </p>
        <p>
          <strong>Check:</strong> <M>s</M> is close to the same number in all three, since repetitions draw leads of the
          same kind: on your training rows 2.43 from one run and 2.30 from ten.
        </p>
      </>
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
      <>
        <MathBlock>{String.raw`\begin{gathered} \sum p_{ij}^2 = 1.69 + 0.49 + 1.44 + 10.89 + 2.56 \\ + 21.16 + 3.24 + 1.44 + 0.49 + 0.09 = 43.49, \\ \sum s_i^2 = 2.00 + 2.205 + 19.22 + 4.50 + 0.50 = 28.425, \qquad F = \frac{43.49}{56.85} = 0.765. \end{gathered}`}</MathBlock>
        <p>
          Far below 4.735. The F test does not depend on which halving happens to come first, which is why Alpaydin
          proposed it: Dietterich&rsquo;s t uses only <M>{String.raw`p_{11}`}</M>, and here the first leads of the five
          halvings range from &minus;1.8 to +1.6.
        </p>
        <p>
          <strong>Check:</strong> with no gap each <M>{String.raw`p_{ij}^2/\sigma^2`}</M> is roughly a chi-squared on 1 df,
          so the numerator is about 10&sigma;&sup2; and the denominator about 10&sigma;&sup2;: F near 1 is what no gap
          looks like.
        </p>
      </>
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
      <>
        <MathBlock>{String.raw`\begin{gathered} \text{every repetition tests every row once: } 10 \text{ times}; \\ E[\text{shared}] = 200 \times \frac{200}{2000} = 20, \qquad \frac{20}{200} = 0.1 = \frac1k. \end{gathered}`}</MathBlock>
        <p>
          Within one repetition the test folds are disjoint; across repetitions every pair of folds re-scores a tenth of
          the same cases. A case that both recipes find easy, or that only one of them gets right, adds the same thing to
          both leads.
        </p>
        <p>
          <strong>Check:</strong> each of the 200 rows in the first fold lands in a given fold of the next repetition with
          chance 1/10, so the overlap is Binomial-like with mean 20.
        </p>
      </>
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
      <>
        <MathBlock>{String.raw`\begin{gathered} \text{SE} = s\sqrt{\tfrac1J + \tfrac19} \;\longrightarrow\; \frac{s}{3} = 0.7667 \text{ as } J \to \infty, \qquad t \le \frac{0.70}{0.7667} = 0.913, \\ \bar d \ge 1.984 \times 0.7667 = 1.521. \end{gathered}`}</MathBlock>
        <p>
          The correction has a floor: repetitions average away the luck of the shuffles, but not the luck of the 2,000
          rows themselves, which every repetition shares. More computation cannot turn this lead into a finding; more
          data could.
        </p>
        <p>
          <strong>Check:</strong> at J = 100 the factor is <M>{String.raw`\sqrt{0.1211} = 0.348`}</M>, already within 5%
          of its floor 1/3.
        </p>
      </>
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
      <>
        <MathBlock>{String.raw`\begin{gathered} \text{Var}(\bar d_{100}) = \frac{\sigma^2}{100^2}\big(100 + 9000 \times 0.06\big) = \frac{\sigma^2}{100}(1 + 5.4), \qquad \text{Var}(\bar d_{10}) = \frac{\sigma^2}{10}, \\ \frac{6.4/100}{1/10} = 0.64, \qquad \sqrt{0.64} = 0.8. \end{gathered}`}</MathBlock>
        <p>
          Of the 9,900 ordered pairs of different leads, 900 are in the same repetition and 9,000 are not. Ten times the
          computation buys 36% less variance, not 90%: the standard error falls by a fifth.
        </p>
        <p>
          <strong>Check:</strong> with correlation 0 everywhere the ratio would be 0.1; with correlation 1 across
          repetitions it would be 1, since every repetition would then repeat the first.
        </p>
      </>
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
      <>
        <MathBlock>{String.raw`\begin{gathered} \text{Var}(\bar d) = \frac{1}{J^2}\Big(J\sigma^2 + J(J - 1)\rho\sigma^2\Big) = \sigma^2\Big(\rho + \frac{1 - \rho}{J}\Big), \\ E\Big[\sum d_j^2 - J\bar d^2\Big] = J\sigma^2 - J\,\text{Var}(\bar d) = (J - 1)\sigma^2(1 - \rho), \qquad E[s^2] = \sigma^2(1 - \rho). \end{gathered}`}</MathBlock>
        <MathBlock>{String.raw`\begin{gathered} \frac{\text{Var}(\bar d)}{E[s^2]} = \frac{\rho}{1 - \rho} + \frac1J; \qquad \rho = 0.1{:}\ \ \frac{1}{100} + \frac19 = 0.12111. \\ \rho = 0.06{:}\ \ \frac{0.01 + 0.06383}{0.12111} = 0.6096, \quad \text{sd} = 0.7808, \\ 2\,\Phi\Big(-\frac{1.984}{0.7808}\Big) = 2\,\Phi(-2.541) = 0.011. \end{gathered}`}</MathBlock>
        <p>
          The leads look less spread out than they are, because a common shift moves all of them together and{" "}
          <M>{String.raw`s^2`}</M> cannot see it. Nadeau and Bengio guessed <M>{String.raw`\rho`}</M> as the test fraction,
          1/10 here. If the truth is smaller, the test is cautious: 1.1% instead of 5%.
        </p>
        <p>
          <strong>Check:</strong> with <M>{String.raw`\rho = 0`}</M> the multiplier is <M>{String.raw`1/J`}</M>, the
          ordinary <M>{String.raw`s^2/J`}</M>.
        </p>
      </>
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
      <>
        <MathBlock>{String.raw`\begin{gathered} \frac{\text{Var}(\bar d)}{E[s^2]/10} = 10\Big(\frac{1}{10} + \frac{0.05}{0.95}\Big) = 1 + \frac{0.5}{0.95} = 1.526, \\ \frac{2.262}{\sqrt{1.526}} = \frac{2.262}{1.2354} = 1.831, \qquad P\big(|T_9| > 1.831\big) = 0.100. \end{gathered}`}</MathBlock>
        <p>
          A small correlation between folds is enough to double the false alarms, because nine other folds each carry it.
          The inflation <M>{String.raw`1 + (k - 1)\rho/(1 - \rho)`}</M> grows with the number of folds.
        </p>
        <p>
          <strong>Check:</strong> page 9 measured this same ratio for the tree&rsquo;s own fold scores over 2,000 training
          sets: 1.501 at ten folds.
        </p>
      </>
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
      <>
        <MathBlock>{String.raw`\begin{gathered} g(k) = \frac{k}{100} + \frac{k}{k - 1} = \frac{1}{100} + 1 + \Big(\frac{k - 1}{100} + \frac{1}{k - 1}\Big), \\ \frac{k - 1}{100} + \frac{1}{k - 1} \ge 2\sqrt{\tfrac{1}{100}} \text{ with equality at } k - 1 = 10, \text{ so } k = 11. \end{gathered}`}</MathBlock>
        <p>
          Among divisors of 100: <M>{String.raw`g(5) = 1.300`}</M>, <M>{String.raw`g(10) = 1.2111`}</M>,{" "}
          <M>{String.raw`g(20) = 1.2526`}</M>, so k = 10. Few folds waste rows on testing and pay a large{" "}
          <M>{String.raw`1/(k-1)`}</M>; many folds leave too few repetitions to average. With a budget of B fits the best
          k is <M>{String.raw`1 + \sqrt B`}</M>.
        </p>
        <p>
          <strong>Check:</strong> <M>{String.raw`g(11) = 1.2100`}</M>, barely below <M>{String.raw`g(10)`}</M> and{" "}
          <M>{String.raw`g(12) = 1.2109`}</M>: the minimum is flat.
        </p>
      </>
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
      <>
        <MathBlock>{String.raw`z = \frac{1.36 - 0.22}{0.67} = \frac{1.14}{0.67} = 1.701, \qquad 1 - \Phi(1.701) = 0.0444.`}</MathBlock>
        <p>
          About one dataset in 23 would hand the tree a lead this large. The fitted challenger really is better on the
          world, and McNemar&rsquo;s test was right to say so; but most of its lead came from the rows it was trained on,
          not from the recipe. A cross-validation comparison on the same rows asks about the recipe, which is why it saw so
          little.
        </p>
        <p>
          <strong>Check:</strong> the page&rsquo;s fourth cell drew 20 such datasets; the largest lead among them was +1.0,
          and none reached +1.36.
        </p>
      </>
    ),
  },
];
