import { opts } from "@/components/opts";
import { Snippet } from "@/components/Snippet";
import type { Problem } from "@/components/Practice";

// Practice set for programming-and-algorithms/scope-and-closures. scripts/math_check.py runs the code
// in every `code` field and compares what it prints.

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
      <>
        <p>Assigning to <code>x</code> inside <code>f</code> makes a new name that belongs to that call. The outside <code>x</code> is untouched.</p>
        <p><strong>Check:</strong> delete the line <code>x = 3</code>. Then <code>f</code> finds the outside one, and <code>y</code> is 20.</p>
      </>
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
      <>
        <p>A name is looked up when the line <em>runs</em>, not when the function is written. The first call sees 1 and the second sees 5.</p>
        <p><strong>Check:</strong> <code>x</code> didn&rsquo;t even exist when <code>f</code> was defined. That&rsquo;s fine, as long as it does by the
          time you call.</p>
      </>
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
      <>
        <p>If a function assigns to a name <em>anywhere</em>, that name is local for the whole function. In A and D the local <code>x</code> is read
          before it has a value: <code>UnboundLocalError</code>.</p>
        <p>B only reads, so it finds the outside <code>x</code>. C says which <code>x</code> it means.</p>
        <p><strong>Check:</strong> in A the assignment comes <em>after</em> the print, and still changes what the print means.</p>
      </>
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
      <>
        <p><code>hit</code> changes the outside name twice. <code>miss</code> sets a local name that disappears when it returns.</p>
        <p><strong>Check:</strong> only the function with <code>global</code> can move the outside arrow.</p>
      </>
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
      <>
        <p>Each call to <code>times</code> has its own <code>k</code>, and the function it returns keeps hold of it.</p>
        <p><strong>Check:</strong> <code>double(triple(1))</code> is <code>2 × 3</code>.</p>
      </>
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
      <>
        <p><code>g = f</code> is a second name for one function, so they share one <code>held</code>. <code>h</code> came from another call to{" "}
          <code>box</code>, with a list of its own.</p>
        <p><strong>Check:</strong> count the calls to <code>box()</code>. Two calls, two lists.</p>
      </>
    ),
  },
  {
    id: "s-b2", band: 2,
    statement: <>What are the two numbers printed?</>,
    code: `fs = [lambda x: x * i for i in range(4)]
print(fs[0](2), fs[3](2))`,
    answer: "6,\\ \\ 6", verify: "6, 6",
    solution: (
      <>
        <p>All four functions look up the same <code>i</code>, and they look when they&rsquo;re called. By then the loop is over and <code>i</code> is 3.</p>
        <p><strong>Check:</strong> every function in the list gives the same answer, which is the sign of this bug.</p>
      </>
    ),
  },
  {
    id: "s-b3", band: 2,
    statement: <>One change from the last problem. What are the two numbers printed now?</>,
    code: `fs = [lambda x, i=i: x * i for i in range(4)]
print(fs[0](2), fs[3](2))`,
    answer: "0,\\ \\ 6", verify: "0, 6",
    solution: (
      <>
        <p>A default is worked out when the function is <em>made</em>. So each one stores the value <code>i</code> had at that moment: 0, 1, 2 and 3.</p>
        <p><strong>Check:</strong> this is the default-argument rule from the first page, doing something useful.</p>
      </>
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
      <>
        <p>The two functions made in one call share one <code>total</code>. What <code>add1</code> changes, <code>show1</code> sees. The second account
          is separate.</p>
        <p><strong>Check:</strong> <code>10 + 5 + 5</code> and <code>0 + 1</code>.</p>
      </>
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
      <>
        <p><strong>C is false.</strong> Appending changes a box, and <code>nonlocal</code> is only for moving an arrow. You need it for{" "}
          <code>total += k</code> with numbers, and not for <code>held.append(x)</code>.</p>
        <p><strong>Check:</strong> problem 6 appends with no declaration. Problem 9 adds to a number and has one.</p>
      </>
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
      <>
        <p>After the loop, <code>h</code> adds one and then doubles five times: <code>(x + 1) × 32</code>.</p>
        <p>Each round <em>calls</em> <code>then</code>, so each lambda has its own <code>f</code> and <code>g</code>. Writing{" "}
          <code>h = lambda x: dbl(h(x))</code> in the loop instead would make <code>h</code> call itself forever.</p>
        <p><strong>Check:</strong> the two answers differ by 32, the effect of raising <code>x</code> by one.</p>
      </>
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
      <>
        <p>All three read the same <code>n</code> when they&rsquo;re called, and by then it&rsquo;s 10. So <code>3 × 11 = 33</code>.</p>
        <p><strong>Check:</strong> without the line <code>n = 10</code> the answer would be <code>3 × 3 = 9</code>. The &ldquo;natural&rdquo; answer, 1 + 2 + 3 = 6,
          never happens.</p>
      </>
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
      <>
        <p>After <code>ways = remember(ways)</code>, even the inner calls go through the memory. The original runs once for each of 0 to 10, which is 11
          times. The value is the usual sequence 1, 1, 2, 3, 5, …, 89.</p>
        <p><strong>Check:</strong> without the wrapper the same result takes 177 calls. The next page shows why.</p>
      </>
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
      <>
        <p><code>a</code> and <code>b</code> are one counter. The calls give 1, then 2, then 1 from <code>c</code>&rsquo;s own counter, then 3. So{" "}
          <code>1 − 2 × 1 + 3 = 2</code>.</p>
        <p><strong>Check:</strong> if the multiplication made its calls first, <code>b()</code> would give 1 and the first <code>a()</code> 2, and you&rsquo;d
          get <code>2 − 1 × 1 + 3 = 4</code>. Python doesn&rsquo;t work that way.</p>
      </>
    ),
  },
];
