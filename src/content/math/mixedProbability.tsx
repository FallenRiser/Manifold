import { Solve } from "@/components/Solve";
import { M } from "@/components/Math";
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
      <Solve
        idea={<>From the three given numbers you can fill in the whole picture. The union formula gives the overlap. Then compare the overlap with the product to see whether the events are independent, and read off the rest.</>}
        steps={[
          { do: <>The union formula gives the overlap: add both, and take the union away.</>, math: r`P(A \cap B) = 0.5 + 0.6 - 0.8 = 0.3` },
          { do: <>Now multiply the two chances, to compare.</>, math: r`P(A) \cdot P(B) = 0.5 \cdot 0.6 = 0.3` },
        ]}
        choices={[
          <>The overlap is 0.3, and the product is also <M>{r`0.5 \cdot 0.6 = 0.3`}</M>. If these two agree, the events are independent.</>,
          <>“Can’t both happen” would mean that the overlap is 0. It’s 0.3, so they can both happen.</>,
          <>“Exactly one” means at least one, but not both. So take the overlap away from the union: <M>{r`0.8 - 0.3 = 0.5`}</M>.</>,
          <>The two are independent. So knowing that <M>{r`A`}</M> didn’t happen says nothing about <M>{r`B`}</M>, and its probability stays 0.6.</>,
        ]}
        right="A, C, D"
        check={<>D directly: <M>{r`B`}</M> without <M>{r`A`}</M> is <M>{r`0.6 - 0.3 = 0.3`}</M>, and “not <M>{r`A`}</M>” is 0.5. <M>{r`\tfrac{0.3}{0.5} = 0.6`}</M>. And the parts: only <M>{r`A`}</M> 0.2, only <M>{r`B`}</M> 0.3, both 0.3, neither 0.2. Together 1.</>}
      />
    ),
  },
  {
    id: "mp-2", band: 2, from: mf("poisson", "Poisson"),
    statement: <>Calls arrive as a Poisson process with 3 per hour. In the last two hours there were exactly 4. What is the probability that all of them came in the first of the two hours?</>,
    answer: r`\tfrac1{16}`, verify: "1/16",
    solution: (
      <Solve
        idea={<>If you already know how many calls there were, the rate doesn’t matter any more. Each call is equally likely to be anywhere in the two hours, independently of the others. So it’s like flipping a coin for every call: first hour or second hour?</>}
        steps={[
          { do: <>One call is in the first hour with chance <M>{r`\tfrac12`}</M>.</> },
          { do: <>All four must be in the first hour, and they’re independent. So multiply.</>, math: r`\left(\frac12\right)^4 = \frac{1}{16}` },
        ]}
        check={<>The long way: 4 calls in the first hour and none in the second, divided by 4 calls in two hours. <M>{r`\tfrac{e^{-3}\frac{3^4}{4!} \cdot e^{-3}}{e^{-6}\frac{6^4}{4!}} = \left(\tfrac36\right)^4 = \tfrac{1}{16}`}</M>. The rate has cancelled.</>}
      />
    ),
  },
  {
    id: "mp-3", band: 1, from: mf("random-variables", "Random variables and their mass function"),
    statement: <><M>X</M> takes the values 1, 2, 3 and 4, with probabilities proportional to the values. Find <M>{r`E[X]`}</M> and the probability that <M>X</M> is even.</>,
    answer: r`3,\ \ \tfrac35`, verify: "3, 3/5",
    solution: (
      <Solve
        idea={<>“Proportional to the values” means: the chances are <M>{r`1k, 2k, 3k, 4k`}</M> with the same <M>{r`k`}</M>. They must add up to 1, and that fixes <M>{r`k`}</M>. Then it’s an ordinary mean.</>}
        steps={[
          { do: <>The chances are <M>{r`k`}</M>, <M>{r`2k`}</M>, <M>{r`3k`}</M> and <M>{r`4k`}</M>, and together they make 1. So <M>{r`k = \frac{1}{10}`}</M>.</>, math: r`1 + 2 + 3 + 4 = 10 \quad\Rightarrow\quad \frac{1}{10}, \frac{2}{10}, \frac{3}{10}, \frac{4}{10}` },
          { do: <>The mean: each value times its chance.</>, math: r`\frac{1 \cdot 1 + 2 \cdot 2 + 3 \cdot 3 + 4 \cdot 4}{10} = \frac{30}{10} = 3` },
          { do: <>Even means 2 or 4. Add their chances.</>, math: r`\frac{2 + 4}{10} = \frac35` },
        ]}
        check={<>Larger values are more likely here, so the mean must be above the middle, 2.5. It’s 3.</>}
      />
    ),
  },
  {
    id: "mp-4", band: 2, from: mf("independence", "Independence, covariance and correlation"),
    statement: <><M>{r`\operatorname{Var}(X) = 4`}</M>, <M>{r`\operatorname{Var}(Y) = 9`}</M>, and their correlation is −0.5. Find <M>{r`\operatorname{Var}(2X - Y)`}</M> and the correlation between <M>{r`2X + 1`}</M> and{" "}
      <M>{r`-Y`}</M>.</>,
    answer: r`37,\ \ 0.5`, verify: "37, 0.5",
    solution: (
      <Solve
        idea={<>First turn the correlation into a covariance: multiply by both standard deviations. Then use <M>{r`\operatorname{Var}(aX + bY) = a^2\operatorname{Var}X + b^2\operatorname{Var}Y + 2ab\operatorname{Cov}`}</M>. For the correlation of stretched variables, only the signs of the factors matter.</>}
        steps={[
          { do: <>The covariance is the correlation times both standard deviations.</>, math: r`-0.5 \cdot 2 \cdot 3 = -3` },
          { do: <>The variance of <M>{r`2X - Y`}</M>, with <M>{r`a = 2`}</M> and <M>{r`b = -1`}</M>.</>, math: r`4 \cdot 4 + 1 \cdot 9 + 2 \cdot 2 \cdot (-1) \cdot (-3) = 16 + 9 + 12 = 37` },
          { do: <><M>{r`2X + 1`}</M> has a positive factor, <M>{r`-Y`}</M> a negative one. One minus sign turns the correlation.</>, math: r`-(-0.5) = 0.5` },
        ]}
        check={<>Without a correlation the variance would be 25. <M>{r`X`}</M> and <M>{r`Y`}</M> pull in opposite directions, so their difference swings more: 37 is larger. The <M>{r`+1`}</M> has no influence anywhere.</>}
      />
    ),
  },
  {
    id: "mp-5", band: 2, from: mf("densities", "Density: probability as area"),
    statement: <><M>X</M> has the density <M>{r`k(1 - x^2)`}</M> on −1 to 1. Find <M>k</M> and <M>{r`P(X > \tfrac12)`}</M>.</>,
    answer: r`\tfrac34,\ \ \tfrac5{32}`, verify: "3/4, 5/32",
    solution: (
      <Solve
        idea={<>The density must have the area 1, and that gives <M>{r`k`}</M>. Then the probability is the area from <M>{r`\tfrac12`}</M> to 1.</>}
        steps={[
          { do: <>The area without <M>{r`k`}</M>. The function is even, so double the right half.</>, math: r`2\int_0^1 (1 - x^2)\,dx = 2\left(1 - \frac13\right) = \frac43 \quad\Rightarrow\quad k = \frac34` },
          { do: <>From <M>{r`\tfrac12`}</M> to 1. Put the ends into <M>{r`x - \tfrac{x^3}{3}`}</M>.</>, math: r`\left(1 - \frac13\right) - \left(\frac12 - \frac{1}{24}\right) = \frac23 - \frac{11}{24} = \frac{5}{24}` },
          { do: <>The <M>{r`k`}</M> was <M>{r`\frac34`}</M>. Multiply by it.</>, math: r`\frac34 \cdot \frac{5}{24} = \frac{5}{32}` },
        ]}
        check={<>A flat density on <M>{r`-1`}</M> to 1 would give <M>{r`\tfrac14 = \tfrac{8}{32}`}</M> for this stretch. Ours is low near the ends, so less is right.</>}
      />
    ),
  },
  {
    id: "mp-6", band: 2, from: si("the-standard-normal", "The standard normal"),
    statement: <><M>X</M> and <M>Y</M> are independent and normal. <M>X</M> has mean 10 and variance 4, <M>Y</M> has mean 6 and variance 12. What is <M>{r`P(X < Y)`}</M>, to four decimal places?</>,
    answer: r`0.1587`, verify: "0.1587",
    solution: (
      <Solve
        idea={<>“<M>{r`X < Y`}</M>” is a question about <strong>two</strong> variables. Turn it into one: <M>{r`X - Y < 0`}</M>. The difference of independent normals is normal, its mean is the difference of the means, and the variances <strong>add</strong>.</>}
        steps={[
          { do: <>Mean and variance of <M>{r`X - Y`}</M>.</>, math: r`10 - 6 = 4, \qquad 4 + 12 = 16` },
          { do: <>The standard deviation is 4. How far is 0 from the mean?</>, math: r`z = \frac{0 - 4}{4} = -1` },
          { do: <>Look up the area on the left of <M>{r`-1`}</M>.</>, math: r`\Phi(-1) \approx 0.1587` },
        ]}
        check={<>The trap is to subtract the variances: <M>{r`12 - 4 = 8`}</M>. But taking a difference doesn’t remove uncertainty, it adds up. On average <M>{r`X`}</M> is 4 ahead, so <M>{r`X < Y`}</M> should be unlikely, and 16% fits.</>}
      />
    ),
  },
  {
    id: "mp-7", band: 3, from: mf("expectation-and-variance", "Expectation and first-step thinking"),
    statement: <>A frog starts on stone 0. Each jump takes it one or two stones ahead, with probability <M>{r`\tfrac12`}</M> each. What is the probability that it ever lands on stone 5?</>,
    hints: [<span key="1">What can the last jump onto stone 5 look like?</span>, <span key="2">Let <M>{r`p_n`}</M> be the probability of landing on stone <M>n</M>, and link it to the two stones before.</span>],
    answer: r`\tfrac{21}{32}`, verify: "21/32",
    technique: "condition on the last step",
    solution: (
      <Solve
        idea={<>Look at the <strong>last</strong> jump. To land on stone 5, the frog comes from stone 4 with a short jump, or from stone 3 with a long one. So each chance is the average of the two before it. Start small and climb.</>}
        steps={[
          { do: <>The frog starts on stone 0. It reaches stone 1 only with a short jump.</>, math: r`p_0 = 1, \qquad p_1 = \frac12` },
          { do: <>Each further value is the average of the two before.</>, math: r`p_2 = \frac12\left(\frac12 + 1\right) = \frac34, \qquad p_3 = \frac12\left(\frac34 + \frac12\right) = \frac58` },
          { do: <>Go on in the same way to stone 5.</>, math: r`p_4 = \frac12\left(\frac58 + \frac34\right) = \frac{11}{16}, \qquad p_5 = \frac12\left(\frac{11}{16} + \frac58\right) = \frac{21}{32}` },
        ]}
        check={<>The values swing and settle at <M>{r`\tfrac23`}</M>. That makes sense: a jump is 1.5 stones on average, so the frog touches two stones out of three. <M>{r`\tfrac{21}{32} = 0.656`}</M> is close.</>}
      />
    ),
  },
  {
    id: "mp-8", band: 1, from: si("chi-squared-tests", "Chi-squared tests"),
    statement: <>A die is rolled 60 times. The faces 1 to 6 come up 8, 12, 9, 11, 14 and 6 times. You test whether it&rsquo;s fair. What is the test statistic, and how many degrees of freedom does it have?</>,
    answer: r`4.2,\ \ 5`, verify: "4.2, 5",
    solution: (
      <Solve
        idea={<>The chi-squared test compares what you <strong>counted</strong> with what you’d <strong>expect</strong>. For each face take the difference, square it, and divide by the expected number. Add them all. The degrees of freedom are one fewer than the number of faces, because the counts must add up to 60.</>}
        steps={[
          { do: <>A fair die: <M>{r`60 : 6 = 10`}</M> of each. The differences are</>, math: r`-2, \quad 2, \quad -1, \quad 1, \quad 4, \quad -4` },
          { do: <>Square, divide by 10, and add.</>, math: r`\frac{4 + 4 + 1 + 1 + 16 + 16}{10} = \frac{42}{10} = 4.2` },
          { do: <>Six numbers, but the last follows from the total. So one is lost.</>, math: r`6 - 1 = 5` },
        ]}
        check={<>The differences add up to 0, as they must. For a fair die the statistic is about 5 on average (as many as the degrees of freedom). So 4.2 is nothing unusual, and you wouldn’t doubt the die.</>}
      />
    ),
  },
  {
    id: "mp-9", band: 2, from: mf("bayes", "Bayes' rule: from effect to cause"),
    statement: <>20% of your mail is spam. A filter flags 90% of the spam and 5% of the rest. A second filter works just as well, and given the kind of mail, it&rsquo;s independent of the first. Both flag a mail. What is the
      probability that it&rsquo;s spam, to four decimal places?</>,
    answer: r`0.9878`, verify: "0.9878",
    solution: (
      <Solve
        idea={<>Bayes’ rule with two pieces of evidence. Given the kind of mail, the two filters are independent, so their chances multiply. Work out “spam and both flag” and “not spam and both flag”, and take the share.</>}
        steps={[
          { do: <>Spam, and both filters flag it.</>, math: r`0.2 \cdot 0.9 \cdot 0.9 = 0.162` },
          { do: <>Not spam, and both flag it all the same.</>, math: r`0.8 \cdot 0.05 \cdot 0.05 = 0.002` },
          { do: <>Divide the spam part by the whole.</>, math: r`\frac{0.162}{0.162 + 0.002} = \frac{0.162}{0.164} \approx 0.9878` },
        ]}
        check={<>In odds: at the start 1 to 4. Each flag is <M>{r`\tfrac{0.9}{0.05} = 18`}</M> times as likely for spam. <M>{r`\tfrac14 \cdot 18 \cdot 18 = 81`}</M>. Odds of 81 to 1 are <M>{r`\tfrac{81}{82} = 0.9878`}</M>. One flag alone gives only 4.5 to 1, about 82%.</>}
      />
    ),
  },
  {
    id: "mp-10", band: 1, from: si("describing-a-sample", "Describing a sample"),
    statement: <>Ten values have mean 6 and variance 4, where the variance divides by the number of values. You add an eleventh value, 17. What are the new mean and the new variance?</>,
    answer: r`7,\ \ \tfrac{150}{11}`, verify: "7, 150/11",
    solution: (
      <Solve
        idea={<>Mean and variance hide two totals: the sum of the values and the sum of their squares. Get these back, add the new value to each, and work out the new mean and variance. (Here the variance divides by the number of values.)</>}
        steps={[
          { do: <>The old sum, and the new one.</>, math: r`10 \cdot 6 = 60, \qquad 60 + 17 = 77` },
          { do: <>Divide the new sum by 11.</>, math: r`\frac{77}{11} = 7` },
          { do: <>The old sum of squares: average square is variance plus mean squared.</>, math: r`10 \cdot (4 + 36) = 400, \qquad 400 + 17^2 = 689` },
          { do: <>The variance is the average square minus the squared mean.</>, math: r`\frac{689}{11} - 7^2 = \frac{689 - 539}{11} = \frac{150}{11} \approx 13.6` },
        ]}
        check={<>One value far away has moved the mean by only 1, but it has more than tripled the variance, because its distance counts squared: it adds about <M>{r`\tfrac{10^2}{11} \approx 9`}</M>.</>}
      />
    ),
  },
  {
    id: "mp-11", band: 2, from: mf("uniform-and-exponential", "Uniform and exponential"),
    statement: <>Two servers fail independently, with exponential lifetimes that have means of 10 and 15 days. What is the expected time until the first failure, in days? What is the probability that the server with mean 10 fails
      first?</>,
    answer: r`6,\ \ \tfrac35`, verify: "6, 3/5",
    solution: (
      <Solve
        idea={<>The first failure is the smaller of two exponential times. It’s exponential again, and the <strong>rates</strong> add (not the means). Which server fails first is decided in proportion to the rates.</>}
        steps={[
          { do: <>The rates are one over the means.</>, math: r`\frac{1}{10} + \frac{1}{15} = \frac{3 + 2}{30} = \frac16` },
          { do: <>The mean of the first failure.</>, math: r`\frac{1}{1/6} = 6` },
          { do: <>The share of the first server in the joint rate.</>, math: r`\frac{1}{10} : \frac16 = \frac{6}{10} = \frac35` },
        ]}
        check={<>6 days is less than 10 and less than 15, as it must be: the first of two can’t take longer than either. And the server with the shorter life is more likely to fail first.</>}
      />
    ),
  },
  {
    id: "mp-12", band: 2, from: si("estimators-and-bias", "Estimators and bias"), many: true,
    statement: <><M>{r`X_1, \dots, X_n`}</M> are independent, with the same mean <M>{r`\mu`}</M> and variance <M>{r`\sigma^2 > 0`}</M>. <M>{r`S^2`}</M> is the sample variance with <M>{r`n - 1`}</M> below. Which are unbiased estimators
      of <M>{r`\mu^2`}</M>?</>,
    options: opts(<M>{r`\bar X^2`}</M>, <M>{r`X_1X_2`}</M>, <M>{r`\bar X^2 - \tfrac{S^2}n`}</M>, <M>{r`\tfrac1n\sum X_i^2`}</M>),
    verify: "B, C",
    solution: (
      <Solve
        idea={<>An estimator is <strong>unbiased</strong> if its average is exactly what it should be, here <M>{r`\mu^2`}</M>. The tool: <M>{r`E[Y^2] = \operatorname{Var}(Y) + E[Y]^2`}</M>. So the average of a square is always too large by the variance.</>}
        choices={[
          <><M>{r`\bar X`}</M> has the mean <M>{r`\mu`}</M> and the variance <M>{r`\tfrac{\sigma^2}{n}`}</M>. So <M>{r`E[\bar X^2] = \mu^2 + \tfrac{\sigma^2}{n}`}</M>. Too large.</>,
          <><M>{r`X_1`}</M> and <M>{r`X_2`}</M> are independent, so <M>{r`E[X_1X_2] = \mu \cdot \mu`}</M>.</>,
          <>It takes away exactly the excess of A, since <M>{r`E[S^2] = \sigma^2`}</M>.</>,
          <>The mean of a square is <M>{r`E[X_i^2] = \mu^2 + \sigma^2`}</M>. So on average this is too large by the whole <M>{r`\sigma^2`}</M>, even more than in A.</>,
        ]}
        right="B, C"
        check={<>Take <M>{r`\mu = 0`}</M>: then <M>{r`\mu^2 = 0`}</M>. A and D are never negative and usually positive, so their averages are above 0. B can be positive or negative and averages 0. By the way, unbiased doesn’t mean good: B ignores all data except two values.</>}
      />
    ),
  },
  {
    id: "mp-13", band: 1, from: mf("counting", "Counting: orders and choices"),
    statement: <>Six people sit down in a row at random, and Ana and Ben are among them. What is the probability that exactly two people sit between Ana and Ben?</>,
    answer: r`\tfrac15`, verify: "1/5",
    solution: (
      <Solve
        idea={<>Only the two seats of Ana and Ben matter, not who sits elsewhere. Every pair of seats is equally likely for them. So count pairs of seats: all of them, and those that are three apart.</>}
        steps={[
          { do: <>Count all pairs of seats for the two of them.</>, math: r`\binom62 = 15` },
          { do: <>Two people in between means that the seats differ by 3: 1 and 4, 2 and 5, 3 and 6.</>, math: r`3` },
          { do: <>Divide the fitting pairs by all pairs.</>, math: r`\frac{3}{15} = \frac15` },
        ]}
        check={<>For 0, 1, 2, 3, 4 people in between there are 5, 4, 3, 2 and 1 pairs. Together 15. So sitting next to each other is the most likely, with <M>{r`\tfrac13`}</M>.</>}
      />
    ),
  },
  {
    id: "mp-14", band: 2, from: mf("conditional-expectation", "Conditional expectation and variance"),
    statement: <>The number of customers in a day is Poisson with mean 10. Independently of that and of each other, each spends 20 on average, with a standard deviation of 5. Find the mean and the variance of the day&rsquo;s
      total.</>,
    answer: r`200,\ \ 4250`, verify: "200, 4250",
    solution: (
      <Solve
        idea={<>The total is a sum with a random number of terms. Given <M>{r`N`}</M> customers, it has the mean <M>{r`20N`}</M> and the variance <M>{r`25N`}</M>. The variance of the total has two parts: the average of the inner variance, and the variance of the inner mean.</>}
        steps={[
          { do: <>The mean of the total: mean number of customers times mean spending.</>, math: r`20 \cdot 10 = 200` },
          { do: <>First part: the average of <M>{r`25N`}</M>.</>, math: r`25 \cdot 10 = 250` },
          { do: <>Second part: the variance of <M>{r`20N`}</M>. A Poisson count has the variance 10.</>, math: r`20^2 \cdot 10 = 4000` },
          { do: <>Add both parts.</>, math: r`250 + 4000 = 4250` },
        ]}
        check={<>Most of the uncertainty comes from <strong>how many</strong> customers come, not from what each of them spends. If exactly 10 came every day, the variance would be only 250.</>}
      />
    ),
  },
  {
    id: "mp-15", band: 2, from: si("the-cdf", "The CDF"), many: true,
    statement: <><M>{r`F(x)`}</M> is 0 for <M>{r`x < 0`}</M>, 0.3 for <M>{r`0 \le x < 1`}</M>, <M>{r`\tfrac x2`}</M> for <M>{r`1 \le x < 2`}</M>, and 1 from 2 on. Which are true?</>,
    options: opts(<M>{r`P(X = 0) = 0.3`}</M>, <M>{r`P(X = 1) = 0.2`}</M>, <M>{r`P(X < 1) = 0.5`}</M>, <M>{r`P(1 < X < 2) = 0.5`}</M>),
    verify: "A, B, D",
    solution: (
      <Solve
        idea={<>This CDF is a mix: it jumps in some places and climbs smoothly in others. A <strong>jump</strong> at a point is the probability of exactly that value. A smooth climb is probability spread over a stretch. And <M>{r`P(X < 1)`}</M> is the height just <strong>before</strong> 1.</>}
        choices={[
          <>A CDF jumps at a value by exactly the chance of that value. Just left of 0 it’s 0, and at 0 it’s 0.3. So <M>{r`P(X = 0) = 0.3`}</M>.</>,
          <>Just before 1 it’s 0.3, at 1 it’s <M>{r`\tfrac12`}</M>. The jump is 0.2.</>,
          <>Just before 1 it’s 0.3. The value 0.5 is <M>{r`P(X \le 1)`}</M>, with the jump included.</>,
          <>Between 1 and 2 the CDF climbs from 0.5 to 1 without a jump inside. So the chance is <M>{r`1 - 0.5 = 0.5`}</M>.</>,
        ]}
        right="A, B, D"
        check={<>Add all pieces: <M>{r`0.3 + 0.2 + 0.5 = 1`}</M>. Is there a jump at 2? Just before 2 it’s <M>{r`\tfrac22 = 1`}</M>, and at 2 it’s 1. No.</>}
      />
    ),
  },
  {
    id: "mp-16", band: 2, from: mf("lln-and-clt", "The law of large numbers and the CLT"),
    statement: <>A box weighs 10 kg on average, with a standard deviation of 2 kg. A lift takes 64 of them. What is the probability, to four decimal places, that together they weigh more than 660 kg? Use the normal approximation.</>,
    answer: r`0.1056`, verify: "0.1056",
    solution: (
      <Solve
        idea={<>The total weight of 64 boxes is nearly normal. Means add 64 times. For the standard deviation the factor is only <M>{r`\sqrt{64} = 8`}</M>, because heavy and light boxes partly cancel.</>}
        steps={[
          { do: <>Mean and standard deviation of the total.</>, math: r`64 \cdot 10 = 640, \qquad 2 \cdot 8 = 16` },
          { do: <>See how many standard deviations 660 lies above the mean.</>, math: r`z = \frac{660 - 640}{16} = 1.25` },
          { do: <>“More than 660” is the area on the right.</>, math: r`1 - \Phi(1.25) \approx 0.1056` },
        ]}
        check={<>The common mistake is <M>{r`2 \cdot 64 = 128`}</M> for the standard deviation. Then <M>{r`z`}</M> would be 0.16, and you’d get 44%, almost a coin flip. With <M>{r`\sqrt n`}</M> it’s about 1 in 10.</>}
      />
    ),
  },
  {
    id: "mp-17", band: 2, from: si("what-95-means", "What 95% means"),
    statement: <>From 100 values you compute a 95% interval for the mean, with known <M>{r`\sigma`}</M>: from 49.02 to 50.98. What is <M>{r`\sigma`}</M>? How many values do you need for an interval half as wide? Use 1.96.</>,
    answer: r`5,\ \ 400`, verify: "5, 400",
    solution: (
      <Solve
        idea={<>A 95% interval for a mean reaches <M>{r`1.96 \cdot \tfrac{\sigma}{\sqrt n}`}</M> to each side. So half of the width tells you <M>{r`\sigma`}</M>. And the width shrinks like <M>{r`\tfrac{1}{\sqrt n}`}</M>: half as wide needs four times as many values.</>}
        steps={[
          { do: <>The half-width is half the distance between the two ends.</>, math: r`\frac{50.98 - 49.02}{2} = 0.98` },
          { do: <>Solve for <M>{r`\sigma`}</M>. <M>{r`\sqrt{100} = 10`}</M>.</>, math: r`1.96 \cdot \frac{\sigma}{10} = 0.98 \quad\Rightarrow\quad \sigma = \frac{9.8}{1.96} = 5` },
          { do: <>Half as wide needs four times as many values.</>, math: r`4 \cdot 100 = 400` },
        ]}
        check={<>With 400 values: <M>{r`1.96 \cdot \tfrac{5}{20} = 0.49`}</M>, half of 0.98.</>}
      />
    ),
  },
  {
    id: "mp-18", band: 1, from: mf("shares-and-overlaps", "Shares, subsets and overlaps"),
    statement: <>A number from 1 to 1000 is drawn at random. What is the probability that it&rsquo;s divisible by 4 or by 6, but not by both?</>,
    answer: r`\tfrac14`, verify: "1/4",
    solution: (
      <Solve
        idea={<>Count the multiples of 4, those of 6, and those of both. “Both” means divisible by the <strong>smallest common multiple</strong>, which is 12 and not 24. “One but not both” leaves the overlap out completely, so it’s subtracted twice.</>}
        steps={[
          { do: <>Multiples of 4, and of 6, up to 1000.</>, math: r`\lfloor 1000/4 \rfloor = 250, \qquad \lfloor 1000/6 \rfloor = 166` },
          { do: <>Numbers divisible by both 4 and 6 are the multiples of 12.</>, math: r`\lfloor 1000/12 \rfloor = 83` },
          { do: <>Those divisible by both were counted in both groups. Take them away twice.</>, math: r`250 + 166 - 2 \cdot 83 = 250` },
          { do: <>Divide by the 1,000 numbers.</>, math: r`\frac{250}{1000} = \frac14` },
        ]}
        check={<>Look at the numbers 1 to 12: divisible by 4 are 4, 8, 12, and by 6 are 6, 12. Exactly one: 4, 6, 8. That’s 3 of 12, so <M>{r`\tfrac14`}</M>. The pattern repeats every 12 numbers.</>}
      />
    ),
  },
  {
    id: "mp-19", band: 2, from: mf("joint-distributions", "Two variables at once"),
    statement: <><M>X</M> and <M>Y</M> are independent and uniform on 0 to 1. Find <M>{r`P(Y > 2X)`}</M> and <M>{r`E[X \mid Y > 2X]`}</M>.</>,
    answer: r`\tfrac14,\ \ \tfrac16`, verify: "1/4, 1/6",
    solution: (
      <Solve
        idea={<>Draw the unit square. <M>{r`Y > 2X`}</M> is the part above a steep line through the origin, a triangle. Even spread means: probability is area. And given that the point is in the triangle, it’s still spread evenly there, so its average position is the <strong>balance point</strong> of the triangle, the average of its corners.</>}
        steps={[
          { do: <>The corners of the triangle are <M>{r`(0, 0)`}</M>, <M>{r`(0, 1)`}</M> and <M>{r`\left(\tfrac12, 1\right)`}</M>. Its area:</>, math: r`\frac12 \cdot 1 \cdot \frac12 = \frac14` },
          { do: <>The average of the three <M>{r`x`}</M> values of the corners.</>, math: r`\frac{0 + 0 + \frac12}{3} = \frac16` },
        ]}
        check={<>With an integral: for a given <M>{r`x`}</M>, <M>{r`y`}</M> runs from <M>{r`2x`}</M> to 1. <M>{r`\int_0^{1/2}x(1 - 2x)\,dx = \tfrac18 - \tfrac{1}{12} = \tfrac{1}{24}`}</M>. Divide by the area: <M>{r`\tfrac{1}{24} : \tfrac14 = \tfrac16`}</M>.</>}
      />
    ),
  },
  {
    id: "mp-20", band: 2, from: si("t-tests", "t-tests"), many: true,
    statement: <>25 values have mean 53.2 and sample standard deviation 8. You test whether the true mean is 50. The critical values for 5% are 2.064 (two-sided) and 1.711 (one-sided). Which are true?</>,
    options: opts(<>The test statistic is 2.</>, <>It has 24 degrees of freedom.</>, <>The two-sided test rejects at 5%.</>, <>The one-sided test for a larger mean rejects at 5%.</>),
    verify: "A, B, D",
    solution: (
      <Solve
        idea={<>The <M>{r`t`}</M> statistic measures how far the sample mean is from the claimed value, in standard errors. Then compare with the critical value. A two-sided test asks for a larger distance, because it splits its 5% over both sides.</>}
        steps={[
          { do: <>The standard error is the sample standard deviation divided by the root of 25.</>, math: r`\frac{8}{\sqrt{25}} = 1.6` },
          { do: <>Divide the distance from the claim by the standard error.</>, math: r`t = \frac{53.2 - 50}{1.6} = 2` },
        ]}
        choices={[
          <>The mean is <M>{r`53.2 - 50 = 3.2`}</M> above the claim. The standard error is <M>{r`\frac{8}{\sqrt{25}} = 1.6`}</M>. So the statistic is <M>{r`\frac{3.2}{1.6} = 2`}</M>.</>,
          <>There are 25 values, and one of them is used up for estimating the mean. So <M>{r`25 - 1 = 24`}</M> degrees of freedom are left.</>,
          <>The statistic is 2, and the two-sided limit is 2.064. 2 is just below it, so this test doesn’t reject.</>,
          <>The statistic is 2, and the one-sided limit is 1.711. 2 is above it, so this test rejects.</>,
        ]}
        right="A, B, D"
        check={<>The same data, two verdicts. That’s why you have to choose the side <strong>before</strong> you see the data. If you choose afterwards, your 5% is really 10%.</>}
      />
    ),
  },
  {
    id: "mp-21", band: 2, from: mf("binomial", "Uniform, Bernoulli and binomial"),
    statement: <>A test has 10 questions with 4 options each. A right answer gives 3 points and a wrong one takes 1 away. You guess everything. What are the mean and the variance of your score?</>,
    answer: r`0,\ \ 30`, verify: "0, 30",
    solution: (
      <Solve
        idea={<>Write the score as a formula of one random number: <M>{r`X`}</M>, the number of right answers. <M>{r`X`}</M> is binomial. Then use the rules for stretching and shifting: the mean goes along with both, the variance only with the factor, squared.</>}
        steps={[
          { do: <><M>{r`X`}</M> right answers bring <M>{r`3X`}</M>, and the <M>{r`10 - X`}</M> wrong ones cost 1 each.</>, math: r`3X - (10 - X) = 4X - 10` },
          { do: <><M>{r`X`}</M> has the mean <M>{r`10 \cdot \tfrac14 = 2.5`}</M>.</>, math: r`4 \cdot 2.5 - 10 = 0` },
          { do: <>And the variance <M>{r`10 \cdot \tfrac14 \cdot \tfrac34 = \tfrac{15}{8}`}</M>.</>, math: r`4^2 \cdot \frac{15}{8} = 30` },
        ]}
        check={<>One question brings <M>{r`3 \cdot \tfrac14 - 1 \cdot \tfrac34 = 0`}</M> on average. So the marking is made in such a way that blind guessing gains nothing. But the standard deviation is <M>{r`\sqrt{30} \approx 5.5`}</M>: with luck you can still get a few points.</>}
      />
    ),
  },
  {
    id: "mp-22", band: 2, from: si("the-chi-squared-distribution", "The chi-squared distribution"),
    statement: <><M>{r`Z_1, \dots, Z_4`}</M> are independent and standard normal. Find the mean and the variance of <M>{r`Z_1^2 + Z_2^2 + Z_3^2 + Z_4^2`}</M>, and the mean of <M>{r`(Z_1 + Z_2)^2`}</M>.</>,
    answer: r`4,\ \ 8,\ \ 2`, verify: "4, 8, 2",
    solution: (
      <Solve
        idea={<>A sum of <M>{r`k`}</M> squared independent standard normals is called <strong>chi-squared</strong> with <M>{r`k`}</M> degrees of freedom. Its mean is <M>{r`k`}</M> and its variance <M>{r`2k`}</M>. For <M>{r`(Z_1 + Z_2)^2`}</M> don’t mix it up: first add, then square. The average of a square is variance plus mean squared.</>}
        steps={[
          { do: <>Each <M>{r`Z^2`}</M> has the mean 1 and the variance 2. Add four of them.</>, math: r`\text{mean } 4, \qquad \text{variance } 2 \cdot 4 = 8` },
          { do: <><M>{r`Z_1 + Z_2`}</M> has the mean 0 and the variance <M>{r`1 + 1 = 2`}</M>. So its square averages</>, math: r`2 + 0^2 = 2` },
        ]}
        check={<>Why is the mean of one <M>{r`Z^2`}</M> equal to 1? Because that’s the variance of <M>{r`Z`}</M>. So four of them have the mean 4. And multiply the last one out: <M>{r`E[Z_1^2 + 2Z_1Z_2 + Z_2^2] = 1 + 0 + 1 = 2`}</M>.</>}
      />
    ),
  },
  {
    id: "mp-23", band: 3, from: mf("independence", "Independence, covariance and correlation"),
    statement: <>A bag holds 5 red and 5 blue balls. You draw 4 without putting any back. Find the mean and the variance of the number of red ones.</>,
    hints: [<span key="1">Write the number as a sum of four yes-or-no variables. Are they independent?</span>, <span key="2">If you drew all 10, the number would be fixed. What does that say about the covariances?</span>],
    answer: r`2,\ \ \tfrac23`, verify: "2, 2/3",
    technique: "indicators, and a total whose variance is 0",
    solution: (
      <Solve
        idea={<>The mean doesn’t care whether you put balls back: every draw is red with chance <M>{r`\tfrac12`}</M>. The variance does. Drawing without putting back makes the draws slightly opposed: a red one leaves fewer reds. Find the covariance of a pair with the extreme case: if you draw <strong>all 10</strong>, the count is always 5.</>}
        steps={[
          { do: <>Each of the 4 draws is red with the chance one half. Means add up.</>, math: r`4 \cdot \frac12 = 2` },
          { do: <>One draw (1 for red) has the variance <M>{r`\tfrac14`}</M>. All ten: 10 variances and 90 covariances make 0.</>, math: r`10 \cdot \frac14 + 90c = 0 \quad\Rightarrow\quad c = -\frac{1}{36}` },
          { do: <>Four draws: 4 variances and <M>{r`4 \cdot 3 = 12`}</M> covariances.</>, math: r`4 \cdot \frac14 - 12 \cdot \frac{1}{36} = 1 - \frac13 = \frac23` },
        ]}
        check={<>With putting back it would be 1. The formula agrees: <M>{r`1 \cdot \tfrac{10 - 4}{10 - 1} = \tfrac23`}</M>. And without a formula: the counts 0 to 4 appear <M>{r`5, 50, 100, 50, 5`}</M> times out of 210, which gives <M>{r`\tfrac{5 \cdot 4 \cdot 2 + 50 \cdot 1 \cdot 2}{210} = \tfrac{140}{210} = \tfrac23`}</M>.</>}
      />
    ),
  },
  {
    id: "mp-24", band: 2, from: si("power-and-sample-size", "Power and sample size"),
    statement: <>You test <M>{r`\mu = 100`}</M> against <M>{r`\mu > 100`}</M> with <M>{r`\sigma = 12`}</M> and 36 values, and reject when the sample mean is above 103.29. If the true mean is 105, what is the probability that you
      reject, to two decimal places?</>,
    answer: r`0.80`, verify: "0.80",
    solution: (
      <Solve
        idea={<>The rule “reject above 103.29” was made for a true mean of 100. Now suppose that the truth is 105. How often does the sample mean end up above 103.29 <strong>then</strong>? That’s the <strong>power</strong> of the test. So use 105 as the centre.</>}
        steps={[
          { do: <>The standard deviation of the sample mean.</>, math: r`\frac{12}{\sqrt{36}} = 2` },
          { do: <>How far is the limit from the true mean?</>, math: r`z = \frac{103.29 - 105}{2} = -0.855` },
          { do: <>You reject above the limit. So take the area on the right.</>, math: r`1 - \Phi(-0.855) = \Phi(0.855) \approx 0.80` },
        ]}
        check={<>Under the claim <M>{r`\mu = 100`}</M> the limit is <M>{r`\tfrac{3.29}{2} = 1.645`}</M> standard errors up, so you reject wrongly in 5% of cases. If the truth is 105, you notice it in 80% of cases and miss it in 20%.</>}
      />
    ),
  },
  {
    id: "mp-25", band: 3, from: mf("uniform-and-exponential", "Uniform and exponential"),
    statement: <>Four numbers are drawn independently and uniformly from 0 to 1. What is the probability that the largest is above 0.9? What is the expected value of the largest?</>,
    hints: [<span key="1">&ldquo;The largest is below <M>x</M>&rdquo; says something simple about all four.</span>, <span key="2">Its CDF is <M>{r`x^4`}</M>.</span>],
    answer: r`0.3439,\ \ 0.8`, verify: "0.3439, 0.8",
    technique: "for a maximum, start from the CDF",
    solution: (
      <Solve
        idea={<>“The largest is above 0.9” is the opposite of “all four are at most 0.9”, and that’s easy, because independent chances multiply. The same trick gives the CDF of the largest, <M>{r`x^4`}</M>, and from it the average.</>}
        steps={[
          { do: <>The largest is at most 0.9 only if all four are.</>, math: r`0.9^4 = 0.6561` },
          { do: <>“The largest is above 0.9” is the opposite.</>, math: r`1 - 0.6561 = 0.3439` },
          { do: <>The CDF of the largest is <M>{r`x^4`}</M>, so its density is <M>{r`4x^3`}</M>. The mean:</>, math: r`\int_0^1 x \cdot 4x^3\,dx = \frac45` },
        ]}
        check={<>Four random points cut the line from 0 to 1 into five pieces that are equally long on average, <M>{r`\tfrac15`}</M> each. The largest point has four pieces on its left: <M>{r`\tfrac45`}</M>.</>}
      />
    ),
  },
];
