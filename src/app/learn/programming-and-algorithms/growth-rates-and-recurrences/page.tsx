import Link from "next/link";
import { M, MathBlock } from "@/components/Math";
import { LessonHeader, Callout, Proof, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { PredictPrompt } from "@/components/PredictPrompt";
import { Snippet } from "@/components/Snippet";
import { Quiz } from "@/components/Quiz";
import { Worked } from "@/components/Worked";
import { Practice } from "@/components/Practice";
import { WorkLab } from "@/components/labs/WorkLab";
import { PYTHON_SETUP } from "@/lib/runtimeSetup";
import { GROWTH_PROBLEMS } from "@/content/algorithms/growth";

export const metadata = {
  title: "Growth rates and recurrences — Manifold",
  description:
    "Fast on ten rows and hopeless on ten million: how to tell in advance. Counting steps, big O and theta, nested loops that aren't quadratic, and solving recurrences by adding up levels. With a lab, four worked examples and fourteen problems.",
};

const IRIS = "var(--c-code)";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const r = String.raw;

export default function GrowthPage() {
  return (
    <article>
      <LessonHeader
        chips={["Reading Python", "Core idea"]}
        title={<>Growth rates and recurrences</>}
        intro={<>Your script checks 1,000 customers for duplicates in a second. The boss sends you a million. Do you wait seventeen minutes, or eleven
          days? You can know before you press Run.</>}
      />

      <div className="lesson">
        <h2>Count steps, not seconds</h2>
        <p>
          Seconds depend on the machine. The number of steps doesn&rsquo;t. Comparing every customer with every other one takes about{" "}
          <M>{r`n^2/2`}</M> comparisons. Make <M>n</M> a thousand times bigger and that&rsquo;s a million times more work: one second becomes eleven and a half
          days. A method that looked at each customer once would need only a thousand seconds, about seventeen minutes.
        </p>
        <p>
          So what matters is the <strong>shape</strong> of the growth. Keep the term that grows fastest and drop its constant.{" "}
          <M>{r`3n^2 + 50n + 200`}</M> behaves like <M>{r`n^2`}</M>, because for large <M>n</M> the rest is small change.
        </p>
        <ul>
          <li><M>{r`O(n^2)`}</M>: grows <em>no faster</em> than <M>{r`n^2`}</M>. An upper limit.</li>
          <li><M>{r`\Omega(n^2)`}</M>: grows <em>no slower</em>. A lower limit.</li>
          <li><M>{r`\Theta(n^2)`}</M>: both at once. The tight answer.</li>
        </ul>
        <p>The ladder to know by heart, slowest growth first:</p>
        <MathBlock>{r`1 \;<\; \log n \;<\; \sqrt n \;<\; n \;<\; n\log n \;<\; n^2 \;<\; n^3 \;<\; 2^n \;<\; n!`}</MathBlock>
        <CodeBlock setup={PYTHON_SETUP} fromScratch={codeLadder} />
        <CodeOutput>{outLadder}</CodeOutput>

        <h2>Reading loops</h2>
        <ul>
          <li><strong>One after another:</strong> add, so the biggest wins.</li>
          <li><strong>Nested, and the inner one doesn&rsquo;t care about the outer:</strong> multiply.</li>
          <li><strong>Nested, and it does:</strong> add up the actual lengths. <code>for j in range(i)</code> gives{" "}
            <M>{r`0 + 1 + \cdots + (n-1) = n(n-1)/2`}</M>.</li>
          <li><strong>The variable doubles or halves:</strong> about <M>{r`\log_2 n`}</M> rounds.</li>
        </ul>
        <p>
          Three sums come up again and again: <M>{r`1 + 2 + \cdots + n = \frac{n(n+1)}2`}</M>; <M>{r`1 + 2 + 4 + \cdots + 2^k = 2^{k+1} - 1`}</M>; and{" "}
          <M>{r`1 + \frac12 + \frac13 + \cdots + \frac1n \approx \ln n`}</M>.
        </p>

        <h2>Recursion gives a recurrence</h2>
        <p>
          For a recursive function, write the cost in terms of itself. Read it straight off the code: how many calls, on what size, and how much work of its
          own. Merge sort makes 2 calls on half the list and does about <M>n</M> steps to join them:
        </p>
        <MathBlock>{r`T(n) = 2\,T(n/2) + n`}</MathBlock>
        <p>
          To solve it, add up the work <strong>level by level</strong>. The top level costs <M>n</M>. Below it are 2 calls on <M>{r`n/2`}</M>, again{" "}
          <M>n</M> together. Below that, 4 calls on <M>{r`n/4`}</M>. Every level costs <M>n</M>, and there are about <M>{r`\log_2 n`}</M> levels. So it&rsquo;s{" "}
          <M>{r`\Theta(n\log n)`}</M>.
        </p>

        <PredictPrompt
          accent={IRIS}
          prompt={<>Change one number: 3 calls on half the input instead of 2, with the same work of its own. What happens to{" "}
            <M>{r`n\log n`}</M>?</>}
          options={["Still n log n", "About n^1.58", "n²", "2ⁿ"]}
          nudge="Locked in. Move the first slider to 3 and watch the bars."
        />

        <LabFrame
          accent={IRIS}
          tryThis={<>Compare merge sort with &ldquo;tree walk&rdquo; and &ldquo;one half, scan&rdquo;. In each one, which level does the most work? Then find
            settings where all the bars are equal.</>}
          insight={<>Everything depends on how the work changes from one level to the next, which is <M>{r`a/b^d`}</M>. Growing: the bottom level decides, and it
            has <M>{r`n^{\log_b a}`}</M> calls. Shrinking: the top level decides, <M>{r`n^d`}</M>. Equal: every level counts, and you pay an extra{" "}
            <M>{r`\log n`}</M>.</>}
        >
          <WorkLab accent={IRIS} />
        </LabFrame>

        <p>Those three outcomes are usually called the <strong>master theorem</strong>. For <M>{r`T(n) = a\,T(n/b) + n^d`}</M>:</p>
        <div style={{ overflowX: "auto", margin: "1.2rem 0" }}>
          <table style={{ borderCollapse: "collapse", fontSize: 14.5, minWidth: 460 }}>
            <thead>
              <tr style={{ borderBottom: "2px solid var(--border-strong)" }}><th style={cell}>Compare</th><th style={cell}>Who decides</th><th style={cell}>Answer</th></tr>
            </thead>
            <tbody>
              <tr style={{ borderBottom: "1px solid var(--border)" }}><td style={cell}><M>{r`a > b^d`}</M></td><td style={cell}>the bottom level</td><td style={cell}><M>{r`\Theta(n^{\log_b a})`}</M></td></tr>
              <tr style={{ borderBottom: "1px solid var(--border)" }}><td style={cell}><M>{r`a = b^d`}</M></td><td style={cell}>all levels equally</td><td style={cell}><M>{r`\Theta(n^d\log n)`}</M></td></tr>
              <tr><td style={cell}><M>{r`a < b^d`}</M></td><td style={cell}>the top level</td><td style={cell}><M>{r`\Theta(n^d)`}</M></td></tr>
            </tbody>
          </table>
        </div>

        <h2>When it shrinks by one instead</h2>
        <p>If the smaller problem is <M>{r`n - 1`}</M> rather than <M>{r`n/2`}</M>, there are <M>n</M> levels, not <M>{r`\log n`}</M>. The table doesn&rsquo;t
          apply. Unroll it:</p>
        <ul>
          <li><M>{r`T(n) = T(n-1) + 1`}</M>: <M>n</M> levels of 1, so <M>{r`\Theta(n)`}</M>.</li>
          <li><M>{r`T(n) = T(n-1) + n`}</M>: <M>{r`n + (n-1) + \cdots + 1`}</M>, so <M>{r`\Theta(n^2)`}</M>.</li>
          <li><M>{r`T(n) = 2T(n-1) + 1`}</M>: the calls double <M>n</M> times, so <M>{r`\Theta(2^n)`}</M>.</li>
        </ul>

        <Callout color={IRIS} title="The best, the worst, and the usual">
          <p style={{ marginBottom: 0 }}>
            One algorithm can have several growth rates, because the input matters as well as its size. Quicksort is <M>{r`n\log n`}</M> on average and{" "}
            <M>{r`n^2`}</M> when every split is lopsided. &ldquo;Worst case&rdquo; and &ldquo;big O&rdquo; aren&rsquo;t the same thing: the first picks the input, the
            second describes a growth rate. Say which case you mean.
          </p>
        </Callout>

        <h2>Four worked examples</h2>

        <Worked
          n={1}
          verify="630"
          title="Three loops, counted exactly"
          technique="work from the inside out; a constant loop only multiplies"
          given={<>What number is printed? <Snippet>{w1}</Snippet></>}
          read={<>The middle loop depends on the outer one. The inner one doesn&rsquo;t depend on anything.</>}
          plan={<>Replace the inner loop by 3. Then add up the lengths of the middle loop.</>}
          steps={[
            { do: <>Start inside. The loop over <code>k</code> always runs 3 times, whatever <code>i</code> and <code>j</code> are.</> },
            { do: <>The loop over <code>j</code> starts at <code>i</code>. So for <code>i = 0</code> it runs 20 times, for <code>i = 1</code> 19 times, and for <code>i = 19</code> once.</> },
            { do: <>Add these up. It’s the sum of the numbers from 1 to 20.</>, math: r`20 + 19 + \cdots + 1 = \frac{20 \cdot 21}{2} = 210` },
            { do: <>Each of the 210 rounds adds 3.</>, math: r`210 \cdot 3 = 630` },
          ]}
          answer={<>630. In general <M>{r`\frac{3n(n+1)}{2}`}</M>, which is <M>{r`\Theta(n^2)`}</M>.</>}
          check={<>Three loops but only two of them grow with <M>n</M>, so quadratic is right.</>}
          trap={<>Saying <M>{r`\Theta(n^3)`}</M> because there are three loops.</>}
        />

        <Worked
          n={2}
          verify="32"
          title="An exact value from a recurrence"
          technique="fill in powers of 2 from the bottom"
          given={<><M>{r`T(n) = 2T(n/2) + n`}</M> with <M>{r`T(1) = 1`}</M>. What is <M>{r`T(8)`}</M>?</>}
          read={<>An exact number is wanted, not a growth rate.</>}
          plan={<>Build up: <M>{r`T(2)`}</M>, <M>{r`T(4)`}</M>, <M>{r`T(8)`}</M>. Then confirm with the level sum.</>}
          steps={[
            { do: <>To get <M>{r`T(8)`}</M> you need <M>{r`T(4)`}</M>. For that you need <M>{r`T(2)`}</M>, and for that <M>{r`T(1)`}</M>, which you know. So start at the bottom.</> },
            { do: <>Put <M>{r`n = 2`}</M> into the rule.</>, math: r`T(2) = 2\,T(1) + 2 = 2 \cdot 1 + 2 = 4` },
            { do: <>Put <M>{r`n = 4`}</M> into the rule.</>, math: r`T(4) = 2\,T(2) + 4 = 2 \cdot 4 + 4 = 12` },
            { do: <>Put <M>{r`n = 8`}</M> into the rule.</>, math: r`T(8) = 2\,T(4) + 8 = 2 \cdot 12 + 8 = 32` },
          ]}
          answer={<>32.</>}
          check={<>By levels: sizes 8, 4, 2, 1 make four levels, and each costs 8. That&rsquo;s 32, or <M>{r`n\log_2 n + n`}</M>.</>}
          trap={<>Using <M>{r`n\log_2 n = 24`}</M> as the exact value. <M>{r`\Theta`}</M> hides smaller terms, and this question wants them.</>}
        />

        <Worked
          n={3}
          verify="126"
          title="From code to recurrence"
          technique="own work + calls; then add the levels"
          given={<>What number is printed? <Snippet>{w3}</Snippet></>}
          read={<>The function loops over its input and then calls itself once on half.</>}
          plan={<>Write the recurrence, <M>{r`T(n) = T(n/2) + n`}</M>, and add the levels from the top.</>}
          steps={[
            { do: <><code>f(n)</code> adds <code>n</code> steps, and then calls itself once with half of <code>n</code>. So the arguments are</>, math: r`64, \; 32, \; 16, \; 8, \; 4, \; 2, \; 1` },
            { do: <>The last call, with 1, returns at once and adds nothing.</> },
            { do: <>Add up the others.</>, math: r`64 + 32 + 16 + 8 + 4 + 2 = 126` },
          ]}
          answer={<>126, which is <M>{r`2n - 2`}</M>. So it&rsquo;s <M>{r`\Theta(n)`}</M>.</>}
          check={<>In the table, <M>{r`a = 1`}</M>, <M>{r`b = 2`}</M>, <M>{r`d = 1`}</M>. Since <M>{r`1 < 2`}</M>, the top level decides: <M>{r`\Theta(n)`}</M>.</>}
          trap={<>Saying <M>{r`n\log n`}</M> because there&rsquo;s a loop and a halving. That needs <em>two</em> calls. With one, the levels shrink.</>}
        />

        <Worked
          n={4}
          verify="1024"
          title="When does the better method start to win?"
          technique="constants decide small sizes, growth decides large ones"
          given={<>Method A takes <M>{r`n^2`}</M> steps and method B takes <M>{r`100\,n\log_2 n`}</M>. What is the smallest power of 2 at which B takes fewer
            steps?</>}
          read={<>B grows more slowly but carries a constant of 100. For small inputs A wins.</>}
          plan={<>Cancel an <M>n</M> from both sides and try powers of 2, where the logarithm is easy.</>}
          steps={[
            { do: <>B is better as soon as it takes fewer steps.</>, math: r`100\,n\log_2 n < n^2` },
            { do: <>Divide both sides by <M>{r`n`}</M>. That’s allowed, since <M>{r`n`}</M> is positive.</>, math: r`100\log_2 n < n` },
            { do: <>Try powers of 2, where the logarithm is easy.</>, math: r`\begin{aligned}n = 512:&\quad 100 \cdot 9 = 900, \text{ and } 900 < 512 \text{ is false}\\ n = 1024:&\quad 100 \cdot 10 = 1000, \text{ and } 1000 < 1024 \text{ is true}\end{aligned}` },
          ]}
          answer={<>1024.</>}
          check={<>At 1024 they&rsquo;re nearly level: 1,048,576 against 1,024,000. By a million rows, A needs about 500 times as many steps.</>}
          trap={<>Thinking that the smaller growth rate always wins. It wins eventually. Real sorting libraries switch to a simple method for short lists for this
            reason.</>}
        />

        <Proof title="the three cases, added up" color={IRIS}>
          <p>
            Level <M>k</M> of <M>{r`T(n) = aT(n/b) + n^d`}</M> has <M>{r`a^k`}</M> calls on size <M>{r`n/b^k`}</M>, so it costs
          </p>
          <MathBlock>{r`a^k\left(\frac{n}{b^k}\right)^d = n^d\,\rho^k, \qquad \rho = \frac{a}{b^d}.`}</MathBlock>
          <p>With <M>{r`L = \log_b n`}</M> levels below the top, the total is <M>{r`n^d(1 + \rho + \rho^2 + \cdots + \rho^L)`}</M>.</p>
          <p>
            <strong>If <M>{r`\rho < 1`}</M></strong>, the bracket is at most <M>{r`\frac1{1-\rho}`}</M>, a constant: <M>{r`\Theta(n^d)`}</M>.{" "}
            <strong>If <M>{r`\rho = 1`}</M></strong>, it&rsquo;s <M>{r`L + 1`}</M>: <M>{r`\Theta(n^d\log n)`}</M>.
          </p>
          <p>
            <strong>If <M>{r`\rho > 1`}</M></strong>, the last term is a fixed fraction of the whole sum, so the total is of the order of{" "}
            <M>{r`n^d\rho^L`}</M>. And <M>{r`\rho^L = a^L / b^{dL} = a^L/n^d`}</M>, so that&rsquo;s <M>{r`a^L = a^{\log_b n} = n^{\log_b a}`}</M>, the number of
            calls at the bottom.
          </p>
        </Proof>

        <Quiz
          title="Checkpoint · reading Python"
          accent={IRIS}
          questions={[
            { q: <>A function does <code>items = items + [1]</code> to a list you passed in. Your list…</>, options: ["gains a 1", "is unchanged", "is emptied"], answer: 1, explain: <><code>+</code> builds a new list and the assignment moves the function&rsquo;s own name to it. <code>items += [1]</code> would have changed yours.</> },
            { q: <>Three functions made in a loop all return the same number. Why?</>, options: ["they were copied", "they share one loop variable and read it when called", "Python caches them"], answer: 1, explain: <>A closure holds on to the name, not to the value it had. Freeze it with a default: <code>lambda i=i: i</code>.</> },
            { q: <>A recursion makes two calls on <M>{r`n - 1`}</M>. Its running time is…</>, options: ["linear", "n log n", "exponential"], answer: 2, explain: <>The calls double at every one of <M>n</M> levels: about <M>{r`2^n`}</M>. Two calls on <M>{r`n/2`}</M> would be harmless.</> },
          ]}
        />

        <h2>What the third band is testing</h2>
        <p>
          Counting the loops and naming a power is the trap in all four. Add up what actually happens, and look for one of the three sums above.
        </p>
        <Practice accent={IRIS} problems={GROWTH_PROBLEMS} />

        <PrevNext
          prev={{ href: "/learn/programming-and-algorithms/reading-recursion", label: "Reading recursion" }}
          next={{ href: "/learn/programming-and-algorithms/stacks", label: "Stacks" }}
        />
        <p style={{ fontSize: 13.5, color: "var(--muted)" }}>
          You&rsquo;ll use this on models too: <Link href="/learn/k-nearest-neighbors/the-brute-force-cost" style={link}>why nearest neighbours is slow to
          predict</Link> is a growth-rate question.
        </p>
      </div>
    </article>
  );
}

const cell: React.CSSProperties = { textAlign: "left", padding: "9px 18px 9px 0", verticalAlign: "top", lineHeight: 1.6 };

const w1 = `c, n = 0, 20
for i in range(n):
    for j in range(i, n):
        for k in range(3):
            c += 1
print(c)`;

const w3 = `steps = 0

def f(n):
    global steps
    if n <= 1:
        return
    for _ in range(n):
        steps += 1
    f(n // 2)

f(64)
print(steps)`;

const codeLadder = `from math import log2

print(f"{'n':>9} {'log n':>7} {'n log n':>13} {'n squared':>17}   time for n squared")
for n in (10, 1000, 100_000, 1_000_000):
    seconds = n * n / 1e7                    # say, ten million steps a second
    when = f"{seconds:.5f} s" if seconds < 1 else f"{seconds / 3600:.1f} hours" if seconds > 1000 else f"{seconds:.0f} s"
    print(f"{n:>9,} {log2(n):>7.1f} {n * log2(n):>13,.0f} {n * n:>17,}   {when}")`;

const outLadder = `        n   log n       n log n         n squared   time for n squared
       10     3.3            33               100   0.00001 s
    1,000    10.0         9,966         1,000,000   0.10000 s
  100,000    16.6     1,660,964    10,000,000,000   1000 s
1,000,000    19.9    19,931,569 1,000,000,000,000   27.8 hours`;
