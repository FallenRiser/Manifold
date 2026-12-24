import { M, MathBlock } from "@/components/Math";
import { opts } from "@/components/opts";
import { CellRow, GraphDraw, TreeDraw } from "@/components/drawings";
import type { Problem } from "@/components/Practice";

// Practice set for search-and-reasoning/greedy-and-a-star. Recomputed in scripts/alg_cases/astar.py.
const r = String.raw;
const PURPLE = "var(--c-theory)";

const HA2: Record<string, number> = { S: 6, A: 2, B: 4, G: 0 };
const HB1: Record<string, number> = { S: 5, A: 5, B: 3, C: 7, D: 4, E: 4, F: 5, G: 0 };
const HB8: Record<string, number> = { S: 8, A: 7, C: 1, D: 2, G: 0 };
const FB4: Record<string, number> = { S: 5, A: 7, B: 5, E: 7, K: 9, C: 8, D: 6, F: 6, G: 8 };
const HILL = [3, 5, 8, 6, 4, 7, 9, 12, 10, 11];

export const ASTAR_PROBLEMS: Problem[] = [
  {
    id: "as-a1", band: 1,
    statement: <>Three states are waiting. A has <M>{r`g = 4`}</M> and <M>{r`h = 7`}</M>, B has <M>{r`g = 6`}</M> and <M>{r`h = 4`}</M>, C has <M>{r`g = 3`}</M> and <M>{r`h = 9`}</M>. What are the values of <M>f</M> in A*, in this order?</>,
    answer: r`11,\ \ 10,\ \ 12`, verify: "11, 10, 12",
    solution: (
      <>
        <p>Add the two numbers of each state. A* takes B next, with the smallest sum.</p>
        <p><strong>Check:</strong> greedy search would also take B, because its <M>h</M> is the smallest. Uniform cost search would take C, with the smallest <M>g</M>. Three methods, one list.</p>
      </>
    ),
  },
  {
    id: "as-a2", band: 1,
    statement: <><p style={{ margin: "0 0 8px" }}>The numbers beside the states are the guesses <M>h</M>. What does the way cost that greedy search finds? And the one that A* finds?</p>
      <GraphDraw g="S>A:1 S>B:3 A>G:9 B>G:4" at={{ S: [0, 1], A: [1.3, 0.2], B: [1.3, 1.9], G: [2.6, 1] }} noteSize={15} sub={(n) => `h = ${HA2[n]}`} above={["A"]} unit={86} label="arrows S to A 1, S to B 3, A to G 9, B to G 4; guesses S 6, A 2, B 4, G 0" accent={PURPLE} /></>,
    answer: r`10,\ \ 7`, verify: "10, 7",
    solution: (
      <>
        <p>Greedy search only looks at <M>h</M>. A has 2 and B has 4, so it takes A, and then G: <M>{r`1 + 9 = 10`}</M>.</p>
        <p>A* starts with A too, since <M>{r`1 + 2 = 3`}</M> is less than <M>{r`3 + 4 = 7`}</M>. But then G is listed with 10, and B with 7 comes first. From B, G costs 7.</p>
        <p><strong>Check:</strong> the guess for A was much too optimistic. A* believed it for one step, saw the real cost, and turned round.</p>
      </>
    ),
  },
  {
    id: "as-a3", band: 1, many: true,
    statement: <>Which are true?</>,
    options: opts(<>With <M>{r`h = 0`}</M> everywhere, A* is the same as uniform cost search.</>, <>Greedy best-first search takes the cost so far into account.</>, <>A* may stop as soon as the goal is on the waiting list.</>, <>For a goal state, the guess <M>h</M> should be 0.</>),
    verify: "A, D",
    solution: (
      <>
        <p>A: then <M>{r`f = g`}</M>. D: <M>h</M> guesses the remaining cost, and at the goal nothing remains.</p>
        <p><strong>B</strong>: it takes the state with the smallest <M>h</M>, and forgets what it has spent.</p>
        <p><strong>C</strong>: the goal may be listed with an expensive way first. In a2 it&rsquo;s listed with 10, and the answer is 7.</p>
        <p><strong>Check:</strong> so test the goal when it&rsquo;s taken, exactly as in uniform cost search.</p>
      </>
    ),
  },
  {
    id: "as-a4", band: 1,
    statement: <>A robot on a grid can move up, down, left and right, one cell at a cost of 1. It has made 4 steps and stands at (2, 3). The goal is (7, 1). What&rsquo;s the Manhattan guess <M>h</M>, and what&rsquo;s <M>f</M>?</>,
    answer: r`7,\ \ 11`, verify: "7, 11",
    solution: (
      <>
        <MathBlock>{r`h = |7 - 2| + |1 - 3| = 7, \qquad f = 4 + 7 = 11.`}</MathBlock>
        <p><strong>Check:</strong> without walls, 7 more steps would be enough. Walls can only make it more. So <M>f</M> says: a way over this cell has at least 11 steps.</p>
      </>
    ),
  },
  {
    id: "as-a5", band: 1, many: true,
    statement: <>Which are true for greedy best-first search?</>,
    options: opts(<>It can return a way that isn&rsquo;t the cheapest.</>, <>If it doesn&rsquo;t remember where it has been, it can go round in circles.</>, <>It never takes more states than uniform cost search.</>, <>If every <M>h</M> is exactly the true remaining cost, it always returns a cheapest way.</>),
    verify: "A, B",
    solution: (
      <>
        <p>A: it ignores the cost of the steps. B: two states with small guesses can send it back and forth for ever.</p>
        <p><strong>C</strong>: a bad guess can lead it into a large dead end that uniform cost search would never enter.</p>
        <p><strong>D</strong>: it still ignores the price of the next step. If S leads to A for 10 and to B for 2, with 1 and 5 left to go, it takes A and pays 11 instead of 7.</p>
        <p><strong>Check:</strong> for D, A* with the same <M>h</M> compares <M>{r`10 + 1`}</M> with <M>{r`2 + 5`}</M>, and goes to B.</p>
      </>
    ),
  },
  {
    id: "as-b1", band: 2,
    statement: <><p style={{ margin: "0 0 8px" }}>The numbers beside the states are <M>h</M>. All edges can be walked both ways, and ties go by the alphabet. How many states does A* take from S to G, G included, and what does its way cost? How many states does uniform cost search take? What does the way of greedy search cost?</p>
      <GraphDraw g="S-A:1 S-B:7 A-C:3 A-D:1 B-D:1 B-E:1 C-F:2 D-F:5@0.42 D-G:5 E-G:5 F-G:7" at={{ S: [0, 1.1], A: [1, 0.2], B: [1, 2.1], C: [2, 0], D: [2, 1.1], E: [2.2, 2.2], F: [3.1, 0.2], G: [3.5, 1.5] }} noteSize={15} sub={(n) => HB1[n]} above={["A", "C", "F"]} unit={80} label="edges S A 1, S B 7, A C 3, A D 1, B D 1, B E 1, C F 2, D F 5, D G 5, E G 5, F G 7; guesses S 5, A 5, B 3, C 7, D 4, E 4, F 5, G 0" accent={PURPLE} /></>,
    answer: r`5,\ \ 7,\ \ 8,\ \ 13`, verify: "5, 7, 8, 13",
    solution: (
      <>
        <p>A*, with <M>{r`g + h`}</M> for each waiting state:</p>
        <ul>
          <li>take S: A <M>{r`1 + 5 = 6`}</M>, B <M>{r`7 + 3 = 10`}</M></li>
          <li>take A: D <M>{r`2 + 4 = 6`}</M>, B 10, C <M>{r`4 + 7 = 11`}</M></li>
          <li>take D: B gets cheaper, <M>{r`3 + 3 = 6`}</M>. G <M>{r`7 + 0 = 7`}</M>, C 11, F <M>{r`7 + 5 = 12`}</M></li>
          <li>take B: E <M>{r`4 + 4 = 8`}</M>. G stays at 7</li>
          <li>take G: 7, by S, A, D, G</li>
        </ul>
        <p>That&rsquo;s 5 states. Uniform cost search takes S, A, D, B, C, E, F, G, all 8. Greedy search goes to B first (3 is less than 5), then to D or E (both 4, so D), then to G: <M>{r`7 + 1 + 5 = 13`}</M>.</p>
        <p><strong>Check:</strong> the true costs of C, E and F are 4, 4 and 6, all below 7. So uniform cost search has to look at them, and A* doesn&rsquo;t.</p>
      </>
    ),
  },
  {
    id: "as-b2", band: 2,
    statement: <>With a consistent <M>h</M>, the values <M>{r`g^* + h`}</M> (cheapest cost from the start, plus the guess) are S 8, A 9, B 10, C 12, D 12, E 14, and 12 for the only goal G. How many states does A* take for certain before it takes G? And how many at most, if ties can go either way?</>,
    answer: r`3,\ \ 5`, verify: "3, 5",
    solution: (
      <>
        <p>A* takes states in the order of <M>f</M>. Everything below 12 comes before G: S, A and B. Those with exactly 12, C and D, may come before it or not. So at least 3 and at most 5. E never.</p>
        <p><strong>Check:</strong> no other search that has only this <M>h</M> can safely skip S, A or B. As far as anyone can tell, a way for less than 12 might pass through each of them.</p>
      </>
    ),
  },
  {
    id: "as-b3", band: 2, many: true,
    statement: <>In A*, the state <M>v</M> is waiting with <M>{r`g = 9`}</M>. Now you find another way to it, with <M>{r`g = 7`}</M>. Which are true?</>,
    options: opts(<>Its <M>f</M> falls by 2.</>, <>You have to work out its <M>h</M> again.</>, <>The state from which it&rsquo;s reached is replaced as well.</>, <>If <M>h</M> is consistent, this can&rsquo;t happen to a state that has already been taken.</>),
    verify: "A, C, D",
    solution: (
      <>
        <p>A: only <M>g</M> changes in <M>{r`f = g + h`}</M>. C: otherwise you&rsquo;d return the old, dearer way in the end. D is what consistency is good for: a state is taken with its cheapest cost.</p>
        <p><strong>B</strong>: <M>h</M> depends on the state alone, not on how you got there.</p>
        <p><strong>Check:</strong> without consistency, D fails, and you must be ready to put a taken state back on the list.</p>
      </>
    ),
  },
  {
    id: "as-b4", band: 2,
    statement: <><p style={{ margin: "0 0 8px" }}>The numbers are the <M>f</M> values, and G is the only goal. Iterative deepening A* goes depth-first, doesn&rsquo;t take nodes above its limit, and then raises the limit to the smallest value that was too large. What are its first three limits? In which round does it find G?</p>
      <TreeDraw t="S(A(E,K),B(C,D(F,G)))" sub={(v) => FB4[v]} label="a tree: S has A and B, A has E and K, B has C and D, D has F and G; f values S 5, A 7, B 5, E 7, K 9, C 8, D 6, F 6, G 8" accent={PURPLE} gap={33} /></>,
    answer: r`5,\ 6,\ 7,\ \ 4`, verify: "5, 6, 7, 4",
    solution: (
      <>
        <ul>
          <li>Limit 5, the value of S: S and B. Too large were A 7, C 8 and D 6. So next 6.</li>
          <li>Limit 6: S, B, D, F. Too large: 7, 8 and 8. Next 7.</li>
          <li>Limit 7: S, A, E, B, D, F. Too large: K 9, C 8, G 8. Next 8.</li>
          <li>Limit 8: now G is allowed, and it&rsquo;s found.</li>
        </ul>
        <p>That&rsquo;s round 4.</p>
        <p><strong>Check:</strong> each new limit is a value that really occurs. Raising it by 1 each time would work here too, but with costs like 0.37 you wouldn&rsquo;t know by how much.</p>
      </>
    ),
  },
  {
    id: "as-b5", band: 2,
    statement: <>You use <M>{r`f = g + W \cdot h`}</M>. State A has <M>{r`g = 4`}</M> and <M>{r`h = 7`}</M>, state B has <M>{r`g = 9`}</M> and <M>{r`h = 3`}</M>. For which <M>W</M> do both have the same <M>f</M>, and how large is it then?</>,
    answer: r`1.25,\ \ 12.75`, verify: "1.25, 12.75",
    solution: (
      <>
        <MathBlock>{r`4 + 7W = 9 + 3W \qquad\Rightarrow\qquad 4W = 5, \quad W = 1.25, \qquad 4 + 8.75 = 12.75.`}</MathBlock>
        <p><strong>Check:</strong> for <M>{r`W = 0`}</M> A is ahead, 4 against 9, and for a large <M>W</M> it&rsquo;s B, because it seems closer to the goal. So <M>W</M> is a dial between uniform cost search and greedy search, and A* sits at 1.</p>
      </>
    ),
  },
  {
    id: "as-b6", band: 2, many: true,
    statement: <>Which are true about hill climbing?</>,
    options: opts(<>It keeps only the current state, and no list.</>, <>It can stop at a state that isn&rsquo;t the best one.</>, <>Starting again from several random states makes it more likely to find the best one.</>, <>If it gets stuck, it goes back to the last state where it had another choice.</>),
    verify: "A, B, C",
    solution: (
      <>
        <p>A: it moves to the best neighbour, as long as that&rsquo;s an improvement. B: on top of a small hill, all neighbours are lower. C: each start may lie at the foot of another hill.</p>
        <p><strong>D</strong> describes depth-first search. Hill climbing has no memory of where it came from, so it can&rsquo;t go back.</p>
        <p><strong>Check:</strong> it also doesn&rsquo;t return a way. It&rsquo;s for problems where only the final state counts, such as a good timetable.</p>
      </>
    ),
  },
  {
    id: "as-b7", band: 2,
    statement: <><p style={{ margin: "0 0 8px" }}>The heights at the places 1 to 10 are given. Hill climbing moves to the higher neighbour as long as that&rsquo;s higher than the current place. Starting at place 2, where does it stop? From how many of the 10 places does it reach the highest one?</p>
      <CellRow cells={HILL} label={`heights at the places 1 to 10: ${HILL.join(", ")}`} index={false} max={400} accent={PURPLE} /></>,
    answer: r`3,\ \ 5`, verify: "3, 5",
    solution: (
      <>
        <p>From place 2 (height 5) it climbs to place 3 (height 8). Both neighbours are lower there, 5 and 6, so it stops.</p>
        <p>The highest is 12, at place 8. The places 1 to 4 end at place 3. From 5, the neighbours are 6 and 7 high, so it goes to the right, to 6, 7 and 8. From 9, the neighbours are 12 and 11, so it goes to 8. Place 10 has only a lower neighbour, so it stays. That leaves 5, 6, 7, 8 and 9: five
          places.</p>
        <p><strong>Check:</strong> from a random start, the chance is one half. With 4 random starts, all of them fail with the probability <M>{r`(\tfrac12)^4 = \tfrac1{16}`}</M>.</p>
      </>
    ),
  },
  {
    id: "as-b8", band: 2,
    statement: <><p style={{ margin: "0 0 8px" }}>The numbers beside the states are <M>h</M>. What does the way of A* cost if a state is never looked at again once it has been taken? And if a taken state is put back on the list when a cheaper way to it turns up? How many times does that second version take a state,
      G included?</p>
      <GraphDraw g="S>A:2 S>C:5 A>C:1 C>D:3 D>G:4" at={{ S: [0, 1], A: [0.9, 0], C: [1.8, 1], D: [2.7, 1], G: [3.6, 1] }} noteSize={15} sub={(n) => HB8[n]} above={["A"]} unit={82} label="arrows S to A 2, S to C 5, A to C 1, C to D 3, D to G 4; guesses S 8, A 7, C 1, D 2, G 0" accent={PURPLE} /></>,
    answer: r`12,\ \ 10,\ \ 6`, verify: "12, 10, 6",
    solution: (
      <>
        <p>After S, A has <M>{r`2 + 7 = 9`}</M> and C has <M>{r`5 + 1 = 6`}</M>. So C is taken with <M>{r`g = 5`}</M>, and D is listed with <M>{r`8 + 2 = 10`}</M>. Then A is taken, with 9, and now C could be reached for 3.</p>
        <ul>
          <li>Never again: C stays at 5, D at 8, and G costs 12.</li>
          <li>With putting back: C is taken again with 3, D gets 6, and G costs 10. Taken in all: S, C, A, C, D, G, so 6 times.</li>
        </ul>
        <p><strong>Check:</strong> from A to C the guess falls from 7 to 1, but the step costs only 1. A guess that falls faster than you pay isn&rsquo;t consistent, and that&rsquo;s what caused the trouble.</p>
      </>
    ),
  },
  {
    id: "as-c1", band: 3,
    statement: <>A* finds a way of cost 14 after taking 9 states. Now you add 5 to <em>every</em> <M>h</M>, also to that of the goal, and run it again, with the same rule for ties. How many states does it take, and what does its way cost?</>,
    hints: [<span key="1">What happens to the <M>f</M> of each waiting state?</span>, <span key="2">All of them rise by the same amount. Does that change which one is smallest?</span>],
    answer: r`9,\ \ 14`, verify: "9, 14",
    technique: "only differences between guesses matter",
    solution: (
      <>
        <p>Every <M>f</M> rises by 5, so the order of the list is the same at every step. The search does exactly what it did before: 9 states, and the way costs 14. (The cost is <M>g</M>, not <M>f</M>. The goal&rsquo;s <M>f</M> is now 19.)</p>
        <p><strong>Check:</strong> so a guess that&rsquo;s too high everywhere by the same amount does no harm. It becomes harmful if it&rsquo;s too high in some places and not in others. If the goal keeps its 0, that&rsquo;s already the case.</p>
      </>
    ),
  },
  {
    id: "as-c2", band: 3,
    statement: <>On an empty grid without walls, you go from (0, 0) to (3, 3), one cell at a time, up, down, left or right, and use the Manhattan distance as <M>h</M>. How many cells does A* take at least, both ends included, if ties go as luckily as possible? And at most, if they go as
      unluckily as possible?</>,
    hints: [<span key="1">Work out <M>f</M> for a cell between the two corners. And for one outside?</span>, <span key="2">In the square between them, every cell has <M>{r`f = 6`}</M>. Outside it&rsquo;s at least 8.</span>],
    answer: r`7,\ \ 16`, verify: "7, 16",
    technique: "when all f are equal, ties decide everything",
    solution: (
      <>
        <p>For a cell <M>{r`(x, y)`}</M> in the square, <M>{r`f = (x + y) + (3 - x) + (3 - y) = 6`}</M>. A step out of the square costs 1 and moves away, so <M>f</M> is 8 there, and those cells are never taken.</p>
        <p>With luck, it goes straight along one way: 7 cells. Without it, all 16 cells come before the goal or with it.</p>
        <p><strong>Check:</strong> that&rsquo;s why it pays to break ties in favour of the smaller <M>h</M>, the cell that&rsquo;s further along. On a grid of 100 by 100 the difference is 199 against 10,000.</p>
      </>
    ),
  },
  {
    id: "as-c3", band: 3, many: true,
    statement: <>You compare A* with iterative deepening A*, which runs depth-first searches with a rising limit on <M>f</M>. Which are true?</>,
    hints: [<span key="1">What does each of them keep in memory?</span>, <span key="2">In each new round, everything from the last round is done again. When would there be very many rounds?</span>],
    options: opts(<>Iterative deepening A* needs memory only for the current path and its siblings.</>, <>It can take the same state many times.</>, <>Its first limit is <M>h</M> of the start.</>, <>If all states have different <M>f</M> values, it&rsquo;s done in one round.</>),
    verify: "A, B, C",
    technique: "memory for time",
    solution: (
      <>
        <p>A: each round is a depth-first search. B: once for each round, and also when several ways lead to it. C: <M>{r`g = 0`}</M> there, so <M>{r`f = h`}</M>.</p>
        <p><strong>D</strong>: it&rsquo;s just the other way round. If all values differ, each round allows only one new state, and there are as many rounds as states below the best cost. In the worst case the work is the square of what A* does.</p>
        <p><strong>Check:</strong> it shines where many states share few values, as in sliding puzzles, where every step costs 1.</p>
      </>
    ),
  },
  {
    id: "as-c4", band: 3,
    statement: <>In a sliding puzzle every move costs 1, and <M>h</M> is the sum of the Manhattan distances of all tiles from their places. For your start, <M>{r`h = 14`}</M>. The shortest solution has 20 moves. How many rounds does iterative deepening A* need, at most? And what&rsquo;s the limit in
      its second round, if there is one?</>,
    hints: [<span key="1">A move shifts one tile by one place. How does <M>h</M> change? And <M>f</M>?</span>, <span key="2"><M>g</M> grows by 1, and <M>h</M> grows or falls by 1. So <M>f</M> changes by 0 or by 2.</span>],
    answer: r`4,\ \ 16`, verify: "4, 16",
    technique: "f can only move in steps of 2",
    solution: (
      <>
        <p>All values of <M>f</M> are 14, 16, 18, 20 and so on. The limits go through these values, so at most 14, 16, 18 and 20: four rounds, and the second limit is 16.</p>
        <p><strong>Check:</strong> the same thought tells you that no solution of this puzzle has an odd number of moves. If someone claims 19, they&rsquo;ve miscounted.</p>
      </>
    ),
  },
];
