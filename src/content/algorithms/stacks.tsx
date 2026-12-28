import { RowTable } from "@/components/dbDraw";
import { Solve } from "@/components/Solve";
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
      <Solve
        idea={<>A <strong>stack</strong>: you add on top and take from the top. An even number goes on the pile. An odd number is added to whatever is on top, if there is something. Write down the pile after every step.</>}
        steps={[
          { do: <>Step by step (the top is on the right).</>, why: <><RowTable cols="x does pile" rows="3 pile_empty,_dropped - | 8 push 8 | 5 8_+_5 13 | 2 push 13_2 | 9 2_+_9 13_11 | 4 push 13_11_4" /><MathBlock tight>{r`13 \quad 11 \quad 4`}</MathBlock></> },
        ]}
        check={<>Only the 3 was lost. So the pile must add up to the list without it: <M>{r`31 - 3 = 28`}</M>, and <M>{r`13 + 11 + 4 = 28`}</M>.</>}
      />
    ),
  },
  {
    id: "st-a2", band: 1,
    statement: <>What is the value of the postfix expression <code>{stA2}</code>?</>,
    answer: r`3`, verify: "3",
    solution: (
      <Solve
        idea={<><strong>Postfix</strong>: numbers go on the pile. An operator takes the <strong>two</strong> top ones, works them out, and puts the result back. The order counts: the lower one stands on the left.</>}
        steps={[
          { do: <>Put numbers on the pile. A sign takes the top two, works them out, and puts the result back.</>, why: <><RowTable cols="symbol pile" rows="9 9 | 4 9_4 | 1 9_4_1 | − 9_3 | 2 9_3_2 | × 9_6 | − 3" /><MathBlock tight>{r`3`}</MathBlock></> },
        ]}
        check={<>With brackets it’s <M>{r`9 - (4 - 1) \cdot 2 = 9 - 6 = 3`}</M>. Postfix needs no brackets at all: the order of the symbols says everything.</>}
      />
    ),
  },
  {
    id: "st-a3", band: 1, many: true,
    statement: <>A stack of <M>n</M> items is kept in a Python list, with its top at the end. Which of these take a fixed amount of work, however large{" "}
      <M>n</M> is?</>,
    options: opts("reading the top item", "removing the top item", "finding the largest item", "telling whether it is empty"),
    verify: "A, B, D",
    solution: (
      <Solve
        idea={<>The end of a Python list can be read, removed and tested without touching anything else. So whatever only concerns the <strong>top</strong> is quick.</>}
        choices={[
          <>The top is the last item of the list, and Python can jump straight to it with <code>s[-1]</code>. The length makes no difference.</>,
          <><code>pop()</code> takes away the last item. Nothing else has to move, so it’s a fixed amount of work.</>,
          <>The largest could be anywhere. Every item has to be looked at.</>,
          <>A list always knows its own length, so one look at <code>len(s)</code> is enough.</>,
        ]}
        right="A, B, D"
        check={<>Picture a million items. For A, B and D you’d never look below the top one. If you need the largest often, keep a second stack that remembers the largest so far.</>}
      />
    ),
  },
  {
    id: "st-a4", band: 1, many: true,
    statement: <>Which of these strings have every bracket properly matched?</>,
    options: opts(<code>{"([]{})"}</code>, <code>{"([)]"}</code>, <code>{"(()"}</code>, <code>{"{[]}()"}</code>),
    verify: "A, D",
    solution: (
      <Solve
        idea={<>Put every opening bracket on the pile. At a closing one, the top must be its <strong>partner</strong>. At the end the pile must be empty. Three ways to fail: wrong partner, nothing there, something left.</>}
        choices={[
          <>Everything is closed by its partner, and the pile ends empty.</>,
          <>When the <code>)</code> comes, a <code>[</code> lies on top of the stack. The top has to be the partner, and it isn’t. So the brackets cross each other.</>,
          <>Go through it: two brackets open, one closes. At the end one <code>(</code> is still on the stack and waits for a partner. So it isn’t properly matched.</>,
          <>Each closing bracket finds its partner on top, and at the end the stack is empty. So everything matches.</>,
        ]}
        right="A, D"
        check={<>Another way: cross out neighbouring pairs such as <code>[]</code> again and again. A and D disappear completely. B and C get stuck.</>}
      />
    ),
  },
  {
    id: "st-a5", band: 1,
    statement: <>A bracket checker reads <code>{stA5}</code> from left to right. What is the largest number of brackets on its stack at any moment?</>,
    answer: r`4`, verify: "4",
    solution: (
      <Solve
        idea={<>The number of brackets on the pile goes up by 1 at every opening one and down by 1 at every closing one. So you needn’t know the kinds. Just count along.</>}
        steps={[
          { do: <>The height after each of the 12 symbols.</>, math: r`1, \ 2, \ 1, \ 2, \ 3, \ 2, \ 3, \ 4, \ 3, \ 2, \ 1, \ 0` },
          { do: <>The largest of these heights is the answer.</>, math: r`4` },
        ]}
        check={<>Look at the innermost pair: <code>()</code> stands in <code>[ ]</code>, that in <code>( )</code>, and that in <code>( )</code>. Four pairs deep. And it ends at 0, so everything was closed.</>}
      />
    ),
  },
  {
    id: "st-b1", band: 2, many: true,
    statement: <>Items 1, 2, 3, 4 are pushed in that order, with pops allowed at any time. Which of these can be the order they come out in?</>,
    options: opts("3, 4, 2, 1", "4, 1, 2, 3", "2, 1, 4, 3", "1, 4, 2, 3"),
    verify: "A, C",
    solution: (
      <Solve
        idea={<>Everything goes in, in the order 1, 2, 3, 4. When a number comes out, all smaller ones that are still inside lie below it, with the <strong>largest of them on top</strong>. So after a large number the smaller ones can only leave in falling order.</>}
        choices={[
          <>Push 1, 2 and 3, and pop the 3. Push the 4 and pop it. Then the 2 lies on top, and after it the 1. So this order is possible.</>,
          <>When 4 leaves, 3 is on top of 2 and 1. 1 can’t come next.</>,
          <>Push 1 and 2 and pop both: 2, 1. Then push 3 and 4 and pop both: 4, 3. So this order is possible.</>,
          <>When 4 leaves, 3 lies above 2. So 2 can’t come before 3.</>,
        ]}
        right="A, C"
        check={<>The forbidden pattern is “large, small, middle”, not necessarily side by side: B has 4 … 1 … 2, D has 4 … 2 … 3. A and C have none.</>}
      />
    ),
  },
  {
    id: "st-b2", band: 2,
    statement: <>Which is the postfix form of <code>{stB2}</code>?</>,
    options: opts(<code>a b c + * d e / -</code>, <code>a b * c + d e / -</code>, <code>a b c + * d - e /</code>, <code>a b c * + d e / -</code>),
    verify: "A",
    solution: (
      <Solve
        idea={<>Write brackets round every operation, in the order in which it’s done. Then move each operator to its <strong>closing</strong> bracket and drop the brackets. The letters never change their order.</>}
        steps={[
          { do: <>Write the expression with all its brackets, so that every sign has its two parts.</>, math: r`((a \cdot (b + c)) - (d / e))` },
        ]}
        choices={[
          <><code>a b c + *</code> for the first part, <code>d e /</code> for the second, then the minus.</>,
          <>Here <code>a b *</code> stands in front, so a and b are multiplied before c is added. In the original, the plus comes first.</>,
          <>The minus takes d away too early, and the division comes last.</>,
          <>Here <code>b c *</code> multiplies b and c. In the original they’re added.</>,
        ]}
        right="A"
        check={<>The operation that’s done last stands last: the minus. That rules out C at once. And the plus, done first, is the first operator.</>}
      />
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
      <Solve
        idea={<>The program takes the top number, writes it down, and puts its two children on the pile, <code>2n</code> and <code>2n + 1</code>. So the <strong>larger</strong> child lies on top and comes next. It always goes to the right first, and the left ones wait.</>}
        steps={[
          { do: <>Down on the right: 1, 3, 7, 15. 15 has no children, so the next on the pile is 14.</>, math: r`\text{out}[4] = 14` },
          { do: <>Who waits longest? Always the left child: 2, then below it 4, then below that 8.</>, math: r`\text{last: } 8` },
          { do: <>Every number from 1 to 15 comes up once.</>, math: r`15` },
        ]}
        check={<>2 and 3 went in together with 3 on top. So the whole family of 3 leaves before 2 does. That’s a depth-first walk through the tree, in the order root, right, left.</>}
      />
    ),
  },
  {
    id: "st-b4", band: 2,
    statement: <>For each item of <code>{stB4}</code> you want the next item to its right that is <em>strictly</em> larger. Use a stack of items still
      waiting. How many are still waiting at the end, and what is the most that wait at the same time?</>,
    answer: r`2,\ \ 4`, verify: "2, 4",
    solution: (
      <Solve
        idea={<>The stack holds the items that still <strong>wait</strong> for a larger one. When a new item comes, it releases all smaller ones on top. Then it waits itself. So the pile always falls from bottom to top (or stays equal).</>}
        steps={[
          { do: <>Before each item goes in, throw out all smaller ones from the top.</>, why: <><RowTable cols="item pile" rows="6 6 | 2 6_2 | 5 6_5 | 3 6_5_3 | 3 6_5_3_3 | 8 8 | 1 8_1 | 7 8_7" /></> },
          { do: <>At the end 8 and 7 are still waiting. The highest pile had four.</>, math: r`2, \qquad 4` },
        ]}
        check={<>The second 3 doesn’t release the first, because equal isn’t larger. And the 8 releases four at once. Still, each item goes on and off only once, so the whole thing is quick.</>}
      />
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
      <Solve
        idea={<>Two piles. <strong>Undo</strong> moves the last thing from “done” to “undone”. <strong>Redo</strong> moves it back. And if you type something new, the redo pile is emptied, because the old future no longer fits.</>}
        steps={[
          { do: <>A digit goes on the first pile and empties the second. <code>{"<"}</code> and <code>{">"}</code> move one item across.</>, why: <><RowTable cols="key done undone" rows="1 1 - | 2 12 - | < 1 2 | 3 13 - | < 1 3 | < - 3_1 | > 1 3 | 4 14 - | > 14 -" /><MathBlock tight>{r`14`}</MathBlock></> },
        ]}
        check={<>Undo takes back the most recent thing, and redo the most recent undo. Both are last in, first out. The last redo does nothing, because typing the 4 had emptied that pile.</>}
      />
    ),
  },
  {
    id: "st-c1", band: 3,
    statement: <>Items 1 to 5 are pushed in order, with pops at any time. In how many of the possible output orders is 3 the first to come out?</>,
    hints: [<span key="1">Don&rsquo;t list whole orders. Draw the stack at the moment 3 has just left. What is already decided?</span>, <span key="2">2 must come out before 1. Now place 4 and 5 around them, once with 4 first and once with 5 first.</span>],
    answer: r`9`, verify: "9",
    technique: "draw the pile at the decisive moment and count only what is still free",
    solution: (
      <Solve
        idea={<>When 3 leaves first, 1 and 2 are inside, with 2 on top. So 2 comes out before 1, whatever happens to 4 and 5. Now see where 4 and 5 can slip in, separately for “4 before 5” and “5 before 4”.</>}
        steps={[
          { do: <>4 before 5: each can go in and straight out at any point. Choose their 2 places among the 4 that are left.</>, math: r`\binom42 = 6` },
          { do: <>5 before 4: when 5 leaves, 4 lies directly under it, so 4 comes next (nothing older can come in between). The block “5, 4” stands before 2, between 2 and 1, or after 1.</>, math: r`3` },
          { do: <>Add the two cases.</>, math: r`6 + 3 = 9` },
        ]}
        check={<>Five items have 42 possible orders. By the number that leaves first there are 14, 14, 9, 4 and 1. They add up to 42.</>}
      />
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
      <Solve
        idea={<>A number makes the pile higher by 1. An operator takes two and puts one back, so lower by 1. At the end one number is left. So there’s exactly <strong>one more number</strong> than operators.</>}
        steps={[
          { do: <>Each operator makes one number out of two. So there’s one number more than operators.</>, math: r`13 \text{ numbers and } 12 \text{ operators}` },
          { do: <>The largest peak: all numbers first.</>, math: r`13` },
          { do: <>The smallest: use each as soon as possible, as in <code>1 2 + 3 + 4 +</code> and so on. An operator needs two.</>, math: r`2` },
        ]}
        check={<>Test with <code>1 2 + 3 +</code>: 5 symbols, 2 of them operators. <M>{r`(5 - 1)/2 = 2`}</M>, and <M>{r`(25 - 1)/2 = 12`}</M>. So the same calculation can need much or little memory.</>}
      />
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
      <Solve
        idea={<>Don’t trace 100 numbers. Ask what happens to <strong>one item</strong> in its life: it’s pushed once (1 move). Later it’s either popped (1 move) or still on the pile at the end (counted by <code>len(s)</code>). Either way it counts 2.</>}
        steps={[
          { do: <>All 100 items count 2 each.</>, math: r`100 \cdot 2 = 200` },
        ]}
        check={<>The order of the numbers doesn’t matter at all. This also shows why a <code>while</code> inside a <code>for</code> can be quick: there are never more than <M>{r`2n`}</M> moves in all, even if one item causes dozens of them.</>}
      />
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
      <Solve
        idea={<>Before 7 can leave, 1 to 7 must be inside. When it’s gone, 1 to 6 lie there with 6 on top. Those six must leave as 6, 5, 4, 3, 2, 1. The numbers 8, 9 and 10 can slip in <strong>anywhere</strong>.</>}
        choices={[
          <>When 7 comes out first, 1 to 6 are all still inside, in this order from the bottom. So 5 lies above 3 and has to come out before it.</>,
          <>After 1 has come out, 8, 9 and 10 may still be pushed and popped. Then one of them is the last, not 1.</>,
          <>When 7 comes out, 3, 4, 5 and 6 lie above the 2. So 7, 6, 5, 4 and 3 all leave before it, and the 2 is sixth at the earliest.</>,
          <>After 7 has gone, 8 may be pushed and popped at once, while 6 is still inside. So 8 can come out before 6.</>,
        ]}
        right="A, C"
        check={<>One order that breaks B and D and agrees with A and C: 7, 8, 6, 5, 4, 3, 2, 1, 9, 10.</>}
      />
    ),
  },
];
