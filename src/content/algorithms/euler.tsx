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
      <>
        <p>3 and 5 are odd. One edge between those two nodes makes both even, and then every degree is even.</p>
        <p><strong>Check:</strong> without the extra edge there&rsquo;s still a trail, from one of them to the other. Joining the two ends closes it.</p>
      </>
    ),
  },
  {
    id: "eu-a2", band: 1, many: true,
    statement: <>Which of these graphs have a round trip that uses every edge exactly once?</>,
    options: opts(<>a ring of 9 nodes</>, <>6 nodes, every pair joined</>, <>7 nodes, every pair joined</>, <>5 nodes in a row</>),
    verify: "A, C",
    solution: (
      <>
        <p>Look at the degrees. In a ring they&rsquo;re all 2. With every pair joined, a node has degree <M>{r`n - 1`}</M>: 5 for six nodes and 6 for seven. In a row, the two ends have degree 1.</p>
        <p><strong>Check:</strong> the row has a trail from end to end, but it doesn&rsquo;t come back.</p>
      </>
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
      <>
        <p>The degrees are 3, 2, 5, 2, 2, 2 for nodes 1 to 6. Only 1 and 3 are odd, so they&rsquo;re the two ends.</p>
        <p><strong>Check:</strong> the degrees add to 16, so there are 8 lines. One way: 1, 2, 3, 4, 1, 3, 5, 6, 3.</p>
      </>
    ),
  },
  {
    id: "eu-a4", band: 1, many: true,
    statement: <>These are about round trips that visit every <em>node</em> exactly once. Which are true?</>,
    options: opts(<>every node on such a trip needs degree 2 or more</>, <>a tree with 3 or more nodes never has one</>, <>if all degrees are even, there always is one</>, <>looking at the degrees is always enough to decide</>),
    verify: "A, B",
    solution: (
      <>
        <p>The trip enters and leaves each node by different edges, so A holds. A tree has no cycles at all, so B does. <strong>C</strong> is the rule for <em>edges</em>. Two triangles sharing one node have only
          even degrees, but the shared node would be needed twice. <strong>D:</strong> no quick test is known.</p>
        <p><strong>Check:</strong> A gives you a way to say no. It never gives you a yes.</p>
      </>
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
      <>
        <p>Compare arrows out with arrows in. Node 1 has one more out, node 2 has one more out (two out, one in), node 3 is even, and node 4 has two more in. So 4 needs two arrows out: one to 1 and one to 2.</p>
        <p><strong>Check:</strong> 1, 2, 3, 4, 2, 4, 1 uses all six arrows and comes back.</p>
      </>
    ),
  },
  {
    id: "eu-b1", band: 2,
    statement: <>A connected drawing has 10 corners with an odd number of lines. How many times must you put the pen down, at the least, to draw every line exactly once? And if you may add one line first, between two odd
      corners?</>,
    answer: r`5,\ \ 4`, verify: "5, 4",
    solution: (
      <>
        <p>Every odd corner has to be an end of some stroke, and each stroke has two ends: at least <M>{r`10/2 = 5`}</M>, and that many are enough. The extra line leaves 8 odd corners, so 4 strokes.</p>
        <p><strong>Check:</strong> with 2 odd corners it gives one stroke, as it should.</p>
      </>
    ),
  },
  {
    id: "eu-b2", band: 2, many: true,
    statement: <>Two teams of <M>m</M> and <M>n</M> nodes. Everyone is joined to the whole <em>other</em> team and to nobody in their own. For which sizes is there a round trip that uses every edge once?</>,
    options: opts(<>2 and 4</>, <>3 and 3</>, <>4 and 6</>, <>2 and 3</>),
    verify: "A, C",
    solution: (
      <>
        <p>A node in one team has as many edges as the other team has members. So both numbers have to be even.</p>
        <p><strong>Check:</strong> with 2 and 3, two nodes have degree 3 and three have degree 2. That&rsquo;s a trail but no round trip. With 3 and 3, all six nodes are odd.</p>
      </>
    ),
  },
  {
    id: "eu-b3", band: 2,
    statement: <>You walk along edges and never use one twice. How many edges can you use at most if 9 nodes are all joined to each other? And with 8 nodes?</>,
    answer: r`36,\ \ 25`, verify: "36, 25",
    solution: (
      <>
        <p><strong>9 nodes:</strong> every degree is 8, even, so you can use all <M>{r`\binom92 = 36`}</M>.</p>
        <p><strong>8 nodes:</strong> every degree is 7. A trail allows two odd nodes, so six must be repaired by leaving edges out, and each edge left out repairs two: 3 edges. That leaves{" "}
          <M>{r`\binom82 - 3 = 25`}</M>.</p>
        <p><strong>Check:</strong> leave out three edges that don&rsquo;t touch each other. Six nodes now have degree 6, and the other two are the ends.</p>
      </>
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
      <>
        <p>Each time a node turns up, it goes in if it was out and out if it was in. At the end, the set holds the nodes that turned up an odd number of times: the odd ones. Degrees: 2, 2, 4, 2, 3, 1. So 5 and 6.</p>
        <p><strong>Check:</strong> the set always has an even number of members, because every edge changes two of them.</p>
      </>
    ),
  },
  {
    id: "eu-b5", band: 2, many: true,
    statement: <>Teams of 4 and 5 nodes, everyone joined to the whole other team and to nobody in their own. Which are true?</>,
    options: opts(<>there&rsquo;s a path that visits every node once</>, <>there&rsquo;s a round trip that visits every node once</>, <>there&rsquo;s a trail that uses every edge once</>, <>there are 20 edges</>),
    verify: "A, D",
    solution: (
      <>
        <p>Any path alternates between the teams. Start in the larger one and you get 5, 4, 5, 4, …, nine nodes: <strong>A</strong>. A round trip needs equal teams, so <strong>B</strong> fails. The 4 nodes of the
          smaller team have degree 5, so there are four odd nodes and <strong>C</strong> fails. <strong>D:</strong> <M>{r`4 \times 5 = 20`}</M>.</p>
        <p><strong>Check:</strong> A and C are the two questions this page tells apart, with different answers for one graph.</p>
      </>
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
      <>
        <p><strong>0 to 6:</strong> without the doubles, 7 nodes all joined, each of degree 6. There&rsquo;s a circuit through all 21 edges. Slip each double in where its number appears: all 28.</p>
        <p><strong>0 to 5:</strong> 6 nodes, each of degree 5. A trail allows two odd nodes, so four must be repaired: leave out 2 pieces. That&rsquo;s <M>{r`15 - 2 = 13`}</M>, plus the 6 doubles: 19.</p>
        <p><strong>Check:</strong> small case, 0 to 2: three nodes of degree 2, so all 3 pieces and the 3 doubles make a line of 6.</p>
      </>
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
      <>
        <p>Take the 1000 blocks of three digits as nodes. Typing a digit moves you from <M>abc</M> to <M>bcd</M>, and that arrow stands for the code <M>abcd</M>. Every node has 10 arrows out and 10 in, so there&rsquo;s a circuit
          that uses each arrow exactly once.</p>
        <p>So 3 digits to get to the first node, and then one for each of the <M>{r`10^4`}</M> codes: 10,003.</p>
        <p><strong>Check:</strong> small version, codes of 2 binary digits: 00110 has 5 digits and contains 00, 01, 11 and 10. That&rsquo;s <M>{r`2^2 + 1`}</M>.</p>
      </>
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
      <>
        <p>On 5 by 5 there are 13 squares of one colour and 12 of the other. A round trip alternates, so at most <M>{r`12 + 12 = 24`}</M>, and leaving out one corner works. On 6 by 6 it&rsquo;s 18 and 18, so nothing stands in
          the way. Go down the first column, come back in snakes through the other five, and you&rsquo;ve used all 36.</p>
        <p><strong>Check:</strong> a round trip on any board has an even number of squares. 25 is odd, so it was never possible.</p>
      </>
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
      <>
        <p><strong>A:</strong> all degrees are even and it&rsquo;s connected. <strong>B:</strong> <M>{r`4n/2 = 2n`}</M>. <strong>C:</strong> take an edge out of the circuit in A. The rest of the circuit is still one piece, and it
          visits every node.</p>
        <p><strong>D</strong> can fail. Take two clumps joined only through a single node, with two edges to each side. That node has degree 4, and a round trip would have to pass it twice.</p>
        <MathBlock>{r`\text{edges: decided by degrees} \qquad \text{nodes: not decided by degrees}`}</MathBlock>
        <p><strong>Check:</strong> C would be wrong for degree 3 at every node. There, one edge <em>can</em> be all that holds the two halves together.</p>
      </>
    ),
  },
];
