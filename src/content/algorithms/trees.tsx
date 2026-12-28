import { RowTable } from "@/components/dbDraw";
import { Solve } from "@/components/Solve";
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
      <Solve
        idea={<>Two facts. Every node except the root hangs on <strong>one</strong> edge. And there’s always one leaf more than there are nodes with <strong>two</strong> children. What’s left has one child.</>}
        steps={[
          { do: <>Every node except the root hangs on exactly one edge.</>, math: r`40 - 1 = 39` },
          { do: <>In every binary tree there’s one node with two children fewer than leaves.</>, math: r`12 - 1 = 11` },
          { do: <>The rest have exactly one child.</>, math: r`40 - 12 - 11 = 17` },
        ]}
        check={<>Count the edges from above: each node has as many as it has children. <M>{r`2 \cdot 11 + 1 \cdot 17 = 39`}</M>. It fits.</>}
      />
    ),
  },
  {
    id: "bt-a2", band: 1,
    statement: <>What is the height of this tree (counted in edges)? How many leaves does it have? How many nodes with two children?
      <TreeDraw t={tA2} label="A binary tree with nine nodes" /></>,
    answer: r`3,\ \ 4,\ \ 3`, verify: "3, 4, 3",
    solution: (
      <Solve
        idea={<>The <strong>height</strong> is the number of edges on the longest way down. A <strong>leaf</strong> has no children. Go through the nodes and count for each how many children it has.</>}
        steps={[
          { do: <>For each node, count the children.</>, why: <><RowTable cols="node 5 2 9 1 4 7 12 3 8" rows="children 2 2 2 0 1 1 0 0 0" /></> },
          { do: <>The longest way: 5, 2, 4, 3 (or 5, 9, 7, 8).</>, math: r`3` },
          { do: <>The nodes without children are the leaves. They’re 1, 12, 3 and 8.</>, math: r`4` },
          { do: <>With two children: 5, 2 and 9.</>, math: r`3` },
        ]}
        check={<>There must be one leaf more than nodes with two children: 4 and 3. Fits. And the children add up to 8, one fewer than the 9 nodes.</>}
      />
    ),
  },
  {
    id: "bt-a3", band: 1, many: true,
    statement: <>A binary tree has height 5. Which of these could be its number of nodes?</>,
    options: opts(<>5</>, <>6</>, <>40</>, <>64</>),
    verify: "B, C",
    solution: (
      <Solve
        idea={<>Find the smallest and the largest number of nodes for the height 5. The smallest is a bare line. The largest has every row full. In between everything is possible.</>}
        steps={[
          { do: <>The smallest: 5 edges have</>, math: r`6 \text{ nodes}` },
          { do: <>The largest: all rows are full, and each has twice as many as the one above.</>, math: r`1 + 2 + 4 + 8 + 16 + 32 = 63` },
        ]}
        choices={[
          <>Height 5 means 5 steps down from the root to the deepest node. On that way alone there are 6 nodes. So 5 are too few.</>,
          <>Six nodes in a single line, each below the last, give 5 steps. That’s the smallest possible number.</>,
          <>With height 5, everything from 6 (a bare line) to 63 (all rows full) is possible. 40 lies in between.</>,
          <>Even with all rows full there are only <M>{r`1 + 2 + 4 + 8 + 16 + 32 = 63`}</M> nodes. So 64 is one too many.</>,
        ]}
        right="B, C"
        check={<>Why is everything in between possible? Begin with the line of 6 and add one node after the other until all rows are full. You pass every number on the way.</>}
      />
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
      <Solve
        idea={<>Row <M>{r`k`}</M> has <M>{r`2^k`}</M> nodes. The last row is row <M>{r`h`}</M>. All rows above it together have one node fewer than the last row alone.</>}
        choices={[
          <>The rows have 1, 2, 4, up to <M>{r`2^h`}</M> nodes. Doubling numbers add up to the next one minus 1: <M>{r`1 + 2 + \cdots + 2^h = 2^{h+1} - 1`}</M>.</>,
          <>The last row has <M>{r`2^h`}</M> leaves. All rows above it together have <M>{r`2^h - 1`}</M> nodes. So there’s always exactly one leaf more.</>,
          <>The root is row 0, so the last row is row <M>{r`h`}</M>. The rows double each time, so it has <M>{r`2^h`}</M> nodes, not <M>{r`2^{h-1}`}</M>.</>,
          <>The last row has at least two leaves. If one goes, another is still there.</>,
        ]}
        right="A, B, D"
        check={<>With <M>{r`h = 2`}</M>: 7 nodes, 4 leaves, 3 inner ones. By C it would be only 2 leaves. That’s how you find a wrong exponent: try the smallest case.</>}
      />
    ),
  },
  {
    id: "bt-a5", band: 1,
    statement: <>What is the least possible height of a binary tree with 100 nodes? And of a binary tree with 100 <em>leaves</em>?</>,
    answer: r`6,\ \ 7`, verify: "6, 7",
    solution: (
      <Solve
        idea={<>How many nodes fit at most into height <M>{r`h`}</M>? <M>{r`2^{h+1} - 1`}</M>. How many leaves at most? <M>{r`2^h`}</M>. Look for the first height that’s enough.</>}
        steps={[
          { do: <>For 100 nodes, find the smallest full tree that has room for them.</>, math: r`2^6 - 1 = 63 < 100 \le 127 = 2^7 - 1 \quad\Rightarrow\quad h = 6` },
          { do: <>For 100 leaves, find the first row that’s wide enough.</>, math: r`2^6 = 64 < 100 \le 128 = 2^7 \quad\Rightarrow\quad h = 7` },
        ]}
        check={<>100 leaves come with 99 nodes that have two children, so with at least 199 nodes. Height 6 can’t hold them, height 7 holds 255.</>}
      />
    ),
  },
  {
    id: "bt-b1", band: 2,
    statement: <>In a tree with 61 nodes, every node that isn&rsquo;t a leaf has exactly 4 children. How many nodes aren&rsquo;t leaves? How many are?</>,
    answer: r`15,\ \ 46`, verify: "15, 46",
    solution: (
      <Solve
        idea={<>Count the <strong>children</strong>. Every node except the root is somebody’s child. And only the inner nodes have children, 4 each. So the two counts must agree.</>}
        steps={[
          { do: <>Let <M>{r`i`}</M> be the number of inner nodes.</>, math: r`4i = 61 - 1 = 60 \quad\Rightarrow\quad i = 15` },
          { do: <>The nodes that aren’t inner ones are leaves.</>, math: r`61 - 15 = 46` },
        ]}
        check={<>Build it up: begin with 1 leaf. Each time a leaf gets 4 children, there are 3 leaves more. After 15 rounds: <M>{r`1 + 15 \cdot 3 = 46`}</M>.</>}
      />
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
      <Solve
        idea={<><code>f</code> gives the <strong>height</strong>: 1 plus the larger of both sides, with −1 for “nothing there”, so that a leaf comes out as 0. <code>g</code> adds 1 for each node with <strong>no</strong> empty side, so it counts the nodes with two children.</>}
        steps={[
          { do: <>Start at the leaves and go upwards. Each node uses the results of its two sides.</>, why: <><RowTable cols="tree sides f g" rows="leaf nothing 0 0 | a leaf,_nothing 1 0 | b a,_leaf 2 1 | c b,_a 3 2" /><MathBlock tight>{r`3 \quad 2`}</MathBlock></> },
        ]}
        check={<>c has 3 leaves: one inside each a, and the right side of b. And nodes with two children are always one fewer than leaves: <M>{r`3 - 1 = 2`}</M>.</>}
      />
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
      <Solve
        idea={<>Call the nodes with two children inner nodes, <M>{r`i`}</M> of them. Then there are <M>{r`i + 1`}</M> leaves, and <M>{r`n = 2i + 1`}</M> nodes. And on the way to the deepest leaf there are <M>{r`h`}</M> inner nodes.</>}
        choices={[
          <>Every node except the root is a child, and children come in pairs. So <M>{r`n = 2i + 1`}</M> with <M>{r`i`}</M> inner nodes, and that’s always odd.</>,
          <>On the way down to the deepest leaf there are <M>{r`h`}</M> inner nodes, so <M>{r`i \ge h`}</M>. Put that into <M>{r`n = 2i + 1`}</M>, and you get <M>{r`n \ge 2h + 1`}</M>.</>,
          <><M>{r`2^h`}</M> leaves is the most that height <M>{r`h`}</M> allows, when all rows are full. With gaps there are fewer. A line with a leaf at each side has only <M>{r`h + 1`}</M>.</>,
          <>From <M>{r`n = 2i + 1`}</M> you get <M>{r`i = \frac{n - 1}{2}`}</M>. There’s one leaf more than inner nodes, so <M>{r`\frac{n - 1}{2} + 1 = \frac{n + 1}{2}`}</M> leaves.</>,
        ]}
        right="A, B, D"
        check={<>Break C: a line in which every node also has a leaf on the other side. With height 3 it has 7 nodes and 4 leaves, not 8.</>}
      />
    ),
  },
  {
    id: "bt-b4", band: 2,
    statement: <>How many different shapes can a binary tree with 5 nodes take? In how many of them does the root have exactly 2 nodes on its left
      side? (Left and right count as different.)</>,
    answer: r`42,\ \ 4`, verify: "42, 4",
    solution: (
      <Solve
        idea={<>One node is the root. The other 4 are shared out between left and right. Each side can take any shape, independently, so multiply. Add over all ways to share. For 0 to 4 nodes there are 1, 1, 2, 5, 14 shapes.</>}
        steps={[
          { do: <>By the size of the left side, 0 to 4.</>, math: r`1 \cdot 14 + 1 \cdot 5 + 2 \cdot 2 + 5 \cdot 1 + 14 \cdot 1 = 42` },
          { do: <>Exactly 2 on the left (then 2 on the right).</>, math: r`2 \cdot 2 = 4` },
        ]}
        check={<>The terms read the same backwards: 14, 5, 4, 5, 14. That must be so, because swapping left and right everywhere gives another valid shape.</>}
      />
    ),
  },
  {
    id: "bt-b5", band: 2,
    statement: <>A tree with 200 nodes has all its rows full except the last, which is filled from the left. What is its height? How many nodes are on the last
      row? How many leaves does it have?</>,
    answer: r`7,\ \ 73,\ \ 100`, verify: "7, 73, 100",
    solution: (
      <Solve
        idea={<>Fill the rows one after the other: 1, 2, 4, … Find out how many rows are full and how many nodes are left for the last one. Leaves are the last row, and those of the row above that got no child.</>}
        steps={[
          { do: <>Rows 0 to 6 are completely full. Together they hold</>, math: r`2^7 - 1 = 127` },
          { do: <>So row 7 is the last one, and it takes what’s left.</>, math: r`\text{height } 7, \qquad 200 - 127 = 73 \text{ nodes}` },
          { do: <>The 73 hang on 37 nodes of row 6 (36 with two, one with one). The others of row 6 are leaves.</>, math: r`64 - 37 = 27` },
          { do: <>Add the leaves of the last row and those of row 6 that have no children.</>, math: r`73 + 27 = 100` },
        ]}
        check={<>In such a tree always half of the nodes are leaves, rounded up: <M>{r`200/2 = 100`}</M>. That’s the same as in a heap, where the second half has no children.</>}
      />
    ),
  },
  {
    id: "bt-c1", band: 3,
    statement: <>A tool can merge up to 4 files into one in a single run. What is the least number of runs that turns 100 files into one? And 102 files?</>,
    hints: [<span key="1">You don&rsquo;t need to plan the merges. What does one run do to the number of files?</span>, <span key="2">It lowers it by at most 3. Drawn as a tree, the runs are the inner nodes and the files are the leaves.</span>],
    answer: r`33,\ \ 34`, verify: "33, 34",
    technique: "count what each step removes, not how the steps are arranged",
    solution: (
      <Solve
        idea={<>One run takes up to 4 files and gives back 1. So the number falls by at most <strong>3</strong> each time. From the start down to 1: how many steps of 3 are needed?</>}
        steps={[
          { do: <>100 files: it has to fall by 99.</>, math: r`\frac{99}{3} = 33` },
          { do: <>With 102 files the number has to fall by 101, and each join takes away 3.</>, math: r`\frac{101}{3} \approx 33.7 \quad\Rightarrow\quad 34` },
        ]}
        check={<>See it as a tree: 33 inner nodes with 4 children each make <M>{r`4 \cdot 33 + 1 = 133`}</M> nodes, and <M>{r`133 - 33 = 100`}</M> of them are leaves. The order of the merges doesn’t matter for the number.</>}
      />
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
      <Solve
        idea={<>Build the tree up from a single leaf. If a leaf at depth <M>{r`d`}</M> gets two children, the total loses <M>{r`d`}</M> and gains <M>{r`2(d + 1)`}</M>, so it grows by <M>{r`d + 2`}</M>. For the smallest total always take the <strong>shallowest</strong> leaf, for the largest the <strong>deepest</strong>.</>}
        steps={[
          { do: <>The smallest: all 8 leaves at depth 3.</>, math: r`8 \cdot 3 = 24` },
          { do: <>The largest: a line, with leaves at the depths 1, 2, 3, 4, 5, 6, 7 and 7.</>, math: r`1 + 2 + 3 + 4 + 5 + 6 + 7 + 7 = 35` },
        ]}
        check={<>From 1 leaf to 8 takes 7 steps. Always the deepest: the growth is <M>{r`2 + 3 + 4 + 5 + 6 + 7 + 8 = 35`}</M>. The same. This total is what a Huffman code makes small.</>}
      />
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
      <Solve
        idea={<>Pour one litre of water in at the root, and let every node share it equally between its two children. A leaf at depth <M>{r`d`}</M> gets <M>{r`\frac{1}{2^d}`}</M>. Nothing leaks, so all shares together must be exactly <strong>1</strong>.</>}
        choices={[
          <>Again add up the shares: <M>{r`\frac12 + \frac14 + \frac18 + \frac18 = 1`}</M>. The tree is filled exactly, so it works.</>,
          <>A leaf at depth <M>{r`d`}</M> takes up the share <M>{r`\frac{1}{2^d}`}</M> of the tree, and the shares must add up to exactly 1. Here: <M>{r`\frac14 + \frac14 + \frac14 + \frac18 + \frac18 = 1`}</M>. It works.</>,
          <><M>{r`\frac24 + \frac38 = \frac78`}</M>. An eighth is missing: some node would have only one child.</>,
          <>One leaf at depth 1 takes up a half. Four leaves at depth 3 take up <M>{r`\frac48`}</M>, the other half. Together <M>{r`\frac12 + \frac48 = 1`}</M>, so it works.</>,
        ]}
        right="A, B, D"
        check={<>A quick test beside that: the deepest leaves always come in <strong>pairs</strong>. C has three at depth 3, so it’s impossible. The others can be built by joining the two deepest again and again.</>}
      />
    ),
  },
  {
    id: "bt-c4", band: 3,
    statement: <>A binary tree with 5 nodes can take 42 shapes. How many of them have height 4? How many have height 3?</>,
    hints: [<span key="1">Five nodes with height 4 leave no choice except one, repeated. What is it?</span>, <span key="2">Each step down is left or right. For height 3, count height 2 first (only 2 rows below the root) and subtract.</span>],
    answer: r`16,\ \ 20`, verify: "16, 20",
    technique: "count the two easy cases and subtract from the total",
    solution: (
      <Solve
        idea={<>Height 4 with 5 nodes is a bare line. Height 1 holds at most 3 nodes, so the remaining heights are 2, 3 and 4. Count height 4 and height 2, and what’s left of the 42 has height 3.</>}
        steps={[
          { do: <>Height 4: each of the 4 steps goes left or right.</>, math: r`2^4 = 16` },
          { do: <>Height 2: both sides have height at most 1, so at most 3 nodes. The 4 nodes under the root split as 1 and 3, 2 and 2, or 3 and 1.</>, math: r`1 + 2 \cdot 2 + 1 = 6` },
          { do: <>Height 3 is what’s left after height 4 and height 2.</>, math: r`42 - 16 - 6 = 20` },
        ]}
        check={<>Directly: one side has height 2. It has 3 nodes in a line (4 ways) with 1 node opposite, or 4 nodes of height 2 (<M>{r`14 - 8 = 6`}</M> ways) with none opposite. Two sides: <M>{r`2 \cdot (4 + 6) = 20`}</M>.</>}
      />
    ),
  },
];
