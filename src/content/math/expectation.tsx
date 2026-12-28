import { Solve } from "@/components/Solve";
import { M } from "@/components/Math";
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
      <Solve
        idea={<>The <strong>mean</strong> is each value times its chance, added up. The <strong>variance</strong> is the average squared distance from the mean. The quick way to it: average of the squares, minus the square of the average.</>}
        steps={[
          { do: <>Multiply each value by its probability, and add up.</>, math: r`1 \cdot 0.5 + 2 \cdot 0.3 + 4 \cdot 0.2 = 0.5 + 0.6 + 0.8 = 1.9` },
          { do: <>The average of the squares: square the values, not the chances.</>, math: r`1 \cdot 0.5 + 4 \cdot 0.3 + 16 \cdot 0.2 = 0.5 + 1.2 + 3.2 = 4.9` },
          { do: <>The variance is the average of the squares minus the square of the average.</>, math: r`4.9 - 1.9^2 = 4.9 - 3.61 = 1.29` },
        ]}
        check={<>The long way, with the distances from 1.9: <M>{r`0.5 \cdot 0.9^2 + 0.3 \cdot 0.1^2 + 0.2 \cdot 2.1^2 = 0.405 + 0.003 + 0.882 = 1.29`}</M>.</>}
      />
    ),
  },
  {
    id: "ex-a2", band: 1,
    statement: <><M>{r`E[X] = 3`}</M> and <M>{r`\operatorname{Var}(X) = 4`}</M>. Find <M>{r`E[2X - 5]`}</M>, <M>{r`E[X^2]`}</M> and{" "}
      <M>{r`\operatorname{Var}(2X - 5)`}</M>.</>,
    answer: r`1,\ \ 13,\ \ 16`, verify: "1, 13, 16",
    solution: (
      <Solve
        idea={<>If you stretch and shift a random variable, the mean goes along: <M>{r`E[aX + b] = aE[X] + b`}</M>. The variance ignores the shift and takes the factor <strong>squared</strong>: <M>{r`\operatorname{Var}(aX + b) = a^2\operatorname{Var}(X)`}</M>. And the formula for the variance can be read backwards to get <M>{r`E[X^2]`}</M>.</>}
        steps={[
          { do: <>The mean goes along with every change: times 2, minus 5.</>, math: r`2 \cdot 3 - 5 = 1` },
          { do: <>From <M>{r`\operatorname{Var}(X) = E[X^2] - E[X]^2`}</M>:</>, math: r`E[X^2] = 4 + 3^2 = 13` },
          { do: <>The variance of <M>{r`2X - 5`}</M>. The <M>{r`-5`}</M> moves everything together, so no distance changes.</>, math: r`2^2 \cdot 4 = 16` },
        ]}
        check={<>Invent a variable that fits: <M>{r`X`}</M> is 1 or 5, each with a half. Mean 3, variance <M>{r`2^2 = 4`}</M>. <M>{r`E[X^2] = \tfrac{1 + 25}{2} = 13`}</M>. And <M>{r`2X - 5`}</M> is <M>{r`-3`}</M> or 5, with mean 1 and squared distance 16 both times.</>}
      />
    ),
  },
  {
    id: "ex-a3", band: 1,
    statement: <>A raffle sells 200 tickets for 5 coins each. One ticket wins 500 coins and four win 50. What do you gain on average with
      one ticket, after paying for it?</>,
    answer: r`-1.5`, verify: "-1.5",
    solution: (
      <Solve
        idea={<>The average win is each prize times its chance. For a raffle that’s the same as “all prizes together, shared among all tickets”. Then take away what you paid.</>}
        steps={[
          { do: <>First add up all the prizes.</>, math: r`500 + 4 \cdot 50 = 700` },
          { do: <>Every ticket has the same chance. So share the prizes among all 200.</>, math: r`\frac{700}{200} = 3.5` },
          { do: <>Take away what the ticket costs.</>, math: r`3.5 - 5 = -1.5` },
        ]}
        check={<>Imagine you buy every ticket. You pay <M>{r`200 \cdot 5 = 1000`}</M> and win 700. That’s a loss of 300, and <M>{r`\tfrac{300}{200} = 1.5`}</M> for each ticket. Notice that nobody ever loses exactly 1.5. It’s an average.</>}
      />
    ),
  },
  {
    id: "ex-a4", band: 1, many: true,
    statement: <>Which are true for every pair of random variables with finite averages?</>,
    options: opts(<><M>{r`E[X + Y] = E[X] + E[Y]`}</M>, even if they depend on each other</>, <M>{r`E[X^2] = (E[X])^2`}</M>, <><M>{r`E[X]`}</M> is one of the values <M>X</M> can take</>, <>If <M>{r`X \le Y`}</M> always, then <M>{r`E[X] \le E[Y]`}</M></>),
    verify: "A, D",
    solution: (
      <Solve
        idea={<>The average of a sum is the sum of the averages, <strong>always</strong>, even if the two depend on each other. Nearly everything else about averages has conditions. A good example to test with is a coin that’s worth 0 or 2, each with a half.</>}
        choices={[
          <>Means always add up, whether the two have anything to do with each other or not. It’s the one rule that needs no condition at all.</>,
          <>For the coin, <M>{r`E[X] = 1`}</M>, so the right side is 1. But <M>{r`E[X^2] = \tfrac{0 + 4}{2} = 2`}</M>. The difference is the variance.</>,
          <>The coin has the mean 1 and never shows 1. The mean of a die is 3.5.</>,
          <><M>{r`Y - X`}</M> is never negative, so its average isn’t either. By A, that average is <M>{r`E[Y] - E[X]`}</M>.</>,
        ]}
        right="A, D"
        check={<>For A, take the extreme case <M>{r`Y = -X`}</M>. The sum is always 0, so its average is 0. And <M>{r`E[X] + E[-X] = 1 - 1 = 0`}</M>. They depend on each other completely, and it still works.</>}
      />
    ),
  },
  {
    id: "ex-a5", band: 1,
    statement: <>Twenty machines share a power line, so they often fail together. Each one fails on 5% of days. How many fail per day, on
      average?</>,
    answer: r`1`, verify: "1",
    solution: (
      <Solve
        idea={<>Give every machine a counter that’s 1 if it fails and 0 if not. The average of such a counter is just the probability, 0.05. The number of failures is the sum of all counters. And averages can be added <strong>even if</strong> the machines fail together.</>}
        steps={[
          { do: <>One machine contributes on average</>, math: r`1 \cdot 0.05 + 0 \cdot 0.95 = 0.05` },
          { do: <>Means add up, even if the machines often fail together.</>, math: r`20 \cdot 0.05 = 1` },
        ]}
        check={<>Take the extreme: all twenty always fail on the same days. Then on 5% of days there are 20 failures, and on all others none. The average is <M>{r`0.05 \cdot 20 = 1`}</M> again. Sharing a line changes how the failures are spread over the days, not how many there are.</>}
      />
    ),
  },
  {
    id: "ex-b1", band: 2,
    statement: <>Every box holds one of 4 different toys, equally likely. How many boxes do you expect to open before you own all
      four?</>,
    answer: r`\tfrac{25}{3}`, verify: "25/3",
    solution: (
      <Solve
        idea={<>Cut the waiting into stages: from 0 toys to 1, from 1 to 2, and so on. In each stage you wait for something with a fixed chance <M>{r`p`}</M>, and such a wait takes <M>{r`\tfrac1p`}</M> tries on average. The later the stage, the longer it takes, because fewer toys are new.</>}
        steps={[
          { do: <>The first box is always new.</>, math: r`1` },
          { do: <>With 1 toy, 3 of the 4 are new, so <M>{r`p = \tfrac34`}</M>.</>, math: r`\frac43` },
          { do: <>With 2 toys, <M>{r`p = \tfrac24`}</M>. With 3 toys, <M>{r`p = \tfrac14`}</M>.</>, math: r`\frac42 = 2, \qquad \frac41 = 4` },
          { do: <>Add the average waits of the four stages.</>, math: r`1 + \frac43 + 2 + 4 = \frac{25}{3} \approx 8.33` },
        ]}
        check={<>Try it with 2 toys: <M>{r`1 + 2 = 3`}</M>. That’s one box, and then a wait for the other toy, which turns up half of the time. For 4 toys, almost half of all the boxes go into the search for the last one.</>}
      />
    ),
  },
  {
    id: "ex-b2", band: 2,
    statement: <>The numbers 1 to 10 are put in a random order. On average, how many are in their own place (number <M>i</M> in position{" "}
      <M>i</M>)? How many places are there where a number is followed by a larger one?</>,
    answer: r`1,\ \ \tfrac92`, verify: "1, 9/2",
    solution: (
      <Solve
        idea={<>Counting is easy with counters that are 1 or 0. The average number is the sum of the probabilities, <strong>one for each place</strong>, and it doesn’t matter that the places influence each other. So you only need the chance for a single place.</>}
        steps={[
          { do: <>The number <M>{r`i`}</M> is equally likely in each of the 10 positions, so it’s in its own with chance <M>{r`\tfrac{1}{10}`}</M>. There are 10 numbers.</>, math: r`10 \cdot \frac{1}{10} = 1` },
          { do: <>For the rises, look at one pair of neighbours. Two different numbers in random order: the second is larger half of the time.</>, math: r`\frac12` },
          { do: <>There are 9 pairs of neighbours.</>, math: r`9 \cdot \frac12 = \frac92` },
        ]}
        check={<>Read the order backwards, and every rise becomes a fall. So there are as many rises as falls on average, and together they’re 9. For the first: with 2 numbers, the order is 1 2 (two fits) or 2 1 (none). The average is 1, also for 2 numbers.</>}
      />
    ),
  },
  {
    id: "ex-b3", band: 2,
    statement: <>You roll a die and may stop and win that many coins, or roll again. The last roll must be kept. If you play as well as
      possible, how much do you win on average with at most two rolls? With at most three?</>,
    answer: r`\tfrac{17}4,\ \ \tfrac{14}3`, verify: "17/4, 14/3",
    solution: (
      <Solve
        idea={<>Work <strong>backwards</strong> from the last roll. If you know what the rest of the game is worth, the decision is simple: keep the number if it’s larger than that, otherwise roll on.</>}
        steps={[
          { do: <>One roll left: you must keep it.</>, math: r`\frac{1 + 2 + 3 + 4 + 5 + 6}{6} = 3.5` },
          { do: <>Two rolls: keep 4, 5 or 6, because they beat 3.5. With 1, 2 or 3 roll again and get 3.5 on average.</>, math: r`\frac{4 + 5 + 6}{6} + \frac36 \cdot 3.5 = 2.5 + 1.75 = \frac{17}{4}` },
          { do: <>Three rolls: now the rest is worth 4.25. So keep only 5 or 6.</>, math: r`\frac{5 + 6}{6} + \frac46 \cdot \frac{17}{4} = \frac{11}{6} + \frac{17}{6} = \frac{28}{6} = \frac{14}{3}` },
        ]}
        check={<>3.5, 4.25 and 4.67: each extra roll helps, and by less each time. It can never pass 6. With three rolls you’re pickier at the beginning: a 4 was good enough with two rolls, and isn’t with three.</>}
      />
    ),
  },
  {
    id: "ex-b4", band: 2,
    statement: <>You have 2 coins and win or lose one on each fair flip. You stop with 0 or with 5. What is the chance that you stop with 5,
      and how many flips does it take on average?</>,
    answer: r`\tfrac25,\ \ 6`, verify: "2/5, 6",
    solution: (
      <Solve
        idea={<>Look one step ahead. From <M>{r`i`}</M> coins you go to <M>{r`i - 1`}</M> or <M>{r`i + 1`}</M>, each with a half. So your chance now is the <strong>average</strong> of the chances at the two neighbours. Numbers that are always the average of their neighbours lie on a straight line. For the time it’s the same, plus 1 for the step you take.</>}
        steps={[
          { do: <>The chance of reaching 5 is 0 at 0 coins and 1 at 5 coins, with a straight line in between.</>, math: r`h_i = \frac i5, \qquad h_2 = \frac25` },
          { do: <>For the time, let <M>{r`t_i`}</M> be the average number of flips from <M>{r`i`}</M>. By symmetry <M>{r`t_1 = t_4`}</M> and <M>{r`t_2 = t_3`}</M>.</>, math: r`t_1 = 1 + \frac12 \cdot 0 + \frac12t_2, \qquad t_2 = 1 + \frac12t_1 + \frac12t_2` },
          { do: <>The second gives <M>{r`\tfrac12t_2 = 1 + \tfrac12t_1`}</M>, so <M>{r`t_2 = 2 + t_1`}</M>. Put it into the first.</>, math: r`t_1 = 1 + \frac12(2 + t_1) = 2 + \frac12t_1 \quad\Rightarrow\quad t_1 = 4` },
          { do: <>Put <M>{r`t_3 = 4`}</M> into the first equation. So from 2 coins it takes on average</>, math: r`t_2 = 2 + 4 = 6` },
        ]}
        check={<>The game is fair, so on average you must end with the 2 coins you started with: <M>{r`\tfrac25 \cdot 5 = 2`}</M>. And there’s a short formula for the time: coins times missing coins, <M>{r`2 \cdot (5 - 2) = 6`}</M>.</>}
      />
    ),
  },
  {
    id: "ex-b5", band: 2, many: true,
    statement: <><M>X</M> takes values in <M>{r`\{0, 1, 2, \ldots, n\}`}</M>. Which always hold?</>,
    options: opts(<M>{r`E[X] = \sum_{k=1}^{n} P(X \ge k)`}</M>, <M>{r`E\!\left[\tfrac{1}{X+1}\right] = \tfrac{1}{E[X] + 1}`}</M>, <><M>{r`E[(X - c)^2]`}</M> is smallest at <M>{r`c = E[X]`}</M></>, <><M>{r`E|X - c|`}</M> is smallest at <M>{r`c = E[X]`}</M></>),
    verify: "A, C",
    solution: (
      <Solve
        idea={<>Test the statements with a small example: <M>{r`X`}</M> is 0, 0 or 3, each with <M>{r`\tfrac13`}</M>. Its mean is 1. Then look for the reason. A useful fact: the average squared distance from <M>{r`c`}</M> is <M>{r`\operatorname{Var}(X) + (E[X] - c)^2`}</M>.</>}
        choices={[
          <>Write <M>{r`X`}</M> as a sum of counters: one for “at least 1”, one for “at least 2”, and so on. If <M>{r`X = 3`}</M>, exactly three of them are 1. The averages add up. In the example: <M>{r`\tfrac13 + \tfrac13 + \tfrac13 = 1`}</M>.</>,
          <>In the example the left side is <M>{r`\tfrac{1 + 1 + 1/4}{3} = \tfrac34`}</M>, and the right side is <M>{r`\tfrac12`}</M>. You can’t pull an average through a curve.</>,
          <>In <M>{r`\operatorname{Var}(X) + (E[X] - c)^2`}</M> only the second part depends on <M>{r`c`}</M>, and it’s 0 at <M>{r`c = E[X]`}</M>.</>,
          <>In the example <M>{r`c = 1`}</M> gives <M>{r`\tfrac{1 + 1 + 2}{3} = \tfrac43`}</M>, and <M>{r`c = 0`}</M> gives <M>{r`\tfrac{0 + 0 + 3}{3} = 1`}</M>. So the mean isn’t the best. The median is.</>,
        ]}
        right="A, C"
        check={<>For C in the example: at <M>{r`c = 1`}</M> it’s <M>{r`\tfrac{1 + 1 + 4}{3} = 2`}</M>, at <M>{r`c = 0`}</M> it’s <M>{r`\tfrac{9}{3} = 3`}</M>, at <M>{r`c = 2`}</M> it’s <M>{r`\tfrac{4 + 4 + 1}{3} = 3`}</M>. The mean wins.</>}
      />
    ),
  },
  {
    id: "ex-b6", band: 2, many: true,
    statement: <>A fair die is rolled until the first six. <M>T</M> is the number of rolls, counting the six. Which are true?</>,
    options: opts(<><M>{r`E[T] = 6`}</M></>, <>The most likely value of <M>T</M> is 6.</>, <><M>{r`P(T > 6)`}</M> is less than a half.</>, <>After 10 rolls without a six, you still expect 6 more.</>),
    verify: "A, C, D",
    solution: (
      <Solve
        idea={<>Waiting for the first success with chance <M>{r`p`}</M> takes <M>{r`\tfrac1p`}</M> tries on average. But the average isn’t the most likely value, and it isn’t the middle either: the distribution has its peak at 1 and a long tail to the right. And the die has <strong>no memory</strong>.</>}
        choices={[
          <>If something happens with the chance <M>{r`p`}</M> on each try, you wait <M>{r`\tfrac1p`}</M> tries on average. For a six, <M>{r`p = \tfrac16`}</M>, so that’s 6 rolls.</>,
          <><M>{r`P(T = 1) = \tfrac16`}</M>. For <M>{r`T = 2`}</M> you must miss first: <M>{r`\tfrac56 \cdot \tfrac16`}</M>, less. Each value is less likely than the one before, so the most likely is 1.</>,
          <>More than 6 rolls means six misses: <M>{r`\left(\tfrac56\right)^6 = 0.335`}</M>.</>,
          <>The die doesn’t know about the ten rolls. You’re back at the start, and the wait from there is 6 again.</>,
        ]}
        right="A, C, D"
        check={<>The median is 4, because <M>{r`\left(\tfrac56\right)^3 = 0.579`}</M> is still above a half and <M>{r`\left(\tfrac56\right)^4 = 0.482`}</M> is below. So peak 1, median 4, mean 6. The long tail pulls the mean furthest to the right.</>}
      />
    ),
  },
  {
    id: "ex-b7", band: 2, many: true,
    statement: <>Which hold for every random variable <M>X</M> with a finite variance?</>,
    options: opts(<M>{r`\operatorname{Var}(X + 5) = \operatorname{Var}(X)`}</M>, <M>{r`\operatorname{Var}(-X) = -\operatorname{Var}(X)`}</M>, <M>{r`\operatorname{Var}(2X) = 2\operatorname{Var}(X)`}</M>, <>If <M>{r`\operatorname{Var}(X) = 0`}</M>, then <M>X</M> equals its mean with probability 1.</>),
    verify: "A, D",
    solution: (
      <Solve
        idea={<>The variance is an average of <strong>squared distances</strong> from the mean. So it doesn’t notice a shift, it’s never negative, and a factor comes out squared.</>}
        choices={[
          <>Every value and the mean move by 5 together. No distance changes.</>,
          <><M>{r`(-1)^2 = 1`}</M>, so <M>{r`\operatorname{Var}(-X) = \operatorname{Var}(X)`}</M>. And a variance can’t be negative anyway.</>,
          <>A factor comes out of the variance <strong>squared</strong>, because the variance is made of squares. <M>{r`2^2 = 4`}</M>, so it’s <M>{r`4\operatorname{Var}(X)`}</M>.</>,
          <>An average of squares is 0 only if every square that can happen is 0. So <M>{r`X`}</M> never leaves its mean.</>,
        ]}
        right="A, D"
        check={<>Take a coin with 0 or 2: mean 1, variance 1. <M>{r`2X`}</M> is 0 or 4: mean 2, variance 4. The <strong>standard deviation</strong> went from 1 to 2, so that one does double. That’s where the wrong idea in C comes from.</>}
      />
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
      <Solve
        idea={<>Count the cards that come <strong>before</strong> the first ace. There are 48 other cards. Give each one a counter: 1 if it comes before all four aces. For one card, look only at that card and the four aces: five cards in random order, and each is equally likely to be the first.</>}
        steps={[
          { do: <>One particular other card is before all aces with chance</>, math: r`\frac15` },
          { do: <>All 48 of them, on average.</>, math: r`48 \cdot \frac15 = 9.6` },
          { do: <>These were the cards before the first ace. Add the ace itself.</>, math: r`9.6 + 1 = 10.6` },
        ]}
        check={<>Another picture: the four aces cut the other 48 cards into 5 stretches (before the first, between, after the last). All five are alike, so each has <M>{r`\tfrac{48}{5} = 9.6`}</M> cards on average.</>}
      />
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
      <Solve
        idea={<>Don’t count runs, count where they <strong>begin</strong>. A new run begins at the first flip, and then wherever a flip differs from the one before. Each such place is a counter with an easy probability. The same trick works for three heads in a row: count the places where such a group can start.</>}
        steps={[
          { do: <>The first flip always begins a run.</>, math: r`1` },
          { do: <>Each of the other 11 flips differs from the one before it half of the time.</>, math: r`11 \cdot \frac12 = 5.5 \quad\Rightarrow\quad 1 + 5.5 = 6.5` },
          { do: <>A group of three can start at flip 1 up to flip 10. That’s 10 places, each with chance <M>{r`\tfrac12 \cdot \tfrac12 \cdot \tfrac12`}</M>.</>, math: r`10 \cdot \frac18 = 1.25` },
        ]}
        check={<>Two flips: the formula gives <M>{r`1 + \tfrac12 = 1.5`}</M> runs. HH and TT have one, HT and TH have two: the average is 1.5. The groups of three overlap and influence each other, but adding averages doesn’t mind.</>}
      />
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
      <Solve
        idea={<>In a random subset every number is in or out with chance a half, independently. For the total, add up half of each number. For the largest element, use the sum of the probabilities “at least <M>{r`k`}</M>”: <M>{r`E[M] = \sum P(M \ge k)`}</M>.</>}
        steps={[
          { do: <>Each number is in the subset with the chance one half. So the average total is half of the full one.</>, math: r`\frac12(1 + 2 + \cdots + 10) = \frac12 \cdot 55 = 27.5` },
          { do: <>The largest is <strong>below</strong> <M>{r`k`}</M> if all numbers from <M>{r`k`}</M> to 10 are out. There are <M>{r`11 - k`}</M> of them.</>, math: r`P(M < k) = \left(\frac12\right)^{11 - k}` },
          { do: <>Add up <M>{r`P(M \ge k) = 1 - \left(\tfrac12\right)^{11 - k}`}</M> for <M>{r`k`}</M> from 1 to 10.</>, math: r`10 - \left(\frac12 + \frac14 + \cdots + \frac{1}{1024}\right) = 10 - \frac{1023}{1024}` },
          { do: <>Write it on one fraction line.</>, math: r`\frac{10240 - 1023}{1024} = \frac{9217}{1024} \approx 9.001` },
        ]}
        check={<>Half of the time 10 is in, and it’s the largest. A quarter of the time it’s 9, an eighth of the time 8. The average of that is about 9. A tiny version: subsets of <M>{r`\{1, 2\}`}</M> have the largest elements 0, 1, 2, 2 with the average 1.25, and <M>{r`2 - \tfrac34 = 1.25`}</M>.</>}
      />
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
      <Solve
        idea={<>Let <M>{r`E_n`}</M> be the average number of checks until <M>{r`n`}</M> passes in a row. To get <M>{r`n`}</M> in a row, first get <M>{r`n - 1`}</M> in a row, and then do one more check. If that one fails, you’re back at zero and need <M>{r`E_n`}</M> again. That’s an equation.</>}
        steps={[
          { do: <>Write it down. The last check fails with chance <M>{r`\tfrac13`}</M>.</>, math: r`E_n = E_{n - 1} + 1 + \frac13E_n` },
          { do: <>Bring <M>{r`E_n`}</M> to one side, and multiply by <M>{r`\frac32`}</M>.</>, math: r`\frac23E_n = E_{n - 1} + 1 \quad\Rightarrow\quad E_n = \frac32(E_{n - 1} + 1)` },
          { do: <>Now climb up from <M>{r`E_0 = 0`}</M>, one step at a time.</>, math: r`E_1 = \frac32, \qquad E_2 = \frac32 \cdot \frac52 = \frac{15}{4}, \qquad E_3 = \frac32 \cdot \frac{19}{4} = \frac{57}{8}` },
        ]}
        check={<><M>{r`E_1 = \tfrac32`}</M> is the ordinary wait for one success with chance <M>{r`\tfrac23`}</M>. That fits. And if a check never failed, the rule would be <M>{r`E_n = E_{n - 1} + 1`}</M>, giving 3. The real value, 7.125, is more than twice that, because a failure throws away all progress.</>}
      />
    ),
  },
];
