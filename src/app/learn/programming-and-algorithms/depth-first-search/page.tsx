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
import { DepthLab } from "@/components/labs/DepthLab";
import { PYTHON_SETUP } from "@/lib/runtimeSetup";
import { DFS_PROBLEMS } from "@/content/algorithms/dfs";

export const metadata = {
  title: "Depth-first search — Manifold",
  description:
    "Go as deep as you can, then back up. The start and finish times form nested brackets, and they name every edge: tree, back, forward or cross. Orders, cycles, components, stack or recursion. With a lab, four worked examples and fourteen problems.",
};

const IRIS = "var(--c-code)";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const r = String.raw;

export default function DepthFirstPage() {
  return (
    <article>
      <LessonHeader
        chips={["Graphs", "Core idea"]}
        title={<>Depth-first search</>}
        intro={<>You&rsquo;re in a maze with a ball of string. Take any corridor you haven&rsquo;t tried. At a dead end, follow the string back to the last junction that has one left. You can&rsquo;t
          miss a room.</>}
      />

      <div className="lesson">
        <h2>Go on until you can&rsquo;t, then back up</h2>
        <p>
          Breadth-first search treats every node fairly. Depth-first search is stubborn: from each new node it goes straight on to another new one, and only turns back when there&rsquo;s nothing new
          left. Recursion does the backing up for you.
        </p>
        <Snippet>{`def visit(u):
    seen.add(u)                # u starts
    for v in g[u]:
        if v not in seen:
            visit(v)           # everything new beyond v, before u's next neighbour
                               # u finishes`}</Snippet>
        <p>
          The string is the call stack: the nodes that have <strong>started</strong> and not yet <strong>finished</strong>. Give the search a clock that ticks once at every start and once at every
          finish, and each node gets two numbers.
        </p>

        <PredictPrompt
          accent={IRIS}
          prompt={<>A search visits all 7 nodes of a graph. The first node starts at time 1. When does it finish?</>}
          options={["7", "8", "13", "14"]}
          nudge="Locked in. Run the lab to the end and look at the longest bar."
        />

        <LabFrame
          accent={IRIS}
          tryThis={<>Step through it and say what each edge will be called before the lab does. Then take the arrows away and run it again. Which names never appear?</>}
          insight={<>A bar is always inside another bar or completely clear of it. They never half overlap, because a node can&rsquo;t finish before the nodes it called. And without arrows there are only
            tree and back edges, because any other edge would already have been followed from its other end.</>}
        >
          <DepthLab accent={IRIS} />
        </LabFrame>

        <h2>Brackets</h2>
        <p>
          Write an opening bracket when a node starts and a closing one when it finishes. You get a properly matched string. Everything that&rsquo;s found from <M>u</M> starts and finishes{" "}
          <em>inside</em> <M>u</M>&rsquo;s brackets. So a node with <M>k</M> nodes below it takes <M>{r`2(k + 1)`}</M> ticks, its own two included, and you can work out times without following the
          search.
        </p>

        <h2>Every edge gets one of four names</h2>
        <p>When the search is at <M>u</M> and looks along an arrow to <M>v</M>, the state of <M>v</M> decides:</p>
        <div style={{ overflowX: "auto", margin: "1.2rem 0" }}>
          <table style={{ borderCollapse: "collapse", fontSize: 14.5, minWidth: 440 }}>
            <thead>
              <tr style={{ borderBottom: "2px solid var(--border-strong)" }}><th style={cell}>Node v is…</th><th style={cell}>Name</th><th style={cell}>What it means</th></tr>
            </thead>
            <tbody>
              <tr style={row}><td style={cell}>new</td><td style={cell}><strong>tree</strong></td><td style={cell}>the search goes to <M>v</M> now</td></tr>
              <tr style={row}><td style={cell}>started, not finished</td><td style={cell}><strong>back</strong></td><td style={cell}><M>v</M> is above <M>u</M> on its own branch: a cycle</td></tr>
              <tr style={row}><td style={cell}>finished, started after <M>u</M></td><td style={cell}><strong>forward</strong></td><td style={cell}>a shortcut to something already found below <M>u</M></td></tr>
              <tr><td style={cell}>finished before <M>u</M> started</td><td style={cell}><strong>cross</strong></td><td style={cell}>a jump to an older, separate branch</td></tr>
            </tbody>
          </table>
        </div>
        <p>
          In an <strong>undirected</strong> graph each edge can be tried from both ends, and the first try names it. If the search first looks along it from <M>u</M> to{" "}
          <M>v</M> and <M>v</M> is new, it&rsquo;s a tree edge. If <M>v</M> has already started, it&rsquo;s a back edge. Those are the only two cases.
        </p>
        <p>
          In a directed graph there&rsquo;s no fifth row either. An arrow from <M>u</M> to a node that starts only after <M>u</M> has finished can&rsquo;t exist, because the search looks along every arrow of <M>u</M> before it finishes{" "}
          <M>u</M>.
        </p>
        <CodeBlock setup={PYTHON_SETUP} fromScratch={codeDfs} />
        <CodeOutput>{outDfs}</CodeOutput>
        <p>
          A back edge is the sign of a <strong>cycle</strong>: a graph has one exactly when the search finds one. And in an undirected graph, the number of times you have to start again is the number of
          pieces.
        </p>

        <h2>Which orders are possible?</h2>
        <p>
          To test a given order, find the <strong>latest</strong> node in it that still has a new neighbour. The next node must be a neighbour of that one. (In a breadth-first order it&rsquo;s the{" "}
          <em>earliest</em> such node. One word apart, and that&rsquo;s the whole difference between the two searches.)
        </p>

        <h2>How deep, and what it costs</h2>
        <p>
          Every node starts once and every list is read once: <M>{r`\Theta(V + E)`}</M> with lists and <M>{r`\Theta(V^2)`}</M> with a matrix, like breadth-first. What differs is the memory. On a long line, or on a
          graph where every pair is joined, the stack gets as deep as there are nodes. On a star searched from its centre it never holds more than two. Python stops at about 1,000 calls, so big graphs need your
          own stack.
        </p>

        <Callout color={IRIS} title="Swapping the queue for a stack isn&rsquo;t quite enough">
          <p style={{ marginBottom: 0 }}>
            Take the breadth-first code, use a stack, and keep marking nodes when they&rsquo;re <em>added</em>. It still finds everything, but it isn&rsquo;t depth-first: a node gets claimed by the first
            neighbour that sees it, not by the deepest one. With a stack, mark a node when you <em>take it off</em>. Expect the order to differ from the recursive version too, since the last neighbour added comes
            off first.
          </p>
        </Callout>

        <h2>Four worked examples</h2>

        <Worked
          n={1}
          verify="2, 7, 9, 12"
          title="Start and finish times by hand"
          technique="write the brackets first, then number them"
          given={(
            <>
              Search depth-first from node 1, smallest new neighbour first, with node 1 starting at time 1. What are the start and finish times of node 3, and those of node 2?
              <GraphDraw g={g1} at={{ 1: [1.5, 0], 3: [0.6, 0.9], 4: [0, 1.9], 7: [1.2, 1.9], 6: [2.5, 0.9], 2: [2.1, 1.9], 5: [3.2, 1.9] }} label="Seven nodes. Edges 1-3, 1-6, 3-4, 3-7, 4-7, 2-6, 5-6 and 2-5." />
            </>
          )}
          read={<>The order of the nodes comes first, the times second.</>}
          plan={<>Write an opening bracket for each start and a closing one for each finish. Number them from left to right at the end.</>}
          steps={[
            { do: <>Start at 1 and always go on to the smallest new neighbour. When a node has none left, it’s finished, and you go back.</> },
            { do: <>From 1 to 3, from 3 to 4, from 4 to 7. The neighbours of 7 are 3 and 4, and both have been started. So 7 is finished, then 4, then 3.</> },
            { do: <>Back at 1, the next one is 6. From 6 to 2, and from 2 to 5. The neighbours of 5 are 2 and 6, both started. So 5 is finished, then 2, then 6, and at last 1.</> },
            { do: <>Now let the clock run. Every start and every finish takes one tick.</>, math: r`\begin{array}{r|cccccccccccccc} \text{time} & 1 & 2 & 3 & 4 & 5 & 6 & 7 & 8 & 9 & 10 & 11 & 12 & 13 & 14 \\ \hline \text{start} & 1 & 3 & 4 & 7 & & & & 6 & 2 & 5 & & & & \\ \text{finish} & & & & & 7 & 4 & 3 & & & & 5 & 2 & 6 & 1 \end{array}` },
            { do: <>Look up node 3: it starts at 2 and finishes at 7. Node 2 starts at 9 and finishes at 12.</> },
          ]}
          answer={<>Node 3 runs from 2 to 7, node 2 from 9 to 12.</>}
          check={<>Node 3 has two nodes below it, so 6 ticks: 2 to 7. Node 2 has one, so 4 ticks: 9 to 12.</>}
          trap={<>Visiting 7 straight from 3, because the edge is there. Node 4 is smaller, so it goes first, and 4 finds 7 before 3 gets back to it.</>}
        />

        <Worked
          n={2}
          verify="6, 10"
          title="Everybody knows everybody"
          technique="ask when the search first has to back up"
          given={<>In a graph with 6 nodes, every pair is joined. A depth-first search starts anywhere. How many nodes are on the stack at the deepest moment, and how many back edges are there?</>}
          read={<>No neighbour order is given, so the answer must be the same for all of them.</>}
          plan={<>Find the shape of the tree. Then use &ldquo;edges that aren&rsquo;t in the tree are back edges&rdquo;.</>}
          parts={[
            {
              title: <>Nodes on the stack</>,
              steps: [
                { do: <>Everybody is joined to everybody. So as long as there’s an unvisited node, the node you’re on has it as a neighbour, and you go on without turning back.</> },
                { do: <>You go through all 6 nodes in one line, and all of them are open at the end.</> },
              ],
              so: <>6</>,
            },
            {
              title: <>Back edges</>,
              steps: [
                { do: <>How many edges does the graph have? One for every pair.</>, math: r`\binom62 = 15` },
                { do: <>The search used 5 of them to get from node to node.</> },
                { do: <>In an undirected graph, every other edge is a back edge.</>, math: r`15 - 5 = 10` },
              ],
              so: <>10</>,
            },
          ]}
          answer={<>6 on the stack, 10 back edges.</>}
          check={<>In the line, the node at depth <M>k</M> has an edge to every node above it, and one of those is its tree edge. The rest: <M>{r`0 + 0 + 1 + 2 + 3 + 4 = 10`}</M>.</>}
          trap={<>Drawing a star, because the start is joined to everybody. That&rsquo;s the breadth-first tree.</>}
        />

        <Worked
          n={3}
          verify="4, 3, 2, 6, 5, 1"
          title="Printing on the way back"
          technique="a line after the loop runs when the node finishes"
          given={<>What six numbers are printed, in order? <Snippet>{w3}</Snippet></>}
          read={<>The print comes after the loop, so it shows the order of <em>finishing</em>.</>}
          plan={<>Follow the search and write a node down only when it has nothing left.</>}
          steps={[
            { do: <>The <code>print</code> comes after the loop. So a node is printed when all its neighbours are done, and not when you arrive.</> },
            { do: <>From 1 go to 2, and from 2 to 3. The first neighbour of 3 is 1, which has been seen. The next is 4, so go there.</> },
            { do: <>4 has no neighbours. It’s done.</>, why: <>Printed: 4</> },
            { do: <>Back at 3, nothing is left. Then back at 2, nothing is left either.</>, why: <>Printed: 4 3 2</> },
            { do: <>Back at 1, the next neighbour is 5. From 5, 4 has been seen, so go to 6. It has no neighbours.</>, why: <>Printed: 4 3 2 6</> },
            { do: <>Back at 5, nothing is left. Then back at 1, nothing is left.</>, why: <>Printed: 4 3 2 6 5 1</> },
          ]}
          answer={<>4 3 2 6 5 1.</>}
          check={<>Node 1 has to be last, since it&rsquo;s waiting for everybody. And 3 comes before 2 because 2 called it.</>}
          trap={<>Writing down 1 2 3 4 5 6. That&rsquo;s what you&rsquo;d get with the print as the first line of the function.</>}
        />

        <Worked
          n={4}
          verify="2, 2, 3"
          title="Naming edges from the times alone"
          technique="compare two intervals: which one is inside, or which one is earlier"
          given={(
            <>
              A depth-first search of a directed graph gave these start and finish times.
              <span style={{ display: "flex", flexWrap: "wrap", gap: "4px 20px", margin: "10px 0", fontVariantNumeric: "tabular-nums" }}>
                {tW4.split(" ").map((x) => { const [n, a, b] = x.split(/[:-]/); return <span key={n}>node <b>{n}</b>: {a} to {b}</span>; })}
              </span>
              These arrows aren&rsquo;t in the tree: {eW4.split(" ").map((e, i, all) => <span key={e} style={{ whiteSpace: "nowrap" }}>{e.replace(">", " → ")}{i < all.length - 1 ? ", " : "."}</span>)}{" "}
              How many of them are back edges, how many forward, and how many cross?
            </>
          )}
          read={<>There&rsquo;s no picture and you don&rsquo;t need one. The times hold the whole tree.</>}
          plan={<>For each arrow <M>{r`u \to v`}</M>, compare the two intervals. <M>v</M> around <M>u</M>: back. <M>v</M> inside <M>u</M>: forward. <M>v</M> over before <M>u</M> began: cross.</>}
          steps={[
            { why: <>4 → 2: [2, 9] is around [4, 5], so <strong>back</strong>. 7 → 6: [10, 13] is around [11, 12], so <strong>back</strong>.</> },
            { why: <>1 → 5: [7, 8] is inside [1, 14], <strong>forward</strong>. 2 → 4: [4, 5] is inside [2, 9], <strong>forward</strong>.</> },
            { why: <>6 → 3, 7 → 5 and 5 → 4: each time the second node was finished before the first one started. Three <strong>cross</strong> edges.</> },
          ]}
          answer={<>2 back, 2 forward, 3 cross.</>}
          check={<>All three cross edges point to a smaller start time. They always do: a cross edge can only lead to something older.</>}
          trap={<>Calling 5 → 4 a back edge because it goes to a lower number. Node 4 had already finished, so it isn&rsquo;t on the stack, and there&rsquo;s no cycle through it.</>}
        />

        <Proof title="brackets, undirected graphs, and cycles" color={IRIS}>
          <p>
            <strong>Two nodes&rsquo; times nest or stay apart.</strong> Say <M>u</M> starts before <M>v</M>. If <M>u</M> has finished by the time <M>v</M> starts, they&rsquo;re apart. If not, <M>u</M> is still on the stack
            when <M>v</M> goes on top of it. A stack gives back the top first, so <M>v</M> finishes before <M>u</M>, and <M>v</M>&rsquo;s interval lies inside <M>u</M>&rsquo;s. In that case <M>v</M> is below{" "}
            <M>u</M> in the tree.
          </p>
          <p>
            <strong>Undirected graphs have only tree and back edges.</strong> Take an edge <M>uv</M> where <M>u</M> starts first. Before <M>u</M> finishes, it looks along this edge. So <M>v</M> has started by then, and{" "}
            <M>v</M>&rsquo;s interval lies inside <M>u</M>&rsquo;s. That makes <M>u</M> an ancestor of <M>v</M>. The edge joins a node to its ancestor: it&rsquo;s a tree edge if it was used to find <M>v</M>, and a back
            edge otherwise. Nothing ever joins two separate branches.
          </p>
          <p>
            <strong>A cycle gives a back edge, and a back edge gives a cycle.</strong> A back edge <M>{r`u \to v`}</M> goes to an ancestor, and the tree has a path from that ancestor down to <M>u</M>. Together they
            make a cycle. For the other direction, take any directed cycle and let <M>v</M> be its first node to start. When <M>v</M> starts, the rest of the cycle is new, so all of it gets found before <M>v</M>{" "}
            finishes. That includes the node <M>u</M> just before <M>v</M>. So
          </p>
          <MathBlock>{r`\text{start}(v) < \text{start}(u) < \text{finish}(u) < \text{finish}(v),`}</MathBlock>
          <p>and the arrow <M>{r`u \to v`}</M> is looked at while <M>v</M> is open. That&rsquo;s a back edge.</p>
        </Proof>

        <h2>What the third band is testing</h2>
        <p>
          You could trace all four, given an afternoon. Ask instead what&rsquo;s left after a node is taken away, how big a branch is, or which way an edge is allowed to run. The times do the rest.
        </p>
        <Practice accent={IRIS} problems={DFS_PROBLEMS} />

        <PrevNext
          prev={{ href: "/learn/programming-and-algorithms/breadth-first-search", label: "Breadth-first search" }}
          next={{ href: "/learn/programming-and-algorithms/bridges-and-strong-pieces", label: "Bridges and strong pieces" }}
        />
        <p style={{ fontSize: 13.5, color: "var(--muted)" }}>
          Training a network needs every node&rsquo;s gradient after the nodes that use it. That&rsquo;s a depth-first finish order read backwards, and it&rsquo;s the heart of{" "}
          <Link href="/learn/backpropagation/automatic-differentiation" style={link}>automatic differentiation</Link>.
        </p>
      </div>
    </article>
  );
}

