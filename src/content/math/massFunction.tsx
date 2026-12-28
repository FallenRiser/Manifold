import { RowTable } from "@/components/dbDraw";
import { Solve } from "@/components/Solve";
import { M } from "@/components/Math";
import { opts } from "@/components/opts";
import type { Problem } from "@/components/Practice";

// Practice set for math-foundations/random-variables. Recomputed by listing cases in scripts/alg_cases/pmf.py.
const r = String.raw;

export const MASS_PROBLEMS: Problem[] = [
  {
    id: "pm-a1", band: 1,
    statement: <><M>X</M> takes the values 0, 1, 2, 3 with probabilities 0.1, 0.3, <M>k</M> and <M>{r`2k`}</M>. Find <M>k</M> and{" "}
      <M>{r`P(X \ge 2)`}</M>.</>,
    answer: r`0.2,\ \ 0.6`, verify: "0.2, 0.6",
    solution: (
      <Solve
        idea={<>A <strong>mass function</strong> gives each possible value its probability. All of them together must be 1, because something has to happen. That’s an equation for <M>{r`k`}</M>. After that, “<M>{r`X \ge 2`}</M>” means: add up the values 2 and 3.</>}
        steps={[
          { do: <>All probabilities together must be 1.</>, math: r`0.1 + 0.3 + k + 2k = 1` },
          { do: <>Collect the <M>{r`k`}</M>, and solve.</>, math: r`0.4 + 3k = 1 \quad\Rightarrow\quad 3k = 0.6 \quad\Rightarrow\quad k = 0.2` },
          { do: <>The values 2 and 3 have <M>{r`k`}</M> and <M>{r`2k`}</M>.</>, math: r`0.2 + 0.4 = 0.6` },
        ]}
        check={<>The four probabilities are 0.1, 0.3, 0.2 and 0.4. They add up to 1 and none is negative. The opposite of <M>{r`X \ge 2`}</M> is <M>{r`X \le 1`}</M> with <M>{r`0.1 + 0.3 = 0.4`}</M>, and <M>{r`1 - 0.4 = 0.6`}</M>.</>}
      />
    ),
  },
  {
    id: "pm-a2", band: 1,
    statement: <>A fair coin is flipped three times. <M>X</M> is the number of heads minus the number of tails. Find{" "}
      <M>{r`P(X = 1)`}</M> and <M>{r`P(X > 0)`}</M>.</>,
    answer: r`\tfrac38,\ \ \tfrac12`, verify: "3/8, 1/2",
    solution: (
      <Solve
        idea={<>A random variable gives every outcome a number. So list the outcomes, write the number next to each, and count. Three flips have <M>{r`2 \cdot 2 \cdot 2 = 8`}</M> equally likely outcomes.</>}
        steps={[
          { do: <>With <M>{r`h`}</M> heads there are <M>{r`3 - h`}</M> tails. The difference is</>, math: r`h - (3 - h) = 2h - 3` },
          { do: <>So 0, 1, 2, 3 heads give</>, math: r`-3, \quad -1, \quad 1, \quad 3` },
          { do: <><M>{r`X = 1`}</M> needs exactly two heads: HHT, HTH, THH.</>, math: r`P(X = 1) = \frac38` },
          { do: <><M>{r`X > 0`}</M> means 2 or 3 heads. HHH comes on top.</>, math: r`P(X > 0) = \frac48 = \frac12` },
        ]}
        check={<>Swap heads and tails, and <M>{r`X`}</M> turns into <M>{r`-X`}</M>. So positive and negative values are equally likely, and with three flips <M>{r`X`}</M> is never 0. So each side has exactly a half.</>}
      />
    ),
  },
  {
    id: "pm-a3", band: 1, many: true,
    statement: <>Which of these are mass functions?</>,
    options: opts(<><M>{r`p(k) = (\tfrac12)^k`}</M> for <M>{r`k = 1, 2, 3, \ldots`}</M></>, <><M>{r`p(k) = \tfrac{k}{10}`}</M> for <M>{r`k = 1, 2, 3, 4`}</M></>, <><M>{r`p(k) = \tfrac{k - 2}{2}`}</M> for <M>{r`k = 1, 2, 3, 4`}</M></>, <><M>{r`p(k) = \tfrac1k`}</M> for <M>{r`k = 1, 2, 3`}</M></>),
    verify: "A, B",
    solution: (
      <Solve
        idea={<>Two rules, and <strong>both</strong> have to hold. No probability may be negative, and all together they must add up to 1. So test each formula twice.</>}
        choices={[
          <><M>{r`\tfrac12 + \tfrac14 + \tfrac18 + \cdots`}</M> is a geometric series with the sum <M>{r`\tfrac{1/2}{1 - 1/2} = 1`}</M>, and nothing is negative.</>,
          <><M>{r`\tfrac{1}{10} + \tfrac{2}{10} + \tfrac{3}{10} + \tfrac{4}{10} = \tfrac{10}{10} = 1`}</M>, and nothing is negative.</>,
          <>The sum is <M>{r`-\tfrac12 + 0 + \tfrac12 + 1 = 1`}</M>. But <M>{r`p(1) = \tfrac{1 - 2}{2} = -\tfrac12`}</M> is negative.</>,
          <><M>{r`1 + \tfrac12 + \tfrac13 = \tfrac{11}{6}`}</M>. That’s more than 1.</>,
        ]}
        right="A, B"
        check={<>C is there because most people test only the sum. A chance of <M>{r`-\tfrac12`}</M> makes no sense, whatever the others are. D could be repaired: divide each value by <M>{r`\tfrac{11}{6}`}</M>.</>}
      />
    ),
  },
  {
    id: "pm-a4", band: 1,
    statement: <><M>X</M> is 1, 2 or 4 with probabilities 0.25, 0.25 and 0.5. Find <M>{r`F(3)`}</M>, <M>{r`F(4)`}</M> and{" "}
      <M>{r`F(0.5)`}</M>.</>,
    answer: r`0.5,\ \ 1,\ \ 0`, verify: "0.5, 1, 0",
    solution: (
      <Solve
        idea={<>The CDF <M>{r`F(t)`}</M> is the probability that <M>{r`X`}</M> is <strong>at most</strong> <M>{r`t`}</M>. So for any number <M>{r`t`}</M>, add up the probabilities of all values that aren’t above it. <M>{r`t`}</M> doesn’t have to be a value that <M>{r`X`}</M> can take.</>}
        steps={[
          { do: <><M>{r`F(3)`}</M>: the values 1 and 2 are at most 3, and 4 isn’t.</>, math: r`0.25 + 0.25 = 0.5` },
          { do: <><M>{r`F(4)`}</M>: now 4 counts as well.</>, math: r`0.25 + 0.25 + 0.5 = 1` },
          { do: <><M>{r`F(0.5)`}</M>: no value is at or below 0.5.</>, math: r`0` },
        ]}
        check={<>The graph is a staircase. It’s 0 up to 1, jumps to 0.25 at 1, to 0.5 at 2, stays flat until 4 and jumps to 1 there. It never goes down, and it ends at 1.</>}
      />
    ),
  },
  {
    id: "pm-a5", band: 1, many: true,
    statement: <>Two dice are rolled. Which of these are events, and not random variables?</>,
    options: opts(<>The total is 8.</>, <>The larger number shown.</>, <>The total is smaller than the first die.</>, <>The number of sixes.</>),
    verify: "A, C",
    solution: (
      <Solve
        idea={<>Ask what kind of answer you get when the dice have landed. An <strong>event</strong> has the answer yes or no. A <strong>random variable</strong> has a number as its answer.</>}
        choices={[
          <>“The total is 8” is either true or false after the throw. So it’s an event, not a number.</>,
          <>The larger number can be 1 up to 6. A number, so a random variable.</>,
          <>“Is the total smaller than the first die?” Yes or no. An event.</>,
          <>After the throw you can say a number: 0, 1 or 2 sixes. So it’s a random variable, not an event.</>,
        ]}
        right="A, C"
        check={<>C can never happen, because the second die adds at least 1. It’s still an event, with probability 0. And there’s a bridge between the two kinds: “the number of sixes <strong>is 2</strong>” is an event made from a random variable.</>}
      />
    ),
  },
  {
    id: "pm-b1", band: 2,
    statement: <><M>{r`P(X = k) = c\,(\tfrac23)^k`}</M> for <M>{r`k = 0, 1, 2, \ldots`}</M> Find <M>c</M> and <M>{r`P(X \ge 3)`}</M>.</>,
    answer: r`\tfrac13,\ \ \tfrac8{27}`, verify: "1/3, 8/27",
    solution: (
      <Solve
        idea={<>The values go on for ever, so the total is an infinite sum. But it’s a geometric series, and that has a short formula: <M>{r`1 + q + q^2 + \cdots = \tfrac{1}{1 - q}`}</M>. The total must be 1, and that fixes <M>{r`c`}</M>. For “3 or more” use the same trick again.</>}
        steps={[
          { do: <>The sum of all probabilities, with <M>{r`q = \tfrac23`}</M>.</>, math: r`c \cdot \frac{1}{1 - \frac23} = c \cdot 3 = 1 \quad\Rightarrow\quad c = \frac13` },
          { do: <>From 3 on, every term has the factor <M>{r`\left(\tfrac23\right)^3`}</M>. Take it out.</>, math: r`P(X \ge 3) = \left(\frac23\right)^3 \cdot c\left(1 + \frac23 + \left(\frac23\right)^2 + \cdots\right)` },
          { do: <>What stands behind it is the whole sum again, so it’s 1.</>, math: r`\left(\frac23\right)^3 = \frac{8}{27}` },
        ]}
        check={<>Add the first three directly: <M>{r`\tfrac13 + \tfrac29 + \tfrac{4}{27} = \tfrac{9 + 6 + 4}{27} = \tfrac{19}{27}`}</M>. And <M>{r`1 - \tfrac{19}{27} = \tfrac{8}{27}`}</M>.</>}
      />
    ),
  },
  {
    id: "pm-b2", band: 2,
    statement: <><M>X</M> takes the values 1 to 5, and <M>{r`F(k) = \tfrac{k^2}{25}`}</M> at each of them. Find{" "}
      <M>{r`P(X = 4)`}</M> and <M>{r`P(2 \le X \le 4)`}</M>.</>,
    answer: r`\tfrac7{25},\ \ \tfrac35`, verify: "7/25, 3/5",
    solution: (
      <Solve
        idea={<><M>{r`F(k)`}</M> is the probability of “at most <M>{r`k`}</M>”. To get a single value, take the <strong>jump</strong>: at most 4, minus at most 3. For a range from 2 to 4, take “at most 4” and remove “at most 1”. Be careful at the lower end: the 2 has to stay in.</>}
        steps={[
          { do: <>The CDF jumps at 4 by exactly the chance of the 4.</>, math: r`F(4) - F(3) = \frac{16}{25} - \frac{9}{25} = \frac{7}{25}` },
          { do: <>From 2 to 4: remove everything below 2.</>, math: r`F(4) - F(1) = \frac{16}{25} - \frac{1}{25} = \frac{15}{25} = \frac35` },
        ]}
        check={<>List all jumps: <M>{r`\tfrac{1}{25}, \tfrac{3}{25}, \tfrac{5}{25}, \tfrac{7}{25}, \tfrac{9}{25}`}</M>. They add up to 1. The values 2, 3 and 4 have <M>{r`\tfrac{3 + 5 + 7}{25} = \tfrac{15}{25}`}</M>. With <M>{r`F(4) - F(2)`}</M> you’d have thrown away the value 2.</>}
      />
    ),
  },
  {
    id: "pm-b3", band: 2,
    statement: <><M>X</M> is equally likely to be any of −2, −1, 0, 1, 2, 3. Let <M>{r`Y = X^2 - X`}</M>. How many different values can{" "}
      <M>Y</M> take, and what is <M>{r`P(Y = 2)`}</M>?</>,
    answer: r`3,\ \ \tfrac13`, verify: "3, 1/3",
    solution: (
      <Solve
        idea={<>To find the distribution of <M>{r`Y`}</M>, send every value of <M>{r`X`}</M> through the formula and see where it lands. If several values land on the same number, their probabilities add up.</>}
        steps={[
          { do: <>Work out <M>{r`x^2 - x`}</M> for each of the six values.</>, why: <><RowTable cols="X Y" rows="−2 6 | −1 2 | 0 0 | 1 0 | 2 2 | 3 6" /></> },
          { do: <>The different results are 0, 2 and 6.</>, math: r`3` },
          { do: <><M>{r`Y = 2`}</M> comes from <M>{r`X = -1`}</M> and from <M>{r`X = 2`}</M>.</>, math: r`\frac16 + \frac16 = \frac13` },
        ]}
        check={<>The parabola <M>{r`x^2 - x`}</M> has its lowest point at <M>{r`\tfrac12`}</M>, and the six values lie evenly around it: 0 and 1, <M>{r`-1`}</M> and 2, <M>{r`-2`}</M> and 3. So they pair up, and each result has <M>{r`\tfrac13`}</M>. Together that’s 1.</>}
      />
    ),
  },
  {
    id: "pm-b4", band: 2, many: true,
    statement: <><M>X</M> takes whole-number values and has CDF <M>F</M>. Which are always true?</>,
    options: opts(<M>{r`F(5) \ge F(3)`}</M>, <M>{r`P(3 < X \le 5) = F(5) - F(3)`}</M>, <M>{r`P(3 \le X \le 5) = F(5) - F(3)`}</M>, <M>{r`P(X > 3) = 1 - F(3)`}</M>),
    verify: "A, B, D",
    solution: (
      <Solve
        idea={<><M>{r`F(t)`}</M> is the probability of “at most <M>{r`t`}</M>”. It can only grow as <M>{r`t`}</M> grows. And <M>{r`F(5) - F(3)`}</M> removes everything up to <strong>and including</strong> 3. So look closely whether the 3 is meant to be in or out.</>}
        choices={[
          <>Everything that’s at most 3 is also at most 5. So <M>{r`F(5)`}</M> is at least as large.</>,
          <>“At most 5” without “at most 3” leaves 4 and 5. That’s <M>{r`3 < X \le 5`}</M>.</>,
          <>The left side includes the value 3, and the right side has removed it. It should be <M>{r`F(5) - F(2)`}</M> for whole numbers.</>,
          <>“More than 3” is the opposite of “at most 3”, and <M>{r`F(3)`}</M> is the chance of “at most 3”. So take it away from 1.</>,
        ]}
        right="A, B, D"
        check={<>Let <M>{r`X`}</M> always be 3. Then <M>{r`F(3) = F(5) = 1`}</M>. C would say <M>{r`P(3 \le X \le 5) = 1 - 1 = 0`}</M>, but the left side is 1. B says <M>{r`P(3 < X \le 5) = 0`}</M>, and that’s right.</>}
      />
    ),
  },
  {
    id: "pm-b5", band: 2,
    statement: <>Two dice are rolled and <M>D</M> is the difference between them, larger minus smaller. Find the most likely value of{" "}
      <M>D</M>, its probability, and <M>{r`P(D \ge 3)`}</M>.</>,
    answer: r`1,\ \ \tfrac5{18},\ \ \tfrac13`, verify: "1, 5/18, 1/3",
    solution: (
      <Solve
        idea={<>Two dice make a 6 by 6 grid with 36 equally likely squares. Write the difference into each square, and look at the pattern: equal differences lie on diagonals. The difference 0 is the main diagonal. Every other difference lies on <strong>two</strong> shorter diagonals, one on each side.</>}
        steps={[
          { do: <>Difference 0: the main diagonal.</>, math: r`6 \text{ squares}` },
          { do: <>Difference <M>{r`d`}</M>: two diagonals with <M>{r`6 - d`}</M> squares each.</>, why: <><RowTable cols="D squares" rows="0 6 | 1 10 | 2 8 | 3 6 | 4 4 | 5 2" /></> },
          { do: <>The most squares belong to <M>{r`D = 1`}</M>.</>, math: r`\frac{10}{36} = \frac{5}{18}` },
          { do: <><M>{r`D \ge 3`}</M>: add 3, 4 and 5.</>, math: r`\frac{6 + 4 + 2}{36} = \frac{12}{36} = \frac13` },
        ]}
        check={<>All squares together: <M>{r`6 + 10 + 8 + 6 + 4 + 2 = 36`}</M>. It surprises many people that a difference of 1 is more likely than a double.</>}
      />
    ),
  },
  {
    id: "pm-c1", band: 3,
    statement: <>Four dice are rolled. What is the chance that the <em>smallest</em> number shown is exactly 2?</>,
    hints: [<span key="1">Don&rsquo;t split by how many dice show a 2.</span>, <span key="2">&ldquo;The smallest is at least 2&rdquo; is a statement about all four dice at once. So is &ldquo;at least 3&rdquo;.</span>],
    answer: r`\tfrac{41}{144}`, verify: "41/144",
    technique: "for a smallest value, use 'at least' and subtract neighbours",
    solution: (
      <Solve
        idea={<>“The smallest is exactly 2” is awkward. But “the smallest is <strong>at least</strong> 2” is easy: it just means that all four dice show 2 or more. And “exactly 2” is “at least 2, but not at least 3”.</>}
        steps={[
          { do: <>All four show 2 or more: 5 good numbers out of 6 for each.</>, math: r`\left(\frac56\right)^4 = \frac{625}{1296}` },
          { do: <>All four show 3 or more: 4 good numbers.</>, math: r`\left(\frac46\right)^4 = \frac{256}{1296}` },
          { do: <>“Smallest is exactly 2” means: at least 2, but not at least 3. So subtract.</>, math: r`\frac{625 - 256}{1296} = \frac{369}{1296} = \frac{41}{144}` },
        ]}
        check={<>The same recipe for all six results must add up to 1: <M>{r`(1296 - 625) + (625 - 256) + (256 - 81) + (81 - 16) + (16 - 1) + 1 = 1296`}</M>. Everything in between cancels. And <M>{r`\tfrac{41}{144} \approx 0.285`}</M> is believable, since 1 is the most likely smallest number with <M>{r`\tfrac{671}{1296} \approx 0.518`}</M>.</>}
      />
    ),
  },
  {
    id: "pm-c2", band: 3,
    statement: <><M>{r`P(X = k) = \dfrac{c}{k(k+1)}`}</M> for <M>{r`k = 1, 2, 3, \ldots`}</M> Find <M>c</M>, <M>{r`P(X \ge 10)`}</M> and{" "}
      <M>{r`P(X \ge 10 \mid X \ge 5)`}</M>.</>,
    hints: [<span key="1">This isn&rsquo;t a geometric sum. Write out the first few terms as differences.</span>, <span key="2"><M>{r`\tfrac1{k(k+1)} = \tfrac1k - \tfrac1{k+1}`}</M>. What survives when you add them?</span>],
    answer: r`1,\ \ \tfrac1{10},\ \ \tfrac12`, verify: "1, 1/10, 1/2",
    technique: "split each term so that neighbours cancel",
    solution: (
      <Solve
        idea={<>The sum of <M>{r`\tfrac{1}{k(k + 1)}`}</M> looks hard, but each term can be split into a difference: <M>{r`\tfrac1k - \tfrac{1}{k + 1}`}</M>. When you add them up, everything in between cancels, and only the first piece is left.</>}
        steps={[
          { do: <>Split a term. Put it back over one line to see that it’s right.</>, math: r`\frac1k - \frac{1}{k + 1} = \frac{(k + 1) - k}{k(k + 1)} = \frac{1}{k(k + 1)}` },
          { do: <>Add from <M>{r`m`}</M> on. Neighbours cancel.</>, math: r`\left(\frac1m - \frac{1}{m + 1}\right) + \left(\frac{1}{m + 1} - \frac{1}{m + 2}\right) + \cdots = \frac1m` },
          { do: <>With <M>{r`m = 1`}</M> the total is <M>{r`c \cdot 1`}</M>, and that must be 1.</>, math: r`c = 1` },
          { do: <>From 10 on, the sum is <M>{r`\frac{1}{10}`}</M>.</>, math: r`P(X \ge 10) = \frac{1}{10}` },
          { do: <>Given <M>{r`X \ge 5`}</M>: divide by that probability.</>, math: r`\frac{1}{10} : \frac15 = \frac12` },
        ]}
        check={<><M>{r`P(X = 1) = \tfrac{1}{1 \cdot 2} = \tfrac12`}</M>, and <M>{r`P(X \ge 2) = \tfrac12`}</M>. Together 1. This is a distribution with a very long tail: from any point on, the chance of getting twice as far is always a half.</>}
      />
    ),
  },
  {
    id: "pm-c3", band: 3,
    statement: <>Three different numbers are drawn from 1 to 9, all choices equally likely, and put in order. What is the chance that the
      middle one is 5? That it&rsquo;s 2?</>,
    hints: [<span key="1">Fix the middle number. What does that say about the other two?</span>, <span key="2">One must come from below it and one from above it.</span>],
    answer: r`\tfrac4{21},\ \ \tfrac1{12}`, verify: "4/21, 1/12",
    technique: "fix the middle value and count each side separately",
    solution: (
      <Solve
        idea={<>If the middle number is <M>{r`m`}</M>, one of the others must be below it and one above. Count the choices on both sides and multiply. Then divide by the number of all groups of three.</>}
        steps={[
          { do: <>All groups of three from nine.</>, math: r`\binom93 = \frac{9 \cdot 8 \cdot 7}{6} = 84` },
          { do: <>Middle 5: four numbers below (1 to 4) and four above (6 to 9).</>, math: r`\frac{4 \cdot 4}{84} = \frac{16}{84} = \frac{4}{21}` },
          { do: <>Middle 2: one number below and seven above.</>, math: r`\frac{1 \cdot 7}{84} = \frac{1}{12}` },
        ]}
        check={<>Add up all possible middles, 2 to 8: <M>{r`7 + 12 + 15 + 16 + 15 + 12 + 7 = 84`}</M>. All groups are there. And the numbers are symmetric with the peak at 5, as they should be.</>}
      />
    ),
  },
  {
    id: "pm-c4", band: 3, many: true,
    statement: <>Two random variables have CDFs with <M>{r`F_X(t) \le F_Y(t)`}</M> for every <M>t</M>. Which must be true?</>,
    options: opts(<><M>{r`P(X > t) \ge P(Y > t)`}</M> for every <M>t</M></>, <>The median of <M>X</M> is at least the median of <M>Y</M> (taking the smallest median of each)</>, <><M>X</M> always comes out at least as large as <M>Y</M></>, <>The most likely value of <M>X</M> is at least the most likely value of <M>Y</M></>),
    hints: [<span key="1">A lower staircase climbs later. What does that say about large values?</span>, <span key="2">For C, think of two separate dice, one of them slightly better. For D, move a little weight around without disturbing the order of the staircases.</span>],
    verify: "A, B",
    technique: "a lower CDF means larger values, on the whole but not every time",
    solution: (
      <Solve
        idea={<>A smaller CDF means that less probability has been collected up to <M>{r`t`}</M>. So more of it lies further right: <M>{r`X`}</M> tends to be <strong>larger</strong>. But that’s a statement about the two distributions, not about what happens in a single try, and not about where the peak is.</>}
        choices={[
          <>Subtract both sides from 1, and the inequality turns round.</>,
          <>The median is where the staircase first reaches one half. The lower staircase can’t get there earlier than the higher one.</>,
          <>Take a die with 1 to 6 and one with 2 to 7. The second has the smaller CDF. It still loses when it shows 2 and the other shows 5.</>,
          <>The peak can be somewhere else. Take <M>{r`X`}</M> with the values 1, 2, 3 and the chances 0.4, 0.3, 0.3, and <M>{r`Y`}</M> with the values 1, 2 and the chances 0.45, 0.55. The CDFs are 0.4, 0.7, 1 and 0.45, 1, 1. The peak of <M>{r`X`}</M> is at 1, that of <M>{r`Y`}</M> at 2.</>,
        ]}
        right="A, B"
        check={<>Test A and B on the example in D. <M>{r`P(X > 1) = 0.6`}</M> and <M>{r`P(Y > 1) = 0.55`}</M>, fine. Both medians are 2, and “at least” allows a tie.</>}
      />
    ),
  },
];
