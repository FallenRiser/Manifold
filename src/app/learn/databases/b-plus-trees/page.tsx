import Link from "next/link";
import { M, MathBlock } from "@/components/Math";
import { LessonHeader, Callout, Proof, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { PredictPrompt } from "@/components/PredictPrompt";
import { Worked } from "@/components/Worked";
import { Practice } from "@/components/Practice";
import { BTreeDraw } from "@/components/btreeDraw";
import { LeafSplitLab } from "@/components/labs/LeafSplitLab";
import { PYTHON_SETUP } from "@/lib/runtimeSetup";
import { BPLUS_PROBLEMS } from "@/content/databases/bplus";

export const metadata = {
  title: "B+ trees — Manifold",
  description:
    "The index that repairs itself. Signposts and leaves, half-full nodes, how a leaf split copies a key and an inner split moves one, borrowing and merging, order from the block size, how many keys fit in how many levels, range searches, and the B-tree beside it. A tree to feed and starve, four worked examples and a graded problem set.",
};

const SKY = "var(--c-metrics)";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const cell: React.CSSProperties = { textAlign: "left", padding: "8px 16px 8px 0", verticalAlign: "top", lineHeight: 1.55, borderBottom: "1px solid var(--border)" };
const headCell: React.CSSProperties = { ...cell, borderBottom: "1.5px solid var(--border-strong)" };
const r = String.raw;

export default function BPlusTreesPage() {
  return (
    <article>
      <LessonHeader
        chips={[{ label: "Databases", color: SKY }, { label: "Core idea", color: SKY }]}
        time="about 60 minutes, and the practice is most of it"
        title={<>B+ trees</>}
        intro={<>The index you built last night is sorted and tightly packed. This morning a thousand new orders arrive, and most of them want a place in the middle. How does it stay fast?</>}
      />

      <div className="lesson">
        <h2>Signposts above, data below</h2>
        <p>
          A <strong>B+ tree</strong> is an index with several levels that repairs itself. It&rsquo;s a{" "}
          <Link href="/learn/programming-and-algorithms/binary-search-trees" style={link}>search tree</Link> with many children per node, and each node fills one block. So looking at a node is one read. There are two
          kinds of node:
        </p>
        <ul>
          <li>An <strong>inner node</strong> holds keys and pointers to its children, nothing else. Its keys are <strong>signposts</strong>. One stands between each two children, so 4 children need 3 keys.</li>
          <li>A <strong>leaf</strong> holds the entries themselves: each key with a pointer to its record. It also points to the next leaf, so the whole bottom row can be read in sorted order.</li>
        </ul>
        <BTreeDraw
          t={tMain}
          label="B+ tree: root 40; below it 15 28 and 55; leaves 4 9, 15 21, 28 33 36, 40 47, 55 62 70. The way to 33 is coloured."
          tone={(k, path) => (k === 33 && path === "02" ? "on" : path === "" || path === "0" || path === "02" ? "soft" : undefined)}
          edgeTone={(path) => (path === "0" || path === "02" ? "on" : undefined)}
        />
        <p>
          You look for 33. It&rsquo;s below 40, so go left. It&rsquo;s above 28, so take the last child. Three nodes read. The rule at a signpost: smaller keys go left, larger ones go right, and{" "}
          <strong>a key equal to the signpost goes right</strong>. (A few books send it left. A question should tell you.)
        </p>

        <h2>Half full, and every leaf level</h2>
        <p>
          Two rules keep it fast. Every leaf is at the same depth, so every search costs the same few reads. And every node except the root is <strong>at least half full</strong>, so there are never many levels. Let an
          inner node have at most <M>p</M> children, and a leaf at most <M>m</M> keys:
        </p>
        <div style={{ overflowX: "auto", overflowY: "hidden", margin: "1.2rem 0" }}>
          <table style={{ borderCollapse: "collapse", fontSize: 14.5, minWidth: 470 }}>
            <thead><tr>{["", "most", "fewest", "if it's the root"].map((h) => <th key={h} style={headCell}>{h}</th>)}</tr></thead>
            <tbody>
              <tr><td style={cell}>inner node</td><td style={cell}><M>p</M> children, <M>{r`p - 1`}</M> keys</td><td style={cell}><M>{r`\lceil p/2 \rceil`}</M> children, one key fewer</td><td style={cell}>2 children, 1 key</td></tr>
              <tr><td style={cell}>leaf</td><td style={cell}><M>m</M> keys</td><td style={cell}><M>{r`\lceil m/2 \rceil`}</M> keys</td><td style={cell}>1 key will do</td></tr>
            </tbody>
          </table>
        </div>
        <p>
          The brackets <M>{r`\lceil\ \rceil`}</M> mean: round up. With <M>{r`p = 5`}</M>, an inner node has 3 to 5 children. Halve the <em>children</em>, then take 1 off for the keys. Books use the word{" "}
          <strong>order</strong> for <M>p</M>, for the most keys, or for half of that. So find the definition first, and turn it into <M>p</M> and <M>m</M>.
        </p>

        <PredictPrompt
          accent={SKY}
          prompt={<>A leaf is full, and so is the node above it, which is the root. One more key arrives for that leaf. Where does the tree get its new level?</>}
          options={["At the bottom, under the full leaf", "At the top, above the old root", "Nowhere, a neighbour takes the key"]}
          nudge="Locked in. The lab opens on exactly this tree. Put 15 in."
        />

        <LabFrame
          accent={SKY}
          tryThis={<>Put 15 in and go step by step. One key is <em>copied</em> up and another is <em>moved</em> up. Which, and why? Then take keys out until the tree loses a level again. Can you get one leaf deeper than
            the others?</>}
          insight={<>You can&rsquo;t. A full node splits sideways, so its two halves are equally deep. A new level appears only on top, when the root itself splits, and then every leaf is one deeper at once. A level also goes at
            the top, when the root has a single child left.</>}
        >
          <LeafSplitLab />
        </LabFrame>

        <h2>Too full: split, and tell the parent</h2>
        <p>
          To insert, search for the leaf and put the key in. If the leaf now has <M>{r`m + 1`}</M> keys, cut it in two. The parent gets one more child, so it also needs one more signpost. If that makes the parent too full, cut
          the parent in the same way, and so on upwards. If there&rsquo;s an odd one, the left half keeps it here. Books differ on that too.
        </p>
        <Callout color={SKY} title="Copied up, or moved up?">
          <p>
            When a <strong>leaf</strong> splits, the first key of its right half is <strong>copied</strong> up. It must stay in the leaf as well, because its record hangs there.
          </p>
          <p style={{ marginBottom: 0 }}>
            When an <strong>inner node</strong> splits, the key between the two halves is <strong>moved</strong> up. It was only a signpost, and now it stands between the halves, one level higher. Leave a copy below and
            you&rsquo;d have a key without a child to go with it.
          </p>
        </Callout>

        <h2>Too empty: borrow first, then merge</h2>
        <p>
          To delete, take the key out of its leaf. If the leaf is still half full, you&rsquo;re done. A signpost with the same number may stay, since it still sends every search the right way. That&rsquo;s why{" "}
          <strong>a key in an inner node doesn&rsquo;t prove that the key exists</strong>. Only a leaf does.
        </p>
        <p>If the leaf is too empty, ask its neighbours <em>with the same parent</em>, the left one first:</p>
        <ol>
          <li><strong>Borrow.</strong> A neighbour with more than the minimum hands over its nearest key. The signpost between the two becomes the first key of the right one.</li>
          <li><strong>Merge.</strong> If neither can spare a key, two leaves become one, and the signpost between them goes. The parent has lost a child, and may now be too empty itself.</li>
        </ol>
        <p>
          Between inner nodes, both go <em>through</em> the parent. To borrow, the signpost between them comes down, the neighbour&rsquo;s nearest key takes its place, and one child changes sides. To merge, the signpost comes down and
          stands between the two halves. And if the root is left with a single child, that child becomes the root.
        </p>

        <h2>The block decides how many children</h2>
        <p>
          Let a block have <M>B</M> bytes. A key takes <M>k</M> of them, the address of a node <M>a</M>, and a pointer to a record <M>r</M>. An inner node and a leaf must each fit in one block:
        </p>
        <MathBlock>{r`p\,a + (p - 1)\,k \le B \qquad m\,(k + r) + a \le B`}</MathBlock>
        <p>
          An inner node has one key fewer than addresses. A leaf has a pair for each key, plus one address for the next leaf. Take the largest whole number that fits. So <M>p</M> and <M>m</M> are usually different, and in real
          systems they run into the hundreds.
        </p>

        <h2>Levels are what you pay</h2>
        <p>
          A search reads one node per level, and then one more block for the record. Here <strong>levels</strong> counts the nodes on the way, so a lone leaf is 1 level. Many books say <strong>height</strong> and count the steps, which
          is one less. A tree with <M>L</M> levels, two or more, holds
        </p>
        <MathBlock>{r`\text{at most } p^{L-1}\, m \text{ keys} \qquad \text{at least } 2\,\lceil p/2 \rceil^{L-2}\, \lceil m/2 \rceil \text{ keys}`}</MathBlock>
        <p>
          For the most, every inner level multiplies by <M>p</M>. For the fewest, the root gives 2, the other inner levels half of <M>p</M>, and the leaves are half full. With <M>{r`p = m = 200`}</M>, three levels hold between
          20,000 and 8 million keys.
        </p>
        <p>
          Turn it round for a given number of keys. The <em>smallest</em> number of levels is the first whose &ldquo;at most&rdquo; reaches it. The <em>largest</em> is the last whose &ldquo;at least&rdquo; doesn&rsquo;t exceed it.
        </p>
        <p>
          A <strong>range</strong> goes down only once, to its lower end. Then it follows the leaves until it meets a key above the upper end. That costs one read per level, plus one for each further leaf.
        </p>

        <h2>What the plus is for</h2>
        <p>
          In the older <strong>B-tree</strong>, every key stands in the tree exactly once, with its record pointer beside it, in inner nodes too. So all its nodes, with at most <M>p</M> children, must satisfy
        </p>
        <MathBlock>{r`p\,a + (p - 1)(k + r) \le B`}</MathBlock>
        <p>
          The record pointers take room, so fewer children fit. With <M>L</M> levels and <M>{r`p - 1`}</M> keys in every node, a B-tree holds <M>{r`p^L - 1`}</M> keys.
        </p>
        <div style={{ overflowX: "auto", overflowY: "hidden", margin: "1.2rem 0" }}>
          <table style={{ borderCollapse: "collapse", fontSize: 14.5, minWidth: 470 }}>
            <thead><tr>{["", "B+ tree", "B-tree"].map((h) => <th key={h} style={headCell}>{h}</th>)}</tr></thead>
            <tbody>
              {[["record pointers", "in the leaves only", "beside every key, in every node"], ["a key that's there", "read all levels", "can stop higher up"], ["a key that isn't", "read all levels", "read all levels"], ["children per block", "more, so often fewer levels", "fewer"], ["ranges", "along the leaves", "up and down the tree"]].map((row) => (
                <tr key={row[0]}>{row.map((c, i) => <td key={i} style={cell}>{c}</td>)}</tr>
              ))}
            </tbody>
          </table>
        </div>

        <h2>The order of arrival shapes the tree</h2>
        <p>The same keys in another order give another tree. Here&rsquo;s the whole insert. It first builds a small tree and prints it, one line per level. Then it counts the leaves for 10,000 keys that arrive in three different orders:</p>
        <CodeBlock setup={PYTHON_SETUP} fromScratch={codeInsert} />
        <CodeOutput>{outInsert}</CodeOutput>
        <p>
          Rising keys always hit the last leaf. Each split leaves a half-full leaf behind, and no key ever comes back to it. Shuffled keys keep filling the gaps. So if your data is already sorted, don&rsquo;t insert
          it key by key. <strong>Pack</strong> it: fill one leaf after another, use the first key of every leaf but the first as signposts, and build each level from the one below. The number of leaves is then the number of
          keys divided by <M>m</M>, rounded up. If the last node of a level comes out too empty, it shares with its neighbour.
        </p>

        <h2>Four worked examples</h2>

        <Worked
          n={1}
          accent={SKY}
          verify="26, 23"
          title="From the block to the tree"
          technique="p addresses but p − 1 keys, and one address extra in a leaf"
          given={<>A block has 512 bytes. A key takes 14 bytes, the address of a node 6, and a pointer to a record 8. How many children can an inner node have at most? How many keys can a leaf hold at most, if it also stores the address
            of the next leaf?</>}
          read={<>Two kinds of node, two different sums. Each must stay within 512.</>}
          plan={<>Write down what lies in each node, collect the unknown on one side, divide, and round down. Rounding up would overflow the block.</>}
          steps={[
            { math: r`6p + 14(p - 1) \le 512`, why: <>An inner node with p children has only p − 1 keys between them.</> },
            { math: r`20p \le 526 \qquad p = 26`, why: <>The missing key moves to the right as +14. 20 · 26 = 520 fits, and 20 · 27 = 540 doesn&rsquo;t.</> },
            { math: r`(14 + 8)\,m + 6 \le 512`, why: <>In a leaf, each key comes with a record pointer. One address leads to the next leaf.</> },
            { math: r`22m \le 506 \qquad m = 23`, why: <>22 · 23 is exactly 506, so this leaf is filled to the last byte.</> },
          ]}
          answer={<>26 children in an inner node, 23 keys in a leaf.</>}
          check={<>Fill them: <code>26 · 6 + 25 · 14 = 506</code>. A 27th child with its key would need 20 bytes more, and only 6 are free.</>}
          trap={<>Dividing 512 by 20. That gives 25.6, so 25 children, and wastes a place because the last child needs no key after it.</>}
        />

        <Worked
          n={2}
          accent={SKY}
          verify="4, 5"
          title="How tall can it be?"
          technique="fill it for the fewest levels, starve it for the most"
          given={<>An inner node has at most 5 children, and a leaf holds at most 4 keys. The tree has 120 keys. What are the smallest and the largest number of levels it can have, if a lone leaf counts as 1 level?</>}
          read={<>The number of keys doesn&rsquo;t fix the number of levels. It depends on how full the nodes are.</>}
          plan={<>List the most keys and the fewest keys for 1, 2, 3, … levels. Then see between which of them 120 lies. Logarithms are the slow way, and they get the root wrong.</>}
          steps={[
            { math: r`\text{most: } 4,\ 20,\ 100,\ 500`, why: <>Full nodes: 4 keys, then 5 times as many with each level. 100 is too few, so 3 levels can&rsquo;t hold 120. It takes 4.</> },
            { math: r`\text{fewest: } 2 \cdot 2 = 4,\ \ 12,\ \ 36,\ \ 108,\ \ 324`, why: <>From 2 levels on. The root has 2 children, a leaf 2 keys, and each inner level in between multiplies by 3, which is half of 5, rounded up.</> },
            { why: <>5 levels need at least 108 keys, and there are 120. 6 levels would need 324. So at most 5.</> },
          ]}
          answer={<>4 levels at least, 5 at most.</>}
          check={<>The tree with 5 levels and 108 keys: <code>2 · 3 · 3 · 3 = 54</code> leaves with 2 keys each. 120 keys are 12 more, and there&rsquo;s plenty of room for them.</>}
          trap={<>Giving the root 3 children as well. Then 5 levels would seem to need <code>3 · 3 · 3 · 3 · 2 = 162</code> keys, and you&rsquo;d answer 4 and 4.</>}
        />

        <Worked
          n={3}
          accent={SKY}
          verify="4, 3"
          title="Eight keys, one after the other"
          technique="only a full leaf makes work, so follow the splits"
          given={<>A leaf holds at most 3 keys, and an inner node has at most 3 children. A node that&rsquo;s too full is split into equal halves. The keys 50, 20, 70, 30, 60, 80, 10 and 25 arrive in this order in an empty tree. How many
            splits happen, and how many levels does the tree have in the end?</>}
          read={<>Splits of leaves and of inner nodes both count.</>}
          plan={<>Redraw only when something splits. In between, a key drops into a leaf and nothing else changes.</>}
          steps={[
            { why: <>50, 20 and 70 fill the first leaf. 30 makes it <code>20 30 50 70</code>, so it splits. 50 is copied up and becomes the root. <BTreeDraw t={tW3a} label="root 50; leaves 20 30 and 50 70" /></> },
            { why: <>60 fits. 80 makes the right leaf <code>50 60 70 80</code>. Second split, and 70 is copied up. <BTreeDraw t={tW3b} label="root 50 70; leaves 20 30, 50 60 and 70 80" /></> },
            { why: <>10 fits. 25 makes the left leaf <code>10 20 25 30</code>. Third split, and 25 is copied up. Now the root has 4 children, one too many. <BTreeDraw t={tW3c} label="root 25 50 70, too full; leaves 10 20, 25 30, 50 60 and 70 80" tone={(_, path) => (path === "" ? "warm" : undefined)} /></> },
            { why: <>So the root splits, two children on each side. That&rsquo;s the fourth split. 50 stands between the halves, moves up, and is the new root. <BTreeDraw t={tW3d} label="root 50; below it 25 and 70; leaves 10 20, 25 30, 50 60 and 70 80" tone={(_, path) => (path === "" ? "on" : undefined)} /></> },
          ]}
          answer={<>4 splits, 3 levels.</>}
          check={<>Count nodes. Every split adds one, and so does every new root: <code>1 + 4 + 2 = 7</code>, and the last picture has 7.</>}
          trap={<>Leaving a second 50 in the middle row. It moved. The 50 in the leaf is the real key, and it was copied up long before.</>}
        />

        <Worked
          n={4}
          accent={SKY}
          verify="2, 40, 60"
          title="Two deletes, and a level goes"
          technique="borrow, merge, and carry the shortage upwards"
          given={
            <>
              A leaf holds 2 to 3 keys, and an inner node has 2 to 4 children. You delete 10, and then 5. How many levels are left, and which keys does the root have then, from left to right?
              <BTreeDraw t={tW4a} label="B+ tree: root 40; below it 20 and 60; leaves 5 10, 20 25 30, 40 50, 60 70" />
            </>
          }
          read={<>A leaf with one key is too empty. Its neighbours with the same parent decide what happens.</>}
          plan={<>After each delete, ask three things in this order. Is the leaf still half full? Can a neighbour spare a key? If not, merge, and ask the same about the parent.</>}
          steps={[
            { why: <>Without 10, the first leaf has only 5. Its neighbour has 3 keys and can spare one: 20 moves over. The signpost becomes the neighbour&rsquo;s new first key, 25. <BTreeDraw t={tW4b} label="root 40; below it 25 and 60; leaves 5 20, 25 30, 40 50, 60 70" /></> },
            { why: <>Without 5, the leaf has only 20. The neighbour <code>25 30</code> is at the minimum. So they merge into <code>20 25 30</code>, and the signpost 25 goes.</> },
            { why: <>Now their parent has a single child. The node beside it has 2 children, which is the minimum, so these two merge as well. The signpost 40 between them comes down.</> },
            { why: <>That was the root&rsquo;s only key. The root has one child left, so it goes. <BTreeDraw t={tW4c} label="root 40 60; leaves 20 25 30, 40 50 and 60 70" /></> },
          ]}
          answer={<>2 levels, and the root has the keys 40 and 60.</>}
          check={<>7 keys are left, and three levels need at least <code>2 · 2 · 2 = 8</code>. So the level had to go.</>}
          trap={<>Dropping the 40 as you dropped the 25. Then the root would have 3 children and a single key. Between leaves a signpost disappears. Between inner nodes it comes down.</>}
        />

        <Proof title="why half, and why the leaves stay level" color={SKY}>
          <p>
            Take <M>{r`p \ge 3`}</M>. Every repair must leave legal nodes behind: none with too much, and none with too little.
          </p>
          <p>
            <strong>Splitting.</strong> A leaf splits when it has <M>{r`m + 1`}</M> keys. The halves get <M>{r`\lceil (m+1)/2 \rceil`}</M> and <M>{r`\lfloor (m+1)/2 \rfloor`}</M> of them, rounded up and down. The smaller half is{" "}
            <M>{r`\lceil m/2 \rceil`}</M>, for even and for odd <M>m</M>. That&rsquo;s exactly the minimum. An inner node splits with <M>{r`p + 1`}</M> children, and the same sum gives at least <M>{r`\lceil p/2 \rceil`}</M> on
            each side.
          </p>
          <p>
            <strong>Merging.</strong> A leaf is too empty with <M>{r`\lceil m/2 \rceil - 1`}</M> keys, and it merges only with a neighbour at the minimum. Together they have
          </p>
          <MathBlock>{r`2\,\lceil m/2 \rceil - 1 \le (m + 1) - 1 = m`}</MathBlock>
          <p>
            keys, so they fit in one leaf. For children of inner nodes it&rsquo;s the same with <M>p</M>. With a higher minimum, a split could leave a half that&rsquo;s too small. With a lower one, nothing would break, but the
            nodes would be emptier and the tree taller. With splits like these, half is the most you can promise.
          </p>
          <p>
            <strong>Borrowing.</strong> The neighbour had more than the minimum, so it has at least the minimum afterwards. The node that was one short now has exactly enough.
          </p>
          <p>
            <strong>Level leaves.</strong> The first tree is a single leaf. A split puts the new node beside the old one, a merge removes one of two neighbours, and a loan between inner nodes moves a child to a node on the same level. None of
            this changes how deep any leaf lies. Only two things do: a new root on top, and a root that goes. Each changes the depth of <em>every</em> leaf by one. So if all leaves were level before, they still are.
          </p>
        </Proof>

        <h2>What the third band is testing</h2>
        <p>Whether you count before you draw. Ask what a single split adds to the tree, and which arrivals can change the outcome at all.</p>
        <Practice accent={SKY} problems={BPLUS_PROBLEMS} />

        <PrevNext
          prev={{ href: "/learn/databases/indexes", label: <>← Indexes</> }}
          next={{ href: "/map", label: <>Back to the map →</> }}
        />
        <p style={{ fontSize: 14.5, color: "var(--muted)" }}>
          Where this leads: signposts only work when things can be sorted in a line. For points with several coordinates, the <Link href="/learn/k-nearest-neighbors/k-d-trees" style={link}>k-d tree</Link> asks about another coordinate on
          each level, and that finds the nearest neighbours of a point without measuring them all.
        </p>
      </div>
    </article>
  );
}

const tMain = `40(15 28(4 9|15 21|28 33 36)|55(40 47|55 62 70))`;
const tW3a = `50(20 30|50 70)`;
const tW3b = `50 70(20 30|50 60|70 80)`;
const tW3c = `25 50 70(10 20|25 30|50 60|70 80)`;
const tW3d = `50(25(10 20|25 30)|70(50 60|70 80))`;
const tW4a = `40(20(5 10|20 25 30)|60(40 50|60 70))`;
const tW4b = `40(25(5 20|25 30)|60(40 50|60 70))`;
const tW4c = `40 60(20 25 30|40 50|60 70)`;

const codeInsert = `from bisect import bisect_right, insort
import random

def insert(node, x):
    "put x in; after a split, return (key for the parent, new right half)"
    keys, kids = node
    if kids is None:                                  # a leaf
        insort(keys, x)
        if len(keys) <= M: return None
        h = (len(keys) + 1) // 2
        right = [keys[h:], None]
        del keys[h:]
        return right[0][0], right                     # copied up: it's still in the leaf
    i = bisect_right(keys, x)                         # equal goes right
    split = insert(kids[i], x)
    if split is None: return None
    keys.insert(i, split[0])
    kids.insert(i + 1, split[1])
    if len(kids) <= P: return None
    h = (len(kids) + 1) // 2
    up, right = keys[h - 1], [keys[h:], kids[h:]]
    del keys[h - 1:], kids[h:]
    return up, right                                  # moved up: it's in neither half

def build(order):
    root = [[], None]
    for x in order:
        split = insert(root, x)
        if split: root = [[split[0]], [root, split[1]]]    # a new level, on top
    return root

def rows(root):
    row = [root]
    while row:
        yield row
        row = [kid for keys, kids in row for kid in kids or []]

P, M = 4, 3                                           # most children, most keys in a leaf
for row in rows(build([35, 5, 60, 20, 10, 45, 70, 50, 15, 25, 30, 65, 55])):
    print("   ".join(" ".join(map(str, keys)) for keys, kids in row))

P, M = 100, 100
up = list(range(10000))
mixed = up[:]
random.Random(1).shuffle(mixed)
print()
for name, order in [("rising", up), ("falling", up[::-1]), ("shuffled", mixed)]:
    leaves = len(list(rows(build(order)))[-1])
    print(f"{name:9} {leaves} leaves, {10000 / leaves:.0f} keys in each on average")
print(f"{'packed':9} {10000 // M} leaves, {M} keys in each")`;

const outInsert = `35
15 25   50 60
5 10   15 20   25 30   35 45   50 55   60 65 70

rising    196 leaves, 51 keys in each on average
falling   199 leaves, 50 keys in each on average
shuffled  146 leaves, 68 keys in each on average
packed    100 leaves, 100 keys in each`;
