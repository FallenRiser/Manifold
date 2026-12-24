import { M, MathBlock } from "@/components/Math";
import { opts } from "@/components/opts";
import type { Problem } from "@/components/Practice";

// Practice set for math-foundations/events-and-conditioning. Recomputed with exact fractions in
// scripts/math_cases.py.
const r = String.raw;

export const EVENT_PROBLEMS: Problem[] = [
  {
    id: "e-a1", band: 1,
    statement: <>A fair die is rolled. <M>A</M> is &ldquo;an even number&rdquo; and <M>B</M> is &ldquo;4 or more&rdquo;. Find{" "}
      <M>{r`P(A \cap B)`}</M> and <M>{r`P(A \cup B)`}</M>.</>,
    answer: r`\tfrac13,\ \ \tfrac23`, verify: "1/3, 2/3",
    solution: (
      <>
        <p><M>{r`A = \{2,4,6\}`}</M> and <M>{r`B = \{4,5,6\}`}</M>. They share 4 and 6, and together cover 2, 4, 5 and 6.</p>
        <MathBlock>{r`P(A \cap B) = \tfrac26 = \tfrac13, \qquad P(A \cup B) = \tfrac46 = \tfrac23.`}</MathBlock>
        <p><strong>Check:</strong> <M>{r`\tfrac12 + \tfrac12 - \tfrac13 = \tfrac23`}</M>.</p>
      </>
    ),
  },
  {
    id: "e-a2", band: 1,
    statement: <>It rains on 30% of days. You&rsquo;re late on 40% of rainy days and 10% of dry ones. What is the chance that a day
      is rainy <em>and</em> you&rsquo;re late? That you&rsquo;re late at all?</>,
    answer: r`0.12,\ \ 0.19`, verify: "0.12, 0.19",
    solution: (
      <>
        <MathBlock>{r`\begin{gathered} P(\text{rain and late}) = 0.3 \times 0.4 = 0.12, \\ P(\text{late}) = 0.12 + 0.7 \times 0.1 = 0.19. \end{gathered}`}</MathBlock>
        <p><strong>Check:</strong> 19% sits between 10% and 40%, nearer 10% because most days are dry.</p>
      </>
    ),
  },
  {
    id: "e-a3", band: 1,
    statement: <>Two cards are dealt from a full pack of 52, one after the other. What is the chance that both are hearts? Give
      four decimal places.</>,
    answer: r`0.0588`, verify: "0.0588",
    solution: (
      <>
        <MathBlock>{r`P = \frac{13}{52} \times \frac{12}{51} = \frac1{17} = 0.0588.`}</MathBlock>
        <p>The second factor is a conditional probability: one heart is already gone.</p>
        <p><strong>Check:</strong> by counting sets, <M>{r`\binom{13}2 / \binom{52}2 = 78/1326 = 0.0588`}</M>.</p>
      </>
    ),
  },
  {
    id: "e-a4", band: 1, many: true,
    statement: <><M>A</M> and <M>B</M> both have positive probability and can never happen together. Which must be true?</>,
    options: opts(<M>{r`P(A \cup B) = P(A) + P(B)`}</M>, <M>{r`P(A \mid B) = 0`}</M>, <><M>A</M> and <M>B</M> are independent</>, <M>{r`P(A) + P(B) \le 1`}</M>),
    verify: "A, B, D",
    solution: (
      <>
        <p>There&rsquo;s no overlap, so A and B follow at once. D follows because the union&rsquo;s probability can&rsquo;t pass 1.</p>
        <p><strong>C is as wrong as it gets.</strong> Independent would need <M>{r`P(A \cap B) = P(A)P(B)`}</M>, and that product
          is positive while the overlap is 0.</p>
        <p><strong>Check:</strong> &ldquo;heads&rdquo; and &ldquo;tails&rdquo; on one coin. Seeing one tells you everything about
          the other.</p>
      </>
    ),
  },
  {
    id: "e-a5", band: 1,
    statement: <>A service needs all four of its parts working. Each works with probability 0.9, independently. What is the chance
      that the service works? That at least one part has failed?</>,
    answer: r`0.6561,\ \ 0.3439`, verify: "0.6561, 0.3439",
    solution: (
      <>
        <MathBlock>{r`0.9^4 = 0.6561, \qquad 1 - 0.6561 = 0.3439.`}</MathBlock>
        <p><strong>Check:</strong> adding <M>{r`4 \times 0.1 = 0.4`}</M> overshoots, because it counts days with two failures
          twice.</p>
      </>
    ),
  },
  {
    id: "e-b1", band: 2,
    statement: <><M>A</M> and <M>B</M> are independent, with <M>{r`P(A) = 0.6`}</M> and <M>{r`P(B) = 0.5`}</M>. What is the chance
      that exactly one happens? That neither does?</>,
    answer: r`0.5,\ \ 0.2`, verify: "0.5, 0.2",
    solution: (
      <>
        <MathBlock>{r`\begin{gathered} P(\text{exactly one}) = 0.6 \times 0.5 + 0.4 \times 0.5 = 0.5, \\ P(\text{neither}) = 0.4 \times 0.5 = 0.2. \end{gathered}`}</MathBlock>
        <p>This uses the fact that if <M>A</M> and <M>B</M> are independent, so are their opposites.</p>
        <p><strong>Check:</strong> both is 0.3, and <M>{r`0.5 + 0.2 + 0.3 = 1`}</M>.</p>
      </>
    ),
  },
  {
    id: "e-b2", band: 2,
    statement: <>A family has two children, each equally likely to be a girl or a boy. Given that <em>at least one</em> is a girl,
      what is the chance both are? Given that <em>the elder</em> is a girl?</>,
    answer: r`\tfrac13,\ \ \tfrac12`, verify: "1/3, 1/2",
    solution: (
      <>
        <p>The world is GG, GB, BG, BB. &ldquo;At least one girl&rdquo; leaves three of them and one is GG: <M>{r`1/3`}</M>.
          &ldquo;The elder is a girl&rdquo; leaves GG and GB: <M>{r`1/2`}</M>.</p>
        <p><strong>Check:</strong> the second fact is the stronger one, so it throws away more of the world.</p>
      </>
    ),
  },
  {
    id: "e-b3", band: 2,
    statement: <>An urn holds 5 red and 3 blue balls. Three are drawn without putting any back. What is the chance that the{" "}
      <em>second</em> is red? That all three are the same colour, to four places?</>,
    answer: r`0.625,\ \ 0.1964`, verify: "0.625, 0.1964",
    solution: (
      <>
        <p>Before you&rsquo;ve seen anything, the second ball is just a random ball: <M>{r`5/8 = 0.625`}</M>.</p>
        <MathBlock>{r`P(\text{same}) = \frac{\binom53 + \binom33}{\binom83} = \frac{11}{56} = 0.1964.`}</MathBlock>
        <p><strong>Check:</strong> split the first part on the first ball:{" "}
          <M>{r`\frac58\cdot\frac47 + \frac38\cdot\frac57 = \frac{35}{56} = \frac58`}</M>.</p>
      </>
    ),
  },
  {
    id: "e-b4", band: 2, many: true,
    statement: <><M>A</M> and <M>B</M> are independent and each has a probability strictly between 0 and 1. Which must be true?</>,
    options: opts(<><M>A</M> and <M>{r`B^c`}</M> are independent</>, <M>{r`P(A \mid B) = P(A \mid B^c)`}</M>, <><M>A</M> and <M>B</M> can&rsquo;t happen together</>, <M>{r`P(A \cup B) = 1 - P(A^c)P(B^c)`}</M>),
    verify: "A, B, D",
    solution: (
      <>
        <p><strong>A:</strong> <M>{r`P(A \cap B^c) = P(A) - P(A)P(B) = P(A)P(B^c)`}</M>. <strong>B:</strong> both equal{" "}
          <M>{r`P(A)`}</M>. <strong>D:</strong> &ldquo;at least one&rdquo; is the opposite of &ldquo;neither&rdquo;, and the
          opposites are independent.</p>
        <p><strong>C fails</strong>, because <M>{r`P(A \cap B) = P(A)P(B) > 0`}</M>.</p>
        <p><strong>Check:</strong> try it on two coins, with <M>A</M> &ldquo;first is heads&rdquo; and <M>B</M> &ldquo;second is
          heads&rdquo;.</p>
      </>
    ),
  },
  {
    id: "e-b5", band: 2,
    statement: <>Five people are each equally likely to have been born in any of the 12 months, independently. What is the chance that
      at least two share a month? Give four decimal places.</>,
    answer: r`0.6181`, verify: "0.6181",
    solution: (
      <>
        <MathBlock>{r`1 - \frac{12 \times 11 \times 10 \times 9 \times 8}{12^5} = 1 - \frac{95040}{248832} = 0.6181.`}</MathBlock>
        <p><strong>Check:</strong> multiply the chances of dodging the months already taken:{" "}
          <M>{r`\frac{11}{12}\cdot\frac{10}{12}\cdot\frac{9}{12}\cdot\frac{8}{12} = 0.3819`}</M>.</p>
        <p>Five people make ten pairs, which is why it&rsquo;s so much likelier than it feels.</p>
      </>
    ),
  },
  {
    id: "e-c1", band: 3,
    statement: <>Two fair bits <M>X</M> and <M>Y</M> are drawn independently, and <M>Z</M> is 1 when they differ and 0 when
      they&rsquo;re equal. Any two of the three are independent. What is the chance that all three are 1? That at least one is?</>,
    hints: [<span key="1">Don&rsquo;t multiply three halves. Is the triple really free?</span>, <span key="2">Only four outcomes exist. Write out <M>{r`(X, Y, Z)`}</M> for each.</span>],
    answer: r`0,\ \ \tfrac34`, verify: "0, 3/4",
    technique: "independent in pairs doesn't mean independent together: go back to the outcomes",
    solution: (
      <>
        <p>The four equally likely outcomes are 000, 011, 101 and 110. None is 111, so the first answer is 0, not{" "}
          <M>{r`1/8`}</M>. Three of the four contain a 1.</p>
        <p><strong>Check:</strong> any two do look independent. For example <M>{r`X = 1, Z = 1`}</M> happens in one outcome of
          four, which is <M>{r`\frac12 \times \frac12`}</M>. But knowing two of them settles the third.</p>
      </>
    ),
  },
  {
    id: "e-c2", band: 3,
    statement: <>You and a friend take turns rolling a fair die, and the first to roll a 6 wins. You go first. What is the chance
      you win? Give four decimal places.</>,
    hints: [<span key="1">You could add an endless series. Or notice that the game starts again.</span>, <span key="2">After two misses it&rsquo;s your turn with nothing changed. Call your chance <M>p</M> and write an equation for it.</span>],
    answer: r`\tfrac{6}{11} = 0.5455`, verify: "0.5455",
    technique: "first-step thinking: after one round the problem is the same, so the answer appears in its own equation",
    solution: (
      <>
        <p>You win now with probability <M>{r`1/6`}</M>. Otherwise you both have to miss, and you&rsquo;re back at the start:</p>
        <MathBlock>{r`p = \tfrac16 + \tfrac56 \cdot \tfrac56\, p \;\Rightarrow\; p\left(1 - \tfrac{25}{36}\right) = \tfrac16 \;\Rightarrow\; p = \tfrac{6}{11}.`}</MathBlock>
        <p><strong>Check:</strong> your friend faces the same game, one roll later, so they win with{" "}
          <M>{r`\frac56 p = \frac5{11}`}</M>. The two add to 1.</p>
      </>
    ),
  },
  {
    id: "e-c3", band: 3,
    statement: <>Ten people draw straws one at a time without putting them back, and exactly one straw is short. What is the chance
      that the seventh person gets it? What is it once you know that the first three didn&rsquo;t?</>,
    hints: [<span key="1">You can multiply six conditional chances. You don&rsquo;t have to.</span>, <span key="2">Deal all ten straws face down first. Is any seat special?</span>],
    answer: r`0.1,\ \ \tfrac17`, verify: "0.1, 1/7",
    technique: "symmetry: before anyone looks, every place in the order is alike",
    solution: (
      <>
        <p>The short straw is equally likely to be in any of ten places, so it&rsquo;s <M>{r`1/10`}</M> for the seventh as for the
          first. Once three are ruled out, seven places are left and they&rsquo;re still alike: <M>{r`1/7`}</M>.</p>
        <p><strong>Check:</strong> the long product cancels all the way down:{" "}
          <M>{r`\frac9{10}\cdot\frac89\cdot\frac78\cdot\frac67\cdot\frac56\cdot\frac45\cdot\frac14 = \frac1{10}`}</M>.</p>
      </>
    ),
  },
  {
    id: "e-c4", band: 3,
    statement: <><M>{r`P(A) = 0.8`}</M> and <M>{r`P(B) = 0.7`}</M>, and you know nothing else. What are the smallest and largest
      possible values of <M>{r`P(A \cap B)`}</M>, and the smallest possible <M>{r`P(A \mid B)`}</M> to four places?</>,
    hints: [<span key="1">You aren&rsquo;t told they&rsquo;re independent, so 0.56 isn&rsquo;t the answer.</span>, <span key="2">The union can&rsquo;t be more than 1. What does that force on the overlap?</span>],
    answer: r`0.5,\ \ 0.7,\ \ 0.7143`, verify: "0.5, 0.7, 0.7143",
    technique: "squeeze the overlap between 'the union is at most 1' and 'the overlap fits inside both'",
    solution: (
      <>
        <MathBlock>{r`P(A \cap B) = 0.8 + 0.7 - P(A \cup B) \ge 1.5 - 1 = 0.5.`}</MathBlock>
        <p>The overlap also fits inside <M>B</M>, so it&rsquo;s at most 0.7. Then <M>{r`P(A \mid B) \ge 0.5/0.7 = 0.7143`}</M>.</p>
        <p><strong>Check:</strong> the 20% where <M>A</M> fails can all sit inside <M>B</M>, leaving <M>{r`0.7 - 0.2 = 0.5`}</M>.
          Independence gives 0.56, which is in between, as it must be.</p>
      </>
    ),
  },
];
