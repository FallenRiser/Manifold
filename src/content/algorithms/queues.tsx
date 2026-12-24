import { M, MathBlock } from "@/components/Math";
import { opts } from "@/components/opts";
import type { Problem } from "@/components/Practice";

// Practice set for programming-and-algorithms/queues-and-deques. scripts/alg_cases/queues.py runs the
// code, plays out the rings and the two-stack queue, and tries every way of using a deque.
const r = String.raw;

export const QUEUE_PROBLEMS: Problem[] = [
  {
    id: "qu-a1", band: 1,
    statement: <>A ring has 5 slots, numbered 0 to 4, and starts empty at slot 0. You add 4 items, take 2, then add 2 more. Which slot holds the item at the
      front? Which slot will the next item go into? How many are waiting?</>,
    answer: r`2,\ \ 1,\ \ 4`, verify: "2, 1, 4",
    solution: (
      <>
        <p>Two were taken, so the front has moved from 0 to 2. Six were added in all, so the next free slot is <M>{r`6 \bmod 5 = 1`}</M>. Waiting:{" "}
          <M>{r`6 - 2 = 4`}</M>.</p>
        <p><strong>Check:</strong> walk from slot 2 to just before slot 1: slots 2, 3, 4, 0. Four of them.</p>
      </>
    ),
  },
  {
    id: "qu-a2", band: 1, many: true,
    statement: <><code>d</code> is a deque and <code>s</code> is a plain list, each with a million items. Which of these take a fixed amount of work?</>,
    options: opts(<code>d.popleft()</code>, <code>s.pop(0)</code>, <code>s.pop()</code>, <code>d.appendleft(7)</code>),
    verify: "A, C, D",
    solution: (
      <>
        <p>A deque is built to add and remove at both ends. A list is quick only at its end. Removing its first item moves all the others one place to the
          left: <M>{r`\Theta(n)`}</M>.</p>
        <p><strong>Check:</strong> after <code>s.pop(0)</code>, <code>s[1]</code> has become <code>s[0]</code>, <code>s[2]</code> has become <code>s[1]</code>, and
          so on. Somebody had to move them.</p>
      </>
    ),
  },
  {
    id: "qu-a3", band: 1,
    statement: <>What number is printed?</>,
    code: `from collections import deque
q = deque([9, 2, 6, 1])
while len(q) > 1:
    x = q.popleft()
    y = q.popleft()
    q.append(x - y)
print(q[0])`,
    answer: r`2`, verify: "2",
    solution: (
      <>
        <MathBlock>{r`9\,2\,6\,1 \;\to\; 6\,1\,7 \;\to\; 7\,5 \;\to\; 2`}</MathBlock>
        <p>Two leave from the front and their difference joins the <em>back</em>, so it waits its turn.</p>
        <p><strong>Check:</strong> each round removes two and adds one, so four items take exactly three rounds. The result is <M>{r`(9 - 2) - (6 - 1) = 2`}</M>.</p>
      </>
    ),
  },
  {
    id: "qu-a4", band: 1, many: true,
    statement: <>1, 2, 3 and 4 all go into a container, in that order. Only then are they taken out, and they come out as 1, 2, 3, 4. What could the
      container be?</>,
    options: opts("a stack", "a queue", "a deque", "a stack that is then tipped, one item at a time, into a second stack"),
    verify: "B, C, D",
    solution: (
      <>
        <p>A stack that&rsquo;s been filled gives 4, 3, 2, 1. A queue keeps the order. A deque can behave like a queue. Tipping a stack into another one reverses the
          order, and popping reverses it again.</p>
        <p><strong>Check:</strong> two reversals cancel. That&rsquo;s the whole trick behind building a queue out of two stacks.</p>
      </>
    ),
  },
  {
    id: "qu-a5", band: 1,
    statement: <>A ring has 12 slots, 0 to 11. The first item is in slot 9 and the next free slot is slot 4. How many items are waiting? How many more fit, if one slot
      must always stay empty?</>,
    answer: r`7,\ \ 4`, verify: "7, 4",
    solution: (
      <>
        <MathBlock>{r`(4 - 9) \bmod 12 = -5 + 12 = 7, \qquad 12 - 1 - 7 = 4.`}</MathBlock>
        <p><strong>Check:</strong> the used slots are 9, 10, 11, 0, 1, 2, 3. Seven. The free ones are 4 to 8, and one of those five has to stay empty.</p>
      </>
    ),
  },
  {
    id: "qu-b1", band: 2,
    statement: <>What two numbers are printed?</>,
    code: `from collections import deque
d = deque([1, 2, 3, 4, 5, 6])
gone = []
while d:
    d.append(d.popleft())
    d.append(d.popleft())
    gone.append(d.popleft())
print(gone[3], gone[5])`,
    answer: r`2,\ \ 1`, verify: "2, 1",
    solution: (
      <>
        <p>Every round sends two to the back and removes the third. Write the line at the start of each round:</p>
        <MathBlock>{r`\begin{array}{l|c} 1\,2\,3\,4\,5\,6 & 3 \\ 4\,5\,6\,1\,2 & 6 \\ 1\,2\,4\,5 & 4 \\ 5\,1\,2 & 2 \\ 5\,1 & 5 \\ 1 & 1 \end{array}`}</MathBlock>
        <p>The fourth to go is 2 and the last is 1.</p>
        <p><strong>Check:</strong> with 5 and 1 left, 5 goes to the back, then 1, and 5 is at the front again. So 5 goes and 1 is last.</p>
      </>
    ),
  },
  {
    id: "qu-b2", band: 2,
    statement: <>A queue is built from two stacks, as on this page. You add 20 items and then take all 20. Count every push and every pop on either stack as one move.
      How many moves are there in all? How many does the costliest single take need?</>,
    answer: r`80,\ \ 41`, verify: "80, 41",
    solution: (
      <>
        <p>Every item is pushed onto the first stack, popped off it, pushed onto the second and popped off that: 4 moves each, <M>{r`4 \times 20 = 80`}</M>.</p>
        <p>The first take does all the tipping, <M>{r`2 \times 20 = 40`}</M> moves, and then pops one: 41.</p>
        <p><strong>Check:</strong> 20 moves for the adds, 41 for the first take, 1 for each of the other 19: <M>{r`20 + 41 + 19 = 80`}</M>.</p>
      </>
    ),
  },
  {
    id: "qu-b3", band: 2, many: true,
    statement: <>1, 2, 3, 4 are added in order, always at the back of a deque. You may take from <em>either</em> end, at any time. Which of these can be the order they
      come out in?</>,
    options: opts("4, 1, 3, 2", "4, 2, 1, 3", "3, 1, 2, 4", "4, 2, 3, 1"),
    verify: "A, C",
    solution: (
      <>
        <p><strong>B</strong> and <strong>D</strong> let 4 out first. Then the deque holds 1, 2, 3 and 2 is wanted. It&rsquo;s in the middle, and a deque has no middle
          door.</p>
        <p><strong>A:</strong> take 4 from the back, 1 from the front, 3 from the back, then 2. <strong>C:</strong> add 1, 2, 3, take 3 from the back, then 1 and 2
          from the front, then add and take 4.</p>
        <p><strong>Check:</strong> a plain stack can&rsquo;t make A or C, because of 4, 1, 3 and 3, 1, 2. The second door is what saves them.</p>
      </>
    ),
  },
  {
    id: "qu-b4", band: 2,
    statement: <>Three jobs, A, B and C, wait in a queue in that order. They need 5, 2 and 4 turns. The job at the front gets one turn, then goes to the back unless
      it&rsquo;s finished. After how many turns in all is A finished? B? C?</>,
    answer: r`11,\ \ 5,\ \ 10`, verify: "11, 5, 10",
    solution: (
      <>
        <p>The turns go to A B C, then A B C, and B is done at turn 5. After that A C, A C, and C is done at turn 10. A takes turn 11.</p>
        <p><strong>Check:</strong> someone always works, so the last finish is at <M>{r`5 + 2 + 4 = 11`}</M>. A short job finishes early even though it didn&rsquo;t come
          first, which is why computers share time this way.</p>
      </>
    ),
  },
  {
    id: "qu-b5", band: 2, many: true,
    statement: <>A ring of <M>m</M> slots stores two numbers and nothing else: <code>front</code>, the slot of the first item, and <code>rear</code>, the next free slot.
      Which statements are true?</>,
    options: opts(<><code>front == rear</code> happens when it&rsquo;s empty</>, <><code>front == rear</code> happens when every slot is full</>,
      <>if one slot is always kept empty, it&rsquo;s full when <code>(rear + 1) % m == front</code></>, <>if one slot is always kept empty, the number of items is{" "}
      <code>abs(rear - front)</code></>),
    verify: "A, B, C",
    solution: (
      <>
        <p>With <M>s</M> items, <code>rear</code> is <M>{r`(\text{front} + s) \bmod m`}</M>. That equals <code>front</code> for <M>{r`s = 0`}</M> and for{" "}
          <M>{r`s = m`}</M>, so A and B are both true, and that&rsquo;s the problem. With a spare slot the largest <M>s</M> is <M>{r`m - 1`}</M>, which gives C.</p>
        <p>D fails once the queue wraps round. The right count is <code>(rear - front) % m</code>.</p>
        <p><strong>Check:</strong> with <M>{r`m = 6`}</M>, <code>front = 4</code> and <code>rear = 0</code>, the items are in slots 4 and 5. That&rsquo;s 2, and{" "}
          <M>{r`(0 - 4) \bmod 6 = 2`}</M>. But <code>abs</code> says 4.</p>
      </>
    ),
  },
  {
    id: "qu-c1", band: 3,
    statement: <>A queue built from two stacks handles 100 adds and 60 takes, mixed in any order that works. Every push and pop on either stack is one move. What are the
      fewest and the most moves it can need in all?</>,
    hints: [<span key="1">The order of the work changes who pays, not how much each item can cost. Follow one item.</span>, <span key="2">An item that&rsquo;s been taken always costs the same. One that&rsquo;s still inside costs either 1 or 3.</span>],
    answer: r`280,\ \ 360`, verify: "280, 360",
    technique: "count by item, not by operation",
    solution: (
      <>
        <p>The 60 items that leave cost 4 moves each: 240. The 40 that stay have been pushed once, and may also have been tipped into the second stack: 1 move or 3.</p>
        <MathBlock>{r`240 + 40 \times 1 = 280, \qquad 240 + 40 \times 3 = 360.`}</MathBlock>
        <p>Both happen. Add 60, take 60, add 40 leaves the 40 on the first stack. Add all 100 first, and the first take tips every one of them.</p>
        <p><strong>Check:</strong> 160 operations cost at most 360 moves, a little over 2 each. No single order of events can make it slow overall.</p>
      </>
    ),
  },
  {
    id: "qu-c2", band: 3,
    statement: <>There are 100 different numbers in a row, in positions 0 to 99. A window of 8 neighbours slides along them one place at a time. The largest number of
      all is at position 30 and the second largest is at position 33. In how many windows is the largest number the winner? In how many does the second largest win?</>,
    hints: [<span key="1">You don&rsquo;t need the other 98 numbers. Ask which windows a given number is in.</span>, <span key="2">Position 33 is in the windows starting at 26 to 33. In which of those has 30 already left?</span>],
    answer: r`8,\ \ 3`, verify: "8, 3",
    technique: "ask each item how long it rules, instead of asking each window who rules",
    solution: (
      <>
        <p>Position 30 is in the windows that start at 23, 24, …, 30. That&rsquo;s 8, and it wins them all.</p>
        <p>Position 33 is in the windows that start at 26 to 33. It only wins once 30 has slid out, so for starts 31, 32 and 33: 3 windows.</p>
        <p><strong>Check:</strong> the deque method does the same. When 33 arrives it stays behind 30 in the deque, and it reaches the front the moment 30 is too old.</p>
      </>
    ),
  },
  {
    id: "qu-c3", band: 3,
    statement: <><code>d.rotate(k)</code> moves the last item to the front, <code>k</code> times over. What number is printed?</>,
    code: `from collections import deque
d = deque([0, 1, 2, 3, 4, 5, 6, 7])
for k in range(1, 100):
    d.rotate(k)
print(d[0])`,
    hints: [<span key="1">Turning by 1, then 2, then 3 is one turn. By how much?</span>, <span key="2">Add up 1 to 99 and throw away full circles of 8. Then be careful about the direction.</span>],
    answer: r`2`, verify: "2",
    technique: "turns add up, and full circles vanish",
    solution: (
      <>
        <p>The turns add to <M>{r`\frac{99 \times 100}{2} = 4950`}</M>, and <M>{r`4950 = 8 \times 618 + 6`}</M>. So it&rsquo;s the same as one <code>rotate(6)</code>.</p>
        <p>Six items move from the back to the front: 2 3 4 5 6 7 0 1. The first is 2.</p>
        <p><strong>Check:</strong> turning right by 6 is turning left by 2, which sends 0 and 1 to the back.</p>
      </>
    ),
  },
  {
    id: "qu-c4", band: 3,
    statement: <>Ten different items are all added to a deque. Then they&rsquo;re taken out one at a time, each time from whichever end you like. How many different orders can
      they come out in?</>,
    hints: [<span key="1">Don&rsquo;t think about finished orders. Think about the choices you make on the way.</span>, <span key="2">How many choices do you have at each step? What about the last one?</span>],
    answer: r`512`, verify: "512",
    technique: "count the choices, and check that different choices give different results",
    solution: (
      <>
        <p>As long as at least two items remain, there are two choices, front or back, and they release different items. The last item leaves no choice.</p>
        <MathBlock>{r`2^{9} = 512.`}</MathBlock>
        <p><strong>Check:</strong> for 3 items: 123, 132, 312, 321. That&rsquo;s <M>{r`2^2 = 4`}</M> of the 6 orders. The two that start with the middle item are
          missing. And there are 10! orders in all, about 3.6 million, so 512 is a tiny corner of them.</p>
      </>
    ),
  },
];
