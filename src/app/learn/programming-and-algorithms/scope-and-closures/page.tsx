import Link from "next/link";
import { LessonHeader, Callout, Proof, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { PredictPrompt } from "@/components/PredictPrompt";
import { Snippet } from "@/components/Snippet";
import { Worked } from "@/components/Worked";
import { Practice } from "@/components/Practice";
import { TraceLab } from "@/components/labs/TraceLab";
import { PYTHON_SETUP } from "@/lib/runtimeSetup";
import { SCOPE_PROBLEMS } from "@/content/algorithms/scope";

export const metadata = {
  title: "Scope and closures — Manifold",
  description:
    "Where Python looks for a name, why assigning inside a function doesn't touch the outside, and how a function can remember things after the one that made it has finished. With a stepping lab, four worked examples and fourteen problems.",
};

const SKY = "var(--c-metrics)";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };

export default function ScopePage() {
  return (
    <article>
      <LessonHeader
        chips={[{ label: "Reading Python", color: SKY }, { label: "Core idea", color: SKY }]}
        time="about 40 minutes, and the practice is most of it"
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
          accent={SKY}
          prompt={<>A loop makes three functions with <code>fs.append(lambda: i)</code>, for <code>i</code> in 0, 1, 2. Then <code>i</code> is set to 9.
            What do the three functions return?</>}
          options={["0, 1, 2", "2, 2, 2", "9, 9, 9", "An error"]}
          nudge="Locked in. Step through “Functions made in a loop” and look for the value of i inside the functions."
        />

        <LabFrame
          accent={SKY}
          tryThis={<>In &ldquo;Two counters&rdquo;, watch the box attached to each function while you call it. Then try &ldquo;Functions made in a
            loop&rdquo; and see what those functions are holding.</>}
          insight={<>Each counter keeps a <code>total</code> of its own, because <code>make</code> ran twice. The three functions from the loop keep nothing:
            there&rsquo;s only one <code>i</code>, and they go and look at it when they&rsquo;re called. A closure holds on to the <em>name</em>, not to the value
            it had.</>}
        >
          <TraceLab cases={["counter", "late", "shadow"]} accent={SKY} />
        </LabFrame>

        <h2>They look when they&rsquo;re called</h2>
        <p>
          That&rsquo;s the whole explanation of the three identical answers. There was one <code>i</code> and three functions pointing at it. To give each its
          own value, freeze it at the moment the function is made. A default argument does that, because{" "}
          <Link href="/learn/programming-and-algorithms" style={link}>defaults are worked out once</Link>, at <code>def</code> time:
        </p>
        <CodeBlock setup={PYTHON_SETUP} fromScratch={codeLate} />
        <CodeOutput>{outLate}</CodeOutput>

        <Callout color={SKY} title="Appending needs no permission">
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
            { why: <><code>f</code> assigns <code>x</code>, so it has its own. <code>f(1)</code> is <code>1 + 1 = 2</code>.</> },
            { why: <><code>g</code> only reads, so it finds the outside 4. <code>g(1)</code> is <code>4 + 1 = 5</code>.</> },
            { why: <>Nobody moved the outside name. It&rsquo;s still 4.</> },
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
            { why: <><code>a()</code> adds 1: 11. <code>a(5)</code> adds 5: 16.</> },
            { why: <>In the print, the arguments run left to right. <code>a()</code> gives 17.</> },
            { why: <><code>b()</code> uses its own <code>start</code>, 0, and gives 1.</> },
            { why: <><code>a()</code> again gives 18.</> },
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
          steps={[
            { why: <>After the loop <code>i</code> is 2. All three in the first list return 20: total 60.</> },
            { why: <>In the second list the stored defaults are 0, 1 and 2, so they return 0, 10 and 20: total 30.</> },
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
            { why: <><code>log(1)</code> and <code>log(2)</code> leave <code>seen = [1, 2]</code>.</> },
            { why: <><code>reset()</code> assigns to <code>seen</code> with no <code>nonlocal</code>. It makes a local list and throws it away.</> },
            { why: <><code>log(3)</code> appends to the same old list: <code>1 + 2 + 3 = 6</code>.</> },
          ]}
          answer={<>6.</>}
          check={<>Either <code>nonlocal seen</code> or <code>seen.clear()</code> would fix it, and then the answer would be 3.</>}
          trap={<>Trusting the name of a function. Read what it does.</>}
        />

        <Proof title="why closures look late instead of copying" color={SKY}>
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
        <Practice accent={SKY} problems={SCOPE_PROBLEMS} />

        <PrevNext
          prev={{ href: "/learn/programming-and-algorithms/arguments-and-errors", label: <>← Arguments and errors</> }}
          next={{ href: "/learn/programming-and-algorithms/classes-and-objects", label: <>Next up · Classes and objects →</> }}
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
