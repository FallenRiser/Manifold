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
import { SearchDialLab } from "@/components/labs/SearchDialLab";
import { PYTHON_SETUP } from "@/lib/runtimeSetup";
import { ASTAR_PROBLEMS } from "@/content/search/astar";

export const metadata = {
  title: "Greedy search and A* — Manifold",
  description:
    "Add a guess of what's still to come, and a search stops looking behind itself. Greedy best-first search, A* step by step with its waiting list, ties, states that have to be opened again, iterative deepening A*, and hill climbing. A lab, four worked examples and a graded problem set.",
};

const PURPLE = "var(--c-theory)";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const r = String.raw;

const HW: Record<string, number> = { S: 11, A: 10, B: 9, C: 6, D: 7, E: 4, G: 0 };
const H3: Record<string, number> = { S: 5, A: 4, B: 1, G: 0 };
const G1 = "S>A:1 S>B:4 S>C:6 A>D:7 B>D:6 B>E:5 C>E:5 D>G:7 E>G:4";

const Map1 = () => (
  <GraphDraw g={G1} at={{ S: [0, 1], A: [1, 0], B: [1, 1], C: [1, 2], D: [2.3, 0.3], E: [2.3, 1.7], G: [3.4, 1] }} noteSize={15} sub={(n) => HW[n]} above={["A", "D"]} unit={82}
    label="arrows S to A 1, S to B 4, S to C 6, A to D 7, B to D 6, B to E 5, C to E 5, D to G 7, E to G 4; guesses S 11, A 10, B 9, C 6, D 7, E 4, G 0" accent={PURPLE} />
);

