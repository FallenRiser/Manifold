import { M, MathBlock } from "@/components/Math";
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
      <>
        <MathBlock>{r`\frac{10}{\sqrt{25}} = 2, \qquad 10 \times \sqrt{25} = 50.`}</MathBlock>
        <p><strong>Check:</strong> the sum is 25 times the average, and so is its spread.</p>
      </>
    ),
  },
  {
    id: "cl-a2", band: 1,
    statement: <>Packets weigh 500 grams on average, with standard deviation 12. What is the chance that the average of 36 packets is below 495? Give four decimal places.</>,
    answer: r`0.0062`, verify: "0.0062",
    solution: (
      <>
        <MathBlock>{r`\frac{495 - 500}{12/6} = -2.5, \qquad \Phi(-2.5) = 0.0062.`}</MathBlock>
        <p><strong>Check:</strong> for a single packet, 495 is quite ordinary: <M>{r`z = -0.42`}</M>. For an average of 36 it&rsquo;s a warning.</p>
      </>
    ),
  },
  {
    id: "cl-a3", band: 1, many: true,
    statement: <>What does the central limit theorem say about many independent draws from one distribution with a finite variance?</>,
    options: opts(<>Their sum is nearly normal.</>, <>Each single draw becomes nearly normal.</>, <>The distribution has to be symmetric for it to work.</>, <>The average&rsquo;s standard deviation shrinks like <M>{r`1/\sqrt n`}</M>, and its shape is nearly normal.</>),
    verify: "A, D",
    solution: (
      <>
        <p>A and D are the same statement, before and after dividing by <M>n</M>.</p>
        <p><strong>B:</strong> a die stays a die, however often you roll it. <strong>C:</strong> lopsided sources take longer, and they get there too.</p>
        <p><strong>Check:</strong> the shrinking comes from the variance rule alone. The bell is what the theorem adds.</p>
      </>
    ),
  },
  {
    id: "cl-a4", band: 1,
    statement: <>A fair coin is flipped 400 times. Estimate the chance of 190 to 210 heads, both included, to four decimal places.</>,
    answer: r`0.7063`, verify: "0.7063",
    solution: (
      <>
        <p>Mean 200, standard deviation 10. Both ends are in, so go half a step further out on each side:</p>
        <MathBlock>{r`P(189.5 < N < 210.5) = \Phi(1.05) - \Phi(-1.05) = 2(0.8531) - 1 = 0.7063.`}</MathBlock>
        <p><strong>Check:</strong> within one standard deviation is 68%, and this is a little more.</p>
      </>
    ),
  },
  {
    id: "cl-a5", band: 1,
    statement: <>By what factor must you increase the number of cases to halve the standard deviation of an average? To make it ten times smaller?</>,
    answer: r`4,\ \ 100`, verify: "4, 100",
    solution: (
      <>
        <p>The spread is <M>{r`\sigma/\sqrt n`}</M>, so <M>n</M> needs the square of the factor: <M>{r`2^2 = 4`}</M> and <M>{r`10^2 = 100`}</M>.</p>
        <p><strong>Check:</strong> this is why each further decimal place of accuracy costs a hundred times as much data.</p>
      </>
    ),
  },
  {
    id: "cl-b1", band: 2,
    statement: <>A lift is safe up to 2835 kg. 36 people get in, and their weights have mean 75 kg and standard deviation 15 kg, independently. What is the chance that they&rsquo;re too heavy?
      Give four decimal places.</>,
    answer: r`0.0668`, verify: "0.0668",
    solution: (
      <>
        <p>The total has mean <M>{r`36 \times 75 = 2700`}</M> and standard deviation <M>{r`15 \times 6 = 90`}</M>:</p>
        <MathBlock>{r`z = \frac{2835 - 2700}{90} = 1.5, \qquad 1 - \Phi(1.5) = 0.0668.`}</MathBlock>
        <p><strong>Check:</strong> weights aren&rsquo;t whole numbers, so there&rsquo;s no half step. The limit allows 78.75 kg a person.</p>
      </>
    ),
  },
  {
    id: "cl-b2", band: 2,
    statement: <>A shop sells a Poisson number of lamps each day, 2 on average, independently from day to day. Estimate the chance of selling at least 90 lamps in 50 days, to four decimal
      places.</>,
    answer: r`0.8531`, verify: "0.8531",
    solution: (
      <>
        <p>The total is Poisson with rate 100, so its mean is 100 and its standard deviation 10. 90 is in:</p>
        <MathBlock>{r`P(N > 89.5) = 1 - \Phi(-1.05) = \Phi(1.05) = 0.8531.`}</MathBlock>
        <p><strong>Check:</strong> the exact value is 0.8537.</p>
      </>
    ),
  },
  {
    id: "cl-b3", band: 2, many: true,
    statement: <>A fair coin is flipped <M>n</M> times and shows <M>H</M> heads. What happens as <M>n</M> grows?</>,
    options: opts(<><M>{r`P(|H/n - \tfrac12| < 0.01)`}</M> goes to 1.</>, <><M>{r`P(|H - n/2| < 10)`}</M> goes to 1.</>, <><M>{r`P(H = n/2)`}</M> goes to 0 (for even <M>n</M>).</>, <><M>{r`P(H > n/2)`}</M> goes to <M>{r`\tfrac12`}</M>.</>),
    verify: "A, C, D",
    solution: (
      <>
        <p>A is the law of large numbers. C: the middle bar has height about <M>{r`0.8/\sqrt n`}</M>. D: by symmetry the two sides share what the middle bar leaves over.</p>
        <p><strong>B goes to 0.</strong> The number of heads strays by about <M>{r`\tfrac12\sqrt n`}</M>, which leaves any fixed 10 far behind.</p>
        <p><strong>Check:</strong> A and B don&rsquo;t contradict each other. Being 500 away out of a million is an error of 0.0005.</p>
      </>
    ),
  },
  {
    id: "cl-b4", band: 2,
    statement: <>A plane has 211 seats. The airline sells 225 tickets, and each passenger turns up with probability 0.9, independently. Estimate the chance that somebody is left without a seat, to
      four decimal places.</>,
    answer: r`0.0228`, verify: "0.0228",
    solution: (
      <>
        <p>The number who turn up has mean 202.5 and variance <M>{r`225 \times 0.09 = 20.25`}</M>, so standard deviation 4.5. Trouble starts at 212:</p>
        <MathBlock>{r`z = \frac{211.5 - 202.5}{4.5} = 2, \qquad 1 - \Phi(2) = 0.0228.`}</MathBlock>
        <p><strong>Check:</strong> the exact value is 0.0173. With <M>{r`p = 0.9`}</M> the count leans to the left, so the bell puts a little too much on the right.</p>
      </>
    ),
  },
  {
    id: "cl-b5", band: 2,
    statement: <>Measurements have standard deviation 12. How many do you need for their average to be within 1 of the truth with 95% probability? Within 0.5?</>,
    answer: r`554,\ \ 2213`, verify: "554, 2213",
    solution: (
      <>
        <MathBlock>{r`(1.96 \times 12)^2 = 553.2 \;\Rightarrow\; 554, \qquad (1.96 \times 24)^2 = 2212.8 \;\Rightarrow\; 2213.`}</MathBlock>
        <p><strong>Check:</strong> half the error, four times the cases, before rounding.</p>
      </>
    ),
  },
  {
    id: "cl-b6", band: 2, many: true,
    statement: <>For which of these does the average of <M>n</M> values become nearly normal, with a spread that shrinks like <M>{r`1/\sqrt n`}</M>?</>,
    options: opts(<>independent draws with density <M>{r`1/x^2`}</M> for <M>{r`x \ge 1`}</M></>, <>independent draws with density <M>{r`3/x^4`}</M> for <M>{r`x \ge 1`}</M></>, <>one draw from a die, copied <M>n</M> times</>, <>independent exponential waits</>),
    verify: "B, D",
    solution: (
      <>
        <p>B has mean <M>{r`\tfrac32`}</M> and <M>{r`E[X^2] = 3`}</M>, so a finite variance of <M>{r`\tfrac34`}</M>. D has a finite variance too.</p>
        <p><strong>A:</strong> <M>{r`\int_1^\infty x \cdot \tfrac1{x^2}dx`}</M> has no end, so there isn&rsquo;t even a mean. <strong>C:</strong> the copies aren&rsquo;t independent, and
          their average is still one roll.</p>
        <p><strong>Check:</strong> with density <M>{r`2/x^3`}</M> you&rsquo;d have a mean and no finite variance. The average would settle, but more slowly than{" "}
          <M>{r`1/\sqrt n`}</M>.</p>
      </>
    ),
  },
  {
    id: "cl-b7", band: 2, many: true,
    statement: <><M>X</M> is a binomial count and <M>N</M> is the normal variable with the same mean and variance. Which are the right uses of the half step?</>,
    options: opts(<M>{r`P(X \ge 60) \approx P(N > 59.5)`}</M>, <M>{r`P(X > 60) \approx P(N > 60.5)`}</M>, <M>{r`P(X = 60) \approx P(59.5 < N < 60.5)`}</M>, <M>{r`P(X < 60) \approx P(N < 60.5)`}</M>),
    verify: "A, B, C",
    solution: (
      <>
        <p>Name the whole numbers that are in. A: 60, 61, … starts at 59.5. B: 61, 62, … starts at 60.5. C: just the bar for 60.</p>
        <p><strong>D:</strong> &ldquo;less than 60&rdquo; ends with 59, so the cut belongs at 59.5. The way it&rsquo;s written, it includes 60.</p>
        <p><strong>Check:</strong> A and the corrected D must add to 1, and they do.</p>
      </>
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
      <>
        <p>The total error has mean 0 and variance <M>{r`1200 \times \tfrac1{12} = 100`}</M>, so standard deviation 10. Off by more than 20, in either direction, is two of them:</p>
        <MathBlock>{r`2\big(1 - \Phi(2)\big) = 0.0455.`}</MathBlock>
        <p><strong>Check:</strong> the worst case is an error of 600. Errors that go both ways nearly cancel, and what&rsquo;s left grows only like <M>{r`\sqrt n`}</M>.</p>
      </>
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
      <>
        <p>A good and a bad day together multiply by <M>{r`1.5 \times 0.6 = 0.9`}</M>: <M>{r`0.9^{50} = 0.0052`}</M>.</p>
        <p>To be ahead you need <M>{r`k > \tfrac{100\ln(1/0.6)}{\ln 1.5 + \ln(1/0.6)} = 55.7`}</M>, so at least 56 good days:</p>
        <MathBlock>{r`z = \frac{55.5 - 50}{5} = 1.1, \qquad 1 - \Phi(1.1) = 0.1357.`}</MathBlock>
        <p><strong>Check:</strong> the average is <M>{r`1.05^{100} = 131.5`}</M> coins. A few people with enormous luck carry it, while 86% lose. For products, look at the average of the{" "}
          <em>logs</em>, and that&rsquo;s negative here.</p>
      </>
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
      <>
        <p>The coin votes for A have mean 5000 and standard deviation 50:</p>
        <MathBlock>{r`z = \frac{4950.5 - 5000}{50} = -0.99, \qquad 1 - \Phi(-0.99) = 0.8389.`}</MathBlock>
        <p><strong>Check:</strong> 1% of the voters turn a coin toss into an 84% win. The noise is only about <M>{r`\tfrac12\sqrt n`}</M>, so a small push in one direction beats it.</p>
      </>
    ),
  },
  {
    id: "cl-c4", band: 3,
    statement: <>Events arrive as a Poisson stream at 1 per second. Estimate the chance that the 100th event comes within 110 seconds, to two decimal places.</>,
    hints: [<span key="1">The time of the 100th event is a sum. Of what?</span>, <span key="2">You can check it with a count: how many events come in 110 seconds?</span>],
    answer: r`0.84`, verify: "0.84",
    technique: "a late event's time is a sum of gaps, or turn it into a count",
    solution: (
      <>
        <p>It&rsquo;s a sum of 100 exponential gaps with mean 1 and variance 1: mean 100, standard deviation 10.</p>
        <MathBlock>{r`z = \frac{110 - 100}{10} = 1, \qquad \Phi(1) = 0.84.`}</MathBlock>
        <p><strong>Check:</strong> the same event says that at least 100 events come in 110 seconds. That count has mean 110 and standard deviation 10.49:{" "}
          <M>{r`z = \tfrac{99.5 - 110}{10.49} = -1.00`}</M>, and again 0.84. Exactly, it&rsquo;s 0.8417.</p>
      </>
    ),
  },
];
