import { M, MathBlock } from "@/components/Math";
import { opts } from "@/components/opts";
import type { Problem } from "@/components/Practice";
import { GraphDraw } from "@/components/drawings";

// Practice set for programming-and-algorithms/bridges-and-strong-pieces. scripts/alg_cases/strong.py removes
// edges and nodes and counts pieces, and searches both ways for the strong ones.
const r = String.raw;

const gA1 = `1-2 2-3 3-4 4-1 4-5 5-6 6-7 7-5 3-8`;
const gA3 = `1>2 2>4 4>1 2>3 3>5 5>6 6>3 6>7`;
const gB2 = `1>2 2>1 3>4 4>3 2>5 4>5 5>6 6>5 6>7 7>8 8>7`;

export const CONNECTIVITY_PROBLEMS: Problem[] = [
  {
    id: "cn-a1", band: 1,
    statement: (
      <>
        How many bridges does this graph have? How many cut nodes?
        <GraphDraw g={gA1} at={{ 1: [0.9, 0], 2: [0.9, 1.4], 3: [2, 1.4], 4: [2, 0], 5: [3.2, 0], 6: [4.3, 0], 7: [3.75, 1.1], 8: [3, 2] }} label="A square 1 2 3 4, a triangle 5 6 7, the edge 4-5 between them, and a node 8 joined to 3." />
      </>
    ),
    answer: r`2,\ \ 3`, verify: "2, 3",
    solution: (
      <>
        <p>The square and the triangle are cycles. The edges on no cycle are 4&ndash;5 and 3&ndash;8: two bridges. Their ends are 4, 5, 3 and 8, and all but 8 have other edges, so 3, 4 and 5 are cut nodes.</p>
        <p><strong>Check:</strong> node 8 can be removed without breaking anything. It only hangs on.</p>
      </>
    ),
  },
  {
    id: "cn-a2", band: 1, many: true,
    statement: <>Which of these are true?</>,
    options: opts(<>every edge of a tree is a bridge</>, <>a ring has no bridges</>, <>an edge on a cycle can be a bridge</>, <>taking away a bridge gives exactly one more piece than before</>),
    verify: "A, B, D",
    solution: (
      <>
        <p>A tree has no cycles, so nothing has a detour. In a ring everything has one. If an edge is on a cycle, the rest of the cycle joins its two ends, so C is false. A bridge&rsquo;s two sides are each in one piece, so
          you go from one piece to two, never three.</p>
        <p><strong>Check:</strong> a cut <em>node</em> is different. Taking away the centre of a star with six arms leaves six pieces.</p>
      </>
    ),
  },
  {
    id: "cn-a3", band: 1,
    statement: (
      <>
        How many strong pieces does this graph have? How many nodes can be reached from node 3, itself included?
        <GraphDraw g={gA3} at={{ 1: [0, 0], 2: [1.2, 0], 4: [0.6, 1.2], 3: [2.4, 0], 5: [3.6, 0], 6: [3, 1.2], 7: [4.4, 1.2] }} label="Arrows 1 to 2, 2 to 4, 4 to 1, 2 to 3, 3 to 5, 5 to 6, 6 to 3 and 6 to 7." />
      </>
    ),
    answer: r`3,\ \ 4`, verify: "3, 4",
    solution: (
      <>
        <p>1, 2, 4 form a cycle, and so do 3, 5, 6. Node 7 has no way out. Three pieces. From 3 you get to 5, 6 and 7: four nodes with 3 itself.</p>
        <p><strong>Check:</strong> there&rsquo;s an arrow from 2 to 3 and no way back, so the two cycles stay separate.</p>
      </>
    ),
  },
  {
    id: "cn-a4", band: 1, many: true,
    statement: <>Every arrow of a directed graph is turned round. Which are always true?</>,
    options: opts(
      <>if <M>v</M> could be reached from <M>u</M>, then <M>u</M> can now be reached from <M>v</M></>,
      <>the strong pieces are the same as before</>,
      <>breadth-first search from <M>s</M> finds the same nodes as before</>,
      <>if there was a topological order, that order backwards is one for the new graph</>,
    ),
    verify: "A, B, D",
    solution: (
      <>
        <p>Any route can be walked backwards now, which gives A. A round trip stays a round trip, which gives B. In a topological order every arrow pointed forward, so read backwards every new arrow does: D.</p>
        <p><strong>C</strong> fails for the single arrow 1 → 2. From 1 you could reach 2, and now you can&rsquo;t.</p>
        <p><strong>Check:</strong> C would be true for a graph that is one strong piece. There, everybody reaches everybody either way.</p>
      </>
    ),
  },
  {
    id: "cn-a5", band: 1,
    statement: <>What&rsquo;s the smallest number of arrows with which 8 nodes can form one strong piece? And the smallest number of edges with which 8 nodes can be connected, without directions?</>,
    answer: r`8,\ \ 7`, verify: "8, 7",
    solution: (
      <>
        <p>In a strong piece every node needs an arrow out, so at least 8, and a ring of arrows does it. Without directions, a tree is enough: <M>{r`8 - 1 = 7`}</M>.</p>
        <p><strong>Check:</strong> with 7 arrows some node has none going out, and nobody ever leaves it.</p>
      </>
    ),
  },
  {
    id: "cn-b1", band: 2,
    statement: <>What number is printed?</>,
    code: `edges = [(1, 2), (2, 3), (3, 1), (3, 4), (4, 5), (5, 6), (6, 4), (5, 7)]

def pieces(edges):
    name = {v: v for v in range(1, 8)}
    for u, v in edges:
        a, b = name[u], name[v]
        name = {k: (a if x == b else x) for k, x in name.items()}
    return len(set(name.values()))

print(sum(pieces(edges[:i] + edges[i + 1:]) > 1 for i in range(len(edges))))`,
    answer: r`2`, verify: "2",
    solution: (
      <>
        <p>It leaves out one edge at a time and counts how often the graph falls apart. So it counts bridges. The cycles are 1 2 3 and 4 5 6, and the edges on neither are 3&ndash;4 and 5&ndash;7.</p>
        <p><strong>Check:</strong> <code>pieces</code> gives nodes the same name whenever an edge joins them. With all eight edges there&rsquo;s only one name left.</p>
      </>
    ),
  },
  {
    id: "cn-b2", band: 2,
    statement: (
      <>
        How many strong pieces are there? What&rsquo;s the smallest number of arrows that must be added to make everything one strong piece?
        <GraphDraw g={gB2} at={{ 1: [0, 0], 2: [1.2, 0], 3: [0, 1.6], 4: [1.2, 1.6], 5: [2.3, 0.8], 6: [3.4, 0.8], 7: [4.5, 0.2], 8: [4.5, 1.5] }} label="Arrows both ways between 1 and 2, 3 and 4, 5 and 6, 7 and 8. Single arrows 2 to 5, 4 to 5 and 6 to 7." />
      </>
    ),
    answer: r`4,\ \ 2`, verify: "4, 2",
    solution: (
      <>
        <p>The pieces are {"{1, 2}"}, {"{3, 4}"}, {"{5, 6}"} and {"{7, 8}"}. As dots: the first two point to the third, and the third to the fourth.</p>
        <p>Two pieces have nothing coming in, and each needs a new arrow in. One arrow can&rsquo;t serve both. Two are enough: from 8 to 1, and from 8 to 3.</p>
        <p><strong>Check:</strong> in general, count the pieces without a way in and those without a way out. The larger of the two numbers is the answer: 2 and 1 here.</p>
      </>
    ),
  },
  {
    id: "cn-b3", band: 2, many: true,
    statement: <>A directed graph with several nodes is one strong piece. Which must be true?</>,
    options: opts(<>every node has at least one arrow in and one arrow out</>, <>every node lies on some cycle</>, <>there&rsquo;s a round trip that visits every node exactly once</>, <>a search from any node finds all the others</>),
    verify: "A, B, D",
    solution: (
      <>
        <p>D is the definition, and A follows at once. For B, leave a node by some arrow, and there&rsquo;s a way back.</p>
        <p><strong>C</strong> is too much. Take 1 ⇄ 2 ⇄ 3: everybody reaches everybody, but only by passing 2 twice.</p>
        <p><strong>Check:</strong> &ldquo;a round trip that visits everyone, with repeats&rdquo; does exist. The word <em>once</em> is what breaks it.</p>
      </>
    ),
  },
  {
    id: "cn-b4", band: 2,
    statement: <>A connected graph has 10 nodes and at most one edge between any two. What&rsquo;s the largest number of edges it can have if there&rsquo;s a bridge? What&rsquo;s the smallest number if there&rsquo;s none?</>,
    answer: r`37,\ \ 10`, verify: "37, 10",
    solution: (
      <>
        <p><strong>With a bridge:</strong> it splits the nodes into groups of <M>a</M> and <M>{r`10 - a`}</M>, with no other edge between them. Fill both. Lopsided holds the most: <M>{r`\binom92 + 0 + 1 = 37`}</M>.</p>
        <p><strong>Without:</strong> every node needs at least two edges, so at least <M>{r`10 \times 2/2 = 10`}</M>. A ring has exactly that.</p>
        <p><strong>Check:</strong> for equal groups you&rsquo;d get <M>{r`10 + 10 + 1 = 21`}</M>, far fewer.</p>
      </>
    ),
  },
  {
    id: "cn-b5", band: 2,
    statement: <>A depth-first search of an undirected graph visits its nodes in a straight line: 1, 2, 3, 4, 5, 6, 7, 8, each found from the one before. The edges outside the tree are 1&ndash;4, 2&ndash;4 and 6&ndash;8. How many
      bridges are there, and how many cut nodes?</>,
    answer: r`2,\ \ 3`, verify: "2, 3",
    solution: (
      <>
        <p>Each back edge makes a cycle with the tree edges it jumps over. 1&ndash;4 covers everything from 1 to 4. 6&ndash;8 covers 6&ndash;7 and 7&ndash;8. Not covered: 4&ndash;5 and 5&ndash;6. Those are the bridges.</p>
        <p>Their ends are 4, 5 and 6, and each has edges on both sides, so all three are cut nodes.</p>
        <p><strong>Check:</strong> 2&ndash;4 adds nothing. The edges it covers were covered already.</p>
      </>
    ),
  },
  {
    id: "cn-c1", band: 3, many: true,
    statement: <>A town wants to make <em>every</em> street one-way, and still let everybody drive from everywhere to everywhere. For which street maps can it be done?</>,
    options: opts(<>a ring of 8 streets</>, <>a tree</>, <>two rings that share one crossing</>, <>two rings joined by one extra street</>),
    hints: [<span key="1">Don&rsquo;t try directions one by one. Is there a kind of street that can&rsquo;t be made one-way?</span>, <span key="2">A street with no detour. What&rsquo;s the name for that?</span>],
    verify: "A, C",
    technique: "one bridge makes it impossible, and without bridges it always works",
    solution: (
      <>
        <p>If a bridge is made one-way, nobody gets back over it. That rules out every tree, and the extra street in D.</p>
        <p>A ring works: send everyone round. Two rings that share a crossing work too: send everyone round each, and change rings at the crossing.</p>
        <p><strong>Check:</strong> in general it works exactly when the map is connected and has no bridge. Do a depth-first search, point the tree edges down and the back edges up.</p>
      </>
    ),
  },
  {
    id: "cn-c2", band: 3,
    statement: <>The nodes are 1 to 12. In the first graph there&rsquo;s an arrow from every <M>i</M> to the remainder of <M>{r`2i`}</M> on division by 13. In the second, it goes to the remainder of <M>{r`3i`}</M>. How many strong
      pieces does each graph have?</>,
    hints: [<span key="1">Every node has exactly one arrow out, and also exactly one in. What must such a graph look like?</span>, <span key="2">It&rsquo;s made of separate rings. Start at 1 and see how long it takes to come back.</span>],
    answer: r`1,\ \ 4`, verify: "1, 4",
    technique: "one arrow out and one in everywhere means separate rings; each ring is a piece",
    solution: (
      <>
        <p>Doubling: 1, 2, 4, 8, 3, 6, 12, 11, 9, 5, 10, 7, and back to 1. All twelve on one ring: 1 piece.</p>
        <p>Tripling: 1, 3, 9, and back to 1, since <M>{r`27 = 2 \times 13 + 1`}</M>. Three steps bring <em>any</em> node back, because <M>{r`3^3 i`}</M> leaves the same remainder as <M>i</M>. So all rings have 3 nodes:{" "}
          <M>{r`12/3 = 4`}</M> pieces.</p>
        <p><strong>Check:</strong> the rings are 1 3 9, 2 6 5, 4 12 10 and 7 8 11. Every number once.</p>
      </>
    ),
  },
  {
    id: "cn-c3", band: 3,
    statement: <>Nodes 1 to 100 stand in a row, with an arrow from each to the next. There are three more arrows: 40 → 10, 70 → 35 and 95 → 80. How many strong pieces are there? How many nodes does the largest have?</>,
    hints: [<span key="1">Each arrow back closes a cycle. Which nodes are on the first? On the second?</span>, <span key="2">10 to 40, and 35 to 70. They overlap. So can you get from 60 to 12?</span>],
    answer: r`25,\ \ 61`, verify: "25, 61",
    technique: "cycles that share a node melt into one piece",
    solution: (
      <>
        <p>The first cycle covers 10 to 40, the second 35 to 70. They share 35 to 40, so together they&rsquo;re one piece: 10 to 70, which is 61 nodes. The third covers 80 to 95: 16 nodes, separate from the rest.</p>
        <p>Every other node is on no cycle and is a piece by itself: <M>{r`100 - 61 - 16 = 23`}</M>. In all <M>{r`23 + 2 = 25`}</M>.</p>
        <p><strong>Check:</strong> from 60 to 12: go on to 70, jump to 35, on to 40, jump to 10, on to 12.</p>
      </>
    ),
  },
  {
    id: "cn-c4", band: 3, many: true,
    statement: <><M>X</M> and <M>Y</M> are two different strong pieces of a directed graph, and there&rsquo;s an arrow from a node of <M>X</M> to a node of <M>Y</M>. Which must be true?</>,
    options: opts(
      <>there&rsquo;s no route from <M>Y</M> to <M>X</M></>,
      <>every node of <M>Y</M> can be reached from every node of <M>X</M></>,
      <>in a depth-first search of the whole graph, the node of <M>X</M> that finishes last finishes after all of <M>Y</M></>,
      <>turning every arrow round joins <M>X</M> and <M>Y</M> into one piece</>,
    ),
    hints: [<span key="1">What would a route from <M>Y</M> back to <M>X</M> do to the two pieces?</span>, <span key="2">For the third, look at two cases: the search gets into <M>X</M> first, or into <M>Y</M> first.</span>],
    verify: "A, B, C",
    technique: "inside a piece everybody is as good as everybody else, so one arrow speaks for all",
    solution: (
      <>
        <p><strong>A:</strong> a route back would merge them. <strong>B:</strong> walk inside <M>X</M> to the arrow, cross it, and walk on inside <M>Y</M>.</p>
        <p><strong>C:</strong> if the search enters <M>X</M> first, that node finds all of <M>X</M> and <M>Y</M> and finishes last. If it enters <M>Y</M> first, it can&rsquo;t get to <M>X</M>, so <M>Y</M> is finished before{" "}
          <M>X</M> begins.</p>
        <p><strong>D:</strong> reversing keeps all strong pieces as they are. Only the arrow between the two now points the other way.</p>
        <p><strong>Check:</strong> try C on 1 → 2, starting at 2. Node 2 finishes at 2 and node 1 at 4. The arrow&rsquo;s start still finishes later.</p>
      </>
    ),
  },
];
