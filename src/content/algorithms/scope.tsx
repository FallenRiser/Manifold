import { RowTable } from "@/components/dbDraw";
import { MathBlock, M } from "@/components/Math";
import { Solve } from "@/components/Solve";
import { opts } from "@/components/opts";
import { Snippet } from "@/components/Snippet";
import type { Problem } from "@/components/Practice";

// Practice set for programming-and-algorithms/scope-and-closures. scripts/math_check.py runs the code
// in every `code` field and compares what it prints.

const r = String.raw;

export const SCOPE_PROBLEMS: Problem[] = [
  {
    id: "s-a1", band: 1,
    statement: <>What are the two numbers printed?</>,
    code: `x = 10

def f():
    x = 3
    return x * 2

y = f()
print(x, y)`,
    answer: "10,\\ \\ 6", verify: "10, 6",
    solution: (
      <Solve
        idea={<>If a function assigns to a name, that name is <strong>local</strong>: it belongs to this call and is gone afterwards. The name outside, even if it’s spelt the same, isn’t touched.</>}
        steps={[
          { do: <>In <code>f</code> there’s a new, local x with the value 3. That’s the one it uses.</>, math: r`3 \cdot 2 = 6` },
          { do: <>The x outside was never touched, so it’s still 10.</>, math: r`10 \quad 6` },
        ]}
        check={<>Delete the line <code>x = 3</code>. Then <code>f</code> has no x of its own, finds the outside one, and y is 20.</>}
      />
    ),
  },
  {
    id: "s-a2", band: 1,
    statement: <>What are the two numbers printed?</>,
    code: `def f():
    return x + 1

x = 1
a = f()
x = 5
b = f()
print(a, b)`,
    answer: "2,\\ \\ 6", verify: "2, 6",
    solution: (
      <Solve
        idea={<>When is a name looked up? When the line <strong>runs</strong>, not when the function is written. So each call sees the value that x has at that moment.</>}
        steps={[
          { do: <>At the first call, x is 1. The function looks it up only now.</>, math: r`1 + 1 = 2` },
          { do: <>Before the second call, x has become 5. So that’s what the function finds now.</>, math: r`5 + 1 = 6` },
        ]}
        check={<>When <code>f</code> was defined, <code>x</code> didn’t even exist. That’s fine, as long as it does by the time you call.</>}
      />
    ),
  },
  {
    id: "s-a3", band: 1, many: true,
    statement: <>With <code>x = 1</code> at the top of the file, which of these functions raise an error when called?</>,
    options: opts(
      <Snippet>{"def f():\n    print(x)\n    x = 2"}</Snippet>,
      <Snippet>{"def f():\n    print(x)"}</Snippet>,
      <Snippet>{"def f():\n    global x\n    x += 1"}</Snippet>,
      <Snippet>{"def f():\n    x += 1"}</Snippet>,
    ),
    verify: "A, D",
    solution: (
      <Solve
        idea={<>Python decides once for the <strong>whole</strong> function whether a name is local: it is, if it’s assigned to anywhere in it. If you read a local name before it has a value, that’s an <code>UnboundLocalError</code>.</>}
        choices={[
          <><code>x = 2</code> makes x local for the whole function. So <code>print(x)</code> finds it without a value.</>,
          <>The function only reads <code>x</code> and never assigns to it. So Python finds the <code>x</code> outside and prints it. No error.</>,
          <><code>global x</code> says that the <code>x</code> from the top of the file is meant. So the function reads the 1 and writes a 2 back. No error.</>,
          <><code>x += 1</code> reads and writes. So x is local, and it has no value yet.</>,
        ]}
        right="A, D"
        check={<>In A the assignment comes <strong>after</strong> the print, and still changes what the print means. That’s the surprising part: a later line breaks an earlier one.</>}
      />
    ),
  },
  {
    id: "s-a4", band: 1,
    statement: <>What number is printed?</>,
    code: `count = 0

def hit():
    global count
    count += 2

def miss():
    count = 100

hit()
miss()
hit()
print(count)`,
    answer: "4", verify: "4",
    solution: (
      <Solve
        idea={<><code>global count</code> says: don’t make a local name, use the one outside. Without this line an assignment makes a local name that’s gone after the call.</>}
        steps={[
          { do: <>Only <code>hit</code> works on the outside <code>count</code>. <code>miss</code> makes a local one that’s gone afterwards.</>, why: <><RowTable cols="call count" rows="hit() 2 | miss() 2 | hit() 4" /><MathBlock tight>{r`4`}</MathBlock></> },
        ]}
        check={<>The 100 in <code>miss</code> lives only for a moment and is never seen by anybody. If <code>miss</code> had <code>global</code> as well, you’d get 102.</>}
      />
    ),
  },
  {
    id: "s-a5", band: 1,
    statement: <>What are the three numbers printed?</>,
    code: `def times(k):
    def go(v):
        return k * v
    return go

double = times(2)
triple = times(3)
print(double(5), triple(5), double(triple(1)))`,
    answer: "10,\\ \\ 15,\\ \\ 6", verify: "10, 15, 6",
    solution: (
      <Solve
        idea={<>A function made inside another one <strong>remembers</strong> the names of the call in which it was made. That’s a <strong>closure</strong>. Each call of <code>times</code> has its own k, so <code>double</code> keeps 2 and <code>triple</code> keeps 3.</>}
        steps={[
          { do: <><code>double</code> has kept k = 2, and <code>triple</code> has kept k = 3. Each multiplies the 5 by its own k.</>, math: r`2 \cdot 5 = 10, \qquad 3 \cdot 5 = 15` },
          { do: <>The last from the inside: triple(1) is 3.</>, math: r`2 \cdot 3 = 6` },
        ]}
        check={<><code>times</code> has long finished when <code>double(5)</code> runs, and k is still there. So you can see a closure as a function with a little bag of values.</>}
      />
    ),
  },
  {
    id: "s-b1", band: 2,
    statement: <>What are the two numbers printed?</>,
    code: `def box():
    held = []
    def put(x):
        held.append(x)
        return len(held)
    return put

f = box()
g = f
h = box()
f(1)
g(2)
print(f(3), h(4))`,
    answer: "3,\\ \\ 1", verify: "3, 1",
    solution: (
      <Solve
        idea={<>Each call of <code>box()</code> makes a new list <code>held</code> and a new function <code>put</code> that remembers it. A plain <code>g = f</code> calls nothing: it’s only a second name for the same function.</>}
        steps={[
          { do: <>Two calls of <code>box()</code>: so two lists. f and g share the first.</> },
          { do: <>f(1), g(2) and f(3) go into the first list. h(4) goes into the second.</>, math: r`3 \quad 1` },
        ]}
        check={<>Count the calls of <code>box()</code>: two calls, two lists. Not three, although there are three names.</>}
      />
    ),
  },
  {
    id: "s-b2", band: 2,
    statement: <>What are the two numbers printed?</>,
    code: `fs = [lambda x: x * i for i in range(4)]
print(fs[0](2), fs[3](2))`,
    answer: "6,\\ \\ 6", verify: "6, 6",
    solution: (
      <Solve
        idea={<>The four functions don’t store the <strong>value</strong> of i. They remember the name and look when they’re <strong>called</strong>. By then the loop is over, and i has its last value, 3.</>}
        steps={[
          { do: <>Every one of the four computes x · 3.</>, math: r`2 \cdot 3 = 6`, why: <><MathBlock tight>{r`6 \quad 6`}</MathBlock></> },
        ]}
        check={<>All functions in the list give the same answer: that’s the sign of this bug. The next problem shows the usual repair.</>}
      />
    ),
  },
  {
    id: "s-b3", band: 2,
    statement: <>One change from the last problem. What are the two numbers printed now?</>,
    code: `fs = [lambda x, i=i: x * i for i in range(4)]
print(fs[0](2), fs[3](2))`,
    answer: "0,\\ \\ 6", verify: "0, 6",
    solution: (
      <Solve
        idea={<>A <strong>default</strong> is worked out when the function is <strong>made</strong>. So <code>i=i</code> takes the value of i at that moment and keeps it as the function’s own.</>}
        steps={[
          { do: <>The first function was made with i = 0, the last with i = 3.</>, math: r`2 \cdot 0 = 0, \qquad 2 \cdot 3 = 6`, why: <><MathBlock tight>{r`0 \quad 6`}</MathBlock></> },
        ]}
        check={<>It’s the rule from the first page, “defaults are made once, at <code>def</code>”. There it was a trap with lists, here it’s the repair.</>}
      />
    ),
  },
  {
    id: "s-b4", band: 2,
    statement: <>What are the two numbers printed?</>,
    code: `def account(total):
    def add(k):
        nonlocal total
        total += k
    def show():
        return total
    return add, show

add1, show1 = account(10)
add2, show2 = account(0)
add1(5)
add2(1)
add1(5)
print(show1(), show2())`,
    answer: "20,\\ \\ 1", verify: "20, 1",
    solution: (
      <Solve
        idea={<><code>add</code> and <code>show</code> are made in <strong>one</strong> call of <code>account</code>, so they share its <code>total</code>. <code>nonlocal</code> allows <code>add</code> to change it. A second call of <code>account</code> has a total of its own.</>}
        steps={[
          { do: <>First account, starting at 10: +5 and +5.</>, math: r`10 + 5 + 5 = 20` },
          { do: <>Second account, starting at 0: +1.</>, math: r`0 + 1 = 1` },
        ]}
        check={<>So two functions can share something that nobody else can reach. That’s nearly an object: <code>total</code> is its data, <code>add</code> and <code>show</code> are its methods.</>}
      />
    ),
  },
  {
    id: "s-b5", band: 2, many: true,
    statement: <>Which statements about a function defined inside another are true?</>,
    options: opts(
      "It can use the outer function's names after the outer function has returned.",
      "Each call of the outer function gives the inner one a fresh set of those names.",
      <>It needs <code>nonlocal</code> to append to an outer list.</>,
      "It can read an outer name without declaring anything.",
    ),
    verify: "A, B, D",
    solution: (
      <Solve
        idea={<>An inner function may <strong>read</strong> the names of the outer one at any time, also after it has finished. Only if it wants to give a name a <strong>new value</strong>, it needs <code>nonlocal</code>. Changing a list in place isn’t that.</>}
        choices={[
          <>The inner function keeps the names it needs, even after the outer function has finished. That’s called a closure.</>,
          <>Every call of the outer function starts with its own fresh names. So two counters made by two calls count separately.</>,
          <>Appending changes the list, not the name. No <code>nonlocal</code> needed.</>,
          <>For reading, Python searches outwards by itself: first inside, then in the outer function. Only if you want to <strong>assign</strong> to the outer name do you need <code>nonlocal</code>.</>,
        ]}
        right="A, B, D"
        check={<>You need <code>nonlocal</code> for <code>total += k</code> with numbers, and not for <code>held.append(x)</code>. Look back: s-b1 appends without it, s-b4 adds to a number and has it.</>}
      />
    ),
  },
  {
    id: "s-c1", band: 3,
    statement: <>What are the two numbers printed?</>,
    code: `def then(f, g):
    return lambda x: g(f(x))

inc = lambda x: x + 1
dbl = lambda x: x * 2

h = inc
for _ in range(5):
    h = then(h, dbl)
print(h(1), h(0))`,
    hints: [<span key="1">Say in words what <code>h</code> does after one round of the loop. After two?</span>, <span key="2">Add one, then double five times. Why isn&rsquo;t this the late-lookup bug? What does each call to <code>then</code> hold on to?</span>],
    answer: "64,\\ \\ 32", verify: "64, 32",
    technique: "describe the function each round builds; a call per round means a fresh pair of names",
    solution: (
      <Solve
        idea={<><code>then(f, g)</code> makes the function “first f, then g”. The loop puts five doublings behind <code>inc</code>. Each round <strong>calls</strong> <code>then</code>, so each lambda has its own f and g and doesn’t get confused with the others.</>}
        steps={[
          { do: <>So h adds 1 and then doubles five times.</>, math: r`h(x) = (x + 1) \cdot 2^5 = 32(x + 1)` },
          { do: <>Put in 1 and then 0. Add 1, and double five times.</>, math: r`64 \quad 32` },
        ]}
        check={<>The two answers differ by 32, just what one more in x makes. And writing <code>h = lambda x: dbl(h(x))</code> in the loop would be a disaster: h would call itself for ever.</>}
      />
    ),
  },
  {
    id: "s-c2", band: 3,
    statement: <>What number is printed?</>,
    code: `adders = []
for n in range(3):
    def add(x):
        return x + n
    adders.append(add)
n = 10
print(sum(f(1) for f in adders))`,
    hints: [<span key="1">Three functions. How many different <code>n</code>s are there?</span>, <span key="2">Just one, at the top level, and something happens to it after the loop.</span>],
    answer: "33", verify: "33",
    technique: "functions hold on to names, not values: ask what the name points to at call time",
    solution: (
      <Solve
        idea={<>All three functions read the <strong>same</strong> n, and they read it when they’re called. Before that, <code>n = 10</code> has been set. So forget the loop and look at n at the moment of the call.</>}
        steps={[
          { do: <>All three functions look up the same <code>n</code>, and by the time they’re called it’s 10. So each gives <M>{r`1 + 10`}</M>.</>, math: r`11 + 11 + 11 = 33` },
        ]}
        check={<>Without the line <code>n = 10</code>, n would be 2 after the loop, and the answer <M>{r`3 \cdot 3 = 9`}</M>. The answer you’d expect at first, <M>{r`1 + 2 + 3 = 6`}</M>, never comes up.</>}
      />
    ),
  },
  {
    id: "s-c3", band: 3,
    statement: <>What are the two numbers printed?</>,
    code: `calls = 0

def ways(n):
    global calls
    calls += 1
    return 1 if n < 2 else ways(n - 1) + ways(n - 2)

def remember(f):
    seen = {}
    def g(n):
        if n not in seen:
            seen[n] = f(n)
        return seen[n]
    return g

ways = remember(ways)
result = ways(10)
print(result, calls)`,
    hints: [<span key="1">Inside the original function, which function does the name <code>ways</code> find when it calls itself?</span>, <span key="2">It finds the wrapped one. So how many times can the original run for each value of <code>n</code>?</span>],
    answer: "89,\\ \\ 11", verify: "89, 11",
    technique: "a recursive call goes through the name, so replacing the name changes every inner call",
    solution: (
      <Solve
        idea={<><code>remember</code> wraps a function in a memory. After <code>ways = remember(ways)</code> the name <code>ways</code> means the wrapped one. So also the <strong>inner</strong> calls go through the memory, because they look up the name <code>ways</code> when they run.</>}
        steps={[
          { do: <>The value: 1, 1, 2, 3, 5, 8, 13, 21, 34, 55, 89.</>, math: r`89` },
          { do: <>The original runs only once for each number from 0 to 10.</>, math: r`11` },
        ]}
        check={<>Without the wrapper the same result takes 177 calls. In Python this wrapper is ready to use: <code>@functools.cache</code> above the function.</>}
      />
    ),
  },
  {
    id: "s-c4", band: 3,
    statement: <>What number is printed?</>,
    code: `def counter():
    n = 0
    def step():
        nonlocal n
        n += 1
        return n
    return step

a = counter()
b = a
c = counter()
print(a() - b() * c() + a())`,
    hints: [<span key="1">Multiplication binds tighter. Does that change which function is <em>called</em> first?</span>, <span key="2">No. The four calls happen left to right. Write down the four values, then do the arithmetic.</span>],
    answer: "2", verify: "2",
    technique: "calls run left to right; precedence only decides how the results combine",
    solution: (
      <Solve
        idea={<><code>b = a</code> is a second name for <strong>one</strong> counter. c is a counter of its own. Python works out the parts of a sum from <strong>left to right</strong>, also when the multiplication is done first.</>}
        steps={[
          { do: <><code>a</code> and <code>b</code> share one counter, and <code>c</code> has its own. Go through the calls in order.</>, why: <><RowTable cols="call counter gives" rows="a() first 1 | b() first 2 | c() second 1 | a() first 3" /><MathBlock tight>{r`1 - 2 \cdot 1 + 3 = 2`}</MathBlock></> },
        ]}
        check={<>If the multiplication made its calls first, you’d get <M>{r`2 - 1 \cdot 1 + 3 = 4`}</M>. “Stronger” decides which numbers belong together, not which call runs first.</>}
      />
    ),
  },
];
