import { RowTable } from "@/components/dbDraw";
import { Solve } from "@/components/Solve";
import { M } from "@/components/Math";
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
      <Solve
        idea={<>An event is a set of outcomes. <M>{r`A \cap B`}</M> is what’s in <strong>both</strong> sets, <M>{r`A \cup B`}</M> is what’s in <strong>at least one</strong>. With a fair die each outcome has the chance <M>{r`\tfrac16`}</M>, so list the sets and count.</>}
        steps={[
          { do: <>Write the two events as lists.</>, math: r`A = \{2, 4, 6\}, \qquad B = \{4, 5, 6\}` },
          { do: <>In both events are only 4 and 6.</>, math: r`P(A \cap B) = \frac26 = \frac13` },
          { do: <>In at least one: 2, 4, 5 and 6.</>, math: r`P(A \cup B) = \frac46 = \frac23` },
        ]}
        check={<>Use the addition rule: <M>{r`P(A) + P(B) - P(A \cap B) = \tfrac12 + \tfrac12 - \tfrac13 = \tfrac23`}</M>. You have to subtract the overlap, because 4 and 6 were counted in both halves.</>}
      />
    ),
  },
  {
    id: "e-a2", band: 1,
    statement: <>It rains on 30% of days. You&rsquo;re late on 40% of rainy days and 10% of dry ones. What is the chance that a day
      is rainy <em>and</em> you&rsquo;re late? That you&rsquo;re late at all?</>,
    answer: r`0.12,\ \ 0.19`, verify: "0.12, 0.19",
    solution: (
      <Solve
        idea={<>“Late on 40% of rainy days” is a <strong>conditional</strong> probability: it’s 40% of the rainy days, not of all days. For “rainy <strong>and</strong> late” take that share of the 30%. For “late at all”, add up the two ways it can happen: on rainy days and on dry days.</>}
        steps={[
          { do: <>First the chance of rain, then the chance of being late on such a day. Multiply.</>, math: r`0.3 \cdot 0.4 = 0.12` },
          { do: <>Dry and late. 70% of days are dry.</>, math: r`0.7 \cdot 0.1 = 0.07` },
          { do: <>You’re late on a rainy or on a dry day. That can’t be both, so add.</>, math: r`0.12 + 0.07 = 0.19` },
        ]}
        check={<>Imagine 100 days. 30 are rainy, and you’re late on 12 of them. 70 are dry, and you’re late on 7. That’s 19 late days. The 19% lies between 10% and 40%, closer to 10%, because most days are dry.</>}
      />
    ),
  },
  {
    id: "e-a3", band: 1,
    statement: <>Two cards are dealt from a full pack of 52, one after the other. What is the chance that both are hearts? Give
      four decimal places.</>,
    answer: r`0.0588`, verify: "0.0588",
    solution: (
      <Solve
        idea={<>Two cards one after the other. For “both” you multiply, but the second factor must take into account what happened first: one heart is gone, and one card is gone.</>}
        steps={[
          { do: <>The first card is a heart: 13 of 52.</>, math: r`\frac{13}{52} = \frac14` },
          { do: <>Then 12 hearts are left among 51 cards.</>, math: r`\frac{12}{51} = \frac{4}{17}` },
          { do: <>Both have to happen. So multiply.</>, math: r`\frac14 \cdot \frac{4}{17} = \frac{1}{17} \approx 0.0588` },
        ]}
        check={<>Count pairs without order: <M>{r`\binom{13}{2} = 78`}</M> pairs of hearts among <M>{r`\binom{52}{2} = 1326`}</M> pairs. <M>{r`\tfrac{78}{1326} = 0.0588`}</M>. If you put the first card back, it would be <M>{r`\tfrac{1}{16} = 0.0625`}</M>, a bit more.</>}
      />
    ),
  },
  {
    id: "e-a4", band: 1, many: true,
    statement: <><M>A</M> and <M>B</M> both have positive probability and can never happen together. Which must be true?</>,
    options: opts(<M>{r`P(A \cup B) = P(A) + P(B)`}</M>, <M>{r`P(A \mid B) = 0`}</M>, <><M>A</M> and <M>B</M> are independent</>, <M>{r`P(A) + P(B) \le 1`}</M>),
    verify: "A, B, D",
    solution: (
      <Solve
        idea={<>Don’t mix up two words. <strong>Can’t happen together</strong> means: the overlap is empty. <strong>Independent</strong> means: knowing one tells you nothing about the other, <M>{r`P(A \cap B) = P(A)P(B)`}</M>. These are nearly opposites. If two things exclude each other, seeing one tells you that the other didn’t happen.</>}
        choices={[
          <>The rule is <M>{r`P(A) + P(B) - P(A \cap B)`}</M>, and the overlap is 0.</>,
          <>The two can’t happen together. So if you know that <M>{r`B`}</M> happened, <M>{r`A`}</M> surely didn’t, and its probability is 0.</>,
          <>Independent would need <M>{r`P(A \cap B) = P(A)P(B)`}</M>. The left side is 0, and the right side is a product of two positive numbers.</>,
          <>The left side is <M>{r`P(A \cup B)`}</M>, and no probability is above 1.</>,
        ]}
        right="A, B, D"
        check={<>Take one coin with “heads” and “tails”. <M>{r`P(A) + P(B) = 1`}</M>, they never happen together, and if you know one, you know the other completely.</>}
      />
    ),
  },
  {
    id: "e-a5", band: 1,
    statement: <>A service needs all four of its parts working. Each works with probability 0.9, independently. What is the chance
      that the service works? That at least one part has failed?</>,
    answer: r`0.6561,\ \ 0.3439`, verify: "0.6561, 0.3439",
    solution: (
      <Solve
        idea={<>“All four work” with independent parts: multiply. “At least one has failed” is the <strong>opposite</strong> of “all four work”. For questions with “at least one”, the opposite is nearly always the shorter way.</>}
        steps={[
          { do: <>All four have to work, and they’re independent. So multiply.</>, math: r`0.9 \cdot 0.9 \cdot 0.9 \cdot 0.9 = 0.6561` },
          { do: <>“At least one has failed” is the opposite of “all work”.</>, math: r`1 - 0.6561 = 0.3439` },
        ]}
        check={<>A tempting short cut is <M>{r`4 \cdot 0.1 = 0.4`}</M>. That’s too much, because days on which two parts fail are counted twice. The true value must be a bit below 0.4, and it is. Notice how four good parts make a service that fails on every third day.</>}
      />
    ),
  },
  {
    id: "e-b1", band: 2,
    statement: <><M>A</M> and <M>B</M> are independent, with <M>{r`P(A) = 0.6`}</M> and <M>{r`P(B) = 0.5`}</M>. What is the chance
      that exactly one happens? That neither does?</>,
    answer: r`0.5,\ \ 0.2`, verify: "0.5, 0.2",
    solution: (
      <Solve
        idea={<>“Exactly one” can happen in two ways: <M>{r`A`}</M> without <M>{r`B`}</M>, or <M>{r`B`}</M> without <M>{r`A`}</M>. They exclude each other, so add them. And if <M>{r`A`}</M> and <M>{r`B`}</M> are independent, then so are “not <M>{r`A`}</M>” and “<M>{r`B`}</M>” and all the other combinations, so you may multiply.</>}
        steps={[
          { do: <><M>{r`A`}</M> happens and <M>{r`B`}</M> doesn’t. They’re independent, so multiply.</>, math: r`0.6 \cdot 0.5 = 0.3` },
          { do: <><M>{r`B`}</M> happens and <M>{r`A`}</M> doesn’t.</>, math: r`0.4 \cdot 0.5 = 0.2` },
          { do: <>These two cases exclude each other. So add them.</>, math: r`0.3 + 0.2 = 0.5` },
          { do: <>Neither: both stay away.</>, math: r`0.4 \cdot 0.5 = 0.2` },
        ]}
        check={<>There are three possibilities: both, exactly one, neither. Both is <M>{r`0.6 \cdot 0.5 = 0.3`}</M>. And <M>{r`0.3 + 0.5 + 0.2 = 1`}</M>.</>}
      />
    ),
  },
  {
    id: "e-b2", band: 2,
    statement: <>A family has two children, each equally likely to be a girl or a boy. Given that <em>at least one</em> is a girl,
      what is the chance both are? Given that <em>the elder</em> is a girl?</>,
    answer: r`\tfrac13,\ \ \tfrac12`, verify: "1/3, 1/2",
    solution: (
      <Solve
        idea={<>Write down all equally likely cases, with the elder child first. A condition crosses out the cases that don’t fit. The probability is then counted among the ones that are <strong>left</strong>.</>}
        steps={[
          { do: <>There are four cases, all equally likely. Write the elder first.</>, math: r`GG, \quad GB, \quad BG, \quad BB` },
          { do: <>“At least one girl” crosses out only BB. Three are left, and one of them is GG.</>, math: r`\frac13` },
          { do: <>“The elder is a girl” crosses out BG and BB. Two are left, and one of them is GG.</>, math: r`\frac12` },
        ]}
        check={<>Use the formula for the first: <M>{r`\tfrac{P(GG)}{P(\text{at least one})} = \tfrac14 : \tfrac34 = \tfrac13`}</M>. The second condition tells you more, because it says <strong>which</strong> child it is. So it crosses out more cases.</>}
      />
    ),
  },
  {
    id: "e-b3", band: 2,
    statement: <>An urn holds 5 red and 3 blue balls. Three are drawn without putting any back. What is the chance that the{" "}
      <em>second</em> is red? That all three are the same colour, to four places?</>,
    answer: r`0.625,\ \ 0.1964`, verify: "0.625, 0.1964",
    solution: (
      <Solve
        idea={<>For the second ball you’d think that you need to know the first. But nobody told you what it was, so there’s no information to use: the second ball is as random as any other. For “all the same colour”, count groups: three reds, or three blues.</>}
        steps={[
          { do: <>The second ball is just a random ball out of 8, and 5 are red.</>, math: r`\frac58 = 0.625` },
          { do: <>For the second question, count all groups of three balls.</>, math: r`\binom83 = 56` },
          { do: <>Three reds, or three blues.</>, math: r`\binom53 + \binom33 = 10 + 1 = 11` },
          { do: <>Add the two cases, and divide by all groups.</>, math: r`\frac{11}{56} \approx 0.1964` },
        ]}
        check={<>Split the first part by the first ball: red then red is <M>{r`\tfrac58 \cdot \tfrac47 = \tfrac{20}{56}`}</M>, and blue then red is <M>{r`\tfrac38 \cdot \tfrac57 = \tfrac{15}{56}`}</M>. Together <M>{r`\tfrac{35}{56} = \tfrac58`}</M>.</>}
      />
    ),
  },
  {
    id: "e-b4", band: 2, many: true,
    statement: <><M>A</M> and <M>B</M> are independent and each has a probability strictly between 0 and 1. Which must be true?</>,
    options: opts(<><M>A</M> and <M>{r`B^c`}</M> are independent</>, <M>{r`P(A \mid B) = P(A \mid B^c)`}</M>, <><M>A</M> and <M>B</M> can&rsquo;t happen together</>, <M>{r`P(A \cup B) = 1 - P(A^c)P(B^c)`}</M>),
    verify: "A, B, D",
    solution: (
      <Solve
        idea={<><strong>Independent</strong> means <M>{r`P(A \cap B) = P(A)P(B)`}</M>: whether <M>{r`B`}</M> happens changes nothing for <M>{r`A`}</M>. Then it also changes nothing whether <M>{r`B`}</M> <strong>doesn’t</strong> happen. So everything with “not” works too. And since both probabilities are positive, they do happen together sometimes.</>}
        choices={[
          <><M>{r`P(A \cap B^c) = P(A) - P(A)P(B) = P(A)(1 - P(B)) = P(A)P(B^c)`}</M>.</>,
          <>Both are equal to <M>{r`P(A)`}</M>. That’s what independence says in words.</>,
          <><M>{r`P(A \cap B) = P(A)P(B)`}</M> is above 0. So they can happen together.</>,
          <>“At least one” is the opposite of “neither”. And “neither” is <M>{r`P(A^c)P(B^c)`}</M>, because the opposites are independent as well.</>,
        ]}
        right="A, B, D"
        check={<>Two coins, <M>{r`A`}</M>: first is heads, <M>{r`B`}</M>: second is heads. B: whatever the second coin does, the first is heads half the time. D: <M>{r`1 - \tfrac12 \cdot \tfrac12 = \tfrac34`}</M>, and three of the four outcomes have at least one head.</>}
      />
    ),
  },
  {
    id: "e-b5", band: 2,
    statement: <>Five people are each equally likely to have been born in any of the 12 months, independently. What is the chance that
      at least two share a month? Give four decimal places.</>,
    answer: r`0.6181`, verify: "0.6181",
    solution: (
      <Solve
        idea={<>“At least two share a month” can happen in many ways: one pair, two pairs, three the same. The opposite is a single case: <strong>all five months are different</strong>. Count that, and subtract from 1.</>}
        steps={[
          { do: <>All possibilities: 12 for each of the 5 people.</>, math: r`12^5 = 248832` },
          { do: <>All different: 12 for the first, then one fewer each time.</>, math: r`12 \cdot 11 \cdot 10 \cdot 9 \cdot 8 = 95040` },
          { do: <>The chance that all are different.</>, math: r`\frac{95040}{248832} \approx 0.3819` },
          { do: <>“At least two share a month” is the opposite of “all different”.</>, math: r`1 - 0.3819 = 0.6181` },
        ]}
        check={<>Go person by person: <M>{r`\tfrac{11}{12} \cdot \tfrac{10}{12} \cdot \tfrac{9}{12} \cdot \tfrac{8}{12} = 0.3819`}</M>. It feels too likely for only five people. But five people make <M>{r`\binom52 = 10`}</M> pairs, and every pair has a chance to match.</>}
      />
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
      <Solve
        idea={<>Write out the whole world: <M>{r`X`}</M> and <M>{r`Y`}</M> have four equally likely combinations, and <M>{r`Z`}</M> follows from them. Then count. The point of this example: any <strong>two</strong> of the three are independent, but all three together aren’t, because the third is decided by the other two.</>}
        steps={[
          { do: <>List the four outcomes as <M>{r`X`}</M>, <M>{r`Y`}</M>, <M>{r`Z`}</M>.</>, why: <><RowTable cols="X Y Z" rows="0 0 0 | 0 1 1 | 1 0 1 | 1 1 0" /></> },
          { do: <>Is there a row with 1 1 1? No.</>, math: r`P(\text{all three are 1}) = 0` },
          { do: <>How many rows have at least one 1? Three.</>, math: r`\frac34` },
        ]}
        check={<>If all three were independent, the first answer would be <M>{r`\tfrac12 \cdot \tfrac12 \cdot \tfrac12 = \tfrac18`}</M>. It’s 0 instead. But pairs do behave: <M>{r`X = 1`}</M> and <M>{r`Z = 1`}</M> happens in one row of four, and <M>{r`\tfrac12 \cdot \tfrac12 = \tfrac14`}</M>.</>}
      />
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
      <Solve
        idea={<>The game may go on for ever, but it has a loop: if you both miss, you’re back at the start, with the same chances as before. So let <M>{r`p`}</M> be your chance to win, and write an equation in which <M>{r`p`}</M> appears on both sides.</>}
        steps={[
          { do: <>You can win at once, with a 6 on the first roll.</>, math: r`\frac16` },
          { do: <>Otherwise you miss and your friend misses. Then it’s the same game again.</>, math: r`\frac56 \cdot \frac56 \cdot p = \frac{25}{36}p` },
          { do: <>Then everything begins again, and your chance is <M>{r`p`}</M> once more. Put both together.</>, math: r`p = \frac16 + \frac{25}{36}p \quad\Rightarrow\quad \frac{11}{36}p = \frac16` },
          { do: <>Divide by <M>{r`\frac{11}{36}`}</M>.</>, math: r`p = \frac16 \cdot \frac{36}{11} = \frac{6}{11} \approx 0.5455` },
        ]}
        check={<>Your friend is in the same position, one roll later, so they win with <M>{r`\tfrac56p = \tfrac{5}{11}`}</M>. The two add up to 1. And going first is an advantage, but a small one: a little above a half.</>}
      />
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
      <Solve
        idea={<>Before anything is known, no place in the queue is special: the short straw is equally likely to be the first, the second, or the seventh. Information changes that. Once three places are ruled out, the others are still alike, only there are fewer of them.</>}
        steps={[
          { do: <>The short straw is equally likely to land in any of the ten places.</>, math: r`\frac{1}{10} = 0.1` },
          { do: <>The first three didn’t get it. Seven places are left, all alike.</>, math: r`\frac17` },
        ]}
        check={<>The long way for the first: the six before the seventh must miss. <M>{r`\tfrac{9}{10} \cdot \tfrac89 \cdot \tfrac78 \cdot \tfrac67 \cdot \tfrac56 \cdot \tfrac45 \cdot \tfrac14`}</M>. Everything cancels except <M>{r`\tfrac{1}{10}`}</M>. So it isn’t fairer to draw early or late.</>}
      />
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
      <Solve
        idea={<>You don’t know how the two events are related, so the overlap can be anything within limits. It’s <strong>largest</strong> when the smaller event lies completely inside the larger. It’s <strong>smallest</strong> when the parts where they fail don’t overlap, so that together they cover as much as possible, at most 1.</>}
        steps={[
          { do: <>The overlap is largest if <M>{r`B`}</M> lies completely inside <M>{r`A`}</M>.</>, math: r`P(A \cap B) \le P(B) = 0.7` },
          { do: <>Smallest: the union can’t be above 1.</>, math: r`P(A \cap B) = 0.8 + 0.7 - P(A \cup B) \ge 1.5 - 1 = 0.5` },
          { do: <>For <M>{r`P(A \mid B)`}</M> divide the overlap by <M>{r`P(B)`}</M>. The smallest overlap gives the smallest value.</>, math: r`\frac{0.5}{0.7} \approx 0.7143` },
        ]}
        check={<>Picture 100 people. <M>{r`A`}</M> fails for 20 of them. In the worst case all 20 are among the 70 in <M>{r`B`}</M>, so <M>{r`70 - 20 = 50`}</M> are in both. If the two were independent, it would be <M>{r`0.8 \cdot 0.7 = 0.56`}</M>, in between, as it has to be.</>}
      />
    ),
  },
];
