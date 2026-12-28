import { Solve } from "@/components/Solve";
import { M } from "@/components/Math";
import type { Problem } from "@/components/Practice";

// Practice set for statistical-inference/estimators-and-bias, to the standard in
// docs/math-pedagogy-plan.md §5. Every `verify` field is parsed out of this file by
// scripts/math_check.py, which recomputes the answer from the statement and fails on a mismatch.
//
// Conventions, as the page states them: s² divides by n − 1 (the sample variance) and σ̂² by n.

const r = String.raw;

export const ESTIMATOR_PROBLEMS: Problem[] = [
  // ---- band 1 · Apply -----------------------------------------------------------------
  {
    id: "e-a1",
    band: 1,
    statement: (
      <>Four cross-validation folds give root-mean-squared errors of 2, 4, 4 and 6 (thousand dollars). Find the
        variance dividing by <M>n</M> and dividing by <M>{String.raw`n-1`}</M>, and the standard deviation from
        each.</>
    ),
    answer: String.raw`\hat\sigma^2 = 2,\ s^2 = 2.667;\ \ \hat\sigma = 1.414,\ s = 1.633`,
    verify: "2, 2.667, 1.414, 1.633",
    solution: (
      <Solve
        idea={<>Both recipes start in the same way: distances from the mean, squared and added. They differ only in the divisor. Dividing by <M>{r`n`}</M> describes <strong>these</strong> numbers. Dividing by <M>{r`n - 1`}</M> is an unbiased estimate for the population that they came from.</>}
        steps={[
          { do: <>Add the four values, and divide by 4.</>, math: r`\frac{2 + 4 + 4 + 6}{4} = 4` },
          { do: <>Take the mean away from each value, square the results, and add them.</>, math: r`(-2)^2 + 0^2 + 0^2 + 2^2 = 8` },
          { do: <>Divide this sum by <M>{r`n = 4`}</M>, and by <M>{r`n - 1 = 3`}</M>.</>, math: r`\frac84 = 2, \qquad \frac83 \approx 2.667` },
          { do: <>Take the roots, and you have the two standard deviations.</>, math: r`\sqrt 2 \approx 1.414, \qquad \sqrt{2.6667} \approx 1.633` },
        ]}
        check={<>The variances differ by the factor <M>{r`\tfrac43`}</M>, and the standard deviations by its root, 1.155: <M>{r`1.414 \cdot 1.155 = 1.633`}</M>. With only four values, the choice of the recipe changes the spread by 15%. With 100 values it would be half a percent.</>}
      />
    ),
  },
  {
    id: "e-a2",
    band: 1,
    statement: (
      <>The world&rsquo;s per-case losses have a true variance of 0.423. You draw samples of 10 cases and compute the
        variance of each, dividing by <M>n</M>. What do these estimates average, and what is their bias? What is the
        bias if you divide by <M>{String.raw`n-1`}</M> instead?</>
    ),
    answer: String.raw`\mathbb E[\hat\sigma^2] = 0.3807,\ \text{bias} -0.0423;\ \text{dividing by } n-1,\ 0`,
    verify: "0.3807, -0.0423, 0",
    solution: (
      <Solve
        idea={<><strong>Bias</strong> is the average of the estimates minus the truth. If you divide by <M>{r`n`}</M>, the estimate is on average only <M>{r`\tfrac{n - 1}{n}`}</M> of the truth. Why too small? The distances are measured from the sample’s own mean, and that lies closer to the sample than the true mean does.</>}
        steps={[
          { do: <>Dividing by <M>{r`n`}</M> gives on average only <M>{r`\frac{n - 1}{n}`}</M> of the true variance.</>, math: r`\frac{9}{10} \cdot 0.423 = 0.3807` },
          { do: <>The bias is the average of the estimates minus the truth.</>, math: r`0.3807 - 0.423 = -0.0423` },
          { do: <>Dividing by <M>{r`n - 1 = 9`}</M> instead multiplies each estimate by <M>{r`\tfrac{10}{9}`}</M>.</>, math: r`\frac{10}{9} \cdot 0.3807 = 0.423, \qquad \text{bias } 0` },
        ]}
        check={<>The bias is always <M>{r`-\tfrac{\sigma^2}{n}`}</M>: here <M>{r`-\tfrac{0.423}{10}`}</M>. So it shrinks as the sample grows. In the lab with 10 cases, the lower dashed line is at 0.3807.</>}
      />
    ),
  },
  {
    id: "e-a3",
    band: 1,
    statement: (
      <>Three independent draws <M>{String.raw`x_1, x_2, x_3`}</M> have mean <M>{String.raw`\mu`}</M> and variance{" "}
        <M>{String.raw`\sigma^2`}</M>. Is <M>{String.raw`T = (x_1 + 2x_2 + 3x_3)/6`}</M> an unbiased estimator of{" "}
        <M>{String.raw`\mu`}</M>? Give its variance as a multiple of <M>{String.raw`\sigma^2`}</M>, and the same for{" "}
        <M>{String.raw`\bar x`}</M>.</>
    ),
    answer: String.raw`\text{unbiased};\ \operatorname{Var} T = 0.3889\,\sigma^2,\ \operatorname{Var}\bar x = 0.3333\,\sigma^2`,
    verify: "0.3889, 0.3333",
    solution: (
      <Solve
        idea={<>Two properties of an estimator: is it right <strong>on average</strong> (unbiased), and how much does it <strong>scatter</strong> (variance)? For a mix with weights: the averages add up with the weights, and the variances add up with the <strong>squared</strong> weights.</>}
        steps={[
          { do: <>The average of <M>{r`T`}</M>.</>, math: r`\frac{\mu + 2\mu + 3\mu}{6} = \frac{6\mu}{6} = \mu`, why: <>So it’s unbiased.</> },
          { do: <>The variance: the weights <M>{r`\tfrac16, \tfrac26, \tfrac36`}</M> squared.</>, math: r`\frac{1 + 4 + 9}{36}\sigma^2 = \frac{14}{36}\sigma^2 \approx 0.3889\sigma^2` },
          { do: <>The ordinary mean has the weights <M>{r`\tfrac13`}</M> three times.</>, math: r`3 \cdot \frac19\sigma^2 = \frac13\sigma^2 \approx 0.3333\sigma^2` },
        ]}
        check={<>Both are unbiased, but the plain mean scatters less. That’s always so: with weights that add up to 1, equal weights give the smallest sum of squares. Take the extreme weights 1, 0, 0: unbiased too, with the variance <M>{r`\sigma^2`}</M>.</>}
      />
    ),
  },
  {
    id: "e-a4",
    band: 1,
    statement: (
      <>Estimator A has bias 0.02 and standard deviation 0.05. Estimator B is unbiased, with standard deviation 0.055.
        Find each one&rsquo;s mean squared error. Which is closer to the truth on average?</>
    ),
    answer: String.raw`\text{MSE}_A = 0.0029,\ \ \text{MSE}_B = 0.003025;\ \text{A}`,
    verify: "0.0029, 0.003025",
    solution: (
      <Solve
        idea={<>How close is an estimator to the truth on average? The <strong>mean squared error</strong> answers that, and it has two parts: <M>{r`\text{bias}^2 + \text{variance}`}</M>. So a small bias can be worth it if it brings a smaller variance.</>}
        steps={[
          { do: <>The mean squared error is bias squared plus standard error squared. For A:</>, math: r`0.02^2 + 0.05^2 = 0.0004 + 0.0025 = 0.0029` },
          { do: <>B has no bias, so only its standard error counts.</>, math: r`0 + 0.055^2 = 0.003025` },
          { do: <>Compare the two. A is a little better, in spite of its bias.</>, math: r`0.0029 < 0.003025` },
        ]}
        check={<>Take the roots, so that you’re back in the units of the estimate: 0.0539 and 0.0550. A wins by a little. It pays 0.0004 for its bias and saves <M>{r`0.003025 - 0.0025 = 0.000525`}</M> in variance.</>}
      />
    ),
  },
  {
    id: "e-a5",
    band: 1,
    statement: (
      <>Four values 3, 7, 5 and 9 are drawn from a population whose mean you know is 5. Estimate its variance
        without bias using the known mean. Then estimate it without bias as if you did not know the mean.</>
    ),
    answer: String.raw`6\ \text{(known mean)},\ \ 6.667\ \text{(estimated mean)}`,
    verify: "6, 6.667",
    solution: (
      <Solve
        idea={<>Why divide by <M>{r`n - 1`}</M> at all? Because the mean was estimated from the same numbers. If you <strong>know</strong> the true mean, nothing has been estimated, and dividing by <M>{r`n`}</M> is right. So do both.</>}
        steps={[
          { do: <>With the known mean 5: distances <M>{r`-2`}</M>, 2, 0, 4.</>, math: r`\frac{4 + 4 + 0 + 16}{4} = \frac{24}{4} = 6` },
          { do: <>Without it: the sample mean is <M>{r`\tfrac{24}{4} = 6`}</M>, and the distances are <M>{r`-3`}</M>, 1, <M>{r`-1`}</M>, 3.</>, math: r`\frac{9 + 1 + 1 + 9}{4 - 1} = \frac{20}{3} \approx 6.667` },
        ]}
        check={<>The two sums are linked: the sum around the true mean is the sum around the sample mean plus <M>{r`n`}</M> times the squared gap: <M>{r`20 + 4 \cdot (6 - 5)^2 = 24`}</M>. Both recipes are right on average. On a single sample they usually disagree.</>}
      />
    ),
  },

  // ---- band 2 · Combine ---------------------------------------------------------------
  {
    id: "e-b1",
    band: 2,
    statement: (
      <>A linear regression with 4 features and an intercept is fitted to 30 rows, leaving a residual sum of squares
        of 75. Estimate the noise variance dividing by <M>n</M>, and dividing by <M>{String.raw`n - p - 1`}</M>. As a
        fraction, how far does the first fall short of the second?</>
    ),
    answer: String.raw`2.5,\ \ 3,\ \ \tfrac16 \approx 0.1667`,
    verify: "2.5, 3, 0.1667",
    solution: (
      <Solve
        idea={<>Every number that you fit pulls the model a little towards these particular rows. So the residuals come out too small. Each fitted number costs one degree of freedom. Here 4 slopes and an intercept were fitted, so 5.</>}
        steps={[
          { do: <>First divide the sum of squares by all 30 cases.</>, math: r`\frac{75}{30} = 2.5` },
          { do: <>Now divide by what’s left after estimating 4 slopes and an intercept.</>, math: r`\frac{75}{30 - 4 - 1} = \frac{75}{25} = 3` },
          { do: <>How far does the first fall short?</>, math: r`1 - \frac{2.5}{3} = \frac16 \approx 0.1667` },
        ]}
        check={<>The shortfall is the share of fitted numbers: <M>{r`\tfrac{5}{30} = \tfrac16`}</M>. With just a mean fitted it would be <M>{r`\tfrac{1}{30}`}</M>. That’s the same rule as Bessel’s correction, with 5 in place of 1.</>}
      />
    ),
  },
  {
    id: "e-b2",
    band: 2,
    statement: (
      <>The sample variance <M>{String.raw`s^2`}</M> is unbiased for <M>{String.raw`\sigma^2 = 4`}</M>. Across repeated
        samples, its square root <M>s</M> has variance 0.36. Find the average of <M>s</M>, and its bias as an estimate
        of <M>{String.raw`\sigma`}</M>.</>
    ),
    answer: String.raw`\mathbb E[s] = 1.908,\ \ \text{bias} -0.092`,
    verify: "1.908, -0.092",
    solution: (
      <Solve
        idea={<>An unbiased variance doesn’t give an unbiased standard deviation. For any variable, the average square is the variance plus the squared mean. Apply that to <M>{r`s`}</M> itself: its average square is <M>{r`E[s^2] = 4`}</M>.</>}
        steps={[
          { do: <>For any variable, the mean of the square is variance plus mean squared. Use that for <M>{r`s`}</M>.</>, math: r`E[s^2] = \operatorname{Var}(s) + (E[s])^2` },
          { do: <>Put in what you know, and solve for the square.</>, math: r`4 = 0.36 + (E[s])^2 \quad\Rightarrow\quad (E[s])^2 = 3.64` },
          { do: <>Take the root.</>, math: r`E[s] = \sqrt{3.64} \approx 1.908` },
          { do: <>The truth is <M>{r`\sigma = 2`}</M>.</>, math: r`1.908 - 2 = -0.092` },
        ]}
        check={<>As soon as <M>{r`s`}</M> varies at all, its average is below <M>{r`\sigma`}</M>. The more it varies, the further. A tiny example: <M>{r`s^2`}</M> is 1 or 7, each with a half, so 4 on average. Then <M>{r`s`}</M> is 1 or 2.65, and that averages 1.82.</>}
      />
    ),
  },
  {
    id: "e-b3",
    band: 2,
    statement: (
      <>A model scores 0.82 on one test set of 500 cases and 0.86 on another of 1,500, both drawn from the same
        population. (a) Combine them into one estimate of its accuracy, counting every case once. (b) This and the
        plain average of the two scores are both unbiased. How many times larger is the variance of the plain
        average?</>
    ),
    answer: String.raw`0.85;\ \ \tfrac43 \approx 1.333`,
    verify: "0.85, 1.333",
    solution: (
      <Solve
        idea={<>Combining two scores: the honest way counts every <strong>case</strong> once, so the larger test set gets more weight. The plain average of the two scores counts each case of the small set three times as much. Both are unbiased, but unequal weights cost variance.</>}
        steps={[
          { do: <>Turn both accuracies back into numbers of right answers.</>, math: r`0.82 \cdot 500 = 410, \qquad 0.86 \cdot 1500 = 1290` },
          { do: <>Add them, and divide by all cases.</>, math: r`\frac{410 + 1290}{2000} = \frac{1700}{2000} = 0.85` },
          { do: <>Its variance is <M>{r`\tfrac{p(1 - p)}{2000}`}</M>. The plain average has</>, math: r`\frac14\left(\frac{p(1 - p)}{500} + \frac{p(1 - p)}{1500}\right) = \frac{p(1 - p)}{4} \cdot \frac{4}{1500} = \frac{p(1 - p)}{1500}` },
          { do: <>Divide the two variances. The <M>{r`p(1 - p)`}</M> cancels.</>, math: r`\frac{2000}{1500} \approx 1.333` },
        ]}
        check={<>So the plain average is as noisy as a test set with only 1,500 cases. You’d have thrown away the value of 500 cases just by averaging in the wrong way.</>}
      />
    ),
  },
  {
    id: "e-b4",
    band: 2,
    statement: (
      <>In the lab at <M>{String.raw`n = 5`}</M>, a single estimate dividing by <M>{String.raw`n-1`}</M> has a
        standard deviation of about 0.96, more than twice the variance it estimates. (a) How many samples must the lab
        draw before the running average has a standard error of 0.01? (b) Dividing by <M>n</M> instead gives a bias
        of <M>{String.raw`\sigma^2/5`}</M>, with <M>{String.raw`\sigma^2 = 0.423`}</M>. How many of those standard
        errors is that?</>
    ),
    answer: String.raw`9{,}216\ \text{samples};\ \ 8.46`,
    verify: "9216, 8.46",
    solution: (
      <Solve
        idea={<>The running average of <M>{r`R`}</M> independent estimates is a mean, so its standard error is the standard deviation of one estimate divided by <M>{r`\sqrt R`}</M>. Set that to 0.01 and solve. Then compare the bias with it.</>}
        steps={[
          { do: <>The error of the average must be 0.01. Solve for the number of samples, <M>{r`R`}</M>.</>, math: r`\frac{0.96}{\sqrt R} = 0.01 \quad\Rightarrow\quad \sqrt R = 96 \quad\Rightarrow\quad R = 9216` },
          { do: <>With <M>{r`n = 5`}</M>, dividing by <M>{r`n`}</M> is too small by a fifth of the variance.</>, math: r`\frac{0.423}{5} = 0.0846` },
          { do: <>See how many standard errors that is.</>, math: r`\frac{0.0846}{0.01} = 8.46` },
        ]}
        check={<>After only 100 samples the standard error is <M>{r`\tfrac{0.96}{10} = 0.096`}</M>, larger than the bias itself. So you wouldn’t see it yet. That’s why the lab lets you draw 10,000 at a time.</>}
      />
    ),
  },

  // ---- band 3 · Outsmart --------------------------------------------------------------
  {
    id: "e-c1",
    band: 3,
    statement: (
      <>A help desk numbers its tickets 1, 2, 3, … with no gaps. Four tickets chosen at random from all of them
        carry the numbers 19, 40, 42 and 60. Estimate the total number of tickets without bias.</>
    ),
    hints: [
      <span key="h1">The largest number you saw can never exceed the total, so it is biased low. By how much, on average?</span>,
      <span key="h2">Four tickets cut the numbers 1 to N into five gaps: before the first, between each pair, after the last. By symmetry the gaps have the same expected size.</span>,
    ],
    answer: String.raw`\hat N = 74`,
    verify: "74",
    technique: "find the estimator's expectation, then solve it for the parameter",
    solution: (
      <Solve
        idea={<>The largest number you’ve seen, 60, is a bit too low as an estimate, because the true last number is probably not among the four. How much too low? The unseen numbers fall into <strong>five gaps</strong> (before, between and after the four tickets), and no gap is special. So on average the last gap is a fifth of the unseen numbers.</>}
        steps={[
          { do: <>With <M>{r`N`}</M> tickets in all, <M>{r`N - 4`}</M> are unseen. The gap after the largest one averages</>, math: r`\frac{N - 4}{5}` },
          { do: <>So the largest number seen is on average</>, math: r`E[m] = N - \frac{N - 4}{5} = \frac{4(N + 1)}{5}` },
          { do: <>Turn that round, to get <M>{r`N`}</M> from the largest.</>, math: r`N = \frac54E[m] - 1` },
          { do: <>Put in the largest number seen, 60.</>, math: r`\frac54 \cdot 60 - 1 = 74` },
        ]}
        check={<>Try the rule on something small: 5 tickets, 2 drawn. The formula says that the largest averages <M>{r`\tfrac{2 \cdot 6}{3} = 4`}</M>. The ten pairs have the largest 2 (once), 3 (twice), 4 (three times), 5 (four times): <M>{r`\tfrac{2 + 6 + 12 + 20}{10} = 4`}</M>.</>}
      />
    ),
  },
  {
    id: "e-c2",
    band: 3,
    statement: (
      <>For normal data, <M>{String.raw`Q = \sum(x_i - \bar x)^2`}</M> has mean <M>{String.raw`(n-1)\sigma^2`}</M> and
        variance <M>{String.raw`2(n-1)\sigma^4`}</M>. Which divisor <M>d</M> makes <M>{String.raw`Q/d`}</M> closest to{" "}
        <M>{String.raw`\sigma^2`}</M> in mean squared error? For <M>{String.raw`n = 9`}</M>, give <M>d</M> and the
        mean squared error, in units of <M>{String.raw`\sigma^4`}</M>, at <M>d</M> and at <M>{String.raw`n - 1`}</M>.</>
    ),
    hints: [
      <span key="h1">Write the mean squared error as bias squared plus variance. Everything is a function of d alone.</span>,
      <span key="h2">Substitute u = 1/d: the mean squared error is a quadratic in u. Set its derivative to zero.</span>,
    ],
    answer: String.raw`d = n + 1 = 10;\ \ 0.2\,\sigma^4\ \text{vs}\ 0.25\,\sigma^4`,
    verify: "10, 0.2, 0.25",
    technique: "mean squared error is a quadratic in any scale factor: expand bias² + variance and minimise",
    solution: (
      <Solve
        idea={<>Unbiased isn’t the same as closest. Let the divisor be free, write down the mean squared error (bias squared plus variance), and find the lowest point. It’s easier to work with <M>{r`u = \tfrac1d`}</M>.</>}
        steps={[
          { do: <>The estimate <M>{r`uQ`}</M> has the mean <M>{r`(n - 1)u\sigma^2`}</M> and the variance <M>{r`2(n - 1)u^2\sigma^4`}</M>. So</>, math: r`\frac{\text{MSE}}{\sigma^4} = \big((n - 1)u - 1\big)^2 + 2(n - 1)u^2` },
          { do: <>Set the slope in <M>{r`u`}</M> to 0.</>, math: r`2(n - 1)\big((n - 1)u - 1\big) + 4(n - 1)u = 0 \quad\Rightarrow\quad (n + 1)u = 1` },
          { do: <>So the best divisor is <M>{r`n + 1`}</M>. For <M>{r`n = 9`}</M>:</>, math: r`d = 10` },
          { do: <>Its error, with <M>{r`u = \tfrac{1}{10}`}</M>.</>, math: r`\left(\frac{8}{10} - 1\right)^2 + \frac{16}{100} = 0.04 + 0.16 = 0.2` },
          { do: <>The error of the unbiased one, <M>{r`d = 8`}</M>.</>, math: r`0 + \frac{16}{64} = 0.25` },
        ]}
        check={<><M>{r`d = 9`}</M> should lie between them: <M>{r`\left(\tfrac89 - 1\right)^2 + \tfrac{16}{81} = \tfrac{1}{81} + \tfrac{16}{81} \approx 0.21`}</M>. It does. So the divisor with the most bias of the three is the closest to the truth.</>}
      />
    ),
  },
  {
    id: "e-c3",
    band: 3,
    statement: (
      <>A change to a training recipe improves accuracy by <M>{String.raw`\mu`}</M> on average. You measure the
        improvement on 4 independent runs, each with standard deviation 0.02, and estimate <M>{String.raw`\mu`}</M> by{" "}
        <M>{String.raw`c\,\bar x`}</M>. If the true improvement is <M>{String.raw`\mu = 0.01`}</M>, which <M>c</M> gives
        the smallest mean squared error? What is that error, and what is the error of <M>{String.raw`\bar x`}</M> itself?</>
    ),
    hints: [
      <span key="h1">Bias squared plus variance again. What are the bias and the variance of c times the sample mean?</span>,
      <span key="h2">The bias is (c − 1)μ and the variance c²σ²/n. Minimise the sum over c.</span>,
    ],
    answer: String.raw`c = 0.5;\ \ \text{MSE } 0.00005\ \text{vs}\ 0.0001`,
    verify: "0.5, 0.00005, 0.0001",
    technique: "mean squared error is a quadratic in any scale factor: expand bias² + variance and minimise",
    solution: (
      <Solve
        idea={<>Multiplying the estimate by a number <M>{r`c`}</M> below 1 <strong>shrinks</strong> it towards 0. That adds bias and removes variance. Write the mean squared error as a function of <M>{r`c`}</M> and find its lowest point.</>}
        steps={[
          { do: <>The variance of the mean of 4 runs, and the squared truth.</>, math: r`\frac{0.02^2}{4} = 0.0001, \qquad \mu^2 = 0.01^2 = 0.0001` },
          { do: <>The bias of <M>{r`c\bar x`}</M> is <M>{r`(c - 1)\mu`}</M>, and the variance gets the factor <M>{r`c^2`}</M>.</>, math: r`\text{MSE}(c) = 0.0001(c - 1)^2 + 0.0001c^2` },
          { do: <>The error is smallest where its slope in <M>{r`c`}</M> is 0.</>, math: r`2(c - 1) + 2c = 0 \quad\Rightarrow\quad c = 0.5` },
          { do: <>Put <M>{r`c = 0.5`}</M> into the error.</>, math: r`0.0001(0.25 + 0.25) = 0.00005` },
          { do: <>The error of <M>{r`\bar x`}</M> itself, <M>{r`c = 1`}</M>.</>, math: r`0.0001` },
        ]}
        check={<>Halving the estimate halves its error. There’s a catch: the best <M>{r`c`}</M> depends on the truth. With <M>{r`\mu = 0.05`}</M> it would be <M>{r`\tfrac{0.0025}{0.0026} \approx 0.96`}</M>. So shrinking pays when the effect is small compared with the noise. Ridge regression does the same with every weight.</>}
      />
    ),
  },
  {
    id: "e-c4",
    band: 3,
    statement: (
      <>A decision-tree leaf holds 5 training cases, 4 of them class 1. (a) Find its Gini impurity,{" "}
        <M>{String.raw`1 - \hat p^2 - (1 - \hat p)^2`}</M>. (b) If exactly 80% of the cases that reach this leaf are
        class 1, what Gini impurity does a 5-case leaf show on average? (c) Give an unbiased estimate of the
        leaf&rsquo;s true impurity from these 5 cases.</>
    ),
    hints: [
      <span key="h1">Simplify 1 − p̂² − (1 − p̂)² for two classes. It is a quantity this page has already met.</span>,
      <span key="h2">It is 2p̂(1 − p̂): twice the divide-by-n variance of the 0/1 labels.</span>,
    ],
    answer: String.raw`0.32;\ \ 0.256;\ \ 0.4`,
    verify: "0.32, 0.256, 0.4",
    technique: "spot the variance in disguise: two-class Gini is 2p̂(1 − p̂), twice a divide-by-n variance",
    solution: (
      <Solve
        idea={<>For two classes the Gini impurity is <M>{r`2\hat p(1 - \hat p)`}</M>. And <M>{r`\hat p(1 - \hat p)`}</M> is exactly the variance of the 0 and 1 labels, <strong>dividing by <M>{r`n`}</M></strong>. So it’s too small on average, by the factor <M>{r`\tfrac{n - 1}{n}`}</M>, and you can correct it with Bessel’s factor.</>}
        steps={[
          { do: <>(a) With <M>{r`\hat p = \tfrac45`}</M>.</>, math: r`2 \cdot 0.8 \cdot 0.2 = 0.32` },
          { do: <>(b) The true impurity is also 0.32 if 80% is the truth. A leaf with 5 cases shows on average</>, math: r`\frac45 \cdot 0.32 = 0.256` },
          { do: <>(c) To undo that, multiply by <M>{r`\tfrac{n}{n - 1}`}</M>.</>, math: r`\frac54 \cdot 0.32 = 0.4` },
        ]}
        check={<>A leaf with a single case always looks perfectly pure, and the factor <M>{r`\tfrac{0}{1}`}</M> says so too. So small leaves flatter themselves. That’s part of why a tree that’s grown to tiny leaves looks better on its training data than it is.</>}
      />
    ),
  },
];
