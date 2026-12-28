import { RowTable } from "@/components/dbDraw";
import { Solve } from "@/components/Solve";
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
      <Solve
        idea={<><strong>Uniform cost search</strong> always takes the waiting state with the lowest cost so far. If it finds a cheaper way to a waiting state, it lowers the entry. <strong>Breadth-first</strong> only counts steps.</>}
        steps={[
          { do: <>Uniform cost: S (0). Now G is listed with 10, A with 2. Take A: B gets <M>{r`2 + 3 = 5`}</M>. Take B: G would cost <M>{r`5 + 2 = 7`}</M>, less than 10, so lower it. Take G.</>, math: r`7` },
          { do: <>Breadth-first: S to G is a single step.</>, math: r`10` },
        ]}
        check={<>There are only two ways: <M>{r`2 + 3 + 2 = 7`}</M> and 10. Notice that G was on the list very early, with 10. If you stopped at that moment, you’d have the wrong answer.</>}
      />
    ),
  },
  {
    id: "uc-a2", band: 1,
    statement: <>Every node of a tree has 2 children, and the only goal is the last node at depth 4. How many nodes does iterative deepening take in all its rounds together, the goal included? And breadth-first search?</>,
    answer: r`57,\ \ 31`, verify: "57, 31",
    solution: (
      <Solve
        idea={<><strong>Iterative deepening</strong> runs depth-first searches with the limits 0, 1, 2, and so on, each time from the start. So add up the trees of all rounds. Breadth-first search goes through the last tree only once.</>}
        steps={[
          { do: <>The trees down to depth 0, 1, 2, 3 and 4.</>, math: r`1 + 3 + 7 + 15 + 31 = 57` },
          { do: <>Breadth-first search takes every node of the tree once:</>, math: r`31` },
        ]}
        check={<>All rounds before the last together take 26, still fewer than the last one alone. With 2 children that’s as bad as it gets. With more children the early rounds hardly count.</>}
      />
    ),
  },
  {
    id: "uc-a3", band: 1, many: true,
    statement: <>All costs are positive, and the graph is finite. Which are true for uniform cost search?</>,
    options: opts(<>If all steps cost the same, it takes states in the order of their number of steps, like breadth-first search.</>, <>It returns a cheapest way, if there&rsquo;s one at all.</>, <>It may stop as soon as the goal is on the waiting list.</>, <>The costs of the states that it takes never fall.</>),
    verify: "A, B, D",
    solution: (
      <Solve
        idea={<>The key thought: costs are positive, so a way can only become <strong>more expensive</strong> as it goes on. So when a state is taken as the cheapest of all waiting ones, no later way can beat it.</>}
        choices={[
          <>If each step costs the same, the cost is that number times the number of steps. So “cheapest first” is the same as “fewest steps first”.</>,
          <>When the goal is taken, everything cheaper has been looked at already.</>,
          <>The goal can get onto the list by an expensive way, while a cheaper one is still to be found.</>,
          <>It always takes the cheapest one, and new ones can only be more expensive.</>,
        ]}
        right="A, B, D"
        check={<>C happened in uc-a1: G was listed with 10 first, and the answer is 7. So test the goal when it’s <strong>taken</strong>, never when it’s generated.</>}
      />
    ),
  },
  {
    id: "uc-a4", band: 1,
    statement: <>Every node of a tree has 2 children, with no end. Depth-first search goes to the left first, tests a node when it&rsquo;s taken, and doesn&rsquo;t go deeper than its limit. The only goal is at depth 4. How many nodes does it take with the limit 3? In another tree, the only goal is the
      right child of the root. How many nodes does it take there with the limit 5, the goal included?</>,
    answer: r`15,\ \ 33`, verify: "15, 33",
    solution: (
      <Solve
        idea={<>Depth-first search with a <strong>limit</strong> walks through the whole tree down to that depth, from left to right, until it meets the goal. A limit that’s too small never meets it. One that’s too large wastes time on the left.</>}
        steps={[
          { do: <>Limit 3, and the goal is at depth 4: it takes everything down to depth 3 and finds nothing.</>, math: r`1 + 2 + 4 + 8 = 15` },
          { do: <>Limit 5, and the goal is the right child of the root: first the root, then everything below the left child down to depth 5. That’s a tree with 5 levels.</>, math: r`1 + 2 + 4 + 8 + 16 = 31` },
          { do: <>With the root and the goal.</>, math: r`1 + 31 + 1 = 33` },
        ]}
        check={<>Breadth-first search would find that goal as its third node. So you’d need to know the right limit in advance, and usually you don’t. That’s what iterative deepening solves.</>}
      />
    ),
  },
  {
    id: "uc-a5", band: 1, many: true,
    statement: <>Which are true about iterative deepening, if every step costs the same and every node has at least 2 children?</>,
    options: opts(<>It needs only about as much memory as depth-first search.</>, <>It finds a way with the fewest steps.</>, <>For a goal at depth <M>d</M> it takes about <M>d</M> times as many nodes as breadth-first search.</>, <>If the goal is the last node of its level, most of the nodes are taken in the last round.</>),
    verify: "A, B, D",
    solution: (
      <Solve
        idea={<>Each round is a depth-first search, so it needs little memory. The rounds go one level deeper each time, so nothing nearer can be missed. And the upper levels are repeated, but they’re tiny.</>}
        choices={[
          <>Each round is a depth-first search. So it only has to keep the current path and the siblings along it, not whole levels.</>,
          <>A goal at depth <M>{r`d`}</M> is found in the round with the limit <M>{r`d`}</M>. The earlier rounds have shown that nothing is nearer.</>,
          <>With 2 children it’s at most about <strong>twice</strong> as many, with 10 about 11% more. Not <M>{r`d`}</M> times.</>,
          <>The last level alone has more nodes than all the others together.</>,
        ]}
        right="A, B, D"
        check={<>For 2 children and depth 4 it’s 57 against 31, a factor of 1.8. By C it would have to be about 4.</>}
      />
    ),
  },
  {
    id: "uc-b1", band: 2,
    statement: <><p style={{ margin: "0 0 8px" }}>Search from S to G. Ties go by the alphabet. How many states does uniform cost search take, G included? What does its way cost? And what does the way cost that breadth-first search finds?</p>
      <GraphDraw g="S>A:2 S>B:5 A>C:4 A>D:7 B>D:1 C>G:5 D>E:1 E>G:2 D>G:6@0.35" at={{ S: [0, 1], A: [1, 0], B: [1, 2], C: [2.2, 0], D: [2, 1.2], E: [2.9, 2], G: [3.7, 0.8] }} unit={80} label="arrows S to A 2, S to B 5, A to C 4, A to D 7, B to D 1, C to G 5, D to E 1, E to G 2, D to G 6" accent={PURPLE} /></>,
    answer: r`7,\ \ 9,\ \ 11`, verify: "7, 9, 11",
    solution: (
      <Solve
        idea={<>Write down the waiting list with costs after every step. Take the cheapest. If a new way to a waiting state is cheaper, replace the entry. Breadth-first ignores the costs and counts steps.</>}
        steps={[
          { do: <>Uniform cost search, step by step.</>, why: <><RowTable cols="taken cost waiting" rows="S 0 A:2,_B:5 | A 2 B:5,_C:6,_D:9 | B 5 C:6,_D:6 | C 6 D:6,_G:11 | D 6 E:7,_G:11 | E 7 G:9 | G 9 done" />At B, D falls from 9 to <M>{r`5 + 1 = 6`}</M>. At D, G would cost 12, so the 11 stays. At E, G falls to <M>{r`7 + 2 = 9`}</M>.<MathBlock tight>{r`7 \text{ states}, \qquad \text{cost } 9`}</MathBlock></> },
          { do: <>Breadth-first: C comes before D and adds G first. The way is S, A, C, G.</>, math: r`2 + 4 + 5 = 11` },
        ]}
        check={<>The costs of the taken states are 0, 2, 5, 6, 6, 7, 9. They never fall. If yours do, you’ve made a slip somewhere.</>}
      />
    ),
  },
  {
    id: "uc-b2", band: 2,
    statement: <>Every state has 4 neighbours that haven&rsquo;t been seen before, and the goal is 8 steps away. You search from both ends, and both searches finish depth 4 completely. How many nodes is that together, counting both roots? And how many are there down to depth 8 if you search from one
      end only?</>,
    answer: r`682,\ \ 87{,}381`, verify: "682, 87381",
    solution: (
      <Solve
        idea={<>Searching from both ends means two small trees in place of one large one. The number of nodes grows like <M>{r`4^d`}</M>, so half the depth is worth a lot. A tree down to depth <M>{r`d`}</M> has <M>{r`\frac{4^{d+1} - 1}{3}`}</M> nodes.</>}
        steps={[
          { do: <>Each half goes down to depth 4.</>, math: r`\frac{4^5 - 1}{3} = \frac{1023}{3} = 341, \qquad 2 \cdot 341 = 682` },
          { do: <>From one end down to depth 8.</>, math: r`\frac{4^9 - 1}{3} = \frac{262143}{3} = 87381` },
        ]}
        check={<>Add the levels of a half by hand: <M>{r`1 + 4 + 16 + 64 + 256 = 341`}</M>. The factor between the two is about 128. That’s because <M>{r`4^4 = 256`}</M> is the square root of <M>{r`4^8`}</M>.</>}
      />
    ),
  },
  {
    id: "uc-b3", band: 2, many: true,
    statement: <>All costs in a graph are positive. You change every one of them in the same way. Which are true?</>,
    options: opts(<>If you add 1 to every cost, another way can become the cheapest.</>, <>If you multiply every cost by 3, a cheapest way stays a cheapest way.</>, <>If you add 1 to every cost, the way that breadth-first search finds can change.</>, <>If you add 1 to every cost, uniform cost search can take the states in another order.</>),
    verify: "A, B, D",
    solution: (
      <Solve
        idea={<>Adding a constant to every step is a <strong>fee for each step</strong>: ways with many steps suffer more. Multiplying is only another <strong>currency</strong>: everything changes by the same factor.</>}
        choices={[
          <>Three steps for 2 cost 6, one step costs 7. With 1 more for each step it’s 9 against 8. The other way wins.</>,
          <>Every way then costs exactly three times as much. So the order stays, and the cheapest stays the cheapest. It’s like paying in another currency.</>,
          <>Breadth-first search only counts steps and never looks at the costs. So whatever you do to them, it finds the same way.</>,
          <>The costs of the states change by different amounts, depending on their number of steps.</>,
        ]}
        right="A, B, D"
        check={<>That’s also why you can’t repair negative costs by adding a number to every step. It changes which way is best.</>}
      />
    ),
  },
  {
    id: "uc-b4", band: 2,
    statement: <>Every node has 10 children, and the goal is the last node at depth 3. How many nodes does iterative deepening take in all rounds, and how many does breadth-first search take?</>,
    answer: r`1234,\ \ 1111`, verify: "1234, 1111",
    solution: (
      <Solve
        idea={<>Each round takes a complete tree, one level deeper than before. With 10 children the trees have 1, 11, 111 and 1,111 nodes. Breadth-first takes only the last.</>}
        steps={[
          { do: <>Each round takes the whole tree down to its limit. Add up the four rounds.</>, math: r`1 + 11 + 111 + 1111 = 1234` },
          { do: <>Breadth-first search takes every level only once.</>, math: r`1 + 10 + 100 + 1000 = 1111` },
        ]}
        check={<>By levels: the 1,000 at the bottom are taken once, the 100 twice, the 10 three times, the root four times. <M>{r`1000 + 200 + 30 + 4 = 1234`}</M>. That’s 11% more work, for a memory of about 28 nodes in place of 1,000.</>}
      />
    ),
  },
  {
    id: "uc-b5", band: 2,
    statement: <>The cheapest ways from S cost: A 2, B 3, C 5, D 6, F 9, G 8, H 8. All costs are positive. How many states does uniform cost search take until it takes the goal G, both S and G included, if ties go by the alphabet? And how many at most, if ties can go either way?</>,
    answer: r`6,\ \ 7`, verify: "6, 7",
    solution: (
      <Solve
        idea={<>Uniform cost search takes the states in the order of their cheapest cost. So everything <strong>cheaper</strong> than the goal comes before it, nothing dearer does, and those with the <strong>same</strong> cost can go either way.</>}
        steps={[
          { do: <>Sort by cost: S 0, A 2, B 3, C 5, D 6, then G 8 and H 8, then F 9.</> },
          { do: <>With G before H in the alphabet.</>, math: r`6` },
          { do: <>If H happens to come first.</>, math: r`7` },
        ]}
        check={<>You didn’t need the graph at all. And F, with 9, is never taken. Notice what that means: the search spreads in all directions alike, also away from the goal. That’s what A* improves.</>}
      />
    ),
  },
  {
    id: "uc-b6", band: 2, many: true,
    statement: <>You search from the start and from the goal at the same time, until the two meet. Which are true?</>,
    options: opts(<>You need to be able to walk the steps backwards.</>, <>It&rsquo;s easiest if the goal is a single, known state.</>, <>At least one of the two searches must remember its states, so that the other can notice the meeting.</>, <>It never takes more states than a search from one end.</>),
    verify: "A, B, C",
    solution: (
      <Solve
        idea={<>The second search walks <strong>backwards</strong> from the goal: “which states lead to here?”. Think through what’s needed for that, and when it pays.</>}
        choices={[
          <>From the goal you ask which states lead <strong>to</strong> it. If you can’t tell, it doesn’t work.</>,
          <>“Any position in which I’ve won” is a goal with countless starting points.</>,
          <>Without a list there’s nothing to compare with, and you wouldn’t notice the meeting.</>,
          <>On a line of states both kinds take about the same number, and rounding can make it one more.</>,
        ]}
        right="A, B, C"
        check={<>The gain comes from the <strong>branching</strong>: two trees of half the depth are far smaller than one of the full depth. Where nothing branches, there’s no gain. And if there are far more ways into the goal than out of the start, the backward half can even be the larger one.</>}
      />
    ),
  },
  {
    id: "uc-b7", band: 2,
    statement: <>The arrows are S to A with the cost 3, S to B with 1, B to G with 6 and A to G with 2. You want to use breadth-first search. So you replace every arrow of cost <M>c</M> by a chain of <M>c</M> arrows of cost 1, with new states in between. How many new states do you need? How many steps has the way
      that breadth-first search finds now?</>,
    answer: r`8,\ \ 5`, verify: "8, 5",
    solution: (
      <Solve
        idea={<>Stretch each arrow: a cost of 3 becomes 3 small steps of cost 1. Then “fewest steps” in the new graph is the same as “lowest cost” in the old one. An arrow of cost <M>{r`c`}</M> needs <M>{r`c - 1`}</M> states in between.</>}
        steps={[
          { do: <>New states for the costs 3, 1, 6 and 2.</>, math: r`2 + 0 + 5 + 1 = 8` },
          { do: <>The two ways: S, A, G and S, B, G.</>, math: r`3 + 2 = 5, \qquad 1 + 6 = 7` },
          { do: <>Breadth-first finds the one with fewer steps.</>, math: r`5` },
        ]}
        check={<>That’s the cheapest way of the old graph. So uniform cost search does what breadth-first search would do on the stretched graph, only without visiting the extra states. With costs like 1,000 that matters.</>}
      />
    ),
  },
  {
    id: "uc-b8", band: 2,
    statement: <>Every state has only one neighbour, and the goal is at the end of a chain, 99 steps away. How many states does iterative deepening take in all rounds, and how many does breadth-first search take?</>,
    answer: r`5050,\ \ 100`, verify: "5050, 100",
    solution: (
      <Solve
        idea={<>In a chain nothing branches. So the tree down to depth <M>{r`d`}</M> has only <M>{r`d + 1`}</M> states. Each round takes just one more than the last. So the repeated work isn’t tiny any more.</>}
        steps={[
          { do: <>The rounds take 1, 2, 3, …, 100 states.</>, math: r`\frac{100 \cdot 101}{2} = 5050` },
          { do: <>Breadth-first goes along once.</>, math: r`100` },
        ]}
        check={<>That’s 50 times as much. Iterative deepening is only cheap because levels normally <strong>grow</strong>. Where they don’t, raise the limit in larger steps, or double it each time.</>}
      />
    ),
  },
  {
    id: "uc-c1", band: 3,
    statement: <>The arrows are S to A with the cost 2, S to B with 5, B to A with −4, and A to G with 1. Uniform cost search never looks at a state again once it has been taken. What does the way cost that it returns? And what does the cheapest way cost?</>,
    hints: [<span key="1">Follow the method honestly, step by step. When is A taken?</span>, <span key="2">A is taken with the cost 2, long before B. Is there a cheaper way to A?</span>],
    answer: r`3,\ \ 2`, verify: "3, 2",
    technique: "taken means final, but only if no step pays you back",
    solution: (
      <Solve
        idea={<>Uniform cost search rests on one thought: a way that’s already more expensive can’t become cheaper again. A <strong>negative</strong> cost breaks exactly that. Follow the search and see where it goes wrong.</>}
        steps={[
          { do: <>S (0): A gets 2, B gets 5. Take A: G gets <M>{r`2 + 1 = 3`}</M>. Take G, stop.</>, math: r`3` },
          { do: <>But over B, A costs <M>{r`5 - 4 = 1`}</M>. Then G.</>, math: r`5 - 4 + 1 = 2` },
        ]}
        check={<>The search never looked at B, because 5 seemed too expensive. Does it help to add 4 to every cost? No: then S, A, G costs <M>{r`6 + 5 = 11`}</M>, and S, B, A, G costs <M>{r`9 + 0 + 5 = 14`}</M>. That punishes ways with more steps. You need another method, such as Bellman-Ford.</>}
      />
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
      <Solve
        idea={<>Find the cheapest costs from S, state by state. For the way through D, split it into two halves: S to D, and D to G. Each half should be as cheap as possible.</>}
        steps={[
          { do: <>From S: B 2. A over B: <M>{r`2 + 1 = 3`}</M>, cheaper than 4. C over A: 8. D: <M>{r`2 + 8 = 10`}</M> or <M>{r`8 + 2 = 10`}</M>. E: <M>{r`8 + 3 = 11`}</M>.</> },
          { do: <>G can be reached from E or from D. Take the cheaper way.</>, math: r`\min(11 + 1, \ 10 + 3) = 12` },
          { do: <>Through D: 10 to get there, and from D to G it’s straight 3, or over C and E <M>{r`2 + 3 + 1 = 6`}</M>.</>, math: r`10 + 3 = 13` },
        ]}
        check={<>The cheapest way is S, B, A, C, E, G: <M>{r`2 + 1 + 5 + 3 + 1 = 12`}</M>. Going through D costs only 1 more. The one search from S gave you nearly both answers.</>}
      />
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
      <Solve
        idea={<>The limits 1, 2, 4, 8 jump over depths. Suppose the nearest goal is at depth 5: it’s found in the round with the limit 8. But that round looks deeper than 5, on the left first.</>}
        choices={[
          <>At some point the limit is at least <M>{r`d`}</M>, and then a whole tree with a goal in it is searched.</>,
          <>With the limit 8 it may meet another goal at depth 8, on a branch further to the left, before the one at depth 5.</>,
          <>The limits double, so depth <M>{r`d`}</M> is reached after about <M>{r`\log_2 d`}</M> rounds. With the limits 0, 1, 2 and so on there’d be <M>{r`d + 1`}</M> rounds.</>,
          <>The last round may go nearly twice as deep as needed, and <M>{r`3^{2d}`}</M> is the square of <M>{r`3^d`}</M>.</>,
        ]}
        right="A, C, D"
        check={<>So where levels grow quickly, raise the limit by 1. On long chains, double it: that’s the repair for uc-b8.</>}
      />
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
      <Solve
        idea={<>Along a way the probabilities <strong>multiply</strong>. So you want the largest product, not the smallest sum. Work out all three ways.</>}
        steps={[
          { do: <>Direct, over A, and over B and C.</>, math: r`0.7, \qquad 0.8 \cdot 0.9 = 0.72, \qquad 0.9 \cdot 0.9 \cdot 0.9 = 0.729` },
          { do: <>The last is the largest, with</>, math: r`3 \text{ connections}` },
        ]}
        check={<>Can uniform cost search do this? Yes: always take the state with the <strong>largest</strong> probability so far. No factor is above 1, so it can only fall along a way. That’s the same promise as “costs never fall”. Or take <M>{r`-\log`}</M> of each number as its cost: then products become sums.</>}
      />
    ),
  },
];
