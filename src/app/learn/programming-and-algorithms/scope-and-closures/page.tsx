import Link from "next/link";
import { LessonHeader, Callout, Proof, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { PredictPrompt } from "@/components/PredictPrompt";
import { Snippet } from "@/components/Snippet";
import { Worked } from "@/components/Worked";
import { M } from "@/components/Math";
import { Practice } from "@/components/Practice";
import { TraceLab } from "@/components/labs/TraceLab";
import { PYTHON_SETUP } from "@/lib/runtimeSetup";
import { SCOPE_PROBLEMS } from "@/content/algorithms/scope";

const r = String.raw;
export const metadata = {
  title: "Scope and closures — Manifold",
  description:
    "Where Python looks for a name, why assigning inside a function doesn't touch the outside, and how a function can remember things after the one that made it has finished. With a stepping lab, four worked examples and fourteen problems.",
};

const IRIS = "var(--c-code)";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };

export default function ScopePage() {
  return (
    <article>
      <LessonHeader
        chips={["Reading Python", "Core idea"]}
        title={<>Scope and closures</>}
        intro={<>You make three functions in a loop. Each one should remember its own number. You call all three, and they all give the same
          answer: the last one. They did remember something. It just wasn&rsquo;t what you thought.</>}
      />

      <div className="lesson">
        <h2>Where Python looks for a name</h2>
        <p>
          When a line uses a name, Python looks in the current function first. If it isn&rsquo;t there, it looks in the function that this one was{" "}
          <em>written inside</em>, then at the top level of the file, then among the built-ins such as <code>len</code>. It takes the first one it
          finds.
        </p>
        <p>
          That&rsquo;s for <em>reading</em>. Assigning is stricter: <strong>an assignment makes a name in the current function</strong>, whatever exists
          outside. So <code>x = 3</code> inside a function never touches the <code>x</code> outside it.
        </p>
        <p>
          There&rsquo;s a catch that trips up everyone once. If a function assigns to a name anywhere in its body, the name is local in the{" "}
          <em>whole</em> body. That&rsquo;s why <code>x += 1</code> fails when <code>x</code> lives outside: it tries to read a local <code>x</code> that has no
          value yet.
        </p>
        <p>
          To move an outside name on purpose, say so: <code>global x</code> for the top level, <code>nonlocal x</code> for the enclosing function.
        </p>

        <h2>A function remembers where it was born</h2>
        <p>
          A function written inside another can keep using the outer function&rsquo;s names, even after the outer one has returned. The pair, a function
          plus the names it holds on to, is called a <strong>closure</strong>.
        </p>
        <Snippet>{`def make():
    total = 0
    def add(k):
        nonlocal total
        total += k
        return total
    return add`}</Snippet>
        <p>
          Each call to <code>make()</code> creates a new <code>total</code>. Call it twice and you get two counters that know nothing about each other.
        </p>

        <PredictPrompt
          accent={IRIS}
          prompt={<>A loop makes three functions with <code>fs.append(lambda: i)</code>, for <code>i</code> in 0, 1, 2. Then <code>i</code> is set to 9.
            What do the three functions return?</>}
          options={["0, 1, 2", "2, 2, 2", "9, 9, 9", "An error"]}
          nudge="Locked in. Step through “Functions made in a loop” and look for the value of i inside the functions."
        />

        <LabFrame
          accent={IRIS}
          tryThis={<>In &ldquo;Two counters&rdquo;, watch the box attached to each function while you call it. Then try &ldquo;Functions made in a
            loop&rdquo; and see what those functions are holding.</>}
          insight={<>Each counter keeps a <code>total</code> of its own, because <code>make</code> ran twice. The three functions from the loop keep nothing:
            there&rsquo;s only one <code>i</code>, and they go and look at it when they&rsquo;re called. A closure holds on to the <em>name</em>, not to the value
            it had.</>}
        >
          <TraceLab cases={["counter", "late", "shadow"]} accent={IRIS} />
        </LabFrame>

        <h2>They look when they&rsquo;re called</h2>
        <p>
          That&rsquo;s the whole explanation of the three identical answers. There was one <code>i</code> and three functions pointing at it. To give each its
          own value, freeze it at the moment the function is made. A default argument does that, because{" "}
          <Link href="/learn/programming-and-algorithms" style={link}>defaults are worked out once</Link>, at <code>def</code> time:
        </p>
        <CodeBlock setup={PYTHON_SETUP} fromScratch={codeLate} />
        <CodeOutput>{outLate}</CodeOutput>

        <Callout color={IRIS} title="Appending needs no permission">
          <p style={{ marginBottom: 0 }}>
            <code>nonlocal</code> and <code>global</code> are about moving an arrow. If the outside name is a list and you only <code>append</code> to it, no
            arrow moves, so no declaration is needed. <code>total += 1</code> on a number does need one, because it has to point <code>total</code> at a new
            number.
          </p>
        </Callout>

        <h2>Where you&rsquo;ll meet this</h2>
        <p>
          Decorators, callbacks and the &ldquo;remember what you&rsquo;ve computed&rdquo; trick are all closures. Problem 13 builds that trick in eight lines,
          and it turns an algorithm with 177 calls into one with 11.
        </p>

        <h2>Four worked examples</h2>

        <Worked
          n={1}
          verify="2, 5, 4"
          title="Three meanings of x"
          technique="for each function, ask: does it assign to the name anywhere?"
          given={<>What are the three numbers printed? <Snippet>{w1}</Snippet></>}
          read={<>One name, two functions. One assigns to it and one only reads it.</>}
          plan={<>Decide for each function which <code>x</code> it means, and only then put numbers in.</>}
          steps={[
            { do: <><strong><code>f(1)</code>.</strong> In <code>f</code> there’s a line <code>x = ...</code>. So <code>f</code> has its own <code>x</code>, and it doesn’t touch the one outside.</>, math: r`x = 1 + 1 = 2`, why: <>It returns 2, and its own <code>x</code> is gone.</> },
            { do: <><strong><code>g(1)</code>.</strong> <code>g</code> only reads <code>x</code>. It has none of its own, so it takes the one outside. That’s still 4.</>, math: r`4 + 1 = 5` },
            { do: <><strong><code>x</code>.</strong> Nobody has changed the <code>x</code> outside.</>, why: <>4</> },
          ]}
          answer={<>2, 5 and 4.</>}
          check={<>Rename the <code>x</code> in <code>f</code> to <code>t</code>. Nothing changes, which proves that it was a separate name.</>}
          trap={<>Letting <code>f</code> change the outside <code>x</code>, which would give 2, 3, 2.</>}
        />

        <Worked
          n={2}
          verify="17, 1, 18"
          title="Two counters, called in turn"
          technique="one column per call of the outer function"
          given={<>What are the three numbers printed? <Snippet>{w2}</Snippet></>}
          read={<><code>counter</code> is called twice, so there are two separate <code>start</code>s.</>}
          plan={<>Keep a column for each counter and work left to right.</>}
          steps={[
            { do: <><code>counter</code> is called twice. Each call has its own <code>start</code>: 10 for <code>a</code>, and 0 for <code>b</code>.</> },
            { do: <>Two calls come before the <code>print</code>.</>, why: <><Snippet>{"a()       # start of a: 10 + 1 = 11\na(5)      # start of a: 11 + 5 = 16"}</Snippet></> },
            { do: <>The <code>print</code> works out its three values from left to right.</>, why: <><Snippet>{"a()       # start of a: 16 + 1 = 17\nb()       # start of b:  0 + 1 = 1\na()       # start of a: 17 + 1 = 18"}</Snippet></> },
          ]}
          answer={<>17, 1 and 18.</>}
          check={<><code>a</code> has been called four times, adding 1 + 5 + 1 + 1 = 8 to 10.</>}
          trap={<>Starting <code>a</code> again from 10 inside the print. A closure doesn&rsquo;t reset.</>}
        />

        <Worked
          n={3}
          verify="60, 30"
          title="The loop bug, and its cure"
          technique="a body looks names up late; a default freezes them early"
          given={<>What are the two numbers printed? <Snippet>{w3}</Snippet></>}
          read={<>Two lists of functions that differ by three characters.</>}
          plan={<>Work out what <code>i</code> is <em>when the functions are called</em> for the first list, and <em>when they were made</em> for the
            second.</>}
          parts={[
            {
              title: <>The first list</>,
              steps: [
                { do: <>The functions in <code>fs</code> don’t store a number. They look up <code>i</code> when they’re called.</> },
                { do: <>They’re called after the loop, and by then <code>i</code> is 2. So all three return <M>{r`2 \cdot 10 = 20`}</M>.</>, math: r`20 + 20 + 20 = 60` },
              ],
              so: <>60</>,
            },
            {
              title: <>The second list</>,
              steps: [
                { do: <>In <code>gs</code> stands <code>i=i</code>. That’s a default value, and a default is stored when the function is made. So the three keep 0, 1 and 2.</>, math: r`0 + 10 + 20 = 30` },
              ],
              so: <>30</>,
            },
          ]}
          answer={<>60 and 30.</>}
          check={<>If the first list gave three different answers, its total would be 30 as well. The gap between the two is the bug.</>}
          trap={<>Reading <code>i=i</code> as doing nothing. The left <code>i</code> is a new parameter, and the right one is the loop&rsquo;s.</>}
        />

        <Worked
          n={4}
          verify="6"
          title="The reset that doesn't"
          technique="assignment makes a local name, even when you meant the outer one"
          given={<>What number is printed? <Snippet>{w4}</Snippet></>}
          read={<><code>reset</code> looks as though it empties the list.</>}
          plan={<>Check whether <code>reset</code> changes a box or moves an arrow, and if it moves one, whose.</>}
          steps={[
            { do: <>The first two calls put 1 and 2 into the list.</>, why: <><Snippet>{"log(1)     # seen: [1]\nlog(2)     # seen: [1, 2]"}</Snippet></> },
            { do: <>Now <code>reset()</code>. It has the line <code>seen = []</code>, without a <code>nonlocal</code> above. So it makes a new name <code>seen</code> of its own, and that disappears when <code>reset</code> ends.</>, why: <><Snippet>{"reset()    # seen: [1, 2]   nothing has changed"}</Snippet></> },
            { do: <>The last call adds the 3 to the old list, and returns the sum.</>, math: r`1 + 2 + 3 = 6`, why: <><Snippet>{"log(3)     # seen: [1, 2, 3]"}</Snippet></> },
          ]}
          answer={<>6.</>}
          check={<>Either <code>nonlocal seen</code> or <code>seen.clear()</code> would fix it, and then the answer would be 3.</>}
          trap={<>Trusting the name of a function. Read what it does.</>}
        />

        <Proof title="why closures look late instead of copying" color={IRIS}>
          <p>
            Suppose the inner function copied the value of <code>total</code> when it was made. Then <code>add</code> could never keep a running sum: every
            call would start again from the copy, 0. And two inner functions made together, like <code>add</code> and <code>show</code> in problem 9,
            couldn&rsquo;t share anything.
          </p>
          <p>
            So Python stores the shared names in small <em>cells</em>. The outer call and every function made inside it point to the same cells. Reading looks
            in the cell, and <code>nonlocal</code> assignment writes to it. When the outer function returns, its cells live on for as long as some inner
            function still points to them.
          </p>
          <p>
            The loop surprise follows directly. One run of a loop is one scope, so it has one cell for <code>i</code>, and all three functions get that cell.
            Calling a function each time round makes a new scope each time, which is why <code>then(h, dbl)</code> in problem 11 works.
          </p>
        </Proof>

        <h2>What the third band is testing</h2>
        <p>
          In all four, ask one question before anything else: <em>how many separate copies of this name exist?</em> Count the calls that created them.
        </p>
        <Practice accent={IRIS} problems={SCOPE_PROBLEMS} />

        <PrevNext
          prev={{ href: "/learn/programming-and-algorithms/arguments-and-errors", label: "Arguments and errors" }}
          next={{ href: "/learn/programming-and-algorithms/classes-and-objects", label: "Classes and objects" }}
        />
      </div>
    </article>
  );
}

