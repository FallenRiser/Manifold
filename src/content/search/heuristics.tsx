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
      <>
        <p>Start at the goal and work back. From B it&rsquo;s 4. From A it&rsquo;s the smaller of 6 and <M>{r`1 + 4 = 5`}</M>. From S, the smaller of <M>{r`2 + 5 = 7`}</M> and <M>{r`3 + 4 = 7`}</M>.</p>
        <p>Compare: S 7 of 7, A 4 of 5, B 6 of 4. Only B is too high.</p>
        <p><strong>Check:</strong> a guess may be exactly right, as in S. One state that&rsquo;s too high is enough, and the whole heuristic isn&rsquo;t admissible.</p>
      </>
    ),
  },
  {
    id: "hr-a2", band: 1,
    statement: <>A step from <M>n</M> to <M>{r`n'`}</M> costs 3, and <M>{r`h(n) = 10`}</M>. What&rsquo;s the smallest <M>{r`h(n')`}</M> with which this step is consistent? In another heuristic, <M>{r`h(n')`}</M> is 5. By how much does <M>f</M> fall along this step?</>,
    answer: r`7,\ \ 2`, verify: "7, 2",
    solution: (
      <>
        <MathBlock>{r`h(n) \le 3 + h(n') \;\Rightarrow\; h(n') \ge 7.`}</MathBlock>
        <p>With 5, <M>g</M> grows by 3 and <M>h</M> falls by 5. So <M>f</M> falls by 2.</p>
        <p><strong>Check:</strong> consistent means exactly that <M>f</M> never falls along a step. And 5 is 2 below the limit of 7, the same 2.</p>
      </>
    ),
  },
  {
    id: "hr-a3", band: 1, many: true,
    statement: <>All costs are positive. Which are true?</>,
    options: opts(<><M>{r`h = 0`}</M> for every state is admissible.</>, <>Every consistent heuristic is admissible.</>, <>Every admissible heuristic is consistent.</>, <>The true remaining cost, used as a heuristic, is admissible.</>),
    verify: "A, B, D",
    solution: (
      <>
        <p>A: a cost can&rsquo;t be below 0. B: add up the condition along a cheapest way to the goal, and <M>h</M> comes out as at most its cost. D: &ldquo;never too high&rdquo; allows &ldquo;exactly right&rdquo;.</p>
        <p><strong>C</strong>: take the chain A, B, G with costs 1 and 4, and <M>{r`h(A) = 5`}</M>, <M>{r`h(B) = 1`}</M>. Neither is too high (5 and 4 are the true costs). But from A to B the guess falls by 4, for a step that costs 1.</p>
        <p><strong>Check:</strong> so consistent is the stronger property. If you&rsquo;ve shown it, you get admissible for free.</p>
      </>
    ),
  },
  {
    id: "hr-a4", band: 1,
    statement: <><p style={{ margin: "0 0 4px" }}>In this puzzle you slide a tile into the empty place. The goal is 1 2 3 in the first row, 4 5 6 in the second, and 7 8 and the empty place in the third. How many tiles aren&rsquo;t in their place? And what do the Manhattan distances of all tiles to their places add up to?
      (The empty place doesn&rsquo;t count as a tile.)</p><Puzzle rows="1 3 6 | 5 _ 2 | 4 7 8" label="puzzle with the rows 1 3 6, 5 empty 2, 4 7 8" /></>,
    answer: r`7,\ \ 8`, verify: "7, 8",
    solution: (
      <>
        <p>Only the 1 is in its place, so 7 are not.</p>
        <p>The distances: 2 must go one up and one to the left, so 2. The tiles 3, 4, 5, 6, 7 and 8 are each one step away. Together <M>{r`2 + 6 = 8`}</M>.</p>
        <p><strong>Check:</strong> the second number is always at least as large as the first, because a tile that isn&rsquo;t in its place is at least 1 away.</p>
      </>
    ),
  },
  {
    id: "hr-a5", band: 1, many: true,
    statement: <><M>{r`h_1`}</M> and <M>{r`h_2`}</M> are admissible. Which of these are always admissible too?</>,
    options: opts(<M>{r`\max(h_1, h_2)`}</M>, <M>{r`\tfrac12h_1 + \tfrac12h_2`}</M>, <M>{r`h_1 + 1`}</M>, <M>{r`\min(h_1, h_2)`}</M>),
    verify: "A, B, D",
    solution: (
      <>
        <p>Both numbers are at most the true cost. So the larger one is, the smaller one is, and an average lies between them.</p>
        <p><strong>C</strong>: at the goal the true cost is 0, and <M>{r`h_1 + 1 = 1`}</M>. Where <M>{r`h_1`}</M> is exactly right, it&rsquo;s too high as well.</p>
        <p><strong>Check:</strong> of the three, take the maximum. It&rsquo;s the closest to the truth, and lets A* skip the most.</p>
      </>
    ),
  },
  {
    id: "hr-b1", band: 2,
    statement: <><p style={{ margin: "0 0 8px" }}>The numbers beside the states are <M>h</M>. At how many states is the guess too high? Along how many of the seven steps isn&rsquo;t it consistent?</p>
      <GraphDraw g="S>A:3 S>B:2 A>C:4 B>C:3 B>D:5 C>G:6 D>G:2" at={{ S: [0, 1], A: [1, 0.1], B: [1, 1.9], C: [2.2, 0.1], D: [2.2, 1.9], G: [3.3, 1] }} noteSize={15} sub={(n) => HB1[n]} above={["A", "C"]} unit={82} label="arrows S to A 3, S to B 2, A to C 4, B to C 3, B to D 5, C to G 6, D to G 2; guesses S 8, A 10, B 6, C 5, D 3, G 0" accent={PURPLE} /></>,
    answer: r`1,\ \ 2`, verify: "1, 2",
    solution: (
      <>
        <p>True costs, from the goal back: D 2, C 6, B <M>{r`\min(3 + 6,\ 5 + 2) = 7`}</M>, A 10, S <M>{r`\min(3 + 10,\ 2 + 7) = 9`}</M>. The guesses are 3, 5, 6, 10 and 8. Only D is too high.</p>
        <p>Now each step, <M>{r`h(n) \le \text{cost} + h(n')`}</M>: S to A <M>{r`8 \le 13`}</M>, S to B <M>{r`8 \le 8`}</M>, B to C <M>{r`6 \le 8`}</M>, B to D <M>{r`6 \le 8`}</M>, C to G <M>{r`5 \le 6`}</M>. Two fail: A to C, <M>{r`10 > 9`}</M>, and D to G, <M>{r`3 > 2`}</M>.</p>
        <p><strong>Check:</strong> a guess that&rsquo;s too high always breaks consistency somewhere on the way to the goal. The reverse isn&rsquo;t true: A to C fails, and neither A nor C is too high.</p>
      </>
    ),
  },
  {
    id: "hr-b2", band: 2,
    statement: <>On a grid without walls, a step left or right costs 2, and a step up or down costs 3. You&rsquo;re at (1, 2), and the goal is (6, 4), column first. What&rsquo;s the exact remaining cost? If you only know that every step costs at least 2, how high may a guess be that uses the number of
      steps?</>,
    answer: r`16,\ \ 14`, verify: "16, 14",
    solution: (
      <>
        <p>5 columns and 2 rows: <M>{r`5 \cdot 2 + 2 \cdot 3 = 16`}</M>. With 7 steps of at least 2 each, it&rsquo;s 14.</p>
        <p><strong>Check:</strong> the plain number of steps, 7, would be admissible as well. It would only be a weaker guess. And multiplying by the average cost, <M>{r`7 \cdot 2.5 = 17.5`}</M>, would be too high.</p>
      </>
    ),
  },
  {
    id: "hr-b3", band: 2, many: true,
    statement: <>A king on an endless chessboard may step to any of the 8 neighbouring fields, and every step costs 1. The goal is <M>{r`\Delta x`}</M> columns and <M>{r`\Delta y`}</M> rows away. Which are admissible?</>,
    options: opts(<><M>{r`\Delta x + \Delta y`}</M></>, <><M>{r`\max(\Delta x, \Delta y)`}</M></>, <><M>{r`\sqrt{\Delta x^2 + \Delta y^2}`}</M></>, <><M>{r`\tfrac12(\Delta x + \Delta y)`}</M></>),
    verify: "B, D",
    solution: (
      <>
        <p>B is exactly the number of steps he needs: diagonal steps first, then straight ones. D: a step changes <M>{r`\Delta x + \Delta y`}</M> by at most 2, so he needs at least half of it.</p>
        <p><strong>A</strong> and <strong>C</strong>: for <M>{r`\Delta x = \Delta y = 1`}</M> one step is enough, and they say 2 and 1.41.</p>
        <p><strong>Check:</strong> even the straight-line distance can be too high, if a diagonal step costs no more than a straight one. A heuristic belongs to the rules of its problem. It isn&rsquo;t good or bad by itself.</p>
      </>
    ),
  },
  {
    id: "hr-b4", band: 2,
    statement: <>Along a way with five states, the costs so far are <M>{r`g = 0, 2, 5, 9, 12`}</M>, and the guesses are <M>{r`h = 12, 11, 7, 4, 0`}</M>. Along how many of the four steps isn&rsquo;t <M>h</M> consistent? If you may only raise the third guess, what&rsquo;s the smallest value that repairs the step into
      that state?</>,
    answer: r`2,\ \ 8`, verify: "2, 8",
    solution: (
      <>
        <p>Look at <M>{r`f = g + h`}</M>: 12, 13, 12, 13, 12. It falls twice, from the second to the third state and from the fourth to the fifth.</p>
        <p>The second step costs 3, so the third guess must be at least <M>{r`11 - 3 = 8`}</M>.</p>
        <p><strong>Check:</strong> with 8, <M>f</M> is 13 there and doesn&rsquo;t fall. If 11 was a promise that at least 11 are left, then after paying 3 at least 8 are left. So you may always raise a guess like that, and it stays admissible. The last step can&rsquo;t be repaired at the goal, where <M>h</M> must be 0. There the
          4 is too high: only 3 are left.</p>
      </>
    ),
  },
  {
    id: "hr-b5", band: 2,
    statement: <><M>h</M> is admissible, and you use <M>{r`f = g + 2h`}</M>. The cheapest way costs 30. How much can the way that&rsquo;s found cost, at most? In another problem, the same method returns a way for 45. How much must the cheapest way cost there, at least?</>,
    answer: r`60,\ \ 22.5`, verify: "60, 22.5",
    solution: (
      <>
        <p>With the weight <M>W</M>, the result costs at most <M>{r`W \cdot C^*`}</M>: <M>{r`2 \cdot 30 = 60`}</M>. Turned round, <M>{r`C^* \ge \tfrac{45}2 = 22.5`}</M>.</p>
        <p><strong>Check:</strong> why? Until the goal is taken, some state on the best way is waiting with <M>{r`g + 2h \le 2(g + h) \le 2C^*`}</M>. The goal is only taken if its own cost isn&rsquo;t larger than that. In practice the result is usually far better than the limit.</p>
      </>
    ),
  },
  {
    id: "hr-b6", band: 2, many: true,
    statement: <>A delivery robot drives through a warehouse with walls. It can carry one parcel at a time. You want an admissible guess of the time it still needs, and you get it by solving an easier problem exactly. Which easier problems are fine?</>,
    options: opts(<>It can drive through walls.</>, <>It can carry all parcels at once.</>, <>Every trip takes the usual detour of 20% longer.</>, <>It can drive diagonally at the same speed as before.</>),
    verify: "A, B, D",
    solution: (
      <>
        <p>Each of these gives the robot more freedom. Everything it could do before is still allowed, so the best time can only fall.</p>
        <p><strong>C</strong> adds something that the real robot may not need. On a trip without detours, the guess would be too high.</p>
        <p><strong>Check:</strong> the question is never &ldquo;is it realistic?&rdquo; but &ldquo;is every real solution still allowed, at no higher price?&rdquo;.</p>
      </>
    ),
  },
  {
    id: "hr-b7", band: 2,
    statement: <>For a sliding puzzle you&rsquo;ve worked out two numbers. To bring the tiles 1 to 4 home, at least 7 moves <em>of those tiles</em> are needed. To bring the tiles 5 to 8 home, at least 6 moves <em>of those tiles</em>. How high may an admissible guess be that uses both? Now suppose the two numbers were
      9 and 11 instead, and counted <em>all</em> moves, whoever moves. How high may it be then?</>,
    answer: r`13,\ \ 11`, verify: "13, 11",
    solution: (
      <>
        <p>In the first case, no move is counted twice, because a move belongs to one tile. So you may add: <M>{r`7 + 6 = 13`}</M>.</p>
        <p>In the second case, the 9 and the 11 may be the same moves. Then only the larger one is certain: 11.</p>
        <p><strong>Check:</strong> the Manhattan distance of a whole puzzle is a sum of eight guesses, one for each tile. It&rsquo;s allowed for the same reason.</p>
      </>
    ),
  },
  {
    id: "hr-b8", band: 2,
    statement: <>All step costs are whole numbers, and an admissible heuristic says 6.2 for some state. What&rsquo;s the largest whole number that you may use instead? In another problem, all step costs are multiples of 5, and it says 12. What may you use there?</>,
    answer: r`7,\ \ 15`, verify: "7, 15",
    solution: (
      <>
        <p>The true cost is a whole number and at least 6.2, so at least 7. In the second problem it&rsquo;s a multiple of 5 and at least 12, so at least 15.</p>
        <p><strong>Check:</strong> normally you may only make an admissible guess smaller. But if you know more about the possible costs, you may push it up to the next one. That&rsquo;s free information, and A* takes fewer states for it.</p>
      </>
    ),
  },
  {
    id: "hr-c1", band: 3,
    statement: <>A heuristic is consistent. Between the states P and Q there&rsquo;s a step in both directions that costs 4, and <M>{r`h(P) = 9`}</M>. From Q, a single step for 6 leads to the goal. What&rsquo;s the smallest, and what&rsquo;s the largest possible value of <M>{r`h(Q)`}</M>?</>,
    hints: [<span key="1">Every step gives you one inequality. How many steps touch Q?</span>, <span key="2">P to Q gives a lower limit, Q to P an upper one, and Q to the goal another upper one.</span>],
    answer: r`5,\ \ 6`, verify: "5, 6",
    technique: "every step is an inequality, take the tightest",
    solution: (
      <>
        <MathBlock>{r`9 \le 4 + h(Q), \qquad h(Q) \le 4 + 9, \qquad h(Q) \le 6 + 0.`}</MathBlock>
        <p>So <M>{r`h(Q)`}</M> lies between 5 and 6.</p>
        <p><strong>Check:</strong> the guess at P already tells you something about Q. If at least 9 are left at P, and Q is only 4 away, then at least 5 are left at Q. A consistent guess can&rsquo;t jump.</p>
      </>
    ),
  },
  {
    id: "hr-c2", band: 3,
    statement: <>On a road map, you&rsquo;ve worked out all distances from two towns, L and M, in advance. (All roads go both ways.) From L it&rsquo;s 6 to your place and 20 to the goal. From M it&rsquo;s 22 to your place and 5 to the goal. What&rsquo;s the best admissible guess you get from L alone? From M alone?</>,
    hints: [<span key="1">You could go from L to the goal by your place. What does that say about the rest of your way?</span>, <span key="2">The direct 20 can&rsquo;t be longer than <M>{r`6 + \text{rest}`}</M>.</span>],
    answer: r`14,\ \ 17`, verify: "14, 17",
    technique: "a detour can't be shorter than the direct way",
    solution: (
      <>
        <MathBlock>{r`20 \le 6 + \text{rest} \;\Rightarrow\; \text{rest} \ge 14, \qquad 22 \le 5 + \text{rest} \;\Rightarrow\; \text{rest} \ge 17.`}</MathBlock>
        <p>The first goes from L to the goal over your place. The second goes from M to your place over the goal.</p>
        <p><strong>Check:</strong> use the larger one, 17. With a few well-placed towns, this is how route planners get their guesses. It works on any graph, even where there&rsquo;s no map with straight lines.</p>
      </>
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
      <>
        <p>A: the proof only follows the states on the cheapest way. A guess that&rsquo;s too high elsewhere only delays states that you don&rsquo;t need. C: then some state on the best way waits with <M>{r`f \le C^* + 3`}</M>, and nothing dearer is taken before it. D is the theorem for admissible guesses, with
          opening again.</p>
        <p><strong>B</strong>: a guess that&rsquo;s too high <em>can</em> lead to a wrong answer, but it doesn&rsquo;t have to. If every other way is dearer still, the best one wins all the same.</p>
        <p><strong>Check:</strong> for B, take a graph with a single way to the goal. Whatever <M>h</M> says, that&rsquo;s the way it finds.</p>
      </>
    ),
  },
  {
    id: "hr-c4", band: 3,
    statement: <>Numbers stand in a row, and 7 of them are in the wrong place. If one move swaps any two numbers, what&rsquo;s the largest admissible guess that you can justify by counting wrong places alone? And if one move may rearrange any three numbers as you like?</>,
    hints: [<span key="1">How many wrong places can a single move repair, at best?</span>, <span key="2">2 with a swap, 3 with the other move. Then divide, and round in the right direction.</span>],
    answer: r`4,\ \ 3`, verify: "4, 3",
    technique: "how much can one move repair?",
    solution: (
      <>
        <MathBlock>{r`\tfrac72 = 3.5 \;\to\; 4, \qquad \tfrac73 \approx 2.3 \;\to\; 3.`}</MathBlock>
        <p>A number of moves is whole, so you may round up.</p>
        <p><strong>Check:</strong> &ldquo;7 are wrong, so 7 moves&rdquo; is too high: a swap can repair two at once. Divide by the most that one move can achieve, and the guess is safe. For a cube in which each turn moves 8 corners, you&rsquo;d divide the corner distances by 8.</p>
      </>
    ),
  },
];
