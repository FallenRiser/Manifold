import Link from "next/link";
import { M, MathBlock } from "@/components/Math";
import { LessonHeader, Callout, Proof, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { PredictPrompt } from "@/components/PredictPrompt";
import { Snippet } from "@/components/Snippet";
import { Worked } from "@/components/Worked";
import { Practice } from "@/components/Practice";
import { GraphDraw } from "@/components/drawings";
import { PointerLab, Chain } from "@/components/labs/PointerLab";
import { PYTHON_SETUP } from "@/lib/runtimeSetup";
import { LINKED_PROBLEMS } from "@/content/algorithms/linked";

export const metadata = {
  title: "Linked lists — Manifold",
  description:
    "Each item knows only who comes next, so changing one arrow can add an item, or lose half the list. Inserting, deleting, reversing with three names, slow and fast pointers, and finding a loop. With a rewiring lab, four worked examples and fourteen problems.",
};

const IRIS = "var(--c-code)";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const r = String.raw;

export default function LinkedListsPage() {
  return (
    <article>
      <LessonHeader
        chips={["Structures", "Beginner"]}
        title={<>Linked lists</>}
        intro={<>In a treasure hunt, each clue says where the next one is. To add a clue in the middle you rewrite one note. Rub it out before copying what it said, and the rest of the
          hunt is lost.</>}
      />

      <div className="lesson">
        <h2>Each item knows only the next one</h2>
        <p>
          An array keeps its items side by side, so item 500 is easy to find. A <strong>linked list</strong> scatters them anywhere in memory. Each item sits in a{" "}
          <strong>node</strong>: a value, and a pointer called <code>next</code> to the node after it. The last one points to <code>None</code>. All you keep is a name for the first node,
          the <code>head</code>.
        </p>
        <Chain list="3 8 5 2" names={{ head: 0 }} />
        <Snippet>{`class Node:
    def __init__(self, value, next=None):
        self.value, self.next = value, next

head = Node(3, Node(8, Node(5, Node(2))))`}</Snippet>
        <p>
          To read it you walk: start at <code>head</code> and keep doing <code>p = p.next</code> until <code>p</code> is <code>None</code>. There&rsquo;s no other way in. That sets every
          cost:
        </p>
        <div style={{ overflowX: "auto", margin: "1.2rem 0" }}>
          <table style={{ borderCollapse: "collapse", fontSize: 14.5, minWidth: 440 }}>
            <thead>
              <tr style={{ borderBottom: "2px solid var(--border-strong)" }}><th style={cell}>To do this</th><th style={cell}>Array</th><th style={cell}>Linked list</th></tr>
            </thead>
            <tbody>
              <tr style={row}><td style={cell}>read item number <M>i</M></td><td style={cell}>constant</td><td style={cell}>linear, you walk there</td></tr>
              <tr style={row}><td style={cell}>find a value</td><td style={cell}>linear</td><td style={cell}>linear</td></tr>
              <tr style={row}><td style={cell}>add or remove the first item</td><td style={cell}>linear, everyone moves</td><td style={cell}>constant</td></tr>
              <tr style={row}><td style={cell}>add or remove after a node you hold</td><td style={cell}>linear, everyone after it moves</td><td style={cell}>constant</td></tr>
              <tr><td style={cell}>add at the end</td><td style={cell}>constant on average</td><td style={cell}>constant if you keep a <code>tail</code>, otherwise linear</td></tr>
            </tbody>
          </table>
        </div>
        <p>So arrays are good at jumping and linked lists are good at splicing, once you&rsquo;re at the place.</p>

        <h2>Take hold of the rest before you let go</h2>
        <p>Splicing takes two assignments. A new node <code>x</code> should go after <code>p</code>:</p>
        <Snippet>{`x.next = p.next
p.next = x`}</Snippet>

        <PredictPrompt
          accent={IRIS}
          prompt={<>Same two lines, other order: first <code>p.next = x</code>, then <code>x.next = p.next</code>. What happens?</>}
          options={["the same result", "an error", "x is added, but everything after it is lost", "x comes out in the wrong place"]}
          nudge="Locked in. Run the two lines in that order in the lab."
        />

        <LabFrame
          accent={IRIS}
          tryThis={<>Insert <code>x</code> in the wrong order first and see what fades. Then do it right. After that, reverse the list. It takes the same four lines, four times over, and
            you have to find their order.</>}
          insight={<>The only thing that keeps a node alive is an arrow or a name that leads to it. So before you overwrite an arrow, make sure something else holds what it pointed to.
            For insertion, that&rsquo;s <code>x</code>. For reversal, it&rsquo;s a third name, <code>rest</code>.</>}
        >
          <PointerLab accent={IRIS} />
        </LabFrame>

        <p>
          In the wrong order, <code>p.next</code> is already <code>x</code> when the second line reads it. So <code>x</code> points to itself, the rest is gone, and a walk through the list
          never ends. Python doesn&rsquo;t complain at all.
        </p>
        <p>
          <strong>Deleting</strong> the node after <code>p</code> takes one line, <code>p.next = p.next.next</code>. The first node has nobody before it, so it needs special care. A common
          trick is a <strong>dummy node</strong> that sits in front of the real first item, so that every item has someone before it.
        </p>
        <p>
          A <strong>doubly linked</strong> list also stores <code>prev</code>. You can walk both ways, and you can delete a node when all you hold is the node itself. The price is a second
          pointer per node and more arrows to keep right. In the middle of the list, that&rsquo;s 2 to delete and 4 to insert.
        </p>
        <p>
          In a <strong>circular</strong> list the last node points back to the first instead of to <code>None</code>. Keep a name for the <em>last</em> node and you have both ends: the
          first is <code>last.next</code>. So adding at the front or at the back takes constant time with one name. A walk has to stop when it&rsquo;s back where it started, because it
          will never meet <code>None</code>.
        </p>

        <h2>Reversing with three names</h2>
        <p>
          Walk along and turn each arrow round. You need to know who&rsquo;s behind you (<code>prev</code>), where you are (<code>cur</code>), and who&rsquo;s next (<code>rest</code>),
          because turning the arrow destroys the only path forward.
        </p>
        <Snippet>{`prev, cur = None, head
while cur:
    rest = cur.next        # hold on to the rest
    cur.next = prev        # turn the arrow round
    prev = cur             # both names step forward
    cur = rest
head = prev`}</Snippet>

        <Callout color={IRIS} title="Moving a name isn't changing the list">
          <p style={{ marginBottom: 0 }}>
            <code>p = p.next</code> moves your finger along. The list doesn&rsquo;t notice. <code>p.next = …</code> changes an arrow, and everyone who holds the list sees it. When you trace
            pointer code, first ask of each line whether there&rsquo;s a dot on the <em>left</em> of the equals sign.
          </p>
        </Callout>

        <h2>Two pointers instead of a count</h2>
        <p>You can&rsquo;t ask a linked list for its length without walking it. Two pointers often make that unnecessary:</p>
        <ul>
          <li><strong>The middle:</strong> move one pointer 1 step at a time and another 2. When the fast one reaches the end, the slow one is halfway.</li>
          <li><strong>The <M>k</M>-th from the end:</strong> send one pointer <M>k</M> steps ahead, then move both. When the first is <code>None</code>, the second is there.</li>
          <li><strong>Is there a loop?</strong> Slow and fast again. With no loop, the fast one hits <code>None</code>. With a loop, the two end up on the same node.</li>
        </ul>
        <CodeBlock setup={PYTHON_SETUP} fromScratch={codeList} />
        <CodeOutput>{outList}</CodeOutput>

        <h2>Four worked examples</h2>

        <Worked
          n={1}
          verify="3, 8, 2, 7"
          title="Which lines move, and which lines rewire?"
          technique="a dot on the left changes the list; no dot only moves a name"
          given={<>What four numbers are printed? <Snippet>{w1}</Snippet></>}
          read={<>A list 3, 8, 5, 2 with some surgery through the name <code>p</code>.</>}
          plan={<>Draw the four boxes. After every line, redraw either the finger or an arrow.</>}
          steps={[
            { do: <>Draw the list, and put a finger called <code>p</code> on the second node.</>, why: <><Snippet>{"3 -> 8 -> 5 -> 2\n     p                      # p = a.next"}</Snippet></> },
            { do: <><code>p.next = p.next.next</code> changes an arrow. 8 now points to the node behind the next one, the 2. So the 5 drops out.</>, why: <><Snippet>{"3 -> 8 -> 2\n     p"}</Snippet></> },
            { do: <><code>p = p.next</code> moves the finger along the new arrow. No arrow changes.</>, why: <><Snippet>{"3 -> 8 -> 2\n          p"}</Snippet></> },
            { do: <><code>p.next = Node(7)</code> changes an arrow again. The 2 was the last node, and now a 7 follows.</>, why: <><Snippet>{"3 -> 8 -> 2 -> 7\n          p"}</Snippet></> },
            { do: <>The loop prints the list from the front.</> },
          ]}
          answer={<>3 8 2 7.</>}
          check={<>Four nodes, minus one, plus one: four numbers. And the first is still 3, because nothing changed the name <code>a</code> before the printing loop.</>}
          trap={<>Moving <code>p</code> to 5 in the third line. The arrow from 8 was changed one line earlier.</>}
        />

        <Worked
          n={2}
          verify="6, 4"
          title="Every arrow in a doubly linked list"
          technique="count the ends that change, on both sides of the cut"
          given={<>A doubly linked list holds 1, 2, 3, 4, 5. You delete 3, and then insert a new node 9 between 4 and 5. How many times is a <code>next</code> or <code>prev</code> field
            assigned altogether, at the least? How many of those are fields of nodes that were in the list from the start?</>}
          read={<>Each neighbour pair has two arrows, one each way. Count the fields written.</>}
          plan={<>Handle the two operations separately. For each, list the new neighbour pairs.</>}
          parts={[
            {
              title: <>All assignments</>,
              steps: [
                { do: <>Every pair of neighbours needs two arrows: <code>next</code> one way and <code>prev</code> the other. So ask which pairs are new.</> },
                { do: <><strong>Deleting 3</strong> makes 2 and 4 neighbours. That’s one new pair, so 2 arrows.</>, why: <><Snippet>{"two.next = four\nfour.prev = two"}</Snippet></> },
                { do: <><strong>Inserting 9</strong> between 4 and 5 makes two new pairs: 4 with 9, and 9 with 5. That’s 4 arrows.</>, why: <><Snippet>{"four.next = nine\nnine.prev = four\nnine.next = five\nfive.prev = nine"}</Snippet></> },
                { do: <>Add them up.</>, math: r`2 + 4 = 6` },
              ],
              so: <>6 assignments</>,
            },
            {
              title: <>Those in old nodes</>,
              steps: [
                { do: <>Two of them are fields of the new node: <code>nine.prev</code> and <code>nine.next</code>.</>, math: r`6 - 2 = 4` },
              ],
              so: <>4</>,
            },
          ]}
          answer={<>6 assignments, 4 of them in old nodes.</>}
          check={<>Read the result backwards: 5, 9, 4, 2, 1. If one <code>prev</code> had been forgotten, the forward walk would look fine and the backward one wouldn&rsquo;t.</>}
          trap={<>Counting like a singly linked list, 1 for the deletion and 2 for the insertion, and stopping at 3.</>}
        />

        <Worked
          n={3}
          verify="4, 5"
          title="Where exactly is the middle?"
          technique="try the smallest odd case and the smallest even case"
          given={<>What two numbers are printed? <Snippet>{w3}</Snippet></>}
          read={<>The slow and fast pointers, on a list with 7 nodes and then one with 8. An even list has two middles, so which one do we get?</>}
          plan={<>Write the two positions side by side. The loop goes on while <code>fast</code> stands on a node that has a next.</>}
          parts={[
            {
              title: <>7 nodes</>,
              steps: [
                { do: <>Both pointers start on node 1. In every round slow moves one node and fast moves two. Write down where they are.</>, math: r`\begin{array}{c|cccc} \text{slow} & 1 & 2 & 3 & 4 \\ \hline \text{fast} & 1 & 3 & 5 & 7 \end{array}` },
                { do: <>7 is the last node. It has no next, so the loop stops.</> },
              ],
              so: <>4, exactly the middle</>,
            },
            {
              title: <>8 nodes</>,
              steps: [
                { do: <>It starts in the same way. But now node 7 has a next, so there’s one more round. Fast jumps past the end.</>, math: r`\begin{array}{c|ccccc} \text{slow} & 1 & 2 & 3 & 4 & 5 \\ \hline \text{fast} & 1 & 3 & 5 & 7 & \text{None} \end{array}` },
              ],
              so: <>5, the second of the two middle nodes</>,
            },
          ]}
          answer={<>4 and 5.</>}
          check={<>With 2 nodes: one round, and slow is on 2, again the second middle. With 1 node: no rounds, slow on 1. In general it&rsquo;s node{" "}
            <M>{r`\lfloor n/2 \rfloor + 1`}</M>.</>}
          trap={<>Assuming that it gives the first middle. A small change to the loop condition, <code>while fast.next and fast.next.next</code>, would give 4 for both.</>}
        />

        <Worked
          n={4}
          verify="5, 5, 3"
          title="Finding a loop, and where it starts"
          technique="they meet on a multiple of the loop length; then walk from both ends"
          given={
            <>
              Slow moves 1 node per turn and fast moves 2, both starting on node 0.
              <GraphDraw g={gW4} at={{ 0: [0, 0.5], 1: [0.9, 0.5], 2: [1.8, 0.5], 3: [2.7, 0.5], 4: [3.4, 0], 5: [4.3, 0], 6: [4.3, 1], 7: [3.4, 1] }} label="Nodes 0, 1, 2 lead into a loop of 3, 4, 5, 6, 7" />
              After how many turns do they first stand on the same node again, and which node is it? Then one pointer goes back to node 0 and both move 1 at a time. On which node do they
              meet?
            </>
          }
          read={<>Three nodes lead in, and five form the loop. Three answers are wanted.</>}
          plan={<>After <M>t</M> turns fast is <M>t</M> ahead. In the loop, being 5 ahead is the same as being level.</>}
          parts={[
            {
              title: <>Where they first meet</>,
              steps: [
                { do: <>Write down both positions after each turn. After node 7 the loop leads back to 3.</>, math: r`\begin{array}{c|cccccc} \text{turn} & 0 & 1 & 2 & 3 & 4 & 5 \\ \hline \text{slow} & 0 & 1 & 2 & 3 & 4 & 5 \\ \text{fast} & 0 & 2 & 4 & 6 & 3 & 5 \end{array}`, why: <>Fast goes 6, 7, 3 in turn 4, and 3, 4, 5 in turn 5.</> },
              ],
              so: <>After 5 turns, on node 5</>,
            },
            {
              title: <>Where they meet again</>,
              steps: [
                { do: <>One pointer goes back to node 0, and the other stays on 5. Now both move one node at a time.</>, math: r`\begin{array}{c|cccc} \text{step} & 0 & 1 & 2 & 3 \\ \hline \text{one} & 0 & 1 & 2 & 3 \\ \text{other} & 5 & 6 & 7 & 3 \end{array}` },
              ],
              so: <>On node 3. That’s where the loop begins.</>,
            },
          ]}
          answer={<>5 turns, on node 5. Then they meet on node 3, where the loop begins.</>}
          check={<>Fast: 0, 2, 4, 6, 3, 5. Yes, after 5 turns it&rsquo;s on 5. The second meeting is always at the entrance, and the proof below says why.</>}
          trap={<>Saying that they meet at the entrance the first time. They meet wherever the count happens to land.</>}
        />

        <Proof title="why slow and fast must meet, and why the second walk finds the entrance" color={IRIS}>
          <p>
            Let <M>m</M> nodes lead into a loop of <M>L</M> nodes. After <M>t</M> turns, slow has taken <M>t</M> steps and fast <M>{r`2t`}</M>. Until slow is in the loop, fast is somewhere slow
            hasn&rsquo;t reached, so they can&rsquo;t meet. Once <M>{r`t \ge m`}</M> both are in the loop, and two walkers in a loop stand on the same node exactly when their step counts differ by a
            multiple of <M>L</M>. Here the difference is <M>{r`2t - t = t`}</M>.
          </p>
          <p>
            So they first meet at the smallest multiple of <M>L</M> that is at least <M>m</M> (and at least 1). That&rsquo;s at most <M>{r`m + L`}</M>, so slow makes no more than one lap. The whole
            search is linear, with two names and no other memory.
          </p>
          <p>
            <strong>The entrance.</strong> At the meeting, slow has taken <M>{r`t = kL`}</M> steps in all. Let it take <M>m</M> more. It has then taken <M>{r`m + kL`}</M> steps from the head:
            in to the entrance, then <M>k</M> full laps.
          </p>
          <MathBlock>{r`\begin{gathered} \text{position after } m + kL \text{ steps} \\ = \text{position after } m \text{ steps} = \text{the entrance}. \end{gathered}`}</MathBlock>
          <p>
            A pointer that starts again from the head is also at the entrance after <M>m</M> steps. So they meet there. They can&rsquo;t meet earlier, since before that the second pointer is still
            outside the loop.
          </p>
        </Proof>

        <h2>What the third band is testing</h2>
        <p>
          Drawing a hundred nodes won&rsquo;t help. Draw four, find out what one round does, and then ask what the whole structure looks like afterwards. For the walkers in a loop, forget
          where they are and follow only the gap between them.
        </p>
        <Practice accent={IRIS} problems={LINKED_PROBLEMS} />

        <PrevNext
          prev={{ href: "/learn/programming-and-algorithms/queues-and-deques", label: "Queues and deques" }}
          next={{ href: "/learn/programming-and-algorithms/binary-trees", label: "Binary trees: shape and counting" }}
        />
        <p style={{ fontSize: 13.5, color: "var(--muted)" }}>
          When a network computes its loss, every result keeps a pointer back to the step it came from. Following those pointers backwards is how{" "}
          <Link href="/learn/backpropagation/automatic-differentiation" style={link}>gradients are found automatically</Link>.
        </p>
      </div>
    </article>
  );
}

const cell: React.CSSProperties = { textAlign: "left", padding: "8px 18px 8px 0", verticalAlign: "top", lineHeight: 1.55 };
const row: React.CSSProperties = { borderBottom: "1px solid var(--border)" };

const gW4 = `0>1 1>2 2>3 3>4 4>5 5>6 6>7 7>3`;

const w1 = `class Node:
    def __init__(self, value, next=None):
        self.value, self.next = value, next

a = Node(3, Node(8, Node(5, Node(2))))
p = a.next
p.next = p.next.next
p = p.next
p.next = Node(7)

while a:
    print(a.value, end=" ")
    a = a.next`;

const w3 = `class Node:
    def __init__(self, value, next=None):
        self.value, self.next = value, next

for n in (7, 8):
    head = None
    for v in range(n, 0, -1):
        head = Node(v, head)            # the list is 1, 2, ..., n
    slow = fast = head
    while fast and fast.next:
        slow = slow.next
        fast = fast.next.next
    print(slow.value)`;

const codeList = `class Node:
    def __init__(self, value, next=None):
        self.value, self.next = value, next

def build(values):
    front = Node(None)                   # a dummy, so the first item needs no special case
    p = front
    for v in values:
        p.next = Node(v)
        p = p.next
    return front.next

def show(p):
    out = []
    while p:
        out.append(str(p.value))
        p = p.next
    return " -> ".join(out)

def reverse(head):
    prev, cur = None, head
    while cur:
        rest = cur.next
        cur.next = prev
        prev = cur
        cur = rest
    return prev

def from_end(head, k):
    first = second = head
    for _ in range(k):
        first = first.next
    while first:
        first, second = first.next, second.next
    return second.value

h = build([3, 8, 5, 2, 9])
print(show(h))
print("2nd from the end:", from_end(h, 2))
r = reverse(h)
print(show(r))
print("h is still node", h.value, "and now the last, so from h:", show(h))`;

const outList = `3 -> 8 -> 5 -> 2 -> 9
2nd from the end: 2
9 -> 2 -> 5 -> 8 -> 3
h is still node 3 and now the last, so from h: 3`;
