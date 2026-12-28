import { RowTable } from "@/components/dbDraw";
import { Solve } from "@/components/Solve";
import { M, MathBlock } from "@/components/Math";
import { opts } from "@/components/opts";
import type { Problem } from "@/components/Practice";

// Practice set for programming-and-algorithms/lists-sets-and-dictionaries. scripts/math_check.py runs
// the code in every `code` field and compares what it prints.
const r = String.raw;

export const COLLECTION_PROBLEMS: Problem[] = [
  {
    id: "l-a1", band: 1,
    statement: <>What are the three numbers printed?</>,
    code: `v = list(range(10))
print(len(v[2:7]), v[-2], sum(v[::3]))`,
    answer: r`5,\ \ 8,\ \ 18`, verify: "5, 8, 18",
    solution: (
      <Solve
        idea={<>Positions count from 0. A slice <code>v[i:j]</code> begins at <code>i</code> and stops <strong>before</strong> <code>j</code>. A negative position counts from the end. A third number is the step. Here v is 0, 1, 2, …, 9, so each value equals its position.</>}
        steps={[
          { do: <><code>v[2:7]</code> is 2, 3, 4, 5, 6.</>, math: r`7 - 2 = 5` },
          { do: <><code>v[-2]</code> is the second from the end.</>, math: r`8` },
          { do: <><code>v[::3]</code> takes every third: 0, 3, 6, 9.</>, math: r`0 + 3 + 6 + 9 = 18` },
        ]}
        check={<>The length of <code>v[i:j]</code> is always <M>{r`j - i`}</M>, when both are inside the list. That’s the reason for “stops before”: you needn’t add 1.</>}
      />
    ),
  },
  {
    id: "l-a2", band: 1, many: true,
    statement: <>Starting from <code>a = [1, 2]</code>, which lines leave <code>a</code> equal to <code>[1, 2, 3, 4]</code>?</>,
    options: opts(<code>a.extend([3, 4])</code>, <code>a.append([3, 4])</code>, <code>a += [3, 4]</code>, <code>a.insert(2, [3, 4])</code>),
    verify: "A, C",
    solution: (
      <Solve
        idea={<>Is something added <strong>item by item</strong>, or as <strong>one thing</strong>? <code>extend</code> and <code>+=</code> go through the list and add each item. <code>append</code> and <code>insert</code> add exactly one thing, whatever it is.</>}
        choices={[
          <><code>extend</code> takes the items out of the second list and adds them one by one. First 3, then 4, so <code>a</code> becomes <code>[1, 2, 3, 4]</code>.</>,
          <><code>append</code> adds exactly one item, and here that item is a whole list. So you get <code>[1, 2, [3, 4]]</code>, a list with three items.</>,
          <>For a list, <code>+=</code> does the same as <code>extend</code>: it adds the items of the other list at the end, one by one.</>,
          <>Puts one thing, the list, at place 2. Again <code>[1, 2, [3, 4]]</code>.</>,
        ]}
        right="A, C"
        check={<>Look at the length: it goes from 2 to 4 with A and C, and only to 3 with B and D.</>}
      />
    ),
  },
  {
    id: "l-a3", band: 1,
    statement: <>What are the four numbers printed?</>,
    code: `A = {1, 2, 3, 4}
B = {3, 4, 5}
print(len(A & B), len(A | B), len(A - B), len(A ^ B))`,
    answer: r`2,\ \ 5,\ \ 2,\ \ 3`, verify: "2, 5, 2, 3",
    solution: (
      <Solve
        idea={<>Four signs for sets. <code>{"&"}</code> keeps what’s in <strong>both</strong>, <code>|</code> what’s in <strong>at least one</strong>, <code>-</code> what’s in the first and not in the second, <code>^</code> what’s in <strong>exactly one</strong>.</>}
        steps={[
          { do: <>Work out each of the four sets, and count what’s in it.</>, why: <><RowTable cols="sign result number" rows="& 3,_4 2 | or 1,_2,_3,_4,_5 5 | - 1,_2 2 | ^ 1,_2,_5 3" /></> },
        ]}
        check={<>“At least one” minus “both” is “exactly one”: <M>{r`5 - 2 = 3`}</M>. And repeats never occur in a set, so 3 and 4 count once in the union.</>}
      />
    ),
  },
  {
    id: "l-a4", band: 1,
    statement: <>What are the three numbers printed?</>,
    code: `d = {"a": 1}
d["b"] = d.get("b", 5) + 1
d["a"] += d.get("c", 10)
print(d["a"], d["b"], len(d))`,
    answer: r`11,\ \ 6,\ \ 2`, verify: "11, 6, 2",
    solution: (
      <Solve
        idea={<><code>d.get(key, x)</code> looks the key up. If it’s missing, it gives <code>x</code> instead, without storing anything. So follow the dictionary line by line.</>}
        steps={[
          { do: <>Line by line.</>, why: <><RowTable cols="line d" rows="start a:1 | second a:1,_b:6 | third a:11,_b:6" />In the second line “b” is missing, so <M>{r`5 + 1 = 6`}</M>. In the third “c” is missing, so <M>{r`1 + 10 = 11`}</M>.</> },
          { do: <>So these three numbers are printed.</>, math: r`11 \quad 6 \quad 2` },
        ]}
        check={<><code>get</code> only looks. It never adds “c”, so there are two keys, not three. With <code>{"d[\"c\"]"}</code> the third line would have stopped with a <code>KeyError</code>.</>}
      />
    ),
  },
  {
    id: "l-a5", band: 1,
    statement: <>What are the four numbers printed?</>,
    code: `print(-7 // 2, -7 % 2, 7 // 2, int(-7 / 2))`,
    answer: r`-4,\ \ 1,\ \ 3,\ \ -3`, verify: "-4, 1, 3, -3",
    solution: (
      <Solve
        idea={<><code>//</code> rounds <strong>down</strong>, towards minus infinity. <code>int</code> cuts the fraction off, towards zero. For positive numbers that’s the same, for negative ones it isn’t. The remainder is whatever is missing: number = divisor · quotient + remainder.</>}
        steps={[
          { do: <><code>-7 // 2</code>: −3.5 rounded down.</>, math: r`-4` },
          { do: <><code>-7 % 2</code>: what’s missing from <M>{r`2 \cdot (-4) = -8`}</M> to −7?</>, math: r`1` },
          { do: <><code>7 // 2</code>: 3.5 rounded down.</>, math: r`3` },
          { do: <><code>int(-7 / 2)</code>: −3.5 with the fraction cut off.</>, math: r`-3` },
        ]}
        check={<><M>{r`2 \cdot (-4) + 1 = -7`}</M>. It fits. With a positive divisor, <code>%</code> in Python is never negative, and that makes it useful for clocks and calendars.</>}
      />
    ),
  },
  {
    id: "l-b1", band: 2,
    statement: <>What are the two numbers printed?</>,
    code: `n = 0
for i in range(20):
    if i % 3:
        continue
    if i and i % 5 == 0:
        break
    n += i
print(i, n)`,
    answer: r`15,\ \ 30`, verify: "15, 30",
    solution: (
      <Solve
        idea={<><code>if i % 3:</code> is true when there <strong>is</strong> a remainder. So <code>continue</code> skips everything that isn’t a multiple of 3. The second <code>if</code> stops the loop at the first positive multiple of 5 among those. Notice where <code>n += i</code> stands: after both.</>}
        steps={[
          { do: <>Which i get past the first <code>if</code>? 0, 3, 6, 9, 12, 15, …</>, why: <><RowTable cols="i break n" rows="0 no,_i_is_0 0 | 3 no 3 | 6 no 9 | 9 no 18 | 12 no 30 | 15 yes 30" /><MathBlock tight>{r`15 \quad 30`}</MathBlock></> },
        ]}
        check={<><M>{r`0 + 3 + 6 + 9 + 12 = 30`}</M>. The 15 isn’t added, because <code>break</code> comes first. After a <code>break</code>, <code>i</code> keeps the value it stopped at.</>}
      />
    ),
  },
  {
    id: "l-b2", band: 2,
    statement: <>The loop tries to delete the odd numbers. What are the two numbers printed?</>,
    code: `v = [1, 1, 2, 3, 3]
for x in v:
    if x % 2:
        v.remove(x)
print(len(v), sum(v))`,
    answer: r`3,\ \ 6`, verify: "3, 6",
    solution: (
      <Solve
        idea={<>The loop doesn’t hold a copy. It only remembers a <strong>position</strong> in the list. If you remove an item, everything behind it slides one place to the left, and the next position skips one. Follow list and position.</>}
        steps={[
          { do: <>Step by step.</>, why: <><RowTable cols="position item list" rows="0 1 1,_2,_3,_3 | 1 2 1,_2,_3,_3 | 2 3 1,_2,_3 | 3 none 1,_2,_3" />At position 2 stands the first of the two 3s. It’s removed, the other slides into its place, and position 3 is past the end.<MathBlock tight>{r`3 \quad 6`}</MathBlock></> },
        ]}
        check={<>One of each pair survives, because it’s never looked at. So never change a list while you loop over it. Build a new one: <code>[x for x in v if x % 2 == 0]</code>.</>}
      />
    ),
  },
  {
    id: "l-b3", band: 2,
    statement: <>What number is printed?</>,
    code: `c = 0
for i in range(5):
    for j in range(i, 5):
        if (i + j) % 2 == 0:
            c += 1
print(c)`,
    answer: r`9`, verify: "9",
    solution: (
      <Solve
        idea={<>The inner loop starts at <code>i</code>, so the two loops visit every pair with <M>{r`i \le j`}</M> exactly once. A sum is even if both numbers are even or both are odd. So count these pairs, without tracing all 15 rounds.</>}
        steps={[
          { do: <>Even numbers 0, 2, 4: pairs with <M>{r`i \le j`}</M>.</>, math: r`3 + 2 + 1 = 6` },
          { do: <>For the odd numbers 1 and 3, count the pairs in the same way: 1 goes with 1 and 3, and 3 only with itself.</>, math: r`2 + 1 = 3` },
          { do: <>Add the pairs of even numbers and the pairs of odd ones.</>, math: r`6 + 3 = 9` },
        ]}
        check={<>In all there are <M>{r`5 + 4 + 3 + 2 + 1 = 15`}</M> pairs. The other 6 mix one even with one odd: <M>{r`3 \cdot 2 = 6`}</M>. And <M>{r`9 + 6 = 15`}</M>.</>}
      />
    ),
  },
  {
    id: "l-b4", band: 2,
    statement: <>What are the three numbers printed?</>,
    code: `where = {}
for i, ch in enumerate("banana"):
    where.setdefault(ch, []).append(i)
print(len(where), sum(where["a"]), where["n"][-1])`,
    answer: r`3,\ \ 9,\ \ 4`, verify: "3, 9, 4",
    solution: (
      <Solve
        idea={<><code>enumerate</code> gives position and letter together. <code>setdefault(ch, [])</code> gives back the list for this letter, and makes an empty one the first time. So <code>where</code> collects, for each letter, the positions at which it stands.</>}
        steps={[
          { do: <>Write the letters below their positions. Counting starts at 0.</>, why: <><RowTable cols="position 0 1 2 3 4 5" rows="letter b a n a n a" /></> },
          { do: <>For each letter, collect all the positions where it stands.</>, why: <><RowTable cols="letter positions" rows="b 0 | a 1,_3,_5 | n 2,_4" /></> },
          { do: <>Three keys, the sum for a, and the last entry for n.</>, math: r`3, \qquad 1 + 3 + 5 = 9, \qquad 4` },
        ]}
        check={<>All positions together must add up to <M>{r`0 + 1 + \cdots + 5 = 15`}</M>: <M>{r`0 + 9 + 6 = 15`}</M>. So none was lost.</>}
      />
    ),
  },
  {
    id: "l-b5", band: 2, many: true,
    statement: <>Which statements are true for a list <code>v</code>?</>,
    options: opts(<><code>v.sort()</code> returns <code>None</code></>, <><code>sorted(v)</code> leaves <code>v</code> as it was</>, <><code>v[1:3]</code> includes <code>v[3]</code></>, <><code>{"{}"}</code> makes an empty set</>),
    verify: "A, B",
    solution: (
      <Solve
        idea={<>Methods that change a list <strong>in place</strong> give back <code>None</code>. Functions that build something <strong>new</strong> give it back and leave the old one alone. Keep the two apart.</>}
        choices={[
          <><code>v.sort()</code> changes the list itself and gives back nothing, so <code>None</code>. That’s why <code>v = v.sort()</code> loses your list.</>,
          <><code>sorted(v)</code> builds a new list and hands it back. <code>v</code> itself isn’t touched. The method that changes <code>v</code> is <code>v.sort()</code>.</>,
          <>A slice stops <strong>before</strong> its end. So <code>v[1:3]</code> holds <code>v[1]</code> and <code>v[2]</code>, and <code>v[3]</code> isn’t in it.</>,
          <>Empty curly brackets make an empty <strong>dictionary</strong>. For an empty set you have to write <code>set()</code>.</>,
        ]}
        right="A, B"
        check={<>The classic mistake from A: <code>v = v.sort()</code> throws your list away and leaves <code>None</code> in <code>v</code>. Write <code>v.sort()</code> alone, or <code>v = sorted(v)</code>.</>}
      />
    ),
  },
  {
    id: "l-c1", band: 3,
    statement: <>What are the two numbers printed? (<code>^</code> keeps what&rsquo;s in exactly one of the two sets.)</>,
    code: `a, b = {1, 2, 3}, {3, 4}
for _ in range(300):
    a, b = b, a ^ b
print(sum(a), sum(b))`,
    hints: [<span key="1">Nobody expects 300 rounds. Do three and look at what you have.</span>, <span key="2">If the state comes back to where it started, only the remainder of 300 matters.</span>],
    answer: r`6,\ \ 7`, verify: "6, 7",
    technique: "find the period: once the whole state repeats, everything after is a rerun",
    solution: (
      <Solve
        idea={<>300 rounds are too many to trace. So trace a few and look for a <strong>cycle</strong>: as soon as the pair (a, b) is the same as at the start, everything repeats. Then divide.</>}
        steps={[
          { do: <>The rounds. The right side is worked out with the old values.</>, why: <><RowTable cols="round a b" rows="0 1,2,3 3,4 | 1 3,4 1,2,4 | 2 1,2,4 1,2,3 | 3 1,2,3 3,4" /></> },
          { do: <>After 3 rounds it’s the start again, and 300 is a multiple of 3. So at the end a is 1, 2, 3 and b is 3, 4.</>, math: r`1 + 2 + 3 = 6, \qquad 3 + 4 = 7` },
        ]}
        check={<>Why does it return? The pair goes a, b, then b, a^b, then a^b, a. In the last step <code>b ^ (a ^ b)</code> is <code>a</code> again, because what’s in both cancels out.</>}
      />
    ),
  },
  {
    id: "l-c2", band: 3,
    statement: <>What are the two numbers printed?</>,
    code: `def steps(n):
    s = 0
    while n > 1:
        n //= 2
        s += 1
    return s

print(steps(1000), steps(10 ** 6))`,
    hints: [<span key="1">You don&rsquo;t need the values of <code>n</code> along the way.</span>, <span key="2">How many times can you halve before reaching 1? Which powers of 2 sit just below 1000 and a million?</span>],
    answer: r`9,\ \ 19`, verify: "9, 19",
    technique: "halving until 1 counts the largest power of 2 that fits",
    solution: (
      <Solve
        idea={<>Each round halves <code>n</code> and rounds down, until 1 is left. So the count is: how often can you halve? That’s the largest <M>{r`s`}</M> with <M>{r`2^s \le n`}</M>.</>}
        steps={[
          { do: <>For 1,000: find the two powers of 2 around it. The smaller exponent is the number of halvings.</>, math: r`2^9 = 512 \le 1000 < 1024 = 2^{10} \quad\Rightarrow\quad 9` },
          { do: <>For a million, do the same.</>, math: r`2^{19} = 524288 \le 10^6 < 1048576 = 2^{20} \quad\Rightarrow\quad 19` },
        ]}
        check={<>Trace the first: 1000, 500, 250, 125, 62, 31, 15, 7, 3, 1. Nine arrows. A million is 1,000 squared, and the count only about doubles. That’s what a logarithm does.</>}
      />
    ),
  },
  {
    id: "l-c3", band: 3,
    statement: <>What are the two numbers printed?</>,
    code: `v = [1] * 6
for _ in range(3):
    for i in range(1, 6):
        v[i] += v[i - 1]
print(v[5], v[1])`,
    hints: [<span key="1">One pass turns the list into its running totals. Do the first pass and look for a pattern you know.</span>, <span key="2">After one pass: 1, 2, 3, 4, 5, 6. After two: 1, 3, 6, 10, … These are choose numbers.</span>],
    answer: r`56,\ \ 4`, verify: "56, 4",
    technique: "running totals of running totals are the diagonals of Pascal's triangle",
    solution: (
      <Solve
        idea={<>Each pass turns the list into its <strong>running sums</strong>, in place: every entry becomes itself plus the (already new) entry on its left. Three passes over six entries can be done by hand.</>}
        steps={[
          { do: <>Each pass replaces every number by the sum of all numbers up to it.</>, why: <><RowTable cols="after v[0] v[1] v[2] v[3] v[4] v[5]" rows="start 1 1 1 1 1 1 | 1 1 2 3 4 5 6 | 2 1 3 6 10 15 21 | 3 1 4 10 20 35 56" /><MathBlock tight>{r`56 \quad 4`}</MathBlock></> },
        ]}
        check={<>Test one: in pass 3, <M>{r`v[5] = 21 + 35 = 56`}</M>. These are the numbers of Pascal’s triangle: <M>{r`\binom83 = 56`}</M> and <M>{r`\binom43 = 4`}</M>. Each entry is the one to its left plus the one above.</>}
      />
    ),
  },
  {
    id: "l-c4", band: 3,
    statement: <>What are the two numbers printed?</>,
    code: `total = 0
for i in range(5):
    i += 10
    total += i
print(total, i)`,
    hints: [<span key="1">Does changing <code>i</code> inside the loop skip any rounds?</span>, <span key="2"><code>range(5)</code> hands out the next value itself. It never looks at what you did to <code>i</code>.</span>],
    answer: r`60,\ \ 14`, verify: "60, 14",
    technique: "a for loop assigns its variable afresh each round, so your change lasts one round",
    solution: (
      <Solve
        idea={<>In a <code>for</code> loop over a <code>range</code>, the next value comes <strong>from the range</strong>, not from the old <code>i</code>. So changing <code>i</code> inside has no effect on the following rounds, only on the rest of this one.</>}
        steps={[
          { do: <>Round by round, write down i and the total.</>, why: <><RowTable cols="start changed total" rows="0 10 10 | 1 11 21 | 2 12 33 | 3 13 46 | 4 14 60" /><MathBlock tight>{r`60 \quad 14`}</MathBlock></> },
        ]}
        check={<>In one line: <M>{r`(0 + 1 + 2 + 3 + 4) + 5 \cdot 10 = 60`}</M>. With <code>{"while i < 5"}</code> it would be different: after the first round <code>i</code> would be 10, and the loop would end.</>}
      />
    ),
  },
];
