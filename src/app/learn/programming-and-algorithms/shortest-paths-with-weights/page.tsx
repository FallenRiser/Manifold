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

const SKY = "var(--c-metrics)";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const r = String.raw;

export default function ShortestPathsPage() {
  return (
    <article>
      <LessonHeader
        chips={[{ label: "Graphs", color: SKY }, { label: "Core idea", color: SKY }]}
        time="about 45 minutes, and the practice is most of it"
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
          accent={SKY}
          prompt={<>That last step hides a condition. When could a place that&rsquo;s already settled still turn out to have a shorter route?</>}
          options={["Never", "When the graph has a loop", "When some edge costs less than 0", "When two routes tie"]}
          nudge="Locked in. Run the lab once, then switch one edge."
        />

        <LabFrame
          accent={SKY}
          tryThis={<>Step through the first graph and predict each new row before it appears. Which number in the table gets improved after it was first written?
            Then make the edge from B to A cost −4 and do it again.</>}
          insight={<>C drops from 12 to 11 and T from 16 to 14, so a first number is only an offer. The number you <em>settle</em> is safe while no edge is
            negative. With −4, A is settled at 4 and the road through B that makes it 2 turns up too late. C and T were built on A, so they come out wrong as
            well.</>}
        >
          <DijkstraLab accent={SKY} />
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

        <Callout color={SKY} title="Reached is not settled">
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
            { math: r`\begin{array}{c|cccccc} \text{settle} & 1 & 2 & 3 & 4 & 5 & 6 \\ \hline 1 & \mathbf 0 & 7 & 2 & & & \\ 3 & & 5 & \mathbf 2 & 10 & & \\ 2 & & \mathbf 5 & & 6 & 11 & \\ 4 & & & & \mathbf 6 & 9 & 15 \\ 5 & & & & & \mathbf 9 & 13 \\ 6 & & & & & & \mathbf{13} \end{array}`, why: <>Bold is settled. The others in a row are the best offers so far.</> },
            { why: <>Place 2 goes from 7 to 5, 4 from 10 to 6, 5 from 11 to 9, and 6 from 15 to 13. Every first offer was too high.</> },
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
            { math: r`\begin{array}{l|cc} \text{route} & \text{original} & \text{with } +2 \\ \hline 1, 5 & 4 & 6 \\ 1, 4, 5 & 5 & 9 \\ 1, 2, 3, 5 & 3 & 9 \end{array}`, why: <>The extra is 2, 4 and 6: twice the number of edges.</> },
            { why: <>With the extra, the direct road wins at 6. At original prices it costs 4, and the best was 3.</> },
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
            { why: <>Round 1: (3, 4) and (2, 3) start from <M>{r`\infty`}</M>, so nothing. Then <code>d[2] = 3</code> and <code>d[4] = 9</code>. Prints 9.</> },
            { why: <>Round 2: (3, 4) still has nothing to offer. Then <code>d[3] = 3 + 2 = 5</code>. <code>d[4]</code> stays 9. Prints 9.</> },
            { why: <>Round 3: (3, 4) offers <M>{r`5 + 1 = 6`}</M>. Prints 6.</> },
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
          steps={[
            { math: r`\begin{array}{c|cccccc} & 1 & 2 & 3 & 4 & 5 & 6 \\ \hline \text{from } 1 & 0 & 4 & 3 & 7 & 14 & 12 \\ \text{from } 6 & 12 & 10 & 9 & 5 & 2 & 0 \end{array}`, why: <>Dijkstra once from each end. The normal distance is 12.</> },
            { math: r`3\text{–}5:\ 3 + 2 = 5, \qquad 4\text{–}6:\ 7 + 0 = 7, \qquad 3\text{–}4:\ 3 + 5 = 8`, why: <>First row at one end plus second row at the other. The rest give 9 or more.</> },
          ]}
          answer={<>12 without the ticket, 5 with it.</>}
          check={<>Walk it: 1 to 3 costs 3, 3 to 5 is free instead of 20, 5 to 6 costs 2. That&rsquo;s 5.</>}
          trap={<>Taking the shortest route 1, 3, 4, 6 and making its dearest road free: <M>{r`12 - 5 = 7`}</M>. The ticket is worth most on a road you&rsquo;d normally
            avoid.</>}
        />

        <Proof title="why a settled number is final" color={SKY}>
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
        <Practice accent={SKY} problems={PATH_PROBLEMS} />

        <PrevNext
          prev={{ href: "/learn/programming-and-algorithms/topological-order", label: <>← Topological order</> }}
          next={{ href: "/learn/programming-and-algorithms/all-pairs-shortest-paths", label: <>Next up · All pairs at once →</> }}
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
