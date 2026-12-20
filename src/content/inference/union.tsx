import { M, MathBlock } from "@/components/Math";
import type { Problem } from "@/components/Practice";

// Practice set for statistical-inference/many-comparisons, to the standard in docs/math-pedagogy-plan.md §5.
// Every `verify` field is parsed out of this file by scripts/math_check.py, which recomputes the answer from the
// statement and fails on a mismatch.
//
// Conventions, as the page states them: alpha = 0.05 for the whole family unless a problem says otherwise; m tests;
// Bonferroni rejects p <= alpha/m; Holm compares the i-th smallest p with alpha/(m - i + 1) and stops at the first
// failure; "independent" means the tests' verdicts are independent; E max of m independent standard normals is
// 0.5642 (m = 2), 1.5388 (m = 10) and 1.8675 (m = 20).

export const UNION_PROBLEMS: Problem[] = [
  // ---- band 1 · Apply -----------------------------------------------------------------
  {
    id: "u-a1",
    band: 1,
    statement: (
      <>Five independent tests are run at 0.05 each, and every null hypothesis is true. What is the chance of at least
        one false rejection? What level should each test use under Bonferroni to hold the family at 0.05?</>
    ),
    answer: String.raw`0.2262;\ \ 0.01`,
    verify: "0.2262, 0.01",
    solution: (
      <>
        <MathBlock>{String.raw`\begin{gathered} 1 - 0.95^5 = 1 - 0.7738 = 0.2262, \\ \alpha/m = 0.05/5 = 0.01. \end{gathered}`}</MathBlock>
        <p>
          Each test alone keeps its 5%; five of them together raise a false alarm more than one time in five.
        </p>
        <p>
          <strong>Check:</strong> the union bound gives <M>{String.raw`5 \times 0.05 = 0.25`}</M>, a little above 0.2262,
          as it must be: it counts the overlaps twice.
        </p>
      </>
    ),
  },
  {
    id: "u-a2",
    band: 1,
    statement: (
      <>Five tests give p-values 0.004, 0.011, 0.020, 0.030 and 0.240. How many does Bonferroni reject at a family level
        of 0.05? How many does Holm reject?</>
    ),
    answer: String.raw`1;\ \ 2`,
    verify: "1, 2",
    solution: (
      <>
        <p>
          Bonferroni compares every p-value with <M>{String.raw`0.05/5 = 0.01`}</M>: only 0.004 is below. Holm walks up
          the sorted list with thresholds <M>{String.raw`0.05/5, 0.05/4, 0.05/3, \dots`}</M>:
        </p>
        <MathBlock>{String.raw`\begin{gathered} 0.004 \le 0.01 \ \checkmark, \qquad 0.011 \le 0.0125 \ \checkmark, \\ 0.020 > 0.0167 \ \text{stop.} \end{gathered}`}</MathBlock>
        <p>
          Holm rejects two. Once the first hypothesis is rejected, only four remain that could be true, so the second
          test is held to <M>{String.raw`0.05/4`}</M> instead of <M>{String.raw`0.05/5`}</M>.
        </p>
        <p>
          <strong>Check:</strong> Holm&rsquo;s first threshold is Bonferroni&rsquo;s, so it can never reject fewer.
        </p>
      </>
    ),
  },
  {
    id: "u-a3",
    band: 1,
    statement: (
      <>Twenty independent tests of true null hypotheses are run at 0.05 each. How many false rejections do you
        expect, and what is the chance of none at all?</>
    ),
    answer: String.raw`1;\ \ 0.3585`,
    verify: "1, 0.3585",
    solution: (
      <>
        <MathBlock>{String.raw`\begin{gathered} E[\text{false rejections}] = 20 \times 0.05 = 1, \\ P(\text{none}) = 0.95^{20} = 0.3585. \end{gathered}`}</MathBlock>
        <p>
          The expected number needs no independence: expectation adds whatever the dependence. The chance of none
          does need it.
        </p>
        <p>
          <strong>Check:</strong> a Poisson with mean 1 gives <M>{String.raw`e^{-1} = 0.3679`}</M> for none, close to 0.3585.
        </p>
      </>
    ),
  },
  {
    id: "u-a4",
    band: 1,
    statement: (
      <>Of 20 configurations tested against a baseline, the best has p = 0.0034. What is its Bonferroni-adjusted
        p-value, <M>{String.raw`\min(1, mp)`}</M>? Does it survive at a family level of 0.05?</>
    ),
    answer: String.raw`0.068;\ \text{no}`,
    verify: "0.068",
    solution: (
      <>
        <MathBlock>{String.raw`20 \times 0.0034 = 0.068 > 0.05.`}</MathBlock>
        <p>
          It does not. An adjusted p-value is the smallest family level at which the test would be rejected, so it can
          be read against 0.05 directly, the same comparison as <M>{String.raw`0.0034 > 0.05/20 = 0.0025`}</M>.
        </p>
        <p>
          <strong>Check:</strong> for the smallest p-value, Holm&rsquo;s adjustment is the same <M>{String.raw`mp`}</M>, so
          Holm does not rescue it either.
        </p>
      </>
    ),
  },
  {
    id: "u-a5",
    band: 1,
    statement: (
      <>A team holds its family-wise error at 0.05 with Bonferroni and refuses to test anything at a level below
        0.001. How many tests can it run?</>
    ),
    answer: String.raw`50`,
    verify: "50",
    solution: (
      <>
        <MathBlock>{String.raw`\frac{0.05}{m} \ge 0.001 \iff m \le 50.`}</MathBlock>
        <p>
          Fifty. Every extra test makes all the others harder to pass: the price of a family is paid by each member.
        </p>
        <p>
          <strong>Check:</strong> at <M>{String.raw`m = 51`}</M> the level is <M>{String.raw`0.00098`}</M>, under 0.001.
        </p>
      </>
    ),
  },

  // ---- band 2 · Analyse ---------------------------------------------------------------
  {
    id: "u-b1",
    band: 2,
    statement: (
      <>Three tests give p = 0.01, 0.02 and 0.03. Holm&rsquo;s adjusted p-values are{" "}
        <M>{String.raw`\tilde p_{(i)} = \max_{j \le i} \min\{1, (m - j + 1)\,p_{(j)}\}`}</M>. Find all three. Which
        hypotheses fall at 0.05?</>
    ),
    answer: String.raw`0.03,\ 0.04,\ 0.04;\ \text{all three}`,
    verify: "0.03, 0.04, 0.04",
    solution: (
      <>
        <MathBlock>{String.raw`\begin{gathered} \tilde p_{(1)} = 3 \times 0.01 = 0.03, \qquad \tilde p_{(2)} = \max(0.03,\ 2 \times 0.02) = 0.04, \\ \tilde p_{(3)} = \max(0.04,\ 1 \times 0.03) = 0.04. \end{gathered}`}</MathBlock>
        <p>
          All three are at most 0.05, so all three fall. The running maximum keeps the adjusted values in the same
          order as the raw ones: without it the third would be 0.03, below the second, and the procedure&rsquo;s
          &ldquo;stop at the first failure&rdquo; would be broken.
        </p>
        <p>
          <strong>Check:</strong> step by step, <M>{String.raw`0.01 \le 0.05/3`}</M>, <M>{String.raw`0.02 \le 0.05/2`}</M>,{" "}
          <M>{String.raw`0.03 \le 0.05`}</M>. Bonferroni (threshold 0.0167) would reject only the first.
        </p>
      </>
    ),
  },
  {
    id: "u-b2",
    band: 2,
    statement: (
      <>Ten configurations all have true accuracy 0.80, and each is scored on its own independent 400-case test set.
        Using the normal approximation, find the standard error of one score and how far, in points, the best of the
        ten scores sits above 0.80 on average.</>
    ),
    answer: String.raw`0.02;\ \ +3.078 \text{ points}`,
    verify: "0.02, 3.078",
    solution: (
      <>
        <MathBlock>{String.raw`\begin{gathered} \text{SE} = \sqrt{\frac{0.8 \times 0.2}{400}} = 0.02, \\ E[\max] - 0.80 = 1.5388 \times 0.02 = 0.03078. \end{gathered}`}</MathBlock>
        <p>
          Each score is <M>{String.raw`0.80 + 0.02\,Z_i`}</M> with independent standard normals, so the best is{" "}
          <M>{String.raw`0.80 + 0.02 \max Z_i`}</M>. The winner reports about 83.1% for a configuration that is 80%
          accurate, and nothing about the winner is better than the other nine.
        </p>
        <p>
          <strong>Check:</strong> the expected maximum grows slowly, roughly like <M>{String.raw`\sqrt{2\ln m}`}</M>: 2.15
          for ten, an overestimate, but the right size.
        </p>
      </>
    ),
  },
  {
    id: "u-b3",
    band: 2,
    statement: (
      <>With independent tests at 0.05 each and every null true, what is the smallest number of tests for which a
        false rejection becomes more likely than not? What is the family-wise error there?</>
    ),
    answer: String.raw`14;\ \ 0.5123`,
    verify: "14, 0.5123",
    solution: (
      <>
        <MathBlock>{String.raw`\begin{gathered} 1 - 0.95^m > \tfrac12 \iff m > \frac{\ln 0.5}{\ln 0.95} = 13.51, \\ 1 - 0.95^{14} = 0.5123. \end{gathered}`}</MathBlock>
        <p>
          Fourteen tests: a coin flip&rsquo;s chance of at least one &ldquo;significant&rdquo; result from pure noise.
        </p>
        <p>
          <strong>Check:</strong> at 13, <M>{String.raw`1 - 0.95^{13} = 0.4867`}</M>, still under a half.
        </p>
      </>
    ),
  },
  {
    id: "u-b4",
    band: 2,
    statement: (
      <>Šidák&rsquo;s correction tests each of <M>m</M> independent hypotheses at{" "}
        <M>{String.raw`1 - (1 - \alpha)^{1/m}`}</M>, which makes the family-wise error exactly <M>{String.raw`\alpha`}</M>.
        Find this level for <M>{String.raw`m = 10`}</M> and compare it with Bonferroni&rsquo;s.</>
    ),
    answer: String.raw`0.005116 \text{ against } 0.005`,
    verify: "0.005116",
    solution: (
      <>
        <MathBlock>{String.raw`1 - 0.95^{1/10} = 1 - e^{\ln(0.95)/10} = 0.005116.`}</MathBlock>
        <p>
          Bonferroni&rsquo;s 0.005 is 2.3% stricter. The gain is too small to matter in practice, and Šidák&rsquo;s
          level is exact only for independent tests; Bonferroni&rsquo;s holds for any dependence.
        </p>
        <p>
          <strong>Check:</strong> <M>{String.raw`(1 - 0.005116)^{10} = 0.9500`}</M>.
        </p>
      </>
    ),
  },

  // ---- band 3 · Prove and extend --------------------------------------------------------
  {
    id: "u-c1",
    band: 3,
    statement: (
      <>Bonferroni holds the family-wise error at or below <M>{String.raw`\alpha`}</M> whatever the dependence. With{" "}
        <M>{String.raw`\alpha = 0.05`}</M> and twenty true-null tests, find its actual family-wise error when the twenty
        are (i) identical copies of one test, and (ii) ten copies each of two independent tests.</>
    ),
    hints: [
      <span key="h1">Copies of one test reject together: count how many different tests there really are.</span>,
      <span key="h2">Each copy is run at <M>{String.raw`0.05/20`}</M>, however many different tests there are.</span>,
    ],
    answer: String.raw`0.0025;\ \ 0.004994`,
    verify: "0.0025, 0.004994",
    solution: (
      <>
        <p>
          (i) Every copy is run at <M>{String.raw`0.0025`}</M> and they all reject or all keep, so the family errs
          exactly when the one test does: 0.0025. (ii) The family errs when either of the two different tests rejects:
        </p>
        <MathBlock>{String.raw`1 - (1 - 0.0025)^2 = 0.004994.`}</MathBlock>
        <p>
          Bonferroni divides by the number of tests, but the family-wise error depends on how many <em>different</em>{" "}
          tests there are. With strongly dependent tests it is far stricter than it needs to be. This is why the
          lab&rsquo;s Bonferroni intervals on a shared test set miss together only 1.2 to 1.4% of the time: twenty forests
          on one test set behave like a handful of different tests, not twenty.
        </p>
        <p>
          <strong>Check:</strong> twenty independent tests give <M>{String.raw`1 - 0.9975^{20} = 0.0488`}</M>, the case
          the bound was built for.
        </p>
      </>
    ),
  },
  {
    id: "u-c2",
    band: 3,
    statement: (
      <>Two configurations&rsquo; scores are <M>{String.raw`\mu + \sigma X_1`}</M> and{" "}
        <M>{String.raw`\mu + \sigma X_2`}</M> with <M>{String.raw`X_1, X_2`}</M> standard normal and correlation{" "}
        <M>{String.raw`\rho`}</M>. Find <M>{String.raw`E[\max(X_1, X_2)]`}</M> for <M>{String.raw`\rho = 0`}</M> and for{" "}
        <M>{String.raw`\rho = 0.88`}</M>.</>
    ),
    hints: [
      <span key="h1"><M>{String.raw`\max(a, b) = \tfrac12(a + b) + \tfrac12|a - b|`}</M>.</span>,
      <span key="h2"><M>{String.raw`X_1 - X_2`}</M> is normal with variance <M>{String.raw`2(1 - \rho)`}</M>, and{" "}
        <M>{String.raw`E|N(0, v)| = \sqrt{2v/\pi}`}</M>.</span>,
    ],
    answer: String.raw`0.5642;\ \ 0.1954`,
    verify: "0.5642, 0.1954",
    solution: (
      <>
        <MathBlock>{String.raw`\begin{gathered} E[\max(X_1, X_2)] = \tfrac12 E[X_1 + X_2] + \tfrac12 E|X_1 - X_2| = 0 + \tfrac12\sqrt{\frac{2 \cdot 2(1 - \rho)}{\pi}} = \sqrt{\frac{1 - \rho}{\pi}}, \\ \rho = 0:\ \frac{1}{\sqrt\pi} = 0.5642, \qquad \rho = 0.88:\ \sqrt{\frac{0.12}{\pi}} = 0.1954. \end{gathered}`}</MathBlock>
        <p>
          Only the difference between the two scores can make one of them look better, and a shared test set makes
          that difference small. The common part moves both scores together and cannot be selected for.
        </p>
        <p>
          <strong>Check:</strong> at <M>{String.raw`\rho = 1`}</M> the formula gives 0: two identical scores have no best.
        </p>
      </>
    ),
  },
  {
    id: "u-c3",
    band: 3,
    statement: (
      <>Two tests, family level 0.05. The smaller p-value is 0.02. What is the largest the other can be for Holm to
        reject both? For Bonferroni to reject both?</>
    ),
    hints: [
      <span key="h1">Holm&rsquo;s second threshold is <M>{String.raw`\alpha/(m - 1)`}</M>.</span>,
      <span key="h2">Check that 0.02 passes Holm&rsquo;s first step.</span>,
    ],
    answer: String.raw`0.05;\ \ 0.025`,
    verify: "0.05, 0.025",
    solution: (
      <>
        <p>
          Holm&rsquo;s first step needs <M>{String.raw`0.02 \le 0.05/2 = 0.025`}</M>, which holds. Its second needs{" "}
          <M>{String.raw`p_{(2)} \le 0.05/1 = 0.05`}</M>. Bonferroni needs both at or below 0.025.
        </p>
        <MathBlock>{String.raw`\text{Holm: } p_{(2)} \le 0.05, \qquad \text{Bonferroni: } p_{(2)} \le 0.025.`}</MathBlock>
        <p>
          Holm&rsquo;s last test is run at the full <M>{String.raw`\alpha`}</M>. This is safe: if the first hypothesis was
          rightly rejected, only one hypothesis remains that could be true, and a single test at 0.05 is fine. If the
          first was wrongly rejected, the family has already erred, and nothing done afterwards changes that.
        </p>
        <p>
          <strong>Check:</strong> with <M>{String.raw`p = (0.02, 0.04)`}</M>, Holm rejects both and Bonferroni only the
          first.
        </p>
      </>
    ),
  },
  {
    id: "u-c4",
    band: 3,
    statement: (
      <>Twenty configurations all have true accuracy 0.90. How many cases must each test set have for the winner&rsquo;s
        average optimism to be at most half a point, if each configuration gets its own independent test set? If they
        share one test set and their scores have correlation 0.88?</>
    ),
    hints: [
      <span key="h1">The optimism is <M>{String.raw`1.8675\,\sigma`}</M> for independent scores, with{" "}
        <M>{String.raw`\sigma = \sqrt{0.9 \times 0.1/n}`}</M>.</span>,
      <span key="h2">With equicorrelated scores only <M>{String.raw`\sqrt{1 - \rho}\,\sigma`}</M> of the spread can be selected
        for.</span>,
    ],
    answer: String.raw`12{,}555;\ \ 1{,}507`,
    verify: "12555, 1507",
    solution: (
      <>
        <MathBlock>{String.raw`\begin{gathered} 1.8675\sqrt{\frac{0.09}{n}} \le 0.005 \iff n \ge \Big(\frac{1.8675 \times 0.3}{0.005}\Big)^2 = 12{,}554.9, \\ \text{shared: } n \ge 0.12 \times 12{,}554.9 = 1{,}506.6. \end{gathered}`}</MathBlock>
        <p>
          12,555 cases each, or 1,507 shared. Write each score as{" "}
          <M>{String.raw`\sqrt\rho\, Z_0 + \sqrt{1 - \rho}\, Z_i`}</M> (times <M>{String.raw`\sigma`}</M>): the maximum is{" "}
          <M>{String.raw`\sqrt\rho\, Z_0 + \sqrt{1 - \rho}\,\max Z_i`}</M>, whose mean is{" "}
          <M>{String.raw`\sqrt{1 - \rho}`}</M> times the independent one. A shared test set cuts the optimism, but it does
          not remove the noise <M>{String.raw`Z_0`}</M> that every score carries.
        </p>
        <p>
          <strong>Check:</strong> the required size scales as the square of the optimism you will tolerate: a quarter
          point would need four times the cases.
        </p>
      </>
    ),
  },
];
