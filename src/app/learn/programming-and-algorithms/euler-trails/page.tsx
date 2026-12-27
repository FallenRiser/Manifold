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
import { TrailLab } from "@/components/labs/TrailLab";
import { PYTHON_SETUP } from "@/lib/runtimeSetup";
import { EULER_PROBLEMS } from "@/content/algorithms/euler";

export const metadata = {
  title: "Trails that use every edge — Manifold",
  description:
    "Can you draw it without lifting the pen? Count the lines at each corner and you know. Euler trails and circuits, with and without arrows, how many pens you need, and why visiting every node once is a different and much harder question. With a lab, four worked examples and fourteen problems.",
};

const IRIS = "var(--c-code)";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const cell: React.CSSProperties = { textAlign: "left", padding: "9px 18px 9px 0", verticalAlign: "top", lineHeight: 1.6 };
const r = String.raw;

export default function EulerPage() {
  return (
    <article>
      <LessonHeader
        chips={["Graphs", "Beginner"]}
        title={<>Trails that use every edge</>}
        intro={<>Draw an envelope without lifting the pen and without going over a line twice. Some figures can be drawn like that and some can&rsquo;t. You can tell which in ten seconds, by
          counting.</>}
      />

      <div className="lesson">
        <h2>Passing through uses up two</h2>
        <p>
          Follow the pen through a corner. It comes in along one line and leaves along another. So every visit in the middle of the drawing uses <strong>two</strong> lines at that corner. If the lines are all to be used, a corner in
          the middle needs an even number of them. Only the place where you start and the place where you stop can be odd.
        </p>

        <PredictPrompt
          accent={IRIS}
          prompt={<>A square with both diagonals has four corners, with three lines at each. Can you draw it in one go?</>}
          options={["Yes, from any corner", "Yes, but only from the right corner", "No"]}
          nudge="Locked in. Give it a fair try in the lab before you read on."
        />

        <LabFrame
          accent={IRIS}
          tryThis={<>Draw all four figures. For the envelope, try starting at the top, and then at the bottom left. When one won&rsquo;t work, look at the last line under the lab before you give up.</>}
          insight={<>No odd corners: start anywhere, and you end where you began. Two odd corners: you have to start at one and you end at the other. Four or more: it can&rsquo;t be done, however clever you
            are.</>}
        >
          <TrailLab accent={IRIS} />
        </LabFrame>

        <h2>The rule, in both directions</h2>
        <p>
          A <strong>trail</strong> uses no edge twice. An <strong>Euler trail</strong> uses every edge exactly once, and an <strong>Euler circuit</strong> also comes back to its start. For a graph
          whose edges all hang together:
        </p>
        <div style={{ overflowX: "auto", margin: "1.2rem 0" }}>
          <table style={{ borderCollapse: "collapse", fontSize: 14.5, minWidth: 460 }}>
            <thead>
              <tr style={{ borderBottom: "2px solid var(--border-strong)" }}><th style={cell}>Nodes with odd degree</th><th style={cell}>What exists</th></tr>
            </thead>
            <tbody>
              <tr style={{ borderBottom: "1px solid var(--border)" }}><td style={cell}>0</td><td style={cell}>a circuit, starting anywhere</td></tr>
              <tr style={{ borderBottom: "1px solid var(--border)" }}><td style={cell}>2</td><td style={cell}>a trail from one of them to the other, but no circuit</td></tr>
              <tr><td style={cell}><M>{r`2k`}</M></td><td style={cell}>no single trail; you need <M>k</M> of them to cover every edge once</td></tr>
            </tbody>
          </table>
        </div>
        <p>
          It can&rsquo;t be 1 or 3, because the number of odd nodes is always even. With <strong>arrows</strong>, count arrows in and arrows out. A circuit needs them equal at every node. A trail may have one node
          with an extra arrow out, where it starts, and one with an extra arrow in, where it ends.
        </p>
        <p>
          Finding the trail is easy too. Walk until you&rsquo;re stuck. If edges are left over, some node on your way still has unused ones. Make a side trip from there, which must come back to that node, and splice it in.
          The code does it with a stack, in time proportional to the number of edges.
        </p>
        <CodeBlock setup={PYTHON_SETUP} fromScratch={codeTrail} />
        <CodeOutput>{outTrail}</CodeOutput>

        <h2>Every node once is another story</h2>
        <p>
          A <strong>Hamiltonian path</strong> visits every <em>node</em> exactly once, and a <strong>Hamiltonian cycle</strong> also returns to its start. The question sounds just the same. But nobody knows a quick
          test, and in general you have to search. What you can do is rule it out or find it in special cases:
        </p>
        <ul>
          <li>A node of degree 1 rules out a cycle. So does a single node whose removal cuts the graph in two.</li>
          <li>If the nodes split into two teams with edges only between the teams, a cycle has to alternate. So the teams must be equally large. For a path they may differ by one.</li>
          <li>If there are at least 3 nodes and each is joined to at least half of them, a cycle always exists.</li>
          <li>In a complete graph on <M>n</M> nodes every order works, which gives <M>{r`\frac{(n-1)!}{2}`}</M> different cycles.</li>
        </ul>

        <Callout color={IRIS} title="Edges or nodes? Read the word twice">
          <p style={{ marginBottom: 0 }}>
            A postman has to walk every <em>street</em>: Euler, so count degrees. A salesman has to visit every <em>city</em>: Hamilton, so there&rsquo;s no shortcut. The bow tie in the lab has the first and not the second,
            since its middle node would have to be visited twice.
          </p>
        </Callout>

        <h2>Four worked examples</h2>

        <Worked
          n={1}
          verify="2, 5"
          title="Where does it end?"
          technique="find the odd nodes; they're the two ends"
          given={(
            <>
              How many nodes here have odd degree? If you draw every line once and start at node 4, where do you end?
              <GraphDraw g={gW1} at={{ 1: [1, 0], 2: [0, 0.8], 3: [2, 0.8], 4: [0, 2], 5: [2, 2] }} label="An envelope. Edges 1-2, 1-3, 2-3, 2-4, 2-5, 3-4, 3-5 and 4-5." />
            </>
          )}
          read={<>The first part is counting. The second follows from the rule, with no drawing at all.</>}
          plan={<>Write the degree at each node.</>}
          steps={[
            { do: <>Count the edges at every node.</>, math: r`\begin{array}{c|ccccc} \text{node} & 1 & 2 & 3 & 4 & 5 \\ \hline \text{edges} & 2 & 4 & 4 & 3 & 3 \end{array}` },
            { do: <>Two of the numbers are odd: those of node 4 and node 5.</>, why: <><strong>2 odd nodes</strong></> },
            { do: <>At a node in the middle of a trail, you come in and go out again. That uses two edges each time, so its number must be even. An odd node can only be the start or the end.</> },
            { do: <>You start at 4, which is odd. So the end is the other odd one.</>, why: <><strong>5</strong></> },
          ]}
          answer={<>2 odd nodes, and the trail ends at 5.</>}
          check={<>The degrees add to 16, twice the 8 edges. One such trail: 4, 2, 1, 3, 2, 5, 3, 4, 5.</>}
          trap={<>Thinking that any start will do. Start at 1 and you&rsquo;ll always have a line left over.</>}
        />

        <Worked
          n={2}
          verify="1, 2"
          title="Seven bridges"
          technique="each new edge can repair two odd nodes"
          given={<>In a famous old puzzle, four parts of a town are joined by seven bridges. The parts have 5, 3, 3 and 3 bridges. How many bridges must be added so that a walk can use each bridge exactly once? And so that it
            can also end where it began?</>}
          read={<>All four degrees are odd. A walk allows two odd ones, a round walk none.</>}
          plan={<>A new bridge between two odd parts makes both of them even.</>}
          parts={[
            {
              title: <>For a walk</>,
              steps: [
                { do: <>All four parts have an odd number of bridges. A walk allows two odd parts: the start and the end.</> },
                { do: <>A new bridge between two odd parts gives each of them one more, so both become even.</>, math: r`4 - 2 = 2 \text{ odd parts are left}` },
              ],
              so: <>1 bridge</>,
            },
            {
              title: <>For a round walk</>,
              steps: [
                { do: <>If you end where you began, no part may be odd. So the last two have to be made even too, with one more bridge between them.</>, math: r`2 - 2 = 0` },
              ],
              so: <>2 bridges</>,
            },
          ]}
          answer={<>1 for a walk, 2 for a round walk.</>}
          check={<>Fewer won&rsquo;t do, because one bridge changes only two degrees.</>}
          trap={<>Looking for a clever route in the original town. Four odd parts settle it: there is none.</>}
        />

        <Worked
          n={3}
          verify="12, 40"
          title="A town of square blocks"
          technique="sort the nodes by kind: corner, side, middle"
          given={<>The crossings of a town form a 5 by 5 grid, with a street between neighbours. What two numbers are printed? <Snippet>{w3}</Snippet></>}
          read={<><code>deg</code> holds how many of the four neighbours each crossing has. The first number counts the odd ones, the second is half the sum.</>}
          plan={<>There are only three kinds of crossing. Count each kind once.</>}
          steps={[
            { do: <><code>deg</code> counts the neighbours of each crossing. There are only three kinds of crossings.</>, math: r`\begin{array}{l|c|c} & \text{how many} & \text{neighbours} \\ \hline \text{corners} & 4 & 2 \\ \text{on a side, not a corner} & 12 & 3 \\ \text{inside} & 9 & 4 \end{array}` },
            { do: <>The first number counts the odd ones. That’s the crossings on the sides.</>, why: <><strong>12</strong></> },
            { do: <>The second number adds up all neighbours, and halves the sum.</>, math: r`4 \cdot 2 + 12 \cdot 3 + 9 \cdot 4 = 8 + 36 + 36 = 80` },
            { do: <>Every street has two ends, so it was counted twice.</>, math: r`\frac{80}{2} = 40` },
          ]}
          answer={<>12 odd crossings and 40 streets.</>}
          check={<>Streets directly: 5 rows of 4 and 5 columns of 4 make 40. And 12 is even, as it must be.</>}
          trap={<>Expecting one walk to cover the town. With 12 odd crossings it takes 6 walks.</>}
        />

        <Worked
          n={4}
          verify="10, 12"
          title="Edges against nodes in one graph"
          technique="for edges, check the degrees; for nodes, count the orders"
          given={<>Five friends all know each other: five nodes, every pair joined. How many edges does a trail that uses every edge once have? And how many different round trips visit every friend exactly once, if neither the
            starting point nor the direction matters?</>}
          read={<>An Euler question and a Hamilton question about one graph.</>}
          plan={<>First make sure that the trail exists. For the second part, count orders and divide by how often each trip was counted.</>}
          parts={[
            {
              title: <>The edges of the trail</>,
              steps: [
                { do: <>Every friend knows the 4 others. That’s even for all five, so there’s a trail that uses every edge once.</> },
                { do: <>How many edges are there? One for each pair.</>, math: r`\binom52 = 10` },
              ],
              so: <>10</>,
            },
            {
              title: <>The round trips</>,
              steps: [
                { do: <>Fix one friend as the start, since the start doesn’t matter. The other four can come in any order.</>, math: r`4! = 24` },
                { do: <>Each trip is in there twice, once in each direction. So halve it.</>, math: r`\frac{24}{2} = 12` },
              ],
              so: <>12</>,
            },
          ]}
          answer={<>10 edges, 12 round trips.</>}
          check={<>With 4 friends the trips number <M>{r`3!/2 = 3`}</M>, which you can draw. But there&rsquo;s no Euler trail then: every degree is 3.</>}
          trap={<>Answering <M>{r`5! = 120`}</M>. That counts every trip ten times: five starting points, two directions.</>}
        />

        <Proof title="why even degrees are enough" color={IRIS}>
          <p>
            Passing through uses two edges at a time, so even degrees are <em>necessary</em>. Now suppose every degree is even and the edges hang together. Start at any node <M>s</M> and walk along unused edges until you
            can&rsquo;t go on.
          </p>
          <p>
            <strong>You can only get stuck at <M>s</M>.</strong> When you arrive at some other node, you&rsquo;ve used an odd number of its edges: two for each earlier visit, and one for this arrival. Its degree is even, so
            at least one is left.
          </p>
          <p>
            So you&rsquo;ve walked a closed trail. If it isn&rsquo;t everything, some unused edge touches it at a node <M>u</M>, because the edges hang together. Taking the trail away removes an even number of edges at each
            node, so all the remaining degrees are still even. Walk from <M>u</M> along unused edges. By the same argument you come back to <M>u</M>. Splice this loop into the first trail at <M>u</M>. It&rsquo;s longer now,
            and there are only finitely many edges, so this ends with all of them used.
          </p>
          <p>
            <strong>Two odd nodes</strong> <M>a</M> and <M>b</M>: add an extra edge between them. Now every degree is even, so there&rsquo;s a circuit. Take the extra edge out, and what&rsquo;s left is a trail from <M>a</M> to{" "}
            <M>b</M>. With <M>{r`2k`}</M> odd nodes, add <M>k</M> extra edges in pairs and take them out again:
          </p>
          <MathBlock>{r`\text{one circuit, cut in } k \text{ places, falls into } k \text{ trails.}`}</MathBlock>
        </Proof>

        <h2>What the third band is testing</h2>
        <p>
          Dominoes, door codes, a mouse on a board: none of them mentions a graph. Decide what the nodes are and what the edges are, then ask which of the two has to be used exactly once.
        </p>
        <Practice accent={IRIS} problems={EULER_PROBLEMS} />

        <PrevNext
          prev={{ href: "/learn/programming-and-algorithms/graphs-and-paths", label: "Graphs and paths" }}
          next={{ href: "/learn/programming-and-algorithms/breadth-first-search", label: "Breadth-first search" }}
        />
        <p style={{ fontSize: 13.5, color: "var(--muted)" }}>
          The hard question, every node once at the lowest cost, turns up in a warehouse too: <Link href="/learn/warehouse-robot-capstone" style={link}>a robot that has to collect several items</Link>.
        </p>
      </div>
    </article>
  );
}