const w1 = `x = 4

def f(y):
    x = y + 1
    return x

def g(y):
    return x + y

print(f(1), g(1), x)`;

const w2 = `def counter(start):
    def step(by=1):
        nonlocal start
        start += by
        return start
    return step

a = counter(10)
b = counter(0)
a()
a(5)
print(a(), b(), a())`;

const w3 = `fs, gs = [], []
for i in range(3):
    fs.append(lambda: i * 10)
    gs.append(lambda i=i: i * 10)
print(sum(f() for f in fs), sum(g() for g in gs))`;

const w4 = `def tracker():
    seen = []
    def log(x):
        seen.append(x)
        return sum(seen)
    def reset():
        seen = []
    return log, reset

log, reset = tracker()
log(1)
log(2)
reset()
print(log(3))`;

const codeLate = `late = [lambda: i for i in range(3)]
frozen = [lambda i=i: i for i in range(3)]
print("looked up late   ", [f() for f in late])
print("frozen when made ", [f() for f in frozen])

def make():
    total = 0
    def add(k):
        nonlocal total
        total += k
        return total
    return add

x, y = make(), make()
x(5); x(2)
print("two counters     ", x(1), y(1))`;

const outLate = `looked up late    [2, 2, 2]
frozen when made  [0, 1, 2]
two counters      8 1`;
