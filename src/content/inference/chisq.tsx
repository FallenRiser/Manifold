import { Solve } from "@/components/Solve";
import { M } from "@/components/Math";
import type { Problem } from "@/components/Practice";

// Practice set for statistical-inference/the-chi-squared-distribution, to the standard in
// docs/math-pedagogy-plan.md §5. Every `verify` field is parsed out of this file by
// scripts/math_check.py, which recomputes the answer from the statement and fails on a mismatch.
//
// Conventions, as the page states them: χ²ₖ is the distribution of a sum of k independent squared
// standard normals; χ²ₖ,ᵤ is its u-quantile (the page's table gives the 2.5%, 5%, 95% and 97.5% points);
// for a normal sample of n, (n − 1)s²/σ² follows χ²ₙ₋₁.

const r = String.raw;

export const CHISQ_PROBLEMS: Problem[] = [
  // ---- band 1 · Apply -----------------------------------------------------------------
  {
    id: "x-a1",
    band: 1,
    statement: (
      <>For a standard normal <M>Z</M>, find <M>{String.raw`P(Z^2 \le 1)`}</M> and <M>{String.raw`P(Z^2 > 3.8416)`}</M>,
        and the <M>c</M> with <M>{String.raw`P(Z^2 > c) = 0.01`}</M>.</>
    ),
    answer: String.raw`0.6827,\ \ 0.0500,\ \ c = 6.635`,
    verify: "0.6827, 0.0500, 6.635",
    solution: (
      <Solve
        idea={<><M>{r`Z^2`}</M> is what you get if you draw a standard normal number and square it. Squaring throws the sign away. So a question about <M>{r`Z^2`}</M> is a question about how far <M>{r`Z`}</M> is from 0, <strong>on either side</strong>. <M>{r`Z^2 \le x`}</M> means that <M>{r`Z`}</M> lies between <M>{r`-\sqrt x`}</M> and <M>{r`\sqrt x`}</M>.</>}
        steps={[
          { do: <>Below 1: the root of 1 is 1.</>, math: r`P(Z^2 \le 1) = P(-1 \le Z \le 1) = 0.6827` },
          { do: <>Above 3.8416: the root is 1.96. Both tails count.</>, math: r`P(Z^2 > 3.8416) = P(|Z| > 1.96) = 0.0500` },
          { do: <>For the last one, look for the number that <M>{r`|Z|`}</M> passes in 1% of cases. That’s 0.5% on each side.</>, math: r`\sqrt c = 2.5758` },
          { do: <>This is the limit for <M>{r`|Z|`}</M>. For <M>{r`X = Z^2`}</M> you have to square it.</>, math: r`c = 2.5758^2 = 6.635` },
        ]}
        check={<>The table for the chi-squared with 1 degree of freedom has its 95% point at 3.841, and <M>{r`1.96^2 = 3.8416`}</M>. So every cutoff of that row is a two-sided normal cutoff, squared.</>}
      />
    ),
  },
  {
    id: "x-a2",
    band: 1,
    statement: (
      <>Find the mean and variance of <M>{String.raw`X \sim \chi^2_{12}`}</M>. If <M>{String.raw`Y \sim \chi^2_8`}</M>{" "}
        is independent of <M>X</M>, find the mean and variance of <M>{String.raw`X + Y`}</M>.</>
    ),
    answer: String.raw`12,\ 24;\ \ 20,\ 40`,
    verify: "12, 24, 20, 40",
    solution: (
      <Solve
        idea={<>A chi-squared variable with <M>{r`k`}</M> degrees of freedom is a <strong>sum of <M>{r`k`}</M> squared standard normals</strong>, all independent. One such square has the mean 1 and the variance 2. So <M>{r`k`}</M> of them have the mean <M>{r`k`}</M> and the variance <M>{r`2k`}</M>. If you add two independent chi-squareds, you just have more squares in the sum.</>}
        steps={[
          { do: <><M>{r`X`}</M> is made of 12 squares. Each has the mean 1 and the variance 2.</>, math: r`E[X] = 12, \qquad \operatorname{Var}(X) = 2 \cdot 12 = 24` },
          { do: <><M>{r`X + Y`}</M> has <M>{r`12 + 8 = 20`}</M> squares, so it’s a chi-squared with 20 degrees of freedom.</>, math: r`E[X + Y] = 20, \qquad \operatorname{Var}(X + Y) = 2 \cdot 20 = 40` },
        ]}
        check={<>Means always add, and variances add for independent variables: <M>{r`12 + 8 = 20`}</M> and <M>{r`24 + 16 = 40`}</M>. That gives the two numbers without knowing the distribution. Knowing that it’s a chi-squared gives you more: a row in the table.</>}
      />
    ),
  },
  {
    id: "x-a3",
    band: 1,
    statement: (
      <>A normal sample of 11 values has <M>{String.raw`s^2 = 2.5`}</M>. Using{" "}
        <M>{String.raw`\chi^2_{10,\,0.025} = 3.247`}</M> and <M>{String.raw`\chi^2_{10,\,0.975} = 20.483`}</M>, give a 95%
        interval for <M>{String.raw`\sigma^2`}</M>.</>
    ),
    answer: String.raw`1.221\ \text{to}\ 7.699`,
    verify: "1.221, 7.699",
    solution: (
      <Solve
        idea={<>For normal data, <M>{r`\tfrac{(n - 1)s^2}{\sigma^2}`}</M> has a chi-squared distribution with <M>{r`n - 1`}</M> degrees of freedom. So it lies between the two table values with a chance of 95%. The unknown <M>{r`\sigma^2`}</M> stands <strong>below</strong> the fraction line. When you solve for it, the ends change places: the larger table value gives the lower end.</>}
        steps={[
          { do: <>Put the numbers in. <M>{r`n - 1 = 10`}</M>.</>, math: r`3.247 \le \frac{10 \cdot 2.5}{\sigma^2} \le 20.483` },
          { do: <>The top is 25. For the lower end, divide by the larger value.</>, math: r`\frac{25}{20.483} \approx 1.221` },
          { do: <>For the upper end, divide by the smaller one.</>, math: r`\frac{25}{3.247} \approx 7.699` },
        ]}
        check={<>The estimate 2.5 lies inside, but not in the middle: the interval goes down to half of it and up to three times it. A variance is hard to pin down with 11 values. If you mix up the two ends, the “lower” one is larger, and you notice.</>}
      />
    ),
  },
  {
    id: "x-a4",
    band: 1,
    statement: (
      <>Four independent errors are each normal with mean 0 and variance 9, and <M>S</M> is the sum of their squares.
        Find the mean and variance of <M>S</M>, and the <M>c</M> with <M>{String.raw`P(S > c) = 0.05`}</M>, using{" "}
        <M>{String.raw`\chi^2_{4,\,0.95} = 9.488`}</M>.</>
    ),
    answer: String.raw`36,\ \ 648,\ \ c = 85.39`,
    verify: "36, 648, 85.39",
    solution: (
      <Solve
        idea={<>The table only knows <strong>standard</strong> normals. These errors have the standard deviation 3. So divide each by 3 before squaring: <M>{r`\left(\tfrac e3\right)^2 = \tfrac{e^2}{9}`}</M>. That means that <M>{r`\tfrac S9`}</M> is a chi-squared with 4 degrees of freedom, and <M>{r`S`}</M> is 9 times that.</>}
        steps={[
          { do: <>The chi-squared with 4 degrees of freedom has the mean 4 and the variance 8. Stretch by 9: the mean gets the factor 9.</>, math: r`E[S] = 9 \cdot 4 = 36` },
          { do: <>The variance gets the factor squared.</>, math: r`\operatorname{Var}(S) = 81 \cdot 8 = 648` },
          { do: <>The cutoff is stretched too. The table value with more digits is 9.4877.</>, math: r`c = 9 \cdot 9.4877 \approx 85.39` },
        ]}
        check={<>One squared error averages <M>{r`\sigma^2 = 9`}</M>, and there are four: 36. The typical slip is to compare <M>{r`S`}</M> with 9.488 directly. Then nearly every sample would look extreme.</>}
      />
    ),
  },
  {
    id: "x-a5",
    band: 1,
    statement: (
      <>A model&rsquo;s errors on 41 new cases are independent normal with mean 0 and variance{" "}
        <M>{String.raw`\sigma^2`}</M>. How many degrees of freedom has <M>{String.raw`\sum e_i^2/\sigma^2`}</M>? How many
        has <M>{String.raw`\sum (e_i - \bar e)^2/\sigma^2`}</M>, where the errors&rsquo; own mean is subtracted first?</>
    ),
    answer: String.raw`41;\ \ 40`,
    verify: "41, 40",
    solution: (
      <Solve
        idea={<>Count the <strong>independent</strong> squares. Each error, divided by its standard deviation, is a standard normal. If you subtract the mean of the same numbers first, one piece of freedom is used up: the deviations must add up to 0, so the last one follows from the others.</>}
        steps={[
          { do: <>41 errors, each squared, nothing estimated.</>, math: r`41` },
          { do: <>With the errors’ own mean subtracted, they add up to 0. So only 40 are free.</>, math: r`41 - 1 = 40` },
        ]}
        check={<>Try it with 2 numbers, say 3 and 7. Their mean is 5, and the deviations are <M>{r`-2`}</M> and 2. If you know one, you know the other. So there’s 1 degree of freedom, not 2.</>}
      />
    ),
  },

  // ---- band 2 · Connect ---------------------------------------------------------------
  {
    id: "x-b1",
    band: 2,
    statement: (
      <>Starting from <M>{String.raw`P(Z^2 \le x) = 2\Phi(\sqrt x) - 1`}</M>, find the density of{" "}
        <M>{String.raw`\chi^2_1`}</M> and evaluate it at 1. Then find <M>{String.raw`P(Z^2 \le 0.5)`}</M>.</>
    ),
    answer: String.raw`f(x) = \frac{e^{-x/2}}{\sqrt{2\pi x}},\ f(1) = 0.2420;\ \ 0.5205`,
    verify: "0.2420, 0.5205",
    solution: (
      <Solve
        idea={<>The CDF is given, and the density is its slope. Inside the CDF stands <M>{r`\sqrt x`}</M>, so you need the chain rule: the slope of <M>{r`\Phi(\sqrt x)`}</M> is the bell curve <M>{r`\varphi`}</M> at <M>{r`\sqrt x`}</M>, times the slope of <M>{r`\sqrt x`}</M>, which is <M>{r`\tfrac{1}{2\sqrt x}`}</M>.</>}
        steps={[
          { do: <>Differentiate <M>{r`2\Phi(\sqrt x) - 1`}</M>.</>, math: r`f(x) = 2\varphi(\sqrt x) \cdot \frac{1}{2\sqrt x} = \frac{\varphi(\sqrt x)}{\sqrt x}` },
          { do: <>The bell curve at <M>{r`\sqrt x`}</M> is <M>{r`\tfrac{1}{\sqrt{2\pi}}e^{-x/2}`}</M>. Put it in.</>, math: r`f(x) = \frac{e^{-x/2}}{\sqrt{2\pi x}}` },
          { do: <>Put in <M>{r`x = 1`}</M>.</>, math: r`f(1) = \frac{e^{-1/2}}{\sqrt{2\pi}} = \frac{0.60653}{2.50663} \approx 0.2420` },
          { do: <>For the probability, use the CDF. <M>{r`\sqrt{0.5} = 0.7071`}</M>.</>, math: r`P(Z^2 \le 0.5) = 2\Phi(0.7071) - 1 = 2 \cdot 0.76025 - 1 = 0.5205` },
        ]}
        check={<>Look at the shape: near 0 the density shoots up, because <M>{r`Z`}</M> is often close to 0 and squaring pushes those values even closer. So more than half of all <M>{r`Z^2`}</M> lie below 0.5, although the mean is 1.</>}
      />
    ),
  },
  {
    id: "x-b2",
    band: 2,
    statement: (
      <>Ten training runs with different seeds give test accuracies with standard deviation{" "}
        <M>{String.raw`s = 0.008`}</M>. Assuming the accuracies are normal, give a 95% interval for the true
        seed-to-seed standard deviation <M>{String.raw`\sigma`}</M>, using <M>{String.raw`\chi^2_{9,\,0.025} = 2.700`}</M>{" "}
        and <M>{String.raw`\chi^2_{9,\,0.975} = 19.023`}</M>.</>
    ),
    answer: String.raw`0.0055\ \text{to}\ 0.0146`,
    verify: "0.0055, 0.0146",
    solution: (
      <Solve
        idea={<>The interval for the <strong>variance</strong> comes from the chi-squared. The question asks for the standard deviation, and that’s the root. The root only rises, so you may simply take the root of both ends.</>}
        steps={[
          { do: <><M>{r`n - 1 = 9`}</M>. The lower end, with the larger table value.</>, math: r`\sigma \ge 0.008\sqrt{\frac{9}{19.023}} = 0.008 \cdot 0.6878 \approx 0.0055` },
          { do: <>The upper end, with the smaller one.</>, math: r`\sigma \le 0.008\sqrt{\frac{9}{2.700}} = 0.008 \cdot 1.8257 \approx 0.0146` },
        ]}
        check={<>The interval runs from 0.69 times to 1.83 times the estimate. So even after ten runs, the true spread between seeds could be almost twice what you saw. With five runs it would be up to 2.87 times.</>}
      />
    ),
  },
  {
    id: "x-b3",
    band: 2,
    statement: (
      <>A regression model&rsquo;s errors have long had standard deviation 2. On 16 new cases the sample standard
        deviation is 2.8. If nothing has changed and the errors are normal, compute{" "}
        <M>{String.raw`(n-1)s^2/\sigma_0^2`}</M> and compare it with <M>{String.raw`\chi^2_{15,\,0.95} = 24.996`}</M> and{" "}
        <M>{String.raw`\chi^2_{15,\,0.975} = 27.488`}</M>. What is the exact upper-tail probability?</>
    ),
    answer: String.raw`29.4;\ \ P(\chi^2_{15} \ge 29.4) = 0.0143`,
    verify: "29.4, 0.0143",
    solution: (
      <Solve
        idea={<>“Nothing has changed” means that <M>{r`\sigma`}</M> is still 2. Then <M>{r`\tfrac{(n - 1)s^2}{\sigma_0^2}`}</M> is a chi-squared with 15 degrees of freedom, and it should be around 15. Work it out and see how far up it is.</>}
        steps={[
          { do: <>The statistic is the sum of squares, divided by the claimed variance.</>, math: r`\frac{15 \cdot 2.8^2}{2^2} = \frac{15 \cdot 7.84}{4} = 29.4` },
          { do: <>Compare it with the table: it’s beyond both cutoffs.</>, math: r`29.4 > 27.488 > 24.996`, why: <>So a spread this large would happen in less than 2.5% of samples if nothing had changed.</> },
          { do: <>A computer gives the exact area above it.</>, math: r`P(\chi^2_{15} \ge 29.4) \approx 0.0143` },
        ]}
        check={<>The chi-squared with 15 degrees of freedom has the mean 15 and the standard deviation <M>{r`\sqrt{30} \approx 5.48`}</M>. So 29.4 is <M>{r`\tfrac{14.4}{5.48} \approx 2.6`}</M> standard deviations up. Unusual, just as the table says. But remember that this test only works if the errors are really normal.</>}
      />
    ),
  },
  {
    id: "x-b4",
    band: 2,
    statement: (
      <>A model&rsquo;s errors on 200 new cases are independent normal with mean 0 and variance 1, so 200 times the
        test MSE is <M>{String.raw`\chi^2_{200}`}</M>. Use the normal approximation to find how often the test MSE comes
        out above 1.2. The exact answer is 0.0279: why is the approximation low?</>
    ),
    answer: String.raw`0.0228\ \text{(normal)};\ \ 0.0279\ \text{(exact)}`,
    verify: "0.0228, 0.0279",
    solution: (
      <Solve
        idea={<>A chi-squared with 200 degrees of freedom is a sum of 200 independent squares, so by the central limit theorem it’s nearly normal. Its mean is 200 and its variance 400. Translate the question about the MSE into one about the sum.</>}
        steps={[
          { do: <>The MSE is the sum divided by 200. Above 1.2 means that the sum is above</>, math: r`200 \cdot 1.2 = 240` },
          { do: <>The standard deviation of the sum.</>, math: r`\sqrt{2 \cdot 200} = 20` },
          { do: <>See how many standard deviations 240 lies above 200, and take the area beyond.</>, math: r`z = \frac{240 - 200}{20} = 2, \qquad 1 - \Phi(2) \approx 0.0228` },
          { do: <>The exact answer is 0.0279. The chi-squared leans to the right: its upper tail is longer than that of the symmetric bell. So the bell gives too little there.</> },
        ]}
        check={<>The lean fades slowly, like <M>{r`\tfrac{1}{\sqrt k}`}</M>. For <M>{r`k = 20`}</M> the bell would be further off, for <M>{r`k = 2000`}</M> much closer. And the bell must be too <strong>low</strong> in the upper tail and too high in the lower one.</>}
      />
    ),
  },

  // ---- band 3 · Outsmart --------------------------------------------------------------
  {
    id: "x-c1",
    band: 3,
    statement: (
      <>A localisation model&rsquo;s error has independent east and north components, each normal with mean 0 and
        standard deviation 1 metre. How often is the error more than 2 metres from the truth? Within what radius do 95%
        of errors fall?</>
    ),
    hints: [
      <span key="h1">The squared distance is the sum of two squared standard normals. Which distribution is that?</span>,
      <span key="h2">χ²₂ has density e^(−x/2)/2: it is exponential with mean 2, so P(χ²₂ &gt; x) = e^(−x/2).</span>,
    ],
    answer: String.raw`e^{-2} = 0.1353;\ \ \sqrt{2\ln 20} = 2.448\ \text{m}`,
    verify: "0.1353, 2.448",
    technique: "χ²₂ is exponential with mean 2: its tail is e^(−x/2), so its quantiles need no table",
    solution: (
      <Solve
        idea={<>The squared distance is <M>{r`E^2 + N^2`}</M>, a sum of two squared standard normals: a chi-squared with 2 degrees of freedom. That one has a very simple form: it’s an exponential with mean 2. So its tail is <M>{r`P(D^2 > x) = e^{-x/2}`}</M>.</>}
        steps={[
          { do: <>More than 2 metres means that the squared distance is above 4.</>, math: r`P(D > 2) = e^{-4/2} = e^{-2} \approx 0.1353` },
          { do: <>For the 95% circle, 5% must be outside.</>, math: r`e^{-r^2/2} = 0.05` },
          { do: <>Take logarithms and solve.</>, math: r`r^2 = 2\ln 20 = 5.9915 \quad\Rightarrow\quad r \approx 2.448` },
        ]}
        check={<>The table’s 95% point for 2 degrees of freedom is 5.991, and its root is 2.448. In one dimension 1.96 is enough for 95%. In two you need more, because there are more directions in which you can be off.</>}
      />
    ),
  },
  {
    id: "x-c2",
    band: 3,
    statement: (
      <>Five seeds, normal accuracies. How large is the standard deviation of <M>{String.raw`s^2/\sigma^2`}</M>? How
        often does <M>{String.raw`s^2`}</M> come out below half of <M>{String.raw`\sigma^2`}</M>?</>
    ),
    hints: [
      <span key="h1">4s²/σ² is χ²₄, with mean 4 and variance 8. Divide by 4.</span>,
      <span key="h2">χ²₄ is a sum of two χ²₂ terms, each exponential with mean 2. Its CDF is 1 − e^(−x/2)(1 + x/2).</span>,
    ],
    answer: String.raw`\sqrt{1/2} = 0.7071;\ \ 1 - 2e^{-1} = 0.2642`,
    verify: "0.7071, 0.2642",
    technique: "(n − 1)s²/σ² is χ²ₙ₋₁; for even k the χ² CDF has a closed form",
    solution: (
      <Solve
        idea={<>With five seeds, <M>{r`\tfrac{4s^2}{\sigma^2}`}</M> is a chi-squared with 4 degrees of freedom. So <M>{r`\tfrac{s^2}{\sigma^2}`}</M> is a quarter of it. Dividing by 4 divides the variance by 16. For the second question translate “<M>{r`s^2`}</M> is below half of <M>{r`\sigma^2`}</M>” into the chi-squared.</>}
        steps={[
          { do: <>The variance of the chi-squared is 8. Divide by 16.</>, math: r`\frac{8}{16} = \frac12, \qquad \sqrt{0.5} \approx 0.7071` },
          { do: <><M>{r`s^2 < \tfrac12\sigma^2`}</M> means</>, math: r`\frac{4s^2}{\sigma^2} < 2` },
          { do: <>The density with 4 degrees of freedom is <M>{r`\tfrac{x}{4}e^{-x/2}`}</M>. Integrating by parts gives the area up to <M>{r`x`}</M>: <M>{r`1 - e^{-x/2}\left(1 + \tfrac x2\right)`}</M>. At 2:</>, math: r`1 - e^{-1}(1 + 1) = 1 - 0.73576 \approx 0.2642` },
        ]}
        check={<>Test the formula for the area: at 0 it’s <M>{r`1 - 1 = 0`}</M>, and for large <M>{r`x`}</M> it goes to 1. What it means: the estimate is right on average, but it’s typically off by 71%, and a quarter of the time it’s less than half of the truth. Five runs tell you little about the spread.</>}
      />
    ),
  },
  {
    id: "x-c3",
    band: 3,
    statement: (
      <>Two independent normal samples share one variance <M>{String.raw`\sigma^2`}</M>: 6 values with{" "}
        <M>{String.raw`s_1^2 = 4`}</M> and 11 values with <M>{String.raw`s_2^2 = 2.5`}</M>. Combine them into one estimate
        of <M>{String.raw`\sigma^2`}</M> and give a 95% interval, using <M>{String.raw`\chi^2_{15,\,0.025} = 6.262`}</M> and{" "}
        <M>{String.raw`\chi^2_{15,\,0.975} = 27.488`}</M>.</>
    ),
    hints: [
      <span key="h1">Each sample gives its own chi-squared: 5s₁²/σ² and 10s₂²/σ². What happens when you add independent chi-squareds?</span>,
      <span key="h2">(5s₁² + 10s₂²)/σ² is χ²₁₅. Its pooled estimate is (5s₁² + 10s₂²)/15.</span>,
    ],
    answer: String.raw`s_p^2 = 3;\ \ 1.637\ \text{to}\ 7.186`,
    verify: "3, 1.637, 7.186",
    technique: "chi-squareds of independent samples add, degrees of freedom and all: pool the sums of squares, not the variances",
    solution: (
      <Solve
        idea={<>Both samples tell you about the same <M>{r`\sigma^2`}</M>. Add their sums of squares, and add their degrees of freedom: two independent chi-squareds make one. The pooled variance is then “all squares divided by all degrees of freedom”. That gives the larger sample more weight.</>}
        steps={[
          { do: <>The sums of squares: <M>{r`(n - 1)s^2`}</M> for each.</>, math: r`5 \cdot 4 = 20, \qquad 10 \cdot 2.5 = 25` },
          { do: <>Add both sums of squares, and divide by all the degrees of freedom.</>, math: r`s_p^2 = \frac{20 + 25}{5 + 10} = \frac{45}{15} = 3` },
          { do: <>The lower end of the interval: divide by the larger table value.</>, math: r`\frac{45}{27.488} \approx 1.637` },
          { do: <>For the upper end, divide by the smaller number from the table.</>, math: r`\frac{45}{6.262} \approx 7.186` },
        ]}
        check={<>The plain average of 4 and 2.5 would be 3.25. The pooled value 3 is closer to 2.5, because that sample is larger. The two-sample <M>{r`t`}</M>-test uses this same <M>{r`s_p^2`}</M> when the variances can be taken as equal.</>}
      />
    ),
  },
  {
    id: "x-c4",
    band: 3,
    statement: (
      <>For data that are not normal, <M>{String.raw`\operatorname{Var}(s^2) = \sigma^4\big(2/(n-1) + \kappa/n\big)`}</M>,
        where <M>{String.raw`\kappa`}</M> is the excess kurtosis (0 for normal data). The world&rsquo;s losses have{" "}
        <M>{String.raw`\kappa = 22.6`}</M>. With <M>{String.raw`n = 30`}</M>, find the standard deviation of{" "}
        <M>{String.raw`(n-1)s^2/\sigma^2`}</M>. For large <M>n</M>, treating that statistic as normal, how often does the
        chi-squared 95% interval for <M>{String.raw`\sigma^2`}</M> cover the truth?</>
    ),
    hints: [
      <span key="h1">Multiply Var(s²)/σ⁴ by (n − 1)². Compare with the √(2k) the χ² table assumes.</span>,
      <span key="h2">For large k the statistic is roughly N(k, k(κ + 2)) while the table&rsquo;s cutoffs sit at k ± 1.96√(2k). Standardise the cutoffs against the true spread.</span>,
    ],
    answer: String.raw`26.30\ \text{(the table assumes 7.62)};\ \ 0.4237`,
    verify: "26.30, 0.4237",
    technique: "standardise the cutoffs against the statistic's true spread, not the one the table assumes",
    solution: (
      <Solve
        idea={<>The chi-squared interval assumes normal data. Here you see what happens if the data have heavy tails: the true spread of the statistic is much larger than the table thinks. So work out the true standard deviation, and then see how many of <strong>those</strong> the table’s cutoffs really reach.</>}
        steps={[
          { do: <>Multiply <M>{r`\operatorname{Var}(s^2)`}</M> by <M>{r`\tfrac{(n - 1)^2}{\sigma^4} = 29^2`}</M>.</>, math: r`29^2 \cdot \left(\frac{2}{29} + \frac{22.6}{30}\right) = 58 + 633.55 = 691.55` },
          { do: <>The root.</>, math: r`\sqrt{691.55} \approx 26.30`, why: <>The table expects <M>{r`\sqrt{58} = 7.62`}</M>. The truth is 3.5 times as wide.</> },
          { do: <>For large <M>{r`n`}</M> the true variance is about <M>{r`k(\kappa + 2)`}</M> and the table’s is <M>{r`2k`}</M>. The cutoffs lie 1.96 of the table’s standard deviations out. In true ones that’s</>, math: r`1.96 \cdot \sqrt{\frac{2}{24.6}} = 1.96 \cdot 0.28513 \approx 0.5589` },
          { do: <>How much does such a narrow interval cover?</>, math: r`2\Phi(0.5589) - 1 \approx 0.4237` },
        ]}
        check={<>So an interval that promises 95% catches the truth in 42% of cases. The page’s cell measures 43%, both with 100 and with 1,000 losses. More data doesn’t help, because the ratio <M>{r`\sqrt{\tfrac{\kappa + 2}{2}}`}</M> doesn’t depend on <M>{r`n`}</M>.</>}
      />
    ),
  },
];
