import { M, MathBlock } from "@/components/Math";
import type { Problem } from "@/components/Practice";

// Practice set for statistical-inference/estimators-and-bias, to the standard in
// docs/math-pedagogy-plan.md §5. Every `verify` field is parsed out of this file by
// scripts/math_check.py, which recomputes the answer from the statement and fails on a mismatch.
//
// Conventions, as the page states them: s² divides by n − 1 (the sample variance) and σ̂² by n.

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
      <>
        <p>
          The mean is 4, the distances from it are <M>{String.raw`-2, 0, 0, 2`}</M>, and their squares add to 8. The
          two recipes share that sum and differ only in the divisor:
        </p>
        <MathBlock>{String.raw`\hat\sigma^2 = \frac{8}{4} = 2, \quad s^2 = \frac{8}{3} = 2.667, \quad \hat\sigma = \sqrt2 = 1.414, \quad s = 1.633.`}</MathBlock>
        <p>
          <strong>Check:</strong> the variances differ by the factor <M>{String.raw`4/3`}</M> and the standard
          deviations by its root, <M>{String.raw`\sqrt{4/3} = 1.155`}</M>, and indeed <M>{String.raw`1.633/1.414 = 1.155`}</M>.
          With four folds the choice of recipe moves the reported spread by 15%.
        </p>
      </>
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
      <>
        <p>Dividing by <M>n</M> averages <M>{String.raw`(n-1)/n`}</M> of the truth, whatever the shape of the data:</p>
        <MathBlock>{String.raw`\mathbb E[\hat\sigma^2] = \tfrac{9}{10} \times 0.423 = 0.3807, \qquad \text{bias} = 0.3807 - 0.423 = -0.0423 = -\frac{\sigma^2}{n}.`}</MathBlock>
        <p>Dividing by <M>{String.raw`n-1`}</M> multiplies every estimate by <M>{String.raw`10/9`}</M>, which lands the average exactly on 0.423: bias 0.</p>
        <p>
          <strong>Check:</strong> set the lab to 10 and draw 10,000 samples. The dashed line, where the divide-by-
          <M>n</M> average settles, is drawn at 0.3807.
        </p>
      </>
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
      <>
        <p>Expectation is linear, and the weights add to one:</p>
        <MathBlock>{String.raw`\mathbb E[T] = \frac{\mu + 2\mu + 3\mu}{6} = \mu.`}</MathBlock>
        <p>Variances of independent terms add, each scaled by its weight squared:</p>
        <MathBlock>{String.raw`\operatorname{Var} T = \frac{1 + 4 + 9}{36}\,\sigma^2 = \frac{14}{36}\,\sigma^2 = 0.3889\,\sigma^2, \qquad \operatorname{Var}\bar x = \frac{\sigma^2}{3} = 0.3333\,\sigma^2.`}</MathBlock>
        <p>
          Both are unbiased; <M>{String.raw`\bar x`}</M> is less noisy. Unbiasedness alone cannot choose between them.
        </p>
        <p>
          <strong>Check:</strong> for weights adding to one, <M>{String.raw`\sum a_i^2 = \frac1n + \sum (a_i - \frac1n)^2`}</M>,
          so equal weights are the least noisy. Here <M>{String.raw`\sum(a_i - \tfrac13)^2 = \tfrac1{36} + 0 + \tfrac1{36} = \tfrac2{36}`}</M>,
          exactly the gap between <M>{String.raw`\tfrac{14}{36}`}</M> and <M>{String.raw`\tfrac{12}{36}`}</M>.
        </p>
      </>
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
      <>
        <p>Mean squared error is bias squared plus variance:</p>
        <MathBlock>{String.raw`\begin{gathered} \text{MSE}_A = 0.02^2 + 0.05^2 = 0.0004 + 0.0025 = 0.0029, \\ \text{MSE}_B = 0 + 0.055^2 = 0.003025. \end{gathered}`}</MathBlock>
        <p>A is closer on average, despite its bias: it gives up 0.0004 in bias² and saves 0.000525 in variance.</p>
        <p>
          <strong>Check:</strong> the root mean squared errors are 0.0539 and 0.055, in the units of the estimate.
          A small bias is worth paying for whenever it buys a larger cut in variance.
        </p>
      </>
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
      <>
        <p>
          With the mean known, nothing is fitted to the sample, so each squared distance from{" "}
          <M>{String.raw`\mu = 5`}</M> averages <M>{String.raw`\sigma^2`}</M> and dividing by <M>n</M> is unbiased:
        </p>
        <MathBlock>{String.raw`\frac{(3-5)^2 + (7-5)^2 + (5-5)^2 + (9-5)^2}{4} = \frac{4 + 4 + 0 + 16}{4} = 6.`}</MathBlock>
        <p>Without it, measure from <M>{String.raw`\bar x = 6`}</M> and pay one degree of freedom:</p>
        <MathBlock>{String.raw`\frac{9 + 1 + 1 + 9}{4 - 1} = \frac{20}{3} = 6.667.`}</MathBlock>
        <p>
          <strong>Check:</strong> the two sums obey the identity from this page,{" "}
          <M>{String.raw`\sum(x - \mu)^2 = \sum(x - \bar x)^2 + n(\bar x - \mu)^2`}</M>: <M>{String.raw`24 = 20 + 4 \times 1^2`}</M>.
          Both recipes are unbiased; on this sample they disagree, as two unbiased estimators usually do.
        </p>
      </>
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
      <>
        <p>
          Five numbers were fitted, four slopes and an intercept, and each pulls the fitted plane toward these 30 rows
          the way <M>{String.raw`\bar x`}</M> pulls toward its sample. So the residuals come up short by five{" "}
          <M>{String.raw`\sigma^2`}</M>s in total, and the unbiased divisor is <M>{String.raw`30 - 5 = 25`}</M>:
        </p>
        <MathBlock>{String.raw`\frac{75}{30} = 2.5, \qquad \frac{75}{25} = 3, \qquad 1 - \frac{2.5}{3} = \frac16 \approx 0.1667.`}</MathBlock>
        <p>
          <strong>Check:</strong> the shortfall is <M>{String.raw`(p+1)/n = 5/30`}</M>, the same shape as{" "}
          <M>{String.raw`1/n`}</M> for the single fitted mean. Adjusted <M>{String.raw`R^2`}</M> uses this same{" "}
          <M>{String.raw`n - p - 1`}</M>, for the same reason.
        </p>
      </>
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
      <>
        <p>For any random quantity, the mean square is the variance plus the squared mean. Apply that to <M>s</M>:</p>
        <MathBlock>{String.raw`\mathbb E[s^2] = \operatorname{Var}(s) + (\mathbb E[s])^2 \;\Rightarrow\; \mathbb E[s] = \sqrt{4 - 0.36} = \sqrt{3.64} = 1.908.`}</MathBlock>
        <p>
          The bias is <M>{String.raw`1.908 - 2 = -0.092`}</M>. Whenever <M>s</M> varies at all,{" "}
          <M>{String.raw`\operatorname{Var}(s) > 0`}</M> and <M>{String.raw`\mathbb E[s] < \sigma`}</M>: the square root
          of an unbiased variance is a low standard deviation.
        </p>
        <p>
          <strong>Check:</strong> the noisier <M>s</M> is, the lower it averages. The page&rsquo;s losses, whose{" "}
          <M>s</M> is very noisy at <M>{String.raw`n = 5`}</M>, average 0.723 of the true standard deviation.
        </p>
      </>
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
      <>
        <p>Counting every case once means adding up the right answers:</p>
        <MathBlock>{String.raw`\frac{0.82 \times 500 + 0.86 \times 1500}{2000} = \frac{410 + 1290}{2000} = 0.85.`}</MathBlock>
        <p>
          Its variance is <M>{String.raw`p(1-p)/2000`}</M>. The plain average gives each score weight one half:
        </p>
        <MathBlock>{String.raw`\operatorname{Var}\!\left(\tfrac{\hat p_1 + \hat p_2}{2}\right) = \tfrac14\left(\frac{p(1-p)}{500} + \frac{p(1-p)}{1500}\right) = \frac{p(1-p)}{1500}, \qquad \frac{2000}{1500} = \frac43.`}</MathBlock>
        <p>
          <strong>Check:</strong> the plain average gives each of the 500 cases three times the weight of each of the
          1,500, and unequal weights cost variance, as in problem 3. Being unbiased did not choose between the two;
          the variance did.
        </p>
      </>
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
      <>
        <p>
          The running average of <M>R</M> independent estimates is a mean, so its standard error is the
          estimates&rsquo; standard deviation over <M>{String.raw`\sqrt R`}</M>, the law from the first page:
        </p>
        <MathBlock>{String.raw`\frac{0.96}{\sqrt R} = 0.01 \;\Rightarrow\; R = 96^2 = 9{,}216, \qquad \frac{0.423/5}{0.01} = \frac{0.0846}{0.01} = 8.46.`}</MathBlock>
        <p>
          <strong>Check:</strong> after 100 samples the standard error is 0.096, larger than the bias it is meant to
          reveal, so either line can sit well away from where it will settle. That is why the lab offers 10,000
          at a time.
        </p>
      </>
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
      <>
        <p>
          Let <M>m</M> be the largest number seen and <M>N</M> the total. The four tickets leave{" "}
          <M>{String.raw`N - 4`}</M> numbers unseen, spread over five gaps, and no gap is favoured, so each has expected
          size <M>{String.raw`(N-4)/5`}</M>. The last gap is <M>{String.raw`N - m`}</M>:
        </p>
        <MathBlock>{String.raw`\mathbb E[m] = N - \frac{N - 4}{5} = \frac{4(N+1)}{5} \;\Rightarrow\; N = \tfrac54\,\mathbb E[m] - 1.`}</MathBlock>
        <p>
          Replace <M>{String.raw`\mathbb E[m]`}</M> by the observed <M>m</M> and the estimate is unbiased by
          construction: <M>{String.raw`\hat N = \tfrac54 \times 60 - 1 = 74`}</M>.
        </p>
        <p>
          <strong>Check:</strong> try it where you can count. With <M>{String.raw`N = 5`}</M> and two tickets the
          formula gives <M>{String.raw`\mathbb E[m] = 2 \times 6/3 = 4`}</M>. Of the ten possible pairs, one has largest
          2, two have 3, three have 4 and four have 5, which average <M>{String.raw`40/10 = 4`}</M>. The same idea
          made Bessel&rsquo;s correction: find what the recipe averages, then undo it.
        </p>
      </>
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
      <>
        <p>With <M>{String.raw`u = 1/d`}</M>, the estimate <M>{String.raw`uQ`}</M> has bias <M>{String.raw`((n-1)u - 1)\sigma^2`}</M> and variance <M>{String.raw`2(n-1)u^2\sigma^4`}</M>:</p>
        <MathBlock>{String.raw`\begin{gathered} \frac{\text{MSE}}{\sigma^4} = \big((n-1)u - 1\big)^2 + 2(n-1)u^2, \\ \frac{d}{du} = 2(n-1)\big[(n-1)u - 1 + 2u\big] = 0 \;\Rightarrow\; u = \frac{1}{n+1}. \end{gathered}`}</MathBlock>
        <p>So the best divisor is <M>{String.raw`n + 1 = 10`}</M>. At <M>{String.raw`n = 9`}</M>:</p>
        <MathBlock>{String.raw`d = 10:\ \left(\tfrac{8}{10} - 1\right)^2 + \tfrac{16}{100} = 0.04 + 0.16 = 0.2, \qquad d = 8:\ 0 + \tfrac{16}{64} = 0.25.`}</MathBlock>
        <p>
          <strong>Check:</strong> <M>{String.raw`d = 9`}</M> should land between, and it does:{" "}
          <M>{String.raw`\tfrac1{81} + \tfrac{16}{81} = 0.21`}</M>. The most accurate divisor is the most biased of the
          three. For data with heavier tails than the normal, like the page&rsquo;s losses, the variance term is larger
          and the best divisor larger still.
        </p>
      </>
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
      <>
        <p>
          The sample mean of 4 runs has variance <M>{String.raw`0.02^2/4 = 0.0001`}</M>, and <M>{String.raw`\mu^2 = 0.0001`}</M>:
        </p>
        <MathBlock>{String.raw`\text{MSE}(c) = (c-1)^2\mu^2 + c^2\,\frac{\sigma^2}{n} = 0.0001\left[(c-1)^2 + c^2\right], \qquad c^* = \frac{\mu^2}{\mu^2 + \sigma^2/n} = 0.5.`}</MathBlock>
        <p>
          Then <M>{String.raw`\text{MSE}(0.5) = 0.0001\,(0.25 + 0.25) = 0.00005`}</M>, half of{" "}
          <M>{String.raw`\text{MSE}(1) = 0.0001`}</M>. Halving the estimate halves its error.
        </p>
        <p>
          <strong>Check:</strong> the best <M>c</M> depends on <M>{String.raw`\mu`}</M>, which is what you are trying
          to estimate; with <M>{String.raw`\mu = 0.05`}</M> it would be <M>{String.raw`0.0025/0.0026 = 0.96`}</M>.
          Shrinking pays most when the effect is small next to its noise. Ridge regression makes the same trade on
          every coefficient at once, and its penalty plays the role of the unknown <M>{String.raw`\mu`}</M>.
        </p>
      </>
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
      <>
        <p>For two classes the impurity simplifies:</p>
        <MathBlock>{String.raw`1 - \hat p^2 - (1-\hat p)^2 = 2\hat p - 2\hat p^2 = 2\hat p(1 - \hat p) = 2 \times 0.8 \times 0.2 = 0.32.`}</MathBlock>
        <p>
          And <M>{String.raw`\hat p(1-\hat p)`}</M> is the variance of the five 0/1 labels, dividing by <M>n</M>, so it
          averages <M>{String.raw`(n-1)/n`}</M> of the truth:
        </p>
        <MathBlock>{String.raw`\mathbb E[\text{Gini}] = \tfrac45 \times 2 \times 0.8 \times 0.2 = 0.256, \qquad \text{unbiased: } \tfrac54 \times 0.32 = 0.4.`}</MathBlock>
        <p>
          <strong>Check:</strong> a leaf of 5 drawn from an 80/20 mix looks purer than the mix by a fifth, on average,
          and a leaf of 2 by a half. Small leaves flatter themselves, which is part of why a tree grown until its
          leaves are tiny fits its training data better than it should.
        </p>
      </>
    ),
  },
];
