import { RowTable } from "@/components/dbDraw";
import { Solve } from "@/components/Solve";
import { M } from "@/components/Math";
import { opts } from "@/components/opts";
import type { Problem } from "@/components/Practice";

// Practice set for math-foundations/poisson. Recomputed from long sums of the mass function in
// scripts/alg_cases/poiss.py.
const r = String.raw;

export const POISSON_PROBLEMS: Problem[] = [
  {
    id: "po-a1", band: 1,
    statement: <><M>X</M> is Poisson with rate 2. Find <M>{r`P(X = 0)`}</M> and <M>{r`P(X \le 1)`}</M> to four decimal places.</>,
    answer: r`0.1353,\ \ 0.4060`, verify: "0.1353, 0.4060",
    solution: (
      <Solve
        idea={<>A <strong>Poisson</strong> count is for things that happen at random moments with a known average rate <M>{r`\lambda`}</M>: calls, faults, visitors. Its chances are <M>{r`P(X = k) = e^{-\lambda}\tfrac{\lambda^k}{k!}`}</M>. For <M>{r`k = 0`}</M> only <M>{r`e^{-\lambda}`}</M> is left, because <M>{r`\lambda^0 = 1`}</M> and <M>{r`0! = 1`}</M>.</>}
        steps={[
          { do: <><M>{r`k = 0`}</M> with <M>{r`\lambda = 2`}</M>.</>, math: r`P(X = 0) = e^{-2} \approx 0.1353` },
          { do: <>Now put <M>{r`k = 1`}</M> into the formula.</>, math: r`P(X = 1) = e^{-2} \cdot \frac{2^1}{1!} = 2e^{-2} \approx 0.2707` },
          { do: <>“At most 1” means 0 or 1. So add the two.</>, math: r`0.1353 + 0.2707 = 0.4060` },
        ]}
        check={<>Each bar is the one before it times <M>{r`\tfrac{\lambda}{k}`}</M>. So the bar at 1 is twice the bar at 0, and the two together are 3 times the first: <M>{r`3 \cdot 0.13534 = 0.4060`}</M>.</>}
      />
    ),
  },
  {
    id: "po-a2", band: 1,
    statement: <><M>X</M> is Poisson with mean 5. What is its standard deviation (two decimal places)? What is <M>{r`E[X^2]`}</M>?</>,
    answer: r`2.24,\ \ 30`, verify: "2.24, 30",
    solution: (
      <Solve
        idea={<>The Poisson distribution has one special property: its variance equals its mean, both are <M>{r`\lambda`}</M>. The standard deviation is the <strong>root</strong> of that. And from variance and mean you get <M>{r`E[X^2]`}</M> by reading the formula for the variance backwards.</>}
        steps={[
          { do: <>The variance is 5, so the standard deviation is</>, math: r`\sqrt5 \approx 2.24` },
          { do: <>From <M>{r`\operatorname{Var}(X) = E[X^2] - E[X]^2`}</M>:</>, math: r`E[X^2] = 5 + 5^2 = 30` },
        ]}
        check={<>Watch the units: the mean and the standard deviation can be compared, the variance is a squared quantity. That it equals the mean as a number is a special feature of counts. With mean 5, most results lie between <M>{r`5 - 2.24`}</M> and <M>{r`5 + 2.24`}</M>, so 3 to 7.</>}
      />
    ),
  },
  {
    id: "po-a3", band: 1,
    statement: <>Taxis pass a corner at random, 12 per hour on average. What is the chance that exactly 3 pass in the next 10 minutes? Give four decimal
      places.</>,
    answer: r`0.1804`, verify: "0.1804",
    solution: (
      <Solve
        idea={<>The rate has to fit the <strong>time window</strong>. 12 per hour is the average for an hour. For 10 minutes, a sixth of that, it’s a sixth of the taxis. Then use the Poisson formula with the new rate.</>}
        steps={[
          { do: <>10 minutes are a sixth of an hour. So the rate is a sixth of 12.</>, math: r`\lambda = 12 \cdot \frac{10}{60} = 2` },
          { do: <>Put <M>{r`k = 3`}</M> into the formula.</>, math: r`e^{-2} \cdot \frac{2^3}{3!} = e^{-2} \cdot \frac86` },
          { do: <>Work it out: <M>{r`e^{-2} \approx 0.135335`}</M>, and <M>{r`\frac{2^3}{3!} = \frac86`}</M>.</>, math: r`0.135335 \cdot 1.33333 \approx 0.1804` },
        ]}
        check={<>The first bars for rate 2 are 0.1353, 0.2707, 0.2707, 0.1804. Three taxis are one more than the average, so this should be common but not the most likely. If you used 12 as the rate, you’d get 0.0018, the chance of only 3 taxis in a whole hour.</>}
      />
    ),
  },
  {
    id: "po-a4", band: 1, many: true,
    statement: <><M>X</M> is Poisson with rate 4. Which are true?</>,
    options: opts(<>Its mean and variance are equal.</>, <>There is no largest value it can take.</>, <><M>{r`X/2`}</M> is Poisson with rate 2.</>, <M>{r`P(X = 3) = P(X = 4)`}</M>),
    verify: "A, B, D",
    solution: (
      <Solve
        idea={<>Collect what you know about a Poisson count: mean and variance are both <M>{r`\lambda`}</M>, it can take every whole number from 0 on, and each bar is the one before times <M>{r`\tfrac{\lambda}{k}`}</M>. If you halve it, it isn’t a count any more.</>}
        choices={[
          <>For a Poisson variable, one number does both jobs: the rate is the mean and also the variance. So both are 4.</>,
          <>Large values get more and more unlikely, but none has the chance 0. So there’s no largest one.</>,
          <><M>{r`\tfrac X2`}</M> can be 0.5 or 1.5, and a count can’t. Its mean is 2 and its variance is <M>{r`\tfrac44 = 1`}</M>, so they aren’t equal either.</>,
          <>From one value to the next, multiply by the rate and divide by the new number: <M>{r`P(4) = P(3) \cdot \tfrac44 = P(3)`}</M>. So the two are equal.</>,
        ]}
        right="A, B, D"
        check={<>For D in numbers: <M>{r`e^{-4}\tfrac{64}{6} = 0.1954`}</M> and <M>{r`e^{-4}\tfrac{256}{24} = 0.1954`}</M>. What does have rate 2 is the count in half the time, or the count if you keep each event only with chance a half.</>}
      />
    ),
  },
  {
    id: "po-a5", band: 1,
    statement: <>One hour in five has no customers at all. If customers arrive as a Poisson stream, what is the average number per hour, and what is the
      chance of exactly one in an hour? Give four decimal places.</>,
    answer: r`1.6094,\ \ 0.3219`, verify: "1.6094, 0.3219",
    solution: (
      <Solve
        idea={<>“No customers at all” is the simplest Poisson bar: <M>{r`P(X = 0) = e^{-\lambda}`}</M>. So from the chance of an empty hour you get the rate, with a logarithm. That’s a handy trick for real data.</>}
        steps={[
          { do: <>One hour in five is empty.</>, math: r`e^{-\lambda} = 0.2` },
          { do: <>Take the logarithm of both sides.</>, math: r`\lambda = -\ln 0.2 = \ln 5 \approx 1.6094` },
          { do: <>Now put <M>{r`k = 1`}</M> into the formula. <M>{r`e^{-\lambda}`}</M> is known to be 0.2.</>, math: r`P(X = 1) = \lambda e^{-\lambda} = 1.6094 \cdot 0.2 \approx 0.3219` },
        ]}
        check={<>Put the rate back: <M>{r`e^{-1.6094} = 0.2`}</M>. And 0 or 1 customers together have <M>{r`0.2 + 0.322 = 0.522`}</M>, which fits an average of 1.6.</>}
      />
    ),
  },
  {
    id: "po-b1", band: 2,
    statement: <>A factory makes 250 chips, each faulty with probability 0.004, independently. Use a Poisson stand-in to find the chance of at most one
      faulty chip, to three decimal places.</>,
    answer: r`0.736`, verify: "0.736",
    solution: (
      <Solve
        idea={<>Many tries, each with a tiny chance: then the binomial is almost a Poisson with <M>{r`\lambda = np`}</M>, and that’s much easier to work out. The rule of thumb: <M>{r`n`}</M> large, <M>{r`p`}</M> small, <M>{r`np`}</M> moderate.</>}
        steps={[
          { do: <>The rate of the stand-in is tries times chance.</>, math: r`\lambda = 250 \cdot 0.004 = 1` },
          { do: <>“At most one” means none or one. Take out the common <M>{r`e^{-1}`}</M>.</>, math: r`e^{-1}\left(1 + \frac{1}{1!}\right) = 2e^{-1}` },
          { do: <>Put in <M>{r`e^{-1} \approx 0.36788`}</M>.</>, math: r`2 \cdot 0.36788 \approx 0.736` },
        ]}
        check={<>The exact binomial values are <M>{r`0.996^{250} = 0.3671`}</M> and <M>{r`250 \cdot 0.004 \cdot 0.996^{249} = 0.3686`}</M>, together 0.7357. The stand-in gives 0.7358.</>}
      />
    ),
  },
  {
    id: "po-b2", band: 2,
    statement: <><M>X</M> and <M>Y</M> are independent Poisson counts with rates 2 and 3. Find <M>{r`P(X + Y = 4)`}</M> and{" "}
      <M>{r`P(X = 1 \mid X + Y = 4)`}</M> to four decimal places.</>,
    answer: r`0.1755,\ \ 0.3456`, verify: "0.1755, 0.3456",
    solution: (
      <Solve
        idea={<>Two independent Poisson streams together are one Poisson stream, and the rates add up. And the other way round: if you know the total, each event came from the first stream with chance <M>{r`\tfrac{\lambda_1}{\lambda_1 + \lambda_2}`}</M>, independently. So <strong>given the total</strong>, it’s a binomial.</>}
        steps={[
          { do: <>Two independent Poisson counts together are Poisson again. The rates add.</>, math: r`2 + 3 = 5` },
          { do: <>Put <M>{r`k = 4`}</M> into the formula with the rate 5.</>, math: r`e^{-5} \cdot \frac{5^4}{4!} = 0.0067379 \cdot \frac{625}{24} \approx 0.1755` },
          { do: <>Given 4 events, each is from <M>{r`X`}</M> with chance <M>{r`\tfrac25`}</M>. Exactly one of the 4:</>, math: r`\binom41 \cdot \frac25 \cdot \left(\frac35\right)^3 = 4 \cdot 0.4 \cdot 0.216 = 0.3456` },
        ]}
        check={<>The long way for the second: <M>{r`P(X = 1) \cdot P(Y = 3) = 2e^{-2} \cdot \tfrac{27}{6}e^{-3} = 9e^{-5}`}</M>. Divide by <M>{r`\tfrac{625}{24}e^{-5}`}</M>: <M>{r`\tfrac{9 \cdot 24}{625} = 0.3456`}</M>.</>}
      />
    ),
  },
  {
    id: "po-b3", band: 2,
    statement: <>A shop sells on average 2 lamps a week, and sales are Poisson. What is the smallest stock for which the chance of running short during the
      week (more than the stock is asked for) stays below 5%?</>,
    answer: r`5`, verify: "5",
    solution: (
      <Solve
        idea={<>You run short if the demand is <strong>above</strong> the stock. So you need the smallest stock <M>{r`s`}</M> with <M>{r`P(X > s) < 0.05`}</M>, or <M>{r`P(X \le s) > 0.95`}</M>. Build the bars one after the other, each from the one before by <M>{r`\tfrac{2}{k}`}</M>, and add them up as you go.</>}
        steps={[
          { do: <>Start with <M>{r`e^{-2} = 0.1353`}</M> and multiply by <M>{r`\tfrac21, \tfrac22, \tfrac23, \tfrac24, \tfrac25`}</M>.</>, why: <><RowTable cols="lamps chance total" rows="0 0.1353 0.1353 | 1 0.2707 0.4060 | 2 0.2707 0.6767 | 3 0.1804 0.8571 | 4 0.0902 0.9473 | 5 0.0361 0.9834" /></> },
          { do: <>With a stock of 4 you run short this often.</>, math: r`1 - 0.9473 = 0.0527`, why: <>Just above 5%. Not good enough.</> },
          { do: <>With a stock of 5.</>, math: r`1 - 0.9834 = 0.0166`, why: <>Below 5%. So 5 lamps.</> },
        ]}
        check={<>The mean is 2 and the standard deviation <M>{r`\sqrt2 \approx 1.41`}</M>. Two standard deviations above the mean is <M>{r`2 + 2.83 = 4.83`}</M>. So 5 is a sensible stock, much more than the average demand.</>}
      />
    ),
  },
  {
    id: "po-b4", band: 2, many: true,
    statement: <>Visitors arrive as a Poisson stream at 10 per hour, and each buys something with probability 0.3, independently. Which are true for one
      hour?</>,
    options: opts(<>The number of buyers is Poisson with rate 3.</>, <>The number of buyers and the number of non-buyers are independent.</>, <>If exactly 10 visitors came, the number of buyers is Poisson with rate 3.</>, <>The number of buyers has variance 2.1.</>),
    verify: "A, B",
    solution: (
      <Solve
        idea={<>If you sort the events of a Poisson stream at random into two boxes, each box gets a Poisson stream of its own, and the two are independent. But that’s only true if the <strong>total isn’t known</strong>. If you know that exactly 10 came, the buyers are a binomial count.</>}
        choices={[
          <>If you keep each event of a Poisson stream with a fixed chance, the ones you keep are a Poisson stream again. Its rate is <M>{r`10 \cdot 0.3 = 3`}</M> per hour.</>,
          <>That’s the surprising part of the splitting rule: many buyers say nothing about the number of non-buyers.</>,
          <>With exactly 10 visitors, there can’t be more than 10 buyers. It’s binomial with 10 tries and 0.3.</>,
          <>2.1 is the variance of the binomial in C, <M>{r`10 \cdot 0.3 \cdot 0.7`}</M>. In a random hour the count is Poisson, and its variance is its rate, 3.</>,
        ]}
        right="A, B"
        check={<>Is it plausible that 3 is larger than 2.1? In a random hour two things are uncertain: how many come, and who buys. If the 10 is fixed, only the second is left. So the variance must be smaller then.</>}
      />
    ),
  },
  {
    id: "po-b5", band: 2,
    statement: <><M>X</M> is Poisson with rate 1. Find <M>{r`E[2^X]`}</M> and <M>{r`E\!\left[\tfrac{1}{X+1}\right]`}</M> to four decimal places.</>,
    answer: r`2.7183,\ \ 0.6321`, verify: "2.7183, 0.6321",
    solution: (
      <Solve
        idea={<>To average a function of <M>{r`X`}</M>, multiply its value by the chance and add over all <M>{r`k`}</M>. With the Poisson chances you get a sum with <M>{r`k!`}</M> below, and that’s nearly always the series of <M>{r`e^x`}</M>. So the art is to recognise it.</>}
        steps={[
          { do: <>First: put <M>{r`2^k`}</M> into the sum.</>, math: r`e^{-1}\sum_k \frac{2^k}{k!} = e^{-1} \cdot e^2 = e \approx 2.7183` },
          { do: <>Second: put <M>{r`\tfrac{1}{k + 1}`}</M> in. Below stands <M>{r`(k + 1) \cdot k!`}</M>, and that’s <M>{r`(k + 1)!`}</M>.</>, math: r`e^{-1}\sum_{k \ge 0} \frac{1}{(k + 1)!}` },
          { do: <>That sum is <M>{r`\tfrac{1}{1!} + \tfrac{1}{2!} + \cdots`}</M>, the series of <M>{r`e`}</M> without its first term, 1.</>, math: r`e^{-1}(e - 1) = 1 - e^{-1} \approx 0.6321` },
        ]}
        check={<>Add a few terms of the second: <M>{r`0.3679(1 + 0.5 + 0.1667 + 0.0417 + 0.0083) = 0.6315`}</M>. And neither is what you’d get by putting the mean in: <M>{r`2^1 = 2`}</M> and <M>{r`\tfrac{1}{1 + 1} = 0.5`}</M>.</>}
      />
    ),
  },
  {
    id: "po-b6", band: 2, many: true,
    statement: <><M>X</M> is Poisson with rate <M>{r`\lambda`}</M>. Which are true for every <M>{r`\lambda > 0`}</M>?</>,
    options: opts(<M>{r`P(X \ge 1) \le \lambda`}</M>, <M>{r`P(X = 1) \le \tfrac1e`}</M>, <>Doubling <M>{r`\lambda`}</M> halves <M>{r`P(X = 0)`}</M>.</>, <M>{r`P(X \le \lambda) = \tfrac12`}</M>),
    verify: "A, B",
    solution: (
      <Solve
        idea={<>Write each probability as a function of <M>{r`\lambda`}</M>, and then ask where it’s largest or how it changes. <M>{r`P(X = 0) = e^{-\lambda}`}</M> and <M>{r`P(X = 1) = \lambda e^{-\lambda}`}</M>.</>}
        choices={[
          <><M>{r`P(X \ge 1) = 1 - e^{-\lambda}`}</M>. The curve <M>{r`e^{-\lambda}`}</M> lies above its tangent <M>{r`1 - \lambda`}</M>, so <M>{r`1 - e^{-\lambda} \le \lambda`}</M>.</>,
          <><M>{r`\lambda e^{-\lambda}`}</M> has the slope <M>{r`e^{-\lambda}(1 - \lambda)`}</M>, so it’s largest at <M>{r`\lambda = 1`}</M>, and there it’s <M>{r`\tfrac1e`}</M>.</>,
          <><M>{r`e^{-2\lambda} = (e^{-\lambda})^2`}</M>. The probability gets <strong>squared</strong>, not halved.</>,
          <>The mean isn’t the median. For <M>{r`\lambda = 1`}</M>: <M>{r`P(X \le 1) = 2e^{-1} = 0.736`}</M>.</>,
        ]}
        right="A, B"
        check={<>Put in <M>{r`\lambda = 0.5`}</M>. A: <M>{r`1 - 0.6065 = 0.3935 \le 0.5`}</M>. B: <M>{r`0.5 \cdot 0.6065 = 0.303 \le 0.368`}</M>. C: doubling to 1 gives 0.3679, and <M>{r`0.6065^2 = 0.3679`}</M>, while half of 0.6065 would be 0.303.</>}
      />
    ),
  },
  {
    id: "po-b7", band: 2, many: true,
    statement: <>Letters arrive as a Poisson stream at 2 an hour, starting at 9:00. Which are true?</>,
    options: opts(<>The counts for 9 to 10 and for 10 to 11 are independent.</>, <>The counts for 9 to 10 and for 9 to 11 are independent.</>, <>If exactly one letter came between 9 and 11, it came before 10 with probability <M>{r`\tfrac12`}</M>.</>, <>The first letter comes after 10 with probability <M>{r`e^{-2}`}</M>.</>),
    verify: "A, C, D",
    solution: (
      <Solve
        idea={<>In a Poisson stream, <strong>separate</strong> time windows are independent. Overlapping ones aren’t. An empty window of length <M>{r`t`}</M> has the chance <M>{r`e^{-\text{rate} \cdot t}`}</M>. And if you know how many events came, their places are spread evenly over the window.</>}
        choices={[
          <>The two hours don’t overlap. In a Poisson stream, what happens in one stretch of time says nothing about another. So the counts are independent.</>,
          <>9 to 11 contains 9 to 10. If five letters came in the first hour, there are at least five in the two hours.</>,
          <>One letter in two hours, placed evenly: it’s in the first hour with a half.</>,
          <>No letter before 10 is an empty window of one hour: <M>{r`e^{-2 \cdot 1} = e^{-2}`}</M>.</>,
        ]}
        right="A, C, D"
        check={<>C with the formula: one in the first hour and none in the second is <M>{r`2e^{-2} \cdot e^{-2} = 2e^{-4}`}</M>. Exactly one in two hours, with rate 4, is <M>{r`4e^{-4}`}</M>. The share is <M>{r`\tfrac24 = \tfrac12`}</M>.</>}
      />
    ),
  },
  {
    id: "po-c1", band: 3,
    statement: <><M>X</M> is Poisson with rate 1. What is the chance that <M>X</M> is even (0 included)? Give four decimal places.</>,
    hints: [<span key="1">You want every other term of the exponential series.</span>, <span key="2">Compare the series for <M>{r`e^{\lambda}`}</M> and <M>{r`e^{-\lambda}`}</M>. What happens when you add them?</span>],
    answer: r`0.5677`, verify: "0.5677",
    technique: "add the series for the exponential of plus and minus the rate",
    solution: (
      <Solve
        idea={<>The even bars are <M>{r`k = 0, 2, 4, \ldots`}</M>. The series of <M>{r`e^\lambda`}</M> has all powers, and that of <M>{r`e^{-\lambda}`}</M> has the same with a minus at every odd one. So add the two: the odd ones cancel, and the even ones are doubled.</>}
        steps={[
          { do: <>In the series for <M>{r`e^\lambda`}</M>, keep only the even powers. The odd ones cancel if you add <M>{r`e^{-\lambda}`}</M>.</>, math: r`1 + \frac{\lambda^2}{2!} + \frac{\lambda^4}{4!} + \cdots = \frac{e^{\lambda} + e^{-\lambda}}{2}` },
          { do: <>Multiply by the <M>{r`e^{-\lambda}`}</M> from the Poisson formula.</>, math: r`P(\text{even}) = \frac{1 + e^{-2\lambda}}{2}` },
          { do: <>Put in <M>{r`\lambda = 1`}</M>. <M>{r`e^{-2} \approx 0.135335`}</M>.</>, math: r`\frac{1 + 0.135335}{2} \approx 0.5677` },
        ]}
        check={<>Add the first bars: <M>{r`e^{-1}\left(1 + \tfrac12 + \tfrac{1}{24}\right) = 0.3679 \cdot 1.54167 = 0.5671`}</M>. The next one adds 0.0005. For a large rate the answer goes to a half, as you’d expect.</>}
      />
    ),
  },
  {
    id: "po-c2", band: 3,
    statement: <>A nest is only noticed if it has at least one egg. The number of eggs in a nest is Poisson with rate 2. Among nests that are noticed, what
      share have exactly one egg, and what is the average number of eggs? Give four decimal places.</>,
    hints: [<span key="1">Condition on &ldquo;not zero&rdquo;. What does that divide every bar by?</span>, <span key="2">For the average, the zeros never contributed anything to the sum.</span>],
    answer: r`0.3130,\ \ 2.3130`, verify: "0.3130, 2.3130",
    technique: "drop the zero and rescale; the sum for the mean hasn't changed",
    solution: (
      <Solve
        idea={<>The empty nests are left out, so you only look at the others. That’s a condition: divide by the chance of being noticed, <M>{r`1 - P(X = 0)`}</M>. For the average, think about what the empty nests contributed: they added 0 eggs. So the total number of eggs stays, and only the number of nests gets smaller.</>}
        steps={[
          { do: <>The chance of being noticed.</>, math: r`1 - e^{-2} \approx 0.8647` },
          { do: <>Exactly one egg, among those.</>, math: r`\frac{2e^{-2}}{1 - e^{-2}} = \frac{0.27067}{0.86466} \approx 0.3130` },
          { do: <>The average number of eggs.</>, math: r`\frac{2}{1 - e^{-2}} = \frac{2}{0.86466} \approx 2.3130` },
        ]}
        check={<>Take 1000 nests with 2000 eggs. About 135 are empty. The 865 others share all 2000 eggs: <M>{r`\tfrac{2000}{865} = 2.31`}</M>. So whoever counts only what they notice gets an average that’s too high.</>}
      />
    ),
  },
  {
    id: "po-c3", band: 3,
    statement: <>In a match, each team scores a Poisson number of goals with rate 1, independently. What is the chance of a draw? That the first team wins?
      Give four decimal places.</>,
    hints: [<span key="1">Add the chances of 0 : 0, 1 : 1, 2 : 2 and so on. How fast do they shrink?</span>, <span key="2">For the second part, don&rsquo;t add anything new. What do the two teams have in common?</span>],
    answer: r`0.3085,\ \ 0.3457`, verify: "0.3085, 0.3457",
    technique: "a fast series for the draw, symmetry for the win",
    solution: (
      <Solve
        idea={<>A draw is 0:0, 1:1, 2:2, and so on. The teams are independent, so the chance of <M>{r`k`}</M>:<M>{r`k`}</M> is the <strong>square</strong> of <M>{r`P(X = k)`}</M>. Add these squares until they’re tiny. For the win use symmetry: both teams are alike, so they share the rest equally.</>}
        steps={[
          { do: <>With rate 1, <M>{r`P(X = k) = \tfrac{e^{-1}}{k!}`}</M>. The squares:</>, math: r`e^{-2}\left(1 + 1 + \frac14 + \frac{1}{36} + \frac{1}{576} + \cdots\right)` },
          { do: <>Add up the bracket. The terms get small very quickly.</>, math: r`2.27951 + \cdots \approx 2.2796` },
          { do: <>Multiply by the <M>{r`e^{-2}`}</M> in front.</>, math: r`0.135335 \cdot 2.2796 \approx 0.3085` },
          { do: <>What’s left is shared by two equal teams.</>, math: r`\frac{1 - 0.3085}{2} \approx 0.3457` },
        ]}
        check={<>All three outcomes: <M>{r`0.3085 + 0.3457 + 0.3457 = 1.0`}</M> up to rounding. And the next term of the sum would be <M>{r`\tfrac{1}{14400}`}</M>, far too small to matter.</>}
      />
    ),
  },
  {
    id: "po-c4", band: 3,
    statement: <>Blue cars pass at 3 a minute and red ones at 1 a minute, two independent Poisson streams. What is the chance that the next two cars are both
      blue? How many blue cars do you expect to see before the first red one?</>,
    hints: [<span key="1">Forget the times. Look only at the order of the colours.</span>, <span key="2">Join the streams. Each car in the joined stream is blue with a fixed chance, independently of the others.</span>],
    answer: r`\tfrac9{16},\ \ 3`, verify: "9/16, 3",
    technique: "read the splitting rule backwards: the colours are independent tosses",
    solution: (
      <Solve
        idea={<>Put the two streams together: 4 cars a minute. Then forget the times and look only at the colours. Each car is blue with chance <M>{r`\tfrac34`}</M>, independently of the others. So it has become a question about a bent coin.</>}
        steps={[
          { do: <>Each car is blue in proportion to the rates. So the chance is</>, math: r`\frac{3}{3 + 1} = \frac34` },
          { do: <>The next two are both blue.</>, math: r`\frac34 \cdot \frac34 = \frac{9}{16}` },
          { do: <>The first red car is a wait with chance <M>{r`\tfrac14`}</M>. On average it’s car number</>, math: r`\frac{1}{1/4} = 4` },
          { do: <>The cars before it are all blue.</>, math: r`4 - 1 = 3` },
        ]}
        check={<>By the clock: the first red car takes 1 minute on average, and in one minute 3 blue cars pass on average. The same 3.</>}
      />
    ),
  },
];
