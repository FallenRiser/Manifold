import { RowTable } from "@/components/dbDraw";
import { Solve } from "@/components/Solve";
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
      <Solve
        idea={<>The <strong>Floyd–Warshall</strong> method keeps a table of the best distances found so far. In round <M>{r`k`}</M>, node <M>{r`k`}</M> becomes a new allowed stop. So for each pair ask: is the way <strong>over <M>{r`k`}</M></strong> shorter than what I have?</>}
        steps={[
          { do: <>Over <M>{r`k`}</M> it’s <M>{r`d[i][k] + d[k][j]`}</M>.</>, math: r`5 + 4 = 9, \qquad \min(12, 9) = 9` },
          { do: <>Now with 8 in place of 4: the detour costs 13, and the old way is better, so it stays.</>, math: r`5 + 8 = 13, \qquad \min(12, 13) = 12` },
        ]}
        check={<>An entry can only go down or stay, never up, because the old way is still there. In the second case the detour is longer, so nothing changes.</>}
      />
    ),
  },
  {
    id: "ap-a2", band: 1,
    statement: <>A graph has 100 nodes and 300 edges. How many times does the innermost line of the three loops run? How many numbers does the table hold?</>,
    answer: r`1\,000\,000,\ \ 10\,000`, verify: "1000000, 10000",
    solution: (
      <Solve
        idea={<>The method has three loops inside each other, and each runs over <strong>all</strong> nodes. So the innermost line runs <M>{r`V \cdot V \cdot V`}</M> times. The table has a row and a column for each node.</>}
        steps={[
          { do: <>Three loops inside each other, each over 100 nodes: the innermost line runs this often.</>, math: r`100^3 = 1000000` },
          { do: <>The table has 100 rows and 100 columns, one cell for each pair.</>, math: r`100^2 = 10000` },
        ]}
        check={<>The 300 edges don’t appear anywhere. That’s the weakness of the method: with so few edges, a search from each node would be much quicker. Without weights that’s about <M>{r`100 \cdot 400 = 40000`}</M> steps.</>}
      />
    ),
  },
  {
    id: "ap-a3", band: 1, many: true,
    statement: <>Which are true of the Floyd&ndash;Warshall method?</>,
    options: opts(<>negative edges are allowed, as long as no loop has a negative total</>, <>it works when edges have directions</>, <>the loop over the stop <M>k</M> may just as well be the innermost</>, <>a negative number on the diagonal at the end means there&rsquo;s a negative loop</>),
    verify: "A, B, D",
    solution: (
      <Solve
        idea={<>The rule in every round is only: “use the new stop, or don’t”. Look at each claim with that in mind. And remember what a number on the <strong>diagonal</strong> means: the best way from a node back to itself.</>}
        choices={[
          <>The rule never asks whether a number is negative. Only a loop with a negative total is trouble, because then going round for ever pays.</>,
          <>The entries <M>{r`d[i][j]`}</M> and <M>{r`d[j][i]`}</M> are separate, so directions are no problem.</>,
          <>Each round must be finished for <strong>all</strong> pairs before the next stop is allowed. So <M>{r`k`}</M> must be the outermost loop.</>,
          <>A distance below 0 from a node to itself is a loop that makes money.</>,
        ]}
        right="A, B, D"
        check={<>The other two loops, <M>{r`i`}</M> and <M>{r`j`}</M>, may be swapped. They only go through the pairs, and the order of the pairs doesn’t matter within a round.</>}
      />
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
      <Solve
        idea={<>Three questions about one table. The largest entry of all is the <strong>diameter</strong>. The largest in a <strong>row</strong> says how far the farthest town is from there. The row where that’s smallest is the best <strong>centre</strong>.</>}
        steps={[
          { do: <>Look through the whole table for its largest number. That’s the diameter.</>, math: r`9` },
          { do: <>Now go row by row. The largest number in a row says how far away the farthest town is.</>, why: <><RowTable cols="town 1 2 3 4" rows="farthest 9 6 5 9" /></> },
          { do: <>The smallest of these is in the row of town 3.</>, math: r`\text{town } 3, \qquad 5` },
        ]}
        check={<>The diameter, 9, is at most twice the 5: from any town you can go over town 3, and that’s at most 5 in and 5 out. So <M>{r`9 \le 10`}</M>. It fits.</>}
      />
    ),
  },
  {
    id: "ap-a5", band: 1,
    statement: <>A graph has many nodes, few edges, and no weights. You need the number of edges between <em>every</em> two nodes. What&rsquo;s the quickest way?</>,
    options: opts(<>one breadth-first search</>, <>a breadth-first search from every node</>, <>Floyd&ndash;Warshall</>, <>one depth-first search</>),
    verify: "B",
    solution: (
      <Solve
        idea={<>Without weights, <strong>breadth-first search</strong> gives all distances from <strong>one</strong> start, in <M>{r`V + E`}</M> steps. For all pairs, repeat it from every node. Then compare with the three loops, which always cost <M>{r`V^3`}</M>.</>}
        choices={[
          <>One search starts at one node and gives the distances from there only. For all pairs you need the distances from every node.</>,
          <>Each search costs <M>{r`V + E`}</M> steps, and there are <M>{r`V`}</M> of them. With few edges, <M>{r`E`}</M> is about as large as <M>{r`V`}</M>, so that’s only about <M>{r`V^2`}</M> in all.</>,
          <>The three loops always run <M>{r`V \cdot V \cdot V`}</M> times, however few edges there are. With few edges, that’s far more than B needs.</>,
          <>Depth-first search runs down one way as far as it can. So it often reaches a node by a detour first, and its depths aren’t shortest distances.</>,
        ]}
        right="B"
        check={<>The table has <M>{r`V^2`}</M> entries, and you have to write each of them once. So nothing can be much quicker than B when there are few edges.</>}
      />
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
      <Solve
        idea={<>Look backwards: which node comes <strong>before</strong> the target? Here there’s only one way into 5 and one into 4. So find the best way to node 3 first and go on from there.</>}
        steps={[
          { do: <>To 3: directly 7, or over 2.</>, math: r`\min(7, \ 4 + 1) = 5` },
          { do: <>To get to 4, first go to 3 and then one more step. From 4 it’s one more step to 5.</>, math: r`5 + 3 = 8, \qquad 8 + 2 = 10` },
          { do: <>From 4 to 3: over 2, with the negative arrow.</>, math: r`-2 + 1 = -1` },
        ]}
        check={<>Is there a loop that makes money? 2, 3, 4, 2 has <M>{r`1 + 3 - 2 = 2`}</M>. That’s positive, so going round never pays, and the distances make sense. A single negative arrow does no harm.</>}
      />
    ),
  },
  {
    id: "ap-b2", band: 2, many: true,
    statement: <>In an undirected graph without weights, 1&ndash;2&ndash;3&ndash;4&ndash;5 is a shortest path from 1 to 5, and 2&ndash;6&ndash;7&ndash;5 is a shortest path from 2 to 5. Which of these edges <em>can&rsquo;t</em> be in the graph?</>,
    options: opts(<>1&ndash;3</>, <>3&ndash;6</>, <>1&ndash;7</>, <>4&ndash;7</>),
    verify: "A, C",
    solution: (
      <Solve
        idea={<>Two facts. Every <strong>piece</strong> of a shortest path is a shortest path itself. And an edge joins two nodes whose distances from the start differ by <strong>at most one</strong>. So write the distances from node 1 beside the nodes.</>}
        steps={[
          { do: <>Along the first path, and for 6 and 7 (which follow 2).</>, why: <><RowTable cols="node 1 2 3 4 5 6 7" rows="distance 0 1 2 3 4 2 3" /></> },
        ]}
        choices={[
          <>Node 1 has the distance 0 and node 3 has 2. With this edge, node 3 would be only one step from node 1. Then the path 1–2–3 wouldn’t be shortest.</>,
          <>Nodes 3 and 6 are both 2 steps from node 1, so the edge joins 2 and 2. That difference is 0, and up to 1 is allowed. The edge may be there.</>,
          <>Node 1 has the distance 0 and node 7 has 3. With this edge you’d reach 5 by 1–7–5 in 2 steps, but we were told that 4 is the shortest.</>,
          <>Nodes 4 and 7 are both 3 steps from node 1, so the edge joins 3 and 3. It makes no way shorter, so it may be there.</>,
        ]}
        right="A, C"
        check={<>Edges between equal distances never shorten anything. That’s a quick test: it’s exactly the rings of a breadth-first search from node 1.</>}
      />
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
      <Solve
        idea={<>The same three loops, but with yes and no in place of distances: at the end, <code>r[i][j]</code> is 1 if there’s a route from <code>i</code> to <code>j</code> with <strong>at least one</strong> arrow. So don’t trace the loops. Draw the arrows and ask who reaches whom.</>}
        steps={[
          { do: <>The arrows: 0 → 1 → 2 → 0 is a ring. Then 2 → 3 and 3 → 4.</>, why: <><RowTable cols="from reaches number" rows="0 0,_1,_2,_3,_4 5 | 1 0,_1,_2,_3,_4 5 | 2 0,_1,_2,_3,_4 5 | 3 4 1 | 4 nobody 0" /><MathBlock tight>{r`5 + 5 + 5 + 1 + 0 = 16`}</MathBlock></> },
          { do: <><code>r[0][0]</code>: can you leave 0 and come back? Yes, round the ring.</>, math: r`1` },
          { do: <><code>r[3][3]</code>: from 3 there’s no way back.</>, math: r`0` },
        ]}
        check={<>Notice that a node reaches <strong>itself</strong> only if it lies on a cycle. That’s how this table finds cycles: look for a 1 on the diagonal.</>}
      />
    ),
  },
  {
    id: "ap-b4", band: 2, many: true,
    statement: <>You want all pairs of distances in a graph with <M>V</M> nodes and <M>E</M> edges. No edge is negative. Which are true?</>,
    options: opts(<>Floyd&ndash;Warshall takes about <M>{r`V^3`}</M> steps, whatever <M>E</M> is</>, <>Dijkstra with a heap from every node takes about <M>{r`V(V + E)\log V`}</M></>, <>if <M>E</M> is about <M>V</M>, repeated Dijkstra is quicker for large <M>V</M></>, <>if nearly every pair is joined, repeated Dijkstra with a heap grows more slowly</>),
    verify: "A, B, C",
    solution: (
      <Solve
        idea={<>Two methods for the same table. The three loops always cost <M>{r`V^3`}</M>. <strong>Dijkstra</strong> from every node costs about <M>{r`V(V + E)\log V`}</M>. So which one wins depends on the number of edges. Put in the two extreme cases.</>}
        choices={[
          <>The method is three loops inside each other, and each goes over all nodes. The number of edges, <M>{r`E`}</M>, doesn’t appear anywhere.</>,
          <>One search with a heap costs <M>{r`(V + E)\log V`}</M>, and there are <M>{r`V`}</M> of them.</>,
          <>With <M>{r`E \approx V`}</M>, Dijkstra from every node costs about <M>{r`V^2 \log V`}</M>. For large <M>{r`V`}</M> that’s far below the <M>{r`V^3`}</M> of the three loops.</>,
          <>With <M>{r`E \approx V^2/2`}</M> it’s about <M>{r`V^3 \log V`}</M>. That’s <strong>above</strong> <M>{r`V^3`}</M>, not below.</>,
        ]}
        right="A, B, C"
        check={<>For <M>{r`V = 1000`}</M> and few edges: about <M>{r`2 \cdot 10^7`}</M> steps against <M>{r`10^9`}</M>. With nearly all pairs joined, the plain three loops win, and they’re also much easier to write.</>}
      />
    ),
  },
  {
    id: "ap-b5", band: 2,
    statement: <>Roads go both ways. The distances are <M>{r`d(1,2) = 3`}</M>, <M>{r`d(1,3) = 5`}</M>, <M>{r`d(1,4) = 9`}</M>, <M>{r`d(2,3) = 2`}</M>, <M>{r`d(2,4) = 6`}</M> and <M>{r`d(3,4) = 4`}</M>. A new road of length 2 is
      built between 1 and 4. What are <M>{r`d(2,4)`}</M> and <M>{r`d(1,3)`}</M> now?</>,
    answer: r`5,\ \ 5`, verify: "5, 5",
    solution: (
      <Solve
        idea={<>A new road can only make things <strong>shorter</strong>. For each pair ask: is the way over the new road shorter than the old distance? Walk to one end of it, cross it, and go on.</>}
        steps={[
          { do: <>From 2 to 4: go to 1, then take the new road.</>, math: r`\min(6, \ 3 + 2) = 5` },
          { do: <>From 1 to 3: take the new road to 4, then go on.</>, math: r`\min(5, \ 2 + 4) = 5` },
        ]}
        check={<>The first gets shorter, the second doesn’t. Test the triangle rule with the new numbers: <M>{r`d(2, 4) = 5`}</M> is at most <M>{r`d(2, 3) + d(3, 4) = 2 + 4 = 6`}</M>. Fine.</>}
      />
    ),
  },
  {
    id: "ap-c1", band: 3,
    statement: <>100 nodes form a ring, and each edge has length 1. What&rsquo;s the largest number in the table of distances? What do the numbers in one row add up to?</>,
    hints: [<span key="1">Every row looks the same, so stand on one node. How far can the farthest one be?</span>, <span key="2">You can go either way round, so there are two nodes at distance 1, two at distance 2, and so on. What about the one straight across?</span>],
    answer: r`50,\ \ 2500`, verify: "50, 2500",
    technique: "when all nodes look alike, one row tells you the whole table",
    solution: (
      <Solve
        idea={<>In a ring you can go either way, and you take the shorter one. So nobody is further than half the ring. All nodes look the same, so every row has the same numbers. List them for one node.</>}
        steps={[
          { do: <>The farthest node lies straight across the ring, half of the 100 steps away.</>, math: r`\frac{100}{2} = 50` },
          { do: <>All others come in pairs, one to the left and one to the right, at the distances 1 to 49.</>, math: r`2(1 + 2 + \cdots + 49) + 50 = 2450 + 50 = 2500` },
        ]}
        check={<>Try a ring of 4: the distances are 1, 1 and 2, together 4, and that’s <M>{r`(4/2)^2`}</M>. Here <M>{r`50^2 = 2500`}</M>. For an even ring it’s always half the ring, squared.</>}
      />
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
      <Solve
        idea={<>After the rounds 1 to 5, the table holds the best ways that use only the nodes 1 to 5 as <strong>stops in between</strong>. The start and the end don’t count as stops. So ask for each pair which stops the good way needs.</>}
        steps={[
          { do: <>From 1 to 6 along the row you stop at 2, 3, 4 and 5. All are allowed.</>, math: r`5` },
          { do: <>From 1 to 10 along the row you’d also stop at 6, 7, 8 and 9. Those aren’t allowed yet. So all it has is the direct arrow.</>, math: r`20` },
        ]}
        check={<>When does the entry for 1 to 10 fall to 9? Only in round 9, when the last missing stop is allowed. So in between, the table isn’t wrong, it answers a smaller question.</>}
      />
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
      <Solve
        idea={<>A table of shortest distances must have zeros on the diagonal, be symmetric (roads go both ways), and obey the <strong>triangle rule</strong>: no detour is shorter than the entry. Here all four are symmetric, so test the detours.</>}
        choices={[
          <>From 1 to 3 the table says 5. Over node 2 it’s <M>{r`3 + 2 = 5`}</M> as well. Equal is fine, because no detour is <strong>shorter</strong> than the entry.</>,
          <>1 to 3 is 7, but over 2 it’s only <M>{r`3 + 2 = 5`}</M>. So 7 can’t be the shortest.</>,
          <>Between two nodes the table says 4. A detour over the third node costs <M>{r`4 + 4 = 8`}</M>, which is longer, so the 4 really is the shortest. A triangle with three edges of length 4 gives exactly this table.</>,
          <>The detours are <M>{r`1 + 2 = 3`}</M>, <M>{r`2 + 2 = 4`}</M> and <M>{r`2 + 1 = 3`}</M>. All longer.</>,
        ]}
        right="A, C, D"
        check={<>Why is passing the test enough? Take the numbers themselves as roads. No detour is shorter, so the three loops change nothing, and the table is the right one for this graph.</>}
      />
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
      <Solve
        idea={<>All connections on the way must work. They’re independent, so <strong>multiply</strong>. You want the largest product. A longer way can never be better than its own beginning, because every factor is at most 1. So the shortest-path methods work here too.</>}
        steps={[
          { do: <>From 1 to 3: directly, or over 2.</>, math: r`0.6, \qquad 0.9 \cdot 0.8 = 0.72` },
          { do: <>From 1 to 4: over 2, or over 2 and 3.</>, math: r`0.9 \cdot 0.5 = 0.45, \qquad 0.72 \cdot 0.5 = 0.36`, why: <>So 0.72 and 0.45.</> },
        ]}
        check={<>Turn it into an ordinary problem: take <M>{r`-\log`}</M> of every number. Products become sums, “largest” becomes “smallest”, and “at most 1” becomes “never negative”.</>}
      />
    ),
  },
];
