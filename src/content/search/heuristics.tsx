import { RowTable } from "@/components/dbDraw";
import { Solve } from "@/components/Solve";
import { M, MathBlock } from "@/components/Math";
import { opts } from "@/components/opts";
import { GraphDraw } from "@/components/drawings";
import type { Problem } from "@/components/Practice";

// Practice set for search-and-reasoning/heuristics. Recomputed in scripts/alg_cases/heur.py.
const r = String.raw;
const PURPLE = "var(--c-theory)";

const HA1: Record<string, number> = { S: 7, A: 4, B: 6, G: 0 };
const HB1: Record<string, number> = { S: 8, A: 10, B: 6, C: 5, D: 3, G: 0 };

/** a 3 by 3 sliding puzzle, "1 2 3 | 4 5 6 | 7 8 _" */
export const Puzzle = ({ rows, label }: { rows: string; label: string }) => (
  <div role="img" aria-label={label} style={{ display: "inline-grid", gridTemplateColumns: "repeat(3, 38px)", gap: 4, padding: 6, borderRadius: 11, background: "var(--surface-2)", margin: "4px 0 10px" }}>
    {rows.split(/[\s|]+/).map((v, i) => <span key={i} style={{ height: 38, borderRadius: 7, display: "grid", placeItems: "center", fontWeight: 700, fontSize: 17, color: "var(--ink)", background: v === "_" ? "transparent" : "var(--surface)", border: v === "_" ? "1px dashed var(--border-strong)" : "1px solid var(--border-strong)" }}>{v === "_" ? "" : v}</span>)}
  </div>
);

