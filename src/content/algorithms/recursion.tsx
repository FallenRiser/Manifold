import { RowTable } from "@/components/dbDraw";
import { Solve } from "@/components/Solve";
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
      <Solve
        idea={<>Say in words what <strong>one</strong> call does: it takes the last digit, <code>n % 10</code>, and adds what the function gives for the rest, <code>n // 10</code>. So it adds up the digits. At 0 it stops.</>}
        steps={[
          { do: <>Each call takes off the last digit and hands the rest on. At the end, add up the digits.</>, why: <><RowTable cols="n digit rest" rows="2027 7 202 | 202 2 20 | 20 0 2 | 2 2 0" /><MathBlock tight>{r`7 + 2 + 0 + 2 = 11`}</MathBlock></> },
        ]}
        check={<>Once you’ve said in words what a call does, you don’t have to trace anything: the digits of 2027 add up to 11.</>}
      />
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
      <Solve
        idea={<>Each call doubles what the call for <code>n - 1</code> gives. The call for 0 gives 1. So write the values from below. For the number of calls, count <strong>all</strong> of them, also the last one.</>}
        steps={[
          { do: <>From below: 1, 2, 4, 8, 16, 32, 64.</>, math: r`2^6 = 64` },
          { do: <>The calls are for 6, 5, 4, 3, 2, 1 and 0.</>, math: r`7` },
        ]}
        check={<>The base case is a call too. Forgetting it is the usual mistake by one. So <code>f(n)</code> makes <M>{r`n + 1`}</M> calls.</>}
      />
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
      <Solve
        idea={<>The first <code>print</code> happens on the way <strong>down</strong>, before the inner call. The second on the way <strong>back up</strong>, after the inner call has finished completely. So the inner output stands between the two.</>}
        steps={[
          { do: <><code>p(1)</code> prints 1, nothing, 1. <code>p(2)</code> prints 2, then all of <code>p(1)</code>, then 2.</>, math: r`p(1): 1\ 1, \qquad p(2): 2\ 1\ 1\ 2, \qquad p(3): 3\ 2\ 1\ 1\ 2\ 3` },
        ]}
        choices={[
          <>That’s only the first half. Each call prints its number <strong>twice</strong>: once before the inner call and once after it. The second prints are missing here.</>,
          <>On the way down, each call prints before it calls the next one: 3 2 1. On the way back, the calls finish in the opposite order and print again: 1 2 3.</>,
          <>For that both prints would have to come before the inner call.</>,
          <>The first thing that happens is <code>p(3)</code> printing its 3. So the output can’t begin with a 1.</>,
        ]}
        right="B"
        check={<>The 3 that begins the output also ends it, because the first call is the last to finish. Like boxes inside boxes.</>}
      />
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
      <Solve
        idea={<>The function hands over its problem to a smaller one with the same answer: (a, b) becomes (b, a % b). When b is 0, a is the answer. Follow the pairs and count the calls.</>}
        steps={[
          { do: <>Each call goes on with the second number and the remainder, until the remainder is 0.</>, why: <><RowTable cols="call a b remainder" rows="1 48 18 12 | 2 18 12 6 | 3 12 6 0 | 4 6 0 -" /><MathBlock tight>{r`6 \quad 4`}</MathBlock></> },
        ]}
        check={<>That’s Euclid’s method for the greatest common divisor. 6 divides both: <M>{r`48 = 6 \cdot 8`}</M> and <M>{r`18 = 6 \cdot 3`}</M>, and 8 and 3 have nothing in common.</>}
      />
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
      <Solve
        idea={<>To get <M>{r`b^e`}</M>, take <M>{r`b^{e/2}`}</M> and <strong>square</strong> it. If e is odd, one more factor b is needed. So the exponent halves in each call, and there are very few calls.</>}
        steps={[
          { do: <>On the way down, the exponent is halved and rounded down each time.</>, math: r`5 \to 2 \to 1 \to 0 \quad\Rightarrow\quad 4 \text{ calls}` },
          { do: <>Back up: work out the results from below.</>, why: <><RowTable cols="exponent from result" rows="0 - 1 | 1 1·1·3 3 | 2 3·3 9 | 5 9·9·3 243" /><MathBlock tight>{r`243`}</MathBlock></> },
        ]}
        check={<><M>{r`3^5 = 243`}</M>. Saving the half in <code>h</code> matters: if <code>pw(b, e // 2)</code> were called twice, the whole gain would be undone. For <M>{r`3^{1000}`}</M> it’s 11 calls in place of 1,000.</>}
      />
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
      <Solve
        idea={<>Don’t draw the tree. Fill in two <strong>tables</strong> from below. The value is the sum of the two before. The calls follow a rule of their own: one for the call itself, plus the calls of both branches.</>}
        steps={[
          { do: <>Each value is the sum of the two before it. For the calls, add 1 for the call itself.</>, why: <><RowTable cols="n 0 1 2 3 4 5" rows="value 1 1 2 3 5 8 | calls 1 1 3 5 9 15" /></> },
          { do: <>So for n = 5, from the two columns before it:</>, math: r`3 + 5 = 8, \qquad 1 + 5 + 9 = 15` },
        ]}
        check={<>In the tree of calls, the value counts the leaves: 8, because each leaf gives 1. A tree in which every branch splits in two has one inner node fewer: 7. And <M>{r`8 + 7 = 15`}</M>.</>}
      />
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
      <Solve
        idea={<>Look for what stays the <strong>same</strong>. If a is odd, one b is put aside: <M>{r`a \cdot b = b + (a - 1) \cdot b`}</M>. If a is even: <M>{r`a \cdot b = \frac a2 \cdot 2b`}</M>. So every call keeps the product. It’s a multiplication.</>}
        steps={[
          { do: <>The function adds 7 up 13 times, only in a clever way. So it’s a product.</>, math: r`13 \cdot 7 = 91` },
          { do: <>Follow the first argument. If it’s odd, take away 1, and if it’s even, halve it.</>, math: r`13, \ 12, \ 6, \ 3, \ 2, \ 1, \ 0 \quad\Rightarrow\quad 7 \text{ calls}` },
        ]}
        check={<>What was put aside? 7 (at 13), 28 (at 3) and 56 (at 1). <M>{r`7 + 28 + 56 = 91`}</M>. That’s multiplying in binary: <M>{r`13 = 8 + 4 + 1`}</M>.</>}
      />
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
      <Solve
        idea={<>At each number <code>i</code> there are two branches: first <strong>leave it out</strong>, then <strong>put it in</strong>. At the end a copy of the current list is stored. So every subset of 0, 1, 2 comes up once. <code>cur.pop()</code> tidies up behind the second branch.</>}
        steps={[
          { do: <>Each of the three numbers is in or out. So there are this many subsets.</>, math: r`2^3 = 8` },
          { do: <>Each of the 3 numbers is in half of them.</>, math: r`3 \cdot 4 = 12` },
          { do: <>The first result leaves everything out. The second differs only in the last choice: it holds 2.</>, math: r`[2]: \text{ length } 1` },
        ]}
        check={<>The order is: nothing, 2, 1, 1 2, 0, 0 2, 0 1, 0 1 2. The lengths are 0, 1, 1, 2, 1, 2, 2, 3, together 12. And without the slice in <code>cur[:]</code> all eight would be the same list, empty at the end.</>}
      />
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
      <Solve
        idea={<>Two rules, for the value and for the number of calls. The value: twice the one before, plus 1. The calls: this one, plus twice the calls for <code>n - 1</code>. They look the same, but they <strong>start</strong> differently.</>}
        steps={[
          { do: <>Each value is twice the one before plus 1. The calls: two smaller ones and the call itself.</>, why: <><RowTable cols="n 0 1 2 3 4 5" rows="value 0 1 3 7 15 31 | calls 1 3 7 15 31 63" /><MathBlock tight>{r`31 \quad 63`}</MathBlock></> },
        ]}
        check={<>These are <M>{r`2^5 - 1`}</M> and <M>{r`2^6 - 1`}</M>. If you write <code>2 * h(n - 1) + 1</code>, you get the same value with only 6 calls. A small change in the text, an enormous one in the work.</>}
      />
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
      <Solve
        idea={<>Picture the tree of calls. <strong>Time</strong> counts all its nodes. <strong>Memory</strong> counts only the path from the top to where you are now, because finished calls are gone.</>}
        choices={[
          <>Each call starts two more, for <M>{r`n - 1`}</M> and <M>{r`n - 2`}</M>. So the tree about doubles every one or two levels, and that’s exponential growth.</>,
          <>Open at the same time are only the calls on one path from the top. The longest path goes <M>{r`n`}</M>, <M>{r`n - 1`}</M>, <M>{r`n - 2`}</M> and so on, so it has about <M>{r`n`}</M> calls.</>,
          <>Only 0 to n can come up. Each is then worked out only once.</>,
          <><code>f(n - 1)</code> has to finish completely before <code>f(n - 2)</code> starts.</>,
        ]}
        right="A, B, C"
        check={<>For <M>{r`n = 30`}</M> that’s over two million calls, but never more than 30 of them open at once. Time and memory can be very different things.</>}
      />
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
      <Solve
        idea={<>Begin where the answer comes directly: above 100. Then go down one step at a time, and use what you already know. Below that look for a pattern before you trace anything long.</>}
        steps={[
          { do: <><code>m(101)</code> is <M>{r`101 - 10 = 91`}</M>.</> },
          { do: <><code>m(100)</code>: inside is m(111) = 101, and then m(101) = 91.</> },
          { do: <><code>m(99)</code>: inside is m(110) = 100, and then m(100) = 91.</> },
          { do: <>In the same way down to 90: always 91. Below 90, the inner call for <M>{r`n + 11`}</M> (at most 100) is known to give 91, and then m(91) is 91.</>, math: r`91 \quad 91` },
        ]}
        check={<>So it gives 91 for <strong>every</strong> n up to 101. Tracing <code>m(50)</code> by hand would take over a hundred calls. Knowing the pattern takes none.</>}
      />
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
      <Solve
        idea={<><code>size</code> walks through the list and counts everything that isn’t a list, also inside the inner lists. In each round the new list holds the old one <strong>twice</strong>, and a 1. So write a rule for the size.</>}
        steps={[
          { do: <>Call it <M>{r`s_k`}</M> after <M>{r`k`}</M> rounds.</>, math: r`s_0 = 0, \qquad s_k = 2 s_{k-1} + 1`, why: <><MathBlock tight>{r`0, \ 1, \ 3, \ 7, \ 15, \ 31`}</MathBlock></> },
        ]}
        check={<>The two <code>v</code> in a round are the same object, not two copies. But <code>size</code> walks into it twice, so it counts twice. In memory there are only 5 lists, and it looks like 31 things.</>}
      />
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
      <Solve
        idea={<>Compare with r-a1: there <code>% 10</code> and <code>// 10</code> took off decimal digits. Here <code>% 2</code> and <code>{">> 1"}</code> take off <strong>binary</strong> digits. So the function counts the ones in the binary number.</>}
        steps={[
          { do: <><M>{r`2^{10} - 1 = 1023`}</M> is ten ones in a row.</>, math: r`10` },
          { do: <>Write 1000 as a sum of powers of 2.</>, math: r`512 + 256 + 128 + 64 + 32 + 8 = 1000 \quad\Rightarrow\quad 6` },
        ]}
        check={<>In binary 1000 is 1111101000: count the ones, six. Taking the largest power that fits, again and again, is the quickest way by hand.</>}
      />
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
      <Solve
        idea={<>Two functions that call each other. Put one into the other: <code>b(n - 1)</code> is <code>a(n - 2)</code>, except at 0. Then only one rule is left, and you know it.</>}
        steps={[
          { do: <>For <M>{r`n \ge 2`}</M>, put the second rule into the first.</>, math: r`a(n) = a(n - 1) + a(n - 2)` },
          { do: <>The start: <M>{r`a(0) = 1`}</M> and <M>{r`a(1) = a(0) + b(0) = 1 + 1 = 2`}</M>.</>, math: r`1, \ 2, \ 3, \ 5, \ 8, \ 13, \ 21, \ 34, \ 55`, why: <><MathBlock tight>{r`a(8) = 55`}</MathBlock></> },
        ]}
        check={<>What does it count? Strings of zeros and ones of length <M>{r`n`}</M> without two ones side by side. For <M>{r`n = 2`}</M>: 00, 01, 10. Three, as in the list.</>}
      />
    ),
  },
];
