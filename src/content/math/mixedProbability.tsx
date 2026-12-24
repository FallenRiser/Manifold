import { M, MathBlock } from "@/components/Math";
import { opts } from "@/components/opts";
import type { Problem } from "@/components/Practice";

// Mixed set for math-foundations/mixed-probability: every probability page and the twelve basic pages on
// statistics, in no order. Recomputed in scripts/alg_cases/mixprob.py.
const r = String.raw;
const mf = (slug: string, label: string) => ({ href: `/learn/math-foundations/${slug}`, label });
const si = (slug: string, label: string) => ({ href: `/learn/statistical-inference/${slug}`, label });

export const MIXED_PROBABILITY: Problem[] = [
  {
    id: "mp-1", band: 1, from: mf("events-and-conditioning", "Events and conditional probability"), many: true,
    statement: <><M>{r`P(A) = 0.5`}</M>, <M>{r`P(B) = 0.6`}</M> and <M>{r`P(A \cup B) = 0.8`}</M>. Which are true?</>,
    options: opts(<><M>A</M> and <M>B</M> are independent.</>, <><M>A</M> and <M>B</M> can&rsquo;t both happen.</>, <>The probability that exactly one of them happens is 0.5.</>, <><M>{r`P(B \mid \text{not } A) = 0.6`}</M></>),
    verify: "A, C, D",
    solution: (
      <>
        <p><M>{r`P(A \cap B) = 0.5 + 0.6 - 0.8 = 0.3`}</M>, and that&rsquo;s <M>{r`0.5 \times 0.6`}</M>. So they&rsquo;re independent, and D follows: not <M>A</M> tells you nothing about{" "}
          <M>B</M>.</p>
        <p>Exactly one: <M>{r`0.8 - 0.3 = 0.5`}</M>.</p>
        <p><strong>Check:</strong> B would need <M>{r`P(A \cap B) = 0`}</M>.</p>
      </>
    ),
  },
  {
    id: "mp-2", band: 2, from: mf("poisson", "Poisson"),
    statement: <>Calls arrive as a Poisson process with 3 per hour. In the last two hours there were exactly 4. What is the probability that all of them came in the first of the two hours?</>,
    answer: r`\tfrac1{16}`, verify: "1/16",
    solution: (
      <>
        <p>Once you know how many there were, each call lies in either hour with probability <M>{r`\tfrac12`}</M>, independently: <M>{r`\left(\tfrac12\right)^4`}</M>.</p>
        <p><strong>Check:</strong> the long way gives <M>{r`\tfrac{e^{-3}\frac{3^4}{4!}\, e^{-3}}{e^{-6}\frac{6^4}{4!}} = \left(\tfrac36\right)^4`}</M>. The rate cancels.</p>
      </>
    ),
  },
  {
    id: "mp-3", band: 1, from: mf("random-variables", "Random variables and their mass function"),
    statement: <><M>X</M> takes the values 1, 2, 3 and 4, with probabilities proportional to the values. Find <M>{r`E[X]`}</M> and the probability that <M>X</M> is even.</>,
    answer: r`3,\ \ \tfrac35`, verify: "3, 3/5",
    solution: (
      <>
        <p>The probabilities are <M>{r`\tfrac1{10}, \tfrac2{10}, \tfrac3{10}, \tfrac4{10}`}</M>, since <M>{r`1 + 2 + 3 + 4 = 10`}</M>.</p>
        <MathBlock>{r`E[X] = \frac{1 + 4 + 9 + 16}{10} = 3, \qquad P(\text{even}) = \frac{2 + 4}{10} = \frac35.`}</MathBlock>
        <p><strong>Check:</strong> large values are likelier, so the mean lies above the middle, 2.5.</p>
      </>
    ),
  },
  {
    id: "mp-4", band: 2, from: mf("independence", "Independence, covariance and correlation"),
    statement: <><M>{r`\operatorname{Var}(X) = 4`}</M>, <M>{r`\operatorname{Var}(Y) = 9`}</M>, and their correlation is −0.5. Find <M>{r`\operatorname{Var}(2X - Y)`}</M> and the correlation between <M>{r`2X + 1`}</M> and{" "}
      <M>{r`-Y`}</M>.</>,
    answer: r`37,\ \ 0.5`, verify: "37, 0.5",
    solution: (
      <>
        <p><M>{r`\operatorname{Cov}(X, Y) = -0.5 \times 2 \times 3 = -3`}</M>, so</p>
        <MathBlock>{r`\operatorname{Var}(2X - Y) = 4 \cdot 4 + 9 - 2 \cdot 2 \cdot (-3) = 37.`}</MathBlock>
        <p>Shifting and stretching leave the correlation alone, and the one minus sign flips it: 0.5.</p>
        <p><strong>Check:</strong> <M>X</M> and <M>Y</M> pull in opposite directions, so their difference varies more than it would with independence, 25.</p>
      </>
    ),
  },
  {
    id: "mp-5", band: 2, from: mf("densities", "Density: probability as area"),
    statement: <><M>X</M> has the density <M>{r`k(1 - x^2)`}</M> on −1 to 1. Find <M>k</M> and <M>{r`P(X > \tfrac12)`}</M>.</>,
    answer: r`\tfrac34,\ \ \tfrac5{32}`, verify: "3/4, 5/32",
    solution: (
      <>
        <MathBlock>{r`\int_{-1}^1(1 - x^2)dx = \frac43 \Rightarrow k = \frac34, \qquad \frac34\Big[x - \frac{x^3}3\Big]_{1/2}^1 = \frac34\left(\frac23 - \frac{11}{24}\right) = \frac5{32}.`}</MathBlock>
        <p><strong>Check:</strong> with a flat density it would be <M>{r`\tfrac14`}</M>. This one is low near the ends, so less is right.</p>
      </>
    ),
  },
  {
    id: "mp-6", band: 2, from: si("the-standard-normal", "The standard normal"),
    statement: <><M>X</M> and <M>Y</M> are independent and normal. <M>X</M> has mean 10 and variance 4, <M>Y</M> has mean 6 and variance 12. What is <M>{r`P(X < Y)`}</M>, to four decimal places?</>,
    answer: r`0.1587`, verify: "0.1587",
    solution: (
      <>
        <p><M>{r`X - Y`}</M> is normal with mean 4 and variance <M>{r`4 + 12 = 16`}</M>. So</p>
        <MathBlock>{r`P(X - Y < 0) = \Phi\left(\frac{0 - 4}{4}\right) = \Phi(-1) = 0.1587.`}</MathBlock>
        <p><strong>Check:</strong> variances add, also for a difference. With 12 − 4 you&rsquo;d get something else.</p>
      </>
    ),
  },
  {
    id: "mp-7", band: 3, from: mf("expectation-and-variance", "Expectation and first-step thinking"),
    statement: <>A frog starts on stone 0. Each jump takes it one or two stones ahead, with probability <M>{r`\tfrac12`}</M> each. What is the probability that it ever lands on stone 5?</>,
    hints: [<span key="1">What can the last jump onto stone 5 look like?</span>, <span key="2">Let <M>{r`p_n`}</M> be the probability of landing on stone <M>n</M>, and link it to the two stones before.</span>],
    answer: r`\tfrac{21}{32}`, verify: "21/32",
    technique: "condition on the last step",
    solution: (
      <>
        <p><M>{r`p_n = \tfrac12p_{n-1} + \tfrac12p_{n-2}`}</M>, with <M>{r`p_0 = 1`}</M> and <M>{r`p_1 = \tfrac12`}</M>. Each value is the average of the two before:</p>
        <MathBlock>{r`1,\ \tfrac12,\ \tfrac34,\ \tfrac58,\ \tfrac{11}{16},\ \tfrac{21}{32}.`}</MathBlock>
        <p><strong>Check:</strong> the values settle at <M>{r`\tfrac23`}</M>. The average jump is 1.5 stones, so it touches two stones out of three.</p>
      </>
    ),
  },
  {
    id: "mp-8", band: 1, from: si("chi-squared-tests", "Chi-squared tests"),
    statement: <>A die is rolled 60 times. The faces 1 to 6 come up 8, 12, 9, 11, 14 and 6 times. You test whether it&rsquo;s fair. What is the test statistic, and how many degrees of freedom does it have?</>,
    answer: r`4.2,\ \ 5`, verify: "4.2, 5",
    solution: (
      <>
        <p>You expect 10 of each. The differences are −2, 2, −1, 1, 4 and −4:</p>
        <MathBlock>{r`\frac{4 + 4 + 1 + 1 + 16 + 16}{10} = 4.2, \qquad 6 - 1 = 5.`}</MathBlock>
        <p><strong>Check:</strong> for a fair die the statistic is about 5 on average. So 4.2 is nothing special.</p>
      </>
    ),
  },
  {
    id: "mp-9", band: 2, from: mf("bayes", "Bayes' rule: from effect to cause"),
    statement: <>20% of your mail is spam. A filter flags 90% of the spam and 5% of the rest. A second filter works just as well, and given the kind of mail, it&rsquo;s independent of the first. Both flag a mail. What is the
      probability that it&rsquo;s spam, to four decimal places?</>,
    answer: r`0.9878`, verify: "0.9878",
    solution: (
      <>
        <MathBlock>{r`\frac{0.2 \times 0.9^2}{0.2 \times 0.9^2 + 0.8 \times 0.05^2} = \frac{0.162}{0.162 + 0.002} = 0.9878.`}</MathBlock>
        <p><strong>Check:</strong> in odds: 1 to 4 at the start, and each flag multiplies by <M>{r`\tfrac{0.9}{0.05} = 18`}</M>. So <M>{r`\tfrac{324}4 = 81`}</M> to 1.</p>
      </>
    ),
  },
  {
    id: "mp-10", band: 1, from: si("describing-a-sample", "Describing a sample"),
    statement: <>Ten values have mean 6 and variance 4, where the variance divides by the number of values. You add an eleventh value, 17. What are the new mean and the new variance?</>,
    answer: r`7,\ \ \tfrac{150}{11}`, verify: "7, 150/11",
    solution: (
      <>
        <p>The sum was 60 and is now 77, so the mean is 7. The sum of squares was <M>{r`10(4 + 36) = 400`}</M> and is now 689:</p>
        <MathBlock>{r`\frac{689}{11} - 49 = \frac{150}{11} \approx 13.6.`}</MathBlock>
        <p><strong>Check:</strong> one value far out more than triples the variance.</p>
      </>
    ),
  },
  {
    id: "mp-11", band: 2, from: mf("uniform-and-exponential", "Uniform and exponential"),
    statement: <>Two servers fail independently, with exponential lifetimes that have means of 10 and 15 days. What is the expected time until the first failure, in days? What is the probability that the server with mean 10 fails
      first?</>,
    answer: r`6,\ \ \tfrac35`, verify: "6, 3/5",
    solution: (
      <>
        <p>The smaller of two exponentials is exponential, and the rates add: <M>{r`\tfrac1{10} + \tfrac1{15} = \tfrac16`}</M>. So the mean is 6.</p>
        <p>The first failure belongs to a server in proportion to its rate: <M>{r`\tfrac{1/10}{1/6} = \tfrac35`}</M>.</p>
        <p><strong>Check:</strong> 6 is less than either mean, as it must be.</p>
      </>
    ),
  },
  {
    id: "mp-12", band: 2, from: si("estimators-and-bias", "Estimators and bias"), many: true,
    statement: <><M>{r`X_1, \dots, X_n`}</M> are independent, with the same mean <M>{r`\mu`}</M> and variance <M>{r`\sigma^2 > 0`}</M>. <M>{r`S^2`}</M> is the sample variance with <M>{r`n - 1`}</M> below. Which are unbiased estimators
      of <M>{r`\mu^2`}</M>?</>,
    options: opts(<M>{r`\bar X^2`}</M>, <M>{r`X_1X_2`}</M>, <M>{r`\bar X^2 - \tfrac{S^2}n`}</M>, <M>{r`\tfrac1n\sum X_i^2`}</M>),
    verify: "B, C",
    solution: (
      <>
        <p>For any variable, <M>{r`E[Y^2] = \operatorname{Var}(Y) + E[Y]^2`}</M>. So A has mean <M>{r`\tfrac{\sigma^2}n + \mu^2`}</M>, and D has <M>{r`\sigma^2 + \mu^2`}</M>. Both are too large.</p>
        <p>B: independence gives <M>{r`\mu \cdot \mu`}</M>. C takes away exactly the excess of A.</p>
        <p><strong>Check:</strong> unbiased doesn&rsquo;t mean good. B ignores nearly all the data.</p>
      </>
    ),
  },
  {
    id: "mp-13", band: 1, from: mf("counting", "Counting: orders and choices"),
    statement: <>Six people sit down in a row at random, and Ana and Ben are among them. What is the probability that exactly two people sit between Ana and Ben?</>,
    answer: r`\tfrac15`, verify: "1/5",
    solution: (
      <>
        <p>Only their two seats matter. There are 15 pairs of seats, and 3 of them are three apart: 1 and 4, 2 and 5, 3 and 6.</p>
        <p><strong>Check:</strong> for gaps of 0, 1, 2, 3 and 4 people there are 5, 4, 3, 2 and 1 pairs, 15 in all.</p>
      </>
    ),
  },
  {
    id: "mp-14", band: 2, from: mf("conditional-expectation", "Conditional expectation and variance"),
    statement: <>The number of customers in a day is Poisson with mean 10. Independently of that and of each other, each spends 20 on average, with a standard deviation of 5. Find the mean and the variance of the day&rsquo;s
      total.</>,
    answer: r`200,\ \ 4250`, verify: "200, 4250",
    solution: (
      <>
        <p>With <M>N</M> customers the total has mean <M>{r`20N`}</M> and variance <M>{r`25N`}</M>. So</p>
        <MathBlock>{r`E = 20 \cdot 10 = 200, \qquad \operatorname{Var} = E[25N] + \operatorname{Var}(20N) = 250 + 400 \cdot 10 = 4250.`}</MathBlock>
        <p><strong>Check:</strong> most of the spread comes from how many come, and little from what each spends.</p>
      </>
    ),
  },
  {
    id: "mp-15", band: 2, from: si("the-cdf", "The CDF"), many: true,
    statement: <><M>{r`F(x)`}</M> is 0 for <M>{r`x < 0`}</M>, 0.3 for <M>{r`0 \le x < 1`}</M>, <M>{r`\tfrac x2`}</M> for <M>{r`1 \le x < 2`}</M>, and 1 from 2 on. Which are true?</>,
    options: opts(<M>{r`P(X = 0) = 0.3`}</M>, <M>{r`P(X = 1) = 0.2`}</M>, <M>{r`P(X < 1) = 0.5`}</M>, <M>{r`P(1 < X < 2) = 0.5`}</M>),
    verify: "A, B, D",
    solution: (
      <>
        <p>A jump is the probability of that single point: 0.3 at 0, and <M>{r`0.5 - 0.3 = 0.2`}</M> at 1. From 1 to 2, <M>F</M> climbs smoothly by 0.5.</p>
        <p><strong>C</strong> includes the jump at 1. Below 1 there&rsquo;s only 0.3.</p>
        <p><strong>Check:</strong> <M>{r`0.3 + 0.2 + 0.5 = 1`}</M>.</p>
      </>
    ),
  },
  {
    id: "mp-16", band: 2, from: mf("lln-and-clt", "The law of large numbers and the CLT"),
    statement: <>A box weighs 10 kg on average, with a standard deviation of 2 kg. A lift takes 64 of them. What is the probability, to four decimal places, that together they weigh more than 660 kg? Use the normal approximation.</>,
    answer: r`0.1056`, verify: "0.1056",
    solution: (
      <>
        <p>The total has mean 640 and standard deviation <M>{r`2\sqrt{64} = 16`}</M>:</p>
        <MathBlock>{r`P\left(Z > \frac{660 - 640}{16}\right) = P(Z > 1.25) = 0.1056.`}</MathBlock>
        <p><strong>Check:</strong> the standard deviation of a sum grows with <M>{r`\sqrt n`}</M>. With <M>{r`2 \cdot 64`}</M> you&rsquo;d get almost one half.</p>
      </>
    ),
  },
  {
    id: "mp-17", band: 2, from: si("what-95-means", "What 95% means"),
    statement: <>From 100 values you compute a 95% interval for the mean, with known <M>{r`\sigma`}</M>: from 49.02 to 50.98. What is <M>{r`\sigma`}</M>? How many values do you need for an interval half as wide? Use 1.96.</>,
    answer: r`5,\ \ 400`, verify: "5, 400",
    solution: (
      <>
        <p>Half the width is 0.98, and it equals <M>{r`1.96\tfrac{\sigma}{10}`}</M>. So <M>{r`\sigma = 5`}</M>.</p>
        <p>The width shrinks like <M>{r`\tfrac1{\sqrt n}`}</M>. Half as wide takes four times as many.</p>
        <p><strong>Check:</strong> <M>{r`1.96 \times \tfrac5{20} = 0.49`}</M>.</p>
      </>
    ),
  },
  {
    id: "mp-18", band: 1, from: mf("shares-and-overlaps", "Shares, subsets and overlaps"),
    statement: <>A number from 1 to 1000 is drawn at random. What is the probability that it&rsquo;s divisible by 4 or by 6, but not by both?</>,
    answer: r`\tfrac14`, verify: "1/4",
    solution: (
      <>
        <p>By 4: 250. By 6: 166. By both means by 12: 83. Exactly one: <M>{r`250 + 166 - 2 \cdot 83 = 250`}</M>.</p>
        <p><strong>Check:</strong> the overlap goes away twice, because it&rsquo;s in both counts and wanted in neither. And both means 12, not 24.</p>
      </>
    ),
  },
  {
    id: "mp-19", band: 2, from: mf("joint-distributions", "Two variables at once"),
    statement: <><M>X</M> and <M>Y</M> are independent and uniform on 0 to 1. Find <M>{r`P(Y > 2X)`}</M> and <M>{r`E[X \mid Y > 2X]`}</M>.</>,
    answer: r`\tfrac14,\ \ \tfrac16`, verify: "1/4, 1/6",
    solution: (
      <>
        <p>In the unit square, <M>{r`Y > 2X`}</M> is the triangle with corners <M>{r`(0, 0), (0, 1), (\tfrac12, 1)`}</M>. Its area is <M>{r`\tfrac14`}</M>.</p>
        <p>Inside it the point is uniform, so the mean is the balance point of the triangle, a third of the way: <M>{r`\tfrac{0 + 0 + 1/2}3 = \tfrac16`}</M>.</p>
        <p><strong>Check:</strong> <M>{r`4\int_0^{1/2}x(1 - 2x)dx = 4\left(\tfrac18 - \tfrac1{12}\right) = \tfrac16`}</M>.</p>
      </>
    ),
  },
  {
    id: "mp-20", band: 2, from: si("t-tests", "t-tests"), many: true,
    statement: <>25 values have mean 53.2 and sample standard deviation 8. You test whether the true mean is 50. The critical values for 5% are 2.064 (two-sided) and 1.711 (one-sided). Which are true?</>,
    options: opts(<>The test statistic is 2.</>, <>It has 24 degrees of freedom.</>, <>The two-sided test rejects at 5%.</>, <>The one-sided test for a larger mean rejects at 5%.</>),
    verify: "A, B, D",
    solution: (
      <>
        <MathBlock>{r`t = \frac{53.2 - 50}{8/\sqrt{25}} = \frac{3.2}{1.6} = 2.`}</MathBlock>
        <p>2 is more than 1.711 and less than 2.064. So D holds and <strong>C</strong> doesn&rsquo;t.</p>
        <p><strong>Check:</strong> that&rsquo;s why you choose the side <em>before</em> you look at the data.</p>
      </>
    ),
  },
  {
    id: "mp-21", band: 2, from: mf("binomial", "Uniform, Bernoulli and binomial"),
    statement: <>A test has 10 questions with 4 options each. A right answer gives 3 points and a wrong one takes 1 away. You guess everything. What are the mean and the variance of your score?</>,
    answer: r`0,\ \ 30`, verify: "0, 30",
    solution: (
      <>
        <p>With <M>X</M> right answers the score is <M>{r`3X - (10 - X) = 4X - 10`}</M>, and <M>X</M> is binomial with <M>{r`n = 10`}</M> and <M>{r`p = \tfrac14`}</M>:</p>
        <MathBlock>{r`4 \cdot 2.5 - 10 = 0, \qquad 16 \cdot 10 \cdot \tfrac14 \cdot \tfrac34 = 30.`}</MathBlock>
        <p><strong>Check:</strong> the −10 moves the mean and leaves the variance alone.</p>
      </>
    ),
  },
  {
    id: "mp-22", band: 2, from: si("the-chi-squared-distribution", "The chi-squared distribution"),
    statement: <><M>{r`Z_1, \dots, Z_4`}</M> are independent and standard normal. Find the mean and the variance of <M>{r`Z_1^2 + Z_2^2 + Z_3^2 + Z_4^2`}</M>, and the mean of <M>{r`(Z_1 + Z_2)^2`}</M>.</>,
    answer: r`4,\ \ 8,\ \ 2`, verify: "4, 8, 2",
    solution: (
      <>
        <p>The sum is chi-squared with 4 degrees of freedom: mean 4 and variance <M>{r`2 \cdot 4 = 8`}</M>.</p>
        <p><M>{r`Z_1 + Z_2`}</M> has mean 0 and variance 2, so its square has mean 2.</p>
        <p><strong>Check:</strong> <M>{r`E[Z_1^2 + Z_2^2 + 2Z_1Z_2] = 1 + 1 + 0`}</M>.</p>
      </>
    ),
  },
  {
    id: "mp-23", band: 3, from: mf("independence", "Independence, covariance and correlation"),
    statement: <>A bag holds 5 red and 5 blue balls. You draw 4 without putting any back. Find the mean and the variance of the number of red ones.</>,
    hints: [<span key="1">Write the number as a sum of four yes-or-no variables. Are they independent?</span>, <span key="2">If you drew all 10, the number would be fixed. What does that say about the covariances?</span>],
    answer: r`2,\ \ \tfrac23`, verify: "2, 2/3",
    technique: "indicators, and a total whose variance is 0",
    solution: (
      <>
        <p>Each draw is red with probability <M>{r`\tfrac12`}</M>, so the mean is 2. Each indicator has variance <M>{r`\tfrac14`}</M>.</p>
        <p>With all 10 drawn, the count is always 5: <M>{r`0 = 10 \cdot \tfrac14 + 90c`}</M>, so each pair has covariance <M>{r`c = -\tfrac1{36}`}</M>. For 4 draws:</p>
        <MathBlock>{r`4 \cdot \tfrac14 + 12 \cdot \left(-\tfrac1{36}\right) = 1 - \tfrac13 = \tfrac23.`}</MathBlock>
        <p><strong>Check:</strong> putting the balls back would give 1. Without that, each red one makes the next less likely, and the count varies less.</p>
      </>
    ),
  },
  {
    id: "mp-24", band: 2, from: si("power-and-sample-size", "Power and sample size"),
    statement: <>You test <M>{r`\mu = 100`}</M> against <M>{r`\mu > 100`}</M> with <M>{r`\sigma = 12`}</M> and 36 values, and reject when the sample mean is above 103.29. If the true mean is 105, what is the probability that you
      reject, to two decimal places?</>,
    answer: r`0.80`, verify: "0.80",
    solution: (
      <>
        <p>The sample mean has standard deviation <M>{r`\tfrac{12}6 = 2`}</M>:</p>
        <MathBlock>{r`P\left(Z > \frac{103.29 - 105}2\right) = P(Z > -0.855) = 0.80.`}</MathBlock>
        <p><strong>Check:</strong> that&rsquo;s the power. The error of the second kind has probability 0.20. And under <M>{r`\mu = 100`}</M> you reject with <M>{r`P(Z > 1.645) = 0.05`}</M>.</p>
      </>
    ),
  },
  {
    id: "mp-25", band: 3, from: mf("uniform-and-exponential", "Uniform and exponential"),
    statement: <>Four numbers are drawn independently and uniformly from 0 to 1. What is the probability that the largest is above 0.9? What is the expected value of the largest?</>,
    hints: [<span key="1">&ldquo;The largest is below <M>x</M>&rdquo; says something simple about all four.</span>, <span key="2">Its CDF is <M>{r`x^4`}</M>.</span>],
    answer: r`0.3439,\ \ 0.8`, verify: "0.3439, 0.8",
    technique: "for a maximum, start from the CDF",
    solution: (
      <>
        <MathBlock>{r`1 - 0.9^4 = 0.3439, \qquad \int_0^1x \cdot 4x^3dx = \frac45.`}</MathBlock>
        <p><strong>Check:</strong> four random points cut the line from 0 to 1 into five pieces that are equally long on average. So the largest sits at <M>{r`\tfrac45`}</M>.</p>
      </>
    ),
  },
];
