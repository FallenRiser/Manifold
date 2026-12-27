import Link from "next/link";
import { M, MathBlock } from "@/components/Math";
import { LessonHeader, Callout, Proof, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { PredictPrompt } from "@/components/PredictPrompt";
import { Snippet } from "@/components/Snippet";
import { Worked } from "@/components/Worked";
import { Practice } from "@/components/Practice";
import { PipelineLab } from "@/components/labs/PipelineLab";
import { PYTHON_SETUP } from "@/lib/runtimeSetup";
import { LOOP_PROBLEMS } from "@/content/algorithms/loops";

export const metadata = {
  title: "Loops, comprehensions and generators — Manifold",
  description:
    "Break, continue and the else that belongs to a loop. Folding a loop into one line, the helpers zip, enumerate and sorted, and generators, which work something out only when asked. With a lab, four worked examples and fourteen problems.",
};

const IRIS = "var(--c-code)";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const cell: React.CSSProperties = { textAlign: "left", padding: "9px 18px 9px 0", verticalAlign: "top", lineHeight: 1.6 };
const r = String.raw;

export default function LoopsPage() {
  return (
    <article>
      <LessonHeader
        chips={["Reading Python", "Beginner"]}
        title={<>Loops, comprehensions and generators</>}
        intro={<>Two programs add up the squares of a million numbers. One stores a million squares first. The other never holds more than one, and if you ask it a second time it says
          0.</>}
      />

      <div className="lesson">
        <h2>Three ways to steer a loop</h2>
        <p>
          <code>for x in v</code> hands you the items one at a time. <code>v</code> can be a list, a string, a dictionary (you get its keys), a file: anything that can say &ldquo;here&rsquo;s the
          next one&rdquo;.
        </p>
        <ul>
          <li><code>continue</code> drops the rest of this round and goes on with the next item.</li>
          <li><code>break</code> leaves the loop. The loop&rsquo;s name keeps the value it had.</li>
          <li><code>else</code> <strong>on a loop</strong> runs when the loop ended by itself, without a <code>break</code>. Read it as &ldquo;if nothing was found&rdquo;.</li>
        </ul>
        <Snippet>{`for d in range(2, n):
    if n % d == 0:
        break                  # found a divisor
else:
    print(n, "is prime")       # looked everywhere, found none`}</Snippet>
        <p>Look at where the <code>else</code> stands. It lines up with the <code>for</code>, not with the <code>if</code>.</p>

        <h2>A comprehension is a loop folded up</h2>
        <p>These two do the same:</p>
        <Snippet>{`out = []
for x in v:
    if x > 0:
        out.append(x * x)

out = [x * x for x in v if x > 0]`}</Snippet>
        <p>
          Read it from the middle: <em>for</em> each x, <em>if</em> it passes, take the thing at the front. With two <code>for</code>s, the left one is the outer loop, in the same order as
          you&rsquo;d write them underneath each other. Curly brackets make a set, or a dictionary if there&rsquo;s a colon: <code>{"{w: len(w) for w in words}"}</code>.
        </p>

        <h2>Round brackets: nothing happens yet</h2>
        <p>
          <code>(x * x for x in v)</code> looks almost the same and behaves quite differently. It&rsquo;s a <strong>generator</strong>. It works nothing out when you make it. Each time somebody asks for an
          item it works out <em>one</em>, hands it over, and waits.
        </p>

        <PredictPrompt
          accent={IRIS}
          prompt={<><code>g = (x * x for x in range(4))</code>, and then <code>print(sum(g), sum(g))</code>. What&rsquo;s printed?</>}
          options={["14 14", "14 0", "0 14", "an error"]}
          nudge="Locked in. The answer is a little further down. First watch when the work gets done."
        />

        <LabFrame
          accent={IRIS}
          tryThis={<>Both programs find the first two squares of even numbers. Step through the one with lists, then the one with generators, and compare the three counts at the bottom.</>}
          insight={<>With lists, every stage finishes before the next one begins: 8 tests, 4 squares, 8 numbers stored. With generators one number goes all the way through before the next is
            touched, and it all stops when nobody asks any more: 4 tests, 2 squares, 1 number stored.</>}
        >
          <PipelineLab accent={IRIS} />
        </LabFrame>

        <p>
          A generator only goes forward. After the first <code>sum</code> it has handed out everything, so the second finds nothing: <strong>14 0</strong>. If you need the items twice, make a list.
        </p>
        <p>
          A function with <code>yield</code> in it makes a generator too. Calling it runs none of its body. Each <code>next</code> runs it up to the following <code>yield</code>, where it pauses
          with all its local names intact:
        </p>
        <Snippet>{`def countdown(n):
    while n > 0:
        yield n        # hand over n, and wait here
        n -= 1`}</Snippet>

        <h2>Helpers that turn up everywhere</h2>
        <div style={{ overflowX: "auto", margin: "1.2rem 0" }}>
          <table style={{ borderCollapse: "collapse", fontSize: 14.5, minWidth: 540 }}>
            <thead>
              <tr style={{ borderBottom: "2px solid var(--border-strong)" }}><th style={cell}>Helper</th><th style={cell}>What you get</th></tr>
            </thead>
            <tbody>
              {HELPERS.map(([a, b], i) => (
                <tr key={a} style={i < HELPERS.length - 1 ? { borderBottom: "1px solid var(--border)" } : undefined}><td style={cell}><code>{a}</code></td><td style={cell}>{b}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
        <p>
          The four ideas of this page, one after the other: a generator that only makes what’s asked for, the helpers from the table, a comprehension with two loops, and the <code>else</code> of a loop.
        </p>
        <CodeBlock setup={PYTHON_SETUP} fromScratch={codeLoops} />
        <CodeOutput>{outLoops}</CodeOutput>

        <Callout color={IRIS} title="range looks like a list and isn't one">
          <p style={{ marginBottom: 0 }}>
            <code>range(10**9)</code> takes no time and almost no memory, because it only remembers where it starts, where it stops and its step. Unlike a generator, you can go through it as often as you like, ask for its
            length, and jump to any position. <code>zip</code>, <code>map</code>, <code>filter</code> and <code>enumerate</code> are the other kind: used up after one pass.
          </p>
        </Callout>

        <h2>Four worked examples</h2>

        <Worked
          n={1}
          verify="66"
          title="A filter and a sum"
          technique="list the items that pass before you do anything to them"
          given={<>What number is printed? <Snippet>{w1}</Snippet></>}
          read={<>From the middle outwards: x from 0 to 9, keep those with remainder 1, square, add.</>}
          plan={<>Write the survivors first. Then square.</>}
          steps={[
            { do: <>Read it from the <code>for</code> on: <code>x</code> goes from 0 to 9. The <code>if</code> keeps those that leave the remainder 1 when you divide by 3.</>, math: r`x = 1, \; 4, \; 7` },
            { do: <>In front stands what happens to each: it’s squared.</>, math: r`1, \; 16, \; 49` },
            { do: <><code>sum</code> adds them up.</>, math: r`1 + 16 + 49 = 66` },
          ]}
          answer={<>66.</>}
          check={<>About a third of the ten numbers should pass. Three did.</>}
          trap={<>Testing the squares instead of the numbers. The <code>if</code> looks at <code>x</code>, whatever stands at the front.</>}
        />

        <Worked
          n={2}
          verify="10, 20, 21, 30, 31, 32"
          title="Two loops in one line"
          technique="unfold it: the left for is the outer loop"
          given={<>What six numbers are printed, in order? <Snippet>{w2}</Snippet></>}
          read={<>Two <code>for</code>s, and the second one uses the name from the first.</>}
          plan={<>Write them underneath each other in the order they stand. Then run the inner loop once for each <code>a</code>.</>}
          steps={[
            { do: <>Two <code>for</code>s in one line mean a loop inside a loop. Write them the long way.</>, why: <><Snippet>{"for a in (1, 2, 3):\n    for b in range(a):\n        10 * a + b"}</Snippet></> },
            { do: <><strong>a = 1.</strong> <code>range(1)</code> gives only 0.</>, math: r`10` },
            { do: <><strong>a = 2.</strong> <code>range(2)</code> gives 0 and 1.</>, math: r`20, \; 21` },
            { do: <><strong>a = 3.</strong> <code>range(3)</code> gives 0, 1 and 2.</>, math: r`30, \; 31, \; 32` },
          ]}
          answer={<>10 20 21 30 31 32.</>}
          check={<><M>{r`1 + 2 + 3 = 6`}</M> numbers. If the right-hand <code>for</code> were the outer one, <code>range(a)</code> would use an <code>a</code> that doesn&rsquo;t exist yet.</>}
          trap={<>Reading from right to left, because the front of a comprehension comes last. That&rsquo;s only true of the expression at the front.</>}
        />

        <Worked
          n={3}
          verify="11, 15, 1"
          title="Where was it paused?"
          technique="keep the local names of every generator separately"
          given={<>What three numbers are printed? <Snippet>{w3}</Snippet></>}
          read={<>A generator that never ends. It&rsquo;s fine, as long as nobody asks for everything.</>}
          plan={<>Follow <code>it</code> through four requests. Then ask what <code>g()</code> on the last line makes.</>}
          steps={[
            { do: <>What does the generator hand out? It starts at 1, and each value is twice the last one plus 1.</>, math: r`1, \; 3, \; 7, \; 15, \; 31, \; \dots` },
            { do: <><code>a</code> asks <code>it</code> for three values: 1, 3 and 7. <code>sum(a)</code> adds them.</>, math: r`1 + 3 + 7 = 11` },
            { do: <><code>b</code> asks <code>it</code> for one more. It was paused after the 7, so the next is 15.</> },
            { do: <><code>c</code> calls <code>g()</code> once more. That makes a new generator, which starts from the beginning. Its first value is 1.</> },
          ]}
          answer={<>11, 15 and 1.</>}
          check={<>The values are <M>{r`2^k - 1`}</M>: 1, 3, 7, 15.</>}
          trap={<>Starting <code>it</code> again from 1 for <code>b</code>. A pause isn&rsquo;t a restart.</>}
        />

        <Worked
          n={4}
          verify="8, 73"
          title="Counting work with a loop else"
          technique="separate the cases by how the loop ends"
          given={<>What two numbers are printed? <Snippet>{w4}</Snippet></>}
          read={<><code>count</code> goes up when the inner loop was never broken, so it counts primes. <code>tests</code> counts divisions.</>}
          plan={<>For a prime every <code>d</code> is tried: <M>{r`n - 2`}</M> tests. For the others it stops at the smallest divisor <M>d</M>: <M>{r`d - 1`}</M> tests.</>}
          parts={[
            {
              title: <>What does <code>count</code> count?</>,
              steps: [
                { do: <>The <code>else</code> of the inner loop runs if there was no <code>break</code>. So <code>n</code> had no divisor from 2 to <M>{r`n - 1`}</M>: it’s a prime.</>, math: r`2, 3, 5, 7, 11, 13, 17, 19` },
              ],
              so: <>8</>,
            },
            {
              title: <>What does <code>tests</code> count?</>,
              steps: [
                { do: <>It counts how many <code>d</code> are tried. For a prime, all of them, from 2 to <M>{r`n - 1`}</M>. That’s <M>{r`n - 2`}</M> tests.</>, math: r`0 + 1 + 3 + 5 + 9 + 11 + 15 + 17 = 61` },
                { do: <>For the others the loop stops at the smallest divisor. The even numbers from 4 to 18 stop at <M>{r`d = 2`}</M>, after one test. There are 8 of them.</>, math: r`8 \cdot 1 = 8` },
                { do: <>9 and 15 stop at <M>{r`d = 3`}</M>, after two tests.</>, math: r`2 \cdot 2 = 4` },
                { do: <>Add everything.</>, math: r`61 + 8 + 4 = 73` },
              ],
              so: <>73</>,
            },
          ]}
          answer={<>8 primes, 73 tests.</>}
          check={<>From 2 to 19 there are 18 numbers: 8 primes, 8 even ones and 2 more. All counted.</>}
          trap={<>Reading the <code>else</code> as belonging to the <code>if</code>. Then it would run after every failed test.</>}
        />

        <Proof title="when exactly a generator does its work" color={IRIS}>
          <p>In <code>(f(x) for x in v if test(x))</code> three things happen at three different times:</p>
          <ol>
            <li><strong>At once, when the line runs:</strong> <code>v</code> is looked up. Later changes to the <em>name</em> <code>v</code> don&rsquo;t matter.</li>
            <li><strong>At each request:</strong> items are taken from <code>v</code> and tested until one passes. Then <code>f(x)</code> is worked out.</li>
            <li><strong>Every other name</strong> in <code>f</code> or <code>test</code> is looked up at that moment, not at the start.</li>
          </ol>
          <p>So if the first item that passes is the <M>k</M>-th in <code>v</code>, the first request costs</p>
          <MathBlock>{r`k \text{ tests} + 1 \text{ call of } f,`}</MathBlock>
          <p>
            however long <code>v</code> is. That&rsquo;s why <code>any(x &gt; 100 for x in v)</code> can stop at the first hit, while <code>any([x &gt; 100 for x in v])</code> builds the whole list before{" "}
            <code>any</code> gets to see it.
          </p>
        </Proof>

        <h2>What the third band is testing</h2>
        <p>
          Two things: counting pairs without listing them, and knowing <em>when</em> something is looked up. If the output surprises you, ask what each name meant at the moment the work was done.
        </p>
        <Practice accent={IRIS} problems={LOOP_PROBLEMS} />

        <PrevNext
          prev={{ href: "/learn/programming-and-algorithms/lists-sets-and-dictionaries", label: "Lists, sets and dictionaries" }}
          next={{ href: "/learn/programming-and-algorithms/arguments-and-errors", label: "Arguments and errors" }}
        />
        <p style={{ fontSize: 13.5, color: "var(--muted)" }}>
          Training on data that doesn&rsquo;t fit in memory uses the same idea, one small batch at a time:{" "}
          <Link href="/learn/linear-regression/batch-vs-sgd" style={link}>stochastic and mini-batch gradient descent</Link>.
        </p>
      </div>
    </article>
  );
}

const HELPERS = [
  ["enumerate(v)", "pairs (0, first), (1, second), …"],
  ["zip(a, b)", "pairs taken side by side. It stops when the shorter one runs out"],
  ["sorted(v, key=f)", "a new list, ordered by f(x). Ties keep their order. reverse=True turns it round"],
  ["map(f, v), filter(f, v)", "f(x) for every x, and the x for which f(x) is true. Both wait to be asked"],
  ["any(…), all(…)", "stop at the first true one, and at the first false one"],
  ["min(v, key=f)", "the x with the smallest f(x), not the smallest value of f"],
];

const w1 = `print(sum(x * x for x in range(10) if x % 3 == 1))`;

const w2 = `print(*[10 * a + b for a in (1, 2, 3) for b in range(a)])`;

const w3 = `def g():
    x = 1
    while True:
        yield x
        x = 2 * x + 1

it = g()
a = [next(it) for _ in range(3)]
b = next(it)
c = next(g())
print(sum(a), b, c)`;

const w4 = `count = tests = 0
for n in range(2, 20):
    for d in range(2, n):
        tests += 1
        if n % d == 0:
            break
    else:
        count += 1
print(count, tests)`;

const codeLoops = `# 1. a generator makes one value at a time
def up_to(n):
    for i in range(1, n + 1):
        print("make", i)
        yield i

for x in up_to(10):
    if x * x > 5:
        break
print("stopped at", x)

# 2. the helpers
names = ["Ana", "Bo", "Cy"]
ages = [31, 25, 40]
age = dict(zip(names, ages))
print(age)
for i, name in enumerate(names):
    print(i, name)

def age_of(name):
    return age[name]
print("by age:  ", sorted(names, key=age_of))
print("youngest:", min(names, key=age_of))

# 3. two loops in a comprehension, read from left to right
print([x for row in [[1, 2], [3], []] for x in row])

# 4. the else belongs to the for, and runs only if there was no break
for n in [9, 7]:
    for d in range(2, n):
        if n % d == 0:
            print(n, "is", d, "x", n // d)
            break
    else:
        print(n, "has no divisor")`;

const outLoops = `make 1
make 2
make 3
stopped at 3
{'Ana': 31, 'Bo': 25, 'Cy': 40}
0 Ana
1 Bo
2 Cy
by age:   ['Bo', 'Ana', 'Cy']
youngest: Bo
[1, 2, 3]
9 is 3 x 3
7 has no divisor`;
