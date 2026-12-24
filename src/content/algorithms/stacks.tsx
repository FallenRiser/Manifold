import { M, MathBlock } from "@/components/Math";
import { opts } from "@/components/opts";
import type { Problem } from "@/components/Practice";

// Practice set for programming-and-algorithms/stacks. scripts/alg_cases/stacks.py runs the code, works
// the postfix and bracket questions on the strings shown here, and lists every order a siding can make.
const r = String.raw;

const stA2 = `9 4 1 - 2 * -`;
const stA5 = `([]({}[()]))`;
const stB2 = `a * (b + c) - d / e`;
const stB4 = `6, 2, 5, 3, 3, 8, 1, 7`;

export const STACK_PROBLEMS: Problem[] = [
  {
    id: "st-a1", band: 1,
    statement: <>What three numbers are printed?</>,
    code: `s = []
for x in [3, 8, 5, 2, 9, 4]:
    if x % 2 == 0:
        s.append(x)
    elif s:
        s.append(s.pop() + x)
print(*s)`,
    answer: r`13,\ \ 11,\ \ 4`, verify: "13, 11, 4",
    solution: (
      <>
        <p>Even numbers go on the pile. An odd number is added to whatever is on top, if there is anything. The pile after each step:</p>
        <MathBlock>{r`[\,],\quad [8],\quad [13],\quad [13, 2],\quad [13, 11],\quad [13, 11, 4].`}</MathBlock>
        <p>The 3 finds an empty pile, so it&rsquo;s dropped.</p>
        <p><strong>Check:</strong> nothing else is lost, so the pile adds up to the list without its 3: <M>{r`31 - 3 = 28 = 13 + 11 + 4`}</M>.</p>
      </>
    ),
  },
  {
    id: "st-a2", band: 1,
    statement: <>What is the value of the postfix expression <code>{stA2}</code>?</>,
    answer: r`3`, verify: "3",
    solution: (
      <>
        <p>The pile: 9, then 9 4, then 9 4 1. The minus takes two off and puts <M>{r`4 - 1 = 3`}</M> back: 9 3. Then 9 3 2. The times makes{" "}
          <M>{r`3 \times 2 = 6`}</M>: 9 6. The last minus makes <M>{r`9 - 6 = 3`}</M>.</p>
        <p><strong>Check:</strong> with brackets it&rsquo;s <M>{r`9 - (4 - 1) \times 2`}</M>, which is 3.</p>
      </>
    ),
  },
  {
    id: "st-a3", band: 1, many: true,
    statement: <>A stack of <M>n</M> items is kept in a Python list, with its top at the end. Which of these take a fixed amount of work, however large{" "}
      <M>n</M> is?</>,
    options: opts("reading the top item", "removing the top item", "finding the largest item", "telling whether it is empty"),
    verify: "A, B, D",
    solution: (
      <>
        <p>The end of a list can be read, removed and tested without touching anything else. The largest item could be anywhere, so every item has to be
          looked at: <M>{r`\Theta(n)`}</M>.</p>
        <p><strong>Check:</strong> picture a million items. For A, B and D you&rsquo;d never look below the top one.</p>
      </>
    ),
  },
  {
    id: "st-a4", band: 1, many: true,
    statement: <>Which of these strings have every bracket properly matched?</>,
    options: opts(<code>{"([]{})"}</code>, <code>{"([)]"}</code>, <code>{"(()"}</code>, <code>{"{[]}()"}</code>),
    verify: "A, D",
    solution: (
      <>
        <p><strong>A</strong> and <strong>D</strong> empty the pile exactly at the end. In <strong>B</strong>, the <code>)</code> arrives while{" "}
          <code>[</code> is on top, so it fails there. <strong>C</strong> ends with one <code>(</code> still waiting.</p>
        <p><strong>Check:</strong> cross out neighbouring pairs such as <code>[]</code> again and again. A and D disappear. B and C get stuck.</p>
      </>
    ),
  },
  {
    id: "st-a5", band: 1,
    statement: <>A bracket checker reads <code>{stA5}</code> from left to right. What is the largest number of brackets on its stack at any moment?</>,
    answer: r`4`, verify: "4",
    solution: (
      <>
        <p>Add 1 for every opening bracket and take 1 away for every closing one:</p>
        <MathBlock>{r`1,\ 2,\ 1,\ 2,\ 3,\ 2,\ 3,\ 4,\ 3,\ 2,\ 1,\ 0.`}</MathBlock>
        <p>The peak is 4.</p>
        <p><strong>Check:</strong> the innermost pair is <code>()</code>, sitting inside <code>[ ]</code>, inside <code>( )</code>, inside <code>( )</code>. Four
          pairs deep.</p>
      </>
    ),
  },
  {
    id: "st-b1", band: 2, many: true,
    statement: <>Items 1, 2, 3, 4 are pushed in that order, with pops allowed at any time. Which of these can be the order they come out in?</>,
    options: opts("3, 4, 2, 1", "4, 1, 2, 3", "2, 1, 4, 3", "1, 4, 2, 3"),
    verify: "A, C",
    solution: (
      <>
        <p><strong>A:</strong> push 1 2 3, pop 3, push 4, then pop the rest. <strong>C:</strong> push 1 2, pop both, push 3 4, pop both.</p>
        <p><strong>B</strong> and <strong>D</strong> both let 4 out and then ask for 2 before 3. At that moment 3 is sitting on top of 2.</p>
        <p><strong>Check:</strong> look for the pattern &ldquo;big, small, middle&rdquo;. B has 4 … 1 … 2, D has 4 … 2 … 3. A and C have none.</p>
      </>
    ),
  },
  {
    id: "st-b2", band: 2,
    statement: <>Which is the postfix form of <code>{stB2}</code>?</>,
    options: opts(<code>a b c + * d e / -</code>, <code>a b * c + d e / -</code>, <code>a b c + * d - e /</code>, <code>a b c * + d e / -</code>),
    verify: "A",
    solution: (
      <>
        <p>Bracket every operation in the order it&rsquo;s done: <code>((a * (b + c)) - (d / e))</code>. Move each operator to its closing bracket and drop the
          brackets: <code>a b c + * d e / -</code>.</p>
        <p><strong>Check:</strong> the letters never change order, and the operation done last stands last. That&rsquo;s the minus, which rules out C. In B the
          times happens before the plus.</p>
      </>
    ),
  },
  {
    id: "st-b3", band: 2,
    statement: <>What three numbers are printed?</>,
    code: `s, out = [1], []
while s:
    n = s.pop()
    out.append(n)
    if n < 8:
        s.append(2 * n)
        s.append(2 * n + 1)
print(out[4], out[-1], len(out))`,
    answer: r`14,\ \ 8,\ \ 15`, verify: "14, 8, 15",
    solution: (
      <>
        <p>Each number below 8 is replaced by its two children, and the larger child ends up on top. So the program keeps going right: 1, 3, 7, 15. Now 15 has
          no children, so the next one up is 14. That&rsquo;s the fifth item.</p>
        <p>Every number from 1 to 15 is reached exactly once, so there are 15. The one that waits longest is always the left child: 2, then 4, then 8. So 8 is
          last.</p>
        <p><strong>Check:</strong> 2 and 3 went in together with 3 on top, so 3&rsquo;s whole family leaves before 2 does. Then the same happens with 5 and 4,
          and with 9 and 8.</p>
      </>
    ),
  },
  {
    id: "st-b4", band: 2,
    statement: <>For each item of <code>{stB4}</code> you want the next item to its right that is <em>strictly</em> larger. Use a stack of items still
      waiting. How many are still waiting at the end, and what is the most that wait at the same time?</>,
    answer: r`2,\ \ 4`, verify: "2, 4",
    solution: (
      <>
        <p>The stack after each item, bottom on the left:</p>
        <MathBlock>{r`6 \;\big|\; 6\,2 \;\big|\; 6\,5 \;\big|\; 6\,5\,3 \;\big|\; 6\,5\,3\,3 \;\big|\; 8 \;\big|\; 8\,1 \;\big|\; 8\,7`}</MathBlock>
        <p>The peak is 4 and two are left: 8 and 7 have nothing larger after them.</p>
        <p><strong>Check:</strong> the second 3 doesn&rsquo;t release the first, because equal isn&rsquo;t larger. With &ldquo;at least as large&rdquo; the peak would
          be 3.</p>
      </>
    ),
  },
  {
    id: "st-b5", band: 2,
    statement: <>A small editor. A digit types itself, <code>&lt;</code> means undo and <code>&gt;</code> means redo. What number is printed?</>,
    code: `done, undone = [], []
for c in "12<3<<>4>":
    if c == "<":
        undone.append(done.pop())
    elif c == ">":
        if undone:
            done.append(undone.pop())
    else:
        done.append(c)
        undone = []
print("".join(done))`,
    answer: r`14`, verify: "14",
    solution: (
      <>
        <p>Two piles. Undo moves the top of one to the other and redo moves it back. Typing something new clears the redo pile.</p>
        <p>After <code>1 2 &lt; 3</code> the text is 13 and the 2 is gone for good. Two undos leave nothing, and the redo pile holds 3 with 1 on top. One redo
          brings back the 1. Typing 4 gives 14 and clears the 3, so the last redo does nothing.</p>
        <p><strong>Check:</strong> undo takes back the most recent thing, and redo takes back the most recent undo. Both are last in, first out.</p>
      </>
    ),
  },
  {
    id: "st-c1", band: 3,
    statement: <>Items 1 to 5 are pushed in order, with pops at any time. In how many of the possible output orders is 3 the first to come out?</>,
    hints: [<span key="1">Don&rsquo;t list whole orders. Draw the stack at the moment 3 has just left. What is already decided?</span>, <span key="2">2 must come out before 1. Now place 4 and 5 around them, once with 4 first and once with 5 first.</span>],
    answer: r`9`, verify: "9",
    technique: "draw the pile at the decisive moment and count only what is still free",
    solution: (
      <>
        <p>When 3 leaves, 1 and 2 are inside with 2 on top. So 2 comes out before 1, whatever happens to 4 and 5.</p>
        <p><strong>4 before 5:</strong> both can go in and straight out at any point, so choose 2 of the 4 remaining places for them: <M>{r`\binom42 = 6`}</M>.</p>
        <p><strong>5 before 4:</strong> when 5 leaves, 4 is directly under it, so nothing older can come out between them. The pair &ldquo;5, 4&rdquo; goes before 2,
          between 2 and 1, or after 1: 3 ways.</p>
        <p>Together <M>{r`6 + 3 = 9`}</M>.</p>
        <p><strong>Check:</strong> five items have 42 possible orders. By the item that leaves first the counts are 14, 14, 9, 4 and 1, which do add to 42.</p>
      </>
    ),
  },
  {
    id: "st-c2", band: 3,
    statement: <>A valid postfix expression has 25 symbols. Each is a number or an operator that takes two values. How many are operators? While it&rsquo;s being
      worked out, what is the largest that the biggest height of the stack could be, and the smallest?</>,
    hints: [<span key="1">You don&rsquo;t need the expression. What does each kind of symbol do to the height of the stack?</span>, <span key="2">A number adds 1 and an operator takes away 1. It starts at 0 and has to end at 1.</span>],
    answer: r`12,\ \ 13,\ \ 2`, verify: "12, 13, 2",
    technique: "follow one number (the height) instead of the contents",
    solution: (
      <>
        <p>A number adds 1 to the height. An operator removes two and puts one back, so it takes away 1. The height ends at 1, so there is one more number
          than there are operators: 13 numbers and 12 operators.</p>
        <p><strong>Largest peak:</strong> all 13 numbers first, for a height of 13. <strong>Smallest peak:</strong> use each number as soon as possible, as in{" "}
          <code>1 2 + 3 + 4 + …</code>. The height never passes 2, and an operator needs 2.</p>
        <p><strong>Check:</strong> <code>1 2 + 3 +</code> has 5 symbols, 2 of them operators. With 25 symbols, <M>{r`(25 - 1)/2 = 12`}</M>.</p>
      </>
    ),
  },
  {
    id: "st-c3", band: 3,
    statement: <>The list holds 100 different numbers in a scrambled order. What is printed?</>,
    code: `s, moves = [], 0
for i in range(100):
    x = i * 37 % 101
    while s and s[-1] < x:
        s.pop()
        moves += 1
    s.append(x)
    moves += 1
print(moves + len(s))`,
    hints: [<span key="1">You can&rsquo;t trace this, and you don&rsquo;t have to. Follow a single item from start to finish. What can happen to it?</span>, <span key="2">It&rsquo;s pushed once. After that it&rsquo;s either popped, which adds a move, or still there at the end, which adds to the length.</span>],
    answer: r`200`, verify: "200",
    technique: "charge every step to the item it happens to",
    solution: (
      <>
        <p>Each item is pushed exactly once: 100 moves. After that it&rsquo;s either popped (one more move) or still in the pile at the end (counted by{" "}
          <code>len(s)</code>). Either way it adds exactly 1 more. So the total is <M>{r`100 + 100 = 200`}</M>, whatever the order of the numbers.</p>
        <p><strong>Check:</strong> this is also why a <code>while</code> inside a <code>for</code> can be linear. There are never more than <M>{r`2n`}</M> moves in
          all, even if one item causes dozens of them.</p>
      </>
    ),
  },
  {
    id: "st-c4", band: 3, many: true,
    statement: <>Items 1 to 10 are pushed in order, with pops at any time. The first to come out is 7. Which of these must be true?</>,
    options: opts("3 comes out later than 5", "1 comes out last", "2 is at best the sixth to come out", "8 comes out later than 6"),
    hints: [<span key="1">Draw the pile just after 7 has left. Which orders are fixed for good?</span>, <span key="2">1 to 6 are inside, so they leave as 6, 5, 4, 3, 2, 1. Where can 8, 9 and 10 slip in?</span>],
    verify: "A, C",
    technique: "a full pile has only one order left",
    solution: (
      <>
        <p>With 7 gone, the pile holds 1 to 6 with 6 on top. Those six must leave as 6, 5, 4, 3, 2, 1. The items 8, 9 and 10 can slip in anywhere.</p>
        <p><strong>A</strong> follows at once. <strong>C:</strong> 7, 6, 5, 4 and 3 all leave before 2, so 2 is sixth at the earliest. <strong>B</strong> fails if 8, 9
          and 10 are kept for the end. <strong>D</strong> fails if 8 goes in and straight out again before 6 leaves.</p>
        <p><strong>Check:</strong> 7, 8, 6, 5, 4, 3, 2, 1, 9, 10 is a possible order. It breaks both B and D, and agrees with A and C.</p>
      </>
    ),
  },
];