export default function AStarPage() {
  return (
    <article>
      <LessonHeader
        chips={["Search & reasoning", "Core idea"]}
        title={<>Greedy search and A*</>}
        intro={<>You&rsquo;re driving south, to a town 400 km away. Uniform cost search also checks every town within 400 km to the north. You know that&rsquo;s silly, because you&rsquo;ve seen a map. Tell the search what you know.</>}
      />

      <div className="lesson">
        <h2>A guess of what&rsquo;s still to come</h2>
        <p>
          Give each state <M>n</M> a number <M>{r`h(n)`}</M>: a guess of what the rest of the way costs from there. That&rsquo;s called a <strong>heuristic</strong>. On a map, take the straight-line distance to the goal. On a grid without diagonal steps, take the{" "}
          <em>Manhattan distance</em>, columns plus rows. At the goal itself, <M>{r`h = 0`}</M>.
        </p>
        <p>
          A guess is only a guess. It knows nothing of walls and detours. What makes a good one is the <Link href="/learn/search-and-reasoning/heuristics" style={link}>next page</Link>. Here you&rsquo;ll see what to do with it.
        </p>

        <h2>Greedy: always towards the goal</h2>
        <p>
          <strong>Greedy best-first search</strong> takes the waiting state with the smallest <M>h</M>, the one that looks nearest to the goal. If the guess is good, that&rsquo;s very quick. But it never asks what it has spent so far. It runs into dead ends that point the right way, and it
          accepts expensive steps without noticing. So the way it finds may not be the cheapest.
        </p>

        <h2>A*: what you&rsquo;ve paid, plus what&rsquo;s left</h2>
        <p>
          <Link href="/learn/search-and-reasoning/uniform-cost-and-deepening" style={link}>Uniform cost search</Link> looks only back, at the cost so far, <M>{r`g(n)`}</M>. Greedy search looks only ahead, at <M>{r`h(n)`}</M>. <strong>A*</strong> (say &ldquo;A star&rdquo;) adds the two:
        </p>
        <MathBlock>{r`f(n) = g(n) + h(n).`}</MathBlock>
        <p>
          <strong><M>{r`f(n)`}</M> is a guess of the whole trip, from the start over <M>n</M> to the goal.</strong> Always take the state with the smallest <M>f</M>. A town to the north has a small <M>g</M>, but a large <M>h</M>, so it waits, and usually its turn never comes.
        </p>
        <p>Everything else stays as in uniform cost search. A cheaper way to a waiting state replaces the dearer one, and the goal is tested when it&rsquo;s taken.</p>

        <PredictPrompt
          accent={PURPLE}
          prompt={<>You put a weight on the guess: <M>{r`f = g + W \cdot h`}</M>. With a large <M>W</M> the search trusts the guess more and more. What happens?</>}
          options={["It takes fewer cells, and the way may get longer", "It takes fewer cells, and the way stays the shortest", "It takes more cells", "Nothing changes, because the order of h stays the same"]}
          nudge="Locked in. That's the slider in the lab."
        />

        <LabFrame
          accent={PURPLE}
          tryThis={<>Start with <strong>W = 0</strong> and move the slider to the right. Watch how many cells are coloured, and the number of steps. Where does the way stop being the shortest? Then clear all walls, and compare 0 with 1.</>}
          insight={<>With W = 0 the search spreads out like water, 69 cells, and with W = 1 it needs 33 and still finds a shortest way, 12 steps. Trust the guess more, and it takes 28, then 23 cells, but the way has 14 and then 16 steps. Without walls the guess is exactly right, and A* walks straight to
            the goal.</>}
        >
          <SearchDialLab />
        </LabFrame>

        <h2>What A* looks at, and what it skips</h2>
        <p>
          Let <M>{r`C^*`}</M> be the cost of the cheapest way, and suppose that <M>h</M> never guesses too high. Then <M>f</M> never overestimates a trip either. So if you can walk to a state and <M>f</M> stays below <M>{r`C^*`}</M> all the way, it must be looked at, since a cheaper trip might be hiding there. States with{" "}
          <M>f</M> above <M>{r`C^*`}</M> are never taken. And among those with exactly <M>{r`C^*`}</M>, <strong>ties decide</strong>. It pays to prefer the smaller <M>h</M>, because that state is further along.
        </p>
        <p>
          The better the guess, the larger <M>f</M> is for the states off the way, and the fewer of them are taken. With <M>{r`h = 0`}</M> you&rsquo;re back at uniform cost search. With a perfect <M>h</M>, only states on cheapest ways are taken.
        </p>

        <h2>When a finished state has to come back</h2>
        <p>
          In uniform cost search, a taken state is final. In A* that&rsquo;s only so if the guess behaves: along a step, <M>h</M> may not fall by more than the step costs. (The next page calls that <em>consistent</em>.) If it does fall faster, a state can be taken early by an expensive way, and a cheaper
          way to it turns up later. Then you have two choices:
        </p>
        <ul>
          <li><strong>Open it again:</strong> put it back on the list with the lower cost. Then the answer is still the cheapest, as long as <M>h</M> never guesses too high.</li>
          <li><strong>Never look again:</strong> simpler, but the answer can be wrong.</li>
        </ul>

        <h2>The same with little memory</h2>
        <p>
          A* keeps every state it has seen, and that&rsquo;s what stops it on large problems. <strong>Iterative deepening A*</strong> does what iterative deepening did, with a limit on <M>f</M> instead of the depth. The first limit is <M>{r`h(\text{start})`}</M>. Search depth-first, and don&rsquo;t take any state whose{" "}
          <M>f</M> is above the limit. If the goal isn&rsquo;t found, the new limit is the smallest <M>f</M> that was too large, and you start again. It needs memory only for one path, and finds a cheapest way if <M>h</M> never guesses too high.
        </p>

        <h2>If only the goal counts, climb</h2>
        <p>
          Sometimes the way doesn&rsquo;t matter, only the place: a good timetable, a good arrangement. Then you can drop the list altogether. <strong>Hill climbing</strong> keeps a single state, and moves to its best neighbour as long as that&rsquo;s better. It&rsquo;s quick, and it gets stuck on the
          first hill it climbs, or on a flat stretch where no neighbour is better. Two remedies: start again from several random places, or allow a step down now and then, often at first and rarely later. The second is called <em>simulated annealing</em>.{" "}
          <Link href="/learn/linear-regression/roll-downhill" style={link}>Gradient descent</Link> is hill climbing turned upside down.
        </p>

        <Callout color={PURPLE} title="Two mistakes that are easy to make">
          <ul style={{ marginBottom: 0 }}>
            <li><strong>Adding up <M>h</M> along the way.</strong> <M>g</M> collects the costs of the edges. <M>h</M> is used once, for the state you&rsquo;re in, and never again.</li>
            <li><strong>Stopping when the goal is listed.</strong> Wait until it has the smallest <M>f</M> of all.</li>
          </ul>
        </Callout>

        <CodeBlock setup={PYTHON_SETUP} fromScratch={codeStar} />
        <CodeOutput>{outStar}</CodeOutput>
        <p>One function, three searches. Only the number that orders the list is different. The graph is the one from the first example below.</p>

        <h2>Four worked examples</h2>

        <Worked
          n={1}
          accent={PURPLE}
          verify="15, 4, 13, 6"
          title="Greedy against A*"
          technique="the same list, ordered by h or by g + h"
          given={<><p style={{ margin: "0 0 8px" }}>The numbers beside the states are <M>h</M>. What does greedy search&rsquo;s way from S to G cost, and how many states does it take, G included? The same two numbers for A*?</p><Map1 /></>}
          read={<>Two traces on one graph.</>}
          plan={<>For A*, write <M>{r`g + h`}</M> beside each waiting state, and correct it when a cheaper way turns up.</>}
          steps={[
            { why: <><strong>Greedy.</strong> From S: A 10, B 9, C 6. Take C, then E (4), then G (0). The way S, C, E, G costs <M>{r`6 + 5 + 4 = 15`}</M>, and 4 states were taken.</> },
            { why: <><strong>A*.</strong> From S: A <M>{r`1 + 10 = 11`}</M>, B <M>{r`4 + 9 = 13`}</M>, C <M>{r`6 + 6 = 12`}</M>.</> },
            { why: <>Take A (11): D <M>{r`8 + 7 = 15`}</M>. Take C (12): E <M>{r`11 + 4 = 15`}</M>.</> },
            { why: <>Take B (13): over B, E costs only 9, so <M>{r`9 + 4 = 13`}</M>. D would cost 10, more than its 8, so it stays.</> },
            { why: <>Take E (13): G <M>{r`13 + 0 = 13`}</M>. Take G. The way is S, B, E, G.</> },
          ]}
          answer={<>Greedy: 15, with 4 states. A*: 13, with 6 states.</>}
          check={<>All ways: over A and D 15, over B and D 17, over B and E 13, over C and E 15. So 13 is right.</>}
          trap={<>Leaving E at 15 because it was already on the list. A waiting state always gets the cheaper of its two costs.</>}
        />

        <Worked
          n={2}
          accent={PURPLE}
          verify="81, 46, 31"
          title="Counting what the guess saves"
          technique="states with f below the best cost"
          given={<>In a graph, the cheapest way costs 40. 80 other states can be reached for less than 40. With a consistent guess, 45 of them have <M>{r`g + h < 40`}</M>, and no state except the goal has exactly 40. With a better consistent guess, only 30 have. How many states does uniform cost search take, G included? And A* with the
            first and with the second guess?</>}
          read={<>No graph, only counts. What does each search have to look at?</>}
          plan={<>Uniform cost search takes everything with <M>{r`g < 40`}</M>, A* everything with <M>{r`f < 40`}</M>, and then the goal.</>}
          steps={[
            { math: r`80 + 1 = 81`, why: <>All states cheaper than the goal, and the goal.</> },
            { math: r`45 + 1 = 46`, why: <>The others have <M>f</M> above 40, so their turn never comes.</> },
            { math: r`30 + 1 = 31`, why: <>A larger guess that&rsquo;s still not too high pushes more states above 40.</> },
          ]}
          answer={<>81, 46 and 31.</>}
          check={<>All three find a way of cost 40. A guess changes the work, not the answer, as long as it doesn&rsquo;t guess too high.</>}
          trap={<>Thinking that A* only takes the states on the best way. That needs a perfect guess.</>}
        />

        <Worked
          n={3}
          accent={PURPLE}
          verify="7, 6"
          title="A state that comes back"
          technique="open it again if a cheaper way turns up"
          given={<><p style={{ margin: "0 0 8px" }}>The numbers beside the states are <M>h</M>. What does the way of A* cost if a taken state is never looked at again? And if it&rsquo;s opened again when a cheaper way turns up?</p>
            <GraphDraw g="S>A:1 S>B:3 A>B:1 B>G:4" at={{ S: [0, 1], A: [1, 0], B: [2, 1], G: [3.2, 1] }} noteSize={15} sub={(n) => H3[n]} above={["A"]} unit={82} label="arrows S to A 1, S to B 3, A to B 1, B to G 4; guesses S 5, A 4, B 1, G 0" accent={PURPLE} /></>}
          read={<>The guess never overestimates: from A it&rsquo;s really 5, from B 4. But something still goes wrong.</>}
          plan={<>Follow the list, and watch the moment when B is taken.</>}
          steps={[
            { why: <>From S: A <M>{r`1 + 4 = 5`}</M>, B <M>{r`3 + 1 = 4`}</M>. Take B, with <M>{r`g = 3`}</M>. G is listed with 7.</> },
            { why: <>Take A (5). Over A, B costs only <M>{r`1 + 1 = 2`}</M>. But B has been taken already.</> },
            { why: <><strong>Never again:</strong> take G with 7.</> },
            { why: <><strong>Open again:</strong> B <M>{r`2 + 1 = 3`}</M> goes back on the list and is taken. Now G costs <M>{r`2 + 4 = 6`}</M>.</> },
          ]}
          answer={<>7 without opening again, 6 with it.</>}
          check={<>The step from A to B costs 1, but the guess falls from 4 to 1. It fell faster than you paid. That&rsquo;s the warning sign.</>}
          trap={<>Trusting &ldquo;never too high&rdquo; alone. For a search that doesn&rsquo;t open states again, you need the stronger property of the next page.</>}
        />

        <Worked
          n={4}
          accent={PURPLE}
          verify="11, 12, 13, 10"
          title="The same graph with little memory"
          technique="raise the limit to the smallest f that was too large"
          given={<><p style={{ margin: "0 0 8px" }}>Run iterative deepening A* on the graph of the first example, neighbours in alphabetical order. What are its limits, round by round? How many states does it take in all rounds together?</p><Map1 /></>}
          read={<>Depth-first searches that stop at a value of <M>f</M>.</>}
          plan={<>The first limit is <M>{r`h(S) = 11`}</M>. In each round, note every <M>f</M> that was too large.</>}
          steps={[
            { why: <><strong>Limit 11.</strong> S (11), A (11). Too large: D 15, B 13, C 12. That&rsquo;s 2 states. The smallest is 12.</> },
            { why: <><strong>Limit 12.</strong> S, A, C. Too large: D 15, B 13, and E over C 15. That&rsquo;s 3 states. The smallest is 13.</> },
            { why: <><strong>Limit 13.</strong> S, A, then B (13). Under B, D has <M>{r`10 + 7 = 17`}</M>, too large. E has <M>{r`9 + 4 = 13`}</M>, and then G <M>{r`13`}</M>. Found, after S, A, B, E, G: 5 states.</> },
          ]}
          answer={<>11, 12 and 13, and <M>{r`2 + 3 + 5 = 10`}</M> states.</>}
          check={<>A* took 6. The price for the memory is 4 states taken again.</>}
          trap={<>Raising the limit by the size of a step, or by 1. Here that happens to give the same limits, but only by chance.</>}
        />

        <Proof title="why A* finds a cheapest way if the guess is never too high" color={PURPLE}>
          <p>
            Let <M>{r`h^*(n)`}</M> be the true cost of the cheapest way from <M>n</M> to a goal, and suppose <M>{r`h(n) \le h^*(n)`}</M> for every state. Let <M>{r`C^*`}</M> be the cost of the cheapest way from the start. All steps cost something positive, and states are opened again when a cheaper way
            turns up.
          </p>
          <p>
            <strong>On the list there&rsquo;s always a state with <M>{r`f \le C^*`}</M>, until a goal is taken.</strong> Take a cheapest way: start, <M>{r`n_1`}</M>, <M>{r`n_2`}</M>, …, goal. Let <M>n</M> be the first state on it that hasn&rsquo;t yet been taken with its cheapest cost. All states before it
            have been. (If there are none, <M>n</M> is the start, and that&rsquo;s on the list.) So when the state before <M>n</M> was taken, <M>n</M> was put on the list with <M>{r`g(n) = g^*(n)`}</M>, its cheapest cost, and it&rsquo;s still there. Hence
          </p>
          <MathBlock>{r`f(n) = g^*(n) + h(n) \ \le\ g^*(n) + h^*(n) = C^*.`}</MathBlock>
          <p>The last step holds because <M>n</M> lies on a cheapest way: what you&rsquo;ve paid plus what&rsquo;s left is exactly its cost.</p>
          <p>
            <strong>So no dearer goal is ever taken.</strong> Suppose a goal is taken whose way costs <M>{r`C > C^*`}</M>. At a goal <M>{r`h = 0`}</M>, so its <M>f</M> is <M>C</M>. But at that moment there&rsquo;s a state on the list with <M>{r`f \le C^* < C`}</M>, and A* would have taken that one. So the first
            goal that&rsquo;s taken costs <M>{r`C^*`}</M>. In a finite graph the search ends, because each state can be opened only as often as its cost can fall, and that&rsquo;s finitely often.
          </p>
          <p>
            You can see where the guess is used: only in <M>{r`h(n) \le h^*(n)`}</M>. If it&rsquo;s too high for one state on the best way, that state may wait too long, and a dearer goal slips past it.
          </p>
        </Proof>

        <h2>What the third band is testing</h2>
        <p>Thinking about <M>f</M> without running the search. Which values can it take at all? What changes the order, and what doesn&rsquo;t? If you know the possible values, you know the states that must be taken.</p>
        <Practice accent={PURPLE} problems={ASTAR_PROBLEMS} />

        <PrevNext
          prev={{ href: "/learn/search-and-reasoning/uniform-cost-and-deepening", label: "Uniform cost and iterative deepening" }}
          next={{ href: "/learn/search-and-reasoning/heuristics", label: "Heuristics you can trust" }}
        />
        <p style={{ fontSize: 14.5, color: "var(--muted)" }}>
          Where this leads: the best guess of the remaining cost is what reinforcement learning calls a <Link href="/learn/markov-decision-processes" style={link}>value function</Link>. If you had it exactly, you&rsquo;d never need to search. Learning it from experience is the subject of{" "}
          <Link href="/learn/learning" style={link}>the learning track</Link>.
        </p>
      </div>
    </article>
  );
}