const gW1 = `1-2 1-3 2-3 2-4 2-5 3-4 3-5 4-5`;

const w3 = `n = 5
deg = [[(r > 0) + (r < n - 1) + (c > 0) + (c < n - 1)
        for c in range(n)] for r in range(n)]
print(sum(d % 2 for row in deg for d in row), sum(map(sum, deg)) // 2)`;

const codeTrail = `def trail(edges):
    left = {}
    for u, v in edges:
        left.setdefault(u, []).append(v)
        left.setdefault(v, []).append(u)
    odd = [v for v in left if len(left[v]) % 2]
    if len(odd) > 2:
        return f"impossible, {len(odd)} odd nodes"
    path, out = [odd[0] if odd else edges[0][0]], []
    while path:
        u = path[-1]
        if left[u]:                      # walk on along an unused edge
            v = left[u].pop(0)
            left[v].remove(u)
            path.append(v)
        else:                            # stuck: this node is next from the end
            out.append(path.pop())
    return out[::-1]

envelope = [(1, 2), (1, 3), (2, 3), (2, 4), (2, 5), (3, 4), (3, 5), (4, 5)]
print("envelope:", trail(envelope))
print("bow tie: ", trail([(1, 2), (2, 3), (3, 1), (3, 4), (4, 5), (5, 3)]))
print("crossed square:", trail([(1, 2), (2, 3), (3, 4), (4, 1), (1, 3), (2, 4)]))`;

const outTrail = `envelope: [4, 2, 1, 3, 2, 5, 3, 4, 5]
bow tie:  [1, 2, 3, 4, 5, 3, 1]
crossed square: impossible, 4 odd nodes`;
