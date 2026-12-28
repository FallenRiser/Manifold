import { RowTable } from "@/components/dbDraw";
import { Solve } from "@/components/Solve";
import { M, MathBlock } from "@/components/Math";
import { TreeDraw } from "@/components/drawings";
import { opts } from "@/components/opts";
import type { Problem } from "@/components/Practice";

// Practice set for programming-and-algorithms/binary-search-trees. scripts/alg_cases/bst.py inserts, deletes
// and searches for real, and goes through every arrival order when a problem counts them.
const r = String.raw;
const tA5 = `9(4(2,7(5)),12(10,))`;
const tB1 = `20(12(7,16),30(25,41))`;
const tB5 = `50(30(20,40),70(60(,65),80))`;
const tC4 = `5(2(1,3),8(7,9))`;

export const BST_PROBLEMS: Problem[] = [
  {
    id: "bs-a1", band: 1,
    statement: <>The keys <code>5, 8, 3, 7, 1, 9, 4, 6</code> go into an empty search tree in that order. What is its height, in edges? How many leaves does it
      have?</>,
    answer: r`3,\ \ 4`, verify: "3, 4",
    solution: (
      <Solve
        idea={<>In a <strong>search tree</strong> everything smaller is on the left and everything larger on the right, at every node. To insert, walk down from the root, turning left or right at each node, and stop at the first empty place.</>}
        steps={[
          { do: <>5 is the root. 8 goes right, 3 left. 7 goes right of 5, then left of 8. 1 goes left of 3. 9 goes right of 8. 4 goes left of 5, right of 3. And 6: right of 5, left of 8, left of 7.</>, why: <><TreeDraw t="5(3(1,4),8(7(6),9))" label="5 at the root; 3 and 8 below; 1 and 4 under 3; 7 and 9 under 8; 6 under 7" /></> },
          { do: <>The deepest is 6, three edges below the root.</>, math: r`3` },
          { do: <>The leaves: 1, 4, 6 and 9.</>, math: r`4` },
        ]}
        check={<>Read the tree from left to right: 1 3 4 5 6 7 8 9. Sorted, so nothing has gone to the wrong place.</>}
      />
    ),
  },
  {
    id: "bs-a2", band: 1,
    statement: <>A search tree holds 1,000 different keys. What is the smallest height it can have? The largest?</>,
    answer: r`9,\ \ 999`, verify: "9, 999",
    solution: (
      <Solve
        idea={<>A tree is flattest if every level is full: 1, 2, 4, 8 and so on. It’s highest if each node has only one child: a line. Heights are counted in edges.</>}
        steps={[
          { do: <>How many keys fit at height <M>{r`h`}</M>? <M>{r`2^{h+1} - 1`}</M>.</>, math: r`2^9 - 1 = 511, \qquad 2^{10} - 1 = 1023`, why: <>Height 8 is too small for 1,000 keys, height 9 is enough.<MathBlock tight>{r`9`}</MathBlock></> },
          { do: <>In a line each node hangs below the one before. So there’s one edge fewer than nodes.</>, math: r`999 \text{ edges}` },
        ]}
        check={<>A search looks at one node more than the edges it walks. So the hardest search takes 10 looks in the best tree and 1,000 in the worst. That’s why people keep search trees balanced.</>}
      />
    ),
  },
  {
    id: "bs-a3", band: 1, many: true,
    statement: <>Which arrival orders of 1 to 5 give a tree of height 4?</>,
    options: opts(<code>1 2 3 4 5</code>, <code>5 1 4 2 3</code>, <code>3 1 2 4 5</code>, <code>1 5 4 2 3</code>),
    verify: "A, B, D",
    solution: (
      <Solve
        idea={<>Height 4 with 5 keys means a <strong>line</strong>: no node has two children. So each key that arrives must have all later ones on <strong>one</strong> side: it’s smaller than all of them or larger than all.</>}
        choices={[
          <>Each key is smaller than all later ones. A line to the right.</>,
          <>5 is above all later ones, 1 below, 4 above, 2 below. It zigzags, but it’s a line.</>,
          <>3 has smaller and larger keys behind it. It gets two children.</>,
          <>5 is the root. 1 goes left. 4 goes right of 1, then 2 goes left of 4, and 3 goes right of 2. Each has only one child, so it’s a line.</>,
        ]}
        right="A, B, D"
        check={<>Draw C: 3 on top, 1 and 4 below, then 2 under 1 and 5 under 4. Height 2. So a mixed order makes a flat tree, and a sorted order is the worst.</>}
      />
    ),
  },
  {
    id: "bs-a4", band: 1, many: true,
    statement: <>Which of these are true for every search tree with at least two different keys?</>,
    options: opts(
      <>Its inorder lists the keys from smallest to largest.</>,
      <>The smallest key has no left child.</>,
      <>The largest key is a leaf.</>,
      <>A new key can always be added as a leaf, without moving any other.</>,
    ),
    verify: "A, B, D",
    solution: (
      <Solve
        idea={<>The rule “smaller left, larger right” holds at every node. So ask where the smallest and the largest key must be. A left child is always smaller, a right child always larger.</>}
        choices={[
          <>Left side first, then the node, then the right side. That’s sorted.</>,
          <>Everything on the left of a node is smaller than it. If the smallest key had a left child, that child would be smaller still. That can’t be.</>,
          <>Nothing is larger, so it has no <strong>right</strong> child. But it may well have a left child with a smaller key, and then it isn’t a leaf.</>,
          <>Walk down until you fall off the tree. There the new key goes.</>,
        ]}
        right="A, B, D"
        check={<>For C insert 2 and then 1: the largest key, 2, is the root and has a left child. To find the largest key, go right until you can’t.</>}
      />
    ),
  },
  {
    id: "bs-a5", band: 1,
    statement: <>Each node is written as (key, left, right). What two numbers are printed?
      <TreeDraw t={tA5} label="9 at the root; 4 and 12 below; 2 and 7 under 4; 5 on the left of 7; 10 on the left of 12" /></>,
    code: `leaf = lambda k: (k, None, None)
t = (9, (4, leaf(2), (7, leaf(5), None)), (12, leaf(10), None))

def f(t, x):
    n = 0
    while t is not None:
        n += 1
        if x == t[0]:
            break
        t = t[1] if x < t[0] else t[2]
    return n

print(f(t, 5), f(t, 13))`,
    answer: r`4,\ \ 2`, verify: "4, 2",
    solution: (
      <Solve
        idea={<>The loop walks down like any search and <strong>counts the nodes it looks at</strong>. It stops when it has found the key (<code>break</code>) or fallen off the tree (<code>t</code> is <code>None</code>). A node is (key, left, right), so <code>t[1]</code> is the left side and <code>t[2]</code> the right.</>}
        steps={[
          { do: <>Look for 5: at each node compare, and go left if 5 is smaller and right if it’s larger.</>, why: <><RowTable cols="look key go" rows="1 9 left | 2 4 right | 3 7 left | 4 5 found" /><MathBlock tight>{r`4`}</MathBlock></> },
          { do: <>Look for 13 in the same way. The search ends where there’s no child to go to.</>, why: <><RowTable cols="look key go" rows="1 9 right | 2 12 right_(empty)" /><MathBlock tight>{r`2`}</MathBlock></> },
        ]}
        check={<>13 isn’t in the tree, and it was cheaper to look for than 5. A failed search only ends where the tree ends, and here that’s early.</>}
      />
    ),
  },
  {
    id: "bs-b1", band: 2,
    statement: <>What two numbers are printed? <TreeDraw t={tB1} label="20 at the root; 12 and 30 below; 7 and 16 under 12; 25 and 41 under 30" /></>,
    code: `leaf = lambda k: (k, None, None)
t = (20, (12, leaf(7), leaf(16)), (30, leaf(25), leaf(41)))
seen = 0

def f(t, lo, hi):
    global seen
    if t is None:
        return 0
    seen += 1
    n = lo <= t[0] <= hi
    if t[0] > lo:
        n += f(t[1], lo, hi)
    if t[0] < hi:
        n += f(t[2], lo, hi)
    return n

print(f(t, 14, 26), seen)`,
    answer: r`3,\ \ 5`, verify: "3, 5",
    solution: (
      <Solve
        idea={<><code>f</code> counts the keys between <code>lo</code> and <code>hi</code>. The clever part are the two <code>if</code>s: go left only if the left side <strong>can</strong> hold a fitting key, and right likewise. So whole branches are skipped. <code>seen</code> counts the nodes looked at.</>}
        steps={[
          { do: <>Follow it with lo = 14 and hi = 26.</>, why: <><RowTable cols="node counts left right" rows="20 yes go go | 12 no skip go | 16 yes empty empty | 30 no go skip | 25 yes empty empty" />At 12 the left side is skipped: everything there is below 12. At 30 the right side is.</> },
          { do: <>Counted: 16, 20 and 25. Looked at: five nodes.</>, math: r`3, \qquad 5` },
        ]}
        check={<>The keys 7 and 41 were never looked at. The five are the 3 keys it wants, plus the two just outside on the way down, 12 and 30. That’s why searching for a range is quick in a tree.</>}
      />
    ),
  },
  {
    id: "bs-b2", band: 2, many: true,
    statement: <>A search for 45 in some search tree looked at these keys, in this order. Which lists are possible?</>,
    options: opts(<code>80 20 60 30 50 45</code>, <code>10 90 30 70 25 45</code>, <code>50 12 48 14 45</code>, <code>60 40 55 65 45</code>),
    verify: "A, C",
    solution: (
      <Solve
        idea={<>During a search keep a <strong>window</strong>: where can 45 still be? Going left lowers the top, going right raises the bottom. Every later key must lie inside the window. If one doesn’t, the list is impossible.</>}
        choices={[
          <>Below 80, above 20, below 60, above 30, below 50. Each next key lies inside.</>,
          <>At 30 the search went right, to 70. From then on, every key must be larger than 30. But later comes 25, so this can’t be a search path.</>,
          <>The search goes left at 50, right at 12, left at 48 and right at 14. So the rest must lie between 14 and 48, and 45 does.</>,
          <>At 60 the search went left, to 40. From then on, every key must be below 60. But later comes 65, so this can’t be a search path.</>,
        ]}
        right="A, C"
        check={<>A quick test: split the list into keys above 45 and keys below. The ones above must <strong>fall</strong>, the ones below must <strong>rise</strong>. In A: 80 60 50 and 20 30. In B, below 45 stand 10 30 25: that doesn’t rise.</>}
      />
    ),
  },
  {
    id: "bs-b3", band: 2,
    statement: <>The preorder of a search tree is <code>20 10 5 15 30 25</code>. What is its postorder?</>,
    answer: r`5,\ 15,\ 10,\ 25,\ 30,\ 20`, verify: "5, 15, 10, 25, 30, 20",
    solution: (
      <Solve
        idea={<><strong>Preorder</strong>: root, left, right. <strong>Postorder</strong>: left, right, root. For a search tree the preorder is enough to rebuild it: the first key is the root, and the smaller ones after it are the left side.</>}
        steps={[
          { do: <>Root 20. Smaller: 10 5 15. Larger: 30 25.</> },
          { do: <>Left side: root 10, with 5 on the left and 15 on the right. Right side: root 30, with 25 on the left.</> },
          { do: <>Write it down in postorder: left side, right side, root.</>, math: r`5 \ 15 \ 10 \quad 25 \ 30 \quad 20` },
        ]}
        check={<>Insert the keys in the order of the preorder, and you get this very tree, because every parent arrives before its children. And the postorder must end with the root: 20.</>}
      />
    ),
  },
  {
    id: "bs-b4", band: 2,
    statement: <>How many different search trees hold the keys 1 to 6 with 3 at the root? In how many of those is 4 a leaf?</>,
    answer: r`10,\ \ 4`, verify: "10, 4",
    solution: (
      <Solve
        idea={<>With 3 at the root, the keys 1 and 2 must go left and 4, 5, 6 right. The two sides are independent, so <strong>multiply</strong> their numbers of shapes. Two keys have 2 shapes, three keys have 5.</>}
        steps={[
          { do: <>Choose a shape for the left side and one for the right. Every pair is possible, so multiply.</>, math: r`2 \cdot 5 = 10` },
          { do: <>When is 4 a leaf? On the right side it’s the smallest, so it never has a left child. It must not have a right one either. Go by the top key of the right side.</>, why: <><RowTable cols="top shapes good" rows="4 2 0 | 5 1 1 | 6 2 1" />With 4 on top it has the others below it. With 5 on top it’s a leaf. With 6 on top, 4 and 5 are on the left, and 4 is a leaf only if 5 is above it.<MathBlock tight>{r`2 \cdot (0 + 1 + 1) = 4`}</MathBlock></> },
        ]}
        check={<>The shapes on the right add up: <M>{r`2 + 1 + 2 = 5`}</M>. And the 2 in front stands for the two shapes on the left, which have nothing to do with 4.</>}
      />
    ),
  },
  {
    id: "bs-b5", band: 2,
    statement: <>Delete the root of this search tree, then delete the new root. Both times the next larger key takes the empty place. Which key is at the root now?
      What is the height?<TreeDraw t={tB5} label="50 at the root; 30 and 70 below; 20 and 40 under 30; 60 and 80 under 70; 65 on the right of 60" /></>,
    answer: r`65,\ \ 2`, verify: "65, 2",
    solution: (
      <Solve
        idea={<>When you delete a node with two children, the <strong>next larger</strong> key takes its place, so that the order stays. You find it by going right once and then left as long as you can. If that key has a child, the child moves into its old place.</>}
        steps={[
          { do: <>Delete 50. The next larger: right to 70, left to 60. 60 moves to the root, and its child 65 takes the place under 70.</> },
          { do: <>Delete 60. The next larger: right to 70, left to 65. It’s a leaf, so it simply moves up.</>, why: <><TreeDraw t="65(30(20,40),70(,80))" label="65 at the root; 30 and 70 below; 20 and 40 under 30; 80 on the right of 70" /><MathBlock tight>{r`65, \qquad \text{height } 2`}</MathBlock></> },
        ]}
        check={<>Left to right it reads 20 30 40 65 70 80. The old keys in order, without 50 and 60. So the order is still right.</>}
      />
    ),
  },
  {
    id: "bs-c1", band: 3,
    statement: <>The keys 1 to 7 arrive in a random order, all orders equally likely, and go into a search tree one by one. What is the probability that a search for
      5 looks at 2 on its way?</>,
    hints: [<span key="1">Forget the shape of the tree. What would separate 2 from 5, so that they end up on different sides?</span>, <span key="2">3 or 4 arriving before both of them. And if 5 arrives before 2, then 2 ends up below 5. So look only at 2, 3, 4 and 5.</span>],
    answer: r`\tfrac14`, verify: "1/4",
    technique: "only the order among the keys from 2 to 5 matters: whichever of them arrives first decides",
    solution: (
      <Solve
        idea={<>2 is on the way to 5 exactly if 2 stands <strong>above</strong> 5 in the tree. The keys 2, 3, 4 and 5 all take the same turns until the first of <strong>them</strong> arrives, because every other key is smaller than all four or larger than all four. So everything depends on which of the four comes first.</>}
        steps={[
          { do: <>If 2 is first: 5 goes below it. Good.</> },
          { do: <>If 5 is first: 2 goes below 5. Not good.</> },
          { do: <>If 3 or 4 is first: 2 and 5 go to different sides.</> },
          { do: <>So 2 must be the first of four, and each is equally likely.</>, math: r`\frac14` },
        ]}
        check={<>For neighbours, such as 4 and 5, it gives <M>{r`\frac12`}</M>. That’s right: nothing can separate them, so one of them always stands above the other.</>}
      />
    ),
  },
  {
    id: "bs-c2", band: 3,
    statement: <>In how many of the 720 arrival orders of 1 to 6 is the finished search tree a line, with height 5?</>,
    hints: [<span key="1">What must be true about the first key to arrive, if it isn&rsquo;t to have two children?</span>, <span key="2">It&rsquo;s 1 or 6. Then ask the same about the keys that are left.</span>],
    answer: r`32`, verify: "32",
    technique: "every arrival must be the smallest or the largest of what's left",
    solution: (
      <Solve
        idea={<>A line means that no node has two children. So each arriving key must be the <strong>smallest or the largest</strong> of all that are still to come (itself included). Count the choices from the first key to the last.</>}
        steps={[
          { do: <>Two choices for each of the first five keys, one for the last.</>, math: r`2 \cdot 2 \cdot 2 \cdot 2 \cdot 2 \cdot 1 = 32` },
        ]}
        check={<>With 3 keys it gives <M>{r`2 \cdot 2 = 4`}</M> of the 6 orders. The other two, 2 1 3 and 2 3 1, make the flat tree. As a share, 32 of 720 is about 4%: a random order rarely does this badly.</>}
      />
    ),
  },
  {
    id: "bs-c3", band: 3,
    statement: <>Write the numbers 1, 2, 3, 4 in any order. How many of the 24 orders are the preorder of some search tree? How many of those start with 3?</>,
    hints: [<span key="1">Don&rsquo;t test 24 lists. If a preorder is possible, how many search trees does it belong to?</span>, <span key="2">Exactly one, and every tree has one preorder. So count trees instead.</span>],
    answer: r`14,\ \ 2`, verify: "14, 2",
    technique: "match the lists one to one with the trees, and count the trees",
    solution: (
      <Solve
        idea={<>A search tree has exactly one preorder, and the preorder gives the tree back. So orders that work and trees come in <strong>pairs</strong>. Count the trees with 4 keys, by the key at the root.</>}
        steps={[
          { do: <>Root 1: 0 keys left, 3 right. Root 2: 1 and 2. Root 3: 2 and 1. Root 4: 3 and 0. The numbers of shapes for 0, 1, 2, 3 keys are 1, 1, 2, 5.</>, math: r`1 \cdot 5 + 1 \cdot 2 + 2 \cdot 1 + 5 \cdot 1 = 14` },
          { do: <>Starting with 3 means root 3.</>, math: r`2 \cdot 1 = 2` },
        ]}
        check={<>Which orders fail? Those where after some key a larger one comes and then a smaller one than the first. Such as 2 3 1 4: once 3 has gone to the right of 2, it’s too late for 1.</>}
      />
    ),
  },
  {
    id: "bs-c4", band: 3, many: true,
    statement: <>This tree was built by inserting <code>5 2 8 1 3 7 9</code>. Which other arrival orders build exactly the same tree?
      <TreeDraw t={tC4} label="5 at the root; 2 and 8 below; 1 and 3 under 2; 7 and 9 under 8" /></>,
    options: opts(<code>5 8 9 2 7 3 1</code>, <code>5 2 1 3 8 9 7</code>, <code>5 3 2 8 1 7 9</code>, <code>5 8 7 9 2 3 1</code>),
    hints: [<span key="1">You don&rsquo;t need to build four trees. Which pairs of keys does the picture put in a fixed order?</span>, <span key="2">A parent has to arrive before its children. Nothing else matters.</span>],
    verify: "A, B, D",
    technique: "only parents before children; keys in different branches don't care about each other",
    solution: (
      <Solve
        idea={<>The first key becomes the root. After that, the left side (1, 2, 3) and the right side (7, 8, 9) never meet, so their arrivals can be <strong>mixed</strong> in any way. Inside each side the same again: 2 before 1 and 3, and 8 before 7 and 9.</>}
        choices={[
          <>5 comes first and becomes the root. On the right, 8 comes before 9 and 7. On the left, 2 comes before 3 and 1. So the same tree is built.</>,
          <>5 comes first. On the left, 2 comes before 1 and 3. On the right, 8 comes before 9 and 7. So it’s the same tree again.</>,
          <>3 comes before 2. Then 3 stands on top of the left side.</>,
          <>5 comes first. 8 comes before 7 and 9, and 2 comes before 3 and 1. So this order builds the same tree too.</>,
        ]}
        right="A, B, D"
        check={<>How many orders make this tree? After 5, choose which 3 of the 6 places belong to the left side, and swap 1 with 3 and 7 with 9 freely: <M>{r`\binom63 \cdot 2 \cdot 2 = 80`}</M>.</>}
      />
    ),
  },
];
