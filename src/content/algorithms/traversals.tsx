import { RowTable } from "@/components/dbDraw";
import { Solve } from "@/components/Solve";
import { M, MathBlock } from "@/components/Math";
import { TreeDraw } from "@/components/drawings";
import { opts } from "@/components/opts";
import type { Problem } from "@/components/Practice";

// Practice set for programming-and-algorithms/tree-traversals. scripts/alg_cases/walks.py walks the drawn
// trees (read from the constants below), and lists every tree when a problem asks how many fit.
const r = String.raw;
const tA1 = `3(6(1,4),2(5))`;
const tA2 = `7(2(,9),5(8,1))`;
const tA4 = `−(×(3,+(1,4)),6)`;
const tB1 = `4(8(3,1(5)),2(,6))`;

export const TRAVERSAL_PROBLEMS: Problem[] = [
  {
    id: "tv-a1", band: 1,
    statement: <>Give the inorder of this tree, one number per box.<TreeDraw t={tA1} label="A binary tree with six nodes" /></>,
    answer: r`1,\ 6,\ 4,\ 3,\ 5,\ 2`, verify: "1, 6, 4, 3, 5, 2",
    solution: (
      <Solve
        idea={<><strong>Inorder</strong>: first everything on the left, then the node itself, then everything on the right. And in each side the same rule again.</>}
        steps={[
          { do: <>The left side of 3: 6 with the children 1 and 4.</>, math: r`1 \ 6 \ 4` },
          { do: <>After the left side comes the root itself.</>, math: r`3` },
          { do: <>The right side: 2, and 5 is its <strong>left</strong> child. So 5 comes first.</>, math: r`5 \ 2` },
          { do: <>Put the three pieces together.</>, math: r`1, \ 6, \ 4, \ 3, \ 5, \ 2` },
        ]}
        check={<>Drop every node straight down onto a line. If left children are drawn on the left, you read off the inorder. That’s a good way to check any tree.</>}
      />
    ),
  },
  {
    id: "tv-a2", band: 1,
    statement: <>Which of these is the postorder?<TreeDraw t={tA2} label="A binary tree with six nodes" /></>,
    options: opts(<code>7 2 9 5 8 1</code>, <code>2 9 7 8 5 1</code>, <code>9 2 8 1 5 7</code>, <code>7 2 5 9 8 1</code>),
    verify: "C",
    solution: (
      <Solve
        idea={<><strong>Postorder</strong>: left side, right side, and the node itself <strong>last</strong>. So the root of the whole tree stands at the very end, and every child comes before its parent.</>}
        steps={[
          { do: <>Left side: 2 has only a right child, 9. So 9 and then 2.</> },
          { do: <>Right side: 8, 1, and then 5.</> },
          { do: <>In postorder the root comes at the very end.</>, math: r`9 \ 2 \ 8 \ 1 \ 5 \ 7` },
        ]}
        choices={[
          <>This is the preorder: the root 7 comes first, then the whole left part, then the right part.</>,
          <>This is the inorder: first the left part, then the root 7 in the middle, then the right part.</>,
          <>Postorder means: left part, right part, and then the node itself. The left part gives 9 2, the right part 8 1 5, and the root 7 comes at the very end.</>,
          <>This goes row by row from top to bottom, so it’s the level order. In postorder the root can’t come first.</>,
        ]}
        right="C"
        check={<>Only C has the root last. That test alone settles it. And no parent stands before its child: 9 before 2, 8 and 1 before 5.</>}
      />
    ),
  },
  {
    id: "tv-a3", band: 1, many: true,
    statement: <>Which of these are true for every binary tree with at least two nodes?</>,
    options: opts(
      <>The last node in preorder is a leaf.</>,
      <>The first node in inorder is a leaf.</>,
      <>The last node in level order is a leaf.</>,
      <>The last node in postorder is the root.</>,
    ),
    verify: "A, C, D",
    solution: (
      <Solve
        idea={<>Ask for each order: what <strong>must</strong> still come after a node? In preorder and row by row, its children come later. In postorder its parent does. In inorder its right side does.</>}
        choices={[
          <>If the last node had a child, preorder would write the child after it. Then it wouldn’t be the last one. So it’s a leaf.</>,
          <>Inorder goes to the left as far as it can. The node where it stops has no left child, but perhaps a right one.</>,
          <>A child stands one row further down, so level order writes it later than its parent. The last node of all therefore has no child.</>,
          <>In postorder a node is written only after everything below it. Everything is below the root, so the root has to wait until the end.</>,
        ]}
        right="A, C, D"
        check={<>Test on both trees with two nodes. A root with only a right child: the inorder begins with the root, and that isn’t a leaf. So B is broken.</>}
      />
    ),
  },
  {
    id: "tv-a4", band: 1,
    statement: <>This tree stands for an expression. What is its value? In its postorder, how many numbers come before the first operator?
      <TreeDraw t={tA4} label="An expression tree: minus at the root, with times on its left and 6 on its right; times has 3 and a plus; plus has 1 and 4" /></>,
    answer: r`9,\ \ 3`, verify: "9, 3",
    solution: (
      <Solve
        idea={<>In an expression tree the numbers are the leaves, and every operator takes the values of its two sides. So work from the bottom upwards. The postorder writes each operator <strong>after</strong> its two sides.</>}
        steps={[
          { do: <>Work out the tree from below, one sign after the other.</>, math: r`1 + 4 = 5, \qquad 3 \cdot 5 = 15, \qquad 15 - 6 = 9` },
          { do: <>The postorder: 3, then 1 4 +, then ×, then 6, then −.</>, math: r`3 \ 1 \ 4 \ + \ \times \ 6 \ -` },
          { do: <>Numbers before the first operator.</>, math: r`3` },
        ]}
        check={<>The inorder without brackets reads <M>{r`3 \cdot 1 + 4 - 6 = 1`}</M>, something else. So inorder loses the grouping, and postorder keeps it. That’s why it needs no brackets.</>}
      />
    ),
  },
  {
    id: "tv-a5", band: 1,
    statement: <>Each node is written as (value, left, right). What five numbers are printed, in order?</>,
    code: `from collections import deque

t = (1, (2, (4, None, None), None), (3, (5, None, None), None))

line = deque([t])
while line:
    v, left, right = line.popleft()
    print(v, end=" ")
    if right:
        line.append(right)
    if left:
        line.append(left)`,
    answer: r`1,\ 3,\ 2,\ 5,\ 4`, verify: "1, 3, 2, 5, 4",
    solution: (
      <Solve
        idea={<>A <strong>queue</strong> serves whoever has waited longest. So the walk goes row by row. Here the right child joins before the left one, so each row comes out from <strong>right to left</strong>.</>}
        steps={[
          { do: <>The tree: 1 has 2 and 3. 2 has 4, and 3 has 5, both on the left.</>, why: <><RowTable cols="takes adds line" rows="1 3,_2 3_2 | 3 5 2_5 | 2 4 5_4 | 5 - 4 | 4 - -" /><MathBlock tight>{r`1 \ 3 \ 2 \ 5 \ 4`}</MathBlock></> },
        ]}
        check={<>Replace <code>popleft</code> by <code>pop</code>, and the queue becomes a stack. Then it goes deep first: 1, 2, 4, 3, 5.</>}
      />
    ),
  },
  {
    id: "tv-b1", band: 2,
    statement: <>A tree has preorder <code>4 8 3 1 5 2 6</code> and inorder <code>3 8 5 1 4 2 6</code>. What is its postorder?</>,
    answer: r`3,\ 5,\ 1,\ 8,\ 6,\ 2,\ 4`, verify: "3, 5, 1, 8, 6, 2, 4",
    solution: (
      <Solve
        idea={<>The preorder begins with the <strong>root</strong>. Find it in the inorder: everything to the left of it is the left side, everything to the right the right side. Then do the same for each side.</>}
        steps={[
          { do: <>Root 4. In the inorder 3 8 5 1 is on the left, 2 6 on the right.</> },
          { do: <>Left side: the next four of the preorder are 8 3 1 5. So its root is 8, with 3 on the left and 5 1 on the right. There the root is 1, with 5 on its left.</> },
          { do: <>Right side: 2, with 6 on its right.</>, why: <><TreeDraw t={tB1} label="The rebuilt tree: 4 at the root; 8 and 2 below; 3 and 1 under 8; 6 under 2; 5 under 1" /></> },
          { do: <>Now the postorder: left, right, root.</>, math: r`3, \ 5, \ 1, \ 8, \ 6, \ 2, \ 4` },
        ]}
        check={<>Read the inorder off your picture: 3 8 5 1 4 2 6. It must be the given one. And the postorder has to end with the root.</>}
      />
    ),
  },
  {
    id: "tv-b2", band: 2, many: true,
    statement: <>A binary tree with several nodes, all with different labels, has the same preorder and inorder. Which statements must be true?</>,
    options: opts(
      <>No node has a left child.</>,
      <>The height is one less than the number of nodes.</>,
      <>The postorder is the same list backwards.</>,
      <>The postorder is the same list too.</>,
    ),
    verify: "A, B, C",
    solution: (
      <Solve
        idea={<>Suppose a node had a <strong>left</strong> child. Preorder writes the node first, inorder the child first. So the two lists would differ. So nobody has a left child, and the tree is a line that goes to the right.</>}
        choices={[
          <>If a node had a left child, preorder would write the node first, and inorder the child first. The two orders would differ. So no node has one.</>,
          <>No node has a left child, so every node has at most a right one. That’s a line, and a line of <M>{r`n`}</M> nodes has <M>{r`n - 1`}</M> steps.</>,
          <>On such a line postorder writes on the way back up: from the bottom to the top.</>,
          <>In postorder the root comes last, and in preorder it comes first. With several nodes, the two can’t be the same list.</>,
        ]}
        right="A, B, C"
        check={<>Two nodes, 1 with the right child 2: preorder 1 2, inorder 1 2, postorder 2 1.</>}
      />
    ),
  },
  {
    id: "tv-b3", band: 2,
    statement: <>How many different binary trees have the preorder <code>1 2 3 4</code>? How many of those have an inorder that starts with 1?</>,
    answer: r`14,\ \ 5`, verify: "14, 5",
    solution: (
      <Solve
        idea={<>Take any <strong>shape</strong> with 4 nodes, and write the labels in preorder into it. That always works, and in only one way. So the number of trees is the number of shapes. For the second question: inorder begins with the root exactly if there’s nothing on its left.</>}
        steps={[
          { do: <>Shapes with 4 nodes, by the size of the left side. For 0 to 3 nodes there are 1, 1, 2, 5 shapes.</>, math: r`1 \cdot 5 + 1 \cdot 2 + 2 \cdot 1 + 5 \cdot 1 = 14` },
          { do: <>Nothing on the left: the other 3 are on the right.</>, math: r`5` },
        ]}
        check={<>The 5 is the first term of the sum. So a single list, whichever it is, is never enough to rebuild a tree. You need two.</>}
      />
    ),
  },
  {
    id: "tv-b4", band: 2,
    statement: <>Each node is written as (value, left, right). What six numbers are printed, in order?</>,
    code: `leaf = lambda v: (v, None, None)
t = (7, (4, leaf(1), leaf(6)), (9, None, leaf(12)))

def f(t, d):
    if t is None:
        return 0
    a = f(t[1], d + 1)
    b = f(t[2], d + 1)
    print(a + b + 1, end=" ")
    return a + b + 1

f(t, 0)`,
    answer: r`1,\ 1,\ 3,\ 1,\ 2,\ 6`, verify: "1, 1, 3, 1, 2, 6",
    solution: (
      <Solve
        idea={<><code>f</code> returns how many nodes there are from here down: left plus right plus 1. And it prints that number <strong>after</strong> both sides are finished. So the output is the sizes of the subtrees, in postorder. The values and <code>d</code> are never used.</>}
        steps={[
          { do: <>The tree: 7 has 4 and 9. 4 has 1 and 6. 9 has only 12, on the right.</>, why: <><RowTable cols="node 1 6 4 12 9 7" rows="size 1 1 3 1 2 6" /><MathBlock tight>{r`1 \ 1 \ 3 \ 1 \ 2 \ 6`}</MathBlock></> },
        ]}
        check={<>The last number must be the size of the whole tree: 6. And each number is one more than the sum of its children’s: <M>{r`3 = 1 + 1 + 1`}</M>, <M>{r`6 = 3 + 2 + 1`}</M>.</>}
      />
    ),
  },
  {
    id: "tv-b5", band: 2, many: true,
    statement: <>Pick any node <M>x</M> of any binary tree, and mark <M>x</M> together with everything below it. In which orders do the marked nodes always form one
      unbroken block?</>,
    options: opts(<>preorder</>, <>inorder</>, <>postorder</>, <>level order</>),
    verify: "A, B, C",
    solution: (
      <Solve
        idea={<>The first three orders come from the <strong>same walk</strong>: it goes into x, does everything below it, and leaves. Nothing from outside can come in between. Row by row is different: it jumps from branch to branch.</>}
        choices={[
          <>Preorder writes x, then its whole left part, then its whole right part. Nothing foreign comes in between. So it’s one block, and it begins with x.</>,
          <>Inorder writes the whole left part of x, then x, then its whole right part. Nothing foreign comes in between, so it’s one block.</>,
          <>Postorder writes the whole left part of x, then the whole right part, then x itself. So it’s one block, and it ends with x.</>,
          <>Take a full tree with three rows: a child of the root and its two children are separated by the root’s other child.</>,
        ]}
        right="A, B, C"
        check={<>That’s why the rebuilding in tv-b1 works at all: each side of the tree is a connected piece of both lists.</>}
      />
    ),
  },
  {
    id: "tv-c1", band: 3,
    statement: <>A binary tree has 30 nodes. Node <M>x</M> has depth 3 (the root has depth 0). It is 9th in preorder and 14th in postorder. How many nodes are
      below <M>x</M>? How many come after <M>x</M> in <em>both</em> orders?</>,
    hints: [<span key="1">Sort the other 29 nodes into four groups by where they sit: above <M>x</M>, below it, wholly to its left, wholly to its right.</span>, <span key="2">Before <M>x</M> in preorder: above and left. Before <M>x</M> in postorder: left and below. The depth gives you &ldquo;above&rdquo;.</span>],
    answer: r`8,\ \ 13`, verify: "8, 13",
    technique: "every other node is above, below, left or right; each order puts two of the four groups first",
    solution: (
      <Solve
        idea={<>From x, all other nodes fall into four groups: <strong>above</strong> it, <strong>below</strong> it, to its <strong>left</strong> and to its <strong>right</strong>. In preorder come before x: above and left. In postorder come before x: left and below.</>}
        steps={[
          { do: <>Above: depth 3 means 3 nodes. In preorder 8 come before x.</>, math: r`3 + \text{left} = 8 \quad\Rightarrow\quad \text{left} = 5` },
          { do: <>In postorder 13 come before x.</>, math: r`5 + \text{below} = 13 \quad\Rightarrow\quad \text{below} = 8` },
          { do: <>After x in both are the ones to its right.</>, math: r`29 - 3 - 5 - 8 = 13` },
        ]}
        check={<>After x in preorder come below and right: <M>{r`8 + 13 = 21`}</M>. And <M>{r`9 + 21 = 30`}</M>. It fits.</>}
      />
    ),
  },
  {
    id: "tv-c2", band: 3,
    statement: <>A binary tree has 12 nodes with different labels, and 4 of them are leaves. You&rsquo;re told its preorder and its postorder, and nothing else. How
      many binary trees fit both?</>,
    hints: [<span key="1">You don&rsquo;t need the lists. What exactly can preorder and postorder not tell apart?</span>, <span key="2">Whether an only child is on the left or on the right. So how many nodes have an only child?</span>],
    answer: r`32`, verify: "32",
    technique: "each only child can sit on either side, and nothing else is free",
    solution: (
      <Solve
        idea={<>If a node has only <strong>one</strong> child, it can hang on the left or on the right. Preorder and postorder don’t notice that. Everything else is fixed by the two lists. So count the nodes with a single child.</>}
        steps={[
          { do: <>4 leaves mean 3 nodes with two children.</>, math: r`12 - 4 - 3 = 5 \text{ with one child}` },
          { do: <>Each can be turned round for itself.</>, math: r`2^5 = 32` },
        ]}
        check={<>The smallest case: two nodes with the preorder 1 2 and the postorder 2 1. 2 can hang on the left or on the right: <M>{r`2^1 = 2`}</M> trees. If no node has a single child, the two lists are enough.</>}
      />
    ),
  },
  {
    id: "tv-c3", band: 3,
    statement: <>A binary tree of height 9 has every row full. Number its nodes 1, 2, 3, … in inorder. What number does the root get? At what depth is node 240?</>,
    hints: [<span key="1">Try heights 1 and 2 first and write the numbers on the picture. Which numbers do the leaves get?</span>, <span key="2">Leaves get the odd numbers, their parents 2, 6, 10, …, and so on up. How many times can you halve 240?</span>],
    answer: r`512,\ \ 5`, verify: "512, 5",
    technique: "in a full tree the inorder number, halved until it's odd, gives the distance from the last row",
    solution: (
      <Solve
        idea={<>In a full tree the root stands exactly in the <strong>middle</strong> of the inorder. And the leaves are every second node: 1, 3, 5, …. Take them away and halve the other numbers, and you have the same picture, one row shorter.</>}
        steps={[
          { do: <>A full tree with 10 rows has this many nodes.</>, math: r`2^{10} - 1 = 1023` },
          { do: <>The root: 511 before it and 511 after it.</>, math: r`512` },
          { do: <>How often can you halve 240 until it’s odd?</>, math: r`240 = 2^4 \cdot 15` },
          { do: <>So it’s 4 rows above the last one, which has the depth 9.</>, math: r`9 - 4 = 5` },
        ]}
        check={<>The root: <M>{r`512 = 2^9`}</M>, so 9 rows above the bottom, depth 0. And an odd number, such as 1, is a leaf at depth 9.</>}
      />
    ),
  },
  {
    id: "tv-c4", band: 3, many: true,
    statement: <>In a binary tree, node <M>u</M> comes before node <M>v</M> in preorder and after <M>v</M> in postorder. Which statements must be true?</>,
    options: opts(
      <><M>u</M> is above <M>v</M> on the path from the root to <M>v</M>.</>,
      <><M>u</M> comes before <M>v</M> in inorder.</>,
      <><M>u</M> comes before <M>v</M> in level order.</>,
      <><M>v</M> is a leaf.</>,
    ),
    hints: [<span key="1">For any two nodes, either one is above the other or they&rsquo;re in different branches. What do the two orders do in each case?</span>, <span key="2">In different branches, the left one comes first in both orders. So that&rsquo;s ruled out.</span>],
    verify: "A, C",
    technique: "entered first and left last means it wraps around: u is above v",
    solution: (
      <Solve
        idea={<>Preorder is the order in which the walk <strong>enters</strong> the nodes, postorder the order in which it <strong>leaves</strong> them. Entered first and left last: so the whole visit to v happened inside the visit to u. So v lies below u.</>}
        choices={[
          <>Before v in preorder and after v in postorder: u starts first and finishes last. That happens only if v lies below u, so u is on the way from the root to v.</>,
          <>v lies below u, but it may be on u’s <strong>left</strong>. Then inorder writes v first and u later.</>,
          <>v lies below u, so u stands in a higher row. Level order goes row by row from the top, so u comes first.</>,
          <>Nothing says that v is the end of the way. It may have children of its own, and u still lies above it.</>,
        ]}
        right="A, C"
        check={<>That’s a quick test for “is u above v?”: number the nodes once in both orders. Then every such question takes two comparisons, however large the tree is.</>}
      />
    ),
  },
];
