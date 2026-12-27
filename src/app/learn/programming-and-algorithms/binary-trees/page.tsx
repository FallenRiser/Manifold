import Link from "next/link";
import { M, MathBlock } from "@/components/Math";
import { LessonHeader, Callout, Proof, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { PredictPrompt } from "@/components/PredictPrompt";
import { Snippet } from "@/components/Snippet";
import { TreeDraw } from "@/components/drawings";
import { Worked } from "@/components/Worked";
import { Practice } from "@/components/Practice";
import { TreeShapeLab } from "@/components/labs/TreeShapeLab";
import { PYTHON_SETUP } from "@/lib/runtimeSetup";
import { TREE_PROBLEMS } from "@/content/algorithms/trees";

export const metadata = {
  title: "Binary trees: shape and counting — Manifold",
  description:
    "Every node but the root has one edge above it, and almost every fact about the shape of a tree follows. Leaves, height, full rows and how many shapes there are. With a lab, four worked examples and fourteen problems.",
};

const IRIS = "var(--c-code)";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const cell: React.CSSProperties = { textAlign: "left", padding: "9px 18px 9px 0", verticalAlign: "top", lineHeight: 1.6 };
const r = String.raw;

export default function BinaryTreesPage() {
  return (
    <article>
      <LessonHeader
        chips={["Structures", "Beginner"]}
        title={<>Binary trees: shape and counting</>}
        intro={<>Sixty-four players enter a knockout. Losers go home. How many matches until there&rsquo;s a winner? You can draw the whole bracket, or notice that
          every match sends exactly one player home.</>}
      />

      <div className="lesson">
        <h2>The words you need</h2>
        <p>
          It&rsquo;s 63, and the bracket is a tree. A <strong>binary tree</strong> has one <strong>root</strong> at the top. Every node has up to two{" "}
          <strong>children</strong>, a left one and a right one, and those are different places: a single child on the left isn&rsquo;t the same tree as a single
          child on the right.
        </p>
        <TreeDraw t={tFirst} label="A small binary tree: 8 at the root, 3 and 10 below it, then 1, 6 and 14" />
        <ul>
          <li><strong>Leaf:</strong> a node with no children. Here 1, 6 and 14. Everything else is an <strong>inner node</strong>.</li>
          <li><strong>Depth</strong> of a node: how many edges you walk from the root to reach it. The root has depth 0 and 6 has depth 2.</li>
          <li><strong>Height</strong> of the tree: the depth of its deepest node. Here 2.</li>
        </ul>

        <h2>Everything starts from one edge each</h2>
        <p>
          Every node except the root hangs from exactly one parent, by exactly one edge. So <strong>a tree with <M>n</M> nodes has{" "}
          <M>{r`n - 1`}</M> edges</strong>, whatever its shape. That little fact does most of the work on this page.
        </p>

        <PredictPrompt
          accent={IRIS}
          prompt={<>Grow a binary tree any way you like, one node at a time. What happens to the number of leaves minus the number of nodes with two children?</>}
          options={["It keeps growing", "It goes up and down", "It never changes", "It depends on the height"]}
          nudge="Locked in. Now grow a tree and watch the last row."
        />

        <LabFrame
          accent={IRIS}
          tryThis={<>Press a plus to grow a node, or a node to cut it off with everything below it. The number inside each node counts its children. Try to change the
            last row of the readout.</>}
          insight={<>You can&rsquo;t. Growing under a leaf moves the leaf down and changes nothing. Growing a second child adds one leaf and one two-child node
            together. So the difference stays where a single node started it, at 1.</>}
        >
          <TreeShapeLab accent={IRIS} />
        </LabFrame>

        <h2>Leaves are one more than the two-child nodes</h2>
        <p>
          Count the edges twice. From below, there are <M>{r`n - 1`}</M>. From above, a node with two children owns two and a node with one child owns one. Write{" "}
          <M>{r`n_0, n_1, n_2`}</M> for the nodes with 0, 1 and 2 children:
        </p>
        <MathBlock>{r`\underbrace{n_0 + n_1 + n_2 - 1}_{\text{from below}} = \underbrace{n_1 + 2n_2}_{\text{from above}} \quad\Longrightarrow\quad n_0 = n_2 + 1.`}</MathBlock>
        <p>
          The same count works for any number of children. If every inner node has exactly <M>k</M> of them and there are <M>i</M> inner nodes, then{" "}
          <M>{r`n = ki + 1`}</M>, and the leaves are <M>{r`(k-1)i + 1`}</M>. That&rsquo;s the knockout: 64 leaves, so 63 matches.
        </p>

        <h2>How tall, how wide</h2>
        <p>
          Call the root&rsquo;s row 0. Row <M>d</M> has room for <M>{r`2^d`}</M> nodes, because each row can double the one above. The thinnest tree of height <M>h</M> is a line, and the
          fattest fills every row:
        </p>
        <MathBlock>{r`h + 1 \;\le\; n \;\le\; 2^{h+1} - 1, \qquad\qquad \text{leaves} \le 2^h.`}</MathBlock>
        <p>
          Read it the other way to get the height from <M>n</M>. The tallest tree has height <M>{r`n - 1`}</M>. The shortest has height{" "}
          <M>{r`\lfloor \log_2 n \rfloor`}</M>. For 1,000 nodes that&rsquo;s 999 against 9, and it&rsquo;s why people work hard to keep trees short.
        </p>

        <Callout color={IRIS} title="Four words that books don't agree on">
          <p>
            <strong>Height</strong> here counts edges, so a single node has height 0. Some books count nodes and say 1. A question normally tells you which, and it
            shifts every formula by one.
          </p>
          <p>
            <strong>Full:</strong> every node has two children or none. <strong>Complete:</strong> every row is full except perhaps the last, which fills from the
            left. <strong>Perfect:</strong> every row is full. Some authors swap these names, so go by the description in front of you.
          </p>
        </Callout>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 18, margin: "1.4rem 0", alignItems: "end" }}>
          {[[tFull, "full, not complete"], [tComplete, "complete, not full"], [tPerfect, "perfect, so both"]].map(([t, name]) => (
            <figure key={name} style={{ margin: 0, textAlign: "center" }}>
              <TreeDraw t={t} label={`A tree that is ${name}`} gap={28} />
              <figcaption style={{ fontSize: 14, color: "var(--muted)", marginTop: 6 }}>{name}</figcaption>
            </figure>
          ))}
        </div>

        <h2>How many shapes?</h2>
        <p>
          Take <M>n</M> nodes. One is the root, and the other <M>{r`n - 1`}</M> split into a left side of <M>i</M> nodes and a right side of{" "}
          <M>{r`n - 1 - i`}</M>. Any left shape goes with any right shape, so multiply, then add over every split.
          A side with nothing on it counts as one shape, so <M>{r`C_0 = 1`}</M>:
        </p>
        <MathBlock>{r`C_n = C_0C_{n-1} + C_1C_{n-2} + \cdots + C_{n-1}C_0.`}</MathBlock>
        <p>
          That gives 1, 1, 2, 5, 14, 42, 132 for 0 to 6 nodes, the <strong>Catalan numbers</strong>. They&rsquo;re worth knowing by sight. The code builds every
          shape there is and tests the leaf rule on all of them.
        </p>
        <CodeBlock setup={PYTHON_SETUP} fromScratch={codeShapes} />
        <CodeOutput>{outShapes}</CodeOutput>

        <p>When a question gives you some counts and asks for others, this is the whole toolbox:</p>
        <div style={{ overflowX: "auto", margin: "1.2rem 0" }}>
          <table style={{ borderCollapse: "collapse", fontSize: 14.5, minWidth: 440 }}>
            <thead>
              <tr style={{ borderBottom: "2px solid var(--border-strong)" }}><th style={cell}>You know</th><th style={cell}>You get</th></tr>
            </thead>
            <tbody>
              <tr style={{ borderBottom: "1px solid var(--border)" }}><td style={cell}><M>n</M> nodes</td><td style={cell}><M>{r`n - 1`}</M> edges; height from <M>{r`\lfloor\log_2 n\rfloor`}</M> to <M>{r`n - 1`}</M></td></tr>
              <tr style={{ borderBottom: "1px solid var(--border)" }}><td style={cell}><M>L</M> leaves</td><td style={cell}><M>{r`L - 1`}</M> two-child nodes; height at least <M>{r`\lceil\log_2 L\rceil`}</M></td></tr>
              <tr style={{ borderBottom: "1px solid var(--border)" }}><td style={cell}>height <M>h</M></td><td style={cell}><M>{r`h + 1`}</M> to <M>{r`2^{h+1} - 1`}</M> nodes; at most <M>{r`2^h`}</M> leaves</td></tr>
              <tr style={{ borderBottom: "1px solid var(--border)" }}><td style={cell}><M>I</M> inner nodes</td><td style={cell}>at most <M>{r`I + 1`}</M> leaves, since only two-child nodes add any; and <M>{r`I \le 2^h - 1`}</M>, because they all sit above the last row</td></tr>
              <tr><td style={cell}>how many children each node has</td><td style={cell}>add them all, plus 1 for the root: that&rsquo;s <M>n</M></td></tr>
            </tbody>
          </table>
        </div>

        <h2>Four worked examples</h2>

        <Worked
          n={1}
          verify="26, 60, 59"
          title="Everything from two counts"
          technique="leaves = two-child nodes + 1, then add up the kinds"
          given={<>A binary tree has 25 nodes with two children and 9 nodes with one child. How many leaves, how many nodes, and how many edges does it have?</>}
          read={<>The two kinds of inner node are given. The leaves are missing.</>}
          plan={<>Get the leaves from the two-child nodes. The one-child nodes don&rsquo;t affect them.</>}
          parts={[
            {
              title: <>The leaves</>,
              steps: [
                { do: <>In every binary tree there’s one more leaf than there are nodes with two children. Nodes with one child don’t change that.</>, math: r`25 + 1 = 26` },
              ],
              so: <>26 leaves</>,
            },
            {
              title: <>The nodes</>,
              steps: [
                { do: <>Every node has two children, one child or none. Add up the three kinds.</>, math: r`25 + 9 + 26 = 60` },
              ],
              so: <>60 nodes</>,
            },
            {
              title: <>The edges</>,
              steps: [
                { do: <>Above every node there’s one edge, except above the root.</>, math: r`60 - 1 = 59` },
              ],
              so: <>59 edges</>,
            },
          ]}
          answer={<>26 leaves, 60 nodes, 59 edges.</>}
          check={<>Count the edges from above: <M>{r`2 \times 25 + 1 \times 9 = 59`}</M>.</>}
          trap={<>Giving the 9 one-child nodes a leaf each. A one-child node only makes a path longer.</>}
        />

        <Worked
          n={2}
          verify="4, 15"
          title="Two or none"
          technique="the tallest tree that keeps the rule is a line with a leaf hanging off every step"
          given={<>Every node of a binary tree has either two children or none, and it has 31 nodes. What is the smallest height it can have? The largest?</>}
          read={<>The limits <M>{r`\lfloor\log_2 n\rfloor`}</M> and <M>{r`n - 1`}</M> are for any binary tree. Here one-child nodes are forbidden.</>}
          plan={<>The smallest: can the rows be filled completely? The largest: a line isn&rsquo;t allowed, so find the closest thing to one.</>}
          parts={[
            {
              title: <>The smallest height</>,
              steps: [
                { do: <>A tree is as low as possible when its rows are full. Add up full rows until you have 31 nodes.</>, math: r`1 + 2 + 4 + 8 + 16 = 31` },
                { do: <>That’s five rows, so four steps from the root to the bottom. And in full rows every node has two children or none.</> },
              ],
              so: <>4</>,
            },
            {
              title: <>The largest height</>,
              steps: [
                { do: <>Now make it long and thin. A plain line isn’t allowed, because its nodes would have one child each.</> },
                { do: <>How many nodes have two children? Call them <M>{r`i`}</M>. Then there are <M>{r`i + 1`}</M> leaves.</>, math: r`i + (i + 1) = 31 \;\Rightarrow\; i = 15` },
                { do: <>Put all 15 on one path. Each of them has a leaf on its other side. From the last one there’s a step down to a leaf.</>, why: <>15 nodes with a step below each make 15 steps.</> },
              ],
              so: <>15</>,
            },
          ]}
          answer={<>4 and 15.</>}
          check={<>For height 15, each of the 15 steps down adds two nodes: the next one on the path and the leaf beside it. <M>{r`1 + 2 \times 15 = 31`}</M>.</>}
          trap={<>Answering 30 for the largest. That&rsquo;s a bare line, where nearly every node has a single child.</>}
        />

        <Worked
          n={3}
          verify="11"
          title="A walk that adds something up"
          technique="say what one node contributes, then find a second way to count it"
          given={<>What number is printed? Each node is written as (value, left, right). <Snippet>{w3}</Snippet><TreeDraw t={tW3} label="The tree in the code: 8 at the root, 3 and 10 below, then 1, 6 and 14, then 4 under 6" /></>}
          read={<>The values are never used. Only <code>d</code> is added, and it grows by 1 on each step down.</>}
          plan={<>So <code>f</code> adds up the depths of all the nodes. Write the depth beside each node and add.</>}
          steps={[
            { do: <>What does the function add? The value <code>t[0]</code> never appears. Every node adds only <code>d</code>, and <code>d</code> is one more for the children.</>, why: <>So <code>d</code> is the depth of the node, and the function adds up all depths.</> },
            { do: <>Write down the depth of every node.</>, math: r`\begin{aligned}\text{depth } 0:&\quad 8\\ \text{depth } 1:&\quad 3, \; 10\\ \text{depth } 2:&\quad 1, \; 6, \; 14\\ \text{depth } 3:&\quad 4\end{aligned}` },
            { do: <>Add them up, one row at a time.</>, math: r`1 \cdot 0 + 2 \cdot 1 + 3 \cdot 2 + 1 \cdot 3 = 0 + 2 + 6 + 3 = 11` },
          ]}
          answer={<>11.</>}
          check={<>Count edges instead. The edge above a node is used once by everything from that node down. Those groups have sizes 4 (under 3), 1, 2 and 1, then 2
            (under 10) and 1. They add to 11.</>}
          trap={<>Adding the values, 46, or counting the nodes, 7. Look at what the function returns, not at what the tree is about.</>}
        />

        <Worked
          n={4}
          verify="41, 29"
          title="An office is a tree too"
          technique="add up the children, plus one for the root"
          given={<>In a company, 4 people have 5 direct reports each, 6 people have 3 each and 2 people have 1 each. Nobody else has any. Everyone except the head
            reports to exactly one person. How many people work there? How many have no reports?</>}
          read={<>It&rsquo;s a tree, but not a binary one, so <M>{r`n_0 = n_2 + 1`}</M> doesn&rsquo;t apply. The idea behind it does.</>}
          plan={<>Count the reporting lines from above, then from below.</>}
          parts={[
            {
              title: <>The people</>,
              steps: [
                { do: <>Draw a line from each person to their manager. Count the lines from the managers’ side.</>, math: r`4 \cdot 5 + 6 \cdot 3 + 2 \cdot 1 = 20 + 18 + 2 = 40` },
                { do: <>Count the same lines from below. Everybody but the head has exactly one line going up. With <M>{r`n`}</M> people that’s <M>{r`n - 1`}</M> lines.</>, math: r`n - 1 = 40 \;\Rightarrow\; n = 41` },
              ],
              so: <>41 people</>,
            },
            {
              title: <>Those without reports</>,
              steps: [
                { do: <>How many people manage somebody?</>, math: r`4 + 6 + 2 = 12` },
                { do: <>The others have no reports.</>, math: r`41 - 12 = 29` },
              ],
              so: <>29</>,
            },
          ]}
          answer={<>41 people, and 29 have no reports.</>}
          check={<>Start with the head alone: 1 person without reports. Giving someone <M>k</M> reports adds <M>{r`k - 1`}</M> to that number.{" "}
            <M>{r`1 + 4 \times 4 + 6 \times 2 + 2 \times 0 = 29`}</M>.</>}
          trap={<>Forgetting the head and answering 40. The head is the one person with nobody above.</>}
        />

        <Proof title="the height limits, and why nothing beats them" color={IRIS}>
          <p>
            <strong>At most <M>{r`2^d`}</M> nodes at depth <M>d</M>.</strong> True at depth 0, where there&rsquo;s only the root. If it holds at depth <M>d</M>, each
            of those nodes has at most two children, so depth <M>{r`d+1`}</M> has at most <M>{r`2 \cdot 2^d = 2^{d+1}`}</M>.
          </p>
          <p>
            <strong>Nodes.</strong> A tree of height <M>h</M> has rows 0 to <M>h</M>, and none of them is empty, since the path to the deepest node passes through
            every one. So
          </p>
          <MathBlock>{r`h + 1 \;\le\; n \;\le\; 1 + 2 + 4 + \cdots + 2^h = 2^{h+1} - 1.`}</MathBlock>
          <p>
            <strong>Height from nodes.</strong> The right side says <M>{r`n < 2^{h+1}`}</M>, so <M>{r`h > \log_2 n - 1`}</M>. The smallest whole number that&rsquo;s
            allowed is <M>{r`\lfloor\log_2 n\rfloor`}</M>. Filling rows from the top reaches it.
          </p>
          <p>
            <strong>Leaves.</strong> Claim: at most <M>{r`2^h`}</M>. A single node has height 0 and 1 leaf. A taller tree has its leaves inside the two sides, each of
            height at most <M>{r`h - 1`}</M>, so there are at most <M>{r`2^{h-1} + 2^{h-1} = 2^h`}</M>. Hence <M>{r`h \ge \log_2 L`}</M> for a tree with{" "}
            <M>L</M> leaves.
          </p>
          <p>
            That last line is stronger than it looks. If a method can end in <M>L</M> different answers and learns only yes or no at each step, its steps form a
            binary tree with at least <M>L</M> leaves, so some case needs at least <M>{r`\log_2 L`}</M> steps. It&rsquo;s how we know that no comparison sort beats{" "}
            <M>{r`n\log n`}</M>.
          </p>
        </Proof>

        <h2>What the third band is testing</h2>
        <p>
          None of these four looks like a question about counting nodes at first. Ask what each step or each split does to the total, and the shape stops
          mattering. When a count is awkward, count everything and subtract the easy part.
        </p>
        <Practice accent={IRIS} problems={TREE_PROBLEMS} />

        <PrevNext
          prev={{ href: "/learn/programming-and-algorithms/linked-lists", label: "Linked lists" }}
          next={{ href: "/learn/programming-and-algorithms/tree-traversals", label: "Tree traversals" }}
        />
        <p style={{ fontSize: 13.5, color: "var(--muted)" }}>
          A decision tree is one of these, with a question at every inner node and an answer at every leaf. That&rsquo;s why{" "}
          <Link href="/learn/decision-trees/pre-pruning" style={link}>limiting its depth</Link> limits how many different answers it can give.
        </p>
      </div>
    </article>
  );
}

