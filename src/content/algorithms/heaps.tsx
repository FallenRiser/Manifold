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
      <>
        <MathBlock>{r`\lfloor (11 - 1)/2 \rfloor = 5, \qquad 2 \times 11 + 1 = 23, \qquad 2 \times 11 + 2 = 24.`}</MathBlock>
        <p><strong>Check:</strong> go back down from the parent. The children of 5 are 11 and 12, and 11 is one of them.</p>
      </>
    ),
  },
  {
    id: "hp-a2", band: 1, many: true,
    statement: <>Which of these lists are min-heaps?</>,
    options: opts(<code>[1, 4, 2, 9, 5, 3, 8]</code>, <code>[2, 3, 6, 7, 4, 5, 9]</code>, <code>[1, 2, 3, 4, 5, 6, 7]</code>, <code>[3, 5, 4, 6, 5, 2, 8]</code>),
    verify: "A, C",
    solution: (
      <>
        <p>With 7 items only indices 0, 1 and 2 are parents, so there are three small families to check in each list.</p>
        <p><strong>A:</strong> 1 over 4 and 2, 4 over 9 and 5, 2 over 3 and 8. Fine. <strong>B:</strong> index 2 holds 6, and its left child at index 5 holds 5. Broken.{" "}
          <strong>C:</strong> fine. <strong>D:</strong> index 2 holds 4 and index 5 holds 2. Broken.</p>
        <p><strong>Check:</strong> C is sorted, and a sorted list is always a min-heap, because a child sits further right than its parent. A shows that a heap
          needn&rsquo;t be sorted.</p>
      </>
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
      <>
        <p>The next free place is the right child of 10. From there 3 swaps with 10, then with 6, then with 4, and it&rsquo;s at the top. Everything it passed has
          moved down one level, so 4 is now the left child of the root.</p>
        <p><strong>Check:</strong> the new place is three levels below the root, so three swaps is the most there could be. A new smallest number always goes all
          the way.</p>
      </>
    ),
  },
  {
    id: "hp-a4", band: 1,
    statement: <>A min-heap holds 100 numbers. How many of them have no children? And at most how many swaps can taking the smallest cause?</>,
    answer: r`50,\ \ 6`, verify: "50, 6",
    solution: (
      <>
        <p>Item number <M>i</M>, counting from 1, has a child when <M>{r`2i \le 100`}</M>. So items 1 to 50 have one, and the other 50 don&rsquo;t.</p>
        <p>After the smallest leaves there are 99 items. Since <M>{r`2^6 = 64 \le 99 < 128`}</M>, the tree has 6 levels below the root, and the item at the top can
          sink at most one level per swap.</p>
        <p><strong>Check:</strong> the levels hold 1, 2, 4, 8, 16, 32 and then the last 37 of the 100. The last level&rsquo;s 37, plus the 13 childless ones above it,
          make 50.</p>
      </>
    ),
  },
  {
    id: "hp-a5", band: 1, many: true,
    statement: <>A min-heap holds 20 different numbers in a list, counting from 0. What must be true?</>,
    options: opts(<>the smallest is at index 0</>, <>the largest is at index 19</>, <>the second smallest is at index 1 or 2</>, <>the number at index 1 is smaller than the one at index 2</>),
    verify: "A, C",
    solution: (
      <>
        <p>The top beats everything. The second smallest can only have the smallest above it, so it&rsquo;s one of the top&rsquo;s two children. The largest is
          somewhere among the items without children, and that&rsquo;s ten places, not one. Brothers and sisters are never compared, so D can go either way.</p>
        <p><strong>Check:</strong> <code>[1, 3, 2]</code> is a heap that breaks B and D at once.</p>
      </>
    ),
  },
  {
    id: "hp-b1", band: 2,
    statement: <>This list is a min-heap: <code>[1, 4, 2, 9, 5, 6, 3, 10]</code>. The smallest is taken out twice, in the usual way. What are the six numbers left, in
      list order?</>,
    answer: r`3,\ 4,\ 6,\ 9,\ 5,\ 10`, verify: "3, 4, 6, 9, 5, 10",
    solution: (
      <>
        <p><strong>First.</strong> 1 goes, and the last item, 10, takes its place. It swaps with 2 (smaller than 4), then with 3 (smaller than 6):{" "}
          <code>[2, 4, 3, 9, 5, 6, 10]</code>.</p>
        <p><strong>Second.</strong> 2 goes, and 10 takes its place again. It swaps with 3, then with 6, now its only child:{" "}
          <code>[3, 4, 6, 9, 5, 10]</code>.</p>
        <p><strong>Check:</strong> 1 and 2 are gone and 3 is on top. The families are 3 over 4 and 6, 4 over 9 and 5, 6 over 10. All fine.</p>
      </>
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
      <>
        <p>Say what the loop does before tracing it. It never keeps more than three numbers, and whenever there are four it throws away the smallest. So what stays is
          the three largest: 7, 8 and 9. The top of a min-heap is the smallest of those.</p>
        <p><strong>Check:</strong> so <code>h[0]</code> is the third largest of the whole list. Sorted: 1 2 3 4 6 <strong>7</strong> 8 9.</p>
      </>
    ),
  },
  {
    id: "hp-b3", band: 2, many: true,
    statement: <>A min-heap holds 100 different numbers in a list, counting from 0. Which of these are possible?</>,
    options: opts(<>the largest is at index 60</>, <>the largest is at index 40</>, <>the third smallest is at index 5</>, <>the third smallest is at index 8</>),
    verify: "A, C",
    solution: (
      <>
        <p>The largest can&rsquo;t have children. Index 60 would have children at 121 and 122, which don&rsquo;t exist, so A is possible. Index 40 has children at 81 and
          82, so B isn&rsquo;t.</p>
        <p>The third smallest can have at most two numbers above it on its path. Index 5 has two (indices 2 and 0). Index 8 has three (3, 1 and 0), so D would need three
          smaller numbers.</p>
        <p><strong>Check:</strong> for C, put the three smallest at indices 0, 2 and 5, in that order. Nothing below or beside them objects.</p>
      </>
    ),
  },
  {
    id: "hp-b4", band: 2, many: true,
    statement: <>A min-heap holds <M>n</M> numbers in a list. Which jobs take at most <M>{r`O(\log n)`}</M> time, even in the worst case?</>,
    options: opts(<>taking out the smallest</>, <>finding the largest</>, <>making the number at index <M>i</M> smaller and repairing the heap</>, <>finding out whether 17 is in it</>),
    verify: "A, C",
    solution: (
      <>
        <p><strong>A</strong> follows one path down. <strong>C</strong> follows one path up, the same repair as after adding. <strong>B</strong> has to look at every
          item without children, which is half of them. <strong>D</strong> has no direction to follow: 17 may be in either branch, at any depth below a smaller
          number.</p>
        <p><strong>Check:</strong> the jobs that are quick either look at the top or repair one path. Anything that <em>searches</em> is slow.</p>
      </>
    ),
  },
  {
    id: "hp-b5", band: 2,
    statement: <>Heapsort is run on <code>[4, 9, 2, 7, 6, 8]</code>. First the list is turned into a <strong>max</strong>-heap in place, by sifting down from the last
      parent to the first. Then the top is swapped with the last item, the heap shrinks by one, and the new top is sifted down. What does the whole list look like
      at that moment?</>,
    answer: r`8,\ 7,\ 2,\ 4,\ 6,\ 9`, verify: "8, 7, 2, 4, 6, 9",
    solution: (
      <>
        <p><strong>Build.</strong> Index 2: 2 swaps with 8. Index 1: 9 beats 7 and 6 and stays. Index 0: 4 swaps with 9, then with 7. Now{" "}
          <code>[9, 7, 8, 4, 6, 2]</code>.</p>
        <p><strong>One round.</strong> Swap the ends: <code>[2, 7, 8, 4, 6 | 9]</code>. Sift 2 down among the first five. It swaps with 8, and there it has no children
          left: <code>[8, 7, 2, 4, 6 | 9]</code>.</p>
        <p><strong>Check:</strong> the largest is in its final place at the end, and the next largest is waiting on top.</p>
      </>
    ),
  },
  {
    id: "hp-c1", band: 3,
    statement: <>The numbers 1 to 6 are arranged in a min-heap of six items. In how many different ways can that be done?</>,
    hints: [<span key="1">Don&rsquo;t list arrangements. What is forced, and what is left to choose?</span>, <span key="2">1 is on top. The shape puts three items on the left and two on the right. Choose which three, then arrange each side by itself.</span>],
    answer: r`20`, verify: "20",
    technique: "the top is forced, so split the rest between the two sides and multiply",
    solution: (
      <>
        <p>The number 1 has to be on top. The other five split into three for the left side and two for the right:{" "}
          <M>{r`\binom53 = 10`}</M> ways.</p>
        <p>On the left, the smallest of the three goes on top and the other two can sit either way round: 2 ways. On the right, the smaller goes on top: 1 way.</p>
        <MathBlock>{r`10 \times 2 \times 1 = 20.`}</MathBlock>
        <p><strong>Check:</strong> another count. Of all <M>{r`6! = 720`}</M> arrangements, the root must be the smallest of 6, the left parent the smallest of 3 and the
          right parent the smallest of 2. That&rsquo;s <M>{r`720 / (6 \times 3 \times 2) = 20`}</M>.</p>
      </>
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
      <>
        <p>Counting from 1, node <M>i</M> has something <M>j</M> levels below it exactly when <M>{r`2^j i \le 1000`}</M>. So{" "}
          <M>{r`\lfloor 1000/2^j \rfloor`}</M> nodes have height at least <M>j</M>. A node of height 3 is counted three times, once for each <M>j</M>, so adding the counts
          adds the heights:</p>
        <MathBlock>{r`\begin{gathered} 500 + 250 + 125 + 62 + 31 \\ {} + 15 + 7 + 3 + 1 = 994. \end{gathered}`}</MathBlock>
        <p>A list can be built where every item sinks all the way, so 994 is really reached.</p>
        <p><strong>Check:</strong> the halving sum stays below 1000, so it&rsquo;s fewer swaps than items. That&rsquo;s the linear time, in one number.</p>
      </>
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
      <>
        <p>Every round sends the largest of <code>low</code> over to <code>high</code>, so nothing in <code>low</code> is ever larger than anything in <code>high</code>.
          The last two lines keep <code>low</code> the same size, or one bigger. So the top of <code>low</code> is the <strong>middle</strong> of the numbers so far, and
          the lower of the two middles when there&rsquo;s an even number.</p>
        <p>Now sort each beginning of the list and take the middle: 5 · 2 5 · 2 5 8 · 1 2 5 8 · 1 2 5 8 9 · 1 2 5 7 8 9 · 1 2 3 5 7 8 9. The middles are 5, 2, 5, 2, 5,
          5, 5.</p>
        <p><strong>Check:</strong> after 7 numbers the middle is the fourth smallest: 1, 2, 3, <strong>5</strong>. Each round costs a few logarithms, where sorting again
          every time would cost far more.</p>
      </>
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
      <>
        <p>The largest has to be an item without children. Items 501 to 1000 are the ones without (counting from 1), so there are 500 candidates. Every
          comparison knocks out one, so 499 comparisons leave the winner.</p>
        <p>The second smallest is one of the top&rsquo;s two children: 1 comparison.</p>
        <p><strong>Check:</strong> 499 can&rsquo;t be improved. Any childless item that never lost a comparison might still be the largest. A plain list would need 999, so
          the heap saves you half and no more.</p>
      </>
    ),
  },
];
