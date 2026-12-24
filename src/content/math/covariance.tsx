import { M, MathBlock } from "@/components/Math";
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
      <>
        <MathBlock>{r`13 - 2 \times 5 = 3, \qquad \rho = \frac{3}{2 \times 3} = \frac12.`}</MathBlock>
        <p><strong>Check:</strong> a covariance can&rsquo;t pass <M>{r`2 \times 3 = 6`}</M> here, and it doesn&rsquo;t. Divide by the standard deviations, not the variances.</p>
      </>
    ),
  },
  {
    id: "cv-a2", band: 1,
    statement: <><M>{r`\operatorname{Var}(X) = 4`}</M>, <M>{r`\operatorname{Var}(Y) = 9`}</M> and <M>{r`\operatorname{Cov}(X, Y) = -2`}</M>. Find{" "}
      <M>{r`\operatorname{Var}(X + Y)`}</M> and <M>{r`\operatorname{Var}(X - Y)`}</M>.</>,
    answer: r`9,\ \ 17`, verify: "9, 17",
    solution: (
      <>
        <MathBlock>{r`4 + 9 - 4 = 9, \qquad 4 + 9 + 4 = 17.`}</MathBlock>
        <p><strong>Check:</strong> they average to 13, the sum of the variances, as they always do.</p>
      </>
    ),
  },
  {
    id: "cv-a3", band: 1, many: true,
    statement: <>The correlation of <M>X</M> and <M>Y</M> is 0.6. Which are true?</>,
    options: opts(<><M>{r`2X + 1`}</M> and <M>Y</M> have correlation 0.6.</>, <><M>{r`-X`}</M> and <M>Y</M> have correlation −0.6.</>, <M>{r`\operatorname{Cov}(2X, Y) = 2\operatorname{Cov}(X, Y)`}</M>, <><M>{r`2X`}</M> and <M>Y</M> have correlation 1.2.</>),
    verify: "A, B, C",
    solution: (
      <>
        <p>The covariance picks up the factor 2, and so does the standard deviation of <M>{r`2X`}</M>. In the correlation they cancel. With −1, only the sign survives.</p>
        <p><strong>D</strong> can&rsquo;t be true of any two variables, since no correlation passes 1.</p>
        <p><strong>Check:</strong> measuring height in centimetres instead of metres can&rsquo;t change how closely it goes with weight.</p>
      </>
    ),
  },
  {
    id: "cv-a4", band: 1,
    statement: <><M>X</M> is 1 if a person smokes and 0 if not, and <M>Y</M> is 1 if they cough. <M>{r`P(X = 1) = 0.5`}</M>, <M>{r`P(Y = 1) = 0.4`}</M>, and both are 1 with
      probability 0.3. Find the covariance, and the correlation to four decimal places.</>,
    answer: r`0.1,\ \ 0.4082`, verify: "0.1, 0.4082",
    solution: (
      <>
        <MathBlock>{r`0.3 - 0.5 \times 0.4 = 0.1, \qquad \rho = \frac{0.1}{\sqrt{0.25 \times 0.24}} = 0.4082.`}</MathBlock>
        <p><strong>Check:</strong> for indicators <M>{r`XY`}</M> is 1 only when both happen, so <M>{r`E[XY]`}</M> is just that probability.</p>
      </>
    ),
  },
  {
    id: "cv-a5", band: 1,
    statement: <><M>X</M> is −1, 0 or 1, equally likely, and <M>{r`Y = X^2`}</M>. Find <M>{r`\operatorname{Cov}(X, Y)`}</M> and{" "}
      <M>{r`\operatorname{Cov}(X^2, Y)`}</M>.</>,
    answer: r`0,\ \ \tfrac29`, verify: "0, 2/9",
    solution: (
      <>
        <p><M>{r`E[XY] = E[X^3] = 0`}</M> and <M>{r`E[X] = 0`}</M>, so the first is 0. The second is the covariance of <M>Y</M> with itself:</p>
        <MathBlock>{r`\operatorname{Var}(Y) = \tfrac23 - \left(\tfrac23\right)^2 = \tfrac29.`}</MathBlock>
        <p><strong>Check:</strong> <M>X</M> and <M>Y</M> are dependent: if <M>{r`Y = 0`}</M>, you know <M>X</M>. Correlation misses it because the dependence isn&rsquo;t a straight line.</p>
      </>
    ),
  },
  {
    id: "cv-b1", band: 2,
    statement: <><M>X</M> and <M>Y</M> are independent with variances 3 and 5. Find <M>{r`\operatorname{Cov}(X + Y,\ X - Y)`}</M> and{" "}
      <M>{r`\operatorname{Var}(2X - 3Y + 7)`}</M>.</>,
    answer: r`-2,\ \ 57`, verify: "-2, 57",
    solution: (
      <>
        <p>Multiply out like brackets. The mixed terms cancel (and are 0 anyway):</p>
        <MathBlock>{r`\operatorname{Var}(X) - \operatorname{Var}(Y) = -2, \qquad 4(3) + 9(5) = 57.`}</MathBlock>
        <p><strong>Check:</strong> with equal variances the first would be 0. So the sum and the difference of two alike variables are uncorrelated. For two dice they&rsquo;re still
          dependent: a total of 12 forces a difference of 0.</p>
      </>
    ),
  },
  {
    id: "cv-b2", band: 2,
    statement: <>Ten forecasts each have variance 1, and every two of them have correlation 0.2. Find the variance of their sum and of their average.</>,
    answer: r`28,\ \ 0.28`, verify: "28, 0.28",
    solution: (
      <>
        <p>Ten variances, and <M>{r`10 \times 9 = 90`}</M> ordered pairs with covariance 0.2:</p>
        <MathBlock>{r`10 + 90(0.2) = 28, \qquad \frac{28}{10^2} = 0.28.`}</MathBlock>
        <p><strong>Check:</strong> independent forecasts would give 0.1. And however many you average, you can&rsquo;t get below 0.2. This is why a random forest works to make its trees
          different from each other.</p>
      </>
    ),
  },
  {
    id: "cv-b3", band: 2, many: true,
    statement: <>In which cases is the covariance of <M>X</M> and <M>Y</M> certain to be 0? (<M>X</M> isn&rsquo;t constant, and all averages exist.)</>,
    options: opts(<><M>X</M> and <M>Y</M> are independent.</>, <><M>X</M> is symmetric about 0 and <M>{r`Y = |X|`}</M>.</>, <><M>{r`(X, Y)`}</M> is a random point in a disc around the origin.</>, <><M>X</M> is symmetric about 0 and <M>{r`Y = X^3`}</M>.</>),
    verify: "A, B, C",
    solution: (
      <>
        <p>B: <M>{r`X|X|`}</M> is as often positive as negative, with the same sizes. C: for every point <M>{r`(x, y)`}</M> there&rsquo;s a twin <M>{r`(x, -y)`}</M>.</p>
        <p><strong>D:</strong> <M>{r`E[X \cdot X^3] = E[X^4] > 0`}</M>. A cube rises all the way.</p>
        <p><strong>Check:</strong> B and C are both dependent. In C, <M>X</M> near 1 forces <M>Y</M> near 0.</p>
      </>
    ),
  },
  {
    id: "cv-b4", band: 2,
    statement: <><M>X</M> is normal with mean 10 and variance 4, and <M>Y</M> is normal with mean 6 and variance 5, independently. Find the mean and the variance of{" "}
      <M>{r`X - 2Y`}</M>, and <M>{r`P(X - Y < 1)`}</M> to four decimal places.</>,
    answer: r`-2,\ \ 24,\ \ 0.1587`, verify: "-2, 24, 0.1587",
    solution: (
      <>
        <MathBlock>{r`10 - 12 = -2, \qquad 4 + 4(5) = 24.`}</MathBlock>
        <p><M>{r`X - Y`}</M> is normal with mean 4 and variance 9. So 1 is one standard deviation below: <M>{r`\Phi(-1) = 0.1587`}</M>.</p>
        <p><strong>Check:</strong> the variance of <M>{r`X - 2Y`}</M> is mostly <M>Y</M>&rsquo;s, since doubling makes it four times as large.</p>
      </>
    ),
  },
  {
    id: "cv-b5", band: 2, many: true,
    statement: <><M>X</M> and <M>Y</M> have correlation 0. In which cases does that make them independent?</>,
    options: opts(<>Each takes only the values 0 and 1.</>, <>Every combination <M>{r`aX + bY`}</M> is normal.</>, <><M>X</M> is normal and <M>Y</M> is normal.</>, <><M>{r`X = \cos\theta`}</M> and <M>{r`Y = \sin\theta`}</M> for a random angle <M>{r`\theta`}</M>.</>),
    verify: "A, B",
    solution: (
      <>
        <p>These are the two safe cases: a 2 by 2 table, and jointly normal variables.</p>
        <p><strong>C</strong> is the coin that turns <M>X</M> into <M>{r`\pm X`}</M>: each is normal, and together they&rsquo;re not. <strong>D</strong> lies on a circle, so{" "}
          <M>X</M> fixes <M>Y</M> up to its sign.</p>
        <p><strong>Check D:</strong> <M>{r`E[\cos\theta\sin\theta] = \tfrac12E[\sin 2\theta] = 0`}</M>.</p>
      </>
    ),
  },
  {
    id: "cv-b6", band: 2,
    statement: <>Two fair dice are rolled. Find the covariance of the first die and the total, and their correlation to four decimal places.</>,
    answer: r`\tfrac{35}{12},\ \ 0.7071`, verify: "35/12, 0.7071",
    solution: (
      <>
        <p>Split the total. The second die contributes nothing:</p>
        <MathBlock>{r`\operatorname{Cov}(D_1, D_1 + D_2) = \operatorname{Var}(D_1) = \tfrac{35}{12}, \qquad \rho = \frac{\sigma^2}{\sigma \cdot \sigma\sqrt2} = \frac1{\sqrt2} = 0.7071.`}</MathBlock>
        <p><strong>Check:</strong> <M>{r`\rho^2 = \tfrac12`}</M>. Half of the total&rsquo;s variance comes from the first die.</p>
      </>
    ),
  },
  {
    id: "cv-b7", band: 2,
    statement: <><M>X</M> and <M>Y</M> have the same mean and variance 7. Find the average of <M>{r`(X - Y)^2`}</M> if they&rsquo;re independent, and if their correlation is 0.5.</>,
    answer: r`14,\ \ 7`, verify: "14, 7",
    solution: (
      <>
        <p>The mean of <M>{r`X - Y`}</M> is 0, so the average square is its variance:</p>
        <MathBlock>{r`7 + 7 = 14, \qquad 7 + 7 - 2(0.5)(7) = 7.`}</MathBlock>
        <p><strong>Check:</strong> with correlation 1 they&rsquo;d be equal, and the answer would be 0. The formula is <M>{r`14(1 - \rho)`}</M>.</p>
      </>
    ),
  },
  {
    id: "cv-b8", band: 2, many: true,
    statement: <>In which cases is <M>{r`\operatorname{Var}(X + Y) = \operatorname{Var}(X) + \operatorname{Var}(Y)`}</M> certain? (<M>X</M> isn&rsquo;t constant.)</>,
    options: opts(<><M>X</M> and <M>Y</M> are independent.</>, <>Their correlation is 0.</>, <M>{r`Y = -X`}</M>, <M>{r`E[XY] = E[X]\,E[Y]`}</M>),
    verify: "A, B, D",
    solution: (
      <>
        <p>All that&rsquo;s needed is a covariance of 0. B and D say just that in other words, and A implies it.</p>
        <p><strong>C:</strong> <M>{r`X + Y`}</M> is always 0, so the left side is 0 while the right side is <M>{r`2\operatorname{Var}(X)`}</M>.</p>
        <p><strong>Check:</strong> independence is more than you need here. For averages, by contrast, you need nothing at all.</p>
      </>
    ),
  },
  {
    id: "cv-b9", band: 2,
    statement: <><M>X</M> is uniform on 0 to 1. Given <M>{r`X = x`}</M>, <M>Y</M> is uniform on 0 to <M>x</M>. Find <M>{r`E[XY]`}</M> and{" "}
      <M>{r`\operatorname{Cov}(X, Y)`}</M>.</>,
    answer: r`\tfrac16,\ \ \tfrac1{24}`, verify: "1/6, 1/24",
    solution: (
      <>
        <p>Given <M>X</M>, it comes out of the average, and <M>{r`E[Y \mid X] = \tfrac X2`}</M>:</p>
        <MathBlock>{r`E[XY] = E\!\left[X \cdot \tfrac X2\right] = \tfrac12 \cdot \tfrac13 = \tfrac16, \qquad \operatorname{Cov} = \tfrac16 - \tfrac12 \cdot \tfrac14 = \tfrac1{24}.`}</MathBlock>
        <p><strong>Check:</strong> positive, as it should be: a larger <M>X</M> leaves <M>Y</M> more room. And since <M>{r`E[Y \mid X]`}</M> has slope{" "}
          <M>{r`\tfrac12`}</M>, the covariance is <M>{r`\tfrac12\operatorname{Var}(X) = \tfrac12 \cdot \tfrac1{12}`}</M>.</p>
      </>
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
      <>
        <MathBlock>{r`\frac{1}{90} - \frac{1}{100} = \frac1{900}, \qquad 10 \cdot \frac1{10} \cdot \frac9{10} + 90 \cdot \frac1{900} = 0.9 + 0.1 = 1.`}</MathBlock>
        <p><strong>Check:</strong> mean 1 and variance 1, for any number of people from 2 on. That&rsquo;s just what a Poisson count with rate 1 has, and for a large crowd the number of right
          coats is nearly that.</p>
      </>
    ),
  },
  {
    id: "cv-c2", band: 3,
    statement: <>Three variables have the same variance, and every two have the same correlation <M>{r`\rho`}</M>. How low can <M>{r`\rho`}</M> be? How low for five variables?</>,
    hints: [<span key="1">Three things can&rsquo;t all be opposites of each other. What puts a limit on it?</span>, <span key="2">Some variance would become negative. The variance of what?</span>],
    answer: r`-\tfrac12,\ \ -\tfrac14`, verify: "-1/2, -1/4",
    technique: "the variance of the sum can't be negative",
    solution: (
      <>
        <p>With variance 1 each, the sum of <M>n</M> of them has variance <M>{r`n + n(n-1)\rho \ge 0`}</M>. So</p>
        <MathBlock>{r`\rho \ge -\frac{1}{n-1}: \qquad -\tfrac12 \text{ for three}, \quad -\tfrac14 \text{ for five}.`}</MathBlock>
        <p><strong>Check:</strong> it can be reached. Take <M>n</M> independent alike variables and subtract their average from each. Then the sum is always 0.</p>
      </>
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
      <>
        <MathBlock>{r`\operatorname{Var}(Y - bX) = 9 - 6b + 4b^2 \;\Rightarrow\; b = \tfrac34, \quad 9 - \tfrac94 = \tfrac{27}4.`}</MathBlock>
        <p>In general <M>{r`b = \tfrac{\operatorname{Cov}(X, Y)}{\operatorname{Var}(X)}`}</M>, the slope of the regression line, and what&rsquo;s left is{" "}
          <M>{r`\operatorname{Var}(Y)(1 - \rho^2)`}</M>.</p>
        <p><strong>Check:</strong> <M>{r`\rho = \tfrac{3}{2 \cdot 3} = \tfrac12`}</M>, so <M>{r`9 \times \tfrac34 = \tfrac{27}4`}</M>. And{" "}
          <M>{r`\operatorname{Cov}(X,\ Y - \tfrac34X) = 3 - 3 = 0`}</M>.</p>
      </>
    ),
  },
  {
    id: "cv-c4", band: 3,
    statement: <>Three different tickets are drawn from a box with the numbers 1 to 9. What is the covariance of the first two numbers? What is the variance of the total of all three?</>,
    hints: [<span key="1">You could list pairs. Or imagine drawing all nine tickets.</span>, <span key="2">All nine always add to 45. So what is the variance of that total, and what does it say about the covariance of a pair?</span>],
    answer: r`-\tfrac56,\ \ 15`, verify: "-5/6, 15",
    technique: "a total that can't vary gives the covariance",
    solution: (
      <>
        <p>One ticket has variance <M>{r`\tfrac{9^2 - 1}{12} = \tfrac{20}3`}</M>. Draw all nine and the total never varies:</p>
        <MathBlock>{r`0 = 9 \cdot \tfrac{20}3 + 72\,c \;\Rightarrow\; c = -\tfrac56, \qquad 3 \cdot \tfrac{20}{3} + 6\left(-\tfrac56\right) = 20 - 5 = 15.`}</MathBlock>
        <p><strong>Check:</strong> with putting back it would be 20. A high first ticket leaves lower ones behind, so the draws balance each other a little.</p>
      </>
    ),
  },
];
