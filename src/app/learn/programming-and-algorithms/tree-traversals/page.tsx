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
import { TreeWalkLab } from "@/components/labs/TreeWalkLab";
import { PYTHON_SETUP } from "@/lib/runtimeSetup";
import { TRAVERSAL_PROBLEMS } from "@/content/algorithms/traversals";

export const metadata = {
  title: "Tree traversals — Manifold",
  description:
    "Preorder, inorder and postorder are one walk around the tree that speaks at three different moments. Reading them off a picture, rebuilding a tree from two lists, and when two lists aren't enough. With a walking lab, four worked examples and fourteen problems.",
};

const IRIS = "var(--c-code)";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const cell: React.CSSProperties = { textAlign: "left", padding: "9px 18px 9px 0", verticalAlign: "top", lineHeight: 1.6 };
const r = String.raw;

export default function TraversalsPage() {
  return (
    <article>
      <LessonHeader
        chips={["Structures", "Core idea"]}
        title={<>Tree traversals</>}
        intro={<>To copy a folder, you make the folder first and then fill it. To delete one, you empty it first. Both jobs visit the same folders in the same
          walk. They only act at different moments.</>}
      />

      <div className="lesson">
        <h2>One walk, three moments to speak</h2>
        <p>
          Put your hand on the outline of a tree at the root and walk all the way round, keeping the tree on your left. You pass every node three times: on its
          left when you <strong>arrive</strong>, underneath it <strong>between</strong> its two sides, and on its right when you <strong>leave</strong>. In code,
          the walk is a recursion with three places where a <code>print</code> could go:
        </p>
        <Snippet>{`def walk(t):
    if t is None:
        return
    # here: before both sides    -> preorder
    walk(t.left)
    # here: between the sides    -> inorder
    walk(t.right)
    # here: after both sides     -> postorder`}</Snippet>
        <p>
          The names tell you where the <em>root</em> speaks: before, between or after its sides. Left always comes before right.
        </p>

        <PredictPrompt
          accent={IRIS}
          prompt={<>You move the <code>print</code> to the very end of the function. When does the root get printed?</>}
          options={["First", "Somewhere in the middle", "Last", "It depends on the tree"]}
          nudge="Locked in. Choose “after” in the lab and run the walk."
        />

        <LabFrame
          accent={IRIS}
          tryThis={<>Step around the tree and watch the dot. Then switch between the three moments without moving it: the dot stays, only the printed list changes.
            On the expression tree, compare &ldquo;between&rdquo; with &ldquo;after&rdquo;.</>}
          insight={<>The path never changes. Before, the root comes first; after, it comes last; between, it splits the list into its left side and its right
            side. On the expression, inorder reads like the formula but has lost its brackets. Postorder needs none.</>}
        >
          <TreeWalkLab accent={IRIS} />
        </LabFrame>

        <p>
          Every edge is walked once down and once up, so all three cost <M>{r`\Theta(n)`}</M>. The memory is whatever is waiting on the stack, which is never
          more than one path down the tree.
        </p>

        <h2>Reading them off a picture, fast</h2>
        <ul>
          <li><strong>Inorder:</strong> if left children are drawn to the left, as they are on this page, drop every node straight down. Read left to right.</li>
          <li><strong>Preorder:</strong> root, then the whole left side, then the whole right side. Write the root and treat each side as a small question of its
            own.</li>
          <li><strong>Postorder:</strong> whole left side, whole right side, root. Fill in the <em>last</em> place first: it&rsquo;s the root.</li>
          <li><strong>Level order</strong> is the odd one out. It goes row by row, left to right. That isn&rsquo;t this walk at all: it needs a{" "}
            <Link href="/learn/programming-and-algorithms/queues-and-deques" style={link}>queue</Link>, where each node that leaves sends in its children.</li>
        </ul>
        <TreeDraw t={tMain} label="A tree with 6 at the root; 3 and 2 below; 5 and 1 under 3; 7 on the right of 2; 8 on the left of 1" />
        <div style={{ overflowX: "auto", margin: "1.2rem 0" }}>
          <table style={{ borderCollapse: "collapse", fontSize: 14.5, minWidth: 330 }}>
            <tbody>
              {[["Preorder", "6 3 5 1 8 2 7"], ["Inorder", "5 3 8 1 6 2 7"], ["Postorder", "5 8 1 3 7 2 6"], ["Level order", "6 3 2 5 1 7 8"]].map(([n, v]) => (
                <tr key={n} style={{ borderBottom: "1px solid var(--border)" }}><td style={cell}>{n}</td><td style={cell}><code>{v}</code></td></tr>
              ))}
            </tbody>
          </table>
        </div>
        <p>
          Look for 3 and everything under it: 3, 5, 1, 8. In the first three lists those four stand next to each other. <strong>A node and everything below it
          always form one unbroken block</strong>, because the walk doesn&rsquo;t leave a side until it&rsquo;s finished. Level order breaks them up.
        </p>

        <h2>Rebuilding the tree from two lists</h2>
        <p>Blocks are what make this possible. Say you&rsquo;re given the preorder and the inorder above, and no picture.</p>
        <ol>
          <li><strong>Preorder tells you the root:</strong> its first item, 6.</li>
          <li><strong>Inorder tells you the sides:</strong> 5 3 8 1 is left of 6, and 2 7 is right of it.</li>
          <li><strong>Cut the preorder to match.</strong> Four nodes on the left, so the next four items, 3 5 1 8, are the left side&rsquo;s preorder. The rest, 2 7,
            belongs to the right.</li>
          <li><strong>Do the same to each side</strong> until every piece is a single node.</li>
        </ol>
        <p>
          With postorder instead of preorder, the root is the <em>last</em> item, and the rest is the same. The code does exactly these four steps, then tries
          the pair that leaves inorder out.
        </p>
        <CodeBlock setup={PYTHON_SETUP} fromScratch={codeRebuild} />
        <CodeOutput>{outRebuild}</CodeOutput>

        <Callout color={IRIS} title="Inorder has to be one of the two">
          <p>
            Preorder says &ldquo;1, then 2&rdquo; and postorder says &ldquo;2, then 1&rdquo;. Is 2 the left child of 1, or the right? Both lists look the same either
            way. So preorder with postorder can&rsquo;t place an <strong>only child</strong>, and every node that has one doubles the number of trees that fit.
          </p>
          <p style={{ marginBottom: 0 }}>
            That&rsquo;s the only thing they miss. If every inner node has two children, the pair pins the tree down after all. And in every case the labels must be
            different, or you can&rsquo;t tell which 6 is the root.
          </p>
        </Callout>

        <h2>An expression is a tree</h2>
        <p>
          Put the operators inside and the numbers at the leaves. The operator nearest the root is the one you do last. Postorder then gives{" "}
          <strong>postfix</strong>, which a <Link href="/learn/programming-and-algorithms/stacks" style={link}>stack</Link> evaluates without a single bracket,
          because both values are always ready before their operator arrives.
        </p>

        <h2>Four worked examples</h2>

        <Worked
          n={1}
          verify="4, 7, 2, 9, 5, 1, 8, 3, 2, 5, 9, 7, 3, 8, 1, 4"
          title="Two orders from one picture"
          technique="place the root, then answer the same question for each side"
          given={<>Write the preorder, then the postorder. <TreeDraw t={tW1} label="4 at the root; 7 and 1 below; 2 and 9 under 7; 5 on the left of 9; 8 on the right of 1; 3 on the left of 8" /></>}
          read={<>Two lists of eight. The left side has 5 nodes, the right side 3.</>}
          plan={<>Don&rsquo;t trace the walk. Split by sides, and only ever look at one small tree at a time.</>}
          parts={[
            {
              title: <>Preorder: node, left side, right side</>,
              steps: [
                { do: <>The root 4 comes first. Then everything under 7, then everything under 1.</> },
                { do: <>Under 7: first 7 itself, then its left child 2, then the part under 9. That’s 9, and then 5 on its left.</>, math: r`7 \; 2 \; 9 \; 5` },
                { do: <>Under 1: first 1 itself. It has only a right child, 8, and that has 3 on its left.</>, math: r`1 \; 8 \; 3` },
              ],
              so: <>4 7 2 9 5 1 8 3</>,
            },
            {
              title: <>Postorder: left side, right side, node</>,
              steps: [
                { do: <>Now every node comes after everything below it. Under 7: first 2, then the part under 9, which is 5 and then 9. At the end comes 7.</>, math: r`2 \; 5 \; 9 \; 7` },
                { do: <>Under 1: first the part under 8, which is 3 and then 8. At the end comes 1.</>, math: r`3 \; 8 \; 1` },
                { do: <>The root comes last.</> },
              ],
              so: <>2 5 9 7 3 8 1 4</>,
            },
          ]}
          answer={<>Preorder 4 7 2 9 5 1 8 3. Postorder 2 5 9 7 3 8 1 4.</>}
          check={<>Every child comes after its parent in the first list and before it in the second. And 2 comes before 9 in both, because left comes before right
            in both.</>}
          trap={<>Thinking that postorder is preorder backwards. Reversing 4 7 2 9 5 1 8 3 gives 3 8 1 5 9 2 7 4, which visits the right side first.</>}
        />

        <Worked
          n={2}
          verify="8"
          title="How many trees does the pair allow?"
          technique="find the only children; each can go on either side"
          given={<>How many different binary trees have preorder <code>1 2 3 4 5 6</code> and postorder <code>4 3 2 6 5 1</code>?</>}
          read={<>It doesn&rsquo;t ask for a tree. It asks how many there are, which hints that the pair isn&rsquo;t enough.</>}
          plan={<>Work out who is whose child, which the pair does settle. Then count the only children.</>}
          steps={[
            { do: <>The first number in preorder is the root: 1. The next one, 2, is a child of it.</> },
            { do: <>What’s below 2? In postorder, a node comes after everything below it. So everything up to the 2 belongs to it: 4, 3 and 2.</> },
            { do: <>The rest is 5 and 6. In postorder 6 comes before 5, so 6 is below 5, and 5 is the other child of 1.</> },
            { do: <>Look at 2, 3 and 4 again. Preorder says 2 3 4, and postorder says 4 3 2. So 3 is below 2, and 4 is below 3: a line.</> },
            { do: <>Now every node has its parent. What isn’t settled? A child without a brother or sister may stand on the left or on the right. That’s 3, 4 and 6.</>, math: r`2 \cdot 2 \cdot 2 = 8`, why: <>2 and 5 are both children of 1. 2 comes first, so it’s on the left. There’s no choice.</> },
          ]}
          answer={<>8. Here is one of them, with the three only children shaded. <TreeDraw t={tW2} label="1 at the root; 2 and 5 below; 3 on the left of 2; 4 on the left of 3; 6 on the left of 5" tone={(v) => (["3", "4", "6"].includes(v) ? "soft" : undefined)} /></>}
          check={<>Node 1 has two children, 2 and 5, and their order is fixed, since swapping them would change both lists.</>}
          trap={<>Building one tree that fits and answering 1.</>}
        />

        <Worked
          n={3}
          verify="9, 17, 22, 25, 27, 28"
          title="A walk that carries a total"
          technique="name the order of the visits first, then follow the total"
          given={<>What six numbers are printed, in order? Each node is written as (value, left, right). <Snippet>{w3}</Snippet><TreeDraw t={tW3} label="The tree in the code: 5 at the root, 2 and 8 below, 1 and 3 under 2, 9 on the right of 8" /></>}
          read={<>The work sits between the two calls, but the <em>right</em> side is walked first.</>}
          plan={<>That&rsquo;s inorder in a mirror. So find the inorder, read it backwards, and keep a running total.</>}
          steps={[
            { do: <>The function first goes to <code>t[2]</code>, the right side. Then it adds the value and prints. Then it goes to <code>t[1]</code>, the left side.</>, why: <>So it visits the tree from right to left.</> },
            { do: <>Read the tree from left to right first: 1, 2, 3, 5, 8, 9. Turn that round.</>, math: r`9, \; 8, \; 5, \; 3, \; 2, \; 1` },
            { do: <>Each time it prints the total so far.</>, math: r`\begin{aligned}9 &= 9\\ 9 + 8 &= 17\\ 17 + 5 &= 22\\ 22 + 3 &= 25\\ 25 + 2 &= 27\\ 27 + 1 &= 28\end{aligned}` },
          ]}
          answer={<>9 17 22 25 27 28.</>}
          check={<>The last total must be the sum of all the values: <M>{r`1 + 2 + 3 + 5 + 8 + 9 = 28`}</M>.</>}
          trap={<>Starting at the root with 5. The first thing the function does with a node is leave it for the right side.</>}
        />

        <Worked
          n={4}
          verify="1, 2, 4, 5, 7, 3, 6"
          title="From inorder and postorder to preorder"
          technique="the root is last in postorder; peel it off and split"
          given={<>A tree has inorder <code>4 2 7 5 1 6 3</code> and postorder <code>4 7 5 2 6 3 1</code>. What is its preorder?</>}
          read={<>Rebuild the tree, then read it. Inorder is one of the pair, so there&rsquo;s exactly one tree.</>}
          plan={<>Take the root from the end of the postorder and look it up in the inorder. Repeat on each side.</>}
          steps={[
            { do: <>In postorder the root comes last. So the root is 1.</> },
            { do: <>Find the 1 in the inorder. On its left stands the left side of the tree, and on its right the right side.</>, math: r`\underbrace{4 \; 2 \; 7 \; 5}_{\text{left side}} \quad 1 \quad \underbrace{6 \; 3}_{\text{right side}}` },
            { do: <><strong>The left side</strong> has 4 nodes. In postorder they’re the first four: 4 7 5 2. The last of these is its root, 2.</> },
            { do: <>In the inorder 4 2 7 5, the 4 stands on the left of 2, and 7 and 5 on the right.</> },
            { do: <>For 7 and 5 the postorder says 7 5, so 5 is on top. In the inorder 7 stands before 5, so 7 is its left child.</> },
            { do: <><strong>The right side</strong> has 6 and 3. The postorder says 6 3, so 3 is on top. In the inorder 6 stands before 3, so 6 is its left child.</> },
            { do: <>Now read the tree in preorder: the root 1, then the left side 2 4 5 7, then the right side 3 6.</> },
          ]}
          answer={<>1 2 4 5 7 3 6. <TreeDraw t={tW4} label="1 at the root; 2 and 3 below; 4 and 5 under 2; 6 on the left of 3; 7 on the left of 5" /></>}
          check={<>Drop the nodes of the picture straight down: 4 2 7 5 1 6 3, the inorder you were given. And the preorder keeps 2&rsquo;s four nodes together, as it
            must: 2 4 5 7.</>}
          trap={<>Taking the root from the <em>front</em> of the postorder out of habit. 4 is a leaf.</>}
        />

        <Proof title="what two lists can and can't tell you" color={IRIS}>
          <p>
            <strong>Preorder and inorder fix the tree</strong> when the labels are different. For no nodes or one it&rsquo;s clear. Suppose it&rsquo;s true for
            every smaller tree. The root is the first item of the preorder, so it&rsquo;s forced. Its place in the inorder forces which labels are on the left and
            which on the right. In the preorder, the left side is a block straight after the root, so its length forces where to cut. Now each side has its own
            preorder and inorder, and is a smaller tree, so each is forced too. Postorder works the same way from its other end.
          </p>
          <p>
            <strong>Preorder and postorder fix everything except the side of an only child.</strong> The root <M>x</M> comes first in one list and last in the
            other. If there are other nodes, the second item <M>y</M> of the preorder is a child of <M>x</M>. In the postorder, everything up to and including{" "}
            <M>y</M> is <M>y</M>&rsquo;s block. If that&rsquo;s everybody except <M>x</M>, then <M>y</M> is an only child, and nothing in the lists changes when you
            move it to the other side. If some are left over, they form the second child, so <M>y</M> must be on the left. Repeat inside each block.
          </p>
          <p>So if <M>m</M> nodes have an only child, the choices are independent and the number of trees is exactly</p>
          <MathBlock>{r`\underbrace{2 \times 2 \times \cdots \times 2}_{m} = 2^m.`}</MathBlock>
          <p>For <M>{r`m = 0`}</M> it&rsquo;s 1: when every inner node has two children, this pair is enough.</p>
        </Proof>

        <h2>What the third band is testing</h2>
        <p>
          None of these needs a tree drawn node by node. Think in groups: above, below, left and right of a node. Each order puts the groups in a fixed sequence,
          so a position in a list is a sum of group sizes.
        </p>
        <Practice accent={IRIS} problems={TRAVERSAL_PROBLEMS} />

        <PrevNext
          prev={{ href: "/learn/programming-and-algorithms/binary-trees", label: "Binary trees: shape and counting" }}
          next={{ href: "/learn/programming-and-algorithms/binary-search-trees", label: "Binary search trees" }}
        />
        <p style={{ fontSize: 13.5, color: "var(--muted)" }}>
          The forward pass of a neural network has the same rule as postorder. In its{" "}
          <Link href="/learn/backpropagation/the-computational-graph" style={link}>computational graph</Link>, a node can only be worked out once its inputs are.
        </p>
      </div>
    </article>
  );
}