const cell: React.CSSProperties = { textAlign: "left", padding: "9px 18px 9px 0", verticalAlign: "top", lineHeight: 1.6 };
const row: React.CSSProperties = { borderBottom: "1px solid var(--border)" };

const g1 = `1-3 1-6 3-4 3-7 4-7 2-6 5-6 2-5`;
const tW4 = `1:1-14 2:2-9 3:3-6 4:4-5 5:7-8 6:10-13 7:11-12`;
const eW4 = `4>2 1>5 6>3 7>6 7>5 2>4 5>4`;

const w3 = `g = {1: [2, 5], 2: [3], 3: [1, 4], 4: [], 5: [4, 6], 6: []}
seen = set()

def visit(u):
    seen.add(u)
    for v in g[u]:
        if v not in seen:
            visit(v)
    print(u, end=" ")

visit(1)`;

const codeDfs = `def dfs(g):
    start, finish, kind, clock = {}, {}, {}, 0

    def visit(u):
        nonlocal clock
        clock += 1
        start[u] = clock
        for v in g[u]:
            if v not in start:
                kind[u, v] = "tree"
                visit(v)
            elif v not in finish:
                kind[u, v] = "back"
            elif start[v] > start[u]:
                kind[u, v] = "forward"
            else:
                kind[u, v] = "cross"
        clock += 1
        finish[u] = clock

    for u in g:                          # start again until every node is found
        if u not in start:
            visit(u)
    return start, finish, kind

# the graph in the lab, with arrows
g = {1: [2, 5, 6], 2: [3, 4], 3: [1], 4: [3], 5: [4, 6], 6: [7], 7: [5]}
start, finish, kind = dfs(g)
for u in g:
    print(f"node {u}: {start[u]:>2} to {finish[u]:>2}")
for name in ("tree", "back", "forward", "cross"):
    print(f"{name:>7}:", *[f"{u}->{v}" for (u, v), k in kind.items() if k == name])`;

const outDfs = `node 1:  1 to 14
node 2:  2 to  7
node 3:  3 to  4
node 4:  5 to  6
node 5:  8 to 13
node 6:  9 to 12
node 7: 10 to 11
   tree: 1->2 2->3 2->4 1->5 5->6 6->7
   back: 3->1 7->5
forward: 1->6
  cross: 4->3 5->4`;
