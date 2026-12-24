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
      <>
        <p>The second list ends in 8, so it runs out first. At that point 13 and 15 are still waiting and get copied. The other six items took one comparison each:{" "}
          <M>{r`8 - 2 = 6`}</M>.</p>
        <p><strong>Check:</strong> the items leave in the order 2, 4, 5, 6, 7, 8. That&rsquo;s six.</p>
      </>
    ),
  },
  {
    id: "ms-a2", band: 1,
    statement: <>You join a sorted list of 5 items with a sorted list of 8. What are the fewest and the most comparisons it can take?</>,
    answer: r`5,\ \ 12`, verify: "5, 12",
    solution: (
      <>
        <p>Fewest: the whole short list goes first, after 5 comparisons, and the other 8 items are copied. Most: only one item is left to copy, so{" "}
          <M>{r`13 - 1 = 12`}</M>.</p>
        <p><strong>Check:</strong> it can&rsquo;t be fewer than 5, because a list only runs out after all its items have left, and the shorter one has 5.</p>
      </>
    ),
  },
  {
    id: "ms-a3", band: 1,
    statement: <>Merge sort without recursion joins runs of 1, then runs of 2, and so on. It starts with 7 2 9 4 3 8 1 6. What is the list after two passes?</>,
    answer: r`2,\ 4,\ 7,\ 9,\ 1,\ 3,\ 6,\ 8`, verify: "2, 4, 7, 9, 1, 3, 6, 8",
    solution: (
      <>
        <p>After one pass: 2 7 · 4 9 · 3 8 · 1 6. After two: 2 4 7 9 · 1 3 6 8.</p>
        <p><strong>Check:</strong> the shortcut is to sort each block of four on its own. Nothing has crossed from one block to the other yet.</p>
      </>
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
      <>
        <p><strong>A:</strong> it always splits to the bottom. <strong>B:</strong> the last join writes the whole list out. <strong>C:</strong> that&rsquo;s what{" "}
          <code>&lt;=</code> is for. <strong>D:</strong> on a sorted list, insertion sort makes only <M>{r`n - 1`}</M> comparisons.</p>
        <p><strong>Check:</strong> for D, take 8 sorted items. Merge sort makes 12 comparisons, insertion sort 7.</p>
      </>
    ),
  },
  {
    id: "ms-a5", band: 1, many: true,
    statement: <>Joining 2 5 9 with another sorted list of three took 5 comparisons, the most possible. Which could the other list be?</>,
    options: opts(<>1 3 10</>, <>6 7 8</>, <>10 11 12</>, <>1 3 4</>),
    verify: "A, B",
    solution: (
      <>
        <p>Five comparisons means that only one item was copied at the end. So the two largest of all six must be in different lists.</p>
        <p><strong>A:</strong> 9 and 10, different. <strong>B:</strong> 8 and 9, different. <strong>C:</strong> 11 and 12 are together. <strong>D:</strong> 5 and 9
          are together.</p>
        <p><strong>Check:</strong> C copies all three of its items and takes only 3. D copies 5 and 9 and takes 4.</p>
      </>
    ),
  },
  {
    id: "ms-b1", band: 2,
    statement: <>Merge sort runs on 16 different numbers. What are the most and the fewest comparisons it can make?</>,
    answer: r`49,\ \ 32`, verify: "49, 32",
    solution: (
      <>
        <p>Use the values for 8 from the page, 17 and 12, and add one more join.</p>
        <MathBlock>{r`\text{most: } 17 + 17 + 15 = 49, \qquad \text{fewest: } 12 + 12 + 8 = 32.`}</MathBlock>
        <p><strong>Check:</strong> by levels, the fewest is 8 on each of 4 levels, which is 32. The most is 16 on each level minus one per join, and there are 15
          joins: <M>{r`64 - 15 = 49`}</M>.</p>
      </>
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
      <>
        <p>Every call on two or more items splits in two, and it ends in 10 single items. A tree with 10 leaves has 9 splits, so <M>{r`10 + 9 = 19`}</M> calls.</p>
        <p>For the copies, add up the sizes: 10, then 5 and 5, then 2, 3, 2, 3, then each 3 still has a 2 inside it. That&rsquo;s{" "}
          <M>{r`10 + 10 + 10 + 4 = 34`}</M>.</p>
        <p><strong>Check:</strong> <M>{r`10 \log_2 10 \approx 33.2`}</M>. The true count is just above it, as it should be when the splits aren&rsquo;t even.</p>
      </>
    ),
  },
  {
    id: "ms-b3", band: 2, many: true,
    statement: <>After exactly two passes of merge sort without recursion, a list reads 3 5 8 9 1 2 6 7. Which could have been the starting list?</>,
    options: opts(<>9 3 5 8 7 2 1 6</>, <>8 5 9 3 6 1 2 7</>, <>3 5 1 2 8 9 6 7</>, <>5 3 9 8 2 1 7 6</>),
    verify: "A, B, D",
    solution: (
      <>
        <p>Two passes sort each block of four on its own. So the first four must have been 3, 5, 8 and 9 in any order, and the last four 1, 2, 6 and 7. That holds for
          A, B and D. In C the 1 and 2 start in the first block, and nothing could have moved them out.</p>
        <p><strong>Check:</strong> C would read 1 2 3 5 6 7 8 9 after two passes. It&rsquo;d be sorted already.</p>
      </>
    ),
  },
  {
    id: "ms-b4", band: 2,
    statement: <>Five sorted files hold 12, 35, 5, 20 and 8 thousand rows. Joining two files copies every row of both. What&rsquo;s the fewest thousand rows copied in total
      to end up with a single file?</>,
    answer: r`163`, verify: "163",
    solution: (
      <>
        <p>Always join the two smallest that are left.</p>
        <MathBlock>{r`5 + 8 = 13, \quad 12 + 13 = 25, \quad 20 + 25 = 45, \quad 35 + 45 = 80.`}</MathBlock>
        <p>Total: <M>{r`13 + 25 + 45 + 80 = 163`}</M>.</p>
        <p><strong>Check:</strong> count by file. 5 and 8 are copied four times, 12 three times, 20 twice and 35 once:{" "}
          <M>{r`52 + 36 + 40 + 35 = 163`}</M>.</p>
      </>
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
      <>
        <p>Ask two things: what does one level cost, and how many levels are there?</p>
        <ul>
          <li><strong>A:</strong> <M>n</M> a level, <M>{r`\log_3 n`}</M> levels. Yes.</li>
          <li><strong>B:</strong> the size drops by 1 each time, so there are <M>n</M> levels: <M>{r`n^2`}</M>.</li>
          <li><strong>C:</strong> at most <M>n</M> a level, and the longest branch has <M>{r`\log_{4/3} n`}</M> levels. Yes.</li>
          <li><strong>D:</strong> the top join alone costs <M>{r`n^2`}</M>.</li>
        </ul>
        <p><strong>Check:</strong> B with the single item taken from the front is insertion sort in disguise.</p>
      </>
    ),
  },
  {
    id: "ms-c1", band: 3,
    statement: <>Merge sort runs on 1024, 1023, …, 2, 1, the list in exactly the wrong order. How many comparisons does it make?</>,
    hints: [<span key="1">Is this really its worst case? Look at the very last join: which two lists does it get?</span>, <span key="2">Everything in one half is smaller than everything in the other. So how many comparisons does that join take? The smaller joins look the same.</span>],
    answer: r`5120`, verify: "5120",
    technique: "ask who runs out first: when one side is entirely smaller, half of the items are copied for free",
    solution: (
      <>
        <p>In every join, all the items of one side are smaller than all of the other side. The smaller side runs out after exactly <em>half</em> as many comparisons as
          there are items. So each level costs <M>{r`1024/2 = 512`}</M>, and there are 10 levels.</p>
        <MathBlock>{r`512 \times 10 = 5120.`}</MathBlock>
        <p><strong>Check:</strong> that&rsquo;s the <em>fewest</em> possible, the same as for a sorted list. With 8 items it gives <M>{r`4 \times 3 = 12`}</M>, as in the
          table on the page.</p>
      </>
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
      <>
        <p>A and D fail at the last join: 7 and 8 are in the same half. B passes that one, but its left half joins 1 3 with 5 7, where the two largest are together.</p>
        <p>C passes everywhere. Last join: 7 on the left, 8 on the right. Left half: 5 and 7 in different pairs. Right half: 6 and 8 in different pairs.</p>
        <p><strong>Check:</strong> build it backwards. Deal a sorted list alternately to two halves, and do the same with each half. From 1 to 8 you get 1 3 5 7 and
          2 4 6 8, then 1 5 3 7 and 2 6 4 8.</p>
      </>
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
      <>
        <p>There are <M>{r`5! = 120`}</M> orders, and <M>{r`2^6 = 64 < 120 \le 128 = 2^7`}</M>. So at least 7.</p>
        <p>Merge sort: 1 for the pair, <M>{r`1 + 2 = 3`}</M> for the three, and 4 for the last join. That&rsquo;s 8.</p>
        <p><strong>Check:</strong> for 4 items both give 5: <M>{r`2^4 < 24 \le 2^5`}</M>, and <M>{r`1 + 1 + 3 = 5`}</M>. At 5 items merge sort is one above the limit. (A
          cleverer method does reach 7.)</p>
      </>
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
      <>
        <MathBlock>{r`1\,000\,000 + 20 - 1 = 1\,000\,019, \qquad 20 \times 20 = 400.`}</MathBlock>
        <p>A new number can go into any of 1,000,001 gaps, and <M>{r`2^{20} = 1\,048\,576`}</M> covers them all.</p>
        <p><strong>Check:</strong> with two equal halves it turns round. Half a million searches of 19 looks each would cost far more than one walk. Joining is the right
          tool for lists of similar size. (Either way, the items still have to be copied.)</p>
      </>
    ),
  },
];
