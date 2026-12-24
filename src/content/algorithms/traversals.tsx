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
      <>
        <p>Left side, root, right side, and the same again inside each side. The left side gives 1, 6, 4. Then the root, 3. On the right, 5 is a <em>left</em>{" "}
          child, so it comes before 2.</p>
        <p><strong>Check:</strong> drop every node straight down onto a line. In a drawing where left children sit to the left, that&rsquo;s the inorder.</p>
      </>
    ),
  },
  {
    id: "tv-a2", band: 1,
    statement: <>Which of these is the postorder?<TreeDraw t={tA2} label="A binary tree with six nodes" /></>,
    options: opts(<code>7 2 9 5 8 1</code>, <code>2 9 7 8 5 1</code>, <code>9 2 8 1 5 7</code>, <code>7 2 5 9 8 1</code>),
    verify: "C",
    solution: (
      <>
        <p>Postorder is left side, right side, root. The left side is 9 then 2, since 2 has to wait for its child. The right side is 8, 1, 5. The root ends it.</p>
        <p>The others are the preorder, the inorder and the level order of the same tree.</p>
        <p><strong>Check:</strong> only C has the root last, and every child in it comes before its parent.</p>
      </>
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
      <>
        <p><strong>B is false.</strong> Inorder starts by going left as far as it can. The node where it stops has no left child, but it may have a right one.
          The smallest example is a root with only a right child: inorder starts with the root.</p>
        <p>In preorder and level order, a node&rsquo;s children come after it. So whatever comes last has none. In postorder the root waits for everybody.</p>
        <p><strong>Check:</strong> try each claim on both two-node trees. That&rsquo;s enough to break B.</p>
      </>
    ),
  },
  {
    id: "tv-a4", band: 1,
    statement: <>This tree stands for an expression. What is its value? In its postorder, how many numbers come before the first operator?
      <TreeDraw t={tA4} label="An expression tree: minus at the root, with times on its left and 6 on its right; times has 3 and a plus; plus has 1 and 4" /></>,
    answer: r`9,\ \ 3`, verify: "9, 3",
    solution: (
      <>
        <p>Work from the bottom: <M>{r`1 + 4 = 5`}</M>, <M>{r`3 \times 5 = 15`}</M>, <M>{r`15 - 6 = 9`}</M>. The postorder is 3 1 4 + × 6 −, so three numbers come
          first.</p>
        <p><strong>Check:</strong> the inorder without brackets reads <M>{r`3 \times 1 + 4 - 6`}</M>, which is 1. Inorder alone loses the grouping. Postorder
          keeps it.</p>
      </>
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
      <>
        <p>A queue serves whoever has waited longest, so this goes row by row. The right child joins first, so each row comes out right to left: 1, then 3 2,
          then 5 (under 3) and 4 (under 2).</p>
        <p><strong>Check:</strong> replace <code>popleft</code> with <code>pop</code> and it becomes a stack. Then a node&rsquo;s whole left side would come out
          before its right side.</p>
      </>
    ),
  },
  {
    id: "tv-b1", band: 2,
    statement: <>A tree has preorder <code>4 8 3 1 5 2 6</code> and inorder <code>3 8 5 1 4 2 6</code>. What is its postorder?</>,
    answer: r`3,\ 5,\ 1,\ 8,\ 6,\ 2,\ 4`, verify: "3, 5, 1, 8, 6, 2, 4",
    solution: (
      <>
        <p>Preorder starts with the root: 4. In the inorder, 3 8 5 1 is to its left and 2 6 to its right.</p>
        <p><strong>Left side:</strong> the next four in preorder, 8 3 1 5, so its root is 8. The inorder puts 3 on 8&rsquo;s left and 5 1 on its right. There the
          root is 1, with 5 on its left. <strong>Right side:</strong> 2, with 6 on its right.</p>
        <TreeDraw t={tB1} label="The rebuilt tree: 4 at the root; 8 and 2 below; 3 and 1 under 8; 6 under 2; 5 under 1" />
        <p><strong>Check:</strong> read the inorder off the picture, left to right: 3 8 5 1 4 2 6.</p>
      </>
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
      <>
        <p>If some node had a left child, preorder would print the node first and inorder would print the child first. So nobody has one, and the tree is a line
          going right.</p>
        <p>On such a line, postorder prints on the way back up: the list reversed.</p>
        <p><strong>Check:</strong> two nodes, <code>1</code> with right child <code>2</code>. Preorder 1 2, inorder 1 2, postorder 2 1.</p>
      </>
    ),
  },
  {
    id: "tv-b3", band: 2,
    statement: <>How many different binary trees have the preorder <code>1 2 3 4</code>? How many of those have an inorder that starts with 1?</>,
    answer: r`14,\ \ 5`, verify: "14, 5",
    solution: (
      <>
        <p>Take any shape with 4 nodes and hand out the labels in preorder. That always works and in only one way, so the answer is the number of shapes: 14.</p>
        <p>Inorder starts with the root exactly when the root has no left child. Then the other 3 nodes form the right side: 5 shapes.</p>
        <p><strong>Check:</strong> split the 14 by the size of the left side: <M>{r`5 + 2 + 2 + 5`}</M>. The first term is the one with nothing on the left.</p>
      </>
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
      <>
        <p><code>f</code> returns the number of nodes from here down, and prints it after both sides are finished. So it&rsquo;s the subtree sizes in
          postorder.</p>
        <p>The postorder is 1, 6, 4, 12, 9, 7, and their sizes are 1, 1, 3, 1, 2, 6. The values and <code>d</code> are never used.</p>
        <p><strong>Check:</strong> the last number has to be the size of the whole tree, 6.</p>
      </>
    ),
  },
  {
    id: "tv-b5", band: 2, many: true,
    statement: <>Pick any node <M>x</M> of any binary tree, and mark <M>x</M> together with everything below it. In which orders do the marked nodes always form one
      unbroken block?</>,
    options: opts(<>preorder</>, <>inorder</>, <>postorder</>, <>level order</>),
    verify: "A, B, C",
    solution: (
      <>
        <p>The first three are the same walk. Once it enters <M>x</M>, it doesn&rsquo;t leave until everything below <M>x</M> is done, so nothing from outside can
          get in between.</p>
        <p>Level order jumps from branch to branch. In a full three-row tree, a child of the root and its two children are separated by the root&rsquo;s other
          child.</p>
        <p><strong>Check:</strong> it&rsquo;s why the rebuilding method works at all: each side of the tree is a slice of both lists.</p>
      </>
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
      <>
        <p>Depth 3 means 3 nodes above <M>x</M>. Eight nodes come before it in preorder, the ones above and the ones to the left:</p>
        <MathBlock>{r`3 + \text{left} = 8 \;\Rightarrow\; \text{left} = 5.`}</MathBlock>
        <p>Thirteen come before it in postorder, the ones to the left and the ones below:</p>
        <MathBlock>{r`5 + \text{below} = 13 \;\Rightarrow\; \text{below} = 8.`}</MathBlock>
        <p>After <M>x</M> in both orders are the ones to its right: <M>{r`29 - 3 - 5 - 8 = 13`}</M>.</p>
        <p><strong>Check:</strong> after <M>x</M> in preorder come below and right, <M>{r`8 + 13 = 21`}</M>, and <M>{r`9 + 21 = 30`}</M>.</p>
      </>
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
      <>
        <p>Four leaves mean 3 nodes with two children. That leaves <M>{r`12 - 4 - 3 = 5`}</M> nodes with a single child. Flipping an only child from left to right
          changes neither list, and nothing else can change.</p>
        <MathBlock>{r`2^5 = 32.`}</MathBlock>
        <p><strong>Check:</strong> with no only children at all the answer is <M>{r`2^0 = 1`}</M>. That&rsquo;s the case where preorder and postorder are
          enough.</p>
      </>
    ),
  },
  {
    id: "tv-c3", band: 3,
    statement: <>A binary tree of height 9 has every row full. Number its nodes 1, 2, 3, … in inorder. What number does the root get? At what depth is node 240?</>,
    hints: [<span key="1">Try heights 1 and 2 first and write the numbers on the picture. Which numbers do the leaves get?</span>, <span key="2">Leaves get the odd numbers, their parents 2, 6, 10, …, and so on up. How many times can you halve 240?</span>],
    answer: r`512,\ \ 5`, verify: "512, 5",
    technique: "in a full tree the inorder number, halved until it's odd, gives the distance from the last row",
    solution: (
      <>
        <p>There are <M>{r`2^{10} - 1 = 1023`}</M> nodes and the root is in the middle: 511 before it, so it gets 512.</p>
        <p>The leaves are every other node: 1, 3, 5, …. Take them away, halve the numbers that are left, and you have the same picture one row shorter. So a
          number that halves <M>k</M> times before it&rsquo;s odd is <M>k</M> rows above the bottom.</p>
        <MathBlock>{r`240 = 16 \times 15 = 2^4 \times 15.`}</MathBlock>
        <p>Four rows above the last one, which is at depth 9: depth 5.</p>
        <p><strong>Check:</strong> the root, <M>{r`512 = 2^9`}</M>, is 9 rows above the bottom. Depth 0.</p>
      </>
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
      <>
        <p>Preorder is the order in which the walk <em>enters</em> nodes, postorder the order in which it <em>leaves</em> them. Entering <M>u</M> first and leaving
          it last means that all of <M>v</M>&rsquo;s visit happened inside <M>u</M>&rsquo;s. So <M>v</M> is below <M>u</M>.</p>
        <p>Then <M>u</M> is on a higher row, so it&rsquo;s earlier in level order. But <M>v</M> can be on <M>u</M>&rsquo;s left, which puts it first in inorder, and
          it can have children of its own.</p>
        <p><strong>Check:</strong> it&rsquo;s a quick test for &ldquo;is <M>u</M> above <M>v</M>?&rdquo;. Number the nodes once in both orders, and every such question
          takes two comparisons.</p>
      </>
    ),
  },
];
