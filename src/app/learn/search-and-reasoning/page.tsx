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
          steps={[
            { why: <><strong>Breadth-first.</strong> S, then the list is A B C. Take A, add D: B C D. Take B. D is waiting already, so add only E: C D E. Take C, add F: D E F.</> },
            { why: <>Take D, add H: E F H. Take E, add G: F H G. Then F and H add nothing new, and G is taken. In all S A B C D E F H G, 9 states.</> },
            { why: <>G was added by E, E by B, B by S. So the path is S B E G, 3 steps.</> },
            { why: <><strong>Depth-first.</strong> S, list A B C. Take A, put D in front: D B C. Take D: H B C. Take H: G B C. Take G. 5 states, and the path S A D H G has 4 steps.</> },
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
          steps={[
            { math: r`4 \cdot 6 = 24`, why: <>0 to 3 in the first, 0 to 5 in the second.</> },
            { why: <>Every step leaves at least one jug full or empty. So states with 1 or 2 in the first <em>and</em> 1 to 4 in the second can never appear. Those are 8, and <M>{r`24 - 8 = 16`}</M>.</> },
            { math: r`(0,0) \to (0,5) \to (3,2) \to (0,2) \to (2,0) \to (2,5) \to (3,4)`, why: <>Fill the 5, pour, empty the 3, pour, fill the 5, pour. That&rsquo;s 6 steps.</> },
            { why: <>Starting with the 3 instead leads to 4 litres after 8 steps. All other steps go back to states that you&rsquo;ve seen.</> },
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
          steps={[
            { math: r`1 + 3 + 9 + 27 + 81 = 121`, why: <>The goal is the last of its level, so everything is taken before it.</> },
            { math: r`1 + 3 + 9 + 27 = 40`, why: <>The goal is generated by its parent, and that&rsquo;s the last node at depth 3.</> },
            { math: r`3^4 = 81`, why: <>By then, the whole last level has been generated.</> },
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
          steps={[
            { math: r`10^6 = 1{,}000{,}000`, why: <>All nodes at depth 6 have been generated, and none has been taken.</> },
            { math: r`1 + 6 \cdot (10 - 1) = 55`, why: <>Six expansions on the way down. Each takes 1 node off the list and adds 10.</> },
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

A, B = 3, 5                                                   # the sizes of the two jugs

def neighbours(state):
    x, y = state
    pour_ab, pour_ba = min(x, B - y), min(y, A - x)
    return [(x - pour_ab, y + pour_ab), (x + pour_ba, y - pour_ba), (0, y), (x, 0), (x, B), (A, y)]

def search(start, is_goal, oldest_first):
    waiting, came_from, taken = deque([start]), {start: None}, 0
    while waiting:
        state = waiting.popleft() if oldest_first else waiting.pop()
        taken += 1
        if is_goal(state):
            path = [state]
            while came_from[path[-1]] is not None:
                path.append(came_from[path[-1]])
            return path[::-1], taken
        for new in neighbours(state):
            if new not in came_from:                          # never add a state twice
                came_from[new] = state
                waiting.append(new)
    return None, taken

for name, oldest in (("breadth-first", True), ("depth-first", False)):
    path, taken = search((0, 0), lambda s: 4 in s, oldest)
    print(f"{name}: {len(path) - 1} steps, {taken} states taken")
    print("  ", " ".join(f"{x}|{y}" for x, y in path))

path, reachable = search((0, 0), lambda s: False, True)
print("states you can reach:", reachable, "of", (A + 1) * (B + 1))`;

const outStates = `breadth-first: 6 steps, 13 states taken
   0|0 0|5 3|2 0|2 2|0 2|5 3|4
depth-first: 8 steps, 10 states taken
   0|0 3|0 0|3 3|3 1|5 1|0 0|1 3|1 0|4
states you can reach: 16 of 24`;
