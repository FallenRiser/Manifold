import { Solve } from "@/components/Solve";
import { M } from "@/components/Math";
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
      <Solve
        idea={<>The <strong>multiplication rule</strong>: if you make one choice after another, and the number of options doesn’t depend on what you chose before, multiply the numbers of options. For something optional, “none” is just one more option.</>}
        steps={[
          { do: <>Three choices after another: 4 starters, 5 mains, 3 desserts.</>, math: r`4 \cdot 5 \cdot 3 = 60` },
          { do: <>If dessert is optional, there are 4 options in the last step: three desserts, or none.</>, math: r`4 \cdot 5 \cdot 4 = 80` },
        ]}
        check={<>The difference is 20, and that should be the number of meals without a dessert: <M>{r`4 \cdot 5 = 20`}</M>. It fits. In a picture, each starter has 5 branches, and each of those has 3 (or 4) more.</>}
      />
    ),
  },
  {
    id: "n-a2", band: 1,
    statement: <>Eight runners enter a race. In how many ways can gold, silver and bronze be handed out? In how many ways
      can three of the eight be picked for a relay team?</>,
    answer: r`336,\ \ 56`, verify: "336, 56",
    solution: (
      <Solve
        idea={<>Ask one question first: <strong>does the order matter?</strong> Gold for Asha and silver for Ben isn’t the same as the other way round, so medals are ordered. A team is just a group, so there it isn’t. For a group, count with order first, and then divide by the number of ways to order the same people.</>}
        steps={[
          { do: <>Medals: 8 runners can win gold, then 7 silver, then 6 bronze.</>, math: r`8 \cdot 7 \cdot 6 = 336` },
          { do: <>For the team, each group of 3 has been counted in every order.</>, math: r`3! = 3 \cdot 2 \cdot 1 = 6` },
          { do: <>So divide by the 6 orders of the same three.</>, math: r`\binom83 = \frac{336}{6} = 56` },
        ]}
        check={<>Go the other way: choose a team (56 ways), and then hand out the medals inside it (6 ways). <M>{r`56 \cdot 6 = 336`}</M>.</>}
      />
    ),
  },
  {
    id: "n-a3", band: 1,
    statement: <>How many different strings can you make by rearranging all the letters of MODEL? And of LEVEL?</>,
    answer: r`120,\ \ 30`, verify: "120, 30",
    solution: (
      <Solve
        idea={<>Five different things can be put in a row in <M>{r`5!`}</M> ways. If some letters are <strong>equal</strong>, swapping them gives the same string, so each string has been counted several times. Divide by the number of ways to swap equal letters.</>}
        steps={[
          { do: <>MODEL has five different letters.</>, math: r`5! = 5 \cdot 4 \cdot 3 \cdot 2 \cdot 1 = 120` },
          { do: <>LEVEL has two Ls and two Es. The Ls can be swapped in 2 ways and the Es in 2 ways.</>, math: r`2! \cdot 2! = 4` },
          { do: <>So each string was counted 4 times.</>, math: r`\frac{120}{4} = 30` },
        ]}
        check={<>Build LEVEL step by step: the V has 5 places. The two Ls take 2 of the 4 places left, <M>{r`\binom42 = 6`}</M> ways. The Es get the rest. <M>{r`5 \cdot 6 = 30`}</M>.</>}
      />
    ),
  },
  {
    id: "n-a4", band: 1, many: true,
    statement: <>A team of 3 is chosen from 10 people, and one of the three is made captain. Which of these count the ways?</>,
    options: opts(<M>{r`10 \times \binom{9}{2}`}</M>, <M>{r`3 \times \binom{10}{3}`}</M>, <M>{r`10 \times 9 \times 8`}</M>, <M>{r`\binom{10}{3}`}</M>),
    verify: "A, B",
    solution: (
      <Solve
        idea={<>A good test for counting: do it in two different orders. You may choose the captain first and then the others, or the team first and then the captain. If both are honest, they give the same number. Then look at what the wrong ones count too often, or forget.</>}
        choices={[
          <>Captain first: 10 ways. Then two ordinary members out of the 9 others: <M>{r`\binom92 = 36`}</M>. Together 360.</>,
          <>Team first: <M>{r`\binom{10}{3} = 120`}</M>. Then one of the three becomes captain: <M>{r`120 \cdot 3 = 360`}</M>.</>,
          <><M>{r`10 \cdot 9 \cdot 8 = 720`}</M>. This also puts the two ordinary members in an order, so it’s twice too much.</>,
          <><M>{r`\binom{10}{3} = 120`}</M> counts the teams of three. But the captain hasn’t been chosen yet, so there are more possibilities.</>,
        ]}
        right="A, B"
        check={<>Try it with 3 people and a team of 3. There’s one team and 3 ways to choose the captain. A: <M>{r`3 \cdot \binom22 = 3`}</M>. B: <M>{r`3 \cdot 1 = 3`}</M>. C: <M>{r`3 \cdot 2 \cdot 1 = 6`}</M>. D: 1.</>}
      />
    ),
  },
  {
    id: "n-a5", band: 1,
    statement: <>A PIN is four digits, each from 0 to 9, and every PIN is equally likely. What is the chance that all four
      digits are different?</>,
    answer: r`0.504`, verify: "0.504",
    solution: (
      <Solve
        idea={<>If all outcomes are equally likely, the probability is “good ones divided by all”. Count both in the same way: here with order, since 1234 and 4321 are different PINs.</>}
        steps={[
          { do: <>All PINs: 10 digits for each of the 4 places.</>, math: r`10^4 = 10000` },
          { do: <>PINs with four different digits: 10 for the first place, then one fewer each time.</>, math: r`10 \cdot 9 \cdot 8 \cdot 7 = 5040` },
          { do: <>Divide the good ones by all.</>, math: r`\frac{5040}{10000} = 0.504` },
        ]}
        check={<>Go digit by digit. The first is always fine. The second is new with chance 0.9, the third with 0.8, the fourth with 0.7. <M>{r`1 \cdot 0.9 \cdot 0.8 \cdot 0.7 = 0.504`}</M>.</>}
      />
    ),
  },
  // ---- band 2 · Combine
  {
    id: "n-b1", band: 2,
    statement: <>Five friends sit in a row of five seats. In how many ways can they sit if Asha and Ben must be next to
      each other? If they must not be?</>,
    answer: r`48,\ \ 72`, verify: "48, 72",
    solution: (
      <Solve
        idea={<>“Next to each other”: <strong>glue</strong> the two together and treat them as one thing. Then remember that the glued pair can face two ways. “Not next to each other” is the opposite, so count everything and subtract.</>}
        steps={[
          { do: <>With the pair glued there are 4 things to put in a row.</>, math: r`4! = 24` },
          { do: <>Asha can be left or right of Ben.</>, math: r`24 \cdot 2 = 48` },
          { do: <>All seatings, without any condition.</>, math: r`5! = 120` },
          { do: <>“Not next to each other” is everything else. So subtract.</>, math: r`120 - 48 = 72` },
        ]}
        check={<>Count the second one directly. Seat the other three first: 6 ways. They leave 4 gaps, counting both ends. Asha and Ben go into two different gaps: <M>{r`4 \cdot 3 = 12`}</M> ways. <M>{r`6 \cdot 12 = 72`}</M>.</>}
      />
    ),
  },
  {
    id: "n-b2", band: 2,
    statement: <>How many four-digit even numbers have four different digits? (A number can&rsquo;t start with 0.)</>,
    answer: r`2296`, verify: "2296",
    solution: (
      <Solve
        idea={<>Two conditions fight over the 0: it can be last (that makes the number even), but it can’t be first. So split into two cases: the last digit is 0, or it isn’t. In each case fill the most restricted places first.</>}
        steps={[
          { do: <>Case 1: the last digit is 0. Then the first has 9 options, the second 8, the third 7.</>, math: r`9 \cdot 8 \cdot 7 = 504` },
          { do: <>Case 2: the last digit is 2, 4, 6 or 8, so 4 options. The first can’t be 0 and can’t be the last digit: 8 options. The second may be 0 again: 8 options are left. The third: 7.</>, math: r`4 \cdot 8 \cdot 8 \cdot 7 = 1792` },
          { do: <>The two cases have nothing in common. So add them.</>, math: r`504 + 1792 = 2296` },
        ]}
        check={<>Count the odd ones too: the last digit has 5 options, the first 8, then 8 and 7: <M>{r`5 \cdot 8 \cdot 8 \cdot 7 = 2240`}</M>. All numbers with four different digits: <M>{r`9 \cdot 9 \cdot 8 \cdot 7 = 4536`}</M>. And <M>{r`2296 + 2240 = 4536`}</M>.</>}
      />
    ),
  },
  {
    id: "n-b3", band: 2,
    statement: <>A panel of 5 is chosen from 6 women and 5 men. How many panels have at least two women?</>,
    answer: r`431`, verify: "431",
    solution: (
      <Solve
        idea={<>“At least two” would be four cases: 2, 3, 4 or 5 women. Its opposite is only two cases: 0 or 1. So count all panels and take the opposite away.</>}
        steps={[
          { do: <>All panels: 5 out of 11 people.</>, math: r`\binom{11}{5} = 462` },
          { do: <>Take away what’s not wanted. No woman at all: all 5 are men.</>, math: r`\binom60\binom55 = 1 \cdot 1 = 1` },
          { do: <>Exactly one woman, and 4 men.</>, math: r`\binom61\binom54 = 6 \cdot 5 = 30` },
          { do: <>Subtract both from all panels.</>, math: r`462 - 1 - 30 = 431` },
        ]}
        check={<>The long way: 2 women <M>{r`15 \cdot 10 = 150`}</M>, 3 women <M>{r`20 \cdot 10 = 200`}</M>, 4 women <M>{r`15 \cdot 5 = 75`}</M>, 5 women 6. Together <M>{r`150 + 200 + 75 + 6 = 431`}</M>. A tempting wrong route is “choose 2 women, then any 3 of the other 9”: that gives 1260, more than there are panels, because it counts a panel with three women three times.</>}
      />
    ),
  },
  {
    id: "n-b4", band: 2, many: true,
    statement: <>Which of these hold for all whole numbers <M>{r`1 \le k < n`}</M>?</>,
    options: opts(<M>{r`\binom nk = \binom n{n-k}`}</M>, <M>{r`\binom nk = \binom{n-1}{k-1} + \binom{n-1}{k}`}</M>, <M>{r`k\binom nk = n\binom{n-1}{k-1}`}</M>, <M>{r`\binom nk = \frac nk \binom{n-1}{k}`}</M>),
    verify: "A, B, C",
    solution: (
      <Solve
        idea={<><M>{r`\binom nk`}</M> is the number of ways to choose <M>{r`k`}</M> people out of <M>{r`n`}</M>. Try to read each formula as a sentence about choosing. If it doesn’t have a story, test it with small numbers such as <M>{r`n = 3`}</M>, <M>{r`k = 1`}</M>.</>}
        choices={[
          <>Choosing the <M>{r`k`}</M> who go is the same as choosing the <M>{r`n - k`}</M> who stay.</>,
          <>Look at one person. Either they’re in, and you need <M>{r`k - 1`}</M> more from the others, or they’re out, and you need <M>{r`k`}</M> from the others.</>,
          <>A team of <M>{r`k`}</M> with a captain. Left: team first, then captain. Right: captain first, then the other <M>{r`k - 1`}</M> from <M>{r`n - 1`}</M>.</>,
          <>Try <M>{r`n = 3`}</M>, <M>{r`k = 1`}</M>. Left <M>{r`\binom31 = 3`}</M>. Right <M>{r`\tfrac31 \cdot \binom21 = 6`}</M>. It fails.</>,
        ]}
        right="A, B, C"
        check={<>Test the true ones with <M>{r`n = 5`}</M>, <M>{r`k = 2`}</M>. A: <M>{r`\binom52 = 10 = \binom53`}</M>. B: <M>{r`\binom41 + \binom42 = 4 + 6 = 10`}</M>. C: <M>{r`2 \cdot 10 = 20`}</M> and <M>{r`5 \cdot \binom41 = 20`}</M>. One example can kill a formula, but not prove it. The stories do that.</>}
      />
    ),
  },
  {
    id: "n-b5", band: 2,
    statement: <>You&rsquo;re dealt 5 cards from a pack of 52. What is the chance of getting exactly two aces? Give four
      decimal places.</>,
    answer: r`0.0399`, verify: "0.0399",
    solution: (
      <Solve
        idea={<>A hand of cards has no order, so count groups, below and on top. “Exactly two aces” means: 2 of the 4 aces <strong>and</strong> 3 of the other 48 cards. Both choices are made, so multiply.</>}
        steps={[
          { do: <>First count all hands of 5 cards.</>, math: r`\binom{52}{5} = 2598960` },
          { do: <>Choose which two of the four aces you get.</>, math: r`\binom42 = 6` },
          { do: <>Three cards that aren’t aces.</>, math: r`\binom{48}{3} = \frac{48 \cdot 47 \cdot 46}{6} = 17296` },
          { do: <>Multiply the two choices, and divide by all hands.</>, math: r`\frac{6 \cdot 17296}{2598960} = \frac{103776}{2598960} \approx 0.0399` },
        ]}
        check={<>Go card by card. One order is ace, ace, other, other, other: <M>{r`\tfrac{4}{52} \cdot \tfrac{3}{51} \cdot \tfrac{48}{50} \cdot \tfrac{47}{49} \cdot \tfrac{46}{48} = 0.003993`}</M>. The two aces can be in <M>{r`\binom52 = 10`}</M> pairs of places: 0.0399. The word “exactly” is why the others come from 48 and not from 50.</>}
      />
    ),
  },
  {
    id: "n-b6", band: 2,
    statement: <>Six friends sit at a round table. Only who sits next to whom, and on which side, matters, so moving everyone
      along one seat gives the same seating. How many seatings are there? In how many do Asha and Ben sit side by side?</>,
    answer: r`120,\ \ 48`, verify: "120, 48",
    solution: (
      <Solve
        idea={<>At a round table, turning everybody by one seat changes nothing. So fix one person as the reference point, and arrange the others around them. For neighbours, glue the pair together, as in a row.</>}
        steps={[
          { do: <>Hold one person still. The other 5 can sit in any order.</>, math: r`5! = 120` },
          { do: <>Glue Asha and Ben. Now there are 5 things round the table. Hold one still.</>, math: r`4! = 24` },
          { do: <>The pair can face two ways.</>, math: r`24 \cdot 2 = 48` },
        ]}
        check={<>Hold Asha still. Ben is equally likely in any of the 5 other seats, and 2 of them are next to Asha. So the share is <M>{r`\tfrac25`}</M>, and <M>{r`\tfrac25 \cdot 120 = 48`}</M>.</>}
      />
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
      <Solve
        idea={<>A pattern is a set of pairs, and nobody is in two of them. So sort by the number of handshakes: 0, 1, 2 or 3. For each, choose the people involved, and then count the ways to pair them up.</>}
        steps={[
          { do: <>No handshake: 1 pattern. One handshake: choose 2 of 6.</>, math: r`1, \qquad \binom62 = 15` },
          { do: <>Two handshakes: choose 4 of 6. Four people can be paired up in 3 ways (the first has 3 partners to choose from, and the rest is a pair).</>, math: r`\binom64 \cdot 3 = 15 \cdot 3 = 45` },
          { do: <>Three handshakes: all six. The first person has 5 partners, the next one who’s left has 3, and the last two are a pair.</>, math: r`5 \cdot 3 \cdot 1 = 15` },
          { do: <>Add the four cases.</>, math: r`1 + 15 + 45 + 15 = 76` },
        ]}
        check={<>Build it up person by person. The last person either shakes no hand (then it’s the count for one person fewer) or shakes one of the others (then it’s the count for two fewer). For 1, 2, 3, ... people: 1, 2, <M>{r`2 + 2 \cdot 1 = 4`}</M>, <M>{r`4 + 3 \cdot 2 = 10`}</M>, <M>{r`10 + 4 \cdot 4 = 26`}</M>, <M>{r`26 + 5 \cdot 10 = 76`}</M>.</>}
      />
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
      <Solve
        idea={<>Every route has the same steps, 5 to the right and 4 up, only in a different order. So a route is fixed as soon as you know <strong>which</strong> of the 9 steps go up. A route through a given point is two shorter routes, one after the other, so multiply.</>}
        steps={[
          { do: <>Choose the 4 steps up among the 9.</>, math: r`\binom94 = \frac{9 \cdot 8 \cdot 7 \cdot 6}{24} = 126` },
          { do: <>To the point 2 right and 2 up: 4 steps, 2 of them up.</>, math: r`\binom42 = 6` },
          { do: <>From there to the end: 3 right and 2 up, so 5 steps.</>, math: r`\binom52 = 10` },
          { do: <>Each first part can be joined with each second part. So multiply.</>, math: r`6 \cdot 10 = 60` },
        ]}
        check={<>After 4 steps, every route is at 0, 1, 2, 3 or 4 up. The numbers of routes through these points are <M>{r`1 \cdot 5 = 5`}</M>, <M>{r`4 \cdot 10 = 40`}</M>, <M>{r`6 \cdot 10 = 60`}</M>, <M>{r`4 \cdot 5 = 20`}</M> and <M>{r`1 \cdot 1 = 1`}</M>. Together 126.</>}
      />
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
      <Solve
        idea={<>Counting “no letter is right” directly is messy. Start with all ways and take away those with a given letter right. But then arrangements with two right letters have been taken away twice, so add them back, and so on. This is <strong>inclusion and exclusion</strong>.</>}
        steps={[
          { do: <>All ways to fill the envelopes.</>, math: r`4! = 24` },
          { do: <>Take away: for each of the 4 letters, it’s right and the other 3 go anywhere.</>, math: r`\binom41 \cdot 3! = 24` },
          { do: <>Add back the pairs, take away the triples, add back all four.</>, math: r`\binom42 \cdot 2! = 12, \qquad \binom43 \cdot 1! = 4, \qquad \binom44 \cdot 0! = 1` },
          { do: <>Put them together.</>, math: r`24 - 24 + 12 - 4 + 1 = 9` },
          { do: <>Divide by all 24 ways to fill the envelopes.</>, math: r`\frac{9}{24} = 0.375` },
        ]}
        check={<>Directly: letter 1 goes into one of the 3 wrong envelopes, say number 2. Now letter 2: if it goes into envelope 1, the last two must swap (1 way). If it goes into 3 or 4, the rest is forced (2 ways). So 3 ways each time, and <M>{r`3 \cdot 3 = 9`}</M>.</>}
      />
    ),
  },
  {
    id: "n-c4", band: 3,
    statement: <>How many strings of ten 0s and 1s never have two 1s side by side?</>,
    hints: [<span key="1">Fix how many 1s there are, and lay the 0s down first.</span>, <span key="2">With <M>k</M> ones there are <M>{r`10-k`}</M> zeros, which leave <M>{r`11-k`}</M> gaps. Each gap takes at most one 1.</span>],
    answer: r`144`, verify: "144",
    technique: "put the harmless ones down first, then drop the awkward ones into gaps; or build the count up from shorter strings",
    solution: (
      <Solve
        idea={<>Build long strings from shorter good ones. Look at the <strong>end</strong>. A good string ends in 0, and then anything good may stand before it. Or it ends in 1, and then there must be a 0 in front of that 1, so it ends in 01. So each count is the sum of the two counts before it.</>}
        steps={[
          { do: <>The two starting values. Length 1: “0”, “1”. Length 2: “00”, “01”, “10”.</>, math: r`2, \quad 3` },
          { do: <>Add the last two, again and again, up to length 10.</>, math: r`2,\ 3,\ 5,\ 8,\ 13,\ 21,\ 34,\ 55,\ 89,\ 144` },
          { do: <>The tenth number is the answer.</>, math: r`144` },
        ]}
        check={<>Count by the number of 1s: <M>{r`k`}</M> ones that aren’t neighbours fit into 10 places in <M>{r`\binom{11 - k}{k}`}</M> ways. <M>{r`1 + 10 + 36 + 56 + 35 + 6 = 144`}</M>. The numbers are the Fibonacci numbers.</>}
      />
    ),
  },
];
