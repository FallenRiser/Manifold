import { Solve } from "@/components/Solve";
import { M } from "@/components/Math";
import type { Problem } from "@/components/Practice";

// Practice set for statistical-inference/students-t, to the standard in docs/math-pedagogy-plan.md §5.
// Every `verify` field is parsed out of this file by scripts/math_check.py, which recomputes the answer
// from the statement and fails on a mismatch.
//
// Conventions, as the page states them: tₖ is the distribution of Z/√(V/k) for independent Z ~ N(0, 1)
// and V ~ χ²ₖ; tₖ,ᵤ is its u-quantile (the page's table gives the 90%, 95%, 97.5%, 99% and 99.5%
// points); for a normal sample of n, (x̄ − μ)/(s/√n) follows tₙ₋₁.

const r = String.raw;

export const STUDENT_PROBLEMS: Problem[] = [
  // ---- band 1 · Apply -----------------------------------------------------------------
  {
    id: "t-a1",
    band: 1,
    statement: (
      <>Ten independent test sets give accuracies with mean 0.812 and standard deviation <M>{String.raw`s = 0.015`}</M>.
        Using <M>{String.raw`t_{9,\,0.975} = 2.262`}</M>, give a 95% interval for the model&rsquo;s true accuracy.</>
    ),
    answer: String.raw`0.8013\ \text{to}\ 0.8227`,
    verify: "0.8013, 0.8227",
    solution: (
      <Solve
        idea={<>The spread <M>{r`s`}</M> is itself only an estimate, from ten scores. That extra uncertainty is what the <strong>t distribution</strong> adds: its multiplier is larger than 1.96. Ten scores leave 9 degrees of freedom.</>}
        steps={[
          { do: <>The standard error is the spread divided by the root of 10.</>, math: r`\frac{0.015}{\sqrt{10}} \approx 0.004743` },
          { do: <>The half-width is 2.262 standard errors.</>, math: r`2.262 \cdot 0.004743 \approx 0.0107` },
          { do: <>Go this far down and up from the mean.</>, math: r`0.812 - 0.0107 = 0.8013, \qquad 0.812 + 0.0107 = 0.8227` },
        ]}
        check={<>With 1.96 it would be 0.0093, so 13% narrower. That interval looks nicer, and it would catch the truth in only 92% of cases instead of 95%.</>}
      />
    ),
  },
  {
    id: "t-a2",
    band: 1,
    statement: (
      <>Sixteen training seeds give a mean score of 0.871 with <M>{String.raw`s = 0.02`}</M>. A paper reports 0.86 for
        the same setup. Find the t-statistic <M>{String.raw`(\bar x - 0.86)/(s/\sqrt n)`}</M>, and the 95% interval for the
        mean over seeds, using <M>{String.raw`t_{15,\,0.975} = 2.131`}</M>.</>
    ),
    answer: String.raw`T = 2.2;\ \ 0.8603\ \text{to}\ 0.8817`,
    verify: "2.2, 0.8603, 0.8817",
    solution: (
      <Solve
        idea={<>Two questions, one standard error. The t statistic says how many standard errors the claimed value is away. The interval says which values are within 2.131 of them. So both must give the same verdict on 0.86.</>}
        steps={[
          { do: <>The standard error is the spread divided by the root of 16.</>, math: r`\frac{0.02}{\sqrt{16}} = 0.005` },
          { do: <>See how many standard errors 0.871 lies above 0.86.</>, math: r`\frac{0.871 - 0.86}{0.005} = 2.2` },
          { do: <>For the interval, go 2.131 standard errors to each side.</>, math: r`0.871 - 2.131 \cdot 0.005 \approx 0.8603, \qquad 0.871 + 2.131 \cdot 0.005 \approx 0.8817` },
        ]}
        check={<>2.2 is just beyond 2.131, and 0.86 is just below 0.8603. The two agree: the reported 0.86 doesn’t quite fit your sixteen seeds.</>}
      />
    ),
  },
  {
    id: "t-a3",
    band: 1,
    statement: (
      <>Ten-fold cross-validation gives ten scores. Treating them as independent and normal, which t distribution does the
        95% interval for their mean use, and with what multiplier? What fraction of the t interval&rsquo;s width is the
        width of the interval built with 1.96?</>
    ),
    answer: String.raw`t_9;\ \ 2.262;\ \ 0.87`,
    verify: "9, 2.262, 0.87",
    solution: (
      <Solve
        idea={<>The degrees of freedom are the number of scores minus the one mean you’ve estimated. The table then gives the multiplier. Both intervals have the same centre and the same standard error, so their widths differ only by the multipliers.</>}
        steps={[
          { do: <>Ten scores, and one is used up by the mean.</>, math: r`10 - 1 = 9` },
          { do: <>The multiplier for 9 degrees of freedom stands in the table.</>, math: r`2.262` },
          { do: <>Divide the two multipliers to compare the widths.</>, math: r`\frac{1.96}{2.262} \approx 0.87` },
        ]}
        check={<>So using 1.96 out of habit makes the interval 13% too narrow. And with cross-validation there’s a second problem that no table solves: the folds share training data, so they aren’t really independent.</>}
      />
    ),
  },
  {
    id: "t-a4",
    band: 1,
    statement: (
      <>Use the density in the statement box to find the height of the <M>{String.raw`t_4`}</M> density at{" "}
        <M>{String.raw`t = 3`}</M>. Compare it with the standard normal density there,{" "}
        <M>{String.raw`\varphi(3)`}</M>: how many times taller is the t curve?</>
    ),
    answer: String.raw`0.0197;\ \ 0.00443;\ \ 4.44\ \text{times}`,
    verify: "0.0197, 0.00443, 4.44",
    solution: (
      <Solve
        idea={<>Put <M>{r`k = 4`}</M> and <M>{r`t = 3`}</M> into the density. The constant in front works out as a simple fraction. Then compare with the bell curve at the same place. You’ll see what “heavy tails” means in numbers.</>}
        steps={[
          { do: <>The constant, with <M>{r`\Gamma(5/2) = \tfrac34\sqrt\pi`}</M> and <M>{r`\Gamma(2) = 1`}</M>.</>, math: r`\frac{\frac34\sqrt\pi}{\sqrt{4\pi}} = \frac34 \cdot \frac12 = \frac38` },
          { do: <>Put <M>{r`t = 3`}</M> into the bracket. <M>{r`\frac{t^2}{4} = \frac94`}</M>, and the power is <M>{r`-\frac52`}</M>.</>, math: r`1 + \frac94 = \frac{13}{4}, \qquad \left(\frac{4}{13}\right)^{5/2} \approx 0.052516` },
          { do: <>The height is the constant times the bracket.</>, math: r`\frac38 \cdot 0.052516 \approx 0.0197` },
          { do: <>The bell curve at 3 has the height</>, math: r`\frac{e^{-4.5}}{\sqrt{2\pi}} = \frac{0.011109}{2.506628} \approx 0.00443` },
          { do: <>Divide the two heights.</>, math: r`\frac{0.019694}{0.004432} \approx 4.44` },
        ]}
        check={<>In the middle it’s the other way round: the t curve has the height 0.375 at 0, the bell 0.399. Both have the area 1. So what the t curve has more in the tails, it must have less in the middle.</>}
      />
    ),
  },
  {
    id: "t-a5",
    band: 1,
    statement: (
      <>Using <M>{String.raw`\operatorname{Var} T = k/(k-2)`}</M>, find the variance of <M>{String.raw`t_5`}</M> and
        of <M>{String.raw`t_{30}`}</M>, as fractions.</>
    ),
    answer: String.raw`\tfrac53 \approx 1.667;\ \ \tfrac{15}{14} \approx 1.071`,
    verify: "5/3, 15/14",
    solution: (
      <Solve
        idea={<>Just put <M>{r`k`}</M> into <M>{r`\tfrac{k}{k - 2}`}</M>. What’s worth seeing is where it goes: the more degrees of freedom, the closer to 1, the variance of the standard normal.</>}
        steps={[
          { do: <>Put in <M>{r`k = 5`}</M>.</>, math: r`\frac{5}{5 - 2} = \frac53 \approx 1.667` },
          { do: <>Put in <M>{r`k = 30`}</M>. That’s already close to 1, the variance of the bell curve.</>, math: r`\frac{30}{30 - 2} = \frac{30}{28} = \frac{15}{14} \approx 1.071` },
        ]}
        check={<>With 30 degrees of freedom the variance is within 7% of the normal’s. That’s why 30 is often named as “large enough”. For <M>{r`k = 2`}</M> the formula breaks down: <M>{r`\tfrac20`}</M>. The variance is infinite there.</>}
      />
    ),
  },

  // ---- band 2 · Connect ---------------------------------------------------------------
  {
    id: "t-b1",
    band: 2,
    statement: (
      <>For ten normal scores, the interval <M>{String.raw`\bar x \pm 1.96\,s/\sqrt{10}`}</M> is sometimes used out of
        habit. Given <M>{String.raw`P(t_9 \le 1.96) = 0.9592`}</M>, how often does it contain the true mean? What
        multiplier would make it 95%?</>
    ),
    answer: String.raw`0.9184;\ \ 2.262`,
    verify: "0.9184, 2.262",
    solution: (
      <Solve
        idea={<>The interval <M>{r`\bar x \pm 1.96\tfrac{s}{\sqrt{10}}`}</M> contains the truth exactly when the t ratio is at most 1.96 in size. That ratio has a t distribution with 9 degrees of freedom, so read the chance off that one, not off the normal.</>}
        steps={[
          { do: <>Both tails: “at most 1.96 in size”.</>, math: r`2 \cdot 0.9592 - 1 = 0.9184` },
          { do: <>For 95%, 2.5% must be left in each tail.</>, math: r`t_{9,\,0.975} = 2.262` },
        ]}
        check={<>So the habit costs 3 points: 92% instead of 95%. The page’s cell measured 0.9227 with ten scores. With 100 scores the difference would hardly be visible.</>}
      />
    ),
  },
  {
    id: "t-b2",
    band: 2,
    statement: (
      <>Five scores gave a 95% t interval of half-width <M>{String.raw`2.776\,s/\sqrt5`}</M>. If <M>s</M> came out the
        same, what is the smallest number of scores whose t interval would be at most half as wide?</>
    ),
    answer: String.raw`13`,
    verify: "13",
    solution: (
      <Solve
        idea={<>Half the width means that <M>{r`\tfrac{t}{\sqrt n}`}</M> has to be halved. When <M>{r`n`}</M> grows, both the multiplier and <M>{r`\tfrac{1}{\sqrt n}`}</M> get smaller, so there’s no direct formula. Work out the target, and then try some <M>{r`n`}</M>.</>}
        steps={[
          { do: <>The factor for five scores.</>, math: r`\frac{2.776}{\sqrt5} \approx 1.2415` },
          { do: <>Half as wide means half of this factor:</>, math: r`0.6207` },
          { do: <>Try 12 scores, with 11 degrees of freedom.</>, math: r`\frac{2.201}{\sqrt{12}} \approx 0.6354 \quad \text{(too large)}` },
          { do: <>Try 13, with 12 degrees of freedom.</>, math: r`\frac{2.179}{\sqrt{13}} \approx 0.6043 \quad \text{(small enough)}` },
        ]}
        check={<>The rule “half the width needs four times the data” would say 20. But 13 are enough, because the multiplier falls too, from 2.776 to 2.179. With very few scores, each new one is worth more than usual.</>}
      />
    ),
  },
  {
    id: "t-b3",
    band: 2,
    statement: (
      <>Five seeds give a mean score of 0.84 with <M>{String.raw`s = 0.01`}</M>. Give a one-sided 95% lower bound for
        the mean over seeds, using <M>{String.raw`t_{4,\,0.95} = 2.132`}</M>.</>
    ),
    answer: String.raw`0.8305`,
    verify: "0.8305",
    solution: (
      <Solve
        idea={<>A lower bound makes a statement about one side only. So all 5% go into the lower tail, and you need the 95% point of the table, 2.132, not the 97.5% point.</>}
        steps={[
          { do: <>The standard error is the spread divided by the root of 5.</>, math: r`\frac{0.01}{\sqrt5} \approx 0.004472` },
          { do: <>For a one-sided bound, take 2.132 standard errors.</>, math: r`2.132 \cdot 0.004472 \approx 0.0095` },
          { do: <>A lower bound only goes down from the mean.</>, math: r`0.84 - 0.0095 = 0.8305` },
        ]}
        check={<>The lower end of the two-sided interval would be <M>{r`0.84 - 2.776 \cdot 0.004472 = 0.8276`}</M>. The one-sided bound is higher, because it doesn’t spend anything on the upper side.</>}
      />
    ),
  },
  {
    id: "t-b4",
    band: 2,
    statement: (
      <>With two degrees of freedom the t distribution has the closed-form CDF{" "}
        <M>{String.raw`F(t) = \tfrac12 + t\big/\big(2\sqrt{2 + t^2}\big)`}</M>. Find <M>{String.raw`P(t_2 > 1)`}</M> and
        the 95% point <M>{String.raw`t_{2,\,0.95}`}</M>.</>
    ),
    answer: String.raw`0.2113;\ \ 2.920`,
    verify: "0.2113, 2.920",
    solution: (
      <Solve
        idea={<>You’re given the CDF as a formula. For a probability above 1, take 1 minus the CDF. For a percentile, set the CDF to 0.95 and solve for <M>{r`t`}</M>. There’s a root in the way, so isolate it and square.</>}
        steps={[
          { do: <>The chance above 1 is 1 minus the CDF at 1. The root is <M>{r`\sqrt{2 + 1} = \sqrt3`}</M>.</>, math: r`1 - F(1) = \frac12 - \frac{1}{2\sqrt3} = 0.5 - 0.288675 \approx 0.2113` },
          { do: <>At the 95% point the CDF is 0.95. Bring the half to the other side, and double.</>, math: r`\frac12 + \frac{t}{2\sqrt{2 + t^2}} = 0.95 \quad\Rightarrow\quad \frac{t}{\sqrt{2 + t^2}} = 0.9` },
          { do: <>Square both sides to get rid of the root, and collect the <M>{r`t^2`}</M>.</>, math: r`t^2 = 0.81(2 + t^2) \quad\Rightarrow\quad 0.19t^2 = 1.62` },
          { do: <>Divide by 0.19, and take the root.</>, math: r`t = \sqrt{\frac{1.62}{0.19}} = \sqrt{8.5263} \approx 2.920` },
        ]}
        check={<>The t table has 2.920 in the row for 2 degrees of freedom. The normal distribution would have 1.645. So with only three scores you need nearly twice the multiplier.</>}
      />
    ),
  },

  // ---- band 3 · Hard ------------------------------------------------------------------
  {
    id: "t-c1",
    band: 3,
    statement: (
      <>For <M>{String.raw`V \sim \chi^2_4`}</M>, whose density is <M>{String.raw`v e^{-v/2}/4`}</M>, find{" "}
        <M>{String.raw`\mathbb E[1/V]`}</M> by integrating. Hence find the variance of{" "}
        <M>{String.raw`T = Z/\sqrt{V/4}`}</M>. Why does the same calculation fail for two degrees of freedom?</>
    ),
    hints: [
      <span key="h1">T² = Z² · 4/V, and Z and V are independent. What does independence do to the expectation of a product?</span>,
      <span key="h2">E[1/V] = ∫ (1/v) · v e^(−v/2)/4 dv. For k = 2 the density is e^(−v/2)/2: look at the integrand of E[1/V] near v = 0.</span>,
    ],
    answer: String.raw`\mathbb E[1/V] = \tfrac12;\ \ \operatorname{Var} T = 2`,
    verify: "1/2, 2",
    technique: "independence splits E[Z² · k/V] into E[Z²] · k · E[1/V]; the tails of t are the small values of V",
    solution: (
      <Solve
        idea={<>The variance of <M>{r`T`}</M> is its average square, because its mean is 0. <M>{r`T^2 = Z^2 \cdot \tfrac4V`}</M>, and <M>{r`Z`}</M> and <M>{r`V`}</M> are independent, so the average of the product is the product of the averages. You need <M>{r`E[1/V]`}</M>, and that’s an integral in which the <M>{r`v`}</M> cancels nicely.</>}
        steps={[
          { do: <>Multiply the density by <M>{r`\frac1v`}</M>. The <M>{r`v`}</M> cancels.</>, math: r`E\left[\frac1V\right] = \int_0^\infty \frac1v \cdot \frac{v e^{-v/2}}{4}\,dv = \int_0^\infty \frac{e^{-v/2}}{4}\,dv` },
          { do: <>Work it out: <M>{r`e^{-v/2}`}</M> integrates to 2.</>, math: r`\frac14 \cdot 2 = \frac12` },
          { do: <>The variance of <M>{r`T`}</M> is <M>{r`E[T^2]`}</M>. <M>{r`Z`}</M> and <M>{r`V`}</M> are independent, so the means multiply.</>, math: r`E[Z^2] \cdot 4 \cdot E\left[\frac1V\right] = 1 \cdot 4 \cdot \frac12 = 2` },
          { do: <>For 2 degrees of freedom the density is <M>{r`\tfrac12e^{-v/2}`}</M>, without the <M>{r`v`}</M>. Then <M>{r`\tfrac1v`}</M> stays in the integral, and near 0 it grows so fast that the area is infinite.</> },
        ]}
        check={<>The formula <M>{r`\tfrac{k}{k - 2}`}</M> gives <M>{r`\tfrac42 = 2`}</M> for <M>{r`k = 4`}</M>. And the infinite variance has a plain meaning: with three scores, <M>{r`s`}</M> sometimes comes out almost 0, and dividing by it throws <M>{r`T`}</M> very far out.</>}
      />
    ),
  },
  {
    id: "t-c2",
    band: 3,
    statement: (
      <>With only two normal values <M>{String.raw`x_1, x_2`}</M>, show that <M>{String.raw`s/\sqrt2 = |x_1 - x_2|/2`}</M>,
        so the t interval is <M>{String.raw`\bar x \pm m\,|x_1 - x_2|/2`}</M>. How often does the interval between the two
        values (<M>{String.raw`m = 1`}</M>) contain <M>{String.raw`\mu`}</M>? What <M>m</M> gives 95%?</>
    ),
    hints: [
      <span key="h1">With two values each deviation from x̄ is ±|x₁ − x₂|/2, so s² = (x₁ − x₂)²/2.</span>,
      <span key="h2">The interval between the two values contains μ exactly when one value falls on each side of μ. For the multiplier, use t₁&rsquo;s CDF, ½ + arctan(t)/π.</span>,
    ],
    answer: String.raw`\tfrac12;\ \ m = \tan(0.475\pi) = 12.706`,
    verify: "0.5000, 12.706",
    technique: "count the arrangements: the range of two draws covers the centre when they fall on opposite sides",
    solution: (
      <Solve
        idea={<>With two values everything can be seen directly. The mean lies halfway between them, so each is <M>{r`\tfrac d2`}</M> away. With <M>{r`m = 1`}</M> the interval is just the stretch from the smaller value to the larger. It contains <M>{r`\mu`}</M> when the two values fall on <strong>different sides</strong> of <M>{r`\mu`}</M>.</>}
        steps={[
          { do: <>The spread, with <M>{r`d = |x_1 - x_2|`}</M>. Divide by <M>{r`2 - 1 = 1`}</M>.</>, math: r`s^2 = 2 \cdot \left(\frac d2\right)^2 = \frac{d^2}{2} \quad\Rightarrow\quad \frac{s}{\sqrt2} = \frac d2` },
          { do: <>Each value is below or above <M>{r`\mu`}</M> with a half. Different sides:</>, math: r`2 \cdot \frac12 \cdot \frac12 = \frac12` },
          { do: <>With one degree of freedom, the CDF is <M>{r`\tfrac12 + \tfrac{\arctan m}{\pi}`}</M>. Set it to 0.975.</>, math: r`\arctan m = 0.475\pi \quad\Rightarrow\quad m = \tan(0.475\pi) \approx 12.706` },
        ]}
        check={<>The formula gives the first answer too: <M>{r`\tfrac2\pi\arctan 1 = \tfrac2\pi \cdot \tfrac\pi4 = \tfrac12`}</M>. So two runs settle almost nothing: a 95% interval has to reach 12.7 times half of the gap to each side.</>}
      />
    ),
  },
  {
    id: "t-c3",
    band: 3,
    statement: (
      <>For a normal sample of 5, find <M>{String.raw`\mathbb E[s]/\sigma`}</M>, using{" "}
        <M>{String.raw`s/\sigma = \sqrt{V/4}`}</M> with <M>{String.raw`V \sim \chi^2_4`}</M> (density{" "}
        <M>{String.raw`v e^{-v/2}/4`}</M>). On average, how many times wider is the 95% t interval than the interval{" "}
        <M>{String.raw`\bar x \pm 1.96\,\sigma/\sqrt5`}</M> that a known <M>{String.raw`\sigma`}</M> would give?</>
    ),
    hints: [
      <span key="h1">E√V = ∫ √v · v e^(−v/2)/4 dv. Substitute v = 2u to reach a gamma integral.</span>,
      <span key="h2">∫ v^(3/2) e^(−v/2) dv = 2^(5/2) Γ(5/2), and Γ(5/2) = (3/4)√π. The average t half-width is 2.776 · E[s]/√5.</span>,
    ],
    answer: String.raw`\mathbb E s = 0.9400\,\sigma;\ \ 1.33\ \text{times}`,
    verify: "0.9400, 1.33",
    technique: "moments of s come from the chi-squared density: E√V is a gamma integral",
    solution: (
      <Solve
        idea={<><M>{r`s^2`}</M> is right on average, but its root <M>{r`s`}</M> is a little too small on average. Work out by how much: <M>{r`\tfrac{s}{\sigma} = \sqrt{\tfrac V4}`}</M>, so you need the average of <M>{r`\sqrt V`}</M>, an integral. Then compare the average width of the t interval with the one for a known <M>{r`\sigma`}</M>.</>}
        steps={[
          { do: <>Multiply the density by <M>{r`\sqrt v`}</M>. The integral is a gamma function.</>, math: r`\frac14\int_0^\infty v^{3/2}e^{-v/2}\,dv = \frac14 \cdot 2^{5/2} \cdot \Gamma\left(\frac52\right)` },
          { do: <>With <M>{r`2^{5/2} \approx 5.65685`}</M> and <M>{r`\Gamma\left(\tfrac52\right) = \tfrac34\sqrt\pi \approx 1.32934`}</M>.</>, math: r`\frac14 \cdot 5.65685 \cdot 1.32934 \approx 1.880` },
          { do: <><M>{r`s`}</M> is <M>{r`\sigma`}</M> times <M>{r`\sqrt{V/4}`}</M>. So divide by <M>{r`\sqrt4 = 2`}</M>.</>, math: r`\frac{E[s]}{\sigma} \approx 0.9400` },
          { do: <>Compare the two widths: 2.776 times the average <M>{r`s`}</M> against 1.96 times <M>{r`\sigma`}</M>.</>, math: r`\frac{2.776 \cdot 0.9400}{1.96} \approx 1.33` },
        ]}
        check={<>So not knowing <M>{r`\sigma`}</M> costs a third of the width with five scores. The larger multiplier has to do two jobs: make up for <M>{r`s`}</M> being too small on average, and for <M>{r`s`}</M> jumping around.</>}
      />
    ),
  },
  {
    id: "t-c4",
    band: 3,
    statement: (
      <>Ten fold scores are normal with common variance <M>{String.raw`\sigma^2`}</M>, and every pair has correlation{" "}
        <M>{String.raw`\rho = 0.1`}</M> because the folds share training data. Find{" "}
        <M>{String.raw`\operatorname{Var}\bar x`}</M> and <M>{String.raw`\mathbb E s^2`}</M>, and the factor by which{" "}
        <M>{String.raw`s/\sqrt{10}`}</M> understates the true standard error. The usual t-statistic is then exactly that
        factor times a <M>{String.raw`t_9`}</M> variable. How often does the usual t interval cover the true mean?</>
    ),
    hints: [
      <span key="h1">Var x̄ = (1/n²) Σᵢ Σⱼ Cov(xᵢ, xⱼ): n variances and n(n − 1) covariances. For E s², use E Σ(xᵢ − x̄)² = Σ E(xᵢ − μ)² − n E(x̄ − μ)².</span>,
      <span key="h2">Var x̄ = σ²(1 + 9ρ)/10 and E s² = σ²(1 − ρ). The factor is √((1 + 9ρ)/(1 − ρ)); coverage is P(|t₉| ≤ 2.262/factor), from a computer.</span>,
    ],
    answer: String.raw`\text{factor } 1.453;\ \ \text{coverage } 0.8461`,
    verify: "1.453, 0.8461",
    technique: "with equal correlations the chi-squared survives but the mean's variance grows: scale the t, then read its new coverage",
    solution: (
      <Solve
        idea={<>The folds share training data, so their scores are slightly correlated. That does two things at once: the true variance of the mean is <strong>larger</strong> than you think, and <M>{r`s^2`}</M> comes out <strong>smaller</strong>. Work out both, and see how far the interval really reaches.</>}
        steps={[
          { do: <>The variance of the mean: 10 variances and 90 covariances, divided by 100.</>, math: r`\frac{10\sigma^2 + 90 \cdot 0.1\sigma^2}{100} = 0.19\sigma^2` },
          { do: <><M>{r`E[s^2]`}</M> comes from the sum of squares minus 10 times the squared mean.</>, math: r`\frac{10\sigma^2 - 10 \cdot 0.19\sigma^2}{9} = \frac{8.1\sigma^2}{9} = 0.9\sigma^2` },
          { do: <>So <M>{r`\tfrac{s}{\sqrt{10}}`}</M> estimates <M>{r`\sqrt{0.09}\,\sigma`}</M>, while the truth is <M>{r`\sqrt{0.19}\,\sigma`}</M>. The factor:</>, math: r`\sqrt{\frac{0.19}{0.09}} \approx 1.453` },
          { do: <>The interval reaches only <M>{r`\tfrac{2.262}{1.453} \approx 1.557`}</M> on the scale of the t distribution. With 9 degrees of freedom that covers</>, math: r`P(|t_9| \le 1.557) \approx 0.8461` },
        ]}
        check={<>A correlation of 0.1 looks harmless, and the “95%” interval covers only 85%. With more folds it gets worse, since <M>{r`(n - 1)\rho`}</M> grows. That’s why fold scores need the correction from the page on comparing across folds.</>}
      />
    ),
  },
];
