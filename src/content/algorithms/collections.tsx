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
      <>
        <p><code>v</code> is 0 to 9. A slice stops <em>before</em> its end, so <code>v[2:7]</code> has <M>{r`7 - 2 = 5`}</M> items.{" "}
          <code>v[-2]</code> is the second from the end. <code>v[::3]</code> takes every third: 0, 3, 6, 9.</p>
        <p><strong>Check:</strong> the length of <code>v[i:j]</code> is always <M>{r`j - i`}</M> when both are inside the list.</p>
      </>
    ),
  },
  {
    id: "l-a2", band: 1, many: true,
    statement: <>Starting from <code>a = [1, 2]</code>, which lines leave <code>a</code> equal to <code>[1, 2, 3, 4]</code>?</>,
    options: opts(<code>a.extend([3, 4])</code>, <code>a.append([3, 4])</code>, <code>a += [3, 4]</code>, <code>a.insert(2, [3, 4])</code>),
    verify: "A, C",
    solution: (
      <>
        <p><code>extend</code> and <code>+=</code> add the items one by one. <code>append</code> and <code>insert</code> add exactly one thing,
          so they put the whole list inside: <code>[1, 2, [3, 4]]</code>.</p>
        <p><strong>Check:</strong> the length goes up by 2 with the first pair and by 1 with the second.</p>
      </>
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
      <>
        <p>In both: {"{3, 4}"}. In either: {"{1, 2, 3, 4, 5}"}. In A only: {"{1, 2}"}. In exactly one: {"{1, 2, 5}"}.</p>
        <p><strong>Check:</strong> &ldquo;either&rdquo; minus &ldquo;both&rdquo; is &ldquo;exactly one&rdquo;: <M>{r`5 - 2 = 3`}</M>.</p>
      </>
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
      <>
        <p><code>get</code> returns its second argument when the key is missing. <code>&quot;b&quot;</code> is missing, so 5 + 1. <code>&quot;c&quot;</code>{" "}
          is missing, so 1 + 10.</p>
        <p><strong>Check:</strong> <code>get</code> only looks. It never adds <code>&quot;c&quot;</code>, so there are two keys, not three.</p>
      </>
    ),
  },
  {
    id: "l-a5", band: 1,
    statement: <>What are the four numbers printed?</>,
    code: `print(-7 // 2, -7 % 2, 7 // 2, int(-7 / 2))`,
    answer: r`-4,\ \ 1,\ \ 3,\ \ -3`, verify: "-4, 1, 3, -3",
    solution: (
      <>
        <p><code>//</code> rounds <em>down</em>, toward minus infinity, so <M>{r`-3.5`}</M> becomes <M>{r`-4`}</M>. <code>int</code> cuts toward
          zero, giving <M>{r`-3`}</M>. The remainder makes <M>{r`-7 = 2 \times (-4) + 1`}</M> true.</p>
        <p><strong>Check:</strong> with a positive divisor, <code>%</code> in Python is never negative.</p>
      </>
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
      <>
        <p><code>if i % 3</code> is true when there <em>is</em> a remainder, so <code>continue</code> skips everything except multiples of 3. The
          first positive multiple of 3 that&rsquo;s also a multiple of 5 is 15, and there the loop breaks before adding.</p>
        <p><strong>Check:</strong> <M>{r`0 + 3 + 6 + 9 + 12 = 30`}</M>. After a <code>break</code>, <code>i</code> keeps the value it broke on.</p>
      </>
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
      <>
        <p>The loop keeps a position, not a list of what&rsquo;s left. It removes the first 1, everything slides left, and the position moves on,
          so the second 1 is never looked at. The same happens with the 3s. What&rsquo;s left is <code>[1, 2, 3]</code>.</p>
        <p><strong>Check:</strong> one of each pair survives. Build a new list instead: <code>[x for x in v if x % 2 == 0]</code>.</p>
      </>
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
      <>
        <p>The loops visit every pair with <M>{r`i \le j`}</M>. The sum is even when both are even or both are odd.</p>
        <p>Even values are 0, 2, 4: <M>{r`3 + 2 + 1 = 6`}</M> pairs. Odd values are 1, 3: <M>{r`2 + 1 = 3`}</M> pairs.</p>
        <p><strong>Check:</strong> there are 15 pairs in all, and the other 6 mix one even with one odd: <M>{r`3 \times 2 = 6`}</M>.</p>
      </>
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
      <>
        <p><code>enumerate</code> gives positions and letters together. <code>setdefault</code> returns the list for that letter, creating an empty
          one the first time. So <code>a</code> is at 1, 3, 5 and <code>n</code> at 2, 4.</p>
        <p><strong>Check:</strong> all positions together add to <M>{r`0 + 1 + \cdots + 5 = 15`}</M>, and <M>{r`0 + 9 + 6 = 15`}</M>.</p>
      </>
    ),
  },
  {
    id: "l-b5", band: 2, many: true,
    statement: <>Which statements are true for a list <code>v</code>?</>,
    options: opts(<><code>v.sort()</code> returns <code>None</code></>, <><code>sorted(v)</code> leaves <code>v</code> as it was</>, <><code>v[1:3]</code> includes <code>v[3]</code></>, <><code>{"{}"}</code> makes an empty set</>),
    verify: "A, B",
    solution: (
      <>
        <p>Methods that change a list in place return <code>None</code>, so <code>v = v.sort()</code> throws your list away. <code>sorted</code> builds a new
          one. A slice stops before its end. And <code>{"{}"}</code> is an empty <em>dictionary</em>: write <code>set()</code> for a set.</p>
        <p><strong>Check:</strong> <code>type({"{}"})</code> says <code>dict</code>.</p>
      </>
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
      <>
        <p>Round 1: <code>{"{3,4}, {1,2,4}"}</code>. Round 2: <code>{"{1,2,4}, {1,2,3}"}</code>. Round 3: <code>{"{1,2,3}, {3,4}"}</code>, the starting pair.
          The state repeats every 3 rounds, and 300 is a multiple of 3.</p>
        <p><strong>Check:</strong> why it returns: the pair goes a, b, then b, a^b, then a^b, a, because <code>b ^ (a ^ b)</code> is <code>a</code>.</p>
      </>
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
      <>
        <p>The answer is the largest <M>s</M> with <M>{r`2^s \le n`}</M>. <M>{r`2^9 = 512 \le 1000 < 1024`}</M>, and{" "}
          <M>{r`2^{19} = 524\,288 \le 10^6 < 2^{20}`}</M>.</p>
        <p><strong>Check:</strong> squaring 1000 roughly doubles the count. That&rsquo;s a logarithm.</p>
      </>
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
      <>
        <p>Pass 1 gives 1, 2, 3, 4, 5, 6. Pass 2 gives 1, 3, 6, 10, 15, 21. Pass 3 gives 1, 4, 10, 20, 35, 56.</p>
        <MathBlock>{r`v[i] = \binom{i + 3}{3}, \qquad v[5] = \binom83 = 56.`}</MathBlock>
        <p><strong>Check:</strong> each entry is the one to its left plus the one above, which is how the choose numbers are built.</p>
      </>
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
      <>
        <p>Each round starts with <code>i</code> set to 0, 1, 2, 3 or 4, then adds 10. The total is <M>{r`(0 + 1 + 2 + 3 + 4) + 50 = 60`}</M>, and the
          last <code>i</code> is 14.</p>
        <p><strong>Check:</strong> in a <code>while i &lt; 5</code> loop the same change would end it after one round. That&rsquo;s the difference
          between the two.</p>
      </>
    ),
  },
];
