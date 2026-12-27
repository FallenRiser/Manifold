import Link from "next/link";
import { M, MathBlock } from "@/components/Math";
import { LessonHeader, Callout, Proof, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { PredictPrompt } from "@/components/PredictPrompt";
import { Worked } from "@/components/Worked";
import { Practice } from "@/components/Practice";
import { GraphDraw } from "@/components/drawings";
import { HeuristicLab } from "@/components/labs/HeuristicLab";
import { PYTHON_SETUP } from "@/lib/runtimeSetup";
import { HEURISTIC_PROBLEMS, Puzzle } from "@/content/search/heuristics";

export const metadata = {
  title: "Heuristics you can trust — Manifold",
  description:
    "When may a search believe a guess? Admissible and consistent heuristics, why one implies the other, how to combine, scale and compare them, how to build one by relaxing the rules, and what happens if a guess is too high. A lab, four worked examples and a graded problem set.",
};

const PURPLE = "var(--c-theory)";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const r = String.raw;

const HW: Record<string, number> = { S: 9, A: 8, B: 7, C: 1, D: 6, G: 0 };

export default function HeuristicsPage() {
  return (
    <article>
      <LessonHeader
        chips={["Search & reasoning", "Core idea"]}
        title={<>Heuristics you can trust</>}
        intro={<>A friend says &ldquo;that road takes at least an hour&rdquo;, so you don&rsquo;t even look at it. If it really takes 40 minutes, you&rsquo;ve missed the best way because of one wrong word. Which guesses may a search believe?</>}
      />

      <div className="lesson">
        <h2>Never promise too much</h2>
        <p>
          <Link href="/learn/search-and-reasoning/greedy-and-a-star" style={link}>A*</Link> puts a state aside when <M>{r`f = g + h`}</M> is large. That&rsquo;s only fair if <M>h</M> isn&rsquo;t exaggerated. Let <M>{r`h^*(n)`}</M> be the true cost of the cheapest way from <M>n</M> to the goal. A heuristic is{" "}
          <strong>admissible</strong> if it never guesses too high:
        </p>
        <MathBlock>{r`h(n) \le h^*(n) \qquad\text{for every state } n.`}</MathBlock>
        <p>
          It&rsquo;s an optimist. &ldquo;At least <M>{r`h(n)`}</M> are left&rdquo; is always true. Then no state on the best way can be put aside wrongly, and A* finds a cheapest way. (If it opens states again when a cheaper way to them turns up.) To check it, work out <M>{r`h^*`}</M> from the goal back, and compare
          state by state. Exactly right is allowed.
        </p>

        <h2>And never fall faster than you pay</h2>
        <p>There&rsquo;s a second property, which looks at single steps. A heuristic is <strong>consistent</strong> (or <em>monotone</em>) if for every step from <M>n</M> to <M>{r`n'`}</M>, with the cost <M>c</M>,</p>
        <MathBlock>{r`h(n) \le c + h(n'), \qquad\text{and}\qquad h(\text{goal}) = 0.`}</MathBlock>
        <p>
          If you were told that at least 10 are left, and you&rsquo;ve just paid 3, then at least 7 must be left now. A guess that says 5 contradicts itself. In other words: along a step, <M>h</M> may not fall by more than the step costs. Then <strong><M>f</M> never falls</strong> along any way, and that has a
          practical effect. When A* takes a state, it has the cheapest way to it. No state ever has to be opened again.
        </p>

        <PredictPrompt
          accent={PURPLE}
          prompt={<>In a graph where the cheapest way costs 8, you raise the guess at one single state from 5 to 8. Its true remaining cost is 6. What can happen?</>}
          options={["Nothing, one state can't matter", "A* takes more states, and still finds 8", "A* returns a way that costs more than 8", "A* never ends"]}
          nudge="Locked in. The state is A in the lab."
        />

        <LabFrame
          accent={PURPLE}
          tryThis={<>Raise the guess of A from 5 to 8. What does A* find now? Set it back to 5, and lower the guess of B from 4 to 1. Is anything too high? And still, look at the last line.</>}
          insight={<>With 8 at A, the best way looks too expensive, and A* returns 9. One exaggerated guess on the best way is enough. With 1 at B, nothing is too high, but the guess falls from 5 to 1 on a step that costs 1. B is taken too early, by a dear way. Only a search that opens states again finds
            the 8.</>}
        >
          <HeuristicLab />
        </LabFrame>

        <h2>One of the two implies the other</h2>
        <ul>
          <li>
            <strong>Consistent implies admissible.</strong> Follow a cheapest way to the goal, and use the condition at each step: <M>{r`h(n) \le c_1 + h(n_1) \le c_1 + c_2 + h(n_2) \le \dots`}</M> At the goal, <M>h</M> is 0, and only the costs are left. So <M>{r`h(n) \le h^*(n)`}</M>.
          </li>
          <li>
            <strong>Admissible doesn&rsquo;t imply consistent.</strong> A guess can be low enough everywhere and still jump down between two neighbours, as in the lab.
          </li>
        </ul>
        <p>
          In practice nearly every heuristic that people write down is both. If you do have one that jumps, repair it on the way: when you go from <M>n</M> to <M>{r`n'`}</M>, use the larger one of <M>{r`h(n')`}</M> and <M>{r`h(n) - c`}</M>. That&rsquo;s still admissible, and <M>f</M> no longer falls.
        </p>

        <h2>Where good guesses come from: forget a rule</h2>
        <p>
          You could try to invent a guess and then prove that it&rsquo;s never too high. There&rsquo;s a better way. <strong>Drop some rules of the problem, and solve the easier problem exactly.</strong> Everything that was allowed before is still allowed. So the best solution of the easier problem can&rsquo;t cost
          more, and its cost is an admissible guess. It&rsquo;s even consistent, because it&rsquo;s a true distance in a graph with more edges.
        </p>
        <p>Take the sliding puzzle with eight tiles. The rule: a tile may move to a neighbouring place, if that&rsquo;s empty.</p>
        <Puzzle rows="4 1 3 | 7 2 6 | 5 8 _" label="puzzle with the rows 4 1 3, 7 2 6, 5 8 empty" />
        <ul>
          <li><strong>Forget &ldquo;if that&rsquo;s empty&rdquo;.</strong> Then every tile can walk home on its own, over the others. The cost is the sum of the <strong>Manhattan distances</strong> of all tiles.</li>
          <li><strong>Forget &ldquo;neighbouring&rdquo; too.</strong> Then each tile that&rsquo;s wrong needs one move. The cost is the number of <strong>misplaced tiles</strong>.</li>
        </ul>
        <p>In both cases don&rsquo;t count the empty place. It isn&rsquo;t a tile, and counting it can make the guess too high.</p>
        <p>For ways on a map, forget the walls or the streets. What fits depends on the steps that are allowed:</p>
        <ul>
          <li>four directions, each step costs 1: Manhattan distance, <M>{r`\Delta x + \Delta y`}</M>,</li>
          <li>eight directions, each step costs 1: the larger of the two, <M>{r`\max(\Delta x, \Delta y)`}</M>. Manhattan would be too high, because one diagonal step covers both,</li>
          <li>any direction, cost is the length: straight-line distance.</li>
        </ul>
        <p>If the steps have different costs, multiply the number of steps by the <em>smallest</em> cost, never by the average.</p>

        <h2>Combine, scale and compare</h2>
        <p>Let <M>{r`h_1`}</M> and <M>{r`h_2`}</M> be admissible.</p>
        <ul>
          <li>
            <strong>Comparing.</strong> If <M>{r`h_2(n) \ge h_1(n)`}</M> for every state, <M>{r`h_2`}</M> <em>dominates</em> <M>{r`h_1`}</M>. It&rsquo;s closer to the truth, and A* never needs more states with it (apart from ties). The Manhattan distance dominates the misplaced tiles.
          </li>
          <li>
            <strong>The larger one, <M>{r`\max(h_1, h_2)`}</M>,</strong> is admissible, and it dominates both. So if you have several guesses, use them all. The smaller one and any average are admissible too, but they&rsquo;re further from the truth. All of these also keep consistency.
          </li>
          <li>
            <strong>Scaling</strong> with a factor from 0 to 1 is safe, and only makes the guess weaker. A factor above 1, or adding a constant, isn&rsquo;t safe.
          </li>
          <li>
            <strong>The sum is a trap.</strong> Both guesses may count the same moves. You may add them only if no cost is counted in both, as with the distances of different tiles.
          </li>
        </ul>

        <h2>What if a guess is too high?</h2>
        <p>
          Then A* can return a way that isn&rsquo;t the cheapest. It doesn&rsquo;t have to, though. Only the guesses along the best way matter. And the damage has a limit: if no guess is too high by more than <M>{r`\varepsilon`}</M>, the answer costs at most <M>{r`C^* + \varepsilon`}</M>. If you multiply an admissible guess by <M>W</M>, it
          costs at most <M>{r`W \cdot C^*`}</M>. That&rsquo;s often done on purpose. A way that&rsquo;s at most 20% too long, found in a hundredth of the time, can be a good deal.
        </p>

        <Callout color={PURPLE} title="Too low costs you time, too high costs you the answer">
          <p style={{ marginBottom: 0 }}>
            A guess of 0 is always admissible, and useless: A* becomes uniform cost search. The closer you get to <M>{r`h^*`}</M> from below, the less work there is. Cross that line, and the promise is gone. So a good heuristic is as large as possible, but never larger than the truth. And quick to compute,
            because you need it for every state.
          </p>
        </Callout>

        <p>
          The sliding puzzle with eight tiles. A* solves it three times, each time with another guess <code>h</code> of how many moves are still to go.
        </p>
        <CodeBlock setup={PYTHON_SETUP} fromScratch={codeHeur} />
        <CodeOutput>{outHeur}</CodeOutput>
        <p>The same puzzle, solved in 16 moves each time. Without a guess, A* looks at more than 8,000 positions. Counting wrong tiles brings that down to 410, and adding up distances to 76.</p>

        <h2>Four worked examples</h2>

        <Worked
          n={1}
          accent={PURPLE}
          verify="7, 8, 1, 1"
          title="Check a heuristic"
          technique="true costs from the goal back, then step by step"
          given={<><p style={{ margin: "0 0 8px" }}>The numbers beside the states are <M>h</M>. What are the true remaining costs from A and from B? At how many states is <M>h</M> too high? Along how many steps isn&rsquo;t it consistent?</p>
            <GraphDraw g="S>A:2 S>B:5 A>C:4 A>D:3 B>D:2 C>G:3 D>G:6" at={{ S: [0, 1], A: [1, 0.1], B: [1, 1.9], C: [2.2, 0.1], D: [2.2, 1.9], G: [3.3, 1] }} noteSize={15} sub={(n) => HW[n]} above={["A", "C"]} unit={82} label="arrows S to A 2, S to B 5, A to C 4, A to D 3, B to D 2, C to G 3, D to G 6; guesses S 9, A 8, B 7, C 1, D 6, G 0" accent={PURPLE} /></>}
          read={<>Two separate checks. One looks at states, the other at steps.</>}
          plan={<>Work out <M>{r`h^*`}</M> from the goal backwards. Then go through the seven steps with <M>{r`h(n) \le c + h(n')`}</M>.</>}
          parts={[
            {
              title: <>The true costs</>,
              steps: [
                { do: <>Work backwards from the goal. C and D have a single way on.</>, math: r`h^*(C) = 3, \qquad h^*(D) = 6` },
                { do: <>From A you can go over C or over D. Take the cheaper way.</>, math: r`h^*(A) = \min(4 + 3, \; 3 + 6) = \min(7, 9) = 7` },
                { do: <>From B only D is possible.</>, math: r`h^*(B) = 2 + 6 = 8` },
              ],
              so: <>7 and 8</>,
            },
            {
              title: <>Where is the guess too high?</>,
              steps: [
                { do: <>You also need S: over A, or over B.</>, math: r`h^*(S) = \min(2 + 7, \; 5 + 8) = 9` },
                { do: <>Compare the guess with the truth.</>, math: r`\begin{array}{c|ccccc} & S & A & B & C & D \\ \hline \text{guess } h & 9 & 8 & 7 & 1 & 6 \\ \text{truth } h^* & 9 & 7 & 8 & 3 & 6 \end{array}`, why: <>Only at A is the guess larger than the truth.</> },
              ],
              so: <>1 state</>,
            },
            {
              title: <>Which steps aren’t consistent?</>,
              steps: [
                { do: <>Along a step with cost <M>{r`c`}</M>, the guess may drop by <M>{r`c`}</M> at most: <M>{r`h(n) \le c + h(n')`}</M>. Test all seven.</>, math: r`\begin{aligned}S \to A:&\quad 9 \le 2 + 8 = 10\\ S \to B:&\quad 9 \le 5 + 7 = 12\\ A \to C:&\quad 8 \le 4 + 1 = 5 \quad\text{false}\\ A \to D:&\quad 8 \le 3 + 6 = 9\\ B \to D:&\quad 7 \le 2 + 6 = 8\\ C \to G:&\quad 1 \le 3 + 0 = 3\\ D \to G:&\quad 6 \le 6 + 0 = 6\end{aligned}` },
              ],
              so: <>1 step: from A to C</>,
            },
          ]}
          answer={<>7 and 8. One state too high, one step not consistent.</>}
          check={<>If all seven steps were fine, A couldn&rsquo;t be too high. So finding both faults fits together.</>}
          trap={<>Comparing <M>h</M> with the cost of the next edge only. The remaining cost goes all the way to the goal.</>}
        />

        <Worked
          n={2}
          accent={PURPLE}
          verify="5, 6, 8"
          title="Two guesses for one puzzle"
          technique="count tiles, then add up distances"
          given={<><p style={{ margin: "0 0 4px" }}>The goal is 1 2 3, then 4 5 6, then 7 8 and the empty place. How many tiles are misplaced? What&rsquo;s the sum of the Manhattan distances? The shortest solution takes 2 moves more than that sum. How many?</p><Puzzle rows="4 1 3 | 7 2 6 | 5 8 _" label="puzzle with the rows 4 1 3, 7 2 6, 5 8 empty" /></>}
          read={<>The puzzle from above, with numbers.</>}
          plan={<>Go through the tiles in order, and note how far each one is from its place.</>}
          parts={[
            {
              title: <>Misplaced tiles</>,
              steps: [
                { do: <>Write the position and the goal side by side, and compare place by place.</>, math: r`\begin{array}{ccc} 4 & 1 & 3 \\ 7 & 2 & 6 \\ 5 & 8 & \cdot \end{array} \qquad\qquad \begin{array}{ccc} 1 & 2 & 3 \\ 4 & 5 & 6 \\ 7 & 8 & \cdot \end{array}` },
                { do: <>3, 6 and 8 are in their places. The other tiles, 1, 2, 4, 5 and 7, aren’t.</> },
              ],
              so: <>5</>,
            },
            {
              title: <>Manhattan distances</>,
              steps: [
                { do: <>For each of these, count the rows and columns to its place.</>, math: r`\begin{aligned}1:&\quad \text{one to the left} = 1\\ 2:&\quad \text{one up} = 1\\ 4:&\quad \text{one down} = 1\\ 7:&\quad \text{one down} = 1\\ 5:&\quad \text{one up, one to the right} = 2\end{aligned}` },
                { do: <>Add them.</>, math: r`1 + 1 + 1 + 1 + 2 = 6` },
              ],
              so: <>6</>,
            },
            {
              title: <>The shortest solution</>,
              steps: [
                { do: <>It takes 2 moves more than the last sum.</>, math: r`6 + 2 = 8` },
              ],
              so: <>8</>,
            },
          ]}
          answer={<>5, 6 and 8.</>}
          check={<>Every move changes the sum by 1, up or down. So the number of moves is even when the sum is even: 6, 8, 10 and so on. 7 would be impossible.</>}
          trap={<>Counting the empty place as a misplaced tile. In a position one move before the goal, that would give 2.</>}
        />

        <Worked
          n={3}
          accent={PURPLE}
          verify="8, 5, 34"
          title="The wrong ruler for a king"
          technique="how much can one step achieve?"
          given={<>On a grid you may step to all 8 neighbours, and each step costs 1. There are no walls. From (0, 0) to (5, 3), what&rsquo;s the Manhattan distance? What&rsquo;s the true cost? And what&rsquo;s the square of the straight-line distance?</>}
          read={<>Three numbers, to see which guesses are too high here.</>}
          plan={<>Take as many diagonal steps as possible. Each one covers a column and a row.</>}
          parts={[
            {
              title: <>The Manhattan distance</>,
              steps: [
                { do: <>Columns plus rows.</>, math: r`5 + 3 = 8` },
              ],
              so: <>8</>,
            },
            {
              title: <>The true cost</>,
              steps: [
                { do: <>One diagonal step covers a column and a row at once. Take 3 of them, and you’re at (3, 3). Two straight steps are left.</>, math: r`3 + 2 = 5` },
                { do: <>It can’t be done with fewer, since no step gains more than one column, and there are 5 to go.</> },
              ],
              so: <>5</>,
            },
            {
              title: <>The straight line, squared</>,
              steps: [
                { do: <>With Pythagoras:</>, math: r`5^2 + 3^2 = 25 + 9 = 34`, why: <>The straight line is about 5.8 long. That’s more than the true cost of 5, so here even the straight line is too high a guess.</> },
              ],
              so: <>34</>,
            },
          ]}
          answer={<>8, 5 and 34. Neither Manhattan nor the straight line is admissible here.</>}
          check={<>If a diagonal step cost <M>{r`\sqrt2`}</M>, its real length, the true cost would be <M>{r`3\sqrt2 + 2 \approx 6.2`}</M>. Then the straight line would be fine again, and Manhattan still not.</>}
          trap={<>Learning &ldquo;the straight-line distance is always admissible&rdquo;. It is if a step costs at least its length.</>}
        />

        <Worked
          n={4}
          accent={PURPLE}
          verify="43, 60, 41"
          title="How wrong can the answer be?"
          technique="follow the state on the best way"
          given={<>The cheapest way costs 40. How much can A*&rsquo;s way cost at most if no guess is too high by more than 3? How much at most if an admissible guess was multiplied by 1.5? And at which value of <M>f</M> can the goal be taken at the earliest, if its way costs 41?</>}
          read={<>Limits, without knowing the graph.</>}
          plan={<>Until the goal is taken, some state on the best way is waiting with its right <M>g</M>. How large can its <M>f</M> be?</>}
          parts={[
            {
              title: <>A guess that’s too high by 3 at most</>,
              steps: [
                { do: <>Until the goal is taken, there’s always a state of the best way waiting on the list. Its <M>{r`g`}</M> is the right one. How large can its <M>{r`f`}</M> be?</>, math: r`f = g + h \le g + h^* + 3` },
                { do: <>On the best way, <M>{r`g + h^*`}</M> is the cost of the whole way: 40.</>, math: r`f \le 40 + 3 = 43` },
                { do: <>So something with 43 or less is always waiting, and a goal that costs more is never taken before it.</> },
              ],
              so: <>43</>,
            },
            {
              title: <>A guess multiplied by 1.5</>,
              steps: [
                { do: <>The same thought. An admissible guess is at most <M>{r`h^*`}</M>, so now <M>{r`h`}</M> is at most <M>{r`1.5\,h^*`}</M>.</>, math: r`f \le g + 1.5\,h^* \le 1.5\,(g + h^*) = 1.5 \cdot 40 = 60` },
              ],
              so: <>60</>,
            },
            {
              title: <>A goal that costs 41</>,
              steps: [
                { do: <>At the goal the guess is 0. So its <M>{r`f`}</M> is just its cost.</>, math: r`f = 41 + 0 = 41` },
              ],
              so: <>41</>,
            },
          ]}
          answer={<>43, 60 and 41.</>}
          check={<>With an admissible guess, the first limit would be 40, and a way for 41 could never be returned. With a guess that&rsquo;s 3 too high, it can.</>}
          trap={<>Adding up the errors along the way. Only the error of one state counts, the one that&rsquo;s waiting.</>}
        />

        <Proof title="why a consistent guess lets you close a state for good" color={PURPLE}>
          <p>
            Let <M>h</M> be consistent, and let <M>{r`g^*(v)`}</M> be the cheapest cost from the start to <M>v</M>. We show that whenever A* takes a state <M>v</M>, it has <M>{r`g(v) = g^*(v)`}</M>. So a cheaper way can never turn up later.
          </p>
          <p>
            <strong>Along any way, <M>f</M> doesn&rsquo;t fall.</strong> For a step from <M>x</M> to <M>y</M> with the cost <M>c</M>, with costs added up along this way,
          </p>
          <MathBlock>{r`g(y) + h(y) = g(x) + c + h(y) \ \ge\ g(x) + h(x),`}</MathBlock>
          <p>because <M>{r`h(x) \le c + h(y)`}</M>.</p>
          <p>
            <strong>Now suppose that some state is taken with too high a cost,</strong> and let <M>v</M> be the first one: <M>{r`g(v) > g^*(v)`}</M>. Take a cheapest way from the start to <M>v</M>. At the moment before <M>v</M> is taken, let <M>y</M> be the first state on this way that hasn&rsquo;t been taken yet.
            The state <M>x</M> before it was taken earlier, so with its cheapest cost. When that happened, <M>y</M> got onto the list with the cost <M>{r`g^*(x) + c = g^*(y)`}</M>.
          </p>
          <p>From <M>y</M> to <M>v</M>, the values of <M>f</M> along the cheapest way don&rsquo;t fall. So</p>
          <MathBlock>{r`g^*(y) + h(y) \ \le\ g^*(v) + h(v) \ <\ g(v) + h(v).`}</MathBlock>
          <p>
            That says that <M>y</M> was waiting with a strictly smaller <M>f</M> than <M>v</M>. A* would have taken <M>y</M>. (If <M>y</M> is <M>v</M> itself, the line says that <M>v</M> was already listed with its cheapest cost, which is a contradiction too.) So no state is ever taken with too high a cost.
          </p>
          <p>
            In particular the goal isn&rsquo;t, so A* finds a cheapest way without ever opening a state again. With <M>{r`h = 0`}</M>, which is consistent, this is exactly the proof for uniform cost search.
          </p>
        </Proof>

        <h2>What the third band is testing</h2>
        <p>Turning &ldquo;at least&rdquo; into a guess. What can a single move achieve at best? What does a known distance say about an unknown one? And in the proofs: for which states was the condition really used?</p>
        <Practice accent={PURPLE} problems={HEURISTIC_PROBLEMS} />

        <PrevNext
          prev={{ href: "/learn/search-and-reasoning/greedy-and-a-star", label: "Greedy search and A*" }}
          next={{ href: "/learn/search-and-reasoning/minimax", label: "Minimax" }}
        />
        <p style={{ fontSize: 14.5, color: "var(--muted)" }}>
          Where this leads: the trick with the triangle also speeds up finding the nearest rows in a table, in <Link href="/learn/k-nearest-neighbors/ball-trees" style={link}>ball trees</Link>. &ldquo;It can&rsquo;t be closer than this&rdquo; is enough to skip thousands of them.
        </p>
      </div>
    </article>
  );
}

const codeHeur = `import heapq

GOAL = (1, 2, 3, 4, 5, 6, 7, 8, 0)                # row by row. 0 is the empty place

def no_guess(position):
    return 0

def misplaced(position):
    "how many tiles are in the wrong place?"
    wrong = 0
    for place in range(9):
        if position[place] != 0 and position[place] != GOAL[place]:
            wrong = wrong + 1
    return wrong

def manhattan(position):
    "how far is every tile from its place, in rows plus columns?"
    total = 0
    for place in range(9):
        tile = position[place]
        if tile != 0:
            home = tile - 1                       # tile 1 belongs to place 0
            total = total + abs(place // 3 - home // 3) + abs(place % 3 - home % 3)
    return total

def moves(position):
    "every position you can reach by sliding one tile into the hole"
    hole = position.index(0)
    row = hole // 3
    column = hole % 3
    places = []
    if column > 0:
        places.append(hole - 1)                   # the tile on the left
    if column < 2:
        places.append(hole + 1)
    if row > 0:
        places.append(hole - 3)                   # the tile above
    if row < 2:
        places.append(hole + 3)
    results = []
    for place in places:
        new = list(position)
        new[hole] = new[place]
        new[place] = 0
        results.append(tuple(new))
    return results

def a_star(start, h):
    cost = {start: 0}
    waiting = [(h(start), start)]
    taken = set()
    while waiting:
        number, position = heapq.heappop(waiting)
        if position in taken:
            continue
        taken.add(position)
        if position == GOAL:
            return cost[position], len(taken)
        for new in moves(position):
            new_cost = cost[position] + 1
            if new not in cost or new_cost < cost[new]:
                cost[new] = new_cost
                heapq.heappush(waiting, (new_cost + h(new), new))

start = (0, 8, 3, 2, 1, 4, 7, 5, 6)
for h in [no_guess, misplaced, manhattan]:
    length, taken = a_star(start, h)
    print(h.__name__, "  first guess", h(start), "  solved in", length,
          "moves   positions taken", taken)`;

const outHeur = `no_guess   first guess 0   solved in 16 moves   positions taken 8144
misplaced   first guess 6   solved in 16 moves   positions taken 410
manhattan   first guess 10   solved in 16 moves   positions taken 76`;
