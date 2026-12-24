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
      <>
        <p>Take 1: add 3 and 5. Take 3: add 2 and 4. Take 5: 4 is already found, so add only 6. Those three, 2, 4 and 6, are 2 away.</p>
        <p>Then 2 adds nothing, 4 adds 7, and 6 adds 8. Node 8 went in last, so it comes out last.</p>
        <p><strong>Check:</strong> the order is 1, 3, 5, 2, 4, 6, 7, 8, with distances 0, 1, 1, 2, 2, 2, 3, 3. They never go down.</p>
      </>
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
      <>
        <p>This is breadth-first search a whole ring at a time. The rings are {"{1}"}, {"{2, 3}"}, {"{4, 5}"} and {"{6}"}. After that 6 leads only to 3, which has
          been seen, so the ring is empty and the loop stops.</p>
        <p><strong>Check:</strong> the ring sizes add up to the last number, <M>{r`1 + 2 + 2 + 1 = 6`}</M>. Node 7 has an arrow <em>to</em> 1, but nothing leads to
          7.</p>
      </>
    ),
  },
  {
    id: "bf-a3", band: 1, many: true,
    statement: <>You run breadth-first search twice from the same node of an undirected graph. The second time you take the neighbours in a different order. Which
      are certain to be the same both times?</>,
    options: opts(<>the distance given to each node</>, <>the order the nodes leave the queue</>, <>the tree of first arrivals</>, <>the set of nodes found</>),
    verify: "A, D",
    solution: (
      <>
        <p>The distance is a fact about the graph, and so is whether a node can be reached at all. The order and the tree depend on who happened to look first.</p>
        <p><strong>Check:</strong> a ring of four, 1-2-3-4-1, searched from 1. Node 3 can be found from 2 or from 4, so there are two trees and two orders. It&rsquo;s 2
          away in both.</p>
      </>
    ),
  },
  {
    id: "bf-a4", band: 1,
    statement: <>A graph with <M>V</M> nodes and <M>E</M> edges is stored as an adjacency matrix. How long does breadth-first search take from a node that reaches all
      the others?</>,
    options: opts(<M>{r`\Theta(V)`}</M>, <M>{r`\Theta(V + E)`}</M>, <M>{r`\Theta(V^2)`}</M>, <M>{r`\Theta(V E)`}</M>),
    verify: "C",
    solution: (
      <>
        <p>To find the neighbours of one node you read its whole row, <M>V</M> cells, however few edges it has. Every node leaves the queue once, so that&rsquo;s{" "}
          <M>{r`V \times V`}</M>.</p>
        <p><strong>Check:</strong> with adjacency lists the total is <M>{r`V + 2E`}</M>. The method is the same. The storage decides the cost.</p>
      </>
    ),
  },
  {
    id: "bf-a5", band: 1,
    statement: <>A breadth-first search of a connected graph finds rings of 1, 4, 6 and 3 nodes. How many nodes does the graph have? And how many edges are in the tree
      the search leaves?</>,
    answer: r`14,\ \ 13`, verify: "14, 13",
    solution: (
      <>
        <p>Every node is in exactly one ring: <M>{r`1 + 4 + 6 + 3 = 14`}</M>. Every node except the start was found through one edge, so the tree has 13.</p>
        <p><strong>Check:</strong> the graph itself can have many more edges than that. The tree keeps only the first arrivals.</p>
      </>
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
      <>
        <p>All four have the rings in the right order. What decides is the ring 4, 5, 6. If 2 leaves the queue first, both of its new neighbours, 4 and 5, go in before
          6 does. If 3 leaves first, 5 and 6 go in before 4.</p>
        <p>B puts 6 between 4 and 5 after starting with 2. D puts 4 between 5 and 6 after starting with 3.</p>
        <p><strong>Check:</strong> 5 is never last of the three, because it&rsquo;s a neighbour of both 2 and 3. That alone rules out B.</p>
      </>
    ),
  },
  {
    id: "bf-b2", band: 2,
    statement: <>A connected undirected graph has 12 nodes and 20 edges, stored as adjacency lists. During a full breadth-first search, how many list entries are looked
      at? How many of those looks find a node that was already found?</>,
    answer: r`40,\ \ 29`, verify: "40, 29",
    solution: (
      <>
        <p>Every edge is in two lists, and every list is read once: <M>{r`2 \times 20 = 40`}</M> looks. Eleven of them find a new node, one for each node except the
          start. The other <M>{r`40 - 11 = 29`}</M> find an old one.</p>
        <p><strong>Check:</strong> 11 of those 29 are a node looking back at the one it was found from. The other 18 are the 9 edges outside the tree, seen from both
          ends.</p>
      </>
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
      <>
        <p><strong>A</strong> is what it does. <strong>B:</strong> count the nodes it found. <strong>C:</strong> look for an edge with both ends in the same ring. If
          there is one it closes an odd cycle, and if there isn&rsquo;t, colour by even and odd distance.</p>
        <p><strong>D</strong> fails. The queue counts edges, not lengths. One edge of length 10 beats two edges of length 1 in this search.</p>
        <p><strong>Check:</strong> all three that work can be read off the ring numbers alone.</p>
      </>
    ),
  },
  {
    id: "bf-b4", band: 2,
    statement: <>A floor of tiles has 4 rows and 5 columns. Water spreads each minute from every wet tile to the tiles directly above, below, left and right. It starts at
      the top left corner and the bottom right corner at the same moment. After how many minutes is the last tile wet? How many would it take from the top left corner
      alone?</>,
    answer: r`3,\ \ 7`, verify: "3, 7",
    solution: (
      <>
        <p>This is breadth-first search with two starts, both in the queue at time 0. A tile <M>i</M> rows down and <M>j</M> columns across is wet from the first corner after{" "}
          <M>{r`i + j`}</M> minutes. The far corner is at <M>{r`3 + 4 = 7`}</M>, so from the second corner it takes <M>{r`7 - (i + j)`}</M>.</p>
        <p>The smaller of <M>s</M> and <M>{r`7 - s`}</M> is at most 3. With one start, the last tile takes 7.</p>
        <p><strong>Check:</strong> after 3 minutes the first corner has wet <M>{r`1 + 2 + 3 + 4 = 10`}</M> tiles. So has the other, and that&rsquo;s all 20.</p>
      </>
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
      <>
        <p>Three steps right and three down: 6, if there&rsquo;s a way around the hole. There is.</p>
        <p>To count, go ring by ring. Each corner gets the sum of the counts on the corners just before it, above and to the left:</p>
        <MathBlock>{r`\begin{array}{cccc} 1 & 1 & 1 & 1 \\ 1 & \cdot & 1 & 2 \\ 1 & 1 & 2 & 4 \\ 1 & 2 & 4 & 8 \end{array}`}</MathBlock>
        <p><strong>Check:</strong> with nothing closed there would be <M>{r`\binom63 = 20`}</M>. Through corner 6 there are 2 ways in and <M>{r`\binom42 = 6`}</M> ways
          out, so 12 are lost: <M>{r`20 - 12 = 8`}</M>.</p>
      </>
    ),
  },
  {
    id: "bf-c1", band: 3,
    statement: <>You start with the number 1. One move either doubles your number or adds 1 to it. What is the smallest number of moves that reaches 90?</>,
    hints: [<span key="1">Each number is a node and each move is an arrow. Going forwards the rings double in size. What do they look like from the other end?</span>, <span key="2">Go backwards from 90: halve or take away 1. For an odd number there&rsquo;s no choice at all.</span>],
    answer: r`9`, verify: "9",
    technique: "search from the end with fewer choices",
    solution: (
      <>
        <MathBlock>{r`90 \to 45 \to 44 \to 22 \to 11 \to 10 \to 5 \to 4 \to 2 \to 1`}</MathBlock>
        <p>An odd number can only have come from adding 1. For an even number, halving is at least as good: taking away 1 twice and then halving is 3 moves, while halving
          and taking away 1 gets to the same place in 2. So the way back has no real choices, and it takes 9 moves.</p>
        <p><strong>Check:</strong> 90 in binary is 1011010, with seven digits and four 1s. Six doublings and three additions make 9.</p>
      </>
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
      <>
        <p>Take shortest routes to both ends, and let X be the last node they share. Both ends are the same number of steps <M>k</M> from X. So X, the two routes and the edge
          make a cycle of length <M>{r`2k + 1`}</M>: odd. That gives D, and B with it.</p>
        <p>C is true as well. A shortest route never uses an edge inside a ring, because it has to move one ring outwards with every step.</p>
        <p>A needn&rsquo;t hold. If the routes split at S, the cycle has 7 nodes and there&rsquo;s no triangle.</p>
        <p><strong>Check:</strong> a ring of seven nodes searched from any of them: 1, 2, 2, 2, with exactly one such edge, opposite the start.</p>
      </>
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
      <>
        <p><strong>999:</strong> with 99 long steps you&rsquo;re at 990 and need 9 more, 108 in all. With 100 you&rsquo;re at 1000 and take one step back: 101.</p>
        <p><strong>995:</strong> 99 long steps and 5 short ones make 104. Overshooting takes <M>{r`100 + 5 = 105`}</M>.</p>
        <p><strong>Check:</strong> with <M>L</M> long steps the route takes <M>{r`L + |999 - 10L|`}</M>. For 99, 100 and 101 that&rsquo;s 108, 101 and 112. If node 1000 didn&rsquo;t
          exist you could still do it in 101, by stepping back from 990 to 989 before the last long step.</p>
      </>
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
      <>
        <p>Ring 1 has at most 3. Each computer after that uses one cable to get back to the ring before, so it has at most 2 left for the next:</p>
        <MathBlock>{r`1 + 3 + 6 + 12 + 24 + 48 = 94.`}</MathBlock>
        <p>That&rsquo;s fewer than 100, so somebody is at least 6 steps away, wherever you start and however it&rsquo;s wired.</p>
        <p><strong>Check:</strong> the total after <M>k</M> rings is <M>{r`3 \times 2^k - 2`}</M>. For <M>{r`k = 5`}</M> that&rsquo;s 94, and for 6 it&rsquo;s 190.</p>
      </>
    ),
  },
];
