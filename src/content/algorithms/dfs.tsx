import { RowTable } from "@/components/dbDraw";
import { Solve } from "@/components/Solve";
import { MathBlock, M } from "@/components/Math";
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
      <Solve
        idea={<><strong>Depth-first search</strong>: from the current node go on to a new neighbour, and only when there’s none, go <strong>back</strong> one step. The nodes that you’ve entered and not left yet are on the stack. Follow it.</>}
        steps={[
          { do: <>Go down: 1, 2, 5, 3, 4. Node 4 has only 3 and 1, both visited.</>, math: r`\text{fifth: node } 4` },
          { do: <>At node 4 the stack is 1, 2, 5, 3, 4.</>, math: r`5` },
          { do: <>Back to 3, back to 5, then on to 6 and 7. There the stack is 1, 2, 5, 6, 7: five again, not more.</> },
        ]}
        check={<>Node 4 is right next to node 1, and it still comes fifth. A breadth-first search would have visited it third. That’s the difference: depth-first doesn’t care what’s near.</>}
      />
    ),
  },
  {
    id: "df-a2", band: 1,
    statement: <>A connected undirected graph has 9 nodes. A clock starts at 1 and ticks once for every start and once for every finish. When does the first node finish? And if a
      node starts at 6 and has nowhere new to go, when does <em>it</em> finish?</>,
    answer: r`18,\ \ 7`, verify: "18, 7",
    solution: (
      <Solve
        idea={<>Each node has one start and one finish, and each is one tick. The first node starts first and finishes <strong>last</strong>, because everything else happens below it. A node with nothing new starts, and finishes at the very next tick.</>}
        steps={[
          { do: <>Each of the 9 nodes takes two ticks, one for its start and one for its finish.</>, math: r`9 + 9 = 18` },
          { do: <>A dead end has nothing below it. So it finishes one tick after its start.</>, math: r`6 + 1 = 7` },
        ]}
        check={<>In general, a node with <M>{r`k`}</M> nodes below it finishes <M>{r`2k + 1`}</M> ticks after its start. For the first node: <M>{r`1 + 2 \cdot 8 + 1 = 18`}</M>. For the dead end: <M>{r`k = 0`}</M>, so 1 tick.</>}
      />
    ),
  },
  {
    id: "df-a3", band: 1,
    statement: <>A depth-first search of a directed graph is at node <M>u</M> and looks along an arrow to <M>v</M>. Node <M>v</M> has started and hasn&rsquo;t finished. What kind
      of edge is this?</>,
    options: opts(<>tree</>, <>forward</>, <>back</>, <>cross</>),
    verify: "C",
    solution: (
      <Solve
        idea={<>When the search looks along an arrow, there are three cases. The target is <strong>new</strong>: a tree edge. It’s <strong>started and not finished</strong>: it’s on the stack right now, so it’s an ancestor. It’s <strong>finished</strong>: forward or cross.</>}
        choices={[
          <>A tree edge leads to a node that hasn’t been seen before. Here <M>{r`v`}</M> has already started, so it isn’t new, and the arrow can’t be a tree edge.</>,
          <>For a forward edge <M>{r`v`}</M> would be finished (and started after <M>{r`u`}</M>).</>,
          <><M>{r`v`}</M> is on the stack. So there’s a route from <M>{r`v`}</M> down to <M>{r`u`}</M>, and this arrow leads back.</>,
          <>For a cross edge <M>{r`v`}</M> would be finished (and started before <M>{r`u`}</M>).</>,
        ]}
        right="C"
        check={<>So a back edge closes a <strong>cycle</strong>: down from <M>{r`v`}</M> to <M>{r`u`}</M>, and back. That’s how the search finds cycles: a directed graph has one exactly if a back edge turns up.</>}
      />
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
      <Solve
        idea={<><code>size(u)</code> visits everything that can be reached from <code>u</code> and gives back how many nodes that is. The loop at the bottom starts it again at each node that’s still new. So each start finds one whole <strong>piece</strong> of the graph.</>}
        steps={[
          { do: <>Go through the starts.</>, why: <><RowTable cols="start finds size" rows="1 1,_4,_8 3 | 2 2,_5,_7 3 | 3 3 1 | 6 6,_9 2" />4, 5, 7, 8 and 9 have been seen by the time the loop gets to them.<MathBlock tight>{r`4 \text{ pieces}, \qquad \text{largest } 3`}</MathBlock></> },
        ]}
        check={<>The sizes add up to all nodes: <M>{r`3 + 3 + 1 + 2 = 9`}</M>. So nobody was missed or counted twice. And <code>n</code> starts at 1 because <code>u</code> counts itself.</>}
      />
    ),
  },
  {
    id: "df-a5", band: 1, many: true,
    statement: <>Which pairs could be the start and finish times of two nodes in the same depth-first search? Each tick of the clock is one start or one finish.</>,
    options: opts(<>2 to 9, and 4 to 5</>, <>2 to 7, and 4 to 9</>, <>1 to 4, and 7 to 8</>, <>3 to 8, and 8 to 9</>),
    verify: "A, C",
    solution: (
      <Solve
        idea={<>A node that’s started while another is open must also finish before it. So the times of two nodes either lie <strong>one inside the other</strong> or <strong>apart</strong>. They can never overlap halfway. And each tick is used only once.</>}
        choices={[
          <>The time from 4 to 5 lies completely inside the time from 2 to 9. So the second node was found while the first was open, and it was finished before the first. It’s below the first in the tree.</>,
          <>2 to 7 and 4 to 9 overlap halfway. The first would finish before something it called.</>,
          <>The first node was finished at 4, before the second even started at 7. Two nodes in different branches look like that.</>,
          <>Each tick is exactly one event. Here tick 8 would be the finish of one node and the start of the other at the same time, and that can’t be.</>,
        ]}
        right="A, C"
        check={<>Write starts and finishes as brackets: A is ( ( ) ), C is ( ) ( ). B would be ( [ ) ], and that never matches up.</>}
      />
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
      <Solve
        idea={<>Read the list from the left. At each step, find the <strong>latest</strong> node in the list that still has a new neighbour. The next node must be a neighbour of exactly that one. Otherwise the list isn’t a depth-first order.</>}
        choices={[
          <>After 1, 2, 4, 3, node 3 still has the neighbour 6. So 6 must come before 5.</>,
          <>1, 2, 4, 5: a dead end. Back to 4, on to 3, then 6. Fits.</>,
          <>1, 3, 6: a dead end. Back to 3, on to 4, then 2, a dead end, back to 4, then 5. Fits.</>,
          <>After 1, 2, node 2 still has 4. But 3 comes, and it isn’t a neighbour of 2.</>,
        ]}
        right="B, C"
        check={<>D is a breadth-first order: both neighbours of 1 straight after each other. A search that goes deep can’t do that here, because from 2 there’s still somewhere to go.</>}
      />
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
      <Solve
        idea={<>Run the search and note for each arrow whether its target is new, open or finished when you look. New: tree. Open: back. Finished: forward if the target started <strong>after</strong> you, cross if <strong>before</strong>.</>}
        steps={[
          { do: <>The search goes 1, 2, 4, 5. Now every arrow that isn’t a tree edge.</>, why: <><RowTable cols="arrow target kind" rows="5-2 open back | 3-5 finished,_older cross | 3-6 open back | 1-3 finished,_younger forward | 1-4 finished,_younger forward" />After 5 the search goes back to 4, on to 6, and from there to 3. There 5 is finished and 6 is still open.<MathBlock tight>{r`\text{back } 2, \quad \text{forward } 2, \quad \text{cross } 1`}</MathBlock></> },
        ]}
        check={<>6 nodes need 5 tree edges: 1–2, 2–4, 4–5, 4–6 and 6–3. And <M>{r`5 + 2 + 2 + 1 = 10`}</M>, that’s all the arrows.</>}
      />
    ),
  },
  {
    id: "df-b3", band: 2,
    statement: <>An undirected graph has 10 nodes and 14 edges, and it&rsquo;s in two pieces. A depth-first search starts again at a new node whenever it runs out, until everything has
      been found. How many tree edges are there in all? How many back edges?</>,
    answer: r`8,\ \ 6`, verify: "8, 6",
    solution: (
      <Solve
        idea={<>Every node is found along <strong>one</strong> tree edge, except the one that starts a piece. And in an <strong>undirected</strong> graph every other edge is a back edge: there are no forward and no cross edges. So counting is enough.</>}
        steps={[
          { do: <>Tree edges: 10 nodes, 2 starts.</>, math: r`10 - 2 = 8` },
          { do: <>Every edge that isn’t in the tree is a back edge. So take the tree edges away from all edges.</>, math: r`14 - 8 = 6` },
        ]}
        check={<>The shape of the graph doesn’t matter, and neither does the order of the neighbours. Each back edge closes a cycle, so there are 6 independent cycles.</>}
      />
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
      <Solve
        idea={<>Three of these were shown on the page or follow by counting. For the others, look for a small counterexample. Remember that <M>{r`v`}</M> may have been visited <strong>before</strong> the search gets to <M>{r`u`}</M>.</>}
        choices={[
          <>With the arrows 1 → v, 1 → u and u → v the search may finish <M>{r`v`}</M> before it ever sees <M>{r`u`}</M>. Then <M>{r`v`}</M> isn’t below <M>{r`u`}</M>.</>,
          <>A back edge closes a cycle, and every cycle produces one.</>,
          <>In an undirected graph the edge is looked at from both ends. So the younger node would have been found from the older one.</>,
          <>Between start and finish, everything below starts <strong>and</strong> finishes. That’s an even number of ticks. Plus the last one: odd.</>,
        ]}
        right="B, C, D"
        check={<>A <strong>is</strong> true if <M>{r`v`}</M> and everything on some route to it are still new at the moment <M>{r`u`}</M> starts. That little addition is called the white path theorem.</>}
      />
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
      <Solve
        idea={<>The same search with a stack of your own in place of recursion. Neighbours are pushed smallest first, so they come out <strong>largest first</strong>. A node can be on the stack several times. The <code>continue</code> skips it when it’s been seen.</>}
        steps={[
          { do: <>Follow the stack (the top is on the right).</>, why: <><RowTable cols="take pushes stack" rows="1 2,_3,_4 2_3_4 | 4 5,_6 2_3_5_6 | 6 nothing 2_3_5 | 5 2,_3 2_3_2_3 | 3 nothing 2_3_2 | 2 nothing 2_3" />The old 3 and 2 at the bottom are skipped.<MathBlock tight>{r`1 \ 4 \ 6 \ 5 \ 3 \ 2`}</MathBlock></> },
        ]}
        check={<>It’s a proper depth-first order: 4, then its neighbours 6 and 5, then 5’s neighbours 3 and 2. The recursive version takes the smallest first and gives 1 2 5 3 4 6.</>}
      />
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
      <Solve
        idea={<>Start at the hub and step onto some rim node. The hub is visited now, so what’s left is just a <strong>ring</strong>. On a ring there’s always a new node ahead, until you’ve been all the way round. Nothing is finished before that.</>}
        steps={[
          { do: <>On the stack: the hub and all 20 rim nodes.</>, math: r`21` },
          { do: <>Edges: 20 spokes and 20 on the rim. In the tree are <M>{r`21 - 1 = 20`}</M>.</>, math: r`40 - 20 = 20` },
        ]}
        check={<>Breadth-first search from the hub is the opposite: everything is 1 away. The same graph and the same start, depth 20 against depth 1. So the tree says as much about the search as about the graph.</>}
      />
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
      <Solve
        idea={<>The arrows <M>{r`i \to 2i`}</M> and <M>{r`i \to 2i + 1`}</M> make a <strong>tree</strong>, numbered level by level. Each node uses two ticks. So count how many nodes lie below node 2 and below node 3.</>}
        steps={[
          { do: <>Below node 2 (with itself): one node, then 2, 4, 8, 16, 32 (the numbers 64 to 95). All exist.</>, math: r`1 + 2 + 4 + 8 + 16 + 32 = 63` },
          { do: <>They use 126 ticks, from 2 to 127. So node 3 starts at</>, math: r`128` },
          { do: <>Below node 3 (with itself) are the rest.</>, math: r`100 - 1 - 63 = 36 \text{ nodes} \quad\Rightarrow\quad 72 \text{ ticks}` },
          { do: <>These nodes need two ticks each, 72 in all. The first tick is 128, so the last one is</>, math: r`128 + 72 - 1 = 199` },
        ]}
        check={<>Node 1 finishes at <M>{r`2 \cdot 100 = 200`}</M>, one tick after node 3. It fits: node 3 is the last child.</>}
      />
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
      <Solve
        idea={<>In an undirected graph, every edge joins a node with one of its <strong>ancestors or descendants</strong> in the tree. A leaf has no descendants. So all its neighbours lie on the path up to the start.</>}
        choices={[
          <>In an undirected graph, every edge that isn’t in the tree joins a node to one of its <strong>ancestors</strong>. A leaf has nothing below it, so neither of the two is an ancestor of the other. So there can’t be an edge between them.</>,
          <>Not certain: it can have back edges to several ancestors.</>,
          <>Take a leaf off the tree, and what’s left is still a tree, so still connected.</>,
          <>All its neighbours are ancestors, and those lie on that path.</>,
        ]}
        right="A, C, D"
        check={<>A says that no two leaves are joined. In a complete graph that’s only possible with a single leaf. And indeed the tree there is one long line.</>}
      />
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
      <Solve
        idea={<>Before a node finishes, the search has looked along <strong>all</strong> its arrows. So everything it points to has at least been started by then. So an arrow <M>{r`u \to v`}</M> is impossible exactly if <M>{r`v`}</M> starts <strong>after</strong> <M>{r`u`}</M> finishes.</>}
        steps={[
          { do: <>Node 2 finishes at 5, node 3 at 4. Nodes 4 and 5 start later, at 6 and 7. (And 1 finishes last.)</>, math: r`2 \to 4, \quad 2 \to 5, \quad 3 \to 4, \quad 3 \to 5 \quad\Rightarrow\quad 4` },
          { do: <>All the others are possible, even all at once.</>, math: r`20 - 4 = 16` },
        ]}
        check={<>The same four pairs the other way round are fine: 4 → 2 and so on. They’re cross edges, and a cross edge always points back in time. Had 2 pointed to 4, the search would have gone there before finishing 2.</>}
      />
    ),
  },
];
