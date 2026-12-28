import { RowTable } from "@/components/dbDraw";
import { Solve } from "@/components/Solve";
import { M, MathBlock } from "@/components/Math";
import { opts } from "@/components/opts";
import type { Problem } from "@/components/Practice";

// Practice set for programming-and-algorithms/arguments-and-errors. scripts/alg_cases/args.py runs the code and
// makes every call the options mention.
const r = String.raw;

export const ARGUMENT_PROBLEMS: Problem[] = [
  {
    id: "ar-a1", band: 1,
    statement: <>What four numbers are printed?</>,
    code: `def f(x, y=3, z=4):
    return 100 * x + 10 * y + z

print(f(1), f(1, 2), f(1, z=2), f(z=1, x=2, y=5))`,
    answer: r`134,\ \ 124,\ \ 132,\ \ 251`, verify: "134, 124, 132, 251",
    solution: (
      <Solve
        idea={<>The function writes its three values as the digits of a number: x, y, z. <strong>Defaults</strong> fill in what you leave out. Values without a name go by position, from the left. A <strong>named</strong> value goes exactly where its name says.</>}
        steps={[
          { do: <>Fill the three places for each call.</>, why: <><RowTable cols="call x y z result" rows="f(1) 1 3 4 134 | f(1,_2) 1 2 4 124 | f(1,_z=2) 1 3 2 132 | f(z=1,_x=2,_y=5) 2 5 1 251" /></> },
        ]}
        check={<>In the third call, naming <code>z</code> let you skip <code>y</code>, and it kept its default 3. With positions alone you can’t skip: <code>f(1, 2)</code> always means <code>y = 2</code>.</>}
      />
    ),
  },
  {
    id: "ar-a2", band: 1, many: true,
    statement: <>Given <code>def f(a, b, c=0)</code>, which of these calls raise a <code>TypeError</code>?</>,
    options: opts(<code>f(1)</code>, <code>f(1, c=2, b=3)</code>, <code>f(1, 2, 3, 4)</code>, <code>f(1, 2, b=3)</code>),
    verify: "A, C, D",
    solution: (
      <Solve
        idea={<>Every parameter must be filled <strong>exactly once</strong>: by position, by name, or by its default. Too few, too many or twice is a <code>TypeError</code>. Go through the calls and fill the places a, b and c.</>}
        choices={[
          <>The 1 goes to <code>a</code>. For <code>b</code> nothing comes, and <code>b</code> has no default to fall back on. That’s a <code>TypeError</code>.</>,
          <><code>a</code> gets 1 by its place, <code>c</code> and <code>b</code> get their values by name. Every parameter has exactly one value, so the call works.</>,
          <>The function has only three places, <code>a</code>, <code>b</code> and <code>c</code>. Here come four values, and the fourth has nowhere to go. That’s a <code>TypeError</code>.</>,
          <>The 2 goes to <code>b</code> by its place, and then <code>b=3</code> wants to fill <code>b</code> again. Two values for one parameter is a <code>TypeError</code>.</>,
        ]}
        right="A, C, D"
        check={<>Only <code>c</code> has a default, so it’s the only one you may leave out. The order of named values doesn’t matter, as B shows.</>}
      />
    ),
  },
  {
    id: "ar-a3", band: 1,
    statement: <>What four numbers are printed?</>,
    code: `def f(*v):
    return len(v), sum(v)

print(*f(1, 2, 3), *f(*[4, 5]))`,
    answer: r`3,\ \ 6,\ \ 2,\ \ 9`, verify: "3, 6, 2, 9",
    solution: (
      <Solve
        idea={<>The star does two opposite things. In a <code>def</code> it <strong>collects</strong>: all values go into one tuple <code>v</code>. In a <strong>call</strong> it <strong>spreads out</strong>: the items of a list become separate values.</>}
        steps={[
          { do: <>The inner calls first. <code>f(1, 2, 3)</code>: v is (1, 2, 3).</>, math: r`\text{length } 3, \qquad \text{sum } 6` },
          { do: <><code>f(*[4, 5])</code> is the same as <code>f(4, 5)</code>: v is (4, 5).</>, math: r`\text{length } 2, \qquad \text{sum } 9` },
          { do: <>The stars before <code>f</code> spread both pairs into <code>print</code>.</>, math: r`3 \quad 6 \quad 2 \quad 9` },
        ]}
        check={<>Without the inner star, <code>f([4, 5])</code> gets one value, a list. Then the length would be 1, and <code>sum</code> would fail, because it can’t add a list to 0.</>}
      />
    ),
  },
  {
    id: "ar-a4", band: 1, many: true,
    statement: <>Which of these functions give back <code>None</code> for every list <code>v</code>?</>,
    options: opts(<code>def f(v): v.sort()</code>, <code>def f(v): return v.append(1)</code>, <code>def f(v): return sorted(v)</code>, <code>def f(v): print(v)</code>),
    verify: "A, B, D",
    solution: (
      <Solve
        idea={<>A function gives back what stands after <code>return</code>. Without a <code>return</code> it gives back <code>None</code>. And many methods that change a list <strong>in place</strong> give back <code>None</code> themselves.</>}
        choices={[
          <><code>v.sort()</code> sorts the list, but the function never says <code>return</code>. Without a <code>return</code>, a function always hands back <code>None</code>.</>,
          <>There’s a <code>return</code>, but it hands on what <code>append</code> gives back, and that’s <code>None</code>.</>,
          <><code>sorted</code> builds a new list, and the function hands it back with <code>return</code>. So you get a list, not <code>None</code>.</>,
          <>Printing puts something on the screen. It doesn’t hand anything back. There’s no <code>return</code>, so the result is <code>None</code>.</>,
        ]}
        right="A, B, D"
        check={<>Printing isn’t returning. D shows the list on the screen and hands back nothing: <code>x = f(v)</code> would leave <code>None</code> in <code>x</code>. That’s a very common mix-up.</>}
      />
    ),
  },
  {
    id: "ar-a5", band: 1,
    statement: <>What happens when Python runs <code>int(&quot;3.5&quot;)</code>?</>,
    options: opts(<>it gives 3</>, <>it raises a <code>ValueError</code></>, <>it raises a <code>TypeError</code></>, <>it gives 3.5</>),
    verify: "B",
    solution: (
      <Solve
        idea={<>Two kinds of errors. A <strong><code>TypeError</code></strong> means: the wrong <strong>kind</strong> of thing. A <strong><code>ValueError</code></strong> means: the right kind, but this particular one doesn’t work. <code>int</code> accepts strings, as long as they spell a whole number.</>}
        choices={[
          <><code>int</code> does cut off the fraction of a <strong>number</strong>, as in <code>int(3.5)</code>. But a string that looks like a fraction isn’t accepted at all.</>,
          <>A string is allowed, but “3.5” doesn’t spell a whole number.</>,
          <>That would come from <code>int([3])</code>, for example: a list is the wrong kind.</>,
          <><code>int</code> only ever gives whole numbers. For 3.5 you’d need <code>float</code>.</>,
        ]}
        right="B"
        check={<>Compare: <code>int(3.5)</code>, without quotes, gives 3. And <code>{"int(float(\"3.5\"))"}</code> gets there in two steps: first the string becomes 3.5, then that’s cut to 3.</>}
      />
    ),
  },
  {
    id: "ar-b1", band: 2,
    statement: <>What three numbers are printed?</>,
    code: `def first(v, t):
    for i, x in enumerate(v):
        t -= x
        if t < 0:
            return i
    return -1

print(first([3, 5, 2, 9], 9), first([1, 1, 1], 3), first([], 0))`,
    answer: r`2,\ \ -1,\ \ -1`, verify: "2, -1, -1",
    solution: (
      <Solve
        idea={<><code>t</code> is what’s left of a budget. Each item is taken away from it. As soon as it falls <strong>below 0</strong>, the position is given back. If that never happens, the last line gives −1.</>}
        steps={[
          { do: <>First call, with t = 9. Follow t.</>, why: <><RowTable cols="i x t" rows="0 3 6 | 1 5 1 | 2 2 -1" /><MathBlock tight>{r`2`}</MathBlock></> },
          { do: <>Second call, with t = 3: 2, then 1, then 0. That’s not below 0, so the loop ends.</>, math: r`-1` },
          { do: <>Third call: an empty list. The loop does nothing.</>, math: r`-1` },
        ]}
        check={<>The <code>return -1</code> stands <strong>after</strong> the loop, so it’s reached only when every item has been tried. If it stood inside, under an <code>else</code>, the first call would give −1 at once.</>}
      />
    ),
  },
  {
    id: "ar-b2", band: 2,
    statement: <>What number is printed?</>,
    code: `total = 0
for t in ["4", "x", "0", "5", ""]:
    try:
        total += 20 // int(t)
    except ValueError:
        total += 100
    except ZeroDivisionError:
        continue
    total += 1
print(total)`,
    answer: r`213`, verify: "213",
    solution: (
      <Solve
        idea={<>The <code>try</code> stands <strong>inside</strong> the loop, so one bad item doesn’t end everything. For each item ask: does it raise an error, and which one? <code>continue</code> jumps to the next round and skips <code>total += 1</code>.</>}
        steps={[
          { do: <>Go through the items one by one, and note what happens and what gets added.</>, why: <><RowTable cols="item result added" rows="4 20//4_is_5,_then_+1 6 | x ValueError,_then_+1 101 | 0 ZeroDivisionError,_continue 0 | 5 20//5_is_4,_then_+1 5 | empty ValueError,_then_+1 101" /></> },
          { do: <>Add up what the five rounds have contributed.</>, math: r`6 + 101 + 0 + 5 + 101 = 213` },
        ]}
        check={<>Four of the five rounds reach the last line, so 4 of the 213 come from it: <M>{r`5 + 100 + 4 + 100 = 209`}</M>, and <M>{r`209 + 4 = 213`}</M>. Notice that <code>{"int(\"0\")"}</code> works. It’s the division that fails.</>}
      />
    ),
  },
  {
    id: "ar-b3", band: 2, many: true,
    statement: <>Which statements about <code>try</code> are true?</>,
    options: opts(
      <><code>finally</code> runs even if the <code>try</code> block returns</>,
      <><code>else</code> runs when an error was caught</>,
      <>an <code>except</code> for a family of errors catches all its members</>,
      <>if no <code>except</code> fits, the error goes on to the caller</>,
    ),
    verify: "A, C, D",
    solution: (
      <Solve
        idea={<>The four parts of a <code>try</code>: <strong>try</strong> the work, <strong>except</strong> if an error comes, <strong>else</strong> if none came, <strong>finally</strong> in every case. Go through the claims with that.</>}
        choices={[
          <><code>return</code> ends the function, but before it’s really left, <code>finally</code> still has its turn. That’s what it’s there for: to clean up in every case.</>,
          <>The wrong way round: <code>else</code> runs only if <strong>nothing</strong> was raised.</>,
          <><code>except LookupError</code> also catches a <code>KeyError</code>, because a <code>KeyError</code> is a kind of <code>LookupError</code>.</>,
          <>Nobody here caught it, so it goes up to whoever called. (<code>finally</code> runs before that.)</>,
        ]}
        right="A, C, D"
        check={<>Why have an <code>else</code> at all? What stands in it isn’t protected by the <code>except</code>. So you see at once which line you expected to fail.</>}
      />
    ),
  },
  {
    id: "ar-b4", band: 2,
    statement: <>What three numbers are printed?</>,
    code: `def f(a, *b, k=1, **d):
    return a + sum(b) * k + len(d)

print(f(1), f(1, 2, 3, k=10), f(1, 2, x=5, y=6))`,
    answer: r`1,\ \ 51,\ \ 5`, verify: "1, 51, 5",
    solution: (
      <Solve
        idea={<>Fill the parameters in this order: <code>a</code> takes the first plain value. <code>*b</code> collects all other plain values. <code>k</code> stands after the star, so it can <strong>only</strong> be set by name. <code>**d</code> collects all names that nobody else knows.</>}
        steps={[
          { do: <>Fill in.</>, why: <><RowTable cols="call a b k d result" rows="f(1) 1 () 1 empty 1 | f(1,_2,_3,_k=10) 1 (2,_3) 10 empty 51 | f(1,_2,_x=5,_y=6) 1 (2,) 1 x,_y 5" />Second: <M>{r`1 + 5 \cdot 10 + 0 = 51`}</M>. Third: <M>{r`1 + 2 \cdot 1 + 2 = 5`}</M>.</> },
        ]}
        check={<>A plain third value would land in <code>b</code> and never reach <code>k</code>: <code>f(1, 2, 10)</code> gives <M>{r`1 + 12 \cdot 1 = 13`}</M>. That’s what the star is good for here: it forces you to write <code>k=</code>.</>}
      />
    ),
  },
  {
    id: "ar-b5", band: 2,
    statement: <>What two numbers are printed?</>,
    code: `def f(a, b):
    return b, a % b

x, y = 84, 30
while y:
    x, y = f(x, y)
print(x, y)`,
    answer: r`6,\ \ 0`, verify: "6, 0",
    solution: (
      <Solve
        idea={<>The function gives back two values, and both are assigned at the same moment. So each round replaces the pair (x, y) by (y, x % y). Follow the pair until y is 0.</>}
        steps={[
          { do: <>In each round, y moves to x, and the remainder becomes the new y. Go on until y is 0.</>, why: <><RowTable cols="x y remainder" rows="84 30 24 | 30 24 6 | 24 6 0 | 6 0 stop" /><MathBlock tight>{r`6 \quad 0`}</MathBlock></> },
        ]}
        check={<>This is <strong>Euclid’s method</strong> for the greatest common divisor. Does 6 divide both? <M>{r`84 = 6 \cdot 14`}</M> and <M>{r`30 = 6 \cdot 5`}</M>, and 14 and 5 have nothing in common. So 6 is the greatest.</>}
      />
    ),
  },
  {
    id: "ar-c1", band: 3,
    statement: <>What number is printed?</>,
    code: `count = 0

def f(n):
    global count
    try:
        if n == 0:
            raise ValueError
        f(n - 1)
    finally:
        count += n

try:
    f(100)
except ValueError:
    print(count)`,
    hints: [<span key="1">The error is raised in the deepest call. What does it do to each of the calls that are waiting?</span>, <span key="2">It leaves them one after the other, and each runs its <code>finally</code> on the way. What does each add?</span>],
    answer: r`5050`, verify: "5050",
    technique: "an error leaves through every waiting call, and finally runs in each of them",
    solution: (
      <Solve
        idea={<><code>f</code> calls itself down to 0. There an error is raised. Nobody in <code>f</code> catches it, so it travels up through <strong>all</strong> the open calls. On the way, the <code>finally</code> of each call runs. So each call adds its own <code>n</code>.</>}
        steps={[
          { do: <>The calls: 100, 99, …, 1, 0. The error comes at 0.</> },
          { do: <>On the way up: 0 is added, then 1, then 2, and so on to 100.</>, math: r`0 + 1 + 2 + \cdots + 100 = \frac{100 \cdot 101}{2} = 5050` },
          { do: <>At the bottom of the file the error is caught at last, and the count is printed.</> },
        ]}
        check={<>If <code>count += n</code> stood behind the inner call, without a <code>finally</code>, it would never run: the error jumps over it. Then 0 would be printed.</>}
      />
    ),
  },
  {
    id: "ar-c2", band: 3,
    statement: <>What number is printed?</>,
    code: `def f(*v):
    return v if len(v) < 2 else f(*v[1:]) + v[:1]

print(f(*range(100))[10])`,
    hints: [<span key="1">Don&rsquo;t follow a hundred calls. What does <code>f(1, 2, 3)</code> give?</span>, <span key="2">The first item is taken off, the rest is handled, and the first goes to the back. Say in one word what that does.</span>],
    answer: r`89`, verify: "89",
    technique: "work out a tiny case, name what the function does, then use the name",
    solution: (
      <Solve
        idea={<>Try it on three values first. <code>v[1:]</code> is everything but the first, <code>v[:1]</code> is a tuple with just the first. The call puts the first item <strong>behind</strong> the rest, and the rest has been treated the same way.</>}
        steps={[
          { do: <>Three values.</>, math: r`f(1, 2, 3) = f(2, 3) + (1,) = (3, 2) + (1,) = (3, 2, 1)`, why: <>It reverses its arguments.</> },
          { do: <>The numbers 0 to 99 come out as 99, 98, 97, and so on. Place 10, counting from 0:</>, math: r`99 - 10 = 89` },
        ]}
        check={<>Why does it always reverse? If the rest comes back reversed, then putting the first item last reverses the whole. And one item (or none) reversed is itself. That’s a proof by induction.</>}
      />
    ),
  },
  {
    id: "ar-c3", band: 3, many: true,
    statement: <>Given <code>def f(a, b=2, *rest, **named)</code>, which calls hand <code>f</code> exactly the same values as <code>f(1, 2)</code> does?</>,
    options: opts(<code>f(1)</code>, <code>f(b=2, a=1)</code>, <code>f(*[1, 2])</code>, <code>f(1, 2, [])</code>),
    hints: [<span key="1">Don&rsquo;t compare the calls. Compare what the four parameters hold afterwards.</span>, <span key="2">For <code>f(1, 2)</code> that&rsquo;s 1, 2, an empty tuple and an empty dictionary. Is an empty list the same as no argument?</span>],
    verify: "A, B, C",
    technique: "two calls are the same when the filled-in parameters are the same",
    solution: (
      <Solve
        idea={<>Work out what the four parameters hold after <code>f(1, 2)</code>: a is 1, b is 2, <code>rest</code> is an empty tuple, <code>named</code> an empty dictionary. Then do the same for each call and compare.</>}
        choices={[
          <>Only <code>a</code> gets a value, so <code>b</code> takes its default, and that’s 2. <code>rest</code> and <code>named</code> stay empty. So <code>f</code> sees exactly what <code>f(1, 2)</code> gives it.</>,
          <>Both values come by name, so the order doesn’t matter: <code>a</code> is 1 and <code>b</code> is 2. That’s exactly what <code>f(1, 2)</code> gives.</>,
          <>The star takes the list apart and hands over its items one by one. So this is the same call as <code>f(1, 2)</code>.</>,
          <>The empty list is a value like any other. So <code>rest</code> is <code>([],)</code>, a tuple with one item.</>,
        ]}
        right="A, B, C"
        check={<><code>f(1, 2, *[])</code> would be the same as <code>f(1, 2)</code> again: spreading out an empty list gives nothing. So D differs only by the missing star.</>}
      />
    ),
  },
  {
    id: "ar-c4", band: 3,
    statement: <>What two numbers are printed?</>,
    code: `def safe(f, x):
    try:
        return f(x)
    except Exception:
        return 0

v = [4, 0, 2, 5, 1]
print(sum(safe(lambda i: v[v[i]], i) for i in range(5)),
      sum(safe(lambda i: 20 // v[i], i) for i in range(5)))`,
    hints: [<span key="1">Each sum has five terms, and a term that fails counts 0. Which ones fail?</span>, <span key="2">In the first, look for a value in <code>v</code> that&rsquo;s too big to be a position. In the second, look for a zero.</span>],
    answer: r`7,\ \ 39`, verify: "7, 39",
    technique: "find the terms that fail first, then add the others",
    solution: (
      <Solve
        idea={<><code>safe</code> calls the function and gives back 0 if <strong>any</strong> error happens. So go through i = 0 to 4, work out each term, and write 0 where Python would complain. The list is v = [4, 0, 2, 5, 1].</>}
        steps={[
          { do: <>First sum: <code>v[v[i]]</code>, the value at the place that the value names.</>, why: <><RowTable cols="i v[i] v[v[i]]" rows="0 4 1 | 1 0 4 | 2 2 2 | 3 5 error:0 | 4 1 0" /><MathBlock tight>{r`1 + 4 + 2 + 0 + 0 = 7`}</MathBlock></> },
          { do: <>The second sum adds <code>20 // v[i]</code> for each place. Dividing by 0 raises an error, and that place counts 0.</>, why: <><RowTable cols="i v[i] 20//v[i]" rows="0 4 5 | 1 0 error:0 | 2 2 10 | 3 5 4 | 4 1 20" /><MathBlock tight>{r`5 + 0 + 10 + 4 + 20 = 39`}</MathBlock></> },
        ]}
        check={<>Exactly one term fails in each: place 5 doesn’t exist, and you can’t divide by 0. Without <code>safe</code>, neither sum would be printed at all.</>}
      />
    ),
  },
];
