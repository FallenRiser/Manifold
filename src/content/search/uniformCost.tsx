import { M, MathBlock } from "@/components/Math";
import { opts } from "@/components/opts";
import { GraphDraw } from "@/components/drawings";
import type { Problem } from "@/components/Practice";

// Practice set for search-and-reasoning/uniform-cost-and-deepening. Recomputed in scripts/alg_cases/ucs.py.
const r = String.raw;
const PURPLE = "var(--c-theory)";

export const COST_PROBLEMS: Problem[] = [
  {
    id: "uc-a1", band: 1,
    statement: <><p style={{ margin: "0 0 8px" }}>What&rsquo;s the cost of the way from S to G that uniform cost search returns? And of the one that breadth-first search returns?</p>
      <GraphDraw g="S>G:10 S>A:2 A>B:3 B>G:2" at={{ S: [0, 1], A: [1, 0.2], B: [2.2, 0.2], G: [3.2, 1] }} unit={82} label="arrows S to G with cost 10, S to A with 2, A to B with 3, B to G with 2" accent={PURPLE} /></>,
    answer: r`7,\ \ 10`, verify: "7, 10",
    solution: (
      <>
        <p>Uniform cost takes S (0), A (2), B (5) and then G, which has improved from 10 to 7. Breadth-first counts steps, and S to G is a single one. Its cost is 10.</p>
        <p><strong>Check:</strong> there are only two ways, <M>{r`2 + 3 + 2 = 7`}</M> and 10.</p>
      </>
    ),
  },
  {
    id: "uc-a2", band: 1,
    statement: <>Every node of a tree has 2 children, and the only goal is the last node at depth 4. How many nodes does iterative deepening take in all its rounds together, the goal included? And breadth-first search?</>,
    answer: r`57,\ \ 31`, verify: "57, 31",
    solution: (
      <>
        <p>The rounds with the limits 0 to 4 each take a whole tree:</p>
        <MathBlock>{r`1 + 3 + 7 + 15 + 31 = 57.`}</MathBlock>
        <p>Breadth-first search takes the last tree once: 31.</p>
        <p><strong>Check:</strong> all rounds before the last one together, 26, are still fewer than the last one alone. With 2 children that&rsquo;s the worst it gets. With more children the early rounds hardly count.</p>
      </>
    ),
  },
  {
    id: "uc-a3", band: 1, many: true,
    statement: <>All costs are positive, and the graph is finite. Which are true for uniform cost search?</>,
    options: opts(<>If all steps cost the same, it takes states in the order of their number of steps, like breadth-first search.</>, <>It returns a cheapest way, if there&rsquo;s one at all.</>, <>It may stop as soon as the goal is on the waiting list.</>, <>The costs of the states that it takes never fall.</>),
    verify: "A, B, D",
    solution: (
      <>
        <p>A: then the cost is the number of steps times a constant. D: it always takes the cheapest one, and new ones can only be more expensive. B follows from D: when the goal is taken, everything cheaper has been looked at already.</p>
        <p><strong>C</strong>: the goal can get on the list by an expensive way, while a cheaper one is still waiting to be found. In a1 it&rsquo;s first listed with 10, and in the end it costs 7.</p>
        <p><strong>Check:</strong> so test the goal when it&rsquo;s taken, never when it&rsquo;s generated.</p>
      </>
    ),
  },
  {
    id: "uc-a4", band: 1,
    statement: <>Every node of a tree has 2 children, with no end. Depth-first search goes to the left first, tests a node when it&rsquo;s taken, and doesn&rsquo;t go deeper than its limit. The only goal is at depth 4. How many nodes does it take with the limit 3? In another tree, the only goal is the
      right child of the root. How many nodes does it take there with the limit 5, the goal included?</>,
    answer: r`15,\ \ 33`, verify: "15, 33",
    solution: (
      <>
        <p>With the limit 3 it takes the whole tree down to depth 3, <M>{r`2^4 - 1 = 15`}</M> nodes, and finds nothing.</p>
        <p>In the other tree, it first takes the root and then everything below the left child, down to depth 5. That&rsquo;s a full tree with 5 levels, 31 nodes. Then the goal: <M>{r`1 + 31 + 1 = 33`}</M>.</p>
        <p><strong>Check:</strong> breadth-first search would find that goal as its third node. A limit that&rsquo;s too small misses the goal, and one that&rsquo;s too large wastes time beside it.</p>
      </>
    ),
  },
  {
    id: "uc-a5", band: 1, many: true,
    statement: <>Which are true about iterative deepening, if every step costs the same and every node has at least 2 children?</>,
    options: opts(<>It needs only about as much memory as depth-first search.</>, <>It finds a way with the fewest steps.</>, <>For a goal at depth <M>d</M> it takes about <M>d</M> times as many nodes as breadth-first search.</>, <>If the goal is the last node of its level, most of the nodes are taken in the last round.</>),
    verify: "A, B, D",
    solution: (
      <>
        <p>A: each round is a depth-first search. B: a goal at depth <M>d</M> is found in the round with the limit <M>d</M>, and all earlier rounds have shown that there&rsquo;s nothing nearer. D: the last level alone has more nodes than all the others together.</p>
        <p><strong>C</strong>: the upper levels are repeated many times, but they&rsquo;re tiny. With 2 children it&rsquo;s at most about twice as many, with 10 children about 11% more.</p>
        <p><strong>Check:</strong> for 2 children and depth 4 it&rsquo;s 57 against 31, a factor of 1.8. Not 4.</p>
      </>
    ),
  },
  {
    id: "uc-b1", band: 2,
    statement: <><p style={{ margin: "0 0 8px" }}>Search from S to G. Ties go by the alphabet. How many states does uniform cost search take, G included? What does its way cost? And what does the way cost that breadth-first search finds?</p>
      <GraphDraw g="S>A:2 S>B:5 A>C:4 A>D:7 B>D:1 C>G:5 D>E:1 E>G:2 D>G:6@0.35" at={{ S: [0, 1], A: [1, 0], B: [1, 2], C: [2.2, 0], D: [2, 1.2], E: [2.9, 2], G: [3.7, 0.8] }} unit={80} label="arrows S to A 2, S to B 5, A to C 4, A to D 7, B to D 1, C to G 5, D to E 1, E to G 2, D to G 6" accent={PURPLE} /></>,
    answer: r`7,\ \ 9,\ \ 11`, verify: "7, 9, 11",
    solution: (
      <>
        <p>The waiting list, with costs:</p>
        <ul>
          <li>take S (0): A 2, B 5</li>
          <li>take A (2): B 5, C 6, D 9</li>
          <li>take B (5): D gets cheaper, <M>{r`5 + 1 = 6`}</M>. So C 6, D 6</li>
          <li>take C (6): D 6, G 11</li>
          <li>take D (6): E 7, G 11. (Over D, G would cost 12, so 11 stays.)</li>
          <li>take E (7): G gets cheaper, 9</li>
          <li>take G (9)</li>
        </ul>
        <p>All 7 states are taken, and the way is S, B, D, E, G. Breadth-first search meets G first from C: S, A, C, G, with 3 steps and the cost <M>{r`2 + 4 + 5 = 11`}</M>.</p>
        <p><strong>Check:</strong> the costs of the taken states are 0, 2, 5, 6, 6, 7, 9. They never fall.</p>
      </>
    ),
  },
  {
    id: "uc-b2", band: 2,
    statement: <>Every state has 4 neighbours that haven&rsquo;t been seen before, and the goal is 8 steps away. You search from both ends, and both searches finish depth 4 completely. How many nodes is that together, counting both roots? And how many are there down to depth 8 if you search from one
      end only?</>,
    answer: r`682,\ \ 87{,}381`, verify: "682, 87381",
    solution: (
      <>
        <MathBlock>{r`2 \cdot \frac{4^5 - 1}{3} = 2 \cdot 341 = 682, \qquad \frac{4^9 - 1}3 = \frac{262143}3 = 87{,}381.`}</MathBlock>
        <p><strong>Check:</strong> the factor is about 128. Each search goes only half as deep, and <M>{r`4^4`}</M> is the root of <M>{r`4^8`}</M>.</p>
      </>
    ),
  },
  {
    id: "uc-b3", band: 2, many: true,
    statement: <>All costs in a graph are positive. You change every one of them in the same way. Which are true?</>,
    options: opts(<>If you add 1 to every cost, another way can become the cheapest.</>, <>If you multiply every cost by 3, a cheapest way stays a cheapest way.</>, <>If you add 1 to every cost, the way that breadth-first search finds can change.</>, <>If you add 1 to every cost, uniform cost search can take the states in another order.</>),
    verify: "A, B, D",
    solution: (
      <>
        <p>A: three steps for 2 each cost 6, and one step costs 7. With 1 more for each step it&rsquo;s 9 against 8. B: every way costs three times as much, so the order stays. D follows from A: the costs of the states change by different amounts, depending on their number of steps.</p>
        <p><strong>C</strong>: breadth-first search doesn&rsquo;t look at costs at all.</p>
        <p><strong>Check:</strong> adding a constant is a fee for each step, so it favours ways with few steps. Multiplying is only another currency.</p>
      </>
    ),
  },
  {
    id: "uc-b4", band: 2,
    statement: <>Every node has 10 children, and the goal is the last node at depth 3. How many nodes does iterative deepening take in all rounds, and how many does breadth-first search take?</>,
    answer: r`1234,\ \ 1111`, verify: "1234, 1111",
    solution: (
      <>
        <MathBlock>{r`1 + 11 + 111 + 1111 = 1234, \qquad 1 + 10 + 100 + 1000 = 1111.`}</MathBlock>
        <p><strong>Check:</strong> or by levels: the 1,000 at the bottom are taken once, the 100 above twice, the 10 three times and the root four times. <M>{r`1000 + 200 + 30 + 4 = 1234`}</M>. That&rsquo;s 11% more than breadth-first search, for a memory of about 28 nodes instead of 1,000.</p>
      </>
    ),
  },
  {
    id: "uc-b5", band: 2,
    statement: <>The cheapest ways from S cost: A 2, B 3, C 5, D 6, F 9, G 8, H 8. All costs are positive. How many states does uniform cost search take until it takes the goal G, both S and G included, if ties go by the alphabet? And how many at most, if ties can go either way?</>,
    answer: r`6,\ \ 7`, verify: "6, 7",
    solution: (
      <>
        <p>States are taken in the order of their cheapest cost: S 0, A 2, B 3, C 5, D 6, then G 8. That&rsquo;s 6. H costs 8 too, and if it comes first, it&rsquo;s 7. F is never taken.</p>
        <p><strong>Check:</strong> you didn&rsquo;t need the graph. Uniform cost search takes exactly the states that are cheaper than the goal, plus some that cost the same. It searches in all directions alike, also away from the goal.</p>
      </>
    ),
  },
  {
    id: "uc-b6", band: 2, many: true,
    statement: <>You search from the start and from the goal at the same time, until the two meet. Which are true?</>,
    options: opts(<>You need to be able to walk the steps backwards.</>, <>It&rsquo;s easiest if the goal is a single, known state.</>, <>At least one of the two searches must remember its states, so that the other can notice the meeting.</>, <>It never takes more states than a search from one end.</>),
    verify: "A, B, C",
    solution: (
      <>
        <p>A: from the goal you ask which states lead <em>to</em> it. B: &ldquo;any position in which I&rsquo;ve won&rdquo; is a goal with countless starting points. C: without a list there&rsquo;s nothing to compare with.</p>
        <p><strong>D</strong>: on a line of states, one behind the other, both kinds take about the same number, and rounding can make it one more. If there are far more ways into the goal than out of the start, the backward half can even be the larger one.</p>
        <p><strong>Check:</strong> the great gain comes from the branching. Where each state has several new neighbours, half the depth is worth far more than half the work.</p>
      </>
    ),
  },
  {
    id: "uc-b7", band: 2,
    statement: <>The arrows are S to A with the cost 3, S to B with 1, B to G with 6 and A to G with 2. You want to use breadth-first search. So you replace every arrow of cost <M>c</M> by a chain of <M>c</M> arrows of cost 1, with new states in between. How many new states do you need? How many steps has the way
      that breadth-first search finds now?</>,
    answer: r`8,\ \ 5`, verify: "8, 5",
    solution: (
      <>
        <p>An arrow of cost <M>c</M> needs <M>{r`c - 1`}</M> states in between: <M>{r`2 + 0 + 5 + 1 = 8`}</M>.</p>
        <p>The number of steps is now the old cost: S, A, G is 5, and S, B, G is 7. So it finds 5.</p>
        <p><strong>Check:</strong> that&rsquo;s the cheapest way of the old graph. So uniform cost search does what breadth-first search would do on the stretched graph, without visiting the 8 extra states. With costs like 1,000 that matters.</p>
      </>
    ),
  },
  {
    id: "uc-b8", band: 2,
    statement: <>Every state has only one neighbour, and the goal is at the end of a chain, 99 steps away. How many states does iterative deepening take in all rounds, and how many does breadth-first search take?</>,
    answer: r`5050,\ \ 100`, verify: "5050, 100",
    solution: (
      <>
        <p>The rounds take 1, 2, 3, …, 100 states:</p>
        <MathBlock>{r`\frac{100 \cdot 101}2 = 5050.`}</MathBlock>
        <p><strong>Check:</strong> that&rsquo;s 50 times as much. Iterative deepening is only cheap because levels grow. Where they don&rsquo;t, raise the limit in larger steps, or double it each time.</p>
      </>
    ),
  },
  {
    id: "uc-c1", band: 3,
    statement: <>The arrows are S to A with the cost 2, S to B with 5, B to A with −4, and A to G with 1. Uniform cost search never looks at a state again once it has been taken. What does the way cost that it returns? And what does the cheapest way cost?</>,
    hints: [<span key="1">Follow the method honestly, step by step. When is A taken?</span>, <span key="2">A is taken with the cost 2, long before B. Is there a cheaper way to A?</span>],
    answer: r`3,\ \ 2`, verify: "3, 2",
    technique: "taken means final, but only if no step pays you back",
    solution: (
      <>
        <p>It takes S (0), A (2), then G (3), and stops. The way S, A, G costs 3.</p>
        <p>Over B, A costs <M>{r`5 - 4 = 1`}</M>, and G then 2. The search never looked at B, because 5 seemed too expensive.</p>
        <p><strong>Check:</strong> its promise rests on one thought: a way that&rsquo;s already more expensive can&rsquo;t become cheaper again. A negative cost breaks exactly that. Adding 4 to every cost doesn&rsquo;t repair it, because it punishes ways with more steps: S, A, G would cost 11, and S, B, A, G 14.</p>
      </>
    ),
  },
  {
    id: "uc-c2", band: 3,
    statement: <><p style={{ margin: "0 0 8px" }}>All edges can be walked in both directions. What does the cheapest way from S to G cost? And the cheapest one that passes through D?</p>
      <GraphDraw g="S-A:4 S-B:2 A-B:1 A-C:5 B-D:8 C-D:2 C-E:3 D-G:3 E-G:1" at={{ S: [0, 1], A: [1, 0], B: [1, 2], C: [2.1, 0.2], D: [2.1, 1.8], E: [3.1, 0.2], G: [3.4, 1.3] }} unit={80} label="edges S A 4, S B 2, A B 1, A C 5, B D 8, C D 2, C E 3, D G 3, E G 1" accent={PURPLE} /></>,
    hints: [<span key="1">You don&rsquo;t have to change the search for the second question. Can you cut the way in two?</span>, <span key="2">The cheapest way through D is the cheapest one from S to D, plus the cheapest one from D to G.</span>],
    answer: r`12,\ \ 13`, verify: "12, 13",
    technique: "split the way at the place you must visit",
    solution: (
      <>
        <p>From S the cheapest costs are B 2, A 3 (over B), C 8, D 10, E 11, G 12. So the answer to the first is 12, by S, B, A, C, E, G.</p>
        <p>D costs 10, either straight from B or over C. From D to G it&rsquo;s 3. Together 13.</p>
        <p><strong>Check:</strong> the other way from D to G, over C and E, costs <M>{r`2 + 3 + 1 = 6`}</M>. And note that going through D costs only 1 more. The search from S gave you both answers nearly for free.</p>
      </>
    ),
  },
  {
    id: "uc-c3", band: 3, many: true,
    statement: <>Every node has 3 children, and every step costs the same. You change iterative deepening, and use the limits 1, 2, 4, 8, 16 and so on. The nearest goal is at depth <M>d</M>. Which are true?</>,
    hints: [<span key="1">In which round is a goal found? How deep may that round go?</span>, <span key="2">For <M>{r`d = 5`}</M> it&rsquo;s the round with the limit 8. What can depth-first search meet there before the goal at depth 5?</span>],
    options: opts(<>It still finds a goal.</>, <>It still finds a way with the fewest steps.</>, <>It needs fewer rounds, if <M>d</M> is large.</>, <>It may take far more nodes than before.</>),
    verify: "A, C, D",
    technique: "a limit above d gives up the fewest steps",
    solution: (
      <>
        <p>A: at some point the limit is at least <M>d</M>, and then a whole tree with a goal in it is searched. C: about <M>{r`\log_2 d`}</M> rounds instead of <M>{r`d + 1`}</M>. D: the last round may go nearly twice as deep as needed, and <M>{r`3^{2d}`}</M> is the square of <M>{r`3^d`}</M>.</p>
        <p><strong>B</strong>: with the limit 8, it may meet another goal at depth 8, on a branch further to the left, before the one at depth 5.</p>
        <p><strong>Check:</strong> so where levels grow quickly, step the limit by 1. On long chains, double it.</p>
      </>
    ),
  },
  {
    id: "uc-c4", band: 3,
    statement: <>A message passes through a network. Each connection delivers it with some probability, independently of the others: S to G with 0.7, S to A with 0.8, A to G with 0.9, S to B with 0.9, B to C with 0.9, C to G with 0.9. What&rsquo;s the largest probability that it arrives, along a single way? How many
      connections does that way have?</>,
    hints: [<span key="1">Along a way, the probabilities are multiplied. Uniform cost search adds. How do you turn one into the other?</span>, <span key="2">Use <M>{r`-\ln p`}</M> as the cost. It&rsquo;s never negative, and the smallest sum is the largest product.</span>],
    answer: r`0.729,\ \ 3`, verify: "0.729, 3",
    technique: "minus the logarithm turns products into costs",
    solution: (
      <>
        <MathBlock>{r`0.7, \qquad 0.8 \cdot 0.9 = 0.72, \qquad 0.9^3 = 0.729.`}</MathBlock>
        <p>The longest way is the best one.</p>
        <p><strong>Check:</strong> you can also run the search on the products directly: always take the state with the <em>largest</em> probability so far. Since no factor is above 1, it can only fall along a way, and that&rsquo;s the same promise as &ldquo;costs never fall&rdquo;.</p>
      </>
    ),
  },
];
