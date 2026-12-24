import { M, MathBlock } from "@/components/Math";
import { TreeDraw } from "@/components/drawings";
import { opts } from "@/components/opts";
import type { Problem } from "@/components/Practice";

// Practice set for programming-and-algorithms/binary-trees. scripts/alg_cases/trees.py counts every answer
// by building the trees, and reads the drawn ones from the constants.
const r = String.raw;
const tA2 = `5(2(1,4(3)),9(7(,8),12))`;

export const TREE_PROBLEMS: Problem[] = [
  {
    id: "bt-a1", band: 1,
    statement: <>A binary tree has 40 nodes, and 12 of them are leaves. How many edges does it have? How many nodes have exactly one child?</>,
    answer: r`39,\ \ 17`, verify: "39, 17",
    solution: (
      <>
        <p>Every node but the root has one edge above it: 39. Twelve leaves mean <M>{r`12 - 1 = 11`}</M> nodes with two children. What&rsquo;s left has
          one: <M>{r`40 - 12 - 11 = 17`}</M>.</p>
        <p><strong>Check:</strong> count the edges from above. <M>{r`2 \times 11 + 1 \times 17 = 39`}</M>.</p>
      </>
    ),
  },
  {
    id: "bt-a2", band: 1,
    statement: <>What is the height of this tree (counted in edges)? How many leaves does it have? How many nodes with two children?
      <TreeDraw t={tA2} label="A binary tree with nine nodes" /></>,
    answer: r`3,\ \ 4,\ \ 3`, verify: "3, 4, 3",
    solution: (
      <>
        <p>The longest way down is 5, 2, 4, 3 (or 5, 9, 7, 8), three edges. The leaves are 1, 3, 8 and 12. The nodes with two children are 5, 2 and 9.</p>
        <p><strong>Check:</strong> four leaves, three two-child nodes. The difference is 1, as it has to be.</p>
      </>
    ),
  },
  {
    id: "bt-a3", band: 1, many: true,
    statement: <>A binary tree has height 5. Which of these could be its number of nodes?</>,
    options: opts(<>5</>, <>6</>, <>40</>, <>64</>),
    verify: "B, C",
    solution: (
      <>
        <p>Height 5 needs a path of 5 edges, so at least 6 nodes. With every row full there are <M>{r`1 + 2 + 4 + 8 + 16 + 32 = 63`}</M>. Everything from 6 to
          63 is possible.</p>
        <p><strong>Check:</strong> start from the bare line of 6 and add nodes one at a time until every row is full. You pass every number on the way.</p>
      </>
    ),
  },
  {
    id: "bt-a4", band: 1, many: true,
    statement: <>Every row of a binary tree of height <M>{r`h \ge 1`}</M> is completely filled. Which statements are true?</>,
    options: opts(
      <>It has <M>{r`2^{h+1} - 1`}</M> nodes.</>,
      <>It has more leaves than inner nodes.</>,
      <>It has <M>{r`2^{h-1}`}</M> leaves.</>,
      <>Taking away one leaf always leaves a tree of the same height.</>,
    ),
    verify: "A, B, D",
    solution: (
      <>
        <p>Row <M>k</M> holds <M>{r`2^k`}</M> nodes, so the last row holds <M>{r`2^h`}</M>, not <M>{r`2^{h-1}`}</M>. The rows above it hold{" "}
          <M>{r`2^h - 1`}</M> together, one fewer. The last row has at least two leaves, so losing one doesn&rsquo;t change the height.</p>
        <p><strong>Check:</strong> for <M>{r`h = 2`}</M>: 7 nodes, 4 leaves, 3 inner nodes.</p>
      </>
    ),
  },
  {
    id: "bt-a5", band: 1,
    statement: <>What is the least possible height of a binary tree with 100 nodes? And of a binary tree with 100 <em>leaves</em>?</>,
    answer: r`6,\ \ 7`, verify: "6, 7",
    solution: (
      <>
        <p>Height 5 holds at most 63 nodes and height 6 at most 127, so 100 nodes need height 6. Height 6 has at most 64 leaves and height 7 at most 128, so 100
          leaves need height 7.</p>
        <p><strong>Check:</strong> 100 leaves come with 99 two-child nodes, so at least 199 nodes. Height 6 can&rsquo;t hold them and height 7 holds 255.</p>
      </>
    ),
  },
  {
    id: "bt-b1", band: 2,
    statement: <>In a tree with 61 nodes, every node that isn&rsquo;t a leaf has exactly 4 children. How many nodes aren&rsquo;t leaves? How many are?</>,
    answer: r`15,\ \ 46`, verify: "15, 46",
    solution: (
      <>
        <p>Let <M>i</M> be the number of inner nodes. They have <M>{r`4i`}</M> children together, and every node except the root is somebody&rsquo;s child:</p>
        <MathBlock>{r`4i = 60 \;\Rightarrow\; i = 15, \qquad 61 - 15 = 46.`}</MathBlock>
        <p><strong>Check:</strong> build it up. Start with 1 leaf. Giving a leaf 4 children adds 4 nodes, and a net 3 leaves. After 15 rounds:{" "}
          <M>{r`1 + 45 = 46`}</M> leaves.</p>
      </>
    ),
  },
  {
    id: "bt-b2", band: 2,
    statement: <>Each node is written as a pair (left, right). What two numbers are printed?</>,
    code: `leaf = (None, None)
a = (leaf, None)
b = (a, leaf)
c = (b, a)

def f(t):
    return -1 if t is None else 1 + max(f(t[0]), f(t[1]))

def g(t):
    if t is None:
        return 0
    return g(t[0]) + g(t[1]) + (None not in t)

print(f(c), g(c))`,
    answer: r`3,\ \ 2`, verify: "3, 2",
    solution: (
      <>
        <p><code>f</code> is the height: an empty spot counts <M>{r`-1`}</M> so that a leaf comes out as 0. From the leaf up: 0, then 1 for{" "}
          <code>a</code>, 2 for <code>b</code>, 3 for <code>c</code>.</p>
        <p><code>g</code> adds 1 for every node with no empty side, so it counts the nodes with two children: <code>b</code> and <code>c</code>.</p>
        <p><strong>Check:</strong> <code>c</code> has 3 leaves: one inside each <code>a</code>, and the right side of <code>b</code>. And{" "}
          <M>{r`3 - 1 = 2`}</M>.</p>
      </>
    ),
  },
  {
    id: "bt-b3", band: 2, many: true,
    statement: <>In a binary tree every node has either two children or none. It has <M>n</M> nodes and height <M>{r`h \ge 2`}</M>. Which statements must be
      true?</>,
    options: opts(
      <><M>n</M> is odd.</>,
      <><M>{r`n \ge 2h + 1`}</M></>,
      <>It has <M>{r`2^h`}</M> leaves.</>,
      <>It has <M>{r`(n+1)/2`}</M> leaves.</>,
    ),
    verify: "A, B, D",
    solution: (
      <>
        <p>With <M>i</M> two-child nodes there are <M>{r`i + 1`}</M> leaves, so <M>{r`n = 2i + 1`}</M>: odd, and <M>{r`(n+1)/2`}</M> leaves. The path to the
          deepest leaf has <M>h</M> inner nodes on it, so <M>{r`i \ge h`}</M> and <M>{r`n \ge 2h + 1`}</M>.</p>
        <p><strong>C</strong> is only an upper limit. It&rsquo;s reached when every row is full.</p>
        <p><strong>Check:</strong> a line where every node also has a leaf on the other side: height 3, 7 nodes, 4 leaves instead of 8.</p>
      </>
    ),
  },
  {
    id: "bt-b4", band: 2,
    statement: <>How many different shapes can a binary tree with 5 nodes take? In how many of them does the root have exactly 2 nodes on its left
      side? (Left and right count as different.)</>,
    answer: r`42,\ \ 4`, verify: "42, 4",
    solution: (
      <>
        <p>One node is the root. The other 4 split into left and right, and each side can take any shape. With 1, 1, 2, 5, 14 shapes for 0 to 4 nodes:</p>
        <MathBlock>{r`1 \cdot 14 + 1 \cdot 5 + 2 \cdot 2 + 5 \cdot 1 + 14 \cdot 1 = 42.`}</MathBlock>
        <p>The middle term is the one with 2 on each side: 4.</p>
        <p><strong>Check:</strong> the terms read the same backwards, because swapping left and right everywhere gives another valid shape.</p>
      </>
    ),
  },
  {
    id: "bt-b5", band: 2,
    statement: <>A tree with 200 nodes has all its rows full except the last, which is filled from the left. What is its height? How many nodes are on the last
      row? How many leaves does it have?</>,
    answer: r`7,\ \ 73,\ \ 100`, verify: "7, 73, 100",
    solution: (
      <>
        <p>Seven full rows hold <M>{r`2^7 - 1 = 127`}</M>, so row 7 is the last, with <M>{r`200 - 127 = 73`}</M> nodes.</p>
        <p>Those 73 hang from 37 nodes of row 6. The other <M>{r`64 - 37 = 27`}</M> nodes of row 6 are leaves as well: <M>{r`73 + 27 = 100`}</M>.</p>
        <p><strong>Check:</strong> at most one node here can have a single child. An even <M>n</M> forces exactly one, and then{" "}
          <M>{r`200 = 1 + L + (L - 1)`}</M> gives <M>{r`L = 100`}</M>.</p>
      </>
    ),
  },
  {
    id: "bt-c1", band: 3,
    statement: <>A tool can merge up to 4 files into one in a single run. What is the least number of runs that turns 100 files into one? And 102 files?</>,
    hints: [<span key="1">You don&rsquo;t need to plan the merges. What does one run do to the number of files?</span>, <span key="2">It lowers it by at most 3. Drawn as a tree, the runs are the inner nodes and the files are the leaves.</span>],
    answer: r`33,\ \ 34`, verify: "33, 34",
    technique: "count what each step removes, not how the steps are arranged",
    solution: (
      <>
        <p>One run takes 4 files and gives back 1, so the count drops by at most 3. Going from 100 to 1 is a drop of 99: 33 runs. Going from 102 to 1 is a drop
          of 101: <M>{r`101/3 = 33.7`}</M>, so 34 runs, one of them with fewer files.</p>
        <p><strong>Check:</strong> as a tree, 33 inner nodes with 4 children each make <M>{r`132 + 1 = 133`}</M> nodes, and{" "}
          <M>{r`133 - 33 = 100`}</M> are leaves. The order of the merges never mattered.</p>
      </>
    ),
  },
  {
    id: "bt-c2", band: 3,
    statement: <>Every node of a binary tree has two children or none, and it has 8 leaves. Add up the depths of all the leaves. What is the smallest total
      possible? The largest?</>,
    hints: [<span key="1">Which shape spreads the leaves evenly, and which one pushes them as deep as it can?</span>, <span key="2">For the largest, take a line where every node also has a leaf hanging off it. The depths are 1, 2, 3, …</span>],
    answer: r`24,\ \ 35`, verify: "24, 35",
    technique: "growing a leaf at depth d into two adds d + 2 to the total, so grow the shallow ones or the deep ones",
    solution: (
      <>
        <p>Turning a leaf at depth <M>d</M> into a node with two leaves replaces <M>d</M> by <M>{r`2(d+1)`}</M>: the total grows by{" "}
          <M>{r`d + 2`}</M>. Always growing the shallowest leaf fills whole rows, and 8 leaves end at depth 3: <M>{r`8 \times 3 = 24`}</M>.</p>
        <p>Always growing the deepest gives leaves at depths 1, 2, 3, 4, 5, 6, 7 and 7: <M>{r`28 + 7 = 35`}</M>.</p>
        <p><strong>Check:</strong> growing from 1 leaf to 8 takes 7 steps. The deepest-first totals add <M>{r`2 + 3 + \cdots + 8 = 35`}</M>.</p>
      </>
    ),
  },
  {
    id: "bt-c3", band: 3, many: true,
    statement: <>Every node of a binary tree has two children or none. Which of these can be the complete list of its leaf depths?</>,
    options: opts(<>1, 2, 3, 3</>, <>2, 2, 2, 3, 3</>, <>2, 2, 3, 3, 3</>, <>1, 3, 3, 3, 3</>),
    hints: [<span key="1">Don&rsquo;t draw four trees. Pour one litre of water into the root and let every node split it equally. How much reaches a leaf at depth <M>d</M>?</span>, <span key="2"><M>{r`1/2^d`}</M>. And none is lost on the way.</span>],
    verify: "A, B, D",
    technique: "give the leaf at depth d a share of 1/2 to the power d; the shares must add to exactly 1",
    solution: (
      <>
        <p>Every split shares the water equally and nothing leaks, so the leaves&rsquo; shares add to 1.</p>
        <MathBlock>{r`\begin{aligned} \text{A:}&\ \tfrac12 + \tfrac14 + \tfrac18 + \tfrac18 = 1 \\ \text{B:}&\ \tfrac34 + \tfrac28 = 1 \\ \text{C:}&\ \tfrac24 + \tfrac38 = \tfrac78 \\ \text{D:}&\ \tfrac12 + \tfrac48 = 1 \end{aligned}`}</MathBlock>
        <p>C is an eighth short: some node would have only one child. The other three can be built by joining the two deepest leaves over and over.</p>
        <p><strong>Check:</strong> the deepest leaves always come in pairs, so an odd number of them is impossible. C has three at depth 3.</p>
      </>
    ),
  },
  {
    id: "bt-c4", band: 3,
    statement: <>A binary tree with 5 nodes can take 42 shapes. How many of them have height 4? How many have height 3?</>,
    hints: [<span key="1">Five nodes with height 4 leave no choice except one, repeated. What is it?</span>, <span key="2">Each step down is left or right. For height 3, count height 2 first (only 2 rows below the root) and subtract.</span>],
    answer: r`16,\ \ 20`, verify: "16, 20",
    technique: "count the two easy cases and subtract from the total",
    solution: (
      <>
        <p><strong>Height 4</strong> is a line of 5 nodes. Each of the 4 steps down goes left or right: <M>{r`2^4 = 16`}</M>.</p>
        <p><strong>Height 2</strong> is short enough to list. Both sides have height at most 1, so 3 nodes at most. The 4 nodes under the root split as 1 and 3
          (1 way), 2 and 2 (<M>{r`2 \times 2 = 4`}</M> ways) or 3 and 1 (1 way): 6 shapes.</p>
        <p>Height 1 holds only 3 nodes. So height 3 gets the rest: <M>{r`42 - 16 - 6 = 20`}</M>.</p>
        <p><strong>Check:</strong> directly, a height-3 shape has a side of height 2. That side has 3 nodes in a line (4 ways) with 1 node opposite, or 4 nodes of
          height 2 (<M>{r`14 - 8 = 6`}</M> ways) with none opposite: <M>{r`2 \times (4 + 6) = 20`}</M>.</p>
      </>
    ),
  },
];
