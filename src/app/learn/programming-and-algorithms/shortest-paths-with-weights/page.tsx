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
import { DijkstraLab } from "@/components/labs/DijkstraLab";
import { PYTHON_SETUP } from "@/lib/runtimeSetup";
import { PATH_PROBLEMS } from "@/content/algorithms/shortestPaths";

export const metadata = {
  title: "Shortest paths with weights — Manifold",
  description:
    "The route with the fewest roads isn't always the quickest. Dijkstra's method as a table on paper, why one negative edge breaks it, the rounds that fix it, and which method to use when. With a lab, four worked examples and fourteen problems.",
};

const IRIS = "var(--c-code)";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const r = String.raw;

export default function ShortestPathsPage() {
  return (
    <article>
      <LessonHeader
        chips={["Graphs", "Core idea"]}
        title={<>Shortest paths with weights</>}
        intro={<>One slow road takes 45 minutes. Two fast ones take 10 each. Breadth-first search counts roads, so it sends you down the slow one. You need
          to count minutes.</>}
      />

      <div className="lesson">
        <h2>Settle the nearest place, and look on from there</h2>
        <p>
          Give each edge a cost. The length of a route is the sum of its costs, and the <strong>distance</strong> to a place is the length of its shortest
          route. <strong>Dijkstra&rsquo;s method</strong> finds the distances from one start to everywhere.
        </p>
        <ol>
          <li>Write 0 at the start and <M>{r`\infty`}</M> everywhere else. These are the best routes found so far.</li>
          <li>Among the places not settled yet, take the one with the smallest number. <strong>Settle</strong> it. That number is final.</li>
          <li>Look at each edge from it to an unsettled place. If going this way beats the number written there, replace it, and note where you came from. This is
            called <strong>relaxing</strong> the edge.</li>
          <li>Repeat from step 2.</li>
        </ol>
        <p>
          Why may you call the smallest number final? Any route to it that you haven&rsquo;t priced yet has to pass through some other unsettled place first. That one is already at
          least as far away, and the rest of the route can only add to it.
        </p>

        <PredictPrompt
          accent={IRIS}
          prompt={<>That last step hides a condition. When could a place that&rsquo;s already settled still turn out to have a shorter route?</>}
          options={["Never", "When the graph has a loop", "When some edge costs less than 0", "When two routes tie"]}
          nudge="Locked in. Run the lab once, then switch one edge."
        />

        <LabFrame
          accent={IRIS}
          tryThis={<>Step through the first graph and predict each new row before it appears. Which number in the table gets improved after it was first written?
            Then make the edge from B to A cost −4 and do it again.</>}
          insight={<>C drops from 12 to 11 and T from 16 to 14, so a first number is only an offer. The number you <em>settle</em> is safe while no edge is
            negative. With −4, A is settled at 4 and the road through B that makes it 2 turns up too late. C and T were built on A, so they come out wrong as
            well.</>}
        >
          <DijkstraLab accent={IRIS} />
        </LabFrame>

        <h2>Reading routes out of the table</h2>
        <p>
          <strong>The route:</strong> start at the goal and follow the notes back. T came from C, C from D, D from B, B from S. So it&rsquo;s S, B, D, C, T.
        </p>
        <p>
          <strong>How many shortest routes</strong> (when every cost is above 0)<strong>:</strong> the start has 1. Every other place adds up the counts of the neighbours that give it its final number, ties
          included. Work in the order you settled them.
        </p>
        <p>
          <strong>Which edges matter:</strong> an edge <M>{r`u \to v`}</M> of cost <M>w</M> lies on some shortest route to <M>v</M> exactly when{" "}
          <M>{r`d(u) + w = d(v)`}</M>. It can never be that <M>{r`d(u) + w < d(v)`}</M>, or <M>{r`d(v)`}</M> wouldn&rsquo;t be the distance.
        </p>

        <CodeBlock setup={PYTHON_SETUP} fromScratch={codePaths} />
        <CodeOutput>{outPaths}</CodeOutput>
        <p>
          The heap hands over the smallest number quickly. Old, worse offers stay in it and are skipped when they come out.
        </p>

        <h2>One negative edge is enough to break it</h2>
        <GraphDraw g={gNeg} at={{ 1: [0, 0], 2: [1.7, 0], 3: [0.85, 0.95] }} unit={92} label="Arrows: 1 to 2 costs 2, 1 to 3 costs 5, 3 to 2 costs minus 4" />
        <p>
          From 1, place 2 is settled at 2. But going through 3 costs <M>{r`5 - 4 = 1`}</M>. The method never looks back, so it never finds out.
        </p>
        <p>
          A tempting repair is to add 4 to every edge, so that nothing is negative. It doesn&rsquo;t work. A route with three edges pays 12 extra and a route with
          one edge pays 4, so you&rsquo;ve changed which one wins. Multiplying every cost by the same positive number is harmless, because it multiplies every
          route by it.
        </p>
        <p>
          What does work is to relax <strong>every</strong> edge, and do that in rounds. After round <M>k</M>, every number is at
          least as good as the best route with <M>k</M> edges or fewer. A shortest route has no reason to visit a place twice, so it has at most{" "}
          <M>{r`V - 1`}</M> edges, and <M>{r`V - 1`}</M> rounds are enough. This is the{" "}
          <strong>Bellman&ndash;Ford</strong> method. If one more round still improves something, there&rsquo;s a loop with a negative total. Then &ldquo;shortest&rdquo;
          has no meaning, since going round again always helps.
        </p>

        <h2>Which one to use</h2>
        <div style={{ overflowX: "auto", margin: "1.2rem 0" }}>
          <table style={{ borderCollapse: "collapse", fontSize: 14.5, minWidth: 440 }}>
            <thead>
              <tr style={{ borderBottom: "2px solid var(--border-strong)" }}><th style={cell}>The graph</th><th style={cell}>Use</th><th style={cell}>Steps</th></tr>
            </thead>
            <tbody>
              <tr style={{ borderBottom: "1px solid var(--border)" }}><td style={cell}>every edge costs the same</td><td style={cell}>breadth-first search</td><td style={cell}><M>{r`V + E`}</M></td></tr>
              <tr style={{ borderBottom: "1px solid var(--border)" }}><td style={cell}>arrows with no loops, any costs</td><td style={cell}>one pass in topological order</td><td style={cell}><M>{r`V + E`}</M></td></tr>
              <tr style={{ borderBottom: "1px solid var(--border)" }}><td style={cell}>no negative edge</td><td style={cell}>Dijkstra</td><td style={cell}><M>{r`V^2`}</M> or <M>{r`(V + E)\log V`}</M></td></tr>
              <tr><td style={cell}>some negative edges</td><td style={cell}>rounds (Bellman&ndash;Ford)</td><td style={cell}><M>{r`V \times E`}</M></td></tr>
            </tbody>
          </table>
        </div>
        <p>
          Dijkstra has two prices. If you scan a plain list for the smallest number, that&rsquo;s <M>V</M> scans of <M>V</M> places: <M>{r`V^2`}</M>. With a heap
          it&rsquo;s <M>{r`(V + E)\log V`}</M>. The heap wins when each place has few edges. When nearly every pair is joined, <M>E</M> is about{" "}
          <M>{r`V^2`}</M> and the plain list is better.
        </p>

        <Callout color={IRIS} title="Reached is not settled">
          <p style={{ marginBottom: 0 }}>
            The first number written at a place is only the best route <em>so far</em>. It&rsquo;s final when the place becomes the smallest of all the unsettled
            ones, not when it&rsquo;s first reached. For the same reason, don&rsquo;t stop when the goal gets a number. Stop when the goal is settled.
          </p>
        </Callout>

        <h2>Four worked examples</h2>

        <Worked
          n={1}
          verify="13, 1, 3, 2, 4, 5, 6"
          title="The table, by hand"
          technique="one row per settled place, and only the unsettled columns can change"
          given={<>What&rsquo;s the distance from 1 to 6, and in which order are the six places settled? Roads go both ways.
            <GraphDraw g={gW1} at={{ 1: [0, 0.75], 2: [1.1, 0], 3: [1.1, 1.5], 4: [2.3, 1.5], 5: [2.3, 0], 6: [3.5, 0.75] }} label="Roads: 1 to 2 costs 7, 1 to 3 costs 2, 3 to 2 costs 3, 3 to 4 costs 8, 2 to 4 costs 1, 2 to 5 costs 6, 4 to 5 costs 3, 4 to 6 costs 9, 5 to 6 costs 4" /></>}
          read={<>The order of settling is the order of the distances. So one table answers both.</>}
          plan={<>One row per step. Settle the smallest unsettled number, then try its roads.</>}
          steps={[
            { do: <>Start with 0 at place 1. In every step, settle the place with the smallest number, and see whether its roads make an offer that’s better than the one you have.</> },
            { do: <><strong>Settle 1 (0).</strong> Offers: 2 for 7, and 3 for 2.</> },
            { do: <><strong>Settle 3 (2).</strong> Its roads cost 3 to place 2 and 8 to place 4. Place 2 now costs <M>{r`2 + 3 = 5`}</M>, better than 7. Place 4 costs <M>{r`2 + 8 = 10`}</M>.</> },
            { do: <><strong>Settle 2 (5).</strong> Place 4 now costs <M>{r`5 + 1 = 6`}</M>, better than 10. Place 5 costs <M>{r`5 + 6 = 11`}</M>.</> },
            { do: <><strong>Settle 4 (6).</strong> Place 5 now costs <M>{r`6 + 3 = 9`}</M>, better than 11. Place 6 costs <M>{r`6 + 9 = 15`}</M>.</> },
            { do: <><strong>Settle 5 (9).</strong> Place 6 now costs <M>{r`9 + 4 = 13`}</M>, better than 15.</> },
            { do: <><strong>Settle 6 (13).</strong> Done.</> },
            { do: <>The same as a table. Each row shows the best offers after that step.</>, math: r`\begin{array}{c|cccccc} \text{settled} & 1 & 2 & 3 & 4 & 5 & 6 \\ \hline 1 & 0 & 7 & 2 & & & \\ 3 & & 5 & 2 & 10 & & \\ 2 & & 5 & & 6 & 11 & \\ 4 & & & & 6 & 9 & 15 \\ 5 & & & & & 9 & 13 \\ 6 & & & & & & 13 \end{array}` },
          ]}
          answer={<>13, settling 1, 3, 2, 4, 5, 6.</>}
          check={<>Follow the notes back from 6: it came from 5, 4, 2, 3, 1. The costs are <M>{r`2 + 3 + 1 + 3 + 4 = 13`}</M>. The route visits every place, which is
            about as far from &ldquo;fewest roads&rdquo; as you can get.</>}
          trap={<>Settling 2 at 7 right after 1, because it was written first. Always take the smallest number, and 3 has it.</>}
        />

        <Worked
          n={2}
          verify="4, 3"
          title="The repair that doesn’t work"
          technique="a constant per edge punishes routes with many edges"
          given={<>Someone adds 2 to every cost to get rid of the −2, runs Dijkstra from 1 to 5, and takes the route it finds. What does that route cost at the{" "}
            <em>original</em> prices? What does the true shortest route cost?
            <GraphDraw g={gW2} at={{ 1: [0, 0.8], 2: [1, 0], 3: [2.2, 0], 5: [3.2, 0.8], 4: [1.6, 1.6] }} label="Arrows: 1 to 2 costs 4, 2 to 3 costs minus 2, 3 to 5 costs 1, 1 to 4 costs 3, 4 to 5 costs 2, 1 to 5 costs 4" /></>}
          read={<>Two rankings of the same three routes: with the extra 2 per edge, and without it.</>}
          plan={<>There are only three routes from 1 to 5. Price each one both ways.</>}
          steps={[
            { do: <>There are only three routes from 1 to 5. Work out what each costs at the original prices.</>, math: r`\begin{aligned}1 \to 5:&\quad 4\\ 1 \to 4 \to 5:&\quad 3 + 2 = 5\\ 1 \to 2 \to 3 \to 5:&\quad 4 - 2 + 1 = 3\end{aligned}`, why: <>The true shortest route costs 3.</> },
            { do: <>Now add 2 to every arrow. A route with more arrows gets the 2 more often.</>, math: r`\begin{aligned}1 \to 5:&\quad 4 + 2 = 6\\ 1 \to 4 \to 5:&\quad 5 + 4 = 9\\ 1 \to 2 \to 3 \to 5:&\quad 3 + 6 = 9\end{aligned}` },
            { do: <>With these prices, Dijkstra takes the direct arrow, for 6. At the original price that route costs 4.</> },
          ]}
          answer={<>It costs 4. The true shortest is 3.</>}
          check={<>There are no loops here, so one pass in topological order 1, 2, 3, 4, 5 is safe with the negative cost: <M>{r`d(2) = 4`}</M>,{" "}
            <M>{r`d(3) = 2`}</M>, <M>{r`d(4) = 3`}</M>, <M>{r`d(5) = \min(4,\ 2 + 1,\ 3 + 2) = 3`}</M>.</>}
          trap={<>Answering 6. That&rsquo;s the route&rsquo;s price in the changed graph, which nobody pays.</>}
        />

        <Worked
          n={3}
          verify="9, 9, 6"
          title="Rounds, in code"
          technique="good news travels at least one edge per round, and further if the edges are in a lucky order"
          given={<>What three numbers are printed? <Snippet>{w3}</Snippet></>}
          read={<>Each round relaxes the four edges in the order of the list, and prints the best route to 4 found so far.</>}
          plan={<>Follow all three numbers <code>d[2]</code>, <code>d[3]</code> and <code>d[4]</code>. A change late in a round isn&rsquo;t seen by the edges before it.</>}
          steps={[
            { do: <>Keep the three numbers <code>d[2]</code>, <code>d[3]</code> and <code>d[4]</code>. All start at infinity. In every round the edges come in this order: 3→4, 2→3, 1→2, 1→4.</> },
            { do: <><strong>Round 1.</strong> 3→4 and 2→3 start from places that haven’t been reached yet, so they do nothing. Then 1→2 gives <code>d[2] = 3</code>, and 1→4 gives <code>d[4] = 9</code>.</>, why: <>It prints 9.</> },
            { do: <><strong>Round 2.</strong> 3→4 still does nothing, since 3 hasn’t been reached. 2→3 gives <code>d[3] = 3 + 2 = 5</code>. The others change nothing.</>, why: <>It prints 9. The 5 came too late for the edge 3→4, which had its turn already.</> },
            { do: <><strong>Round 3.</strong> Now 3→4 offers <M>{r`5 + 1 = 6`}</M>, and that’s less than 9.</>, why: <>It prints 6.</> },
          ]}
          answer={<>9, 9, 6.</>}
          check={<>The best route 1, 2, 3, 4 has three edges, and here each one needs its own round. That&rsquo;s the worst case,{" "}
            <M>{r`V - 1 = 3`}</M>. Reverse the list and it&rsquo;s found in round 1.</>}
          trap={<>Stopping because <code>d[4]</code> didn&rsquo;t change in round 2. You may stop early only when <em>nothing</em> changed, and{" "}
            <code>d[3]</code> did.</>}
        />

        <Worked
          n={4}
          verify="12, 5"
          title="A ticket for one free road"
          technique="measure from both ends, then try every edge as the special one"
          given={<>What&rsquo;s the shortest distance from 1 to 6? And what&rsquo;s the least you can pay if you have a ticket that makes any one road free? Roads go
            both ways.
            <GraphDraw g={gW4} at={{ 1: [0, 0.8], 2: [1.1, 0], 3: [1.1, 1.6], 4: [2.2, 0.8], 5: [2.8, 1.7], 6: [3.5, 0.8] }} label="Roads: 1 to 2 costs 4, 1 to 3 costs 3, 2 to 4 costs 5, 3 to 4 costs 4, 3 to 5 costs 20, 4 to 6 costs 5, 5 to 6 costs 2" /></>}
          read={<>The ticket can change which route is best. So the shortest route with its dearest road removed may not be the answer.</>}
          plan={<>If the free road joins <M>u</M> and <M>v</M>, you pay the distance from 1 to <M>u</M> plus the distance from <M>v</M> to 6. Two tables give all
            of those.</>}
          parts={[
            {
              title: <>Without the ticket</>,
              steps: [
                { do: <>There are two sensible ways to 4, and one good way on to 6.</>, math: r`\begin{aligned}1 \to 2 \to 4:&\quad 4 + 5 = 9\\ 1 \to 3 \to 4:&\quad 3 + 4 = 7\end{aligned}` },
                { do: <>Take the cheaper one, and go on from 4 to 6 for 5.</>, math: r`7 + 5 = 12` },
              ],
              so: <>12</>,
            },
            {
              title: <>With the ticket</>,
              steps: [
                { do: <>Suppose the free road joins the places <M>{r`u`}</M> and <M>{r`v`}</M>. You pay the way from 1 to <M>{r`u`}</M>, nothing for the road, and then the way from <M>{r`v`}</M> to 6.</> },
                { do: <>So find the distance of every place from 1, and from 6.</>, math: r`\begin{array}{c|cccccc} \text{place} & 1 & 2 & 3 & 4 & 5 & 6 \\ \hline \text{from } 1 & 0 & 4 & 3 & 7 & 14 & 12 \\ \text{from } 6 & 12 & 10 & 9 & 5 & 2 & 0 \end{array}` },
                { do: <>Now go through the roads. For each, add the upper number at one end and the lower number at the other.</>, math: r`\begin{aligned}\text{free } 1\text{–}2:&\quad 0 + 10 = 10\\ \text{free } 1\text{–}3:&\quad 0 + 9 = 9\\ \text{free } 2\text{–}4:&\quad 4 + 5 = 9\\ \text{free } 3\text{–}4:&\quad 3 + 5 = 8\\ \text{free } 4\text{–}6:&\quad 7 + 0 = 7\\ \text{free } 3\text{–}5:&\quad 3 + 2 = 5\\ \text{free } 5\text{–}6:&\quad 14 + 0 = 14\end{aligned}`, why: <>The best is the dear road from 3 to 5. Without a ticket nobody would take it.</> },
              ],
              so: <>5</>,
            },
          ]}
          answer={<>12 without the ticket, 5 with it.</>}
          check={<>Walk it: 1 to 3 costs 3, 3 to 5 is free instead of 20, 5 to 6 costs 2. That&rsquo;s 5.</>}
          trap={<>Taking the shortest route 1, 3, 4, 6 and making its dearest road free: <M>{r`12 - 5 = 7`}</M>. The ticket is worth most on a road you&rsquo;d normally
            avoid.</>}
        />

        <Proof title="why a settled number is final" color={IRIS}>
          <p>
            Claim: when <M>u</M> is settled, <M>{r`d(u)`}</M> is its true distance, provided no edge is negative. Suppose that held for every place settled so
            far, and <M>u</M> is next.
          </p>
          <p>
            Take any route <M>R</M> from the start to <M>u</M>. It begins inside the settled group and ends outside it, so there&rsquo;s a first edge that leaves, from{" "}
            <M>x</M> (settled) to <M>y</M> (not settled). When <M>x</M> was settled that edge was relaxed, so
          </p>
          <MathBlock>{r`d(y) \;\le\; d(x) + w(x, y) \;\le\; \text{length of } R \text{ up to } y.`}</MathBlock>
          <p>
            The second step uses that <M>{r`d(x)`}</M> is a true distance. Now, <M>u</M> was chosen because its number is the smallest, so{" "}
            <M>{r`d(u) \le d(y)`}</M>. And the rest of <M>R</M>, from <M>y</M> to <M>u</M>, costs at least 0. Put together:
          </p>
          <MathBlock>{r`d(u) \;\le\; d(y) \;\le\; \text{length of } R.`}</MathBlock>
          <p>
            No route beats <M>{r`d(u)`}</M>. And <M>{r`d(u)`}</M> is the length of a real route, so it&rsquo;s the distance.
          </p>
          <p>
            &ldquo;The rest costs at least 0&rdquo; is the only place where the sign of the edges matters. It&rsquo;s exactly what a negative edge takes away.
          </p>
        </Proof>

        <h2>What the third band is testing</h2>
        <p>
          Each of these can be done by listing routes, and there are always more than you&rsquo;d like. Ask what the distances from the two ends already tell you,
          or change what &ldquo;length&rdquo; means and keep the method, or walk the problem backwards.
        </p>
        <Practice accent={IRIS} problems={PATH_PROBLEMS} />

        <PrevNext
          prev={{ href: "/learn/programming-and-algorithms/topological-order", label: "Topological order" }}
          next={{ href: "/learn/programming-and-algorithms/all-pairs-shortest-paths", label: "All pairs at once" }}
        />
        <p style={{ fontSize: 13.5, color: "var(--muted)" }}>
          Relaxing everything in rounds comes back in reinforcement learning. <Link href="/learn/planning/value-iteration" style={link}>Value iteration</Link> does it to
          the value of every state until nothing changes, and it&rsquo;s the same Bellman.
        </p>
      </div>
    </article>
  );
}

