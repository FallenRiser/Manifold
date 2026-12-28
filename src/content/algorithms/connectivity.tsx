import { RowTable } from "@/components/dbDraw";
import { Solve } from "@/components/Solve";
import { MathBlock, M } from "@/components/Math";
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
      <Solve
        idea={<>A <strong>bridge</strong> is an edge whose removal breaks the graph apart. An edge is a bridge exactly if it lies on <strong>no cycle</strong>, because a cycle would offer a detour. A <strong>cut node</strong> breaks the graph when it’s removed.</>}
        steps={[
          { do: <>The square 1 2 3 4 and the triangle 5 6 7 are cycles. The edges on no cycle are 4–5 and 3–8.</>, math: r`2 \text{ bridges}` },
          { do: <>The ends of the bridges are 4, 5, 3 and 8. An end is a cut node if it has other edges as well. 8 hasn’t.</>, math: r`3, 4, 5 \quad\Rightarrow\quad 3 \text{ cut nodes}` },
        ]}
        check={<>Remove node 8: nothing breaks, it only hangs on. Remove node 3: then 8 is cut off, while the rest of the square still holds together over 1.</>}
      />
    ),
  },
  {
    id: "cn-a2", band: 1, many: true,
    statement: <>Which of these are true?</>,
    options: opts(<>every edge of a tree is a bridge</>, <>a ring has no bridges</>, <>an edge on a cycle can be a bridge</>, <>taking away a bridge gives exactly one more piece than before</>),
    verify: "A, B, D",
    solution: (
      <Solve
        idea={<>An edge is a bridge exactly if there’s no detour, so if it’s on no cycle. Hold each claim against that.</>}
        choices={[
          <>A tree has no cycles, so between two nodes there’s only one way. Take an edge away, and there’s no detour. So every edge is a bridge.</>,
          <>In a ring every edge has the rest of the ring as a detour.</>,
          <>If the edge lies on a cycle, you can go round the other way when it’s gone. Nothing falls apart, so it can’t be a bridge.</>,
          <>Each side of the bridge stays in one piece. So one piece becomes two, never three.</>,
        ]}
        right="A, B, D"
        check={<>A cut <strong>node</strong> is different from D: take away the centre of a star with six arms, and six pieces are left. Removing a node removes all its edges at once.</>}
      />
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
      <Solve
        idea={<>Two nodes of a directed graph are in the same <strong>strong piece</strong> if you can get from each to the other. So look for cycles: all nodes on a cycle belong together. A node on no cycle is a piece by itself.</>}
        steps={[
          { do: <>1 → 2 → 4 → 1 is a cycle. 3 → 5 → 6 → 3 is another. 7 has no way out.</>, math: r`\{1, 2, 4\}, \quad \{3, 5, 6\}, \quad \{7\} \quad\Rightarrow\quad 3` },
          { do: <>From 3 you reach 5, 6, 7 and 3 itself.</>, math: r`4` },
        ]}
        check={<>There’s an arrow from 2 to 3, but no way back from 3 to 2. That’s why the two cycles don’t become one piece. Everybody in the first can reach the second, not the other way round.</>}
      />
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
      <Solve
        idea={<>Turning all arrows round means: every route can now be walked <strong>backwards</strong>, and only backwards. So ask what happens to routes, round trips and orders.</>}
        choices={[
          <>Take the old route from <M>{r`u`}</M> to <M>{r`v`}</M> and walk it backwards. All its arrows have been turned round, so now it leads from <M>{r`v`}</M> to <M>{r`u`}</M>.</>,
          <>Two nodes are in one piece if there’s a round trip through both. Turn all arrows round, and you walk the same round trip the other way. So the pieces stay.</>,
          <>Take the single arrow 1 → 2. From 1 you could reach 2, and now you can’t.</>,
          <>Every arrow pointed forwards in the order. In the reversed order the reversed arrows point forwards again.</>,
        ]}
        right="A, B, D"
        check={<>C would be true for a graph that’s one single strong piece: there everybody reaches everybody, either way round.</>}
      />
    ),
  },
  {
    id: "cn-a5", band: 1,
    statement: <>What&rsquo;s the smallest number of arrows with which 8 nodes can form one strong piece? And the smallest number of edges with which 8 nodes can be connected, without directions?</>,
    answer: r`8,\ \ 7`, verify: "8, 7",
    solution: (
      <Solve
        idea={<>In a strong piece everybody must be able to <strong>leave</strong> and to <strong>arrive</strong>. So each node needs at least one arrow out. Without directions a tree is enough, and that’s the cheapest way to connect things.</>}
        steps={[
          { do: <>At least one arrow out of each of 8 nodes. A ring does it.</>, math: r`8` },
          { do: <>A tree joins everything with the fewest edges, and that’s one fewer than nodes.</>, math: r`8 - 1 = 7` },
        ]}
        check={<>With only 7 arrows, some node has none going out. Nobody ever leaves it, so it can’t be one strong piece. One-way streets cost one street more than two-way ones.</>}
      />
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
      <Solve
        idea={<><code>pieces</code> gives every node a name. For each edge, the two ends get the <strong>same</strong> name, and so do all that shared the old one. At the end, the number of different names is the number of pieces. The last line leaves out one edge at a time and counts how often the graph falls apart.</>}
        steps={[
          { do: <>So it counts <strong>bridges</strong>: edges on no cycle.</> },
          { do: <>The cycles are 1 2 3 and 4 5 6. The edges on neither:</>, math: r`3\text{–}4, \quad 5\text{–}7`, why: <><MathBlock tight>{r`2`}</MathBlock></> },
        ]}
        check={<>Try one: without (1, 2) the edges (2, 3) and (3, 1) still join all three. Without (5, 7) node 7 keeps its own name, so there are 2 pieces.</>}
      />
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
      <Solve
        idea={<>First find the strong pieces, and shrink each to a single dot. Then look at the dots: who has nothing <strong>coming in</strong>, and who has nothing <strong>going out</strong>? Each of those needs a new arrow.</>}
        steps={[
          { do: <>1 and 2 reach each other, and so do 3 and 4, 5 and 6, 7 and 8.</>, math: r`4` },
          { do: <>As dots: <code>{"{1, 2}"}</code> and <code>{"{3, 4}"}</code> point to <code>{"{5, 6}"}</code>, and that points to <code>{"{7, 8}"}</code>. Nothing comes into the first two. Nothing leaves the last one.</> },
          { do: <>Two dots need an arrow in, so at least 2. And 2 are enough: 8 → 1 and 8 → 3.</>, math: r`2` },
        ]}
        check={<>In general it’s the larger of the two counts: dots without a way in (2) and dots without a way out (1). Follow the new graph: 1, 2, 5, 6, 7, 8, back to 1 or over to 3, 4, 5. Everybody reaches everybody.</>}
      />
    ),
  },
  {
    id: "cn-b3", band: 2, many: true,
    statement: <>A directed graph with several nodes is one strong piece. Which must be true?</>,
    options: opts(<>every node has at least one arrow in and one arrow out</>, <>every node lies on some cycle</>, <>there&rsquo;s a round trip that visits every node exactly once</>, <>a search from any node finds all the others</>),
    verify: "A, B, D",
    solution: (
      <Solve
        idea={<>One strong piece means: from every node there’s a route to every other. See what follows from that. To knock a claim out, look for a very small example.</>}
        choices={[
          <>You must be able to leave each node and to arrive at it.</>,
          <>Leave a node by some arrow. There’s a way back. Together that contains a cycle through it.</>,
          <>Take 1 ⇄ 2 ⇄ 3. Everybody reaches everybody, but only by passing 2 twice.</>,
          <>“One strong piece” means that every node has a route to every other. So wherever you start, a search that follows the arrows reaches all of them.</>,
        ]}
        right="A, B, D"
        check={<>A round trip that visits everybody <strong>with repeats</strong> does exist: just join the routes. It’s the word “once” that breaks C.</>}
      />
    ),
  },
  {
    id: "cn-b4", band: 2,
    statement: <>A connected graph has 10 nodes and at most one edge between any two. What&rsquo;s the largest number of edges it can have if there&rsquo;s a bridge? What&rsquo;s the smallest number if there&rsquo;s none?</>,
    answer: r`37,\ \ 10`, verify: "37, 10",
    solution: (
      <Solve
        idea={<>A bridge splits the graph into two groups with <strong>no other</strong> edge between them. For the most edges, fill both groups completely, and choose the sizes well. For the fewest without a bridge, every node needs at least two edges.</>}
        steps={[
          { do: <>Groups of <M>{r`a`}</M> and <M>{r`10 - a`}</M>. A lopsided split holds the most: 9 and 1.</>, math: r`\binom92 + 0 + 1 = 36 + 1 = 37` },
          { do: <>Without a bridge: degree at least 2 everywhere, so the degrees add up to at least 20.</>, math: r`\frac{10 \cdot 2}{2} = 10`, why: <>A ring has exactly that and no bridge.</> },
        ]}
        check={<>Compare with equal groups: <M>{r`\binom52 + \binom52 + 1 = 21`}</M>, far fewer. Without any condition 10 nodes can have 45 edges, so a single bridge costs at least 8.</>}
      />
    ),
  },
  {
    id: "cn-b5", band: 2,
    statement: <>A depth-first search of an undirected graph visits its nodes in a straight line: 1, 2, 3, 4, 5, 6, 7, 8, each found from the one before. The edges outside the tree are 1&ndash;4, 2&ndash;4 and 6&ndash;8. How many
      bridges are there, and how many cut nodes?</>,
    answer: r`2,\ \ 3`, verify: "2, 3",
    solution: (
      <Solve
        idea={<>The tree is a line from 1 to 8. A <strong>back edge</strong> closes a cycle with all tree edges it jumps over. Those have a detour. A tree edge that no back edge covers is a bridge.</>}
        steps={[
          { do: <>1–4 covers the tree edges from 1 to 4. 2–4 covers nothing new. 6–8 covers 6–7 and 7–8.</>, why: <><RowTable cols="edge 1-2 2-3 3-4 4-5 5-6 6-7 7-8" rows="covered yes yes yes no no yes yes" /><MathBlock tight>{r`2 \text{ bridges}`}</MathBlock></> },
          { do: <>Their ends are 4, 5 and 6. Each has edges on both sides, so all three are cut nodes.</>, math: r`3` },
        ]}
        check={<>Remove 5: then 1 to 4 and 6 to 8 are apart. Remove 7: the edge 6–8 still holds. So 7 isn’t a cut node, although it’s in the middle of the line.</>}
      />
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
      <Solve
        idea={<>If a street is a <strong>bridge</strong> and becomes one-way, nobody gets back over it. So every bridge rules the plan out. And if there’s none, it can always be done. So look for bridges.</>}
        choices={[
          <>Point all eight streets the same way round. Then you can drive from every corner to every other, at worst by going almost the whole way round.</>,
          <>In a tree every street is a bridge, because there are no detours. A one-way bridge lets you over but never back.</>,
          <>Send everyone round each ring, and change rings at the crossing.</>,
          <>The extra street is a bridge: it’s the only link between the two rings. Once it’s one-way, you can cross it in one direction and never come back.</>,
        ]}
        right="A, C"
        check={<>How do you find the directions in general? Do a depth-first search. Point the tree edges downwards and the back edges upwards. Without bridges, that gives one strong piece.</>}
      />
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
      <Solve
        idea={<>Each number points to exactly one other. So you walk along a chain, and because nothing gets lost, it closes to a <strong>ring</strong>. Each ring is a strong piece. Follow the rings.</>}
        steps={[
          { do: <>Doubling, starting from 1.</>, math: r`1, 2, 4, 8, 3, 6, 12, 11, 9, 5, 10, 7, 1`, why: <>All twelve on one ring.<MathBlock tight>{r`1`}</MathBlock></> },
          { do: <>Tripling, starting from 1: 1, 3, 9, and <M>{r`27 = 2 \cdot 13 + 1`}</M> gives 1 again. Three steps bring <strong>any</strong> number back, because <M>{r`27i`}</M> leaves the same remainder as <M>{r`i`}</M>. So all rings have 3 numbers.</>, math: r`\frac{12}{3} = 4` },
        ]}
        check={<>The four rings are 1 3 9, then 2 6 5, then 4 12 10, then 7 8 11. Every number from 1 to 12 appears once.</>}
      />
    ),
  },
  {
    id: "cn-c3", band: 3,
    statement: <>Nodes 1 to 100 stand in a row, with an arrow from each to the next. There are three more arrows: 40 → 10, 70 → 35 and 95 → 80. How many strong pieces are there? How many nodes does the largest have?</>,
    hints: [<span key="1">Each arrow back closes a cycle. Which nodes are on the first? On the second?</span>, <span key="2">10 to 40, and 35 to 70. They overlap. So can you get from 60 to 12?</span>],
    answer: r`25,\ \ 61`, verify: "25, 61",
    technique: "cycles that share a node melt into one piece",
    solution: (
      <Solve
        idea={<>In a row of arrows, a backward arrow from <M>{r`b`}</M> to <M>{r`a`}</M> closes a cycle over <strong>all</strong> nodes from <M>{r`a`}</M> to <M>{r`b`}</M>. If two such stretches <strong>overlap</strong>, they grow together into one piece. All others are pieces by themselves.</>}
        steps={[
          { do: <>40 → 10 covers 10 to 40. 70 → 35 covers 35 to 70. They share 35 to 40, so together</>, math: r`10 \text{ to } 70: \quad 70 - 10 + 1 = 61 \text{ nodes}` },
          { do: <>The arrow 95 → 80 makes everything from 80 to 95 one piece. Count both ends.</>, math: r`95 - 80 + 1 = 16 \text{ nodes}` },
          { do: <>The rest are single nodes.</>, math: r`100 - 61 - 16 = 23` },
          { do: <>Add the single nodes and the two larger pieces.</>, math: r`23 + 2 = 25` },
        ]}
        check={<>Test the overlap: from 60 to 12? Go on to 70, jump to 35, walk to 40, jump to 10, walk to 12. It works. And remember to count both ends: 10 to 70 is 61 nodes, not 60.</>}
      />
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
      <Solve
        idea={<>Inside a strong piece you can get everywhere. The arrow leads from X to Y. If there were also a way back, the two would be <strong>one</strong> piece. Think that through for each claim.</>}
        choices={[
          <>There’s already a way from X to Y. With a route back, everybody in X could reach everybody in Y and the other way round. Then X and Y would be <strong>one</strong> strong piece, but we were told they’re two.</>,
          <>Walk inside X to the arrow, cross it, and walk on inside Y.</>,
          <>If the search enters X first, that node finds all of X and Y and finishes last. If it enters Y first, it can’t get to X, so Y is finished before X begins.</>,
          <>Reversing keeps all strong pieces. Only the arrow between them now points the other way.</>,
        ]}
        right="A, B, C"
        check={<>C is the idea behind the usual method for finding strong pieces: the finish times tell you in which order to look. Try it on the arrow 1 → 2, starting at 2: node 2 finishes at 2, node 1 at 4.</>}
      />
    ),
  },
];
