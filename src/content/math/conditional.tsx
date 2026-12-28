import { Solve } from "@/components/Solve";
import { M } from "@/components/Math";
import { opts } from "@/components/opts";
import type { Problem } from "@/components/Practice";

// Practice set for math-foundations/conditional-expectation. Recomputed in scripts/alg_cases/cond.py.
const r = String.raw;

export const CONDITIONAL_PROBLEMS: Problem[] = [
  {
    id: "ce-a1", band: 1,
    statement: <><M>X</M> is 0 or 1 and <M>Y</M> is 0 or 2, with <M>{r`p(0,0) = 0.3,\ p(0,2) = 0.1,\ p(1,0) = 0.2,\ p(1,2) = 0.4`}</M>. Find{" "}
      <M>{r`E[Y \mid X = 0]`}</M>, <M>{r`E[Y \mid X = 1]`}</M> and <M>{r`E[Y]`}</M>.</>,
    answer: r`\tfrac12,\ \ \tfrac43,\ \ 1`, verify: "1/2, 4/3, 1",
    solution: (
      <Solve
        idea={<><M>{r`E[Y \mid X = 0]`}</M> is the average of <M>{r`Y`}</M> among the cases with <M>{r`X = 0`}</M> only. So take that part of the table, and divide by its total, because inside this smaller world the chances must add up to 1. At the end, the overall average is the average of the group averages, weighted by the size of the groups.</>}
        steps={[
          { do: <>The cases with <M>{r`X = 0`}</M> have the total chance.</>, math: r`0.3 + 0.1 = 0.4` },
          { do: <><M>{r`Y`}</M> is 0 or 2 there. Only the 2 contributes.</>, math: r`E[Y \mid X = 0] = \frac{2 \cdot 0.1}{0.4} = \frac12` },
          { do: <>The cases with <M>{r`X = 1`}</M> have <M>{r`0.2 + 0.4 = 0.6`}</M>.</>, math: r`E[Y \mid X = 1] = \frac{2 \cdot 0.4}{0.6} = \frac43` },
          { do: <>Weigh the two averages with the group sizes.</>, math: r`E[Y] = 0.4 \cdot \frac12 + 0.6 \cdot \frac43 = 0.2 + 0.8 = 1` },
        ]}
        check={<>Directly from the table: <M>{r`Y = 2`}</M> has the chance <M>{r`0.1 + 0.4 = 0.5`}</M>, so <M>{r`E[Y] = 2 \cdot 0.5 = 1`}</M>. The same.</>}
      />
    ),
  },
  {
    id: "ce-a2", band: 1,
    statement: <>30% of orders are express and take 2 days on average. The others take 6. What is the average delivery time? If only express orders got twice as fast, what would it
      be?</>,
    answer: r`4.8,\ \ 4.5`, verify: "4.8, 4.5",
    solution: (
      <Solve
        idea={<>Two kinds of orders, each with its own average. The overall average is the two averages, each weighted by its share. This is the <strong>total expectation</strong> rule, and it’s just an average of averages.</>}
        steps={[
          { do: <>30% take 2 days, 70% take 6 days.</>, math: r`0.3 \cdot 2 + 0.7 \cdot 6 = 0.6 + 4.2 = 4.8` },
          { do: <>If express takes only 1 day:</>, math: r`0.3 \cdot 1 + 0.7 \cdot 6 = 0.3 + 4.2 = 4.5` },
        ]}
        check={<>Speeding up a 30% share by 1 day saves <M>{r`0.3 \cdot 1 = 0.3`}</M> days on average, and <M>{r`4.8 - 4.5 = 0.3`}</M>. The plain average of 2 and 6 would be 4, and that’s too low, because the slow orders are more common.</>}
      />
    ),
  },
  {
    id: "ce-a3", band: 1,
    statement: <><M>X</M> is uniform on 0 to 1. Given <M>{r`X = x`}</M>, <M>Y</M> is uniform on 0 to <M>x</M>. Find <M>{r`E[Y \mid X = 0.6]`}</M> and{" "}
      <M>{r`E[Y]`}</M>.</>,
    answer: r`0.3,\ \ \tfrac14`, verify: "0.3, 1/4",
    solution: (
      <Solve
        idea={<>Go in two steps. If <M>{r`X`}</M> is known, say 0.6, then <M>{r`Y`}</M> is uniform on 0 to 0.6, and the average of a uniform is the middle. In general it’s <M>{r`\tfrac X2`}</M>. Then average over all possible <M>{r`X`}</M>.</>}
        steps={[
          { do: <>Given <M>{r`X = 0.6`}</M>, the middle of 0 to 0.6.</>, math: r`E[Y \mid X = 0.6] = 0.3` },
          { do: <>In general, given <M>{r`X`}</M>, the middle of 0 to <M>{r`X`}</M> is half of it.</>, math: r`E[Y \mid X] = \frac X2` },
          { do: <>Average that over <M>{r`X`}</M>, which has the mean <M>{r`\tfrac12`}</M>.</>, math: r`E[Y] = \frac12 \cdot \frac12 = \frac14` },
        ]}
        check={<>The long way needs the density of <M>{r`Y`}</M>, which is <M>{r`-\ln y`}</M>, and then <M>{r`\int_0^1 -y\ln y\,dy = \tfrac14`}</M>. The two-step way never asks for it.</>}
      />
    ),
  },
  {
    id: "ce-a4", band: 1, many: true,
    statement: <>Which hold for all <M>X</M> and <M>Y</M> with finite variances?</>,
    options: opts(<><M>{r`E[Y \mid X]`}</M> is a function of <M>X</M>.</>, <M>{r`E\big[E[Y \mid X]\big] = E[Y]`}</M>, <M>{r`\operatorname{Var}\big(E[Y \mid X]\big) \le \operatorname{Var}(Y)`}</M>, <M>{r`E[Y \mid X] = E[X \mid Y]`}</M>),
    verify: "A, B, C",
    solution: (
      <Solve
        idea={<><M>{r`E[Y \mid X]`}</M> means: tell me <M>{r`X`}</M>, and I tell you the average of <M>{r`Y`}</M> in that case. So it’s a number that depends on <M>{r`X`}</M>. Seen that way, most statements can be read off.</>}
        choices={[
          <>That’s what the notation means: for every value of <M>{r`X`}</M> one number.</>,
          <>Averaging the group averages, with the right weights, gives the overall average.</>,
          <>The variance of <M>{r`Y`}</M> is this part plus the average variance inside the groups, and that second part isn’t negative. Averaging inside groups smooths, and smoothing can’t add spread.</>,
          <>The left side is a function of <M>{r`X`}</M> and the right side one of <M>{r`Y`}</M>. If <M>{r`X`}</M> is a height and <M>{r`Y`}</M> a weight, one is in kilograms and the other in centimetres.</>,
        ]}
        right="A, B, C"
        check={<>Take the table with <M>{r`X`}</M> and <M>{r`Y`}</M> each 0 or 1 and <M>{r`Y = X`}</M>. Then <M>{r`E[Y \mid X] = X`}</M>, with the same variance as <M>{r`Y`}</M>: equality in C. If they’re independent, <M>{r`E[Y \mid X]`}</M> is constant with variance 0. All other cases lie in between.</>}
      />
    ),
  },
  {
    id: "ce-a5", band: 1,
    statement: <>You roll a die and then flip that many fair coins. Find the mean and the variance of the number of heads.</>,
    answer: r`\tfrac74,\ \ \tfrac{77}{48}`, verify: "7/4, 77/48",
    solution: (
      <Solve
        idea={<>Two sources of chance: the die, and then the coins. If the die shows <M>{r`x`}</M>, the number of heads is binomial with mean <M>{r`\tfrac x2`}</M> and variance <M>{r`\tfrac x4`}</M>. For the overall variance add two parts: the average of the variance inside, plus the variance of the average inside.</>}
        steps={[
          { do: <>The die has mean 3.5 and variance <M>{r`\tfrac{35}{12}`}</M>. The mean of the heads:</>, math: r`\frac12 \cdot \frac72 = \frac74` },
          { do: <>First part: the average of <M>{r`\tfrac X4`}</M>.</>, math: r`\frac14 \cdot \frac72 = \frac78` },
          { do: <>Second part: the variance of <M>{r`\tfrac X2`}</M>. The factor comes out squared.</>, math: r`\frac14 \cdot \frac{35}{12} = \frac{35}{48}` },
          { do: <>The full variance is the sum of both parts.</>, math: r`\frac78 + \frac{35}{48} = \frac{42 + 35}{48} = \frac{77}{48}` },
        ]}
        check={<>If the number of coins were fixed at 3.5, only the first part would be left, <M>{r`\tfrac78 = 0.875`}</M>. Not knowing how many coins there will be raises it to 1.60. That’s what the second part measures.</>}
      />
    ),
  },
  {
    id: "ce-b1", band: 2,
    statement: <>Ten customers are insured. Each makes a claim with probability 0.2, independently, and a claim costs an exponential amount with mean 3. Find the mean and the variance of the
      total cost.</>,
    answer: r`6,\ \ 32.4`, verify: "6, 32.4",
    solution: (
      <Solve
        idea={<>The total is a sum with a <strong>random number</strong> of terms. Given <M>{r`N`}</M> claims, the total has mean <M>{r`3N`}</M> and variance <M>{r`9N`}</M> (an exponential amount with mean 3 has variance 9). Then use the two-part rule for the variance.</>}
        steps={[
          { do: <>The number of claims is binomial with 10 tries and 0.2.</>, math: r`E[N] = 2, \qquad \operatorname{Var}(N) = 10 \cdot 0.2 \cdot 0.8 = 1.6` },
          { do: <>The mean of the total is the mean number of claims times the mean cost.</>, math: r`3 \cdot 2 = 6` },
          { do: <>First part of the variance: the average of <M>{r`9N`}</M>.</>, math: r`9 \cdot 2 = 18` },
          { do: <>Second part: the variance of <M>{r`3N`}</M>.</>, math: r`3^2 \cdot 1.6 = 14.4` },
          { do: <>Add both parts.</>, math: r`18 + 14.4 = 32.4` },
        ]}
        check={<>Go customer by customer. One customer costs <M>{r`0.2 \cdot 3 = 0.6`}</M> on average, and the average square is <M>{r`0.2 \cdot 18 = 3.6`}</M> (since <M>{r`E[\text{cost}^2] = 2 \cdot 3^2 = 18`}</M>). So the variance of one is <M>{r`3.6 - 0.36 = 3.24`}</M>, and ten independent ones have 32.4.</>}
      />
    ),
  },
  {
    id: "ce-b2", band: 2,
    statement: <>A web page&rsquo;s daily rate <M>L</M> varies: it&rsquo;s exponential with mean 4. Given <M>L</M>, the number of visits is Poisson with rate <M>L</M>. Find the mean and the
      variance of the number of visits.</>,
    answer: r`4,\ \ 20`, verify: "4, 20",
    solution: (
      <Solve
        idea={<>The rate itself is random, so there are two layers. Given the rate <M>{r`L`}</M>, the count is Poisson, and mean and variance are both <M>{r`L`}</M>. Then average over <M>{r`L`}</M>, which is exponential with mean 4 and variance <M>{r`4^2 = 16`}</M>.</>}
        steps={[
          { do: <>The mean: average the inner mean.</>, math: r`E[Y] = E[L] = 4` },
          { do: <>The variance, first part: average the inner variance.</>, math: r`E[L] = 4` },
          { do: <>Second part: the variance of the inner mean.</>, math: r`\operatorname{Var}(L) = 16` },
          { do: <>Add both parts.</>, math: r`4 + 16 = 20` },
        ]}
        check={<>A plain Poisson count with mean 4 would have the variance 4. Here it’s five times as large. In real data, counts whose variance is far above the mean are a sign that the rate changes from day to day.</>}
      />
    ),
  },
  {
    id: "ce-b3", band: 2,
    statement: <><M>T</M> is exponential with mean 5. Find <M>{r`E[T \mid T > 3]`}</M>, and <M>{r`E[T \mid T < 5]`}</M> to two decimal places.</>,
    answer: r`8,\ \ 2.09`, verify: "8, 2.09",
    solution: (
      <Solve
        idea={<>The exponential has <strong>no memory</strong>: if you’ve waited 3, the rest of the wait is as long as a new one. For the second part use a trick: the overall mean is a mix of the “short” and the “long” cases. You know the overall mean and the long part, so solve for the short part.</>}
        steps={[
          { do: <>After 3, another 5 on average.</>, math: r`E[T \mid T > 3] = 3 + 5 = 8` },
          { do: <>The wait has no memory. So after 5, too, it takes another 5 on average.</>, math: r`E[T \mid T > 5] = 5 + 5 = 10` },
          { do: <><M>{r`P(T > 5) = e^{-1} = 0.3679`}</M>. Mix the two cases, with <M>{r`m`}</M> for the short one.</>, math: r`5 = 0.6321 \cdot m + 0.3679 \cdot 10` },
          { do: <>Solve for the unknown mean, <M>{r`m`}</M>.</>, math: r`m = \frac{5 - 3.679}{0.6321} = \frac{1.321}{0.6321} \approx 2.09` },
        ]}
        check={<>Given <M>{r`T < 5`}</M>, the values lie between 0 and 5, with more of them near 0. So the average must be below the middle, 2.5. It is.</>}
      />
    ),
  },
  {
    id: "ce-b4", band: 2, many: true,
    statement: <>Look at <M>{r`\operatorname{Var}(Y) = E[\operatorname{Var}(Y \mid X)] + \operatorname{Var}(E[Y \mid X])`}</M>. Which are true?</>,
    options: opts(<>If <M>X</M> and <M>Y</M> are independent, the second part is 0.</>, <>If <M>Y</M> is a function of <M>X</M>, the first part is 0.</>, <><M>{r`\operatorname{Var}(Y \mid X = x) \le \operatorname{Var}(Y)`}</M> for every <M>x</M>.</>, <>Neither part can be negative.</>),
    verify: "A, B, D",
    solution: (
      <Solve
        idea={<>Read the two parts as sentences. First part: how much does <M>{r`Y`}</M> still vary <strong>inside</strong> the groups, on average? Second part: how much do the group averages differ <strong>from each other</strong>? If you know <M>{r`X`}</M>, only the first part is left.</>}
        choices={[
          <>If they’re independent, all groups have the same average. Nothing differs, so 0.</>,
          <>If <M>{r`Y`}</M> is a function of <M>{r`X`}</M>, then <M>{r`Y`}</M> is fixed as soon as you know <M>{r`X`}</M>. So nothing varies inside a group, and the first part is 0.</>,
          <>It holds on average, not for each value of <M>{r`X`}</M>. One group can be wilder than the whole.</>,
          <>One is an average of variances, the other is a variance. Neither can be negative.</>,
        ]}
        right="A, B, D"
        check={<>An example against C: let <M>{r`X`}</M> be 0 (calm) or 1 (crash) with <M>{r`P(X = 1) = 0.1`}</M>. In a calm market <M>{r`Y`}</M> is always 0, in a crash it’s 10 or <M>{r`-10`}</M>. Overall the variance is <M>{r`0.1 \cdot 100 = 10`}</M>. But given a crash it’s 100.</>}
      />
    ),
  },
  {
    id: "ce-b5", band: 2,
    statement: <>A coin&rsquo;s chance of heads is drawn uniformly from 0 to 1, and then the coin is flipped 10 times. Find the mean and the variance of the number of heads.</>,
    answer: r`5,\ \ 10`, verify: "5, 10",
    solution: (
      <Solve
        idea={<>Again two layers: first the coin’s chance <M>{r`P`}</M> is drawn, then the coin is flipped. Given <M>{r`P`}</M>, the count is binomial with mean <M>{r`10P`}</M> and variance <M>{r`10P(1 - P)`}</M>. You need the averages of <M>{r`P`}</M>, <M>{r`P^2`}</M> and the variance of <M>{r`P`}</M> for a uniform on 0 to 1: <M>{r`\tfrac12`}</M>, <M>{r`\tfrac13`}</M> and <M>{r`\tfrac{1}{12}`}</M>.</>}
        steps={[
          { do: <>Given <M>{r`P`}</M>, the mean is <M>{r`10P`}</M>. And <M>{r`P`}</M> is one half on average.</>, math: r`10 \cdot \frac12 = 5` },
          { do: <>First part of the variance: the average of <M>{r`10(P - P^2)`}</M>.</>, math: r`10\left(\frac12 - \frac13\right) = \frac{10}{6}` },
          { do: <>Second part: the variance of <M>{r`10P`}</M>.</>, math: r`100 \cdot \frac{1}{12} = \frac{50}{6}` },
          { do: <>Add both parts.</>, math: r`\frac{10}{6} + \frac{50}{6} = 10` },
        ]}
        check={<>It turns out that all 11 counts from 0 to 10 are equally likely here. Such a variable has the variance <M>{r`\tfrac{11^2 - 1}{12} = 10`}</M>. A coin that’s known to be fair would have only <M>{r`10 \cdot \tfrac14 = 2.5`}</M>.</>}
      />
    ),
  },
  {
    id: "ce-b6", band: 2, many: true,
    statement: <>You predict <M>Y</M> and pay the squared miss. Which are true?</>,
    options: opts(<>Without any information, the best guess is <M>{r`E[Y]`}</M>.</>, <>If you know <M>X</M>, the best guess is <M>{r`E[Y \mid X]`}</M>.</>, <>The miss <M>{r`Y - E[Y \mid X]`}</M> averages 0 for every value of <M>X</M>.</>, <>The miss <M>{r`Y - E[Y \mid X]`}</M> is always independent of <M>X</M>.</>),
    verify: "A, B, C",
    solution: (
      <Solve
        idea={<>If you’re punished by the <strong>squared</strong> miss, the best guess is always the average: without information the overall average, with information the average in that situation. The misses then balance out in every group. But balanced doesn’t mean equally large.</>}
        choices={[
          <>The average squared distance from <M>{r`c`}</M> is <M>{r`\operatorname{Var}(Y) + (E[Y] - c)^2`}</M>. It’s smallest at <M>{r`c = E[Y]`}</M>.</>,
          <>Inside the group with this <M>{r`X`}</M>, you’re again looking for one number with the smallest mean squared error. By the same argument as before it’s the mean, and here that’s <M>{r`E[Y \mid X]`}</M>.</>,
          <>In each group you subtract that group’s own average. So what’s left averages 0.</>,
          <>The <strong>size</strong> of the miss can depend on <M>{r`X`}</M>. Expensive houses are harder to price than cheap ones.</>,
        ]}
        right="A, B, C"
        check={<>For D, take a calm group in which <M>{r`Y`}</M> is always 0, and a wild group in which <M>{r`Y`}</M> is 10 or <M>{r`-10`}</M>. The best guess is 0 in both. The miss is 0 in the first group and 10 in size in the second. So the miss does tell you something about <M>{r`X`}</M>.</>}
      />
    ),
  },
  {
    id: "ce-b7", band: 2,
    statement: <>Two fair dice are rolled and the total is 8. Find the mean and the variance of the first die now.</>,
    answer: r`4,\ \ 2`, verify: "4, 2",
    solution: (
      <Solve
        idea={<>“The total is 8” throws away most of the 36 pairs. List the pairs that are left. They’re still equally likely, so you have a small new world in which you can find the mean and variance of the first die.</>}
        steps={[
          { do: <>Only these five pairs have the total 8, and they’re equally likely.</>, math: r`(2, 6), \ (3, 5), \ (4, 4), \ (5, 3), \ (6, 2)` },
          { do: <>The first die is 2, 3, 4, 5 or 6, each with <M>{r`\tfrac15`}</M>. The mean:</>, math: r`\frac{2 + 3 + 4 + 5 + 6}{5} = 4` },
          { do: <>The variance: squared distances from 4.</>, math: r`\frac{4 + 1 + 0 + 1 + 4}{5} = 2` },
        ]}
        check={<>The two dice are alike, so given the total they must have the same average, and the two averages add up to 8. So 4 each. And for 5 values in a row the variance is <M>{r`\tfrac{5^2 - 1}{12} = 2`}</M>.</>}
      />
    ),
  },
  {
    id: "ce-b8", band: 2, many: true,
    statement: <><M>S</M> is the total of <M>N</M> independent amounts, each with mean <M>{r`\mu`}</M> and variance <M>{r`\sigma^2`}</M>, and <M>N</M> is random and independent of
      them. Which are true?</>,
    options: opts(<M>{r`E[S] = E[N]\,\mu`}</M>, <>If every amount is exactly <M>{r`\mu`}</M>, then <M>{r`\operatorname{Var}(S) = \operatorname{Var}(N)\,\mu^2`}</M>.</>, <>If <M>N</M> is always the same, then <M>{r`\operatorname{Var}(S) = N\sigma^2`}</M>.</>, <><M>{r`\operatorname{Var}(S) = E[N]\,\sigma^2`}</M>, whatever <M>N</M> does.</>),
    verify: "A, B, C",
    solution: (
      <Solve
        idea={<>Everything follows from one formula: <M>{r`\operatorname{Var}(S) = E[N]\sigma^2 + \operatorname{Var}(N)\mu^2`}</M>. The first part is the spread of the amounts themselves. The second is the spread that comes from not knowing <strong>how many</strong> there will be.</>}
        choices={[
          <>If you know that there are <M>{r`N`}</M> amounts, the sum has the mean <M>{r`N\mu`}</M>. Now average over <M>{r`N`}</M>, and you get <M>{r`E[N]\,\mu`}</M>.</>,
          <>Then <M>{r`\sigma^2 = 0`}</M>, and only the second part is left. Directly: <M>{r`S = N\mu`}</M>, so <M>{r`\operatorname{Var}(S) = \mu^2\operatorname{Var}(N)`}</M>.</>,
          <>Then <M>{r`\operatorname{Var}(N) = 0`}</M>, and only the first part is left. That’s the usual rule for a sum.</>,
          <>It leaves out the second part. It’s only right if <M>{r`N`}</M> is fixed or <M>{r`\mu = 0`}</M>.</>,
        ]}
        right="A, B, C"
        check={<>Take <M>{r`N`}</M> equal to 0 or 2 with a half each, and every amount exactly 1. Then <M>{r`S`}</M> is 0 or 2, with the variance 1. D would say <M>{r`E[N] \cdot 0 = 0`}</M>. The formula says <M>{r`0 + 1 \cdot 1 = 1`}</M>.</>}
      />
    ),
  },
  {
    id: "ce-c1", band: 3,
    statement: <>A stick of length 1 is broken at a random point and you keep the left piece. You break that at a random point and keep the left piece, and then once more. Find the mean and the
      variance of the length you have after three breaks.</>,
    hints: [<span key="1">Don&rsquo;t look for the density. What does one break do to the average length? To the average <em>squared</em> length?</span>, <span key="2">The length is a product of three independent uniform numbers.</span>],
    answer: r`\tfrac18,\ \ \tfrac{37}{1728}`, verify: "1/8, 37/1728",
    technique: "follow the mean and the mean square through each stage",
    solution: (
      <Solve
        idea={<>Each break multiplies the length by a random number that’s uniform on 0 to 1. Such a number has the average <M>{r`\tfrac12`}</M>, and its square has the average <M>{r`\tfrac13`}</M>. The breaks are independent, so for a product of three you multiply the averages. Do it for the length and for its square.</>}
        steps={[
          { do: <>The average length after three breaks.</>, math: r`\left(\frac12\right)^3 = \frac18` },
          { do: <>The average of the squared length.</>, math: r`\left(\frac13\right)^3 = \frac{1}{27}` },
          { do: <>The variance: average of the square, minus the square of the average.</>, math: r`\frac{1}{27} - \frac{1}{64} = \frac{64 - 27}{1728} = \frac{37}{1728}` },
        ]}
        check={<>The standard deviation is <M>{r`\sqrt{0.0214} = 0.146`}</M>, larger than the mean of 0.125. That fits the picture: most of the pieces are tiny, and a few are still long.</>}
      />
    ),
  },
  {
    id: "ce-c2", band: 3,
    statement: <>You roll a die until the first six and add up everything you rolled, including the six. What is the expected total? What is it, given that you needed exactly 3 rolls?</>,
    hints: [<span key="1">Once you know the number of rolls, what do you know about the earlier ones?</span>, <span key="2">Every roll before the last is a 1, 2, 3, 4 or 5. What does such a roll average?</span>],
    answer: r`21,\ \ 12`, verify: "21, 12",
    technique: "condition on the number of rolls",
    solution: (
      <Solve
        idea={<>If you know that it took <M>{r`N`}</M> rolls, you know something about them: the first <M>{r`N - 1`}</M> were <strong>not</strong> sixes, so each averages <M>{r`\tfrac{1 + 2 + 3 + 4 + 5}{5} = 3`}</M>, and the last one is a six. So write the total for a given <M>{r`N`}</M>, and then average over <M>{r`N`}</M>.</>}
        steps={[
          { do: <>Given <M>{r`N`}</M> rolls, the last is a six, and the others are 1 to 5 with the average 3.</>, math: r`3(N - 1) + 6` },
          { do: <>For exactly 3 rolls, put in <M>{r`N = 3`}</M>.</>, math: r`3 \cdot 2 + 6 = 12` },
          { do: <>On average it takes <M>{r`\tfrac{1}{1/6} = 6`}</M> rolls. Put that in.</>, math: r`3 \cdot 5 + 6 = 21` },
        ]}
        check={<>A short cut gives the same overall: 6 rolls with 3.5 on average, <M>{r`6 \cdot 3.5 = 21`}</M>. But careful: for a <strong>given</strong> <M>{r`N`}</M> the short cut is wrong: <M>{r`3 \cdot 3.5 = 10.5`}</M> isn’t 12, because you know that there was exactly one six and that it came last.</>}
      />
    ),
  },
  {
    id: "ce-c3", band: 3,
    statement: <><M>X</M> and <M>Y</M> are independent Poisson counts. Find <M>{r`E[X \mid X + Y = 10]`}</M> if both have rate 3, and if <M>X</M> has rate 2 and <M>Y</M> has rate 3.</>,
    hints: [<span key="1">For the first, don&rsquo;t calculate. What does the sum say about each of two alike variables?</span>, <span key="2">For the second, remember what a known total does to two Poisson streams.</span>],
    answer: r`5,\ \ 4`, verify: "5, 4",
    technique: "symmetry, then the binomial inside a joined stream",
    solution: (
      <Solve
        idea={<>If the two are alike, symmetry does all the work: given the total, neither has a claim to more, so each gets half. If the rates differ, each single event of the total belongs to <M>{r`X`}</M> with chance <M>{r`\tfrac{\text{rate of } X}{\text{both rates}}`}</M>. So <M>{r`X`}</M> gets that share.</>}
        steps={[
          { do: <>Equal rates: the two averages are equal and add up to 10.</>, math: r`\frac{10}{2} = 5` },
          { do: <>Rates 2 and 3: each event is from <M>{r`X`}</M> with chance</>, math: r`\frac{2}{2 + 3} = \frac25` },
          { do: <>So of 10 events, this many come from <M>{r`X`}</M> on average:</>, math: r`10 \cdot \frac25 = 4` },
        ]}
        check={<>The second rule covers the first case as well: <M>{r`10 \cdot \tfrac{3}{3 + 3} = 5`}</M>. And the symmetry argument works for <strong>any</strong> two independent variables with the same distribution, Poisson or not.</>}
      />
    ),
  },
  {
    id: "ce-c4", band: 3,
    statement: <>A post is shared by 0, 1 or 2 new people with chances <M>{r`\tfrac14, \tfrac12, \tfrac14`}</M>, and each of them passes it on in the same way, independently. It starts with one
      person. Find the mean and the variance of the number of people reached in the third round.</>,
    hints: [<span key="1">Round <M>{r`n + 1`}</M> is a random number of random things, and that number is the size of round <M>n</M>.</span>, <span key="2">Write the variance of the next round in terms of this one. With a mean of 1 per person it&rsquo;s very simple.</span>],
    answer: r`1,\ \ \tfrac32`, verify: "1, 3/2",
    technique: "one round at a time, with the two rules",
    solution: (
      <Solve
        idea={<>First look at one person: how many do they reach, with what mean and variance? Then go from round to round. The people of the next round are a sum with a random number of terms, so the rule <M>{r`\operatorname{Var} = E[N]\sigma^2 + \operatorname{Var}(N)\mu^2`}</M> applies in each round.</>}
        steps={[
          { do: <>The mean number that one person brings in: each value times its chance.</>, math: r`0 \cdot \frac14 + 1 \cdot \frac12 + 2 \cdot \frac14 = 1` },
          { do: <>The variance: average of the squares minus the squared mean.</>, math: r`(0 + \frac12 + 4 \cdot \frac14) - 1^2 = \frac32 - 1 = \frac12` },
          { do: <>The mean is multiplied by 1 in every round, so it stays 1.</>, math: r`1` },
          { do: <>The variance grows by <M>{r`1 \cdot \tfrac12`}</M> in each round, and the old variance is carried on with the factor <M>{r`1^2`}</M>.</>, math: r`V_1 = \frac12, \qquad V_2 = \frac12 + \frac12 = 1, \qquad V_3 = 1 + \frac12 = \frac32` },
        ]}
        check={<>The mean stays the same and the variance keeps growing. So most posts die out, and a few spread far. That the average is 1 doesn’t mean that a typical post lives on.</>}
      />
    ),
  },
];
