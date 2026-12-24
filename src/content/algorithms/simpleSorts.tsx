import { M, MathBlock } from "@/components/Math";
import { opts } from "@/components/opts";
import type { Problem } from "@/components/Practice";

// Practice set for programming-and-algorithms/simple-sorts. scripts/alg_cases/slow.py runs the three
// sorts and the shown code, and lists every order of a short list for the "which are true" questions.
const r = String.raw;

export const SORT_PROBLEMS: Problem[] = [
  {
    id: "so-a1", band: 1,
    statement: <>Selection sort runs on 8 3 6 1 9 4. What is the list after three passes? Give the six numbers in order.</>,
    answer: r`1,\ 3,\ 4,\ 8,\ 9,\ 6`, verify: "1, 3, 4, 8, 9, 6",
    solution: (
      <>
        <p>Pass 1 swaps 1 with 8: 1 3 6 8 9 4. Pass 2 finds 3 already in its place. Pass 3 swaps 4 with 6: 1 3 4 8 9 6.</p>
        <p><strong>Check:</strong> the first three places hold the three smallest, and 6 sits where 4 was. Selection swaps, it doesn&rsquo;t slide.</p>
      </>
    ),
  },
  {
    id: "so-a2", band: 1, many: true,
    statement: <>Bubble sort has just finished its second full pass over eight different numbers. Which are certain?</>,
    options: opts(<>the two largest are in the last two places</>, <>the two smallest are in the first two places</>, <>the first three are in order</>, <>the last two places won&rsquo;t change again</>),
    verify: "A, D",
    solution: (
      <>
        <p>Each pass carries the largest of what&rsquo;s left to the end. After two, the two largest are home, in order, and nothing later can move them. Nothing
          is promised about the front.</p>
        <p><strong>Check:</strong> try a reversed list. 8 7 6 5 4 3 2 1 becomes 6 5 4 3 2 1 7 8, and the front is as wrong as it could be.</p>
      </>
    ),
  },
  {
    id: "so-a3", band: 1,
    statement: <>Selection sort runs on 12 different numbers in some order. How many comparisons does it make? At most how many swaps?</>,
    answer: r`66,\ \ 11`, verify: "66, 11",
    solution: (
      <>
        <MathBlock>{r`11 + 10 + \cdots + 1 = \frac{12 \times 11}2 = 66.`}</MathBlock>
        <p>There are 11 passes with at most one swap each, so at most 11 swaps.</p>
        <p><strong>Check:</strong> 66 is also the number of pairs, <M>{r`\binom{12}2`}</M>. And after 11 items are home the twelfth has only one place left, so
          no twelfth pass is needed.</p>
      </>
    ),
  },
  {
    id: "so-a4", band: 1, many: true,
    statement: <>Which are true for lists of ten different numbers?</>,
    options: opts(
      <>selection sort makes the same number of comparisons on all of them</>,
      <>insertion sort makes its fewest comparisons when the list is already sorted</>,
      <>bubble sort <em>without</em> an early stop makes fewer comparisons on a sorted list than on a reversed one</>,
      <>after three passes of insertion sort, the first four places are final</>),
    verify: "A, B",
    solution: (
      <>
        <p><strong>A:</strong> it always looks at everything that&rsquo;s left. <strong>B:</strong> each item is stopped at once, 9 comparisons in all.{" "}
          <strong>C:</strong> without the early stop the loops run in full, 45 either way. Only the swaps differ. <strong>D:</strong> the first four are in order
          so far, but a smaller item may still arrive.</p>
        <p><strong>Check:</strong> for D, put the smallest number last. Then the first place changes in the very last pass.</p>
      </>
    ),
  },
  {
    id: "so-a5", band: 1,
    statement: <>How many swaps does bubble sort make on 4 1 3 5 2?</>,
    answer: r`5`, verify: "5",
    solution: (
      <>
        <p>Count the smaller items that come later: 4 has three (1, 3, 2), 1 has none, 3 has one, 5 has one. That&rsquo;s <M>{r`3 + 0 + 1 + 1 = 5`}</M>{" "}
          inverted pairs, and one swap each.</p>
        <p><strong>Check:</strong> run it. 4 1 3 5 2 becomes 1 3 4 2 5 after 3 swaps, then 1 3 2 4 5, then 1 2 3 4 5. That&rsquo;s 5.</p>
      </>
    ),
  },
  {
    id: "so-b1", band: 2,
    statement: <>What five numbers are printed, in order?</>,
    code: `def insertion(v):
    shifts = 0
    for i in range(1, len(v)):
        x, j = v[i], i - 1
        while j >= 0 and v[j] > x:
            v[j + 1] = v[j]
            shifts += 1
            j -= 1
        v[j + 1] = x
        if i == 3:
            print(*v[:4])
    return shifts

print(insertion([5, 9, 2, 7, 1, 6]))`,
    answer: r`2,\ 5,\ 7,\ 9,\ \ 9`, verify: "2, 5, 7, 9, 9",
    solution: (
      <>
        <p>After the pass with <code>i == 3</code> the first four items are in order: 2 5 7 9. This version moves bigger items one place right instead of
          swapping, but each move still fixes one inverted pair. So the total is the number of inverted pairs.</p>
        <MathBlock>{r`\underbrace{2}_{5} + \underbrace{4}_{9} + \underbrace{1}_{2} + \underbrace{2}_{7} + \underbrace{0}_{1} = 9.`}</MathBlock>
        <p><strong>Check:</strong> by arrival instead: 9 moves nothing, 2 moves two, 7 moves one, 1 moves four, 6 moves two. Again 9.</p>
      </>
    ),
  },
  {
    id: "so-b2", band: 2, many: true,
    statement: <>A list started as 3 6 2 8 5 1. Partway through a sort, at the end of a pass, it reads 2 3 6 8 5 1. Which could be true?</>,
    options: opts(<>selection sort, one pass done</>, <>bubble sort, one pass done</>, <>insertion sort, two passes done</>, <>insertion sort, three passes done</>),
    verify: "C, D",
    solution: (
      <>
        <p>One selection pass must put 1 first. One bubble pass must put 8 last. Neither has happened.</p>
        <p>Two insertion passes sort the first three: 2 3 6, with 8 5 1 untouched. The third pass looks at 8, finds it already bigger than 6 and leaves it. The list
          is the same after both.</p>
        <p><strong>Check:</strong> the last two items, 5 and 1, are where they started. That alone points to insertion sort.</p>
      </>
    ),
  },
  {
    id: "so-b3", band: 2,
    statement: <>Each list has 30 different numbers. How many comparisons does insertion sort make on a sorted one, insertion sort on a reversed one, and selection sort on
      a sorted one?</>,
    answer: r`29,\ \ 435,\ \ 435`, verify: "29, 435, 435",
    solution: (
      <>
        <p>Sorted: 29 items each look left once and stay. Reversed: item number <M>k</M> passes all <M>{r`k - 1`}</M> before it, so{" "}
          <M>{r`1 + 2 + \cdots + 29 = 435`}</M>. Selection doesn&rsquo;t react to the list, so it&rsquo;s 435 again.</p>
        <p><strong>Check:</strong> <M>{r`30 \times 29 / 2 = 435`}</M>. In the reversed case nobody is stopped by a smaller item, so there are no extra comparisons on
          top.</p>
      </>
    ),
  },
  {
    id: "so-b4", band: 2, many: true,
    statement: <>Selection sort, swapping as on this page, sorts by the number only. When it has a choice of equal items it takes the first. For which lists do 2a and 2b end
      up in the order they came in?</>,
    options: opts(<>3, 2a, 2b, 1</>, <>2a, 3, 2b, 1</>, <>2a, 1, 2b, 3</>, <>2a, 2b, 4, 1</>),
    verify: "A, C",
    solution: (
      <>
        <p>The danger is a swap that throws 2a past 2b. In B and D the 1 sits last, so pass 1 sends 2a to the end, behind 2b.</p>
        <p>In A the item thrown to the end is 3, which belongs there. In C, 2a moves one step and lands in front of 2b.</p>
        <p><strong>Check:</strong> B goes 1 3 2b 2a, then 1 2b 3 2a, then 1 2b 2a 3. &ldquo;Not stable&rdquo; means ties <em>can</em> change places, not that they
          always do.</p>
      </>
    ),
  },
  {
    id: "so-b5", band: 2,
    statement: <>A log holds 100 entries in order. Five new entries are added at the end, in any order and with any values. At most how many comparisons does insertion sort
      need to put all 105 in order? How many does selection sort need?</>,
    answer: r`609,\ \ 5460`, verify: "609, 5460",
    solution: (
      <>
        <p>The first 100 cost one comparison each after the first: 99. A new entry can be compared with everything before it, at worst 100, 101, 102, 103 and 104
          times.</p>
        <MathBlock>{r`99 + (100 + 101 + 102 + 103 + 104) = 99 + 510 = 609, \qquad \frac{105 \times 104}2 = 5460.`}</MathBlock>
        <p><strong>Check:</strong> to reach the worst, make each new entry smaller than everything before it. Nine times cheaper even then, because the hundred
          sorted ones cost almost nothing.</p>
      </>
    ),
  },
  {
    id: "so-c1", band: 3,
    statement: <>The list is 51, 52, …, 100, 1, 2, …, 50. How many swaps does selection sort make, and how many does bubble sort make?</>,
    hints: [<span key="1">Don&rsquo;t follow the passes. For selection, look at what the first swap does to both of the items it moves.</span>, <span key="2">Selection sends 1 and 51 home together. For bubble, count inverted pairs between the two blocks.</span>],
    answer: r`50,\ \ 2500`, verify: "50, 2500",
    technique: "a long jump can put two items home at once; a neighbour swap fixes only one pair",
    solution: (
      <>
        <p>The first selection swap exchanges 51 and 1, and both land exactly where they belong. The same goes for 52 and 2, and so on. After 50 swaps everything is
          home, and the remaining passes swap nothing.</p>
        <p>For bubble, every item of the first block is bigger than every item of the second: <M>{r`50 \times 50 = 2500`}</M> inverted pairs. Inside a block there are
          none.</p>
        <p><strong>Check:</strong> try it small. 3 4 1 2 takes 2 selection swaps and 4 bubble swaps.</p>
      </>
    ),
  },
  {
    id: "so-c2", band: 3,
    statement: <>Bubble sort with an early stop runs on 3 7 4 1 8 2 6 5. How many passes does it make, counting the last one that swaps nothing?</>,
    hints: [<span key="1">Watch one item that has to go left. How far can a single pass move it?</span>, <span key="2">For each item, count the bigger ones standing before it. What does a pass do to that count?</span>],
    answer: r`5`, verify: "5",
    technique: "follow the number that falls by exactly one each pass",
    solution: (
      <>
        <p>In one pass exactly one bigger item is carried over each item that has any before it. So the count &ldquo;bigger items before me&rdquo; drops by exactly 1
          each pass, until it&rsquo;s 0.</p>
        <MathBlock>{r`\begin{array}{c|cccccccc} \text{item} & 3 & 7 & 4 & 1 & 8 & 2 & 6 & 5 \\ \hline \text{bigger before} & 0 & 0 & 1 & 3 & 0 & 4 & 2 & 3 \end{array}`}</MathBlock>
        <p>The largest count is 4, so the list is sorted after 4 passes. A fifth finds nothing to swap and stops.</p>
        <p><strong>Check:</strong> the 2 stands sixth and belongs second, four steps left, one step a pass. Four passes at least.</p>
      </>
    ),
  },
  {
    id: "so-c3", band: 3,
    statement: <>The numbers 1 to 5 are written in some order. For how many of the 120 orders does a <em>single</em> pass of bubble sort leave the list completely
      sorted?</>,
    hints: [<span key="1">What must be true of each item for one pass to be enough? Think about the bigger items before it.</span>, <span key="2">At most one bigger item before each. Now build the order by placing 5, then 4, then 3, and count the choices.</span>],
    answer: r`16`, verify: "16",
    technique: "turn “sorted after one pass” into a condition on each item, then count by placing the largest first",
    solution: (
      <>
        <p>A pass takes one bigger item off each item&rsquo;s count. So one pass is enough exactly when nobody has more than one bigger item before it.</p>
        <p>Write down 5. Place 4: before or after it, 2 ways. Place 3 among the two bigger ones: it may have none or one of them before it, so 2 ways. The same for 2
          and for 1.</p>
        <MathBlock>{r`2 \times 2 \times 2 \times 2 = 16.`}</MathBlock>
        <p><strong>Check:</strong> for the numbers 1 to 3 the rule gives 4: 123, 132, 213 and 312. The other two, 231 and 321, have both bigger items before the 1.</p>
      </>
    ),
  },
  {
    id: "so-c4", band: 3,
    statement: <>Insertion sort makes 300 swaps on a list of 40 different numbers. How many does it make on the same list read backwards?</>,
    hints: [<span key="1">You don&rsquo;t know the list and don&rsquo;t need it. What happens to one pair when the list is reversed?</span>, <span key="2">Every pair is inverted in exactly one of the two lists.</span>],
    answer: r`480`, verify: "480",
    technique: "a list and its reverse share the pairs out between them",
    solution: (
      <>
        <p>Swaps are inverted pairs. Reversing the list turns every inverted pair into a right one and the other way round. So the two counts add up to all the
          pairs:</p>
        <MathBlock>{r`\binom{40}2 - 300 = 780 - 300 = 480.`}</MathBlock>
        <p><strong>Check:</strong> a sorted list has 0 and its reverse has all 780. The two always share the same total.</p>
      </>
    ),
  },
];
