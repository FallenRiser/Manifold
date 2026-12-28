import { Solve } from "@/components/Solve";
import { M } from "@/components/Math";
import type { Problem } from "@/components/Practice";

// Practice set for statistical-inference/many-comparisons, to the standard in docs/math-pedagogy-plan.md §5.
// Every `verify` field is parsed out of this file by scripts/math_check.py, which recomputes the answer from the
// statement and fails on a mismatch.
//
// Conventions, as the page states them: alpha = 0.05 for the whole family unless a problem says otherwise; m tests;
// Bonferroni rejects p <= alpha/m; Holm compares the i-th smallest p with alpha/(m - i + 1) and stops at the first
// failure; "independent" means the tests' verdicts are independent; E max of m independent standard normals is
// 0.5642 (m = 2), 1.5388 (m = 10) and 1.8675 (m = 20).

const r = String.raw;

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
      <Solve
        idea={<>“At least one false alarm” is the opposite of “no false alarm in any of the five”. Independent chances multiply. And <strong>Bonferroni’s</strong> remedy is simple: share the 5% among all the tests.</>}
        steps={[
          { do: <>No false alarm in five tests.</>, math: r`0.95^5 \approx 0.7738` },
          { do: <>“At least one” is the opposite of “none”.</>, math: r`1 - 0.7738 = 0.2262` },
          { do: <>Bonferroni divides the family level by the number of tests.</>, math: r`\frac{0.05}{5} = 0.01` },
        ]}
        check={<>With 0.01 each: <M>{r`1 - 0.99^5 = 0.049`}</M>, just below 5%. It works. And a rough estimate for the first: <M>{r`5 \cdot 0.05 = 0.25`}</M> is a little more than 0.2262, because it counts double alarms twice.</>}
      />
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
      <Solve
        idea={<><strong>Bonferroni</strong> compares every <M>{r`p`}</M>-value with <M>{r`\tfrac{0.05}{5}`}</M>. <strong>Holm</strong> goes step by step from the smallest: the first against <M>{r`\tfrac{0.05}{5}`}</M>, the next against <M>{r`\tfrac{0.05}{4}`}</M>, then <M>{r`\tfrac{0.05}{3}`}</M>, and it stops at the first failure. It’s allowed to be milder, because after each rejection fewer claims are left.</>}
        steps={[
          { do: <>Bonferroni with 0.01: only 0.004 is below.</>, math: r`1` },
          { do: <>Holm: first and second step.</>, math: r`0.004 \le 0.01 \text{ (yes)}, \qquad 0.011 \le 0.0125 \text{ (yes)}` },
          { do: <>For the third step, divide 0.05 by the 3 hypotheses that are left.</>, math: r`0.020 \le 0.0167 \text{ (no, stop)}` },
          { do: <>The first two have passed, and at the third Holm stops. So it rejects</>, math: r`2` },
        ]}
        check={<>Holm’s first step is the same as Bonferroni’s, and all later ones are milder. So Holm never rejects fewer, and it keeps the same guarantee. There’s no reason not to use it.</>}
      />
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
      <Solve
        idea={<>Averages add up, whether the tests are independent or not. So the expected number is just 20 times 0.05. The chance of <strong>none</strong> at all does need independence: then you multiply.</>}
        steps={[
          { do: <>Multiply the number of tests by the chance of a false alarm.</>, math: r`20 \cdot 0.05 = 1` },
          { do: <>No alarm in any of the twenty.</>, math: r`0.95^{20} \approx 0.3585` },
        ]}
        check={<>So with twenty tests of nothing, you find something in 64% of cases. Compare with a Poisson count with mean 1: its chance of 0 is <M>{r`e^{-1} = 0.368`}</M>. Very close.</>}
      />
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
      <Solve
        idea={<>Instead of dividing the 5% by the number of tests, you can multiply the <M>{r`p`}</M>-value by it. Then you compare the result with 0.05 directly. That’s the <strong>adjusted</strong> <M>{r`p`}</M>-value.</>}
        steps={[
          { do: <>Multiply the best p-value by the number of configurations.</>, math: r`20 \cdot 0.0034 = 0.068` },
          { do: <>Compare.</>, math: r`0.068 > 0.05`, why: <>It doesn’t survive.</> },
        ]}
        check={<>The other way round: <M>{r`0.0034 > \tfrac{0.05}{20} = 0.0025`}</M>. The same verdict. On its own 0.0034 looks impressive. As the best of twenty, it isn’t.</>}
      />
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
      <Solve
        idea={<>Bonferroni’s level for each test is <M>{r`\tfrac{0.05}{m}`}</M>. That mustn’t fall below 0.001. Solve for <M>{r`m`}</M>.</>}
        steps={[
          { do: <>Each of <M>{r`m`}</M> tests gets the level <M>{r`\frac{0.05}{m}`}</M>. That mustn’t fall below 0.001.</>, math: r`\frac{0.05}{m} \ge 0.001` },
          { do: <>Multiply by <M>{r`m`}</M>, and divide by 0.001.</>, math: r`m \le \frac{0.05}{0.001} = 50` },
        ]}
        check={<>With 51 tests the level would be 0.00098, just too low. So every extra test makes all the others harder to pass. That’s a good reason to test only what you really want to know.</>}
      />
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
      <Solve
        idea={<>Holm’s adjusted values: multiply the smallest by 3, the next by 2, the last by 1. Then make sure that they never go <strong>down</strong>: each must be at least as large as the one before. That’s the “running maximum”, and it mirrors the rule “stop at the first failure”.</>}
        steps={[
          { do: <>The smallest is multiplied by the number of all tests, 3.</>, math: r`3 \cdot 0.01 = 0.03` },
          { do: <>The second is multiplied by 2. And it may not be below the first.</>, math: r`\max(0.03,\ 2 \cdot 0.02) = 0.04` },
          { do: <>The third would be <M>{r`1 \cdot 0.03 = 0.03`}</M>, but it mustn’t be below the second.</>, math: r`\max(0.04,\ 0.03) = 0.04` },
          { do: <>All three are at most 0.05, so all three are rejected.</> },
        ]}
        check={<>Step by step: <M>{r`0.01 \le \tfrac{0.05}{3}`}</M>, <M>{r`0.02 \le \tfrac{0.05}{2}`}</M>, <M>{r`0.03 \le 0.05`}</M>. All pass. Bonferroni, with 0.0167 for each, would reject only the first.</>}
      />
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
      <Solve
        idea={<>All ten are equally good, so their scores differ only by luck. The best of ten lucky draws lies above the truth on average. The table says that the largest of ten standard normals averages 1.5388. Multiply by the standard error.</>}
        steps={[
          { do: <>The standard error of one score.</>, math: r`\sqrt{\frac{0.8 \cdot 0.2}{400}} = 0.02` },
          { do: <>The average head start of the best.</>, math: r`1.5388 \cdot 0.02 \approx 0.03078` },
          { do: <>In points, that’s a hundred times as much.</>, math: r`3.078` },
        ]}
        check={<>So the winner reports about 83% although it’s 80% accurate, just like the other nine. Whenever you choose the best on a test set, its score on that set is too good. Report it on fresh cases.</>}
      />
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
      <Solve
        idea={<>You look for the smallest <M>{r`m`}</M> with <M>{r`1 - 0.95^m`}</M> above one half. So <M>{r`0.95^m`}</M> must fall below one half. Take logarithms: the exponent comes down. <M>{r`\ln 0.95`}</M> is negative, so the sign turns when you divide.</>}
        steps={[
          { do: <>No false alarm in <M>{r`m`}</M> tests must be less likely than one half. Take logarithms on both sides.</>, math: r`0.95^m < 0.5 \quad\Rightarrow\quad m > \frac{\ln 0.5}{\ln 0.95} = \frac{0.693147}{0.051293} \approx 13.51` },
          { do: <>The number of tests must be whole. So take the next one.</>, math: r`14` },
          { do: <>With this number, the chance of at least one false alarm is</>, math: r`1 - 0.95^{14} \approx 0.5123` },
        ]}
        check={<>With 13 tests it’s <M>{r`1 - 0.95^{13} \approx 0.4867`}</M>, just below. So fourteen looks at pure noise, and it’s more likely than not that you’ll “find” something.</>}
      />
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
      <Solve
        idea={<>Bonferroni is slightly too strict, because it counts overlaps double. For <strong>independent</strong> tests you can find the exact level: choose it so that the chance of no alarm is exactly 0.95. That’s Šidák’s version.</>}
        steps={[
          { do: <>The condition for each test’s level <M>{r`a`}</M>.</>, math: r`(1 - a)^{10} = 0.95` },
          { do: <>Take the tenth root on both sides.</>, math: r`1 - a = 0.95^{0.1} \approx 0.994884` },
          { do: <>So the level for each test is</>, math: r`a \approx 0.005116` },
        ]}
        check={<>Bonferroni says 0.005, only 2.3% less. The gain is tiny, and Šidák’s level is exact only for independent tests. Bonferroni’s works always. That’s why people keep using the simple one.</>}
      />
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
      <Solve
        idea={<>Bonferroni divides by the number of tests, 20. But what counts is how many <strong>different</strong> tests there are. If they’re copies of each other, they raise their alarms together, and dividing by 20 is far too strict.</>}
        steps={[
          { do: <>(i) Twenty copies: they all reject or none does. So it’s one test at</>, math: r`\frac{0.05}{20} = 0.0025` },
          { do: <>(ii) Two different tests, ten copies each. At least one of the two:</>, math: r`1 - (1 - 0.0025)^2 = 1 - 0.99500625 \approx 0.004994` },
        ]}
        check={<>For twenty <strong>independent</strong> tests it’s <M>{r`1 - 0.9975^{20} = 0.0488`}</M>, close to the promised 5%. That’s the case the rule was made for. Twenty forests on the same test set behave like only a few different tests, so there Bonferroni is overly careful.</>}
      />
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
      <Solve
        idea={<>The larger of two numbers is their average plus half of their distance: <M>{r`\max(a, b) = \tfrac{a + b}{2} + \tfrac{|a - b|}{2}`}</M>. The averages are 0 here. So only the <strong>distance</strong> matters, and that’s small when the two are strongly correlated.</>}
        steps={[
          { do: <>The difference is normal with the variance <M>{r`1 + 1 - 2\rho = 2(1 - \rho)`}</M>. The average size of a normal variable with standard deviation <M>{r`s`}</M> is <M>{r`s\sqrt{\tfrac2\pi}`}</M>.</>, math: r`\frac12\sqrt{\frac{2 \cdot 2(1 - \rho)}{\pi}} = \sqrt{\frac{1 - \rho}{\pi}}` },
          { do: <>For <M>{r`\rho = 0`}</M>, the formula gives</>, math: r`\sqrt{\frac{1}{\pi}} \approx 0.5642` },
          { do: <>For <M>{r`\rho = 0.88`}</M>, <M>{r`1 - \rho = 0.12`}</M> stands on top.</>, math: r`\sqrt{\frac{0.12}{\pi}} \approx 0.1954` },
        ]}
        check={<>With <M>{r`\rho = 1`}</M> the formula gives 0: two identical scores have no winner. So sharing a test set makes the winner’s curse smaller. The luck that both share lifts both, and you can’t choose for it.</>}
      />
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
      <Solve
        idea={<>With two tests, Holm needs the smaller <M>{r`p`}</M> to be at most <M>{r`\tfrac{0.05}{2}`}</M>, and after that the other only at most 0.05. Bonferroni needs both at most 0.025.</>}
        steps={[
          { do: <>Holm compares the smaller p-value with half of the family level.</>, math: r`0.02 \le 0.025 \text{ (passes)}` },
          { do: <>So the second may be as large as</>, math: r`\frac{0.05}{1} = 0.05` },
          { do: <>Bonferroni asks the same of both. So the larger one may be at most</>, math: r`\frac{0.05}{2} = 0.025` },
        ]}
        check={<>Is Holm’s milder second step safe? If the first claim was rightly rejected, only one claim is left that could be true, and a single test at 5% is fine. If the first was wrongly rejected, the family has already made its error, and nothing later can make it worse.</>}
      />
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
      <Solve
        idea={<>The winner’s head start is <M>{r`1.8675`}</M> standard errors for twenty independent scores (from the table). Set it to half a point and solve for <M>{r`n`}</M>. If all share one test set, the common part of the luck cancels in the comparison, and only the share <M>{r`1 - \rho`}</M> of the variance is left.</>}
        steps={[
          { do: <>With test sets of their own, the head start is 1.8675 standard errors. It must be at most half a point.</>, math: r`1.8675 \cdot \sqrt{\frac{0.9 \cdot 0.1}{n}} \le 0.005` },
          { do: <>Solve for <M>{r`n`}</M>: bring the root to one side, and square.</>, math: r`n \ge \left(\frac{1.8675 \cdot 0.3}{0.005}\right)^2 = 112.05^2 \approx 12555` },
          { do: <>With a shared test set, the head start gets the factor <M>{r`\sqrt{1 - 0.88}`}</M>. So <M>{r`n`}</M> gets the factor 0.12.</>, math: r`0.12 \cdot 12555.2 \approx 1506.6 \quad\Rightarrow\quad 1507` },
        ]}
        check={<>One shared test set with 1,507 cases instead of twenty with 12,555 each. But careful: sharing removes the head start, not the uncertainty. If the shared set is easy, <strong>all</strong> twenty scores are too high.</>}
      />
    ),
  },
];
