import { RowTable } from "@/components/dbDraw";
import { Solve } from "@/components/Solve";
import { M, MathBlock } from "@/components/Math";
import { opts } from "@/components/opts";
import { GraphDraw, TreeDraw } from "@/components/drawings";
import type { Problem } from "@/components/Practice";

// Practice set for search-and-reasoning (states and uninformed search). Recomputed in scripts/alg_cases/states.py.
const r = String.raw;
const PURPLE = "var(--c-theory)";

export const STATE_PROBLEMS: Problem[] = [
  {
    id: "st-a1", band: 1,
    statement: <>In a search tree every node has 2 children, down to depth 5. (The root has depth 0.) How many nodes does the tree have? How many of them are at depth 5?</>,
    answer: r`63,\ \ 32`, verify: "63, 32",
    solution: (
      <Solve
        idea={<>In a tree where every node has 2 children, each level has twice as many nodes as the one above. The root is level 0 with one node. So level <M>{r`d`}</M> has <M>{r`2^d`}</M> nodes.</>}
        steps={[
          { do: <>Each level has twice as many nodes as the one above. Add the levels 0 to 5.</>, math: r`1 + 2 + 4 + 8 + 16 + 32 = 63` },
          { do: <>The last level alone has</>, math: r`2^5 = 32` },
        ]}
        check={<>The formula is <M>{r`2^6 - 1 = 63`}</M>. The last level alone has one node more than all levels above it together (32 against 31). So the work of a level-by-level search is nearly all at the bottom.</>}
      />
    ),
  },
  {
    id: "st-a2", band: 1,
    statement: <>A robot stands in one of the cells of a 4 by 5 grid, faces one of four directions, and has a battery level from 0 to 9. How many states are there? And how many if there&rsquo;s also a door that can be open or closed?</>,
    answer: r`800,\ \ 1600`, verify: "800, 1600",
    solution: (
      <Solve
        idea={<>A <strong>state</strong> is a complete description of the situation. If several things can change independently, multiply their numbers of values.</>}
        steps={[
          { do: <>Cells, directions, battery levels.</>, math: r`(4 \cdot 5) \cdot 4 \cdot 10 = 800` },
          { do: <>A door with two positions doubles that.</>, math: r`800 \cdot 2 = 1600` },
        ]}
        check={<>Battery levels 0 to 9 are <strong>ten</strong> values, not nine. And ten doors would multiply by <M>{r`2^{10} = 1024`}</M>. That’s why you leave out of the state everything that doesn’t matter for the goal.</>}
      />
    ),
  },
  {
    id: "st-a3", band: 1, many: true,
    statement: <>Every state has only finitely many neighbours. Which are true?</>,
    options: opts(<>If there&rsquo;s a path to the goal, breadth-first search finds one with the fewest steps.</>, <>If depth-first search finds a path, it has the fewest steps.</>, <>If the steps have different costs, breadth-first search finds the cheapest path.</>, <>In a finite graph, depth-first search that remembers what it has seen finds a path if there is one.</>),
    verify: "A, D",
    solution: (
      <Solve
        idea={<><strong>Breadth-first</strong> search takes states in the order of their number of steps. <strong>Depth-first</strong> follows one branch to the end before it tries the next. Test each claim with a small graph.</>}
        choices={[
          <>It looks at everything one step away, then two steps, and so on. So the first goal it meets is a nearest one.</>,
          <>It follows the first branch as deep as it goes. A goal next to the start can be found by a long detour.</>,
          <>It counts steps, not costs. One step for 10 beats three steps for 1 each.</>,
          <>It never looks at a state twice, so it can’t run for ever. And it stops only when nothing reachable is left.</>,
        ]}
        right="A, D"
        check={<>For C, take S to G directly for 10, and S to A to B to G for 1 each. Breadth-first search returns the direct way, though the other costs only 3.</>}
      />
    ),
  },
  {
    id: "st-a4", band: 1,
    statement: <><p style={{ margin: "0 0 8px" }}>The children of a node are taken from left to right. As which number is F taken by breadth-first search, and by depth-first search? And H, in the same order? (A is number 1.)</p>
      <TreeDraw t="A(B(D,E(H,I)),C(F,G(J,)))" label="a tree with root A; children B and C; B has D and E, E has H and I; C has F and G, G has J" accent={PURPLE} /></>,
    answer: r`6,\ \ 8,\ \ 8,\ \ 5`, verify: "6, 8, 8, 5",
    solution: (
      <Solve
        idea={<>Write out both orders. Breadth-first: level by level, each from left to right. Depth-first: always the leftmost child first, and only when a branch is finished, the next one.</>}
        steps={[
          { do: <>Breadth-first goes level by level, and each level from left to right.</>, why: <><RowTable cols="number 1 2 3 4 5 6 7 8 9 10" rows="node A B C D E F G H I J" /><MathBlock tight>{r`F: 6, \qquad H: 8`}</MathBlock></> },
          { do: <>Depth-first.</>, why: <><RowTable cols="number 1 2 3 4 5 6 7 8 9 10" rows="node A B D E H I C F G J" /><MathBlock tight>{r`F: 8, \qquad H: 5`}</MathBlock>In the order of the question: 6, 8, 8, 5.</> },
        ]}
        check={<>F is higher up in the tree, H is further left. Each method prefers one of the two. So neither is better in general, it depends on where the goal is.</>}
      />
    ),
  },
  {
    id: "st-a5", band: 1, many: true,
    statement: <>Which are true about the memory of a search?</>,
    options: opts(<>The waiting list of breadth-first search can grow exponentially with the depth.</>, <>Depth-first search on a tree only needs memory for the current path and the siblings along it.</>, <>Remembering all states that were seen costs nothing.</>, <>Without remembering, depth-first search can run for ever even in a graph with three states.</>),
    verify: "A, B, D",
    solution: (
      <Solve
        idea={<>Breadth-first search has to remember a whole level. Depth-first only the path it’s on, with the siblings. But if you also remember everything you’ve <strong>seen</strong>, that list can become as long as the graph.</>}
        choices={[
          <>Before it goes to the next level, the whole level is waiting.</>,
          <>When a branch is finished without a goal, it can be forgotten. So only the current path and the siblings still waiting along it have to be kept.</>,
          <>The list of seen states can become as large as the whole graph.</>,
          <>With an edge between S and A it can go S, A, S, A and so on.</>,
        ]}
        right="A, B, D"
        check={<>So C takes away depth-first search’s one advantage. In practice memory runs out before patience does. That’s why the next page looks for a method with the memory of one and the answers of the other.</>}
      />
    ),
  },
  {
    id: "st-b1", band: 2,
    statement: <><p style={{ margin: "0 0 8px" }}>Search from S to G. Neighbours come in alphabetical order, a state that was already seen isn&rsquo;t added again, and you stop when G is taken from the list. How many states does breadth-first search take, G included, and how many steps has its path? The same two numbers for depth-first search?</p>
      <GraphDraw g="S>A S>B A>C A>D B>F C>E D>F F>G" at={{ S: [0, 1], A: [1, 0.3], B: [1, 1.8], C: [2, 0], D: [2, 0.9], E: [3, 0], F: [2.4, 1.8], G: [3.4, 1.4] }} unit={82} label="a directed graph with the arrows S to A, S to B, A to C, A to D, B to F, C to E, D to F and F to G" accent={PURPLE} /></>,
    answer: r`8,\ \ 3,\ \ 7,\ \ 4`, verify: "8, 3, 7, 4",
    solution: (
      <Solve
        idea={<>Keep a waiting list. Breadth-first takes from the front (the oldest), depth-first the newest. Note for each state <strong>who added it</strong>, because that gives the path. A state that was seen isn’t added again.</>}
        steps={[
          { do: <>Breadth-first, step by step.</>, why: <><RowTable cols="taken adds" rows="S A,_B | A C,_D | B F | C E | D nothing_new | F G | E nothing | G goal" /><MathBlock tight>{r`8 \text{ states}`}</MathBlock></> },
          { do: <>Path backwards: G was added by F, F by B, B by S.</>, math: r`S, B, F, G \quad\Rightarrow\quad 3 \text{ steps}` },
          { do: <>Depth-first: S, A, C, E is a dead end. Back to D, then F, G.</>, math: r`S, A, C, E, D, F, G \quad\Rightarrow\quad 7 \text{ states}` },
          { do: <>Follow the path of depth-first search from S to G.</>, math: r`S, A, D, F, G \quad\Rightarrow\quad 4 \text{ steps}` },
        ]}
        check={<>Depth-first was a little quicker here and found the longer way. With B before A in the alphabet it would have found the short way at once. So it depends on luck, breadth-first doesn’t.</>}
      />
    ),
  },
  {
    id: "st-b2", band: 2,
    statement: <>Every node of a tree has 4 children. The only goal is the leftmost node at depth 3. How many nodes does breadth-first search expand if it tests for the goal when a node is <em>taken</em> from the list? And if it tests each node as soon as it&rsquo;s <em>generated</em>?</>,
    answer: r`21,\ \ 6`, verify: "21, 6",
    solution: (
      <Solve
        idea={<>When do you check whether a node is the goal? Either when it’s <strong>taken</strong> from the list, or as soon as it’s <strong>generated</strong> as somebody’s child. The second is earlier. “Expand” means: look at the children.</>}
        steps={[
          { do: <>Tested when taken: all nodes down to depth 2 are expanded before the first of depth 3 has its turn.</>, math: r`1 + 4 + 16 = 21` },
          { do: <>Tested when generated: the goal shows up when its parent is expanded, the leftmost node of depth 2. Before it come the root and the 4 nodes of depth 1.</>, math: r`1 + 4 + 1 = 6` },
        ]}
        check={<>The difference is up to one whole level. In breadth-first search testing early is safe, because all steps count the same. When steps have costs it isn’t: the goal may show up by an expensive way first.</>}
      />
    ),
  },
  {
    id: "st-b3", band: 2, many: true,
    statement: <>In a maze you have to pick up three keys, in any order, and then reach the exit, in as few steps as possible. What must a state contain?</>,
    options: opts(<>your position</>, <>which keys you have</>, <>how many steps you&rsquo;ve taken so far</>, <>the order in which you picked up the keys</>),
    verify: "A, B",
    solution: (
      <Solve
        idea={<>A state must contain what decides <strong>which moves are possible from now on</strong> and <strong>whether you’re done</strong>. Everything else blows the number of states up for nothing.</>}
        choices={[
          <>Where you stand decides which steps are possible next. So the position has to be part of the state.</>,
          <>Without all three keys you aren’t done. So you must know which are missing.</>,
          <>That belongs to the search, not to the state. The same situation after 10 and after 12 steps would be two states, without end.</>,
          <>For the rest of the way it doesn’t matter in which order you found them.</>,
        ]}
        right="A, B"
        check={<>With 100 cells that’s <M>{r`100 \cdot 2^3 = 800`}</M> states. And why isn’t the position alone enough? Standing at the exit without the keys and with them isn’t the same thing.</>}
      />
    ),
  },
  {
    id: "st-b4", band: 2,
    statement: <>A tree has 2 children at every node, down to depth 4, and one goal among the leaves. Depth-first search goes to the left first and tests a node when it&rsquo;s taken. How many nodes does it take, the goal included, if the goal is the rightmost leaf? And if it&rsquo;s the leftmost one?</>,
    answer: r`31,\ \ 5`, verify: "31, 5",
    solution: (
      <Solve
        idea={<>Depth-first search goes down on the left first. So the leftmost leaf is met after one straight walk down, and the rightmost one only at the very end.</>}
        steps={[
          { do: <>The rightmost leaf is the last node of all.</>, math: r`2^5 - 1 = 31` },
          { do: <>The leftmost lies at the end of the first branch, at the depths 0, 1, 2, 3, 4.</>, math: r`5` },
        ]}
        check={<>Breadth-first search would take 31 for the rightmost and 16 for the leftmost leaf (<M>{r`15`}</M> nodes above and then the first of the last level). So in the best case depth-first is far ahead, in the worst they’re equal.</>}
      />
    ),
  },
  {
    id: "st-b5", band: 2,
    statement: <>You stand on an endless grid and can step to any of the 4 neighbouring cells. How many different cells can you reach in at most 3 steps, the start included? How many nodes does the search tree have down to depth 3, if nothing is remembered?</>,
    answer: r`25,\ \ 85`, verify: "25, 85",
    solution: (
      <Solve
        idea={<>Two different counts. The <strong>cells</strong> you can stand on: many ways lead to the same cell. The nodes of the <strong>tree</strong>: every way counts for itself, also there and back. Without remembering, a search walks through the tree.</>}
        steps={[
          { do: <>Cells at a distance of exactly 1, 2 and 3 steps form growing diamonds.</>, math: r`1 + 4 + 8 + 12 = 25` },
          { do: <>The tree: four children for every node.</>, math: r`1 + 4 + 16 + 64 = 85` },
        ]}
        check={<>At depth 10 it’s 221 cells against about 1.4 million nodes. The cells grow like a square, the tree like a power of 4. That’s what remembering is worth on a map.</>}
      />
    ),
  },
  {
    id: "st-b6", band: 2, many: true,
    statement: <>Which are true?</>,
    options: opts(<>If there&rsquo;s exactly one way from the start to every state, it makes no difference for the order whether you remember seen states.</>, <>If new states are always put at the front of the waiting list, you get depth-first search.</>, <>If you always take the waiting state with the smallest depth, you get breadth-first search.</>, <>If breadth-first search looks at the neighbours in another order, it can return a path with more steps.</>),
    verify: "A, B, C",
    solution: (
      <Solve
        idea={<>The two methods differ in one thing only: <strong>which</strong> waiting state is taken next. The newest: depth-first. The oldest (or the one with the smallest depth): breadth-first.</>}
        choices={[
          <>Then the graph is a tree, and no state is ever met twice. Remembering changes nothing.</>,
          <>The newest comes first. So you follow one branch downwards.</>,
          <>Smallest depth first is level by level (among equal depths, the older one first).</>,
          <>Another order can give <strong>another</strong> shortest path, but never a longer one. All states with 2 steps are still taken before any with 3.</>,
        ]}
        right="A, B, C"
        check={<>For depth-first search D would be true: its answer depends on the order completely.</>}
      />
    ),
  },
  {
    id: "st-b7", band: 2,
    statement: <>A knight stands in a corner of a 3 by 3 board. (It moves two cells in one direction and one cell to the side.) How many moves does it need, at least, to reach the opposite corner? How many of the 9 cells can it ever stand on?</>,
    answer: r`4,\ \ 8`, verify: "4, 8",
    solution: (
      <Solve
        idea={<>Search level by level: which cells can the knight reach with 1 move, then with 2, and so on? Write a cell as (row, column). Stop when the opposite corner appears.</>}
        steps={[
          { do: <>Go level by level: from every cell, look where the knight can jump next.</>, why: <><RowTable cols="moves cells" rows="0 (1,1) | 1 (2,3),_(3,2) | 2 (3,1),_(1,3) | 3 (1,2),_(2,1) | 4 (3,3)" /><MathBlock tight>{r`4 \text{ moves}`}</MathBlock></> },
          { do: <>Count all cells in the table.</>, math: r`1 + 2 + 2 + 2 + 1 = 8` },
        ]}
        check={<>The missing one is the middle, (2, 2): from there every knight’s move would leave the board. The 8 cells form a ring in which each has two neighbours, and the opposite corner lies halfway round.</>}
      />
    ),
  },
  {
    id: "st-b8", band: 2,
    statement: <>Every node of a tree has 3 children. How many nodes are waiting in depth-first search right after it has expanded the first 5 nodes, all of them on the leftmost branch? How many are waiting in breadth-first search right after it has expanded all nodes down to depth 4?</>,
    answer: r`11,\ \ 243`, verify: "11, 243",
    solution: (
      <Solve
        idea={<>Look at how the waiting list grows. In depth-first search each expansion takes one node off and puts three on. In breadth-first search, after a complete level, exactly the next level is waiting.</>}
        steps={[
          { do: <>Depth-first: it starts with 1, and each expansion adds <M>{r`3 - 1 = 2`}</M>.</>, math: r`1 + 5 \cdot 2 = 11` },
          { do: <>Breadth-first: all nodes of depth 5.</>, math: r`3^5 = 243` },
        ]}
        check={<>Both have reached depth 5. One list grows by adding, the other by multiplying. At depth 10 it would be 21 against 59,049.</>}
      />
    ),
  },
  {
    id: "st-c1", band: 3,
    statement: <>You have a jug for 6 litres and one for 9, without any marks. You can fill a jug, empty it, or pour one into the other until the first is empty or the second is full. How many different amounts other than 0 can you ever get into a jug? And with jugs for 4 and 9 litres?</>,
    hints: [<span key="1">Don&rsquo;t draw the whole graph. What do all amounts have in common, whatever you do?</span>, <span key="2">With 6 and 9, everything stays divisible by 3. With 4 and 9, there&rsquo;s no such number except 1.</span>],
    answer: r`3,\ \ 9`, verify: "3, 9",
    technique: "something that no move can change",
    solution: (
      <Solve
        idea={<>Before you search, look for something that <strong>never changes</strong>. Filling adds 6 or 9, emptying takes away, pouring moves. So every amount is a sum or difference of sixes and nines, and divisible by 3.</>}
        steps={[
          { do: <>With 6 and 9: only 3, 6 and 9 are possible. All can be reached: fill the 9, pour into the 6, and 3 are left.</>, math: r`3` },
          { do: <>With 4 and 9 there’s no common divisor. Fill the 4 again and again, pour into the 9, and empty the 9 when it’s full. It then holds one after another</>, math: r`4, \ 8, \ 3, \ 7, \ 2, \ 6, \ 1, \ 5, \ 9 \quad\Rightarrow\quad 9` },
        ]}
        check={<>How does 8 become 3? Fill the 4, pour 1 into the 9 to make it full, empty the 9, and pour the remaining 3 in. And a search for 4 litres with the jugs 6 and 9 would go through all states and fail. The argument tells you so in advance.</>}
      />
    ),
  },
  {
    id: "st-c2", band: 3,
    statement: <>Five coins lie in a row, all showing heads. One move turns over two neighbouring coins. How many of the 32 patterns can you ever reach? And how many moves does it take, at least, until only the first and the last coin show tails?</>,
    hints: [<span key="1">Count the tails after each move. What can that number do?</span>, <span key="2">It changes by 2 or not at all, so it stays even. For the second question: which pairs have to be turned an odd number of times?</span>],
    answer: r`16,\ \ 4`, verify: "16, 4",
    technique: "parity cuts the state space in half",
    solution: (
      <Solve
        idea={<>Again something never changes: turning two coins changes the number of tails by 0 or 2. So it stays <strong>even</strong>. And turning the same pair twice does nothing, so each pair is used once or not at all.</>}
        steps={[
          { do: <>Half of the 32 patterns have an even number of tails.</>, math: r`\frac{32}{2} = 16`, why: <>All can be reached: 4 pairs, each used or not, give <M>{r`2^4 = 16`}</M> different patterns.</> },
          { do: <>Coins 1 and 5 shall turn. Coin 1 is only in the pair (1, 2), so that one is needed. Then coin 2 has turned and must turn back: so (2, 3). Then (3, 4), and (4, 5).</>, math: r`4` },
        ]}
        check={<>Go through it: after the four pairs, coins 2, 3 and 4 have been turned twice, coins 1 and 5 once. So the shortest way to any pattern is unique, up to the order of its moves.</>}
      />
    ),
  },
  {
    id: "st-c3", band: 3, many: true,
    statement: <>A tree has <M>b</M> children at every node, down to depth <M>m</M>, and <em>every</em> leaf is a goal. No other node is one. Which are true?</>,
    hints: [<span key="1">Follow the very first branch of depth-first search. What&rsquo;s at its end?</span>, <span key="2">And how much must breadth-first search do before it takes its first leaf?</span>],
    options: opts(<>Depth-first search takes only <M>{r`m + 1`}</M> nodes.</>, <>Breadth-first search expands all nodes above depth <M>m</M> first.</>, <>Both return paths of the same length.</>, <>Depth-first search needs more memory than breadth-first search.</>),
    verify: "A, B, C",
    technique: "if goals are everywhere at the bottom, dive",
    solution: (
      <Solve
        idea={<>If <strong>every</strong> leaf is a goal and no other node is, there’s nothing to gain by looking at the upper levels carefully. All goals are equally deep. So the first branch to the bottom already wins.</>}
        choices={[
          <>It walks down the first branch: depth 0 to <M>{r`m`}</M>, that’s <M>{r`m + 1`}</M> nodes.</>,
          <>Breadth-first search goes level by level. All goals are on level <M>{r`m`}</M>. So it has to go through every level above it completely first.</>,
          <>Every goal has the depth <M>{r`m`}</M>. There’s no shorter path to miss.</>,
          <>It keeps at most <M>{r`(b - 1)m + 1`}</M> nodes waiting. Breadth-first has <M>{r`b^m`}</M>.</>,
        ]}
        right="A, B, C"
        check={<>Filling in a puzzle is like this: every complete filling has the same depth. That’s why puzzles are solved depth-first, and maps are not.</>}
      />
    ),
  },
  {
    id: "st-c4", band: 3,
    statement: <>You start with the number 1. One step either multiplies by 3 or adds 2. What&rsquo;s the smallest number of steps to 41? And to 45?</>,
    hints: [<span key="1">Forwards, every number has two successors. How many predecessors does a number like 41 have?</span>, <span key="2">41 isn&rsquo;t divisible by 3, so the last step was +2. Go on backwards from 39.</span>],
    answer: r`6,\ \ 4`, verify: "6, 4",
    technique: "search from the end, where there's less choice",
    solution: (
      <Solve
        idea={<>Think <strong>backwards</strong> from the target. A number came either from “minus 2” or, if it’s divisible by 3, from “divided by 3”. Dividing goes much faster, so use it whenever you can get there soon.</>}
        steps={[
          { do: <>41 isn’t divisible by 3, so it comes from 39. 39 comes from 13. 13 comes from 11, and 11 from 9. Then 3 and 1.</>, math: r`1 \to 3 \to 9 \to 11 \to 13 \to 39 \to 41 \quad\Rightarrow\quad 6` },
          { do: <>45 comes from 15, that from 5, that from 3, and that from 1.</>, math: r`1 \to 3 \to 5 \to 15 \to 45 \quad\Rightarrow\quad 4` },
        ]}
        check={<>Could 41 be done in 5? Then you’d need 39 in 4 steps: so 13 in 3 steps, or 37 in 3 (and that only from 35 in 2). But one step leads only to 3, two steps to 5 and 9, three steps to 7, 11, 15 and 27. No 13 and no 35 among them. So no.</>}
      />
    ),
  },
];