export const HEURISTIC_PROBLEMS: Problem[] = [
  {
    id: "hr-a1", band: 1,
    statement: <><p style={{ margin: "0 0 8px" }}>The numbers beside the states are <M>h</M>. What are the true remaining costs from S, A and B to G? At how many states is the guess too high?</p>
      <GraphDraw g="S>A:2 S>B:3 A>B:1 A>G:6 B>G:4" at={{ S: [0, 1], A: [1.2, 0.1], B: [1.2, 1.9], G: [2.6, 1] }} noteSize={15} sub={(n) => HA1[n]} above={["A"]} unit={86} label="arrows S to A 2, S to B 3, A to B 1, A to G 6, B to G 4; guesses S 7, A 4, B 6, G 0" accent={PURPLE} /></>,
    answer: r`7,\ 5,\ 4,\ \ 1`, verify: "7, 5, 4, 1",
    solution: (
      <Solve
        idea={<>A <strong>heuristic</strong> is a guess of the remaining cost. It’s <strong>admissible</strong> if it’s never too high. To test that you need the true remaining costs. Work them out from the goal <strong>backwards</strong>, because each state builds on the ones after it.</>}
        steps={[
          { do: <>From B there’s only one way to G, and it costs</>, math: r`4` },
          { do: <>From A: straight for 6, or over B.</>, math: r`\min(6, \ 1 + 4) = 5` },
          { do: <>From S: over A or over B. Add the step to what’s left from there.</>, math: r`\min(2 + 5, \ 3 + 4) = 7` },
          { do: <>Compare each guess with the true cost. A guess above it is too high.</>, why: <><RowTable cols="state guess true high" rows="S 7 7 no | A 4 5 no | B 6 4 yes" /><MathBlock tight>{r`1`}</MathBlock></> },
        ]}
        check={<>A guess may be <strong>exactly</strong> right, as in S. That’s even the best. And one single state that’s too high is enough: then the whole heuristic isn’t admissible.</>}
      />
    ),
  },
  {
    id: "hr-a2", band: 1,
    statement: <>A step from <M>n</M> to <M>{r`n'`}</M> costs 3, and <M>{r`h(n) = 10`}</M>. What&rsquo;s the smallest <M>{r`h(n')`}</M> with which this step is consistent? In another heuristic, <M>{r`h(n')`}</M> is 5. By how much does <M>f</M> fall along this step?</>,
    answer: r`7,\ \ 2`, verify: "7, 2",
    solution: (
      <Solve
        idea={<><strong>Consistent</strong> means: along a step, the guess may fall by at most what the step costs. If at least 10 are left here, and I pay 3, then at least 7 are left there. As a formula: <M>{r`h(n) \le c + h(n')`}</M>.</>}
        steps={[
          { do: <>Consistent means: the guess falls by no more than the step costs.</>, math: r`10 \le 3 + h(n') \quad\Rightarrow\quad h(n') \ge 7` },
          { do: <>In the other heuristic: <M>{r`g`}</M> rises by 3, <M>{r`h`}</M> falls from 10 to 5.</>, math: r`3 - 5 = -2`, why: <>So <M>{r`f`}</M> falls by 2.</> },
        ]}
        check={<>Consistent means exactly that <M>{r`f = g + h`}</M> never falls along a step. And 5 lies 2 below the limit of 7: the same 2.</>}
      />
    ),
  },
  {
    id: "hr-a3", band: 1, many: true,
    statement: <>All costs are positive. Which are true?</>,
    options: opts(<><M>{r`h = 0`}</M> for every state is admissible.</>, <>Every consistent heuristic is admissible.</>, <>Every admissible heuristic is consistent.</>, <>The true remaining cost, used as a heuristic, is admissible.</>),
    verify: "A, B, D",
    solution: (
      <Solve
        idea={<>Two properties. <strong>Admissible</strong>: at no state is the guess higher than the true remaining cost. <strong>Consistent</strong>: along no step does the guess fall by more than the step costs. The second is a stronger demand.</>}
        choices={[
          <>No cost is below 0, so the true remaining cost is at least 0. The guess 0 is never too high. It’s safe, but it tells you nothing.</>,
          <>Add up the condition along a cheapest way to the goal: <M>{r`h`}</M> comes out as at most its cost.</>,
          <>Take a chain A, B, G with the costs 1 and 4, and the guesses 5 and 1. The true costs are 5 and 4, so neither is too high. But from A to B the guess falls by 4, for a step that costs 1.</>,
          <>“Admissible” means never <strong>above</strong> the true cost. Exactly right is allowed. It’s even the best guess there is.</>,
        ]}
        right="A, B, D"
        check={<>So if you’ve shown that a heuristic is consistent, you get admissible for free. The other way round you have to look again.</>}
      />
    ),
  },
  {
    id: "hr-a4", band: 1,
    statement: <><p style={{ margin: "0 0 4px" }}>In this puzzle you slide a tile into the empty place. The goal is 1 2 3 in the first row, 4 5 6 in the second, and 7 8 and the empty place in the third. How many tiles aren&rsquo;t in their place? And what do the Manhattan distances of all tiles to their places add up to?
      (The empty place doesn&rsquo;t count as a tile.)</p><Puzzle rows="1 3 6 | 5 _ 2 | 4 7 8" label="puzzle with the rows 1 3 6, 5 empty 2, 4 7 8" /></>,
    answer: r`7,\ \ 8`, verify: "7, 8",
    solution: (
      <Solve
        idea={<>Two classic guesses for a sliding puzzle. First: count the tiles that aren’t in their place. Second: for each tile, count rows plus columns to its place, and add up. The second knows more, so it’s never smaller.</>}
        steps={[
          { do: <>For each tile, count the rows and columns between its place and its goal.</>, why: <><RowTable cols="tile 1 2 3 4 5 6 7 8" rows="distance 0 2 1 1 1 1 1 1" /></> },
          { do: <>Tiles with a distance above 0.</>, math: r`7` },
          { do: <>All distances together.</>, math: r`0 + 2 + 6 \cdot 1 = 8`, why: <>The 2 stands in the second row, third column. Its place is the first row, second column: one up and one to the left.</> },
        ]}
        check={<>Why are both admissible? One move shifts one tile by one place. So it repairs at most one tile, and shortens the sum by at most 1. You need at least 7 moves, and even at least 8.</>}
      />
    ),
  },
  {
    id: "hr-a5", band: 1, many: true,
    statement: <><M>{r`h_1`}</M> and <M>{r`h_2`}</M> are admissible. Which of these are always admissible too?</>,
    options: opts(<M>{r`\max(h_1, h_2)`}</M>, <M>{r`\tfrac12h_1 + \tfrac12h_2`}</M>, <M>{r`h_1 + 1`}</M>, <M>{r`\min(h_1, h_2)`}</M>),
    verify: "A, B, D",
    solution: (
      <Solve
        idea={<>Both guesses are at most the true cost. So ask for each combination: can it get <strong>above</strong> the larger of the two? If not, it’s safe.</>}
        choices={[
          <>The larger of the two is always one of the two. Neither is ever too high, so the larger one isn’t either.</>,
          <>An average of two numbers never lies above the larger one. Both guesses are at most the true cost, so their average is as well.</>,
          <>At the goal the true cost is 0, and <M>{r`h_1 + 1 = 1`}</M> is too high.</>,
          <>The smaller of the two is one of the two, so it’s at most the true cost. It’s safe, but it guides the search less well than the larger one.</>,
        ]}
        right="A, B, D"
        check={<>Of the three safe ones, take the maximum. It lies closest to the truth, so A* skips the most. And it’s free: just work out both guesses.</>}
      />
    ),
  },
  {
    id: "hr-b1", band: 2,
    statement: <><p style={{ margin: "0 0 8px" }}>The numbers beside the states are <M>h</M>. At how many states is the guess too high? Along how many of the seven steps isn&rsquo;t it consistent?</p>
      <GraphDraw g="S>A:3 S>B:2 A>C:4 B>C:3 B>D:5 C>G:6 D>G:2" at={{ S: [0, 1], A: [1, 0.1], B: [1, 1.9], C: [2.2, 0.1], D: [2.2, 1.9], G: [3.3, 1] }} noteSize={15} sub={(n) => HB1[n]} above={["A", "C"]} unit={82} label="arrows S to A 3, S to B 2, A to C 4, B to C 3, B to D 5, C to G 6, D to G 2; guesses S 8, A 10, B 6, C 5, D 3, G 0" accent={PURPLE} /></>,
    answer: r`1,\ \ 2`, verify: "1, 2",
    solution: (
      <Solve
        idea={<>First the true costs, from the goal backwards. Then two separate tests. For “too high”, compare each guess with the true cost. For “consistent”, check each <strong>step</strong>: the guess may fall by at most what the step costs.</>}
        steps={[
          { do: <>Work out the true costs from the goal backwards.</>, math: r`D = 2, \quad C = 6, \quad B = \min(3 + 6, 5 + 2) = 7, \quad A = 4 + 6 = 10, \quad S = \min(3 + 10, 2 + 7) = 9` },
          { do: <>The guesses are S 8, A 10, B 6, C 5, D 3. Only D is too high (3 against 2).</>, math: r`1` },
          { do: <>Now the seven steps: how much does the guess fall, and what does the step cost?</>, why: <><RowTable cols="step falls costs fine" rows="S-A -2 3 yes | S-B 2 2 yes | A-C 5 4 no | B-C 1 3 yes | B-D 3 5 yes | C-G 5 6 yes | D-G 3 2 no" /><MathBlock tight>{r`2`}</MathBlock></> },
        ]}
        check={<>A guess that’s too high always breaks consistency somewhere on the way to the goal: here at D to G. The reverse isn’t true: A to C fails, and neither A nor C is too high.</>}
      />
    ),
  },
  {
    id: "hr-b2", band: 2,
    statement: <>On a grid without walls, a step left or right costs 2, and a step up or down costs 3. You&rsquo;re at (1, 2), and the goal is (6, 4), column first. What&rsquo;s the exact remaining cost? If you only know that every step costs at least 2, how high may a guess be that uses the number of
      steps?</>,
    answer: r`16,\ \ 14`, verify: "16, 14",
    solution: (
      <Solve
        idea={<>Count columns and rows separately, because they cost different amounts. For the second guess you know less, only that every step costs <strong>at least</strong> 2. Then you may only count 2 for each step.</>}
        steps={[
          { do: <>From (1, 2) to (6, 4): 5 columns and 2 rows.</>, math: r`5 \cdot 2 + 2 \cdot 3 = 16` },
          { do: <>If you only know that there are 7 steps, each costs at least 2.</>, math: r`7 \cdot 2 = 14` },
        ]}
        check={<>The plain number of steps, 7, would be admissible as well, only weaker. But the average price, <M>{r`7 \cdot 2.5 = 17.5`}</M>, would be too high: more than the true 16. Always use the <strong>smallest</strong> price.</>}
      />
    ),
  },
  {
    id: "hr-b3", band: 2, many: true,
    statement: <>A king on an endless chessboard may step to any of the 8 neighbouring fields, and every step costs 1. The goal is <M>{r`\Delta x`}</M> columns and <M>{r`\Delta y`}</M> rows away. Which are admissible?</>,
    options: opts(<><M>{r`\Delta x + \Delta y`}</M></>, <><M>{r`\max(\Delta x, \Delta y)`}</M></>, <><M>{r`\sqrt{\Delta x^2 + \Delta y^2}`}</M></>, <><M>{r`\tfrac12(\Delta x + \Delta y)`}</M></>),
    verify: "B, D",
    solution: (
      <Solve
        idea={<>A king may walk diagonally, and that costs only 1. So one step can bring him closer in columns <strong>and</strong> rows. A guess is admissible if it’s never more than the true number of steps. Test with the goal one step diagonally away.</>}
        choices={[
          <>Put the goal one step diagonally away. Then this guess says <M>{r`1 + 1 = 2`}</M>, but the king needs only 1 step. So it’s too high.</>,
          <>That’s exactly the number of steps: first diagonally, until one distance is used up, then straight.</>,
          <>It says <M>{r`\sqrt2 \approx 1.41`}</M>, and one step is enough. Too high.</>,
          <>One step changes the sum of the distances by at most 2. So he needs at least half of it.</>,
        ]}
        right="B, D"
        check={<>Surprising: even the straight line can be too high, if a diagonal step costs no more than a straight one. So a heuristic belongs to the rules of its problem. It isn’t good or bad by itself.</>}
      />
    ),
  },
  {
    id: "hr-b4", band: 2,
    statement: <>Along a way with five states, the costs so far are <M>{r`g = 0, 2, 5, 9, 12`}</M>, and the guesses are <M>{r`h = 12, 11, 7, 4, 0`}</M>. Along how many of the four steps isn&rsquo;t <M>h</M> consistent? If you may only raise the third guess, what&rsquo;s the smallest value that repairs the step into
      that state?</>,
    answer: r`2,\ \ 8`, verify: "2, 8",
    solution: (
      <Solve
        idea={<>Along the way, work out <M>{r`f = g + h`}</M>. The heuristic is consistent along a step exactly if <M>{r`f`}</M> doesn’t fall there. Then repair the third guess.</>}
        steps={[
          { do: <>Add <M>{r`g`}</M> and <M>{r`h`}</M> for each state.</>, why: <><RowTable cols="state 1 2 3 4 5" rows="g 0 2 5 9 12 | h 12 11 7 4 0 | f 12 13 12 13 12" /></> },
          { do: <><M>{r`f`}</M> falls from the second to the third state, and from the fourth to the fifth.</>, math: r`2` },
          { do: <>The step into the third state costs <M>{r`5 - 2 = 3`}</M>, and the guess before it was 11.</>, math: r`11 - 3 = 8` },
        ]}
        check={<>With 8, <M>{r`f`}</M> is <M>{r`5 + 8 = 13`}</M> there and doesn’t fall. The reasoning: if at least 11 are left, and I pay 3, at least 8 are left. So raising the guess like this is always safe. The last step can’t be repaired at the goal, where <M>{r`h`}</M> must be 0. There the 4 is too high: only 3 are left.</>}
      />
    ),
  },
  {
    id: "hr-b5", band: 2,
    statement: <><M>h</M> is admissible, and you use <M>{r`f = g + 2h`}</M>. The cheapest way costs 30. How much can the way that&rsquo;s found cost, at most? In another problem, the same method returns a way for 45. How much must the cheapest way cost there, at least?</>,
    answer: r`60,\ \ 22.5`, verify: "60, 22.5",
    solution: (
      <Solve
        idea={<>With <M>{r`f = g + W \cdot h`}</M> and an admissible <M>{r`h`}</M>, the way that’s found costs at most <M>{r`W`}</M> times the cheapest one. You give up some quality for speed, but there’s a limit to the damage. Read the rule in both directions.</>}
        steps={[
          { do: <>At most twice the cheapest.</>, math: r`2 \cdot 30 = 60` },
          { do: <>Turned round: the found way costs 45, so the cheapest costs at least</>, math: r`\frac{45}{2} = 22.5` },
        ]}
        check={<>Why does it hold? Until the goal is taken, some state of the best way is waiting, with <M>{r`g + 2h \le 2(g + h) \le 2C^*`}</M>. The goal is only taken if its own cost isn’t larger than that. In practice the result is usually far better than the limit.</>}
      />
    ),
  },
  {
    id: "hr-b6", band: 2, many: true,
    statement: <>A delivery robot drives through a warehouse with walls. It can carry one parcel at a time. You want an admissible guess of the time it still needs, and you get it by solving an easier problem exactly. Which easier problems are fine?</>,
    options: opts(<>It can drive through walls.</>, <>It can carry all parcels at once.</>, <>Every trip takes the usual detour of 20% longer.</>, <>It can drive diagonally at the same speed as before.</>),
    verify: "A, B, D",
    solution: (
      <Solve
        idea={<>To get a safe guess, solve an <strong>easier</strong> problem exactly. “Easier” has a precise meaning here: everything the real robot can do must still be allowed, at no higher price. Then the best time can only fall.</>}
        choices={[
          <>Every way the real robot can take is still allowed, at the same price. Some new ways through the walls are added. So the best time can only get shorter, and the guess is never too high.</>,
          <>It may carry one at a time, as before. It just doesn’t have to.</>,
          <>That <strong>adds</strong> something. On a trip without a detour the guess would be too high.</>,
          <>The robot may still drive all the straight ways, and the diagonal ones come on top. More freedom can only make the best time shorter, so the guess is safe.</>,
        ]}
        right="A, B, D"
        check={<>The question is never “is it realistic?” but “is every real solution still allowed?”. A robot that drives through walls is absurd, and it gives a perfect guess.</>}
      />
    ),
  },
  {
    id: "hr-b7", band: 2,
    statement: <>For a sliding puzzle you&rsquo;ve worked out two numbers. To bring the tiles 1 to 4 home, at least 7 moves <em>of those tiles</em> are needed. To bring the tiles 5 to 8 home, at least 6 moves <em>of those tiles</em>. How high may an admissible guess be that uses both? Now suppose the two numbers were
      9 and 11 instead, and counted <em>all</em> moves, whoever moves. How high may it be then?</>,
    answer: r`13,\ \ 11`, verify: "13, 11",
    solution: (
      <Solve
        idea={<>You may <strong>add</strong> two guesses if they count <strong>different</strong> things. If they might count the same moves, only the larger one is certain. So ask: could one move be counted in both?</>}
        steps={[
          { do: <>First case: each number counts moves of its own tiles. A move belongs to one tile, so nothing is counted twice.</>, math: r`7 + 6 = 13` },
          { do: <>Second case: both count all moves. The 9 may be contained in the 11.</>, math: r`\max(9, 11) = 11` },
        ]}
        check={<>The Manhattan distance of a whole puzzle is a sum of eight guesses, one for each tile. It’s allowed for the same reason. Such additive tables are how people solve very large puzzles.</>}
      />
    ),
  },
  {
    id: "hr-b8", band: 2,
    statement: <>All step costs are whole numbers, and an admissible heuristic says 6.2 for some state. What&rsquo;s the largest whole number that you may use instead? In another problem, all step costs are multiples of 5, and it says 12. What may you use there?</>,
    answer: r`7,\ \ 15`, verify: "7, 15",
    solution: (
      <Solve
        idea={<>An admissible guess says “at least so much”. If you also know which costs are <strong>possible</strong>, you can push it up to the next possible one, and it’s still at most the truth.</>}
        steps={[
          { do: <>Whole numbers, and at least 6.2.</>, math: r`7` },
          { do: <>Multiples of 5, and at least 12.</>, math: r`15` },
        ]}
        check={<>Normally you may only make an admissible guess smaller. Here you may make it larger, because the truth can’t lie between 6.2 and 7. That’s free information, and A* takes fewer states for it.</>}
      />
    ),
  },
  {
    id: "hr-c1", band: 3,
    statement: <>A heuristic is consistent. Between the states P and Q there&rsquo;s a step in both directions that costs 4, and <M>{r`h(P) = 9`}</M>. From Q, a single step for 6 leads to the goal. What&rsquo;s the smallest, and what&rsquo;s the largest possible value of <M>{r`h(Q)`}</M>?</>,
    hints: [<span key="1">Every step gives you one inequality. How many steps touch Q?</span>, <span key="2">P to Q gives a lower limit, Q to P an upper one, and Q to the goal another upper one.</span>],
    answer: r`5,\ \ 6`, verify: "5, 6",
    technique: "every step is an inequality, take the tightest",
    solution: (
      <Solve
        idea={<>Consistent holds along <strong>every</strong> step, and here there are three: from P to Q, from Q to P, and from Q to the goal (where the guess is 0). Each gives one condition on <M>{r`h(Q)`}</M>.</>}
        steps={[
          { do: <>P to Q: the guess may fall by at most 4.</>, math: r`9 \le 4 + h(Q) \quad\Rightarrow\quad h(Q) \ge 5` },
          { do: <>The step goes back as well. So from Q to P the same rule holds.</>, math: r`h(Q) \le 4 + 9 = 13` },
          { do: <>And there’s the step from Q to the goal, where the guess is 0.</>, math: r`h(Q) \le 6 + 0 = 6` },
          { do: <>Put all three limits together.</>, math: r`5 \le h(Q) \le 6` },
        ]}
        check={<>In words: if at least 9 are left at P, and Q is only 4 away, then at least 5 are left at Q. And from Q there’s a way for 6, so more would be too high. A consistent guess can’t jump.</>}
      />
    ),
  },
  {
    id: "hr-c2", band: 3,
    statement: <>On a road map, you&rsquo;ve worked out all distances from two towns, L and M, in advance. (All roads go both ways.) From L it&rsquo;s 6 to your place and 20 to the goal. From M it&rsquo;s 22 to your place and 5 to the goal. What&rsquo;s the best admissible guess you get from L alone? From M alone?</>,
    hints: [<span key="1">You could go from L to the goal by your place. What does that say about the rest of your way?</span>, <span key="2">The direct 20 can&rsquo;t be longer than <M>{r`6 + \text{rest}`}</M>.</span>],
    answer: r`14,\ \ 17`, verify: "14, 17",
    technique: "a detour can't be shorter than the direct way",
    solution: (
      <Solve
        idea={<>A detour is never shorter than the direct way. That’s the <strong>triangle rule</strong>. Use it with the two towns: the way from L to the goal <strong>over your place</strong> is at least the direct 20. The way from M to your place <strong>over the goal</strong> is at least the direct 22.</>}
        steps={[
          { do: <>From L, the way to the goal is at most the way to you plus the rest. So</>, math: r`20 \le 6 + \text{rest} \quad\Rightarrow\quad \text{rest} \ge 14` },
          { do: <>From M: goal 5, and then back to your place.</>, math: r`22 \le 5 + \text{rest} \quad\Rightarrow\quad \text{rest} \ge 17` },
        ]}
        check={<>Both are safe, so use the larger one, 17. With a few well-placed towns, this is how route planners get their guesses. It works on any graph, even where there’s no map with straight lines.</>}
      />
    ),
  },
  {
    id: "hr-c3", band: 3, many: true,
    statement: <>A* opens states again when it finds a cheaper way to them. The cheapest way costs <M>{r`C^*`}</M>, and there&rsquo;s only one cheapest way. Which are always true?</>,
    hints: [<span key="1">In the proof that A* is right, for which states was <M>{r`h \le h^*`}</M> needed?</span>, <span key="2">Only for those on a cheapest way. The others may be as high as you like.</span>],
    options: opts(<>If the only guesses that are too high belong to states off the cheapest way, the answer is still the cheapest.</>, <>If the guess is too high at a state on the cheapest way, the answer is wrong.</>, <>If no guess is too high by more than 3, the answer costs at most <M>{r`C^* + 3`}</M>.</>, <>If <M>h</M> is admissible but not consistent, the answer is still the cheapest.</>),
    verify: "A, C, D",
    technique: "look at what the proof really uses",
    solution: (
      <Solve
        idea={<>Go through the proof that A* works: until the goal is taken, some state <strong>on the cheapest way</strong> is waiting, and its <M>{r`f`}</M> is at most <M>{r`C^*`}</M> (the cost of that way), if its guess isn’t too high. See where each statement touches this.</>}
        choices={[
          <>The proof only follows states on the cheapest way. A guess that’s too high elsewhere merely delays states you don’t need.</>,
          <>It <strong>can</strong> lead to a wrong answer, but it doesn’t have to. If all other ways are dearer still, the best one wins anyway.</>,
          <>Then some state on the best way waits with <M>{r`f \le C^* + 3`}</M>. Nothing dearer is taken before it.</>,
          <>That’s the theorem for admissible guesses, with opening states again.</>,
        ]}
        right="A, C, D"
        check={<>For B take a graph with a single way to the goal. Whatever <M>{r`h`}</M> says, that’s the way it finds. “Can go wrong” and “goes wrong” are different claims.</>}
      />
    ),
  },
  {
    id: "hr-c4", band: 3,
    statement: <>Numbers stand in a row, and 7 of them are in the wrong place. If one move swaps any two numbers, what&rsquo;s the largest admissible guess that you can justify by counting wrong places alone? And if one move may rearrange any three numbers as you like?</>,
    hints: [<span key="1">How many wrong places can a single move repair, at best?</span>, <span key="2">2 with a swap, 3 with the other move. Then divide, and round in the right direction.</span>],
    answer: r`4,\ \ 3`, verify: "4, 3",
    technique: "how much can one move repair?",
    solution: (
      <Solve
        idea={<>Ask how much <strong>one</strong> move can achieve at most. Divide what’s to be done by that. A number of moves is whole, so round up.</>}
        steps={[
          { do: <>A swap puts at most 2 numbers in place.</>, math: r`\frac{7}{2} = 3.5 \quad\Rightarrow\quad 4` },
          { do: <>Rearranging three puts at most 3 in place.</>, math: r`\frac{7}{3} \approx 2.3 \quad\Rightarrow\quad 3` },
        ]}
        check={<>“7 are wrong, so 7 moves” would be too high, since a swap can repair two at once. The same trick for a cube in which each turn moves 8 corners: divide the corner distances by 8.</>}
      />
    ),
  },
];
