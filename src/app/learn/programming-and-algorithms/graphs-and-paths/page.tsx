import Link from "next/link";
import { M, MathBlock } from "@/components/Math";
import { LessonHeader, Callout, Proof, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { PredictPrompt } from "@/components/PredictPrompt";
import { Snippet } from "@/components/Snippet";
import { Worked } from "@/components/Worked";
import { Practice } from "@/components/Practice";
import { GraphDraw } from "@/components/drawings";
import { GraphMatrixLab } from "@/components/labs/GraphMatrixLab";
import { PYTHON_SETUP } from "@/lib/runtimeSetup";
import { GRAPH_PROBLEMS } from "@/content/algorithms/graphs";

export const metadata = {
  title: "Graphs and paths — Manifold",
  description:
    "Dots, lines, and one counting fact that settles most questions about them. Degrees, pieces, trees, two-colouring, matrix or lists, walks from matrix powers, and which edges a set of distances rules out. With a lab, four worked examples and fourteen problems.",
};

const IRIS = "var(--c-code)";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const r = String.raw;

export default function GraphsPage() {
  return (
    <article>
      <LessonHeader
        chips={["Graphs", "Beginner"]}
        title={<>Graphs and paths</>}
        intro={<>Seven people leave a meeting. Each says they shook hands with exactly three of the others. Somebody is wrong, and you can tell without knowing who met
          whom.</>}
      />

      <div className="lesson">
        <h2>Dots, lines, and one counting fact</h2>
        <p>
          A <strong>graph</strong> is a set of dots, called <strong>nodes</strong>, and lines between pairs of them, called <strong>edges</strong>. The dots can be
          people, web pages, cities or states of a game. The <strong>degree</strong> of a node is the number of edges at it.
        </p>
        <GraphDraw
          g={gHand}
          at={{ 1: [0, 0], 2: [0, 1.3], 3: [1.2, 0.65], 4: [2.4, 0.65], 5: [3.6, 0.65] }}
          sub={(n) => `degree ${{ 1: 2, 2: 2, 3: 3, 4: 2, 5: 1 }[Number(n)]}`}
          above={["1"]}
          accent={IRIS}
          label="Five nodes. 1, 2 and 3 form a triangle, 3 is joined to 4, and 4 to 5. The degrees are 2, 2, 3, 2 and 1."
        />
        <p>
          Every edge has two ends, so it adds one to the degree in two places. Add up all the degrees and you&rsquo;ve counted each of the <M>m</M> edges twice:
        </p>
        <MathBlock>{r`\text{sum of the degrees} = 2m`}</MathBlock>
        <p>
          In the picture, <M>{r`2 + 2 + 3 + 2 + 1 = 10`}</M>, for 5 edges. Now the handshakes: seven people with three each would make 21, which isn&rsquo;t twice
          anything. The number of nodes with an odd degree is always even.
        </p>
        <p>
          In a <strong>directed</strong> graph the edges are arrows. Each node has an in-degree and an out-degree. Every arrow has one tail and one head, so the
          in-degrees add up to <M>m</M>, and so do the out-degrees.
        </p>

        <h2>How many edges hold it together?</h2>
        <p>
          A <strong>path</strong> goes from node to node along edges without visiting any node twice. A <strong>cycle</strong> comes back to where it started. A
          graph is <strong>connected</strong> if there&rsquo;s a path between every two nodes. If it isn&rsquo;t, it falls into separate pieces, called{" "}
          <strong>components</strong>.
        </p>

        <PredictPrompt
          accent={IRIS}
          prompt={<>Six dots, with at most one line between any two. How many lines can you draw while the graph is <em>still</em> in two pieces?</>}
          options={["5", "9", "10", "14"]}
          nudge="Locked in. Now try to beat it in the lab."
        />

        <LabFrame
          accent={IRIS}
          tryThis={<>Tap two dots to join them, or tap a square of the table. First clear it and connect all six with as few edges as you can. Then see how many
            edges you can add with one dot left out.</>}
          insight={<>Five edges connect six dots, if none of them is wasted on closing a loop. And ten edges can still leave two pieces, when they all crowd into five
            dots. An edge either joins two pieces or closes a loop. It never does both, and the line under the counts keeps the score.</>}
        >
          <GraphMatrixLab accent={IRIS} />
        </LabFrame>

        <p>
          Start from <M>n</M> separate dots and add the edges one at a time. An edge between two different pieces brings the number of pieces down by one. An edge
          inside a piece closes a cycle and changes nothing. That one sentence gives you all of this:
        </p>
        <ul>
          <li><strong>Connected</strong> needs at least <M>{r`n - 1`}</M> edges. Having that many doesn&rsquo;t guarantee it.</li>
          <li><strong>No cycles</strong> allows at most <M>{r`n - 1`}</M> edges, and the number of pieces is exactly <M>{r`n - m`}</M>.</li>
          <li>Both at once is a <strong>tree</strong>: <M>{r`n - 1`}</M> edges, and one path between any two nodes.</li>
          <li>The most edges you can have at all is <M>{r`\binom n2 = \frac{n(n-1)}2`}</M>, the <strong>complete</strong> graph.</li>
          <li>The most you can have and still be disconnected is <M>{r`\binom{n-1}2`}</M>: one node left out, all the others joined.</li>
        </ul>
        <p>
          One more family. A graph is <strong>two-colourable</strong>, or bipartite, if the nodes split into two teams with every edge going across. It works exactly
          when no cycle has odd length. Such a graph has at most <M>{r`n^2/4`}</M> edges, rounded down.
        </p>

        <h2>A table or a set of lists</h2>
        <p>
          A program can store a graph as an <strong>adjacency matrix</strong>, the table in the lab: a 1 where two nodes are joined. Or as <strong>adjacency
          lists</strong>: for each node, the nodes it&rsquo;s joined to. With <M>n</M> nodes and <M>m</M> undirected edges:
        </p>
        <div style={{ overflowX: "auto", margin: "1.2rem 0" }}>
          <table style={{ borderCollapse: "collapse", fontSize: 14.5, minWidth: 420 }}>
            <thead>
              <tr style={{ borderBottom: "2px solid var(--border-strong)" }}><th style={cell}>Question</th><th style={cell}>Matrix</th><th style={cell}>Lists</th></tr>
            </thead>
            <tbody>
              <tr style={row}><td style={cell}>entries stored</td><td style={cell}><M>{r`n^2`}</M></td><td style={cell}><M>{r`n`}</M> lists, <M>{r`2m`}</M> entries</td></tr>
              <tr style={row}><td style={cell}>are <M>u</M> and <M>v</M> joined?</td><td style={cell}>1 look</td><td style={cell}>up to <M>{r`\deg(u)`}</M> looks</td></tr>
              <tr style={row}><td style={cell}>go through <M>u</M>&rsquo;s neighbours</td><td style={cell}><M>n</M></td><td style={cell}><M>{r`\deg(u)`}</M></td></tr>
              <tr><td style={cell}>go through everything</td><td style={cell}><M>{r`\Theta(n^2)`}</M></td><td style={cell}><M>{r`\Theta(n + m)`}</M></td></tr>
            </tbody>
          </table>
        </div>
        <p>
          Real graphs are mostly empty. A million people with a hundred friends each fill <M>{r`10^8`}</M> list entries, and would need <M>{r`10^{12}`}</M> cells
          in a table. So lists are the usual choice.
        </p>

        <h2>Multiply the table and it counts walks</h2>
        <p>
          A <strong>walk</strong> is like a path but may repeat nodes and edges. To go from <M>u</M> to <M>v</M> in two steps you need a middle node <M>w</M> joined
          to both. Now look at one entry of the matrix times itself:
        </p>
        <MathBlock>{r`(A^2)_{uv} = \sum_w A_{uw}A_{wv}`}</MathBlock>
        <p>
          Each term is 1 when <M>w</M> is joined to both and 0 otherwise. So the entry <em>is</em> the number of two-step walks. In the same way,{" "}
          <M>{r`A^k`}</M> counts walks of exactly <M>k</M> steps.
        </p>
        <p>
          The small graph as a matrix <code>A</code>, with a 1 for every edge. The program multiplies it by itself, once for walks of two steps and once more for three.
        </p>
        <CodeBlock setup={PYTHON_SETUP} fromScratch={codeWalks} />
        <CodeOutput>{outWalks}</CodeOutput>
        <p>
          The diagonal of <M>{r`A^2`}</M> holds the degrees, because out-and-back is a walk too. Each triangle gives six round trips of three steps: three places to
          start, two directions.
        </p>

        <h2>Distances say which edges can&rsquo;t be there</h2>
        <p>
          The <strong>distance</strong> between two nodes is the number of edges on a shortest path. Suppose you know every node&rsquo;s distance from S. If{" "}
          <M>u</M> is at distance 2 and is joined to <M>v</M>, you can reach <M>v</M> in 3. So across an undirected edge the distance changes by{" "}
          <strong>at most one</strong>. Two nodes whose distances are 2 or more apart can&rsquo;t be joined. With arrows, only the forward direction is limited: an
          arrow back towards S can jump any number of steps.
        </p>
        <p>
          The same idea works along any shortest path, wherever it starts. <strong>Every piece of a shortest path is itself a shortest path</strong>, or you could swap in
          a better piece and shorten the whole. So if a, b, c, d is a shortest path, then a and c are really 2 apart and a and d really 3, and none of the edges a&ndash;c,
          b&ndash;d or a&ndash;d can exist. Given several shortest paths, take each one in turn and cross out every pair that would be a shortcut.
        </p>

        <Callout color={IRIS} title="A walk isn&rsquo;t a path">
          <p style={{ marginBottom: 0 }}>
            &ldquo;Is there a way from 1 to 4 in exactly 5 steps?&rdquo; can have the answer yes while the longest path between them is 3, since a walk may go back and
            forth along an edge. Matrix powers count walks. If a question says path, repeats aren&rsquo;t allowed, and there&rsquo;s no such shortcut.
          </p>
        </Callout>

        <h2>Four worked examples</h2>

        <Worked
          n={1}
          verify="9"
          title="Counting the nodes"
          technique="add up the degrees and set them equal to twice the edges"
          given={<>A graph has 11 edges. Four of its nodes have degree 3, and all the others have degree 2. How many nodes does it have?</>}
          read={<>The edges are known and the nodes aren&rsquo;t. The degree sum links the two.</>}
          plan={<>Call the number of degree-2 nodes <M>x</M> and write the degree sum in two ways.</>}
          steps={[
            { do: <>Call the number of nodes with degree 2 <M>{r`x`}</M>. Add up all the degrees.</>, math: r`4 \cdot 3 + x \cdot 2 = 12 + 2x` },
            { do: <>Every edge has two ends, so it adds 2 to that sum. With 11 edges the sum is</>, math: r`2 \cdot 11 = 22` },
            { do: <>Put the two equal.</>, math: r`12 + 2x = 22 \;\Rightarrow\; x = 5` },
            { do: <>Add the four nodes with degree 3.</>, math: r`4 + 5 = 9` },
          ]}
          answer={<>9.</>}
          check={<>The average degree is <M>{r`22/9 \approx 2.4`}</M>, between 2 and 3, as it has to be.</>}
          trap={<>Forgetting the factor of 2, which gives <M>{r`12 + 2x = 11`}</M> and a negative number of nodes. A useful alarm.</>}
        />

        <Worked
          n={2}
          verify="36, 37"
          title="Enough edges to be sure"
          technique="build the worst case: put everything into one crowded piece"
          given={<>A graph has 10 nodes and at most one edge between any two. What&rsquo;s the largest number of edges it can have while still being disconnected? So how
            many edges are enough to be sure that it&rsquo;s connected?</>}
          read={<>&ldquo;Enough to be sure&rdquo; means that no arrangement, however unlucky, is disconnected.</>}
          plan={<>Split the nodes into two groups with no edge between them, and fill both groups completely. Choose the sizes that hold the most.</>}
          parts={[
            {
              title: <>The most edges while disconnected</>,
              steps: [
                { do: <>Disconnected means: two groups of nodes with no edge between them. Inside each group you may put in every edge. A group of <M>{r`a`}</M> nodes has <M>{r`\binom a2`}</M> of them.</> },
                { do: <>Try the sizes of the two groups.</>, math: r`\begin{aligned}1 \text{ and } 9:&\quad 0 + 36 = 36\\ 2 \text{ and } 8:&\quad 1 + 28 = 29\\ 5 \text{ and } 5:&\quad 10 + 10 = 20\end{aligned}`, why: <>The more unequal, the more edges. So one node stands alone, and the other nine all know each other.</> },
              ],
              so: <>36</>,
            },
            {
              title: <>Enough to be sure</>,
              steps: [
                { do: <>With 36 edges it can still be disconnected. With one more it can’t.</>, math: r`36 + 1 = 37` },
              ],
              so: <>37</>,
            },
          ]}
          answer={<>36 edges at most while disconnected, so 37 are enough.</>}
          check={<>All 45 possible edges, minus the 9 to the lonely node, is 36.</>}
          trap={<>Answering 9. Nine edges <em>can</em> connect ten nodes, but only if none of them closes a loop.</>}
        />

        <Worked
          n={3}
          verify="10, 6"
          title="What do the loops count?"
          technique="every edge appears twice in the lists, every triangle six times"
          given={<>What two numbers are printed? <Snippet>{w3}</Snippet></>}
          read={<>The first two loops go through every entry in every list. The third looks for a <code>w</code> that&rsquo;s joined to both ends.</>}
          plan={<>Don&rsquo;t trace. Say what each counter counts, then count that on a sketch.</>}
          parts={[
            {
              title: <>What does <code>looks</code> count?</>,
              steps: [
                { do: <>Read the edges off the dictionary: 1–2, 1–3, 2–3, 2–4 and 4–5. That’s 5.</> },
                { do: <>It goes up once for every entry in every list. Each edge stands in two lists, once for each end.</>, math: r`2 \cdot 5 = 10` },
              ],
              so: <>10</>,
            },
            {
              title: <>What does <code>found</code> count?</>,
              steps: [
                { do: <><code>v</code> is a neighbour of <code>u</code>, and <code>w</code> is a neighbour of <code>v</code>. If <code>w</code> is also a neighbour of <code>u</code>, the three are all joined: a triangle.</> },
                { do: <>The graph has one triangle: 1, 2, 3. The loops meet it in every order of its three nodes.</>, math: r`3! = 6` },
              ],
              so: <>6</>,
            },
          ]}
          answer={<>10 and 6.</>}
          check={<>These are the traces of <M>{r`A^2`}</M> and <M>{r`A^3`}</M> for this graph: the round trips of two and of three steps.</>}
          trap={<>Answering 5 and 1. The code never says that a pair or a triangle should be counted only once.</>}
        />

        <Worked
          n={4}
          verify="9, 19"
          title="What the distances rule out"
          technique="group the nodes by distance; only equal or neighbouring groups can be joined"
          given={<>An undirected graph has 8 nodes. From S, two nodes are at distance 1, three at distance 2 and two at distance 3. How many pairs of nodes
            <em> can&rsquo;t</em> be joined by an edge? And what&rsquo;s the largest number of edges the graph can have?</>}
          read={<>Four groups, of sizes 1, 2, 3 and 2. A pair is impossible when its groups are at least two apart.</>}
          plan={<>Count the impossible pairs group by group. Everything else is allowed, so take it away from all the pairs.</>}
          parts={[
            {
              title: <>The pairs that are ruled out</>,
              steps: [
                { do: <>Sort the 8 nodes by their distance from S: 1 node at distance 0 (S itself), 2 at distance 1, 3 at distance 2 and 2 at distance 3.</> },
                { do: <>An edge changes the distance by 1 at most. So two nodes can’t be joined if their distances differ by 2 or 3. Count these pairs.</>, math: r`\begin{aligned}0 \text{ and } 2:&\quad 1 \cdot 3 = 3\\ 0 \text{ and } 3:&\quad 1 \cdot 2 = 2\\ 1 \text{ and } 3:&\quad 2 \cdot 2 = 4\end{aligned}` },
                { do: <>Add them up.</>, math: r`3 + 2 + 4 = 9` },
              ],
              so: <>9 pairs</>,
            },
            {
              title: <>The most edges</>,
              steps: [
                { do: <>There are <M>{r`\binom82 = 28`}</M> pairs altogether. All but these 9 may be joined.</>, math: r`28 - 9 = 19` },
              ],
              so: <>19 edges</>,
            },
          ]}
          answer={<>9 pairs are ruled out, so at most 19 edges.</>}
          check={<>With all 19 in place, every step still moves at most one group further from S, so the distances really are 1, 2 and 3.</>}
          trap={<>Forgetting edges inside a group. Two nodes at the same distance may be joined: that shortens nothing.</>}
        />

        <Proof title="pieces = nodes − edges + loops closed" color={IRIS}>
          <p>
            Take the <M>n</M> nodes with no edges: <M>n</M> pieces. Now add the <M>m</M> edges one at a time, in any order. When you add the edge <M>uv</M>, there are
            two cases.
          </p>
          <p>
            <strong><M>u</M> and <M>v</M> are in different pieces.</strong> Those two become one, so the count drops by exactly 1. No cycle appears: a cycle through
            the new edge would need another route from <M>u</M> to <M>v</M>, and there wasn&rsquo;t one.
          </p>
          <p>
            <strong>They&rsquo;re in the same piece.</strong> The count doesn&rsquo;t change. There was already a path from <M>u</M> to <M>v</M>, and the new edge
            closes it into a cycle.
          </p>
          <p>If <M>c</M> of the edges were of the second kind, then <M>{r`m - c`}</M> were of the first, and</p>
          <MathBlock>{r`\text{pieces} = n - (m - c) = n - m + c.`}</MathBlock>
          <p>
            <strong>Connected</strong> means 1 piece, so <M>{r`m = n - 1 + c \ge n - 1`}</M>. <strong>No cycles</strong> means <M>{r`c = 0`}</M>, so pieces{" "}
            <M>{r`= n - m`}</M>, and since there&rsquo;s at least one piece, <M>{r`m \le n - 1`}</M>.
          </p>
          <p>
            Now take any two of these three: connected, no cycles, <M>{r`m = n - 1`}</M>. Put them in the formula and the third follows. So any two of them are enough to
            know that you have a tree.
          </p>
        </Proof>

        <h2>What the third band is testing</h2>
        <p>
          None of these wants you to draw the graph. Three don&rsquo;t even tell you which graph it is. Look for something you can count in two ways, or something that no
          edge can change, and the shape stops mattering.
        </p>
        <Practice accent={IRIS} problems={GRAPH_PROBLEMS} />

        <PrevNext
          prev={{ href: "/learn/programming-and-algorithms/quicksort", label: "Quicksort" }}
          next={{ href: "/learn/programming-and-algorithms/euler-trails", label: "Trails that use every edge" }}
        />
        <p style={{ fontSize: 13.5, color: "var(--muted)" }}>
          A neural network is a directed graph with no cycles, and that&rsquo;s what makes training possible:{" "}
          <Link href="/learn/backpropagation/the-computational-graph" style={link}>the computational graph</Link>.
        </p>
      </div>
    </article>
  );
}

const cell: React.CSSProperties = { textAlign: "left", padding: "9px 18px 9px 0", verticalAlign: "top", lineHeight: 1.6 };
const row: React.CSSProperties = { borderBottom: "1px solid var(--border)" };

const gHand = `1-2 1-3 2-3 3-4 4-5`;

const w3 = `g = {1: [2, 3], 2: [1, 3, 4], 3: [1, 2], 4: [2, 5], 5: [4]}
looks = found = 0
for u in g:
    for v in g[u]:
        looks += 1
        for w in g[v]:
            if w in g[u]:
                found += 1
print(looks, found)`;

const codeWalks = `edges = [(1, 2), (1, 3), (2, 3), (3, 4), (4, 5)]
n = 5

# row u, column v is 1 if there's an edge. Node 1 is row 0.
A = [[0] * n for row in range(n)]
for u, v in edges:
    A[u - 1][v - 1] = 1
    A[v - 1][u - 1] = 1

def multiply(X, Y):
    result = [[0] * n for row in range(n)]
    for i in range(n):
        for j in range(n):
            for k in range(n):                # k is the node in between
                result[i][j] = result[i][j] + X[i][k] * Y[k][j]
    return result

A2 = multiply(A, A)
A3 = multiply(A2, A)

print("A squared:")
for row in A2:
    print("  ", *row)
print("degrees:", [sum(row) for row in A])
print("walks of 3 steps from 1 to 4:", A3[0][3])

round_trips = A3[0][0] + A3[1][1] + A3[2][2] + A3[3][3] + A3[4][4]
print("triangles:", round_trips // 6)`;

const outWalks = `A squared:
   2 1 1 1 0
   1 2 1 1 0
   1 1 3 0 1
   1 1 0 2 0
   0 0 1 0 1
degrees: [2, 2, 3, 2, 1]
walks of 3 steps from 1 to 4: 1
triangles: 1`;
