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
import { StackYardLab } from "@/components/labs/StackYardLab";
import { PYTHON_SETUP } from "@/lib/runtimeSetup";
import { STACK_PROBLEMS } from "@/content/algorithms/stacks";

export const metadata = {
  title: "Stacks — Manifold",
  description:
    "Last in, first out: the structure behind undo, matching brackets and sums without brackets. Which orders a stack can produce, how to read postfix, and why a loop inside a loop can still be linear. With a shunting lab, four worked examples and fourteen problems.",
};

const IRIS = "var(--c-code)";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const r = String.raw;

export default function StacksPage() {
  return (
    <article>
      <LessonHeader
        chips={["Structures", "Beginner"]}
        title={<>Stacks</>}
        intro={<>You&rsquo;re writing an email when the phone rings. Halfway through the call, someone knocks. You deal with the door, then the call, then the
          email. The last thing to interrupt you is the first thing you finish.</>}
      />

      <div className="lesson">
        <h2>The most recent unfinished thing comes first</h2>
        <p>
          That&rsquo;s a <strong>stack</strong>: a pile where you only ever touch the top. Last in, first out. It has three moves, and in Python a plain list
          already does them all, with the end of the list as the top.
        </p>
        <ul>
          <li><strong>Push:</strong> <code>s.append(x)</code> puts <code>x</code> on top.</li>
          <li><strong>Pop:</strong> <code>s.pop()</code> takes the top item off and hands it to you.</li>
          <li><strong>Peek:</strong> <code>s[-1]</code> looks at the top and leaves it there.</li>
        </ul>
        <p>
          Each one takes the same small amount of work whether the pile holds ten items or ten million, because nothing below the top moves. The price is that
          you can&rsquo;t get at anything else. To reach an item, everything on top of it has to come off first.
        </p>

        <PredictPrompt
          accent={IRIS}
          prompt={<>Wagons 1, 2 and 3 arrive in that order at a dead-end siding. Each goes in once and comes out once, whenever you like. In which order can they{" "}
            <em>not</em> leave?</>}
          options={["2 3 1", "3 2 1", "1 3 2", "3 1 2"]}
          nudge="Locked in. The lab has four wagons, and two of its orders can't be made."
        />

        <LabFrame
          accent={IRIS}
          tryThis={<>Make 2 1 4 3. Then try each of the others. Two of them can&rsquo;t be done. For each of those two, at which moment did it become hopeless?</>}
          insight={<>It&rsquo;s hopeless as soon as a wagon leaves while a wanted one is buried. When 3 leaves first, 1 and 2 are both inside with 2 on top, so
            from then on 2 must leave before 1. The orders that fail all contain the same shape: a big number, then a small one, then one in between.</>}
        >
          <StackYardLab accent={IRIS} />
        </LabFrame>

        <h2>A big, a small, a middle: the one thing a stack can&rsquo;t do</h2>
        <p>
          So the answer to the prediction is 3 1 2. And the rule works for any number of items pushed in order 1, 2, 3, …: an output order is possible{" "}
          <strong>exactly when it never has a large item, later a small one, and later still one in between</strong>. They don&rsquo;t have to be neighbours. In
          2 4 1 3, the 4, 1 and 3 do it.
        </p>
        <p>
          On paper there are two ways to test an order. Look for that pattern, or run it: push until the item you want is on top, pop it, and repeat. If the item
          you want is inside but not on top, stop. It can&rsquo;t be done.
        </p>

        <h2>Brackets: close the latest one first</h2>
        <p>
          In <code>{"[ ( ) { } ]"}</code>, each closing bracket has to match the <em>most recent</em> one that&rsquo;s still open. That&rsquo;s a stack talking.
          Push every opening bracket. On a closing one, pop, and check that the two are the same kind. The text is fine if you never pop the wrong kind, never pop
          an empty pile, and finish with nothing left. With only one kind of bracket, a counter would do. With two kinds you need to remember the order, and a
          counter would accept <code>{"[ ( ] )"}</code>.
        </p>

        <h2>Sums without brackets</h2>
        <p>
          In <strong>postfix</strong>, an operator comes after its two values: <code>3 4 +</code> means <M>{r`3 + 4`}</M>. There are no brackets and no rules about
          which operator goes first, which is why calculators and compilers like it. To work one out, read left to right. A number is pushed. An operator pops two
          values and pushes the result.
        </p>
        <p>To turn an ordinary sum into postfix by hand:</p>
        <ol>
          <li>Put brackets around every operation, in the order it&rsquo;s done. <code>2 + 3 * 4</code> becomes <code>(2 + (3 * 4))</code>.</li>
          <li>Move each operator to just before its own closing bracket, then drop the brackets: <code>2 3 4 * +</code>.</li>
        </ol>
        <p>
          The numbers never change order. A computer does the same with a stack of operators that are waiting. Numbers go straight to the output. Before an operator
          is pushed, every waiting operator that&rsquo;s at least as strong is popped to the output, back to the nearest open bracket. A closing bracket pops
          everything back to its partner. Powers are the one exception. They group from the right, so <code>2 ^ 3 ^ 2</code> means{" "}
          <code>2 ^ (3 ^ 2)</code>, and an arriving <code>^</code> doesn&rsquo;t pop a waiting one.
        </p>
        <p>
          <strong>Prefix</strong> is the mirror image: the operator comes first, so <code>2 + 3 * 4</code> is <code>+ 2 * 3 4</code>. Move each operator to just after its{" "}
          <em>opening</em> bracket to get it. To work it out, read from right to left with the same stack. Now the first value you pop is the <em>left</em> one.
        </p>
        <CodeBlock setup={PYTHON_SETUP} fromScratch={codeStack} />
        <CodeOutput>{outStack}</CodeOutput>

        <Callout color={IRIS} title="The first one you pop is the right-hand one">
          <p style={{ marginBottom: 0 }}>
            For <code>9 4 -</code>, the pile holds 9 with 4 on top. Pop gives 4, then 9, and the answer is <M>{r`9 - 4`}</M>, not <M>{r`4 - 9`}</M>. Plus and
            times forgive you if you swap them. Minus and divide don&rsquo;t, so that&rsquo;s where the marks go.
          </p>
        </Callout>

        <h2>Waiting for something bigger</h2>
        <p>
          For each number in a list, find the next one to its right that&rsquo;s larger. Checking every pair takes <M>{r`n^2/2`}</M> looks. A stack does it in one
          pass: keep the numbers that are still waiting. When a new number arrives, it answers everything smaller than itself, and those numbers are all on top. Here is
          4, 2, 3, 1, 5:
        </p>
        <div style={{ overflowX: "auto", margin: "1.2rem 0" }}>
          <table style={{ borderCollapse: "collapse", fontSize: 14.5, minWidth: 380 }}>
            <thead>
              <tr style={{ borderBottom: "2px solid var(--border-strong)" }}><th style={cell}>Arrives</th><th style={cell}>Gets answered</th><th style={cell}>Still waiting, top on the right</th></tr>
            </thead>
            <tbody>
              {[["4", "nobody", "4"], ["2", "nobody", "4 2"], ["3", "2", "4 3"], ["1", "nobody", "4 3 1"], ["5", "1, then 3, then 4", "5"]].map((row) => (
                <tr key={row[0]} style={{ borderBottom: "1px solid var(--border)" }}>{row.map((c, i) => <td key={i} style={cell}>{c}</td>)}</tr>
              ))}
            </tbody>
          </table>
        </div>
        <p>
          The waiting pile always gets smaller towards the top, because anything smaller underneath would already have been answered. And the cost is small for a
          reason worth remembering: <strong>each item is pushed once and popped at most once</strong>. So there are at most <M>{r`2n`}</M> moves, even though the
          code has a <code>while</code> inside a <code>for</code>.
        </p>

        <h2>Four worked examples</h2>

        <Worked
          n={1}
          verify="2, 3"
          title="Which orders can leave?"
          technique="push until the wanted item is on top; stop if it's buried"
          given={<>Wagons 1 to 5 arrive in order at a siding. How many of these three orders can they leave in: 2 4 3 1 5, then 3 1 4 2 5, then 4 3 2 1 5? And for the
            first one, what&rsquo;s the most wagons in the siding at any time?</>}
          read={<>Two separate jobs. The first is a yes or no for each order. The second needs the run itself.</>}
          plan={<>Hunt for &ldquo;big, small, middle&rdquo; in each order. Then act out the first one and write down the pile.</>}
          parts={[
            {
              title: <>Which orders are possible?</>,
              steps: [
                { do: <>When a wagon leaves, all smaller ones that are still inside lie below it. So they can only leave in falling order. An order is impossible if a large number is followed by a small one, and then by one in between.</> },
                { do: <><strong>2 4 3 1 5.</strong> After the 4 come 3 and 1, in falling order. After the 2 comes the 1. That’s fine.</> },
                { do: <><strong>3 1 4 2 5.</strong> After the 3 come 1 and then 2. That’s rising: impossible.</> },
                { do: <><strong>4 3 2 1 5.</strong> After the 4 come 3, 2 and 1, falling. That’s fine.</> },
              ],
              so: <>2 orders</>,
            },
            {
              title: <>How full does the siding get?</>,
              steps: [
                { do: <>Act out the first order, and write down what’s inside.</>, why: <><Snippet>{"in 1, in 2      inside: 1 2\nout 2           inside: 1\nin 3, in 4      inside: 1 3 4\nout 4, out 3    inside: 1\nout 1           inside: nothing\nin 5, out 5     inside: nothing"}</Snippet></> },
              ],
              so: <>3 wagons</>,
            },
          ]}
          answer={<>2 orders are possible, and the first needs room for 3.</>}
          check={<>For 2 4 3 1 5, just before 4 leaves, the wagons that have arrived and not left are 1, 3 and 4. That&rsquo;s the pile, without running
            anything.</>}
          trap={<>Looking only at neighbours. In 3 1 4 2 5 the three guilty wagons aren&rsquo;t next to each other.</>}
        />

        <Worked
          n={2}
          verify="12"
          title="Two minus signs in a row"
          technique="the first value popped goes on the right"
          given={<>What is the value of <code>{w2}</code>?</>}
          read={<>Postfix, so there&rsquo;s nothing to decide about order. Only the pile matters.</>}
          plan={<>Write the pile after every symbol. For each minus, the value underneath comes first.</>}
          steps={[
            { do: <>Numbers go on the pile. An operator takes the top two off, and puts the result back. The lower one stands on the left.</> },
            { do: <>Read 8, 3 and 1.</>, why: <><Snippet>{"8 3 1"}</Snippet></> },
            { do: <>Read the first minus. It takes off 1 and 3. The 3 was below, so it’s <M>{r`3 - 1 = 2`}</M>.</>, why: <><Snippet>{"8 2"}</Snippet></> },
            { do: <>Read the second minus. It takes off 2 and 8. The 8 was below, so it’s <M>{r`8 - 2 = 6`}</M>.</>, why: <><Snippet>{"6"}</Snippet></> },
            { do: <>Read the 2.</>, why: <><Snippet>{"6 2"}</Snippet></> },
            { do: <>Read the times: <M>{r`6 \cdot 2 = 12`}</M>.</>, why: <><Snippet>{"12"}</Snippet></> },
          ]}
          answer={<>12.</>}
          check={<>With brackets it&rsquo;s <M>{r`(8 - (3 - 1)) \times 2`}</M>. The pile ends with one value, as it must.</>}
          trap={<>Subtracting in the order you pop them gives <M>{r`1 - 3 = -2`}</M>, then <M>{r`-2 - 8 = -10`}</M>, then <M>{r`-20`}</M>.</>}
        />

        <Worked
          n={3}
          verify="13, 6"
          title="A stack that eats its smaller neighbours"
          technique="write the pile after each item, and find what never changes"
          given={<>What two numbers are printed? <Snippet>{w3}</Snippet></>}
          read={<>Each new number swallows everything on top that isn&rsquo;t bigger than it, and grows as it does.</>}
          plan={<>One line per item. Keep checking the <code>while</code> with the <em>new</em> value of <code>x</code>, not the one that arrived.</>}
          steps={[
            { do: <>Every new number <code>x</code> takes numbers off the top as long as they’re no larger than <code>x</code>, and adds them to itself. Then it goes on the pile.</> },
            { do: <><strong>4 comes.</strong> Nothing is there.</>, why: <><Snippet>{"pile: 4"}</Snippet></> },
            { do: <><strong>1 comes.</strong> The 4 is larger, so it stays.</>, why: <><Snippet>{"pile: 4 1"}</Snippet></> },
            { do: <><strong>2 comes.</strong> The 1 on top isn’t larger, so <code>x</code> becomes <M>{r`2 + 1 = 3`}</M>. The 4 is larger, so stop.</>, why: <><Snippet>{"pile: 4 3"}</Snippet></> },
            { do: <><strong>6 comes.</strong> The 3 isn’t larger: <code>x</code> becomes <M>{r`6 + 3 = 9`}</M>. The 4 isn’t larger than 9 either: <code>x</code> becomes <M>{r`9 + 4 = 13`}</M>.</>, why: <><Snippet>{"pile: 13"}</Snippet></> },
            { do: <><strong>3 comes.</strong> The 13 is larger.</>, why: <><Snippet>{"pile: 13 3"}</Snippet></> },
            { do: <><strong>The last 3 comes.</strong> The 3 on top isn’t larger, because equal counts too. <code>x</code> becomes <M>{r`3 + 3 = 6`}</M>. The 13 is larger.</>, why: <><Snippet>{"pile: 13 6"}</Snippet></> },
          ]}
          answer={<>13 and 6.</>}
          check={<>Nothing is ever lost, only merged. The list adds up to 19, and so does <M>{r`13 + 6`}</M>.</>}
          trap={<>Comparing 4 with the original 6 and stopping there, or treating <code>&lt;=</code> as <code>&lt;</code> and leaving the two 3s apart.</>}
        />

        <Worked
          n={4}
          verify="8, 4"
          title="From an ordinary sum to postfix"
          technique="an operator waits until something weaker, or a closing bracket, comes along"
          given={<>Turn <code>{w4}</code> into postfix with a stack of waiting operators, and work it out. What is the value, and what&rsquo;s the most symbols on the
            operator stack at once, counting an open bracket as a symbol?</>}
          read={<>The value is easy to get either way. The height of the stack needs the real procedure.</>}
          plan={<>Three columns in your head: the symbol, the waiting stack, the output so far.</>}
          parts={[
            {
              title: <>The postfix form</>,
              steps: [
                { do: <>Numbers go straight to the output. An operator waits on the stack until one comes that isn’t stronger. A bracket waits until it’s closed.</>, math: r`\begin{array}{l|l|l} \text{read} & \text{waiting} & \text{output so far} \\ \hline 2 \;+\; 3 \;* & + \;* & 2\;3 \\ ( \;7\; - \;4 & + \;* \;( \;- & 2\;3\;7\;4 \\ ) & + \;* & 2\;3\;7\;4\;- \\ - & - & 2\;3\;7\;4\;-\;*\;+ \\ 6 \;/\; 2 & - \;/ & 2\;3\;7\;4\;-\;*\;+\;6\;2 \end{array}`, why: <>In the fourth row a minus comes. The <code>*</code> is stronger and the <code>+</code> is equally strong, so both leave before it.</> },
                { do: <>At the end, the rest leaves from the top: first <code>/</code>, then <code>-</code>.</>, why: <><Snippet>{"2 3 7 4 - * + 6 2 / -"}</Snippet></> },
              ],
              so: <>The stack was tallest in the second row, with 4 symbols.</>,
            },
            {
              title: <>The value</>,
              steps: [
                { do: <>Work out the ordinary form.</>, math: r`2 + 3 \cdot (7 - 4) - 6 : 2 = 2 + 9 - 3 = 8` },
              ],
              so: <>8</>,
            },
          ]}
          answer={<>8, with 4 on the stack at most.</>}
          check={<>Five operators and six numbers, one more number than operators. That&rsquo;s always so, because each operator turns two values into one.</>}
          trap={<>Leaving the <code>+</code> waiting when the second minus arrives. Equal strength pops too. Otherwise <code>9 - 4 - 2</code> would come out as{" "}
            <M>{r`9 - (4 - 2)`}</M>.</>}
        />

        <Proof title="the pattern is the whole story, and how many orders there are" color={IRIS}>
          <p>
            <strong>A pattern can&rsquo;t happen.</strong> Take <M>{r`a < b < c`}</M> and suppose <M>c</M> leaves, later <M>a</M>, later still <M>b</M>. When{" "}
            <M>c</M> left, <M>a</M> and <M>b</M> had already arrived and neither had gone. So both were inside, and <M>b</M>, which came later, was above{" "}
            <M>a</M>. Then <M>b</M> has to leave before <M>a</M>, which contradicts the order.
          </p>
          <p>
            <strong>No pattern means it works.</strong> Use the simple method: push until the wanted item is on top, pop it, repeat. Suppose it gets stuck. Then the
            wanted item <M>a</M> is inside with some <M>{r`b > a`}</M> above it, and <M>b</M> is wanted later. Why was <M>b</M> pushed already? We only push to reach a
            wanted item, so some <M>c</M> that came after <M>b</M> has already left. So <M>c</M>, then <M>a</M>, then <M>b</M>, with <M>{r`a < b < c`}</M>. That&rsquo;s
            the pattern. No pattern, no getting stuck.
          </p>
          <p>
            <strong>How many orders?</strong> Call it <M>{r`C_n`}</M> for <M>n</M> items, and look at item 1. Whatever arrives while it&rsquo;s inside sits above it and has to leave
            first. So if item 1 leaves in place <M>k</M>, the ones before it are exactly 2 to <M>k</M>. They can do that in <M>{r`C_{k-1}`}</M> ways. The other <M>{r`n - k`}</M> come after it, in{" "}
            <M>{r`C_{n-k}`}</M> ways. Adding over all the places,
          </p>
          <MathBlock>{r`C_n = C_0C_{n-1} + C_1C_{n-2} + \cdots + C_{n-1}C_0, \qquad C_0 = 1.`}</MathBlock>
          <p>
            That gives 1, 2, 5, 14, 42, … for 1, 2, 3, 4, 5 items. These are the <strong>Catalan numbers</strong>, <M>{r`\frac{1}{n+1}\binom{2n}{n}`}</M>. So of the 24 orders
            of four wagons, 14 can be made and 10 can&rsquo;t.
          </p>
        </Proof>

        <h2>What the third band is testing</h2>
        <p>
          Tracing works on short lists and collapses on long ones. Freeze the pile at the one moment that matters and ask what&rsquo;s already decided. Or stop following
          the pile and follow a single item, or only the height. One of those makes each of the four short.
        </p>
        <Practice accent={IRIS} problems={STACK_PROBLEMS} />

        <PrevNext
          prev={{ href: "/learn/programming-and-algorithms/growth-rates-and-recurrences", label: "Growth rates and recurrences" }}
          next={{ href: "/learn/programming-and-algorithms/queues-and-deques", label: "Queues and deques" }}
        />
        <p style={{ fontSize: 13.5, color: "var(--muted)" }}>
          Training a network is last in, first out too: the forward pass stores each layer&rsquo;s results, and{" "}
          <Link href="/learn/backpropagation/the-backward-pass" style={link}>the backward pass</Link> uses them up starting from the latest.
        </p>
      </div>
    </article>
  );
}

