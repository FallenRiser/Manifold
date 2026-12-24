import { opts } from "@/components/opts";
import type { Problem } from "@/components/Practice";

// Practice set for programming-and-algorithms (page 1). scripts/math_check.py runs the code in every
// `code` field and compares what it prints.

export const NAMES_PROBLEMS: Problem[] = [
  {
    id: "a-a1", band: 1,
    statement: <>What are the two numbers printed?</>,
    code: `a = [1, 2, 3]
b = a
b[0] = 9
print(a[0], len(b))`,
    answer: "9,\\ \\ 3", verify: "9, 3",
    solution: (
      <>
        <p><code>b = a</code> makes no copy. There is one list with two names, so changing it through <code>b</code> shows up
          through <code>a</code>. Replacing an item doesn&rsquo;t change the length.</p>
        <p><strong>Check:</strong> draw it. One box, two arrows.</p>
      </>
    ),
  },
  {
    id: "a-a2", band: 1, many: true,
    statement: <>Which of these can be changed in place after they&rsquo;re made?</>,
    options: opts("a list", "a tuple", "a dictionary", "a string"),
    verify: "A, C",
    solution: (
      <>
        <p>Lists and dictionaries let you replace, add and remove. Tuples and strings don&rsquo;t: <code>t[0] = 1</code> and{" "}
          <code>s[0] = &quot;x&quot;</code> both raise a <code>TypeError</code>.</p>
        <p><strong>Check:</strong> only these two (and sets) can surprise you through a second name.</p>
      </>
    ),
  },
  {
    id: "a-a3", band: 1,
    statement: <>What are the four numbers printed?</>,
    code: `x = 5
y = x
y += 1
s = "ab"
t = s
t += "c"
print(x, y, len(s), len(t))`,
    answer: "5,\\ \\ 6,\\ \\ 2,\\ \\ 3", verify: "5, 6, 2, 3",
    solution: (
      <>
        <p>Numbers and strings can&rsquo;t change, so <code>+=</code> has to build a new object and point the name at it. The other
          name stays where it was.</p>
        <p><strong>Check:</strong> compare with the first problem. The assignment looked the same. What differed was the kind of
          object.</p>
      </>
    ),
  },
  {
    id: "a-a4", band: 1,
    statement: <>What does this print?</>,
    code: `a = [1, 2]
b = [1, 2]
c = a
print(a == b, a is b, a is c)`,
    options: opts(<code>True True True</code>, <code>True False True</code>, <code>False False True</code>, <code>True False False</code>),
    verify: "B",
    solution: (
      <>
        <p><code>==</code> asks whether they hold the same values. <code>is</code> asks whether they&rsquo;re the same object. Two
          separate lists with equal contents are equal but not the same.</p>
        <p><strong>Check:</strong> append to <code>a</code>. It would show up in <code>c</code> and not in <code>b</code>.</p>
      </>
    ),
  },
  {
    id: "a-a5", band: 1,
    statement: <>What are the two numbers printed?</>,
    code: `def f(v):
    v.append(1)
    v = []
    v.append(2)

w = [0]
f(w)
print(len(w), sum(w))`,
    answer: "2,\\ \\ 1", verify: "2, 1",
    solution: (
      <>
        <p>At first <code>v</code> points to the caller&rsquo;s list, so the 1 goes in. Then <code>v = []</code> moves{" "}
          <code>v</code> to a new list, and the 2 goes there. When the function ends, that new list is gone.</p>
        <p><strong>Check:</strong> <code>w</code> is <code>[0, 1]</code>.</p>
      </>
    ),
  },
  {
    id: "a-b1", band: 2,
    statement: <>What are the four numbers printed?</>,
    code: `def add(v, box=[]):
    box.append(v)
    return len(box)

print(add(1), add(2), add(3, []), add(4))`,
    answer: "1,\\ \\ 2,\\ \\ 1,\\ \\ 3", verify: "1, 2, 1, 3",
    solution: (
      <>
        <p>The default list is made once, when <code>def</code> runs, and every call without a second argument shares it. The third
          call brings its own list, so it returns 1 and leaves the shared one alone. The fourth finds the shared list holding 1 and
          2.</p>
        <p><strong>Check:</strong> three of the four calls use the shared list, and it ends with three items.</p>
      </>
    ),
  },
  {
    id: "a-b2", band: 2,
    statement: <>What are the three numbers printed?</>,
    code: `a = [[1], [2]]
b = a[:]
b[0].append(5)
b.append([9])
print(len(a), len(b), len(a[0]))`,
    answer: "2,\\ \\ 3,\\ \\ 2", verify: "2, 3, 2",
    solution: (
      <>
        <p><code>a[:]</code> copies the outer list only. The two outer lists are separate, so the <code>[9]</code> goes to{" "}
          <code>b</code> alone. But both outer lists point to the <em>same</em> inner lists, so the 5 shows up in both.</p>
        <p><strong>Check:</strong> this is a <em>shallow</em> copy. <code>copy.deepcopy(a)</code> would copy the inner ones too.</p>
      </>
    ),
  },
  {
    id: "a-b3", band: 2,
    statement: <>What are the two numbers printed?</>,
    code: `g = [[0] * 3] * 3
h = [[0] * 3 for _ in range(3)]
g[1][2] = 4
h[1][2] = 4
print(sum(map(sum, g)), sum(map(sum, h)))`,
    answer: "12,\\ \\ 4", verify: "12, 4",
    solution: (
      <>
        <p><code>* 3</code> on a list of lists repeats the arrow, not the row. <code>g</code> has one row, seen three times, so the 4
          appears three times. The comprehension runs <code>[0] * 3</code> afresh each time, so <code>h</code> has three rows.</p>
        <p><strong>Check:</strong> <code>[0] * 3</code> itself is safe, because the thing repeated is a number.</p>
      </>
    ),
  },
  {
    id: "a-b4", band: 2, many: true,
    statement: <>After <code>a = [1, 2, 3]</code>, which lines give a <code>b</code> that won&rsquo;t change when you append to{" "}
      <code>a</code>?</>,
    options: opts(<code>b = a[:]</code>, <code>b = list(a)</code>, <code>b = a</code>, <code>b = a.copy()</code>),
    verify: "A, B, D",
    solution: (
      <>
        <p>A slice, <code>list(...)</code> and <code>.copy()</code> each build a new list. A plain <code>=</code> never does.</p>
        <p><strong>Check:</strong> <code>b is a</code> is <code>True</code> only for C.</p>
      </>
    ),
  },
  {
    id: "a-b5", band: 2,
    statement: <>What are the three numbers printed?</>,
    code: `def g(n, items):
    n += 1
    items += [n]

n, items = 1, []
g(n, items)
g(n, items)
print(n, len(items), sum(items))`,
    answer: "1,\\ \\ 2,\\ \\ 4", verify: "1, 2, 4",
    solution: (
      <>
        <p>The same <code>+=</code> does two different things. On a number it makes a new one, so the caller&rsquo;s <code>n</code>{" "}
          stays 1. On a list it extends the list in place, so the caller sees it. Each call adds a 2.</p>
        <p><strong>Check:</strong> write <code>items = items + [n]</code> instead, and the caller&rsquo;s list would stay empty.</p>
      </>
    ),
  },
  {
    id: "a-c1", band: 3,
    statement: <>What are the two numbers printed?</>,
    code: `rows, copies, row = [], [], []
for i in range(4):
    row.append(i)
    rows.append(row)
    copies.append(row[:])
print(sum(len(r) for r in rows), sum(len(r) for r in copies))`,
    hints: [<span key="1">Don&rsquo;t write out the lists. How many different lists does <code>rows</code> hold?</span>, <span key="2">One list, four times, seen at its final length. The copies froze at the length they had when they were made.</span>],
    answer: "16,\\ \\ 10", verify: "16, 10",
    technique: "count objects, not entries: four arrows to one list all see its final state",
    solution: (
      <>
        <p><code>rows</code> holds four arrows to one list, which ends with 4 items: <code>4 × 4 = 16</code>. The copies were taken
          at lengths 1, 2, 3 and 4, which add to 10.</p>
        <p><strong>Check:</strong> this is the usual bug in code that collects paths while searching. The fix is the slice.</p>
      </>
    ),
  },
  {
    id: "a-c2", band: 3,
    statement: <>A tuple can&rsquo;t be changed. What number does this print?</>,
    code: `t = ([1], 2)
t[0].append(3)
try:
    t[0] += [4]
except TypeError:
    pass
print(len(t[0]))`,
    hints: [<span key="1">The tuple can&rsquo;t change <em>which</em> objects it holds. Can the objects change?</span>, <span key="2"><code>t[0] += [4]</code> is two steps: extend the list, then put it back into the tuple. Which step fails?</span>],
    answer: "3", verify: "3",
    technique: "split a combined operation into its steps and ask which ones already happened",
    solution: (
      <>
        <p>The append is fine: the tuple still holds the same list. The <code>+=</code> first extends the list in place, which works,
          and then tries to assign <code>t[0]</code>, which raises. The error is caught, but the 4 is already in.</p>
        <p><strong>Check:</strong> the list ends as <code>[1, 3, 4]</code>.</p>
      </>
    ),
  },
  {
    id: "a-c3", band: 3,
    statement: <>What are the four numbers printed?</>,
    code: `def swap_names(a, b):
    a, b = b, a

def swap_items(v, i, j):
    v[i], v[j] = v[j], v[i]

x, y = 1, 2
v = [1, 2]
swap_names(x, y)
swap_items(v, 0, 1)
print(x, y, v[0], v[1])`,
    hints: [<span key="1">Which of the two functions reaches anything that belongs to the caller?</span>, <span key="2">Assigning to a bare name moves that name. Assigning to <code>v[i]</code> changes the object.</span>],
    answer: "1,\\ \\ 2,\\ \\ 2,\\ \\ 1", verify: "1, 2, 2, 1",
    technique: "name = … moves an arrow; name[i] = … changes the box",
    solution: (
      <>
        <p>The first function swaps its own two names and returns. The second writes into the list, which the caller also has.</p>
        <p><strong>Check:</strong> that&rsquo;s why sorting functions can work on a list in place, while a function that should change
          a number has to return it.</p>
      </>
    ),
  },
  {
    id: "a-c4", band: 3,
    statement: <>What are the three numbers printed? (<code>f.__defaults__[0]</code> is the default dictionary itself.)</>,
    code: `def f(k, memo={0: 1}):
    if k not in memo:
        memo[k] = k * f(k - 1)
    return memo[k]

print(f(4), f(3), len(f.__defaults__[0]))`,
    hints: [<span key="1">The shared default is doing a job here. What does it remember after <code>f(4)</code>?</span>, <span key="2">Every inner call uses the same dictionary, so they all leave an entry behind.</span>],
    answer: "24,\\ \\ 6,\\ \\ 5", verify: "24, 6, 5",
    technique: "a mutable default is one object shared by every call, inner calls included",
    solution: (
      <>
        <p><code>f(4)</code> calls <code>f(3)</code>, <code>f(2)</code>, <code>f(1)</code> and finds 0 already there. It leaves entries
          for 1, 2, 3 and 4 beside the 0: five in all. <code>f(3)</code> is then a lookup.</p>
        <p><strong>Check:</strong> the same behaviour that was a bug in the shared list is a cache here. It&rsquo;s a trap only when
          you didn&rsquo;t mean it.</p>
      </>
    ),
  },
];
