import { M, MathBlock } from "@/components/Math";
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
      <>
        <MathBlock>{r`0.4 + 3k = 1 \;\Rightarrow\; k = 0.2, \qquad P(X \ge 2) = 3k = 0.6.`}</MathBlock>
        <p><strong>Check:</strong> the opposite is <M>{r`P(X \le 1) = 0.1 + 0.3 = 0.4`}</M>.</p>
      </>
    ),
  },
  {
    id: "pm-a2", band: 1,
    statement: <>A fair coin is flipped three times. <M>X</M> is the number of heads minus the number of tails. Find{" "}
      <M>{r`P(X = 1)`}</M> and <M>{r`P(X > 0)`}</M>.</>,
    answer: r`\tfrac38,\ \ \tfrac12`, verify: "3/8, 1/2",
    solution: (
      <>
        <p><M>{r`X = 1`}</M> means two heads and one tail: HHT, HTH, THH, so 3 of the 8 outcomes. <M>{r`X > 0`}</M> adds HHH:{" "}
          <M>{r`\tfrac48`}</M>.</p>
        <p><strong>Check:</strong> swapping heads and tails turns <M>X</M> into <M>{r`-X`}</M>, and <M>X</M> can&rsquo;t be 0 with three
          flips. So positive and negative must split evenly.</p>
      </>
    ),
  },
  {
    id: "pm-a3", band: 1, many: true,
    statement: <>Which of these are mass functions?</>,
    options: opts(<><M>{r`p(k) = (\tfrac12)^k`}</M> for <M>{r`k = 1, 2, 3, \ldots`}</M></>, <><M>{r`p(k) = \tfrac{k}{10}`}</M> for <M>{r`k = 1, 2, 3, 4`}</M></>, <><M>{r`p(k) = \tfrac{k - 2}{2}`}</M> for <M>{r`k = 1, 2, 3, 4`}</M></>, <><M>{r`p(k) = \tfrac1k`}</M> for <M>{r`k = 1, 2, 3`}</M></>),
    verify: "A, B",
    solution: (
      <>
        <p><strong>A:</strong> <M>{r`\tfrac12 + \tfrac14 + \tfrac18 + \cdots = 1`}</M>. <strong>B:</strong>{" "}
          <M>{r`\tfrac{1 + 2 + 3 + 4}{10} = 1`}</M>.</p>
        <p><strong>C fails</strong> although it adds to 1: <M>{r`p(1) = -\tfrac12`}</M>. <strong>D fails</strong> because it adds to{" "}
          <M>{r`\tfrac{11}6`}</M>.</p>
        <p><strong>Check:</strong> both rules, every time. C is there because most people test only the sum.</p>
      </>
    ),
  },
  {
    id: "pm-a4", band: 1,
    statement: <><M>X</M> is 1, 2 or 4 with probabilities 0.25, 0.25 and 0.5. Find <M>{r`F(3)`}</M>, <M>{r`F(4)`}</M> and{" "}
      <M>{r`F(0.5)`}</M>.</>,
    answer: r`0.5,\ \ 1,\ \ 0`, verify: "0.5, 1, 0",
    solution: (
      <>
        <p><M>{r`F(3) = P(X \le 3)`}</M> counts 1 and 2, which makes 0.5. <M>{r`F(4)`}</M> counts everything. Nothing is at or below
          0.5, so <M>{r`F(0.5) = 0`}</M>.</p>
        <p><strong>Check:</strong> <M>X</M> can&rsquo;t be 3, and <M>{r`F(3)`}</M> still exists. The staircase is defined for every
          number.</p>
      </>
    ),
  },
  {
    id: "pm-a5", band: 1, many: true,
    statement: <>Two dice are rolled. Which of these are events, and not random variables?</>,
    options: opts(<>The total is 8.</>, <>The larger number shown.</>, <>The total is smaller than the first die.</>, <>The number of sixes.</>),
    verify: "A, C",
    solution: (
      <>
        <p>An event turns out true or false. A random variable turns out to be a number. A and C are statements. B and D are numbers.</p>
        <p><strong>Check:</strong> C can never happen, and it&rsquo;s still an event. It&rsquo;s the empty one, with probability 0.</p>
      </>
    ),
  },
  {
    id: "pm-b1", band: 2,
    statement: <><M>{r`P(X = k) = c\,(\tfrac23)^k`}</M> for <M>{r`k = 0, 1, 2, \ldots`}</M> Find <M>c</M> and <M>{r`P(X \ge 3)`}</M>.</>,
    answer: r`\tfrac13,\ \ \tfrac8{27}`, verify: "1/3, 8/27",
    solution: (
      <>
        <MathBlock>{r`c \cdot \frac{1}{1 - \frac23} = 3c = 1 \;\Rightarrow\; c = \tfrac13.`}</MathBlock>
        <p>From 3 on, take out <M>{r`(\tfrac23)^3`}</M>, and what remains is the whole sum again:</p>
        <MathBlock>{r`P(X \ge 3) = (\tfrac23)^3 \cdot \underbrace{c\,(1 + \tfrac23 + \cdots)}_{1} = \tfrac{8}{27}.`}</MathBlock>
        <p><strong>Check:</strong> the first three are <M>{r`\tfrac13 + \tfrac29 + \tfrac4{27} = \tfrac{19}{27}`}</M>.</p>
      </>
    ),
  },
  {
    id: "pm-b2", band: 2,
    statement: <><M>X</M> takes the values 1 to 5, and <M>{r`F(k) = \tfrac{k^2}{25}`}</M> at each of them. Find{" "}
      <M>{r`P(X = 4)`}</M> and <M>{r`P(2 \le X \le 4)`}</M>.</>,
    answer: r`\tfrac7{25},\ \ \tfrac35`, verify: "7/25, 3/5",
    solution: (
      <>
        <MathBlock>{r`P(X = 4) = \tfrac{16 - 9}{25} = \tfrac7{25}, \qquad P(2 \le X \le 4) = F(4) - F(1) = \tfrac{16 - 1}{25} = \tfrac35.`}</MathBlock>
        <p><strong>Check:</strong> the jumps are 1, 3, 5, 7 and 9 out of 25. The middle three make <M>{r`\tfrac{15}{25}`}</M>. Using{" "}
          <M>{r`F(4) - F(2)`}</M> would throw away the value 2.</p>
      </>
    ),
  },
  {
    id: "pm-b3", band: 2,
    statement: <><M>X</M> is equally likely to be any of −2, −1, 0, 1, 2, 3. Let <M>{r`Y = X^2 - X`}</M>. How many different values can{" "}
      <M>Y</M> take, and what is <M>{r`P(Y = 2)`}</M>?</>,
    answer: r`3,\ \ \tfrac13`, verify: "3, 1/3",
    solution: (
      <>
        <p>Send each value through: <M>{r`6, 2, 0, 0, 2, 6`}</M>. So <M>Y</M> is 0, 2 or 6, each from two values of <M>X</M>, and{" "}
          <M>{r`P(Y = 2) = \tfrac26 = \tfrac13`}</M>.</p>
        <p><strong>Check:</strong> <M>{r`x^2 - x`}</M> is a parabola with its fold at <M>{r`\tfrac12`}</M>, and the six values sit evenly
          on both sides of it. That&rsquo;s why everything pairs up.</p>
      </>
    ),
  },
  {
    id: "pm-b4", band: 2, many: true,
    statement: <><M>X</M> takes whole-number values and has CDF <M>F</M>. Which are always true?</>,
    options: opts(<M>{r`F(5) \ge F(3)`}</M>, <M>{r`P(3 < X \le 5) = F(5) - F(3)`}</M>, <M>{r`P(3 \le X \le 5) = F(5) - F(3)`}</M>, <M>{r`P(X > 3) = 1 - F(3)`}</M>),
    verify: "A, B, D",
    solution: (
      <>
        <p>A and B are the staircase climbing, and by how much. D is the opposite of <M>{r`X \le 3`}</M>.</p>
        <p><strong>C is missing</strong> <M>{r`P(X = 3)`}</M>. For whole numbers the right side should be{" "}
          <M>{r`F(5) - F(2)`}</M>.</p>
        <p><strong>Check:</strong> let <M>X</M> always be 3. Then C says <M>{r`1 = 1 - 1`}</M>.</p>
      </>
    ),
  },
  {
    id: "pm-b5", band: 2,
    statement: <>Two dice are rolled and <M>D</M> is the difference between them, larger minus smaller. Find the most likely value of{" "}
      <M>D</M>, its probability, and <M>{r`P(D \ge 3)`}</M>.</>,
    answer: r`1,\ \ \tfrac5{18},\ \ \tfrac13`, verify: "1, 5/18, 1/3",
    solution: (
      <>
        <p>On the 6 by 6 grid, <M>{r`D = 0`}</M> is the diagonal with 6 squares. <M>{r`D = d`}</M> is two shorter diagonals with{" "}
          <M>{r`6 - d`}</M> squares each:</p>
        <MathBlock>{r`D = 0, 1, 2, 3, 4, 5: \quad 6,\ 10,\ 8,\ 6,\ 4,\ 2 \quad\text{out of } 36.`}</MathBlock>
        <p>The peak is <M>{r`D = 1`}</M> with <M>{r`\tfrac{10}{36} = \tfrac5{18}`}</M>, and{" "}
          <M>{r`P(D \ge 3) = \tfrac{12}{36} = \tfrac13`}</M>.</p>
        <p><strong>Check:</strong> <M>{r`6 + 10 + 8 + 6 + 4 + 2 = 36`}</M>.</p>
      </>
    ),
  },
  {
    id: "pm-c1", band: 3,
    statement: <>Four dice are rolled. What is the chance that the <em>smallest</em> number shown is exactly 2?</>,
    hints: [<span key="1">Don&rsquo;t split by how many dice show a 2.</span>, <span key="2">&ldquo;The smallest is at least 2&rdquo; is a statement about all four dice at once. So is &ldquo;at least 3&rdquo;.</span>],
    answer: r`\tfrac{41}{144}`, verify: "41/144",
    technique: "for a smallest value, use 'at least' and subtract neighbours",
    solution: (
      <>
        <MathBlock>{r`P(\text{all} \ge 2) - P(\text{all} \ge 3) = \left(\tfrac56\right)^4 - \left(\tfrac46\right)^4 = \frac{625 - 256}{1296} = \frac{369}{1296} = \frac{41}{144}.`}</MathBlock>
        <p><strong>Check:</strong> all six answers must add to 1, and they do, because each one starts where the last stopped:{" "}
          <M>{r`(1296 - 625) + (625 - 256) + \cdots + 1 = 1296`}</M>.</p>
      </>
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
      <>
        <MathBlock>{r`\sum_{k \ge m} \left(\frac1k - \frac1{k+1}\right) = \frac1m.`}</MathBlock>
        <p>With <M>{r`m = 1`}</M> the total is 1, so <M>{r`c = 1`}</M>. With <M>{r`m = 10`}</M> it&rsquo;s <M>{r`\tfrac1{10}`}</M>. The last
          one is <M>{r`\tfrac{1/10}{1/5} = \tfrac12`}</M>.</p>
        <p><strong>Check:</strong> <M>{r`P(X = 1) = \tfrac12`}</M> and <M>{r`P(X \ge 2) = \tfrac12`}</M>. They add to 1.</p>
      </>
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
      <>
        <p>If the middle is <M>m</M>, there are <M>{r`m - 1`}</M> choices below and <M>{r`9 - m`}</M> above, out of{" "}
          <M>{r`\binom93 = 84`}</M>:</p>
        <MathBlock>{r`P(5) = \frac{4 \times 4}{84} = \frac4{21}, \qquad P(2) = \frac{1 \times 7}{84} = \frac1{12}.`}</MathBlock>
        <p><strong>Check:</strong> for <M>{r`m = 2, \ldots, 8`}</M> the products are 7, 12, 15, 16, 15, 12, 7, and they add to 84.</p>
      </>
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
      <>
        <p><strong>A</strong> is the same inequality, subtracted from 1. <strong>B:</strong> the lower staircase can&rsquo;t reach one half
          any earlier than the higher one.</p>
        <p><strong>C fails.</strong> A die with faces 1 to 6 and one with faces 2 to 7 satisfy the condition, and the better die still loses some
          rolls.</p>
        <p><strong>D fails.</strong> Let <M>X</M> be 1, 2, 3 with chances 0.4, 0.3, 0.3 and <M>Y</M> be 1, 2 with chances 0.45, 0.55. The
          staircases are 0.4, 0.7, 1 against 0.45, 1, 1. The peak of <M>X</M> is 1 and the peak of <M>Y</M> is 2.</p>
        <p><strong>Check:</strong> with equal staircases, A and B hold with equality, as &ldquo;at least&rdquo; allows.</p>
      </>
    ),
  },
];
