import { RowTable } from "@/components/dbDraw";
import { Solve } from "@/components/Solve";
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
      <Solve
        idea={<>For every waiting state, A* adds two numbers: <M>{r`g`}</M>, what the way <strong>here</strong> has cost, and <M>{r`h`}</M>, a guess of what’s <strong>still to come</strong>. So <M>{r`f = g + h`}</M> guesses the whole way over this state. The smallest <M>{r`f`}</M> is taken next.</>}
        steps={[
          { do: <><M>{r`f`}</M> is what’s been paid so far plus the guess for the rest.</>, math: r`A: 4 + 7 = 11, \qquad B: 6 + 4 = 10, \qquad C: 3 + 9 = 12`, why: <>A* takes B next.</> },
        ]}
        check={<>Compare three methods on the same list. Greedy search takes the smallest <M>{r`h`}</M>: B. Uniform cost search takes the smallest <M>{r`g`}</M>: C. A* takes the smallest sum: B. They’re the same search with a different number to sort by.</>}
      />
    ),
  },
  {
    id: "as-a2", band: 1,
    statement: <><p style={{ margin: "0 0 8px" }}>The numbers beside the states are the guesses <M>h</M>. What does the way cost that greedy search finds? And the one that A* finds?</p>
      <GraphDraw g="S>A:1 S>B:3 A>G:9 B>G:4" at={{ S: [0, 1], A: [1.3, 0.2], B: [1.3, 1.9], G: [2.6, 1] }} noteSize={15} sub={(n) => `h = ${HA2[n]}`} above={["A"]} unit={86} label="arrows S to A 1, S to B 3, A to G 9, B to G 4; guesses S 6, A 2, B 4, G 0" accent={PURPLE} /></>,
    answer: r`10,\ \ 7`, verify: "10, 7",
    solution: (
      <Solve
        idea={<>Greedy search looks only at the guess <M>{r`h`}</M> and forgets what it has paid. A* looks at the sum <M>{r`g + h`}</M>. Follow both on this graph.</>}
        steps={[
          { do: <>Greedy: A has the guess 2, B has 4. It takes A, and from there G.</>, math: r`1 + 9 = 10` },
          { do: <>A* adds the cost so far. After S, the list holds</>, math: r`A: 1 + 2 = 3, \qquad B: 3 + 4 = 7` },
          { do: <>It takes A too. Now G is on the list with</>, math: r`1 + 9 = 10` },
          { do: <>But B has 7, and that’s less. So take B. From there G costs</>, math: r`3 + 4 = 7` },
          { do: <>G now has the smallest sum on the list. Taken: done.</>, math: r`7` },
        ]}
        check={<>The guess for A was much too optimistic: 2, though 9 were left. A* believed it for one step, saw the real cost, and turned round. Greedy search has no way to notice.</>}
      />
    ),
  },
  {
    id: "as-a3", band: 1, many: true,
    statement: <>Which are true?</>,
    options: opts(<>With <M>{r`h = 0`}</M> everywhere, A* is the same as uniform cost search.</>, <>Greedy best-first search takes the cost so far into account.</>, <>A* may stop as soon as the goal is on the waiting list.</>, <>For a goal state, the guess <M>h</M> should be 0.</>),
    verify: "A, D",
    solution: (
      <Solve
        idea={<>Take the definition <M>{r`f = g + h`}</M> and put special cases in. And remember the most important rule from uniform cost search: a state is finished when it’s <strong>taken</strong> from the list, not when it’s put on it.</>}
        choices={[
          <>With <M>{r`h = 0`}</M>, the sum <M>{r`f = g + h`}</M> is just <M>{r`g`}</M>. So A* always takes the state with the smallest cost so far. That’s uniform cost search.</>,
          <>Greedy search sorts its list by <M>{r`h`}</M> alone, the guess for the rest. What it has already spent is never asked.</>,
          <>The goal may get onto the list by an expensive way first. A cheaper one may still come.</>,
          <><M>{r`h`}</M> guesses the cost that’s still to come. At the goal nothing is left to pay, so 0 is the only guess that isn’t too high.</>,
        ]}
        right="A, D"
        check={<>C can be seen in the graph of a2: G gets onto the list with 10, and the answer is 7. If you stopped at the first sight of the goal, you’d return the wrong way.</>}
      />
    ),
  },
  {
    id: "as-a4", band: 1,
    statement: <>A robot on a grid can move up, down, left and right, one cell at a cost of 1. It has made 4 steps and stands at (2, 3). The goal is (7, 1). What&rsquo;s the Manhattan guess <M>h</M>, and what&rsquo;s <M>f</M>?</>,
    answer: r`7,\ \ 11`, verify: "7, 11",
    solution: (
      <Solve
        idea={<>The <strong>Manhattan distance</strong> counts how many columns and how many rows you still have to go, as on streets in a grid. Without walls, that’s exactly the number of steps. And <M>{r`f`}</M> adds what you’ve already walked.</>}
        steps={[
          { do: <>The Manhattan guess adds the difference in columns and in rows.</>, math: r`h = |7 - 2| + |1 - 3| = 5 + 2 = 7` },
          { do: <>Add the 4 steps already made.</>, math: r`f = 4 + 7 = 11` },
        ]}
        check={<>Walls can only make the way longer. So every way over this cell has <strong>at least</strong> 11 steps. A guess that’s never too high is just what A* needs.</>}
      />
    ),
  },
  {
    id: "as-a5", band: 1, many: true,
    statement: <>Which are true for greedy best-first search?</>,
    options: opts(<>It can return a way that isn&rsquo;t the cheapest.</>, <>If it doesn&rsquo;t remember where it has been, it can go round in circles.</>, <>It never takes more states than uniform cost search.</>, <>If every <M>h</M> is exactly the true remaining cost, it always returns a cheapest way.</>),
    verify: "A, B",
    solution: (
      <Solve
        idea={<>Greedy search always goes to the state that <strong>seems</strong> closest to the goal. It doesn’t count what it pays. To knock a claim out, build a small graph where that goes wrong.</>}
        choices={[
          <>Greedy search looks only at the guess for the rest of the way, never at what it has already paid. So it can choose expensive steps and return a dear way.</>,
          <>Two states with small guesses can send it back and forth for ever.</>,
          <>A bad guess can lead it into a large dead end that uniform cost search would never enter.</>,
          <>Even a perfect <M>{r`h`}</M> ignores the price of the next step. If S leads to A for 10 and to B for 2, with 1 and 5 left to go, it takes A and pays 11 instead of 7.</>,
        ]}
        right="A, B"
        check={<>Give A* the same <M>{r`h`}</M> in the example of D: it compares <M>{r`10 + 1 = 11`}</M> with <M>{r`2 + 5 = 7`}</M>, and goes to B. The <M>{r`g`}</M> makes the difference.</>}
      />
    ),
  },
  {
    id: "as-b1", band: 2,
    statement: <><p style={{ margin: "0 0 8px" }}>The numbers beside the states are <M>h</M>. All edges can be walked both ways, and ties go by the alphabet. How many states does A* take from S to G, G included, and what does its way cost? How many states does uniform cost search take? What does the way of greedy search cost?</p>
      <GraphDraw g="S-A:1 S-B:7 A-C:3 A-D:1 B-D:1 B-E:1 C-F:2 D-F:5@0.42 D-G:5 E-G:5 F-G:7" at={{ S: [0, 1.1], A: [1, 0.2], B: [1, 2.1], C: [2, 0], D: [2, 1.1], E: [2.2, 2.2], F: [3.1, 0.2], G: [3.5, 1.5] }} noteSize={15} sub={(n) => HB1[n]} above={["A", "C", "F"]} unit={80} label="edges S A 1, S B 7, A C 3, A D 1, B D 1, B E 1, C F 2, D F 5, D G 5, E G 5, F G 7; guesses S 5, A 5, B 3, C 7, D 4, E 4, F 5, G 0" accent={PURPLE} /></>,
    answer: r`5,\ \ 7,\ \ 8,\ \ 13`, verify: "5, 7, 8, 13",
    solution: (
      <Solve
        idea={<>Keep a list of waiting states with <M>{r`g + h`}</M>. Take the smallest, look at its neighbours, and if you find a cheaper way to a waiting state, replace its <M>{r`g`}</M>. Stop when G is <strong>taken</strong>. Then do the same with <M>{r`g`}</M> alone, and with <M>{r`h`}</M> alone.</>}
        steps={[
          { do: <>A*, step by step. New or changed entries come first.</>, why: <><RowTable cols="taken list" rows="S A:1+5=6,_B:7+3=10 | A D:2+4=6,_C:4+7=11,_B:10 | D B:3+3=6,_G:7+0=7,_F:7+5=12,_C:11 | B E:4+4=8,_G:7 | G done" /><MathBlock tight>{r`5 \text{ states}, \qquad \text{cost } 7 \ (S, A, D, G)`}</MathBlock></> },
          { do: <>Uniform cost search takes the states by their true cost from S.</>, why: <><RowTable cols="state S A D B C E F G" rows="cost 0 1 2 3 4 4 6 7" /><MathBlock tight>{r`8 \text{ states}`}</MathBlock></> },
          { do: <>Greedy search: A has 5, B has 3, so B. Then D and E have 4 each, and D comes first in the alphabet. Then G.</>, math: r`7 + 1 + 5 = 13`, why: <>In the order of the question: 5, 7, 8, 13.</> },
        ]}
        check={<>Why does uniform cost search take three states more? C, E and F cost 4, 4 and 6, all less than the 7 for G. So it has to look at them. A* sees that they lead away from the goal.</>}
      />
    ),
  },
  {
    id: "as-b2", band: 2,
    statement: <>With a consistent <M>h</M>, the values <M>{r`g^* + h`}</M> (cheapest cost from the start, plus the guess) are S 8, A 9, B 10, C 12, D 12, E 14, and 12 for the only goal G. How many states does A* take for certain before it takes G? And how many at most, if ties can go either way?</>,
    answer: r`3,\ \ 5`, verify: "3, 5",
    solution: (
      <Solve
        idea={<>With a consistent guess, A* takes the states in the order of <M>{r`f`}</M>. Everything with a <strong>smaller</strong> <M>{r`f`}</M> than the goal must be taken before it. Everything with a larger one never is. And those with <strong>exactly</strong> the same may go either way.</>}
        steps={[
          { do: <>Everything below 12 is taken before the goal. That’s S, A and B.</>, math: r`3 \text{ for certain}` },
          { do: <>Exactly 12: C and D may come before G, or not.</>, math: r`3 + 2 = 5 \text{ at most}` },
        ]}
        check={<>E, with 14, is never taken. And no other method that knows only this <M>{r`h`}</M> could safely skip S, A or B: as far as anybody can tell, a way for less than 12 might lead through each of them.</>}
      />
    ),
  },
  {
    id: "as-b3", band: 2, many: true,
    statement: <>In A*, the state <M>v</M> is waiting with <M>{r`g = 9`}</M>. Now you find another way to it, with <M>{r`g = 7`}</M>. Which are true?</>,
    options: opts(<>Its <M>f</M> falls by 2.</>, <>You have to work out its <M>h</M> again.</>, <>The state from which it&rsquo;s reached is replaced as well.</>, <>If <M>h</M> is consistent, this can&rsquo;t happen to a state that has already been taken.</>),
    verify: "A, C, D",
    solution: (
      <Solve
        idea={<><M>{r`f = g + h`}</M>. The number <M>{r`g`}</M> belongs to the <strong>way</strong>, and <M>{r`h`}</M> to the <strong>state</strong>. A new way changes only <M>{r`g`}</M>. And together with <M>{r`g`}</M> you have to remember where you came from.</>}
        choices={[
          <>The new way is cheaper: <M>{r`g`}</M> falls from 9 to 7. The guess <M>{r`h`}</M> belongs to the state and stays. So <M>{r`f = g + h`}</M> falls by 2.</>,
          <><M>{r`h`}</M> guesses the way from this state to the goal. It doesn’t depend on how you got to the state. So the old number still holds.</>,
          <>The state now has a new predecessor. If you didn’t write that down, you’d find the right cost but return the old, dearer way at the end.</>,
          <>That’s what consistency is good for: when a state is taken, its cheapest way has been found.</>,
        ]}
        right="A, C, D"
        check={<>If <M>{r`h`}</M> isn’t consistent, D fails. Then you must be ready to put a taken state back on the list. In as-b8 you can see it happen.</>}
      />
    ),
  },
  {
    id: "as-b4", band: 2,
    statement: <><p style={{ margin: "0 0 8px" }}>The numbers are the <M>f</M> values, and G is the only goal. Iterative deepening A* goes depth-first, doesn&rsquo;t take nodes above its limit, and then raises the limit to the smallest value that was too large. What are its first three limits? In which round does it find G?</p>
      <TreeDraw t="S(A(E,K),B(C,D(F,G)))" sub={(v) => FB4[v]} label="a tree: S has A and B, A has E and K, B has C and D, D has F and G; f values S 5, A 7, B 5, E 7, K 9, C 8, D 6, F 6, G 8" accent={PURPLE} gap={33} /></>,
    answer: r`5,\ 6,\ 7,\ \ 4`, verify: "5, 6, 7, 4",
    solution: (
      <Solve
        idea={<>Iterative deepening A* runs a <strong>depth-first</strong> search with a limit on <M>{r`f`}</M>. States above the limit aren’t entered, but it notes the smallest value that was too large. That’s the next limit. So it needs hardly any memory, and pays by starting again.</>}
        steps={[
          { do: <>Start with the value of S as the limit. For each round, note what was refused.</>, why: <><RowTable cols="round limit entered refused" rows="1 5 S,_B A:7,_C:8,_D:6 | 2 6 S,_B,_D,_F A:7,_C:8,_G:8 | 3 7 S,_A,_E,_B,_D,_F K:9,_C:8,_G:8 | 4 8 with_C_and_G K:9" /></> },
          { do: <>The first three limits, and the round in which G is allowed.</>, math: r`5, \ 6, \ 7, \qquad \text{round } 4` },
        ]}
        check={<>Each new limit is a value that really occurs. Raising the limit by 1 each time would work here too. But with costs such as 0.37 you wouldn’t know by how much to raise it.</>}
      />
    ),
  },
  {
    id: "as-b5", band: 2,
    statement: <>You use <M>{r`f = g + W \cdot h`}</M>. State A has <M>{r`g = 4`}</M> and <M>{r`h = 7`}</M>, state B has <M>{r`g = 9`}</M> and <M>{r`h = 3`}</M>. For which <M>W</M> do both have the same <M>f</M>, and how large is it then?</>,
    answer: r`1.25,\ \ 12.75`, verify: "1.25, 12.75",
    solution: (
      <Solve
        idea={<>The weight <M>{r`W`}</M> says how much you trust the guess. For “the same <M>{r`f`}</M>”, set the two expressions equal and solve for <M>{r`W`}</M>.</>}
        steps={[
          { do: <>Write <M>{r`f`}</M> for both states, and set them equal.</>, math: r`4 + 7W = 9 + 3W` },
          { do: <>Bring the <M>{r`W`}</M> to one side.</>, math: r`4W = 5 \quad\Rightarrow\quad W = 1.25` },
          { do: <>Put <M>{r`W = 1.25`}</M> into one of them.</>, math: r`f = 4 + 7 \cdot 1.25 = 12.75` },
        ]}
        check={<>With B: <M>{r`9 + 3 \cdot 1.25 = 12.75`}</M>, the same. For <M>{r`W = 0`}</M> A is ahead (4 against 9), for a large <M>{r`W`}</M> it’s B, because it seems closer to the goal. So <M>{r`W`}</M> is a dial from uniform cost search (0) over A* (1) towards greedy search.</>}
      />
    ),
  },
  {
    id: "as-b6", band: 2, many: true,
    statement: <>Which are true about hill climbing?</>,
    options: opts(<>It keeps only the current state, and no list.</>, <>It can stop at a state that isn&rsquo;t the best one.</>, <>Starting again from several random states makes it more likely to find the best one.</>, <>If it gets stuck, it goes back to the last state where it had another choice.</>),
    verify: "A, B, C",
    solution: (
      <Solve
        idea={<><strong>Hill climbing</strong>: stand somewhere, look at the neighbours, go to the best one if it’s better than where you stand, and otherwise stop. Nothing is remembered. Imagine a walk in thick fog.</>}
        choices={[
          <>Hill climbing looks at the neighbours of the current state, goes to the best one and forgets everything else. So it needs almost no memory.</>,
          <>On top of a small hill, all neighbours are lower. You stop, though there may be a mountain nearby.</>,
          <>Each new start may lie at the foot of another hill. The more hills you climb, the better the chance that the highest one is among them.</>,
          <>That’s depth-first search. Hill climbing doesn’t know where it came from, so it can’t go back.</>,
        ]}
        right="A, B, C"
        check={<>One more difference: it doesn’t return a <strong>way</strong>, only a place. So it’s for problems where only the final state counts, such as a good timetable.</>}
      />
    ),
  },
  {
    id: "as-b7", band: 2,
    statement: <><p style={{ margin: "0 0 8px" }}>The heights at the places 1 to 10 are given. Hill climbing moves to the higher neighbour as long as that&rsquo;s higher than the current place. Starting at place 2, where does it stop? From how many of the 10 places does it reach the highest one?</p>
      <CellRow cells={HILL} label={`heights at the places 1 to 10: ${HILL.join(", ")}`} index={false} max={400} accent={PURPLE} /></>,
    answer: r`3,\ \ 5`, verify: "3, 5",
    solution: (
      <Solve
        idea={<>At every place, compare with the two neighbours. Go to the higher one as long as it’s higher than where you are. So from each start you end on the top of “its” hill. Work out where each of the ten starts ends.</>}
        steps={[
          { do: <>The heights: 3, 5, 8, 6, 4, 7, 9, 12, 10, 11. From place 2 (height 5) go to place 3 (height 8). Its neighbours are 5 and 6. Stop.</>, math: r`3` },
          { do: <>The highest is 12, at place 8. Who gets there? Go through all ten starts.</>, why: <><RowTable cols="start ends" rows="1 3 | 2 3 | 3 3 | 4 3 | 5 8 | 6 8 | 7 8 | 8 8 | 9 8 | 10 10" /><MathBlock tight>{r`5 \text{ places: } 5, 6, 7, 8, 9`}</MathBlock></> },
        ]}
        check={<>Place 5 (height 4) is the interesting one: its neighbours have 6 and 7, so it goes right. From a random start, the chance is one half. With 4 random starts, all of them fail with the chance <M>{r`(\frac12)^4 = \frac{1}{16}`}</M>.</>}
      />
    ),
  },
  {
    id: "as-b8", band: 2,
    statement: <><p style={{ margin: "0 0 8px" }}>The numbers beside the states are <M>h</M>. What does the way of A* cost if a state is never looked at again once it has been taken? And if a taken state is put back on the list when a cheaper way to it turns up? How many times does that second version take a state,
      G included?</p>
      <GraphDraw g="S>A:2 S>C:5 A>C:1 C>D:3 D>G:4" at={{ S: [0, 1], A: [0.9, 0], C: [1.8, 1], D: [2.7, 1], G: [3.6, 1] }} noteSize={15} sub={(n) => HB8[n]} above={["A"]} unit={82} label="arrows S to A 2, S to C 5, A to C 1, C to D 3, D to G 4; guesses S 8, A 7, C 1, D 2, G 0" accent={PURPLE} /></>,
    answer: r`12,\ \ 10,\ \ 6`, verify: "12, 10, 6",
    solution: (
      <Solve
        idea={<>If a guess isn’t consistent, a state can be taken <strong>too early</strong>, by a way that’s too expensive. Then it matters whether you’re allowed to put it back on the list. Follow both versions.</>}
        steps={[
          { do: <>After S, the list holds A and C, each with cost so far plus guess.</>, math: r`A: 2 + 7 = 9, \qquad C: 5 + 1 = 6` },
          { do: <>C is taken, with <M>{r`g = 5`}</M>. D is listed with</>, math: r`8 + 2 = 10` },
          { do: <>Now A is taken, with 9. From A, C would cost only</>, math: r`2 + 1 = 3` },
          { do: <>Never again: C stays at 5, D at 8, and G costs</>, math: r`5 + 3 + 4 = 12` },
          { do: <>With putting back: C is taken again with 3, D gets 6, and G costs</>, math: r`3 + 3 + 4 = 10` },
          { do: <>Taken in all: S, C, A, C, D, G.</>, math: r`6` },
        ]}
        check={<>Where’s the fault in <M>{r`h`}</M>? From A to C the guess falls from 7 to 1, but the step costs only 1. A guess that falls faster than you pay isn’t consistent. That’s what lured the search to C too early.</>}
      />
    ),
  },
  {
    id: "as-c1", band: 3,
    statement: <>A* finds a way of cost 14 after taking 9 states. Now you add 5 to <em>every</em> <M>h</M>, also to that of the goal, and run it again, with the same rule for ties. How many states does it take, and what does its way cost?</>,
    hints: [<span key="1">What happens to the <M>f</M> of each waiting state?</span>, <span key="2">All of them rise by the same amount. Does that change which one is smallest?</span>],
    answer: r`9,\ \ 14`, verify: "9, 14",
    technique: "only differences between guesses matter",
    solution: (
      <Solve
        idea={<>A* only ever <strong>compares</strong> the values of <M>{r`f`}</M>. If every <M>{r`f`}</M> rises by the same amount, all comparisons come out as before. So the search does step by step the same. And the cost of a way is <M>{r`g`}</M>, which hasn’t changed.</>}
        steps={[
          { do: <>The number of states taken stays.</>, math: r`9` },
          { do: <>The cost of the way stays too.</>, math: r`14` },
        ]}
        check={<>The goal’s <M>{r`f`}</M> is now <M>{r`14 + 5 = 19`}</M>, but that isn’t the cost. So a guess that’s too high everywhere by the same amount does no harm. It becomes harmful if it’s too high in some places and not in others. If the goal keeps its 0, that’s already the case.</>}
      />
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
      <Solve
        idea={<>Work out <M>{r`f`}</M> for the cells inside the square between start and goal, and for those outside. If many cells have the <strong>same</strong> <M>{r`f`}</M>, the rule for ties decides everything.</>}
        steps={[
          { do: <>A cell <M>{r`(x, y)`}</M> in the square costs <M>{r`x + y`}</M> steps, and the rest is guessed exactly.</>, math: r`f = (x + y) + (3 - x) + (3 - y) = 6` },
          { do: <>A step out of the square costs 1 and leads 1 away. So there <M>{r`f = 8`}</M>, and those cells are never taken.</> },
          { do: <>With luck, straight along one way.</>, math: r`3 + 3 + 1 = 7` },
          { do: <>Without luck, all cells of the square.</>, math: r`4 \cdot 4 = 16` },
        ]}
        check={<>So it pays to break ties in favour of the smaller <M>{r`h`}</M>: the cell that’s further along. On a grid of 100 by 100 the difference is 199 against 10,000.</>}
      />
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
      <Solve
        idea={<>Each round is a depth-first search with a limit. That means little memory, but no record of what’s been seen. And the next limit is the smallest <M>{r`f`}</M> that was refused.</>}
        choices={[
          <>A depth-first search only holds the path it’s on, with the siblings.</>,
          <>Once in every round, and also when several ways lead to it.</>,
          <>At the start nothing has been paid yet, so <M>{r`g = 0`}</M> and <M>{r`f = 0 + h = h`}</M>. That’s the smallest total that makes sense, so the first limit is <M>{r`h`}</M> of the start.</>,
          <>If all values differ, each round allows only <strong>one</strong> new state. So there are as many rounds as states below the best cost.</>,
        ]}
        right="A, B, C"
        check={<>In the case of D the rounds take 1, 2, 3, … states. For 1,000 states that’s about half a million. So it shines where many states share few values, as in sliding puzzles, where every step costs 1.</>}
      />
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
      <Solve
        idea={<>One move shifts one tile by one place. So its distance to its home changes by exactly 1, up or down. And <M>{r`g`}</M> rises by 1. So <M>{r`f`}</M> stays the same or rises by 2: only every second value can occur.</>}
        steps={[
          { do: <>The values of <M>{r`f`}</M> from 14 on.</>, math: r`14, \quad 16, \quad 18, \quad 20` },
          { do: <>The limits go through these values. At 20 the solution is found, so at most</>, math: r`4 \text{ rounds}` },
          { do: <>So the second round uses the limit</>, math: r`16` },
        ]}
        check={<>The same thought tells you that <strong>no</strong> solution of this puzzle has an odd number of moves. If someone claims to have done it in 19, they’ve miscounted.</>}
      />
    ),
  },
];
