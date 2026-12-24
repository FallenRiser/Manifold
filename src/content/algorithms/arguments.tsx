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
      <>
        <p>The digits are x, y, z. First call: 1 and two defaults. Second: 2 goes to <code>y</code> by position. Third: <code>z</code> is named, so <code>y</code> keeps its default. Fourth: all named, so
          their order doesn&rsquo;t matter.</p>
        <p><strong>Check:</strong> naming an argument lets you skip the ones before it. Positions can&rsquo;t skip.</p>
      </>
    ),
  },
  {
    id: "ar-a2", band: 1, many: true,
    statement: <>Given <code>def f(a, b, c=0)</code>, which of these calls raise a <code>TypeError</code>?</>,
    options: opts(<code>f(1)</code>, <code>f(1, c=2, b=3)</code>, <code>f(1, 2, 3, 4)</code>, <code>f(1, 2, b=3)</code>),
    verify: "A, C, D",
    solution: (
      <>
        <p>Every place has to be filled exactly once. <strong>A</strong> leaves <code>b</code> empty. <strong>C</strong> has a value too many. <strong>D</strong> fills <code>b</code> twice: 2 by position
          and 3 by name. <strong>B</strong> is fine.</p>
        <p><strong>Check:</strong> only <code>c</code> has a default, so it&rsquo;s the only one you may leave out.</p>
      </>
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
      <>
        <p>In the <code>def</code>, the star collects: <code>v</code> is <code>(1, 2, 3)</code>. In a call, it spreads out: <code>f(*[4, 5])</code> is <code>f(4, 5)</code>, and the two results are spread
          out into <code>print</code>.</p>
        <p><strong>Check:</strong> without the inner star, <code>f([4, 5])</code> would get one argument, a list, and <code>sum</code> would fail on it.</p>
      </>
    ),
  },
  {
    id: "ar-a4", band: 1, many: true,
    statement: <>Which of these functions give back <code>None</code> for every list <code>v</code>?</>,
    options: opts(<code>def f(v): v.sort()</code>, <code>def f(v): return v.append(1)</code>, <code>def f(v): return sorted(v)</code>, <code>def f(v): print(v)</code>),
    verify: "A, B, D",
    solution: (
      <>
        <p><strong>A</strong> and <strong>D</strong> have no <code>return</code>. <strong>B</strong> has one, but it returns what <code>append</code> gives, and that&rsquo;s <code>None</code>.{" "}
          <strong>C</strong> returns a new list.</p>
        <p><strong>Check:</strong> printing isn&rsquo;t returning. D shows the list on the screen and still hands back nothing.</p>
      </>
    ),
  },
  {
    id: "ar-a5", band: 1,
    statement: <>What happens when Python runs <code>int(&quot;3.5&quot;)</code>?</>,
    options: opts(<>it gives 3</>, <>it raises a <code>ValueError</code></>, <>it raises a <code>TypeError</code></>, <>it gives 3.5</>),
    verify: "B",
    solution: (
      <>
        <p>A string is the right <em>type</em> of thing to give to <code>int</code>. But this one doesn&rsquo;t spell a whole number, so the <em>value</em> is the problem.</p>
        <p><strong>Check:</strong> <code>int(3.5)</code>, without the quotes, gives 3. And <code>int(float(&quot;3.5&quot;))</code> gets there in two steps.</p>
      </>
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
      <>
        <p>It returns the first position where the running total goes past <code>t</code>. First call: 9 goes to 6, 1, <M>{r`-1`}</M>, at position 2. Second: 3 goes to 2, 1, 0, which isn&rsquo;t below zero. Third:
          the loop has nothing to do.</p>
        <p><strong>Check:</strong> here the <code>return -1</code> stands after the loop, so it&rsquo;s reached only when every item has been tried.</p>
      </>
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
      <>
        <p>&ldquo;4&rdquo;: <M>{r`5 + 1`}</M>. &ldquo;x&rdquo; isn&rsquo;t a number: <M>{r`100 + 1`}</M>. &ldquo;0&rdquo;: the division fails, and <code>continue</code> skips the last line too. &ldquo;5&rdquo;:{" "}
          <M>{r`4 + 1`}</M>. The empty string isn&rsquo;t a number either: <M>{r`100 + 1`}</M>.</p>
        <MathBlock>{r`6 + 101 + 0 + 5 + 101 = 213.`}</MathBlock>
        <p><strong>Check:</strong> the <code>try</code> is inside the loop, so one bad item doesn&rsquo;t end the loop. Four of five rounds reach the last line.</p>
      </>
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
      <>
        <p><strong>B</strong> is the wrong way round: <code>else</code> runs only if nothing was raised. The others are how it&rsquo;s meant to work. In D, <code>finally</code> still runs first, on the way
          out.</p>
        <p><strong>Check:</strong> <code>except LookupError</code> catches the <code>KeyError</code> from a missing dictionary key, because a <code>KeyError</code> <em>is</em> a{" "}
          <code>LookupError</code>.</p>
      </>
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
      <>
        <p>First: <code>b</code> and <code>d</code> are empty. Second: <M>{r`1 + (2 + 3) \times 10 = 51`}</M>. Third: <code>x</code> and <code>y</code> fit no parameter, so they go into <code>d</code>, and{" "}
          <M>{r`1 + 2 \times 1 + 2 = 5`}</M>.</p>
        <p><strong>Check:</strong> <code>k</code> stands after <code>*b</code>. A plain third value would land in <code>b</code> and never reach it.</p>
      </>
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
      <>
        <MathBlock>{r`(84, 30) \to (30, 24) \to (24, 6) \to (6, 0)`}</MathBlock>
        <p>The loop stops when <code>y</code> is 0. This is Euclid&rsquo;s method for the greatest common divisor.</p>
        <p><strong>Check:</strong> 6 divides both 84 and 30, and <M>{r`84/6 = 14`}</M> and <M>{r`30/6 = 5`}</M> have nothing in common.</p>
      </>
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
      <>
        <p>There are 101 calls, for 100 down to 0. None of them catches the error, and each adds its own <code>n</code> as it&rsquo;s left:</p>
        <MathBlock>{r`0 + 1 + 2 + \cdots + 100 = 5050.`}</MathBlock>
        <p><strong>Check:</strong> if <code>count += n</code> stood after the inner call without a <code>finally</code>, it would never run, and the answer would be 0.</p>
      </>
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
      <>
        <p><code>f(1, 2, 3)</code> is <code>f(2, 3) + (1,)</code>, which is <code>(3, 2) + (1,)</code>. It reverses its arguments. So the numbers 0 to 99 come out as 99, 98, …, and place 10 holds{" "}
          <M>{r`99 - 10 = 89`}</M>.</p>
        <p><strong>Check:</strong> if the rest comes back reversed, putting the first item last reverses the whole. That&rsquo;s the induction step.</p>
      </>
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
      <>
        <p>After A, B and C the parameters are <code>a = 1</code>, <code>b = 2</code>, <code>rest = ()</code> and <code>named = {"{}"}</code>. In D the empty list is an argument like any other, so{" "}
          <code>rest</code> is <code>([],)</code>, a tuple with one item.</p>
        <p><strong>Check:</strong> <code>f(1, 2, *[])</code> would be the same again. Spreading out an empty list gives nothing.</p>
      </>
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
      <>
        <p><strong>First:</strong> the inner values are 4, 0, 2, 5, 1, used as positions. Position 5 doesn&rsquo;t exist: 0. The others give <code>v[4]</code>, <code>v[0]</code>, <code>v[2]</code>,{" "}
          <code>v[1]</code>, which are 1, 4, 2, 0. Total 7.</p>
        <p><strong>Second:</strong> <M>{r`20 \mathbin{//} 4 = 5`}</M>, then 0 for the division by zero, then 10, 4 and 20. Total 39.</p>
        <p><strong>Check:</strong> exactly one term fails in each. Without <code>safe</code>, neither sum would be printed at all.</p>
      </>
    ),
  },
];
