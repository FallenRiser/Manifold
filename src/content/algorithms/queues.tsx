import { RowTable } from "@/components/dbDraw";
import { Solve } from "@/components/Solve";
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
      <Solve
        idea={<>In a <strong>ring</strong> the slots are used again and again: after slot 4 comes slot 0. So count how many went in and how many went out, and take the remainder by 5.</>}
        steps={[
          { do: <>Two were taken, so the front moved on by 2.</>, math: r`0 + 2 = 2` },
          { do: <><M>{r`4 + 2 = 6`}</M> were added. The next free slot is</>, math: r`6 \bmod 5 = 1` },
          { do: <>Six have come, and two have gone.</>, math: r`6 - 2 = 4` },
        ]}
        check={<>Walk from the front to just before the free slot: 2, 3, 4, 0. Four slots. It fits. Were there ever more than 5 inside? First 4, then 2, then 4. No.</>}
      />
    ),
  },
  {
    id: "qu-a2", band: 1, many: true,
    statement: <><code>d</code> is a deque and <code>s</code> is a plain list, each with a million items. Which of these take a fixed amount of work?</>,
    options: opts(<code>d.popleft()</code>, <code>s.pop(0)</code>, <code>s.pop()</code>, <code>d.appendleft(7)</code>),
    verify: "A, C, D",
    solution: (
      <Solve
        idea={<>A <strong>deque</strong> is built for both ends. A plain <strong>list</strong> is quick only at its end: if you remove the first item, all others have to move up one place.</>}
        choices={[
          <>A deque is built so that both ends are open. Taking from the front is the same small amount of work, however long it is.</>,
          <>The front place of a list must not stay empty. So all the other items, almost a million, move one place to the left. The longer the list, the longer it takes.</>,
          <>The last item of a list can go without anybody else moving. So it’s a fixed amount of work.</>,
          <>A deque is open at the front as well. Nobody has to move to make room, so it’s a fixed amount of work.</>,
        ]}
        right="A, C, D"
        check={<>After <code>s.pop(0)</code>, <code>s[1]</code> has become <code>s[0]</code>, <code>s[2]</code> has become <code>s[1]</code> and so on. Somebody had to move them. So never use a plain list as a queue.</>}
      />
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
      <Solve
        idea={<>Two numbers leave from the <strong>front</strong>, and their difference joins at the <strong>back</strong>. Write down the line after each round. Mind the order: x comes out first, and it’s x − y.</>}
        steps={[
          { do: <>In each round, take the first two numbers from the front, and put their difference at the back.</>, why: <><RowTable cols="takes difference line" rows="9,_2 7 6_1_7 | 6,_1 5 7_5 | 7,_5 2 2" /><MathBlock tight>{r`2`}</MathBlock></> },
        ]}
        check={<>Each round removes two and adds one. So four items take exactly three rounds. In one line: <M>{r`(9 - 2) - (6 - 1) = 7 - 5 = 2`}</M>.</>}
      />
    ),
  },
  {
    id: "qu-a4", band: 1, many: true,
    statement: <>1, 2, 3 and 4 all go into a container, in that order. Only then are they taken out, and they come out as 1, 2, 3, 4. What could the
      container be?</>,
    options: opts("a stack", "a queue", "a deque", "a stack that is then tipped, one item at a time, into a second stack"),
    verify: "B, C, D",
    solution: (
      <Solve
        idea={<>A <strong>stack</strong> turns the order round. A <strong>queue</strong> keeps it. So count the reversals: none or two of them give 1, 2, 3, 4 again.</>}
        choices={[
          <>A stack gives back the newest item first. So the numbers would come out as 4, 3, 2, 1.</>,
          <>In a queue, the one who came first is served first. So the numbers come out in the order in which they went in.</>,
          <>Take from the other end than where you put in, and it’s a queue.</>,
          <>Tipping into the second stack reverses, taking out reverses again.</>,
        ]}
        right="B, C, D"
        check={<>Two reversals cancel. That’s the whole trick behind building a queue out of two stacks.</>}
      />
    ),
  },
  {
    id: "qu-a5", band: 1,
    statement: <>A ring has 12 slots, 0 to 11. The first item is in slot 9 and the next free slot is slot 4. How many items are waiting? How many more fit, if one slot
      must always stay empty?</>,
    answer: r`7,\ \ 4`, verify: "7, 4",
    solution: (
      <Solve
        idea={<>The items stand from the front up to just before the free slot, going round the ring. So the number is “free slot minus front”, and if that’s negative, add the 12.</>}
        steps={[
          { do: <>The number waiting is <code>rear</code> minus <code>front</code>. If that’s negative, add the 12 slots.</>, math: r`(4 - 9) \bmod 12 = -5 + 12 = 7` },
          { do: <>One slot has to stay empty, so that full and empty look different. The rest is still free.</>, math: r`12 - 1 - 7 = 4` },
        ]}
        check={<>The used slots are 9, 10, 11, 0, 1, 2, 3: seven. Free are 4 to 8, five of them, and one of those has to stay empty. So 4.</>}
      />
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
      <Solve
        idea={<>In every round, two go from the front to the back, and the third is <strong>removed</strong>. That’s the old counting-out game. Write the line at the start of each round. Then the third one is easy to see.</>}
        steps={[
          { do: <>In each round, two go to the back, and the third one leaves.</>, why: <><RowTable cols="line gone" rows="1_2_3_4_5_6 3 | 4_5_6_1_2 6 | 1_2_4_5 4 | 5_1_2 2 | 5_1 5 | 1 1" /></> },
          { do: <>The fourth to go is <code>gone[3]</code>, the last is <code>gone[5]</code>.</>, math: r`2 \quad 1` },
        ]}
        check={<>Look at the round with 5 and 1: 5 goes to the back, then 1 does, and 5 is in front again. So 5 is removed. The places count from 0, so <code>gone[3]</code> is the fourth.</>}
      />
    ),
  },
  {
    id: "qu-b2", band: 2,
    statement: <>A queue is built from two stacks, as on this page. You add 20 items and then take all 20. Count every push and every pop on either stack as one move.
      How many moves are there in all? How many does the costliest single take need?</>,
    answer: r`80,\ \ 41`, verify: "80, 41",
    solution: (
      <Solve
        idea={<>New items go onto the first stack. To take one, you use the second stack; if that’s empty, everything is <strong>tipped</strong> over. So follow one item: how often is it moved in its whole life?</>}
        steps={[
          { do: <>Pushed on the first, popped off it, pushed on the second, popped off that: 4 moves.</>, math: r`4 \cdot 20 = 80` },
          { do: <>The first take does all the tipping, and then pops one.</>, math: r`2 \cdot 20 + 1 = 41` },
        ]}
        check={<>Add up the parts: 20 for adding, 41 for the first take, 1 for each of the other 19: <M>{r`20 + 41 + 19 = 80`}</M>. One take is expensive, but on average each costs only a little.</>}
      />
    ),
  },
  {
    id: "qu-b3", band: 2, many: true,
    statement: <>1, 2, 3, 4 are added in order, always at the back of a deque. You may take from <em>either</em> end, at any time. Which of these can be the order they
      come out in?</>,
    options: opts("4, 1, 3, 2", "4, 2, 1, 3", "3, 1, 2, 4", "4, 2, 3, 1"),
    verify: "A, C",
    solution: (
      <Solve
        idea={<>You may take from both ends, but never from the <strong>middle</strong>. Everything is added at the back. So at each moment the numbers inside stand in rising order, and only the smallest and the largest can leave.</>}
        choices={[
          <>4 from the back, 1 from the front, 3 from the back, then 2.</>,
          <>To give out the 4 first, all four must be inside. The line is then 1, 2, 3, and you can only take from its ends. But the 2 stands in the middle.</>,
          <>Add 1, 2, 3. Take 3 from the back, 1 and 2 from the front. Then add 4 and take it.</>,
          <>After the 4, the line is 1, 2, 3 again, and the 2 is wanted next. It stands in the middle, so you can’t reach it.</>,
        ]}
        right="A, C"
        check={<>A plain stack can’t make A or C: after 4 comes 3, not 1, and after 3 comes 2, not 1. The second door is what saves them.</>}
      />
    ),
  },
  {
    id: "qu-b4", band: 2,
    statement: <>Three jobs, A, B and C, wait in a queue in that order. They need 5, 2 and 4 turns. The job at the front gets one turn, then goes to the back unless
      it&rsquo;s finished. After how many turns in all is A finished? B? C?</>,
    answer: r`11,\ \ 5,\ \ 10`, verify: "11, 5, 10",
    solution: (
      <Solve
        idea={<>Everybody gets one turn, and then goes to the back. So write down who has the turns, and cross out jobs that are finished. Count the turns.</>}
        steps={[
          { do: <>Each job works for one turn and goes to the back if it isn’t finished. Write the turns in a row.</>, why: <><RowTable cols="turn 1 2 3 4 5 6 7 8 9 10 11" rows="job A B C A B C A C A C A" /></> },
          { do: <>Who’s finished when? B needs 2 turns.</>, math: r`B: 5` },
          { do: <>After that C and A take turns. C has its fourth turn at</>, math: r`C: 10` },
          { do: <>A takes the last one, its fifth.</>, math: r`A: 11` },
        ]}
        check={<>Somebody always works, so the last finish is at <M>{r`5 + 2 + 4 = 11`}</M>. The short job finishes early although it didn’t come first. That’s why computers share their time like this.</>}
      />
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
      <Solve
        idea={<>With <M>{r`s`}</M> items inside, the free slot is <M>{r`(\text{front} + s) \bmod m`}</M>. When is that equal to <code>front</code>? For <M>{r`s = 0`}</M> and for <M>{r`s = m`}</M>. So empty and full look the <strong>same</strong>. The usual way out: never fill the last slot.</>}
        choices={[
          <>With no items inside, <M>{r`s = 0`}</M>. The next item will go exactly where the first item is going to stand, so both numbers name the same slot.</>,
          <>With <M>{r`s = m`}</M> items you’ve gone round once and stand at <code>front</code> again. So a full ring looks exactly like an empty one. That’s the problem with two numbers only.</>,
          <>Then the most is <M>{r`m - 1`}</M> items, and the free slot is just before the front.</>,
          <>Take <M>{r`m = 6`}</M>, <code>front</code> 4 and <code>rear</code> 0. The items stand in 4 and 5, so there are 2. But <code>abs(0 - 4)</code> says 4. The formula fails as soon as the line goes round the end.</>,
        ]}
        right="A, B, C"
        check={<>For D take <M>{r`m = 6`}</M>, front 4 and free slot 0: the items are in 4 and 5, so 2. The right formula: <M>{r`(0 - 4) \bmod 6 = 2`}</M>. But <code>abs</code> says 4.</>}
      />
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
      <Solve
        idea={<>Count for each item how many moves it needs in its life. An item that leaves needs 4 (on, off, on, off). One that stays has been pushed once, and may have been <strong>tipped</strong> over as well.</>}
        steps={[
          { do: <>Each of the 60 that leave moves 4 times: in and out of the first pile, in and out of the second.</>, math: r`60 \cdot 4 = 240` },
          { do: <>The 40 that stay: 1 move, or 3 if they’ve been tipped.</>, math: r`240 + 40 \cdot 1 = 280, \qquad 240 + 40 \cdot 3 = 360` },
          { do: <>Do both happen? Add 60, take 60, add 40: the 40 stay on the first stack. Add all 100, then the first take tips every one of them.</> },
        ]}
        check={<>160 operations cost at most 360 moves, a little over 2 each. No order of events can make it slow <strong>on the whole</strong>, although a single take can be expensive.</>}
      />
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
      <Solve
        idea={<>A window that starts at <M>{r`s`}</M> covers the places <M>{r`s`}</M> to <M>{r`s + 7`}</M>. The largest number wins in <strong>every</strong> window that contains it. The second largest wins in those that contain it but <strong>not</strong> the largest.</>}
        steps={[
          { do: <>Place 30 is in the windows that start at 23 to 30.</>, math: r`8` },
          { do: <>Place 33 is in those that start at 26 to 33. In the ones up to 30 the largest is inside too. Left are 31, 32 and 33.</>, math: r`3` },
        ]}
        check={<>The method with a deque does the same: when 33 arrives, it stays behind 30, and it gets to the front at the moment when 30 is too old.</>}
      />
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
      <Solve
        idea={<>Turning by 1, then by 2, then by 3 is the same as turning once by the <strong>sum</strong>. And after 8 single turns everything is back in place. So add up, and take the remainder by 8.</>}
        steps={[
          { do: <>First add up all the turns.</>, math: r`1 + 2 + \cdots + 99 = \frac{99 \cdot 100}{2} = 4950` },
          { do: <>After 8 turns everybody is back in place. So only the remainder counts.</>, math: r`4950 = 8 \cdot 618 + 6` },
          { do: <>Turn by 6: the last six come to the front.</>, math: r`2 \ 3 \ 4 \ 5 \ 6 \ 7 \ 0 \ 1`, why: <><MathBlock tight>{r`2`}</MathBlock></> },
        ]}
        check={<>Turning 6 to the right is turning 2 to the left: 0 and 1 go to the back. The same line.</>}
      />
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
      <Solve
        idea={<>As long as at least <strong>two</strong> items are inside, you have two choices, front or back, and they let out different items. With one item left there’s no choice.</>}
        steps={[
          { do: <>For each of the first nine items you can choose the end, left or right. The tenth is alone, so there’s no choice.</>, math: r`2^9 = 512` },
        ]}
        check={<>For 3 items: 1 2 3, 1 3 2, 3 1 2, 3 2 1. That’s <M>{r`2^2 = 4`}</M> of the 6 orders. The two that begin with the middle item are missing. For ten items there are over 3.6 million orders in all, so 512 is a tiny corner of them.</>}
      />
    ),
  },
];
