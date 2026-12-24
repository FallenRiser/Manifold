import { M, MathBlock } from "@/components/Math";
import { opts } from "@/components/opts";
import type { Problem } from "@/components/Practice";
import { GraphDraw } from "@/components/drawings";

// Practice set for programming-and-algorithms/all-pairs-shortest-paths. scripts/alg_cases/floyd.py prices every
// route by brute force and compares that with the three loops.
const r = String.raw;

const gB1 = `1>2:4 2>3:1 1>3:7@0.35 3>4:3 4>2:-2 4>5:2 5>1:1`;
const gC4 = `1-2:0.9 2-3:0.8 1-3:0.6 3-4:0.5 2-4:0.5`;

export const ALLPAIRS_PROBLEMS: Problem[] = [
  {
    id: "ap-a1", band: 1,
    statement: <>In round <M>k</M> the table says <M>{r`d[i][j] = 12`}</M>, <M>{r`d[i][k] = 5`}</M> and <M>{r`d[k][j] = 4`}</M>. What does <M>{r`d[i][j]`}</M> become? What would it become if <M>{r`d[k][j]`}</M> were
      8?</>,
    answer: r`9,\ \ 12`, verify: "9, 12",
    solution: (
      <>
        <MathBlock>{r`\min(12,\ 5 + 4) = 9, \qquad \min(12,\ 5 + 8) = 12.`}</MathBlock>
        <p><strong>Check:</strong> an entry can only go down or stay. It never goes up.</p>
      </>
    ),
  },
  {
    id: "ap-a2", band: 1,
    statement: <>A graph has 100 nodes and 300 edges. How many times does the innermost line of the three loops run? How many numbers does the table hold?</>,
    answer: r`1\,000\,000,\ \ 10\,000`, verify: "1000000, 10000",
    solution: (
      <>
        <p><M>{r`100^3`}</M> and <M>{r`100^2`}</M>. The 300 edges don&rsquo;t matter.</p>
        <p><strong>Check:</strong> that&rsquo;s its weakness. With so few edges, a search from each node would be much quicker, about <M>{r`100 \times 400`}</M> steps without weights.</p>
      </>
    ),
  },
  {
    id: "ap-a3", band: 1, many: true,
    statement: <>Which are true of the Floyd&ndash;Warshall method?</>,
    options: opts(<>negative edges are allowed, as long as no loop has a negative total</>, <>it works when edges have directions</>, <>the loop over the stop <M>k</M> may just as well be the innermost</>, <>a negative number on the diagonal at the end means there&rsquo;s a negative loop</>),
    verify: "A, B, D",
    solution: (
      <>
        <p>The rule &ldquo;use the new stop or don&rsquo;t&rdquo; never asks for signs or directions, so A and B hold. A distance below 0 from a place to itself is a loop that makes money, which is D. <strong>C</strong> breaks the method:
          each round has to be finished for all pairs before the next stop is allowed.</p>
        <p><strong>Check:</strong> the other two loops, <M>i</M> and <M>j</M>, may be swapped. They only go through the pairs.</p>
      </>
    ),
  },
  {
    id: "ap-a4", band: 1,
    statement: (
      <>
        <p>These are the shortest distances between four towns.</p>
        <MathBlock>{r`\begin{array}{c|cccc} & 1 & 2 & 3 & 4 \\ \hline 1 & 0 & 3 & 5 & 9 \\ 2 & 3 & 0 & 2 & 6 \\ 3 & 5 & 2 & 0 & 4 \\ 4 & 9 & 6 & 4 & 0 \end{array}`}</MathBlock>
        <p>What&rsquo;s the largest distance between two towns? In which town is the farthest other town as near as possible? How far is that?</p>
      </>
    ),
    answer: r`9,\ \ 3,\ \ 5`, verify: "9, 3, 5",
    solution: (
      <>
        <p>The largest entry is 9. The largest in each row: 9, 6, 5, 9. The smallest of those is 5, in the row of town 3.</p>
        <p><strong>Check:</strong> the diameter, 9, is at most twice 5.</p>
      </>
    ),
  },
  {
    id: "ap-a5", band: 1,
    statement: <>A graph has many nodes, few edges, and no weights. You need the number of edges between <em>every</em> two nodes. What&rsquo;s the quickest way?</>,
    options: opts(<>one breadth-first search</>, <>a breadth-first search from every node</>, <>Floyd&ndash;Warshall</>, <>one depth-first search</>),
    verify: "B",
    solution: (
      <>
        <p>One breadth-first search gives the distances from one start. Doing it <M>V</M> times costs <M>{r`V(V + E)`}</M>, which for few edges is about <M>{r`V^2`}</M>. The three loops always cost <M>{r`V^3`}</M>. Depth-first search
          doesn&rsquo;t find shortest routes at all.</p>
        <p><strong>Check:</strong> the table has <M>{r`V^2`}</M> entries, so nothing can be much quicker than that.</p>
      </>
    ),
  },
  {
    id: "ap-b1", band: 2,
    statement: (
      <>
        What are the shortest distances from 1 to 5 and from 4 to 3?
        <GraphDraw g={gB1} at={{ 1: [0, 0.8], 2: [1.3, 0], 3: [1.3, 1.6], 4: [2.6, 1.6], 5: [3.4, 0.4] }} label="Arrows 1 to 2 costs 4, 2 to 3 costs 1, 1 to 3 costs 7, 3 to 4 costs 3, 4 to 2 costs minus 2, 4 to 5 costs 2 and 5 to 1 costs 1." />
      </>
    ),
    answer: r`10,\ \ -1`, verify: "10, -1",
    solution: (
      <>
        <p>To get to 5 you have to come from 4, and to 4 from 3. The best way to 3 is <M>{r`4 + 1 = 5`}</M>, not 7. So <M>{r`5 + 3 + 2 = 10`}</M>.</p>
        <p>From 4 to 3 by way of 2: <M>{r`-2 + 1 = -1`}</M>.</p>
        <p><strong>Check:</strong> the loop 2, 3, 4, 2 has a total of <M>{r`1 + 3 - 2 = 2`}</M>. That&rsquo;s positive, so going round it never pays and the distances make sense.</p>
      </>
    ),
  },
  {
    id: "ap-b2", band: 2, many: true,
    statement: <>In an undirected graph without weights, 1&ndash;2&ndash;3&ndash;4&ndash;5 is a shortest path from 1 to 5, and 2&ndash;6&ndash;7&ndash;5 is a shortest path from 2 to 5. Which of these edges <em>can&rsquo;t</em> be in the graph?</>,
    options: opts(<>1&ndash;3</>, <>3&ndash;6</>, <>1&ndash;7</>, <>4&ndash;7</>),
    verify: "A, C",
    solution: (
      <>
        <p>Every piece of a shortest path is a shortest path. So 1 and 3 are 2 apart, which rules out <strong>A</strong>. For <strong>C</strong>: 7 is next to 5. With the edge 1&ndash;7 you&rsquo;d get from 1 to 5 in 2 steps, but it takes
          4.</p>
        <p>3 and 6 are both 1 step from 2, and 4 and 7 are both 1 step from 5. Edges between equals shorten nothing.</p>
        <p><strong>Check:</strong> write each node&rsquo;s distance from 1: 0, 1, 2, 3, 4 along the first path, and 2 and 3 for nodes 6 and 7. An edge may only join numbers that differ by at most one. 1&ndash;7 joins 0 and 3.</p>
      </>
    ),
  },
  {
    id: "ap-b3", band: 2,
    statement: <>What three numbers are printed?</>,
    code: `r = [[0, 1, 0, 0, 0],
     [0, 0, 1, 0, 0],
     [1, 0, 0, 1, 0],
     [0, 0, 0, 0, 1],
     [0, 0, 0, 0, 0]]
for k in range(5):
    for i in range(5):
        for j in range(5):
            r[i][j] = r[i][j] or (r[i][k] and r[k][j])
print(sum(map(sum, r)), r[0][0], r[3][3])`,
    answer: r`16,\ \ 1,\ \ 0`, verify: "16, 1, 0",
    solution: (
      <>
        <p>It&rsquo;s the same three loops with yes and no: at the end, <code>r[i][j]</code> says whether there&rsquo;s a route from <code>i</code> to <code>j</code> with at least one arrow. The arrows are 0 → 1 → 2 → 0, 2 → 3 and 3 → 4.</p>
        <p>0, 1 and 2 are on a loop, so each reaches all five, itself included: 15. Node 3 reaches only 4: 1 more. Node 4 reaches nobody. Total 16.</p>
        <p><strong>Check:</strong> <code>r[0][0]</code> is 1 because you can leave 0 and come back. From 3 you can&rsquo;t.</p>
      </>
    ),
  },
  {
    id: "ap-b4", band: 2, many: true,
    statement: <>You want all pairs of distances in a graph with <M>V</M> nodes and <M>E</M> edges. No edge is negative. Which are true?</>,
    options: opts(<>Floyd&ndash;Warshall takes about <M>{r`V^3`}</M> steps, whatever <M>E</M> is</>, <>Dijkstra with a heap from every node takes about <M>{r`V(V + E)\log V`}</M></>, <>if <M>E</M> is about <M>V</M>, repeated Dijkstra is quicker for large <M>V</M></>, <>if nearly every pair is joined, repeated Dijkstra with a heap grows more slowly</>),
    verify: "A, B, C",
    solution: (
      <>
        <p>With <M>{r`E \approx V`}</M>, B gives about <M>{r`V^2\log V`}</M>, which is far below <M>{r`V^3`}</M>: C is true. With <M>{r`E \approx V^2/2`}</M> it gives about <M>{r`V^3\log V`}</M>, which is above it: D is false.</p>
        <p><strong>Check:</strong> for <M>{r`V = 1000`}</M> the first case is about 20 million against a billion.</p>
      </>
    ),
  },
  {
    id: "ap-b5", band: 2,
    statement: <>Roads go both ways. The distances are <M>{r`d(1,2) = 3`}</M>, <M>{r`d(1,3) = 5`}</M>, <M>{r`d(1,4) = 9`}</M>, <M>{r`d(2,3) = 2`}</M>, <M>{r`d(2,4) = 6`}</M> and <M>{r`d(3,4) = 4`}</M>. A new road of length 2 is
      built between 1 and 4. What are <M>{r`d(2,4)`}</M> and <M>{r`d(1,3)`}</M> now?</>,
    answer: r`5,\ \ 5`, verify: "5, 5",
    solution: (
      <>
        <MathBlock>{r`\begin{aligned} d(2,4) &= \min(6,\ d(2,1) + 2) = \min(6,\ 5) = 5, \\ d(1,3) &= \min(5,\ 2 + d(4,3)) = \min(5,\ 6) = 5. \end{aligned}`}</MathBlock>
        <p>The first gets shorter. For the second, the new way is longer than the old one.</p>
        <p><strong>Check:</strong> the triangle inequality still holds: <M>{r`d(2,4) = 5 \le d(2,3) + d(3,4) = 6`}</M>.</p>
      </>
    ),
  },
  {
    id: "ap-c1", band: 3,
    statement: <>100 nodes form a ring, and each edge has length 1. What&rsquo;s the largest number in the table of distances? What do the numbers in one row add up to?</>,
    hints: [<span key="1">Every row looks the same, so stand on one node. How far can the farthest one be?</span>, <span key="2">You can go either way round, so there are two nodes at distance 1, two at distance 2, and so on. What about the one straight across?</span>],
    answer: r`50,\ \ 2500`, verify: "50, 2500",
    technique: "when all nodes look alike, one row tells you the whole table",
    solution: (
      <>
        <p>The node straight across is 50 away. The others come in pairs at distances 1 to 49:</p>
        <MathBlock>{r`2(1 + 2 + \cdots + 49) + 50 = 2450 + 50 = 2500.`}</MathBlock>
        <p><strong>Check:</strong> a ring of 4: distances 1, 1, 2, which add to 4, and <M>{r`(4/2)^2 = 4`}</M>. Here <M>{r`50^2 = 2500`}</M>.</p>
      </>
    ),
  },
  {
    id: "ap-c2", band: 3,
    statement: <>Nodes 1 to 10. There&rsquo;s an arrow of cost 1 from each node to the next one, and an arrow from 1 to 10 of cost 20. The three loops have finished the rounds for the stops 1 to 5. What does the table say for 1 to 6? And for 1 to
      10?</>,
    hints: [<span key="1">You don&rsquo;t have to run five rounds. What does the table promise after round 5?</span>, <span key="2">Only 1 to 5 may be used as stops. Which stops does the way along the row need in each case?</span>],
    answer: r`5,\ \ 20`, verify: "5, 20",
    technique: "after round k the table is right for routes that stop only at 1 to k",
    solution: (
      <>
        <p>From 1 to 6 along the row you stop at 2, 3, 4 and 5. All allowed: 5.</p>
        <p>From 1 to 10 along the row you&rsquo;d stop at 6, 7, 8 and 9 as well, and those aren&rsquo;t allowed yet. All it has is the direct arrow: 20.</p>
        <p><strong>Check:</strong> 1 to 10 keeps the value 20 until round 9, when the last missing stop is allowed. Then it drops straight to 9.</p>
      </>
    ),
  },
  {
    id: "ap-c3", band: 3, many: true,
    statement: <>Which of these can be the table of shortest distances of an undirected graph with positive lengths?</>,
    options: opts(
      <M>{r`\begin{pmatrix} 0 & 3 & 5 \\ 3 & 0 & 2 \\ 5 & 2 & 0 \end{pmatrix}`}</M>,
      <M>{r`\begin{pmatrix} 0 & 3 & 7 \\ 3 & 0 & 2 \\ 7 & 2 & 0 \end{pmatrix}`}</M>,
      <M>{r`\begin{pmatrix} 0 & 4 & 4 \\ 4 & 0 & 4 \\ 4 & 4 & 0 \end{pmatrix}`}</M>,
      <M>{r`\begin{pmatrix} 0 & 1 & 2 \\ 1 & 0 & 2 \\ 2 & 2 & 0 \end{pmatrix}`}</M>,
    ),
    hints: [<span key="1">Don&rsquo;t look for graphs. Is there a rule that every table of distances obeys?</span>, <span key="2">No entry may be larger than a detour through a third node. And if a table obeys that, which graph has it?</span>],
    verify: "A, C, D",
    technique: "the triangle inequality is the only thing to test: a table that obeys it is its own graph",
    solution: (
      <>
        <p>All four are symmetric with zeros on the diagonal. In <strong>B</strong>, 1 to 3 is 7, but by way of 2 it&rsquo;s <M>{r`3 + 2 = 5`}</M>. So 7 can&rsquo;t be the shortest.</p>
        <p>In the others no detour is shorter. Take the numbers themselves as roads, and the three loops change nothing: the table is right.</p>
        <p><strong>Check:</strong> in A, 5 equals the detour <M>{r`3 + 2`}</M> exactly. Equal is fine.</p>
      </>
    ),
  },
  {
    id: "ap-c4", band: 3,
    statement: (
      <>
        The number on each connection is the probability that a message gets through it. Failures are independent. What&rsquo;s the best chance of getting a message from 1 to 3, if you choose the route? And from 1 to 4?
        <GraphDraw g={gC4} at={{ 1: [0, 0.8], 2: [1.4, 0], 3: [1.4, 1.6], 4: [2.8, 0.8] }} unit={86} label="Connections 1-2 with 0.9, 2-3 with 0.8, 1-3 with 0.6, 3-4 with 0.5 and 2-4 with 0.5." />
      </>
    ),
    hints: [<span key="1">How does the quality of a route depend on its connections? It isn&rsquo;t a sum.</span>, <span key="2">Multiply along a route and look for the largest. The same loops work with <code>max</code> and <code>*</code>.</span>],
    answer: r`0.72,\ \ 0.45`, verify: "0.72, 0.45",
    technique: "keep the three loops and change what they combine: multiply along a route, keep the largest",
    solution: (
      <>
        <p>From 1 to 3 by way of 2: <M>{r`0.9 \times 0.8 = 0.72`}</M>, better than the direct 0.6. From 1 to 4 by way of 2: <M>{r`0.9 \times 0.5 = 0.45`}</M>. By way of 2 and 3 it&rsquo;s <M>{r`0.72 \times 0.5 = 0.36`}</M>.</p>
        <p>It works because a longer route can never be better than its own beginning: every factor is at most 1. That plays the part of &ldquo;no negative roads&rdquo;.</p>
        <p><strong>Check:</strong> take <M>{r`-\log`}</M> of every number. Products turn into sums, largest into smallest, and it&rsquo;s an ordinary shortest-path problem.</p>
      </>
    ),
  },
];
