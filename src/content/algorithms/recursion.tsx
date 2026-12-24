import { M, MathBlock } from "@/components/Math";
import { opts } from "@/components/opts";
import type { Problem } from "@/components/Practice";

// Practice set for programming-and-algorithms/reading-recursion. scripts/math_check.py runs the code
// in every `code` field, and counts the calls with a profiler.
const r = String.raw;

export const RECURSION_PROBLEMS: Problem[] = [
  {
    id: "r-a1", band: 1,
    statement: <>What number is printed?</>,
    code: `def f(n):
    if n == 0:
        return 0
    return n % 10 + f(n // 10)

print(f(2027))`,
    answer: r`11`, verify: "11",
    solution: (
      <>
        <p>Each call takes off the last digit and adds it to the answer for the rest. It&rsquo;s the sum of the digits: <M>{r`7 + 2 + 0 + 2 = 11`}</M>.</p>
        <p><strong>Check:</strong> say what one call does in words before you trace anything.</p>
      </>
    ),
  },
  {
    id: "r-a2", band: 1,
    statement: <>What number is printed? How many times is <code>f</code> called in all, counting the first call?</>,
    code: `def f(n):
    if n == 0:
        return 1
    return 2 * f(n - 1)

print(f(6))`,
    answer: r`64,\ \ 7`, verify: "64, 7",
    solution: (
      <>
        <p>Six doublings of 1 make <M>{r`2^6 = 64`}</M>. The calls are for 6, 5, 4, 3, 2, 1 and 0: seven.</p>
        <p><strong>Check:</strong> the base case is a call too. Forgetting it is the usual off-by-one.</p>
      </>
    ),
  },
  {
    id: "r-a3", band: 1,
    statement: <>What does this print?</>,
    code: `def p(n):
    if n > 0:
        print(n, end=" ")
        p(n - 1)
        print(n, end=" ")

p(3)`,
    options: opts(<code>3 2 1</code>, <code>3 2 1 1 2 3</code>, <code>3 3 2 2 1 1</code>, <code>1 2 3 3 2 1</code>),
    verify: "B",
    solution: (
      <>
        <p>The first print happens on the way down, the second on the way back up. Going down gives 3 2 1. Coming back finishes the innermost call
          first: 1 2 3.</p>
        <p><strong>Check:</strong> the 3 that starts the output also ends it, because the first call is the last to finish.</p>
      </>
    ),
  },
  {
    id: "r-a4", band: 1,
    statement: <>What number is printed? How many calls of <code>g</code> are made?</>,
    code: `def g(a, b):
    if b == 0:
        return a
    return g(b, a % b)

print(g(48, 18))`,
    answer: r`6,\ \ 4`, verify: "6, 4",
    solution: (
      <>
        <p>The calls are (48, 18), (18, 12), (12, 6) and (6, 0). The last returns 6.</p>
        <p><strong>Check:</strong> this is Euclid&rsquo;s method for the greatest common divisor, and 6 is the largest number dividing both 48 and 18.</p>
      </>
    ),
  },
  {
    id: "r-a5", band: 1,
    statement: <>What number is printed? How many calls of <code>pw</code> are made?</>,
    code: `def pw(b, e):
    if e == 0:
        return 1
    h = pw(b, e // 2)
    return h * h * (b if e % 2 else 1)

print(pw(3, 5))`,
    answer: r`243,\ \ 4`, verify: "243, 4",
    solution: (
      <>
        <p>The exponent goes 5, 2, 1, 0: four calls. Coming back: 1, then <M>{r`1 \cdot 1 \cdot 3 = 3`}</M>, then <M>{r`3 \cdot 3 = 9`}</M>, then{" "}
          <M>{r`9 \cdot 9 \cdot 3 = 243 = 3^5`}</M>.</p>
        <p><strong>Check:</strong> saving the half in <code>h</code> matters. Calling <code>pw(b, e // 2)</code> twice would undo the whole gain.</p>
      </>
    ),
  },
  {
    id: "r-b1", band: 2,
    statement: <>What number is printed? How many calls of <code>f</code> are made?</>,
    code: `def f(n):
    if n <= 1:
        return 1
    return f(n - 1) + f(n - 2)

print(f(5))`,
    answer: r`8,\ \ 15`, verify: "8, 15",
    solution: (
      <>
        <p>Don&rsquo;t draw the tree. Fill in a table from the bottom, with calls following their own rule: one for itself, plus both branches.</p>
        <MathBlock>{r`\begin{array}{c|cccccc} n & 0 & 1 & 2 & 3 & 4 & 5 \\ \hline \text{value} & 1 & 1 & 2 & 3 & 5 & 8 \\ \text{calls} & 1 & 1 & 3 & 5 & 9 & 15 \end{array}`}</MathBlock>
        <p><strong>Check:</strong> the value counts the leaves, 8, and a tree where every branch splits in two has one fewer inner node, 7.</p>
      </>
    ),
  },
  {
    id: "r-b2", band: 2,
    statement: <>What number is printed? How many calls of <code>m</code> are made?</>,
    code: `def m(a, b):
    if a == 0:
        return 0
    if a % 2:
        return b + m(a - 1, b)
    return m(a // 2, 2 * b)

print(m(13, 7))`,
    answer: r`91,\ \ 7`, verify: "91, 7",
    solution: (
      <>
        <p>Every branch keeps <M>{r`a \times b`}</M> true: an odd <M>a</M> puts one <M>b</M> aside, an even one halves <M>a</M> and doubles <M>b</M>. So
          the answer is <M>{r`13 \times 7 = 91`}</M>.</p>
        <p>The first argument goes 13, 12, 6, 3, 2, 1, 0: seven calls.</p>
        <p><strong>Check:</strong> the parts put aside are 7, 28 and 56, and they add to 91.</p>
      </>
    ),
  },
  {
    id: "r-b3", band: 2,
    statement: <>What are the three numbers printed?</>,
    code: `out = []

def go(i, cur):
    if i == 3:
        out.append(cur[:])
        return
    go(i + 1, cur)
    cur.append(i)
    go(i + 1, cur)
    cur.pop()

go(0, [])
print(len(out), sum(len(s) for s in out), len(out[1]))`,
    answer: r`8,\ \ 12,\ \ 1`, verify: "8, 12, 1",
    solution: (
      <>
        <p>At each <code>i</code> it first leaves <code>i</code> out, then puts it in. That visits every subset of {"{0, 1, 2}"}: 8 of them. Each element is in
          half, so the sizes add to <M>{r`3 \times 4 = 12`}</M>.</p>
        <p>The first result leaves everything out. The second differs only in the last choice: <code>[2]</code>, of length 1.</p>
        <p><strong>Check:</strong> without the slice in <code>cur[:]</code>, all eight entries would be the same list, empty by the end.</p>
      </>
    ),
  },
  {
    id: "r-b4", band: 2,
    statement: <>What number is printed? How many calls of <code>h</code> are made?</>,
    code: `def h(n):
    if n == 0:
        return 0
    return h(n - 1) + 1 + h(n - 1)

print(h(5))`,
    answer: r`31,\ \ 63`, verify: "31, 63",
    solution: (
      <>
        <p>Values: <M>{r`h(n) = 2h(n-1) + 1`}</M>, so 0, 1, 3, 7, 15, 31. Calls follow the same rule but start from 1: 1, 3, 7, 15, 31, 63.</p>
        <p><strong>Check:</strong> <M>{r`2^5 - 1`}</M> and <M>{r`2^6 - 1`}</M>. Writing <code>2 * h(n - 1) + 1</code> gives the same value in 6 calls.</p>
      </>
    ),
  },
  {
    id: "r-b5", band: 2, many: true,
    statement: <>Take <code>f(n) = f(n - 1) + f(n - 2)</code>, with <code>f(0) = f(1) = 1</code>. Which statements are true?</>,
    options: opts(
      <>The number of calls grows exponentially with <M>n</M>.</>,
      <>The most calls on the stack at once grows in proportion to <M>n</M>.</>,
      <>There are only <M>{r`n + 1`}</M> different arguments, so remembering answers makes it fast.</>,
      <>At some moment the calls for <code>f(n - 1)</code> and <code>f(n - 2)</code>, made by the same line, are both on the stack.</>,
    ),
    verify: "A, B, C",
    solution: (
      <>
        <p>The stack is one path from the top of the tree to where you are now, so it&rsquo;s at most <M>n</M> deep. The tree itself has exponentially many
          nodes.</p>
        <p><strong>D is false.</strong> <code>f(n - 1)</code> has to finish completely before <code>f(n - 2)</code> starts.</p>
        <p><strong>Check:</strong> time counts all the nodes, memory counts the longest path. They can be very different.</p>
      </>
    ),
  },
  {
    id: "r-c1", band: 3,
    statement: <>What are the two numbers printed?</>,
    code: `def m(n):
    if n > 100:
        return n - 10
    return m(m(n + 11))

print(m(99), m(50))`,
    hints: [<span key="1">Try <code>m(100)</code>, then <code>m(99)</code>. What does each one turn into?</span>, <span key="2"><code>m(99) = m(m(110)) = m(100)</code>. So near the top, each value equals the one above it.</span>],
    answer: r`91,\ \ 91`, verify: "91, 91",
    technique: "start at the boundary and work backwards until a pattern locks in",
    solution: (
      <>
        <p><code>m(101) = 91</code>. Then <code>m(100) = m(m(111)) = m(101) = 91</code>, and <code>m(99) = m(m(110)) = m(100) = 91</code>. The same step
          works all the way down to 90.</p>
        <p>Below 90, <code>n + 11</code> is still at most 100. So the inner call is already known to give 91, and <code>m(91)</code> is 91.</p>
        <p><strong>Check:</strong> the function returns 91 for <em>every</em> <M>n</M> up to 101. Tracing <code>m(50)</code> by hand would take over a hundred
          calls.</p>
      </>
    ),
  },
  {
    id: "r-c2", band: 3,
    statement: <>What number is printed?</>,
    code: `def size(v):
    return sum(size(x) if isinstance(x, list) else 1 for x in v)

v = []
for _ in range(5):
    v = [v, v, 1]
print(size(v))`,
    hints: [<span key="1">Don&rsquo;t expand the list. How does the size after one round depend on the size before it?</span>, <span key="2">Two copies of the old one, plus a 1.</span>],
    answer: r`31`, verify: "31",
    technique: "turn the code into a recurrence and forget the data",
    solution: (
      <>
        <p>Let <M>{r`s_k`}</M> be the size after <M>k</M> rounds. Then <M>{r`s_0 = 0`}</M> and <M>{r`s_k = 2s_{k-1} + 1`}</M>: 0, 1, 3, 7, 15, 31.</p>
        <p><strong>Check:</strong> both <code>v</code>s in a round are the same object, but <code>size</code> walks into it twice, so it counts twice.</p>
      </>
    ),
  },
  {
    id: "r-c3", band: 3,
    statement: <>What are the two numbers printed? (<code>&gt;&gt; 1</code> is integer division by 2.)</>,
    code: `def z(n):
    if n == 0:
        return 0
    return n % 2 + z(n >> 1)

print(z(2 ** 10 - 1), z(1000))`,
    hints: [<span key="1">What does <code>n % 2</code> tell you about <M>n</M> written in binary?</span>, <span key="2">Write 1000 as a sum of powers of 2: 512 + 256 + …</span>],
    answer: r`10,\ \ 6`, verify: "10, 6",
    technique: "name what the function computes: here, the number of 1s in binary",
    solution: (
      <>
        <p>It adds up the binary digits. <M>{r`2^{10} - 1`}</M> is ten 1s in a row. And <M>{r`1000 = 512 + 256 + 128 + 64 + 32 + 8`}</M>, six powers.</p>
        <p><strong>Check:</strong> it&rsquo;s problem 1 again, in base 2 instead of base 10.</p>
      </>
    ),
  },
  {
    id: "r-c4", band: 3,
    statement: <>What number is printed?</>,
    code: `def a(n):
    return 1 if n == 0 else a(n - 1) + b(n - 1)

def b(n):
    return 1 if n == 0 else a(n - 1)

print(a(8))`,
    hints: [<span key="1">Two functions, but <code>b</code> is hardly there. Can you write <code>a</code> using only <code>a</code>?</span>, <span key="2"><code>b(n - 1)</code> is <code>a(n - 2)</code>, once <M>n</M> is at least 2.</span>],
    answer: r`55`, verify: "55",
    technique: "substitute one function into the other to get a single recurrence",
    solution: (
      <>
        <p>For <M>{r`n \ge 2`}</M>, <M>{r`a(n) = a(n-1) + a(n-2)`}</M>, with <M>{r`a(0) = 1`}</M> and <M>{r`a(1) = 1 + 1 = 2`}</M>:</p>
        <MathBlock>{r`1,\ 2,\ 3,\ 5,\ 8,\ 13,\ 21,\ 34,\ 55.`}</MathBlock>
        <p><strong>Check:</strong> these count the bit strings of length <M>n</M> with no two 1s side by side: <code>a</code> is &ldquo;anything may come
          next&rdquo;, <code>b</code> is &ldquo;just placed a 1&rdquo;.</p>
      </>
    ),
  },
];
