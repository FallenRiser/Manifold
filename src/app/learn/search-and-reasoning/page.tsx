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
import { FrontierLab } from "@/components/labs/FrontierLab";
import { PYTHON_SETUP } from "@/lib/runtimeSetup";
import { STATE_PROBLEMS } from "@/content/search/states";

export const metadata = {
  title: "States and uninformed search — Manifold",
  description:
    "Turn a puzzle into states and steps, and let a waiting list do the rest. Breadth-first and depth-first search, what each one promises, tree search against graph search, counting nodes, and when the goal is tested. A lab, four worked examples and a graded problem set.",
};

const PURPLE = "var(--c-theory)";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const cell: React.CSSProperties = { textAlign: "left", padding: "7px 16px 7px 0", borderBottom: "1px solid var(--border)", verticalAlign: "top" };
const head: React.CSSProperties = { ...cell, borderBottom: "1.5px solid var(--border-strong)" };
const r = String.raw;

export default function StatesPage() {
  return (
    <article>
      <LessonHeader
        chips={["Search & reasoning", "Core idea"]}
        title={<>States and uninformed search</>}
        intro={<>Two jugs, one for 3 litres and one for 5, and a tap. How do you measure exactly 4? You could try things at random. Or you could write down every situation once, and never get lost.</>}
      />

      <div className="lesson">
        <h2>First say what a situation is</h2>
        <p>
          Before you can search, turn the problem into four things. The <strong>state</strong>: everything that decides what you can do next, and nothing else. For the jugs that&rsquo;s two numbers, how much is in each. The <strong>start</strong>, here (0, 0). The{" "}
          <strong>steps</strong> that lead from a state to its neighbours: fill, empty, pour. And a <strong>goal test</strong>: is there a 4?
        </p>
        <p>
          Now the puzzle is a <Link href="/learn/programming-and-algorithms/graphs-and-paths" style={link}>graph</Link>, and a solution is a path from the start to a goal. You don&rsquo;t need to draw it. It&rsquo;s often far too large. You build only the part that you visit.
        </p>
        <p>
          How large could it be? Multiply the possibilities of everything that can change on its own. The jugs have <M>{r`4 \cdot 6 = 24`}</M> states, a robot in 100 cells with 10 doors has <M>{r`100 \cdot 2^{10}`}</M>. So leave out of the state what doesn&rsquo;t matter for the rest of the way, such as
          the number of steps so far.
        </p>

        <h2>One loop for every search</h2>
        <p>Keep a list of states that you know of, but haven&rsquo;t looked at. It&rsquo;s called the <strong>frontier</strong>. At first, only the start is on it. Then repeat:</p>
        <ol>
          <li><strong>Take</strong> one state from the list. If it&rsquo;s a goal, you&rsquo;re done.</li>
          <li><strong>Expand</strong> it: work out all its neighbours, and put them on the list.</li>
        </ol>
        <p>
          If the list runs empty, there&rsquo;s no path. That&rsquo;s the whole routine, for this page and the three after it. <strong>The methods differ only in which state they take next.</strong> The two on this page don&rsquo;t know anything about how far the goal is. So they&rsquo;re called{" "}
          <em>uninformed</em>, or blind:
        </p>
        <ul>
          <li><strong>Breadth-first search</strong> takes the one that has waited longest. The list is a queue.</li>
          <li><strong>Depth-first search</strong> takes the newest one. The list is a stack.</li>
        </ul>

        <PredictPrompt
          accent={PURPLE}
          prompt={<>One of the two methods always finds a way with the fewest steps. Which one, and why?</>}
          options={["Depth-first, because it goes straight ahead", "Breadth-first, because it finishes all short ways before any longer one", "Both, if they remember what they've seen", "Neither"]}
          nudge="Locked in. Run both in the lab, and count the steps of the ways they find."
        />

        <LabFrame
          accent={PURPLE}
          tryThis={<>Take states one by one, first with &ldquo;oldest first&rdquo;, then with &ldquo;newest first&rdquo;. Which way is shorter? Which one took fewer states? Then switch the memory off, and run both again to the end.</>}
          insight={<>Oldest first finds a way with 3 steps after 9 states. Newest first dives down one branch and is done after 5, but its way has 4 steps. Without memory, the first still finds its way, only with much more work. The second goes from A to B and back to A for ever.</>}
        >
          <FrontierLab />
        </LabFrame>

        <h2>What each of them promises</h2>
        <p>Let every state have <M>b</M> neighbours, the nearest goal be <M>d</M> steps away, and the longest branch have <M>m</M> steps.</p>
        <div style={{ overflowX: "auto", overflowY: "hidden", margin: "1.1rem 0" }}>
          <table style={{ borderCollapse: "collapse", fontSize: 14.5, minWidth: 540 }}>
            <thead><tr>{["", "breadth-first", "depth-first"].map((h) => <th key={h} style={head}>{h}</th>)}</tr></thead>
            <tbody>
              <tr><td style={{ ...cell, fontWeight: 650 }}>finds a goal if there is one (complete)</td><td style={cell}>yes, if <M>b</M> is finite</td><td style={cell}>only in finite graphs, and only if it remembers</td></tr>
              <tr><td style={{ ...cell, fontWeight: 650 }}>finds the best way (optimal)</td><td style={cell}>yes, if every step costs the same</td><td style={cell}>no</td></tr>
              <tr><td style={{ ...cell, fontWeight: 650 }}>time</td><td style={cell}>about <M>{r`b^d`}</M></td><td style={cell}>up to <M>{r`b^m`}</M></td></tr>
              <tr><td style={{ ...cell, fontWeight: 650 }}>memory</td><td style={cell}>about <M>{r`b^d`}</M></td><td style={cell}>about <M>{r`b \cdot m`}</M></td></tr>
            </tbody>
          </table>
        </div>
        <p>
          Look at the last row. For breadth-first search, memory is the real problem. With <M>{r`b = 10`}</M>, it holds a million states at depth 6. Depth-first search holds about 55. It forgets everything to its left. That&rsquo;s its one great advantage, and the price is that it may miss a
          goal right beside the start.
        </p>

        <h2>To remember or not</h2>
        <p>
          If a state can be reached in several ways, it comes up several times. <strong>Tree search</strong> doesn&rsquo;t notice, and treats each copy as new. <strong>Graph search</strong> remembers which states it has seen, and never adds one twice.
        </p>
        <ul>
          <li>Without memory, one loop in the graph is enough to trap depth-first search.</li>
          <li>On a map the difference is huge. In 10 steps on a grid you can reach 221 cells, but the tree of all ways has over a million nodes.</li>
          <li>The memory costs room, for every state seen. For depth-first search, that uses up its advantage. A middle way is to check only the current path. That stops loops, and needs no extra room.</li>
        </ul>

        <Callout color={PURPLE} title="Read the small print of a question">
          <p>
            Answers depend on conventions, so look for these: in which order neighbours come (here: by the alphabet, or from left to right), whether seen states are added again (here: no), and when the goal is tested.
          </p>
          <p style={{ marginBottom: 0 }}>
            On this page the goal is tested when a state is <strong>taken</strong> from the list. Breadth-first search may also test when a state is <strong>generated</strong>. That saves up to a whole level, and it&rsquo;s still right, because all steps count the same. And <em>expanded</em>{" "}
            nodes are those whose neighbours were worked out. The goal itself is taken, but not expanded.
          </p>
        </Callout>

        <h2>Counting nodes</h2>
        <p>If every node has <M>b</M> children, level <M>k</M> has <M>{r`b^k`}</M> nodes, and all levels down to <M>d</M> have</p>
        <MathBlock>{r`1 + b + b^2 + \dots + b^d = \frac{b^{d + 1} - 1}{b - 1}.`}</MathBlock>
        <p>
          The last level has more than all the others together. For breadth-first search, count whole levels, then the part of the last one. For depth-first search, each expansion takes one node off the list and adds <M>b</M>. So after going down <M>m</M> levels, <M>{r`(b - 1)m + 1`}</M> nodes are
          waiting.
        </p>

        <p>
          Here’s the puzzle with the two jugs as a program. A state is a pair: the litres in the small jug and those in the large one. The same search runs twice, and only the order in which it takes the waiting states is different.
        </p>
        <CodeBlock setup={PYTHON_SETUP} fromScratch={codeStates} />
        <CodeOutput>{outStates}</CodeOutput>
        <p>
          The same function runs both searches. Only one character decides: take from the front of the list, or from the back. Breadth-first needs 6 steps to measure 4 litres. Depth-first finds an answer too, with a detour.
        </p>

        <h2>Four worked examples</h2>

        <Worked
          n={1}
          accent={PURPLE}
          verify="9, 3, 5, 4"
          title="Both searches on one graph"
          technique="write the waiting list after every step"
          given={<><p style={{ margin: "0 0 8px" }}>Search from S to G, with the rules of this page. How many states does breadth-first search take, G included, and how many steps has its path? And depth-first search?</p>
            <GraphDraw g="S>A S>B S>C A>D B>D B>E C>F D>H E>G H>G F>G" at={{ S: [0, 1], A: [1, 0], B: [1, 1], C: [1, 2], D: [2, 0], E: [2, 1], F: [2, 2], H: [3, 0], G: [3.3, 1] }} unit={82} label="a directed graph with the arrows S to A, B and C, A to D, B to D and E, C to F, D to H, and E, H and F to G" accent={PURPLE} /></>}
          read={<>Two traces, four numbers.</>}
          plan={<>Keep the list as a row of letters. New ones go to the back for breadth-first, to the front for depth-first.</>}
          parts={[
            {
              title: <>Breadth-first search</>,
              steps: [
                { do: <>New states go to the <em>back</em> of the list, and you always take the first one. Write down the list after every step.</>, math: r`\begin{array}{c|l|l} \text{taken} & \text{new} & \text{list afterwards} \\ \hline S & A, B, C & A\;B\;C \\ A & D & B\;C\;D \\ B & E & C\;D\;E \\ C & F & D\;E\;F \\ D & H & E\;F\;H \\ E & G & F\;H\;G \\ F & - & H\;G \\ H & - & G \\ G & \text{the goal} & \end{array}`, why: <>B also has an arrow to D. But D is waiting already, so it isn’t added again.</> },
                { do: <>Count the first column: 9 states.</> },
                { do: <>For the path, ask who added each state. G was added by E, E by B, and B by S.</>, math: r`S \to B \to E \to G` },
              ],
              so: <>9 states and 3 steps</>,
            },
            {
              title: <>Depth-first search</>,
              steps: [
                { do: <>Now new states go to the <em>front</em> of the list.</>, math: r`\begin{array}{c|l|l} \text{taken} & \text{new} & \text{list afterwards} \\ \hline S & A, B, C & A\;B\;C \\ A & D & D\;B\;C \\ D & H & H\;B\;C \\ H & G & G\;B\;C \\ G & \text{the goal} & \end{array}` },
                { do: <>The path is the way you went: S, A, D, H, G.</> },
              ],
              so: <>5 states and 4 steps</>,
            },
          ]}
          answer={<>9 states and 3 steps, then 5 states and 4 steps.</>}
          check={<>G has three arrows coming in, from E, F and H. The shortest ways to those have 2, 2 and 3 steps, so 3 is the best possible.</>}
          trap={<>Stopping breadth-first search when G first appears on the list. Here that would give the same path, but another count: 6 taken. Check what the question counts.</>}
        />

        <Worked
          n={2}
          accent={PURPLE}
          verify="24, 16, 6"
          title="The two jugs"
          technique="possible states, reachable states, levels"
          given={<>A jug holds 3 litres, another one 5. You can fill, empty, or pour one into the other until one is empty or the other full. How many states (<M>x</M>, <M>y</M>) with whole litres are there? How many can you reach from (0, 0)? And how many steps do you need, at least, for 4 litres?</>}
          read={<>The puzzle from the start of the page.</>}
          plan={<>Go level by level from (0, 0), and write down only new states.</>}
          parts={[
            {
              title: <>All states</>,
              steps: [
                { do: <>The first jug can hold 0, 1, 2 or 3 litres, and the second 0 to 5.</>, math: r`4 \cdot 6 = 24` },
              ],
              so: <>24</>,
            },
            {
              title: <>The reachable ones</>,
              steps: [
                { do: <>Look at any step. You fill a jug, empty a jug, or pour until one is empty or the other is full. Afterwards one of the two is always full or empty.</> },
                { do: <>So states where neither is full or empty can’t come up: 1 or 2 litres in the first, and 1, 2, 3 or 4 in the second.</>, math: r`2 \cdot 4 = 8` },
                { do: <>Take them away.</>, math: r`24 - 8 = 16`, why: <>The two ways round, filling the large jug first or the small one first, do pass through all 16.</> },
              ],
              so: <>16</>,
            },
            {
              title: <>The steps to 4 litres</>,
              steps: [
                { do: <>Fill the large jug, and pour from it into the small one. When the small one is full, empty it, and go on.</>, math: r`\begin{aligned}(0, 0) &\to (0, 5) \quad\text{fill the large one}\\ &\to (3, 2) \quad\text{pour}\\ &\to (0, 2) \quad\text{empty the small one}\\ &\to (2, 0) \quad\text{pour}\\ &\to (2, 5) \quad\text{fill the large one}\\ &\to (3, 4) \quad\text{pour}\end{aligned}` },
                { do: <>Starting with the small jug takes 8 steps. So 6 is the least.</> },
              ],
              so: <>6 steps</>,
            },
          ]}
          answer={<>24 states, 16 reachable, 6 steps.</>}
          check={<>All 16 states with a full or an empty jug do come up, on these two ways round.</>}
          trap={<>Putting the number of steps into the state. Then nothing is ever seen twice, and the search never ends.</>}
        />

        <Worked
          n={3}
          accent={PURPLE}
          verify="121, 40, 81"
          title="How much work, in the worst case?"
          technique="add up whole levels"
          given={<>Every node has 3 children, and the only goal is the last node at depth 4. How many nodes does breadth-first search take, the goal included? How many does it expand if it tests nodes when they&rsquo;re generated? In that second case, how many nodes are there at the goal&rsquo;s
            level when it stops?</>}
          read={<>The same tree with two moments for the test.</>}
          plan={<>Write down the sizes of the levels: 1, 3, 9, 27, 81.</>}
          parts={[
            {
              title: <>Tested when they’re taken</>,
              steps: [
                { do: <>Every level is 3 times as large as the one above.</>, math: r`1, \quad 3, \quad 9, \quad 27, \quad 81` },
                { do: <>The goal is the very last node of the last level. So all the others are taken before it.</>, math: r`1 + 3 + 9 + 27 + 81 = 121` },
              ],
              so: <>121</>,
            },
            {
              title: <>Tested when they’re generated</>,
              steps: [
                { do: <>Now the search stops as soon as the goal is written down. Its parent does that, and the parent is the last node of the level with 27.</>, math: r`1 + 3 + 9 + 27 = 40` },
              ],
              so: <>40 nodes are expanded</>,
            },
            {
              title: <>Nodes at the goal’s level</>,
              steps: [
                { do: <>The goal is the last one, so all the others of that level have been generated too.</>, math: r`3^4 = 81` },
              ],
              so: <>81</>,
            },
          ]}
          answer={<>121, 40 and 81.</>}
          check={<>With the formula: <M>{r`(3^5 - 1)/2 = 121`}</M> and <M>{r`(3^4 - 1)/2 = 40`}</M>.</>}
          trap={<>Forgetting the root, or starting to count the depth at 1. Say what depth the root has.</>}
        />

        <Worked
          n={4}
          accent={PURPLE}
          verify="1000000, 55"
          title="A million against fifty-five"
          technique="what's waiting when both reach the same depth"
          given={<>Every node has 10 children. How many nodes are waiting in breadth-first search when it has finished depth 5 and is about to take the first node at depth 6? How many are waiting in depth-first search when it&rsquo;s about to take its first node at depth 6?</>}
          read={<>The memory that each one needs to get to depth 6.</>}
          plan={<>Breadth-first holds a whole level. For depth-first, follow the list down the first branch.</>}
          parts={[
            {
              title: <>Breadth-first search</>,
              steps: [
                { do: <>When depth 5 is finished, all its children have been generated, and none of them has been taken yet. That’s the whole of depth 6.</>, math: r`10^6 = 1\,000\,000` },
              ],
              so: <>1,000,000</>,
            },
            {
              title: <>Depth-first search</>,
              steps: [
                { do: <>Start with 1 node in the list. Every step takes one node out and puts its 10 children in. So the list grows by 9.</> },
                { do: <>To reach depth 6, you expand a node at depth 0, 1, 2, 3, 4 and 5. That’s 6 steps.</>, math: r`1 + 6 \cdot 9 = 55` },
              ],
              so: <>55</>,
            },
          ]}
          answer={<>1,000,000 and 55.</>}
          check={<>Of the 55, 10 are at depth 6, and 9 at each of the depths 1 to 5: <M>{r`10 + 45 = 55`}</M>.</>}
          trap={<>Counting all nodes seen so far. With tree search, depth-first forgets the ones it&rsquo;s done with, so only the waiting ones take up room.</>}
        />

        <Proof title="why breadth-first search can't miss a shorter way" color={PURPLE}>
          <p>
            Call the smallest number of steps from the start to a state its <em>distance</em>. We show that states are taken in the order of their distance, and that each is reached by a way of exactly that length.
          </p>
          <p>
            <strong>The list is always sorted.</strong> Give each state on the list the length of the way by which it was added, its level. Claim: from front to back, the levels never fall, and the last one is at most 1 larger than the first. At the start, with one state, that&rsquo;s true. Now take
            the first one, with the level <M>k</M>. Everything left has the level <M>k</M> or <M>{r`k + 1`}</M>. Its new neighbours get the level <M>{r`k + 1`}</M> and go to the back. The claim still holds. So states are taken with levels that never fall.
          </p>
          <p>
            <strong>The level is the distance.</strong> It can&rsquo;t be smaller than the distance, since there is a way of that length. Suppose that for some states it&rsquo;s larger, and let <M>v</M> be one of them with the smallest distance, say <M>k</M>. On a shortest way to <M>v</M>, let{" "}
            <M>u</M> be the state just before it. Its distance is <M>{r`k - 1`}</M>, so its level is right, also <M>{r`k - 1`}</M>. When <M>u</M> was taken, there were two possibilities.
          </p>
          <ul>
            <li><M>v</M> was new. Then it was added with the level <M>{r`(k - 1) + 1 = k`}</M>, which is right.</li>
            <li><M>v</M> had been seen already. Then it was added by a state that was taken before <M>u</M>, so with a level of at most <M>{r`k - 1`}</M>, and <M>v</M> has the level <M>k</M> at most. Right again.</li>
          </ul>
          <p>
            Both contradict the assumption. So every state, and the goal among them, is reached by a shortest way. The argument uses that each step adds exactly 1. With different costs the list wouldn&rsquo;t stay sorted by itself, and you have to sort it. That&rsquo;s the next page.
          </p>
        </Proof>

        <h2>What the third band is testing</h2>
        <p>Thinking about the state space before searching it. What can no move ever change? Where do the goals lie, near the top or all at the bottom? Is there less choice if you start at the end?</p>
        <Practice accent={PURPLE} problems={STATE_PROBLEMS} />

        <PrevNext
          prev={{ href: "/learn/databases", label: "Databases" }}
          next={{ href: "/learn/search-and-reasoning/uniform-cost-and-deepening", label: "Uniform cost and iterative deepening" }}
        />
        <p style={{ fontSize: 14.5, color: "var(--muted)" }}>
          Where this leads: both methods as programs on graphs, with their order and their running time, are in <Link href="/learn/programming-and-algorithms/breadth-first-search" style={link}>breadth-first</Link> and{" "}
          <Link href="/learn/programming-and-algorithms/depth-first-search" style={link}>depth-first search</Link>. And a world of states and steps in which the steps can go wrong is a{" "}
          <Link href="/learn/markov-decision-processes" style={link}>Markov decision process</Link>.
        </p>
      </div>
    </article>
  );
}

