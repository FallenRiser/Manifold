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
import { PYTHON_SETUP } from "@/lib/runtimeSetup";
import { ARGUMENT_PROBLEMS } from "@/content/algorithms/arguments";

export const metadata = {
  title: "Arguments and errors — Manifold",
  description:
    "How a call fills in its parameters, and the two ways a call can end: with a value, or with an error that somebody else has to catch. Defaults, *args and **kwargs, try, except, else and finally. With a stepping lab, four worked examples and fourteen problems.",
};

const IRIS = "var(--c-code)";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const cell: React.CSSProperties = { textAlign: "left", padding: "9px 18px 9px 0", verticalAlign: "top", lineHeight: 1.6 };
const r = String.raw;

export default function ArgumentsPage() {
  return (
    <article>
      <LessonHeader
        chips={["Reading Python", "Beginner"]}
        title={<>Arguments and errors</>}
        intro={<>You order a pizza: a size, and as many toppings as you like. Back comes a pizza, or a phone call to say that the oven is broken. A Python function works in just that
          way.</>}
      />

      <div className="lesson">
        <h2>One way in: filling the parameters</h2>
        <p>The names in the brackets of a <code>def</code> are empty places. A call fills them in this order:</p>
        <ol>
          <li><strong>By position.</strong> The first value goes to the first name, and so on.</li>
          <li><strong>By name.</strong> <code>f(1, sauce=&quot;pesto&quot;)</code> puts a value straight where it belongs. Named ones come after the positional ones.</li>
          <li><strong>By default.</strong> A place that&rsquo;s still empty takes its default, if it has one.</li>
        </ol>
        <p>
          At the end every place must have been filled <strong>exactly once</strong>. A missing value, an extra one, or a place filled twice is a <code>TypeError</code>, and the function never starts.
        </p>
        <p>
          Two kinds of place can take any number. <code>*rest</code> collects the extra positional values in a tuple, and <code>**named</code> collects the extra named ones in a dictionary. A parameter
          that stands <em>after</em> <code>*rest</code> can only be reached by name. In a call, the same stars do the opposite: <code>f(*[1, 2])</code> spreads the list out into{" "}
          <code>f(1, 2)</code>.
        </p>

        <h2>The ordinary way out: return</h2>
        <p>
          <code>return</code> ends the function on the spot, even in the middle of a loop. <code>return a, b</code> hands back one tuple, which <code>x, y = f()</code> takes apart. A function
          that reaches its end without a <code>return</code> gives <code>None</code>. That&rsquo;s why <code>print(v.sort())</code> prints <code>None</code>: sorting happened, and nothing came back.
        </p>

        <h2>The other way out: an error</h2>
        <p>
          When something can&rsquo;t be done, Python <strong>raises</strong> an error. The current line is dropped. Python looks for an <code>except</code> around it that fits. If there&rsquo;s none in this
          function, the whole call is dropped as well, and the search goes on in the caller, and in <em>its</em> caller, until somebody catches it. If nobody does, the program stops.
        </p>
        <Snippet>{`try:
    risky()
except ValueError:       # only for this kind of error, or a more special one
    fix_it()
else:                    # only if nothing was raised
    carry_on()
finally:                 # always, whatever happened
    tidy_up()`}</Snippet>

        <PredictPrompt
          accent={IRIS}
          prompt={<>A <code>try</code> block says <code>return x</code>, and there&rsquo;s a <code>finally</code> underneath. Does the <code>finally</code> still run?</>}
          options={["No, return leaves at once", "Yes, before the function is left", "Only if there was an error"]}
          nudge="Locked in. In the lab, watch what happens on the way out of the call."
        />

        <LabFrame
          accent={IRIS}
          tryThis={<>Step through each program and say which line comes next before you press the button. In the third one, count how many calls the error leaves before somebody catches it.</>}
          insight={<>The lines after the one that failed are skipped, however harmless they are. <code>finally</code> runs every time. And in the third program the <code>except</code> in{" "}
            <code>inner</code> is no help, because it waits for another kind of error. So two calls are abandoned, and <code>y + 1</code> is never reached.</>}
        >
          <TraceLab cases={["caught", "smooth", "escapes"]} accent={IRIS} />
        </LabFrame>

        <p>
          So the answer is yes: <code>finally</code> runs even when a <code>return</code> is on its way out. Files get closed there for just that reason.
        </p>

        <h2>The errors worth knowing by name</h2>
        <div style={{ overflowX: "auto", margin: "1.2rem 0" }}>
          <table style={{ borderCollapse: "collapse", fontSize: 14.5, minWidth: 460 }}>
            <thead>
              <tr style={{ borderBottom: "2px solid var(--border-strong)" }}><th style={cell}>Error</th><th style={cell}>What you did</th></tr>
            </thead>
            <tbody>
              {ERRORS.map(([a, b], i) => (
                <tr key={a} style={i < ERRORS.length - 1 ? { borderBottom: "1px solid var(--border)" } : undefined}><td style={cell}><code>{a}</code></td><td style={cell}><code>{b}</code></td></tr>
              ))}
            </tbody>
          </table>
        </div>
        <p>
          Errors are organised in families. <code>IndexError</code> and <code>KeyError</code> are both kinds of <code>LookupError</code>, and nearly everything is an <code>Exception</code>. An{" "}
          <code>except</code> for a family catches all its members. The clauses are tried from top to bottom and only the first one that fits is used, so put the special ones first.
        </p>
        <CodeBlock setup={PYTHON_SETUP} fromScratch={codeCalls} />
        <CodeOutput>{outCalls}</CodeOutput>

        <Callout color={IRIS} title="A bare except hides your own typos">
          <p style={{ marginBottom: 0 }}>
            <code>except:</code> with nothing after it catches everything, including the <code>NameError</code> from a misspelled word inside the <code>try</code>. The program runs, the answer is wrong, and
            nothing tells you. Catch the one error you expect, around the one line that can cause it.
          </p>
        </Callout>

        <h2>Four worked examples</h2>

        <Worked
          n={1}
          verify="21, 31, 231"
          title="Who ends up where?"
          technique="fill in the places first, and only then run the body"
          given={<>What three numbers are printed? <Snippet>{w1}</Snippet></>}
          read={<>Three calls of one function, with one, two and four values.</>}
          plan={<>For each call write down a, b and c. Then work out the line.</>}
          steps={[
            { do: <><strong><code>f(1)</code></strong> fills only <code>a</code>. So <code>b</code> takes its default 2, and nothing is left over for <code>c</code>.</>, math: r`1 + 10 \cdot 2 + 100 \cdot 0 = 21` },
            { do: <><strong><code>f(1, 3)</code></strong> fills <code>a</code> and <code>b</code>. Again nothing is left for <code>c</code>.</>, math: r`1 + 10 \cdot 3 + 100 \cdot 0 = 31` },
            { do: <><strong><code>f(1, 3, 5, 7)</code></strong> has two values left over. The star collects them: <code>c = (5, 7)</code>. The function only asks how many there are.</>, math: r`1 + 10 \cdot 3 + 100 \cdot 2 = 231` },
          ]}
          answer={<>21, 31 and 231.</>}
          check={<>The hundreds digit is the number of extras: 0, 0, 2.</>}
          trap={<>Giving 5 and 7 to <code>c</code> as separate values. There&rsquo;s one <code>c</code>, and it&rsquo;s a tuple.</>}
        />

        <Worked
          n={2}
          verify="-1, 4"
          title="A return that comes too early"
          technique="return ends the whole function, not the round"
          given={<>This is meant to find the first even number. What two numbers are printed? <Snippet>{w2}</Snippet></>}
          read={<>Look at where the <code>return -1</code> stands. It&rsquo;s inside the loop.</>}
          plan={<>Follow the first round only. Is there any way to reach a second one?</>}
          steps={[
            { do: <><strong><code>f([3, 4, 6])</code></strong> starts with x = 3. That’s odd, so Python goes into the <code>else</code>.</>, why: <><Snippet>{"for x in v:            # x = 3\n    if x % 2 == 0:     # 3 is odd: no\n    else:\n        return -1      # the function ends here"}</Snippet>A return leaves the function at once. The 4 is never looked at.</> },
            { do: <><strong><code>f([4, 3])</code></strong> starts with x = 4. That’s even, so 4 is returned at once.</> },
          ]}
          answer={<><M>{r`-1`}</M> and 4.</>}
          check={<>Both branches return, so this loop can never make a second round. It only ever tests the first item.</>}
          trap={<>Reading what the function was <em>meant</em> to do and answering 4 and 4. The <code>return -1</code> belongs after the loop.</>}
        />

        <Worked
          n={3}
          verify="1, 2, 4, 5, 1, 3, 5"
          title="Which parts run?"
          technique="two paths: try and else, or try up to the error and except; finally on both"
          given={<>What seven numbers are printed, in order? <Snippet>{w3}</Snippet></>}
          read={<>One call that goes well and one that doesn&rsquo;t.</>}
          plan={<>Decide first whether the line with <code>{"//"}</code> fails. Then the path is fixed.</>}
          parts={[
            {
              title: <>f(2)</>,
              steps: [
                { do: <>The <code>try</code> starts and prints 1. Then <code>10 // 2</code> works, so it goes on and prints 2.</> },
                { do: <>Nothing failed. So the <code>except</code> is skipped, and the <code>else</code> prints 4.</> },
                { do: <>The <code>finally</code> runs in any case, and prints 5.</> },
              ],
              so: <>1 2 4 5</>,
            },
            {
              title: <>f(0)</>,
              steps: [
                { do: <>The <code>try</code> prints 1. Then <code>10 // 0</code> fails. The rest of the <code>try</code> is skipped, so there’s no 2.</> },
                { do: <>The error is a ZeroDivisionError, and the <code>except</code> waits for exactly that. It prints 3.</> },
                { do: <>The <code>else</code> only runs if nothing failed. So it’s skipped. The <code>finally</code> prints 5.</> },
              ],
              so: <>1 3 5</>,
            },
          ]}
          answer={<>1 2 4 5 1 3 5.</>}
          check={<>3 and 4 never appear in the same call. One of <code>except</code> and <code>else</code> runs, not both.</>}
          trap={<>Printing the 2 in the second call. It stands after the line that failed.</>}
        />

        <Worked
          n={4}
          verify="5, 0, 3, -1"
          title="An error on its way up"
          technique="at each call ask: is there an except here that fits?"
          given={<>What four numbers are printed, in order? <Snippet>{w4}</Snippet></>}
          read={<>Both calls of <code>f</code> are finished before the outer <code>print</code> prints its two results.</>}
          plan={<>Follow <code>f(5)</code>, then <code>f(0)</code>. Remember that <code>finally</code> prints on the way out.</>}
          steps={[
            { do: <>The outer <code>print</code> needs both results first. So it calls <code>f(5)</code>, then <code>f(0)</code>, and only then prints them.</> },
            { do: <><strong><code>f(5)</code></strong> calls <code>g(5)</code>, and that calls <code>h(5)</code>. Nothing fails.</>, math: r`h(5) = 10 \mathbin{//} 5 = 2, \qquad g(5) = 2 + 1 = 3` },
            { do: <><code>f</code> returns 3. But before it leaves, the <code>finally</code> prints 5.</>, why: <>Printed so far: 5</> },
            { do: <><strong><code>f(0)</code></strong> calls <code>g(0)</code>, and that calls <code>h(0)</code>. The division fails there, and <code>h</code> has no <code>try</code>. So the error goes back to <code>g</code>.</> },
            { do: <><code>g</code> has a <code>try</code>, but it only waits for a KeyError. This is another kind, so the error goes on to <code>f</code>.</> },
            { do: <><code>f</code> waits for a ZeroDivisionError. That fits, and it returns −1. Before it leaves, the <code>finally</code> prints 0.</>, why: <>Printed so far: 5 0</> },
            { do: <>Now the outer <code>print</code> shows the two results: 3 and −1.</> },
          ]}
          answer={<>5 0 3 <M>{r`-1`}</M>.</>}
          check={<>The <code>+ 1</code> in <code>g</code> doesn&rsquo;t reach the <M>{r`-1`}</M>, because <code>g</code> never finished.</>}
          trap={<>Printing 5 3 0 <M>{r`-1`}</M>. All arguments of a call are worked out before the call is made.</>}
        />

        <Proof title="the order things happen in when you call a function" color={IRIS}>
          <p>For <code>print(f(g(2), h=k(3)))</code> Python goes through these steps, every time:</p>
          <ol>
            <li>Find out what <code>print</code> is, then what <code>f</code> is.</li>
            <li>Work out the arguments from left to right: <code>g(2)</code>, then <code>k(3)</code>. Each is finished completely before the next begins.</li>
            <li>Fill in the places of <code>f</code>. If that doesn&rsquo;t come out exactly right, raise a <code>TypeError</code> now.</li>
            <li>Run the body of <code>f</code>. Its value becomes the argument of <code>print</code>.</li>
          </ol>
          <p>
            So calls inside brackets are finished from the inside out, and side by side from left to right. If each of <M>n</M> nested calls prints something at its end, the innermost prints first. And if step 2
            raises an error, <code>f</code> is never entered, so a <code>try</code> <em>inside</em> <code>f</code> can&rsquo;t catch it:
          </p>
          <MathBlock>{r`\texttt{safe(1 / 0)} \text{ fails before } \texttt{safe} \text{ starts.}`}</MathBlock>
          <p>To protect a calculation, hand over a function that does it, such as <code>safe(lambda: 1 / 0)</code>. Then the division happens inside.</p>
        </Proof>

        <h2>What the third band is testing</h2>
        <p>
          Long chains of calls again. Ask what one call contributes, on the way in and on the way out, including when it&rsquo;s left because of an error. Then add up.
        </p>
        <Practice accent={IRIS} problems={ARGUMENT_PROBLEMS} />

        <PrevNext
          prev={{ href: "/learn/programming-and-algorithms/loops-and-comprehensions", label: "Loops, comprehensions and generators" }}
          next={{ href: "/learn/programming-and-algorithms/scope-and-closures", label: "Scope and closures" }}
        />
        <p style={{ fontSize: 13.5, color: "var(--muted)" }}>
          Every setting you give a model is an argument with a default. Knowing which defaults you&rsquo;ve silently accepted is half of{" "}
          <Link href="/learn/model-selection/the-selection-trap" style={link}>choosing its settings</Link>.
        </p>
      </div>
    </article>
  );
}

const ERRORS = [
  ["TypeError", "\"2\" + 2, or a call with the wrong number of arguments"],
  ["ValueError", "int(\"cat\"): the right type, but a value that makes no sense"],
  ["IndexError", "[1, 2][5]"],
  ["KeyError", "{\"a\": 1}[\"b\"]"],
  ["ZeroDivisionError", "1 / 0, 1 // 0, 1 % 0"],
  ["AttributeError", "(1, 2).append(3)"],
  ["NameError", "using a name that was never given a value"],
];

const w1 = `def f(a, b=2, *c):
    return a + 10 * b + 100 * len(c)

print(f(1), f(1, 3), f(1, 3, 5, 7))`;

const w2 = `def f(v):
    for x in v:
        if x % 2 == 0:
            return x
        else:
            return -1

print(f([3, 4, 6]), f([4, 3]))`;

const w3 = `def f(n):
    try:
        print(1, end=" ")
        x = 10 // n
        print(2, end=" ")
    except ZeroDivisionError:
        print(3, end=" ")
    else:
        print(4, end=" ")
    finally:
        print(5, end=" ")

f(2)
f(0)`;

const w4 = `def h(x):
    return 10 // x

def g(x):
    try:
        return h(x) + 1
    except KeyError:
        return 100

def f(x):
    try:
        return g(x)
    except ZeroDivisionError:
        return -1
    finally:
        print(x, end=" ")

print(f(5), f(0))`;

const codeCalls = `def order(size, *toppings, sauce="tomato", **extra):
    return f"{size}, {toppings}, {sauce}, {extra}"

print(order("large"))
print(order("small", "ham", "olives", sauce="pesto", cut=8))
print(order(*["medium", "basil"], **{"sauce": "none"}))

def check(text):
    try:
        return 100 // int(text)
    except ValueError:
        return "not a number"
    except ZeroDivisionError:
        return "zero"
    finally:
        print("[done]", end=" ")

for t in ("7", "seven", "0"):
    print(check(t))

try:
    order()
except TypeError as e:
    print(e)`;

const outCalls = `large, (), tomato, {}
small, ('ham', 'olives'), pesto, {'cut': 8}
medium, ('basil',), none, {}
[done] 14
[done] not a number
[done] zero
order() missing 1 required positional argument: 'size'`;
