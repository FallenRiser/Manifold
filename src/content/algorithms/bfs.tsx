import { RowTable } from "@/components/dbDraw";
import { Solve } from "@/components/Solve";
import { M, MathBlock } from "@/components/Math";
import { opts } from "@/components/opts";
import type { Problem } from "@/components/Practice";
import { GraphDraw } from "@/components/drawings";

// Practice set for programming-and-algorithms/breadth-first-search. The drawings are made from the strings
// below, and scripts/alg_cases/bfs.py reads the same strings.
const r = String.raw;

const gA1 = `1-3 1-5 3-2 3-4 5-4 5-6 4-7 6-8 7-8`;
const gB1 = `1-2 1-3 2-4 2-5 3-5 3-6 4-7 5-7 6-7`;
const gB5 = `1-2 2-3 3-4 1-5 3-7 4-8 7-8 5-9 7-11 8-12 9-10 10-11 11-12 9-13 10-14 11-15 12-16 13-14 14-15 15-16`;
const corner = (n: number): [number, number] => [(n - 1) % 4, Math.floor((n - 1) / 4)];

export const BFS_PROBLEMS: Problem[] = [
  {
    id: "bf-a1", band: 1,
    statement: (
      <>
        Search breadth-first from node 1, taking neighbours smallest first. How many nodes are at distance 2? And which node is the last to leave the queue?
        <GraphDraw g={gA1} at={{ 1: [0, 1], 3: [1.1, 0.3], 5: [1.1, 1.7], 2: [2.2, 0], 4: [2.2, 1], 6: [2.2, 2], 7: [3.3, 1], 8: [3.3, 2] }} label="Eight nodes. Edges 1-3, 1-5, 3-2, 3-4, 5-4, 5-6, 4-7, 6-8 and 7-8." />
      </>
    ),
    answer: r`3,\ \ 8`, verify: "3, 8",
    solution: (
      <Solve
        idea={<><strong>Breadth-first search</strong> uses a queue: take the oldest node, add all its new neighbours at the end. So nodes come out in rings: first distance 1, then 2, and so on. Write down each step.</>}
        steps={[
          { do: <>Follow the queue, step by step.</>, why: <><RowTable cols="take adds distance" rows="1 3,_5 1 | 3 2,_4 2 | 5 6 2 | 2 nothing - | 4 7 3 | 6 8 3 | 7 nothing - | 8 nothing -" />At 5, node 4 has been found already, so only 6 is new.</> },
          { do: <>Distance 2: the nodes 2, 4 and 6.</>, math: r`3` },
          { do: <>Node 8 went in last, so it comes out last.</>, math: r`8` },
        ]}
        check={<>The order is 1, 3, 5, 2, 4, 6, 7, 8, with the distances 0, 1, 1, 2, 2, 2, 3, 3. They never go down. If yours do, you’ve mixed up queue and stack.</>}
      />
    ),
  },
  {
    id: "bf-a2", band: 1,
    statement: <>The edges are arrows here. What five numbers are printed, in order?</>,
    code: `g = {1: [2, 3], 2: [4], 3: [4, 5], 4: [1], 5: [6], 6: [3], 7: [1]}
seen, ring = {1}, {1}
while ring:
    print(len(ring), end=" ")
    ring = {v for u in ring for v in g[u]} - seen
    seen |= ring
print(len(seen))`,
    answer: r`1,\ 2,\ 2,\ 1,\ 6`, verify: "1, 2, 2, 1, 6",
    solution: (
      <Solve
        idea={<>This is breadth-first search <strong>one whole ring at a time</strong>. <code>ring</code> holds the nodes of the current distance. The next ring is: everything they point at, minus everything seen. The edges are arrows here, so only follow them forwards.</>}
        steps={[
          { do: <>Go on ring by ring until the ring is empty.</>, why: <><RowTable cols="ring size leads new" rows="1 1 2,_3 2,_3 | 2,_3 2 4,_5 4,_5 | 4,_5 2 1,_6 6 | 6 1 3 nothing" /><MathBlock tight>{r`1 \quad 2 \quad 2 \quad 1`}</MathBlock></> },
          { do: <>Add up the rings, and you have the number of nodes that were seen.</>, math: r`1 + 2 + 2 + 1 = 6` },
        ]}
        check={<>The graph has 7 nodes. Node 7 has an arrow <strong>to</strong> 1, but nothing leads to 7. So it’s never found, and 6 is right.</>}
      />
    ),
  },
  {
    id: "bf-a3", band: 1, many: true,
    statement: <>You run breadth-first search twice from the same node of an undirected graph. The second time you take the neighbours in a different order. Which
      are certain to be the same both times?</>,
    options: opts(<>the distance given to each node</>, <>the order the nodes leave the queue</>, <>the tree of first arrivals</>, <>the set of nodes found</>),
    verify: "A, D",
    solution: (
      <Solve
        idea={<>What’s a fact about the <strong>graph</strong>, and what depends on who happened to look first? The distances are facts. The order inside a ring, and who found whom, are chance.</>}
        choices={[
          <>The fewest edges to a node don’t depend on the order of looking.</>,
          <>Nodes at the same distance can stand in the queue in either order, depending on how the neighbours are listed. So this order can change.</>,
          <>A node can often be found from several nodes. Whoever comes first becomes its parent.</>,
          <>Whether a node can be reached is a fact about the graph.</>,
        ]}
        right="A, D"
        check={<>A ring of four, 1-2-3-4-1, searched from 1. Node 3 can be found from 2 or from 4: two trees, two orders. In both it’s 2 away.</>}
      />
    ),
  },
  {
    id: "bf-a4", band: 1,
    statement: <>A graph with <M>V</M> nodes and <M>E</M> edges is stored as an adjacency matrix. How long does breadth-first search take from a node that reaches all
      the others?</>,
    options: opts(<M>{r`\Theta(V)`}</M>, <M>{r`\Theta(V + E)`}</M>, <M>{r`\Theta(V^2)`}</M>, <M>{r`\Theta(V E)`}</M>),
    verify: "C",
    solution: (
      <Solve
        idea={<>The search asks each node once for its <strong>neighbours</strong>. How long that takes depends on the storage. In an adjacency <strong>matrix</strong> you have to read a whole row, <M>{r`V`}</M> cells, even if there are only two edges in it.</>}
        choices={[
          <>Touching each node once would be <M>{r`V`}</M> steps. But for each node the search also has to read its whole row to find the neighbours.</>,
          <>That’s the time with adjacency <strong>lists</strong>, where each node carries only its real neighbours. In a matrix the empty cells get read as well.</>,
          <>For each of the <M>{r`V`}</M> nodes the search has to go through a whole row of the matrix, and a row has <M>{r`V`}</M> cells. That’s <M>{r`V \cdot V`}</M> cells in all, even if most of them say “no edge”.</>,
          <>The number of edges doesn’t decide anything here. The search reads every cell of a row, whether there’s an edge in it or not. So the time is <M>{r`V^2`}</M> for few edges and for many.</>,
        ]}
        right="C"
        check={<>With lists it’s <M>{r`V + 2E`}</M>, because each edge stands in two lists. The method is the same, the storage decides the cost. For a graph with few edges that’s a huge difference.</>}
      />
    ),
  },
  {
    id: "bf-a5", band: 1,
    statement: <>A breadth-first search of a connected graph finds rings of 1, 4, 6 and 3 nodes. How many nodes does the graph have? And how many edges are in the tree
      the search leaves?</>,
    answer: r`14,\ \ 13`, verify: "14, 13",
    solution: (
      <Solve
        idea={<>Every node lies in exactly one ring, so add the rings. And every node except the start was <strong>found through one edge</strong>. These edges form the tree.</>}
        steps={[
          { do: <>Add up the nodes of all rings, with the start as ring 0.</>, math: r`1 + 4 + 6 + 3 = 14` },
          { do: <>Every node except the start was found along exactly one edge. So there’s one tree edge fewer than nodes.</>, math: r`14 - 1 = 13` },
        ]}
        check={<>The graph itself can have many more edges. The tree keeps only those by which somebody was found for the first time. And a tree with 14 nodes always has 13 edges, so it fits.</>}
      />
    ),
  },
  {
    id: "bf-b1", band: 2, many: true,
    statement: (
      <>
        Which of these are possible orders for a breadth-first search from node 1? Neighbours may be taken in any order.
        <GraphDraw g={gB1} at={{ 1: [0, 1], 2: [1.1, 0.4], 3: [1.1, 1.6], 4: [2.2, 0], 5: [2.2, 1], 6: [2.2, 2], 7: [3.3, 1] }} label="Seven nodes. Edges 1-2, 1-3, 2-4, 2-5, 3-5, 3-6, 4-7, 5-7 and 6-7." />
      </>
    ),
    options: opts(<>1, 3, 2, 6, 5, 4, 7</>, <>1, 2, 3, 4, 6, 5, 7</>, <>1, 2, 3, 5, 4, 6, 7</>, <>1, 3, 2, 5, 4, 6, 7</>),
    verify: "A, C",
    solution: (
      <Solve
        idea={<>The rings must come in the right order: 1, then 2 and 3, then 4, 5, 6, then 7. Inside a ring the order isn’t free either: whoever leaves the queue first puts <strong>all</strong> its new neighbours in before the next one does.</>}
        steps={[
          { do: <>2 has the neighbours 4 and 5. 3 has 5 and 6.</> },
        ]}
        choices={[
          <>From 1, the search takes 3 before 2. Then 3 puts 6 and 5 into the queue, and after that 2 adds 4. So the order fits.</>,
          <>2 first: 4 and 5 go in, in some order. Then 3 adds 6. But here 6 stands between 4 and 5.</>,
          <>Now 2 is taken before 3. So 2 puts 5 and 4 into the queue, and after that 3 adds 6. This order fits too.</>,
          <>3 first: 5 and 6. Then 2 adds 4. But here 4 stands between 5 and 6.</>,
        ]}
        right="A, C"
        check={<>5 is a neighbour of both 2 and 3, so it’s always added by the first of them. So it can never be the last of the three. That alone rules out B.</>}
      />
    ),
  },
  {
    id: "bf-b2", band: 2,
    statement: <>A connected undirected graph has 12 nodes and 20 edges, stored as adjacency lists. During a full breadth-first search, how many list entries are looked
      at? How many of those looks find a node that was already found?</>,
    answer: r`40,\ \ 29`, verify: "40, 29",
    solution: (
      <Solve
        idea={<>Every node’s list is read once, completely. Each edge stands in <strong>two</strong> lists. So the number of looks is twice the number of edges. A look is successful only when it finds a new node, and that happens once for each node except the start.</>}
        steps={[
          { do: <>Each of the 20 edges is looked at from both of its ends.</>, math: r`2 \cdot 20 = 40` },
          { do: <>Every node except the start is found exactly once.</>, math: r`12 - 1 = 11` },
          { do: <>Looks at a node that was already found.</>, math: r`40 - 11 = 29` },
        ]}
        check={<>What are the 29? 11 of them are a node looking back at the one it was found from. The other 18 are the <M>{r`20 - 11 = 9`}</M> edges outside the tree, seen from both ends.</>}
      />
    ),
  },
  {
    id: "bf-b3", band: 2, many: true,
    statement: <>Which of these can one breadth-first search from a node <M>s</M> tell you, in <M>{r`\Theta(V + E)`}</M> time?</>,
    options: opts(
      <>the route from <M>s</M> with the fewest edges, to every node</>,
      <>whether an undirected graph is in one piece</>,
      <>whether a connected undirected graph can be two-coloured</>,
      <>the shortest route when edges have different lengths</>,
    ),
    verify: "A, B, C",
    solution: (
      <Solve
        idea={<>One search gives you the <strong>ring number</strong> (the distance) of every node. So ask for each task: can I read the answer off the ring numbers?</>}
        choices={[
          <>The search goes outwards ring by ring. So it meets each node for the first time by a way with the fewest edges.</>,
          <>Count the nodes that were found. All of them? Then it’s in one piece.</>,
          <>Look for an edge with both ends in the same ring. If there’s one, it closes an odd cycle, and two colours aren’t enough. If not, colour the rings alternately.</>,
          <>The queue counts edges, not lengths. One edge of length 10 would beat two edges of length 1.</>,
        ]}
        right="A, B, C"
        check={<>For D you need Dijkstra’s method, which sorts the waiting nodes by length. If all lengths are equal, the two are the same.</>}
      />
    ),
  },
  {
    id: "bf-b4", band: 2,
    statement: <>A floor of tiles has 4 rows and 5 columns. Water spreads each minute from every wet tile to the tiles directly above, below, left and right. It starts at
      the top left corner and the bottom right corner at the same moment. After how many minutes is the last tile wet? How many would it take from the top left corner
      alone?</>,
    answer: r`3,\ \ 7`, verify: "3, 7",
    solution: (
      <Solve
        idea={<>Water spreads like breadth-first search: one ring for each minute. With two starts, both are in the queue at time 0, and each tile belongs to whichever is <strong>nearer</strong>. From a corner, a tile <M>{r`i`}</M> rows and <M>{r`j`}</M> columns away takes <M>{r`i + j`}</M> minutes.</>}
        steps={[
          { do: <>From one corner alone: the farthest tile is the opposite corner.</>, math: r`3 + 4 = 7` },
          { do: <>With both: a tile that’s <M>{r`s`}</M> from the first corner is <M>{r`7 - s`}</M> from the second. It gets wet after the smaller of the two. That’s largest in the middle.</>, math: r`\min(3, 4) = 3` },
        ]}
        check={<>After 3 minutes the first corner has wet <M>{r`1 + 2 + 3 + 4 = 10`}</M> tiles (the diagonals). So has the other one. Together 20, all of them.</>}
      />
    ),
  },
  {
    id: "bf-b5", band: 2,
    statement: (
      <>
        The street corners of a small town. One corner is closed, so it&rsquo;s missing. How many edges are on a shortest route from 1 to 16? How many shortest routes are
        there?
        <GraphDraw g={gB5} at={Object.fromEntries([1, 2, 3, 4, 5, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16].map((n) => [n, corner(n)]))} unit={62} label="A four by four grid of corners numbered 1 to 16 row by row, without corner 6." />
      </>
    ),
    answer: r`6,\ \ 8`, verify: "6, 8",
    solution: (
      <Solve
        idea={<>On a grid the shortest way from corner to corner uses only steps to the right and down. To <strong>count</strong> the shortest routes, write on each corner how many ways lead there: the number above plus the number to the left. The closed corner gets nothing.</>}
        steps={[
          { do: <>The length: three steps right and three down.</>, math: r`6` },
          { do: <>Fill the grid. The dot is the closed corner 6.</>, math: r`\begin{array}{cccc} 1 & 1 & 1 & 1 \\ 1 & \cdot & 1 & 2 \\ 1 & 1 & 2 & 4 \\ 1 & 2 & 4 & 8 \end{array}`, why: <><MathBlock tight>{r`8`}</MathBlock></> },
        ]}
        check={<>Without the closed corner there’d be <M>{r`\binom63 = 20`}</M> routes. Through corner 6 there are 2 ways in and <M>{r`\binom42 = 6`}</M> ways out, so 12 are lost. And <M>{r`20 - 12 = 8`}</M>.</>}
      />
    ),
  },
  {
    id: "bf-c1", band: 3,
    statement: <>You start with the number 1. One move either doubles your number or adds 1 to it. What is the smallest number of moves that reaches 90?</>,
    hints: [<span key="1">Each number is a node and each move is an arrow. Going forwards the rings double in size. What do they look like from the other end?</span>, <span key="2">Go backwards from 90: halve or take away 1. For an odd number there&rsquo;s no choice at all.</span>],
    answer: r`9`, verify: "9",
    technique: "search from the end with fewer choices",
    solution: (
      <Solve
        idea={<>Go <strong>backwards</strong> from 90. An odd number can only come from “add 1”. An even number could come from both, but halving is at least as good: taking away 1 twice and then halving takes 3 moves, while halving first and then taking away 1 gets to the same place in 2.</>}
        steps={[
          { do: <>So there are no real choices.</>, math: r`90 \to 45 \to 44 \to 22 \to 11 \to 10 \to 5 \to 4 \to 2 \to 1` },
          { do: <>Now count the arrows in that list. Each one is a move.</>, math: r`9` },
        ]}
        check={<>90 in binary is 1011010: seven digits, four of them 1. Doubling adds a digit (6 times), adding 1 makes a 0 into a 1 (3 times, since the first 1 is there already). <M>{r`6 + 3 = 9`}</M>.</>}
      />
    ),
  },
  {
    id: "bf-c2", band: 3, many: true,
    statement: <>A breadth-first search from S in an undirected graph finds an edge whose two ends are <em>both</em> at distance 3. Which of these must be true?</>,
    options: opts(<>the graph has a triangle</>, <>the graph can&rsquo;t be two-coloured</>, <>removing that edge changes no distance from S</>, <>the graph has a cycle of odd length</>),
    hints: [<span key="1">Draw a shortest route from S to each end of the edge. What shape do the two routes and the edge make?</span>, <span key="2">Start from the last node the two routes share. How long is each side from there on?</span>],
    verify: "B, C, D",
    technique: "two routes of equal length plus one edge make an odd cycle",
    solution: (
      <Solve
        idea={<>Take shortest routes from S to both ends of the edge. They share a beginning. Let X be the <strong>last common node</strong>. From X both ends are equally far, say <M>{r`k`}</M> steps. So X, the two routes and the edge form a cycle.</>}
        steps={[
          { do: <>One way back has <M>{r`k`}</M> steps, the other too, and the edge itself is one more.</>, math: r`k + k + 1 = 2k + 1 \quad \text{(odd)}` },
        ]}
        choices={[
          <>Not certain. If the routes split at S, then <M>{r`k = 3`}</M>, and the cycle has 7 nodes.</>,
          <>By D there’s a cycle of odd length. Colour it red, blue, red, blue: at the end two neighbours have the same colour. So two colours aren’t enough.</>,
          <>A shortest route goes one ring outwards with every step. It never uses an edge inside a ring.</>,
          <>Follow both ways back from the edge until they meet. Both take the same number of steps, say <M>{r`k`}</M>, because both ends are at distance 3. Together with the edge that’s a cycle of <M>{r`2k + 1`}</M> edges, and that’s always odd.</>,
        ]}
        right="B, C, D"
        check={<>Take a ring of seven nodes, searched from any of them: the rings have 1, 2, 2, 2 nodes, and there’s exactly one edge inside a ring, opposite the start. No triangle anywhere.</>}
      />
    ),
  },
  {
    id: "bf-c3", band: 3,
    statement: <>Nodes 0 to 1000. Each one is joined to the next one and to the one 10 later, when they exist. Edges go both ways. How far is node 999 from node 0? And node
      995?</>,
    hints: [<span key="1">Every step is ±1 or ±10. The order of the steps hardly matters, only how many of each.</span>, <span key="2">You&rsquo;re allowed to go past the target and come back. Compare 99 long steps with 100.</span>],
    answer: r`101,\ \ 104`, verify: "101, 104",
    technique: "overshoot by one long step and step back, when that's shorter",
    solution: (
      <Solve
        idea={<>Long steps of 10 bring you near the target, short steps do the rest. You may also go <strong>too far</strong> and come back. So compare the number of long steps just below and just above.</>}
        steps={[
          { do: <>To 999: 99 long steps lead to 990, and then 9 short ones.</>, math: r`99 + 9 = 108` },
          { do: <>100 long steps lead to 1000, and one step back.</>, math: r`100 + 1 = 101` },
          { do: <>To 995: from below and from above.</>, math: r`99 + 5 = 104, \qquad 100 + 5 = 105`, why: <>So 101 and 104.</> },
        ]}
        check={<>In general, with <M>{r`L`}</M> long steps it’s <M>{r`L + |999 - 10L|`}</M>. For 98 it’s 117, for 101 it’s 112. So 100 is best. And if node 1000 didn’t exist? Step back from 990 to 989 and take the last long step: 101 again.</>}
      />
    ),
  },
  {
    id: "bf-c4", band: 3,
    statement: <>In a network of 100 computers, nobody has more than 3 cables. Pick any computer. What is the largest number of computers that can be within 5 steps of it, itself
      included? So at least how many steps away must the farthest one be, if they&rsquo;re all connected?</>,
    hints: [<span key="1">How many computers can be in ring 1? In ring 2? One cable of each is already used.</span>, <span key="2">The rings have at most 3, 6, 12, … computers. Add them up.</span>],
    answer: r`94,\ \ 6`, verify: "94, 6",
    technique: "bound the size of each ring, then add the rings",
    solution: (
      <Solve
        idea={<>How many computers can be within <M>{r`k`}</M> steps at most? The first ring has at most 3. Each of these uses one cable to get back, so it has <strong>2 left</strong> for new ones. So each further ring is at most twice as large.</>}
        steps={[
          { do: <>If every ring were as full as possible, five steps would reach this many computers.</>, math: r`1 + 3 + 6 + 12 + 24 + 48 = 94` },
          { do: <>That’s fewer than 100. So at least one computer is more than 5 steps away, and it needs at least</>, math: r`6` },
        ]}
        check={<>The sum after <M>{r`k`}</M> rings is <M>{r`3 \cdot 2^k - 2`}</M>: for 5 that’s 94, for 6 it’s 190. So with 6 steps there’s room for everybody. This holds wherever you start and however it’s wired.</>}
      />
    ),
  },
];
