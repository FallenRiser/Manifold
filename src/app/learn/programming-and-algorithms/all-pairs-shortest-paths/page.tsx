import Link from "next/link";
import { M, MathBlock } from "@/components/Math";
import { LessonHeader, Callout, Proof, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { PredictPrompt } from "@/components/PredictPrompt";
import { Snippet } from "@/components/Snippet";
import { Quiz } from "@/components/Quiz";
import { Worked } from "@/components/Worked";
import { Practice } from "@/components/Practice";
import { GraphDraw } from "@/components/drawings";
import { AllPairsLab } from "@/components/labs/AllPairsLab";
import { PYTHON_SETUP } from "@/lib/runtimeSetup";
import { ALLPAIRS_PROBLEMS } from "@/content/algorithms/allPairs";

export const metadata = {
  title: "All pairs at once — Manifold",
  description:
    "The distance between every two places, from three nested loops. Allow one more stop per round, watch the table improve, and see why the order of the loops matters. Negative roads, who can reach whom, and the best place in the middle. With a lab, four worked examples and fourteen problems.",
};

const IRIS = "var(--c-code)";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const cell: React.CSSProperties = { textAlign: "left", padding: "9px 18px 9px 0", verticalAlign: "top", lineHeight: 1.6 };
const r = String.raw;

export default function AllPairsPage() {
  return (
    <article>
      <LessonHeader
        chips={["Graphs", "Core idea"]}
        title={<>All pairs at once</>}
        intro={<>A courier wants a table with the distance between every two of its depots. You could run a search from each one. Or you can let three short loops improve the whole table until it&rsquo;s
          right.</>}
      />

      <div className="lesson">
        <h2>Allow one more stop, and look again</h2>
        <p>
          Start with a table of the direct roads: 0 from a place to itself, <M>{r`\infty`}</M> where there&rsquo;s no road. That&rsquo;s the right answer if you may not stop anywhere on the way.
        </p>
        <p>
          Now allow stops at place 1. Going from <M>i</M> to <M>j</M>, you either don&rsquo;t use the new stop, or you go to 1 and then on to <M>j</M>. Both parts are in the table already. Take the smaller:
        </p>
        <MathBlock>{r`d[i][j] \;\leftarrow\; \min\bigl(d[i][j],\ \ d[i][k] + d[k][j]\bigr)`}</MathBlock>
        <p>
          Do that for every <M>i</M> and <M>j</M>. Then allow stops at 2 as well, then at 3, until every place is allowed. This is the <strong>Floyd&ndash;Warshall</strong> method, and it&rsquo;s as short in code as it is in
          words:
        </p>
        <Snippet>{`for k in range(n):              # the new stop: outermost!
    for i in range(n):
        for j in range(n):
            d[i][j] = min(d[i][j], d[i][k] + d[k][j])`}</Snippet>

        <PredictPrompt
          accent={IRIS}
          prompt={<>There are 200 places. How often does the line in the middle run?</>}
          options={["200 times", "40,000 times", "8 million times", "it depends on the roads"]}
          nudge="Locked in. Three loops of 200. Now see what one round of the outer loop does."
        />

        <LabFrame
          accent={IRIS}
          tryThis={<>Before you allow stop 1, find the two pairs it will help. The tinted row and column hold the only numbers you need. Then go on to 4. After that, try it with a negative road.</>}
          insight={<>In round <M>k</M>, a cell is improved only by the number in its own row and the tinted column plus the number in its own column and the tinted row. The tinted row and column themselves never change in that
            round. Negative roads make no difference to any of this.</>}
        >
          <AllPairsLab accent={IRIS} />
        </LabFrame>

        <h2>Why the stop has to be the outer loop</h2>
        <p>
          The method depends on a promise: after round <M>k</M>, the table is right for all routes that stop only at 1 to <M>k</M>. Round <M>{r`k+1`}</M> uses it. If <code>k</code> is the innermost loop instead, each pair is settled
          once, at a time when most of the table is still wrong, and nobody comes back to it. The program runs, takes as long, and gives answers that are too large.
        </p>

        <h2>What it can do, and what it costs</h2>
        <ul>
          <li><strong>Always <M>{r`V^3`}</M> steps</strong> and a table of <M>{r`V^2`}</M> numbers, however few roads there are.</li>
          <li><strong>Negative roads are fine.</strong> If there&rsquo;s a loop with a negative total, some place ends up with a distance below 0 to itself. Look at the diagonal to find out.</li>
          <li><strong>Who can reach whom?</strong> Fill the table with yes and no, and use <code>or</code> and <code>and</code> in place of <code>min</code> and <code>+</code>.</li>
        </ul>
        <div style={{ overflowX: "auto", margin: "1.2rem 0" }}>
          <table style={{ borderCollapse: "collapse", fontSize: 14.5, minWidth: 480 }}>
            <thead>
              <tr style={{ borderBottom: "2px solid var(--border-strong)" }}><th style={cell}>All pairs, when</th><th style={cell}>Use</th><th style={cell}>Steps</th></tr>
            </thead>
            <tbody>
              <tr style={{ borderBottom: "1px solid var(--border)" }}><td style={cell}>every road counts the same</td><td style={cell}>breadth-first from each place</td><td style={cell}><M>{r`V(V + E)`}</M></td></tr>
              <tr style={{ borderBottom: "1px solid var(--border)" }}><td style={cell}>no negative roads, and few of them</td><td style={cell}>Dijkstra with a heap from each place</td><td style={cell}><M>{r`V(V + E)\log V`}</M></td></tr>
              <tr><td style={cell}>many roads, or negative ones</td><td style={cell}>Floyd&ndash;Warshall</td><td style={cell}><M>{r`V^3`}</M></td></tr>
            </tbody>
          </table>
        </div>

        <h2>Reading the finished table</h2>
        <p>
          The largest number in a row says how far away the worst place is. The place whose worst is smallest is the best <strong>centre</strong>. The largest number of the whole table is the <strong>diameter</strong>. And every table
          of distances obeys the <strong>triangle inequality</strong>:
        </p>
        <MathBlock>{r`d(i, j) \;\le\; d(i, k) + d(k, j)`}</MathBlock>
        <p>
          If a table breaks it anywhere, it isn&rsquo;t a table of shortest distances. When one new road between <M>a</M> and <M>b</M> of length <M>w</M> is built, you don&rsquo;t have to start again: any better route uses it exactly
          once, so compare the old distance with <M>{r`d(i, a) + w + d(b, j)`}</M>, and with the same thing the other way round.
        </p>
        <CodeBlock setup={PYTHON_SETUP} fromScratch={codeAll} />
        <CodeOutput>{outAll}</CodeOutput>

        <Callout color={IRIS} title="Round k is about stops, not about the number of roads">
          <p style={{ marginBottom: 0 }}>
            Bellman&ndash;Ford counts <em>roads</em>: after round <M>k</M>, routes with up to <M>k</M> roads are right. Floyd&ndash;Warshall counts <em>which places you may stop at</em>. After round 1, the best route through 1 is in the
            table. After round 5, a route with six roads may be in it, as long as it stops only at 1 to 5. And a route with a single stop at 9 isn&rsquo;t.
          </p>
        </Callout>

        <h2>Four worked examples</h2>

        <Worked
          n={1}
          verify="7, 6, 5"
          title="Three entries of the table"
          technique="for single entries, look at the routes; for the table, go round by round"
          given={(
            <>
              What are the shortest distances from 4 to 3, from 3 to 2 and from 2 to 1?
              <GraphDraw g={gW1} at={{ 1: [0, 0], 2: [1.6, 0], 3: [1.6, 1.4], 4: [0, 1.4] }} unit={90} label="Arrows 1 to 2 costs 3, 1 to 3 costs 8, 2 to 3 costs 2, 3 to 4 costs 1, 4 to 1 costs 2 and 2 to 4 costs 7." />
            </>
          )}
          read={<>Only three of the twelve numbers are wanted, so the whole table isn&rsquo;t needed.</>}
          plan={<>The arrows leave little choice. Follow them, and watch for two ways to the same place.</>}
          parts={[
            {
              title: <>From 4 to 3</>,
              steps: [
                { do: <>The only arrow out of 4 goes to 1. That costs 2. From 1 there are two ways on to 3.</>, math: r`\begin{aligned}4 \to 1 \to 3:&\quad 2 + 8 = 10\\ 4 \to 1 \to 2 \to 3:&\quad 2 + 3 + 2 = 7\end{aligned}` },
              ],
              so: <>7</>,
            },
            {
              title: <>From 3 to 2</>,
              steps: [
                { do: <>The only arrow out of 3 goes to 4, and the only one out of 4 goes to 1. So there’s no choice until you reach 1.</>, math: r`3 \to 4 \to 1 \to 2:\quad 1 + 2 + 3 = 6` },
              ],
              so: <>6</>,
            },
            {
              title: <>From 2 to 1</>,
              steps: [
                { do: <>Only 4 has an arrow to 1. So get to 4 first. From 2 there are two ways.</>, math: r`\begin{aligned}2 \to 4:&\quad 7\\ 2 \to 3 \to 4:&\quad 2 + 1 = 3\end{aligned}` },
                { do: <>Take the cheaper one, and go on to 1.</>, math: r`3 + 2 = 5` },
              ],
              so: <>5</>,
            },
          ]}
          answer={<>7, 6 and 5.</>}
          check={<>The triangle inequality: <M>{r`d(4, 3) \le d(4, 2) + d(2, 3) = 5 + 2`}</M>. Exactly equal, since 2 is on the way.</>}
          trap={<>Using a road against its arrow, such as 1 to 4.</>}
        />

        <Worked
          n={2}
          verify="10, 6"
          title="What does the table say halfway?"
          technique="ask which stops are allowed at that moment"
          given={<>In the graph from example 1, what does the table say for 1 to 4 after the rounds for stops 1 and 2? And at the end?</>}
          read={<>The first number is the best route that stops nowhere except at 1 or 2.</>}
          plan={<>List the routes from 1 to 4 and cross out those that use a stop that isn&rsquo;t allowed yet.</>}
          parts={[
            {
              title: <>After the rounds for 1 and 2</>,
              steps: [
                { do: <>By now a route may stop at 1 and 2, and nowhere else. List all routes from 1 to 4, with their stops.</>, math: r`\begin{aligned}1 \to 2 \to 4:&\quad 3 + 7 = 10 \quad(\text{stops at } 2)\\ 1 \to 3 \to 4:&\quad 8 + 1 = 9 \quad(\text{stops at } 3)\\ 1 \to 2 \to 3 \to 4:&\quad 3 + 2 + 1 = 6 \quad(\text{stops at } 2 \text{ and } 3)\end{aligned}` },
                { do: <>The last two stop at 3, which isn’t allowed yet. Only the first is left.</> },
              ],
              so: <>10</>,
            },
            {
              title: <>At the end</>,
              steps: [
                { do: <>Now every stop is allowed, so all three count. Take the smallest.</>, math: r`\min(10, 9, 6) = 6` },
              ],
              so: <>6</>,
            },
          ]}
          answer={<>10 halfway, 6 at the end.</>}
          check={<>Round 3 works it out from two numbers in the table: 1 to 3 is 5 by then, and 3 to 4 is 1.</>}
          trap={<>Answering 6 for both. A number halfway is an honest answer to a smaller question.</>}
        />

        <Worked
          n={3}
          verify="10, 10, 7, 7"
          title="One entry, printed after every round"
          technique="follow one cell, and ask in each round if its two parts are ready"
          given={<>What four numbers are printed? <Snippet>{w3}</Snippet></>}
          read={<>Four places, 0 to 3, and 99 stands for &ldquo;no road&rdquo;. After each round it prints the entry from 0 to 3.</>}
          plan={<>The roads are 0→1 (4), 1→2 (1), 2→3 (2) and 0→3 (10). Go through the stops 0, 1, 2, 3.</>}
          steps={[
            { do: <>Read the roads off the table: 0 to 1 costs 4, 1 to 2 costs 1, 2 to 3 costs 2, and 0 to 3 costs 10.</> },
            { do: <><strong>Round 0</strong> allows a stop at 0. But every route from 0 starts there anyway, so nothing changes.</>, why: <>It prints 10.</> },
            { do: <><strong>Round 1</strong> allows a stop at 1. Now 0 to 2 costs <M>{r`4 + 1 = 5`}</M>. From 1 to 3 there’s still no road, so 0 to 3 stays.</>, why: <>It prints 10.</> },
            { do: <><strong>Round 2</strong> allows a stop at 2. From 0 to 2 costs 5 by now, and from 2 to 3 costs 2.</>, math: r`\min(10,\; 5 + 2) = 7`, why: <>It prints 7.</> },
            { do: <><strong>Round 3</strong> allows a stop at 3. That’s the goal itself, so nothing changes.</>, why: <>It prints 7.</> },
          ]}
          answer={<>10 10 7 7.</>}
          check={<>The best route, 0, 1, 2, 3, stops at 1 and 2. So it can&rsquo;t appear before round 2, and that&rsquo;s when it does.</>}
          trap={<>Expecting 7 already after stop 1, because the route starts with it.</>}
        />

        <Worked
          n={4}
          verify="2, 6, 9"
          title="Where should the depot go?"
          technique="one row per place; compare the worst entry of each row"
          given={(
            <>
              Roads go both ways. In which place should a depot stand so that the farthest place is as near as possible? How far away is it then? And what&rsquo;s the largest distance between any two places?
              <GraphDraw g={gW4} at={{ 1: [0, 0.8], 2: [1.2, 0.8], 3: [2.2, 0], 4: [3.4, 0.4], 5: [2.4, 1.7] }} label="Roads 1-2 costs 3, 2-3 costs 4, 3-4 costs 2, 4-5 costs 5 and 2-5 costs 6." />
            </>
          )}
          read={<>The first is the centre, the third is the diameter. Both can be read off the table.</>}
          plan={<>Fill in the table. It&rsquo;s symmetric, so ten numbers are enough. Then take the maximum of each row.</>}
          steps={[
            { do: <>Work out the distance between every two places. For most pairs there’s a single sensible route, like 1 to 3 by way of 2.</>, math: r`1 \to 2 \to 3:\quad 3 + 4 = 7` },
            { do: <>Watch out from 3 to 5, where there are two.</>, math: r`\begin{aligned}3 \to 2 \to 5:&\quad 4 + 6 = 10\\ 3 \to 4 \to 5:&\quad 2 + 5 = 7\end{aligned}` },
            { do: <>Write everything into a table. The last column is the largest number of the row: how far away is the farthest place?</>, math: r`\begin{array}{c|ccccc|c} & 1 & 2 & 3 & 4 & 5 & \text{farthest} \\ \hline 1 & 0 & 3 & 7 & 9 & 9 & 9 \\ 2 & 3 & 0 & 4 & 6 & 6 & 6 \\ 3 & 7 & 4 & 0 & 2 & 7 & 7 \\ 4 & 9 & 6 & 2 & 0 & 5 & 9 \\ 5 & 9 & 6 & 7 & 5 & 0 & 9 \end{array}` },
            { do: <>The depot goes where the last column is smallest. That’s place 2, with 6.</> },
            { do: <>The largest distance of all is the largest number in the table: 9.</> },
          ]}
          answer={<>In place 2, at most 6 away. The largest distance is 9.</>}
          check={<>The diameter can&rsquo;t be more than twice the centre&rsquo;s worst, because you can always go by way of the centre: <M>{r`9 \le 12`}</M>.</>}
          trap={<>Taking the place with the most roads. Here that&rsquo;s 2 as well, but the rows decide, not the number of roads.</>}
        />

        <Proof title="why each round keeps its promise" color={IRIS}>
          <p>
            Claim: after round <M>k</M>, <M>{r`d[i][j]`}</M> is the length of the best route from <M>i</M> to <M>j</M> whose stops are all among <M>{r`1, \ldots, k`}</M>. (No loop has a negative total.) Before round 1 no stops are
            allowed, and the table holds the direct roads. True.
          </p>
          <p>
            Suppose it&rsquo;s true after round <M>{r`k - 1`}</M>. Take the best route with stops among <M>{r`1, \ldots, k`}</M>. Since loops never help, it stops at <M>k</M> at most once. If it doesn&rsquo;t, the old number is right. If it
            does, cut it there:
          </p>
          <MathBlock>{r`i \;\underbrace{\longrightarrow}_{\text{stops } <\, k}\; k \;\underbrace{\longrightarrow}_{\text{stops } <\, k}\; j`}</MathBlock>
          <p>Both halves use only earlier stops, and both must be the best of their kind, so their lengths are in the table: <M>{r`d[i][k] + d[k][j]`}</M>.</p>
          <p>
            One worry is left. We overwrite the table while we read it. But in round <M>k</M> the entries we read, <M>{r`d[i][k]`}</M> and <M>{r`d[k][j]`}</M>, can&rsquo;t change: <M>{r`d[i][k] + d[k][k] = d[i][k]`}</M>, since{" "}
            <M>{r`d[k][k] = 0`}</M>. So one table is enough.
          </p>
        </Proof>

        <Quiz
          title="Checkpoint · graphs"
          accent={IRIS}
          questions={[
            { q: <>Every road costs the same. Which search gives you a shortest route from the start to a place the first time it gets there?</>, options: ["breadth-first", "depth-first", "both"], answer: 0, explain: <>Breadth-first spreads out in rings, so it can&rsquo;t reach a place later than necessary. Depth-first finds the same <em>set</em> of places, but often by a detour.</> },
            { q: <>A depth-first search of a directed graph finds an arrow to a dot that&rsquo;s still open. What do you know?</>, options: ["the graph is in pieces", "there’s no topological order", "the graph has no loops"], answer: 1, explain: <>A dot that&rsquo;s still open is one you came through to get here, so the arrow closes a loop. And with a loop, nobody can go first.</> },
            { q: <>All costs are positive. A toll of 1 is added to every road. The shortest routes…</>, options: ["stay the same", "may change", "all get longer by 1"], answer: 1, explain: <>A route pays once per road, so routes with many roads suffer more. Only if all the candidates have equally many roads is the winner safe.</> },
          ]}
        />

        <h2>What the third band is testing</h2>
        <p>
          The three loops are never the hard part. What does the table <em>mean</em> after some of the rounds? Which tables are possible at all? And what else can you put in place of <code>min</code> and <code>+</code>?
        </p>
        <Practice accent={IRIS} problems={ALLPAIRS_PROBLEMS} />

        <PrevNext
          prev={{ href: "/learn/programming-and-algorithms/shortest-paths-with-weights", label: "Shortest paths with weights" }}
          next={{ href: "/learn/programming-and-algorithms/mixed-programming", label: "Mixed set: programming & algorithms" }}
        />
        <p style={{ fontSize: 13.5, color: "var(--muted)" }}>
          A table of distances between all pairs is where <Link href="/learn/k-means/vs-dbscan-gmm-hierarchical" style={link}>hierarchical clustering</Link> starts, and it improves its table one merge at a time.
        </p>
      </div>
    </article>
  );
}

const gW1 = `1>2:3 1>3:8@0.3 2>3:2 3>4:1 4>1:2 2>4:7@0.3`;
const gW4 = `1-2:3 2-3:4 3-4:2 4-5:5 2-5:6`;

const w3 = `X = 99
d = [[0, 4, X, 10],
     [X, 0, 1, X],
     [X, X, 0, 2],
     [X, X, X, 0]]
for k in range(4):
    for i in range(4):
        for j in range(4):
            d[i][j] = min(d[i][j], d[i][k] + d[k][j])
    print(d[0][3], end=" ")`;

const codeAll = `INF = float("inf")

def all_pairs(n, roads, stop_outside=True):
    d = [[0 if i == j else INF for j in range(n)] for i in range(n)]
    for u, v, w in roads:
        d[u - 1][v - 1] = w
    for a in range(n):
        for b in range(n):
            for c in range(n):
                k, i, j = (a, b, c) if stop_outside else (c, a, b)
                d[i][j] = min(d[i][j], d[i][k] + d[k][j])
    return d

roads = [(1, 2, 3), (1, 3, 8), (2, 3, 2), (3, 4, 1), (4, 1, 2), (2, 4, 7)]
print("right order of loops:")
for row in all_pairs(4, roads):
    print("  ", *row)
print("stop in the innermost loop:")
for row in all_pairs(4, roads, stop_outside=False):
    print("  ", *row)

loop = [(1, 2, 1), (2, 3, -4), (3, 1, 2)]
print("diagonal with a negative loop:", [all_pairs(3, loop)[i][i] for i in range(3)])`;

const outAll = `right order of loops:
   0 3 5 6
   5 0 2 3
   3 6 0 1
   2 5 7 0
stop in the innermost loop:
   0 3 5 6
   9 0 2 3
   3 6 0 1
   2 5 7 0
diagonal with a negative loop: [-1, -1, -2]`;
