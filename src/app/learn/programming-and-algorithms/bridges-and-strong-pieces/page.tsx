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
import { CutLab } from "@/components/labs/CutLab";
import { PYTHON_SETUP } from "@/lib/runtimeSetup";
import { CONNECTIVITY_PROBLEMS } from "@/content/algorithms/connectivity";

export const metadata = {
  title: "Bridges and strong pieces — Manifold",
  description:
    "Which edge, or which node, is holding a graph together? And when edges have a direction, who can get back home? Bridges, cut nodes, strongly connected pieces and what turning every arrow round tells you. With a lab, four worked examples and fourteen problems.",
};

const IRIS = "var(--c-code)";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const r = String.raw;

export default function ConnectivityPage() {
  return (
    <article>
      <LessonHeader
        chips={["Graphs", "Core idea"]}
        title={<>Bridges and strong pieces</>}
        intro={<>One road is closed and nobody notices. Another is closed and half the island is cut off. And in a town of one-way streets, is there always a way back home? Both questions are about what
          holds a graph together.</>}
      />

      <div className="lesson">
        <h2>An edge you can&rsquo;t do without</h2>
        <p>
          A <strong>bridge</strong> is an edge whose removal breaks a piece of the graph in two. A <strong>cut node</strong> does the same when you remove the node with all its edges. There&rsquo;s a simple test for a bridge:
        </p>
        <MathBlock>{r`\text{an edge is a bridge} \iff \text{it lies on no cycle}`}</MathBlock>
        <p>
          If it lies on a cycle, the rest of the cycle is a detour. If its two ends have a detour, that detour and the edge make a cycle. So in a tree every edge is a bridge, and in a ring none is.
        </p>
        <p>
          An end of a bridge is a cut node, unless it has no other edges. But a cut node doesn&rsquo;t need a bridge: two triangles that share one node have no bridge at all, and still fall apart without that node.
        </p>

        <PredictPrompt
          accent={IRIS}
          prompt={<>In a town of one-way streets you can drive from A to B, and from B to C. Which of these can you be sure of?</>}
          options={["From C to A", "From A to C", "From B to A", "All of them"]}
          nudge="Locked in. The second half of the lab is a town like that."
        />

        <LabFrame
          accent={IRIS}
          tryThis={<>With two-way roads, find every road and every crossing that breaks the town. Then switch to one-way roads and tap each crossing in turn. Into how many strong pieces does the town fall?</>}
          insight={<>Three roads are bridges: 3&ndash;4, 5&ndash;7 and 6&ndash;8, exactly the ones on no cycle. With one-way roads, {"{1, 2, 3}"} and {"{4, 5, 6}"} are strong pieces. You can go from the first to the
            second and never come back. 7 and 8 are pieces of their own: a dead end, and a place nobody can get to.</>}
        >
          <CutLab accent={IRIS} />
        </LabFrame>

        <h2>With arrows, both ways count</h2>
        <p>
          Two nodes of a directed graph are <strong>strongly connected</strong> if there&rsquo;s a route from each to the other. If A and B are, and B and C are, then A and C are too. So the nodes fall into groups, the{" "}
          <strong>strong pieces</strong>, and every node belongs to exactly one, if only by itself. Two nodes are in the same strong piece exactly when some round trip, with repeats allowed, visits both.
        </p>
        <p>
          Shrink each strong piece to a single dot and look at the arrows between them. <strong>That picture has no loops</strong>: a loop would have made one bigger piece. So it has a topological order. Some pieces can only be
          left and some can only be entered.
        </p>

        <h2>Turn every arrow round</h2>
        <p>
          Reverse all the arrows. Whoever you could reach before can now reach you. That turns a hard-looking question into an easy one. <em>Who can get to s?</em> Search from <M>s</M> in the reversed graph.
        </p>
        <ul>
          <li><strong>Is the whole graph one strong piece?</strong> Two searches from any one node decide it: one along the arrows, one against them. Both must reach everybody.</li>
          <li><strong>Which strong piece is s in?</strong> The nodes that both searches find.</li>
          <li>Reversing changes who reaches whom, but the strong pieces stay the same, because a round trip backwards is still a round trip.</li>
        </ul>
        <p>
          Breadth-first or depth-first makes no difference here. From the same start, in the same graph, they find the same set. What does make a difference is the direction of the arrows.
        </p>
        <CodeBlock setup={PYTHON_SETUP} fromScratch={codeCut} />
        <CodeOutput>{outCut}</CodeOutput>
        <p>
          The bridge search needs only one depth-first pass. For each node it keeps the earliest start time that can be reached from its branch with one back edge. If that never gets above the tree edge, the edge is a bridge.
        </p>

        <Callout color={IRIS} title="Connected if you ignore the arrows isn’t strongly connected">
          <p style={{ marginBottom: 0 }}>
            A row of arrows 1 → 2 → 3 is in one piece on paper, and it has three strong pieces. Every node of a strong piece with more than one member needs an arrow in and an arrow out. So a node with nothing
            coming in, or nothing going out, is always a strong piece by itself.
          </p>
        </Callout>

        <h2>Four worked examples</h2>

        <Worked
          n={1}
          verify="2, 3"
          title="What holds this together?"
          technique="cross out everything that lies on a cycle; what's left are the bridges"
          given={(
            <>
              How many bridges does this graph have, and how many cut nodes?
              <GraphDraw g={gW1} at={{ 1: [0, 0], 2: [0, 1.4], 3: [1, 0.7], 4: [2.1, 0.7], 5: [3.1, 0], 6: [3.1, 1.4], 7: [4.2, 1.4] }} label="Two triangles, 1 2 3 and 4 5 6, joined by the edge 3-4, and a node 7 joined to 6." />
            </>
          )}
          read={<>Two different counts. For the first look at edges, for the second at nodes.</>}
          plan={<>Mark the cycles. Then take each end of a bridge and see if it has other edges.</>}
          parts={[
            {
              title: <>The bridges</>,
              steps: [
                { do: <>An edge is a bridge if there’s no way round it. An edge on a cycle always has one: the rest of the cycle.</> },
                { do: <>The cycles are 1 2 3 and 4 5 6. That’s six edges, and none of them is a bridge.</> },
                { do: <>Two edges are left: 3–4 and 6–7. If you take one away, the graph falls apart.</> },
              ],
              so: <>2 bridges</>,
            },
            {
              title: <>The cut nodes</>,
              steps: [
                { do: <>A node at the end of a bridge is a cut node if it has other edges as well. Go through the four ends.</> },
                { do: <>3, 4 and 6 each belong to a triangle too. Take one of them away, and something is cut off.</> },
                { do: <>7 has only this one edge. If it goes, the others stay connected.</> },
              ],
              so: <>3 cut nodes</>,
            },
          ]}
          answer={<>2 bridges and 3 cut nodes.</>}
          check={<>Remove 4: {"{1, 2, 3}"} and {"{5, 6, 7}"}. Remove 1: all still joined. Nodes 1, 2 and 5 lie on a cycle and on no bridge, so they can&rsquo;t matter.</>}
          trap={<>Counting 7 as a cut node because it&rsquo;s at the end of a bridge. Without it, one connected piece is left.</>}
        />

        <Worked
          n={2}
          verify="3, 1"
          title="Strong pieces, and one arrow to join them"
          technique="find the cycles, merge what overlaps, then draw the pieces as dots"
          given={(
            <>
              How many strong pieces are there? What&rsquo;s the smallest number of arrows you have to add to make the whole graph one strong piece?
              <GraphDraw g={gW2} at={{ 1: [0, 0], 2: [0, 1.4], 3: [1.1, 0.7], 4: [2.3, 0.7], 5: [3.5, 0.7], 6: [4.6, 0.7] }} label="Arrows 1 to 2, 2 to 3, 3 to 1, 3 to 4, 4 to 5, 5 to 4 and 5 to 6." />
            </>
          )}
          read={<>Everything on a common round trip belongs together. Then ask what&rsquo;s missing between the pieces.</>}
          plan={<>Collect the cycles. Shrink each piece to a dot. Then see which dots lack a way in or a way out.</>}
          parts={[
            {
              title: <>The strong pieces</>,
              steps: [
                { do: <>Two nodes are in the same piece if you can go from one to the other and back. So look for round trips.</>, math: r`1 \to 2 \to 3 \to 1, \qquad 4 \to 5 \to 4` },
                { do: <>Node 6 has no arrow going out. So nobody who goes there gets back, and it’s a piece of its own.</> },
              ],
              so: <>3 pieces: 1 2 3, then 4 5, then 6</>,
            },
            {
              title: <>The missing arrow</>,
              steps: [
                { do: <>Draw each piece as one dot. They stand in a row: first 1 2 3, then 4 5, then 6.</> },
                { do: <>You can go along the row, but not back. One arrow from the last dot to the first makes it a round trip.</>, why: <>For example from 6 to 1.</> },
              ],
              so: <>1 arrow</>,
            },
          ]}
          answer={<>3 pieces, and 1 arrow.</>}
          check={<>You need at least one, and with 6 → 1 the trip 1, 2, 3, 4, 5, 6, 1 visits everybody.</>}
          trap={<>Counting {"{3, 4}"} as joined because an arrow connects them. There&rsquo;s no way back from 4 to 3.</>}
        />

        <Worked
          n={3}
          verify="6, 3, 3"
          title="Searching with and against the arrows"
          technique="say what the reversed graph answers"
          given={<>What three numbers are printed? <Snippet>{w3}</Snippet></>}
          read={<><code>back</code> holds, for every <code>v</code>, the nodes with an arrow <em>to</em> <code>v</code>. That&rsquo;s the graph with every arrow turned round.</>}
          plan={<>First: who can 3 reach? Second: who can reach 3? Third: both.</>}
          parts={[
            {
              title: <>The first number</>,
              steps: [
                { do: <><code>reach(g, 3)</code> collects everything you can reach from 3. From 3 you get to 1 and 4, from 1 to 2, from 4 to 5, and from 5 to 6.</> },
              ],
              so: <>6 nodes, 3 itself included</>,
            },
            {
              title: <>The second number</>,
              steps: [
                { do: <><code>back</code> holds the arrows turned round. So <code>reach(back, 3)</code> collects everybody who can get <em>to</em> 3.</> },
                { do: <>Only 2 has an arrow to 3. Only 1 has an arrow to 2. Only 3 has an arrow to 1. That closes the circle.</> },
              ],
              so: <>3 nodes: 1, 2 and 3</>,
            },
            {
              title: <>The third number</>,
              steps: [
                { do: <>The <code>{"&"}</code> keeps those in both sets: you can get there from 3, and back.</> },
              ],
              so: <>3 nodes: 1, 2 and 3. That’s the strong piece of node 3.</>,
            },
          ]}
          answer={<>6, 3 and 3.</>}
          check={<>The third number is the size of 3&rsquo;s strong piece, and 1, 2, 3 is a cycle.</>}
          trap={<>Expecting the second search to find the same as the first. It would only do that if everything were one strong piece.</>}
        />

        <Worked
          n={4}
          verify="3, 5"
          title="A network that survives one failure"
          technique="look for the weakest spots and count how many each new cable can repair"
          given={<>Six computers are each connected to one central switch and to nothing else. How many cables must be added so that the network stays connected if any single <em>cable</em> fails? And how many so that it also
            survives if any single <em>device</em> fails, the switch included?</>}
          read={<>In graph words: no bridges, and then no cut nodes either.</>}
          plan={<>At first all six cables are bridges and the switch is a cut node. Count what one new cable can cure.</>}
          parts={[
            {
              title: <>If one cable fails</>,
              steps: [
                { do: <>At the moment every computer hangs on a single cable. If that one fails, the computer is cut off. So each needs a second cable.</> },
                { do: <>A new cable between two computers gives both of them a second one. So take the six in pairs.</>, math: r`\frac{6}{2} = 3` },
              ],
              so: <>3 cables</>,
            },
            {
              title: <>If one device fails</>,
              steps: [
                { do: <>The hard case is the switch. Without it, all six old cables are useless. So the six computers must be connected among themselves.</> },
                { do: <>To connect 6 nodes you need at least 5 edges, for example a line from the first to the last.</>, why: <>With that line, a computer may fail too. The others still have the switch.</> },
              ],
              so: <>5 cables</>,
            },
          ]}
          answer={<>3 cables, or 5.</>}
          check={<>With 5 in a row, 1&ndash;2&ndash;3&ndash;4&ndash;5&ndash;6: if a computer fails, the others still have the switch. If the switch fails, they have the row.</>}
          trap={<>Stopping at 3 for both. Three pairs of computers cure all the bridges, but without the switch they&rsquo;re three separate pairs.</>}
        />

        <Proof title="why there is always a last way out, and how depth-first search finds the pieces" color={IRIS}>
          <p>
            <strong>The shrunken picture has no loops.</strong> Suppose pieces <M>{r`X_1 \to X_2 \to \cdots \to X_1`}</M> formed one. Inside each piece you can get from anywhere to anywhere. So from any node of <M>{r`X_1`}</M>{" "}
            you could travel round to <M>{r`X_2`}</M> and back again, and the two would be a single piece.
          </p>
          <p>
            <strong>Finish times.</strong> Run a depth-first search over everything. If there&rsquo;s an arrow from piece <M>X</M> to another piece <M>Y</M>, then the last node of <M>X</M> to finish does so after the last of{" "}
            <M>Y</M>. For if the search enters <M>X</M> first, at some node <M>x</M>, then all of <M>X</M> and <M>Y</M> is found from there, so <M>x</M> finishes last. If it enters <M>Y</M> first, it can&rsquo;t get to{" "}
            <M>X</M> from there, so all of <M>Y</M> is finished before <M>X</M> even starts.
          </p>
          <MathBlock>{r`X \to Y \;\Longrightarrow\; \max_{x \in X}\text{finish}(x) > \max_{y \in Y}\text{finish}(y).`}</MathBlock>
          <p>
            So the node that finishes last of all lies in a piece that no arrow enters. In the <em>reversed</em> graph no arrow leaves that piece. Start a search there and it finds that piece and nothing else. Take it away and repeat with
            the next-latest finish. Two searches in all, <M>{r`\Theta(V + E)`}</M>, and you have every strong piece.
          </p>
        </Proof>

        <h2>What the third band is testing</h2>
        <p>
          Too many nodes to draw, or a rule instead of a picture. Merge cycles that overlap into one lump, and count lumps. Everything on a common round trip behaves as a single node.
        </p>
        <Practice accent={IRIS} problems={CONNECTIVITY_PROBLEMS} />

        <PrevNext
          prev={{ href: "/learn/programming-and-algorithms/depth-first-search", label: "Depth-first search" }}
          next={{ href: "/learn/programming-and-algorithms/topological-order", label: "Topological order" }}
        />
        <p style={{ fontSize: 13.5, color: "var(--muted)" }}>
          An agent that can walk into a state it can&rsquo;t get out of has met a strong piece with no way out. In{" "}
          <Link href="/learn/markov-decision-processes" style={link}>decision processes</Link> such states are where an episode ends.
        </p>
      </div>
    </article>
  );
}

