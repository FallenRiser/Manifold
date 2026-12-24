import { M, MathBlock } from "@/components/Math";
import { opts } from "@/components/opts";
import type { Problem } from "@/components/Practice";
import { GraphDraw } from "@/components/drawings";

// Practice set for programming-and-algorithms/depth-first-search. The drawings and the table of times are
// made from the strings below, and scripts/alg_cases/dfs.py reads the same strings.
const r = String.raw;

const gA1 = `1-2 1-4 2-5 5-3 3-4 5-6 6-7`;
const gB1 = `1-2 1-3 2-4 3-4 4-5 3-6`;
const gB2 = `1>2 1>3 1>4 2>4 3>5 3>6 4>5 4>6 5>2 6>3`;
const tC4 = `1:1-10 2:2-5 3:3-4 4:6-9 5:7-8`;

export const DFS_PROBLEMS: Problem[] = [
  {
    id: "df-a1", band: 1,
    statement: (
      <>
        Search depth-first from node 1, taking the smallest new neighbour each time. Which node is the fifth to be visited? And how many nodes are on the stack at the deepest
        moment?
        <GraphDraw g={gA1} at={{ 1: [0, 0], 2: [1.2, 0], 5: [2.4, 0], 6: [3.6, 0], 4: [0, 1.1], 3: [1.6, 1.1], 7: [3.6, 1.1] }} label="Seven nodes. Edges 1-2, 1-4, 2-5, 5-3, 3-4, 5-6 and 6-7." />
      </>
    ),
    answer: r`4,\ \ 5`, verify: "4, 5",
    solution: (
      <>
        <p>Go down as far as you can: 1, 2, 5, 3, 4. Node 4 has only 3 and 1, both visited, so back up to 5 and go on to 6, then 7.</p>
        <p>At node 4 the stack is 1, 2, 5, 3, 4: five nodes. At node 7 it&rsquo;s only 1, 2, 5, 6, 7, which is five again.</p>
        <p><strong>Check:</strong> node 4 is right next to node 1 and still comes fifth. A breadth-first search would have visited it third.</p>
      </>
    ),
  },
  {
    id: "df-a2", band: 1,
    statement: <>A connected undirected graph has 9 nodes. A clock starts at 1 and ticks once for every start and once for every finish. When does the first node finish? And if a
      node starts at 6 and has nowhere new to go, when does <em>it</em> finish?</>,
    answer: r`18,\ \ 7`, verify: "18, 7",
    solution: (
      <>
        <p>Nine starts and nine finishes make 18 ticks, and the first node is the last to finish. A node with nowhere to go finishes at the very next tick.</p>
        <p><strong>Check:</strong> in general, a node with <M>k</M> nodes below it finishes <M>{r`2k + 1`}</M> after it starts. For the first node that&rsquo;s{" "}
          <M>{r`1 + 17 = 18`}</M>.</p>
      </>
    ),
  },
  {
    id: "df-a3", band: 1,
    statement: <>A depth-first search of a directed graph is at node <M>u</M> and looks along an arrow to <M>v</M>. Node <M>v</M> has started and hasn&rsquo;t finished. What kind
      of edge is this?</>,
    options: opts(<>tree</>, <>forward</>, <>back</>, <>cross</>),
    verify: "C",
    solution: (
      <>
        <p>Started and not finished means that <M>v</M> is on the stack right now. So there&rsquo;s a route from <M>v</M> down to <M>u</M>, and this arrow closes it into a cycle: a back
          edge.</p>
        <p><strong>Check:</strong> for a tree edge <M>v</M> would be new. For forward and cross edges it would be finished.</p>
      </>
    ),
  },
  {
    id: "df-a4", band: 1,
    statement: <>What two numbers are printed?</>,
    code: `g = {1: [4], 2: [5, 7], 3: [], 4: [1, 8], 5: [2, 7],
     6: [9], 7: [2, 5], 8: [4], 9: [6]}
seen = set()

def size(u):
    seen.add(u)
    n = 1
    for v in g[u]:
        if v not in seen:
            n += size(v)
    return n

found = []
for u in g:
    if u not in seen:
        found.append(size(u))
print(len(found), max(found))`,
    answer: r`4,\ \ 3`, verify: "4, 3",
    solution: (
      <>
        <p>Each call from the loop at the bottom finds one whole piece of the graph and returns its size. The pieces are {"{1, 4, 8}"}, {"{2, 5, 7}"}, {"{3}"} and {"{6, 9}"}: four of
          them, and the largest has 3 nodes.</p>
        <p><strong>Check:</strong> the sizes <M>{r`3 + 3 + 1 + 2`}</M> add up to 9, so nobody was missed or counted twice.</p>
      </>
    ),
  },
  {
    id: "df-a5", band: 1, many: true,
    statement: <>Which pairs could be the start and finish times of two nodes in the same depth-first search? Each tick of the clock is one start or one finish.</>,
    options: opts(<>2 to 9, and 4 to 5</>, <>2 to 7, and 4 to 9</>, <>1 to 4, and 7 to 8</>, <>3 to 8, and 8 to 9</>),
    verify: "A, C",
    solution: (
      <>
        <p>Two nodes&rsquo; times either nest, one inside the other, or don&rsquo;t touch. A nests. C is apart. B overlaps halfway, which would mean finishing a node before something it
          called. D uses tick 8 twice.</p>
        <p><strong>Check:</strong> write them as brackets. B would be ( [ ) ], which never matches up.</p>
      </>
    ),
  },
  {
    id: "df-b1", band: 2, many: true,
    statement: (
      <>
        Which of these are possible orders for a depth-first search from node 1? Neighbours may be taken in any order.
        <GraphDraw g={gB1} at={{ 1: [0, 0.9], 2: [1.1, 0.2], 3: [1.1, 1.6], 4: [2.2, 0.9], 5: [3.3, 0.9], 6: [2.2, 1.9] }} label="Six nodes. Edges 1-2, 1-3, 2-4, 3-4, 4-5 and 3-6." />
      </>
    ),
    options: opts(<>1, 2, 4, 3, 5, 6</>, <>1, 2, 4, 5, 3, 6</>, <>1, 3, 6, 4, 2, 5</>, <>1, 2, 3, 4, 6, 5</>),
    verify: "B, C",
    solution: (
      <>
        <p>At each step, find the latest node in the list that still has a new neighbour. The next node must be a neighbour of <em>that</em> one.</p>
        <p><strong>A:</strong> after 1, 2, 4, 3, node 3 still has 6, so 6 has to come before 5. Not possible. <strong>B:</strong> 5 is a dead end, back to 4, then 3, then 6. Fine.{" "}
          <strong>C:</strong> 6 is a dead end, back to 3, then 4, then 2, a dead end, back to 4, then 5. Fine. <strong>D:</strong> 3 isn&rsquo;t a neighbour of 2, and 2 still has 4.</p>
        <p><strong>Check:</strong> D is a breadth-first order. A search that goes deep can&rsquo;t visit both 2 and 3 straight after 1 here.</p>
      </>
    ),
  },
  {
    id: "df-b2", band: 2,
    statement: (
      <>
        Search depth-first from node 1, smallest neighbour first. How many back edges are there, how many forward edges and how many cross edges?
        <GraphDraw g={gB2} at={{ 1: [1.7, 0], 2: [0.4, 0.8], 3: [3, 0.8], 4: [1.7, 1.15], 5: [1, 2.3], 6: [2.7, 2.2] }} label="Six nodes. Arrows 1 to 2, 1 to 3, 1 to 4, 2 to 4, 3 to 5, 3 to 6, 4 to 5, 4 to 6, 5 to 2 and 6 to 3." />
      </>
    ),
    answer: r`2,\ \ 2,\ \ 1`, verify: "2, 2, 1",
    solution: (
      <>
        <p>The search goes 1, 2, 4, 5. From 5 the arrow to 2 is a <strong>back</strong> edge. Back to 4, then 6, then 3. From 3, node 5 is finished and started before 3 did: a{" "}
          <strong>cross</strong> edge. Node 6 is still open: <strong>back</strong>.</p>
        <p>Then everything finishes, up to node 1. It still has arrows to 3 and 4, which both finished and both started after it: two <strong>forward</strong> edges.</p>
        <p><strong>Check:</strong> 6 nodes take 5 tree edges. <M>{r`5 + 2 + 2 + 1 = 10`}</M>, all the arrows.</p>
      </>
    ),
  },
  {
    id: "df-b3", band: 2,
    statement: <>An undirected graph has 10 nodes and 14 edges, and it&rsquo;s in two pieces. A depth-first search starts again at a new node whenever it runs out, until everything has
      been found. How many tree edges are there in all? How many back edges?</>,
    answer: r`8,\ \ 6`, verify: "8, 6",
    solution: (
      <>
        <p>Every node is found along a tree edge, except the one that starts each piece: <M>{r`10 - 2 = 8`}</M>. An undirected graph has only tree and back edges, so the other{" "}
          <M>{r`14 - 8 = 6`}</M> are back edges.</p>
        <p><strong>Check:</strong> the graph&rsquo;s shape doesn&rsquo;t matter, and neither does the order of the neighbours.</p>
      </>
    ),
  },
  {
    id: "df-b4", band: 2, many: true,
    statement: <>Which of these are always true?</>,
    options: opts(
      <>in a directed graph, if there&rsquo;s a route from <M>u</M> to <M>v</M>, then <M>v</M> ends up below <M>u</M> in the tree</>,
      <>a directed graph has a cycle exactly when searching all of it finds a back edge</>,
      <>searching an undirected graph never finds a cross edge</>,
      <>a node&rsquo;s finish time minus its start time is odd</>,
    ),
    verify: "B, C, D",
    solution: (
      <>
        <p><strong>A</strong> fails when <M>v</M> comes first. With the arrows <M>{r`1 \to v`}</M>, <M>{r`1 \to u`}</M>, <M>{r`u \to v`}</M>, the search may finish <M>v</M> before it
          ever sees <M>u</M>. Then the last arrow is a cross edge.</p>
        <p><strong>B</strong> and <strong>C</strong> are proved on the page. <strong>D:</strong> between a node&rsquo;s start and finish, everything below it both starts and finishes, which is
          an even number of ticks.</p>
        <p><strong>Check:</strong> A <em>is</em> true if <M>v</M> and everything on some route to it are still new at the moment <M>u</M> starts.</p>
      </>
    ),
  },
  {
    id: "df-b5", band: 2,
    statement: <>What six numbers are printed, in order?</>,
    code: `g = {1: [2, 3, 4], 2: [1, 5], 3: [1, 5], 4: [1, 5, 6],
     5: [2, 3, 4], 6: [4]}
stack, seen = [1], []
while stack:
    u = stack.pop()
    if u in seen:
        continue
    seen.append(u)
    for v in g[u]:
        if v not in seen:
            stack.append(v)
print(*seen)`,
    answer: r`1,\ 4,\ 6,\ 5,\ 3,\ 2`, verify: "1, 4, 6, 5, 3, 2",
    solution: (
      <>
        <p>Neighbours go in smallest first, so they come out <strong>largest</strong> first. After 1 the stack is 2 3 4. Take 4, add 5 and 6. Take 6, which adds nothing. Take 5, add 2 and 3. Take
          3, then 2. The old 3 and 2 at the bottom are skipped.</p>
        <p><strong>Check:</strong> it&rsquo;s a proper depth-first order: 4, then its neighbours 6 and 5, then 5&rsquo;s neighbours 3 and 2. The recursive version, with the same lists, would
          give 1 2 5 3 4 6.</p>
      </>
    ),
  },
  {
    id: "df-c1", band: 3,
    statement: <>A wheel has one hub joined to each of 20 rim nodes, and the rim nodes are joined to each other in a ring. A depth-first search starts at the hub. The neighbours can come in
      any order. How many nodes are on the stack at the deepest moment? How many back edges are there?</>,
    hints: [<span key="1">The hub is used up the moment you leave it. What&rsquo;s left of the wheel?</span>, <span key="2">Only the ring. Once you go one way around it, is there ever a reason to back up before the end?</span>],
    answer: r`21,\ \ 20`, verify: "21, 20",
    technique: "take away the visited nodes and look at the shape that's left",
    solution: (
      <>
        <p>From the hub you step onto some rim node. The hub is visited, so from here on the graph is just a ring. You pick a direction, and there&rsquo;s a new node ahead at every step until you
          have been all the way round. Nothing is ever finished before that. The stack holds the hub and all 20: 21 nodes.</p>
        <p>There are <M>{r`20 + 20 = 40`}</M> edges and 20 of them are in the tree, so 20 are back edges.</p>
        <p><strong>Check:</strong> breadth-first from the hub is the opposite: everything is 1 away. Same graph, same start, depth 20 against depth 1.</p>
      </>
    ),
  },
  {
    id: "df-c2", band: 3,
    statement: <>Nodes 1 to 100, with an arrow from <M>i</M> to <M>{r`2i`}</M> and one from <M>i</M> to <M>{r`2i + 1`}</M>, whenever those exist. Depth-first search from 1, smaller neighbour first.
      The clock ticks once per start and once per finish, and node 1 starts at 1. When does node 3 start, and when does it finish?</>,
    hints: [<span key="1">Everything below node 2 is started and finished before node 3 begins. You don&rsquo;t need the order, only the number.</span>, <span key="2">Count the nodes below 2 level by level: 4 and 5, then 8 to 11, then 16 to 23, and so on up to 100.</span>],
    answer: r`128,\ \ 199`, verify: "128, 199",
    technique: "a node's time from start to finish is twice the size of what hangs below it, itself included",
    solution: (
      <>
        <p>The tree under node 2, counting 2 itself, has <M>{r`1 + 2 + 4 + 8 + 16 + 32 = 63`}</M> nodes: the last level is 64 to 95, all there. Each takes two ticks. So node 2 uses ticks 2 to 127,
          and node 3 starts at <strong>128</strong>.</p>
        <p>Under node 3 there are <M>{r`100 - 1 - 63 = 36`}</M> nodes, so it uses 72 ticks: 128 to <strong>199</strong>.</p>
        <p><strong>Check:</strong> node 1 finishes at 200, which is <M>{r`2 \times 100`}</M>, one tick after node 3.</p>
      </>
    ),
  },
  {
    id: "df-c3", band: 3, many: true,
    statement: <>A depth-first search of a connected undirected graph leaves a tree. Two nodes <M>u</M> and <M>v</M> are both leaves of that tree, and neither is the start. Which of these must be
      true?</>,
    options: opts(<><M>u</M> and <M>v</M> aren&rsquo;t joined by an edge</>, <><M>u</M> has degree 1 in the graph</>, <>removing <M>u</M> leaves the other nodes connected</>, <>every neighbour of <M>u</M> is on the tree path from the start to <M>u</M></>),
    hints: [<span key="1">Every edge of the graph is a tree edge or a back edge. What does a back edge join?</span>, <span key="2">A node and one of its ancestors. Is one leaf ever the ancestor of another?</span>],
    verify: "A, C, D",
    technique: "in an undirected search, every edge runs up and down a branch, never across",
    solution: (
      <>
        <p>Every edge joins a node to one of its ancestors or descendants. A leaf has no descendants, so all its neighbours are ancestors: <strong>D</strong>. The other leaf isn&rsquo;t one of
          them: <strong>A</strong>.</p>
        <p><strong>C:</strong> take a leaf off a tree and what&rsquo;s left is still a tree, so it&rsquo;s connected without any other edge.</p>
        <p><strong>B</strong> isn&rsquo;t certain. The leaf can have back edges to any number of ancestors.</p>
        <p><strong>Check:</strong> A says that the leaves are a group with no edges among them. In a complete graph that&rsquo;s only possible with a single leaf, and the tree is indeed one long
          line.</p>
      </>
    ),
  },
  {
    id: "df-c4", band: 3,
    statement: (
      <>
        A depth-first search of a directed graph with 5 nodes gave these start and finish times:
        <span style={{ display: "flex", flexWrap: "wrap", gap: "4px 20px", margin: "10px 0", fontVariantNumeric: "tabular-nums" }}>
          {tC4.split(" ").map((x) => { const [n, a, b] = x.split(/[:-]/); return <span key={n}>node <b>{n}</b>: {a} to {b}</span>; })}
        </span>
        An arrow could go from any node to any other, so there are 20 possible arrows. How many of them can&rsquo;t be in the graph? So how many arrows can it have at most?
      </>
    ),
    hints: [<span key="1">Suppose <M>u</M> had an arrow to <M>v</M>. When could the search possibly finish <M>u</M> without having seen <M>v</M>?</span>, <span key="2">Never. So look for pairs where <M>u</M> finishes before <M>v</M> even starts.</span>],
    answer: r`4,\ \ 16`, verify: "4, 16",
    technique: "an arrow from u can't point to a node that starts after u has finished",
    solution: (
      <>
        <p>Before <M>u</M> finishes, the search looks along all its arrows. So everything it points to has started by then. An arrow <M>{r`u \to v`}</M> is impossible exactly when <M>v</M>{" "}
          starts after <M>u</M> finishes.</p>
        <p>Nodes 2 and 3 finish by tick 5. Nodes 4 and 5 start after that. So <M>{r`2 \to 4`}</M>, <M>{r`2 \to 5`}</M>, <M>{r`3 \to 4`}</M> and <M>{r`3 \to 5`}</M> are out: 4. The other 16 can all be
          there at once.</p>
        <p><strong>Check:</strong> the same four pairs the other way round are fine. They&rsquo;re cross edges, and a cross edge always points back in time.</p>
      </>
    ),
  },
];