const tFirst = `8(3(1,6),10(,14))`;
const tFull = `1(2,3(4,5))`;
const tComplete = `1(2(4,5),3(6))`;
const tPerfect = `1(2(4,5),3(6,7))`;
const tW3 = `8(3(1,6(4)),10(,14))`;

const w3 = `t = (8, (3, (1, None, None),
            (6, (4, None, None), None)),
        (10, None, (14, None, None)))

def f(t, d=0):
    if t is None:
        return 0
    return d + f(t[1], d + 1) + f(t[2], d + 1)

print(f(t))`;

const codeShapes = `def shapes(n):
    "every binary tree with n nodes, as nested (left, right) pairs"
    if n == 0:
        return [None]
    return [(a, b) for i in range(n) for a in shapes(i) for b in shapes(n - 1 - i)]

def height(t):
    return -1 if t is None else 1 + max(height(t[0]), height(t[1]))

def count(t, kids):
    if t is None:
        return 0
    mine = (t[0] is not None) + (t[1] is not None)
    return (mine == kids) + count(t[0], kids) + count(t[1], kids)

print(" n  shapes  shortest  tallest  leaves minus two-child nodes, over all shapes")
for n in range(1, 9):
    every = shapes(n)
    tall = [height(t) for t in every]
    gaps = sorted({count(t, 0) - count(t, 2) for t in every})
    print(f"{n:>2} {len(every):>7} {min(tall):>9} {max(tall):>8}  {gaps}")`;

const outShapes = ` n  shapes  shortest  tallest  leaves minus two-child nodes, over all shapes
 1       1         0        0  [1]
 2       2         1        1  [1]
 3       5         1        2  [1]
 4      14         2        3  [1]
 5      42         2        4  [1]
 6     132         2        5  [1]
 7     429         2        6  [1]
 8    1430         3        7  [1]`;
