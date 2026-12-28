import { Solve } from "@/components/Solve";
import { M } from "@/components/Math";
import { opts } from "@/components/opts";
import type { Problem } from "@/components/Practice";

// Practice set for math-foundations/lln-and-clt. Recomputed in scripts/alg_cases/clt.py, where every normal
// estimate is also held against the exact distribution.
const r = String.raw;

export const CLT_PROBLEMS: Problem[] = [
  {
    id: "cl-a1", band: 1,
    statement: <>25 independent draws each have mean 50 and variance 100. Find the standard deviation of their average and of their sum.</>,
    answer: r`2,\ \ 50`, verify: "2, 50",
    solution: (
      <Solve
        idea={<>Independent draws partly cancel each other: one is too high, another too low. For a <strong>sum</strong> of <M>{r`n`}</M> draws the variances add, so the standard deviation grows only by the factor <M>{r`\sqrt n`}</M>. For the <strong>average</strong> you divide the sum by <M>{r`n`}</M>, so it shrinks by <M>{r`\sqrt n`}</M>.</>}
        steps={[
          { do: <>The standard deviation of one draw is the root of the variance.</>, math: r`\sigma = \sqrt{100} = 10` },
          { do: <>The average of 25 varies less, by the root of 25.</>, math: r`\frac{10}{\sqrt{25}} = \frac{10}{5} = 2` },
          { do: <>The sum of 25 varies more, by the root of 25.</>, math: r`10 \cdot \sqrt{25} = 50` },
        ]}
        check={<>The sum is 25 times the average, so its spread must be 25 times as large: <M>{r`25 \cdot 2 = 50`}</M>. And note that it’s not <M>{r`25 \cdot 10 = 250`}</M>: that would need all draws to be off in the same direction.</>}
      />
    ),
  },
  {
    id: "cl-a2", band: 1,
    statement: <>Packets weigh 500 grams on average, with standard deviation 12. What is the chance that the average of 36 packets is below 495? Give four decimal places.</>,
    answer: r`0.0062`, verify: "0.0062",
    solution: (
      <Solve
        idea={<>The average of 36 packets is nearly normal, with the same mean as one packet and a standard deviation that’s 6 times smaller. So find out how many of <strong>its</strong> standard deviations 495 lies below the mean. That’s <M>{r`z`}</M>. Then read the normal table.</>}
        steps={[
          { do: <>The standard deviation of the average.</>, math: r`\frac{12}{\sqrt{36}} = \frac{12}{6} = 2` },
          { do: <>How many of these is 495 below 500?</>, math: r`z = \frac{495 - 500}{2} = -2.5` },
          { do: <>Look up the area on the left of <M>{r`-2.5`}</M>.</>, math: r`\Phi(-2.5) \approx 0.0062` },
        ]}
        check={<>For a <strong>single</strong> packet 495 is nothing special: <M>{r`z = \tfrac{-5}{12} = -0.42`}</M>, and about a third of them weigh less. For an average of 36 it happens in 6 of 1000 cases. That’s how a factory notices that a machine is set wrong.</>}
      />
    ),
  },
  {
    id: "cl-a3", band: 1, many: true,
    statement: <>What does the central limit theorem say about many independent draws from one distribution with a finite variance?</>,
    options: opts(<>Their sum is nearly normal.</>, <>Each single draw becomes nearly normal.</>, <>The distribution has to be symmetric for it to work.</>, <>The average&rsquo;s standard deviation shrinks like <M>{r`1/\sqrt n`}</M>, and its shape is nearly normal.</>),
    verify: "A, D",
    solution: (
      <Solve
        idea={<>The central limit theorem is about <strong>sums and averages</strong> of many independent draws. Whatever the shape of a single draw, the shape of the sum comes close to the bell curve. It says nothing about the single draws, and it doesn’t ask for a special shape.</>}
        choices={[
          <>That’s just what the theorem says: add up many independent draws, and the sum has nearly the shape of a bell curve, whatever the single draws look like.</>,
          <>A die stays a die. Roll it a million times, and each roll is still 1 to 6 with equal chances.</>,
          <>Lopsided distributions take a larger <M>{r`n`}</M>, but they get there too.</>,
          <>The average is the sum divided by <M>{r`n`}</M>. Dividing doesn’t change the shape, only the scale.</>,
        ]}
        right="A, D"
        check={<>Two different facts are mixed in D. That the spread shrinks like <M>{r`\tfrac{1}{\sqrt n}`}</M> follows already from “variances add”. That the shape becomes a <strong>bell</strong> is what the theorem adds.</>}
      />
    ),
  },
  {
    id: "cl-a4", band: 1,
    statement: <>A fair coin is flipped 400 times. Estimate the chance of 190 to 210 heads, both included, to four decimal places.</>,
    answer: r`0.7063`, verify: "0.7063",
    solution: (
      <Solve
        idea={<>The number of heads is binomial, and for 400 flips that’s nearly a normal distribution. But the count takes only whole numbers, and each bar is 1 wide: the bar of 190 runs from 189.5 to 190.5. So if 190 and 210 are both <strong>in</strong>, go half a step further out on each side.</>}
        steps={[
          { do: <>Mean and standard deviation.</>, math: r`400 \cdot \frac12 = 200, \qquad \sqrt{400 \cdot \frac12 \cdot \frac12} = 10` },
          { do: <>The upper end with the half step.</>, math: r`z = \frac{210.5 - 200}{10} = 1.05` },
          { do: <>The lower end is just as far down.</>, math: r`z = -1.05` },
          { do: <>The area between <M>{r`-1.05`}</M> and 1.05.</>, math: r`\Phi(1.05) - \Phi(-1.05) = 2 \cdot 0.85314 - 1 \approx 0.7063` },
        ]}
        check={<>Within one standard deviation lies 68%. Here it’s a little more than one, so 70.6% fits. Without the half step you’d get 0.6827, clearly too little.</>}
      />
    ),
  },
  {
    id: "cl-a5", band: 1,
    statement: <>By what factor must you increase the number of cases to halve the standard deviation of an average? To make it ten times smaller?</>,
    answer: r`4,\ \ 100`, verify: "4, 100",
    solution: (
      <Solve
        idea={<>The standard deviation of an average is <M>{r`\tfrac{\sigma}{\sqrt n}`}</M>. The <M>{r`n`}</M> stands under a <strong>root</strong>. So to make the spread 2 times smaller, the root must become 2 times larger, and <M>{r`n`}</M> itself <M>{r`2^2 = 4`}</M> times.</>}
        steps={[
          { do: <>For half the spread, the root of <M>{r`n`}</M> must double. So <M>{r`n`}</M> grows fourfold.</>, math: r`\sqrt n \text{ times } 2 \quad\Rightarrow\quad n \text{ times } 2^2 = 4` },
          { do: <>For a tenth of it, the root must grow tenfold.</>, math: r`n \text{ times } 10^2 = 100` },
        ]}
        check={<>Take <M>{r`\sigma = 10`}</M>. With <M>{r`n = 25`}</M> the spread is 2, with <M>{r`n = 100`}</M> it’s 1, half as much. With <M>{r`n = 2500`}</M> it’s 0.2, a tenth. That’s why one more decimal place of accuracy costs a hundred times as much data.</>}
      />
    ),
  },
  {
    id: "cl-b1", band: 2,
    statement: <>A lift is safe up to 2835 kg. 36 people get in, and their weights have mean 75 kg and standard deviation 15 kg, independently. What is the chance that they&rsquo;re too heavy?
      Give four decimal places.</>,
    answer: r`0.0668`, verify: "0.0668",
    solution: (
      <Solve
        idea={<>The total weight is a sum of 36 independent weights, so it’s nearly normal. Its mean is 36 times one mean, and its standard deviation is <M>{r`\sqrt{36} = 6`}</M> times one. Weights can have any decimals, so there’s no half step here.</>}
        steps={[
          { do: <>Means add up. So multiply by the 36 people.</>, math: r`36 \cdot 75 = 2700` },
          { do: <>The spread of a sum grows with the root of the number.</>, math: r`15 \cdot 6 = 90` },
          { do: <>How far is the limit above the mean?</>, math: r`z = \frac{2835 - 2700}{90} = \frac{135}{90} = 1.5` },
          { do: <>They’re too heavy above that. So take the area on the right.</>, math: r`1 - \Phi(1.5) = 1 - 0.9332 = 0.0668` },
        ]}
        check={<>Per person the limit allows <M>{r`\tfrac{2835}{36} = 78.75`}</M> kg, only 3.75 kg above the average. In standard deviations of the <strong>average</strong>, <M>{r`\tfrac{15}{6} = 2.5`}</M>, that’s <M>{r`\tfrac{3.75}{2.5} = 1.5`}</M>. The same <M>{r`z`}</M>.</>}
      />
    ),
  },
  {
    id: "cl-b2", band: 2,
    statement: <>A shop sells a Poisson number of lamps each day, 2 on average, independently from day to day. Estimate the chance of selling at least 90 lamps in 50 days, to four decimal
      places.</>,
    answer: r`0.8531`, verify: "0.8531",
    solution: (
      <Solve
        idea={<>Poisson counts add up: 50 days with rate 2 make one Poisson count with rate 100. For such a large rate it’s nearly normal, with mean 100 and variance 100. The count is a whole number, so use the half step: “at least 90” starts at 89.5.</>}
        steps={[
          { do: <>Mean and standard deviation of the total.</>, math: r`50 \cdot 2 = 100, \qquad \sqrt{100} = 10` },
          { do: <>The cut with the half step.</>, math: r`z = \frac{89.5 - 100}{10} = -1.05` },
          { do: <>The area above it is the same as the area below <M>{r`+1.05`}</M>.</>, math: r`\Phi(1.05) \approx 0.8531` },
        ]}
        check={<>90 is about one standard deviation below the mean, so “at least 90” should have a bit more than 84%. It does. The exact Poisson sum gives 0.8537.</>}
      />
    ),
  },
  {
    id: "cl-b3", band: 2, many: true,
    statement: <>A fair coin is flipped <M>n</M> times and shows <M>H</M> heads. What happens as <M>n</M> grows?</>,
    options: opts(<><M>{r`P(|H/n - \tfrac12| < 0.01)`}</M> goes to 1.</>, <><M>{r`P(|H - n/2| < 10)`}</M> goes to 1.</>, <><M>{r`P(H = n/2)`}</M> goes to 0 (for even <M>n</M>).</>, <><M>{r`P(H > n/2)`}</M> goes to <M>{r`\tfrac12`}</M>.</>),
    verify: "A, C, D",
    solution: (
      <Solve
        idea={<>The number of heads strays from <M>{r`\tfrac n2`}</M> by about <M>{r`\tfrac12\sqrt n`}</M>. That grows, but slower than <M>{r`n`}</M>. So the <strong>share</strong> <M>{r`\tfrac Hn`}</M> gets closer and closer to a half, while the <strong>number</strong> itself gets further and further from <M>{r`\tfrac n2`}</M>. Keep these two apart.</>}
        choices={[
          <>The share strays by about <M>{r`\tfrac{1}{2\sqrt n}`}</M>, and that goes to 0. So it’s within 0.01 in the end. That’s the law of large numbers.</>,
          <>The number strays by about <M>{r`\tfrac12\sqrt n`}</M>. For <M>{r`n = 10000`}</M> that’s 50, far beyond a fixed 10. The probability goes to 0.</>,
          <>The bars get lower and lower. The middle one has about <M>{r`\tfrac{0.8}{\sqrt n}`}</M>.</>,
          <>By symmetry “more heads” and “more tails” are equally likely, and they share everything but the middle bar, which goes to 0.</>,
        ]}
        right="A, C, D"
        check={<>Put in <M>{r`n`}</M> equal to a million. The number of heads strays by about 500. That’s far more than 10 (B), but as a share it’s only 0.0005 (A).</>}
      />
    ),
  },
  {
    id: "cl-b4", band: 2,
    statement: <>A plane has 211 seats. The airline sells 225 tickets, and each passenger turns up with probability 0.9, independently. Estimate the chance that somebody is left without a seat, to
      four decimal places.</>,
    answer: r`0.0228`, verify: "0.0228",
    solution: (
      <Solve
        idea={<>The number of passengers who turn up is binomial with 225 tries, so nearly normal. Somebody is left standing if at least 212 turn up. That’s a whole number, so the cut is at 211.5.</>}
        steps={[
          { do: <>The number who turn up is binomial. Its mean is <M>{r`np`}</M>.</>, math: r`225 \cdot 0.9 = 202.5` },
          { do: <>Its standard deviation is <M>{r`\sqrt{np(1 - p)}`}</M>.</>, math: r`\sqrt{225 \cdot 0.9 \cdot 0.1} = \sqrt{20.25} = 4.5` },
          { do: <>Somebody is left over from 212 on, so the cut is at 211.5.</>, math: r`z = \frac{211.5 - 202.5}{4.5} = \frac{9}{4.5} = 2` },
          { do: <>Take the area on the right of 2.</>, math: r`1 - \Phi(2) \approx 0.0228` },
        ]}
        check={<>On average 202.5 people come for 211 seats, so there’s room for 8.5 more. That’s about two standard deviations, and beyond two there’s always about 2%. (The exact binomial value is 0.0173. With <M>{r`p = 0.9`}</M> the shape leans a little to the left.)</>}
      />
    ),
  },
  {
    id: "cl-b5", band: 2,
    statement: <>Measurements have standard deviation 12. How many do you need for their average to be within 1 of the truth with 95% probability? Within 0.5?</>,
    answer: r`554,\ \ 2213`, verify: "554, 2213",
    solution: (
      <Solve
        idea={<>“Within 1 with 95%” means that 1.96 standard deviations <strong>of the average</strong> must fit into 1. So write <M>{r`1.96 \cdot \tfrac{12}{\sqrt n} = 1`}</M> and solve for <M>{r`n`}</M>. Always round up, because one case fewer isn’t enough.</>}
        steps={[
          { do: <>Solve for the root, and then square.</>, math: r`\sqrt n = 1.96 \cdot 12 = 23.52 \quad\Rightarrow\quad n = 23.52^2 = 553.2` },
          { do: <>The number must be whole, and enough. So round up.</>, math: r`554` },
          { do: <>For 0.5 the root has to be twice as large.</>, math: r`\sqrt n = \frac{1.96 \cdot 12}{0.5} = 47.04 \quad\Rightarrow\quad n = 47.04^2 = 2212.8` },
          { do: <>Round up again.</>, math: r`2213` },
        ]}
        check={<>Half the error needs four times the cases: <M>{r`4 \cdot 553.2 = 2212.8`}</M>. And put <M>{r`n = 554`}</M> back: <M>{r`1.96 \cdot \tfrac{12}{\sqrt{554}} = 0.9993`}</M>, just below 1.</>}
      />
    ),
  },
  {
    id: "cl-b6", band: 2, many: true,
    statement: <>For which of these does the average of <M>n</M> values become nearly normal, with a spread that shrinks like <M>{r`1/\sqrt n`}</M>?</>,
    options: opts(<>independent draws with density <M>{r`1/x^2`}</M> for <M>{r`x \ge 1`}</M></>, <>independent draws with density <M>{r`3/x^4`}</M> for <M>{r`x \ge 1`}</M></>, <>one draw from a die, copied <M>n</M> times</>, <>independent exponential waits</>),
    verify: "B, D",
    solution: (
      <Solve
        idea={<>The theorem has three conditions: the draws are <strong>independent</strong>, there are many of them, and the variance is <strong>finite</strong>. For a density with a heavy tail, look at the integral of <M>{r`x^2`}</M> times the density. If it has no end, the theorem doesn’t apply.</>}
        choices={[
          <>The mean would be <M>{r`\int_1^\infty x \cdot \tfrac{1}{x^2}\,dx = \int_1^\infty \tfrac1x\,dx`}</M>, and that grows for ever. There isn’t even a mean.</>,
          <><M>{r`\int_1^\infty x^2 \cdot \tfrac{3}{x^4}\,dx = \int_1^\infty \tfrac{3}{x^2}\,dx = 3`}</M>. The mean is <M>{r`\tfrac32`}</M>, so the variance is <M>{r`3 - \tfrac94 = \tfrac34`}</M>. Finite.</>,
          <>The copies aren’t independent. The average of <M>{r`n`}</M> copies is just that one roll.</>,
          <>Exponential waits are lopsided, but independent and with a finite variance.</>,
        ]}
        right="B, D"
        check={<>The border case would be the density <M>{r`\tfrac{2}{x^3}`}</M>: its mean is 2, but <M>{r`\int_1^\infty x^2 \cdot \tfrac{2}{x^3}\,dx`}</M> has no end. Then the average does settle, but more slowly than <M>{r`\tfrac{1}{\sqrt n}`}</M>.</>}
      />
    ),
  },
  {
    id: "cl-b7", band: 2, many: true,
    statement: <><M>X</M> is a binomial count and <M>N</M> is the normal variable with the same mean and variance. Which are the right uses of the half step?</>,
    options: opts(<M>{r`P(X \ge 60) \approx P(N > 59.5)`}</M>, <M>{r`P(X > 60) \approx P(N > 60.5)`}</M>, <M>{r`P(X = 60) \approx P(59.5 < N < 60.5)`}</M>, <M>{r`P(X < 60) \approx P(N < 60.5)`}</M>),
    verify: "A, B, C",
    solution: (
      <Solve
        idea={<>Draw the bars of the count. The bar of <M>{r`k`}</M> runs from <M>{r`k - 0.5`}</M> to <M>{r`k + 0.5`}</M>. So name the whole numbers that are <strong>in</strong>, and cut half a step beyond the last one.</>}
        choices={[
          <>The values 60, 61, 62 and so on are to be counted. The bar of 60 begins at 59.5. So the area starts there.</>,
          <>“More than 60” means 61, 62, ... The first bar starts at 60.5.</>,
          <>Only the bar of 60 is wanted. It reaches from 59.5 to 60.5, so that’s the area under the curve.</>,
          <>“Less than 60” means ..., 58, 59. The last bar ends at 59.5. Cutting at 60.5 would include the bar of 60.</>,
        ]}
        right="A, B, C"
        check={<><M>{r`X \ge 60`}</M> and <M>{r`X < 60`}</M> are opposites, so their two answers must add up to 1. With the cut at 59.5 in both they do. With D as it’s written, the bar of 60 would be counted twice.</>}
      />
    ),
  },
  {
    id: "cl-c1", band: 3,
    statement: <>A program rounds each of 1200 numbers to the nearest whole number before adding them. Each rounding error is uniform between −0.5 and 0.5, independently. What is the chance that
      the total is off by more than 20? Give four decimal places.</>,
    hints: [<span key="1">What is being added up here? Not the numbers.</span>, <span key="2">One error has variance <M>{r`\tfrac1{12}`}</M>. That&rsquo;s why the problem says 1200.</span>],
    answer: r`0.0455`, verify: "0.0455",
    technique: "the total error is a sum of small independent errors",
    solution: (
      <Solve
        idea={<>Every rounding error is small, and they go in both directions. The total error is a sum of 1200 independent errors, so it’s nearly normal with mean 0. A uniform variable of width 1 has the variance <M>{r`\tfrac{1}{12}`}</M>. “Off by more than 20” means in <strong>either</strong> direction.</>}
        steps={[
          { do: <>The variance of the total.</>, math: r`1200 \cdot \frac{1}{12} = 100` },
          { do: <>The standard deviation is the root of the variance.</>, math: r`\sqrt{100} = 10` },
          { do: <>See how many standard deviations 20 is.</>, math: r`z = \frac{20}{10} = 2` },
          { do: <>The total can be off in both directions. So take both tails.</>, math: r`2 \cdot (1 - \Phi(2)) = 2 \cdot 0.02275 = 0.0455` },
        ]}
        check={<>The worst case would be <M>{r`1200 \cdot 0.5 = 600`}</M>, all errors in the same direction. In reality they nearly cancel, and 20 is already unusual. If you forget the second tail, you get half of the right answer.</>}
      />
    ),
  },
  {
    id: "cl-c2", band: 3,
    statement: <>Every day your money is multiplied by 1.5 or by 0.6, each with probability a half. On average that&rsquo;s a gain of 5% a day. After 100 days, with 50 good and 50 bad ones, what is
      left of 1 coin (four decimal places)? What is the chance that you have more than you started with? Give four decimal places.</>,
    hints: [<span key="1">The factors multiply. Which function turns that into adding?</span>, <span key="2">You&rsquo;re ahead when <M>{r`k\ln 1.5 + (100-k)\ln 0.6 > 0`}</M>. How many good days does that take?</span>],
    answer: r`0.0052,\ \ 0.1357`, verify: "0.0052, 0.1357",
    technique: "take logs, then count the good days you need",
    solution: (
      <Solve
        idea={<>Multiplying isn’t adding. What counts for a long chain of factors isn’t their average, 1.05, but what a typical chain does: 50 good and 50 bad days. A good and a bad day together multiply by <M>{r`1.5 \cdot 0.6 = 0.9`}</M>, so you lose. For the second question, find how many good days you need to be ahead.</>}
        steps={[
          { do: <>50 pairs of a good and a bad day.</>, math: r`0.9^{50} \approx 0.0052` },
          { do: <>With <M>{r`k`}</M> good days the result is <M>{r`1.5^k \cdot 0.6^{100 - k}`}</M>. It’s above 1 when its logarithm is above 0.</>, math: r`k\ln 1.5 + (100 - k)\ln 0.6 > 0` },
          { do: <>Solve for <M>{r`k`}</M>. <M>{r`\ln 1.5 = 0.4055`}</M> and <M>{r`\ln 0.6 = -0.5108`}</M>.</>, math: r`k > \frac{51.08}{0.4055 + 0.5108} = \frac{51.08}{0.9163} \approx 55.7` },
          { do: <>So at least 56 good days out of 100, with mean 50 and standard deviation 5. The bar of 56 starts at 55.5.</>, math: r`z = \frac{55.5 - 50}{5} = 1.1, \qquad 1 - \Phi(1.1) \approx 0.1357` },
        ]}
        check={<>The average over all people is <M>{r`1.05^{100} \approx 131.5`}</M> coins. That’s true as well! A very few people with enormous luck carry it, while 86% lose money. For products, always look at the average of the <strong>logarithms</strong>.</>}
      />
    ),
  },
  {
    id: "cl-c3", band: 3,
    statement: <>10,100 people vote between A and B. 100 of them are sure to vote for A. The other 10,000 flip a fair coin. What is the chance that A gets more than half of all votes? Give four decimal
      places.</>,
    hints: [<span key="1">How many of the coin flippers does A need?</span>, <span key="2">More than 5050 in all, so at least 4951 of the 10,000. How far is that from the mean, in standard deviations?</span>],
    answer: r`0.8389`, verify: "0.8389",
    technique: "compare a small steady push with the size of the noise",
    solution: (
      <Solve
        idea={<>The 100 sure votes are fixed. The other 10,000 are coin flips, with a spread of only 50. So 100 sure votes are a push of two standard deviations in the difference, or one in the number of A’s votes. Find how many coin votes A still needs.</>}
        steps={[
          { do: <>More than half of 10,100 is at least 5051. A already has 100.</>, math: r`5051 - 100 = 4951` },
          { do: <>The number of coin votes for A is binomial with 10,000 flips.</>, math: r`\text{mean } 5000, \qquad \sqrt{10000 \cdot \frac14} = 50` },
          { do: <>“At least 4951” starts at 4950.5.</>, math: r`z = \frac{4950.5 - 5000}{50} = -0.99` },
          { do: <>The limit lies just below the middle. So most of the area is above it.</>, math: r`1 - \Phi(-0.99) = \Phi(0.99) \approx 0.8389` },
        ]}
        check={<>1% of the voters turn a toss-up into an 84% win. The reason is that random votes cancel each other almost completely: 10,000 coins stray by only about 50.</>}
      />
    ),
  },
  {
    id: "cl-c4", band: 3,
    statement: <>Events arrive as a Poisson stream at 1 per second. Estimate the chance that the 100th event comes within 110 seconds, to two decimal places.</>,
    hints: [<span key="1">The time of the 100th event is a sum. Of what?</span>, <span key="2">You can check it with a count: how many events come in 110 seconds?</span>],
    answer: r`0.84`, verify: "0.84",
    technique: "a late event's time is a sum of gaps, or turn it into a count",
    solution: (
      <Solve
        idea={<>The time of the 100th event is a sum of 100 gaps. Each gap is exponential with mean 1 and variance 1. So the sum is nearly normal, and you know its mean and standard deviation.</>}
        steps={[
          { do: <>The time of the 100th event is the sum of 100 gaps, each with the mean 1.</>, math: r`100 \cdot 1 = 100` },
          { do: <>Each gap has the variance 1. Variances add, and then take the root.</>, math: r`\sqrt{100 \cdot 1} = 10` },
          { do: <>See how many standard deviations 110 lies above the mean.</>, math: r`z = \frac{110 - 100}{10} = 1` },
          { do: <>“Within 110 seconds” is the area on the left.</>, math: r`\Phi(1) \approx 0.84` },
        ]}
        check={<>Look at it from the other side: the 100th event comes within 110 seconds exactly if at least 100 events fall into 110 seconds. That count is Poisson with rate 110 and standard deviation 10.49. <M>{r`z = \tfrac{99.5 - 110}{10.49} = -1.00`}</M>, and the area above is 0.84 again.</>}
      />
    ),
  },
];
