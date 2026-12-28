import { RowTable } from "@/components/dbDraw";
import { MathBlock } from "@/components/Math";
import { Solve } from "@/components/Solve";
import { opts } from "@/components/opts";
import type { Problem } from "@/components/Practice";

// Practice set for programming-and-algorithms (page 1). scripts/math_check.py runs the code in every
// `code` field and compares what it prints.

const r = String.raw;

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
      <Solve
        idea={<>A name is an <strong>arrow</strong> to a thing. <code>b = a</code> makes no copy: now two arrows point at one list. What you change through one name shows up through the other.</>}
        steps={[
          { do: <>After line 2: one list with the two names a and b.</> },
          { do: <><code>b[0] = 9</code> changes this one list.</>, math: r`a[0] = 9, \qquad \text{length } 3` },
        ]}
        check={<>Draw it: one box, two arrows. Replacing an item doesn’t change the length. For a copy you’d write <code>b = a[:]</code>, and then <code>a[0]</code> would still be 1.</>}
      />
    ),
  },
  {
    id: "a-a2", band: 1, many: true,
    statement: <>Which of these can be changed in place after they&rsquo;re made?</>,
    options: opts("a list", "a tuple", "a dictionary", "a string"),
    verify: "A, C",
    solution: (
      <Solve
        idea={<>Some kinds of things can be changed <strong>in place</strong>, others can’t. With the second kind you can only make a new thing and point the name at it.</>}
        choices={[
          <>A list is made to be changed. <code>v[0] = 1</code>, <code>append</code> and <code>remove</code> all work on the list itself, without building a new one.</>,
          <>A tuple is fixed once it’s made. If you try <code>t[0] = 1</code>, Python stops with a <code>TypeError</code>.</>,
          <>You can add keys to a dictionary, change their values and remove them. It stays the same dictionary all the time.</>,
          <>A string is fixed too. <code>{"s[0] = \"x\""}</code> is a <code>TypeError</code>. Methods like <code>upper</code> don’t change the string, they build a new one.</>,
        ]}
        right="A, C"
        check={<>Why does it matter? Only things that can change in place can surprise you through a second name. Sets belong to them as well. Numbers, texts and tuples can never do it.</>}
      />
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
      <Solve
        idea={<>Numbers and texts can’t be changed. So <code>y += 1</code> has to make a <strong>new</strong> number and moves the name <code>y</code> to it. The name <code>x</code> stays where it was. The same with the texts.</>}
        steps={[
          { do: <>x and y: first both point at 5. Then y moves to 6.</> },
          { do: <>s and t: first both at “ab”. Then t moves to “abc”.</>, math: r`5 \quad 6 \quad 2 \quad 3` },
        ]}
        check={<>Compare with a-a1. The assignment looked just the same: <code>b = a</code> there, <code>y = x</code> here. What differs is the <strong>kind</strong> of thing. Lists change, numbers are replaced.</>}
      />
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
      <Solve
        idea={<><code>==</code> asks: do they hold the <strong>same values</strong>? <code>is</code> asks: is it the <strong>same thing</strong>? Two lists with equal contents are equal, but they’re two boxes.</>}
        steps={[
          { do: <><code>a == b</code>: the same values. True.</> },
          { do: <><code>a is b</code>: two separate lists. False.</> },
          { do: <><code>a is c</code>: <code>c = a</code> made a second name for the same list. True.</> },
        ]}
        choices={[
          <>For the second to be True, <code>a</code> and <code>b</code> would have to be the <strong>same</strong> list. They’re two lists that only look alike.</>,
          <><code>a == b</code> compares the contents, and they’re the same: True. <code>a is b</code> asks whether it’s the same list, and there are two: False. <code>c</code> is only a second name for <code>a</code>, so <code>a is c</code> is True.</>,
          <><code>==</code> compares the contents, and both lists hold 1 and 2. So the first must be True.</>,
          <><code>c = a</code> copied nothing, so both names stand for one list. So the last must be True.</>,
        ]}
        right="B"
        check={<>The test in practice: append something to <code>a</code>. It shows up in <code>c</code>, but not in <code>b</code>.</>}
      />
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
      <Solve
        idea={<>When <code>f(w)</code> is called, <code>v</code> becomes a second name for the caller’s list. <code>append</code> changes <strong>the list</strong>, and the caller sees it. <code>v = []</code> only moves <strong>the name</strong> <code>v</code> to a new list. From then on the two have nothing to do with each other.</>}
        steps={[
          { do: <><code>v.append(1)</code>: the caller’s list is now 0, 1.</> },
          { do: <><code>v = []</code>: v points somewhere else. The 2 goes there.</> },
          { do: <>The function ends, and the new list is gone.</>, math: r`w = [0, 1]: \quad \text{length } 2, \quad \text{sum } 1` },
        ]}
        check={<>Ask at each line: does it change the box, or does it move the arrow? A plain <code>=</code> with a name on the left always moves the arrow.</>}
      />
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
      <Solve
        idea={<>The default list is made <strong>once</strong>, when <code>def</code> runs, not at every call. So all calls without a second value share this one list. A call with a list of its own leaves the shared one alone.</>}
        steps={[
          { do: <>Go call by call. Only the third one brings a list of its own. The others share the default list.</>, why: <><RowTable cols="call uses returns" rows="add(1) shared 1 | add(2) shared 2 | add(3,_[]) its_own 1 | add(4) shared 3" /><MathBlock tight>{r`1 \quad 2 \quad 1 \quad 3`}</MathBlock></> },
        ]}
        check={<>At the end the shared list holds 1, 2 and 4. If you don’t want this, write <code>box=None</code> and make a new list inside: <code>if box is None: box = []</code>.</>}
      />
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
      <Solve
        idea={<><code>a[:]</code> copies only the <strong>outer</strong> list. That’s a shallow copy. Its items are arrows, and they still point to the <strong>same</strong> inner lists. So changes inside show up in both, changes of the outer list don’t.</>}
        steps={[
          { do: <><code>b[0].append(5)</code>: the shared inner list becomes 1, 5.</> },
          { do: <><code>b.append([9])</code>: only b gets a third item.</>, math: r`\text{len(a)} = 2, \qquad \text{len(b)} = 3, \qquad \text{len(a[0])} = 2` },
        ]}
        check={<>Draw two outer boxes whose arrows lead to the same two inner boxes. <code>copy.deepcopy(a)</code> would copy the inner ones as well, and then <code>a[0]</code> would still have one item.</>}
      />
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
      <Solve
        idea={<><code>[x] * 3</code> repeats the <strong>arrow</strong>, it doesn’t copy the thing. If x is a list, you get three arrows to one list. The comprehension works out <code>[0] * 3</code> afresh each time, so it makes three rows.</>}
        steps={[
          { do: <>g has one row, seen three times. A 4 in it appears three times.</>, math: r`3 \cdot 4 = 12` },
          { do: <>h has three separate rows. One of them gets a 4.</>, math: r`4` },
        ]}
        check={<>Then why is <code>[0] * 3</code> all right? The thing repeated is a number, and numbers can’t be changed in place. So for a grid always write the comprehension.</>}
      />
    ),
  },
  {
    id: "a-b4", band: 2, many: true,
    statement: <>After <code>a = [1, 2, 3]</code>, which lines give a <code>b</code> that won&rsquo;t change when you append to{" "}
      <code>a</code>?</>,
    options: opts(<code>b = a[:]</code>, <code>b = list(a)</code>, <code>b = a</code>, <code>b = a.copy()</code>),
    verify: "A, B, D",
    solution: (
      <Solve
        idea={<>Which of these make a <strong>new</strong> list, and which only a new name? Appending to <code>a</code> shows up in <code>b</code> exactly if both are the same list.</>}
        choices={[
          <>A slice always builds a new list, and <code>[:]</code> is the slice with everything in it. So <code>b</code> has its own copy, and appending to <code>a</code> doesn’t reach it.</>,
          <><code>list(...)</code> goes through <code>a</code> and puts every item into a new list. So <code>b</code> is a list of its own.</>,
          <>This copies nothing. <code>b</code> is only a second name for the same list, so whatever you append to <code>a</code> shows up in <code>b</code> as well.</>,
          <><code>copy</code> builds a new list with the same items. From then on, <code>a</code> and <code>b</code> go their own ways.</>,
        ]}
        right="A, B, D"
        check={<><code>b is a</code> is True only for C. All three copies are shallow: with lists inside, those would still be shared.</>}
      />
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
      <Solve
        idea={<>The same sign, two effects. <code>n += 1</code> on a <strong>number</strong> makes a new number, and only the local name moves. <code>items += [n]</code> on a <strong>list</strong> extends the list itself, and the caller sees it.</>}
        steps={[
          { do: <>First call: the local n becomes 2, and 2 is added to the list. The caller’s n is still 1.</> },
          { do: <>Second call: again it starts with 1. Again 2 is added.</>, math: r`n = 1, \qquad \text{items} = [2, 2]`, why: <><MathBlock tight>{r`1 \quad 2 \quad 4`}</MathBlock></> },
        ]}
        check={<>Write <code>items = items + [n]</code> in its place, and the caller’s list stays empty: that makes a new list and moves only the local name.</>}
      />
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
      <Solve
        idea={<><code>rows.append(row)</code> stores an <strong>arrow</strong> to the one list <code>row</code>, which goes on growing. <code>row[:]</code> stores a copy of what it’s like <strong>at that moment</strong>. So the first collects four arrows to the same list.</>}
        steps={[
          { do: <>At the end <code>row</code> has 4 items, and <code>rows</code> sees it four times.</>, math: r`4 \cdot 4 = 16` },
          { do: <>The copies were made at the lengths 1, 2, 3 and 4.</>, math: r`1 + 2 + 3 + 4 = 10` },
        ]}
        check={<>This is the usual bug in code that collects paths during a search: at the end all entries are the same, often empty. The slice repairs it.</>}
      />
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
      <Solve
        idea={<>The tuple can’t be changed, but the <strong>list inside</strong> it can. <code>t[0] += [4]</code> does two things one after the other: it extends the list (that works), and then it tries to write the result back into the tuple (that fails).</>}
        steps={[
          { do: <><code>append(3)</code> works: the tuple still holds the same list.</>, math: r`[1, 3]` },
          { do: <><code>+=</code> extends the list to 1, 3, 4. Then the assignment raises a <code>TypeError</code>. It’s caught, but the 4 is already in.</>, math: r`[1, 3, 4] \quad\Rightarrow\quad 3` },
        ]}
        check={<>Strange but true: a line can fail and still have done something. With <code>t[0].extend([4])</code> there’s no assignment, and no error.</>}
      />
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
      <Solve
        idea={<>Ask what each function writes to. <code>a, b = b, a</code> moves two <strong>local names</strong>. <code>v[i], v[j] = …</code> writes into a <strong>list</strong> that the caller also has.</>}
        steps={[
          { do: <><code>swap_names</code>: the two local names are swapped, and then the function ends. x and y stay.</>, math: r`1 \quad 2` },
          { do: <><code>swap_items</code>: the list itself is changed.</>, math: r`2 \quad 1` },
        ]}
        check={<>That’s why a sorting function can work on a list in place. A function that should change a number has to <strong>return</strong> the new one, and you have to assign it.</>}
      />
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
      <Solve
        idea={<>The default dictionary is made once and shared by all calls. Here that’s <strong>on purpose</strong>: it remembers every result. So a value is worked out once and looked up afterwards.</>}
        steps={[
          { do: <><code>f(4)</code> calls f(3), f(2), f(1) and finds 0 there. It writes down 1, 2, 3 and 4.</>, math: r`4 \cdot 3 \cdot 2 \cdot 1 = 24` },
          { do: <><code>f(3)</code> is now only a look into the dictionary.</>, math: r`6` },
          { do: <>The keys are 0, 1, 2, 3 and 4.</>, math: r`5` },
        ]}
        check={<>The same behaviour that was a bug with the shared list is a memory here. It’s a trap only if you didn’t mean it.</>}
      />
    ),
  },
];
