import { Solve } from "@/components/Solve";
import { M } from "@/components/Math";
import { opts } from "@/components/opts";
import type { Problem } from "@/components/Practice";

// Practice set for math-foundations/shares-and-overlaps. Recounted by brute force in
// scripts/math_cases.py.
const r = String.raw;

export const SHARES_PROBLEMS: Problem[] = [
  {
    id: "s-a1", band: 1,
    statement: <>Twelve identical sweets are shared between 3 children. In how many ways can that be done? In how many ways
      if every child gets at least one?</>,
    answer: r`91,\ \ 55`, verify: "91, 55",
    solution: (
      <Solve
        idea={<>Identical sweets, different children: only the <strong>numbers</strong> count. Draw the sweets as stars in a row and put 2 bars between them. The stars before the first bar go to child 1, and so on. Then a way to share is a way to place the bars.</>}
        steps={[
          { do: <>With 12 stars and 2 bars there are 14 places in a row. Choose 2 for the bars.</>, math: r`\binom{14}{2} = \frac{14 \cdot 13}{2} = 91` },
          { do: <>If every child gets at least one, no two bars may stand together and none at an end. Between 12 stars there are 11 gaps. Choose 2 different ones.</>, math: r`\binom{11}{2} = \frac{11 \cdot 10}{2} = 55` },
        ]}
        check={<>Another way for the second: give each child one sweet first. 9 are left to share freely: <M>{r`\binom{9 + 2}{2} = \binom{11}{2} = 55`}</M>.</>}
      />
    ),
  },
  {
    id: "s-a2", band: 1,
    statement: <>A set has 8 elements. How many subsets does it have? How many of size 3? How many that aren&rsquo;t empty?</>,
    answer: r`256,\ \ 56,\ \ 255`, verify: "256, 56, 255",
    solution: (
      <Solve
        idea={<>To make a subset, go through the elements and decide for each: in or out? That’s 2 options, 8 times. For subsets of a fixed size, choose which elements are in, without order.</>}
        steps={[
          { do: <>Each of the 8 elements is in or out. That’s 2 ways, eight times.</>, math: r`2^8 = 256` },
          { do: <>For size 3, choose 3 of the 8. The order doesn’t matter.</>, math: r`\binom83 = \frac{8 \cdot 7 \cdot 6}{6} = 56` },
          { do: <>Only one subset is empty. Take it away.</>, math: r`256 - 1 = 255` },
        ]}
        check={<>Add up the subsets by size: <M>{r`1 + 8 + 28 + 56 + 70 + 56 + 28 + 8 + 1 = 256`}</M>. That’s a row of Pascal’s triangle.</>}
      />
    ),
  },
  {
    id: "s-a3", band: 1,
    statement: <>Of 100 students, 60 know Python, 45 know SQL and 25 know both. How many know at least one? How many know
      neither?</>,
    answer: r`80,\ \ 20`, verify: "80, 20",
    solution: (
      <Solve
        idea={<>If you add 60 and 45, the 25 who know both are counted twice. So take them away once. “Neither” is everybody else.</>}
        steps={[
          { do: <>Whoever knows both was counted twice. So take them away once.</>, math: r`60 + 45 - 25 = 80` },
          { do: <>The rest of the 100 know neither.</>, math: r`100 - 80 = 20` },
        ]}
        check={<>Draw two circles and fill in the parts: both 25, Python only <M>{r`60 - 25 = 35`}</M>, SQL only <M>{r`45 - 25 = 20`}</M>. Together <M>{r`35 + 25 + 20 = 80`}</M>.</>}
      />
    ),
  },
  {
    id: "s-a4", band: 1, many: true,
    statement: <>Which of these equal <M>{r`2^n`}</M>?</>,
    options: opts(<>the number of subsets of a set of <M>n</M> things</>, <>the number of strings of <M>n</M> bits</>, <M>{r`\binom n0 + \binom n1 + \cdots + \binom nn`}</M>, <>the number of ways to pick 2 of <M>n</M> things, in order</>),
    verify: "A, B, C",
    solution: (
      <Solve
        idea={<><M>{r`2^n`}</M> is the answer to “<M>{r`n`}</M> times a choice between two things”. So look at each count and ask whether it’s a list of <M>{r`n`}</M> yes-or-no decisions.</>}
        choices={[
          <>Go through the <M>{r`n`}</M> things one by one. Each is either in the subset or not, so there are 2 ways every time. That’s <M>{r`2 \cdot 2 \cdots 2 = 2^n`}</M>.</>,
          <>For each bit: 0 or 1. It’s the same list of decisions, only written differently.</>,
          <>It adds up the subsets of size 0, 1, 2 and so on. That’s all subsets, so the same as A.</>,
          <>The first has <M>{r`n`}</M> options and the second <M>{r`n - 1`}</M>. That’s <M>{r`n(n - 1)`}</M>, something else.</>,
        ]}
        right="A, B, C"
        check={<>Put in <M>{r`n = 3`}</M>: A gives 8 subsets, B the strings 000 to 111, so 8, C is <M>{r`1 + 3 + 3 + 1 = 8`}</M>, and D is <M>{r`3 \cdot 2 = 6`}</M>.</>}
      />
    ),
  },
  {
    id: "s-a5", band: 1,
    statement: <>How many solutions does <M>{r`x + y + z = 7`}</M> have, if all three are whole numbers from 0 up?</>,
    answer: r`36`, verify: "36",
    solution: (
      <Solve
        idea={<>Think of 7 identical coins shared among three people, <M>{r`x`}</M>, <M>{r`y`}</M> and <M>{r`z`}</M>. Zeros are allowed. So it’s stars and bars: 7 stars and 2 bars in a row.</>}
        steps={[
          { do: <>There are <M>{r`7 + 2 = 9`}</M> places. Choose 2 for the bars.</>, math: r`\binom92 = \frac{9 \cdot 8}{2} = 36` },
        ]}
        check={<>Count directly: for <M>{r`x = 0`}</M> there are 8 choices for <M>{r`y`}</M> (0 to 7), and <M>{r`z`}</M> follows. For <M>{r`x = 1`}</M> there are 7, and so on down to 1: <M>{r`8 + 7 + 6 + 5 + 4 + 3 + 2 + 1 = 36`}</M>.</>}
      />
    ),
  },
  {
    id: "s-b1", band: 2,
    statement: <>How many whole-number solutions does <M>{r`x_1 + x_2 + x_3 + x_4 = 15`}</M> have, with{" "}
      <M>{r`x_1 \ge 2`}</M>, <M>{r`x_2 \ge 3`}</M> and the others at least 0?</>,
    answer: r`286`, verify: "286",
    solution: (
      <Solve
        idea={<>Minimums are no problem: <strong>pay them first</strong>. Give <M>{r`x_1`}</M> its 2 and <M>{r`x_2`}</M> its 3, and share only what’s left, without any condition. Then it’s ordinary stars and bars.</>}
        steps={[
          { do: <>What’s left after the minimums.</>, math: r`15 - 2 - 3 = 10` },
          { do: <>Share 10 freely among four: 10 stars and 3 bars.</>, math: r`\binom{13}{3} = \frac{13 \cdot 12 \cdot 11}{6} = 286` },
        ]}
        check={<>Written as an equation: with <M>{r`y_1 = x_1 - 2`}</M> and <M>{r`y_2 = x_2 - 3`}</M> it becomes <M>{r`y_1 + y_2 + x_3 + x_4 = 10`}</M>, all at least 0. Every solution of the one gives exactly one solution of the other.</>}
      />
    ),
  },
  {
    id: "s-b2", band: 2,
    statement: <>Three newsletters have 40, 35 and 30 readers. 12 read the first and second, 10 the first and third, 8 the
      second and third, and 5 of those read all three. How many people read at least one? Exactly one?</>,
    answer: r`80,\ \ 60`, verify: "80, 60",
    solution: (
      <Solve
        idea={<>With three groups, add the single ones, take the pairs away, and add the triple back. Why add it back? Somebody who reads all three was counted 3 times, and then taken away 3 times. So they’d be missing. For “exactly one”, take away those who read two or three.</>}
        steps={[
          { do: <>Add the three, take the pairs away, and add those who read all three again.</>, math: r`40 + 35 + 30 - (12 + 10 + 8) + 5 = 105 - 30 + 5 = 80` },
          { do: <>Exactly two: in each pair, 5 people read all three, so take them out.</>, math: r`(12 - 5) + (10 - 5) + (8 - 5) = 7 + 5 + 3 = 15` },
          { do: <>Exactly one is what’s left.</>, math: r`80 - 15 - 5 = 60` },
        ]}
        check={<>Fill in the circles: only the first <M>{r`40 - 7 - 5 - 5 = 23`}</M>, only the second <M>{r`35 - 7 - 3 - 5 = 20`}</M>, only the third <M>{r`30 - 5 - 3 - 5 = 17`}</M>. Together 60.</>}
      />
    ),
  },
  {
    id: "s-b3", band: 2,
    statement: <>A string of 8 bits is chosen at random. What is the chance it has at least two 1s? Give four decimal places.</>,
    answer: r`0.9648`, verify: "0.9648",
    solution: (
      <Solve
        idea={<>“At least two” would be seven cases. The opposite is only two: no 1 at all, or exactly one 1. Count those and subtract. All <M>{r`2^8`}</M> strings are equally likely.</>}
        steps={[
          { do: <>No 1: one string, 00000000. Exactly one 1: it can stand in 8 places.</>, math: r`1 + 8 = 9` },
          { do: <>Each of the 8 bits can be 0 or 1.</>, math: r`2^8 = 256` },
          { do: <>“At least two” is everything except these 9 strings.</>, math: r`1 - \frac{9}{256} \approx 0.9648` },
        ]}
        check={<>The average number of 1s is 4, so fewer than two should be rare. <M>{r`\tfrac{9}{256}`}</M> is 3.5%. It fits.</>}
      />
    ),
  },
  {
    id: "s-b4", band: 2,
    statement: <>How many whole-number solutions, all at least 0, does <M>{r`x + y + z \le 6`}</M> have?</>,
    answer: r`84`, verify: "84",
    solution: (
      <Solve
        idea={<>“At most 6” is awkward for stars and bars, because the total isn’t fixed. So give the leftover a name: <M>{r`w = 6 - x - y - z`}</M>. It’s a fourth person who takes what the others leave. Now the total is exactly 6.</>}
        steps={[
          { do: <>Let <M>{r`w`}</M> take up what’s missing to 6. Then there’s an equals sign.</>, math: r`x + y + z + w = 6` },
          { do: <>Write 6 stars and 3 bars in a row, and choose the places of the bars.</>, math: r`\binom93 = \frac{9 \cdot 8 \cdot 7}{6} = 84` },
        ]}
        check={<>Add up the totals 0, 1, up to 6 one by one with <M>{r`\binom{t + 2}{2}`}</M>: <M>{r`1 + 3 + 6 + 10 + 15 + 21 + 28 = 84`}</M>.</>}
      />
    ),
  },
  {
    id: "s-b5", band: 2, many: true,
    statement: <>Five balls go into three boxes labelled 1, 2 and 3. Which statements are true?</>,
    options: opts(<>If the balls are identical, there are 21 different results.</>, <>If the balls are identical and no box is empty, there are 6.</>, <>If each ball is thrown into a random box, all 21 results are equally likely.</>, <>If the balls are all different, there are 243 results.</>),
    verify: "A, B, D",
    solution: (
      <Solve
        idea={<>Two different questions: how many <strong>results</strong> are there, and are they <strong>equally likely</strong>? If you throw balls at random, each ball chooses its box independently. Then the 243 lists “which ball went where” are equally likely, and not the 21 lists of numbers.</>}
        choices={[
          <>If the balls look alike, only the numbers in the boxes count. Write the 5 balls and 2 dividing bars in a row, and choose the places of the bars: <M>{r`\binom72 = 21`}</M>.</>,
          <>No empty box: 4 gaps between the balls, choose 2: <M>{r`\binom42 = 6`}</M>.</>,
          <>“5, 0, 0” happens in one way: every ball in box 1. “2, 2, 1” happens in <M>{r`\tfrac{5!}{2!\,2!\,1!} = 30`}</M> ways. So it’s 30 times as likely.</>,
          <>Each of the 5 different balls can go into any of the 3 boxes. So multiply: <M>{r`3^5 = 243`}</M>.</>,
        ]}
        right="A, B, D"
        check={<>This is the trap in every probability question with sharing. Before you divide “good by all”, ask what is equally likely. For one coin flipped twice there are 3 results for the number of heads, but they aren’t equally likely either: <M>{r`\tfrac14, \tfrac12, \tfrac14`}</M>.</>}
      />
    ),
  },
  {
    id: "s-b6", band: 2,
    statement: <>Five people leave a party and each takes a coat at random. In how many ways does nobody get their own? In how
      many does exactly one person get their own?</>,
    answer: r`44,\ \ 45`, verify: "44, 45",
    solution: (
      <Solve
        idea={<>“Nobody gets their own” has a formula from inclusion and exclusion: <M>{r`D_n = n!\left(1 - 1 + \tfrac{1}{2!} - \tfrac{1}{3!} + \cdots\right)`}</M>. For “exactly one”, choose the lucky person first. Then the <strong>others</strong> must all be wrong.</>}
        steps={[
          { do: <>First all five in a wrong coat. Put <M>{r`n = 5`}</M> into the formula.</>, math: r`D_5 = 120\left(\frac12 - \frac16 + \frac{1}{24} - \frac{1}{120}\right) = 60 - 20 + 5 - 1 = 44` },
          { do: <>Then the same for four people. You’ll need that for the second question.</>, math: r`D_4 = 24\left(\frac12 - \frac16 + \frac{1}{24}\right) = 12 - 4 + 1 = 9` },
          { do: <>Exactly one is right: 5 ways to choose who, and the other four are all wrong.</>, math: r`5 \cdot 9 = 45` },
        ]}
        check={<>Go on and collect everything: two right <M>{r`\binom52 \cdot D_3 = 10 \cdot 2 = 20`}</M>, three right <M>{r`10 \cdot 1 = 10`}</M>, four right is impossible, five right 1. <M>{r`44 + 45 + 20 + 10 + 0 + 1 = 120 = 5!`}</M>.</>}
      />
    ),
  },
  {
    id: "s-c1", band: 3,
    statement: <>How many whole-number solutions does <M>{r`x_1 + x_2 + x_3 = 10`}</M> have if each is between 0 and 5?</>,
    hints: [<span key="1">Forget the upper limit, then remove what broke it.</span>, <span key="2">If one of them is 6 or more, pay it 6 first. Can two break the limit at once?</span>],
    answer: r`21`, verify: "21",
    technique: "ignore the cap, then subtract the solutions that break it by paying the excess up front",
    solution: (
      <Solve
        idea={<>Upper limits are awkward, lower limits are easy. So count without the limit first, and take away the solutions that break it. If <M>{r`x_1`}</M> is at least 6, pay it 6 first, and share the rest freely.</>}
        steps={[
          { do: <>Without the limit: 10 stars and 2 bars.</>, math: r`\binom{12}{2} = 66` },
          { do: <><M>{r`x_1 \ge 6`}</M>: 4 are left to share.</>, math: r`\binom62 = 15` },
          { do: <>The same for <M>{r`x_2`}</M> and <M>{r`x_3`}</M>. Two of them can’t both reach 6, since that needs 12.</>, math: r`3 \cdot 15 = 45` },
          { do: <>Take the ones that break the limit away.</>, math: r`66 - 45 = 21` },
        ]}
        check={<>A quicker route: count the room to spare. With <M>{r`y_i = 5 - x_i`}</M> the <M>{r`y`}</M>’s add up to <M>{r`15 - 10 = 5`}</M>, and now the limit <M>{r`y \le 5`}</M> holds by itself. <M>{r`\binom72 = 21`}</M>.</>}
      />
    ),
  },
  {
    id: "s-c2", band: 3,
    statement: <>How many ways are there to choose two subsets <M>A</M> and <M>B</M> of <M>{r`\{1, 2, 3, 4, 5\}`}</M> so that{" "}
      <M>A</M> is inside <M>B</M>? (They may be equal, and either may be empty.)</>,
    hints: [<span key="1">Don&rsquo;t choose <M>B</M> and then count its subsets. Ask one element at a time.</span>, <span key="2">Where can the number 1 be? It has three possible fates.</span>],
    answer: r`243`, verify: "243",
    technique: "let each element choose: count the fates of one, then raise to the power",
    solution: (
      <Solve
        idea={<>Don’t choose the sets one after the other. Go through the <strong>elements</strong> and ask what can happen to each. It’s in both sets, or only in <M>{r`B`}</M>, or in neither. It can’t be only in <M>{r`A`}</M>, because <M>{r`A`}</M> lies inside <M>{r`B`}</M>. So each element has 3 options.</>}
        steps={[
          { do: <>3 options for each of 5 elements.</>, math: r`3 \cdot 3 \cdot 3 \cdot 3 \cdot 3 = 3^5 = 243` },
        ]}
        check={<>The long way: choose <M>{r`B`}</M> with <M>{r`k`}</M> elements, and then any subset of it as <M>{r`A`}</M>: <M>{r`\sum\binom5k2^k = 1 + 10 + 40 + 80 + 80 + 32 = 243`}</M>.</>}
      />
    ),
  },
  {
    id: "s-c3", band: 3,
    statement: <>How many strings of length 4 made from the letters a, b and c use all three letters?</>,
    hints: [<span key="1">Count strings that miss a letter.</span>, <span key="2">Missing a: <M>{r`2^4`}</M>. But &ldquo;aaaa&rdquo; misses both b and c.</span>],
    answer: r`36`, verify: "36",
    technique: "inclusion–exclusion on 'which letters are missing'",
    solution: (
      <Solve
        idea={<>Count all strings, then take away those that miss a letter. But a string like aaaa misses two letters, so it’s been taken away twice. Add it back once. (Inclusion and exclusion.)</>}
        steps={[
          { do: <>All strings of length 4 from 3 letters.</>, math: r`3^4 = 81` },
          { do: <>Strings without a given letter: 2 letters are left. There are 3 letters that could be missing.</>, math: r`3 \cdot 2^4 = 48` },
          { do: <>Strings with only one letter: aaaa, bbbb, cccc.</>, math: r`3` },
          { do: <>Take away those that miss a letter, and add back those that miss two.</>, math: r`81 - 48 + 3 = 36` },
        ]}
        check={<>Directly: one letter must appear twice. Choose it (3 ways), choose its 2 places out of 4 (6 ways), and put the other two letters in the 2 places left (2 ways). <M>{r`3 \cdot 6 \cdot 2 = 36`}</M>.</>}
      />
    ),
  },
  {
    id: "s-c4", band: 3,
    statement: <>A non-empty subset of <M>{r`\{1, 2, \ldots, 10\}`}</M> is chosen at random, and its elements are multiplied
      together. In how many subsets is the product a multiple of 10? What is the chance of that, to four places?</>,
    hints: [<span key="1">A multiple of 10 needs a factor 2 and a factor 5. Which subsets fail?</span>, <span key="2">It fails with no even number, or with no 5 and no 10. Some subsets fail both ways.</span>],
    answer: r`752,\ \ 0.7351`, verify: "752, 0.7351",
    technique: "describe failure, then correct for the overlap between two ways to fail",
    solution: (
      <Solve
        idea={<>A product is a multiple of 10 if it contains a factor 2 <strong>and</strong> a factor 5. Count the failures: no even number, or no multiple of 5. Subsets without some numbers are easy to count: just use the others.</>}
        steps={[
          { do: <>No even number: subsets of <M>{r`\{1, 3, 5, 7, 9\}`}</M>.</>, math: r`2^5 = 32` },
          { do: <>No multiple of 5: leave out 5 and 10. 8 numbers are left.</>, math: r`2^8 = 256` },
          { do: <>Both failures: only 1, 3, 7, 9 are left. They were counted twice.</>, math: r`2^4 = 16` },
          { do: <>Take the failures from all subsets.</>, math: r`1024 - (32 + 256 - 16) = 1024 - 272 = 752` },
          { do: <>The empty set isn’t allowed, so there are 1023 to draw from. (It was among the failures.)</>, math: r`\frac{752}{1023} \approx 0.7351` },
        ]}
        check={<>Split by the 10. With 10 in the set, any choice of the other 9 works: <M>{r`2^9 = 512`}</M>. Without it you need the 5 and at least one of 2, 4, 6, 8: <M>{r`(2^4 - 1) \cdot 2^4 = 240`}</M>. Together 752.</>}
      />
    ),
  },
];
