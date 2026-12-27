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
import { TopoLab } from "@/components/labs/TopoLab";
import { PYTHON_SETUP } from "@/lib/runtimeSetup";
import { TOPO_PROBLEMS } from "@/content/algorithms/topological";

export const metadata = {
  title: "Topological order — Manifold",
  description:
    "Line up tasks so that nothing comes before what it needs. Two ways to do it by hand, how to count the possible orders, what a loop does, and how the longest chain sets the finish date. With a lab, four worked examples and fourteen problems.",
};

const IRIS = "var(--c-code)";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const r = String.raw;

export default function TopologicalOrderPage() {
  return (
    <article>
      <LessonHeader
        chips={["Graphs", "Core idea"]}
        title={<>Topological order</>}
        intro={<>Socks before shoes. Shirt before jacket. Nobody says whether socks come before the shirt. With five clothes you just get dressed. With two
          hundred tasks, you need a method.</>}
      />

      <div className="lesson">
        <h2>Every arrow points forward</h2>
        <p>
          Draw a dot for each task and an arrow <M>{r`u \to v`}</M> whenever <M>u</M> has to be finished before <M>v</M> can start. A{" "}
          <strong>topological order</strong> is a line-up of all the dots in which every arrow points forward.
        </p>
        <p>
          Sometimes there isn&rsquo;t one. If A needs B, B needs C and C needs A, nobody can go first. A loop is the only thing that can go wrong: with no loop
          there&rsquo;s always an order, and usually there are many.
        </p>

        <h2>Take whatever is ready</h2>
        <ol>
          <li>Over each dot, write how many arrows come <em>in</em>. That&rsquo;s how many tasks it still waits for, its <strong>in-degree</strong>.</li>
          <li>Pick any dot with 0. It&rsquo;s ready. Write it down.</li>
          <li>Cross out its outgoing arrows, which lowers the number on each dot they point to. Go back to step 2.</li>
        </ol>
        <p>
          Each dot is removed once and each arrow crossed out once, so a program needs about <M>{r`V + E`}</M> steps for <M>V</M> dots and <M>E</M> arrows.
          If you ever run out of zeros with dots still left, there&rsquo;s a loop.
        </p>

        <PredictPrompt
          accent={IRIS}
          prompt={<>Six tasks with these arrows: A→C, B→C, B→D, C→E, D→E, D→F. How many different orders put every arrow forward?</>}
          options={["1", "4", "14", "720"]}
          nudge="Locked in. The lab counts them for you, and shows how."
        />

        <LabFrame
          accent={IRIS}
          tryThis={<>The number under a task is how many it still waits for. Line them all up, then restart and begin with the other ready task. What happens to
            the number of orders left? Then add the arrow from E to B.</>}
          insight={<>The orders split by who goes first: 5 begin with A, 9 begin with B, and that makes 14. That&rsquo;s how you count them on paper too. With the
            extra arrow, B waits for E and E waits for B, so only A can ever be taken. And F gets stuck as well. It isn&rsquo;t in the loop, it&rsquo;s
            just behind it.</>}
        >
          <TopoLab accent={IRIS} />
        </LabFrame>

        <h2>Or search first and read backwards</h2>
        <p>
          Depth-first search gives you an order for free. A dot finishes only after everything it can reach has finished. So write the dots down{" "}
          <strong>as they finish</strong>, then <strong>reverse the list</strong>. The last to finish goes first.
        </p>
        <p>
          Don&rsquo;t use the order in which they were <em>first visited</em>. A search can reach a shared dot early, through one parent, while another parent
          hasn&rsquo;t been seen yet.
        </p>

        <h2>How many orders, and when there&rsquo;s only one</h2>
        <p>
          To count orders, ask what can go first, count each case, and add. Two shortcuts save most of the work. If two groups of tasks have no arrows between
          them, only the way they interleave matters: 3 tasks in a chain and 2 in another chain mix in <M>{r`\binom52 = 10`}</M> ways. And a loose task can be
          slotted in at the end, wherever its own arrows allow.
        </p>
        <p>
          There&rsquo;s exactly <strong>one</strong> order when you never have a choice, which means each task has an arrow to the next one in the line. If two
          neighbours in the line have no arrow between them, swap them, and you&rsquo;ve got a second order.
        </p>

        <Callout color={IRIS} title="Before in the list isn’t the same as needed first">
          <p style={{ marginBottom: 0 }}>
            An order may put A before D when nothing connects them. It only means that nobody objected. To claim that A <em>must</em> come before D, you need a
            route of arrows from A to D. No route, and some other valid order has D first.
          </p>
        </Callout>

        <h2>The longest chain sets the date</h2>
        <p>
          Now let any number of tasks run at the same time. In each round, do everything that&rsquo;s ready. The number of rounds is the number of dots on the{" "}
          <strong>longest chain</strong> of arrows, however many helpers you have.
        </p>
        <p>
          If the tasks take different times, go through them in topological order and work out the earliest finish of each one:
        </p>
        <MathBlock>{r`\text{finish}(v) = \text{time}(v) + \max_{u \to v}\ \text{finish}(u)`}</MathBlock>
        <p>
          The order guarantees that everything on the right is known by the time you need it, so one pass is enough. For graphs <em>with</em> loops, nobody knows a
          fast way to find the longest route. Without loops it&rsquo;s this easy.
        </p>

        <CodeBlock setup={PYTHON_SETUP} fromScratch={codeOrder} />
        <CodeOutput>{outOrder}</CodeOutput>

        <h2>Four worked examples</h2>

        <Worked
          n={1}
          verify="3, 1, 5, 2, 4, 6"
          title="One order, by hand"
          technique="keep a list of what is ready, and update it after every step"
          given={<>Find the topological order that always takes the <strong>smallest</strong> numbered task that&rsquo;s ready.
            <GraphDraw g={gW1} at={{ 3: [0, 0.6], 1: [1, 0], 5: [1, 1.2], 2: [2, 0], 4: [2, 1.2], 6: [3, 0.6] }} label="Arrows: 3 to 1, 3 to 5, 5 to 2, 1 to 2, 2 to 6, 5 to 4, 4 to 6" /></>}
          read={<>The rule &ldquo;smallest that&rsquo;s ready&rdquo; only breaks ties. A task that still waits doesn&rsquo;t count, however small its number is.</>}
          plan={<>Write the arrows coming in: 1 has 1, 2 has 2, 3 has 0, 4 has 1, 5 has 1, 6 has 2. Then keep a ready list.</>}
          steps={[
            { do: <>For each task, count the arrows that come in. A task is ready when none is left.</>, math: r`\begin{array}{c|cccccc} \text{task} & 1 & 2 & 3 & 4 & 5 & 6 \\ \hline \text{arrows in} & 1 & 2 & 0 & 1 & 1 & 2 \end{array}` },
            { do: <><strong>Take 3</strong>, the only one with 0. Its arrows go to 1 and 5. Now both have 0.</>, why: <>Ready: 1 and 5</> },
            { do: <><strong>Take 1</strong>, the smaller one. Its arrow goes to 2, which still has 1 left.</>, why: <>Ready: 5</> },
            { do: <><strong>Take 5.</strong> Its arrows go to 2 and 4. Now both have 0.</>, why: <>Ready: 2 and 4</> },
            { do: <><strong>Take 2.</strong> Its arrow goes to 6, which still has 1 left.</>, why: <>Ready: 4</> },
            { do: <><strong>Take 4.</strong> Its arrow goes to 6. Now 6 has 0.</> },
            { do: <><strong>Take 6.</strong></> },
          ]}
          answer={<>3, 1, 5, 2, 4, 6.</>}
          check={<>Go through the arrows one at a time and see that each points to the right in the list: 3→1, 3→5, 5→2, 1→2, 2→6, 5→4, 4→6. All seven do.</>}
          trap={<>Taking 2 right after 1, because it&rsquo;s the smallest number left. It&rsquo;s still waiting for 5.</>}
        />

        <Worked
          n={2}
          verify="7"
          title="Counting the orders"
          technique="order the connected core first, then slot in the loose task"
          given={<>How many topological orders does this graph have?
            <GraphDraw g={gW2} at={{ 1: [0, 0], 2: [0, 1.1], 3: [1.1, 0], 4: [1.1, 1.1], 5: [2.2, 0] }} label="Arrows: 1 to 3, 2 to 3, 2 to 4, 3 to 5" /></>}
          read={<>In rounds it&rsquo;s {"{1, 2}"}, {"{3, 4}"}, {"{5}"}, which suggests <M>{r`2 \times 2 \times 1 = 4`}</M>. But nothing says a round has to finish before
            the next one starts.</>}
          plan={<>Task 4 has only one condition: after 2. So line up 1, 2, 3, 5 first and slot 4 in afterwards.</>}
          steps={[
            { do: <>First leave out task 4. 3 needs 1 and 2, and 5 needs 3. So only 1 and 2 can change places.</>, math: r`1\;2\;3\;5 \qquad\text{or}\qquad 2\;1\;3\;5` },
            { do: <>Now put 4 in. Its only condition is that it comes after 2.</> },
            { do: <><strong>In 1 2 3 5</strong> there are 3 places after the 2: before the 3, before the 5, and at the end.</> },
            { do: <><strong>In 2 1 3 5</strong> there are 4 places after the 2: before the 1, before the 3, before the 5, and at the end.</> },
            { do: <>Add them up.</>, math: r`3 + 4 = 7` },
          ]}
          answer={<>7.</>}
          check={<>By first task: starting with 1, the next is 2, and then 3, 4, 5 have to keep 3 before 5: 3 ways. Starting with 2 leaves 1, 3, 4, 5 with 1, 3, 5 in
            order and 4 anywhere: 4 ways. Again 7.</>}
          trap={<>Multiplying round by round. That gives 4 and misses orders such as 2, 4, 1, 3, 5, where 4 is done before 1.</>}
        />

        <Worked
          n={3}
          verify="2, 4, 1, 3, 5"
          title="The search version, in code"
          technique="write down finish times, then read them backwards"
          given={<>What five numbers are printed, in order? <Snippet>{w3}</Snippet></>}
          read={<>It&rsquo;s a depth-first search that notes each number when it <em>finishes</em>. The last line prints the list in reverse.</>}
          plan={<>Follow the search and write down only the finishes. Then turn the list around.</>}
          steps={[
            { do: <><code>visit(u)</code> first visits everything that <code>u</code> points to. Only then it writes <code>u</code> down. So the list <code>done</code> is in the order of finishing.</> },
            { do: <><strong>Start at 1.</strong> It points to 3, and 3 points to 5. 5 points nowhere, so it’s done first. Then 3, then 1.</>, why: <><Snippet>{"done: 5 3 1"}</Snippet></> },
            { do: <><strong>Start at 2.</strong> It points to 1, which is done, and to 4. 4 points to 3, which is done as well. So 4 is done, and then 2.</>, why: <><Snippet>{"done: 5 3 1 4 2"}</Snippet></> },
            { do: <>3, 4 and 5 are done already. <code>[::-1]</code> prints the list backwards.</>, why: <><Snippet>{"2 4 1 3 5"}</Snippet></> },
          ]}
          answer={<>2, 4, 1, 3, 5.</>}
          check={<>Every arrow points forward: 2→1, 2→4, 4→3, 1→3, 3→5. The search began at 1, yet 1 is third in the order, and that&rsquo;s fine.</>}
          trap={<>Printing the order of first visits: 1, 3, 5, 2, 4. It puts 3 before 4, but 4 has to come first.</>}
        />

        <Worked
          n={4}
          verify="11, 1"
          title="The finish date, and who can be late"
          technique="earliest finish forwards, then ask how late a task can end"
          given={<>The tasks take 3, 5, 4, 2, 3 and 4 days, for tasks 1 to 6 in that order. Any number can run at once. How many days does the whole thing
            take? By how many days could task 3 be late without delaying the end?
            <GraphDraw g={gW4} at={{ 1: [0, 0], 2: [0, 1.2], 3: [1.3, 0], 4: [1.3, 1.2], 5: [2.6, 0], 6: [2.6, 1.2] }} label="Arrows: 1 to 3, 1 to 4, 2 to 4, 3 to 5, 4 to 5, 4 to 6"
              sub={(v) => `${[3, 5, 4, 2, 3, 4][Number(v) - 1]} days`} /></>}
          read={<>The first part is the longest chain, counting days. The second is about the gap between the chain through task 3 and the longest one.</>}
          plan={<>Work out the earliest finish in the order 1, 2, 3, 4, 5, 6. Then see how late 5 may end, and step back to 3.</>}
          parts={[
            {
              title: <>The whole job</>,
              steps: [
                { do: <>For every task, work out when it’s done at the earliest. It can start when the last task it waits for is done.</>, math: r`\begin{aligned}\text{task 1:}&\quad 3\\ \text{task 2:}&\quad 5\\ \text{task 3 (after 1):}&\quad 3 + 4 = 7\\ \text{task 4 (after 1 and 2):}&\quad \max(3, 5) + 2 = 7\\ \text{task 5 (after 3 and 4):}&\quad \max(7, 7) + 3 = 10\\ \text{task 6 (after 4):}&\quad 7 + 4 = 11\end{aligned}` },
                { do: <>The job is over when the last task is.</> },
              ],
              so: <>11 days</>,
            },
            {
              title: <>The spare time of task 3</>,
              steps: [
                { do: <>Only task 5 waits for task 3. Task 5 is done on day 10, and the job ends on day 11. So task 5 may be 1 day late.</>, math: r`11 - 10 = 1` },
                { do: <>Then task 3 may be 1 day late too.</> },
              ],
              so: <>1 day</>,
            },
          ]}
          answer={<>11 days. Task 3 can be 1 day late.</>}
          check={<>The longest chain is 2, 4, 6: <M>{r`5 + 2 + 4 = 11`}</M>. The longest one through task 3 is 1, 3, 5: <M>{r`3 + 4 + 3 = 10`}</M>. The spare time is the
            difference.</>}
          trap={<>Adding the biggest task of each round: <M>{r`5 + 4 + 4 = 13`}</M>. Those three tasks aren&rsquo;t on one chain, so they overlap.</>}
        />

        <Proof title="an order exists exactly when there is no loop" color={IRIS}>
          <p>
            <strong>A loop rules it out.</strong> If <M>{r`a \to b \to \cdots \to a`}</M>, then in any line-up <M>a</M> would have to stand before itself.
          </p>
          <p>
            <strong>No loop guarantees one.</strong> First, some dot has no arrow coming in. Suppose every dot had one. Start anywhere and keep walking backwards
            along an incoming arrow. You never get stuck, and there are only finitely many dots, so sooner or later you meet a dot again. That&rsquo;s a loop, which
            we said there isn&rsquo;t.
          </p>
          <p>
            So take a dot with nothing coming in and put it first. What&rsquo;s left still has no loop, since removing things can&rsquo;t create one. Repeat until
            nothing is left. Every arrow points forward, because each dot was taken only when nothing before it remained.
          </p>
          <p>
            <strong>The search version works too.</strong> Take an arrow <M>{r`u \to v`}</M> and look at the moment the search, standing at <M>u</M>, examines it.
          </p>
          <ul>
            <li>If <M>v</M> is finished, it finished before <M>u</M>.</li>
            <li>If <M>v</M> is new, the search goes into it now and comes back before <M>u</M> finishes. Again <M>v</M> is first.</li>
            <li>If <M>v</M> is still open, then <M>u</M> was reached <em>from</em> <M>v</M>, and this arrow closes a loop. That can&rsquo;t happen here.</li>
          </ul>
          <p>
            So <M>v</M> always finishes before <M>u</M>, and in the reversed list <M>u</M> stands before <M>v</M>.
          </p>
        </Proof>

        <h2>What the third band is testing</h2>
        <p>
          Listing every order works for five tasks and collapses at seven. In these four, look for a symmetry (which of two is first?), or for a limit that
          can&rsquo;t be beaten and a plan that reaches it. Then there&rsquo;s nothing left to list.
        </p>
        <Practice accent={IRIS} problems={TOPO_PROBLEMS} />

        <PrevNext
          prev={{ href: "/learn/programming-and-algorithms/bridges-and-strong-pieces", label: "Bridges and strong pieces" }}
          next={{ href: "/learn/programming-and-algorithms/shortest-paths-with-weights", label: "Shortest paths with weights" }}
        />
        <p style={{ fontSize: 13.5, color: "var(--muted)" }}>
          Every neural network trains this way: <Link href="/learn/backpropagation/the-computational-graph" style={link}>the computational graph</Link> is worked
          through in a topological order, and then again in reverse for the gradients.
        </p>
      </div>
    </article>
  );
}

