import { RowTable } from "@/components/dbDraw";
import { Solve } from "@/components/Solve";
import { M, MathBlock } from "@/components/Math";
import { opts } from "@/components/opts";
import { CellRow, TreeDraw } from "@/components/drawings";
import type { Problem } from "@/components/Practice";

// Practice set for programming-and-algorithms/quicksort. scripts/alg_cases/quick.py partitions real lists,
// averages over every order of short ones, and works out the chances exactly.
const r = String.raw;
const row: React.CSSProperties = { margin: "10px 0" };

// the lists and the tree that are drawn; the checker reads them from here
const qA1 = `6 3 8 1 9 2 5`;
const qB2 = `2 1 4 3 5 8 6 7 9`;
const qC3 = `5 2 8 1 4 7 9 3 6`;
const qC3tree = `5(2(1,4(3,)),8(7(6,),9))`;

export const QUICK_PROBLEMS: Problem[] = [
  {
    id: "qs-a1", band: 1,
    statement: <>Partition this list once, with the last item as the pivot. What are the seven numbers afterwards, in order? <div style={row}><CellRow cells={qA1.split(" ")} label="The list 6 3 8 1 9 2 5" /></div></>,
    answer: r`3,\ 1,\ 2,\ 5,\ 9,\ 8,\ 6`, verify: "3, 1, 2, 5, 9, 8, 6",
    solution: (
      <Solve
        idea={<><strong>Partition</strong>: the last item is the pivot. Go through the others from the left. Each one that’s smaller than the pivot is swapped to the <strong>front part</strong>. At the end the pivot is swapped to just behind them.</>}
        steps={[
          { do: <>The pivot is 5. Smaller are 3, 1 and 2. Follow the swaps.</>, why: <><RowTable cols="step list" rows="start 6_3_8_1_9_2_5 | 3_with_6 3_6_8_1_9_2_5 | 1_with_6 3_1_8_6_9_2_5 | 2_with_8 3_1_2_6_9_8_5 | 5_with_6 3_1_2_5_9_8_6" /><MathBlock tight>{r`3, \ 1, \ 2, \ 5, \ 9, \ 8, \ 6`}</MathBlock></> },
        ]}
        check={<>Three items are smaller than 5, so it has to land in the fourth place. Everything before it is smaller, everything after it larger. Nothing more is promised: neither side is sorted yet.</>}
      />
    ),
  },
  {
    id: "qs-a2", band: 1,
    statement: <>Quicksort always takes the last item as its pivot. How many comparisons does it make on 12 different numbers that are already sorted? And on 12 equal
      numbers?</>,
    answer: r`66,\ \ 66`, verify: "66, 66",
    solution: (
      <Solve
        idea={<>Each pass compares every other item once with the pivot: for <M>{r`n`}</M> items that’s <M>{r`n - 1`}</M>. Then it goes on with both sides. If one side is always <strong>empty</strong>, the size falls by only 1 each time.</>}
        steps={[
          { do: <>Sorted: the pivot is the largest, and everyone goes to the left.</>, math: r`11 + 10 + 9 + \cdots + 1 = \frac{12 \cdot 11}{2} = 66` },
          { do: <>All equal: nobody is <strong>smaller</strong> than the pivot, so everyone goes to the right. The same sum.</>, math: r`66` },
        ]}
        check={<>66 is also the number of pairs, <M>{r`\binom{12}{2}`}</M>. So in the worst case every pair is compared, as with the simplest methods.</>}
      />
    ),
  },
  {
    id: "qs-a3", band: 1,
    statement: <>A list has 10 items at places 0 to 9. After the first partition the pivot is at place 3. How many items does each of the two calls that follow get, the left one
      first?</>,
    answer: r`3,\ \ 6`, verify: "3, 6",
    solution: (
      <Solve
        idea={<>After the pass, the pivot is in its <strong>final</strong> place. Everything to its left goes to one call, everything to its right to the other. The pivot itself isn’t passed on.</>}
        steps={[
          { do: <>Before the pivot, at place 3, are the places 0, 1 and 2.</>, math: r`3` },
          { do: <>Behind it are the places 4 to 9. Count both ends.</>, math: r`9 - 4 + 1 = 6` },
        ]}
        check={<><M>{r`3 + 6 = 9`}</M>, one fewer than 10. Because the pivot always drops out, the pieces get smaller every time, and the method must come to an end.</>}
      />
    ),
  },
  {
    id: "qs-a4", band: 1, many: true,
    statement: <>Which are true of quicksort as written on this page?</>,
    options: opts(
      <>two equal items can end up in the opposite order from the one they came in</>,
      <>it rearranges the list itself and needs no second list</>,
      <>it takes about <M>{r`n\log n`}</M> steps on every list</>,
      <>after the first pass, the pivot never moves again</>),
    verify: "A, B, D",
    solution: (
      <Solve
        idea={<>Quicksort swaps items over long distances, in the list itself. That makes it slim, but not careful with equal items. And its speed depends on the pivots.</>}
        choices={[
          <>The split swaps items over long distances. So an item can be carried past another one with the same value, and their order is lost.</>,
          <>It works within the list. Only the waiting calls take extra room.</>,
          <>On a list that’s already sorted, each split removes only one item. That makes <M>{r`\frac{n(n-1)}{2}`}</M> comparisons, far more than <M>{r`n \log n`}</M>.</>,
          <>After the split everything smaller stands to its left and everything larger to its right. So it’s already at its final place, and both later calls leave it out.</>,
        ]}
        right="A, B, D"
        check={<>For A sort just two equal items, 5a and 5b. The pivot is 5b, and 5a isn’t smaller. So the pivot goes to the first place, and they’ve changed places.</>}
      />
    ),
  },
  {
    id: "qs-a5", band: 1, many: true,
    statement: <>Suppose the splits always follow one of these patterns. Which patterns give about <M>{r`n\log n`}</M> steps?</>,
    options: opts(
      <>two equal halves</>,
      <>one tenth and nine tenths</>,
      <>nothing on one side, all the rest on the other</>,
      <>first an empty side, then equal halves, and so on in turn</>),
    verify: "A, B, D",
    solution: (
      <Solve
        idea={<>Every level costs at most <M>{r`n`}</M> steps. So only the <strong>number of levels</strong> matters: how often can you split like that until one item is left?</>}
        choices={[
          <>Each split halves the part, so after about <M>{r`\log_2 n`}</M> levels only single items are left. Each level costs about <M>{r`n`}</M> steps. Together that’s <M>{r`n \log n`}</M>.</>,
          <>The longer side is nine tenths each time. That’s still about <M>{r`\log n`}</M> levels, with a larger factor.</>,
          <>Each split removes only one item, so there are about <M>{r`n`}</M> levels. The work is <M>{r`n + (n - 1) + (n - 2) + \cdots`}</M>, and that grows like <M>{r`n^2`}</M>.</>,
          <>Every second level halves. So at most twice as many levels as in A.</>,
        ]}
        right="A, B, D"
        check={<>A bad split now and then costs one level more, nothing else. Only if <strong>every</strong> split is bad does it go wrong. That’s why random pivots are good enough.</>}
      />
    ),
  },
  {
    id: "qs-b1", band: 2,
    statement: <>What three numbers are printed? (This version counts a swap only when two different places are involved.)</>,
    code: `def partition(v, lo, hi):
    i, swaps = lo, 0
    for j in range(lo, hi):
        if v[j] < v[hi]:
            if i != j:
                v[i], v[j] = v[j], v[i]
                swaps += 1
            i += 1
    if i != hi:
        v[i], v[hi] = v[hi], v[i]
        swaps += 1
    return i, swaps

v = [1, 3, 8, 2, 9, 4, 7, 5]
p, s = partition(v, 0, 7)
print(p, s, v[-1])`,
    answer: r`4,\ \ 3,\ \ 9`, verify: "4, 3, 9",
    solution: (
      <Solve
        idea={<><code>i</code> marks the edge of the part with the small items. If a small item is found at <code>j</code> and <code>i == j</code>, it’s already at the edge: no swap. Otherwise it’s swapped there. The pivot is <code>v[hi]</code>, the 5.</>}
        steps={[
          { do: <>Go from left to right. Whatever is smaller than the pivot gets swapped to the edge of the small ones.</>, why: <><RowTable cols="j item smaller action" rows="0 1 yes at_the_edge | 1 3 yes at_the_edge | 2 8 no - | 3 2 yes swap_with_8 | 4 9 no - | 5 4 yes swap_with_8 | 6 7 no -" /><MathBlock tight>{r`1 \ 3 \ 2 \ 4 \ 9 \ 8 \ 7 \ 5`}</MathBlock></> },
          { do: <>The pivot goes to place 4, and the 9 to the end.</>, math: r`4 \quad 3 \quad 9` },
        ]}
        check={<>Small items cost a swap only after the first large one has gone by: the 2 and the 4. Plus one for the pivot: 3. And four items are smaller than 5, so place 4 is right.</>}
      />
    ),
  },
  {
    id: "qs-b2", band: 2, many: true,
    statement: <>After one partition the list reads as below. You don&rsquo;t know how the pivot was chosen. Which of these could it have been?{" "}
      <div style={row}><CellRow cells={qB2.split(" ")} label="The list 2 1 4 3 5 8 6 7 9" /></div></>,
    options: opts(<>2</>, <>5</>, <>8</>, <>9</>),
    verify: "B, D",
    solution: (
      <Solve
        idea={<>After a partition, everything <strong>before</strong> the pivot is smaller and everything <strong>after</strong> it is larger (or equal). So test each candidate against its neighbours on both sides.</>}
        choices={[
          <>After a partition, everything behind the pivot must be larger than it. Behind the 2 there’s a 1, so the 2 can’t have been the pivot.</>,
          <>Before the 5 stand 2, 1, 4 and 3, all smaller. Behind it stand 8, 6, 7 and 9, all larger. So it could have been the pivot.</>,
          <>Everything behind the 8 would have to be larger than 8. But 6 and 7 stand there. So it wasn’t the pivot.</>,
          <>The 9 is the largest number and stands at the very end. Everything before it is smaller, and there’s nothing behind it. So it could have been the pivot.</>,
        ]}
        right="B, D"
        check={<>If it was the 9, everybody went to the left, and the pass changed very little. That’s allowed: it’s the bad case. With the 5 the pass was useful.</>}
      />
    ),
  },
  {
    id: "qs-b3", band: 2,
    statement: <>Quicksort runs on 15 different numbers. How many comparisons does it make if every pivot splits its part exactly in half? And how many in the worst case?</>,
    answer: r`34,\ \ 105`, verify: "34, 105",
    solution: (
      <Solve
        idea={<>A pass on <M>{r`m`}</M> items costs <M>{r`m - 1`}</M> comparisons. With perfect splits, 15 items become 7 and 7, then 3, 3, 3, 3, then single ones. In the worst case the size falls by 1 each time.</>}
        steps={[
          { do: <>In the best case each split halves the part. There’s 1 part of 15, then 2 of 7, then 4 of 3.</>, math: r`14 + 2 \cdot 6 + 4 \cdot 2 = 14 + 12 + 8 = 34` },
          { do: <>In the worst case each split removes only the pivot.</>, math: r`14 + 13 + \cdots + 1 = \frac{15 \cdot 14}{2} = 105` },
        ]}
        check={<>Count by item: each is compared once with every pivot above it. 2 items have one above them, 4 have two, 8 have three: <M>{r`2 + 8 + 24 = 34`}</M>.</>}
      />
    ),
  },
  {
    id: "qs-b4", band: 2, many: true,
    statement: <>The pivot is always the last item, and only strictly smaller items go left. Which lists of 8 take the most comparisons possible, 28?</>,
    options: opts(<>1 2 3 4 5 6 7 8</>, <>8 7 6 5 4 3 2 1</>, <>5 5 5 5 5 5 5 5</>, <>2 1 4 3 7 8 6 5</>),
    verify: "A, B, C",
    solution: (
      <Solve
        idea={<>28 is <M>{r`7 + 6 + \cdots + 1`}</M>. So every split must leave one side <strong>empty</strong>: the pivot is always the largest or the smallest of what’s left (or all are equal). Follow the last item in each list.</>}
        choices={[
          <>The last item is always the largest of its part. So all the others go left, nothing goes right, and each round removes only one item: <M>{r`7 + 6 + 5 + 4 + 3 + 2 + 1 = 28`}</M>.</>,
          <>The pivot 1 is the smallest and swaps with the 8. Then 7 6 5 4 3 2 8 is left, with 8 the largest. And so it goes on.</>,
          <>Only <strong>strictly</strong> smaller items go left, and no 5 is smaller than 5. So all the others go to the right each time, and only one item is settled per round.</>,
          <>The pivot 5 has four smaller items: it splits into 4 and 3 at once.</>,
        ]}
        right="A, B, C"
        check={<>D takes <M>{r`7 + (3 + 1) + 2 = 13`}</M>, the fewest possible. So a list that looks disorderly can be the best case, and a tidy one the worst.</>}
      />
    ),
  },
  {
    id: "qs-b5", band: 2,
    statement: <>You look for the smallest of 1023 numbers with quickselect: partition, then continue only on the side that holds the answer. Every pivot happens to be the exact
      middle value. How many comparisons does that take in all?</>,
    answer: r`2026`, verify: "2026",
    solution: (
      <Solve
        idea={<><strong>Quickselect</strong> partitions like quicksort, but goes on with only <strong>one</strong> side. So the sizes halve and you add up only one branch. A pass costs one less than its size.</>}
        steps={[
          { do: <>Each partition takes out the pivot and leaves exactly half of the rest. Write down the sizes.</>, math: r`1023, \ 511, \ 255, \ 127, \ 63, \ 31, \ 15, \ 7, \ 3, \ 1` },
          { do: <>A part with <M>{r`m`}</M> items costs <M>{r`m - 1`}</M> comparisons. Add these up.</>, math: r`1022 + 510 + 254 + 126 + 62 + 30 + 14 + 6 + 2 + 0 = 2026` },
        ]}
        check={<>The sizes add up to <M>{r`2^{11} - 2 - 10 = 2036`}</M>, minus one for each of the 10 passes. So it’s just under <M>{r`2n`}</M>: linear. (For the smallest item a plain scan needs only 1022. Quickselect pays off for something in the middle.)</>}
      />
    ),
  },
  {
    id: "qs-c1", band: 3,
    statement: <>The numbers 1 to 10 are sorted by quicksort, and every pivot is chosen at random. What&rsquo;s the probability that 3 and 7 are ever compared with each other? And
      1 with 10?</>,
    hints: [<span key="1">Two items meet only if one of them is the pivot while they&rsquo;re still together. What can separate 3 from 7?</span>, <span key="2">Only a pivot from 3, 4, 5, 6, 7 matters. Which of the five comes first?</span>],
    answer: r`2/5,\ \ 1/5`, verify: "2/5, 1/5",
    technique: "ignore every pivot outside the group, and ask who in the group is chosen first",
    solution: (
      <Solve
        idea={<>3 and 7 stay together as long as the pivots lie outside of them. The first pivot from <strong>3 to 7</strong> decides. If it’s 3 or 7, they’re compared. If it’s between them, they’re parted for ever.</>}
        steps={[
          { do: <>Five numbers, two of them good.</>, math: r`\frac25` },
          { do: <>For 1 and 10 all ten numbers matter.</>, math: r`\frac{2}{10} = \frac15` },
        ]}
        check={<>Neighbours such as 4 and 5 give <M>{r`\frac22 = 1`}</M>: they’re always compared. It must be so, because nothing else could tell which of them is larger. In general it’s <M>{r`\frac{2}{j - i + 1}`}</M>.</>}
      />
    ),
  },
  {
    id: "qs-c2", band: 3,
    statement: <>A list of 1000 holds 500 zeros and 500 ones: 0, 1, 0, 1, …, 0, 1. The pivot is always the last item, and only strictly smaller items go left. How many
      comparisons does quicksort make altogether?</>,
    hints: [<span key="1">The first pivot is a 1. What do the two sides look like after that pass?</span>, <span key="2">500 zeros on the left, 499 ones on the right. What does quicksort do with equal items?</span>],
    answer: r`250\,000`, verify: "250000",
    technique: "after one good split only equal items are left, and each side is its worst case",
    solution: (
      <Solve
        idea={<>The first pass splits zeros from ones. After that each side consists of <strong>equal</strong> numbers. And on equal numbers every split leaves one side empty: the worst case.</>}
        steps={[
          { do: <>The first pass, with a 1 as the pivot.</>, math: r`999` },
          { do: <>The 500 zeros, and the 499 ones that are left.</>, math: r`\frac{500 \cdot 499}{2} = 124750, \qquad \frac{499 \cdot 498}{2} = 124251` },
          { do: <>Add the first pass and the two later parts.</>, math: r`999 + 124750 + 124251 = 250000` },
        ]}
        check={<>A small case, 0 1 0 1: <M>{r`3 + 1 + 0 = 4 = 2^2`}</M>. In general <M>{r`m`}</M> of each give <M>{r`m^2`}</M>, and here <M>{r`500^2`}</M>. That’s why good versions put all items that equal the pivot in the middle and never touch them again.</>}
      />
    ),
  },
  {
    id: "qs-c3", band: 3,
    statement: <>This version of quicksort takes the <em>first</em> item as the pivot, and both parts keep the order their items had. How many comparisons does it make on this
      list? <div style={row}><CellRow cells={qC3.split(" ")} label="The list 5 2 8 1 4 7 9 3 6" /></div></>,
    hints: [<span key="1">Don&rsquo;t write out the lists. Draw the pivots as a tree: who is the pivot of the smaller part, and who of the larger part?</span>, <span key="2">Each item is compared once with every pivot above it. So add up the depths.</span>],
    answer: r`16`, verify: "16",
    technique: "the pivots form a search tree, and the comparisons are the sum of the depths",
    solution: (
      <Solve
        idea={<>The first item is the pivot, and both sides keep their order. That’s just what happens when you insert the list into a <strong>search tree</strong>: the first is the root, and the rest is split into smaller and larger. So draw the tree. Each item was compared with every pivot <strong>above</strong> it.</>}
        steps={[
          { do: <>Draw the pivots as a tree: the first on top, and below it those of the two parts.</>, why: <><TreeDraw t={qC3tree} label="The pivots as a search tree with 5 at the root" /></> },
          { do: <>Count by depth: 2 items have one above them, 4 have two, 2 have three.</>, math: r`2 \cdot 1 + 4 \cdot 2 + 2 \cdot 3 = 16` },
        ]}
        check={<>By passes: 8 for the whole list, 3 for 2 1 4 3, 3 for 8 7 9 6, then 1 for 4 3 and 1 for 7 6. <M>{r`8 + 3 + 3 + 1 + 1 = 16`}</M>.</>}
      />
    ),
  },
  {
    id: "qs-c4", band: 3,
    statement: <>A list holds 100 different numbers. Call a pivot good if at least 25 numbers end up on each side. If you choose one at random, what&rsquo;s the probability that it&rsquo;s
      good? If you keep choosing until you get a good one, putting bad ones back, how many choices do you need on average?</>,
    hints: [<span key="1">Rank the numbers from 1 to 100. Which ranks are good?</span>, <span key="2">The one with rank <M>k</M> leaves <M>{r`k - 1`}</M> on one side and <M>{r`100 - k`}</M> on the other. For the second part, think of throwing a coin until the first head.</span>],
    answer: r`1/2,\ \ 2`, verify: "1/2, 2",
    technique: "you don't need the perfect pivot, only a decent one, and half of them are decent",
    solution: (
      <Solve
        idea={<>Sort the numbers in your mind and give them ranks 1 to 100. A pivot of rank <M>{r`k`}</M> sends <M>{r`k - 1`}</M> to one side and <M>{r`100 - k`}</M> to the other. Both must be at least 25. For the second question use: waiting for something with chance <M>{r`p`}</M> takes <M>{r`\frac1p`}</M> tries on average.</>}
        steps={[
          { do: <>From <M>{r`k - 1 \ge 25`}</M> and <M>{r`100 - k \ge 25`}</M>.</>, math: r`26 \le k \le 75` },
          { do: <>So 50 of the 100 possible pivots are good ones, and the chance is</>, math: r`\frac12` },
          { do: <>With the chance <M>{r`p`}</M> for each try, you wait <M>{r`\frac1p`}</M> tries on average.</>, math: r`\frac{1}{1/2} = 2` },
        ]}
        check={<>Another way for the wait <M>{r`w`}</M>: one choice is always needed, and half the time you’re back at the start. <M>{r`w = 1 + \frac12 w`}</M>, so <M>{r`w = 2`}</M>. That’s why random pivots work: about every second one cuts off at least a quarter.</>}
      />
    ),
  },
];
