import { RowTable } from "@/components/dbDraw";
import { Solve } from "@/components/Solve";
import { M, MathBlock } from "@/components/Math";
import { opts } from "@/components/opts";
import type { Problem } from "@/components/Practice";
import { GraphDraw } from "@/components/drawings";

// Practice set for programming-and-algorithms/euler-trails. scripts/alg_cases/euler.py searches for the trails
// and cycles instead of trusting the degree rule.
const r = String.raw;

const gA3 = `1-2 2-3 3-4 4-1 1-3 3-5 5-6 6-3`;
const gA5 = `1>2 2>3 3>4 2>4`;

export const EULER_PROBLEMS: Problem[] = [
  {
    id: "eu-a1", band: 1,
    statement: <>A connected graph has six nodes with degrees 4, 3, 2, 5, 2 and 2. How many nodes are odd? What&rsquo;s the smallest number of edges you have to add so that a round trip can use every edge
      exactly once?</>,
    answer: r`2,\ \ 1`, verify: "2, 1",
    solution: (
      <Solve
        idea={<>A round trip that uses every edge once enters and leaves each node equally often. So every node must have an <strong>even</strong> degree. An extra edge between two odd nodes makes both even.</>}
        steps={[
          { do: <>The odd degrees are 3 and 5.</>, math: r`2 \text{ odd nodes}` },
          { do: <>One edge between these two.</>, math: r`1` },
        ]}
        check={<>Without the extra edge there’s still a <strong>trail</strong>: from one odd node to the other. The new edge simply joins its two ends. And the number of odd nodes is always even, because the degrees add up to twice the edges.</>}
      />
    ),
  },
  {
    id: "eu-a2", band: 1, many: true,
    statement: <>Which of these graphs have a round trip that uses every edge exactly once?</>,
    options: opts(<>a ring of 9 nodes</>, <>6 nodes, every pair joined</>, <>7 nodes, every pair joined</>, <>5 nodes in a row</>),
    verify: "A, C",
    solution: (
      <Solve
        idea={<>Only two things matter: the graph is connected, and every degree is <strong>even</strong>. So write down the degrees.</>}
        choices={[
          <>In a ring every node has two neighbours, so every degree is 2. That’s even, and everything hangs together. So the round trip exists: simply go round.</>,
          <>With 6 nodes, each is joined to the 5 others. Degree 5 is odd, so at some point you arrive and can’t leave.</>,
          <>With 7 nodes, each is joined to the 6 others. All degrees are even and everything hangs together, so there’s a round trip.</>,
          <>In a row, the two nodes at the ends have only one neighbour each. Degree 1 is odd: you can arrive there, but then there’s no unused edge to leave by.</>,
        ]}
        right="A, C"
        check={<>With every pair joined, the degree is <M>{r`n - 1`}</M>. So it works for an odd number of nodes and fails for an even one (above 2). The row in D has a trail from end to end, but it doesn’t come back.</>}
      />
    ),
  },
  {
    id: "eu-a3", band: 1,
    statement: (
      <>
        You draw every line exactly once and start at node 1. Where do you end? How many lines are there?
        <GraphDraw g={gA3} at={{ 1: [0, 0], 2: [0.9, 0.7], 4: [0, 1.6], 3: [1.5, 1.6], 5: [2.7, 0.9], 6: [2.7, 2.2] }} label="Six nodes. Edges 1-2, 2-3, 3-4, 4-1, 1-3, 3-5, 5-6 and 6-3." />
      </>
    ),
    answer: r`3,\ \ 8`, verify: "3, 8",
    solution: (
      <Solve
        idea={<>You use every line once and don’t come back. Then the start and the end are the two <strong>odd</strong> nodes. So find the degrees. And the degrees add up to twice the number of lines.</>}
        steps={[
          { do: <>Count the lines at each node.</>, why: <><RowTable cols="node 1 2 3 4 5 6" rows="degree 3 2 5 2 2 2" /></> },
          { do: <>Odd are 1 and 3. You start at 1, so you end at</>, math: r`3` },
          { do: <>Every line has two ends. So add up the numbers of lines at the nodes, and halve.</>, math: r`\frac{3 + 2 + 5 + 2 + 2 + 2}{2} = \frac{16}{2} = 8` },
        ]}
        check={<>One way to draw it: 1, 2, 3, 4, 1, 3, 5, 6, 3. That’s eight lines, and it ends at 3.</>}
      />
    ),
  },
  {
    id: "eu-a4", band: 1, many: true,
    statement: <>These are about round trips that visit every <em>node</em> exactly once. Which are true?</>,
    options: opts(<>every node on such a trip needs degree 2 or more</>, <>a tree with 3 or more nodes never has one</>, <>if all degrees are even, there always is one</>, <>looking at the degrees is always enough to decide</>),
    verify: "A, B",
    solution: (
      <Solve
        idea={<>This is about visiting every <strong>node</strong> once, not every edge. Such a trip goes into each node and out again, by two different edges. Beyond that there’s no simple rule. Look for small counterexamples.</>}
        choices={[
          <>The trip has to come into the node along one edge and leave it along <strong>another</strong>, because no node is visited twice. So every node needs at least two edges.</>,
          <>A round trip that visits every node once is a cycle. A tree has no cycles, so it can’t have one.</>,
          <>That’s the rule for <strong>edges</strong>. Two triangles that share a node have only even degrees, but the shared node would be needed twice.</>,
          <>Even degrees decide the question about every <strong>edge</strong> once. For every <strong>node</strong> once, nobody knows a quick test like that.</>,
        ]}
        right="A, B"
        check={<>A gives you a way to say <strong>no</strong>: one node of degree 1 is enough. It never gives you a yes. That’s the big difference from the question about edges.</>}
      />
    ),
  },
  {
    id: "eu-a5", band: 1,
    statement: (
      <>
        What&rsquo;s the smallest number of arrows you have to add so that a round trip can follow every arrow exactly once?
        <GraphDraw g={gA5} at={{ 1: [0, 0.6], 2: [1.2, 0.6], 3: [2.3, 0], 4: [2.8, 1.3] }} label="Arrows 1 to 2, 2 to 3, 3 to 4 and 2 to 4." />
      </>
    ),
    answer: r`2`, verify: "2",
    solution: (
      <Solve
        idea={<>With arrows the rule is: at every node as many arrows <strong>in</strong> as <strong>out</strong>. So compare the two for each node. Each new arrow repairs one node with too many in and one with too few.</>}
        steps={[
          { do: <>For each node, count the arrows that go out and those that come in.</>, why: <><RowTable cols="node 1 2 3 4" rows="out 1 2 1 0 | in 0 1 1 2" /></> },
          { do: <>Node 1 has one more out, node 2 has one more out, node 4 has two more in. So 4 needs two arrows out: one to 1, one to 2.</>, math: r`2` },
        ]}
        check={<>Try the trip: 1, 2, 3, 4, 2, 4, 1. It uses the four old arrows and the two new ones, six in all, and comes back.</>}
      />
    ),
  },
  {
    id: "eu-b1", band: 2,
    statement: <>A connected drawing has 10 corners with an odd number of lines. How many times must you put the pen down, at the least, to draw every line exactly once? And if you may add one line first, between two odd
      corners?</>,
    answer: r`5,\ \ 4`, verify: "5, 4",
    solution: (
      <Solve
        idea={<>Each time you put the pen down, you draw one stroke, and a stroke has <strong>two ends</strong>. An odd corner can’t be passed through completely, so it must be an end of some stroke. So count pairs of odd corners.</>}
        steps={[
          { do: <>10 odd corners need at least</>, math: r`\frac{10}{2} = 5 \text{ strokes}`, why: <>And that many are enough.</> },
          { do: <>A line between two odd corners makes both even. 8 are left.</>, math: r`\frac{8}{2} = 4` },
        ]}
        check={<>With 2 odd corners it gives one stroke, as it should. With 0 it’s one stroke as well, a round trip.</>}
      />
    ),
  },
  {
    id: "eu-b2", band: 2, many: true,
    statement: <>Two teams of <M>m</M> and <M>n</M> nodes. Everyone is joined to the whole <em>other</em> team and to nobody in their own. For which sizes is there a round trip that uses every edge once?</>,
    options: opts(<>2 and 4</>, <>3 and 3</>, <>4 and 6</>, <>2 and 3</>),
    verify: "A, C",
    solution: (
      <Solve
        idea={<>In this kind of graph everybody is joined to the whole other team. So the degree of a player is the <strong>size of the other team</strong>. For a round trip over all edges every degree must be even.</>}
        choices={[
          <>Each node has as many edges as the other team has members. So the degrees are 4 and 2, all even, and the round trip exists.</>,
          <>Each node is joined to the 3 nodes of the other team, so every degree is 3. That’s odd, so there’s no such round trip.</>,
          <>The degrees are 6 in the team of 4 and 4 in the team of 6. All are even, so the round trip exists.</>,
          <>The two nodes of the first team have the degree 3. That’s odd, so there’s no such round trip.</>,
        ]}
        right="A, C"
        check={<>D has exactly two odd nodes, so there’s a trail but no round trip. B has six odd ones, so not even a trail.</>}
      />
    ),
  },
  {
    id: "eu-b3", band: 2,
    statement: <>You walk along edges and never use one twice. How many edges can you use at most if 9 nodes are all joined to each other? And with 8 nodes?</>,
    answer: r`36,\ \ 25`, verify: "36, 25",
    solution: (
      <Solve
        idea={<>A trail may have at most <strong>two</strong> odd nodes, its ends. If there are more, some edges have to be left out. Each edge that you leave out changes two degrees, so it repairs two nodes.</>}
        steps={[
          { do: <>9 nodes: every degree is 8. All edges can be used.</>, math: r`\binom92 = 36` },
          { do: <>8 nodes: every degree is 7. Eight odd nodes, two are allowed. Six must be repaired.</>, math: r`\frac{6}{2} = 3 \text{ edges left out}`, why: <><MathBlock tight>{r`\binom82 - 3 = 28 - 3 = 25`}</MathBlock></> },
        ]}
        check={<>Leave out three edges that don’t touch each other. Six nodes now have degree 6, and the other two, still with degree 7, are the ends of the trail.</>}
      />
    ),
  },
  {
    id: "eu-b4", band: 2,
    statement: <><code>odd ^= {"{u, v}"}</code> keeps what&rsquo;s in exactly one of the two sets. What two numbers are printed?</>,
    code: `edges = [(1, 2), (2, 3), (3, 1), (3, 4), (4, 5), (5, 3), (5, 6)]
odd = set()
for u, v in edges:
    odd ^= {u, v}
print(len(odd), sum(odd))`,
    answer: r`2,\ \ 11`, verify: "2, 11",
    solution: (
      <Solve
        idea={<><code>{"odd ^= {u, v}"}</code> puts a node into the set if it was out, and takes it out if it was in. So after the loop the set holds the nodes that appeared an <strong>odd number</strong> of times. That’s the odd degrees.</>}
        steps={[
          { do: <>Count how often each node appears.</>, why: <><RowTable cols="node 1 2 3 4 5 6" rows="degree 2 2 4 2 3 1" /></> },
          { do: <>Only 5 and 6 appear an odd number of times. So there are two such nodes, and this is their sum.</>, math: r`2, \qquad 5 + 6 = 11` },
        ]}
        check={<>Follow the set: 1 and 2, then 1 and 3, then empty, then 3 and 4, then 3 and 5, then empty, then 5 and 6. It always has an even number of members, because every edge changes two of them. So this short loop tests whether a drawing can be done in one go.</>}
      />
    ),
  },
  {
    id: "eu-b5", band: 2, many: true,
    statement: <>Teams of 4 and 5 nodes, everyone joined to the whole other team and to nobody in their own. Which are true?</>,
    options: opts(<>there&rsquo;s a path that visits every node once</>, <>there&rsquo;s a round trip that visits every node once</>, <>there&rsquo;s a trail that uses every edge once</>, <>there are 20 edges</>),
    verify: "A, D",
    solution: (
      <Solve
        idea={<>Two different questions about one graph. For visiting every <strong>node</strong>: a path alternates between the teams. For using every <strong>edge</strong>: look at the degrees, which are the sizes of the other team.</>}
        choices={[
          <>Start in the team of 5: 5, 4, 5, 4 and so on takes all nine.</>,
          <>A round trip alternates, so it needs equally many from both teams.</>,
          <>The 4 nodes of the small team have degree 5. Four odd nodes are too many.</>,
          <>Each of the 4 nodes in the first team has an edge to each of the 5 in the second. That makes <M>{r`4 \cdot 5 = 20`}</M> edges.</>,
        ]}
        right="A, D"
        check={<>A is true and C is false for one and the same graph. So the two questions really are different, though they sound alike.</>}
      />
    ),
  },
  {
    id: "eu-c1", band: 3,
    statement: <>Dominoes may be put next to each other when the touching halves match. A full set with 0 to 6 has 28 pieces, doubles included. How many of them can stand in one long line? And of the 21 pieces with 0 to
      5?</>,
    hints: [<span key="1">Let the numbers be nodes. What is a domino then, and what is a line of dominoes?</span>, <span key="2">An edge, and a trail. A double is a loop that can be slipped in anywhere. So look at the degrees when 7 numbers, or 6, are all joined.</span>],
    answer: r`28,\ \ 19`, verify: "28, 19",
    technique: "let the numbers be nodes and the pieces be edges",
    solution: (
      <Solve
        idea={<>Read a domino as an <strong>edge</strong> between two numbers. A line of dominoes is then a trail that uses each piece at most once. The doubles are loops at a number, and they can be slipped in wherever that number comes up.</>}
        steps={[
          { do: <>0 to 6: seven numbers, each joined to the six others. All degrees are even, so all 21 plain pieces fit. With the 7 doubles:</>, math: r`21 + 7 = 28` },
          { do: <>0 to 5: six numbers, each of degree 5. Two odd ones are allowed, four must be repaired: leave out 2 pieces.</>, math: r`(15 - 2) + 6 = 19` },
        ]}
        check={<>A small case by hand, 0 to 2: three numbers of degree 2. The line 0-0, 0-1, 1-1, 1-2, 2-2, 2-0 uses all 6 pieces. The rule says: even degrees, so all of them.</>}
      />
    ),
  },
  {
    id: "eu-c2", band: 3,
    statement: <>A door has a four-digit code, with digits 0 to 9. The lock has no Enter key. It opens as soon as the <em>last four</em> digits typed are right. What&rsquo;s the smallest number of key presses that is sure to
      open it?</>,
    hints: [<span key="1">Typing all codes one by one takes 40,000. But after four digits, every further key completes a new code. What&rsquo;s the best you could hope for?</span>, <span key="2">10,000 codes need at least 10,000 + 3 keys. Can you reach it? Let the last three digits be the node you&rsquo;re at, and each key press an arrow.</span>],
    answer: r`10\,003`, verify: "10003",
    technique: "make each code an edge, then every code once is a circuit",
    solution: (
      <Solve
        idea={<>Every four digits typed one after the other are a try. So you want a sequence in which <strong>every</strong> four-digit code appears, overlapping as much as possible. Think of the last three digits as a place, and of the next digit as an arrow to a new place.</>}
        steps={[
          { do: <>There are 1,000 places. Each has 10 arrows out and 10 in. So there’s a round trip that uses every arrow exactly once.</> },
          { do: <>Each arrow is one code. So after the first three digits, each further digit tests a <strong>new</strong> code.</>, math: r`3 + 10^4 = 10003` },
        ]}
        check={<>A small version: codes of 2 binary digits. 00110 has <M>{r`1 + 2^2 = 5`}</M> digits and contains 00, 01, 11 and 10. Fewer can’t do it: each digit finishes at most one code, and the first ones finish none.</>}
      />
    ),
  },
  {
    id: "eu-c3", band: 3,
    statement: <>A mouse walks on a board from square to square, always to one that shares a side. It wants to come back to its start without visiting any other square twice. What&rsquo;s the largest number of squares it can visit
      on a 5 by 5 board? On a 6 by 6 board?</>,
    hints: [<span key="1">Colour the board like a chessboard. What happens to the colour with every step?</span>, <span key="2">It changes. So a round trip has equally many squares of each colour. How many of each are there?</span>],
    answer: r`24,\ \ 36`, verify: "24, 36",
    technique: "two colours: a round trip has to use equally many of each",
    solution: (
      <Solve
        idea={<>Colour the board like a chessboard. Every step changes the colour. So a round trip visits <strong>equally many</strong> squares of both colours, and its length is even.</>}
        steps={[
          { do: <>5 by 5: 13 of one colour and 12 of the other.</>, math: r`12 + 12 = 24`, why: <>Leave out one corner, and it can be done.</> },
          { do: <>6 by 6: 18 and 18. Nothing stands in the way.</>, math: r`36`, why: <>Go down the first column and come back in snakes through the other five.</> },
        ]}
        check={<>25 is odd, so a trip over all squares was never possible. That’s a proof without trying a single way, just by colouring.</>}
      />
    ),
  },
  {
    id: "eu-c4", band: 3, many: true,
    statement: <>A connected graph has degree 4 at every node. Which of these must be true?</>,
    options: opts(<>there&rsquo;s a round trip that uses every edge once</>, <>it has twice as many edges as nodes</>, <>taking away any one edge leaves it connected</>, <>there&rsquo;s a round trip that visits every node once</>),
    hints: [<span key="1">Three of them follow from one fact about even degrees. Which one is about nodes instead of edges?</span>, <span key="2">For the third: take an edge out of a round trip. Are its two ends still joined?</span>],
    verify: "A, B, C",
    technique: "even degrees give a circuit, and a circuit survives the loss of one edge",
    solution: (
      <Solve
        idea={<>Degree 4 everywhere, and connected. Even degrees give a round trip over all edges. See what else follows from that trip. For visiting every node there’s no rule, so look for an example where it fails.</>}
        choices={[
          <>All degrees are even, and the graph hangs together. Those are exactly the two conditions for a round trip over every edge.</>,
          <>The degrees add up to <M>{r`4n`}</M>, twice the edges. So there are <M>{r`2n`}</M> edges.</>,
          <>Take one edge out of the round trip. The rest is still one long trail, and it visits every node.</>,
          <>Take two clumps that share only one node, with two edges to each side. A round trip would have to pass this node twice.</>,
        ]}
        right="A, B, C"
        check={<>C would be wrong for degree 3: there a single edge can be all that holds two halves together. Even degrees rule out bridges completely.</>}
      />
    ),
  },
];
