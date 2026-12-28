import { Solve } from "@/components/Solve";
import { M } from "@/components/Math";
import { opts } from "@/components/opts";
import type { Problem } from "@/components/Practice";

// Practice set for math-foundations/binomial. Recomputed by building each distribution one try at a time in
// scripts/alg_cases/binom.py.
const r = String.raw;

export const BINOMIAL_PROBLEMS: Problem[] = [
  {
    id: "bi-a1", band: 1,
    statement: <>A fair die is rolled 4 times. What is the chance of exactly two sixes? What is the expected number of sixes?</>,
    answer: r`\tfrac{25}{216},\ \ \tfrac23`, verify: "25/216, 2/3",
    solution: (
      <Solve
        idea={<>A fixed number of independent tries with the same chance of success: that’s a <strong>binomial</strong> count. The chance of exactly <M>{r`k`}</M> successes has three parts: the number of ways to place the successes, times the chance of <M>{r`k`}</M> successes, times the chance that all others fail.</>}
        steps={[
          { do: <>Two sixes can fall on 2 of the 4 rolls.</>, math: r`\binom42 = 6` },
          { do: <>One such order has the chance</>, math: r`\left(\frac16\right)^2 \cdot \left(\frac56\right)^2 = \frac{1}{36} \cdot \frac{25}{36} = \frac{25}{1296}` },
          { do: <>Every order has the same chance. So multiply by their number.</>, math: r`6 \cdot \frac{25}{1296} = \frac{150}{1296} = \frac{25}{216}` },
          { do: <>The average number of sixes is tries times chance.</>, math: r`4 \cdot \frac16 = \frac23` },
        ]}
        check={<>List all: 0 sixes <M>{r`\tfrac{625}{1296}`}</M>, 1 six <M>{r`\tfrac{500}{1296}`}</M>, 2 sixes <M>{r`\tfrac{150}{1296}`}</M>, 3 sixes <M>{r`\tfrac{20}{1296}`}</M>, 4 sixes <M>{r`\tfrac{1}{1296}`}</M>. The tops add up to 1296. If you forget the 6 orders, they don’t.</>}
      />
    ),
  },
  {
    id: "bi-a2", band: 1,
    statement: <>A binomial variable has mean 6 and variance 4.2. Find <M>n</M> and <M>p</M>.</>,
    answer: r`20,\ \ 0.3`, verify: "20, 0.3",
    solution: (
      <Solve
        idea={<>For a binomial count, the mean is <M>{r`np`}</M> and the variance is <M>{r`np(1 - p)`}</M>. So the variance is the mean times <M>{r`(1 - p)`}</M>. Divide the two given numbers, and <M>{r`n`}</M> drops out.</>}
        steps={[
          { do: <>The variance is <M>{r`np(1 - p)`}</M> and the mean is <M>{r`np`}</M>. Divide, and only <M>{r`1 - p`}</M> is left.</>, math: r`1 - p = \frac{4.2}{6} = 0.7` },
          { do: <>So the chance of success is</>, math: r`p = 0.3` },
          { do: <>Now the mean <M>{r`np = 6`}</M> gives the number of tries.</>, math: r`n \cdot 0.3 = 6 \quad\Rightarrow\quad n = 20` },
        ]}
        check={<>Put both back: <M>{r`20 \cdot 0.3 = 6`}</M> and <M>{r`20 \cdot 0.3 \cdot 0.7 = 4.2`}</M>. And remember: for a binomial the variance is always below the mean. If somebody gives you a larger one, it isn’t binomial.</>}
      />
    ),
  },
  {
    id: "bi-a3", band: 1,
    statement: <><M>X</M> is equally likely to be any whole number from 1 to 9. Find its mean and variance.</>,
    answer: r`5,\ \ \tfrac{20}3`, verify: "5, 20/3",
    solution: (
      <Solve
        idea={<>All whole numbers from 1 to <M>{r`n`}</M> equally likely: by symmetry the mean is in the middle, <M>{r`\tfrac{n + 1}{2}`}</M>. For the variance there’s the formula <M>{r`\tfrac{n^2 - 1}{12}`}</M>.</>}
        steps={[
          { do: <>Equally likely numbers have their mean in the middle.</>, math: r`\frac{9 + 1}{2} = 5` },
          { do: <>For <M>{r`n`}</M> equally likely whole numbers in a row, the variance is <M>{r`\frac{n^2 - 1}{12}`}</M>.</>, math: r`\frac{9^2 - 1}{12} = \frac{80}{12} = \frac{20}{3}` },
        ]}
        check={<>Without the formula. The distances from 5 are 4, 3, 2, 1, 0, 1, 2, 3, 4. Their squares: <M>{r`16 + 9 + 4 + 1 + 0 + 1 + 4 + 9 + 16 = 60`}</M>. Shared among 9 values: <M>{r`\tfrac{60}{9} = \tfrac{20}{3}`}</M>.</>}
      />
    ),
  },
  {
    id: "bi-a4", band: 1, many: true,
    statement: <>Which of these counts are binomial?</>,
    options: opts(<>heads in 10 flips of a bent coin</>, <>aces in 5 cards dealt from a pack</>, <>flips until the first head</>, <>rainy days in the next 7, if each day is wet with chance 0.3, independently</>),
    verify: "A, D",
    solution: (
      <Solve
        idea={<>Three questions decide whether a count is binomial. Is the <strong>number of tries fixed</strong> beforehand? Is the <strong>chance the same</strong> in every try? Are the tries <strong>independent</strong>? All three answers must be yes.</>}
        choices={[
          <>10 flips, always the same coin, independent. That the coin is bent only means that the chance isn’t a half.</>,
          <>The cards aren’t put back. After an ace, the next ace is less likely. So the tries aren’t independent.</>,
          <>The number of flips isn’t fixed. You stop when heads comes. That’s a geometric count.</>,
          <>There’s a fixed number of tries, 7 days. Each has the same chance, 0.3, and they’re independent. You count the wet ones. That’s binomial.</>,
        ]}
        right="A, D"
        check={<>A quick test for C: can the count be arbitrarily large? Yes, you may have to wait very long. A binomial count can never be above <M>{r`n`}</M>. For B: with 5 cards and 4 aces, “5 aces” is impossible, while a binomial with 5 tries would give it a small chance.</>}
      />
    ),
  },
  {
    id: "bi-a5", band: 1,
    statement: <>For which <M>p</M> does a single yes-or-no try have the largest variance, and how large is it?</>,
    answer: r`\tfrac12,\ \ \tfrac14`, verify: "1/2, 1/4",
    solution: (
      <Solve
        idea={<>A single yes-or-no try has the variance <M>{r`p(1 - p)`}</M>. That’s a parabola in <M>{r`p`}</M> that opens downwards, with zeros at 0 and 1. Its top is halfway between them.</>}
        steps={[
          { do: <><M>{r`p(1 - p)`}</M> is a parabola with zeros at 0 and 1. It’s highest halfway between them.</>, math: r`p = \frac12` },
          { do: <>Put one half into <M>{r`p(1 - p)`}</M>.</>, math: r`\frac12 \cdot \frac12 = \frac14` },
        ]}
        check={<>Complete the square: <M>{r`p(1 - p) = \tfrac14 - \left(p - \tfrac12\right)^2`}</M>. Nothing is above <M>{r`\tfrac14`}</M>. It makes sense too: a fair coin is the hardest to predict, and with <M>{r`p = 0`}</M> or 1 nothing is uncertain. This <M>{r`\tfrac14`}</M> is useful as a worst case when you don’t know <M>{r`p`}</M>.</>}
      />
    ),
  },
  {
    id: "bi-b1", band: 2,
    statement: <>A quiz has 10 questions with 4 choices each, and you guess every one. What is the chance of at least two right answers? Give four
      decimal places.</>,
    answer: r`0.7560`, verify: "0.7560",
    solution: (
      <Solve
        idea={<>“At least two” would be nine cases: 2, 3, up to 10. Its opposite has only two: 0 or 1 right answer. Work those out and subtract from 1. Each guess is right with chance <M>{r`\tfrac14`}</M>.</>}
        steps={[
          { do: <>None right: all ten guesses miss, each with the chance <M>{r`\frac34`}</M>.</>, math: r`0.75^{10} \approx 0.0563` },
          { do: <>Exactly one right: choose which question, one hit, nine misses.</>, math: r`10 \cdot 0.25 \cdot 0.75^9 \approx 0.1877` },
          { do: <>“At least two” is everything except none and one.</>, math: r`1 - 0.0563 - 0.1877 = 0.7560` },
        ]}
        check={<>On average <M>{r`10 \cdot 0.25 = 2.5`}</M> answers are right. So getting 2 or more should be the normal case, and 76% fits. Don’t forget the factor 10 in the second step: the right answer can be on any of the ten questions.</>}
      />
    ),
  },
  {
    id: "bi-b2", band: 2,
    statement: <>Three independent tries, each with the same chance <M>p</M> of success. The chance of no success at all is{" "}
      <M>{r`\tfrac1{64}`}</M>. Find <M>p</M> and the chance of exactly two successes.</>,
    answer: r`\tfrac34,\ \ \tfrac{27}{64}`, verify: "3/4, 27/64",
    solution: (
      <Solve
        idea={<>“No success in three tries” means three failures in a row, and their chances multiply. So take the third root to get the chance of one failure.</>}
        steps={[
          { do: <>No success means three failures in a row. Take the cube root.</>, math: r`(1 - p)^3 = \frac{1}{64} \quad\Rightarrow\quad 1 - p = \frac14` },
          { do: <>So the chance of success is</>, math: r`p = \frac34` },
          { do: <>Exactly two successes: 3 ways to place the failure.</>, math: r`3 \cdot \left(\frac34\right)^2 \cdot \frac14 = 3 \cdot \frac{9}{16} \cdot \frac14 = \frac{27}{64}` },
        ]}
        check={<>All four chances: <M>{r`\tfrac{1}{64}`}</M>, <M>{r`\tfrac{9}{64}`}</M>, <M>{r`\tfrac{27}{64}`}</M>, <M>{r`\tfrac{27}{64}`}</M> for 0, 1, 2 and 3 successes. They add up to <M>{r`\tfrac{64}{64}`}</M>.</>}
      />
    ),
  },
  {
    id: "bi-b3", band: 2,
    statement: <><M>X</M> is equally likely to be any whole number from <M>a</M> to <M>b</M>. Its mean is 7 and its variance is 10. Find <M>a</M> and{" "}
      <M>b</M>.</>,
    answer: r`2,\ \ 12`, verify: "2, 12",
    solution: (
      <Solve
        idea={<>The variance depends only on <strong>how many</strong> values there are, not on where they lie, because moving everything changes no distance. With <M>{r`m`}</M> values in a row it’s <M>{r`\tfrac{m^2 - 1}{12}`}</M>. So first find <M>{r`m`}</M>, and then put the block of values so that its middle is the mean.</>}
        steps={[
          { do: <>Let <M>{r`m`}</M> be the number of values. The variance is <M>{r`\frac{m^2 - 1}{12}`}</M>, so solve for <M>{r`m`}</M>.</>, math: r`\frac{m^2 - 1}{12} = 10 \quad\Rightarrow\quad m^2 = 121 \quad\Rightarrow\quad m = 11` },
          { do: <>11 values around the middle 7: five on each side.</>, math: r`7 - 5 = 2, \qquad 7 + 5 = 12` },
        ]}
        check={<>From 2 to 12 there are <M>{r`12 - 2 + 1 = 11`}</M> values, not 10. The mean is <M>{r`\tfrac{2 + 12}{2} = 7`}</M>, and the variance <M>{r`\tfrac{121 - 1}{12} = 10`}</M>.</>}
      />
    ),
  },
  {
    id: "bi-b4", band: 2,
    statement: <>Two printers are switched on together. Every minute, the first one jams with probability <M>{r`\tfrac13`}</M> and the second with
      probability <M>{r`\tfrac14`}</M>, independently of everything else. How many minutes do you expect until the first jam (counting that
      minute)? What is the chance that both jam in that same minute?</>,
    answer: r`2,\ \ \tfrac16`, verify: "2, 1/6",
    solution: (
      <Solve
        idea={<>“Until the first jam” is a wait. So find the chance that a single minute brings a jam, from either printer. The opposite is easier: a minute in which <strong>neither</strong> jams. For the second question, you know that something jammed in that minute, so it’s a conditional probability.</>}
        steps={[
          { do: <>In a quiet minute, neither of them jams.</>, math: r`\frac23 \cdot \frac34 = \frac12` },
          { do: <>In every other minute at least one jams.</>, math: r`1 - \frac12 = \frac12` },
          { do: <>The average wait is one over the chance.</>, math: r`\frac{1}{1/2} = 2` },
          { do: <>Both jam in a minute with chance <M>{r`\tfrac13 \cdot \tfrac14 = \tfrac{1}{12}`}</M>. Given that something jammed:</>, math: r`\frac{1}{12} : \frac12 = \frac16` },
        ]}
        check={<>Split the minutes with a jam: only the first <M>{r`\tfrac13 \cdot \tfrac34 = \tfrac14`}</M>, only the second <M>{r`\tfrac23 \cdot \tfrac14 = \tfrac16`}</M>, both <M>{r`\tfrac{1}{12}`}</M>. Together <M>{r`\tfrac{3 + 2 + 1}{12} = \tfrac12`}</M>. And both is 1 part of those 6.</>}
      />
    ),
  },
  {
    id: "bi-b5", band: 2, many: true,
    statement: <><M>X</M> and <M>Y</M> are independent, <M>X</M> binomial with <M>n</M> tries and <M>Y</M> with <M>m</M>, both with the same chance{" "}
      <M>p</M> between 0 and 1. Which are true?</>,
    options: opts(<><M>{r`X + Y`}</M> is binomial with <M>{r`n + m`}</M> tries and chance <M>p</M></>, <><M>{r`n - X`}</M> is binomial with <M>n</M> tries and chance <M>{r`1 - p`}</M></>, <><M>{r`2X`}</M> is binomial with <M>{r`2n`}</M> tries and chance <M>p</M></>, <><M>{r`X - Y`}</M> is binomial</>),
    verify: "A, B",
    solution: (
      <Solve
        idea={<>A binomial variable counts successes in independent tries with the <strong>same</strong> chance. So for each expression, ask whether you can describe it as such a count. A quick test: can it take exactly the values 0, 1, up to the number of tries?</>}
        choices={[
          <>Put the <M>{r`n`}</M> tries and the <M>{r`m`}</M> tries in one long row. All are independent and have the same <M>{r`p`}</M>.</>,
          <><M>{r`n - X`}</M> counts the failures. A failure has the chance <M>{r`1 - p`}</M>.</>,
          <><M>{r`2X`}</M> is always even. A count of successes in <M>{r`2n`}</M> tries can be odd.</>,
          <>A binomial variable counts successes, so it’s never below 0. But <M>{r`X - Y`}</M> can be negative. So it can’t be binomial.</>,
        ]}
        right="A, B"
        check={<>Compare variances for C: <M>{r`\operatorname{Var}(2X) = 4np(1 - p)`}</M>, while <M>{r`2n`}</M> tries have <M>{r`2np(1 - p)`}</M>. Twice too much. And A needs the same <M>{r`p`}</M>: with two different chances, the sum counts successes, but it isn’t binomial.</>}
      />
    ),
  },
  {
    id: "bi-b6", band: 2, many: true,
    statement: <>A box holds 20 parts, 5 of them faulty. You take 4 without putting any back. <M>X</M> is the number of faulty ones you get. Which are
      true?</>,
    options: opts(<><M>{r`E[X] = 1`}</M></>, <><M>{r`\operatorname{Var}(X) < 0.75`}</M></>, <>The third part you take is faulty with probability <M>{r`\tfrac14`}</M>.</>, <>Whether the third is faulty is independent of whether the first is.</>),
    verify: "A, B, C",
    solution: (
      <Solve
        idea={<>Without putting back, the draws influence each other, so this isn’t a binomial. But the <strong>average</strong> doesn’t care about that. And each single part, before you’ve seen any of the others, is just a random part from the box. The influence shows up only in the variance: it gets smaller.</>}
        choices={[
          <>Each of the 4 parts is faulty with chance <M>{r`\tfrac{5}{20} = \tfrac14`}</M>. Averages add up: <M>{r`4 \cdot \tfrac14 = 1`}</M>.</>,
          <>With putting back it would be <M>{r`4 \cdot \tfrac14 \cdot \tfrac34 = 0.75`}</M>. Without, multiply by <M>{r`\tfrac{20 - 4}{20 - 1} = \tfrac{16}{19}`}</M>: <M>{r`0.632`}</M>.</>,
          <>You haven’t looked at the first two, so the third is as random as the first.</>,
          <>If the first is faulty, 4 faulty ones are left among 19: <M>{r`\tfrac{4}{19}`}</M> instead of <M>{r`\tfrac{5}{20}`}</M>.</>,
        ]}
        right="A, B, C"
        check={<>Go to the extreme for B: take all 20 parts. Then you get exactly 5 faulty ones every time, and the variance is 0. The more of the box you take, the less is left to chance.</>}
      />
    ),
  },
  {
    id: "bi-b7", band: 2, many: true,
    statement: <><M>T</M> is the number of independent tries up to and including the first success, each with chance <M>p</M> between 0 and 1. Which are true for
      every such <M>p</M>?</>,
    options: opts(<M>{r`P(T > m + n \mid T > m) = P(T > n)`}</M>, <>The most likely value of <M>T</M> is 1.</>, <><M>T</M> is as likely to be even as odd.</>, <>If two people try separately with the same <M>p</M>, the smaller of their two values of <M>T</M> is also geometric.</>),
    verify: "A, B, D",
    solution: (
      <Solve
        idea={<><M>{r`T`}</M> is a wait for the first success. With <M>{r`q = 1 - p`}</M>, “longer than <M>{r`n`}</M>” means <M>{r`n`}</M> failures in a row, so <M>{r`P(T > n) = q^n`}</M>. Most questions about the geometric distribution can be answered with this one line.</>}
        choices={[
          <><M>{r`\tfrac{P(T > m + n)}{P(T > m)} = \tfrac{q^{m + n}}{q^m} = q^n`}</M>. The past doesn’t count.</>,
          <><M>{r`P(T = k) = q^{k - 1}p`}</M>. Each value has <M>{r`q`}</M> times the chance of the one before, so the first is the largest.</>,
          <>Pair 1 with 2, 3 with 4, and so on. In each pair the odd number is more likely. So odd wins.</>,
          <>Watch both people round by round. Somebody succeeds in a round with chance <M>{r`1 - q^2`}</M>, always the same. So the first success of the two is a geometric wait as well.</>,
        ]}
        right="A, B, D"
        check={<>For C with a fair coin: odd is <M>{r`\tfrac12 + \tfrac18 + \tfrac{1}{32} + \cdots = \tfrac{1/2}{1 - 1/4} = \tfrac23`}</M>. For A with a die: <M>{r`P(T > 7 \mid T > 5) = \left(\tfrac56\right)^2 = P(T > 2)`}</M>.</>}
      />
    ),
  },
  {
    id: "bi-c1", band: 3,
    statement: <>A bent coin lands heads with probability 0.3. It&rsquo;s flipped 5 times. What is the chance of an <em>even</em> number of heads (0
      counts as even)?</>,
    hints: [<span key="1">You could add three terms. For 50 flips you couldn&rsquo;t. Find something that cancels the odd terms.</span>, <span key="2">Expand <M>{r`(q + p)^n`}</M> and <M>{r`(q - p)^n`}</M>, and add them.</span>],
    answer: r`0.50512`, verify: "0.50512",
    technique: "add the expansions of (q + p) and (q - p) to the power n",
    solution: (
      <Solve
        idea={<>You could add the chances of 0, 2 and 4 heads. For 5 flips that’s fine, but for 100 it isn’t. Trick: write down <M>{r`(q + p)^n = 1`}</M> and <M>{r`(q - p)^n`}</M>. In the second, every term with an odd number of heads has a minus. Add the two, and the odd ones cancel while the even ones double.</>}
        steps={[
          { do: <>The difference of the two chances.</>, math: r`q - p = 0.7 - 0.3 = 0.4` },
          { do: <>Raise it to the number of flips.</>, math: r`0.4^5 = 0.01024` },
          { do: <>The two chances add up to 1, and this is their difference. So add 1 and halve.</>, math: r`\frac{1 + 0.01024}{2} = 0.50512` },
        ]}
        check={<>Directly: 0 heads <M>{r`0.7^5 = 0.16807`}</M>, 2 heads <M>{r`10 \cdot 0.09 \cdot 0.343 = 0.3087`}</M>, 4 heads <M>{r`5 \cdot 0.0081 \cdot 0.7 = 0.02835`}</M>. Together 0.50512. The more flips, the closer to a half.</>}
      />
    ),
  },
  {
    id: "bi-c2", band: 3,
    statement: <>Two teams play until one has won 4 games. Team A wins each game with probability 0.6, independently. What is the chance that all 7
      games are needed? That A wins the series? Give four decimal places.</>,
    hints: [<span key="1">Seven games are needed exactly when nobody is finished after six.</span>, <span key="2">For the second part, imagine they always play all seven games. Does that change who wins the series?</span>],
    answer: r`0.2765,\ \ 0.7102`, verify: "0.2765, 0.7102",
    technique: "play the imaginary games too, and the length stops mattering",
    solution: (
      <Solve
        idea={<>All 7 games are needed when it’s 3 to 3 after six. For the series, imagine that they <strong>always</strong> play all seven, even if it’s decided. That doesn’t change who wins: whoever was first to 4 has at least 4 of the 7. So it’s an ordinary binomial with 7 tries.</>}
        steps={[
          { do: <>All 7 games are needed exactly if it stands 3 to 3 after six.</>, math: r`\binom63 \cdot 0.6^3 \cdot 0.4^3 = 20 \cdot 0.216 \cdot 0.064 = 0.27648 \approx 0.2765` },
          { do: <>A wins at least 4 of 7: add 4, 5, 6 and 7 wins.</>, math: r`\begin{gathered}35 \cdot 0.6^4 \cdot 0.4^3 = 0.29030\\ 21 \cdot 0.6^5 \cdot 0.4^2 = 0.26127\\ 7 \cdot 0.6^6 \cdot 0.4 = 0.13064\\ 0.6^7 = 0.02799\end{gathered}` },
          { do: <>Add the four cases.</>, math: r`0.29030 + 0.26127 + 0.13064 + 0.02799 = 0.7102` },
        ]}
        check={<>Count by the length of the series. A wins in 4: <M>{r`0.6^4 = 0.1296`}</M>. In 5: <M>{r`4 \cdot 0.6^4 \cdot 0.4 = 0.20736`}</M>. In 6: <M>{r`10 \cdot 0.6^4 \cdot 0.4^2 = 0.20736`}</M>. In 7: <M>{r`20 \cdot 0.6^4 \cdot 0.4^3 = 0.16589`}</M>. Together 0.7102.</>}
      />
    ),
  },
  {
    id: "bi-c3", band: 3,
    statement: <>Let <M>X</M> be binomial with 10 tries and chance 0.4. Find <M>{r`E[X(X-1)]`}</M>. Let <M>Y</M> be the number of heads in 3 fair flips.
      Find <M>{r`E\!\left[\tfrac1{Y+1}\right]`}</M>.</>,
    hints: [<span key="1">Each factor is there to cancel something inside <M>{r`\binom nk`}</M>.</span>, <span key="2"><M>{r`k(k-1)\binom nk = n(n-1)\binom{n-2}{k-2}`}</M>, and <M>{r`\tfrac{1}{k+1}\binom nk = \tfrac1{n+1}\binom{n+1}{k+1}`}</M>.</span>],
    answer: r`14.4,\ \ \tfrac{15}{32}`, verify: "14.4, 15/32",
    technique: "let the factor slip into the binomial coefficient, then sum a shifted binomial",
    solution: (
      <Solve
        idea={<><M>{r`X(X - 1)`}</M> is the number of <strong>ordered pairs</strong> of successes. So instead of adding over all values, count pairs of tries: each pair is a double success with chance <M>{r`p^2`}</M>. For <M>{r`\tfrac{1}{Y + 1}`}</M> there are only four values, so just add them up.</>}
        steps={[
          { do: <>Count the ordered pairs of tries: 10 for the first, 9 for the second.</>, math: r`10 \cdot 9 = 90` },
          { do: <>Each pair is a success twice with <M>{r`0.4^2`}</M>.</>, math: r`90 \cdot 0.16 = 14.4` },
          { do: <>For <M>{r`Y`}</M>, the chances of 0, 1, 2, 3 heads are <M>{r`\tfrac18, \tfrac38, \tfrac38, \tfrac18`}</M>. Multiply each by <M>{r`\tfrac{1}{Y + 1}`}</M>.</>, math: r`\frac18 \cdot 1 + \frac38 \cdot \frac12 + \frac38 \cdot \frac13 + \frac18 \cdot \frac14` },
          { do: <>Put everything over the common denominator 32.</>, math: r`\frac{4 + 6 + 4 + 1}{32} = \frac{15}{32}` },
        ]}
        check={<>For the first: <M>{r`E[X^2] - E[X]`}</M>, with <M>{r`E[X] = 4`}</M> and <M>{r`E[X^2] = \operatorname{Var} + 4^2 = 2.4 + 16 = 18.4`}</M>. So <M>{r`18.4 - 4 = 14.4`}</M>. And for the second, <M>{r`\tfrac{1}{E[Y] + 1} = 0.4`}</M> would be wrong: <M>{r`\tfrac{15}{32} = 0.469`}</M>.</>}
      />
    ),
  },
  {
    id: "bi-c4", band: 3,
    statement: <>Ana and Ben take turns to shoot, Ana first. Each shot scores with probability <M>{r`\tfrac13`}</M>, and the first to score wins. What is
      the chance that Ana wins? If she did win, how many shots were taken on average?</>,
    hints: [<span key="1">Look one round ahead. If both miss, where are you?</span>, <span key="2">When Ana wins, some number of complete rounds failed first. Each failed round is two shots, and the number of failed rounds is a geometric wait minus one.</span>],
    answer: r`\tfrac35,\ \ 2.6`, verify: "3/5, 2.6",
    technique: "treat a whole round as one try",
    solution: (
      <Solve
        idea={<>If both miss, the game starts again, exactly as before. So write an equation for Ana’s chance <M>{r`w`}</M> in which <M>{r`w`}</M> appears twice. For the number of shots, count in rounds: every round without a goal costs two shots, and Ana’s winning shot is one more.</>}
        steps={[
          { do: <>Ana scores at once, or both miss and it starts again.</>, math: r`w = \frac13 + \frac23 \cdot \frac23 \cdot w = \frac13 + \frac49w` },
          { do: <>Bring the <M>{r`w`}</M> to one side, and solve.</>, math: r`\frac59w = \frac13 \quad\Rightarrow\quad w = \frac35` },
          { do: <>A round without a goal has the chance <M>{r`\tfrac49`}</M>. How many of them come before the end, on average?</>, math: r`\frac{4/9}{5/9} = \frac45`, why: <>That number doesn’t depend on who wins in the end.</> },
          { do: <>Two shots for each of them, plus the winning shot.</>, math: r`2 \cdot \frac45 + 1 = 2.6` },
        ]}
        check={<>If Ben wins, it’s one shot more: 3.6. Averaged over both: <M>{r`\tfrac35 \cdot 2.6 + \tfrac25 \cdot 3.6 = 1.56 + 1.44 = 3`}</M>. And the plain wait for a goal with chance <M>{r`\tfrac13`}</M> is 3 shots. It fits.</>}
      />
    ),
  },
];
