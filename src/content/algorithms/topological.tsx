import { RowTable } from "@/components/dbDraw";
import { Solve } from "@/components/Solve";
import { M, MathBlock } from "@/components/Math";
import { opts } from "@/components/opts";
import { GraphDraw } from "@/components/drawings";
import type { Problem } from "@/components/Practice";

// Practice set for programming-and-algorithms/topological-order. The checker reads the same graph
// strings the pictures are drawn from, and lists every order.
const r = String.raw;

const gA1 = `2>1 2>4 1>5 4>5 4>3 5>6`;
const gA2 = `1>2 1>4 3>2 3>5 2>6 5>6`;
const gA3 = `1>4 2>4 2>5 3>5 3>6 4>7 5>7 6>7`;
const gA4 = `1>2 2>4 1>3 3>5`;
const gB1 = `1>2 2>3 4>5`;
const gB2 = `1>2 1>3 2>4 3>4 3>6 4>5 5>7 6>7`;
const gC3 = `1>2 2>3 3>4 5>4 6>7`;
const gC4 = `1>2 1>3 1>4 2>5 2>6 3>7`;

export const TOPO_PROBLEMS: Problem[] = [
  {
    id: "to-a1", band: 1,
    statement: <>Find the topological order that always takes the <strong>largest</strong> numbered task that&rsquo;s ready. Type the six numbers in order.
      <GraphDraw g={gA1} at={{ 2: [0, 0.6], 1: [1, 0], 4: [1, 1.2], 5: [2, 0], 3: [2, 1.2], 6: [3, 0] }} label="Arrows: 2 to 1, 2 to 4, 1 to 5, 4 to 5, 4 to 3, 5 to 6" /></>,
    answer: r`2,\ 4,\ 3,\ 1,\ 5,\ 6`, verify: "2, 4, 3, 1, 5, 6",
    solution: (
      <Solve
        idea={<>A <strong>topological order</strong> lines the tasks up so that every arrow points forwards. A task is <strong>ready</strong> if everything before it is done. Here always take the largest ready number.</>}
        steps={[
          { do: <>Step by step.</>, why: <><RowTable cols="ready take frees" rows="2 2 1,_4 | 1,_4 4 3 | 1,_3 3 nothing | 1 1 5 | 5 5 6 | 6 6 -" />After 4, task 5 still waits for 1.<MathBlock tight>{r`2, \ 4, \ 3, \ 1, \ 5, \ 6`}</MathBlock></> },
        ]}
        check={<>Go through all six arrows: 2→1, 2→4, 1→5, 4→5, 4→3, 5→6. In the line each points to the right.</>}
      />
    ),
  },
  {
    id: "to-a2", band: 1, many: true,
    statement: <>Which of these are topological orders of this graph?
      <GraphDraw g={gA2} at={{ 1: [0, 0], 4: [1.3, 0], 2: [1.3, 0.9], 3: [0, 1.8], 5: [1.3, 1.8], 6: [2.6, 0.9] }} unit={70} label="Arrows: 1 to 2, 1 to 4, 3 to 2, 3 to 5, 2 to 6, 5 to 6" /></>,
    options: opts(<>1, 2, 3, 5, 4, 6</>, <>3, 5, 1, 2, 6, 4</>, <>1, 4, 3, 5, 6, 2</>, <>3, 1, 5, 4, 2, 6</>),
    verify: "B, D",
    solution: (
      <Solve
        idea={<>An order is right if <strong>every</strong> arrow points forwards. One broken arrow is enough to throw it out. So look first at the tasks that wait for two others: 2 (for 1 and 3) and 6 (for 2 and 5).</>}
        choices={[
          <>Every arrow must point from an earlier place to a later one. Here 2 stands before 3, but there’s the arrow 3→2. So it’s no topological order.</>,
          <>Go through all six arrows, 1→2, 1→4, 3→2, 3→5, 2→6 and 5→6. Each time the first number stands before the second. So the order fits.</>,
          <>Here 6 stands before 2, but there’s the arrow 2→6. That arrow would point backwards.</>,
          <>Check all six arrows: 1→2, 1→4, 3→2, 3→5, 2→6 and 5→6. Each time the first number stands before the second in 3, 1, 5, 4, 2, 6. So it fits.</>,
        ]}
        right="B, D"
        check={<>That 4 comes last in B is fine: nothing waits for it. So a graph usually has many right orders, not just one.</>}
      />
    ),
  },
  {
    id: "to-a3", band: 1,
    statement: <>How many tasks are ready at the start? You finish tasks 1 and 2. How many are ready now?
      <GraphDraw g={gA3} at={{ 1: [0, 0], 2: [1.2, 0], 3: [2.4, 0], 4: [0, 1.1], 5: [1.2, 1.1], 6: [2.4, 1.1], 7: [1.2, 2.2] }} unit={70} label="Arrows: 1 to 4, 2 to 4, 2 to 5, 3 to 5, 3 to 6, 4 to 7, 5 to 7, 6 to 7" /></>,
    answer: r`3,\ \ 2`, verify: "3, 2",
    solution: (
      <Solve
        idea={<>Count for each task how many arrows <strong>come in</strong>. Ready are those with 0. When a task is done, take 1 off everybody it points to.</>}
        steps={[
          { do: <>Count the arrows that come in.</>, why: <><RowTable cols="task 1 2 3 4 5 6 7" rows="at_the_start 0 0 0 2 2 1 3" /></> },
          { do: <>Ready at the start: 1, 2 and 3.</>, math: r`3` },
          { do: <>After 1 and 2: 4 loses both of its arrows, 5 loses one.</>, why: <><RowTable cols="task 3 4 5 6 7" rows="waits_for 0 0 1 1 3" /><MathBlock tight>{r`3 \text{ and } 4: \quad 2`}</MathBlock></> },
        ]}
        check={<>The arrows coming in add up to <M>{r`2 + 2 + 1 + 3 = 8`}</M>, the number of arrows in the picture. A good check before you begin.</>}
      />
    ),
  },
  {
    id: "to-a4", band: 1, many: true,
    statement: <>One more arrow is added to this graph. Which of these would leave it with no topological order?
      <GraphDraw g={gA4} at={{ 1: [0, 0.6], 2: [1, 0], 3: [1, 1.2], 4: [2, 0], 5: [2, 1.2] }} label="Arrows: 1 to 2, 2 to 4, 1 to 3, 3 to 5" /></>,
    options: opts(<>4→3</>, <>5→1</>, <>4→1</>, <>2→5</>),
    verify: "B, C",
    solution: (
      <Solve
        idea={<>A graph has no topological order exactly if it has a <strong>loop</strong>. A new arrow <M>{r`u \to v`}</M> closes a loop if there’s already a way from <M>{r`v`}</M> back to <M>{r`u`}</M>.</>}
        steps={[
          { do: <>From 1 you reach 2, 3, 4 and 5. From 2 only 4. From 3 only 5.</> },
        ]}
        choices={[
          <>A new arrow 4→3 makes a loop only if there’s already a way from 3 to 4. From 3 you only get to 5, and there it ends. So no loop, and an order still exists.</>,
          <>There’s already a way from 1 to 5: 1→3→5. The new arrow leads from 5 back to 1 and closes the loop. In a loop nobody can be first.</>,
          <>There’s already a way from 1 to 4: 1→2→4. The arrow 4→1 leads back and closes a loop, so no order is left.</>,
          <>From 5 no arrow leads on, so there’s no way from 5 to 2. The new arrow 2→5 closes no loop, and an order still exists.</>,
        ]}
        right="B, C"
        check={<>For A and D give an order: with 4→3 it’s 1, 2, 4, 3, 5. With 2→5 it’s 1, 2, 3, 4, 5. So they’re harmless.</>}
      />
    ),
  },
  {
    id: "to-a5", band: 1,
    statement: <>What number is printed?</>,
    code: `arrows = [(1, 2), (2, 3), (3, 4), (4, 2), (1, 5), (5, 6), (4, 6)]
waits = {v: 0 for v in range(1, 7)}
for u, v in arrows:
    waits[v] += 1

ready = [v for v in waits if waits[v] == 0]
done = 0
while ready:
    u = ready.pop()
    done += 1
    for a, b in arrows:
        if a == u:
            waits[b] -= 1
            if waits[b] == 0:
                ready.append(b)
print(done)`,
    answer: r`2`, verify: "2",
    solution: (
      <Solve
        idea={<>The program counts for each node how many arrows come in, and takes those with 0 one after the other. If there’s a <strong>loop</strong>, nobody in it ever gets to 0. And whoever waits for the loop is stuck as well.</>}
        steps={[
          { do: <>For each task, count the arrows that point at it. Whoever has 0 may start.</>, why: <><RowTable cols="node 1 2 3 4 5 6" rows="arrows_in 0 2 1 1 1 2" /></> },
          { do: <>Take 1: 5 falls to 0, 2 falls to 1. Take 5: 6 falls to 1. Nobody else is ready.</>, math: r`2` },
        ]}
        check={<>2 → 3 → 4 → 2 is a loop. 6 isn’t in it, but waits for 4. So only 1 and 5 are done. If <code>done</code> is smaller than the number of nodes, there’s a loop: that’s how a program finds out.</>}
      />
    ),
  },
  {
    id: "to-b1", band: 2,
    statement: <>How many topological orders does this graph have? How many are left once the arrow 1→4 is added?
      <GraphDraw g={gB1} at={{ 1: [0, 0], 2: [1, 0], 3: [2, 0], 4: [0, 0.9], 5: [1, 0.9] }} label="Arrows: 1 to 2, 2 to 3, 4 to 5" /></>,
    answer: r`10,\ \ 6`, verify: "10, 6",
    solution: (
      <Solve
        idea={<>Two chains that have nothing to do with each other. Inside a chain the order is fixed. So an order is only a choice of <strong>places</strong>: which two of the five places belong to 4 and 5?</>}
        steps={[
          { do: <>First without the extra arrow: choose the places of the two tasks of one row among the five.</>, math: r`\binom52 = 10` },
          { do: <>With 1→4 everything comes after 1, so 1 is first. The chains 2, 3 and 4, 5 mix in the other four places.</>, math: r`\binom42 = 6` },
        ]}
        check={<>Which ones were lost? Those that begin with 4. Then 1, 2, 3 follow, and 5 can stand in any of 4 places. <M>{r`10 - 4 = 6`}</M>.</>}
      />
    ),
  },
  {
    id: "to-b2", band: 2,
    statement: <>An arrow means &ldquo;pass this course before that one&rdquo;. Every course takes one term, and you may take any number together. What&rsquo;s the
      smallest number of terms? You take each course as early as you can. Only one course could move to the next term without delaying the end. Which number is
      it?
      <GraphDraw g={gB2} at={{ 1: [0, 0.9], 2: [1, 0.2], 3: [1, 1.6], 4: [2, 0.8], 5: [3, 0.7], 6: [2, 2], 7: [4, 1.2] }} unit={74} label="Arrows: 1 to 2, 1 to 3, 2 to 4, 3 to 4, 3 to 6, 4 to 5, 5 to 7, 6 to 7" /></>,
    answer: r`5,\ \ 6`, verify: "5, 6",
    solution: (
      <Solve
        idea={<>Take each course as early as possible: one term after the last thing it waits for. The number of terms is the length of the <strong>longest chain</strong>. A course can wait only if it isn’t on a longest chain.</>}
        steps={[
          { do: <>A course can be taken one term after its last requirement. Fill that in from the front.</>, why: <><RowTable cols="term 1 2 3 4 5" rows="courses 1 2,_3 4,_6 5 7" /><MathBlock tight>{r`5`}</MathBlock></> },
          { do: <>Who can wait? Course 6 is taken in term 3. What waits for it, course 7, runs in term 5. So 6 can also be in term 4.</>, math: r`6` },
        ]}
        check={<>The longest chains are 1, 2, 4, 5, 7 and 1, 3, 4, 5, 7. All other courses are on one of them, so there’s no slack at all.</>}
      />
    ),
  },
  {
    id: "to-b3", band: 2, many: true,
    statement: <>Which of these are true of <em>every</em> directed graph without loops?</>,
    options: opts(
      <>some dot has no arrow coming in</>,
      <>some dot has no arrow going out</>,
      <>it has exactly one topological order</>,
      <>if <M>u</M> comes before <M>v</M> in every topological order, there&rsquo;s a route from <M>u</M> to <M>v</M></>,
    ),
    verify: "A, B, D",
    solution: (
      <Solve
        idea={<>A graph without loops has a topological order. Look at its first and its last element. For the other two claims, try very small graphs.</>}
        choices={[
          <>Look at the dot that comes first in the order. An arrow into it would have to come from an earlier dot, and there’s none.</>,
          <>Look at the dot that comes last in the order. An arrow out of it would have to go to a later dot, and there’s none.</>,
          <>Take two dots without any arrow. Both orders are allowed, so there are already two.</>,
          <>Suppose there’s no route from u to v. Then u isn’t among the things v needs. Line those up first, then v, then the rest: a right order with v <strong>before</strong> u.</>,
        ]}
        right="A, B, D"
        check={<>Test D with 1→2 and 1→3: 2 stands before 3 in one order and behind it in the other, and there’s no route between them. So “always before” is never an accident.</>}
      />
    ),
  },
  {
    id: "to-b4", band: 2,
    statement: <>What are the two numbers printed?</>,
    code: `after = {1: [2, 3], 2: [4], 3: [4, 5], 4: [6], 5: [6], 6: []}
days = {1: 2, 2: 6, 3: 1, 4: 3, 5: 7, 6: 2}

def f(u):
    return days[u] + max((f(v) for v in after[u]), default=0)

print(f(1), f(3))`,
    answer: r`13,\ \ 10`, verify: "13, 10",
    solution: (
      <Solve
        idea={<><code>f(u)</code> is the time for u itself plus the <strong>longest</strong> chain behind it. Work from the end: first the tasks after which nothing comes. Then each value uses only what you already have.</>}
        steps={[
          { do: <>Start with the last tasks. Each needs its own days plus the longest way behind it.</>, why: <><RowTable cols="task 6 4 5 2 3 1" rows="days 2 3 7 6 1 2 | longest_after 0 2 2 5 9 11 | f 2 5 9 11 10 13" /><MathBlock tight>{r`13 \quad 10`}</MathBlock></> },
        ]}
        check={<>There are only three chains from 1: 1, 2, 4, 6 with <M>{r`2 + 6 + 3 + 2 = 13`}</M>, then 1, 3, 4, 6 with 8, then 1, 3, 5, 6 with 12. The longest is 13.</>}
      />
    ),
  },
  {
    id: "to-b5", band: 2, many: true,
    statement: <>
      <p>A depth-first search of a graph without loops gave each dot these start and finish times.</p>
      <MathBlock>{r`\begin{array}{r|cccccc} \text{dot} & 1 & 2 & 3 & 4 & 5 & 6 \\ \hline \text{start} & 1 & 2 & 3 & 6 & 9 & 10 \\ \text{finish} & 8 & 5 & 4 & 7 & 12 & 11 \end{array}`}</MathBlock>
      <p>Which of these arrows could be in the graph?</p>
    </>,
    options: opts(<>5→3</>, <>3→4</>, <>1→5</>, <>6→2</>),
    verify: "A, D",
    solution: (
      <Solve
        idea={<>In a graph without loops, the end of an arrow always <strong>finishes before</strong> its start: the search goes there first and comes back later. So compare the finish times.</>}
        choices={[
          <>Without loops, every arrow goes from a later finish to an earlier one. 5 finishes at 12 and 3 at 4. That fits.</>,
          <>3 finishes at 4, but 4 finishes only at 7. With an arrow 3→4, the search would have finished 4 before it finished 3. So the arrow can’t be there.</>,
          <>1 finishes at 8, but 5 finishes only at 12. With an arrow 1→5, 5 would have been finished before 1. So the arrow can’t be there.</>,
          <>6 finishes at 11 and 2 at 5. The arrow goes from the later finish to the earlier one, so it fits.</>,
        ]}
        right="A, D"
        check={<>Think of the search itself for B: when it stood at 3, dot 4 hadn’t been started. An arrow 3→4 would have taken it there at once. And so the finish times, read backwards, give a topological order: 5, 6, 1, 4, 2, 3.</>}
      />
    ),
  },
  {
    id: "to-c1", band: 3,
    statement: <>What are the two numbers printed?</>,
    code: `from itertools import permutations

a = b = 0
for p in permutations(range(6)):
    at = p.index
    a += at(0) < at(1) and at(2) < at(3) and at(4) < at(5)
    b += at(0) < at(1) < at(2)
print(a, b)`,
    hints: [<span key="1">There are 720 line-ups. Don&rsquo;t list them. What fraction of them has 0 before 1?</span>, <span key="2">Exactly half, because swapping 0 and 1 pairs up the line-ups. Do the same for the other pairs. For three items in a row, how many arrangements do they have among themselves?</span>],
    answer: r`90,\ \ 120`, verify: "90, 120",
    technique: "symmetry: k chosen items are equally likely to appear in any of their k! orders",
    solution: (
      <Solve
        idea={<>The program goes through all <M>{r`6! = 720`}</M> line-ups and counts those that keep certain rules. A rule “0 before 1” keeps exactly <strong>half</strong>. Rules about different numbers don’t influence each other.</>}
        steps={[
          { do: <>In each of three pairs, only one of the two orders is allowed. So halve three times.</>, math: r`\frac{720}{2 \cdot 2 \cdot 2} = 90` },
          { do: <>A chain of three: only one of the <M>{r`3! = 6`}</M> orders of 0, 1, 2 is right.</>, math: r`\frac{720}{6} = 120` },
        ]}
        check={<>The other way: choose places. For the pairs <M>{r`\binom62 \binom42 \binom22 = 15 \cdot 6 \cdot 1 = 90`}</M>. For the chain choose 3 of 6 places and arrange the rest freely: <M>{r`20 \cdot 6 = 120`}</M>.</>}
      />
    ),
  },
  {
    id: "to-c2", band: 3,
    statement: <>Eight tasks, no loops, and at most one arrow between any two. What&rsquo;s the largest possible number of arrows? And what&rsquo;s the smallest number
      of arrows that leaves only one possible order?</>,
    hints: [<span key="1">Don&rsquo;t draw arrows at random. Start from a finished line-up and ask which arrows are allowed.</span>, <span key="2">Any arrow that points forward is allowed, so count pairs. For the second part, which pairs in the line <em>must</em> have an arrow to stop you swapping them?</span>],
    answer: r`28,\ \ 7`, verify: "28, 7",
    technique: "fix the line-up first, then count the pairs it allows or needs",
    solution: (
      <Solve
        idea={<>Without loops there’s an order. Number the tasks along it: then every arrow goes from a smaller number to a larger one. So there’s at most one arrow for each pair. For a <strong>single</strong> order, neighbours in the line mustn’t be able to swap.</>}
        steps={[
          { do: <>The most arrows: from each task to every later one. So one for each pair.</>, math: r`\binom82 = 28` },
          { do: <>For one order: each task needs an arrow to the next one.</>, math: r`8 - 1 = 7`, why: <>And a chain of 7 arrows is enough.</> },
        ]}
        check={<>With three tasks: at most 1→2, 1→3, 2→3, so <M>{r`\binom32 = 3`}</M>. And 1→2, 2→3 alone already fix the order.</>}
      />
    ),
  },
  {
    id: "to-c3", band: 3,
    statement: <>Each task takes one day. Two people work, each on one task a day, and a task can start once everything before it is finished. What&rsquo;s the
      smallest number of days for all eight tasks? What&rsquo;s the largest number, if nobody sits idle while there&rsquo;s a task they could do?
      <GraphDraw g={gC3} at={{ 1: [0, 0], 2: [1, 0], 3: [2, 0], 4: [3, 0], 6: [0, 1], 7: [1, 1], 5: [2, 1], 8: [3, 1] }} unit={74} label="Arrows: 1 to 2, 2 to 3, 3 to 4, 5 to 4, 6 to 7. Task 8 has no arrows" /></>,
    hints: [<span key="1">Find a number of days nobody could beat. There are two reasons for a limit: the amount of work, and the longest chain.</span>, <span key="2">Both give 4. Can one person do the chain while the other does everything else? For the slowest, leave the chain until last.</span>],
    answer: r`4,\ \ 6`, verify: "4, 6",
    technique: "find a limit that can't be beaten, then show a plan that reaches it",
    solution: (
      <Solve
        idea={<>Two lower limits: the amount of <strong>work</strong> (8 tasks for 2 people) and the longest <strong>chain</strong> (nobody can speed it up). For the slowest plan, begin with tasks that nobody is waiting for urgently, and leave the chain for last.</>}
        steps={[
          { do: <>The fastest: at least <M>{r`8/2 = 4`}</M> days, and the chain 1, 2, 3, 4 needs 4 as well. One person does the chain, the other 5, 6, 7, 8.</>, math: r`4` },
          { do: <>The slowest: day 1 with 5 and 6, day 2 with 7 and 8. Then only the chain is left: 4 more days.</>, math: r`6` },
        ]}
        check={<>Can it be 7? At the start 1, 5, 6 and 8 are ready, so the first two days are always full. That leaves 4 tasks, so at most 4 more days. So never more than 6.</>}
      />
    ),
  },
  {
    id: "to-c4", band: 3,
    statement: <>How many topological orders does this graph have?
      <GraphDraw g={gC4} at={{ 1: [1.6, 0], 2: [0.5, 1], 3: [2, 1], 4: [3, 1], 5: [0, 2], 6: [1, 2], 7: [2, 2] }} unit={74} label="Arrows: 1 to 2, 1 to 3, 1 to 4, 2 to 5, 2 to 6, 3 to 7" /></>,
    hints: [<span key="1">Every task has only one arrow coming in. Start from all <M>{r`7! = 5040`}</M> line-ups and ask what each task has to satisfy.</span>, <span key="2">Each task must be the first of its own branch: itself and everything below it. In a random line-up, what&rsquo;s the chance of that?</span>],
    answer: r`120`, verify: "120",
    technique: "in a tree, divide n! by the size of every branch",
    solution: (
      <Solve
        idea={<>The graph is a tree. In a random line-up of the 7 tasks, 1 must be the first of all 7, 2 the first of its group (2, 5, 6), and 3 the first of its group (3, 7). These have nothing to do with each other, so <strong>multiply</strong> the chances.</>}
        steps={[
          { do: <>The chances are <M>{r`\frac17`}</M>, <M>{r`\frac13`}</M> and <M>{r`\frac12`}</M>.</>, math: r`\frac{5040}{7 \cdot 3 \cdot 2} = 120` },
        ]}
        check={<>After 1, three branches with 3, 2 and 1 tasks are mixed in 6 places: <M>{r`\frac{6!}{3! \cdot 2! \cdot 1!} = 60`}</M> ways. And 5 and 6 can stand either way round, which doubles it: 120.</>}
      />
    ),
  },
];
