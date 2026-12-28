import { RowTable } from "@/components/dbDraw";
import { Solve } from "@/components/Solve";
import { M, MathBlock } from "@/components/Math";
import { opts } from "@/components/opts";
import type { Problem } from "@/components/Practice";
import { TreeDraw } from "@/components/drawings";

// Practice set for programming-and-algorithms/heaps. scripts/alg_cases/heaps.py runs the code in every
// `code` field and works the paper problems out by brute force or by simulating the heap.
const r = String.raw;
const tA3 = `4(6(10(15),8),5(11,7))`;

export const HEAP_PROBLEMS: Problem[] = [
  {
    id: "hp-a1", band: 1,
    statement: <>A heap is stored in a Python list, so counting starts at 0. An item sits at index 11. Give the index of its parent, then of its left child, then of
      its right child.</>,
    answer: r`5,\ \ 23,\ \ 24`, verify: "5, 23, 24",
    solution: (
      <Solve
        idea={<>A heap is a tree that’s stored row by row in a list. So family can be <strong>calculated</strong>: with counting from 0, the children of <M>{r`i`}</M> are at <M>{r`2i + 1`}</M> and <M>{r`2i + 2`}</M>, and the parent is at <M>{r`(i - 1)/2`}</M>, rounded down.</>}
        steps={[
          { do: <>For the parent, take away 1, halve, and round down.</>, math: r`\left\lfloor \frac{11 - 1}{2} \right\rfloor = 5` },
          { do: <>For the children, double the index and add 1, or 2.</>, math: r`2 \cdot 11 + 1 = 23, \qquad 2 \cdot 11 + 2 = 24` },
        ]}
        check={<>Go back down from the parent: the children of 5 are 11 and 12, and 11 is one of them. A left child always has an odd index.</>}
      />
    ),
  },
  {
    id: "hp-a2", band: 1, many: true,
    statement: <>Which of these lists are min-heaps?</>,
    options: opts(<code>[1, 4, 2, 9, 5, 3, 8]</code>, <code>[2, 3, 6, 7, 4, 5, 9]</code>, <code>[1, 2, 3, 4, 5, 6, 7]</code>, <code>[3, 5, 4, 6, 5, 2, 8]</code>),
    verify: "A, C",
    solution: (
      <Solve
        idea={<>In a <strong>min-heap</strong> every parent is at most as large as its children. Nothing else is asked: brothers may stand in any order. With 7 items only the indices 0, 1 and 2 are parents, so there are three small families to check.</>}
        choices={[
          <>1 over 4 and 2. 4 over 9 and 5. 2 over 3 and 8. All fine.</>,
          <>Index 2 holds 6, and its left child at index 5 holds 5. Broken.</>,
          <>The 1 stands above 2 and 3, the 2 above 4 and 5, and the 3 above 6 and 7. Every parent is smaller than its children, so it’s a heap.</>,
          <>Index 2 holds the 4, and its left child, at index 5, holds the 2. The child is smaller than its parent, so it’s no heap.</>,
        ]}
        right="A, C"
        check={<>C is sorted, and a sorted list is always a min-heap, because a child stands further to the right than its parent. A shows that a heap needn’t be sorted.</>}
      />
    ),
  },
  {
    id: "hp-a3", band: 1,
    statement: (
      <>
        <p>The number 3 is added to this min-heap. How many swaps follow? And which number is the left child of the root afterwards?</p>
        <TreeDraw t={tA3} label="A min-heap of eight numbers with 4 at the top" />
      </>
    ),
    answer: r`3,\ \ 4`, verify: "3, 4",
    solution: (
      <Solve
        idea={<>Adding to a heap: put the new number at the next free place at the bottom. Then let it <strong>rise</strong>: as long as it’s smaller than its parent, swap the two. Follow the 3.</>}
        steps={[
          { do: <>The next free place is the right child of 10. Its way up is 10, 6, 4.</> },
          { do: <>It’s smaller than all three, so it swaps with each.</>, math: r`3 \text{ swaps}` },
          { do: <>Each number it passed has moved down one level. So the 4 is now where the 6 was: the left child of the root.</>, math: r`4` },
        ]}
        check={<>The new place is three levels below the root, so 3 is the most there could be. A new smallest number always goes all the way to the top.</>}
      />
    ),
  },
  {
    id: "hp-a4", band: 1,
    statement: <>A min-heap holds 100 numbers. How many of them have no children? And at most how many swaps can taking the smallest cause?</>,
    answer: r`50,\ \ 6`, verify: "50, 6",
    solution: (
      <Solve
        idea={<>Number the items from 1. Then item <M>{r`i`}</M> has a child exactly if <M>{r`2i`}</M> exists. So the last half has no children. When the smallest is taken, the last item goes to the top and <strong>sinks</strong>, at most one level for each swap.</>}
        steps={[
          { do: <>Items with <M>{r`2i \le 100`}</M> are 1 to 50. The other</>, math: r`100 - 50 = 50 \text{ have no children}` },
          { do: <>After taking one there are 99 items. How many levels below the root?</>, math: r`2^6 = 64 \le 99 < 128 = 2^7 \quad\Rightarrow\quad 6` },
        ]}
        check={<>The levels hold 1, 2, 4, 8, 16, 32 and then the last 37 of the 100. The 37 at the bottom have no children, and 13 of the level above have none either. <M>{r`37 + 13 = 50`}</M>.</>}
      />
    ),
  },
  {
    id: "hp-a5", band: 1, many: true,
    statement: <>A min-heap holds 20 different numbers in a list, counting from 0. What must be true?</>,
    options: opts(<>the smallest is at index 0</>, <>the largest is at index 19</>, <>the second smallest is at index 1 or 2</>, <>the number at index 1 is smaller than the one at index 2</>),
    verify: "A, C",
    solution: (
      <Solve
        idea={<>The heap rule only speaks about <strong>parents and children</strong>. So ask: what must stand above a number? Everything above it must be smaller. Numbers in different branches are never compared.</>}
        choices={[
          <>Each parent is smaller than its children. Go up from any item, and the numbers only get smaller. So the smallest of all stands at the top, index 0.</>,
          <>The largest is somewhere among the items without children. That’s ten places, not one.</>,
          <>Only the smallest can stand above the second smallest. So it’s a child of the top.</>,
          <>The items at index 1 and 2 are the two children of the root. A heap only compares a parent with its children, never two children with each other. So either of them may be the smaller.</>,
        ]}
        right="A, C"
        check={<><code>[1, 3, 2]</code> is a heap, and it breaks B and D at once: the largest isn’t at the end, and index 1 holds more than index 2.</>}
      />
    ),
  },
  {
    id: "hp-b1", band: 2,
    statement: <>This list is a min-heap: <code>[1, 4, 2, 9, 5, 6, 3, 10]</code>. The smallest is taken out twice, in the usual way. What are the six numbers left, in
      list order?</>,
    answer: r`3,\ 4,\ 6,\ 9,\ 5,\ 10`, verify: "3, 4, 6, 9, 5, 10",
    solution: (
      <Solve
        idea={<>Taking the smallest: remove the top, put the <strong>last</strong> item there, and let it sink. At each step it swaps with the <strong>smaller</strong> of its children, as long as that one is smaller than itself. Do it twice.</>}
        steps={[
          { do: <>First: 1 goes, 10 comes to the top. It swaps with 2 (smaller than 4), then with 3 (smaller than 6).</>, math: r`2, \ 4, \ 3, \ 9, \ 5, \ 6, \ 10` },
          { do: <>Second: 2 goes, 10 comes to the top. It swaps with 3 (smaller than 4), then with 6, now its only child.</>, math: r`3, \ 4, \ 6, \ 9, \ 5, \ 10` },
        ]}
        check={<>1 and 2 are gone, and 3 is on top. The families: 3 over 4 and 6, 4 over 9 and 5, 6 over 10. All fine. Why the smaller child? Otherwise the larger one would stand above its brother.</>}
      />
    ),
  },
  {
    id: "hp-b2", band: 2,
    statement: <>What are the two numbers printed?</>,
    code: `import heapq

h = []
for x in [7, 2, 9, 4, 1, 8, 6, 3]:
    heapq.heappush(h, x)
    if len(h) > 3:
        heapq.heappop(h)
print(h[0], len(h))`,
    answer: r`7,\ \ 3`, verify: "7, 3",
    solution: (
      <Solve
        idea={<>Before tracing, say what the loop <strong>does</strong>: it adds a number, and as soon as there are four, it throws the smallest away. So what’s left at the end are the three <strong>largest</strong> of all. The top of a min-heap is the smallest of those.</>}
        steps={[
          { do: <>Sorted: 1 2 3 4 6 7 8 9. The three largest are 7, 8 and 9.</>, math: r`h[0] = 7, \qquad \text{length } 3` },
        ]}
        check={<>Trace a bit: after 7, 2, 9 the heap is full. 4 comes, 2 goes. 1 comes, 1 goes. 8 comes, 4 goes. 6 comes, 6 goes. 3 comes, 3 goes. Left: 7, 9, 8. So <code>h[0]</code> is the third largest of the list.</>}
      />
    ),
  },
  {
    id: "hp-b3", band: 2, many: true,
    statement: <>A min-heap holds 100 different numbers in a list, counting from 0. Which of these are possible?</>,
    options: opts(<>the largest is at index 60</>, <>the largest is at index 40</>, <>the third smallest is at index 5</>, <>the third smallest is at index 8</>),
    verify: "A, C",
    solution: (
      <Solve
        idea={<>For the largest: it can’t have children, because they’d have to be larger. For the third smallest: everything above it is smaller, and there are only <strong>two</strong> smaller numbers. So count how many stand above it.</>}
        choices={[
          <>Its children would be at 121 and 122. They don’t exist. Possible.</>,
          <>The children of index 40 would be at 81 and 82, and those places exist. They’d have to be larger than the largest number. That’s impossible.</>,
          <>Above it are the indices 2 and 0. Two numbers. Possible.</>,
          <>Above it are 3, 1 and 0. Three smaller numbers would be needed.</>,
        ]}
        right="A, C"
        check={<>For C put the three smallest at the indices 0, 2 and 5, in this order. Nothing beside or below them objects.</>}
      />
    ),
  },
  {
    id: "hp-b4", band: 2, many: true,
    statement: <>A min-heap holds <M>n</M> numbers in a list. Which jobs take at most <M>{r`O(\log n)`}</M> time, even in the worst case?</>,
    options: opts(<>taking out the smallest</>, <>finding the largest</>, <>making the number at index <M>i</M> smaller and repairing the heap</>, <>finding out whether 17 is in it</>),
    verify: "A, C",
    solution: (
      <Solve
        idea={<>A heap has about <M>{r`\log_2 n`}</M> levels. So everything that follows <strong>one path</strong> up or down is quick. Everything that has to <strong>search</strong> is slow, because the heap gives no direction.</>}
        choices={[
          <>The last item goes to the top and sinks to its place. It only moves along one path from top to bottom, and that path has about <M>{r`\log_2 n`}</M> steps.</>,
          <>The largest may be any of the items without children, half of the heap.</>,
          <>A smaller number may be too small for its place, so it rises. It moves along one path up, and that’s at most about <M>{r`\log_2 n`}</M> steps.</>,
          <>17 may be in either branch, at any depth below a smaller number.</>,
        ]}
        right="A, C"
        check={<>Compare with a search tree: there “smaller left, larger right” gives a direction, so D is quick. A heap knows only “above and below”. In return it’s simpler and never gets out of balance.</>}
      />
    ),
  },
  {
    id: "hp-b5", band: 2,
    statement: <>Heapsort is run on <code>[4, 9, 2, 7, 6, 8]</code>. First the list is turned into a <strong>max</strong>-heap in place, by sifting down from the last
      parent to the first. Then the top is swapped with the last item, the heap shrinks by one, and the new top is sifted down. What does the whole list look like
      at that moment?</>,
    answer: r`8,\ 7,\ 2,\ 4,\ 6,\ 9`, verify: "8, 7, 2, 4, 6, 9",
    solution: (
      <Solve
        idea={<>Two phases. First <strong>build</strong> a max-heap: go from the last parent to the first and let each item sink. Then <strong>take out</strong>: swap the top with the last item, shrink the heap by one, and let the new top sink. In a max-heap the item swaps with its <strong>larger</strong> child.</>}
        steps={[
          { do: <>Build. The last parent is at index 2.</>, why: <><RowTable cols="index does list" rows="2 2_swaps_with_8 4,9,8,7,6,2 | 1 9_stays_above_7_and_6 4,9,8,7,6,2 | 0 4_swaps_with_9,_then_with_7 9,7,8,4,6,2" /></> },
          { do: <>Swap the ends: 9 goes to the last place and is finished.</>, math: r`2, \ 7, \ 8, \ 4, \ 6, \ 9` },
          { do: <>Let 2 sink among the first five. It swaps with 8. There it has no children left.</>, math: r`8, \ 7, \ 2, \ 4, \ 6, \ 9` },
        ]}
        check={<>The largest stands at the end, in its final place. And the next largest, 8, is waiting on top. Repeat that, and the list fills up sorted from the right.</>}
      />
    ),
  },
  {
    id: "hp-c1", band: 3,
    statement: <>The numbers 1 to 6 are arranged in a min-heap of six items. In how many different ways can that be done?</>,
    hints: [<span key="1">Don&rsquo;t list arrangements. What is forced, and what is left to choose?</span>, <span key="2">1 is on top. The shape puts three items on the left and two on the right. Choose which three, then arrange each side by itself.</span>],
    answer: r`20`, verify: "20",
    technique: "the top is forced, so split the rest between the two sides and multiply",
    solution: (
      <Solve
        idea={<>The smallest has to be on top. The other five are shared out: a heap of six has 3 places on the left and 2 on the right. The two sides don’t influence each other. So count choices and multiply.</>}
        steps={[
          { do: <>Which three go to the left?</>, math: r`\binom53 = 10` },
          { do: <>On the left the smallest of the three is on top, and the other two can sit either way.</>, math: r`2` },
          { do: <>On the right the smaller one is on top.</>, math: r`1` },
          { do: <>The choices don’t depend on each other, so multiply.</>, math: r`10 \cdot 2 \cdot 1 = 20` },
        ]}
        check={<>Another way: of all <M>{r`6! = 720`}</M> arrangements, the root must be the smallest of 6, the left parent the smallest of 3, the right one the smallest of 2. So <M>{r`\frac{720}{6 \cdot 3 \cdot 2} = 20`}</M>.</>}
      />
    ),
  },
  {
    id: "hp-c2", band: 3,
    statement: <>A list of 1,000 numbers is turned into a heap by sifting down from the last parent to the first. What is the largest number of swaps this can ever
      take?</>,
    hints: [<span key="1">An item can sink no further than the bottom below it. So you need all the heights added up, but not one node at a time.</span>, <span key="2">Count how many nodes have height at least 1, then at least 2, then at least 3, and add those counts.</span>],
    answer: r`994`, verify: "994",
    technique: "to add up heights, count the nodes that reach each height",
    solution: (
      <Solve
        idea={<>When an item sinks, it makes at most as many swaps as there are levels <strong>below</strong> it: its height. So add up all heights. A trick: count how many nodes have height at least 1, at least 2, at least 3, and so on.</>}
        steps={[
          { do: <>Counting from 1, node <M>{r`i`}</M> has something <M>{r`j`}</M> levels below it exactly if <M>{r`2^j \cdot i \le 1000`}</M>. So that’s <M>{r`\lfloor 1000/2^j \rfloor`}</M> nodes.</>, math: r`500 + 250 + 125 + 62 + 31 + 15 + 7 + 3 + 1 = 994`, why: <>A node of height 3 is counted three times, for <M>{r`j = 1, 2, 3`}</M>. So adding the counts adds the heights.</> },
        ]}
        check={<>There’s a list in which every item sinks all the way, so 994 is really reached. And it’s fewer swaps than items: building a heap is <strong>linear</strong>. Adding the 1,000 numbers one by one could take several thousand swaps.</>}
      />
    ),
  },
  {
    id: "hp-c3", band: 3,
    statement: <>What seven numbers are printed, in order?</>,
    code: `import heapq

low, high = [], []            # low holds negatives, so its top is its largest
for x in [5, 2, 8, 1, 9, 7, 3]:
    heapq.heappush(low, -x)
    heapq.heappush(high, -heapq.heappop(low))
    if len(high) > len(low):
        heapq.heappush(low, -heapq.heappop(high))
    print(-low[0], end=" ")`,
    hints: [<span key="1">Don&rsquo;t follow the heaps. After each round, what do you know about everything in <code>low</code> compared with everything in <code>high</code>? And about their sizes?</span>, <span key="2">The numbers so far are cut into a smaller half and a larger half. Which number is the largest of the smaller half?</span>],
    answer: r`5,\ 2,\ 5,\ 2,\ 5,\ 5,\ 5`, verify: "5, 2, 5, 2, 5, 5, 5",
    technique: "find what stays true after every round, and read the answer off that",
    solution: (
      <Solve
        idea={<>Two heaps. <code>low</code> holds the smaller half (as negatives, so its top is the largest), <code>high</code> the larger half. Every number goes through <code>low</code>, and its largest is passed on to <code>high</code>. The last two lines keep <code>low</code> equal or one larger. So the top of <code>low</code> is the <strong>middle</strong> of the numbers so far.</>}
        steps={[
          { do: <>So sort each beginning of the list and take the middle (the lower one if there are two).</>, why: <><RowTable cols="numbers sorted middle" rows="1 5 5 | 2 2,_5 2 | 3 2,_5,_8 5 | 4 1,_2,_5,_8 2 | 5 1,_2,_5,_8,_9 5 | 6 1,_2,_5,_7,_8,_9 5 | 7 1,_2,_3,_5,_7,_8,_9 5" /><MathBlock tight>{r`5 \ 2 \ 5 \ 2 \ 5 \ 5 \ 5`}</MathBlock></> },
        ]}
        check={<>After 7 numbers the middle is the fourth smallest: 1, 2, 3, 5. Each round costs only a few logarithms. Sorting again every time would cost far more.</>}
      />
    ),
  },
  {
    id: "hp-c4", band: 3,
    statement: <>A min-heap holds 1,000 different numbers. You want its <strong>largest</strong>, comparing two numbers at a time. How many comparisons are enough, if you
      waste none? And how many for its <strong>second smallest</strong>?</>,
    hints: [<span key="1">The heap has already done some comparing for you. Which places could the number you want be in?</span>, <span key="2">The largest has no children. The second smallest has only the top above it. Choosing the best of <M>m</M> candidates takes <M>{r`m - 1`}</M> comparisons.</span>],
    answer: r`499,\ \ 1`, verify: "499, 1",
    technique: "use the order to shrink the list of candidates before comparing anything",
    solution: (
      <Solve
        idea={<>The largest has no children. So only the items without children are candidates. Each comparison knocks out <strong>one</strong> candidate. The second smallest is a child of the top.</>}
        steps={[
          { do: <>Items 501 to 1000 (counting from 1) have no children: 500 candidates. All but one must lose.</>, math: r`500 - 1 = 499` },
          { do: <>The second smallest is one of the top’s two children.</>, math: r`1` },
        ]}
        check={<>Can the first be done with less? No: a childless item that never lost a comparison might still be the largest. In a plain list you’d need 999. So the heap saves you half, and no more.</>}
      />
    ),
  },
];
