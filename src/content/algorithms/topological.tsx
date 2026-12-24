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
      <>
        <p>Only 2 is ready. It frees 1 and 4, so take 4. That frees 3, but 5 still waits for 1. Ready: 1 and 3, so take 3. Then 1, which frees 5, then 6.</p>
        <p><strong>Check:</strong> all six arrows point to the right: 2→1, 2→4, 1→5, 4→5, 4→3, 5→6.</p>
      </>
    ),
  },
  {
    id: "to-a2", band: 1, many: true,
    statement: <>Which of these are topological orders of this graph?
      <GraphDraw g={gA2} at={{ 1: [0, 0], 4: [1.3, 0], 2: [1.3, 0.9], 3: [0, 1.8], 5: [1.3, 1.8], 6: [2.6, 0.9] }} unit={70} label="Arrows: 1 to 2, 1 to 4, 3 to 2, 3 to 5, 2 to 6, 5 to 6" /></>,
    options: opts(<>1, 2, 3, 5, 4, 6</>, <>3, 5, 1, 2, 6, 4</>, <>1, 4, 3, 5, 6, 2</>, <>3, 1, 5, 4, 2, 6</>),
    verify: "B, D",
    solution: (
      <>
        <p><strong>A</strong> has 2 before 3, against the arrow 3→2. <strong>C</strong> has 6 before 2, against 2→6. In <strong>B</strong> and <strong>D</strong>{" "}
          all six arrows point forward. It&rsquo;s fine for 4 to come last in B, because nothing waits for it.</p>
        <p><strong>Check:</strong> one broken arrow is enough to throw an option out. So look for the breakable arrows, the ones into 2 and 6, first.</p>
      </>
    ),
  },
  {
    id: "to-a3", band: 1,
    statement: <>How many tasks are ready at the start? You finish tasks 1 and 2. How many are ready now?
      <GraphDraw g={gA3} at={{ 1: [0, 0], 2: [1.2, 0], 3: [2.4, 0], 4: [0, 1.1], 5: [1.2, 1.1], 6: [2.4, 1.1], 7: [1.2, 2.2] }} unit={70} label="Arrows: 1 to 4, 2 to 4, 2 to 5, 3 to 5, 3 to 6, 4 to 7, 5 to 7, 6 to 7" /></>,
    answer: r`3,\ \ 2`, verify: "3, 2",
    solution: (
      <>
        <p>At the start 1, 2 and 3 have no arrow coming in. After 1 and 2, task 4 has nothing left to wait for. Task 5 still waits for 3. So 3 and 4 are ready.</p>
        <p><strong>Check:</strong> count what each waits for after the two are gone: 3 has 0, 4 has 0, 5 has 1, 6 has 1, 7 has 3.</p>
      </>
    ),
  },
  {
    id: "to-a4", band: 1, many: true,
    statement: <>One more arrow is added to this graph. Which of these would leave it with no topological order?
      <GraphDraw g={gA4} at={{ 1: [0, 0.6], 2: [1, 0], 3: [1, 1.2], 4: [2, 0], 5: [2, 1.2] }} label="Arrows: 1 to 2, 2 to 4, 1 to 3, 3 to 5" /></>,
    options: opts(<>4→3</>, <>5→1</>, <>4→1</>, <>2→5</>),
    verify: "B, C",
    solution: (
      <>
        <p>An arrow <M>{r`u \to v`}</M> closes a loop exactly when there&rsquo;s already a route from <M>v</M> to <M>u</M>. From 1 you can reach 5 and you can
          reach 4, so B and C close loops. From 3 you can&rsquo;t reach 4, and from 5 you can&rsquo;t reach 2.</p>
        <p><strong>Check:</strong> with 4→3 added, 1, 2, 4, 3, 5 still works. With 2→5 added, 1, 2, 3, 4, 5 does.</p>
      </>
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
      <>
        <p>Only 1 has nothing coming in. Taking it frees 5, and lowers 2&rsquo;s count from 2 to 1. Taking 5 lowers 6&rsquo;s count from 2 to 1. Nothing else is
          ever ready.</p>
        <p><strong>Check:</strong> 2, 3 and 4 form a loop, so none of them can go first. Task 6 isn&rsquo;t in the loop, but it waits for 4, so it&rsquo;s stuck
          too. That leaves 1 and 5.</p>
      </>
    ),
  },
  {
    id: "to-b1", band: 2,
    statement: <>How many topological orders does this graph have? How many are left once the arrow 1→4 is added?
      <GraphDraw g={gB1} at={{ 1: [0, 0], 2: [1, 0], 3: [2, 0], 4: [0, 0.9], 5: [1, 0.9] }} label="Arrows: 1 to 2, 2 to 3, 4 to 5" /></>,
    answer: r`10,\ \ 6`, verify: "10, 6",
    solution: (
      <>
        <p>Inside each chain the order is fixed. So an order is only a choice of which 2 of the 5 places go to 4 and 5: <M>{r`\binom52 = 10`}</M>.</p>
        <p>With 1→4, task 1 has to be first, since everything now comes after it. The chains 2, 3 and 4, 5 mix freely in the other four places:{" "}
          <M>{r`\binom42 = 6`}</M>.</p>
        <p><strong>Check:</strong> the ones that were lost start with 4. Then 1, 2, 3 and 5 follow with 5 in any of 4 places. <M>{r`10 - 4 = 6`}</M>.</p>
      </>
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
      <>
        <p>The longest chains are 1, 2, 4, 5, 7 and 1, 3, 4, 5, 7. Five courses each, so five terms. The rounds are 1; then 2 and 3; then 4 and 6; then 5; then
          7.</p>
        <p>Course 6 runs in term 3, but the course that waits for it, 7, runs in term 5. So it can wait one term.</p>
        <p><strong>Check:</strong> every other course lies on one of the two longest chains, where there&rsquo;s no slack at all.</p>
      </>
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
      <>
        <p><strong>A</strong> and <strong>B:</strong> the first dot of any order has nothing coming in, and the last has nothing going out.{" "}
          <strong>C:</strong> two dots with no arrow already have two orders.</p>
        <p><strong>D:</strong> suppose there&rsquo;s no route from <M>u</M> to <M>v</M>. Then <M>u</M> isn&rsquo;t among the things <M>v</M> needs. Line those up
          first, then <M>v</M>, then everything else. That&rsquo;s a valid order with <M>v</M> before <M>u</M>.</p>
        <p><strong>Check:</strong> D says that &ldquo;always before&rdquo; is never an accident. Test it on 1→2, 1→3: 2 is before 3 in one order and after it in the
          other, and there&rsquo;s no route between them.</p>
      </>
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
      <>
        <p><code>f(u)</code> is the longest chain that starts at <code>u</code>, in days. Work from the end: <M>{r`f(6) = 2`}</M>, <M>{r`f(4) = 5`}</M>,{" "}
          <M>{r`f(5) = 9`}</M>, <M>{r`f(2) = 6 + 5 = 11`}</M>, <M>{r`f(3) = 1 + 9 = 10`}</M>, <M>{r`f(1) = 2 + 11 = 13`}</M>.</p>
        <p><strong>Check:</strong> there are only three chains from 1: 1, 2, 4, 6 takes 13 days, 1, 3, 4, 6 takes 8, and 1, 3, 5, 6 takes 12.</p>
      </>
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
      <>
        <p>Without loops, the dot an arrow points to always finishes <em>first</em>. So compare finish times. 5→3: 12 and 4, fine. 3→4: 4 and 7, impossible. 1→5: 8
          and 12, impossible. 6→2: 11 and 5, fine.</p>
        <p><strong>Check:</strong> for the impossible ones, think of the search itself. When it stood at 3, dot 4 hadn&rsquo;t been started. An arrow 3→4 would have
          taken it there at once, and 4 would have started inside 3.</p>
      </>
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
      <>
        <MathBlock>{r`\frac{720}{2 \times 2 \times 2} = 90, \qquad \frac{720}{3!} = 120.`}</MathBlock>
        <p>Both numbers count topological orders. The first graph is three separate arrows. The second is a chain of three, with three loose tasks.</p>
        <p><strong>Check:</strong> the other way round, choose places. For the pairs: <M>{r`\binom62\binom42\binom22 = 15 \times 6 \times 1 = 90`}</M>. For the chain,
          choose 3 of 6 places and arrange the rest: <M>{r`20 \times 6 = 120`}</M>.</p>
      </>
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
      <>
        <p>There&rsquo;s an order, so number the tasks along it. Every arrow goes from a smaller number to a larger one, and every such pair is allowed:{" "}
          <M>{r`\binom82 = 28`}</M>.</p>
        <p>For a single order, each task needs an arrow to the next one in the line. Otherwise those two could swap. That&rsquo;s 7 arrows, and a chain of 7 is
          enough.</p>
        <p><strong>Check:</strong> try three tasks. At most 1→2, 1→3, 2→3, which is <M>{r`\binom32 = 3`}</M>. And 1→2, 2→3 alone already fix the order.</p>
      </>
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
      <>
        <p><strong>Fastest.</strong> Eight tasks for two people is at least 4 days, and the chain 1, 2, 3, 4 also needs 4. A plan that takes 4: one person does the
          chain, the other does 5, 6, 7, 8. Task 5 is done long before 4 needs it.</p>
        <p><strong>Slowest.</strong> Do 5 and 6 on the first day, then 7 and 8. Only the chain is left, and nobody can help with a chain: 4 more days, 6 in all.</p>
        <p><strong>Check:</strong> it can&rsquo;t be 7. At the start 1, 5, 6 and 8 are all ready, so the first two days are always full. That leaves 4 tasks, so at most 4
          more days.</p>
      </>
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
      <>
        <p>Task 1 has to be first of 7, task 2 first of its 3 (2, 5, 6), and task 3 first of its 2 (3, 7). In a random line-up those have chances{" "}
          <M>{r`\frac17`}</M>, <M>{r`\frac13`}</M> and <M>{r`\frac12`}</M>. They don&rsquo;t affect each other, because knowing who&rsquo;s first in a group says
          nothing about how the rest of it is arranged.</p>
        <MathBlock>{r`\frac{5040}{7 \times 3 \times 2} = 120.`}</MathBlock>
        <p><strong>Check:</strong> after 1, three branches of sizes 3, 2 and 1 are mixed in 6 places: <M>{r`\frac{6!}{3!\,2!\,1!} = 60`}</M> ways. Tasks 5 and 6 can go
          either way round, which doubles it.</p>
      </>
    ),
  },
];
