import { M, MathBlock } from "@/components/Math";
import { opts } from "@/components/opts";
import type { Problem } from "@/components/Practice";

// Practice set for math-foundations/counting (docs/math-pedagogy-plan.md §5). Every `verify` is
// recounted by brute force in scripts/math_cases.py.
const r = String.raw;

export const COUNTING_PROBLEMS: Problem[] = [
  // ---- band 1 · Apply
  {
    id: "n-a1", band: 1,
    statement: <>A menu has 4 starters, 5 mains and 3 desserts. How many different three-course meals are there? How many
      if dessert is optional?</>,
    answer: r`60,\ \ 80`, verify: "60, 80",
    solution: (
      <>
        <p>Choices that follow one another multiply:</p>
        <MathBlock>{r`4 \times 5 \times 3 = 60.`}</MathBlock>
        <p>Skipping dessert is a fourth option at the last step, so <M>{r`4 \times 5 \times (3 + 1) = 80`}</M>.</p>
        <p><strong>Check:</strong> the extra 20 are the meals with no dessert, and there are <M>{r`4 \times 5 = 20`}</M> of those.</p>
      </>
    ),
  },
  {
    id: "n-a2", band: 1,
    statement: <>Eight runners enter a race. In how many ways can gold, silver and bronze be handed out? In how many ways
      can three of the eight be picked for a relay team?</>,
    answer: r`336,\ \ 56`, verify: "336, 56",
    solution: (
      <>
        <p>Medals are different, so order matters. The relay team is just a set, so it doesn&rsquo;t:</p>
        <MathBlock>{r`8 \times 7 \times 6 = 336, \qquad \binom83 = \frac{336}{3!} = 56.`}</MathBlock>
        <p><strong>Check:</strong> each team of three can share out the medals in 6 ways, and <M>{r`56 \times 6 = 336`}</M>.</p>
      </>
    ),
  },
  {
    id: "n-a3", band: 1,
    statement: <>How many different strings can you make by rearranging all the letters of MODEL? And of LEVEL?</>,
    answer: r`120,\ \ 30`, verify: "120, 30",
    solution: (
      <>
        <p>MODEL has five different letters, so <M>{r`5! = 120`}</M>. LEVEL has two L&rsquo;s and two E&rsquo;s. Swapping
          equal letters changes nothing, so every string has been counted <M>{r`2! \times 2!`}</M> times:</p>
        <MathBlock>{r`\frac{5!}{2!\,2!} = \frac{120}{4} = 30.`}</MathBlock>
        <p><strong>Check:</strong> place the V first (5 places), then the two L&rsquo;s among the 4 left (6 ways). The
          E&rsquo;s take what remains: <M>{r`5 \times 6 = 30`}</M>.</p>
      </>
    ),
  },
  {
    id: "n-a4", band: 1, many: true,
    statement: <>A team of 3 is chosen from 10 people, and one of the three is made captain. Which of these count the ways?</>,
    options: opts(<M>{r`10 \times \binom{9}{2}`}</M>, <M>{r`3 \times \binom{10}{3}`}</M>, <M>{r`10 \times 9 \times 8`}</M>, <M>{r`\binom{10}{3}`}</M>),
    verify: "A, B",
    solution: (
      <>
        <p>Two honest routes give the same number. Pick the captain, then two more: <M>{r`10 \times \binom92 = 360`}</M>.
          Or pick the three, then the captain among them: <M>{r`\binom{10}3 \times 3 = 120 \times 3 = 360`}</M>.</p>
        <p>C gives 720, because it also orders the two ordinary members. D gives 120, because it forgets the captain.</p>
        <p><strong>Check:</strong> counting one thing two ways and getting the same answer is the best test there is.</p>
      </>
    ),
  },
  {
    id: "n-a5", band: 1,
    statement: <>A PIN is four digits, each from 0 to 9, and every PIN is equally likely. What is the chance that all four
      digits are different?</>,
    answer: r`0.504`, verify: "0.504",
    solution: (
      <>
        <p>Count both the favourable PINs and all of them, with order mattering in both:</p>
        <MathBlock>{r`\frac{10 \times 9 \times 8 \times 7}{10^4} = \frac{5040}{10000} = 0.504.`}</MathBlock>
        <p><strong>Check:</strong> multiply the chances of dodging the digits already used: <M>{r`1 \times 0.9 \times 0.8 \times 0.7 = 0.504`}</M>.</p>
      </>
    ),
  },
  // ---- band 2 · Combine
  {
    id: "n-b1", band: 2,
    statement: <>Five friends sit in a row of five seats. In how many ways can they sit if Asha and Ben must be next to
      each other? If they must not be?</>,
    answer: r`48,\ \ 72`, verify: "48, 72",
    solution: (
      <>
        <p>Glue the pair together. Now four things are arranged, and the pair can face either way:</p>
        <MathBlock>{r`4! \times 2 = 48, \qquad 5! - 48 = 72.`}</MathBlock>
        <p><strong>Check:</strong> seat the other three first (6 ways). Asha and Ben go into two different gaps of the
          four, in order: <M>{r`4 \times 3 = 12`}</M>. So <M>{r`6 \times 12 = 72`}</M>.</p>
      </>
    ),
  },
  {
    id: "n-b2", band: 2,
    statement: <>How many four-digit even numbers have four different digits? (A number can&rsquo;t start with 0.)</>,
    answer: r`2296`, verify: "2296",
    solution: (
      <>
        <p>Zero is trouble in two places, first and last, so split on the last digit.</p>
        <MathBlock>{r`\begin{aligned} \text{ends in 0:}&\quad 9 \times 8 \times 7 = 504 \\ \text{ends in 2, 4, 6, 8:}&\quad 4 \times 8 \times 8 \times 7 = 1792 \end{aligned}`}</MathBlock>
        <p>In the second line the first digit avoids 0 and the last digit, leaving 8. The total is 2296.</p>
        <p><strong>Check:</strong> all four-digit numbers with different digits: <M>{r`9 \times 9 \times 8 \times 7 = 4536`}</M>.
          A little over half being even is right, since 0 can end a number but never start one.</p>
      </>
    ),
  },
  {
    id: "n-b3", band: 2,
    statement: <>A panel of 5 is chosen from 6 women and 5 men. How many panels have at least two women?</>,
    answer: r`431`, verify: "431",
    solution: (
      <>
        <p>&ldquo;At least two&rdquo; is four cases. Its opposite is two, so count those and subtract:</p>
        <MathBlock>{r`\binom{11}5 - \binom60\binom55 - \binom61\binom54 = 462 - 1 - 30 = 431.`}</MathBlock>
        <p><strong>Check:</strong> the long way is <M>{r`150 + 200 + 75 + 6 = 431`}</M>, for 2, 3, 4 and 5 women.</p>
        <p>The tempting <M>{r`\binom62\binom93 = 1260`}</M> (choose two women, then anyone) is bigger than all the panels
          there are. It counts a panel with three women once for each pair you could have picked first.</p>
      </>
    ),
  },
  {
    id: "n-b4", band: 2, many: true,
    statement: <>Which of these hold for all whole numbers <M>{r`1 \le k < n`}</M>?</>,
    options: opts(<M>{r`\binom nk = \binom n{n-k}`}</M>, <M>{r`\binom nk = \binom{n-1}{k-1} + \binom{n-1}{k}`}</M>, <M>{r`k\binom nk = n\binom{n-1}{k-1}`}</M>, <M>{r`\binom nk = \frac nk \binom{n-1}{k}`}</M>),
    verify: "A, B, C",
    solution: (
      <>
        <p>Each true one is a sentence about choosing people.</p>
        <p><strong>A.</strong> Choosing who goes is choosing who stays. <strong>B.</strong> Look at one person: they&rsquo;re
          in (<M>{r`k-1`}</M> more to find) or out (<M>k</M> still to find). <strong>C.</strong> A team with a captain, counted
          both ways.</p>
        <p><strong>D fails.</strong> Try <M>{r`n = 3, k = 1`}</M>: the left side is 3, the right side is <M>{r`3 \times 2 = 6`}</M>.</p>
        <p><strong>Check:</strong> one small case can kill a false identity. It can never prove a true one.</p>
      </>
    ),
  },
  {
    id: "n-b5", band: 2,
    statement: <>You&rsquo;re dealt 5 cards from a pack of 52. What is the chance of getting exactly two aces? Give four
      decimal places.</>,
    answer: r`0.0399`, verify: "0.0399",
    solution: (
      <>
        <p>A hand has no order, so count sets above and below. Two of the 4 aces, and three of the 48 other cards:</p>
        <MathBlock>{r`\frac{\binom42\binom{48}3}{\binom{52}5} = \frac{6 \times 17296}{2598960} = 0.0399.`}</MathBlock>
        <p><strong>Check:</strong> &ldquo;exactly&rdquo; is why the other three come from 48 and not 50.</p>
      </>
    ),
  },
  {
    id: "n-b6", band: 2,
    statement: <>Six friends sit at a round table. Only who sits next to whom, and on which side, matters, so moving everyone
      along one seat gives the same seating. How many seatings are there? In how many do Asha and Ben sit side by side?</>,
    answer: r`120,\ \ 48`, verify: "120, 48",
    solution: (
      <>
        <p>Hold one person still and arrange the other five: <M>{r`5! = 120`}</M>. For the second part, glue Asha and Ben
          together. Now five things sit in a circle, and the pair can face either way:</p>
        <MathBlock>{r`(5 - 1)! \times 2 = 24 \times 2 = 48.`}</MathBlock>
        <p><strong>Check:</strong> hold Asha still. Ben is equally likely to be in any of the other 5 seats, and 2 of them are
          next to Asha: <M>{r`\tfrac25 \times 120 = 48`}</M>.</p>
      </>
    ),
  },
  // ---- band 3 · Outsmart
  {
    id: "n-c1", band: 3,
    statement: <>Six people are at a party. Some pairs shake hands, but nobody shakes hands with more than one other person.
      Nobody shaking at all is allowed. How many different patterns of handshakes are possible?</>,
    hints: [<span key="1">Don&rsquo;t follow one person at a time. Sort the patterns by something simple.</span>, <span key="2">How many handshakes are there: 0, 1, 2 or 3? Count each case.</span>],
    answer: r`76`, verify: "76",
    technique: "sort by structure: split on the number of pairs, then count unordered pairs",
    solution: (
      <>
        <p>With <M>j</M> handshakes, choose the <M>{r`2j`}</M> people involved and pair them up. Pairing 4 people can be done
          3 ways, and pairing 6 people 15 ways (the first person has 5 partners, the next one left has 3, then 1).</p>
        <MathBlock>{r`1 + \binom62 + \binom64 \times 3 + 15 = 1 + 15 + 45 + 15 = 76.`}</MathBlock>
        <p><strong>Check:</strong> follow the last person instead. Either they shake no hands, or they shake one of 5. So
          the count for 6 people is the count for 5, plus 5 times the count for 4: 1, 2, 4, 10, 26, 76.</p>
      </>
    ),
  },
  {
    id: "n-c2", band: 3,
    statement: <>A robot goes from the bottom left of a grid to a point 5 steps right and 4 steps up, moving only right or
      up. How many routes are there? How many pass through the point 2 right and 2 up?</>,
    hints: [<span key="1">Don&rsquo;t draw the grid. Write a route down as a string of letters.</span>, <span key="2">Every route is nine letters, 5 R&rsquo;s and 4 U&rsquo;s. Which places hold the U&rsquo;s?</span>],
    answer: r`126,\ \ 60`, verify: "126, 60",
    technique: "turn it into a string: a route is a choice of which steps go up",
    solution: (
      <>
        <p>A route is nine steps, and it&rsquo;s fixed once you say which four go up:</p>
        <MathBlock>{r`\binom94 = 126, \qquad \binom42 \times \binom52 = 6 \times 10 = 60.`}</MathBlock>
        <p>For the second part, get to the middle point (4 steps, 2 up), then finish (5 steps, 2 up). The two halves
          don&rsquo;t affect each other, so they multiply.</p>
        <p><strong>Check:</strong> after four steps every route is at 0, 1, 2, 3 or 4 up. Adding the routes through each
          gives <M>{r`5 + 40 + 60 + 20 + 1 = 126`}</M>.</p>
      </>
    ),
  },
  {
    id: "n-c3", band: 3,
    statement: <>Four letters are put at random into four addressed envelopes, one each. In how many ways can <em>every</em>{" "}
      letter end up in a wrong envelope? What is the chance of that?</>,
    hints: [<span key="1">&ldquo;Every one is wrong&rdquo; is hard. &ldquo;Letter 1 is right&rdquo; is easy.</span>, <span key="2">Start from 24. Take away arrangements with a letter right, add back the ones you took twice, and so on.</span>],
    answer: r`9,\ \ 0.375`, verify: "9, 0.375",
    technique: "count the opposite, correcting for overlaps: subtract, add back, subtract",
    solution: (
      <>
        <p>If a chosen set of <M>j</M> letters is right, the rest can go anywhere: <M>{r`(4-j)!`}</M> ways. Correcting for
          overlaps:</p>
        <MathBlock>{r`4! - \binom41 3! + \binom42 2! - \binom43 1! + \binom44 0! = 24 - 24 + 12 - 4 + 1 = 9.`}</MathBlock>
        <p>So the chance is <M>{r`9/24 = 0.375`}</M>.</p>
        <p><strong>Check:</strong> letter 1 goes to one of 3 wrong envelopes, say number 2. Then letter 2 either goes to 1
          (and the other two must swap: 1 way) or doesn&rsquo;t (2 ways). That&rsquo;s <M>{r`3 \times 3 = 9`}</M>.</p>
        <p>The next page is about this kind of overlap.</p>
      </>
    ),
  },
  {
    id: "n-c4", band: 3,
    statement: <>How many strings of ten 0s and 1s never have two 1s side by side?</>,
    hints: [<span key="1">Fix how many 1s there are, and lay the 0s down first.</span>, <span key="2">With <M>k</M> ones there are <M>{r`10-k`}</M> zeros, which leave <M>{r`11-k`}</M> gaps. Each gap takes at most one 1.</span>],
    answer: r`144`, verify: "144",
    technique: "put the harmless ones down first, then drop the awkward ones into gaps; or build the count up from shorter strings",
    solution: (
      <>
        <MathBlock>{r`\sum_{k=0}^{5}\binom{11-k}{k} = 1 + 10 + 36 + 56 + 35 + 6 = 144.`}</MathBlock>
        <p>There&rsquo;s a faster way. A good string ends in 0 (any good string one shorter, then 0) or in 01 (any good string
          two shorter, then 01). So each count is the sum of the two before it:</p>
        <MathBlock>{r`2,\ 3,\ 5,\ 8,\ 13,\ 21,\ 34,\ 55,\ 89,\ 144.`}</MathBlock>
        <p><strong>Check:</strong> length 2 gives 00, 01 and 10, which is 3. Two different routes to 144.</p>
      </>
    ),
  },
];
