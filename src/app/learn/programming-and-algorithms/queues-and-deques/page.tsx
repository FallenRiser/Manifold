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
import { RingLab } from "@/components/labs/RingLab";
import { PYTHON_SETUP } from "@/lib/runtimeSetup";
import { QUEUE_PROBLEMS } from "@/content/algorithms/queues";

export const metadata = {
  title: "Queues and deques — Manifold",
  description:
    "First in, first out, in a fixed ring of slots where nothing ever moves. Front and rear, full against empty, two stacks that make a queue, and deques that open at both ends. With a lab, four worked examples and fourteen problems.",
};

const IRIS = "var(--c-code)";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const r = String.raw;

export default function QueuesPage() {
  return (
    <article>
      <LessonHeader
        chips={["Structures", "Beginner"]}
        title={<>Queues and deques</>}
        intro={<>At a clinic, people take a number and sit down. When the doctor calls the next one, nobody shuffles along a seat. Only the number on the wall
          changes. That&rsquo;s how a fast queue works.</>}
      />

      <div className="lesson">
        <h2>First come, first served</h2>
        <p>
          A <strong>queue</strong> adds at one end, the rear, and removes at the other, the front. First in, first out. Print jobs, messages and web requests all
          wait like this, and in a few pages it&rsquo;s what makes breadth-first search work.
        </p>
        <p>
          The obvious way in Python is a list: <code>append</code> to join and <code>pop(0)</code> to leave. It gives the right answers and it&rsquo;s slow. When
          the first item leaves, every other item moves up one place. With a million waiting, one departure costs about a million moves.
        </p>

        <h2>Don&rsquo;t move the items, move the front</h2>
        <p>
          Leave everyone where they are and remember two numbers: <code>front</code>, the slot of the first item, and <code>rear</code>, the next free slot. Leaving
          moves <code>front</code> up by one. Joining fills <code>rear</code> and moves it up by one. Nothing else happens.
        </p>
        <p>
          There&rsquo;s one snag. The two numbers creep to the right and leave empty slots behind them. The fix is to bend the row into a ring: after the last slot comes slot 0
          again. In a ring of <M>m</M> slots, every step forward is taken <M>{r`\bmod m`}</M>.
        </p>

        <PredictPrompt
          accent={IRIS}
          prompt={<>A ring has 6 slots, 0 to 5, and starts empty at slot 0. You add 5 items, take 3, then add 3 more. Which slot does the last one land in?</>}
          options={["slot 1", "slot 2", "slot 5", "it doesn't fit"]}
          nudge="Locked in. The lab opens after five adds and two takes. Take one more, then add three."
        />

        <LabFrame
          accent={IRIS}
          tryThis={<>Keep adding until it&rsquo;s full and note the two pointers. Then take everything out and compare. After that, switch to &ldquo;keep one slot
            spare&rdquo; and do it again.</>}
          insight={<>No item ever moves. But a full ring and an empty ring have the same two pointers, so <code>front == rear</code> alone tells you nothing. There are two
            honest ways out: store the number of items as well, or give up one slot so that full looks different.</>}
        >
          <RingLab accent={IRIS} />
        </LabFrame>

        <p>So eight items were added in all, the last one was number 7 counting from 0, and <M>{r`7 \bmod 6 = 1`}</M>. Everything else is the same kind of
          counting:</p>
        <MathBlock>{r`\text{rear} = (\text{front} + \text{waiting}) \bmod m, \qquad \text{waiting} = (\text{rear} - \text{front}) \bmod m.`}</MathBlock>
        <p>
          The second formula can&rsquo;t tell 0 from <M>m</M>, which is the full-or-empty problem again. If one slot is kept spare, it&rsquo;s full when{" "}
          <M>{r`(\text{rear} + 1) \bmod m = \text{front}`}</M>, and a ring of <M>m</M> slots holds <M>{r`m - 1`}</M> items.
        </p>
        <CodeBlock setup={PYTHON_SETUP} fromScratch={codeRing} />
        <CodeOutput>{outRing}</CodeOutput>

        <Callout color={IRIS} title="Is rear the last item, or the slot after it?">
          <p style={{ marginBottom: 0 }}>
            Books disagree. Here <code>rear</code> is the next free slot. If a question says it&rsquo;s the slot of the <em>last item</em>, there&rsquo;s one more item than
            you&rsquo;d get from the formula: <M>{r`(\text{rear} - \text{front} + 1) \bmod m`}</M>. Read that line of the question twice, or write out the slots, which never lies.
          </p>
        </Callout>

        <h2>A deque opens at both ends</h2>
        <p>
          A <strong>deque</strong> (say &ldquo;deck&rdquo;) lets you add and remove at the front and at the back. In Python it&rsquo;s <code>collections.deque</code>, and all four
          moves take a fixed amount of work:
        </p>
        <div style={{ overflowX: "auto", margin: "1.2rem 0" }}>
          <table style={{ borderCollapse: "collapse", fontSize: 14.5, minWidth: 440 }}>
            <thead>
              <tr style={{ borderBottom: "2px solid var(--border-strong)" }}><th style={cell}>To do this</th><th style={cell}>Deque</th><th style={cell}>Plain list</th></tr>
            </thead>
            <tbody>
              <tr style={row}><td style={cell}>add at the back</td><td style={cell}><code>append(x)</code>, constant</td><td style={cell}>constant on average</td></tr>
              <tr style={row}><td style={cell}>remove from the back</td><td style={cell}><code>pop()</code>, constant</td><td style={cell}>constant</td></tr>
              <tr style={row}><td style={cell}>add at the front</td><td style={cell}><code>appendleft(x)</code>, constant</td><td style={cell}>linear, everyone moves</td></tr>
              <tr style={row}><td style={cell}>remove from the front</td><td style={cell}><code>popleft()</code>, constant</td><td style={cell}>linear, everyone moves</td></tr>
              <tr><td style={cell}>read the middle item</td><td style={cell}>linear, it has to walk there</td><td style={cell}>constant</td></tr>
            </tbody>
          </table>
        </div>
        <p>
          So use a deque as a queue with <code>append</code> and <code>popleft</code>, or as a stack with <code>append</code> and <code>pop</code>.
        </p>
        <p>
          Using both ends together does something neither can do alone. Say you want the largest of the last <M>k</M> numbers, all the way along a list. Keep a deque of
          candidates. When a new number arrives, remove every smaller one from the <em>back</em>, since they&rsquo;ll never win again, and add the new one. When the one at the{" "}
          <em>front</em> is too old, let it go. The front is always the largest. Each number goes in once and out once, so it&rsquo;s linear whatever <M>k</M> is.
        </p>

        <h2>Two stacks make a queue</h2>
        <p>
          A stack reverses the order. Do it twice and you&rsquo;re back where you started. Add by pushing onto stack one. To take, pop from stack two. If stack two is empty, first tip
          all of stack one into it, item by item. Now the oldest is on top.
        </p>
        <p>
          One take can be expensive, but it can&rsquo;t happen often. Each item is pushed twice and popped twice in its whole life: four moves, so <M>n</M> items cost at most{" "}
          <M>{r`4n`}</M>.
        </p>

        <p>
          It works the other way round too. To make a <strong>stack out of two queues</strong>, put each new item into the empty queue, then move everything from the full one in behind it, and swap their
          names. The newest is now at the front. Here every push costs the whole pile, so <M>n</M> of them cost about <M>{r`n^2`}</M>. Nothing gets spread out.
        </p>

        <h2>Which one do you need?</h2>
        <p>Ask one question: <strong>what has to come out next?</strong></p>
        <ul>
          <li><strong>The newest:</strong> a stack.</li>
          <li><strong>The oldest:</strong> a queue.</li>
          <li><strong>Either end:</strong> a deque.</li>
          <li><strong>The one with this name:</strong> a dictionary.</li>
          <li><strong>The smallest, or the most urgent:</strong> a priority queue, built from a heap a few pages on.</li>
        </ul>

        <h2>Four worked examples</h2>

        <Worked
          n={1}
          verify="7, 3, 4"
          title="Following two pointers round a ring"
          technique="front counts the takes, rear counts the adds"
          given={<>A ring has 8 slots, 0 to 7, and starts empty with front and rear at 0. Then 7 items are added, 5 taken, 4 added and 2 taken. Where are front and rear (the next
            free slot), and how many items are waiting?</>}
          read={<>Only totals matter. The order would matter only if it overflowed or ran empty on the way.</>}
          plan={<>Front has moved once per take and rear once per add. Reduce both by whole circles of 8.</>}
          steps={[
            { do: <>Make sure first that the ring never overflows or runs empty. Follow the number of items waiting.</>, math: r`0 \;\xrightarrow{+7}\; 7 \;\xrightarrow{-5}\; 2 \;\xrightarrow{+4}\; 6 \;\xrightarrow{-2}\; 4`, why: <>It stays between 0 and 8. So you may work with the totals. And 4 are waiting at the end.</> },
            { do: <><strong>Front</strong> moves one place for every item taken. That’s <M>{r`5 + 2 = 7`}</M> places.</>, math: r`7 \bmod 8 = 7` },
            { do: <><strong>Rear</strong> moves one place for every item added. That’s <M>{r`7 + 4 = 11`}</M> places. After 8 it’s back at slot 0.</>, math: r`11 \bmod 8 = 3` },
          ]}
          answer={<>Front 7, rear 3, and 4 waiting.</>}
          check={<>The items are in slots 7, 0, 1 and 2, which is four of them.</>}
          trap={<>Saying that front can&rsquo;t be larger than rear. After a wrap it often is.</>}
        />

        <Worked
          n={2}
          verify="6, 0, 7"
          title="When rear means the last item"
          technique="write the occupied slots; the formula follows"
          given={<>A ring has 10 slots, 0 to 9. Here <code>front = 7</code> is the slot of the first item and <code>rear = 2</code> is the slot of the <em>last</em> item. How many are
            waiting? After 3 more are taken and then 5 added, what are front and rear?</>}
          read={<>The other meaning of rear. The count changes by one, and so does the place of a new item.</>}
          plan={<>List the slots once to be safe. Then move the two numbers.</>}
          parts={[
            {
              title: <>How many are waiting?</>,
              steps: [
                { do: <>The first item is in slot 7, and the last one in slot 2. Go round from 7 to 2, and count the slots.</>, math: r`7, \; 8, \; 9, \; 0, \; 1, \; 2` },
                { do: <>With the formula: last minus first plus 1. That’s negative, so add a whole circle.</>, math: r`2 - 7 + 1 = -4, \qquad -4 + 10 = 6` },
              ],
              so: <>6</>,
            },
            {
              title: <>After taking 3 and adding 5</>,
              steps: [
                { do: <>Front moves 3 places on.</>, math: r`(7 + 3) \bmod 10 = 0` },
                { do: <>Rear moves 5 places on. Each new item goes into the slot after the last one.</>, math: r`(2 + 5) \bmod 10 = 7` },
              ],
              so: <>Front 0 and rear 7</>,
            },
          ]}
          answer={<>6 waiting. Then front 0 and rear 7.</>}
          check={<><M>{r`6 - 3 + 5 = 8`}</M>, and slots 0 to 7 are eight slots.</>}
          trap={<>Taking the difference, <M>{r`7 - 2 = 5`}</M>. That counts neither the items nor the free slots. The free ones are 3, 4, 5 and 6.</>}
        />

        <Worked
          n={3}
          verify="1, 2, 3, 9, 13"
          title="Working both ends of a deque"
          technique="write the whole deque after every pass"
          given={<>What five numbers are printed? <Snippet>{w3}</Snippet></>}
          read={<>Even numbers join at the front. An odd one takes the front item, adds itself, and puts the result at the back.</>}
          plan={<>Four passes, so write four lines. Mind which end each word means.</>}
          steps={[
            { do: <>Start with the three items, and follow the loop for x = 4, 5, 6 and 7. Write down the deque after every round.</>, why: <><Snippet>{"start     1 2 3"}</Snippet></> },
            { do: <>4 is even, so it’s added at the front (the left).</>, why: <><Snippet>{"x = 4     4 1 2 3"}</Snippet></> },
            { do: <>5 is odd. The front item 4 comes out, and <M>{r`4 + 5 = 9`}</M> goes to the back.</>, why: <><Snippet>{"x = 5     1 2 3 9"}</Snippet></> },
            { do: <>6 is even, so it’s added at the front.</>, why: <><Snippet>{"x = 6     6 1 2 3 9"}</Snippet></> },
            { do: <>7 is odd. The front item 6 comes out, and <M>{r`6 + 7 = 13`}</M> goes to the back.</>, why: <><Snippet>{"x = 7     1 2 3 9 13"}</Snippet></> },
          ]}
          answer={<>1 2 3 9 13.</>}
          check={<>Nothing is lost, only moved and added. The numbers 1 to 7 add up to 28, and so do these.</>}
          trap={<>Reading <code>append</code> as &ldquo;add at the front&rdquo;. With a deque, the plain names are always the right-hand end.</>}
        />

        <Worked
          n={4}
          verify="6, 27"
          title="What a queue made of two stacks really costs"
          technique="charge the moves to the items"
          given={<>A queue is made from two stacks. Add 1, 2, 3, 4, 5. Take two items. Add 6 and 7. Take four items. Which item comes out last, and how many pushes and pops
            were made in total, on both stacks together?</>}
          read={<>The order out is a plain queue&rsquo;s order. The cost depends on when the tipping happens.</>}
          plan={<>Don&rsquo;t simulate. Count what each item has been through by the end.</>}
          parts={[
            {
              title: <>The last item to come out</>,
              steps: [
                { do: <>Two stacks or not, it’s a queue: first in, first out. <M>{r`2 + 4 = 6`}</M> items are taken, so the last is item 6.</> },
              ],
              so: <>6</>,
            },
            {
              title: <>The pushes and pops</>,
              steps: [
                { do: <>What happens to one item? It’s pushed on stack one. Later it’s tipped over: popped there, and pushed on stack two. At the end it’s popped from stack two.</>, why: <>4 moves for an item that has come out.</> },
                { do: <>Items 1 to 6 have come out.</>, math: r`6 \cdot 4 = 24` },
                { do: <>Item 7 is still inside. When item 6 was wanted, stack two was empty, so 6 and 7 were tipped over together. Item 7 has been pushed, popped and pushed.</>, why: <>3 moves</> },
                { do: <>Add them up.</>, math: r`24 + 3 = 27` },
              ],
              so: <>27</>,
            },
          ]}
          answer={<>Item 6, and 27 moves.</>}
          check={<>By operation: the adds cost 7. The takes cost 11, 1, 1, 1, 1 and 5. Total <M>{r`7 + 20 = 27`}</M>.</>}
          trap={<>Tipping 6 and 7 across as soon as they arrive. They have to wait until stack two is empty, or 6 would land on top of 3 and jump the queue.</>}
        />

        <Proof title="the moving window really is linear, and really is right" color={IRIS}>
          <p>
            <strong>It&rsquo;s right.</strong> Keep positions in the deque, with these two facts true after every step: positions increase from front to back, and their values
            decrease. Adding a new number removes every smaller or equal value from the back first, so both facts survive. Removing an old position from the front can&rsquo;t break
            them either.
          </p>
          <p>
            Now, why is the front the largest in the window? Take any position <M>i</M> in the window. If it&rsquo;s still in the deque, the front is at least as large, because
            the values decrease. If it isn&rsquo;t, it was thrown out by a later number that was at least as large, and that one is still in the window, since it&rsquo;s younger.
            If that one has been thrown out too, follow the chain. Each step goes later, so it ends at a number in the deque, and the front is at least as large as that.
          </p>
          <p>
            <strong>It&rsquo;s linear.</strong> Each position is added once and removed at most once. For <M>n</M> numbers that&rsquo;s at most <M>{r`2n`}</M> moves. Checking every
            window from scratch costs about <M>{r`nk`}</M>.
          </p>
        </Proof>

        <h2>What the third band is testing</h2>
        <p>
          Playing out every step is the slow way in all four. Count by item instead: what does one item cost, how long does it rule, how far has it turned in total, how many choices
          were there? Then multiply or add.
        </p>
        <Practice accent={IRIS} problems={QUEUE_PROBLEMS} />

        <PrevNext
          prev={{ href: "/learn/programming-and-algorithms/stacks", label: "Stacks" }}
          next={{ href: "/learn/programming-and-algorithms/linked-lists", label: "Linked lists" }}
        />
        <p style={{ fontSize: 13.5, color: "var(--muted)" }}>
          Networks that learn to play games train from a memory of recent moments, and when it&rsquo;s full the newest replaces the oldest. That&rsquo;s this ring:{" "}
          <Link href="/learn/function-approximation/experience-replay" style={link}>experience replay</Link>.
        </p>
      </div>
    </article>
  );
}

