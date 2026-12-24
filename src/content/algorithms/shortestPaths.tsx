import { M, MathBlock } from "@/components/Math";
import { opts } from "@/components/opts";
import { GraphDraw } from "@/components/drawings";
import type { Problem } from "@/components/Practice";

// Practice set for programming-and-algorithms/shortest-paths-with-weights. The checker reads the same
// graph strings the pictures are drawn from, and prices every route by brute force.
const r = String.raw;

const gA1 = `1>2:6 1>3:2 3>2:3 2>4:1 3>4:7 4>5:4 3>5:9`;
const gA2 = `1-2:3 1-3:5 2-3:1 2-4:8 3-5:4 5-4:2`;
const gB1 = `1>2:2 1>3:3 2>4:4 3>4:3 2>5:7 4>5:3 4>6:5 5>6:2`;
const gB3 = `1>2:2 2>3:2 3>5:3 1>4:6 4>5:4 2>5:9`;
const gC1 = `1-2:4 2-6:9 1-3:5 1-5:1 5-3:2 3-4:x 4-6:3 4-2:3`;
const gC2 = `1-2:9 1-3:5 2-3:7 2-4:4 3-4:8 3-5:6 4-5:7 4-6:3 5-6:8`;

export const PATH_PROBLEMS: Problem[] = [
  {
    id: "sp-a1", band: 1,
    statement: <>What are the distances from 1 to 4 and from 1 to 5?
      <GraphDraw g={gA1} at={{ 1: [0, 0.75], 2: [1.1, 0], 3: [1.1, 1.5], 4: [2.3, 0], 5: [3.3, 1.2] }} label="Arrows: 1 to 2 costs 6, 1 to 3 costs 2, 3 to 2 costs 3, 2 to 4 costs 1, 3 to 4 costs 7, 4 to 5 costs 4, 3 to 5 costs 9" /></>,
    answer: r`6,\ \ 10`, verify: "6, 10",
    solution: (
      <>
        <p>Settle 1 at 0 and 3 at 2. From 3, place 2 drops from 6 to 5, 4 gets 9 and 5 gets 11. Settle 2 at 5, which lowers 4 to 6. Settle 4 at 6, which lowers 5 to
          10.</p>
        <p><strong>Check:</strong> the route 1, 3, 2, 4, 5 costs <M>{r`2 + 3 + 1 + 4 = 10`}</M>. The one with the fewest edges, 1, 3, 5, costs 11.</p>
      </>
    ),
  },
  {
    id: "sp-a2", band: 1,
    statement: <>Dijkstra&rsquo;s method starts at 1. In which order are the five places settled? Roads go both ways.
      <GraphDraw g={gA2} at={{ 1: [0, 0.75], 2: [1.1, 0], 3: [1.1, 1.5], 4: [2.4, 0], 5: [2.4, 1.5] }} label="Roads: 1 to 2 costs 3, 1 to 3 costs 5, 2 to 3 costs 1, 2 to 4 costs 8, 3 to 5 costs 4, 5 to 4 costs 2" /></>,
    answer: r`1,\ 2,\ 3,\ 5,\ 4`, verify: "1, 2, 3, 5, 4",
    solution: (
      <>
        <p>After 1, place 2 has 3 and place 3 has 5. Settle 2, which lowers 3 to 4 and gives 4 its first number, 11. Settle 3 at 4, giving 5 the number 8. Settle 5 at
          8, which lowers 4 to 10. Settle 4.</p>
        <p><strong>Check:</strong> places are always settled in order of distance: 0, 3, 4, 8, 10. Place 4 was reached before 5 but settled after it.</p>
      </>
    ),
  },
  {
    id: "sp-a3", band: 1, many: true,
    statement: <>For which of these directed graphs is Dijkstra&rsquo;s method sure to give the right distances?</>,
    options: opts(<>every edge costs 1</>, <>some edges cost 0 and the rest cost more than 0</>, <>one edge costs −1, and there are no loops at all</>, <>every cost is a
      fraction between 0 and 1</>),
    verify: "A, B, D",
    solution: (
      <>
        <p>All it needs is that no edge is negative, so that the rest of a route can&rsquo;t make it cheaper. Zero is fine and fractions are fine. A single −1 can
          break it, with loops or without.</p>
        <p><strong>Check:</strong> three edges are enough for C: 1→2 costs 1, 1→3 costs 1.5 and 3→2 costs −1. Place 2 is settled at 1, but its distance is 0.5.</p>
      </>
    ),
  },
  {
    id: "sp-a4", band: 1, many: true,
    statement: <>A directed graph has no loops and every cost is positive. The costs differ from edge to edge. Which of these are sure to give the right
      distances from the start?</>,
    options: opts(<>breadth-first search, adding up costs along its tree</>, <>Dijkstra&rsquo;s method</>, <>one pass over the places in topological order, relaxing
      the edges that leave each</>, <><M>{r`V - 1`}</M> rounds of relaxing every edge</>),
    verify: "B, C, D",
    solution: (
      <>
        <p>Breadth-first search commits to the route with the fewest edges, whatever it costs. The other three all work here. C is the quickest, with{" "}
          <M>{r`V + E`}</M> steps, because it needs no search for the smallest number.</p>
        <p><strong>Check:</strong> to break A, take 1→2 at cost 9 and 1→3, 3→2 at cost 1 each. Breadth-first says 9 and the distance is 2.</p>
      </>
    ),
  },
  {
    id: "sp-a5", band: 1,
    statement: <>What are the two numbers printed?</>,
    code: `from heapq import heappush, heappop

roads = {1: [(2, 7), (3, 1)], 2: [(4, 1)], 3: [(2, 2), (4, 8)], 4: []}
heap, dist, pops = [(0, 1)], {}, 0
while heap:
    d, u = heappop(heap)
    pops += 1
    if u in dist:
        continue
    dist[u] = d
    for v, w in roads[u]:
        heappush(heap, (d + w, v))
print(dist[4], pops)`,
    answer: r`4,\ \ 6`, verify: "4, 6",
    solution: (
      <>
        <p>Out come (0, 1), (1, 3), (3, 2) and (4, 4), which settle all four places. Then (7, 2) and (9, 4) come out and are skipped. So the distance to 4 is 4, with 6
          pops.</p>
        <p><strong>Check:</strong> every edge is pushed once, when its start is settled, and the start itself makes one more: <M>{r`5 + 1 = 6`}</M>. That&rsquo;s where
          the <M>{r`E\log V`}</M> in the cost comes from.</p>
      </>
    ),
  },
  {
    id: "sp-b1", band: 2,
    statement: <>What&rsquo;s the distance from 1 to 6? How many different shortest routes are there?
      <GraphDraw g={gB1} at={{ 1: [0, 0.8], 2: [1, 0], 3: [1, 1.7], 4: [2, 1], 5: [2.9, 0], 6: [3.5, 1.4] }} label="Arrows: 1 to 2 costs 2, 1 to 3 costs 3, 2 to 4 costs 4, 3 to 4 costs 3, 2 to 5 costs 7, 4 to 5 costs 3, 4 to 6 costs 5, 5 to 6 costs 2" /></>,
    answer: r`11,\ \ 5`, verify: "11, 5",
    solution: (
      <>
        <MathBlock>{r`\begin{array}{c|cccccc} \text{place} & 1 & 2 & 3 & 4 & 5 & 6 \\ \hline \text{distance} & 0 & 2 & 3 & 6 & 9 & 11 \\ \text{routes} & 1 & 1 & 1 & 2 & 3 & 5 \end{array}`}</MathBlock>
        <p>Place 4 gets 6 from 2 and from 3, so <M>{r`1 + 1 = 2`}</M>. Place 5 gets 9 from 2 and from 4: <M>{r`1 + 2 = 3`}</M>. Place 6 gets 11 from 4 and from 5:{" "}
          <M>{r`2 + 3 = 5`}</M>.</p>
        <p><strong>Check:</strong> list them by their ending. Through 4→6: 1, 2, 4 and 1, 3, 4. Through 5→6: 1, 2, 5, then 1, 2, 4, 5 and 1, 3, 4, 5. Five.</p>
      </>
    ),
  },
  {
    id: "sp-b2", band: 2, many: true,
    statement: <>Four places are joined by two-way roads with positive costs. The distances from place 1 are 0, 4, 7 and 9, for places 1 to 4 in that order. Which of
      these roads could exist?</>,
    options: opts(<>2–4, cost 4</>, <>2–3, cost 3</>, <>3–4, cost 1</>, <>3–4, cost 5</>),
    verify: "B, D",
    solution: (
      <>
        <p>A road can&rsquo;t offer less than a distance, or the distance would be lower. A offers place 4 only <M>{r`4 + 4 = 8`}</M>, and C offers it{" "}
          <M>{r`7 + 1 = 8`}</M>. Both would beat 9, so neither exists. B offers place 3 exactly 7, and D offers place 4 twelve.</p>
        <p><strong>Check:</strong> in one line: a road between <M>u</M> and <M>v</M> costs at least the gap <M>{r`|d(u) - d(v)|`}</M>. The gaps are 5, 3, 2 and
          2.</p>
      </>
    ),
  },
  {
    id: "sp-b3", band: 2,
    statement: <>These are flight prices. What&rsquo;s the cheapest way from 1 to 5 with at most two flights? And with as many flights as you like?
      <GraphDraw g={gB3} at={{ 1: [0, 0.8], 2: [1, 0], 3: [2.2, 0], 5: [3.2, 0.8], 4: [1.6, 1.6] }} label="Arrows: 1 to 2 costs 2, 2 to 3 costs 2, 3 to 5 costs 3, 1 to 4 costs 6, 4 to 5 costs 4, 2 to 5 costs 9" /></>,
    answer: r`10,\ \ 7`, verify: "10, 7",
    solution: (
      <>
        <p>With two flights you can go 1, 4, 5 for <M>{r`6 + 4 = 10`}</M> or 1, 2, 5 for <M>{r`2 + 9 = 11`}</M>. With three, 1, 2, 3, 5 costs{" "}
          <M>{r`2 + 2 + 3 = 7`}</M>.</p>
        <p><strong>Check:</strong> this is what two rounds of relaxing give, as long as each round uses only the numbers from the <em>end</em> of the round before.
          Dijkstra can&rsquo;t answer the first question as it stands: it forgets how many flights a number took.</p>
      </>
    ),
  },
  {
    id: "sp-b4", band: 2,
    statement: <>What number is printed? What&rsquo;s the true shortest distance from 1 to 4?</>,
    code: `roads = {1: {2: 3, 3: 5}, 2: {4: 4}, 3: {2: -4}, 4: {}}
d, done = {1: 0}, []

while len(done) < 4:
    u = min((v for v in d if v not in done), key=d.get)
    done.append(u)
    for v, w in roads[u].items():
        if v not in done:
            d[v] = min(d.get(v, 99), d[u] + w)
print(d[4])`,
    answer: r`7,\ \ 5`, verify: "7, 5",
    solution: (
      <>
        <p>Settle 1, then 2 at 3, which gives 4 the number 7. Settle 3 at 5. Its edge offers 2 the number 1, but 2 is already done, so it&rsquo;s ignored. Settle 4 at
          7.</p>
        <p>The route 1, 3, 2, 4 costs <M>{r`5 - 4 + 4 = 5`}</M>.</p>
        <p><strong>Check:</strong> there are only two routes to 4, through 2 directly or through 3 and then 2: 7 and 5. One wrong settled number at 2 spoils
          everything built on it.</p>
      </>
    ),
  },
  {
    id: "sp-b5", band: 2, many: true,
    statement: <>All costs in a graph are positive. Which of these changes, made to every edge, can never change which routes are the shortest?</>,
    options: opts(<>multiply the cost by 3</>, <>add 5 to the cost</>, <>square the cost</>, <>halve the cost</>),
    verify: "A, D",
    solution: (
      <>
        <p>Multiplying every edge by <M>c</M> multiplies every route by <M>c</M>, so the ranking stays. Adding 5 costs a route 5 for each of its edges, which hurts
          long routes. Squaring makes dear edges far dearer.</p>
        <p><strong>Check:</strong> compare a route of <M>{r`3 + 3 = 6`}</M> with a single edge of 5. The edge wins. Squared, it&rsquo;s <M>{r`9 + 9 = 18`}</M> against 25,
          and the other one wins. For adding, make the edge 7: it loses to 6, but <M>{r`8 + 8 = 16`}</M> loses to 12.</p>
      </>
    ),
  },
  {
    id: "sp-c1", band: 3,
    statement: <>The road between 3 and 4 costs <M>x</M>, a whole number of at least 1. For how many values of <M>x</M> does <em>every</em> shortest route from 1 to 6 use
      it? What&rsquo;s the distance from 1 to 6 when <M>{r`x = 2`}</M>? Roads go both ways.
      <GraphDraw g={gC1} at={{ 1: [0, 0.8], 2: [1.5, 0], 6: [3.5, 0.5], 3: [1.2, 1.3], 5: [0.4, 2.1], 4: [2.4, 1.3] }} label="Roads: 1 to 2 costs 4, 2 to 6 costs 9, 1 to 3 costs 5, 1 to 5 costs 1, 5 to 3 costs 2, 3 to 4 costs x, 4 to 6 costs 3, 4 to 2 costs 3" /></>,
    hints: [<span key="1">You don&rsquo;t need a new table for each <M>x</M>. Split the routes into those that use the road and those that don&rsquo;t.</span>, <span key="2">With the road: distance from 1 to 3, plus <M>x</M>, plus distance from 4 to 6. Compare it with the best route that avoids it.</span>],
    answer: r`3,\ \ 8`, verify: "3, 8",
    technique: "best route through an edge = distance to one end + its cost + distance from the other end",
    solution: (
      <>
        <p>Going through 5, place 3 is only 3 away. The direct road costs 5. From 4 to 6 is 3. So the best route with the road costs <M>{r`3 + x + 3 = 6 + x`}</M>.</p>
        <p>Without it, 1, 2, 4, 6 costs <M>{r`4 + 3 + 3 = 10`}</M>, which beats 1, 2, 6 at 13. The road is needed when <M>{r`6 + x < 10`}</M>: <M>x</M> is 1, 2 or 3.
          For <M>{r`x = 2`}</M> the distance is 8.</p>
        <p><strong>Check:</strong> at <M>{r`x = 4`}</M> the two tie at 10, so some shortest routes avoid it. That&rsquo;s the reason for the word
          &ldquo;every&rdquo;.</p>
      </>
    ),
  },
  {
    id: "sp-c2", band: 3,
    statement: <>The numbers are the heights, in metres, of the lowest bridge on each road. Roads go both ways. How tall is the tallest lorry that can get from 1 to
      6?
      <GraphDraw g={gC2} at={{ 1: [0, 0.75], 2: [1.1, 0], 3: [1.1, 1.5], 4: [2.3, 0], 5: [2.3, 1.5], 6: [3.4, 0.75] }} label="Roads: 1 to 2 has 9, 1 to 3 has 5, 2 to 3 has 7, 2 to 4 has 4, 3 to 4 has 8, 3 to 5 has 6, 4 to 5 has 7, 4 to 6 has 3, 5 to 6 has 8" /></>,
    hints: [<span key="1">Adding up heights means nothing. A route is as good as its lowest bridge, and its length doesn&rsquo;t matter.</span>, <span key="2">Close the roads from the lowest bridge upwards. Which one can&rsquo;t you close without cutting 1 off from 6?</span>],
    answer: r`7`, verify: "7",
    technique: "keep the method, change what a route is worth: here its smallest edge instead of the sum",
    solution: (
      <>
        <p>Close every road below 7. What&rsquo;s left is 1–2, 2–3, 3–4, 4–5 and 5–6, which still joins 1 to 6. Close the 7s as well and 2–3 is gone, so 1 is cut
          off. The answer is 7.</p>
        <p>Dijkstra does it too. Settle the place with the <em>largest</em> number next, and let a road offer the smaller of the number you have and its own
          height. A route&rsquo;s worth can only fall as it goes on, and that&rsquo;s all the argument needs.</p>
        <p><strong>Check:</strong> the winning route 1, 2, 3, 4, 5, 6 has bridges 9, 7, 8, 7, 8. The short one, 1, 3, 5, 6, is held up by its 5.</p>
      </>
    ),
  },
  {
    id: "sp-c3", band: 3,
    statement: <>You have the number 1. Adding 1 costs 1 coin and doubling costs 2 coins. What&rsquo;s the smallest number of coins that gets you to 45?</>,
    hints: [<span key="1">It&rsquo;s a shortest path: the places are numbers and each has two roads out. Going forward there are too many choices. Try the other end.</span>, <span key="2">From 45 backwards, an odd number can only have come from an addition. For an even number, when is halving cheaper than subtracting?</span>],
    answer: r`12`, verify: "12",
    technique: "search from the goal, where there are fewer choices",
    solution: (
      <>
        <p>Halving <M>{r`2k`}</M> saves <M>k</M> steps of 1 for 2 coins, so it pays as soon as <M>{r`k > 2`}</M>. And halve at once: subtracting 2 and then halving
          costs 4 to reach <M>{r`k - 1`}</M>, while halving and then subtracting 1 costs 3.</p>
        <MathBlock>{r`45 \xrightarrow{1} 44 \xrightarrow{2} 22 \xrightarrow{2} 11 \xrightarrow{1} 10 \xrightarrow{2} 5 \xrightarrow{1} 4 \xrightarrow{2} 2 \xrightarrow{1} 1`}</MathBlock>
        <p>That&rsquo;s <M>{r`1 + 2 + 2 + 1 + 2 + 1 + 2 + 1 = 12`}</M> coins.</p>
        <p><strong>Check:</strong> fill in a table from the bottom, <M>{r`c(n) = \min(c(n-1) + 1,\ c(n/2) + 2)`}</M>: <M>{r`c(5) = 4`}</M>, <M>{r`c(11) = 7`}</M>,{" "}
          <M>{r`c(22) = 9`}</M>, <M>{r`c(45) = 12`}</M>.</p>
      </>
    ),
  },
  {
    id: "sp-c4", band: 3,
    statement: <>
      <p>Each place <M>v</M> of a directed graph is given a number <M>{r`h(v)`}</M>, and the cost <M>w</M> of every arrow <M>{r`u \to v`}</M> is changed to</p>
      <MathBlock>{r`w + h(u) - h(v).`}</MathBlock>
      <p>Before the change, the shortest route from 1 to 5 cost 12 and the loop 2→3→4→2 cost 9. You know that <M>{r`h(1) = 3`}</M> and{" "}
        <M>{r`h(5) = 8`}</M>. What does the shortest route from 1 to 5 cost now? What does the loop cost now?</p>
    </>,
    hints: [<span key="1">You don&rsquo;t need the other values of <M>h</M>. Write down the new cost of a route with two or three arrows.</span>, <span key="2">Every place in the middle is entered once, <M>{r`-h`}</M>, and left once, <M>{r`+h`}</M>.</span>],
    answer: r`7,\ \ 9`, verify: "7, 9",
    technique: "a sum that telescopes: only the two ends are left",
    solution: (
      <>
        <p>Along a route the middle values cancel, and what&rsquo;s left is</p>
        <MathBlock>{r`\text{new cost} = \text{old cost} + h(\text{start}) - h(\text{end}).`}</MathBlock>
        <p>Every route from 1 to 5 changes by the same <M>{r`3 - 8 = -5`}</M>, so the same route wins, at <M>{r`12 - 5 = 7`}</M>. A loop starts and ends at the same
          place, so it stays 9.</p>
        <p><strong>Check:</strong> compare it with adding a constant to every edge, which charges long routes more. Here the change doesn&rsquo;t depend on the
          route at all. With a good choice of <M>h</M> you can remove negative edges this way and still trust the answer.</p>
      </>
    ),
  },
];
