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
import { LayersLab } from "@/components/labs/LayersLab";
import { PYTHON_SETUP } from "@/lib/runtimeSetup";
import { BFS_PROBLEMS } from "@/content/algorithms/bfs";

export const metadata = {
  title: "Breadth-first search — Manifold",
  description:
    "A queue makes a search spread out in rings, so the first time you arrive is by a shortest route. The method by hand, which orders are possible, counting shortest routes, two-colouring, grids and several starts. With a lab, four worked examples and fourteen problems.",
};

const IRIS = "var(--c-code)";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const r = String.raw;

export default function BreadthFirstPage() {
  return (
    <article>
      <LessonHeader
        chips={["Graphs", "Core idea"]}
        title={<>Breadth-first search</>}
        intro={<>You want to meet a stranger through as few introductions as possible. Ask everyone you know. Then everyone they know. The first time the stranger turns up,
          you&rsquo;ve found the shortest chain.</>}
      />

      <div className="lesson">
        <h2>Finish one ring before you start the next</h2>
        <p>
          To <strong>search</strong> a graph from a node is to find everything you can reach from it. Breadth-first search does it in rings: first the nodes one edge
          away, then two, then three. All it needs is a <strong>queue</strong>.
        </p>
        <Snippet>{`dist = {s: 0}
line = deque([s])
while line:
    u = line.popleft()             # the one that has waited longest
    for v in g[u]:
        if v not in dist:          # first arrival
            dist[v] = dist[u] + 1
            line.append(v)`}</Snippet>
        <p>
          Nodes found early leave early, so everybody at distance 1 is dealt with before anybody at distance 2. By the time a node is found, no shorter way to it can be
          left.
        </p>

        <PredictPrompt
          accent={IRIS}
          prompt={<>Look at the queue at any moment. How many different distances can the nodes waiting in it have?</>}
          options={["always just 1", "at most 2", "at most 3", "any number"]}
          nudge="Locked in. The lab says how far away the waiting nodes are, after every step."
        />

        <LabFrame
          accent={IRIS}
          tryThis={<>Step through it and watch the distances in the queue. Then switch the neighbour order and run it again. What changes, and what doesn&rsquo;t?</>}
          insight={<>The queue holds one distance, or two that are next to each other, and never more. Switching the order changes which nodes come first and which edges
            get used. Every distance stays the same, because it belongs to the graph and not to the search.</>}
        >
          <LayersLab accent={IRIS} />
        </LabFrame>

        <p>
          The thick edges are the ones that found somebody. Each node except the start has exactly one, so they form a <strong>tree</strong>. Follow it back from any node and
          you walk a shortest route in reverse.
        </p>

        <h2>Three things the rings tell you</h2>
        <p>
          <strong>Where the other edges can be.</strong> In an undirected graph, an edge joins two nodes in the same ring or in neighbouring rings. If it reached two rings
          further, the far end would have been found sooner.
        </p>
        <p>
          <strong>Whether two colours are enough.</strong> Colour the even rings red and the odd ones blue. That works unless some edge has both ends in one ring. Such an edge
          closes a cycle of odd length, and then no colouring works.
        </p>
        <p>
          <strong>How many shortest routes there are.</strong> The last step of a shortest route to <M>v</M> comes from the ring just before it. So{" "}
          <M>{r`\text{ways}(v)`}</M> is the sum of the ways to its neighbours <em>in the previous ring</em>, starting with 1 at the start. Edges inside a ring don&rsquo;t
          count.
        </p>
        <CodeBlock setup={PYTHON_SETUP} fromScratch={codeBfs} />
        <CodeOutput>{outBfs}</CodeOutput>

        <h2>Which orders are possible?</h2>
        <p>
          If nothing fixes the order of the neighbours, one graph can have several breadth-first orders. To test a given one, put your finger on the first node. Its new neighbours must
          come next, all together, in any order. Move your finger to the second node. <em>Its</em> new neighbours come next, all together. And so on to the end. A node that jumps
          into someone else&rsquo;s block makes the order impossible, even if the rings are right.
        </p>

        <h2>What it costs, and where else it works</h2>
        <p>
          Each node enters the queue once, and each list is read once. With adjacency lists that&rsquo;s <M>{r`\Theta(V + E)`}</M> for <M>V</M> nodes and <M>E</M> edges. With a
          matrix, every node costs a whole row, so it&rsquo;s <M>{r`\Theta(V^2)`}</M>. It finds exactly the nodes that can be reached, the same set as a depth-first search
          would.
        </p>
        <ul>
          <li><strong>Grids and puzzles.</strong> You don&rsquo;t need a stored graph, only a way to list the neighbours: the tiles next to this one, the positions one move
            away.</li>
          <li><strong>Several starts.</strong> Put them all in the queue at distance 0. Each node gets its distance to the <em>nearest</em> start, in one search.</li>
          <li><strong>Not for lengths.</strong> It counts edges. If the edges have different lengths, you need{" "}
            <Link href="/learn/programming-and-algorithms/shortest-paths-with-weights" style={link}>another method</Link>.</li>
        </ul>

        <Callout color={IRIS} title="Mark a node when it joins the queue, not when it leaves">
          <p style={{ marginBottom: 0 }}>
            If you wait until a node is taken out, it can be added again by every neighbour that sees it in the meantime. The distances can still come out right if you&rsquo;re
            careful, but the queue fills up with copies. In the code above, writing <code>dist[v]</code> is the mark, and it happens before the append.
          </p>
        </Callout>

        <h2>Four worked examples</h2>

        <Worked
          n={1}
          verify="7, 3"
          title="By hand, with a table"
          technique="keep three columns: taken, added, queue"
          given={(
            <>
              Search from node 1, smallest neighbour first. Which node is the fifth to leave the queue, and how far is node 3 from node 1?
              <GraphDraw g={g1} at={{ 1: [0, 1], 4: [1.1, 0.4], 6: [1.1, 1.6], 2: [2.2, 0], 7: [2.2, 1.6], 5: [3.3, 0], 3: [3.3, 1], 8: [3.3, 2] }} label="Eight nodes. Edges 1-4, 1-6, 4-2, 4-6, 2-5, 6-7, 5-3, 7-3 and 7-8." />
            </>
          )}
          read={<>Run the method exactly. The node numbers have nothing to do with the rings.</>}
          plan={<>Write one row for each node taken out: who is new, and the queue afterwards.</>}
          parts={[
            {
              title: <>The fifth node</>,
              steps: [
                { do: <>Start with 1 in the queue. Take out the front node, and put its new neighbours at the back, the smallest first.</>, math: r`\begin{array}{c|c|l} \text{taken out} & \text{added} & \text{queue afterwards} \\ \hline 1 & 4, 6 & 4\;\;6 \\ 4 & 2 & 6\;\;2 \\ 6 & 7 & 2\;\;7 \\ 2 & 5 & 7\;\;5 \\ 7 & 3, 8 & 5\;\;3\;\;8 \end{array}`, why: <>4 also has the neighbour 6. But 6 is in the queue already, so it isn’t added again.</> },
                { do: <>The nodes leave in the order 1, 4, 6, 2, 7.</> },
              ],
              so: <>Node 7</>,
            },
            {
              title: <>The distance of node 3</>,
              steps: [
                { do: <>Go back along the “added” column. 3 was added by 7, 7 by 6, and 6 by 1.</>, math: r`1 \to 6 \to 7 \to 3` },
              ],
              so: <>3 steps</>,
            },
          ]}
          answer={<>Node 7 is fifth, and node 3 is 3 away.</>}
          check={<>Going through 4 instead takes four edges: 1, 4, 2, 5, 3. Longer, as it should be.</>}
          trap={<>Taking the smallest <em>waiting</em> node instead of the front one. After 6 the queue is 2, 7 by luck, but at the end it&rsquo;s 5, 3, 8, and 5 comes first.</>}
        />

        <Worked
          n={2}
          verify="4"
          title="How many orders?"
          technique="the children of one node stay together, in the order their parents left"
          given={(
            <>
              Neighbours may be taken in any order. How many different breadth-first orders from node 1 does this tree have?
              <GraphDraw g={g2} at={{ 1: [1.25, 0], 2: [0.5, 0.9], 3: [2, 0.9], 4: [0, 1.8], 5: [1, 1.8], 6: [2, 1.8] }} unit={74} label="A tree. 1 is joined to 2 and 3. 2 is joined to 4 and 5. 3 is joined to 6." />
            </>
          )}
          read={<>Each time a node leaves the queue, its new neighbours can go in in any order. Count those choices.</>}
          plan={<>Multiply the choices made at each node. Once the order of 2 and 3 is fixed, the order of their blocks is fixed too.</>}
          steps={[
            { do: <>Node 1 leaves the queue first. It adds 2 and 3, in either order. That’s 2 ways.</> },
            { do: <>Node 2 adds 4 and 5, in either order. That’s 2 ways as well.</> },
            { do: <>Node 3 adds only 6. That’s 1 way.</>, why: <>Is there any more freedom? No. If 2 left before 3, then the children of 2 also leave before the child of 3.</> },
            { do: <>The choices are independent, so multiply.</>, math: r`2 \cdot 2 \cdot 1 = 4` },
          ]}
          answer={<>4.</>}
          check={<>All of them: 1 2 3 4 5 6, 1 2 3 5 4 6, 1 3 2 6 4 5 and 1 3 2 6 5 4. Node 6 is always at one end of its ring, never between 4 and 5.</>}
          trap={<>Saying <M>{r`2! \times 3! = 12`}</M>, as if a ring could come in any order.</>}
        />

        <Worked
          n={3}
          verify="4, 10"
          title="A search on a map"
          technique="the tiles are the nodes, and the neighbours are worked out as you go"
          given={<>What two numbers are printed? <Snippet>{w3}</Snippet></>}
          read={<><code>#</code> is a wall. The search starts at the top left, and <code>dist</code> holds the steps to every tile it can reach.</>}
          plan={<>Write the distances into the picture, ring by ring. That&rsquo;s quicker than following the code.</>}
          steps={[
            { do: <>The search spreads from the top left corner, one step at a time. So write the number of steps into the map: 0 at the start, 1 beside it, 2 beside those, and so on. A <code>#</code> can’t be entered.</>, math: r`\begin{array}{cccc} 0 & 1 & 2 & \# \\ 1 & \# & 3 & 4 \\ 2 & 3 & 4 & 5 \end{array}` },
            { do: <><code>dist[1, 3]</code> is row 1, column 3. Rows and columns start at 0, so it’s the second row and the last column.</>, why: <><strong>4</strong></> },
            { do: <><code>len(dist)</code> counts the tiles that were reached. The map has 12 tiles, and 2 of them are walls.</>, math: r`12 - 2 = 10` },
          ]}
          answer={<>4 and 10.</>}
          check={<>Row 1, column 3 is <M>{r`1 + 3 = 4`}</M> steps from the corner even with no walls at all, so nothing shorter is possible.</>}
          trap={<>Counting rows and columns from 1. That would be the tile above it to the left, which is at 2.</>}
        />

        <Worked
          n={4}
          verify="3, 4"
          title="Counting the shortest routes"
          technique="add up the counts from the previous ring only"
          given={(
            <>
              How many edges are on a shortest route from 1 to 7, and how many shortest routes are there?
              <GraphDraw g={g4} at={{ 1: [0, 1], 2: [1.1, 0], 3: [1.1, 1], 4: [1.1, 2], 5: [2.2, 0.5], 6: [2.2, 1.5], 7: [3.3, 1] }} label="Seven nodes. Edges 1-2, 1-3, 1-4, 2-5, 3-5, 3-6, 4-6, 5-6, 5-7 and 6-7." />
            </>
          )}
          read={<>First the rings, then a count carried from ring to ring.</>}
          plan={<>Write 1 at the start. Every other node gets the sum over its neighbours one ring closer.</>}
          parts={[
            {
              title: <>How far is node 7?</>,
              steps: [
                { do: <>Go outwards in rings. From 1 you reach 2, 3 and 4. From these you reach 5 and 6. From these you reach 7.</> },
              ],
              so: <>3 edges</>,
            },
            {
              title: <>How many shortest routes?</>,
              steps: [
                { do: <>Count the ways into each node from the ring before it. There’s 1 way to each of 2, 3 and 4.</> },
                { do: <>Node 5 is reached from 2 and from 3. Node 6 is reached from 3 and from 4.</>, math: r`\begin{aligned}\text{ways to } 5 &= 1 + 1 = 2\\ \text{ways to } 6 &= 1 + 1 = 2\end{aligned}`, why: <>5 and 6 are joined too. But they’re in the same ring, so that edge isn’t on a shortest route.</> },
                { do: <>Node 7 is reached from 5 and from 6.</>, math: r`2 + 2 = 4` },
              ],
              so: <>4 routes</>,
            },
          ]}
          answer={<>3 edges, 4 routes.</>}
          check={<>List them: 1-2-5-7, 1-3-5-7, 1-3-6-7, 1-4-6-7.</>}
          trap={<>Using the edge between 5 and 6. A route such as 1-2-5-6-7 is real, but it has 4 edges.</>}
        />

        <Proof title="why the first arrival is by a shortest route" color={IRIS}>
          <p>
            Write <M>{r`\delta(v)`}</M> for the true distance from the start <M>s</M> and <M>{r`d(v)`}</M> for the number the search writes down.
          </p>
          <p>
            <strong>The queue is in order.</strong> At every moment the values in it, front to back, are <M>{r`k, \ldots, k, k+1, \ldots, k+1`}</M> for some <M>k</M>, where the
            second part may be empty. It&rsquo;s true at the start, with a single 0. Taking a node with value <M>k</M> from the front keeps it true, and what goes in at the back has
            value <M>{r`k + 1`}</M>, which keeps it true as well. So nodes leave the queue in order of <M>d</M>.
          </p>
          <p>
            <strong>The numbers are right.</strong> There&rsquo;s a real route behind every <M>{r`d(v)`}</M>, so <M>{r`d(v) \ge \delta(v)`}</M>. Suppose some node got a number that&rsquo;s
            too big, and let <M>v</M> be one with the smallest <M>{r`\delta(v)`}</M>. Take the node <M>u</M> just before it on a shortest route. It&rsquo;s closer, so its number is
            right:
          </p>
          <MathBlock>{r`d(u) = \delta(u) = \delta(v) - 1.`}</MathBlock>
          <p>
            Look at the moment <M>u</M> leaves the queue. If <M>v</M> is still new, it gets <M>{r`d(u) + 1 = \delta(v)`}</M>, which isn&rsquo;t too big. If <M>v</M> already has a number,
            it got it from some <M>w</M> that left the queue earlier. Then <M>{r`d(w) \le d(u)`}</M>, so <M>{r`d(v) = d(w) + 1 \le \delta(v)`}</M>. Not too big either. So no such node
            exists.
          </p>
        </Proof>

        <h2>What the third band is testing</h2>
        <p>
          Most of these graphs are too big to search by hand, and none of them is drawn. Think about the rings instead: how fast they can grow, which way round they&rsquo;re small, and what
          an edge inside one of them means.
        </p>
        <Practice accent={IRIS} problems={BFS_PROBLEMS} />

        <PrevNext
          prev={{ href: "/learn/programming-and-algorithms/euler-trails", label: "Trails that use every edge" }}
          next={{ href: "/learn/programming-and-algorithms/depth-first-search", label: "Depth-first search" }}
        />
        <p style={{ fontSize: 13.5, color: "var(--muted)" }}>
          An agent that learns to reach a goal works outwards in rings too, one per sweep:{" "}
          <Link href="/learn/planning/value-iteration" style={link}>value iteration</Link>.
        </p>
      </div>
    </article>
  );
}

const g1 = `1-4 1-6 4-2 4-6 2-5 6-7 5-3 7-3 7-8`;
const g2 = `1-2 1-3 2-4 2-5 3-6`;
const g4 = `1-2 1-3 1-4 2-5 3-5 3-6 4-6 5-6 5-7 6-7`;

const w3 = `from collections import deque

grid = ["...#",
        ".#..",
        "...."]
dist = {(0, 0): 0}
line = deque([(0, 0)])
while line:
    r, c = line.popleft()
    for a, b in ((r+1, c), (r-1, c), (r, c+1), (r, c-1)):
        if 0 <= a < 3 and 0 <= b < 4 and grid[a][b] == "." and (a, b) not in dist:
            dist[a, b] = dist[r, c] + 1
            line.append((a, b))
print(dist[1, 3], len(dist))`;

const codeBfs = `from collections import deque

def bfs(g, s):
    dist, before, ways = {s: 0}, {s: None}, {s: 1}
    line = deque([s])
    while line:
        u = line.popleft()
        for v in g[u]:
            if v not in dist:                  # first arrival
                dist[v], before[v], ways[v] = dist[u] + 1, u, 0
                line.append(v)
            if dist[v] == dist[u] + 1:         # u is one ring closer
                ways[v] += ways[u]
    return dist, before, ways

# the graph in the lab
g = {1: [2, 3, 4], 2: [1, 3, 5], 3: [1, 2, 5, 6], 4: [1, 7], 5: [2, 3, 8],
     6: [3, 7, 8], 7: [4, 6, 9], 8: [5, 6], 9: [7]}
dist, before, ways = bfs(g, 1)
print("distances:", dist)

route = [8]
while before[route[-1]] is not None:           # follow the tree back to the start
    route.append(before[route[-1]])
print("a shortest route to 8:", route[::-1])
print("shortest routes to 8 in all:", ways[8])`;

const outBfs = `distances: {1: 0, 2: 1, 3: 1, 4: 1, 5: 2, 6: 2, 7: 2, 8: 3, 9: 3}
a shortest route to 8: [1, 2, 5, 8]
shortest routes to 8 in all: 3`;
