import { RowTable } from "@/components/dbDraw";
import { Solve } from "@/components/Solve";
import { M, MathBlock } from "@/components/Math";
import { opts } from "@/components/opts";
import type { Problem } from "@/components/Practice";

// Practice set for programming-and-algorithms/merge-sort. scripts/alg_cases/merge.py joins real lists and
// counts, tries every way of dealing or joining where a question says fewest or most, and runs the code.
const r = String.raw;

export const MERGE_PROBLEMS: Problem[] = [
  {
    id: "ms-a1", band: 1,
    statement: <>How many comparisons does it take to join the sorted lists 4 6 13 15 and 2 5 7 8?</>,
    answer: r`6`, verify: "6",
    solution: (
      <Solve
        idea={<>To <strong>join</strong> two sorted lists, compare the two front items and take the smaller one. Do that until one list is empty. What’s left of the other is copied <strong>without</strong> comparisons.</>}
        steps={[
          { do: <>Which list runs out first? The one with the smaller last item: 2 5 7 8.</> },
          { do: <>By then the items 2, 4, 5, 6, 7, 8 have left, each after one comparison. 13 and 15 are copied.</>, math: r`8 - 2 = 6` },
        ]}
        check={<>Step by step: 4-2, 4-5, 6-5, 6-7, 13-7, 13-8. Six comparisons.</>}
      />
    ),
  },
  {
    id: "ms-a2", band: 1,
    statement: <>You join a sorted list of 5 items with a sorted list of 8. What are the fewest and the most comparisons it can take?</>,
    answer: r`5,\ \ 12`, verify: "5, 12",
    solution: (
      <Solve
        idea={<>Every comparison sends out one item. When one list is empty, the rest is free. <strong>Fewest</strong>: the shorter list goes out completely first. <strong>Most</strong>: only one item is left to copy.</>}
        steps={[
          { do: <>Fewest: the 5 items of the short list.</>, math: r`5` },
          { do: <>Most comparisons: every item but the last costs one.</>, math: r`5 + 8 - 1 = 12` },
        ]}
        check={<>It can’t be fewer than 5, because a list is only empty after all its items have left, and the shorter one has 5. And at least one item is always left over, so never 13.</>}
      />
    ),
  },
  {
    id: "ms-a3", band: 1,
    statement: <>Merge sort without recursion joins runs of 1, then runs of 2, and so on. It starts with 7 2 9 4 3 8 1 6. What is the list after two passes?</>,
    answer: r`2,\ 4,\ 7,\ 9,\ 1,\ 3,\ 6,\ 8`, verify: "2, 4, 7, 9, 1, 3, 6, 8",
    solution: (
      <Solve
        idea={<>Pass 1 joins neighbours to pairs. Pass 2 joins neighbouring pairs to fours. Within a block everything is sorted then, but nothing has crossed from one block to the next.</>}
        steps={[
          { do: <>The first pass sorts neighbours in pairs.</>, math: r`2\ 7 \mid 4\ 9 \mid 3\ 8 \mid 1\ 6` },
          { do: <>The second pass joins two pairs each time to a sorted block of four.</>, math: r`2\ 4\ 7\ 9 \mid 1\ 3\ 6\ 8` },
        ]}
        check={<>The shortcut: after two passes each block of four is simply sorted. 7 2 9 4 gives 2 4 7 9, and 3 8 1 6 gives 1 3 6 8. The third pass would finish it.</>}
      />
    ),
  },
  {
    id: "ms-a4", band: 1, many: true,
    statement: <>Which are true of merge sort, as written on this page?</>,
    options: opts(
      <>it takes about <M>{r`n\log n`}</M> steps even when the list is already sorted</>,
      <>its last join needs room for all <M>n</M> items again</>,
      <>equal items keep their order, because a tie goes to the first list</>,
      <>it makes fewer comparisons than insertion sort on every list</>),
    verify: "A, B, C",
    solution: (
      <Solve
        idea={<>Merge sort splits in the middle, whatever the list looks like. So its work is nearly the same for every list. The joining needs a second list. Hold the claims against that.</>}
        choices={[
          <>It always splits down to single items and joins them all again.</>,
          <>The last join writes all <M>{r`n`}</M> items into a new list. During that time both the old and the new places are needed, so there’s extra room for <M>{r`n`}</M> items.</>,
          <>On a tie the item from the first list goes first. So equal items keep their order.</>,
          <>On a sorted list insertion sort makes only <M>{r`n - 1`}</M> comparisons.</>,
        ]}
        right="A, B, C"
        check={<>For D take 8 sorted items: merge sort makes 12 comparisons, insertion sort 7. So for lists that are nearly in order, the simple method wins.</>}
      />
    ),
  },
  {
    id: "ms-a5", band: 1, many: true,
    statement: <>Joining 2 5 9 with another sorted list of three took 5 comparisons, the most possible. Which could the other list be?</>,
    options: opts(<>1 3 10</>, <>6 7 8</>, <>10 11 12</>, <>1 3 4</>),
    verify: "A, B",
    solution: (
      <Solve
        idea={<>6 items and 5 comparisons: so only <strong>one</strong> item was left to copy. That happens exactly if the two largest of all six are in <strong>different</strong> lists. Then one of them has to wait for the other.</>}
        choices={[
          <>The two largest numbers of all are 9 and 10. The 9 is in one list and the 10 in the other, so neither runs out before the end. That takes 5 comparisons.</>,
          <>The two largest numbers of all are 8 and 9. The 8 is in this list and the 9 in the other. So neither list runs out before the very end, and that’s what 5 comparisons need.</>,
          <>11 and 12 are in the same list. At least two are copied.</>,
          <>Here the two largest numbers are 5 and 9, and both are in the list 2 5 9. So 1 3 4 runs out early, and the 5 and the 9 are copied without a comparison. That’s fewer than 5.</>,
        ]}
        right="A, B"
        check={<>Count C: 2, 5 and 9 go out first, then 10, 11 and 12 are copied: only 3 comparisons. D: 1, 2, 3, 4 go out, then 5 and 9 are copied: 4.</>}
      />
    ),
  },
  {
    id: "ms-b1", band: 2,
    statement: <>Merge sort runs on 16 different numbers. What are the most and the fewest comparisons it can make?</>,
    answer: r`49,\ \ 32`, verify: "49, 32",
    solution: (
      <Solve
        idea={<>Merge sort on 16 is two sorts of 8, and then one join of 8 with 8. That join takes 15 comparisons at most and 8 at least. For 8 the page gives 17 and 12.</>}
        steps={[
          { do: <>Most: each half of 8 numbers can need 17 comparisons, and the last join needs 15.</>, math: r`17 + 17 + 15 = 49` },
          { do: <>Fewest: each half needs at least 12, and in the last join one half can be used up after 8.</>, math: r`12 + 12 + 8 = 32` },
        ]}
        check={<>By levels: the fewest is half of 16 on each of 4 levels, <M>{r`4 \cdot 8 = 32`}</M>. The most is 16 on each level, minus one for each of the 15 joins: <M>{r`64 - 15 = 49`}</M>.</>}
      />
    ),
  },
  {
    id: "ms-b2", band: 2,
    statement: <>What two numbers are printed?</>,
    code: `calls = copied = 0

def sort(v):
    global calls, copied
    calls += 1
    if len(v) < 2:
        return v
    m = len(v) // 2
    a, b = sort(v[:m]), sort(v[m:])
    copied += len(v)
    return sorted(a + b)

sort(list(range(10)))
print(calls, copied)`,
    answer: r`19,\ \ 34`, verify: "19, 34",
    solution: (
      <Solve
        idea={<>Think of the calls as a tree: every call on two or more items splits into two, and at the bottom are the 10 single items. A tree with 10 leaves has 9 splits. For <code>copied</code>, add the sizes of all calls that split.</>}
        steps={[
          { do: <>Every item ends as a call of its own, 10 of them. Above them are 9 calls that split.</>, math: r`10 + 9 = 19` },
          { do: <>The sizes, level by level.</>, why: <><RowTable cols="level sizes sum" rows="1 10 10 | 2 5,_5 10 | 3 2,_3,_2,_3 10 | 4 2,_2 4" />Each 3 splits into 1 and 2, and the 2 has to be split once more.<MathBlock tight>{r`10 + 10 + 10 + 4 = 34`}</MathBlock></> },
        ]}
        check={<><M>{r`10 \cdot \log_2 10 \approx 33.2`}</M>. The true number is just above it, as it should be when the splits aren’t quite even.</>}
      />
    ),
  },
  {
    id: "ms-b3", band: 2, many: true,
    statement: <>After exactly two passes of merge sort without recursion, a list reads 3 5 8 9 1 2 6 7. Which could have been the starting list?</>,
    options: opts(<>9 3 5 8 7 2 1 6</>, <>8 5 9 3 6 1 2 7</>, <>3 5 1 2 8 9 6 7</>, <>5 3 9 8 2 1 7 6</>),
    verify: "A, B, D",
    solution: (
      <Solve
        idea={<>After two passes each block of <strong>four</strong> has been sorted for itself. Nothing has crossed the middle. So the first four of the starting list must be the numbers 3, 5, 8, 9 in any order, and the last four 1, 2, 6, 7.</>}
        choices={[
          <>Two passes sort each block of four by itself. The first block is 9 3 5 8 and becomes 3 5 8 9. The second is 7 2 1 6 and becomes 1 2 6 7. It fits.</>,
          <>The first block 8 5 9 3 becomes 3 5 8 9, and the second, 6 1 2 7, becomes 1 2 6 7. It fits as well.</>,
          <>3 5 1 2: the 1 and the 2 are in the first block. Nothing could have moved them out.</>,
          <>The first block 5 3 9 8 becomes 3 5 8 9, and the second, 2 1 7 6, becomes 1 2 6 7. So this one fits too.</>,
        ]}
        right="A, B, D"
        check={<>What would C read after two passes? 1 2 3 5 and 6 7 8 9: it would be sorted already.</>}
      />
    ),
  },
  {
    id: "ms-b4", band: 2,
    statement: <>Five sorted files hold 12, 35, 5, 20 and 8 thousand rows. Joining two files copies every row of both. What&rsquo;s the fewest thousand rows copied in total
      to end up with a single file?</>,
    answer: r`163`, verify: "163",
    solution: (
      <Solve
        idea={<>Rows that are joined early get copied again and again. So let the <strong>small</strong> files be the ones that are copied often: always join the two smallest that are left.</>}
        steps={[
          { do: <>Always join the two shortest lists that are left. Each join costs the sum of their lengths.</>, math: r`\begin{gathered}5 + 8 = 13\\ 12 + 13 = 25\\ 20 + 25 = 45\\ 35 + 45 = 80\end{gathered}` },
          { do: <>Every join copies all its rows.</>, math: r`13 + 25 + 45 + 80 = 163` },
        ]}
        check={<>Count by file: 5 and 8 are copied four times, 12 three times, 20 twice, 35 once. <M>{r`20 + 32 + 36 + 40 + 35 = 163`}</M>. It’s the same method as in Huffman’s code.</>}
      />
    ),
  },
  {
    id: "ms-b5", band: 2, many: true,
    statement: <>Someone changes merge sort. Which versions still take about <M>{r`n\log n`}</M> steps?</>,
    options: opts(
      <>split into three equal parts, and join all three in one walk</>,
      <>split off a single item, sort the rest, and join the two</>,
      <>split into a quarter and three quarters</>,
      <>split in half, but use a clumsy join that takes <M>{r`n^2`}</M> steps</>),
    verify: "A, C",
    solution: (
      <Solve
        idea={<>Two questions decide: what does <strong>one level</strong> cost, and how <strong>many</strong> levels are there? <M>{r`n`}</M> for each level and about <M>{r`\log n`}</M> levels is good.</>}
        choices={[
          <>Joining three lists in one walk still costs about <M>{r`n`}</M> steps for each level. There are <M>{r`\log_3 n`}</M> levels, and that’s only a fixed factor less than <M>{r`\log_2 n`}</M>.</>,
          <>The size falls by only 1 each time, so there are about <M>{r`n`}</M> levels. Each costs up to <M>{r`n`}</M> steps for the join. That grows like <M>{r`n^2`}</M>.</>,
          <>At most <M>{r`n`}</M> for each level. The longest branch shrinks to three quarters each time: still about <M>{r`\log n`}</M> levels.</>,
          <>The very last join puts the whole list together. If a join takes <M>{r`n^2`}</M> steps, this one alone costs <M>{r`n^2`}</M>, and that’s already more than <M>{r`n \log n`}</M>.</>,
        ]}
        right="A, C"
        check={<>So the split needn’t be even, as C shows. It only mustn’t be <strong>extremely</strong> uneven, as in B. And B, with the single item taken from the end, is insertion sort in disguise.</>}
      />
    ),
  },
  {
    id: "ms-c1", band: 3,
    statement: <>Merge sort runs on 1024, 1023, …, 2, 1, the list in exactly the wrong order. How many comparisons does it make?</>,
    hints: [<span key="1">Is this really its worst case? Look at the very last join: which two lists does it get?</span>, <span key="2">Everything in one half is smaller than everything in the other. So how many comparisons does that join take? The smaller joins look the same.</span>],
    answer: r`5120`, verify: "5120",
    technique: "ask who runs out first: when one side is entirely smaller, half of the items are copied for free",
    solution: (
      <Solve
        idea={<>The list is in exactly the wrong order. So in every join, <strong>all</strong> items of the right half are smaller than all of the left half. The right half runs out after as many comparisons as it has items: half of all.</>}
        steps={[
          { do: <>Each level costs half of the items.</>, math: r`\frac{1024}{2} = 512` },
          { do: <>There are <M>{r`\log_2 1024 = 10`}</M> levels.</>, math: r`512 \cdot 10 = 5120` },
        ]}
        check={<>That’s the <strong>fewest</strong> possible, just as for a sorted list. So “the worst order” isn’t the worst for merge sort. With 8 items it’s <M>{r`4 \cdot 3 = 12`}</M>, as in the table on the page.</>}
      />
    ),
  },
  {
    id: "ms-c2", band: 3,
    statement: <>Which of these lists makes merge sort work hardest, with 17 comparisons?</>,
    options: opts(<>8 7 6 5 4 3 2 1</>, <>1 3 5 7 2 4 6 8</>, <>1 5 3 7 2 6 4 8</>, <>5 6 7 8 1 2 3 4</>),
    hints: [<span key="1">Don&rsquo;t run four sorts. What makes a single join as expensive as possible?</span>, <span key="2">Its two largest items must come from different sides. Test that for the last join, then inside each half.</span>],
    verify: "C",
    technique: "a join is at its worst exactly when its two largest items come from different sides",
    solution: (
      <Solve
        idea={<>Merge sort works hardest if <strong>every</strong> join takes the most comparisons. For that, the two largest items of each join must come from different halves. Check that at the last join, and then inside both halves.</>}
        choices={[
          <>7 and 8 are both in the left half. The last join is easy.</>,
          <>The last join is fine. But in the left half 1 3 is joined with 5 7: the two largest, 5 and 7, are together.</>,
          <>7 left and 8 right. In 1 5 3 7, the 5 and the 7 are in different pairs. In 2 6 4 8 the 6 and the 8 are too.</>,
          <>In the last join, the left half is 5 6 7 8 and the right half 1 2 3 4. After 4 comparisons the right half is used up, and the rest is only copied. For the most comparisons, 7 and 8 would have to be in <strong>different</strong> halves.</>,
        ]}
        right="C"
        check={<>Build it backwards: deal a sorted list alternately to two halves, and do the same with each half. 1 to 8 gives 1 3 5 7 and 2 4 6 8, and then 1 5 3 7 and 2 6 4 8. That’s C.</>}
      />
    ),
  },
  {
    id: "ms-c3", band: 3,
    statement: <>You must sort 5 different items by comparing two at a time. Counting the possible orders proves that every method needs at least some number of comparisons in
      its worst case. What number does that argument give? And how many does merge sort need at worst, splitting 5 into 2 and 3?</>,
    hints: [<span key="1">Each comparison answers one yes-or-no question. How many orders must the answers tell apart?</span>, <span key="2">You need <M>{r`2^c \ge 5!`}</M>. For merge sort, add up the worst joins.</span>],
    answer: r`7,\ \ 8`, verify: "7, 8",
    technique: "c yes-or-no answers can separate at most 2ᶜ cases",
    solution: (
      <Solve
        idea={<>Each comparison has two answers. So with <M>{r`k`}</M> comparisons you can tell apart at most <M>{r`2^k`}</M> orders. There are <M>{r`5!`}</M> orders, and each needs its own answers. Then count what merge sort needs at worst.</>}
        steps={[
          { do: <>Five numbers have 120 orders. Each comparison can only halve what’s possible, so find the power of 2.</>, math: r`5! = 120, \qquad 2^6 = 64 < 120 \le 128 = 2^7 \quad\Rightarrow\quad 7` },
          { do: <>Merge sort: the 2 take 1. The 3 take 1 for the pair inside and 2 for the join. The last join of 2 and 3 takes 4.</>, math: r`1 + (1 + 2) + 4 = 8` },
        ]}
        check={<>For 4 items both give 5: <M>{r`2^4 < 24 \le 2^5`}</M>, and <M>{r`1 + 1 + 3 = 5`}</M>. At 5 items merge sort is one above the limit. A cleverer method does reach 7.</>}
      />
    ),
  },
  {
    id: "ms-c4", band: 3,
    statement: <>You have a sorted list of 1,000,000 numbers, and 20 new numbers in order. An ordinary join takes at most how many comparisons? Instead, you find each new
      number&rsquo;s place in the big list by binary search. At most how many comparisons is that in all?</>,
    hints: [<span key="1">For the first, how many items at least are copied at the end? For the second, how many places are there?</span>, <span key="2"><M>{r`2^{20}`}</M> is a little over a million, so one search takes at most 20 looks.</span>],
    answer: r`1\,000\,019,\ \ 400`, verify: "1000019, 400",
    technique: "when one side is tiny, search for its places instead of walking past everything",
    solution: (
      <Solve
        idea={<>Joining walks through <strong>both</strong> lists. If one is tiny and the other huge, that’s a waste. Then it’s better to look up each new number’s place by binary search.</>}
        steps={[
          { do: <>An ordinary join, at most.</>, math: r`1000000 + 20 - 1 = 1000019` },
          { do: <>Binary search: a new number can go into any of 1,000,001 gaps.</>, math: r`2^{19} = 524288 < 1000001 \le 1048576 = 2^{20} \quad\Rightarrow\quad 20` },
          { do: <>Each of the 20 new numbers needs up to 20 comparisons to find its place.</>, math: r`20 \cdot 20 = 400` },
        ]}
        check={<>With two equal halves it turns round: half a million searches of 19 looks each would cost far more than one walk. So joining is the right tool for lists of similar size. (Either way, the items still have to be copied.)</>}
      />
    ),
  },
];