const cell: React.CSSProperties = { textAlign: "left", padding: "8px 18px 8px 0", verticalAlign: "top", lineHeight: 1.55 };
const row: React.CSSProperties = { borderBottom: "1px solid var(--border)" };

const w3 = `from collections import deque
d = deque([1, 2, 3])
for x in range(4, 8):
    if x % 2 == 0:
        d.appendleft(x)
    else:
        d.append(d.popleft() + x)
print(*d)`;

const codeRing = `class Ring:
    def __init__(self, room):
        self.slots = [None] * room
        self.front = 0                       # slot of the first item
        self.size = 0                        # how many are waiting

    def add(self, x):
        if self.size == len(self.slots):
            return "full"
        rear = (self.front + self.size) % len(self.slots)
        self.slots[rear] = x
        self.size += 1
        return f"{x} into slot {rear}"

    def take(self):
        if self.size == 0:
            return "empty"
        x = self.slots[self.front]
        self.front = (self.front + 1) % len(self.slots)
        self.size -= 1
        return f"{x} out, front is now {self.front}"

q = Ring(4)
for x in "ABC":
    print(q.add(x))
print(q.take())
print(q.take())
for x in "DEFG":
    print(q.add(x))`;

const outRing = `A into slot 0
B into slot 1
C into slot 2
A out, front is now 1
B out, front is now 2
D into slot 3
E into slot 0
F into slot 1
full`;