const cell: React.CSSProperties = { textAlign: "left", padding: "9px 18px 9px 0", verticalAlign: "top", lineHeight: 1.6 };

const gNeg = `1>2:2 1>3:5 3>2:-4`;
const gW1 = `1-2:7 1-3:2 3-2:3 3-4:8 2-4:1 2-5:6 4-5:3 4-6:9 5-6:4`;
const gW2 = `1>2:4 2>3:-2 3>5:1 1>4:3 4>5:2 1>5:4`;
const gW4 = `1-2:4 1-3:3 2-4:5 3-4:4 3-5:20 4-6:5 5-6:2`;

const w3 = `edges = [(3, 4, 1), (2, 3, 2), (1, 2, 3), (1, 4, 9)]
far = float("inf")
d = {1: 0, 2: far, 3: far, 4: far}

for _ in range(3):
    for u, v, w in edges:
        d[v] = min(d[v], d[u] + w)
    print(d[4])`;

const codePaths = `from heapq import heappush, heappop

def dijkstra(roads, start):
    heap, dist, came = [(0, start, None)], {}, {}
    while heap:
        d, u, before = heappop(heap)       # the smallest offer
        if u in dist:
            continue                       # an old offer for a settled place
        dist[u], came[u] = d, before       # settled
        for v, w in roads[u].items():
            if v not in dist:
                heappush(heap, (d + w, v, u))
    return dist, came

def in_rounds(roads, start):
    dist = {v: float("inf") for v in roads}
    dist[start] = 0
    for _ in range(len(roads) - 1):
        for u in roads:
            for v, w in roads[u].items():
                dist[v] = min(dist[v], dist[u] + w)
    return dist

roads = {"S": {"A": 4, "B": 6}, "A": {"C": 8}, "B": {"A": 4, "D": 4},
         "C": {"T": 3}, "D": {"C": 1, "T": 6}, "T": {}}
dist, came = dijkstra(roads, "S")
route = ["T"]
while came[route[-1]]:
    route.append(came[route[-1]])
print("settled in order:", dist)
print("route to T:", " ".join(reversed(route)))

roads["B"]["A"] = -4
print("with a negative edge, T is", dijkstra(roads, "S")[0]["T"], "says Dijkstra and", in_rounds(roads, "S")["T"], "say the rounds")`;

const outPaths = `settled in order: {'S': 0, 'A': 4, 'B': 6, 'D': 10, 'C': 11, 'T': 14}
route to T: S B D C T
with a negative edge, T is 14 says Dijkstra and 13 say the rounds`;
