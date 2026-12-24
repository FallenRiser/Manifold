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
import { TraceLab } from "@/components/labs/TraceLab";
import { CallTreeLab } from "@/components/labs/CallTreeLab";
import { PYTHON_SETUP } from "@/lib/runtimeSetup";
import { RECURSION_PROBLEMS } from "@/content/algorithms/recursion";

export const metadata = {
  title: "Reading recursion — Manifold",
  description:
    "A function that calls itself looks like a riddle until you trust it. How to read one without tracing it, what the stack holds, and how to count the calls. With two stepping labs, four worked examples and fourteen problems.",
};

const SKY = "var(--c-metrics)";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const r = String.raw;

export default function RecursionPage() {
  return (
    <article>
      <LessonHeader
        chips={[{ label: "Reading Python", color: SKY }, { label: "Core idea", color: SKY }]}
        time="about 45 minutes, and the practice is most of it"
        title={<>Reading recursion</>}
        intro={<>You&rsquo;re in a queue and want to know your place in it. Ask the person in front for theirs and add one. They do the same. That&rsquo;s
          recursion, and nobody in the queue had to understand all of it.</>}
      />

      <div className="lesson">
        <h2>Trust the smaller call</h2>
        <p>
          A recursive function calls itself on a smaller problem. It always has two parts: a <strong>base case</strong> that answers at once (the person at
          the front says &ldquo;1&rdquo;), and a <strong>step</strong> that uses the answer to a smaller case.
        </p>
        <Snippet>{`def fact(n):
    if n == 0:
        return 1               # base case
    return n * fact(n - 1)     # step`}</Snippet>
        <p>
          Beginners try to follow every call at once and get lost. Don&rsquo;t. Read it in three questions:
        </p>
        <ol>
          <li><strong>What does it claim to return?</strong> Say it in words: &ldquo;the product of 1 to <M>n</M>&rdquo;.</li>
          <li><strong>If the smaller call is right, is this one?</strong> <M>{r`n \times (\text{product of 1 to } n-1)`}</M>. Yes.</li>
          <li><strong>Does it always reach a base case?</strong> <M>n</M> drops by one each time and stops at 0. Yes.</li>
        </ol>
        <p>Three yeses, and you know what it returns for every <M>n</M>. This is proof by induction, wearing work clothes.</p>

        <h2>What Python does while it waits</h2>
        <p>
          <code>fact(3)</code> can&rsquo;t finish until <code>fact(2)</code> does. So Python sets it aside, with its own copy of <code>n</code>, and starts the
          next. The calls that are set aside form a pile called the <strong>stack</strong>. The last one added is the first to finish.
        </p>
        <LabFrame
          accent={SKY}
          tryThis={<>Step until <code>n</code> is 0 and count the frames. Then keep going and watch them disappear. In the second program, predict what gets
            printed first.</>}
          insight={<>Nothing is multiplied on the way down. All the work in <code>fact</code> happens on the way back, one frame at a time. In the second
            program the print comes <em>after</em> the call, so the deepest call prints first, and 6 comes out as 110, its binary digits in the right
            order.</>}
        >
          <TraceLab cases={["factorial", "reverse"]} accent={SKY} />
        </LabFrame>
        <p>
          That gives you a rule for output questions. <strong>Work before the recursive call happens on the way down, in order. Work after it happens on the
          way back, in reverse.</strong>
        </p>

        <h2>Counting calls</h2>
        <p>
          With one recursive call per step, the calls form a line: <code>fact(n)</code> makes <M>{r`n + 1`}</M> of them, base case included. With two, they
          form a tree, and it grows fast.
        </p>

        <PredictPrompt
          accent={SKY}
          prompt={<><code>f(n) = f(n − 1) + f(n − 2)</code>, stopping at 1. How many calls does <code>f(6)</code> make altogether?</>}
          options={["7", "13", "25", "64"]}
          nudge="Locked in. Set the lab to “two calls” and f(6), then run it all."
        />

        <LabFrame
          accent={SKY}
          tryThis={<>Step through <code>f(4)</code> with two calls and watch &ldquo;on the stack now&rdquo;. Then slide up to 6. Which arguments keep coming
            back in the same colour?</>}
          insight={<>The stack is never more than one path deep, even when the tree is huge. And the tree is mostly repeats: <code>f(2)</code> is worked out
            five separate times inside <code>f(6)</code>. Remember each answer and the tree collapses to a line. That&rsquo;s all that dynamic programming
            is.</>}
        >
          <CallTreeLab accent={SKY} />
        </LabFrame>

        <p>
          To count calls on paper, don&rsquo;t draw the tree. The count obeys its own recurrence: <em>one for this call, plus the counts of the calls it
          makes</em>. For the function above, <M>{r`C(n) = 1 + C(n-1) + C(n-2)`}</M>. Fill in a table from the bottom:
        </p>
        <MathBlock>{r`\begin{array}{c|ccccccc} n & 0 & 1 & 2 & 3 & 4 & 5 & 6 \\ \hline C(n) & 1 & 1 & 3 & 5 & 9 & 15 & 25 \end{array}`}</MathBlock>
        <CodeBlock setup={PYTHON_SETUP} fromScratch={codeCalls} />
        <CodeOutput>{outCalls}</CodeOutput>

        <Callout color={SKY} title="Time is the tree, memory is the path">
          <p style={{ marginBottom: 0 }}>
            How long it takes depends on all the calls. How much memory it needs depends on the most calls waiting at once, which is the depth. Two calls per
            step can mean exponential time with only linear memory. Python stops at about 1,000 frames by default, so a plain recursion over a long list
            fails on depth long before it&rsquo;s slow.
          </p>
        </Callout>

        <h2>Four worked examples</h2>

        <Worked
          n={1}
          verify="19, 5"
          title="Steps of two"
          technique="unroll a one-call recursion into a sum"
          given={<>What number is printed, and how many calls of <code>f</code> are made? <Snippet>{w1}</Snippet></>}
          read={<>One call per step, so it unrolls into a sum. The base case catches everything at or below 0.</>}
          plan={<>List the arguments until the base case, then add up what each call contributes.</>}
          steps={[
            { why: <>Arguments: 7, 5, 3, 1, −1. That&rsquo;s five calls.</> },
            { math: r`7 + 5 + 3 + 1 + 3 = 19`, why: <>The last 3 is the base case&rsquo;s own value.</> },
          ]}
          answer={<>19, with 5 calls.</>}
          check={<>For an even start, <code>f(6)</code> is <M>{r`6 + 4 + 2 + 3 = 15`}</M>. Both stop, because the test is <code>&lt;= 0</code> and not <code>== 0</code>.</>}
          trap={<>Stopping at 1 and forgetting the call on −1, along with the 3 it returns.</>}
        />

        <Worked
          n={2}
          verify="5, 4, 3, 2, 1"
          title="What does this function do?"
          technique="assume it works on the halves, then say what the last line makes of them"
          given={<>What five numbers are printed, in order? <Snippet>{w2}</Snippet></>}
          read={<>It splits a list and joins the parts back, with the second part first.</>}
          plan={<>Guess what it returns, and check the guess with the three questions. That&rsquo;s much quicker than tracing.</>}
          steps={[
            { why: <>Guess: it returns the list reversed.</> },
            { why: <>Base case: a list of 0 or 1 items is its own reverse. True.</> },
            { why: <>Step: if both halves come back reversed, then the reversed back half followed by the reversed front half is the whole list
              reversed. True.</> },
          ]}
          answer={<>5, 4, 3, 2, 1.</>}
          check={<>Try the smallest real case: <code>[1, 2]</code> splits into <code>[1]</code> and <code>[2]</code>, and comes back as <code>[2, 1]</code>.</>}
          trap={<>Thinking that only the two halves swap, which would give 3, 4, 5, 1, 2. The recursion swaps inside the halves as well.</>}
        />

        <Worked
          n={3}
          verify="13, 25"
          title="Value and number of calls"
          technique="two rows of a table: one for the value, one for the count"
          given={<>What number is printed, and how many calls of <code>f</code> are made? <Snippet>{w3}</Snippet></>}
          read={<>Two calls per step. The tree has 25 circles, so don&rsquo;t draw it.</>}
          plan={<>Fill in both rows from <M>{r`n = 0`}</M> up. The value adds the two before it. The count does too, plus one.</>}
          steps={[
            { math: r`1,\ 1,\ 2,\ 3,\ 5,\ 8,\ 13`, why: <>Values for <M>{r`n = 0`}</M> to 6.</> },
            { math: r`1,\ 1,\ 3,\ 5,\ 9,\ 15,\ 25`, why: <>Calls: <M>{r`C(6) = 1 + 15 + 9 = 25`}</M>.</> },
          ]}
          answer={<>13, with 25 calls.</>}
          check={<>Every leaf returns 1, so the value 13 counts the leaves. A tree with 13 leaves where each split makes two has 12 inner nodes, and{" "}
            <M>{r`13 + 12 = 25`}</M>.</>}
          trap={<>Counting only the different arguments, 7. That&rsquo;s how many calls there <em>would</em> be if the answers were remembered.</>}
        />

        <Worked
          n={4}
          verify="1, 2, 1, 3, 1, 2, 1"
          title="A print between two calls"
          technique="write the output of the small case, then paste it into the next"
          given={<>What seven numbers are printed, in order? <Snippet>{w4}</Snippet></>}
          read={<>Everything the first inner call prints, then <code>n</code>, then everything the second prints.</>}
          plan={<>Build the output for <code>t(1)</code>, then <code>t(2)</code>, then <code>t(3)</code>, pasting as you go.</>}
          steps={[
            { why: <><code>t(1)</code> prints: 1.</> },
            { why: <><code>t(2)</code> prints <em>t(1)</em>, 2, <em>t(1)</em>: 1 2 1.</> },
            { why: <><code>t(3)</code> prints <em>t(2)</em>, 3, <em>t(2)</em>: 1 2 1 3 1 2 1.</> },
          ]}
          answer={<>1 2 1 3 1 2 1.</>}
          check={<>The length follows <M>{r`L(n) = 2L(n-1) + 1`}</M>: 1, 3, 7. And 3 is printed exactly once.</>}
          trap={<>Starting with 3. The print comes <em>after</em> the first inner call, so 3 has to wait for all of <code>t(2)</code>.</>}
        />

        <Proof title="why two calls per step means exponential time" color={SKY}>
          <p>
            Let <M>{r`C(n)`}</M> be the number of calls for <code>f(n)</code>, so <M>{r`C(n) = 1 + C(n-1) + C(n-2)`}</M>. Since{" "}
            <M>{r`C(n-1) \ge C(n-2)`}</M>,
          </p>
          <MathBlock>{r`2\,C(n-2) \;\le\; C(n) \;\le\; 1 + 2\,C(n-1).`}</MathBlock>
          <p>
            The left side says the count at least doubles every <em>two</em> steps, so it&rsquo;s at least about <M>{r`2^{n/2}`}</M>. The right side says it at
            most doubles, plus one, every step, so it&rsquo;s below <M>{r`2^{n+1}`}</M>. Exponential either way.
          </p>
          <p>
            The exact form is neat. Add 1 to both sides: <M>{r`C(n) + 1 = (C(n-1) + 1) + (C(n-2) + 1)`}</M>. So <M>{r`C(n) + 1`}</M> obeys the same rule as{" "}
            <code>f</code>, starting from 2 instead of 1. That makes <M>{r`C(n) = 2f(n) - 1`}</M>. For <M>{r`n = 6`}</M>, <M>{r`2 \times 13 - 1 = 25`}</M>.
          </p>
        </Proof>

        <h2>What the third band is testing</h2>
        <p>
          Every one of these is hopeless to trace and quick to understand. Work backwards from the base case, or turn the code into a recurrence, or give a
          name to what the function computes. If you find yourself on the tenth line of a trace, stop and look for the sentence.
        </p>
        <Practice accent={SKY} problems={RECURSION_PROBLEMS} />

        <PrevNext
          prev={{ href: "/learn/programming-and-algorithms/classes-and-objects", label: <>← Classes and objects</> }}
          next={{ href: "/learn/programming-and-algorithms/growth-rates-and-recurrences", label: <>Next up · Growth rates and recurrences →</> }}
        />
        <p style={{ fontSize: 13.5, color: "var(--muted)" }}>
          A tree grown by a <Link href="/learn/decision-trees/growing-the-tree" style={link}>decision-tree learner</Link> is built by a recursion like these:
          split, then do the same to each side.
        </p>
      </div>
    </article>
  );
}

