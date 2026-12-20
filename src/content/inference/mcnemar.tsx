import { M, MathBlock } from "@/components/Math";
import type { Problem } from "@/components/Practice";

// Practice set for statistical-inference/two-models-one-test-set, to the standard in docs/math-pedagogy-plan.md §5.
// Every `verify` field is parsed out of this file by scripts/math_check.py, which recomputes the answer from the
// statement and fails on a mismatch.
//
// Conventions, as the page states them: b = cases only the model gets right, c = cases only the challenger gets
// right, m = b + c; tests two-sided at 0.05; χ² = (c − b)²/m, corrected (|c − b| − 1)²/m, both on 1 df with 95% point
// 3.8415; z₀.₀₂₅ = 1.96, z₀.₂ = 0.8416, z₀.₁ = 1.2816.

export const MCNEMAR_PROBLEMS: Problem[] = [
  // ---- band 1 · Apply -----------------------------------------------------------------
  {
    id: "n-a1",
    band: 1,
    statement: (
      <>Two classifiers are scored on the same 400 cases. The first alone is right on 15 of them, the second alone on 27.
        Find McNemar&rsquo;s statistic without and with the continuity correction, and both p-values. Does either reject
        at 0.05?</>
    ),
    answer: String.raw`3.429,\ p = 0.064;\ \ 2.881,\ p = 0.090`,
    verify: "3.429, 0.064, 2.881, 0.090",
    solution: (
      <>
        <MathBlock>{String.raw`\begin{gathered} X^2 = \frac{(27 - 15)^2}{42} = \frac{144}{42} = 3.429, \quad p = 0.064, \\ X^2_{\text{corr}} = \frac{(12 - 1)^2}{42} = \frac{121}{42} = 2.881, \quad p = 0.090. \end{gathered}`}</MathBlock>
        <p>
          Neither passes 3.8415, so neither rejects. The 400 cases enter nowhere: the cases where the two agree add the
          same to both accuracies.
        </p>
        <p>
          <strong>Check:</strong> <M>{String.raw`\sqrt{3.429} = 1.852`}</M> and <M>{String.raw`2\big(1 - \Phi(1.852)\big) = 0.064`}</M>.
        </p>
      </>
    ),
  },
  {
    id: "n-a2",
    band: 1,
    statement: (
      <>On a slice of a test set, model A alone is right on 1 case and model B alone on 7. Find the exact McNemar
        p-value as a fraction, then the uncorrected chi-squared statistic and its p-value. Which one should you
        report?</>
    ),
    answer: String.raw`\tfrac{9}{128};\ \ 4.5,\ p = 0.034`,
    verify: "9/128, 9/2, 0.034",
    solution: (
      <>
        <MathBlock>{String.raw`\begin{gathered} m = 8{:}\quad P(X \le 1) = \frac{\binom{8}{0} + \binom{8}{1}}{2^8} = \frac{9}{256}, \\ p = 2 \times \frac{9}{256} = \frac{9}{128} = 0.070; \qquad X^2 = \frac{6^2}{8} = 4.5, \quad p = 0.034. \end{gathered}`}</MathBlock>
        <p>
          With 8 disagreements the binomial is too lumpy for the chi-squared curve, and the two disagree about the verdict.
          Report the exact test: it is the one whose level is guaranteed.
        </p>
        <p>
          <strong>Check:</strong> the most extreme split, 0 against 8, has probability{" "}
          <M>{String.raw`2/256 = 0.0078`}</M> by itself; 1 against 7 adds <M>{String.raw`16/256`}</M> more.
        </p>
      </>
    ),
  },
  {
    id: "n-a3",
    band: 1,
    statement: (
      <>On 1,000 shared cases, model A alone is right on 40 and model B alone on 62. Find B&rsquo;s lead in accuracy, its
        paired standard error <M>{String.raw`\sqrt{b + c - (c - b)^2/n}\,/\,n`}</M>, and the 95% interval.</>
    ),
    answer: String.raw`0.022;\ \ 0.01008;\ \ (0.0023,\ 0.0417)`,
    verify: "0.022, 0.01008, 0.0023, 0.0417",
    solution: (
      <>
        <MathBlock>{String.raw`\begin{gathered} \hat\delta = \frac{62 - 40}{1000} = 0.022, \quad \text{SE} = \frac{\sqrt{102 - 22^2/1000}}{1000} = \frac{\sqrt{101.516}}{1000} = 0.01008, \\ 0.022 \pm 1.96 \times 0.01008 = 0.022 \pm 0.0198 = (0.0023,\ 0.0417). \end{gathered}`}</MathBlock>
        <p>The interval just clears 0, so a test at 0.05 would just reject.</p>
        <p>
          <strong>Check:</strong> McNemar&rsquo;s <M>{String.raw`X^2 = 22^2/102 = 4.75`}</M>, above 3.8415: the test agrees.
        </p>
      </>
    ),
  },
  {
    id: "n-a4",
    band: 1,
    statement: (
      <>On 1,000 shared cases model A scores 0.80 and model B 0.83, and A alone is right on 30 cases. How many cases is B
        alone right on? On how many are both right? What is McNemar&rsquo;s statistic?</>
    ),
    answer: String.raw`60;\ \ 770;\ \ 10`,
    verify: "60, 770, 10",
    solution: (
      <>
        <MathBlock>{String.raw`\begin{gathered} k_B - k_A = c - b{:}\quad 830 - 800 = c - 30 \;\Rightarrow\; c = 60, \\ \text{both} = k_A - b = 800 - 30 = 770, \qquad X^2 = \frac{30^2}{90} = 10. \end{gathered}`}</MathBlock>
        <p>
          The two accuracies fix only the difference <M>{String.raw`c - b`}</M>; the overlap had to be given. The fourth
          cell, both wrong, is <M>{String.raw`1000 - 770 - 30 - 60 = 140`}</M>.
        </p>
        <p>
          <strong>Check:</strong> <M>{String.raw`770 + 30 = 800`}</M> right for A and <M>{String.raw`770 + 60 = 830`}</M>{" "}
          for B.
        </p>
      </>
    ),
  },
  {
    id: "n-a5",
    band: 1,
    statement: (
      <>Two pairs of models both score 0.85 and 0.87 on 500 shared cases. In the first pair, A alone is right on 5 cases
        and B alone on 15; in the second, on 30 and 40. Find McNemar&rsquo;s statistic for each.</>
    ),
    answer: String.raw`5;\ \ 1.429`,
    verify: "5, 1.429",
    solution: (
      <>
        <MathBlock>{String.raw`\frac{(15 - 5)^2}{20} = 5, \qquad \frac{(40 - 30)^2}{70} = 1.429.`}</MathBlock>
        <p>
          The same 2-point lead is significant for the first pair and not for the second. Models that mostly agree make a
          small lead convincing; models that disagree on many cases make the same lead easy to get by chance.
        </p>
        <p>
          <strong>Check:</strong> the unpaired test sees only the two accuracies, so it gives both pairs the same answer:
          z = 0.91, nowhere near significant.
        </p>
      </>
    ),
  },

  // ---- band 2 · Analyse -----------------------------------------------------------------
  {
    id: "n-b1",
    band: 2,
    statement: (
      <>In a world, model A is right on 80% of cases, model B on 82%, and both on 75%. Per case, find the variance of B&rsquo;s
        lead when both are scored on the same cases, <M>{String.raw`\psi - \delta^2`}</M>, and when they are scored on
        separate cases, <M>{String.raw`p_Aq_A + p_Bq_B`}</M>. What is the ratio, and the correlation between the two
        models&rsquo; right-or-wrong verdicts?</>
    ),
    answer: String.raw`0.1196;\ \ 0.3076;\ \ 2.572;\ \ 0.612`,
    verify: "0.1196, 0.3076, 2.572, 0.612",
    solution: (
      <>
        <MathBlock>{String.raw`\begin{gathered} p_{10} = 0.80 - 0.75 = 0.05, \quad p_{01} = 0.07, \quad \psi = 0.12, \quad \delta = 0.02, \\ \psi - \delta^2 = 0.1196, \qquad 0.8 \times 0.2 + 0.82 \times 0.18 = 0.3076, \qquad \frac{0.3076}{0.1196} = 2.572, \\ \varphi = \frac{0.75 - 0.8 \times 0.82}{\sqrt{0.16 \times 0.1476}} = \frac{0.094}{0.15367} = 0.612. \end{gathered}`}</MathBlock>
        <p>
          The difference of the two variances is <M>{String.raw`0.188 = 2 \times 0.094`}</M>, twice the covariance: sharing
          the cases removes it.
        </p>
        <p>
          <strong>Check:</strong> the world on this page has <M>{String.raw`\varphi = 0.61`}</M> and a ratio of 2.54. Models
          trained on the same data usually find the same cases hard.
        </p>
      </>
    ),
  },
  {
    id: "n-b2",
    band: 2,
    statement: (
      <>A pilot suggests two models disagree on 10% of cases and the challenger leads by 2 points. How many shared test
        cases give McNemar&rsquo;s test 80% power at 0.05? How many for 90%?</>
    ),
    answer: String.raw`1{,}960;\ \ 2{,}623`,
    verify: "1960, 2623",
    solution: (
      <>
        <MathBlock>{String.raw`\begin{gathered} n = \frac{\big(1.96\sqrt{0.10} + 0.8416\sqrt{0.10 - 0.0004}\big)^2}{0.02^2} \\ = \frac{(0.61981 + 0.26560)^2}{0.0004} = 1959.9 \;\to\; 1{,}960, \\ n_{90} = \frac{(0.61981 + 1.2816 \times 0.31559)^2}{0.0004} = \frac{1.02427^2}{0.0004} = 2622.8 \;\to\; 2{,}623. \end{gathered}`}</MathBlock>
        <p>
          The cut-off uses the spread with no gap, <M>{String.raw`\sqrt\psi`}</M>; the curve the gap gives has spread{" "}
          <M>{String.raw`\sqrt{\psi - \delta^2}`}</M>.
        </p>
        <p>
          <strong>Check:</strong> about 196 disagreements are expected in 1,960 cases, and a 2-point lead is 39 more for
          the challenger: <M>{String.raw`39^2/196 = 7.8`}</M>, close to the 7.85 that 80% power needs.
        </p>
      </>
    ),
  },
  {
    id: "n-b3",
    band: 2,
    statement: (
      <>Two equally good models disagree on exactly 10 cases. Which splits does the exact McNemar test reject at 0.05, and
        what is its real chance of rejecting? Repeat for 11 disagreements.</>
    ),
    answer: String.raw`\tfrac{11}{512} = 0.021;\ \ \tfrac{3}{256} = 0.012`,
    verify: "11/512, 3/256",
    solution: (
      <>
        <MathBlock>{String.raw`\begin{gathered} m = 10{:}\ \ 2P(X \le 1) = \frac{2 \times 11}{1024} = 0.0215 \le 0.05, \quad 2P(X \le 2) = \frac{2 \times 56}{1024} = 0.109, \\ \text{reject } 0\text{–}10, 1\text{–}9 \text{ and their mirror images: } \frac{22}{1024} = \frac{11}{512}; \\ m = 11{:}\ \ 2P(X \le 1) = \frac{24}{2048} = 0.0117, \quad 2P(X \le 2) = \frac{2 \times 67}{2048} = 0.065, \quad \text{level } \frac{3}{256}. \end{gathered}`}</MathBlock>
        <p>
          The exact test never exceeds 0.05, but with few disagreements it falls well short of it. One more disagreement
          lowered the level, because the split 2&ndash;9 just misses.
        </p>
        <p>
          <strong>Check:</strong> the cell on the page prints 0.0215 and 0.0117 for <M>m</M> = 10 and 11.
        </p>
      </>
    ),
  },
  {
    id: "n-b4",
    band: 2,
    statement: (
      <>On the 106 of your cases in the fourth fifth of feature 6, the model alone is right on 3 and the challenger alone
        on 11. Find the exact p-value, the mid-p value <M>{String.raw`2\big[P(X < 3) + \tfrac12 P(X = 3)\big]`}</M>, and
        the uncorrected chi-squared p-value.</>
    ),
    answer: String.raw`0.0574;\ \ 0.0352;\ \ 0.0325`,
    verify: "0.0574, 0.0352, 0.0325",
    solution: (
      <>
        <MathBlock>{String.raw`\begin{gathered} 2^{14} = 16384{:}\quad \tbinom{14}{0} + \tbinom{14}{1} + \tbinom{14}{2} + \tbinom{14}{3} = 1 + 14 + 91 + 364 = 470, \\ p = \frac{940}{16384} = 0.0574, \qquad \text{mid-}p = \frac{2(106 + 182)}{16384} = 0.0352, \\ X^2 = \frac{8^2}{14} = 4.571, \quad p = 0.0325. \end{gathered}`}</MathBlock>
        <p>
          The exact test does not reject; the other two do. The mid-p value counts only half the probability of the split
          that was seen, which brings its level close to 0.05 on average but lets it exceed 0.05 for some numbers of
          disagreements.
        </p>
        <p>
          <strong>Check:</strong> the exact p-value minus the mid-p value is <M>{String.raw`P(X = 3) = 364/16384 = 0.0222`}</M>.
        </p>
      </>
    ),
  },

  // ---- band 3 · Extend -----------------------------------------------------------------
  {
    id: "n-c1",
    band: 3,
    statement: (
      <>(a) Show that McNemar&rsquo;s statistic is the square of the normal approximation to <M>{String.raw`c \sim \text{Binomial}(m, \tfrac12)`}</M>.
        (b) Show that it is also the paired z-statistic <M>{String.raw`\hat\delta/\text{SE}`}</M> with the standard error
        worked out as if there were no gap. (c) For your test set (b = 20, c = 39, n = 500), compute that z and the z with
        the paired standard error of the page, <M>{String.raw`\sqrt{b + c - (c - b)^2/n}\,/\,n`}</M>.</>
    ),
    hints: [
      <span key="h1">Under no gap, c has mean m/2 and variance m/4. Write c − m/2 in terms of c − b.</span>,
      <span key="h2">With no gap the per-case variance of the lead is ψ − δ² with δ = 0, and ψ is estimated by m/n.</span>,
    ],
    answer: String.raw`2.474;\ \ 2.489`,
    verify: "2.474, 2.489",
    technique: "one statistic, three readings: a binomial standardised, a paired z with the no-gap spread, a chi-squared on 1 df",
    solution: (
      <>
        <MathBlock>{String.raw`\begin{gathered} \text{(a)}\ \ \frac{c - m/2}{\sqrt{m}/2} = \frac{2c - b - c}{\sqrt m} = \frac{c - b}{\sqrt{b + c}}, \quad \text{squared: } \frac{(c - b)^2}{b + c}. \\ \text{(b)}\ \ \hat\delta = \frac{c - b}{n}, \quad \text{SE}_0 = \frac{\sqrt{\hat\psi}}{\sqrt n} = \frac{\sqrt{m/n}}{\sqrt n} = \frac{\sqrt{m}}{n}, \quad \frac{\hat\delta}{\text{SE}_0} = \frac{c - b}{\sqrt{b + c}}. \end{gathered}`}</MathBlock>
        <p>(c) The two standard errors differ only by the <M>{String.raw`(c - b)^2/n`}</M> term:</p>
        <MathBlock>{String.raw`\begin{gathered} \frac{19}{\sqrt{59}} = \frac{19}{7.6811} = 2.474, \\ \frac{19/500}{\sqrt{59 - 361/500}/500} = \frac{19}{\sqrt{58.278}} = \frac{19}{7.6340} = 2.489. \end{gathered}`}</MathBlock>
        <p>
          The test uses the spread with no gap, because that is the claim being tested; the interval uses the spread the
          data show. The two agree to the first decimal whenever the lead is small beside the disagreements.
        </p>
        <p>
          <strong>Check:</strong> <M>{String.raw`2.474^2 = 6.119`}</M>, the X² the page&rsquo;s cell prints.
        </p>
      </>
    ),
  },
  {
    id: "n-c2",
    band: 3,
    statement: (
      <>Two models disagree on exactly 100 cases. What is the smallest lead <M>{String.raw`|c - b|`}</M>, in cases, that
        McNemar&rsquo;s chi-squared test rejects at 0.05? The corrected test? The exact test, given{" "}
        <M>{String.raw`P(X \le 39) = 0.0176`}</M> and <M>{String.raw`P(X \le 40) = 0.0284`}</M> for{" "}
        <M>{String.raw`X \sim \text{Binomial}(100, \tfrac12)`}</M>?</>
    ),
    hints: [
      <span key="h1">Solve (c − b)² ≥ 3.8415 × 100. But c − b cannot take every value.</span>,
      <span key="h2">c − b = m − 2b, so it has the parity of m.</span>,
    ],
    answer: String.raw`20;\ \ 22;\ \ 22`,
    verify: "20, 22, 22",
    technique: "an integer statistic has a parity: c − b = m − 2b moves in steps of 2",
    solution: (
      <>
        <MathBlock>{String.raw`\begin{gathered} (c - b)^2 \ge 384.15 \;\Leftrightarrow\; |c - b| \ge 19.6; \\ c - b = 100 - 2b \text{ is even} \;\Rightarrow\; 20, \\ (|c - b| - 1)^2 \ge 384.15 \;\Leftrightarrow\; |c - b| \ge 20.6 \;\Rightarrow\; 22, \\ \text{exact: } 2P(X \le 39) = 0.035 \le 0.05 < 2P(X \le 40) = 0.057 \\ \Rightarrow\; b \le 39,\ |c - b| \ge 100 - 78 = 22. \end{gathered}`}</MathBlock>
        <p>
          A lead of 20 cases, 60 against 40, passes the plain chi-squared test and fails the other two; a lead of 21 cannot
          happen.
        </p>
        <p>
          <strong>Check:</strong> 60 against 40 gives <M>{String.raw`X^2 = 400/100 = 4.0`}</M>, just above 3.8415, and an
          exact p-value of <M>{String.raw`2 \times 0.0284 = 0.057`}</M>.
        </p>
      </>
    ),
  },
  {
    id: "n-c3",
    band: 3,
    statement: (
      <>You know two models score about 0.84 and 0.86 but not how their errors overlap. Find the smallest and largest
        possible disagreement rate <M>{String.raw`\psi = p_{10} + p_{01}`}</M>, and the cases McNemar&rsquo;s test needs
        for 80% power at each end.</>
    ),
    hints: [
      <span key="h1">p₀₁ − p₁₀ = 0.02 is fixed. Which values can p₁₀ take while all four cells stay between 0 and 1?</span>,
      <span key="h2">p₁₀ ≥ 0, and p₁₀ ≤ 1 − p_B, since the cases where only A is right are among the cases B gets wrong.</span>,
    ],
    answer: String.raw`0.02,\ 0.30;\ \ 391,\ 5{,}885`,
    verify: "0.02, 0.30, 391, 5885",
    technique: "Fréchet bounds: fixed margins leave one free cell, and its range bounds everything built on it",
    solution: (
      <>
        <MathBlock>{String.raw`\begin{gathered} \psi = 2p_{10} + 0.02, \\ 0 \le p_{10} \le \min(p_A,\ 1 - p_B) = 0.14 \;\Rightarrow\; 0.02 \le \psi \le 0.30, \\ \psi = 0.02{:}\ \ n = \frac{(1.96 \times 0.14142 + 0.8416 \times 0.14)^2}{0.0004} \\ = \frac{0.39501^2}{0.0004} = 390.1 \;\to\; 391, \\ \psi = 0.30{:}\ \ n = \frac{(1.96 \times 0.54772 + 0.8416 \times 0.54736)^2}{0.0004} \\ = \frac{1.53419^2}{0.0004} = 5884.4 \;\to\; 5{,}885. \end{gathered}`}</MathBlock>
        <p>
          At the low end every case B gets wrong, A gets wrong too: the models disagree only where B is right. At the high
          end their errors never coincide. A fifteenfold range, so plan from a measured disagreement rate, not from the
          accuracies.
        </p>
        <p>
          <strong>Check:</strong> at the high end <M>{String.raw`\psi - \delta^2 = 0.2996`}</M> exceeds{" "}
          <M>{String.raw`p_Aq_A + p_Bq_B = 0.2548`}</M>: errors that never coincide are negatively correlated. Even then the
          shared cases beat separate ones, which need about 10,005 here, because each model is scored on all of them.
        </p>
      </>
    ),
  },
  {
    id: "n-c4",
    band: 3,
    statement: (
      <>(a) Show that per case <M>{String.raw`\text{Var}(\text{B right} - \text{A right}) = p_Aq_A + p_Bq_B - 2(p_{11} - p_Ap_B) = \psi - \delta^2`}</M>.
        (b) In the world <M>{String.raw`p_A = 0.84293`}</M>, <M>{String.raw`p_B = 0.85656`}</M> and{" "}
        <M>{String.raw`p_{11} = 0.79940`}</M>. Find the covariance, the variance the unpaired test wrongly adds back, and
        the unpaired test&rsquo;s real chance of rejecting at 0.05 when the two models are equally good with the same
        disagreement rate.</>
    ),
    hints: [
      <span key="h1">The two verdicts are 0/1 variables with means p_A and p_B; their product is 1 only when both are right.</span>,
      <span key="h2">With no gap, the lead has standard error √(ψ/n) but the unpaired test divides by √(2p̄q̄/n): z is shrunk by that ratio.</span>,
    ],
    answer: String.raw`0.07738;\ \ 0.15476;\ \ 0.0018`,
    verify: "0.07738, 0.15476, 0.0018",
    technique: "count every covariance: a shared case correlates the two scores, and the variance of a difference subtracts twice it",
    solution: (
      <>
        <MathBlock>{String.raw`\begin{gathered} \text{(a)}\ \ \text{Var}(Y_B - Y_A) = p_Bq_B + p_Aq_A - 2\,\text{Cov}, \\ \text{Cov} = E[Y_AY_B] - p_Ap_B = p_{11} - p_Ap_B; \\ (Y_B - Y_A)^2 = 1 \text{ exactly when they disagree, so the variance is also } \psi - \delta^2. \\ \text{(b)}\ \ \text{Cov} = 0.79940 - 0.84293 \times 0.85656 = 0.79940 - 0.72202 = 0.07738, \\ 2\,\text{Cov} = 0.15476. \end{gathered}`}</MathBlock>
        <p>
          With equal accuracies <M>{String.raw`\bar p = 0.849745`}</M> and <M>{String.raw`\psi = 0.10069`}</M>:
        </p>
        <MathBlock>{String.raw`\begin{gathered} \sqrt{\frac{2\bar p\bar q}{\psi}} = \sqrt{\frac{0.25536}{0.10069}} = 1.5925, \\ P(\text{reject}) = 2\Phi(-1.96 \times 1.5925) = 2\Phi(-3.121) = 0.0018. \end{gathered}`}</MathBlock>
        <p>
          The unpaired test thinks the lead is 1.59 times noisier than it is, so it raises a false alarm 0.18% of the time
          instead of 5%, and it pays for that caution in power.
        </p>
        <p>
          <strong>Check:</strong> <M>{String.raw`0.25526 - 0.15476 = 0.10050`}</M>, the shared-case variance the page&rsquo;s
          cell prints; the cell&rsquo;s no-gap world rejects 0.1&ndash;0.3% of the time with the unpaired test.
        </p>
      </>
    ),
  },
];
