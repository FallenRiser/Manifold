import { RowTable } from "@/components/dbDraw";
import { Solve } from "@/components/Solve";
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
      <Solve
        idea={<><strong>Dijkstra</strong>: keep a table with the best distance known for each place. Always settle the place with the <strong>smallest</strong> number that isn’t settled yet, and see whether its arrows offer something shorter.</>}
        steps={[
          { do: <>Settle the nearest open place each time, and see whether its arrows make something shorter.</>, why: <><RowTable cols="settle 1 2 3 4 5" rows="start 0 - - - - | 1 0 6 2 - - | 3 0 5 2 9 11 | 2 0 5 2 6 11 | 4 0 5 2 6 10" /></> },
          { do: <>So the distances to 4 and to 5 are</>, math: r`6, \qquad 10` },
        ]}
        check={<>Follow the route back: 5 comes from 4, 4 from 2, 2 from 3, 3 from 1. <M>{r`2 + 3 + 1 + 4 = 10`}</M>. The route with the fewest arrows, 1, 3, 5, costs 11. So fewest and shortest aren’t the same.</>}
      />
    ),
  },
  {
    id: "sp-a2", band: 1,
    statement: <>Dijkstra&rsquo;s method starts at 1. In which order are the five places settled? Roads go both ways.
      <GraphDraw g={gA2} at={{ 1: [0, 0.75], 2: [1.1, 0], 3: [1.1, 1.5], 4: [2.4, 0], 5: [2.4, 1.5] }} label="Roads: 1 to 2 costs 3, 1 to 3 costs 5, 2 to 3 costs 1, 2 to 4 costs 8, 3 to 5 costs 4, 5 to 4 costs 2" /></>,
    answer: r`1,\ 2,\ 3,\ 5,\ 4`, verify: "1, 2, 3, 5, 4",
    solution: (
      <Solve
        idea={<>Always settle the place with the smallest number. Roads go both ways here. Keep the table up to date after each step, because numbers can still fall until a place is settled.</>}
        steps={[
          { do: <>Settle the nearest open place each time, and lower the numbers of its neighbours where you can.</>, why: <><RowTable cols="settle 2 3 4 5" rows="1 3 5 - - | 2 3 4 11 - | 3 3 4 11 8 | 5 3 4 10 8 | 4 3 4 10 8" /></> },
          { do: <>Read off the first column: that’s the order in which the places were settled.</>, math: r`1, \ 2, \ 3, \ 5, \ 4` },
        ]}
        check={<>Places are always settled in the order of their distance: 0, 3, 4, 8, 10. Place 4 got a number (11) before 5 did, but it was settled after it, and by then it had fallen to 10.</>}
      />
    ),
  },
  {
    id: "sp-a3", band: 1, many: true,
    statement: <>For which of these directed graphs is Dijkstra&rsquo;s method sure to give the right distances?</>,
    options: opts(<>every edge costs 1</>, <>some edges cost 0 and the rest cost more than 0</>, <>one edge costs −1, and there are no loops at all</>, <>every cost is a
      fraction between 0 and 1</>),
    verify: "A, B, D",
    solution: (
      <Solve
        idea={<>Dijkstra settles a place for good as soon as it’s the nearest. That’s only safe if the rest of a route can’t make it <strong>cheaper</strong> again. So all it needs is: no negative edge.</>}
        choices={[
          <>Dijkstra’s method needs one thing: no cost may be negative. All costs are 1 here, so it works. (Breadth-first search would do as well.)</>,
          <>A cost of 0 makes a longer way just as cheap, but never cheaper. The method only fails if going on can <strong>lower</strong> the total.</>,
          <>The method treats a node as finished once it’s taken. A later way with a −1 in it could still make it cheaper, and that comes too late. Loops aren’t needed for that.</>,
          <>Fractions are no problem at all. What matters is only that no cost is below 0, and between 0 and 1 none is.</>,
        ]}
        right="A, B, D"
        check={<>Three arrows are enough for C: 1→2 costs 1, 1→3 costs 1.5, and 3→2 costs −1. Place 2 is settled at 1, but its distance is <M>{r`1.5 - 1 = 0.5`}</M>.</>}
      />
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
      <Solve
        idea={<>Ask for each method what it promises. Breadth-first looks at the number of <strong>arrows</strong>, not at the costs. The other three compare costs. And without loops there’s an especially simple way.</>}
        choices={[
          <>It commits to the route with the fewest arrows, whatever it costs.</>,
          <>All costs are above 0, so a node that’s taken can’t get cheaper any more. That’s all Dijkstra’s method needs.</>,
          <>In topological order, every place is finished before its arrows are used.</>,
          <>A shortest way has at most <M>{r`V - 1`}</M> edges, and each round gets at least one more of them right. So this works for every graph without a negative loop.</>,
        ]}
        right="B, C, D"
        check={<>To break A: 1→2 at cost 9, and 1→3, 3→2 at cost 1 each. Breadth-first says 9, and the distance is 2. The quickest of the right ones is C, with <M>{r`V + E`}</M> steps: it needs no search for the smallest number.</>}
      />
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
      <Solve
        idea={<>The heap holds pairs (distance, place). Out comes the smallest. If the place has a distance already, the pair is <strong>out of date</strong> and is skipped. Otherwise it’s settled, and all its roads are pushed.</>}
        steps={[
          { do: <>Take the smallest pair from the heap each time. If the node is settled already, skip it.</>, why: <><RowTable cols="pop then pushes" rows="(0,1) settle_1 (7,2),_(1,3) | (1,3) settle_3 (3,2),_(9,4) | (3,2) settle_2 (4,4) | (4,4) settle_4 nothing | (7,2) skip - | (9,4) skip -" /><MathBlock tight>{r`4 \quad 6`}</MathBlock></> },
        ]}
        check={<>Every road is pushed once, when its start is settled, and the start itself makes one more: <M>{r`5 + 1 = 6`}</M>. That’s where the <M>{r`E \log V`}</M> in the cost comes from.</>}
      />
    ),
  },
  {
    id: "sp-b1", band: 2,
    statement: <>What&rsquo;s the distance from 1 to 6? How many different shortest routes are there?
      <GraphDraw g={gB1} at={{ 1: [0, 0.8], 2: [1, 0], 3: [1, 1.7], 4: [2, 1], 5: [2.9, 0], 6: [3.5, 1.4] }} label="Arrows: 1 to 2 costs 2, 1 to 3 costs 3, 2 to 4 costs 4, 3 to 4 costs 3, 2 to 5 costs 7, 4 to 5 costs 3, 4 to 6 costs 5, 5 to 6 costs 2" /></>,
    answer: r`11,\ \ 5`, verify: "11, 5",
    solution: (
      <Solve
        idea={<>Go through the places in an order in which all arrows point forwards: 1 to 6. For each, work out the distance, and count the routes: add the numbers of all places from which the <strong>shortest</strong> distance is reached.</>}
        steps={[
          { do: <>Distances and routes.</>, why: <><RowTable cols="place 1 2 3 4 5 6" rows="distance 0 2 3 6 9 11 | routes 1 1 1 2 3 5" />4 gets 6 from 2 (<M>{r`2 + 4`}</M>) and from 3 (<M>{r`3 + 3`}</M>): <M>{r`1 + 1`}</M>. 5 gets 9 from 2 (<M>{r`2 + 7`}</M>) and from 4 (<M>{r`6 + 3`}</M>): <M>{r`1 + 2`}</M>. 6 gets 11 from 4 (<M>{r`6 + 5`}</M>) and from 5 (<M>{r`9 + 2`}</M>): <M>{r`2 + 3`}</M>.<MathBlock tight>{r`11, \qquad 5`}</MathBlock></> },
        ]}
        check={<>List them: 1 2 4 6, 1 3 4 6, 1 2 5 6, 1 2 4 5 6, 1 3 4 5 6. Five routes, each with the length 11.</>}
      />
    ),
  },
  {
    id: "sp-b2", band: 2, many: true,
    statement: <>Four places are joined by two-way roads with positive costs. The distances from place 1 are 0, 4, 7 and 9, for places 1 to 4 in that order. Which of
      these roads could exist?</>,
    options: opts(<>2–4, cost 4</>, <>2–3, cost 3</>, <>3–4, cost 1</>, <>3–4, cost 5</>),
    verify: "B, D",
    solution: (
      <Solve
        idea={<>A road from <M>{r`u`}</M> to <M>{r`v`}</M> gives a way to <M>{r`v`}</M>: go to <M>{r`u`}</M> and take it. If that were <strong>shorter</strong> than the known distance, the distance would be wrong. So <M>{r`d(u) + \text{cost}`}</M> must be at least <M>{r`d(v)`}</M>, in both directions.</>}
        steps={[
          { do: <>The distances are <M>{r`d(1) = 0`}</M>, <M>{r`d(2) = 4`}</M>, <M>{r`d(3) = 7`}</M>, <M>{r`d(4) = 9`}</M>.</> },
        ]}
        choices={[
          <>Place 2 is 4 away. Over this road you’d reach place 4 for <M>{r`4 + 4 = 8`}</M>. But its distance is 9, so such a road can’t exist.</>,
          <>Over this road you’d reach place 3 for <M>{r`4 + 3 = 7`}</M>, and that’s exactly its distance. So the road fits.</>,
          <>Over this road you’d reach place 4 for <M>{r`7 + 1 = 8`}</M>. But its distance is 9, so such a road can’t exist.</>,
          <>With this road you’d get to place 4 for <M>{r`7 + 5 = 12`}</M>. The table says 9, which is already better. So the road could be there and simply not be used.</>,
        ]}
        right="B, D"
        check={<>In one line: a road costs at least the <strong>gap</strong> between the two distances. The gaps are 5 (for 2 and 4), 3 (for 2 and 3) and 2 (for 3 and 4).</>}
      />
    ),
  },
  {
    id: "sp-b3", band: 2,
    statement: <>These are flight prices. What&rsquo;s the cheapest way from 1 to 5 with at most two flights? And with as many flights as you like?
      <GraphDraw g={gB3} at={{ 1: [0, 0.8], 2: [1, 0], 3: [2.2, 0], 5: [3.2, 0.8], 4: [1.6, 1.6] }} label="Arrows: 1 to 2 costs 2, 2 to 3 costs 2, 3 to 5 costs 3, 1 to 4 costs 6, 4 to 5 costs 4, 2 to 5 costs 9" /></>,
    answer: r`10,\ \ 7`, verify: "10, 7",
    solution: (
      <Solve
        idea={<>With a limit on the number of flights, keep a table in rounds: after round <M>{r`k`}</M> it holds the cheapest way with <strong>at most <M>{r`k`}</M></strong> flights. Each round may only use the numbers from the end of the round before.</>}
        steps={[
          { do: <>Two flights to 5: over 4 or over 2.</>, math: r`6 + 4 = 10, \qquad 2 + 9 = 11`, why: <><MathBlock tight>{r`10`}</MathBlock></> },
          { do: <>Without a limit, over 2 and 3.</>, math: r`2 + 2 + 3 = 7` },
        ]}
        check={<>More flights, but cheaper. Dijkstra as it stands can’t answer the first question: it forgets how many flights stand behind a number.</>}
      />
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
      <Solve
        idea={<>The program is Dijkstra’s method, and there’s a <strong>negative</strong> road: from 3 to 2 it costs −4. Dijkstra settles a place for good, and that goes wrong here. Follow the program first, and then find the truth by hand.</>}
        steps={[
          { do: <>What the program does.</>, why: <><RowTable cols="settles d2 d3 d4" rows="1 3 5 - | 2 3 5 7 | 3 3 5 7 | 4 3 5 7" />At 3, the road offers 2 the number <M>{r`5 - 4 = 1`}</M>. But 2 is done already, so it’s ignored.<MathBlock tight>{r`7`}</MathBlock></> },
          { do: <>The true shortest way goes over 3 and uses the −4.</>, math: r`5 - 4 + 4 = 5` },
        ]}
        check={<>There are only two routes to 4: straight over 2 (<M>{r`3 + 4 = 7`}</M>), or over 3 and then 2 (5). One number settled too early at 2 spoils everything that’s built on it.</>}
      />
    ),
  },
  {
    id: "sp-b5", band: 2, many: true,
    statement: <>All costs in a graph are positive. Which of these changes, made to every edge, can never change which routes are the shortest?</>,
    options: opts(<>multiply the cost by 3</>, <>add 5 to the cost</>, <>square the cost</>, <>halve the cost</>),
    verify: "A, D",
    solution: (
      <Solve
        idea={<>The ranking of the routes must stay the same. Multiplying every edge by a factor multiplies every <strong>route</strong> by it. Anything else treats long and short routes differently.</>}
        choices={[
          <>Every route then costs exactly three times as much. If one was cheaper than another before, it still is.</>,
          <>A route pays 5 for <strong>each</strong> of its edges. That hurts long routes.</>,
          <>Take a route with the costs 2 and 2, and another with one edge of cost 3. Before it’s 4 against 3, afterwards <M>{r`4 + 4 = 8`}</M> against 9. The order has turned round.</>,
          <>If every cost is halved, every route costs exactly half. A route that was cheaper than another stays cheaper, so the order of the routes doesn’t change.</>,
        ]}
        right="A, D"
        check={<>Break C: a route of <M>{r`3 + 3 = 6`}</M> against one edge of 5: the edge wins. Squared it’s <M>{r`9 + 9 = 18`}</M> against 25: now the route wins. Break B: <M>{r`3 + 3 = 6`}</M> beats an edge of 7, but <M>{r`8 + 8 = 16`}</M> loses to 12.</>}
      />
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
      <Solve
        idea={<>Compare two numbers: the best route that <strong>uses</strong> the road between 3 and 4, and the best one that <strong>doesn’t</strong>. The first depends on x, the second doesn’t. “Every shortest route uses it” means: the first is strictly smaller.</>}
        steps={[
          { do: <>With the road: 3 is only 3 away (over 5: <M>{r`1 + 2`}</M>). From 4 to 6 it’s 3.</>, math: r`3 + x + 3 = 6 + x` },
          { do: <>Without it: over 2 and 4, or straight from 2.</>, math: r`\min(4 + 3 + 3, \ 4 + 9) = 10` },
          { do: <>The new way must be shorter than the old one, so solve for x.</>, math: r`6 + x < 10 \quad\Rightarrow\quad x = 1, 2, 3 \quad\Rightarrow\quad 3 \text{ values}` },
          { do: <>For <M>{r`x = 2`}</M>, put it in.</>, math: r`6 + 2 = 8` },
        ]}
        check={<>At <M>{r`x = 4`}</M> the two are equal, 10 each. Then some shortest routes avoid the road. That’s the reason for the word “every” in the question.</>}
      />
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
      <Solve
        idea={<>A lorry gets along a route only if it fits under the <strong>lowest</strong> bridge on it. So you look for the route whose lowest bridge is as high as possible. A simple way: close all roads below a height, and see whether 1 and 6 are still connected.</>}
        steps={[
          { do: <>Close all below 7. Left are 1–2 (9), 2–3 (7), 3–4 (8), 4–5 (7) and 5–6 (8). Connected.</> },
          { do: <>Close the 7s as well: 2–3 is gone, and 1 is cut off.</>, math: r`7` },
        ]}
        check={<>The route 1, 2, 3, 4, 5, 6 has the bridges 9, 7, 8, 7, 8. The short one, 1, 3, 5, 6, is held up by its 5. Dijkstra works too, if you always settle the place with the largest number next: along a route it can only fall.</>}
      />
    ),
  },
  {
    id: "sp-c3", band: 3,
    statement: <>You have the number 1. Adding 1 costs 1 coin and doubling costs 2 coins. What&rsquo;s the smallest number of coins that gets you to 45?</>,
    hints: [<span key="1">It&rsquo;s a shortest path: the places are numbers and each has two roads out. Going forward there are too many choices. Try the other end.</span>, <span key="2">From 45 backwards, an odd number can only have come from an addition. For an even number, when is halving cheaper than subtracting?</span>],
    answer: r`12`, verify: "12",
    technique: "search from the goal, where there are fewer choices",
    solution: (
      <Solve
        idea={<>Go backwards from 45: take away 1 (cost 1) or halve (cost 2). Halving saves a lot as soon as the number is above 4. And halve <strong>at once</strong>: taking away 2 first and then halving costs 4 to get to <M>{r`k - 1`}</M>, while halving first and taking away 1 costs 3.</>}
        steps={[
          { do: <>The way back, with the costs.</>, math: r`45 \xrightarrow{1} 44 \xrightarrow{2} 22 \xrightarrow{2} 11 \xrightarrow{1} 10 \xrightarrow{2} 5 \xrightarrow{1} 4 \xrightarrow{2} 2 \xrightarrow{1} 1` },
          { do: <>Add up the costs of all these moves.</>, math: r`1 + 2 + 2 + 1 + 2 + 1 + 2 + 1 = 12` },
        ]}
        check={<>Build a table from below: the cost of n is the smaller of “cost of n − 1, plus 1” and “cost of n/2, plus 2”. That gives 4 for 5, 7 for 11, 9 for 22 and 12 for 45.</>}
      />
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
      <Solve
        idea={<>Write out what a route costs now. Each place <strong>in between</strong> appears twice: once with a plus (as the start of an arrow) and once with a minus (as an end). So they cancel. Only the two ends of the route are left.</>}
        steps={[
          { do: <>On the way, every <M>{r`h`}</M> in the middle is added once and taken away once. Only the two ends are left.</>, math: r`\text{new cost} = \text{old cost} + h(\text{start}) - h(\text{end})` },
          { do: <>From 1 to 5: all routes change by the same amount. So the same one is the shortest.</>, math: r`12 + 3 - 8 = 7` },
          { do: <>A loop starts and ends at the same place.</>, math: r`9 + h(2) - h(2) = 9` },
        ]}
        check={<>Compare with “add 5 to every edge”, which charges long routes more. Here the change doesn’t depend on the route at all. With a good choice of h you can get rid of negative edges and then use Dijkstra.</>}
      />
    ),
  },
];
