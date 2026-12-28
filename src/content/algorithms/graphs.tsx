import { RowTable } from "@/components/dbDraw";
import { Solve } from "@/components/Solve";
import { M, MathBlock } from "@/components/Math";
import { opts } from "@/components/opts";
import type { Problem } from "@/components/Practice";
import { GraphDraw } from "@/components/drawings";

// Practice set for programming-and-algorithms/graphs-and-paths. The drawings are made from the strings
// below, and scripts/alg_cases/graph.py reads the same strings.
const r = String.raw;

const gA2 = `1>2 1>3 2>3 3>4 4>2 5>3 5>4`;
const gB2 = `1-2 1-3 1-4 2-4 3-4`;

export const GRAPH_PROBLEMS: Problem[] = [
  {
    id: "gr-a1", band: 1,
    statement: <>Six nodes have degrees 4, 3, 3, 2, 1 and 1. How many edges does the graph have?</>,
    answer: r`7`, verify: "7",
    solution: (
      <Solve
        idea={<>Every edge has <strong>two ends</strong>. So if you add up all degrees, each edge is counted twice. Half of the sum is the number of edges.</>}
        steps={[
          { do: <>Every edge adds 1 at each of its two ends. So add up the degrees, and halve the sum.</>, math: r`4 + 3 + 3 + 2 + 1 + 1 = 14, \qquad \frac{14}{2} = 7` },
        ]}
        check={<>The sum of the degrees is always even. If somebody gives you degrees that add up to 15, no such graph exists. Here you can draw one: join the 4 to everybody but one of the 1s, and three more edges finish the rest.</>}
      />
    ),
  },
  {
    id: "gr-a2", band: 1,
    statement: (
      <>
        What is the largest in-degree in this graph? And how many nodes can&rsquo;t be reached from node 3 by following arrows?
        <GraphDraw g={gA2} at={{ 1: [0, 0.6], 2: [1.25, 0], 3: [1.25, 1.2], 4: [2.6, 0.4], 5: [2.6, 1.6] }} label="Five nodes. Arrows from 1 to 2, 1 to 3, 2 to 3, 3 to 4, 4 to 2, 5 to 3 and 5 to 4." />
      </>
    ),
    answer: r`3,\ \ 2`, verify: "3, 2",
    solution: (
      <Solve
        idea={<>The <strong>in-degree</strong> is the number of arrowheads at a node. To see what can be reached, follow the arrows from node 3 until nothing new comes.</>}
        steps={[
          { do: <>For each node, count the arrows that point at it.</>, why: <><RowTable cols="node 1 2 3 4 5" rows="from nobody 1,_4 1,_2,_5 3,_5 nobody | number 0 2 3 2 0" /><MathBlock tight>{r`3`}</MathBlock></> },
          { do: <>From 3: to 4, then to 2, then back to 3. So 1 and 5 are out of reach.</>, math: r`2` },
        ]}
        check={<>The in-degrees add up to <M>{r`0 + 2 + 3 + 2 + 0 = 7`}</M>, the number of arrows. And a node without any arrowhead can never be reached. That settles 1 and 5 at once.</>}
      />
    ),
  },
  {
    id: "gr-a3", band: 1, many: true,
    statement: <>Which of these can be the degrees of a graph on five nodes (at most one edge between two nodes, no edge from a node to itself)? The list
      gives the degree of every node.</>,
    options: opts(<>3, 3, 3, 3, 3</>, <>4, 1, 1, 1, 1</>, <>5, 3, 2, 1, 1</>, <>2, 2, 2, 2, 2</>),
    verify: "B, D",
    solution: (
      <Solve
        idea={<>Two quick tests. The degrees must add up to an <strong>even</strong> number. And no degree can be larger than the number of other nodes, here 4. If a list passes both, try to draw it.</>}
        choices={[
          <>The degrees add up to 15. But every edge has two ends, so it adds 2 to the sum, and the sum must be even. No graph has these degrees.</>,
          <>Put one node in the middle and join it to the four others. The middle has the degree 4 and the others 1. That’s a star, so the list is possible.</>,
          <>The sum is 12, but a node can’t have 5 neighbours among 4 others.</>,
          <>Put the five nodes in a ring. Then each has exactly two neighbours, so all degrees are 2.</>,
        ]}
        right="B, D"
        check={<>Passing both tests isn’t a proof yet. For example 4, 4, 4, 1, 1 has the even sum 14, but two nodes would need edges to everybody, also three to the ones with degree 1. So always draw one to be sure.</>}
      />
    ),
  },
  {
    id: "gr-a4", band: 1,
    statement: <>An undirected graph has 10,000 nodes and 25,000 edges. How many entries does its adjacency matrix have? And how many entries are there in all
      its adjacency lists together?</>,
    answer: r`100\,000\,000,\ \ 50\,000`, verify: "100000000, 50000",
    solution: (
      <Solve
        idea={<>Two ways to store a graph. The <strong>matrix</strong> has a cell for every pair of nodes, joined or not. The <strong>lists</strong> hold for each node its neighbours, so each edge stands in two lists.</>}
        steps={[
          { do: <>The matrix has a cell for every pair of nodes, whether they’re joined or not.</>, math: r`10000 \cdot 10000 = 100000000` },
          { do: <>The lists name each edge twice, once at each end.</>, math: r`2 \cdot 25000 = 50000` },
        ]}
        check={<>The matrix also has just 50,000 ones. The other 99,950,000 cells only say “no”. So for a graph with few edges the lists are 2,000 times as short.</>}
      />
    ),
  },
  {
    id: "gr-a5", band: 1, many: true,
    statement: <>A tree has 12 nodes. Which of these are certain?</>,
    options: opts(<>it has 11 edges</>, <>it has exactly two nodes of degree 1</>, <>taking away any edge breaks it into two pieces</>, <>adding any new edge makes exactly one cycle</>),
    verify: "A, C, D",
    solution: (
      <Solve
        idea={<>A <strong>tree</strong> is connected and has no cycle. With <M>{r`n`}</M> nodes that means exactly <M>{r`n - 1`}</M> edges, and exactly <strong>one</strong> path between any two nodes. Derive the rest from that.</>}
        choices={[
          <>Build a tree node by node: the first node needs no edge, and each later one is joined on with exactly one. So 12 nodes have <M>{r`12 - 1 = 11`}</M> edges.</>,
          <>At <strong>least</strong> two. But one centre joined to 11 others has eleven of them.</>,
          <>In a tree there’s only one path between two nodes. If you take an edge away, its two ends have lost their only path, so the tree falls into two pieces.</>,
          <>Its ends now have a second path. Together that’s one cycle.</>,
        ]}
        right="A, C, D"
        check={<>B holds only for a tree that’s one single line. So “at least two” is the true statement, and it’s worth remembering: every tree has at least two leaves.</>}
      />
    ),
  },
  {
    id: "gr-b1", band: 2,
    statement: <>A graph has 20 nodes, 14 edges and no cycles. How many pieces is it in? Then 5 more edges are added, wherever you like. What&rsquo;s the
      smallest number of pieces it can end up in?</>,
    answer: r`6,\ \ 1`, verify: "6, 1",
    solution: (
      <Solve
        idea={<>Start with 20 separate nodes: 20 pieces. If there’s no cycle, every edge joined two <strong>different</strong> pieces, so each took the number down by one. An edge inside a piece would have closed a cycle.</>}
        steps={[
          { do: <>Each of the 14 edges joins two pieces into one. So there’s one piece fewer each time.</>, math: r`20 - 14 = 6` },
          { do: <>5 more edges can join at most five more times.</>, math: r`6 - 5 = 1` },
        ]}
        check={<>That makes 19 edges on 20 nodes, all in one piece: a tree, the cheapest way to connect 20 nodes. With one edge fewer it couldn’t have been done.</>}
      />
    ),
  },
  {
    id: "gr-b2", band: 2,
    statement: (
      <>
        How many walks of exactly 2 steps go from node 1 to node 4? And of exactly 3 steps? A walk may use a node or an edge again.
        <GraphDraw g={gB2} at={{ 1: [0, 0.65], 2: [1.2, 0], 3: [1.2, 1.3], 4: [2.4, 0.65] }} label="Four nodes. 1 is joined to 2, 3 and 4. 4 is also joined to 2 and 3." />
      </>
    ),
    answer: r`2,\ \ 5`, verify: "2, 5",
    solution: (
      <Solve
        idea={<>A walk may use nodes and edges again. Count in steps: for a walk of 3 steps to 4, ask where you are after <strong>2</strong> steps. It has to be a neighbour of 4. So first count the 2-step walks to each neighbour.</>}
        steps={[
          { do: <>2 steps from 1 to 4: the middle node must be joined to both. That’s 2 or 3.</>, math: r`2` },
          { do: <>2 steps from 1 to each neighbour of 4.</>, why: <><RowTable cols="end ways number" rows="1 over_2,_3_or_4 3 | 2 over_4 1 | 3 over_4 1" /></> },
          { do: <>The last step goes from a neighbour of 4 onto 4. So add up the ways to reach these neighbours.</>, math: r`3 + 1 + 1 = 5` },
        ]}
        check={<>List them: 1-2-1-4, 1-3-1-4, 1-4-1-4, 1-4-2-4, 1-4-3-4. It’s the same as multiplying the adjacency matrix by itself: <M>{r`A^2`}</M> and <M>{r`A^3`}</M> count exactly these walks.</>}
      />
    ),
  },
  {
    id: "gr-b3", band: 2, many: true,
    statement: <>You want to colour every node red or blue so that no edge joins two of the same colour. For which of these is it possible?</>,
    options: opts(<>a ring of 6 nodes</>, <>a ring of 7 nodes</>, <>four nodes, every pair joined</>, <>any tree</>),
    verify: "A, D",
    solution: (
      <Solve
        idea={<>Along an edge the colour switches. If you go round a cycle and come back, you must have switched an <strong>even</strong> number of times. So two colours are enough exactly if there’s no cycle of odd length.</>}
        choices={[
          <>Go round the ring: red, blue, red, blue, red, blue. The sixth is blue and stands beside the first, which is red. So it works, because 6 is even.</>,
          <>Go round the ring in turn. The seventh node stands between a blue one and the red first one, so neither colour is left for it. An odd ring never works.</>,
          <>Any three of the four nodes form a triangle, a ring of 3. That’s odd, so two colours aren’t enough.</>,
          <>Two colours fail only if there’s a cycle of odd length, and a tree has no cycles at all. Colour the levels in turn, red, blue, red, and so on. Every edge goes from one level to the next, so its ends differ.</>,
        ]}
        right="A, D"
        check={<>For a tree there’s a simple recipe: colour by the distance from any node, even red, odd blue. Every edge joins two distances that differ by one.</>}
      />
    ),
  },
  {
    id: "gr-b4", band: 2,
    statement: <>Nine people are split into two teams, and nobody has ever played against a teammate. If the teams have 3 and 6 people, what&rsquo;s the largest
      number of pairs that can have played each other? And what&rsquo;s the largest number for any split of the nine?</>,
    answer: r`18,\ \ 20`, verify: "18, 20",
    solution: (
      <Solve
        idea={<>A pair always has one person from each team. So the largest number of pairs is the <strong>product</strong> of the team sizes. A product with a fixed sum is largest when the two parts are as equal as possible.</>}
        steps={[
          { do: <>In teams of 3 and 6, each of the 3 is joined to each of the 6.</>, math: r`3 \cdot 6 = 18` },
          { do: <>The most even split of nine.</>, math: r`4 \cdot 5 = 20` },
        ]}
        check={<>Go through all: <M>{r`1 \cdot 8 = 8`}</M>, <M>{r`2 \cdot 7 = 14`}</M>, <M>{r`3 \cdot 6 = 18`}</M>, <M>{r`4 \cdot 5 = 20`}</M>. Without the rule about teams there would be <M>{r`\binom92 = 36`}</M> pairs.</>}
      />
    ),
  },
  {
    id: "gr-b5", band: 2, many: true,
    statement: <>In a <em>directed</em> graph, the shortest routes from S have these lengths: A is 1 step away, B is 2, C is 3. Which arrows could the graph
      contain?</>,
    options: opts(<M>{r`A \to C`}</M>, <M>{r`C \to A`}</M>, <M>{r`C \to S`}</M>, <M>{r`S \to B`}</M>),
    verify: "B, C",
    solution: (
      <Solve
        idea={<>An arrow <M>{r`u \to v`}</M> gives a way to <M>{r`v`}</M>: go to <M>{r`u`}</M> and take one more step. So <M>{r`v`}</M> can be <strong>at most one step further</strong> than <M>{r`u`}</M>. Check each arrow against that. (S has the distance 0.)</>}
        choices={[
          <>A is 1 step from S. With this arrow you could go on to C, so C would be at most 2 away. But we know that it’s 3. So the arrow can’t be there.</>,
          <>C is 3 steps away, so with this arrow A would be at most 4 away. It’s 1 away, and that’s less. No conflict, so the arrow may be there.</>,
          <>C is 3 steps away, so S would be at most 4 away from itself. It’s 0 away, and that’s less than 4. No conflict, so the arrow may be there.</>,
          <>S is 0 away, so with this arrow B would be 1 away. But we know that it’s 2. So the arrow can’t be there.</>,
        ]}
        right="B, C"
        check={<>Arrows that point <strong>back</strong> towards S promise nothing new, so they may jump as far as they like. Without directions all four would be impossible, because each joins distances that are 2 or 3 apart.</>}
      />
    ),
  },
  {
    id: "gr-c1", band: 3,
    statement: <><M>A</M> is the adjacency matrix of an undirected graph with no edge from a node to itself. The diagonal of <M>{r`A^2`}</M> adds up to 24, and the
      diagonal of <M>{r`A^3`}</M> adds up to 30. How many edges does the graph have, and how many triangles?</>,
    hints: [<span key="1">Don&rsquo;t try to find the matrix. What does one entry on the diagonal of <M>{r`A^2`}</M> count?</span>, <span key="2">Walks that come back to where they started. How many of those does a single edge make? A single triangle?</span>],
    answer: r`12,\ \ 5`, verify: "12, 5",
    technique: "a power of the matrix counts walks, so its diagonal counts round trips",
    solution: (
      <Solve
        idea={<>The diagonal of <M>{r`A^k`}</M> counts walks of <M>{r`k`}</M> steps that come back to their start. With 2 steps that’s out and back along an edge. With 3 steps it’s once round a triangle.</>}
        steps={[
          { do: <>Each edge gives 2 such walks, one from each end.</>, math: r`\frac{24}{2} = 12 \text{ edges}` },
          { do: <>Each triangle gives <M>{r`3 \cdot 2 = 6`}</M>: three places to start, two directions.</>, math: r`\frac{30}{6} = 5 \text{ triangles}` },
        ]}
        check={<>Test with a single triangle: in <M>{r`A^2`}</M> the diagonal is 2, 2, 2, together 6, for 3 edges. In <M>{r`A^3`}</M> it’s 2, 2, 2 as well, together 6, for 1 triangle.</>}
      />
    ),
  },
  {
    id: "gr-c2", band: 3,
    statement: <>Nodes 0 to 99. Each node is joined to the one 6 later and the one 15 later, when they exist. The code counts the pieces. What does it print?</>,
    code: `n = 100
piece = list(range(n))
for i in range(n):
    for j in (i + 6, i + 15):
        if j < n:
            old, new = piece[j], piece[i]
            piece = [new if p == old else p for p in piece]
print(len(set(piece)))`,
    hints: [<span key="1">Don&rsquo;t follow the edges. Look for something about a node&rsquo;s number that no edge can change.</span>, <span key="2">6 and 15 are both multiples of 3. So what do all the nodes in one piece have in common?</span>],
    answer: r`3`, verify: "3",
    technique: "find what no edge can change; then show that everything sharing it really is joined",
    solution: (
      <Solve
        idea={<>The code counts the pieces of a graph with steps of 6 and 15. Look for something that <strong>never changes</strong> along an edge: both steps are multiples of 3. So the remainder after dividing by 3 stays. Then ask whether everything with the same remainder really hangs together.</>}
        steps={[
          { do: <>Three different remainders, so at least 3 pieces.</> },
          { do: <>Can you make a step of 3?</>, math: r`15 - 6 - 6 = 3`, why: <>Yes. Near the right end do the steps down first. So all numbers with the same remainder are in one piece.<MathBlock tight>{r`3`}</MathBlock></> },
        ]}
        check={<>3 is the greatest common divisor of 6 and 15. With steps of 6 and 14 it would be 2: the even and the odd nodes. That’s the general rule, as long as there are enough nodes.</>}
      />
    ),
  },
  {
    id: "gr-c3", band: 3, many: true,
    statement: <>A graph has 10 nodes, with at most one edge between two nodes and none from a node to itself. Every node has degree 5 or more. Which of these must be
      true?</>,
    options: opts(<>it has at least 25 edges</>, <>it contains a triangle</>, <>it&rsquo;s connected</>, <>any two nodes that aren&rsquo;t joined have a neighbour in common</>),
    hints: [<span key="1">You can&rsquo;t draw them all. Take two nodes that aren&rsquo;t joined and count the neighbours they need.</span>, <span key="2">They need 5 each, and only 8 other nodes are left to choose from. For the triangle, try two teams of five.</span>],
    verify: "A, C, D",
    technique: "when two groups need more room than there is, they overlap",
    solution: (
      <Solve
        idea={<>Each node has at least 5 of the 9 others as neighbours. Take two nodes that aren’t joined: their neighbours all lie among the other 8. Two groups of 5 in 8 places must <strong>overlap</strong>.</>}
        choices={[
          <>The degrees add up to at least 50, so at least 25 edges.</>,
          <>Two teams of five, everybody joined to the whole other team. Degree 5 everywhere, and no triangle.</>,
          <>By D, any two nodes are either neighbours or have a common neighbour. So you get from everywhere to everywhere in 1 or 2 steps.</>,
          <>Each of the two has 5 neighbours, and all of them are among the other 8 nodes. But <M>{r`5 + 5 = 10`}</M> is more than 8, so at least two are counted for both.</>,
        ]}
        right="A, C, D"
        check={<>One less and it falls apart: with degree 4, two separate groups of five are allowed, everybody joined within the group. So 5 is exactly the limit for “connected”.</>}
      />
    ),
  },
  {
    id: "gr-c4", band: 3,
    statement: <>In a tree, every node has degree 1 or degree 4. Exactly 8 nodes have degree 4. How many nodes have degree 1?</>,
    hints: [<span key="1">The shape isn&rsquo;t given, so the answer can&rsquo;t depend on it. Count the edges.</span>, <span key="2">Count them twice: once as nodes minus 1, once as half the sum of the degrees.</span>],
    answer: r`18`, verify: "18",
    technique: "count the edges in two ways and set them equal",
    solution: (
      <Solve
        idea={<>Two facts about a tree: it has one edge fewer than nodes, and the degrees add up to twice the edges. Call the number of leaves <M>{r`x`}</M>, and write both down.</>}
        steps={[
          { do: <>Let there be <M>{r`x`}</M> leaves. A tree has one edge fewer than nodes.</>, math: r`8 + x \text{ nodes}, \qquad 7 + x \text{ edges}` },
          { do: <>The degrees add up to twice the number of edges. The 8 inner nodes have degree 4, the leaves 1.</>, math: r`8 \cdot 4 + x \cdot 1 = 2(7 + x)` },
          { do: <>Bring the <M>{r`x`}</M> to one side and the numbers to the other.</>, math: r`32 + x = 14 + 2x \quad\Rightarrow\quad x = 18` },
        ]}
        check={<>Draw one: the eight in a line. The two at the ends need 3 leaves each, the six in between 2 each. <M>{r`2 \cdot 3 + 6 \cdot 2 = 18`}</M>.</>}
      />
    ),
  },
];
