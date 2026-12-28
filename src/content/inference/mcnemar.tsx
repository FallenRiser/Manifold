import { Solve } from "@/components/Solve";
import { M } from "@/components/Math";
import type { Problem } from "@/components/Practice";

// Practice set for statistical-inference/two-models-one-test-set, to the standard in docs/math-pedagogy-plan.md §5.
// Every `verify` field is parsed out of this file by scripts/math_check.py, which recomputes the answer from the
// statement and fails on a mismatch.
//
// Conventions, as the page states them: b = cases only the model gets right, c = cases only the challenger gets
// right, m = b + c; tests two-sided at 0.05; χ² = (c − b)²/m, corrected (|c − b| − 1)²/m, both on 1 df with 95% point
// 3.8415; z₀.₀₂₅ = 1.96, z₀.₂ = 0.8416, z₀.₁ = 1.2816.

const r = String.raw;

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
      <Solve
        idea={<>Two models on the same cases: only the cases where they <strong>disagree</strong> can tell you which is better. If both are equally good, the disagreements split like coin flips. <strong>McNemar’s</strong> statistic compares the two sides: <M>{r`\tfrac{(c - b)^2}{b + c}`}</M>. The correction takes 1 off the difference first.</>}
        steps={[
          { do: <>There are <M>{r`15 + 27 = 42`}</M> disagreements. Without the correction.</>, math: r`\frac{(27 - 15)^2}{42} = \frac{144}{42} \approx 3.429` },
          { do: <>With the correction, take 1 away from the difference before squaring.</>, math: r`\frac{(12 - 1)^2}{42} = \frac{121}{42} \approx 2.881` },
          { do: <>The <M>{r`p`}</M>-values, from the root as a two-sided <M>{r`z`}</M>.</>, math: r`2\left(1 - \Phi(1.8516)\right) \approx 0.064, \qquad 2\left(1 - \Phi(1.6973)\right) \approx 0.090` },
          { do: <>The cutoff is 3.8415. Neither reaches it.</> },
        ]}
        check={<>The number 400 wasn’t needed at all. The other 358 cases, where both are right or both wrong, add the same to both scores. In coins: 27 heads in 42 flips is <M>{r`\tfrac{27 - 21}{3.24} = 1.85`}</M> standard deviations too many.</>}
      />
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
      <Solve
        idea={<>With only 8 disagreements, count exactly instead of using a curve. If the models are equally good, each disagreement is a coin flip. So how likely is a split of 1 to 7 or worse, in either direction?</>}
        steps={[
          { do: <>One side: 0 or 1 heads in 8 flips.</>, math: r`\frac{\binom80 + \binom81}{2^8} = \frac{1 + 8}{256} = \frac{9}{256}` },
          { do: <>Both directions count, so double it.</>, math: r`p = 2 \cdot \frac{9}{256} = \frac{9}{128} \approx 0.070` },
          { do: <>The chi-squared statistic, and its <M>{r`p`}</M>-value.</>, math: r`\frac{(7 - 1)^2}{8} = 4.5 = \frac92, \qquad p \approx 0.034` },
        ]}
        check={<>The two disagree: 0.070 is above 0.05 and 0.034 below. With so few flips the smooth curve doesn’t fit the lumpy counts. Report the exact one, because only its level is guaranteed.</>}
      />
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
      <Solve
        idea={<>The lead is the difference of the two disagreement counts, divided by all cases. Its standard error also comes from the disagreements only, because on all other cases the difference is 0.</>}
        steps={[
          { do: <>The lead is the difference of the two counts, divided by all cases.</>, math: r`\frac{62 - 40}{1000} = 0.022` },
          { do: <>Put the numbers into the formula for the paired standard error.</>, math: r`\frac{\sqrt{40 + 62 - \frac{22^2}{1000}}}{1000} = \frac{\sqrt{101.516}}{1000} \approx 0.01008` },
          { do: <>Go 1.96 standard errors to each side.</>, math: r`0.022 \pm 1.96 \cdot 0.010076 = 0.022 \pm 0.01975` },
          { do: <>So the interval runs from</>, math: r`0.0023 \quad \text{to} \quad 0.0417` },
        ]}
        check={<>The interval just misses 0, so a test should just reject. McNemar’s statistic is <M>{r`\tfrac{22^2}{102} \approx 4.745`}</M>, above 3.8415. They agree.</>}
      />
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
      <Solve
        idea={<>Draw a 2 by 2 table: both right, only A, only B, both wrong. The two scores tell you the row and column totals. One more number, “only A right”, and everything else can be filled in.</>}
        steps={[
          { do: <>A is right on 800 cases, B on 830. The cases that both have right cancel, so</>, math: r`c - b = 830 - 800 = 30` },
          { do: <>The lead of 30 cases is <M>{r`c - b`}</M>. With <M>{r`b = 30`}</M> that gives</>, math: r`c = 60` },
          { do: <>Both right: all of A’s right ones without the 30 that only A has.</>, math: r`800 - 30 = 770` },
          { do: <>McNemar’s statistic is the squared difference, divided by the number of disagreements.</>, math: r`\frac{(60 - 30)^2}{90} = \frac{900}{90} = 10` },
        ]}
        check={<>B’s total: <M>{r`770 + 60 = 830`}</M>. Right. The fourth cell is <M>{r`1000 - 770 - 30 - 60 = 140`}</M>, both wrong. Without the overlap you couldn’t do the test: two accuracies alone are never enough.</>}
      />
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
      <Solve
        idea={<>Same scores, same lead of 10 cases. What differs is <strong>how often</strong> the models disagree. If they rarely disagree, a lead of 10 cases is hard to get by chance. If they disagree often, it’s easy.</>}
        steps={[
          { do: <>First pair: 20 disagreements.</>, math: r`\frac{(15 - 5)^2}{20} = \frac{100}{20} = 5` },
          { do: <>Second pair: 70 disagreements.</>, math: r`\frac{(40 - 30)^2}{70} = \frac{100}{70} \approx 1.429` },
          { do: <>The cutoff is 3.8415. So the first lead is significant and the second isn’t.</> },
        ]}
        check={<>Think of coins: 15 of 20 heads is suspicious, 40 of 70 isn’t. An unpaired test would give both pairs the same answer, because it only sees 0.85 and 0.87. The information about the overlap is thrown away.</>}
      />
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
      <Solve
        idea={<>For one case, B’s lead is 1, 0 or <M>{r`-1`}</M>. Its variance is the disagreement rate minus the squared lead. With separate cases, the variances of the two scores simply add. Compare the two, and see where the difference comes from: the correlation.</>}
        steps={[
          { do: <>Take “both right” away from each model’s share. That gives the cases where only one is right.</>, math: r`p_{10} = 0.80 - 0.75 = 0.05, \qquad p_{01} = 0.82 - 0.75 = 0.07, \qquad \psi = 0.12` },
          { do: <>The same cases, with the lead <M>{r`\delta = 0.02`}</M>.</>, math: r`0.12 - 0.02^2 = 0.1196` },
          { do: <>On separate cases the two variances simply add.</>, math: r`0.8 \cdot 0.2 + 0.82 \cdot 0.18 = 0.16 + 0.1476 = 0.3076` },
          { do: <>Divide the two variances. So this many times more cases are needed.</>, math: r`\frac{0.3076}{0.1196} \approx 2.572` },
          { do: <>The correlation: covariance over both standard deviations.</>, math: r`\frac{0.75 - 0.8 \cdot 0.82}{\sqrt{0.16 \cdot 0.1476}} = \frac{0.094}{0.15367} \approx 0.612` },
        ]}
        check={<>The difference of the two variances is <M>{r`0.3076 - 0.1196 = 0.188`}</M>, exactly twice the covariance. So sharing the test cases is worth 2.6 times as many cases, for free.</>}
      />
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
      <Solve
        idea={<>For 80% power, the lead must hold 1.96 standard errors plus 0.8416 more. The first part uses the spread <strong>without</strong> a gap, <M>{r`\sqrt\psi`}</M>, because that’s where the cutoff is set. The second uses the spread with the gap.</>}
        steps={[
          { do: <>Under the claim the spread is <M>{r`\sqrt\psi`}</M>. In truth it’s <M>{r`\sqrt{\psi - \delta^2}`}</M>.</>, math: r`\sqrt{0.10} \approx 0.31623, \qquad \sqrt{0.10 - 0.0004} \approx 0.31559` },
          { do: <>For 80% power, take 1.96 for the level and 0.8416 for the power.</>, math: r`n = \left(\frac{1.96 \cdot 0.31623 + 0.8416 \cdot 0.31559}{0.02}\right)^2 = \left(\frac{0.88541}{0.02}\right)^2 \approx 1959.9 \quad\Rightarrow\quad 1960` },
          { do: <>90% power: 1.2816 in place of 0.8416.</>, math: r`n = \left(\frac{0.61981 + 0.40446}{0.02}\right)^2 = \left(\frac{1.02427}{0.02}\right)^2 \approx 2622.8 \quad\Rightarrow\quad 2623` },
        ]}
        check={<>In 1,960 cases you expect 196 disagreements and a lead of about 39 cases. <M>{r`\tfrac{39.2^2}{196} \approx 7.84`}</M>, and 7.85 is what 80% power needs. With separate test sets you’d need several times as many cases.</>}
      />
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
      <Solve
        idea={<>The exact test only knows whole splits: 0 to 10, 1 to 9, 2 to 8, and so on. Add up their chances from the outside, and stop before the total passes 5%. What you’ve collected is the real level.</>}
        steps={[
          { do: <>10 disagreements: 0 or 1 on one side, in both directions.</>, math: r`2 \cdot \frac{1 + 10}{1024} = \frac{22}{1024} \approx 0.0215` },
          { do: <>With 2 as well it would be too much.</>, math: r`2 \cdot \frac{1 + 10 + 45}{1024} \approx 0.109` },
          { do: <>Add up the chances of these four results. So the real level is</>, math: r`\frac{22}{1024} = \frac{11}{512}` },
          { do: <>11 disagreements, again 0 or 1.</>, math: r`2 \cdot \frac{1 + 11}{2048} = \frac{24}{2048} = \frac{3}{256} \approx 0.0117` },
          { do: <>With 2: <M>{r`2 \cdot \tfrac{67}{2048} \approx 0.065`}</M>, too much.</> },
        ]}
        check={<>So the test promises 5% and uses only 2.1% or 1.2%. It never breaks its promise, but it’s timid with few disagreements. And one more disagreement can even make it stricter, because the steps don’t fit.</>}
      />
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
      <Solve
        idea={<>Three ways to turn a split of 3 to 11 into a <M>{r`p`}</M>-value. The exact one counts everything at least this extreme. The <strong>mid-p</strong> counts the split you saw only half. The chi-squared uses a smooth curve.</>}
        steps={[
          { do: <>14 flips have <M>{r`2^{14} = 16384`}</M> outcomes. With at most 3 on one side:</>, math: r`1 + 14 + 91 + 364 = 470` },
          { do: <>Double the tail, because both directions count.</>, math: r`\frac{2 \cdot 470}{16384} = \frac{940}{16384} \approx 0.0574` },
          { do: <>Mid-p: the 364 count half.</>, math: r`\frac{2 \cdot (106 + 182)}{16384} = \frac{576}{16384} \approx 0.0352` },
          { do: <>For comparison, the chi-squared version without a correction.</>, math: r`\frac{(11 - 3)^2}{14} \approx 4.571, \qquad p \approx 0.0325` },
        ]}
        check={<>Exact minus mid-p is <M>{r`\tfrac{364}{16384} = 0.0222`}</M>, the chance of the split itself. The exact test doesn’t reject, the other two do. Mid-p comes closer to 5% on average, but it can go over. If the promise must hold, take the exact one.</>}
      />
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
      <Solve
        idea={<>McNemar’s statistic looks new, but it’s an old friend: a coin-flip count turned into a <M>{r`z`}</M> and squared. Then compare two versions of the standard error of the lead: the one that assumes no gap, and the one that uses the gap you saw.</>}
        steps={[
          { do: <>(a) If the models are equal, <M>{r`c`}</M> is binomial with <M>{r`m = b + c`}</M> flips: mean <M>{r`\tfrac m2`}</M>, standard deviation <M>{r`\tfrac{\sqrt m}{2}`}</M>.</>, math: r`\frac{c - \frac m2}{\frac{\sqrt m}{2}} = \frac{2c - m}{\sqrt m} = \frac{c - b}{\sqrt{b + c}}`, why: <>Squared, that’s McNemar’s statistic.</> },
          { do: <>(b) Without a gap the standard error of the lead is <M>{r`\tfrac{\sqrt m}{n}`}</M>. The lead is <M>{r`\tfrac{c - b}{n}`}</M>. The <M>{r`n`}</M> cancels.</>, math: r`\frac{c - b}{n} : \frac{\sqrt m}{n} = \frac{c - b}{\sqrt{b + c}}` },
          { do: <>(c) Your numbers, 20 and 39: the lead is 19, and there are 59 disagreements.</>, math: r`\frac{19}{\sqrt{59}} \approx 2.474` },
          { do: <>With the standard error of the page: <M>{r`59 - \tfrac{361}{500} = 58.278`}</M>.</>, math: r`\frac{19}{\sqrt{58.278}} \approx 2.489` },
        ]}
        check={<><M>{r`2.4736^2 \approx 6.119`}</M>, the statistic that the page’s cell prints. The two versions differ only in the third digit. The test uses “no gap”, because that’s what it tests. The interval uses the gap you saw.</>}
      />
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
      <Solve
        idea={<>Turn each rule into a condition on the lead <M>{r`c - b`}</M>. One detail matters: with 100 disagreements, <M>{r`c - b = 100 - 2b`}</M> is always <strong>even</strong>. So round up to the next even number.</>}
        steps={[
          { do: <>The plain test needs a statistic of at least 3.8415. Solve for the lead. It must be an even number.</>, math: r`\frac{(c - b)^2}{100} \ge 3.8415 \quad\Rightarrow\quad c - b \ge 19.6 \quad\Rightarrow\quad 20` },
          { do: <>The corrected test takes 1 away first. So the lead has to be larger.</>, math: r`\frac{(c - b - 1)^2}{100} \ge 3.8415 \quad\Rightarrow\quad c - b \ge 20.6 \quad\Rightarrow\quad 22` },
          { do: <>Exact: twice the tail must be at most 0.05.</>, math: r`2 \cdot 0.0176 = 0.0352 \text{ (fine)}, \qquad 2 \cdot 0.0284 = 0.0568 \text{ (too much)}` },
          { do: <>So <M>{r`b`}</M> may be at most 39. Then <M>{r`c`}</M> is 61, and the lead is</>, math: r`c - b = 61 - 39 = 22` },
        ]}
        check={<>A split of 60 to 40 passes the plain test with <M>{r`\tfrac{400}{100} = 4.0`}</M>, and fails the other two. The corrected chi-squared is a good stand-in for the exact test here: both ask for 22.</>}
      />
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
      <Solve
        idea={<>The two accuracies fix only the <strong>difference</strong> of the disagreements: B alone is right 2 points more often than A alone. How often they disagree at all is open. Find its smallest and largest possible value, and see how much the needed test set depends on it.</>}
        steps={[
          { do: <>With <M>{r`p_{10}`}</M> for “only A right”:</>, math: r`\psi = p_{10} + (p_{10} + 0.02) = 2p_{10} + 0.02` },
          { do: <><M>{r`p_{10}`}</M> is at least 0. And only A can be right only where B is wrong, so it’s at most <M>{r`1 - 0.86 = 0.14`}</M>.</>, math: r`0.02 \le \psi \le 0.30` },
          { do: <>Cases at the low end, with <M>{r`\sqrt{0.02} = 0.14142`}</M> and <M>{r`\sqrt{0.02 - 0.0004} = 0.14`}</M>.</>, math: r`\left(\frac{1.96 \cdot 0.14142 + 0.8416 \cdot 0.14}{0.02}\right)^2 = \left(\frac{0.39501}{0.02}\right)^2 \approx 390.1 \quad\Rightarrow\quad 391` },
          { do: <>At the high end, with <M>{r`\sqrt{0.30} = 0.54772`}</M> and <M>{r`\sqrt{0.2996} = 0.54736`}</M>.</>, math: r`\left(\frac{1.53419}{0.02}\right)^2 \approx 5884.4 \quad\Rightarrow\quad 5885` },
        ]}
        check={<>From 391 to 5,885: a factor of 15, with the same two accuracies. So you can’t plan a comparison from the scores alone. Run both models on a few hundred cases first, and count how often they disagree.</>}
      />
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
      <Solve
        idea={<>The variance of a difference is both variances minus twice the covariance. But “B right minus A right” is only ever 1, 0 or <M>{r`-1`}</M>, and its square is 1 exactly when they disagree. So there are two formulas for the same thing. The unpaired test uses only the first two terms and is far too careful.</>}
        steps={[
          { do: <>(a) The variance of a difference is the sum of the variances minus twice the covariance.</>, math: r`\operatorname{Var} = p_Aq_A + p_Bq_B - 2\operatorname{Cov} = \psi - \delta^2, \qquad \operatorname{Cov} = p_{11} - p_Ap_B` },
          { do: <>(b) The covariance is “both right” minus the product of the two accuracies.</>, math: r`0.79940 - 0.84293 \cdot 0.85656 = 0.79940 - 0.72202 = 0.07738` },
          { do: <>What the unpaired test wrongly keeps.</>, math: r`2 \cdot 0.07738 = 0.15476` },
          { do: <>With equal accuracies of 0.849745 and the disagreement rate <M>{r`\psi = 0.10069`}</M>, the unpaired standard error is too large by the factor</>, math: r`\sqrt{\frac{0.25536}{0.10069}} \approx 1.5925` },
          { do: <>So its cutoff really lies this far out.</>, math: r`1.96 \cdot 1.5925 \approx 3.121, \qquad 2\Phi(-3.121) \approx 0.0018` },
        ]}
        check={<>0.18% false alarms instead of 5% sounds good, but it means that real differences are missed as well. The numbers fit together: <M>{r`0.25526 - 0.15476 = 0.1005`}</M>, the paired variance that the page’s cell prints.</>}
      />
    ),
  },
];
