import { M } from "@/components/Math";
import { Solve } from "@/components/Solve";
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
      <Solve
        idea={<>In a <strong>B+ tree</strong> the records hang on the leaves only. The nodes above hold <strong>signposts</strong>: keys that tell you which way to go. All leaves are on the same level. So every search walks from the root to a leaf, no more and no less.</>}
        choices={[
          <>Records hang only on the leaves, so a key with a record must stand in one.</>,
          <>The keys stand between the children, like posts between panels. 5 posts separate 6 panels.</>,
          <>That’s the B-tree, without the plus. Here the inner nodes only show the way.</>,
          <>You find out only at the leaf whether the key is there. So both searches go all the way down.</>,
        ]}
        right="A, B, D"
        check={<>Look at the small tree with the root 30 over the leaves 10, 20 and 30, 40. The 30 in the root is only a signpost. The record of 30 hangs on the second leaf, and there the 30 stands again.</>}
      />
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
      <Solve
        idea={<>Start at the root. Compare your key with the signposts, and take the child between them. A key <strong>equal</strong> to a signpost goes to the right. Repeat until you reach a leaf. Only the leaf tells you whether the record exists.</>}
        steps={[
          { do: <>The root is 28. Your key is 28 too, and equal goes right.</> },
          { do: <>The node there is 41. 28 is smaller, so go left.</> },
          { do: <>That’s the leaf 30, 33. You’re at the bottom.</>, math: r`3 \text{ nodes read}` },
          { do: <>The smallest key in this leaf:</>, math: r`30`, why: <>28 isn’t in it. So there’s no record with the key 28.</> },
        ]}
        check={<>How can 28 be a signpost if it isn’t in the tree? It was there once and has been deleted. The signpost stayed, and it still does its job: everything on its left is smaller, everything on its right is at least 28.</>}
      />
    ),
  },
  {
    id: "bp-a3", band: 1,
    statement: <>An inner node has at most 9 children, and a leaf holds at most 8 keys. Give four numbers: the most keys in an inner node, the fewest keys in an inner node that isn&rsquo;t the root, the fewest keys in a leaf that
      isn&rsquo;t the root, and the fewest children of a root that isn&rsquo;t a leaf.</>,
    answer: r`8,\ \ 4,\ \ 4,\ \ 2`, verify: "8, 4, 4, 2",
    solution: (
      <Solve
        idea={<>Two rules to keep apart. For an <strong>inner node</strong> count the children: at least half of the maximum, rounded up. Its keys are always one fewer than its children. For a <strong>leaf</strong> count the keys: at least half, rounded up. The root is excused from being half full.</>}
        steps={[
          { do: <>Most keys in an inner node: 9 children have posts between them.</>, math: r`9 - 1 = 8` },
          { do: <>Fewest: half of 9 children, rounded up, is 5. Those have</>, math: r`5 - 1 = 4 \text{ keys}` },
          { do: <>Fewest keys in a leaf: half of 8.</>, math: r`4` },
          { do: <>The root is the exception: it may be almost empty. Unless it’s a leaf, it needs only</>, math: r`2 \text{ children}` },
        ]}
        check={<>Halve the <strong>children</strong> first and take 1 off afterwards. Here you’d get 4 as well if you halved the 8 keys, but that’s luck. With at most 8 children: half is 4 children, so 3 keys, while half of 7 keys, rounded up, is 4. Wrong.</>}
      />
    ),
  },
  {
    id: "bp-a4", band: 1, many: true,
    statement: <>Two neighbouring leaves have the same parent. The left one ends with 18, and the right one begins with 25. Keys equal to a signpost are on its right. Which numbers could be the signpost between the two?</>,
    options: opts(<>18</>, <>19</>, <>25</>, <>26</>),
    verify: "B, C",
    solution: (
      <Solve
        idea={<>The signpost between two leaves has to send every search to the right side. Everything in the left leaf must be <strong>smaller</strong> than it, and everything in the right leaf at least as <strong>large</strong>. So it must lie above 18 and be at most 25.</>}
        choices={[
          <>Equal goes right. A search for 18 would go to the right leaf, where it isn’t.</>,
          <>18 is smaller, so it goes left. 25 is larger, so it goes right.</>,
          <>The signpost says 25, and the rule is “equal goes right”. So the search for 25 goes to the right leaf, and there it is.</>,
          <>25 is smaller than 26, so a search for 25 would go left, and it isn’t there.</>,
        ]}
        right="B, C"
        check={<>Right after a split you’d see 25, because the first key of the right leaf is copied up. How could a 19 get there? The right leaf once began with 19, and that key was deleted later. The signpost stayed.</>}
      />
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
      <Solve
        idea={<>To insert: search for the place, put the key into the leaf in order. If the leaf now has one key too many, <strong>split</strong> it into two halves and <strong>copy</strong> the first key of the right half up into the parent. The copy is a new signpost.</>}
        steps={[
          { do: <>30 lies between 20 and 45, so it belongs into the middle leaf.</>, math: r`20, \ 25, \ 30, \ 40`, why: <>Four keys, and only three are allowed.</> },
          { do: <>Five keys are one too many for the leaf. So split them, two on each side.</>, math: r`20, 25 \qquad \text{and} \qquad 30, 40` },
          { do: <>Copy the first key of the right half up.</>, math: r`30`, why: <><BTreeDraw t="20 30 45(5 10|20 25|30 40|45 60)" label="After the insert: root 20 30 45; leaves 5 10, 20 25, 30 40, 45 60" /></> },
          { do: <>Count the nodes: the root and four leaves.</>, math: r`5` },
        ]}
        check={<>Before there were 4 nodes, and each split adds exactly one. The root now has 3 keys and 4 children, which is allowed. If it had been full, it would have split as well.</>}
      />
    ),
  },
  {
    id: "bp-b1", band: 2,
    statement: <>A block has 1024 bytes, and 24 of them are taken by a header. A key takes 12 bytes, a pointer to a node 8, and a pointer to a record 10. What is the largest number of children of an inner node in a B+ tree? The
      largest number of keys in a leaf, which also holds one pointer to the next leaf? And the largest number of children of a node in a B-tree, where each key has its record pointer beside it?</>,
    answer: r`50,\ \ 45,\ \ 34`, verify: "50, 45, 34",
    solution: (
      <Solve
        idea={<>How many children fit into a block? Add up what a node needs and set it at most equal to the space. An inner node with <M>{r`p`}</M> children has <M>{r`p`}</M> pointers and <M>{r`p - 1`}</M> keys. A leaf has a key and a record pointer for each record, plus one pointer to the next leaf. A B-tree node carries record pointers as well.</>}
        steps={[
          { do: <>The space without the header.</>, math: r`1024 - 24 = 1000` },
          { do: <>Inner node of the B+ tree.</>, math: r`8p + 12(p - 1) \le 1000 \quad\Rightarrow\quad 20p \le 1012 \quad\Rightarrow\quad p = 50` },
          { do: <>A leaf holds a key and a record pointer for each entry, and one pointer to its neighbour.</>, math: r`(12 + 10)m + 8 \le 1000 \quad\Rightarrow\quad 22m \le 992 \quad\Rightarrow\quad m = 45` },
          { do: <>B-tree node: every key brings its record pointer.</>, math: r`8p + (12 + 10)(p - 1) \le 1000 \quad\Rightarrow\quad 30p \le 1022 \quad\Rightarrow\quad p = 34` },
        ]}
        check={<>Put the last one back: 34 children need <M>{r`8 \cdot 34 + 22 \cdot 33 = 998`}</M> bytes, and 35 would need 1028. So the record pointers cost the B-tree a third of its children. That’s why the plus version is flatter.</>}
      />
    ),
  },
  {
    id: "bp-b2", band: 2,
    statement: <>An inner node has at most 6 children, and a leaf holds at most 5 keys. Up to how many keys can you be certain that the tree has no more than 4 levels, whatever happened to it? And how many keys can a tree with
      4 levels hold at most? A lone leaf counts as 1 level.</>,
    answer: r`161,\ \ 1080`, verify: "161, 1080",
    solution: (
      <Solve
        idea={<>For “certain to have at most 4 levels”, think the other way round: how many keys does a tree with <strong>5</strong> levels need at least, if it’s as thin as allowed? One key fewer, and a fifth level is impossible. For the most keys, fill everything up.</>}
        steps={[
          { do: <>The thinnest nodes: the root has 2 children, all other inner nodes 3 (half of 6), and a leaf has 3 keys (half of 5, rounded up).</> },
          { do: <>Five levels: the root, three more levels of inner nodes, and the leaves.</>, math: r`2 \cdot 3 \cdot 3 \cdot 3 \cdot 3 = 162` },
          { do: <>One fewer isn’t enough for a fifth level.</>, math: r`161` },
          { do: <>The fullest tree with 4 levels: 6 children on three levels, and 5 keys in each leaf.</>, math: r`6 \cdot 6 \cdot 6 \cdot 5 = 1080` },
        ]}
        check={<>Count the factors for the first: one for each step down (4 steps: 2, 3, 3, 3), and then the 3 keys per leaf. With 400 keys, a tree may have 4 or 5 levels. It depends on the order of the inserts and on the deletes.</>}
      />
    ),
  },
  {
    id: "bp-b3", band: 2,
    statement: <>A leaf holds at most 4 keys. When a fifth comes, the leaf is split: 3 keys stay on the left, and 2 go to the new leaf on the right. The keys 1 to 100 arrive one at a time. How many leaves are there in the end if they come
      in rising order? If they come in falling order? And how many leaves are there if you pack the sorted list into full leaves instead?</>,
    answer: r`33,\ \ 49,\ \ 25`, verify: "33, 49, 25",
    solution: (
      <Solve
        idea={<>Follow where the new keys go. If they arrive in rising order, all go into the <strong>last</strong> leaf. In falling order, all go into the <strong>first</strong>. Each split leaves a certain number of keys in the active leaf, and that decides how soon it splits again.</>}
        steps={[
          { do: <>Rising: the fifth key splits the leaf. 3 stay left, 2 go right, and the right one is active. It splits again when it has 5, so after 3 more keys.</>, math: r`5, 8, 11, \ldots, 98 \quad\Rightarrow\quad \frac{98 - 5}{3} + 1 = 32 \text{ splits}` },
          { do: <>It began with one leaf, and each split adds one more.</>, math: r`32 + 1 = 33` },
          { do: <>Falling: the left leaf is active and keeps 3. So it splits after 2 more keys.</>, math: r`5, 7, 9, \ldots, 99 \quad\Rightarrow\quad \frac{99 - 5}{2} + 1 = 48 \text{ splits}, \qquad 48 + 1 = 49 \text{ leaves}` },
          { do: <>Packed full: 4 keys in each.</>, math: r`\frac{100}{4} = 25` },
        ]}
        check={<>Count the keys. Rising: 32 leaves with 3 and the last with 4 make <M>{r`96 + 4 = 100`}</M>. Falling: 48 leaves with 2 and the first with 4 make <M>{r`96 + 4 = 100`}</M>. If you have all the data at the start, sort and pack it: you save half of the leaves.</>}
      />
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
      <Solve
        idea={<>Four questions for every node. Is it <strong>full enough</strong>? Is it <strong>not too full</strong>? Are all leaves on the <strong>same level</strong>? And does every key lie between its <strong>signposts</strong>, with equal keys on the right? Here a leaf needs at least 2 keys (half of 3, rounded up).</>}
        choices={[
          <>The leaf with 5, 10 lies below 18, the one with 20, 25, 30 above it. Everything fits. That 18 isn’t in any leaf is allowed.</>,
          <>The 20 stands in the left leaf, but the signpost is 20, and equal goes right. A search for 20 wouldn’t find it.</>,
          <>The leaf in the middle holds only 15. One key is too few.</>,
          <>Go through it: 5, 9 are below 12, then 12, 15 are below 18, then 18, 20 are below 25. On the right, 25, 30 are below 40, and 40, 50 aren’t. All leaves are on the third level.</>,
        ]}
        right="A, D"
        check={<>The usual slip is to throw out A because of the 18. A signpost only has to separate. It may be the key of a record that was deleted long ago.</>}
      />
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
      <Solve
        idea={<>A range search has two parts. First walk down to the leaf where the range <strong>starts</strong>. Then follow the arrows from leaf to leaf until a key is past the end. You don’t go back up. The records themselves lie in other blocks, one read for each.</>}
        steps={[
          { do: <>Down for 22: at the root 22 is below 30, so left. Then it’s not below 20, so the third child.</>, math: r`30 \to 12, 20 \to \text{leaf } 20, 25 \qquad (3 \text{ nodes})` },
          { do: <>Along the leaves: 30, 35, 40, and then 45, 50, 58. There 50 is past 47, so stop.</>, math: r`3 + 2 = 5 \text{ nodes}` },
          { do: <>The keys in the range are 25, 30, 35, 40 and 45. Each record is in its own block.</>, math: r`5 \text{ more blocks}` },
          { do: <>Add the 5 nodes of the tree and the 5 blocks with the records.</>, math: r`5 + 5 = 10` },
        ]}
        check={<>Why is the last leaf read although it has only one fitting key? Because you can’t know before you look. And the step from 20, 25 to 30, 35, 40 crosses to another parent. The arrow between the leaves doesn’t care.</>}
      />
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
      <Solve
        idea={<>An insert can cause a chain of splits. A <strong>leaf</strong> split <strong>copies</strong> its key up: the key must stay in the leaf, because the record hangs there. An <strong>inner</strong> split <strong>moves</strong> its middle key up: it was only a signpost and isn’t needed below any more.</>}
        steps={[
          { do: <>22 goes into the leaf 20, 25, 30. That’s four keys, so it splits.</>, math: r`20, 22 \qquad \text{and} \qquad 25, 30` },
          { do: <>The first key of the right half is copied up.</>, math: r`25` },
          { do: <>The node above now has the signposts 20, 25, 35, 48 and 5 children. That’s one too many. Three children stay on the left with 20, 25 between them, two go right with 48 between them.</> },
          { do: <>The signpost in the middle is left over and moves up.</>, math: r`35`, why: <><BTreeDraw t="35 60(20 25(5 15|20 22|25 30)|48(35 40|48 52)|75(60 70|75 80))" label="After the insert: root 35 60; below it 20 25, 48 and 75; leaves 5 15, 20 22, 25 30, 35 40, 48 52, 60 70, 75 80" /></> },
          { do: <>The root has 3 children now, which is fine. So nothing else happens.</>, math: r`3 \text{ levels}` },
        ]}
        check={<>Look for the two keys afterwards. 25 stands in a leaf <strong>and</strong> in an inner node: copied. 35 stands in the root and in its leaf, but no longer in the middle row: moved.</>}
      />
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
      <Solve
        idea={<>After a delete, a node may be too empty. First ask a neighbour with the same parent: can you <strong>spare</strong> one? If not, <strong>merge</strong> the two. A merge takes a child away from the parent, so the parent may become too empty as well, and the same question comes up one level higher.</>}
        steps={[
          { do: <>Delete 15. The leaf holds only 10, one too few. Its neighbour 20, 30 has just the minimum and can’t spare any. So merge.</>, math: r`10, 20, 30` },
          { do: <>The signpost 20 between them goes. Their parent now has a single child. It needs 2.</> },
          { do: <>The parent’s neighbour, 50, 65, has 3 children and can spare one. The loan goes through the root: 35 comes down, 50 goes up, and the leaf 35, 45 changes sides.</>, why: <><BTreeDraw t={tB7end} label="Afterwards: root 50; below it 35 and 65; leaves 10 20 30, 35 45, 50 60, 65 70" /></> },
          { do: <>The key in the root, and the number of leaves.</>, math: r`50, \qquad 4` },
        ]}
        check={<>5 leaves before, one merge, so 4. Test the new tree: everything left of 50 is 10, 20, 30, 35, 45. Everything right of it is 50 or more. And the tree keeps its 3 levels, because the root still has two children.</>}
      />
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
      <Solve
        idea={<>The difference in one sentence: a <strong>B-tree</strong> puts every key with its record into just one place, somewhere in the tree. A <strong>B+ tree</strong> puts all records into the leaves and uses copies of keys as signposts. From that you can work out the rest.</>}
        choices={[
          <>Signposts are copies. A B-tree needs none, because its keys do the job themselves.</>,
          <>No record pointers in the inner nodes, so more room for children.</>,
          <>If the key happens to stand in the root, you’re done after one read.</>,
          <>You must go down to the bottom before you can be sure. The key could still be further down.</>,
        ]}
        right="A, B, C"
        check={<>For D take the tree with 20 on top and 10 and 30 below. Searching for 15: it isn’t in the root, but it could be on the left. Only the leaf 10 tells you no. And C sounds like a big advantage, but most keys stand in the bottom row anyway.</>}
      />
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
      <Solve
        idea={<>Five keys, and a leaf holds three. So there’s exactly one split: when the <strong>fourth</strong> key arrives. The fifth finds room. The key that’s copied up is the third smallest of the first four. So all that matters is which key comes <strong>last</strong>.</>}
        steps={[
          { do: <>If 10, 20 or 30 is last, two of these three are among the first four, together with 40 and 50. The third smallest is then</>, math: r`40` },
          { do: <>If 40 or 50 is last, the first four contain 10, 20 and 30. The third smallest is</>, math: r`30` },
          { do: <>So there are 3 good choices for the last key, and the other four can come in any order.</>, math: r`3 \cdot 4! = 3 \cdot 24 = 72` },
        ]}
        check={<>The other orders put 30 into the root: <M>{r`2 \cdot 24 = 48`}</M>. Together <M>{r`72 + 48 = 120`}</M>, all orders. Try one: 50, 40, 20, 10 and then 30. The first four sorted are 10, 20, 40, 50, and the split copies 40.</>}
      />
    ),
  },
  {
    id: "bp-c2", band: 3,
    statement: <>A B+ tree has 57 leaves, and an inner node has at most 5 children. How many keys stand in all its inner nodes together? And how many inner nodes does it have at least?</>,
    hints: [<span key="1">You don&rsquo;t know the shape, and for the first number you don&rsquo;t need it.</span>, <span key="2">An inner node has one key fewer than it has children. Add that up over all inner nodes. How many children are there in all?</span>],
    answer: r`56,\ \ 16`, verify: "56, 16",
    technique: "one signpost stands between each two neighbouring leaves",
    solution: (
      <Solve
        idea={<>Don’t try to draw it. Count children. Every node except the root is a child of exactly one inner node. And every inner node has one key fewer than children. Put the two together, and the shape of the tree drops out.</>}
        steps={[
          { do: <>Children of all inner nodes together: all nodes except the root. With <M>{r`I`}</M> inner nodes and 57 leaves:</>, math: r`I + 57 - 1` },
          { do: <>Keys: one fewer for each inner node.</>, math: r`(I + 57 - 1) - I = 56` },
          { do: <>For the fewest inner nodes, fill them up. Above 57 leaves you need</>, math: r`\lceil 57/5 \rceil = 12` },
          { do: <>Above those 12, and above those 3.</>, math: r`\lceil 12/5 \rceil = 3, \qquad 1 \text{ root}` },
          { do: <>Add up the three levels of inner nodes.</>, math: r`12 + 3 + 1 = 16` },
        ]}
        check={<>See the 56 directly: between each two neighbouring leaves there’s exactly one signpost that separates them, and 57 leaves have 56 gaps between them.</>}
      />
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
      <Solve
        idea={<>Count how nodes come into being. The tree starts as a single leaf. Every split adds one node on the same level. And when the root splits, a <strong>new root</strong> appears on top as well. So compare the numbers now with the start.</>}
        steps={[
          { do: <>Each split adds one leaf. So count how many were added.</>, math: r`14 - 1 = 13 \text{ leaf splits}` },
          { do: <>There are <M>{r`1 + 4 = 5`}</M> inner nodes now. The tree grew from 1 level to 3, so twice a new root appeared on top.</>, math: r`5 - 2 = 3` },
          { do: <>Those 3 came from splitting an inner node.</>, math: r`3` },
        ]}
        check={<>Count all nodes: the first leaf, 13 leaf splits, 3 inner splits and 2 new roots make <M>{r`1 + 13 + 3 + 2 = 19`}</M>. And now there are <M>{r`1 + 4 + 14 = 19`}</M>. A short rule: the number of splits is nodes minus levels, <M>{r`19 - 3 = 16 = 13 + 3`}</M>.</>}
      />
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
      <Solve
        idea={<>Follow the cause of each event. A new level needs a split of the root. That needs a full root <strong>and</strong> a child that split, and so on down. And remember that the shape of a tree depends on its <strong>history</strong>, not only on its keys.</>}
        steps={[
          { do: <>An example against B. Let a leaf hold 2 to 4 keys. Start with this tree and insert 5.</>, why: <><BTreeDraw t={tC4} label="Before: root 50; leaves 10 20 30 40 and 50 60" /></> },
          { do: <>The left leaf becomes 5, 10, 20, 30, 40, too full. It splits. Now delete 5 again: 10, 20 is still half full, so nothing merges.</>, why: <><BTreeDraw t={tC4end} label="After inserting 5 and deleting it: root 30 50; leaves 10 20, 30 40 and 50 60" /></> },
        ]}
        choices={[
          <>The root splits only if it’s full and gets another child. It gets one only if a child below split, and that was full as well. So it goes down to the leaf.</>,
          <>In the example, inserting 5 splits a leaf. Deleting 5 again doesn’t merge the two halves. So you end with three leaves, and you started with two.</>,
          <>A level disappears only when the root is left with one child. That child becomes the root, and the root needn’t be half full. So nothing more follows.</>,
          <>Delete 20 from the tree with the root 20 over 5, 10 and 20, 30, 40. No node is too empty, so nothing changes above. The signpost 20 stays without its key.</>,
        ]}
        right="A, C"
        check={<>Both wrong claims forget the history. B thinks that a delete undoes an insert, and D that a signpost must be a living key. Neither is true.</>}
      />
    ),
  },
];
