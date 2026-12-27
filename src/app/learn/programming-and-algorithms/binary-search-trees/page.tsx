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
import { SearchTreeLab } from "@/components/labs/SearchTreeLab";
import { PYTHON_SETUP } from "@/lib/runtimeSetup";
import { BST_PROBLEMS } from "@/content/algorithms/bst";

export const metadata = {
  title: "Binary search trees — Manifold",
  description:
    "Smaller on the left, larger on the right, at every node. Searching, inserting and deleting, why the arrival order decides the height, and how to tell a real search path from a fake one. With a lab, four worked examples and fourteen problems.",
};

const IRIS = "var(--c-code)";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const cell: React.CSSProperties = { textAlign: "left", padding: "9px 18px 9px 0", verticalAlign: "top", lineHeight: 1.6 };
const r = String.raw;

export default function SearchTreesPage() {
  return (
    <article>
      <LessonHeader
        chips={["Structures", "Core idea"]}
        title={<>Binary search trees</>}
        intro={<>You find a name in a phone book by opening it somewhere and asking: before or after this page? A search tree is a pile of names stored as exactly
          those questions.</>}
      />

      <div className="lesson">
        <h2>The rule is about whole sides</h2>
        <p>
          In a <strong>binary search tree</strong>, this holds at every node: <strong>everything on its left is smaller, and everything on its right is
          larger</strong>. Not only its two children. Everything.
        </p>
        <TreeDraw t={tMain} label="A search tree: 8 at the root; 3 and 12 below; 1 and 6 under 3; 10 and 14 under 12; 4 on the left of 6" />
        <p>
          Now recall that <Link href="/learn/programming-and-algorithms/tree-traversals" style={link}>inorder</Link> visits left side, node, right side. Here that
          means smaller, node, larger. So <strong>the inorder of a search tree is its keys in sorted order</strong>, and any tree whose inorder is sorted is a
          search tree. It&rsquo;s the quickest check there is: read the picture from left to right.
        </p>

        <h2>A search is a row of questions</h2>
        <p>
          Looking for 5? It&rsquo;s smaller than 8, so go left and forget the whole right side. Larger than 3: go right. Smaller than 6: left. Larger than 4: right,
          and there&rsquo;s nothing there. So 5 isn&rsquo;t in the tree, and that empty place is exactly where it would go.
        </p>
        <Snippet>{`def find(t, x):
    while t is not None and t.key != x:
        t = t.left if x < t.key else t.right
    return t                # the node, or None`}</Snippet>
        <p>
          That&rsquo;s inserting too: search for the new key, fall off the tree, and hang it there. No other key moves. Both cost one look per row, so the{" "}
          <strong>height</strong> is what you pay.
        </p>

        <PredictPrompt
          accent={IRIS}
          prompt={<>Seven keys arrive already sorted: 2, 4, 6, 8, 10, 12, 14. In the tree they build, how many looks can one search take?</>}
          options={["3", "4", "7", "14"]}
          nudge="Locked in. Choose “sorted” in the lab, then look for 15."
        />

        <LabFrame
          accent={IRIS}
          tryThis={<>Look for 9 in all four trees. The keys are the same, so why does the number of looks change? Then empty the tree and find an order of your own
            with height 4.</>}
          insight={<>The bar is the gap where your key could still be. Each look cuts it at the key it meets. A root in the middle cuts off half. Sorted keys cut off
            one at a time, and the tree is just a list, standing up. The first arrivals matter most, because everyone after them has to walk past.</>}
        >
          <SearchTreeLab accent={IRIS} />
        </LabFrame>

        <h2>Who arrives first decides the shape</h2>
        <p>
          With <M>n</M> keys the height can be anything from <M>{r`\lfloor\log_2 n\rfloor`}</M> to <M>{r`n - 1`}</M>. Sorted data, which you meet all the time, gives the
          worst. Here are both ends, with shuffled keys in between:
        </p>
        <CodeBlock setup={PYTHON_SETUP} fromScratch={codeHeights} />
        <CodeOutput>{outHeights}</CodeOutput>
        <p>
          Shuffled keys came out at about twice the least possible height. But you often can&rsquo;t choose the order, so real libraries use trees that repair themselves:{" "}
          <strong>balanced</strong> trees, such as AVL and red-black trees, turn a few nodes around after an insert and keep the height near{" "}
          <M>{r`\log n`}</M> whatever arrives.
        </p>
        <div style={{ overflowX: "auto", margin: "1.2rem 0" }}>
          <table style={{ borderCollapse: "collapse", fontSize: 14.5, minWidth: 500 }}>
            <thead>
              <tr style={{ borderBottom: "2px solid var(--border-strong)" }}><th style={cell}>Cost</th><th style={cell}>Search tree, balanced</th><th style={cell}>Search tree, worst</th><th style={cell}>Sorted list</th></tr>
            </thead>
            <tbody>
              <tr style={{ borderBottom: "1px solid var(--border)" }}><td style={cell}>find</td><td style={cell}><M>{r`\log n`}</M></td><td style={cell}><M>n</M></td><td style={cell}><M>{r`\log n`}</M></td></tr>
              <tr style={{ borderBottom: "1px solid var(--border)" }}><td style={cell}>insert, delete</td><td style={cell}><M>{r`\log n`}</M></td><td style={cell}><M>n</M></td><td style={cell}><M>n</M>, to shift the rest along</td></tr>
              <tr><td style={cell}>smallest key</td><td style={cell}><M>{r`\log n`}</M></td><td style={cell}><M>n</M></td><td style={cell}>1</td></tr>
            </tbody>
          </table>
        </div>

        <h2>Could this be a search path?</h2>
        <p>
          Every search keeps a window. It starts wide open. Going left from a key makes that key the new top. Going right makes it the new bottom. <strong>Every key
          you meet after that has to be inside the window.</strong> So a list like 30, 60, 40, 25 can&rsquo;t be a search path: the step from 30 to 60 said
          &ldquo;above 30&rdquo;, for good.
        </p>

        <Callout color={IRIS} title="Checking each child isn't enough">
          <p style={{ marginBottom: 0 }}>
            A common wrong test asks, at each node, only whether the left child is smaller and the right child is larger. A 25 can sit happily to the right
            of a 12 and still be on the wrong side of a 20 further up. Pass the window down instead, or read the inorder and see if it&rsquo;s sorted.
          </p>
        </Callout>

        <h2>Deleting: three cases</h2>
        <ol>
          <li><strong>A leaf:</strong> take it off.</li>
          <li><strong>One child:</strong> the child moves up into its place, with everything below it.</li>
          <li><strong>Two children:</strong> two sides can&rsquo;t hang from one place, so find a key to stand in. Take the <strong>next larger key</strong>: go right once,
            then left as far as you can. Put it in the empty place, and delete it where it was. It had no left child, so that&rsquo;s case 1 or 2.</li>
        </ol>
        <p>
          Why does the next larger key fit? It&rsquo;s larger than everything on the left, and smaller than everything else on the right. The next <em>smaller</em> key
          works just as well (left once, then right as far as you can), so check which one a question means. Take 8 out of the tree above:
        </p>
        <TreeDraw t={tAfter} label="After deleting 8: 10 at the root; 3 and 12 below; 1 and 6 under 3; 4 on the left of 6; 14 on the right of 12" tone={(v) => (v === "10" ? "on" : undefined)} />

        <h2>Counting search trees</h2>
        <p>
          Once you fix the <em>shape</em>, the keys have only one way to go in: sorted, from left to right. So there are as many search trees on <M>n</M> keys as
          there are shapes: 1, 2, 5, 14, 42, …. Because the inorder is always known, one more list is enough to rebuild the tree. <strong>The preorder alone pins
          down a search tree.</strong>
        </p>

        <h2>Four worked examples</h2>

        <Worked
          n={1}
          verify="3, 4"
          title="Build it, then look for something that isn't there"
          technique="insert by walking from the root; a failed search ends at an empty place"
          given={<>The keys <code>9, 4, 12, 6, 2, 7, 15</code> are inserted in that order into an empty search tree. What is its height, in edges? How many keys does a
            search for 8 look at?</>}
          read={<>Two questions about paths. The height is the longest one, and 8 isn&rsquo;t in the tree.</>}
          plan={<>Insert one at a time, always starting from the root. Then walk for 8 and count.</>}
          parts={[
            {
              title: <>The height</>,
              steps: [
                { do: <>Start at the root for every key. Go left if it’s smaller, and right if it’s larger, until a place is free.</>, why: <><Snippet>{"9    the root\n4    left of 9\n12   right of 9\n6    left of 9, right of 4\n2    left of 9, left of 4\n7    left of 9, right of 4, right of 6\n15   right of 9, right of 12"}</Snippet></> },
                { do: <>The height is the longest way down. That’s the one to 7, with 3 steps.</> },
              ],
              so: <>3</>,
            },
            {
              title: <>The search for 8</>,
              steps: [
                { do: <>Go down in the same way, and count the keys you look at. 8 is smaller than 9: go left. It’s larger than 4: go right. Larger than 6: go right. Larger than 7: go right.</> },
                { do: <>There’s nothing on the right of 7. So 8 isn’t in the tree.</>, why: <>You looked at 9, 4, 6 and 7.</> },
              ],
              so: <>4 looks</>,
            },
          ]}
          answer={<>Height 3, and 4 looks. <TreeDraw t={tW1} label="9 at the root; 4 and 12 below; 2 and 6 under 4; 15 on the right of 12; 7 on the right of 6" /></>}
          check={<>From left to right it reads 2 4 6 7 9 12 15. And 8 belongs between 7 and 9, so a search for it must meet both. It did.</>}
          trap={<>Hanging 6 under 12 because 12 arrived just before it. Each key starts at the root and ignores the order of the others.</>}
        />

        <Worked
          n={2}
          verify="4, 7"
          title="Every parent looks right"
          technique="carry the window down from the root"
          given={<>Is this a search tree? If not, one key is wrong. Which whole numbers could replace it? Give the smallest and the largest.{" "}
            <TreeDraw t={tW2} label="8 at the root; 3 and 14 below; 1 and 10 under 3; 9 and 15 under 14" /></>}
          read={<>Each node&rsquo;s children look fine on their own. The rule is about whole sides.</>}
          plan={<>Read it left to right. If that isn&rsquo;t sorted, use the window at the odd one out.</>}
          steps={[
            { do: <>Read the tree from left to right: left side, node, right side. In a search tree the numbers must come out sorted.</>, math: r`1, \; 3, \; 10, \; 8, \; 9, \; 14, \; 15`, why: <>10 stands before 8. That’s where it goes wrong.</> },
            { do: <>Which numbers would fit in that place? Follow the path to it from the top.</> },
            { do: <>At 8 the path goes left, so the number must be below 8. At 3 it goes right, so it must be above 3.</>, math: r`3 < x < 8` },
            { do: <>The whole numbers in between are 4, 5, 6 and 7.</> },
          ]}
          answer={<>It isn&rsquo;t one. The 10 is wrong, and anything from 4 to 7 would do.</>}
          check={<>With 5 there, it reads 1 3 5 8 9 14 15. Sorted.</>}
          trap={<>Comparing 10 with its parent only: 10 is larger than 3, and it&rsquo;s on the right. The 8 two rows up is what it breaks.</>}
        />

        <Worked
          n={3}
          verify="12, 9"
          title="What is it looking for?"
          technique="ask when the saved value changes"
          given={<>What two numbers are printed? Each node is written as (key, left, right). <Snippet>{w3}</Snippet><TreeDraw t={tW3} label="The tree in the code: 9 at the root; 4 and 15 below; 2 and 7 under 4; 12 and 20 under 15" /></>}
          read={<>A search that remembers something on the way. <code>best</code> changes only when the key is at most <code>x</code>.</>}
          plan={<>Follow one call, watching <code>best</code>. Then say in words what comes out.</>}
          parts={[
            {
              title: <>f(t, 14)</>,
              steps: [
                { do: <>Start at 9. It’s at most 14, so remember it and go right.</> },
                { do: <>15 is larger than 14. Go left, and remember nothing.</> },
                { do: <>12 is at most 14. Remember it, and go right. There’s nothing there, so the loop ends.</> },
              ],
              so: <>12</>,
            },
            {
              title: <>f(t, 11)</>,
              steps: [
                { do: <>Start at 9. It’s at most 11, so remember it and go right.</> },
                { do: <>15 is too large. Go left. 12 is too large as well. Go left. There’s nothing there.</> },
              ],
              so: <>9</>,
            },
            {
              title: <>What does it do?</>,
              steps: [
                { do: <>It only remembers keys that are at most <code>x</code>, and after each it looks for a larger one.</> },
              ],
              so: <>It finds the largest key that isn’t above <code>x</code>.</>,
            },
          ]}
          answer={<>12 and 9. It returns the largest key that isn&rsquo;t above <code>x</code>.</>}
          check={<>In the sorted list 2 4 7 9 12 15 20, the last key up to 14 is 12 and the last key up to 11 is 9.</>}
          trap={<>Returning the last key looked at. For 11 that&rsquo;s 12, which is too large.</>}
        />

        <Worked
          n={4}
          verify="20"
          title="How many orders build this tree?"
          technique="root first, then shuffle the two sides together"
          given={<>How many arrival orders of the keys 1 to 6 build exactly this search tree?{" "}
            <TreeDraw t={tW4} label="4 at the root; 2 and 6 below; 1 and 3 under 2; 5 on the left of 6" /></>}
          read={<>A parent has to arrive before its children. Everything else is free.</>}
          plan={<>Count the orders of each side alone. Then count the ways to mix the two sides, which never affect each other.</>}
          steps={[
            { do: <>The root is the first key to arrive. So 4 comes first, and five keys are left: 1, 2 and 3 go to the left side, and 5 and 6 to the right side.</> },
            { do: <><strong>The left side.</strong> 2 must come before 1 and 3, because it’s above them. Then 1 and 3 may come in either order.</>, math: r`2\,1\,3 \quad\text{or}\quad 2\,3\,1 \quad\Rightarrow\quad 2 \text{ orders}` },
            { do: <><strong>The right side.</strong> 6 must come before 5.</>, math: r`6\,5 \quad\Rightarrow\quad 1 \text{ order}` },
            { do: <><strong>Mix the two sides.</strong> They don’t affect each other. So choose which 3 of the 5 places belong to the left side.</>, math: r`\binom53 = 10` },
            { do: <>Multiply.</>, math: r`10 \cdot 2 \cdot 1 = 20` },
          ]}
          answer={<>20.</>}
          check={<>Another way: in a random order, each node must be first among the nodes of its own subtree. The sizes are 6, 3, 2, 1, 1, 1, so{" "}
            <M>{r`720 / (6 \times 3 \times 2) = 20`}</M>.</>}
          trap={<>Multiplying <M>{r`2 \times 1`}</M> and stopping. The sides don&rsquo;t have to arrive one after the other.</>}
        />

        <Proof title="sorted inorder, and why the next key always fits" color={IRIS}>
          <p>
            <strong>The rule gives a sorted inorder.</strong> For one node it&rsquo;s clear. In a larger tree, the left side comes out sorted and the right side comes
            out sorted, because both are smaller search trees. Every key on the left is below the root and every key on the right is above it, so{" "}
            <em>left, root, right</em> is sorted as well.
          </p>
          <p>
            <strong>A sorted inorder gives the rule.</strong> Take any node. Everything on its left comes before it in the inorder and everything on its right comes
            after. If the list is sorted (and the keys are different), those are the smaller and the larger ones.
          </p>
          <p>
            <strong>So the preorder is enough.</strong> The inorder is known from the keys alone, and preorder together with inorder fixes the tree.
          </p>
          <p>
            <strong>Replacing a node with two children.</strong> Let <M>s</M> be the smallest key on its right side. In the inorder <M>s</M> comes immediately after
            the node we delete. Taking a key out of a sorted list and letting its neighbour stand in its place leaves a sorted list, so the result is still a search
            tree. And <M>s</M> has no left child, since that would be smaller still and also on the right side. So removing it from its old place needs only the
            easy cases.
          </p>
          <MathBlock>{r`\dots,\ \text{left},\ \underbrace{x}_{\text{out}},\ s,\ \text{the rest of the right},\ \dots`}</MathBlock>
        </Proof>

        <h2>What the third band is testing</h2>
        <p>
          All four are about arrival orders, and all four look like they need every order tried. Ask instead which keys can affect the outcome at all. Usually it&rsquo;s a
          handful, and only who comes first among them matters.
        </p>
        <Practice accent={IRIS} problems={BST_PROBLEMS} />

        <PrevNext
          prev={{ href: "/learn/programming-and-algorithms/tree-traversals", label: "Tree traversals" }}
          next={{ href: "/learn/programming-and-algorithms/heaps", label: "Heaps" }}
        />
        <p style={{ fontSize: 13.5, color: "var(--muted)" }}>
          Use a different feature for the question on each row, and you get the <Link href="/learn/k-nearest-neighbors/k-d-trees" style={link}>k-d tree</Link>, which
          finds the nearest neighbours of a point without measuring them all.
        </p>
      </div>
    </article>
  );
}