const cell: React.CSSProperties = { textAlign: "left", padding: "8px 18px 8px 0", verticalAlign: "top", lineHeight: 1.55 };

const w1 = `2 4 3 1 5, 3 1 4 2 5, 4 3 2 1 5`;

const w2 = `8 3 1 - - 2 *`;

const w3 = `s = []
for x in [4, 1, 2, 6, 3, 3]:
    while s and s[-1] <= x:
        x += s.pop()
    s.append(x)
print(*s)`;

const w4 = `2 + 3 * (7 - 4) - 6 / 2`;

const codeStack = `PARTNER = {")": "(", "]": "[", "}": "{"}

def matched(text):
    waiting = []
    for c in text:
        if c in "([{":
            waiting.append(c)
        elif c in PARTNER:
            if not waiting or waiting.pop() != PARTNER[c]:
                return False                 # nothing open, or the wrong kind
    return not waiting                       # anything left was never closed

def postfix(text):
    pile = []
    for t in text.split():
        if t in "+-*":
            right = pile.pop()               # the top one is the right-hand one
            left = pile.pop()
            pile.append({"+": left + right, "-": left - right, "*": left * right}[t])
        else:
            pile.append(int(t))
    return pile

for text in ("[(){}]", "[(])", "((x)", "x)"):
    print(f"{text:<8} {matched(text)}")

print(postfix("9 4 -"), postfix("2 3 4 * +"), postfix("2 3 + 4 *"))`;

const outStack = `[(){}]   True
[(])     False
((x)     False
x)       False
[5] [14] [20]`;
