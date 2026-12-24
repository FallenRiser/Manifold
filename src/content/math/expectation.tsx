import { M, MathBlock } from "@/components/Math";
import { opts } from "@/components/opts";
import type { Problem } from "@/components/Practice";

// Practice set for math-foundations/expectation-and-variance. Recomputed by listing outcomes or solving the
// chain of situations exactly, in scripts/alg_cases/expect.py.
const r = String.raw;

export const EXPECT_PROBLEMS: Problem[] = [
  {
    id: "ex-a1", band: 1,
    statement: <><M>X</M> is 1, 2 or 4 with probabilities 0.5, 0.3 and 0.2. Find its mean and its variance.</>,
    answer: r`1.9,\ \ 1.29`, verify: "1.9, 1.29",
    solution: (
      <>
        <MathBlock>{r`\begin{gathered} E[X] = 0.5 + 0.6 + 0.8 = 1.9, \qquad E[X^2] = 0.5 + 1.2 + 3.2 = 4.9, \\ \operatorname{Var}(X) = 4.9 - 1.9^2 = 1.29. \end{gathered}`}</MathBlock>
        <p><strong>Check:</strong> <M>{r`0.5(0.9)^2 + 0.3(0.1)^2 + 0.2(2.1)^2 = 0.405 + 0.003 + 0.882 = 1.29`}</M>.</p>
      </>
    ),
  },
  {
    id: "ex-a2", band: 1,
    statement: <><M>{r`E[X] = 3`}</M> and <M>{r`\operatorname{Var}(X) = 4`}</M>. Find <M>{r`E[2X - 5]`}</M>, <M>{r`E[X^2]`}</M> and{" "}
      <M>{r`\operatorname{Var}(2X - 5)`}</M>.</>,
    answer: r`1,\ \ 13,\ \ 16`, verify: "1, 13, 16",
    solution: (
      <>
        <MathBlock>{r`2(3) - 5 = 1, \qquad E[X^2] = 4 + 3^2 = 13, \qquad 2^2 \times 4 = 16.`}</MathBlock>
        <p><strong>Check:</strong> let <M>X</M> be 1 or 5 with equal chances. Then the mean is 3 and the variance 4. <M>{r`2X - 5`}</M> is −3 or
          5, with mean 1 and squared distance 16 each time.</p>
      </>
    ),
  },
  {
    id: "ex-a3", band: 1,
    statement: <>A raffle sells 200 tickets for 5 coins each. One ticket wins 500 coins and four win 50. What do you gain on average with
      one ticket, after paying for it?</>,
    answer: r`-1.5`, verify: "-1.5",
    solution: (
      <>
        <MathBlock>{r`\frac{500 + 4 \times 50}{200} - 5 = 3.5 - 5 = -1.5.`}</MathBlock>
        <p><strong>Check:</strong> buy all 200. You pay 1000 and win 700, so you lose 300, which is 1.5 for each ticket.</p>
      </>
    ),
  },
  {
    id: "ex-a4", band: 1, many: true,
    statement: <>Which are true for every pair of random variables with finite averages?</>,
    options: opts(<><M>{r`E[X + Y] = E[X] + E[Y]`}</M>, even if they depend on each other</>, <M>{r`E[X^2] = (E[X])^2`}</M>, <><M>{r`E[X]`}</M> is one of the values <M>X</M> can take</>, <>If <M>{r`X \le Y`}</M> always, then <M>{r`E[X] \le E[Y]`}</M></>),
    verify: "A, D",
    solution: (
      <>
        <p>A is the rule that needs nothing. D follows from it: <M>{r`Y - X`}</M> is never negative, so its average isn&rsquo;t
          either.</p>
        <p><strong>B</strong> fails whenever there&rsquo;s any spread. <strong>C</strong> fails for one die, whose mean is 3.5.</p>
        <p><strong>Check:</strong> a coin worth 0 or 2 kills B and C together: the mean is 1, and <M>{r`E[X^2] = 2`}</M>.</p>
      </>
    ),
  },
  {
    id: "ex-a5", band: 1,
    statement: <>Twenty machines share a power line, so they often fail together. Each one fails on 5% of days. How many fail per day, on
      average?</>,
    answer: r`1`, verify: "1",
    solution: (
      <>
        <p>One indicator per machine, each with average 0.05: <M>{r`20 \times 0.05 = 1`}</M>.</p>
        <p><strong>Check:</strong> take the extreme, where all twenty fail on the same days. Then it&rsquo;s 20 failures on 5% of days,
          still 1 per day. Sharing a line changes the spread and not the average.</p>
      </>
    ),
  },
  {
    id: "ex-b1", band: 2,
    statement: <>Every box holds one of 4 different toys, equally likely. How many boxes do you expect to open before you own all
      four?</>,
    answer: r`\tfrac{25}{3}`, verify: "25/3",
    solution: (
      <>
        <p>Cut the wait into stages. When you own <M>j</M> toys, a box is new with probability <M>{r`\tfrac{4 - j}4`}</M>, so that stage takes{" "}
          <M>{r`\tfrac{4}{4 - j}`}</M> boxes on average.</p>
        <MathBlock>{r`\frac44 + \frac43 + \frac42 + \frac41 = \frac{25}{3} \approx 8.33.`}</MathBlock>
        <p><strong>Check:</strong> with 2 toys the same method gives <M>{r`1 + 2 = 3`}</M>. That&rsquo;s one box, then a wait for the other toy,
          which turns up half the time.</p>
      </>
    ),
  },
  {
    id: "ex-b2", band: 2,
    statement: <>The numbers 1 to 10 are put in a random order. On average, how many are in their own place (number <M>i</M> in position{" "}
      <M>i</M>)? How many places are there where a number is followed by a larger one?</>,
    answer: r`1,\ \ \tfrac92`, verify: "1, 9/2",
    solution: (
      <>
        <p>Each number is in its own place with probability <M>{r`\tfrac1{10}`}</M>, and there are ten: 1.</p>
        <p>There are 9 neighbouring pairs, and in each the second is larger with probability <M>{r`\tfrac12`}</M>:{" "}
          <M>{r`\tfrac92`}</M>.</p>
        <p><strong>Check:</strong> read the order backwards and every rise becomes a fall. So rises and falls have the same average, and
          together they make 9.</p>
      </>
    ),
  },
  {
    id: "ex-b3", band: 2,
    statement: <>You roll a die and may stop and win that many coins, or roll again. The last roll must be kept. If you play as well as
      possible, how much do you win on average with at most two rolls? With at most three?</>,
    answer: r`\tfrac{17}4,\ \ \tfrac{14}3`, verify: "17/4, 14/3",
    solution: (
      <>
        <p>Work backwards. One roll is worth 3.5. With two, keep the first if it beats 3.5, which means 4, 5 or 6:</p>
        <MathBlock>{r`\frac{4 + 5 + 6}{6} + \frac36 (3.5) = 2.5 + 1.75 = \frac{17}4.`}</MathBlock>
        <p>With three, keep the first only if it beats 4.25, which means 5 or 6:</p>
        <MathBlock>{r`\frac{5 + 6}{6} + \frac46 \cdot \frac{17}4 = \frac{11}{6} + \frac{17}6 = \frac{14}3.`}</MathBlock>
        <p><strong>Check:</strong> 3.5, 4.25, 4.67: each extra roll helps, and by less each time.</p>
      </>
    ),
  },
  {
    id: "ex-b4", band: 2,
    statement: <>You have 2 coins and win or lose one on each fair flip. You stop with 0 or with 5. What is the chance that you stop with 5,
      and how many flips does it take on average?</>,
    answer: r`\tfrac25,\ \ 6`, verify: "2/5, 6",
    solution: (
      <>
        <p>Let <M>{r`h_i`}</M> be the chance of reaching 5 from <M>i</M> coins. One step ahead, <M>{r`h_i = \tfrac12 h_{i-1} + \tfrac12 h_{i+1}`}</M>.
          Each value is the middle of its neighbours, so they lie on a line from 0 to 1: <M>{r`h_i = \tfrac i5`}</M>.</p>
        <p>For the time, <M>{r`t_i = 1 + \tfrac12 t_{i-1} + \tfrac12 t_{i+1}`}</M> with <M>{r`t_0 = t_5 = 0`}</M>. By symmetry{" "}
          <M>{r`t_1 = t_4`}</M> and <M>{r`t_2 = t_3`}</M>:</p>
        <MathBlock>{r`t_1 = 1 + \tfrac12 t_2, \qquad t_2 = 1 + \tfrac12 t_1 + \tfrac12 t_2 \;\Rightarrow\; t_1 = 4, \; t_2 = 6.`}</MathBlock>
        <p><strong>Check:</strong> a fair game keeps your average at 2 coins, and <M>{r`5 \times \tfrac25 = 2`}</M>.</p>
      </>
    ),
  },
  {
    id: "ex-b5", band: 2, many: true,
    statement: <><M>X</M> takes values in <M>{r`\{0, 1, 2, \ldots, n\}`}</M>. Which always hold?</>,
    options: opts(<M>{r`E[X] = \sum_{k=1}^{n} P(X \ge k)`}</M>, <M>{r`E\!\left[\tfrac{1}{X+1}\right] = \tfrac{1}{E[X] + 1}`}</M>, <><M>{r`E[(X - c)^2]`}</M> is smallest at <M>{r`c = E[X]`}</M></>, <><M>{r`E|X - c|`}</M> is smallest at <M>{r`c = E[X]`}</M></>),
    verify: "A, C",
    solution: (
      <>
        <p>A is the tail sum. For C, <M>{r`E[(X - c)^2] = \operatorname{Var}(X) + (E[X] - c)^2`}</M>, and only the second part depends on{" "}
          <M>c</M>.</p>
        <p><strong>B</strong> moves an average through a curve. <strong>D</strong> is smallest at the median, not the mean.</p>
        <p><strong>Check:</strong> let <M>X</M> be 0, 0 or 3, equally likely. The mean is 1. B compares <M>{r`\tfrac34`}</M> with{" "}
          <M>{r`\tfrac12`}</M>. For D, <M>{r`c = 1`}</M> gives <M>{r`\tfrac43`}</M> and <M>{r`c = 0`}</M> gives 1.</p>
      </>
    ),
  },
  {
    id: "ex-b6", band: 2, many: true,
    statement: <>A fair die is rolled until the first six. <M>T</M> is the number of rolls, counting the six. Which are true?</>,
    options: opts(<><M>{r`E[T] = 6`}</M></>, <>The most likely value of <M>T</M> is 6.</>, <><M>{r`P(T > 6)`}</M> is less than a half.</>, <>After 10 rolls without a six, you still expect 6 more.</>),
    verify: "A, C, D",
    solution: (
      <>
        <p>A is <M>{r`1/p`}</M>. D: the die doesn&rsquo;t know about the first ten rolls, so you&rsquo;re back at the start.</p>
        <p><strong>B fails.</strong> <M>{r`P(T = 1) = \tfrac16`}</M>, and every later value is less likely than the one before. <strong>C holds:</strong>{" "}
          <M>{r`P(T > 6) = (\tfrac56)^6 = 0.335`}</M>.</p>
        <p><strong>Check:</strong> the peak is 1, the median is 4 and the mean is 6. A long tail to the right pulls them apart in just that order.</p>
      </>
    ),
  },
  {
    id: "ex-b7", band: 2, many: true,
    statement: <>Which hold for every random variable <M>X</M> with a finite variance?</>,
    options: opts(<M>{r`\operatorname{Var}(X + 5) = \operatorname{Var}(X)`}</M>, <M>{r`\operatorname{Var}(-X) = -\operatorname{Var}(X)`}</M>, <M>{r`\operatorname{Var}(2X) = 2\operatorname{Var}(X)`}</M>, <>If <M>{r`\operatorname{Var}(X) = 0`}</M>, then <M>X</M> equals its mean with probability 1.</>),
    verify: "A, D",
    solution: (
      <>
        <p>A: everything moves together, so no distance to the mean changes. D: an average of squares is 0 only if every square that can happen is 0.</p>
        <p><strong>B:</strong> <M>{r`(-1)^2 = 1`}</M>, so the variance stays the same, and it could never be negative. <strong>C:</strong> the factor comes out
          squared, so it&rsquo;s <M>{r`4\operatorname{Var}(X)`}</M>.</p>
        <p><strong>Check:</strong> the standard deviation does double. That&rsquo;s where the temptation in C comes from.</p>
      </>
    ),
  },
  {
    id: "ex-c1", band: 3,
    statement: <>You turn over a shuffled pack of 52 cards one at a time until the first ace appears. How many cards do you turn, on
      average, counting the ace?</>,
    hints: [<span key="1">Count the cards that come before the first ace. Each of the 48 others is either before it or not.</span>, <span key="2">Take one card that isn&rsquo;t an ace, together with the four aces. Which of those five comes first?</span>],
    answer: r`10.6`, verify: "10.6",
    technique: "an indicator for each other card, and symmetry among five cards",
    solution: (
      <>
        <p>One particular other card comes before all four aces with probability <M>{r`\tfrac15`}</M>, since any of the five is equally likely
          to be first. So</p>
        <MathBlock>{r`48 \times \tfrac15 + 1 = 10.6.`}</MathBlock>
        <p><strong>Check:</strong> four aces cut the other 48 cards into 5 stretches that are all alike, 9.6 cards each on average.</p>
      </>
    ),
  },
  {
    id: "ex-c2", band: 3,
    statement: <>A fair coin is flipped 12 times. A <em>run</em> is a longest possible stretch of equal results, so HHTHHH has three. What is
      the expected number of runs? And the expected number of places where three heads come in a row (HHHH counts as two)?</>,
    hints: [<span key="1">Don&rsquo;t count runs. Count the places where a new one begins.</span>, <span key="2">Flip 1 always begins a run. Flip <M>i</M> does when it differs from flip <M>{r`i - 1`}</M>.</span>],
    answer: r`6.5,\ \ 1.25`, verify: "6.5, 1.25",
    technique: "count the starting places, one indicator each",
    solution: (
      <>
        <MathBlock>{r`1 + 11 \times \tfrac12 = 6.5, \qquad 10 \times \tfrac18 = 1.25.`}</MathBlock>
        <p>Three in a row can start at flips 1 to 10. Those ten events overlap heavily, and adding averages doesn&rsquo;t mind.</p>
        <p><strong>Check:</strong> with 2 flips the first formula gives 1.5: HH and TT have one run, HT and TH have two.</p>
      </>
    ),
  },
  {
    id: "ex-c3", band: 3,
    statement: <>A subset of <M>{r`\{1, 2, \ldots, 10\}`}</M> is chosen, all 1024 equally likely. What is the expected total of its elements?
      The expected largest element, counting 0 for the empty set?</>,
    hints: [<span key="1">Each number is in or out with probability a half, independently.</span>, <span key="2">For the largest, use the tail sum. When is the largest at least <M>k</M>?</span>],
    answer: r`27.5,\ \ \tfrac{9217}{1024}`, verify: "27.5, 9217/1024",
    technique: "linearity for the total, the tail sum for the largest",
    solution: (
      <>
        <p>The total is <M>{r`\tfrac12(1 + 2 + \cdots + 10) = 27.5`}</M>.</p>
        <p>The largest is below <M>k</M> when everything from <M>k</M> to 10 is out, with chance <M>{r`2^{-(11 - k)}`}</M>. So</p>
        <MathBlock>{r`\sum_{k=1}^{10} \left(1 - 2^{-(11-k)}\right) = 10 - \left(\tfrac12 + \tfrac14 + \cdots + \tfrac1{1024}\right) = 10 - \tfrac{1023}{1024} = \tfrac{9217}{1024}.`}</MathBlock>
        <p><strong>Check:</strong> that&rsquo;s 9.001. Half the time the largest is 10, a quarter of the time 9, and so on, so just over 9 is
          right.</p>
      </>
    ),
  },
  {
    id: "ex-c4", band: 3,
    statement: <>A server goes live after passing 3 health checks in a row. Each check passes with probability <M>{r`\tfrac23`}</M>,
      independently, and a failure sends the count back to zero. How many checks does it take on average?</>,
    hints: [<span key="1">You could solve three equations. Look for a relation between reaching 3 in a row and reaching 2 in a row.</span>, <span key="2">Once you have 2 in a row, one more check either finishes or sends you back to the very start.</span>],
    answer: r`\tfrac{57}{8}`, verify: "57/8",
    technique: "build the wait for n in a row from the wait for n - 1",
    solution: (
      <>
        <p>Let <M>{r`E_n`}</M> be the average wait for <M>n</M> passes in a row. Reach <M>{r`n - 1`}</M>, check once more, and with probability{" "}
          <M>{r`\tfrac13`}</M> begin all over:</p>
        <MathBlock>{r`E_n = E_{n-1} + 1 + \tfrac13 E_n \;\Rightarrow\; E_n = \tfrac32\,(E_{n-1} + 1).`}</MathBlock>
        <MathBlock>{r`E_1 = \tfrac32, \qquad E_2 = \tfrac{15}4, \qquad E_3 = \tfrac32 \cdot \tfrac{19}4 = \tfrac{57}8.`}</MathBlock>
        <p><strong>Check:</strong> if every check passed, the same rule would read <M>{r`E_n = E_{n-1} + 1`}</M> and give 3.</p>
      </>
    ),
  },
];
