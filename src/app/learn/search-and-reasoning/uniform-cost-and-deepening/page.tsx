import Link from "next/link";
import { M, MathBlock } from "@/components/Math";
import { LessonHeader, Callout, Proof, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { PredictPrompt } from "@/components/PredictPrompt";
import { Worked } from "@/components/Worked";
import { Practice } from "@/components/Practice";
import { GraphDraw } from "@/components/drawings";
import { DeepeningLab } from "@/components/labs/DeepeningLab";
import { PYTHON_SETUP } from "@/lib/runtimeSetup";
import { COST_PROBLEMS } from "@/content/search/uniformCost";

export const metadata = {
  title: "Uniform cost and iterative deepening — Manifold",
  description:
    "When steps have different prices, always take the cheapest state so far. When memory runs out, search deeper and deeper from the start again. Uniform cost search, depth limits, iterative deepening and what it really costs, and searching from both ends. A lab, four worked examples and a graded problem set.",
};

const PURPLE = "var(--c-theory)";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const cell: React.CSSProperties = { textAlign: "left", padding: "7px 14px 7px 0", borderBottom: "1px solid var(--border)", verticalAlign: "top" };
const head: React.CSSProperties = { ...cell, borderBottom: "1.5px solid var(--border-strong)" };
const r = String.raw;

const ALL: [string, React.ReactNode, React.ReactNode, string, string][] = [
  ["breadth-first", <M key="t">{r`b^d`}</M>, <M key="m">{r`b^d`}</M>, "yes", "fewest steps"],
  ["uniform cost", <>states cheaper than the goal</>, <>the same</>, "yes, if costs are positive", "cheapest"],
  ["depth-first", <M key="t">{r`b^m`}</M>, <M key="m">{r`b\,m`}</M>, "no, unless finite and with memory", "nothing"],
  ["depth-limited", <M key="t">{r`b^\ell`}</M>, <M key="m">{r`b\,\ell`}</M>, "only if the limit is large enough", "nothing"],
  ["iterative deepening", <M key="t">{r`b^d`}</M>, <M key="m">{r`b\,d`}</M>, "yes", "fewest steps"],
  ["from both ends", <M key="t">{r`b^{d/2}`}</M>, <M key="m">{r`b^{d/2}`}</M>, "yes", "fewest steps, with care"],
];

export default function UniformCostPage() {
  return (
    <article>
      <LessonHeader
        chips={["Search & reasoning", "Core idea"]}
        title={<>Uniform cost and iterative deepening</>}
        intro={<>The direct flight costs 400 euros, and three trains cost 90. Breadth-first search books the flight, because it&rsquo;s one step. It counts steps, and you count money.</>}
      />

      <div className="lesson">
        <h2>Take the cheapest so far</h2>
        <p>
          Give each step a cost. Then keep the loop of <Link href="/learn/search-and-reasoning" style={link}>the last page</Link>, and change one thing: from the waiting list, always <strong>take the state with the smallest cost so far</strong>, written <M>{r`g`}</M>. That&rsquo;s{" "}
          <strong>uniform cost search</strong>. It&rsquo;s the same idea as <Link href="/learn/programming-and-algorithms/shortest-paths-with-weights" style={link}>Dijkstra&rsquo;s algorithm</Link>, stopped at the goal.
        </p>
        <p>Two details decide whether it&rsquo;s right:</p>
        <ul>
          <li><strong>A cheaper way replaces a dearer one.</strong> If a neighbour is waiting already and you&rsquo;ve just found a cheaper way to it, lower its cost.</li>
          <li><strong>Test for the goal when you take it,</strong> not when it first appears on the list. It may be listed with 10, and a way for 8 is still waiting to be found.</li>
        </ul>
        <p>
          Why is the first way to a taken goal the cheapest? Everything else on the list costs at least as much already. If no step has a negative cost, going on from there can&rsquo;t make it cheaper. So states are taken in the order of their cheapest cost. The search looks at everything
          that&rsquo;s cheaper than the goal, in all directions alike.
        </p>
        <p>
          If all steps cost the same, that&rsquo;s the order of breadth-first search. If some steps cost 0, or less and less, it might never get done in an infinite graph. So one asks for every cost to be at least some small positive number.
        </p>

        <h2>The memory problem, and a cheeky answer</h2>
        <p>
          Breadth-first search finds the fewest steps and drowns in its own list. Depth-first search needs hardly any memory, and it can run past the goal for ever. A first repair is a <strong>limit</strong> <M>{r`\ell`}</M>: never go deeper than that. Then it always ends. But a limit that&rsquo;s too small misses
          the goal, and one that&rsquo;s too large may return a needlessly long way.
        </p>
        <p>
          So don&rsquo;t guess the limit. Try 0, then 1, then 2, and so on. Each time, start a completely new depth-first search from the root, and forget everything from the round before. That&rsquo;s <strong>iterative deepening</strong>.
        </p>

        <PredictPrompt
          accent={PURPLE}
          prompt={<>Every node has 10 children, and the goal is at depth 5. Iterative deepening starts all over again six times. How much more work is that than doing it once with breadth-first search?</>}
          options={["About six times as much", "About twice as much", "About 11% more", "Less"]}
          nudge="Locked in. The lab shows the rounds on a small tree. The exact number is below it."
        />

        <LabFrame
          accent={PURPLE}
          tryThis={<>Go through the rounds with &ldquo;Next node&rdquo;, or a whole round at once. How many nodes does each round take? Then tap the last node, O, as the goal, and compare the total with breadth-first search. At last, make C the goal.</>}
          insight={<>The rounds take 1, 3, 7 and 15 nodes. The early ones hardly count, because each level is larger than all levels above it together. For O it&rsquo;s 26 in all against 15. And whatever goal you choose, it&rsquo;s found in the round that belongs to its depth, so never by a detour.</>}
        >
          <DeepeningLab />
        </LabFrame>

        <h2>Why starting again is nearly free</h2>
        <p>Count by levels. With <M>b</M> children and a goal at the end of level <M>d</M>, the bottom level is visited once, the one above it twice, and so on up to the root, which is visited <M>{r`d + 1`}</M> times:</p>
        <MathBlock>{r`b^d + 2b^{d - 1} + 3b^{d - 2} + \dots + (d + 1).`}</MathBlock>
        <p>
          For 10 children and depth 5, that&rsquo;s 123,456 nodes. Breadth-first search takes 111,111. So it&rsquo;s 11% more, and the list never holds more than about 46 nodes instead of 100,000. In general the factor is about <M>{r`\frac{b}{b - 1}`}</M>: at worst about 2, when there are
          only two children. If every level had just one node, though, nothing would be cheap about it.
        </p>
        <p>
          It keeps the promise of breadth-first search, because it also finishes every depth before the next. So if all steps cost the same and the tree is large, it&rsquo;s the blind search to choose.
        </p>

        <h2>From both ends</h2>
        <p>
          If you know the goal state, search from the start and from the goal at the same time, until they meet. Each half goes only half as deep: <M>{r`b^{d/2} + b^{d/2}`}</M> instead of <M>{r`b^d`}</M>. For 10 children and 6 steps, about 2,000 nodes instead of a million. The conditions: you can walk the steps
          backwards, there&rsquo;s one goal (or a few), and at least one side remembers what it has seen.
        </p>

        <h2>The blind searches side by side</h2>
        <p>
          <M>b</M> neighbours, the nearest goal at depth <M>d</M>, the longest branch <M>m</M>, a limit <M>{r`\ell`}</M>. Times and memory are orders of size.
        </p>
        <div style={{ overflowX: "auto", overflowY: "hidden", margin: "1.1rem 0" }}>
          <table style={{ borderCollapse: "collapse", fontSize: 14.5, minWidth: 620 }}>
            <thead><tr>{["", "time", "memory", "finds a goal", "the way it finds"].map((h) => <th key={h} style={head}>{h}</th>)}</tr></thead>
            <tbody>{ALL.map((row) => <tr key={row[0]}>{row.map((c, i) => <td key={i} style={i ? cell : { ...cell, fontWeight: 650 }}>{c}</td>)}</tr>)}</tbody>
          </table>
        </div>

        <Callout color={PURPLE} title="Fewest steps isn't cheapest">
          <p style={{ marginBottom: 0 }}>
            Breadth-first search and iterative deepening both promise the <em>fewest steps</em>. That&rsquo;s the cheapest way only if every step costs the same. With different costs, take uniform cost search, or raise the limit on the <em>cost</em> instead of the depth. If a question says &ldquo;optimal&rdquo;,
            check which of the two it means.
          </p>
        </Callout>

        <CodeBlock setup={PYTHON_SETUP} fromScratch={codeCost} />
        <CodeOutput>{outCost}</CodeOutput>
        <p>The first part prints each state with its cost at the moment it&rsquo;s taken. In the second, watch the last column. The factor falls quickly as the number of children grows.</p>

        <h2>Four worked examples</h2>

        <Worked
          n={1}
          accent={PURPLE}
          verify="10, 8, 5"
          title="A goal that gets cheaper"
          technique="keep the list with its costs, and wait until the goal is taken"
          given={<><p style={{ margin: "0 0 8px" }}>Search from S to G with uniform cost search. With which cost is G listed first? What does the way cost in the end? How many states are taken, G included?</p>
            <GraphDraw g="S>A:1 S>B:4 A>B:2 A>C:6 A>G:9@0.6 B>C:3 B>D:6 C>G:2 D>G:1" at={{ S: [0, 1.1], A: [1, 0], B: [1, 2.1], C: [2, 1.2], D: [2.4, 2.1], G: [3.4, 1] }} unit={80} label="arrows S to A 1, S to B 4, A to B 2, A to C 6, A to G 9, B to C 3, B to D 6, C to G 2, D to G 1" accent={PURPLE} /></>}
          read={<>One trace, in which two costs get corrected.</>}
          plan={<>Write the waiting list after each step, and always take the smallest.</>}
          steps={[
            { do: <>Always take the state with the smallest cost so far. After each step, see whether something on the list has got cheaper.</> },
            { do: <><strong>Take S (0).</strong> List: A 1, B 4.</> },
            { do: <><strong>Take A (1).</strong> B now costs <M>{r`1 + 2 = 3`}</M>, better than 4. New: C with <M>{r`1 + 6 = 7`}</M>, and G with <M>{r`1 + 9 = 10`}</M>. List: B 3, C 7, G 10.</>, why: <>G is listed for the first time, with 10. But it isn’t taken yet.</> },
            { do: <><strong>Take B (3).</strong> C now costs <M>{r`3 + 3 = 6`}</M>, better than 7. New: D with <M>{r`3 + 6 = 9`}</M>. List: C 6, D 9, G 10.</> },
            { do: <><strong>Take C (6).</strong> G now costs <M>{r`6 + 2 = 8`}</M>, better than 10. List: G 8, D 9.</> },
            { do: <><strong>Take G (8).</strong> Now it’s the smallest, and the search is over.</>, why: <>5 states taken: S, A, B, C and G</> },
          ]}
          answer={<>First 10, in the end 8, by S, A, B, C, G. 5 states.</>}
          check={<><M>{r`1 + 2 + 3 + 2 = 8`}</M>. The way over D costs <M>{r`1 + 2 + 6 + 1 = 10`}</M>.</>}
          trap={<>Stopping when G first appears, with 10. Two states cheaper than that were still waiting.</>}
        />

        <Worked
          n={2}
          accent={PURPLE}
          verify="58, 40"
          title="All rounds together"
          technique="whole trees, one after the other"
          given={<>Every node has 3 children, and the goal is the last node at depth 3. How many nodes does iterative deepening take in all its rounds, and how many does breadth-first search take?</>}
          read={<>In the worst case, every round is a whole tree.</>}
          plan={<>Work out the size of a full tree for the limits 0, 1, 2 and 3.</>}
          parts={[
            {
              title: <>Iterative deepening</>,
              steps: [
                { do: <>Each round is a depth-first search down to a limit, and it starts again at the root. The goal is the very last node, so every round takes the whole tree down to its limit.</>, math: r`\begin{aligned}\text{limit } 0:&\quad 1\\ \text{limit } 1:&\quad 1 + 3 = 4\\ \text{limit } 2:&\quad 1 + 3 + 9 = 13\\ \text{limit } 3:&\quad 1 + 3 + 9 + 27 = 40\end{aligned}` },
                { do: <>Add up the rounds.</>, math: r`1 + 4 + 13 + 40 = 58` },
              ],
              so: <>58</>,
            },
            {
              title: <>Breadth-first search</>,
              steps: [
                { do: <>It goes through the tree once.</>, math: r`1 + 3 + 9 + 27 = 40` },
              ],
              so: <>40</>,
            },
          ]}
          answer={<>58 and 40.</>}
          check={<>By levels: <M>{r`27 + 2 \cdot 9 + 3 \cdot 3 + 4 \cdot 1 = 58`}</M>.</>}
          trap={<>Multiplying 40 by the number of rounds. Only the last round is that large.</>}
        />

        <Worked
          n={3}
          accent={PURPLE}
          verify="2222, 1111111"
          title="Meeting in the middle"
          technique="two half trees against one whole tree"
          given={<>Every state has 10 new neighbours, and the goal is 6 steps away. How many nodes are there if both ends search down to depth 3 (count both roots)? And how many down to depth 6 from one end?</>}
          read={<>Two trees of depth 3, or one of depth 6.</>}
          plan={<>Add up the levels.</>}
          parts={[
            {
              title: <>From both ends</>,
              steps: [
                { do: <>Each search goes down 3 levels. Add up its tree.</>, math: r`1 + 10 + 100 + 1000 = 1111` },
                { do: <>There are two of them.</>, math: r`2 \cdot 1111 = 2222` },
              ],
              so: <>2,222</>,
            },
            {
              title: <>From one end</>,
              steps: [
                { do: <>Now a single search has to go down 6 levels.</>, math: r`1 + 10 + 100 + \dots + 1\,000\,000 = 1\,111\,111` },
              ],
              so: <>1,111,111</>,
            },
          ]}
          answer={<>2,222 against 1,111,111.</>}
          check={<>The factor is 500. The two together have about <M>{r`2\sqrt{10^6}`}</M> nodes.</>}
          trap={<>Expecting half the work, because each side does half of the way. The work isn&rsquo;t proportional to the way.</>}
        />

        <Worked
          n={4}
          accent={PURPLE}
          verify="6, 7, 9, 8"
          title="A fee for every step"
          technique="add to every edge, and long ways suffer more"
          given={<>From S to G there are two ways. One has three steps, for 2 each. The other is a single step for 7. What do they cost, the long one first? Now a fee of 1 is added to every step. What do they cost now? Which way does uniform cost search take before, and which after?</>}
          read={<>Does the same change for every edge change the answer?</>}
          plan={<>Work out both ways twice.</>}
          parts={[
            {
              title: <>Before the fee</>,
              steps: [
                { do: <>Add up both ways.</>, math: r`\begin{aligned}\text{three steps:}&\quad 2 + 2 + 2 = 6\\ \text{one step:}&\quad 7\end{aligned}` },
              ],
              so: <>6 and 7. It takes the long way.</>,
            },
            {
              title: <>With the fee</>,
              steps: [
                { do: <>Every step now costs 1 more. The long way pays that three times, and the direct one only once.</>, math: r`\begin{aligned}\text{three steps:}&\quad 3 + 3 + 3 = 9\\ \text{one step:}&\quad 7 + 1 = 8\end{aligned}` },
              ],
              so: <>9 and 8. It takes the direct way.</>,
            },
          ]}
          answer={<>6 and 7, then 9 and 8. First the long way, then the direct one.</>}
          check={<>With a fee of <M>f</M> it&rsquo;s <M>{r`6 + 3f`}</M> against <M>{r`7 + f`}</M>. They&rsquo;re equal at <M>{r`f = \tfrac12`}</M>.</>}
          trap={<>Thinking that the same change for all edges can&rsquo;t matter. That&rsquo;s true for multiplying, not for adding.</>}
        />

        <Proof title="why uniform cost search is right" color={PURPLE}>
          <p>
            Let all costs be at least 0, and let <M>{r`g^*(v)`}</M> be the cost of the cheapest way from the start to <M>v</M>. We show: <strong>when a state is taken, its cost is <M>{r`g^*`}</M>.</strong>
          </p>
          <p>
            Suppose that&rsquo;s wrong, and let <M>v</M> be the first state that&rsquo;s taken with too high a cost, <M>{r`g(v) > g^*(v)`}</M>. Look at a cheapest way from the start to <M>v</M>, at the moment just before <M>v</M> is taken. The start has been taken, and <M>v</M> hasn&rsquo;t. So somewhere along
            this way there&rsquo;s a first state <M>y</M> that hasn&rsquo;t been taken yet (it may be <M>v</M> itself). The state <M>x</M> before it has been taken.
          </p>
          <p>
            <M>x</M> was taken before <M>v</M>, so its cost was right: <M>{r`g^*(x)`}</M>. When it was taken, <M>y</M> was put on the list with at most the cost <M>{r`g^*(x) + c(x, y)`}</M>, and that&rsquo;s <M>{r`g^*(y)`}</M>, because the way is a cheapest one. So <M>y</M> is waiting with its right cost. Now compare:
          </p>
          <MathBlock>{r`g(y) = g^*(y) \ \le\ g^*(v) \ <\ g(v).`}</MathBlock>
          <p>
            The first inequality holds because <M>y</M> comes before <M>v</M> on the way, and the steps between them don&rsquo;t cost less than 0. So <M>y</M> is on the list and strictly cheaper than <M>v</M>. But then the search would have taken <M>y</M>, not <M>v</M>. That&rsquo;s a contradiction.
          </p>
          <p>
            In particular the goal is taken with its cheapest cost. And you can see where a negative cost would break the argument: in <M>{r`g^*(y) \le g^*(v)`}</M>.
          </p>
        </Proof>

        <h2>What the third band is testing</h2>
        <p>Knowing what the promise rests on. Costs may not fall along a way. If they do, the method fails, and if you can rewrite a problem so that they don&rsquo;t, it works for things that don&rsquo;t look like costs at all.</p>
        <Practice accent={PURPLE} problems={COST_PROBLEMS} />

        <PrevNext
          prev={{ href: "/learn/search-and-reasoning", label: "States and uninformed search" }}
          next={{ href: "/learn/search-and-reasoning/greedy-and-a-star", label: "Greedy search and A*" }}
        />
        <p style={{ fontSize: 14.5, color: "var(--muted)" }}>
          Where this leads: finding the cheapest way when each step has a price and a chance of going wrong is what <Link href="/learn/planning" style={link}>planning</Link> in reinforcement learning is about. Value iteration there is a close relative of the search on this page.
        </p>
      </div>
    </article>
  );
}

const codeCost = `import heapq

edges = {"S": {"A": 1, "B": 4}, "A": {"B": 2, "C": 6, "G": 9}, "B": {"C": 3, "D": 6}, "C": {"G": 2}, "D": {"G": 1}, "G": {}}

def uniform_cost(start, goal):
    best, waiting, done = {start: 0}, [(0, start, start)], set()
    while waiting:
        cost, state, path = heapq.heappop(waiting)            # the cheapest one so far
        if state in done:
            continue                                          # an old, dearer entry
        done.add(state)
        print(f"  take {state} for {cost}")
        if state == goal:
            return path, cost
        for new, step in edges[state].items():
            if cost + step < best.get(new, float("inf")):
                best[new] = cost + step
                heapq.heappush(waiting, (cost + step, new, path + new))

print("best way:", *uniform_cost("S", "G"))

def nodes_taken(b, limit):
    return 1 if limit == 0 else 1 + b * nodes_taken(b, limit - 1)

print("\\nchildren  depth  all rounds  breadth-first  factor")
for b, d in ((2, 10), (3, 8), (10, 5)):
    rounds, once = sum(nodes_taken(b, l) for l in range(d + 1)), nodes_taken(b, d)
    print(f"{b:8} {d:6} {rounds:11} {once:14} {rounds / once:7.2f}")`;

const outCost = `  take S for 0
  take A for 1
  take B for 3
  take C for 6
  take G for 8
best way: SABCG 8

children  depth  all rounds  breadth-first  factor
       2     10        4083           2047    1.99
       3      8       14757           9841    1.50
      10      5      123456         111111    1.11`;