const codeStates = `from collections import deque

SMALL = 3                                         # the sizes of the two jugs
LARGE = 5

def next_states(state):
    small, large = state
    results = []
    # pour the small one into the large one, until one is empty or the other full
    amount = min(small, LARGE - large)
    results.append((small - amount, large + amount))
    # the other way round
    amount = min(large, SMALL - small)
    results.append((small + amount, large - amount))
    results.append((0, large))                    # empty one of them
    results.append((small, 0))
    results.append((small, LARGE))                # fill one of them
    results.append((SMALL, large))
    return results

def search(goal, oldest_first):
    "find a state with this many litres in one of the jugs"
    start = (0, 0)
    waiting = deque([start])
    came_from = {start: None}                     # every state seen, and where from
    taken = 0
    while waiting:
        if oldest_first:
            state = waiting.popleft()
        else:
            state = waiting.pop()
        taken = taken + 1
        if goal in state:
            way = []                              # walk back to the start
            while state is not None:
                way.append(state)
                state = came_from[state]
            way.reverse()
            return way, taken
        for new in next_states(state):
            if new not in came_from:              # never add a state twice
                came_from[new] = state
                waiting.append(new)
    return None, taken

way, taken = search(4, oldest_first=True)
print("breadth-first:", len(way) - 1, "steps,", taken, "states taken")
print("  ", way)
way, taken = search(4, oldest_first=False)
print("depth-first:  ", len(way) - 1, "steps,", taken, "states taken")
print("  ", way)

# there are never 9 litres in a jug, so this looks at everything
way, taken = search(9, oldest_first=True)
print("states you can reach:", taken, "of", (SMALL + 1) * (LARGE + 1))`;

const outStates = `breadth-first: 6 steps, 13 states taken
   [(0, 0), (0, 5), (3, 2), (0, 2), (2, 0), (2, 5), (3, 4)]
depth-first:   8 steps, 10 states taken
   [(0, 0), (3, 0), (0, 3), (3, 3), (1, 5), (1, 0), (0, 1), (3, 1), (0, 4)]
states you can reach: 16 of 24`;
