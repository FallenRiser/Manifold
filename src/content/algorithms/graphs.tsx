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
      <>
        <p>Every edge adds one to the degree at each of its two ends, so the degrees add up to twice the number of edges.</p>
        <MathBlock>{r`4 + 3 + 3 + 2 + 1 + 1 = 14, \qquad 14/2 = 7.`}</MathBlock>
        <p><strong>Check:</strong> try drawing one. Join the 4 to everything except one of the 1s, which uses four edges. Three more finish the others.</p>
      </>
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
      <>
        <p>Count arrowheads. Node 3 gets them from 1, 2 and 5, so 3. Nodes 2 and 4 get two each, and nodes 1 and 5 get none.</p>
        <p>From 3 you can go to 4, then to 2, then back to 3. That leaves 1 and 5 out: 2 nodes.</p>
        <p><strong>Check:</strong> the in-degrees are 0, 2, 3, 2, 0, which add to 7, the number of arrows. And a node with no arrowhead can never be reached, which
          settles 1 and 5 at once.</p>
      </>
    ),
  },
  {
    id: "gr-a3", band: 1, many: true,
    statement: <>Which of these can be the degrees of a graph on five nodes (at most one edge between two nodes, no edge from a node to itself)? The list
      gives the degree of every node.</>,
    options: opts(<>3, 3, 3, 3, 3</>, <>4, 1, 1, 1, 1</>, <>5, 3, 2, 1, 1</>, <>2, 2, 2, 2, 2</>),
    verify: "B, D",
    solution: (
      <>
        <p><strong>A</strong> adds up to 15, and degrees always add up to an even number. <strong>B</strong> is one node joined to the other four.{" "}
          <strong>C</strong> is even, but a node has only four others to be joined to. <strong>D</strong> is a ring of five.</p>
        <p><strong>Check:</strong> two quick tests rule out most impossible lists: is the sum even, and is every degree below the number of nodes? Passing both
          isn&rsquo;t proof, so draw one to be sure.</p>
      </>
    ),
  },
  {
    id: "gr-a4", band: 1,
    statement: <>An undirected graph has 10,000 nodes and 25,000 edges. How many entries does its adjacency matrix have? And how many entries are there in all
      its adjacency lists together?</>,
    answer: r`100\,000\,000,\ \ 50\,000`, verify: "100000000, 50000",
    solution: (
      <>
        <p>The matrix has a cell for every pair of names, joined or not: <M>{r`10\,000^2`}</M>. The lists hold each edge twice, once at each end:{" "}
          <M>{r`2 \times 25\,000`}</M>.</p>
        <p><strong>Check:</strong> the matrix holds 50,000 ones as well. The other 99,950,000 cells say &ldquo;no&rdquo;.</p>
      </>
    ),
  },
  {
    id: "gr-a5", band: 1, many: true,
    statement: <>A tree has 12 nodes. Which of these are certain?</>,
    options: opts(<>it has 11 edges</>, <>it has exactly two nodes of degree 1</>, <>taking away any edge breaks it into two pieces</>, <>adding any new edge makes exactly one cycle</>),
    verify: "A, C, D",
    solution: (
      <>
        <p>A tree is connected with no cycle, and on <M>n</M> nodes that means <M>{r`n - 1`}</M> edges. There&rsquo;s exactly one path between any two nodes. So
          cutting an edge separates its ends, and adding one gives its ends a second route, which is one cycle.</p>
        <p>There are always <em>at least</em> two nodes of degree 1, but one centre joined to 11 others has eleven of them.</p>
        <p><strong>Check:</strong> only a tree that&rsquo;s a single line has exactly two.</p>
      </>
    ),
  },
  {
    id: "gr-b1", band: 2,
    statement: <>A graph has 20 nodes, 14 edges and no cycles. How many pieces is it in? Then 5 more edges are added, wherever you like. What&rsquo;s the
      smallest number of pieces it can end up in?</>,
    answer: r`6,\ \ 1`, verify: "6, 1",
    solution: (
      <>
        <p>Start with 20 separate nodes. With no cycles, every edge joined two different pieces, so each took the count down by one: <M>{r`20 - 14 = 6`}</M>.</p>
        <p>Five more edges can join five more times: <M>{r`6 - 5 = 1`}</M>.</p>
        <p><strong>Check:</strong> that makes 19 edges on 20 nodes, connected, which is exactly a tree. One edge fewer couldn&rsquo;t have done it.</p>
      </>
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
      <>
        <p>Two steps: the middle node must be joined to both 1 and 4. That&rsquo;s 2 or 3, so 2 walks.</p>
        <p>Three steps: look at where you are after two, just before stepping onto 4. You must be at a neighbour of 4: at 1, 2 or 3. Two-step walks from 1 back to
          1 number 3 (out and back along each edge), to 2 there&rsquo;s 1 (through 4), and to 3 there&rsquo;s 1. Total <M>{r`3 + 1 + 1 = 5`}</M>.</p>
        <p><strong>Check:</strong> list them: 1-2-1-4, 1-3-1-4, 1-4-1-4, 1-4-2-4, 1-4-3-4.</p>
      </>
    ),
  },
  {
    id: "gr-b3", band: 2, many: true,
    statement: <>You want to colour every node red or blue so that no edge joins two of the same colour. For which of these is it possible?</>,
    options: opts(<>a ring of 6 nodes</>, <>a ring of 7 nodes</>, <>four nodes, every pair joined</>, <>any tree</>),
    verify: "A, D",
    solution: (
      <>
        <p>Going along an edge switches the colour. Come back to where you started and you must have switched an even number of times. So it works exactly when
          there&rsquo;s <strong>no cycle of odd length</strong>. The ring of 7 is one, and four nodes all joined contain triangles. A tree has no cycles at all.</p>
        <p><strong>Check:</strong> for the tree, colour by distance from any node: even red, odd blue. Every edge joins two distances that are next to each
          other.</p>
      </>
    ),
  },
  {
    id: "gr-b4", band: 2,
    statement: <>Nine people are split into two teams, and nobody has ever played against a teammate. If the teams have 3 and 6 people, what&rsquo;s the largest
      number of pairs that can have played each other? And what&rsquo;s the largest number for any split of the nine?</>,
    answer: r`18,\ \ 20`, verify: "18, 20",
    solution: (
      <>
        <p>Every pair takes one person from each team: <M>{r`3 \times 6 = 18`}</M>. The product <M>{r`k(9-k)`}</M> is largest when the teams are as even as they
          can be: <M>{r`4 \times 5 = 20`}</M>.</p>
        <p><strong>Check:</strong> without the team rule there would be <M>{r`\binom92 = 36`}</M> pairs. A two-colourable graph has at most <M>{r`n^2/4`}</M>{" "}
          edges, and <M>{r`81/4`}</M> rounds down to 20.</p>
      </>
    ),
  },
  {
    id: "gr-b5", band: 2, many: true,
    statement: <>In a <em>directed</em> graph, the shortest routes from S have these lengths: A is 1 step away, B is 2, C is 3. Which arrows could the graph
      contain?</>,
    options: opts(<M>{r`A \to C`}</M>, <M>{r`C \to A`}</M>, <M>{r`C \to S`}</M>, <M>{r`S \to B`}</M>),
    verify: "B, C",
    solution: (
      <>
        <p>An arrow <M>{r`u \to v`}</M> means <M>v</M> is at most one step further than <M>u</M>. <M>{r`A \to C`}</M> would put C at 2, and{" "}
          <M>{r`S \to B`}</M> would put B at 1. Both are out.</p>
        <p>Arrows that point back towards S promise nothing new. They can jump as far as they like.</p>
        <p><strong>Check:</strong> without directions all four would be impossible, because each joins distances 2 or 3 apart. The direction is what saves B and C.</p>
      </>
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
      <>
        <p>The diagonal of <M>{r`A^2`}</M> counts round trips of 2 steps: out along an edge and back. Each edge gives two, one from each end:{" "}
          <M>{r`24/2 = 12`}</M> edges.</p>
        <p>Round trips of 3 steps go around a triangle. Each triangle gives <M>{r`3 \times 2 = 6`}</M>: three places to start, two directions. So{" "}
          <M>{r`30/6 = 5`}</M> triangles.</p>
        <p><strong>Check:</strong> a single triangle: <M>{r`A^2`}</M> has 2, 2, 2 on its diagonal (6, for 3 edges) and so does <M>{r`A^3`}</M> (6, for 1
          triangle).</p>
      </>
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
      <>
        <p>Every edge adds or takes away a multiple of 3, so the remainder on dividing by 3 never changes. That gives <strong>at least</strong> 3 pieces.</p>
        <p>There are no more, because you can make a step of 3: <M>{r`+15 - 6 - 6 = +3`}</M>. Near the right-hand end, do the steps down first. So all numbers with the
          same remainder hang together: 3 pieces.</p>
        <p><strong>Check:</strong> the answer is the greatest common divisor of 6 and 15. With steps of 6 and 14 it would be 2, the even and the odd nodes.</p>
      </>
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
      <>
        <p><strong>A:</strong> the degrees add up to at least 50, so at least 25 edges.</p>
        <p><strong>D:</strong> two nodes that aren&rsquo;t joined have at least 5 neighbours each among the other 8. Since <M>{r`5 + 5 > 8`}</M>, they share at least
          two. <strong>C</strong> follows: any two nodes are 1 or 2 steps apart.</p>
        <p><strong>B</strong> isn&rsquo;t certain. Two teams of five, everyone joined to the whole other team: degree 5 everywhere, no triangle.</p>
        <p><strong>Check:</strong> one less and it all falls apart. With degree 4, two separate groups of five are allowed.</p>
      </>
    ),
  },
  {
    id: "gr-c4", band: 3,
    statement: <>In a tree, every node has degree 1 or degree 4. Exactly 8 nodes have degree 4. How many nodes have degree 1?</>,
    hints: [<span key="1">The shape isn&rsquo;t given, so the answer can&rsquo;t depend on it. Count the edges.</span>, <span key="2">Count them twice: once as nodes minus 1, once as half the sum of the degrees.</span>],
    answer: r`18`, verify: "18",
    technique: "count the edges in two ways and set them equal",
    solution: (
      <>
        <p>Let <M>x</M> be the number of nodes of degree 1. There are <M>{r`8 + x`}</M> nodes, so <M>{r`7 + x`}</M> edges. The degrees add up to twice that:</p>
        <MathBlock>{r`4 \times 8 + x = 2(7 + x) \;\Rightarrow\; x = 18.`}</MathBlock>
        <p><strong>Check:</strong> put the eight in a line. The two at the ends each need 3 more, the six in between need 2 more: <M>{r`6 + 12 = 18`}</M>.</p>
      </>
    ),
  },
];