const tMain = `8(3(1,6(4,)),12(10,14))`;
const tAfter = `10(3(1,6(4,)),12(,14))`;
const tW1 = `9(4(2,6(,7)),12(,15))`;
const tW2 = `8(3(1,10),14(9,15))`;
const tW3 = `9(4(2,7),15(12,20))`;
const tW4 = `4(2(1,3),6(5,))`;

const w3 = `leaf = lambda k: (k, None, None)
t = (9, (4, leaf(2), leaf(7)), (15, leaf(12), leaf(20)))

def f(t, x):
    best = None
    while t is not None:
        if t[0] <= x:
            best, t = t[0], t[2]
        else:
            t = t[1]
    return best

print(f(t, 14), f(t, 11))`;

const codeHeights = `import random
random.seed(0)

def height(keys):
    "insert the keys one by one and return the height of the tree"
    left, right, tallest = {}, {}, 0
    root = keys[0]
    for k in keys[1:]:
        at, depth = root, 1
        while True:
            side = left if k < at else right
            if at not in side:
                side[at] = k
                break
            at, depth = side[at], depth + 1
        tallest = max(tallest, depth)
    return tallest

print("  keys   least possible   shuffled (average of 20)   sorted")
for n in (15, 127, 1023):
    keys = list(range(n))
    in_order = height(keys)
    total = 0
    for _ in range(20):
        random.shuffle(keys)
        total += height(keys)
    print(f"{n:>6} {n.bit_length() - 1:>16} {total / 20:>26.1f} {in_order:>8}")`;

const outHeights = `  keys   least possible   shuffled (average of 20)   sorted
    15                3                        5.8       14
   127                6                       13.4      126
  1023                9                       20.7     1022`;
