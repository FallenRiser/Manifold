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
      <>
        <p>The pivot is 5. Each smaller item changes places with the first one that isn&rsquo;t.</p>
        <MathBlock>{r`\begin{gathered} 6\,\mathbf 3\,8\,1\,9\,2\,5 \to 3\,6\,8\,\mathbf 1\,9\,2\,5 \to 3\,1\,8\,6\,9\,\mathbf 2\,5 \\ \to 3\,1\,2\,6\,9\,8\,\mathbf 5 \to 3\,1\,2\,\mathbf 5\,9\,8\,6 \end{gathered}`}</MathBlock>
        <p><strong>Check:</strong> three items are smaller than 5, so it has to land in the fourth place. And 3, 1, 2 are in the order they had at the start.</p>
      </>
    ),
  },
  {
    id: "qs-a2", band: 1,
    statement: <>Quicksort always takes the last item as its pivot. How many comparisons does it make on 12 different numbers that are already sorted? And on 12 equal
      numbers?</>,
    answer: r`66,\ \ 66`, verify: "66, 66",
    solution: (
      <>
        <p>Sorted: the pivot is the largest, so everyone goes left. The next pass has 11 items, then 10, and so on: <M>{r`11 + 10 + \cdots + 1 = 66`}</M>.</p>
        <p>Equal: nobody is <em>smaller</em> than the pivot, so everyone goes right. It&rsquo;s the same sum, 66.</p>
        <p><strong>Check:</strong> 66 is the number of pairs, <M>{r`\binom{12}2`}</M>. In the worst case every pair is compared.</p>
      </>
    ),
  },
  {
    id: "qs-a3", band: 1,
    statement: <>A list has 10 items at places 0 to 9. After the first partition the pivot is at place 3. How many items does each of the two calls that follow get, the left one
      first?</>,
    answer: r`3,\ \ 6`, verify: "3, 6",
    solution: (
      <>
        <p>Places 0 to 2 go left and places 4 to 9 go right. That&rsquo;s 3 and 6.</p>
        <p><strong>Check:</strong> <M>{r`3 + 6 = 9`}</M>. The pivot is home and isn&rsquo;t passed on, which is why this always ends.</p>
      </>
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
      <>
        <p><strong>A:</strong> a swap can carry an item past its twin. <strong>B:</strong> only the waiting calls take extra room. <strong>C:</strong> a sorted list takes{" "}
          <M>{r`n(n-1)/2`}</M> comparisons. <strong>D:</strong> neither call that follows includes the pivot&rsquo;s place.</p>
        <p><strong>Check:</strong> for A, sort just 5a 5b. The pivot is 5b, and 5a isn&rsquo;t smaller, so the pivot goes to the first place. They&rsquo;ve changed
          places.</p>
      </>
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
      <>
        <p>Each level costs at most <M>n</M>, so only the number of levels matters.</p>
        <p><strong>A:</strong> <M>{r`\log_2 n`}</M>. <strong>B:</strong> the long side shrinks by a tenth each time, about <M>{r`\log_{10/9} n`}</M> levels.{" "}
          <strong>C:</strong> <M>n</M> levels, so <M>{r`n^2`}</M>. <strong>D:</strong> every second level halves, so at most twice as many levels as A.</p>
        <p><strong>Check:</strong> a bad split now and then costs one extra level. It&rsquo;s only when <em>every</em> split is bad that things go wrong.</p>
      </>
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
      <>
        <p>The pivot is 5, and 1, 3, 2, 4 are smaller, so it lands at place 4.</p>
        <p>1 and 3 are already at the edge: no swap. Then 2 changes places with 8, and 4 with 8 again: 1 3 2 4 9 8 7 5. Finally the pivot changes places with 9. That&rsquo;s 3
          swaps, and 9 ends up last.</p>
        <p><strong>Check:</strong> small items cost a swap only after the first big one has gone by. Two small ones come after the 8, plus one swap for the pivot.</p>
      </>
    ),
  },
  {
    id: "qs-b2", band: 2, many: true,
    statement: <>After one partition the list reads as below. You don&rsquo;t know how the pivot was chosen. Which of these could it have been?{" "}
      <div style={row}><CellRow cells={qB2.split(" ")} label="The list 2 1 4 3 5 8 6 7 9" /></div></>,
    options: opts(<>2</>, <>5</>, <>8</>, <>9</>),
    verify: "B, D",
    solution: (
      <>
        <p>The pivot is bigger than everything before it and smaller than everything after it.</p>
        <p>2 has a 1 after it. 8 has 6 and 7 after it. 5 has 2, 1, 4, 3 before it and 8, 6, 7, 9 after it, so it fits. 9 is the largest and stands last, so it fits
          too.</p>
        <p><strong>Check:</strong> if the pivot was 9, everybody went left and the pass changed very little. That&rsquo;s allowed. It&rsquo;s the bad case.</p>
      </>
    ),
  },
  {
    id: "qs-b3", band: 2,
    statement: <>Quicksort runs on 15 different numbers. How many comparisons does it make if every pivot splits its part exactly in half? And how many in the worst case?</>,
    answer: r`34,\ \ 105`, verify: "34, 105",
    solution: (
      <>
        <p>Fifteen items split into 7 and 7, each 7 into 3 and 3, each 3 into 1 and 1. A pass costs one less than its size.</p>
        <MathBlock>{r`14 + 2 \times 6 + 4 \times 2 = 34, \qquad 14 + 13 + \cdots + 1 = 105.`}</MathBlock>
        <p><strong>Check:</strong> count by item: each item is compared once with every pivot above it. In the perfect tree 2 items have one above them, 4 have two and 8
          have three: <M>{r`2 + 8 + 24 = 34`}</M>.</p>
      </>
    ),
  },
  {
    id: "qs-b4", band: 2, many: true,
    statement: <>The pivot is always the last item, and only strictly smaller items go left. Which lists of 8 take the most comparisons possible, 28?</>,
    options: opts(<>1 2 3 4 5 6 7 8</>, <>8 7 6 5 4 3 2 1</>, <>5 5 5 5 5 5 5 5</>, <>2 1 4 3 7 8 6 5</>),
    verify: "A, B, C",
    solution: (
      <>
        <p>28 means that every split leaves one side empty. In A each pivot is the largest left. In B the first pivot, 1, is the smallest and changes places with the 8.
          What&rsquo;s left is 7 6 5 4 3 2 8, then 8 is the largest, and so it goes on. In C nobody is smaller than the pivot.</p>
        <p>In D the pivot 5 has four smaller items, so the list splits 4 and 3 at once.</p>
        <p><strong>Check:</strong> D takes <M>{r`7 + (3 + 1) + 2 = 13`}</M>, the fewest possible.</p>
      </>
    ),
  },
  {
    id: "qs-b5", band: 2,
    statement: <>You look for the smallest of 1023 numbers with quickselect: partition, then continue only on the side that holds the answer. Every pivot happens to be the exact
      middle value. How many comparisons does that take in all?</>,
    answer: r`2026`, verify: "2026",
    solution: (
      <>
        <p>The sizes are 1023, 511, 255, …, 3, 1, ten of them. A pass costs one less than its size.</p>
        <MathBlock>{r`1022 + 510 + 254 + 126 + 62 + 30 + 14 + 6 + 2 + 0 = 2026.`}</MathBlock>
        <p><strong>Check:</strong> the sizes add to <M>{r`(2^{11} - 2) - 10 = 2036`}</M>, minus 10 passes. It&rsquo;s just under <M>{r`2n`}</M>. (For the smallest item a
          plain scan needs 1022. Quickselect pays off for something in the middle.)</p>
      </>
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
      <>
        <p>Pivots like 1, 2, 8, 9 or 10 send 3 and 7 to the same side. The first pivot from 3 to 7 decides. If it&rsquo;s 3 or 7, they&rsquo;re compared. If it&rsquo;s 4, 5 or 6,
          they part for ever.</p>
        <MathBlock>{r`P(3, 7) = \frac25, \qquad P(1, 10) = \frac2{10} = \frac15.`}</MathBlock>
        <p><strong>Check:</strong> neighbours such as 4 and 5 give <M>{r`2/2 = 1`}</M>. They&rsquo;re always compared, as they must be: nothing else could tell which is
          bigger.</p>
      </>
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
      <>
        <p>The first pass makes 999 comparisons and leaves 500 zeros and 499 ones. On equal items every split is empty, so each side is the worst case,{" "}
          <M>{r`m(m-1)/2`}</M>.</p>
        <MathBlock>{r`999 + \frac{500 \times 499}2 + \frac{499 \times 498}2 = 999 + 124\,750 + 124\,251 = 250\,000.`}</MathBlock>
        <p><strong>Check:</strong> with 2 zeros and 2 ones, 0 1 0 1, it gives <M>{r`3 + 1 + 0 = 4 = 2^2`}</M>. In general <M>m</M> of each gives <M>{r`m^2`}</M>. That&rsquo;s why
          good versions put items equal to the pivot in the middle and never touch them again.</p>
      </>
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
      <>
        <p>5 is the root. The first smaller item, 2, is the pivot of the left part, and 8 of the right part. Carry on, and you&rsquo;ve inserted the list into a search
          tree in the order it stands:</p>
        <div style={row}><TreeDraw t={qC3tree} label="The pivots as a search tree with 5 at the root" /></div>
        <p>Every item meets each pivot above it exactly once. Two items have one above them, four have two and two have three.</p>
        <MathBlock>{r`2 \times 1 + 4 \times 2 + 2 \times 3 = 16.`}</MathBlock>
        <p><strong>Check:</strong> by passes: 8 for the whole list, then 3 for 2 1 4 3 and 3 for 8 7 9 6, then 1 for 4 3 and 1 for 7 6. That&rsquo;s 16.</p>
      </>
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
      <>
        <p>Rank <M>k</M> is good if <M>{r`k - 1 \ge 25`}</M> and <M>{r`100 - k \ge 25`}</M>, so from 26 to 75. That&rsquo;s 50 of the 100: probability{" "}
          <M>{r`\tfrac12`}</M>. The average wait for something with probability <M>p</M> is <M>{r`1/p = 2`}</M>.</p>
        <p>This is why random pivots work. Every second one, on average, cuts off at least a quarter, so the parts shrink to three quarters again and again, and the depth stays
          of the order of <M>{r`\log n`}</M>.</p>
        <p><strong>Check:</strong> let <M>w</M> be the average wait. One choice is always needed, and half the time you&rsquo;re back at the start:{" "}
          <M>{r`w = 1 + \tfrac12 w`}</M>, so <M>{r`w = 2`}</M>.</p>
      </>
    ),
  },
];
