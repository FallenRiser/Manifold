import { M, MathBlock } from "@/components/Math";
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
      <>
        <MathBlock>{r`\binom42 \left(\tfrac16\right)^2 \left(\tfrac56\right)^2 = \frac{6 \times 25}{1296} = \frac{25}{216}, \qquad 4 \times \tfrac16 = \tfrac23.`}</MathBlock>
        <p><strong>Check:</strong> that&rsquo;s 11.6%. With an average of 0.67, two sixes should be uncommon and not rare.</p>
      </>
    ),
  },
  {
    id: "bi-a2", band: 1,
    statement: <>A binomial variable has mean 6 and variance 4.2. Find <M>n</M> and <M>p</M>.</>,
    answer: r`20,\ \ 0.3`, verify: "20, 0.3",
    solution: (
      <>
        <MathBlock>{r`1 - p = \frac{4.2}{6} = 0.7, \qquad p = 0.3, \qquad n = \frac{6}{0.3} = 20.`}</MathBlock>
        <p><strong>Check:</strong> <M>{r`20 \times 0.3 \times 0.7 = 4.2`}</M>. A binomial can never have a variance above its mean.</p>
      </>
    ),
  },
  {
    id: "bi-a3", band: 1,
    statement: <><M>X</M> is equally likely to be any whole number from 1 to 9. Find its mean and variance.</>,
    answer: r`5,\ \ \tfrac{20}3`, verify: "5, 20/3",
    solution: (
      <>
        <MathBlock>{r`\frac{9 + 1}{2} = 5, \qquad \frac{9^2 - 1}{12} = \frac{80}{12} = \frac{20}3.`}</MathBlock>
        <p><strong>Check:</strong> squared distances from 5 are 16, 9, 4, 1, 0, 1, 4, 9, 16. They add to 60, and{" "}
          <M>{r`60/9 = 20/3`}</M>.</p>
      </>
    ),
  },
  {
    id: "bi-a4", band: 1, many: true,
    statement: <>Which of these counts are binomial?</>,
    options: opts(<>heads in 10 flips of a bent coin</>, <>aces in 5 cards dealt from a pack</>, <>flips until the first head</>, <>rainy days in the next 7, if each day is wet with chance 0.3, independently</>),
    verify: "A, D",
    solution: (
      <>
        <p>A and D have a fixed number of independent tries with the same chance. The coin may be bent, as long as it stays the
          same.</p>
        <p><strong>B:</strong> each card changes the pack. <strong>C:</strong> the number of flips isn&rsquo;t fixed.</p>
        <p><strong>Check:</strong> for C there&rsquo;s no largest value. A binomial can never pass <M>n</M>.</p>
      </>
    ),
  },
  {
    id: "bi-a5", band: 1,
    statement: <>For which <M>p</M> does a single yes-or-no try have the largest variance, and how large is it?</>,
    answer: r`\tfrac12,\ \ \tfrac14`, verify: "1/2, 1/4",
    solution: (
      <>
        <MathBlock>{r`p(1-p) = \tfrac14 - \left(p - \tfrac12\right)^2 \;\le\; \tfrac14, \quad\text{equal at } p = \tfrac12.`}</MathBlock>
        <p><strong>Check:</strong> at <M>{r`p = 0`}</M> or 1 nothing is uncertain, and the formula gives 0.</p>
      </>
    ),
  },
  {
    id: "bi-b1", band: 2,
    statement: <>A quiz has 10 questions with 4 choices each, and you guess every one. What is the chance of at least two right answers? Give four
      decimal places.</>,
    answer: r`0.7560`, verify: "0.7560",
    solution: (
      <>
        <p>Two terms on one side, nine on the other. Take the two:</p>
        <MathBlock>{r`1 - 0.75^{10} - 10(0.25)(0.75)^9 = 1 - 0.0563 - 0.1877 = 0.7560.`}</MathBlock>
        <p><strong>Check:</strong> the average is 2.5 right, so getting 2 or more should be the usual case.</p>
      </>
    ),
  },
  {
    id: "bi-b2", band: 2,
    statement: <>Three independent tries, each with the same chance <M>p</M> of success. The chance of no success at all is{" "}
      <M>{r`\tfrac1{64}`}</M>. Find <M>p</M> and the chance of exactly two successes.</>,
    answer: r`\tfrac34,\ \ \tfrac{27}{64}`, verify: "3/4, 27/64",
    solution: (
      <>
        <MathBlock>{r`(1-p)^3 = \tfrac1{64} \;\Rightarrow\; p = \tfrac34, \qquad 3 \left(\tfrac34\right)^2 \tfrac14 = \tfrac{27}{64}.`}</MathBlock>
        <p><strong>Check:</strong> all four chances are <M>{r`\tfrac{1}{64}, \tfrac{9}{64}, \tfrac{27}{64}, \tfrac{27}{64}`}</M>. The last two tie because{" "}
          <M>{r`(n+1)p = 3`}</M> is whole.</p>
      </>
    ),
  },
  {
    id: "bi-b3", band: 2,
    statement: <><M>X</M> is equally likely to be any whole number from <M>a</M> to <M>b</M>. Its mean is 7 and its variance is 10. Find <M>a</M> and{" "}
      <M>b</M>.</>,
    answer: r`2,\ \ 12`, verify: "2, 12",
    solution: (
      <>
        <p>Only the number of values <M>m</M> affects the variance:</p>
        <MathBlock>{r`\frac{m^2 - 1}{12} = 10 \;\Rightarrow\; m = 11.`}</MathBlock>
        <p>Eleven values centred on 7 are 2 to 12.</p>
        <p><strong>Check:</strong> from 2 to 12 there are <M>{r`12 - 2 + 1 = 11`}</M> values, not 10.</p>
      </>
    ),
  },
  {
    id: "bi-b4", band: 2,
    statement: <>Two printers are switched on together. Every minute, the first one jams with probability <M>{r`\tfrac13`}</M> and the second with
      probability <M>{r`\tfrac14`}</M>, independently of everything else. How many minutes do you expect until the first jam (counting that
      minute)? What is the chance that both jam in that same minute?</>,
    answer: r`2,\ \ \tfrac16`, verify: "2, 1/6",
    solution: (
      <>
        <p>A minute is quiet with probability <M>{r`\tfrac23 \times \tfrac34 = \tfrac12`}</M>. So the first jam is a geometric wait with chance{" "}
          <M>{r`\tfrac12`}</M>, and takes 2 minutes on average.</p>
        <p>Given that something jammed in that minute, both did with probability</p>
        <MathBlock>{r`\frac{\frac13 \times \frac14}{\frac12} = \frac16.`}</MathBlock>
        <p><strong>Check:</strong> only the first has <M>{r`\tfrac13 \cdot \tfrac34 = \tfrac14`}</M>, only the second{" "}
          <M>{r`\tfrac23 \cdot \tfrac14 = \tfrac16`}</M>, both <M>{r`\tfrac1{12}`}</M>. Together that&rsquo;s one half.</p>
      </>
    ),
  },
  {
    id: "bi-b5", band: 2, many: true,
    statement: <><M>X</M> and <M>Y</M> are independent, <M>X</M> binomial with <M>n</M> tries and <M>Y</M> with <M>m</M>, both with the same chance{" "}
      <M>p</M> between 0 and 1. Which are true?</>,
    options: opts(<><M>{r`X + Y`}</M> is binomial with <M>{r`n + m`}</M> tries and chance <M>p</M></>, <><M>{r`n - X`}</M> is binomial with <M>n</M> tries and chance <M>{r`1 - p`}</M></>, <><M>{r`2X`}</M> is binomial with <M>{r`2n`}</M> tries and chance <M>p</M></>, <><M>{r`X - Y`}</M> is binomial</>),
    verify: "A, B",
    solution: (
      <>
        <p>A: put the tries in one long row. B: count the failures.</p>
        <p><strong>C fails:</strong> <M>{r`2X`}</M> is never odd. Its variance is <M>{r`4np(1-p)`}</M>, twice what <M>{r`2n`}</M> tries would have.{" "}
          <strong>D fails:</strong> it can be negative.</p>
        <p><strong>Check:</strong> A needs the <em>same</em> <M>p</M>. With two different chances the sum is a count of successes and still not
          binomial.</p>
      </>
    ),
  },
  {
    id: "bi-b6", band: 2, many: true,
    statement: <>A box holds 20 parts, 5 of them faulty. You take 4 without putting any back. <M>X</M> is the number of faulty ones you get. Which are
      true?</>,
    options: opts(<><M>{r`E[X] = 1`}</M></>, <><M>{r`\operatorname{Var}(X) < 0.75`}</M></>, <>The third part you take is faulty with probability <M>{r`\tfrac14`}</M>.</>, <>Whether the third is faulty is independent of whether the first is.</>),
    verify: "A, B, C",
    solution: (
      <>
        <p>C: if you haven&rsquo;t looked at the others, the third part is as good as a random part from the box. Then A follows by adding four of those.</p>
        <p><strong>D fails.</strong> If the first is faulty, the third is with probability <M>{r`\tfrac4{19}`}</M>, not <M>{r`\tfrac5{20}`}</M>.</p>
        <p>B: with putting back, the variance would be <M>{r`4 \cdot \tfrac14 \cdot \tfrac34 = 0.75`}</M>, and without it&rsquo;s smaller. It comes to 0.632.</p>
        <p><strong>Check:</strong> take all 20 and you get exactly 5 every time. The variance has shrunk all the way to 0.</p>
      </>
    ),
  },
  {
    id: "bi-b7", band: 2, many: true,
    statement: <><M>T</M> is the number of independent tries up to and including the first success, each with chance <M>p</M> between 0 and 1. Which are true for
      every such <M>p</M>?</>,
    options: opts(<M>{r`P(T > m + n \mid T > m) = P(T > n)`}</M>, <>The most likely value of <M>T</M> is 1.</>, <><M>T</M> is as likely to be even as odd.</>, <>If two people try separately with the same <M>p</M>, the smaller of their two values of <M>T</M> is also geometric.</>),
    verify: "A, B, D",
    solution: (
      <>
        <p>A is <M>{r`\tfrac{q^{m+n}}{q^m} = q^n`}</M>. B: each value has <M>q</M> times the chance of the one before. D: count rounds in which somebody succeeds,
          with chance <M>{r`1 - q^2`}</M> each time.</p>
        <p><strong>C fails.</strong> Pair 1 with 2, 3 with 4 and so on. The odd one always has the larger chance, so odd wins:{" "}
          <M>{r`P(\text{odd}) = \tfrac{1}{1 + q}`}</M>.</p>
        <p><strong>Check:</strong> for a fair coin, odd has probability <M>{r`\tfrac12 + \tfrac18 + \tfrac1{32} + \cdots = \tfrac23`}</M>.</p>
      </>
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
      <>
        <p>In <M>{r`(q - p)^n`}</M> every term with an odd number of heads has a minus sign. Adding cancels them and doubles the rest:</p>
        <MathBlock>{r`P(\text{even}) = \frac{1 + (1 - 2p)^n}{2} = \frac{1 + 0.4^5}{2} = 0.50512.`}</MathBlock>
        <p><strong>Check:</strong> directly, <M>{r`0.16807 + 0.3087 + 0.02835 = 0.50512`}</M> for 0, 2 and 4 heads.</p>
      </>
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
      <>
        <p>All seven are needed when the score is 3 to 3: <M>{r`\binom63 (0.6)^3(0.4)^3 = 0.2765`}</M>.</p>
        <p>Let them always play seven. Whoever was first to 4 wins still has at least 4 of the 7, so A wins the series exactly when a
          binomial with 7 tries is at least 4:</p>
        <MathBlock>{r`35(0.6)^4(0.4)^3 + 21(0.6)^5(0.4)^2 + 7(0.6)^6(0.4) + 0.6^7 = 0.7102.`}</MathBlock>
        <p><strong>Check:</strong> by length, 4 to 7 games: <M>{r`0.1296 + 0.2074 + 0.2074 + 0.1659 = 0.7102`}</M>.</p>
      </>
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
      <>
        <p><M>{r`X(X-1)`}</M> counts ordered pairs of successes. There are <M>{r`10 \times 9`}</M> ordered pairs of tries, each a success twice with
          chance 0.16: <M>{r`90 \times 0.16 = 14.4`}</M>.</p>
        <MathBlock>{r`E\!\left[\frac1{Y+1}\right] = \frac18 \sum_{k=0}^3 \frac{1}{k+1}\binom3k = \frac18 \cdot \frac14 \sum_{k=0}^3 \binom4{k+1} = \frac{2^4 - 1}{32} = \frac{15}{32}.`}</MathBlock>
        <p><strong>Check:</strong> <M>{r`\operatorname{Var}(X) + E[X]^2 - E[X] = 2.4 + 16 - 4 = 14.4`}</M>, and{" "}
          <M>{r`\tfrac18\left(1 + \tfrac32 + 1 + \tfrac14\right) = \tfrac{15}{32}`}</M>.</p>
      </>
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
      <>
        <p>With <M>w</M> for Ana&rsquo;s chance, <M>{r`w = \tfrac13 + \tfrac23 \cdot \tfrac23\, w`}</M>, so <M>{r`w = \tfrac{1/3}{5/9} = \tfrac35`}</M>.</p>
        <p>A round fails with probability <M>{r`\tfrac49`}</M>. The number of failed rounds before the end has the same distribution whoever wins, with
          average <M>{r`\tfrac{4/9}{5/9} = \tfrac45`}</M>. Each costs two shots, and Ana&rsquo;s winning shot is one more:</p>
        <MathBlock>{r`2 \times \tfrac45 + 1 = 2.6.`}</MathBlock>
        <p><strong>Check:</strong> if Ben wins it&rsquo;s one shot more, 3.6. Overall <M>{r`0.6(2.6) + 0.4(3.6) = 3`}</M>, which is{" "}
          <M>{r`1/p`}</M>.</p>
      </>
    ),
  },
];
