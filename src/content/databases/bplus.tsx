import { BTreeDraw } from "@/components/btreeDraw";
import { opts } from "@/components/opts";
import type { Problem } from "@/components/Practice";

// Practice set for /learn/databases/b-plus-trees. scripts/alg_cases/bplus.py reads the trees below, the same strings
// that are drawn, and runs every insert, delete and search on them.
const r = String.raw;

const tA2 = `28(12 20(4 9|12 15|20 25)|41(30 33|41 44 50))`;
const tA5 = `20 45(5 10|20 25 40|45 60)`;
const tB4A = `18(5 10|20 25 30)`;
const tB4B = `20(5 20|25 30)`;
const tB4C = `15 30(5 10|15|30 35 40)`;
const tB4D = `25(12 18(5 9|12 15|18 20)|40(25 30|40 50))`;
const tB5 = `30(12 20(4 9|12 17|20 25)|45(30 35 40|45 50 58))`;
const tB6 = `60(20 35 48(5 15|20 25 30|35 40|48 52)|75(60 70|75 80))`;
const tB7 = `35(20(10 15|20 30)|50 65(35 45|50 60|65 70))`;
const tB7end = `50(35(10 20 30|35 45)|65(50 60|65 70))`;
const tC4 = `50(10 20 30 40|50 60)`;
const tC4end = `30 50(10 20|30 40|50 60)`;

