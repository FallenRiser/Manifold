import { Solve } from "@/components/Solve";
import { M } from "@/components/Math";
import { opts } from "@/components/opts";
import type { Problem } from "@/components/Practice";

// Practice set for math-foundations/independence. Recomputed in scripts/alg_cases/covar.py.
const r = String.raw;

export const COVARIANCE_PROBLEMS: Problem[] = [
  {
    id: "cv-a1", band: 1,
    statement: <><M>{r`E[X] = 2`}</M>, <M>{r`E[Y] = 5`}</M>, <M>{r`E[XY] = 13`}</M>, and the variances are 4 and 9. Find the covariance and the correlation.</>,
    answer: r`3,\ \ \tfrac12`, verify: "3, 1/2",
    solution: (
      <Solve
        idea={<>The <strong>covariance</strong> asks whether two variables are high together: it’s the average of the product minus the product of the averages. Its size depends on the units, so divide by both standard deviations. That’s the <strong>correlation</strong>, always between <M>{r`-1`}</M> and 1.</>}
        steps={[
          { do: <>The covariance is <M>{r`E[XY]`}</M> minus the product of the means.</>, math: r`13 - 2 \cdot 5 = 3` },
          { do: <>The standard deviations are the roots of the variances.</>, math: r`\sqrt 4 = 2, \qquad \sqrt 9 = 3` },
          { do: <>Divide the covariance by both standard deviations.</>, math: r`\rho = \frac{3}{2 \cdot 3} = \frac12` },
        ]}
        check={<>The covariance can never be larger than the product of the standard deviations, here 6. 3 is half of that, so the correlation is a half. A common slip is to divide by the <strong>variances</strong>: <M>{r`\tfrac{3}{36}`}</M> would be far too small.</>}
      />
    ),
  },
  {
    id: "cv-a2", band: 1,
    statement: <><M>{r`\operatorname{Var}(X) = 4`}</M>, <M>{r`\operatorname{Var}(Y) = 9`}</M> and <M>{r`\operatorname{Cov}(X, Y) = -2`}</M>. Find{" "}
      <M>{r`\operatorname{Var}(X + Y)`}</M> and <M>{r`\operatorname{Var}(X - Y)`}</M>.</>,
    answer: r`9,\ \ 17`, verify: "9, 17",
    solution: (
      <Solve
        idea={<>When you add two variables, the variances add, <strong>and</strong> there’s twice the covariance on top: <M>{r`\operatorname{Var}(X + Y) = \operatorname{Var}X + \operatorname{Var}Y + 2\operatorname{Cov}`}</M>. For the difference, the last term has a minus. It’s like <M>{r`(a + b)^2`}</M> and <M>{r`(a - b)^2`}</M>.</>}
        steps={[
          { do: <>For the sum, twice the covariance is added.</>, math: r`4 + 9 + 2 \cdot (-2) = 9` },
          { do: <>The difference. Minus a minus is plus.</>, math: r`4 + 9 - 2 \cdot (-2) = 17` },
        ]}
        check={<>The average of the two results is always the sum of the variances: <M>{r`\tfrac{9 + 17}{2} = 13`}</M>. And the signs make sense: with a negative covariance the two tend to go against each other. That calms the sum and makes the difference swing more.</>}
      />
    ),
  },
  {
    id: "cv-a3", band: 1, many: true,
    statement: <>The correlation of <M>X</M> and <M>Y</M> is 0.6. Which are true?</>,
    options: opts(<><M>{r`2X + 1`}</M> and <M>Y</M> have correlation 0.6.</>, <><M>{r`-X`}</M> and <M>Y</M> have correlation −0.6.</>, <M>{r`\operatorname{Cov}(2X, Y) = 2\operatorname{Cov}(X, Y)`}</M>, <><M>{r`2X`}</M> and <M>Y</M> have correlation 1.2.</>),
    verify: "A, B, C",
    solution: (
      <Solve
        idea={<>The correlation doesn’t depend on the units. Shifting changes nothing, and a positive factor cancels, because it appears in the covariance and in the standard deviation. Only a <strong>negative</strong> factor turns the sign. The covariance does feel the factor.</>}
        choices={[
          <>The covariance doubles, and so does the standard deviation of <M>{r`2X`}</M>. The factor cancels.</>,
          <>The factor <M>{r`-1`}</M> turns the sign of the covariance, but the standard deviation stays positive.</>,
          <>The factor 2 stands in front of every value of <M>{r`X`}</M>. It stays in front of every product and comes out of the mean. So the covariance doubles.</>,
          <>A correlation is never above 1, so 1.2 can’t be right. Stretching a variable by a positive factor doesn’t change the correlation. It stays 0.6.</>,
        ]}
        right="A, B, C"
        check={<>Think of height and weight. Measuring the height in centimetres instead of metres multiplies it by 100. It can’t change how closely height and weight go together. The covariance, though, becomes 100 times as large.</>}
      />
    ),
  },
  {
    id: "cv-a4", band: 1,
    statement: <><M>X</M> is 1 if a person smokes and 0 if not, and <M>Y</M> is 1 if they cough. <M>{r`P(X = 1) = 0.5`}</M>, <M>{r`P(Y = 1) = 0.4`}</M>, and both are 1 with
      probability 0.3. Find the covariance, and the correlation to four decimal places.</>,
    answer: r`0.1,\ \ 0.4082`, verify: "0.1, 0.4082",
    solution: (
      <Solve
        idea={<>For variables that are only 0 or 1, everything is a probability. <M>{r`E[X]`}</M> is <M>{r`P(X = 1)`}</M>. The product <M>{r`XY`}</M> is 1 only if both are 1, so <M>{r`E[XY]`}</M> is the chance that both happen. And the variance is <M>{r`p(1 - p)`}</M>.</>}
        steps={[
          { do: <><M>{r`XY`}</M> is 1 only if both are. So <M>{r`E[XY] = 0.3`}</M>, and take away the product of the means.</>, math: r`0.3 - 0.5 \cdot 0.4 = 0.3 - 0.2 = 0.1` },
          { do: <>A variable that’s 0 or 1 has the variance <M>{r`p(1 - p)`}</M>.</>, math: r`0.5 \cdot 0.5 = 0.25, \qquad 0.4 \cdot 0.6 = 0.24` },
          { do: <>Divide the covariance by both standard deviations.</>, math: r`\frac{0.1}{\sqrt{0.25 \cdot 0.24}} = \frac{0.1}{0.24495} \approx 0.4082` },
        ]}
        check={<>If smoking and coughing were independent, both would happen in <M>{r`0.5 \cdot 0.4 = 20\%`}</M> of cases. It’s 30%, so they go together, and the covariance is just that surplus of 10%. Among smokers, 60% cough, among the others only 20%.</>}
      />
    ),
  },
  {
    id: "cv-a5", band: 1,
    statement: <><M>X</M> is −1, 0 or 1, equally likely, and <M>{r`Y = X^2`}</M>. Find <M>{r`\operatorname{Cov}(X, Y)`}</M> and{" "}
      <M>{r`\operatorname{Cov}(X^2, Y)`}</M>.</>,
    answer: r`0,\ \ \tfrac29`, verify: "0, 2/9",
    solution: (
      <Solve
        idea={<>Covariance only sees <strong>straight-line</strong> connections. <M>{r`Y = X^2`}</M> is completely fixed by <M>{r`X`}</M>, but it goes up on both sides of 0. So being high in <M>{r`X`}</M> says nothing about being high in <M>{r`Y`}</M>, and the covariance is 0.</>}
        steps={[
          { do: <>The averages: <M>{r`X`}</M> is <M>{r`-1`}</M>, 0, 1 with <M>{r`\tfrac13`}</M> each.</>, math: r`E[X] = 0, \qquad E[XY] = E[X^3] = \frac{-1 + 0 + 1}{3} = 0` },
          { do: <><M>{r`XY = X^3 = X`}</M>, so <M>{r`E[XY]`}</M> is 0, and the first covariance is</>, math: r`0 - 0 \cdot E[Y] = 0` },
          { do: <>The second is the covariance of <M>{r`X^2`}</M> with <M>{r`Y`}</M>, and <M>{r`Y`}</M> <strong>is</strong> <M>{r`X^2`}</M>. So it’s the variance of <M>{r`Y`}</M>. <M>{r`Y`}</M> is 1 with chance <M>{r`\tfrac23`}</M>.</>, math: r`\frac23 - \left(\frac23\right)^2 = \frac23 - \frac49 = \frac29` },
        ]}
        check={<>Are they independent, as the 0 might suggest? No: if <M>{r`Y = 0`}</M>, then <M>{r`X`}</M> must be 0. So “covariance 0” doesn’t mean “nothing to do with each other”. It only means “no straight line”.</>}
      />
    ),
  },
  {
    id: "cv-b1", band: 2,
    statement: <><M>X</M> and <M>Y</M> are independent with variances 3 and 5. Find <M>{r`\operatorname{Cov}(X + Y,\ X - Y)`}</M> and{" "}
      <M>{r`\operatorname{Var}(2X - 3Y + 7)`}</M>.</>,
    answer: r`-2,\ \ 57`, verify: "-2, 57",
    solution: (
      <Solve
        idea={<>Covariance behaves like multiplying brackets: <M>{r`\operatorname{Cov}(X + Y, X - Y) = \operatorname{Cov}(X, X) - \operatorname{Cov}(X, Y) + \operatorname{Cov}(Y, X) - \operatorname{Cov}(Y, Y)`}</M>. And the covariance of a variable with itself is its variance. In a variance, factors come out squared and shifts disappear.</>}
        steps={[
          { do: <>Multiply out. The two mixed terms cancel.</>, math: r`\operatorname{Var}(X) - \operatorname{Var}(Y) = 3 - 5 = -2` },
          { do: <>For <M>{r`2X - 3Y + 7`}</M>: the 7 does nothing, and the factors are squared, the minus too.</>, math: r`2^2 \cdot 3 + (-3)^2 \cdot 5 = 12 + 45 = 57` },
        ]}
        check={<>With equal variances the first would be 0. So the sum and the difference of two dice are uncorrelated. They’re still dependent: if the sum is 12, the difference must be 0.</>}
      />
    ),
  },
  {
    id: "cv-b2", band: 2,
    statement: <>Ten forecasts each have variance 1, and every two of them have correlation 0.2. Find the variance of their sum and of their average.</>,
    answer: r`28,\ \ 0.28`, verify: "28, 0.28",
    solution: (
      <Solve
        idea={<>The variance of a sum of many variables: add all variances, and add the covariance for every <strong>ordered</strong> pair. With 10 forecasts there are <M>{r`10 \cdot 9 = 90`}</M> such pairs. For the average, divide the variance by <M>{r`10^2`}</M>.</>}
        steps={[
          { do: <>First the ten variances of 1.</>, math: r`10 \cdot 1 = 10` },
          { do: <>Ninety covariances. With variance 1 the covariance equals the correlation, 0.2.</>, math: r`90 \cdot 0.2 = 18` },
          { do: <>Add the variances and the covariances.</>, math: r`10 + 18 = 28` },
          { do: <>The average is a tenth of the sum. So the variance is divided by <M>{r`10^2`}</M>.</>, math: r`\frac{28}{10^2} = 0.28` },
        ]}
        check={<>Independent forecasts would give <M>{r`\tfrac{10}{100} = 0.1`}</M>. And with <M>{r`n`}</M> forecasts it’s <M>{r`\tfrac1n + \tfrac{n - 1}{n} \cdot 0.2`}</M>, which never gets below 0.2. That’s why a random forest tries hard to make its trees <strong>different</strong> from each other: only that lowers the floor.</>}
      />
    ),
  },
  {
    id: "cv-b3", band: 2, many: true,
    statement: <>In which cases is the covariance of <M>X</M> and <M>Y</M> certain to be 0? (<M>X</M> isn&rsquo;t constant, and all averages exist.)</>,
    options: opts(<><M>X</M> and <M>Y</M> are independent.</>, <><M>X</M> is symmetric about 0 and <M>{r`Y = |X|`}</M>.</>, <><M>{r`(X, Y)`}</M> is a random point in a disc around the origin.</>, <><M>X</M> is symmetric about 0 and <M>{r`Y = X^3`}</M>.</>),
    verify: "A, B, C",
    solution: (
      <Solve
        idea={<>The covariance is 0 for sure if the variables are independent. It’s also 0 if a <strong>symmetry</strong> makes the products cancel: for every case with a certain product there’s an equally likely twin with the opposite product.</>}
        choices={[
          <>For independent variables, <M>{r`E[XY] = E[X]E[Y]`}</M>. The covariance is the difference of the two sides, so it’s 0.</>,
          <>The product is <M>{r`X|X|`}</M>. For <M>{r`X`}</M> and <M>{r`-X`}</M> it has the same size and opposite signs. They cancel.</>,
          <>For every point <M>{r`(x, y)`}</M> in the disc there’s a twin <M>{r`(x, -y)`}</M>. The products <M>{r`xy`}</M> and <M>{r`-xy`}</M> cancel.</>,
          <>The product is <M>{r`X \cdot X^3 = X^4`}</M>, which is never negative. So the average is positive.</>,
        ]}
        right="A, B, C"
        check={<>B and C are dependent all the same. In C, if <M>{r`X`}</M> is close to 1, then <M>{r`Y`}</M> must be close to 0, because the disc is narrow there. For D the picture shows it: a cube rises all the way, so high goes with high.</>}
      />
    ),
  },
  {
    id: "cv-b4", band: 2,
    statement: <><M>X</M> is normal with mean 10 and variance 4, and <M>Y</M> is normal with mean 6 and variance 5, independently. Find the mean and the variance of{" "}
      <M>{r`X - 2Y`}</M>, and <M>{r`P(X - Y < 1)`}</M> to four decimal places.</>,
    answer: r`-2,\ \ 24,\ \ 0.1587`, verify: "-2, 24, 0.1587",
    solution: (
      <Solve
        idea={<>A mix of independent normal variables is normal again. So you only need its mean and its variance. The mean is the same mix of the means. In the variance the factors are squared, and variances always <strong>add</strong>, also for a difference.</>}
        steps={[
          { do: <>The mean goes along with the factors.</>, math: r`10 - 2 \cdot 6 = -2` },
          { do: <>The factor <M>{r`-2`}</M> is squared in the variance.</>, math: r`4 + 2^2 \cdot 5 = 24` },
          { do: <><M>{r`X - Y`}</M> has the mean <M>{r`10 - 6 = 4`}</M> and the variance</>, math: r`4 + 5 = 9, \qquad \text{standard deviation } 3` },
          { do: <>See how many standard deviations 1 lies below 4.</>, math: r`z = \frac{1 - 4}{3} = -1, \qquad \Phi(-1) \approx 0.1587` },
        ]}
        check={<>Below “mean minus one standard deviation” there’s always about 16%. And the difference of two independent things is <strong>more</strong> uncertain than either of them, so its variance, 9, must be larger than 4 and 5.</>}
      />
    ),
  },
  {
    id: "cv-b5", band: 2, many: true,
    statement: <><M>X</M> and <M>Y</M> have correlation 0. In which cases does that make them independent?</>,
    options: opts(<>Each takes only the values 0 and 1.</>, <>Every combination <M>{r`aX + bY`}</M> is normal.</>, <><M>X</M> is normal and <M>Y</M> is normal.</>, <><M>{r`X = \cos\theta`}</M> and <M>{r`Y = \sin\theta`}</M> for a random angle <M>{r`\theta`}</M>.</>),
    verify: "A, B",
    solution: (
      <Solve
        idea={<>Correlation 0 usually doesn’t give independence. There are two safe exceptions: both variables only take <strong>two values</strong>, or the two are <strong>jointly</strong> normal, which means that every mix <M>{r`aX + bY`}</M> is normal. “Each one is normal” isn’t enough.</>}
        choices={[
          <>In a 2 by 2 table, one matching cell fixes the other three. Covariance 0 says that the cell for 1, 1 is the product of its totals.</>,
          <>That’s joint normality, and there correlation 0 does mean independent.</>,
          <>Take <M>{r`X`}</M> normal and let a coin decide the sign: <M>{r`Y = X`}</M> or <M>{r`Y = -X`}</M>. Both are normal and the correlation is 0. But <M>{r`|Y| = |X|`}</M> always.</>,
          <>The point lies on a circle. If you know <M>{r`X`}</M>, you know <M>{r`Y`}</M> up to its sign.</>,
        ]}
        right="A, B"
        check={<>For D the correlation really is 0: <M>{r`E[\cos\theta\sin\theta] = \tfrac12E[\sin 2\theta] = 0`}</M> by symmetry. And in C, the sum <M>{r`X + Y`}</M> is 0 half of the time. No normal variable does that, so they aren’t jointly normal.</>}
      />
    ),
  },
  {
    id: "cv-b6", band: 2,
    statement: <>Two fair dice are rolled. Find the covariance of the first die and the total, and their correlation to four decimal places.</>,
    answer: r`\tfrac{35}{12},\ \ 0.7071`, verify: "35/12, 0.7071",
    solution: (
      <Solve
        idea={<>The total contains the first die. So split it: <M>{r`\operatorname{Cov}(D_1, D_1 + D_2) = \operatorname{Cov}(D_1, D_1) + \operatorname{Cov}(D_1, D_2)`}</M>. The first is the variance of the die, the second is 0, since the dice are independent.</>}
        steps={[
          { do: <>The total is <M>{r`D_1 + D_2`}</M>. <M>{r`D_1`}</M> with itself gives its variance, and with <M>{r`D_2`}</M> it gives 0.</>, math: r`\operatorname{Var}(D_1) + 0 = \frac{35}{12}` },
          { do: <>The standard deviations: one die has <M>{r`\sigma`}</M>, and the total has <M>{r`\sigma\sqrt 2`}</M>, because the variances add.</> },
          { do: <>Divide the covariance by both standard deviations.</>, math: r`\frac{\sigma^2}{\sigma \cdot \sigma\sqrt2} = \frac{1}{\sqrt 2} \approx 0.7071` },
        ]}
        check={<>The square of the correlation is <M>{r`\tfrac12`}</M>. It says which share of the total’s variance comes from the first die. There are two dice that are alike, so a half is right. With <M>{r`n`}</M> dice it would be <M>{r`\tfrac{1}{\sqrt n}`}</M>.</>}
      />
    ),
  },
  {
    id: "cv-b7", band: 2,
    statement: <><M>X</M> and <M>Y</M> have the same mean and variance 7. Find the average of <M>{r`(X - Y)^2`}</M> if they&rsquo;re independent, and if their correlation is 0.5.</>,
    answer: r`14,\ \ 7`, verify: "14, 7",
    solution: (
      <Solve
        idea={<><M>{r`X - Y`}</M> has the mean 0, because the two have the same mean. For a variable with mean 0, the average of the square <strong>is</strong> the variance. So find the variance of the difference.</>}
        steps={[
          { do: <>The means are equal, so this average is the variance of <M>{r`X - Y`}</M>. If independent, the variances add.</>, math: r`7 + 7 = 14` },
          { do: <>With correlation 0.5 the covariance is <M>{r`0.5 \cdot \sqrt7 \cdot \sqrt7 = 3.5`}</M>.</>, math: r`7 + 7 - 2 \cdot 3.5 = 7` },
        ]}
        check={<>Try the extremes. With correlation 1 the two would always be equal, and the answer must be 0: <M>{r`14 - 14 = 0`}</M>. With <M>{r`-1`}</M> it would be 28. So the formula is <M>{r`14(1 - \rho)`}</M>.</>}
      />
    ),
  },
  {
    id: "cv-b8", band: 2, many: true,
    statement: <>In which cases is <M>{r`\operatorname{Var}(X + Y) = \operatorname{Var}(X) + \operatorname{Var}(Y)`}</M> certain? (<M>X</M> isn&rsquo;t constant.)</>,
    options: opts(<><M>X</M> and <M>Y</M> are independent.</>, <>Their correlation is 0.</>, <M>{r`Y = -X`}</M>, <M>{r`E[XY] = E[X]\,E[Y]`}</M>),
    verify: "A, B, D",
    solution: (
      <Solve
        idea={<>The full rule is <M>{r`\operatorname{Var}(X + Y) = \operatorname{Var}X + \operatorname{Var}Y + 2\operatorname{Cov}(X, Y)`}</M>. So the variances simply add exactly when the <strong>covariance is 0</strong>. Check for each case whether that’s certain.</>}
        choices={[
          <>Independent variables have the covariance 0. Then the third term of the full rule is gone, and the variances simply add.</>,
          <>The correlation is the covariance divided by the standard deviations. If it’s 0, the covariance is 0.</>,
          <><M>{r`X + Y`}</M> is always 0, so the left side is 0. The right side is <M>{r`2\operatorname{Var}(X)`}</M>.</>,
          <>The covariance is <M>{r`E[XY] - E[X]E[Y]`}</M>. If the two are equal, it’s 0, and the variances simply add.</>,
        ]}
        right="A, B, D"
        check={<>So independence is more than you need. That’s the difference between averages and variances: averages always add, variances only if there’s no covariance.</>}
      />
    ),
  },
  {
    id: "cv-b9", band: 2,
    statement: <><M>X</M> is uniform on 0 to 1. Given <M>{r`X = x`}</M>, <M>Y</M> is uniform on 0 to <M>x</M>. Find <M>{r`E[XY]`}</M> and{" "}
      <M>{r`\operatorname{Cov}(X, Y)`}</M>.</>,
    answer: r`\tfrac16,\ \ \tfrac1{24}`, verify: "1/6, 1/24",
    solution: (
      <Solve
        idea={<>Go through <M>{r`X`}</M> first. If you know <M>{r`X`}</M>, it’s a constant, and it comes out of the average: <M>{r`E[XY \mid X] = X \cdot E[Y \mid X] = X \cdot \tfrac X2`}</M>. Then average over <M>{r`X`}</M>. For a uniform on 0 to 1, <M>{r`E[X^2] = \tfrac13`}</M>.</>}
        steps={[
          { do: <>The average of the product.</>, math: r`E[XY] = \frac12E[X^2] = \frac12 \cdot \frac13 = \frac16` },
          { do: <>The two means: <M>{r`E[X] = \tfrac12`}</M>, and <M>{r`E[Y] = \tfrac12E[X] = \tfrac14`}</M>.</> },
          { do: <>Take the product of the means away from the mean of the product.</>, math: r`\frac16 - \frac12 \cdot \frac14 = \frac16 - \frac18 = \frac{1}{24}` },
        ]}
        check={<>It’s positive, as it should be: a larger <M>{r`X`}</M> gives <M>{r`Y`}</M> more room. And there’s a short cut: if <M>{r`E[Y \mid X]`}</M> is a straight line with the slope <M>{r`\tfrac12`}</M>, the covariance is slope times variance, <M>{r`\tfrac12 \cdot \tfrac{1}{12} = \tfrac{1}{24}`}</M>.</>}
      />
    ),
  },
  {
    id: "cv-c1", band: 3,
    statement: <>Ten people take their coats at random. What is the covariance between &ldquo;person 1 gets their own&rdquo; and &ldquo;person 2 gets their own&rdquo; (as 0 or 1)? What is the
      variance of the number of people with their own coat?</>,
    hints: [<span key="1">Write the number as a sum of ten indicators. How many variances, and how many covariances?</span>, <span key="2">Both of the first two are right with probability <M>{r`\tfrac1{10} \cdot \tfrac19`}</M>.</span>],
    answer: r`\tfrac1{900},\ \ 1`, verify: "1/900, 1",
    technique: "indicators, with every pair alike",
    solution: (
      <Solve
        idea={<>Use counters: 1 if a person gets their own coat, 0 if not. The covariance of two counters is “chance of both” minus “product of the chances”. For the variance of the number of right coats, add 10 variances and 90 covariances.</>}
        steps={[
          { do: <>One person is right with <M>{r`\tfrac{1}{10}`}</M>. Both are right with</>, math: r`\frac{1}{10} \cdot \frac19 = \frac{1}{90}` },
          { do: <>The covariance is “both right” minus the product of the two chances.</>, math: r`\frac{1}{90} - \frac{1}{100} = \frac{10 - 9}{900} = \frac{1}{900}` },
          { do: <>Each of the ten has the variance <M>{r`p(1 - p)`}</M> with <M>{r`p = \frac{1}{10}`}</M>.</>, math: r`10 \cdot \frac{1}{10} \cdot \frac{9}{10} = 0.9` },
          { do: <>Every ordered pair adds one covariance, and there are <M>{r`10 \cdot 9 = 90`}</M>.</>, math: r`90 \cdot \frac{1}{900} = 0.1` },
          { do: <>Add both parts.</>, math: r`0.9 + 0.1 = 1` },
        ]}
        check={<>Try it with 2 people: either both are right (2) or none (0), each with a half. Mean 1, variance 1. The same as for 10. For a large crowd the number of right coats is nearly Poisson with rate 1, and that also has mean 1 and variance 1.</>}
      />
    ),
  },
  {
    id: "cv-c2", band: 3,
    statement: <>Three variables have the same variance, and every two have the same correlation <M>{r`\rho`}</M>. How low can <M>{r`\rho`}</M> be? How low for five variables?</>,
    hints: [<span key="1">Three things can&rsquo;t all be opposites of each other. What puts a limit on it?</span>, <span key="2">Some variance would become negative. The variance of what?</span>],
    answer: r`-\tfrac12,\ \ -\tfrac14`, verify: "-1/2, -1/4",
    technique: "the variance of the sum can't be negative",
    solution: (
      <Solve
        idea={<>A variance can never be negative. So look at a mix whose variance contains <M>{r`\rho`}</M>, and demand that it isn’t below 0. The sum of all variables is the right one, because it collects all the covariances.</>}
        steps={[
          { do: <>With variance 1 each, the sum of <M>{r`n`}</M> of them has <M>{r`n`}</M> variances and <M>{r`n(n - 1)`}</M> covariances.</>, math: r`n + n(n - 1)\rho \ge 0` },
          { do: <>A variance is never negative. Divide by <M>{r`n`}</M>, and solve for <M>{r`\rho`}</M>.</>, math: r`\rho \ge -\frac{1}{n - 1}` },
          { do: <>For three variables, that’s</>, math: r`-\frac12` },
          { do: <>For five variables, it’s</>, math: r`-\frac14` },
        ]}
        check={<>Can it be reached? Take <M>{r`n`}</M> independent variables that are alike, and subtract their average from each. The results always add up to 0, so the sum has the variance 0. For two variables the limit is <M>{r`-1`}</M>, as you know. With more, they can’t all be opposed to each other.</>}
      />
    ),
  },
  {
    id: "cv-c3", band: 3,
    statement: <><M>{r`\operatorname{Var}(X) = 4`}</M>, <M>{r`\operatorname{Var}(Y) = 9`}</M> and <M>{r`\operatorname{Cov}(X, Y) = 3`}</M>. Which <M>b</M> makes the variance of{" "}
      <M>{r`Y - bX`}</M> smallest, and how small is it?</>,
    hints: [<span key="1">Write the variance as a quadratic in <M>b</M>.</span>, <span key="2">At its lowest point, what is the covariance between <M>X</M> and what&rsquo;s left?</span>],
    answer: r`\tfrac34,\ \ \tfrac{27}4`, verify: "3/4, 27/4",
    technique: "minimise a quadratic, or make what's left uncorrelated with X",
    solution: (
      <Solve
        idea={<>Write the variance of <M>{r`Y - bX`}</M> as a function of <M>{r`b`}</M>. The factor <M>{r`b`}</M> comes out squared in the variance and once in the covariance, so you get a parabola. Set its slope to 0. The answer is the slope of the regression line, seen without any data.</>}
        steps={[
          { do: <>The variance as a function of <M>{r`b`}</M>.</>, math: r`9 - 2b \cdot 3 + b^2 \cdot 4 = 9 - 6b + 4b^2` },
          { do: <>The variance is smallest where its slope in <M>{r`b`}</M> is 0.</>, math: r`-6 + 8b = 0 \quad\Rightarrow\quad b = \frac34` },
          { do: <>Put <M>{r`b = \frac34`}</M> into the variance.</>, math: r`9 - \frac{18}{4} + 4 \cdot \frac{9}{16} = 9 - 4.5 + 2.25 = 6.75 = \frac{27}{4}` },
        ]}
        check={<>In general <M>{r`b = \tfrac{\operatorname{Cov}}{\operatorname{Var}(X)} = \tfrac34`}</M>, and what’s left is <M>{r`\operatorname{Var}(Y)(1 - \rho^2)`}</M>. With <M>{r`\rho = \tfrac{3}{2 \cdot 3} = \tfrac12`}</M> that’s <M>{r`9 \cdot \tfrac34 = \tfrac{27}{4}`}</M>. A quarter of the variance has been explained.</>}
      />
    ),
  },
  {
    id: "cv-c4", band: 3,
    statement: <>Three different tickets are drawn from a box with the numbers 1 to 9. What is the covariance of the first two numbers? What is the variance of the total of all three?</>,
    hints: [<span key="1">You could list pairs. Or imagine drawing all nine tickets.</span>, <span key="2">All nine always add to 45. So what is the variance of that total, and what does it say about the covariance of a pair?</span>],
    answer: r`-\tfrac56,\ \ 15`, verify: "-5/6, 15",
    technique: "a total that can't vary gives the covariance",
    solution: (
      <Solve
        idea={<>Drawing without putting back makes the draws slightly opposed: a high first ticket leaves lower ones. All pairs have the same covariance <M>{r`c`}</M>. To find it, use the extreme case: if you draw <strong>all nine</strong> tickets, the total is always 45, so its variance is 0.</>}
        steps={[
          { do: <>One ticket is uniform on 1 to 9.</>, math: r`\frac{9^2 - 1}{12} = \frac{20}{3}` },
          { do: <>All nine: 9 variances and <M>{r`9 \cdot 8 = 72`}</M> covariances make 0.</>, math: r`9 \cdot \frac{20}{3} + 72c = 0 \quad\Rightarrow\quad c = -\frac{60}{72} = -\frac56` },
          { do: <>Three tickets: 3 variances and <M>{r`3 \cdot 2 = 6`}</M> covariances.</>, math: r`3 \cdot \frac{20}{3} + 6 \cdot \left(-\frac56\right) = 20 - 5 = 15` },
        ]}
        check={<>With putting back, the total would have the variance 20. Without, it must be a bit smaller, because the draws balance each other. There’s a formula too: <M>{r`20 \cdot \tfrac{9 - 3}{9 - 1} = 20 \cdot \tfrac68 = 15`}</M>.</>}
      />
    ),
  },
];