const gW1 = `3>1 3>5 5>2 1>2 2>6 5>4 4>6`;
const gW2 = `1>3 2>3 2>4 3>5`;
const gW4 = `1>3 1>4 2>4 3>5 4>5 4>6`;

const w3 = `g = {1: [3], 2: [1, 4], 3: [5], 4: [3], 5: []}
done = []

def visit(u):
    for v in g[u]:
        if v not in done:
            visit(v)
    done.append(u)

for u in g:
    if u not in done:
        visit(u)
print(*done[::-1])`;

const codeOrder = `from collections import deque

def line_up(after):
    waits = {v: 0 for v in after}
    for u in after:
        for v in after[u]:
            waits[v] += 1
    ready = deque(v for v in after if waits[v] == 0)
    order, rounds = [], {v: 1 for v in ready}
    while ready:
        u = ready.popleft()
        order.append(u)
        for v in after[u]:
            rounds[v] = max(rounds.get(v, 1), rounds[u] + 1)
            waits[v] -= 1
            if waits[v] == 0:
                ready.append(v)
    if len(order) < len(after):
        return f"no order: {len(after) - len(order)} tasks are in a loop or behind one"
    return f"{' '.join(order)}   in {max(rounds.values())} rounds"

tasks = {"A": ["C"], "B": ["C", "D"], "C": ["E"], "D": ["E", "F"], "E": [], "F": []}
print(line_up(tasks))
tasks["E"].append("B")
print(line_up(tasks))`;

const outOrder = `A B C D E F   in 3 rounds
no order: 5 tasks are in a loop or behind one`;
