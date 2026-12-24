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
      <>
        <p>Each key walks down from the root, left if smaller, right if larger, and stops at the first empty place. 6 goes right of 5, left of 8, left of 7: depth
          3, the deepest.</p>
        <TreeDraw t="5(3(1,4),8(7(6),9))" label="5 at the root; 3 and 8 below; 1 and 4 under 3; 7 and 9 under 8; 6 under 7" />
        <p>The leaves are 1, 4, 6 and 9.</p>
        <p><strong>Check:</strong> read it left to right: 1 3 4 5 6 7 8 9. Sorted, so nothing is misplaced.</p>
      </>
    ),
  },
  {
    id: "bs-a2", band: 1,
    statement: <>A search tree holds 1,000 different keys. What is the smallest height it can have? The largest?</>,
    answer: r`9,\ \ 999`, verify: "9, 999",
    solution: (
      <>
        <p>Height 8 holds at most <M>{r`2^9 - 1 = 511`}</M> keys and height 9 at most 1023, so 9 is the least. The worst is a line: 999.</p>
        <p><strong>Check:</strong> a search looks at one more node than the edges it walks. So the hardest search takes 10 looks in the best tree and 1,000 in the
          worst.</p>
      </>
    ),
  },
  {
    id: "bs-a3", band: 1, many: true,
    statement: <>Which arrival orders of 1 to 5 give a tree of height 4?</>,
    options: opts(<code>1 2 3 4 5</code>, <code>5 1 4 2 3</code>, <code>3 1 2 4 5</code>, <code>1 5 4 2 3</code>),
    verify: "A, B, D",
    solution: (
      <>
        <p>Height 4 with 5 keys is a line, so no node may have two children. That needs every key to be smaller than <em>all</em> the later ones or larger than
          all of them.</p>
        <p><strong>B:</strong> 5 is above everything later, 1 is below, 4 above, 2 below. It zigzags, but it&rsquo;s a line. <strong>D</strong> works the same way.{" "}
          <strong>C</strong> fails at once: 3 has keys on both sides.</p>
        <p><strong>Check:</strong> C gives 3 with 1 and 4 below it, and 2 and 5 below those. Height 2.</p>
      </>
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
      <>
        <p>A left child would be even smaller, so the smallest key has none. In the same way the largest has no <em>right</em> child. But it can have a left one:
          insert 2, then 1, and the largest is the root.</p>
        <p>Inserting walks down until it falls off the tree, and puts the key there.</p>
        <p><strong>Check:</strong> the largest key is always found by going right until you can&rsquo;t.</p>
      </>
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
      <>
        <p>It counts the nodes looked at. For 5: 9, 4, 7, 5. For 13: 9, then 12, then nothing on the right, so it stops after 2 without finding it.</p>
        <p><strong>Check:</strong> a key that isn&rsquo;t there can be cheaper to look for than one that is. The search only ends early where the tree ends.</p>
      </>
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
      <>
        <p>It counts the keys from 14 to 26: 16, 20 and 25. The two <code>if</code>s skip any side that can&rsquo;t hold such a key.</p>
        <p>At 20 it goes both ways. At 12 it skips the left side, since everything there is below 12. At 30 it skips the right. So it looks at 20, 12, 16, 30 and
          25, and never at 7 or 41.</p>
        <p><strong>Check:</strong> looks are the 3 keys it wants, plus the ones just outside on the way down: 12 and 30.</p>
      </>
    ),
  },
  {
    id: "bs-b2", band: 2, many: true,
    statement: <>A search for 45 in some search tree looked at these keys, in this order. Which lists are possible?</>,
    options: opts(<code>80 20 60 30 50 45</code>, <code>10 90 30 70 25 45</code>, <code>50 12 48 14 45</code>, <code>60 40 55 65 45</code>),
    verify: "A, C",
    solution: (
      <>
        <p>Keep a window. Going left lowers the top, going right raises the bottom, and every later key must be inside.</p>
        <p><strong>A:</strong> below 80, above 20, below 60, above 30, below 50. All fit. <strong>B:</strong> after 30 everything must be above 30, and 25
          isn&rsquo;t. <strong>C</strong> fits. <strong>D:</strong> after 60 everything must be below 60, and 65 isn&rsquo;t.</p>
        <p><strong>Check:</strong> split a list into keys above 45 and keys below. The ones above must fall, the ones below must rise. In A: 80 60 50 and 20 30.</p>
      </>
    ),
  },
  {
    id: "bs-b3", band: 2,
    statement: <>The preorder of a search tree is <code>20 10 5 15 30 25</code>. What is its postorder?</>,
    answer: r`5,\ 15,\ 10,\ 25,\ 30,\ 20`, verify: "5, 15, 10, 25, 30, 20",
    solution: (
      <>
        <p>One list is enough here, because the inorder is known: it&rsquo;s the sorted keys. The root is 20. The smaller keys, 10 5 15, are the left side and the
          larger ones, 30 25, the right.</p>
        <p>Left side: root 10, with 5 and 15. Right side: root 30, with 25 on its left. So the postorder is 5 15 10, then 25 30, then 20.</p>
        <p><strong>Check:</strong> insert the keys in preorder and you get the same tree, since every parent arrives before its children.</p>
      </>
    ),
  },
  {
    id: "bs-b4", band: 2,
    statement: <>How many different search trees hold the keys 1 to 6 with 3 at the root? In how many of those is 4 a leaf?</>,
    answer: r`10,\ \ 4`, verify: "10, 4",
    solution: (
      <>
        <p>The keys 1 and 2 go left and 4, 5, 6 go right, whatever happens. Two keys can take 2 shapes and three can take 5: <M>{r`2 \times 5 = 10`}</M>.</p>
        <p>On the right, 4 is the smallest, so it never has a left child. It&rsquo;s a leaf if it has no right child either. If 4 is at the top of its side, it has
          one. If 5 is, 4 is a leaf. If 6 is, then 4 and 5 are to its left, and 4 is a leaf only when 5 is on top. That&rsquo;s 2 shapes of the 5:{" "}
          <M>{r`2 \times 2 = 4`}</M>.</p>
        <p><strong>Check:</strong> the 5 shapes on the right split by their top key as <M>{r`2 + 1 + 2`}</M>, for 4, 5 and 6.</p>
      </>
    ),
  },
  {
    id: "bs-b5", band: 2,
    statement: <>Delete the root of this search tree, then delete the new root. Both times the next larger key takes the empty place. Which key is at the root now?
      What is the height?<TreeDraw t={tB5} label="50 at the root; 30 and 70 below; 20 and 40 under 30; 60 and 80 under 70; 65 on the right of 60" /></>,
    answer: r`65,\ \ 2`, verify: "65, 2",
    solution: (
      <>
        <p>The next key after 50 is the smallest on its right side: go right to 70, then left to 60. It moves to the root, and its only child, 65, takes its old
          place under 70.</p>
        <p>The next key after 60 is now 65, a leaf. It moves up and nothing needs repairing.</p>
        <TreeDraw t="65(30(20,40),70(,80))" label="65 at the root; 30 and 70 below; 20 and 40 under 30; 80 on the right of 70" />
        <p><strong>Check:</strong> left to right it reads 20 30 40 65 70 80: the old keys in order, without 50 and 60.</p>
      </>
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
      <>
        <p>The keys 2, 3, 4 and 5 all take the same turns until the first of <em>them</em> arrives, because keys outside that range are smaller than all four or
          larger than all four.</p>
        <p>If the first is 2, then 5 will go below it, and a search for 5 passes 2. If it&rsquo;s 5, then 2 ends up below 5. If it&rsquo;s 3 or 4, they go to
          different sides. So 2 has to be the first of four, and each is equally likely:</p>
        <MathBlock>{r`P = \frac14.`}</MathBlock>
        <p><strong>Check:</strong> for neighbours, such as 4 and 5, it gives <M>{r`\frac12`}</M>. That&rsquo;s right: nothing can separate them, so one of them is
          always above the other.</p>
      </>
    ),
  },
  {
    id: "bs-c2", band: 3,
    statement: <>In how many of the 720 arrival orders of 1 to 6 is the finished search tree a line, with height 5?</>,
    hints: [<span key="1">What must be true about the first key to arrive, if it isn&rsquo;t to have two children?</span>, <span key="2">It&rsquo;s 1 or 6. Then ask the same about the keys that are left.</span>],
    answer: r`32`, verify: "32",
    technique: "every arrival must be the smallest or the largest of what's left",
    solution: (
      <>
        <p>A root with keys on both sides has two children. So the first key must be the smallest or the largest. The same goes for the next one among the
          remaining keys, and so on. Two choices each time, until the last key, which has no choice:</p>
        <MathBlock>{r`2^5 = 32.`}</MathBlock>
        <p><strong>Check:</strong> with 3 keys that gives 4 orders of the 6. The other two, 2 1 3 and 2 3 1, make the tree of height 1. As a share, 32 of 720 is
          about 4%: a random order rarely does this badly.</p>
      </>
    ),
  },
  {
    id: "bs-c3", band: 3,
    statement: <>Write the numbers 1, 2, 3, 4 in any order. How many of the 24 orders are the preorder of some search tree? How many of those start with 3?</>,
    hints: [<span key="1">Don&rsquo;t test 24 lists. If a preorder is possible, how many search trees does it belong to?</span>, <span key="2">Exactly one, and every tree has one preorder. So count trees instead.</span>],
    answer: r`14,\ \ 2`, verify: "14, 2",
    technique: "match the lists one to one with the trees, and count the trees",
    solution: (
      <>
        <p>A search tree has one preorder, and the preorder gives the tree back, since the inorder is always the sorted list. So possible orders and trees come in
          pairs, and there are 14 trees with 4 keys.</p>
        <p>Starting with 3 means 3 is the root: 1 and 2 on the left (2 shapes), 4 on the right (1 shape). That&rsquo;s 2.</p>
        <p><strong>Check:</strong> the orders that fail are the ones where, after some key, a larger key comes and then a smaller one than the first. In 2 3 1 4,
          once 3 has gone right of 2, it&rsquo;s too late for 1. And <M>{r`5 + 2 + 2 + 5 = 14`}</M> by first number.</p>
      </>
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
      <>
        <p>The first key becomes the root. After that the left and right sides never meet, so their arrivals can be mixed in any way. Inside each side, the same
          again.</p>
        <p>So check three things: 5 first, 2 before 1 and 3, and 8 before 7 and 9. <strong>C</strong> has 3 before 2, which puts 3 on top of that side.</p>
        <p><strong>Check:</strong> how many orders are there in all? After 5, choose which 3 of the 6 places go to the left side, and order 1, 3 and 7, 9 freely:{" "}
          <M>{r`\binom63 \times 2 \times 2 = 80`}</M>.</p>
      </>
    ),
  },
];
