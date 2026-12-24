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
      <>
        <MathBlock>{r`1 + 2 + 4 + 8 + 16 + 32 = 2^6 - 1 = 63.`}</MathBlock>
        <p><strong>Check:</strong> the last level alone has more nodes than all the levels above it together. So the work of breadth-first search is nearly all in the last level it looks at.</p>
      </>
    ),
  },
  {
    id: "st-a2", band: 1,
    statement: <>A robot stands in one of the cells of a 4 by 5 grid, faces one of four directions, and has a battery level from 0 to 9. How many states are there? And how many if there&rsquo;s also a door that can be open or closed?</>,
    answer: r`800,\ \ 1600`, verify: "800, 1600",
    solution: (
      <>
        <MathBlock>{r`20 \cdot 4 \cdot 10 = 800, \qquad 800 \cdot 2 = 1600.`}</MathBlock>
        <p><strong>Check:</strong> each thing that can change on its own multiplies the number. Ten doors would multiply it by <M>{r`2^{10} = 1024`}</M>. That&rsquo;s why you leave out everything that doesn&rsquo;t matter for the goal.</p>
      </>
    ),
  },
  {
    id: "st-a3", band: 1, many: true,
    statement: <>Every state has only finitely many neighbours. Which are true?</>,
    options: opts(<>If there&rsquo;s a path to the goal, breadth-first search finds one with the fewest steps.</>, <>If depth-first search finds a path, it has the fewest steps.</>, <>If the steps have different costs, breadth-first search finds the cheapest path.</>, <>In a finite graph, depth-first search that remembers what it has seen finds a path if there is one.</>),
    verify: "A, D",
    solution: (
      <>
        <p>A: it looks at all states one step away, then two steps, and so on. D: it never looks at a state twice, so it can&rsquo;t run for ever, and it stops only when nothing reachable is left.</p>
        <p><strong>B</strong>: it follows the first branch as deep as it goes. A goal next to the start, on the second branch, can be found by a long detour.</p>
        <p><strong>C</strong>: it counts steps, not costs. One step for 10 beats three steps for 1 each.</p>
        <p><strong>Check:</strong> for C, take S to G directly for 10, and S to A to B to G for 1 each. Breadth-first search returns the direct way.</p>
      </>
    ),
  },
  {
    id: "st-a4", band: 1,
    statement: <><p style={{ margin: "0 0 8px" }}>The children of a node are taken from left to right. As which number is F taken by breadth-first search, and by depth-first search? And H, in the same order? (A is number 1.)</p>
      <TreeDraw t="A(B(D,E(H,I)),C(F,G(J,)))" label="a tree with root A; children B and C; B has D and E, E has H and I; C has F and G, G has J" accent={PURPLE} /></>,
    answer: r`6,\ \ 8,\ \ 8,\ \ 5`, verify: "6, 8, 8, 5",
    solution: (
      <>
        <p>Breadth-first goes level by level: A, B, C, D, E, F, G, H, I, J. So F is number 6 and H is number 8.</p>
        <p>Depth-first finishes the whole left part first: A, B, D, E, H, I, C, F, G, J. So F is number 8 and H is number 5.</p>
        <p><strong>Check:</strong> F is higher up in the tree and H is further left. Each method prefers one of the two.</p>
      </>
    ),
  },
  {
    id: "st-a5", band: 1, many: true,
    statement: <>Which are true about the memory of a search?</>,
    options: opts(<>The waiting list of breadth-first search can grow exponentially with the depth.</>, <>Depth-first search on a tree only needs memory for the current path and the siblings along it.</>, <>Remembering all states that were seen costs nothing.</>, <>Without remembering, depth-first search can run for ever even in a graph with three states.</>),
    verify: "A, B, D",
    solution: (
      <>
        <p>A: before it goes to the next level, the whole level is waiting. B: everything to the left is finished and forgotten. D: with S, A and G, and an edge between S and A, it can go S, A, S, A and so on.</p>
        <p><strong>C</strong>: the list of seen states can become as large as the whole graph. For depth-first search, that takes away its one advantage.</p>
        <p><strong>Check:</strong> in practice memory runs out before patience does. That&rsquo;s why the next page looks for a method with the memory of one and the answers of the other.</p>
      </>
    ),
  },
  {
    id: "st-b1", band: 2,
    statement: <><p style={{ margin: "0 0 8px" }}>Search from S to G. Neighbours come in alphabetical order, a state that was already seen isn&rsquo;t added again, and you stop when G is taken from the list. How many states does breadth-first search take, G included, and how many steps has its path? The same two numbers for depth-first search?</p>
      <GraphDraw g="S>A S>B A>C A>D B>F C>E D>F F>G" at={{ S: [0, 1], A: [1, 0.3], B: [1, 1.8], C: [2, 0], D: [2, 0.9], E: [3, 0], F: [2.4, 1.8], G: [3.4, 1.4] }} unit={82} label="a directed graph with the arrows S to A, S to B, A to C, A to D, B to F, C to E, D to F and F to G" accent={PURPLE} /></>,
    answer: r`8,\ \ 3,\ \ 7,\ \ 4`, verify: "8, 3, 7, 4",
    solution: (
      <>
        <p><strong>Breadth-first:</strong> S, A, B, C, D, F, E, G. That&rsquo;s 8 states. F was added by B, before D had its turn, so the path is S, B, F, G with 3 steps.</p>
        <p><strong>Depth-first:</strong> S, A, C, E. That&rsquo;s a dead end, so back to D, then F, G. That&rsquo;s 7 states, and the path is S, A, D, F, G with 4 steps.</p>
        <p><strong>Check:</strong> depth-first was a little quicker and found the longer way. With B before A it would have been the other way round. So it depends on luck.</p>
      </>
    ),
  },
  {
    id: "st-b2", band: 2,
    statement: <>Every node of a tree has 4 children. The only goal is the leftmost node at depth 3. How many nodes does breadth-first search expand if it tests for the goal when a node is <em>taken</em> from the list? And if it tests each node as soon as it&rsquo;s <em>generated</em>?</>,
    answer: r`21,\ \ 6`, verify: "21, 6",
    solution: (
      <>
        <p>Tested when taken: all nodes down to depth 2 are expanded first, <M>{r`1 + 4 + 16 = 21`}</M>. Then the goal is the next one taken.</p>
        <p>Tested when generated: the goal shows up when its parent, the leftmost node at depth 2, is expanded. Before that come <M>{r`1 + 4 = 5`}</M> nodes, so 6 in all.</p>
        <p><strong>Check:</strong> the difference is up to one whole level, a factor of about 4 here. It&rsquo;s safe to test early in breadth-first search, because all steps count the same. When steps have costs, it isn&rsquo;t.</p>
      </>
    ),
  },
  {
    id: "st-b3", band: 2, many: true,
    statement: <>In a maze you have to pick up three keys, in any order, and then reach the exit, in as few steps as possible. What must a state contain?</>,
    options: opts(<>your position</>, <>which keys you have</>, <>how many steps you&rsquo;ve taken so far</>, <>the order in which you picked up the keys</>),
    verify: "A, B",
    solution: (
      <>
        <p>A state holds what decides which moves are possible from now on, and whether you&rsquo;re done. That&rsquo;s the position and the keys.</p>
        <p><strong>C</strong> belongs to the search, not to the state. With it, the same situation after 10 and after 12 steps would be two states, and there would be endlessly many.</p>
        <p><strong>D</strong> changes nothing for the rest of the way. It would only multiply the number of states.</p>
        <p><strong>Check:</strong> with 100 cells there are <M>{r`100 \cdot 2^3 = 800`}</M> states. The position alone isn&rsquo;t enough: standing at the exit without the keys and with them isn&rsquo;t the same thing.</p>
      </>
    ),
  },
  {
    id: "st-b4", band: 2,
    statement: <>A tree has 2 children at every node, down to depth 4, and one goal among the leaves. Depth-first search goes to the left first and tests a node when it&rsquo;s taken. How many nodes does it take, the goal included, if the goal is the rightmost leaf? And if it&rsquo;s the leftmost one?</>,
    answer: r`31,\ \ 5`, verify: "31, 5",
    solution: (
      <>
        <p>The rightmost leaf is the very last node in this order, so all <M>{r`2^5 - 1 = 31`}</M> nodes are taken. The leftmost one lies at the end of the first branch: 5 nodes, at the depths 0 to 4.</p>
        <p><strong>Check:</strong> breadth-first search would take 31 and 16. So for the best case, depth-first is far ahead, and for the worst they&rsquo;re equal.</p>
      </>
    ),
  },
  {
    id: "st-b5", band: 2,
    statement: <>You stand on an endless grid and can step to any of the 4 neighbouring cells. How many different cells can you reach in at most 3 steps, the start included? How many nodes does the search tree have down to depth 3, if nothing is remembered?</>,
    answer: r`25,\ \ 85`, verify: "25, 85",
    solution: (
      <>
        <p>Cells at a distance of exactly 1, 2 and 3 steps: 4, 8 and 12. With the start that&rsquo;s 25. The tree has <M>{r`1 + 4 + 16 + 64 = 85`}</M> nodes.</p>
        <p><strong>Check:</strong> at depth 10 it&rsquo;s 221 cells against about 1.4 million nodes. The cells grow like a square, the tree like a power of 4. That&rsquo;s what remembering is worth on a map.</p>
      </>
    ),
  },
  {
    id: "st-b6", band: 2, many: true,
    statement: <>Which are true?</>,
    options: opts(<>If there&rsquo;s exactly one way from the start to every state, it makes no difference for the order whether you remember seen states.</>, <>If new states are always put at the front of the waiting list, you get depth-first search.</>, <>If you always take the waiting state with the smallest depth, you get breadth-first search.</>, <>If breadth-first search looks at the neighbours in another order, it can return a path with more steps.</>),
    verify: "A, B, C",
    solution: (
      <>
        <p>A: then the graph is a tree, and no state is ever met twice. B and C describe the two methods by their list. (In C, among equal depths, the older one first.)</p>
        <p><strong>D</strong>: another order can give <em>another</em> shortest path, but never a longer one. All states with 2 steps are still taken before any with 3.</p>
        <p><strong>Check:</strong> for depth-first search D would be true. Its answer depends on the order completely.</p>
      </>
    ),
  },
  {
    id: "st-b7", band: 2,
    statement: <>A knight stands in a corner of a 3 by 3 board. (It moves two cells in one direction and one cell to the side.) How many moves does it need, at least, to reach the opposite corner? How many of the 9 cells can it ever stand on?</>,
    answer: r`4,\ \ 8`, verify: "4, 8",
    solution: (
      <>
        <p>Call the cells by row and column, from (1, 1). Level by level: 1 move leads to (2, 3) and (3, 2). From those, 2 moves lead to (3, 1) and (1, 3), 3 moves to (1, 2) and (2, 1), and 4 moves to (3, 3).</p>
        <p>The middle cell (2, 2) never appears: a knight&rsquo;s move from there would leave the board. So 8 cells.</p>
        <p><strong>Check:</strong> the 8 cells form a ring, in which each has exactly two neighbours. The opposite corner is halfway round.</p>
      </>
    ),
  },
  {
    id: "st-b8", band: 2,
    statement: <>Every node of a tree has 3 children. How many nodes are waiting in depth-first search right after it has expanded the first 5 nodes, all of them on the leftmost branch? How many are waiting in breadth-first search right after it has expanded all nodes down to depth 4?</>,
    answer: r`11,\ \ 243`, verify: "11, 243",
    solution: (
      <>
        <p>Each expansion takes 1 node off the list and adds 3, so the list grows by 2: <M>{r`1 + 5 \cdot 2 = 11`}</M>.</p>
        <p>After all nodes down to depth 4, exactly the nodes at depth 5 are waiting: <M>{r`3^5 = 243`}</M>.</p>
        <p><strong>Check:</strong> both have reached depth 5. One list grows with the depth, the other is a power of it.</p>
      </>
    ),
  },
  {
    id: "st-c1", band: 3,
    statement: <>You have a jug for 6 litres and one for 9, without any marks. You can fill a jug, empty it, or pour one into the other until the first is empty or the second is full. How many different amounts other than 0 can you ever get into a jug? And with jugs for 4 and 9 litres?</>,
    hints: [<span key="1">Don&rsquo;t draw the whole graph. What do all amounts have in common, whatever you do?</span>, <span key="2">With 6 and 9, everything stays divisible by 3. With 4 and 9, there&rsquo;s no such number except 1.</span>],
    answer: r`3,\ \ 9`, verify: "3, 9",
    technique: "something that no move can change",
    solution: (
      <>
        <p>Filling adds 6 or 9, emptying takes away, and pouring moves what&rsquo;s there. So every amount is a sum or difference of sixes and nines, and divisible by 3. That leaves 3, 6 and 9, and all three can be reached: fill the 9 and pour into the 6, and 3 are left.</p>
        <p>4 and 9 have no common divisor. Fill the 4 again and again and pour it into the 9, emptying the 9 when it&rsquo;s full. The 9 then holds 4, 8, 3, 7, 2, 6, 1, 5, 9: all amounts from 1 to 9.</p>
        <p><strong>Check:</strong> so a search for 4 litres with the jugs 6 and 9 would go through all reachable states and fail. The argument tells you so without a search.</p>
      </>
    ),
  },
  {
    id: "st-c2", band: 3,
    statement: <>Five coins lie in a row, all showing heads. One move turns over two neighbouring coins. How many of the 32 patterns can you ever reach? And how many moves does it take, at least, until only the first and the last coin show tails?</>,
    hints: [<span key="1">Count the tails after each move. What can that number do?</span>, <span key="2">It changes by 2 or not at all, so it stays even. For the second question: which pairs have to be turned an odd number of times?</span>],
    answer: r`16,\ \ 4`, verify: "16, 4",
    technique: "parity cuts the state space in half",
    solution: (
      <>
        <p>The number of tails is always even. Half of the 32 patterns have an even number, 16, and you can reach each of them.</p>
        <p>There are 4 pairs: 1 and 2, 2 and 3, 3 and 4, 4 and 5. Turning a pair twice is useless. Coin 1 must turn, so the first pair is needed. Then coin 2 has turned and must turn back, so the second pair is needed too, and so on. All 4.</p>
        <p><strong>Check:</strong> with 4 pairs, each used or not, there are <M>{r`2^4 = 16`}</M> combinations, and each gives another pattern. That&rsquo;s the 16 again. So the shortest way to any pattern is unique, up to the order of its moves.</p>
      </>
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
      <>
        <p>A: the first branch ends in a goal. B: the first leaf is taken only after all higher levels. C: every goal has depth <M>m</M>, so there&rsquo;s no shorter path to miss.</p>
        <p><strong>D</strong>: it keeps at most <M>{r`(b - 1)m + 1`}</M> nodes waiting. Breadth-first has <M>{r`b^m`}</M>.</p>
        <p><strong>Check:</strong> filling in a puzzle is like this: every complete filling has the same depth. That&rsquo;s why puzzles are solved depth-first, and maps are not.</p>
      </>
    ),
  },
  {
    id: "st-c4", band: 3,
    statement: <>You start with the number 1. One step either multiplies by 3 or adds 2. What&rsquo;s the smallest number of steps to 41? And to 45?</>,
    hints: [<span key="1">Forwards, every number has two successors. How many predecessors does a number like 41 have?</span>, <span key="2">41 isn&rsquo;t divisible by 3, so the last step was +2. Go on backwards from 39.</span>],
    answer: r`6,\ \ 4`, verify: "6, 4",
    technique: "search from the end, where there's less choice",
    solution: (
      <>
        <p>41 comes from 39. 39 comes from 13 (or from 37, which is only 2 less). 13 isn&rsquo;t divisible by 3, so it comes from 11, and that from 9. 9 comes from 3, and 3 from 1:</p>
        <MathBlock>{r`1 \to 3 \to 9 \to 11 \to 13 \to 39 \to 41, \qquad 1 \to 3 \to 5 \to 15 \to 45.`}</MathBlock>
        <p>That&rsquo;s 6 steps and 4 steps.</p>
        <p><strong>Check:</strong> could 41 be done in 5? The last step is +2 from 39. Then you&rsquo;d need 39 in 4 steps. From 13 that means 13 in 3 steps, and from 37 it means 35 in 2. But 3 steps only lead to 7, 11, 15 and 27, and 2 steps to 5 and 9. So no.</p>
      </>
    ),
  },
];