const codeStar = `import heapq

edges = {"S": {"A": 1, "B": 4, "C": 6}, "A": {"D": 7}, "B": {"D": 6, "E": 5}, "C": {"E": 5}, "D": {"G": 7}, "E": {"G": 4}, "G": {}}
h = {"S": 11, "A": 10, "B": 9, "C": 6, "D": 7, "E": 4, "G": 0}

def best_first(rank):
    g, waiting, taken = {"S": 0}, [(rank("S", 0), "S", "S")], []
    while waiting:
        _, state, path = heapq.heappop(waiting)               # smallest rank first, ties by the alphabet
        if state in taken:
            continue                                          # an old, dearer entry
        taken.append(state)
        if state == "G":
            return path, g["G"], taken
        for new, step in edges[state].items():
            if new not in taken and g[state] + step < g.get(new, float("inf")):
                g[new] = g[state] + step
                heapq.heappush(waiting, (rank(new, g[new]), new, path + new))

for name, rank in (("uniform cost", lambda n, cost: cost), ("greedy", lambda n, cost: h[n]), ("A*", lambda n, cost: cost + h[n])):
    path, cost, taken = best_first(rank)
    print(f"{name:13} way {path}  cost {cost}  taken {len(taken)}: {' '.join(taken)}")`;

const outStar = `uniform cost  way SBEG  cost 13  taken 7: S A B C D E G
greedy        way SCEG  cost 15  taken 4: S C E G
A*            way SBEG  cost 13  taken 6: S A C B E G`;