const w1 = `def f(n):
    if n <= 0:
        return 3
    return n + f(n - 2)

print(f(7))`;

const w2 = `def f(v):
    if len(v) < 2:
        return v
    m = len(v) // 2
    return f(v[m:]) + f(v[:m])

print(*f([1, 2, 3, 4, 5]))`;

const w3 = `def f(n):
    if n <= 1:
        return 1
    return f(n - 1) + f(n - 2)

print(f(6))`;

const w4 = `def t(n):
    if n == 0:
        return
    t(n - 1)
    print(n, end=" ")
    t(n - 1)

t(3)`;

const codeCalls = `calls = 0

def f(n):
    global calls
    calls += 1
    return 1 if n <= 1 else f(n - 1) + f(n - 2)

for n in (5, 10, 15, 20):
    calls = 0
    print(f"f({n}) = {f(n)}, using {calls} calls")

known = {}
def g(n):
    global calls
    calls += 1
    if n not in known:
        known[n] = 1 if n <= 1 else g(n - 1) + g(n - 2)
    return known[n]

calls = 0
print(f"g(20) = {g(20)}, using {calls} calls, with answers remembered")`;

const outCalls = `f(5) = 8, using 15 calls
f(10) = 89, using 177 calls
f(15) = 987, using 1973 calls
f(20) = 10946, using 21891 calls
g(20) = 10946, using 39 calls, with answers remembered`;