const gW1 = `1-2 2-3 3-1 3-4 4-5 5-6 6-4 6-7`;
const gW2 = `1>2 2>3 3>1 3>4 4>5 5>4 5>6`;

const w3 = `g = {1: [2], 2: [3], 3: [1, 4], 4: [5], 5: [6], 6: [4]}

def reach(g, s):
    seen, todo = {s}, [s]
    while todo:
        for v in g[todo.pop()]:
            if v not in seen:
                seen.add(v)
                todo.append(v)
    return seen

back = {v: [u for u in g if v in g[u]] for v in g}
print(len(reach(g, 3)), len(reach(back, 3)), len(reach(g, 3) & reach(back, 3)))`;

const codeCut = `def bridges(graph):
    start = {}                                    # when each node was reached
    low = {}                                  # the earliest start its branch can get to
    found = []

    def visit(u, parent):
        start[u] = len(start)
        low[u] = start[u]
        for v in graph[u]:
            if v == parent:
                continue
            if v in start:                        # a back edge
                low[u] = min(low[u], start[v])
            else:
                visit(v, u)
                low[u] = min(low[u], low[v])
                if low[v] > start[u]:             # nothing below v gets past this edge
                    found.append((u, v))

    visit(1, None)
    return found

def visit_all(graph, u, seen, finished):
    "depth-first from u. Every node is written down when it's finished"
    seen.add(u)
    for v in graph[u]:
        if v not in seen:
            visit_all(graph, v, seen, finished)
    finished.append(u)

def strong_pieces(graph):
    # first pass: in which order do the nodes finish?
    order = []
    seen = set()
    for u in graph:
        if u not in seen:
            visit_all(graph, u, seen, order)

    # turn all arrows round
    backwards = {u: [] for u in graph}
    for u in graph:
        for v in graph[u]:
            backwards[v].append(u)

    # second pass: the latest finish first. Each start gives one piece.
    pieces = []
    seen = set()
    for u in reversed(order):
        if u not in seen:
            piece = []
            visit_all(backwards, u, seen, piece)
            pieces.append(sorted(piece))
    return pieces

# the two towns in the lab
two_way = {1: [2, 3], 2: [1, 3], 3: [1, 2, 4], 4: [3, 5, 6],
           5: [4, 6, 7], 6: [4, 5, 8], 7: [5], 8: [6]}
one_way = {1: [2], 2: [3], 3: [1, 4], 4: [5], 5: [6, 7], 6: [4], 7: [], 8: [6]}
print("bridges:", sorted(bridges(two_way)))
print("strong pieces:", sorted(strong_pieces(one_way)))`;

const outCut = `bridges: [(3, 4), (5, 7), (6, 8)]
strong pieces: [[1, 2, 3], [4, 5, 6], [7], [8]]`;