const tMain = `6(3(5,1(8)),2(,7))`;
const tW1 = `4(7(2,9(5)),1(,8(3)))`;
const tW2 = `1(2(3(4)),5(6))`;
const tW3 = `5(2(1,3),8(,9))`;
const tW4 = `1(2(4,5(7)),3(6))`;

const w3 = `leaf = lambda v: (v, None, None)
t = (5, (2, leaf(1), leaf(3)), (8, None, leaf(9)))
total = 0

def f(t):
    global total
    if t is None:
        return
    f(t[2])
    total += t[0]
    print(total, end=" ")
    f(t[1])

f(t)`;

const codeRebuild = `def rebuild(pre, ino):
    if not pre:
        return None
    root = pre[0]
    k = ino.index(root)                       # how many nodes go on the left
    return (root, rebuild(pre[1:k + 1], ino[:k]), rebuild(pre[k + 1:], ino[k + 1:]))

def after(t):
    return [] if t is None else after(t[1]) + after(t[2]) + [t[0]]

def fits(pre, post):
    "how many trees have this preorder and this postorder?"
    if not pre:
        return 1
    if pre[0] != post[-1]:
        return 0
    total = 0
    for k in range(len(pre)):                 # try every size for the left side
        if set(pre[1:k + 1]) == set(post[:k]):
            total += fits(pre[1:k + 1], post[:k]) * fits(pre[k + 1:], post[k:-1])
    return total

pre, ino = [6, 3, 5, 1, 8, 2, 7], [5, 3, 8, 1, 6, 2, 7]
t = rebuild(pre, ino)
print(t)
print("postorder:", after(t))
print("trees with this preorder and postorder:", fits(pre, after(t)))`;

const outRebuild = `(6, (3, (5, None, None), (1, (8, None, None), None)), (2, None, (7, None, None)))
postorder: [5, 8, 1, 3, 7, 2, 6]
trees with this preorder and postorder: 4`;