export const BPLUS_PROBLEMS: Problem[] = [
  {
    id: "bp-a1", band: 1, many: true,
    statement: <>Which are true of every B+ tree?</>,
    options: opts(
      <>Each key that has a record stands in a leaf.</>,
      <>An inner node with 5 keys has 6 children.</>,
      <>An inner node holds pointers to records as well as to its children.</>,
      <>A search for a key that isn&rsquo;t there reads as many nodes as a search for one that is.</>,
    ),
    verify: "A, B, D",
    solution: (
      <>
        <p>A: records hang on the leaves only, so every key with a record must be there. B: one key between each two neighbours. D: both searches go all the way down to a leaf, and all leaves are level.</p>
        <p><strong>C</strong> describes the B-tree, without the plus. The tree <code>30</code> over <code>10 20</code> and <code>30 40</code> has a 30 in its root, and the record of 30 hangs on the second leaf.</p>
        <p><strong>Check:</strong> for B, think of a fence. 6 panels have 5 posts between them.</p>
      </>
    ),
  },
  {
    id: "bp-a2", band: 1,
    statement: (
      <>
        Keys equal to a signpost are on its right. You search for 28. How many nodes are read, and what is the smallest key in the leaf where the search ends?
        <BTreeDraw t={tA2} label="B+ tree: root 28; below it 12 20 and 41; leaves 4 9, 12 15, 20 25, 30 33, 41 44 50" />
      </>
    ),
    answer: r`3,\ \ 30`, verify: "3, 30",
    solution: (
      <>
        <p>28 equals the root&rsquo;s key, so go right. 28 is below 41, so go left. The leaf is <code>30 33</code>: three nodes, and 28 isn&rsquo;t in the table.</p>
        <p><strong>Check:</strong> the 28 in the root is legal all the same. Everything on its left is smaller, everything on its right is at least 28. The key was deleted at some point, and the signpost stayed.</p>
      </>
    ),
  },
  {
    id: "bp-a3", band: 1,
    statement: <>An inner node has at most 9 children, and a leaf holds at most 8 keys. Give four numbers: the most keys in an inner node, the fewest keys in an inner node that isn&rsquo;t the root, the fewest keys in a leaf that
      isn&rsquo;t the root, and the fewest children of a root that isn&rsquo;t a leaf.</>,
    answer: r`8,\ \ 4,\ \ 4,\ \ 2`, verify: "8, 4, 4, 2",
    solution: (
      <>
        <p>9 children have 8 keys between them. Half of 9, rounded up, is 5 children, and those have 4 keys between them. Half of 8 keys is 4. The root needs only 2 children.</p>
        <p><strong>Check:</strong> halve the <em>children</em> of an inner node, then take 1 off. Halving the 8 keys happens to give 4 here as well. With at most 8 children it would go wrong: half of 7 keys, rounded up, is 4, but 4
          children have only 3 keys.</p>
      </>
    ),
  },
  {
    id: "bp-a4", band: 1, many: true,
    statement: <>Two neighbouring leaves have the same parent. The left one ends with 18, and the right one begins with 25. Keys equal to a signpost are on its right. Which numbers could be the signpost between the two?</>,
    options: opts(<>18</>, <>19</>, <>25</>, <>26</>),
    verify: "B, C",
    solution: (
      <>
        <p>All searches for 18 or less must go left, and all for 25 or more must go right. So the signpost is above 18 and at most 25. Both 19 and 25 do that.</p>
        <p><strong>A</strong> would send a search for 18 to the right leaf, where it isn&rsquo;t. <strong>D</strong> would send a search for 25 to the left one.</p>
        <p><strong>Check:</strong> directly after a split you&rsquo;d see 25 there. A 19 is what remains if the right leaf once began with 19 and has lost it.</p>
      </>
    ),
  },
  {
    id: "bp-a5", band: 1,
    statement: (
      <>
        A leaf holds at most 3 keys, and an inner node has at most 4 children. You insert 30. Which key is copied up into the root? And how many nodes does the tree have then?
        <BTreeDraw t={tA5} label="B+ tree: root 20 45; leaves 5 10, 20 25 40, 45 60" />
      </>
    ),
    answer: r`30,\ \ 5`, verify: "30, 5",
    solution: (
      <>
        <p>30 belongs in the middle leaf, which becomes <code>20 25 30 40</code>. That&rsquo;s one too many, so it splits into <code>20 25</code> and <code>30 40</code>. The first key of the new leaf, 30, is copied up. The root now has the
          keys 20 30 45 and 4 children, which is allowed.</p>
        <p><strong>Check:</strong> 4 nodes before and one split make 5. The root&rsquo;s 3 keys fit its 4 children.</p>
      </>
    ),
  },
  {
    id: "bp-b1", band: 2,
    statement: <>A block has 1024 bytes, and 24 of them are taken by a header. A key takes 12 bytes, a pointer to a node 8, and a pointer to a record 10. What is the largest number of children of an inner node in a B+ tree? The
      largest number of keys in a leaf, which also holds one pointer to the next leaf? And the largest number of children of a node in a B-tree, where each key has its record pointer beside it?</>,
    answer: r`50,\ \ 45,\ \ 34`, verify: "50, 45, 34",
    solution: (
      <>
        <p>1000 bytes are left. Inner node with p children: <code>8p + 12(p − 1) ≤ 1000</code>, so <code>20p ≤ 1012</code> and p = 50.</p>
        <p>Leaf with m keys: <code>22m + 8 ≤ 1000</code>, so <code>22m ≤ 992</code> and m = 45.</p>
        <p>B-tree: <code>8p + 22(p − 1) ≤ 1000</code>, so <code>30p ≤ 1022</code> and p = 34.</p>
        <p><strong>Check:</strong> the B-tree node with 34 children takes <code>272 + 726 = 998</code> bytes, and with 35 it would take 1028. The record pointers cost it about a third of its children.</p>
      </>
    ),
  },
  {
    id: "bp-b2", band: 2,
    statement: <>An inner node has at most 6 children, and a leaf holds at most 5 keys. Up to how many keys can you be certain that the tree has no more than 4 levels, whatever happened to it? And how many keys can a tree with
      4 levels hold at most? A lone leaf counts as 1 level.</>,
    answer: r`161,\ \ 1080`, verify: "161, 1080",
    solution: (
      <>
        <p>Turn the first question round: how many keys does a <em>fifth</em> level need? At least 2 children for the root, 3 for the nodes on the next three levels, and 3 keys in each leaf: <code>2 · 3 · 3 · 3 · 3 = 162</code>. So up to
          161 keys, there can&rsquo;t be a fifth level.</p>
        <p>Full with 4 levels: <code>6 · 6 · 6 · 5 = 1080</code>.</p>
        <p><strong>Check:</strong> in between it depends on the order of arrival and on the deletes. With 400 keys, a tree may have 4 levels or 5.</p>
      </>
    ),
  },
  {
    id: "bp-b3", band: 2,
    statement: <>A leaf holds at most 4 keys. When a fifth comes, the leaf is split: 3 keys stay on the left, and 2 go to the new leaf on the right. The keys 1 to 100 arrive one at a time. How many leaves are there in the end if they come
      in rising order? If they come in falling order? And how many leaves are there if you pack the sorted list into full leaves instead?</>,
    answer: r`33,\ \ 49,\ \ 25`, verify: "33, 49, 25",
    solution: (
      <>
        <p>Rising: everything goes into the last leaf. The first split comes with key 5 and leaves 2 keys there. Then every third key splits again: 5, 8, 11, …, 98. That&rsquo;s 32 splits, so 33 leaves.</p>
        <p>Falling: everything goes into the first leaf, which keeps 3 keys at a split. So every second arrival splits: number 5, 7, 9, …, 99. That&rsquo;s 48 splits and 49 leaves.</p>
        <p>Packed: <code>100 / 4 = 25</code>.</p>
        <p><strong>Check:</strong> count the keys. <code>32 · 3 + 4 = 100</code> and <code>48 · 2 + 4 = 100</code>.</p>
      </>
    ),
  },
  {
    id: "bp-b4", band: 2, many: true,
    statement: <>In these trees, an inner node has at most 3 children, and a leaf holds at most 3 keys. Keys equal to a signpost are on its right. Which trees obey all the rules?</>,
    options: opts(
      <BTreeDraw t={tB4A} max={175} label="root 18; leaves 5 10 and 20 25 30" />,
      <BTreeDraw t={tB4B} max={155} label="root 20; leaves 5 20 and 25 30" />,
      <BTreeDraw t={tB4C} max={205} label="root 15 30; leaves 5 10, 15 and 30 35 40" />,
      <BTreeDraw t={tB4D} max={300} label="root 25; below it 12 18 and 40; leaves 5 9, 12 15, 18 20, 25 30, 40 50" />,
    ),
    verify: "A, D",
    solution: (
      <>
        <p>A: the 18 isn&rsquo;t in any leaf, and it doesn&rsquo;t have to be. It lies above 10 and not above 20, so every search ends in the right place. D: go through the leaves and compare each with the signposts around it. All
          fits.</p>
        <p><strong>B</strong> has a 20 to the left of the signpost 20. A search for 20 goes right and doesn&rsquo;t find it. <strong>C</strong> has a leaf with a single key, and half of 3, rounded up, is 2.</p>
        <p><strong>Check:</strong> four questions settle any such tree: is each node full enough, is none too full, are all leaves level, and does every key sit between its signposts?</p>
      </>
    ),
  },
  {
    id: "bp-b5", band: 2,
    statement: (
      <>
        You want all records with keys from 22 to 47. How many nodes of the tree are read? Each record lies in a block of its own. So how many blocks are read in all?
        <BTreeDraw t={tB5} label="B+ tree: root 30; below it 12 20 and 45; leaves 4 9, 12 17, 20 25, 30 35 40, 45 50 58" />
      </>
    ),
    answer: r`5,\ \ 10`, verify: "5, 10",
    solution: (
      <>
        <p>Down to where 22 would be: root, <code>12 20</code>, leaf <code>20 25</code>. Then along the leaves: <code>30 35 40</code>, and <code>45 50 58</code>, where 50 says stop. That&rsquo;s <code>3 + 2 = 5</code> nodes.</p>
        <p>The keys found are 25, 30, 35, 40 and 45. Five records in five blocks: <code>5 + 5 = 10</code>.</p>
        <p><strong>Check:</strong> the step from the leaf <code>20 25</code> to the next one leads to another parent. The arrow between the leaves doesn&rsquo;t care, so nobody has to climb back to the root.</p>
      </>
    ),
  },
  {
    id: "bp-b6", band: 2,
    statement: (
      <>
        A leaf holds at most 3 keys, and an inner node has at most 4 children. When an inner node has 5, three stay on the left and two go right. You insert 22. Which key is copied up out of a leaf? Which key is moved up out of an inner
        node? And how many levels does the tree have afterwards, with the leaves as one of them?
        <BTreeDraw t={tB6} label="B+ tree: root 60; below it 20 35 48 and 75; leaves 5 15, 20 25 30, 35 40, 48 52, 60 70, 75 80" />
      </>
    ),
    answer: r`25,\ \ 35,\ \ 3`, verify: "25, 35, 3",
    solution: (
      <>
        <p>The leaf becomes <code>20 22 25 30</code> and splits into <code>20 22</code> and <code>25 30</code>. So 25 is copied up. The node above now has the keys <code>20 25 35 48</code> and 5 children.</p>
        <p>Three children stay on the left, with the keys <code>20 25</code> between them. Two go right, with <code>48</code> between them. The 35 is left over and moves up. The root becomes <code>35 60</code> with 3 children, so nothing
          else happens: still 3 levels.</p>
        <p><strong>Check:</strong> 25 now stands in a leaf and in an inner node. 35 stands in the root and in its leaf <code>35 40</code>, but no longer in the middle row.</p>
      </>
    ),
  },
  {
    id: "bp-b7", band: 2,
    statement: (
      <>
        A leaf holds 2 to 3 keys, and an inner node has 2 to 4 children. A node that&rsquo;s too empty borrows from a neighbour with the same parent if one can spare something, and merges otherwise. You delete 15. Which key is in the root
        afterwards, and how many leaves are there?
        <BTreeDraw t={tB7} label="B+ tree: root 35; below it 20 and 50 65; leaves 10 15, 20 30, 35 45, 50 60, 65 70" />
      </>
    ),
    answer: r`50,\ \ 4`, verify: "50, 4",
    solution: (
      <>
        <p>The leaf is left with 10 alone. Its only neighbour with the same parent, <code>20 30</code>, can&rsquo;t spare a key. So they merge into <code>10 20 30</code>, and the signpost 20 goes. Now their parent has only one child.</p>
        <p>The neighbour of that parent has 3 children and can spare one. The loan goes through the root: 35 comes down, 50 goes up, and the leaf <code>35 45</code> changes sides.</p>
        <BTreeDraw t={tB7end} label="Afterwards: root 50; below it 35 and 65; leaves 10 20 30, 35 45, 50 60, 65 70" />
        <p><strong>Check:</strong> 5 leaves and one merge make 4. The tree keeps its 3 levels, because the root still has two children.</p>
      </>
    ),
  },
  {
    id: "bp-b8", band: 2, many: true,
    statement: <>A B-tree and a B+ tree are built on the same keys, with the same blocks and the same sizes of keys and pointers. In the B-tree, each key has its record pointer beside it, in every node. Which are true?</>,
    options: opts(
      <>The B-tree holds each key once. In the B+ tree, a key can stand in a leaf and in an inner node too.</>,
      <>An inner node of the B+ tree has room for at least as many children.</>,
      <>In the B-tree, a search for a key that&rsquo;s there can end above the bottom row.</>,
      <>In the B-tree, a search for a key that isn&rsquo;t there can end above the bottom row.</>,
    ),
    verify: "A, B, C",
    solution: (
      <>
        <p>A: signposts are copies, and a B-tree needs none, since its keys do that job themselves. B: no record pointers in the inner nodes, so there&rsquo;s more room for children. C: a key in the root costs one read.</p>
        <p><strong>D</strong>: with <code>20</code> over <code>10</code> and <code>30</code>, a search for 15 isn&rsquo;t over at the root. 15 could still be further down. Only at the bottom do you know that it isn&rsquo;t there.</p>
        <p><strong>Check:</strong> C sounds like an advantage of the B-tree. But most keys stand in the bottom row anyway, and wider nodes can save a whole level.</p>
      </>
    ),
  },
  {
    id: "bp-c1", band: 3,
    statement: <>The keys 10, 20, 30, 40 and 50 arrive in some order in an empty B+ tree. A leaf holds at most 3 keys, and when a fourth comes it&rsquo;s split two and two. In how many of the 120 possible orders is 40 the key in the root
      in the end?</>,
    hints: [<span key="1">How many splits can there be with five keys? When does the first one come?</span>, <span key="2">The split looks at the first four keys in sorted order. So which arrival decides everything?</span>],
    answer: "72", verify: "72",
    technique: "ask which arrivals can change the outcome",
    solution: (
      <>
        <p>The only split comes with the fourth key. The fifth finds a leaf with 2 keys and fits in. At the split, the third smallest of the first four is copied up. So all that matters is which key comes <em>last</em>.</p>
        <p>If 10, 20 or 30 is last, only two of these three are among the first four, so the third smallest of the first four is 40. If 40 or 50 is last, it&rsquo;s 30.</p>
        <p>3 choices for the last key, and the other four in any order: <code>3 · 24 = 72</code>.</p>
        <p><strong>Check:</strong> the other <code>2 · 24 = 48</code> orders put 30 in the root, and <code>72 + 48 = 120</code>.</p>
      </>
    ),
  },
  {
    id: "bp-c2", band: 3,
    statement: <>A B+ tree has 57 leaves, and an inner node has at most 5 children. How many keys stand in all its inner nodes together? And how many inner nodes does it have at least?</>,
    hints: [<span key="1">You don&rsquo;t know the shape, and for the first number you don&rsquo;t need it.</span>, <span key="2">An inner node has one key fewer than it has children. Add that up over all inner nodes. How many children are there in all?</span>],
    answer: r`56,\ \ 16`, verify: "56, 16",
    technique: "one signpost stands between each two neighbouring leaves",
    solution: (
      <>
        <p>Every node except the root is a child of exactly one inner node. So all inner nodes together have (all nodes − 1) children. Each has one key fewer than children, so the keys are (all nodes − 1) − (inner nodes). That&rsquo;s the
          number of leaves − 1, which is 56, whatever the shape.</p>
        <p>Fewest inner nodes: fill them up. <code>57 / 5</code> gives 12 nodes, <code>12 / 5</code> gives 3, and one root: <code>12 + 3 + 1 = 16</code>.</p>
        <p><strong>Check:</strong> those 16 nodes have <code>57 + 12 + 3 = 72</code> children, and <code>72 − 16 = 56</code>. Or look at the leaves: between each two neighbours there&rsquo;s exactly one signpost that separates them.</p>
      </>
    ),
  },
  {
    id: "bp-c3", band: 3,
    statement: <>A B+ tree was built from nothing by inserts alone, without a single delete. Now it has a root, 4 nodes below it, and 14 leaves below those. How many times was a leaf split? And how many times was an inner node split, the root
      included?</>,
    hints: [<span key="1">Neither the keys nor the order matter. What does one split do to the number of nodes?</span>, <span key="2">There are two ways for a new inner node to appear: an inner node splits, or the tree gets a new root on top.</span>],
    answer: r`13,\ \ 3`, verify: "13, 3",
    technique: "count what a split adds, and read the history off the shape",
    solution: (
      <>
        <p>It began with one leaf, and each leaf split adds one more. So 13 leaf splits.</p>
        <p>There are 5 inner nodes. The tree went from 1 level to 3, so 2 of them appeared as a new root. The other 3 came from splitting an inner node.</p>
        <p><strong>Check:</strong> each split adds a node, and so does each new root. <code>1 + 13 + 3 + 2 = 19</code> nodes, and <code>1 + 4 + 14 = 19</code>. In short: splits are nodes minus levels, <code>19 − 3 = 16</code>.</p>
      </>
    ),
  },
  {
    id: "bp-c4", band: 3, many: true,
    statement: <>Nodes split, borrow and merge as on this page, and signposts change only then. The tree has several levels, and all keys are different. Which are always true?</>,
    hints: [<span key="1">For each claim, look for a tiny tree that breaks it: two leaves are often enough.</span>, <span key="2">When does a level come or go? Follow the chain of splits, or of merges, up to the root.</span>],
    options: opts(
      <>If an insert gives the tree a new level, every node that it passed on its way down was full.</>,
      <>If you insert a new key and then delete it again, you have the old tree back.</>,
      <>A single delete takes away at most one level.</>,
      <>Every key in an inner node also stands in a leaf.</>,
    ),
    verify: "A, C",
    technique: "a level changes only at the root, and only after a chain that reaches it",
    solution: (
      <>
        <p>A: the root splits only if it was full and one of its children split. That child split only if it was full too, and so on down to the leaf. C: a level goes only when the root is left with one child. That child becomes the root, and it
          needn&rsquo;t be half full, so nothing else follows.</p>
        <p><strong>B</strong>: let a leaf hold 2 to 4 keys. Insert 5 into the first tree below, and its left leaf splits into <code>5 10 20</code> and <code>30 40</code>. Delete 5 again, and <code>10 20</code> is still half full. So nothing
          merges, and you end with the second tree.</p>
        <BTreeDraw t={tC4} label="Before: root 50; leaves 10 20 30 40 and 50 60" />
        <div style={{ height: 14 }} />
        <BTreeDraw t={tC4end} label="After inserting 5 and deleting it: root 30 50; leaves 10 20, 30 40 and 50 60" />
        <p><strong>D</strong>: in the tree <code>20</code> over <code>5 10</code> and <code>20 30 40</code>, delete 20. Nothing is too empty, and the
          signpost 20 stays without its key.</p>
        <p><strong>Check:</strong> both false claims forget that a tree has a history. Its shape doesn&rsquo;t follow from its keys alone.</p>
      </>
    ),
  },
];
