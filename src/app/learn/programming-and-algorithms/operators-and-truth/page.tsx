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
import { EvalOrderLab } from "@/components/labs/EvalOrderLab";
import { PYTHON_SETUP } from "@/lib/runtimeSetup";
import { OPERATOR_PROBLEMS } from "@/content/algorithms/operators";

export const metadata = {
  title: "Operators and truth — Manifold",
  description:
    "Which operation goes first, why −7 // 2 is −4, and what “and” and “or” really give back. Remainders, chained comparisons, bits and rounding. With a lab, four worked examples and fourteen problems.",
};

const IRIS = "var(--c-code)";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const cell: React.CSSProperties = { textAlign: "left", padding: "9px 18px 9px 0", verticalAlign: "top", lineHeight: 1.6 };
const r = String.raw;

export default function OperatorsPage() {
  return (
    <article>
      <LessonHeader
        chips={["Reading Python", "Beginner"]}
        title={<>Operators and truth</>}
        intro={<>A museum lets you in free if you&rsquo;re under 12 or over 65 and it&rsquo;s Monday. So does a ten-year-old get in free on Friday? English leaves you guessing. Python
          doesn&rsquo;t.</>}
      />

      <div className="lesson">
        <h2>Strongest first, then left to right</h2>
        <p>
          Python works an expression out one operation at a time, and the order is fixed. Stronger operators go first. Equally strong ones go from left to right, with one exception: powers go
          from right to left.
        </p>
        <div style={{ overflowX: "auto", margin: "1.2rem 0" }}>
          <table style={{ borderCollapse: "collapse", fontSize: 14.5, minWidth: 420 }}>
            <thead>
              <tr style={{ borderBottom: "2px solid var(--border-strong)" }}><th style={cell}>Strongest at the top</th><th style={cell}>Watch out for</th></tr>
            </thead>
            <tbody>
              {RANKS.map(([ops, note], i) => (
                <tr key={ops} style={i < RANKS.length - 1 ? { borderBottom: "1px solid var(--border)" } : undefined}><td style={cell}><code>{ops}</code></td><td style={cell}>{note}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
        <p>
          So <code>and</code> is stronger than <code>or</code>, and the museum rule means &ldquo;under 12, or (over 65 and Monday)&rdquo;. The ten-year-old gets in.
        </p>

        <PredictPrompt
          accent={IRIS}
          prompt={<>What is <code>0 and 1 / 0 or 7</code>?</>}
          options={["0", "7", "True", "an error"]}
          nudge="Locked in. It's the last one in the lab."
        />

        <LabFrame
          accent={IRIS}
          tryThis={<>Work each expression out by clicking the operator that can go next. If you&rsquo;re wrong, it tells you which one is stronger. In the last one, watch what happens to the
            division by zero.</>}
          insight={<><code>and</code> and <code>or</code> look at their left side first, and stop if that settles it. So a dangerous right side is never touched. And they don&rsquo;t answer True or
            False. They hand back one of the two values they were given, which is why the answer is 7.</>}
        >
          <EvalOrderLab accent={IRIS} />
        </LabFrame>

        <h2>Three kinds of dividing</h2>
        <ul>
          <li><code>/</code> always gives a decimal number: <code>6 / 2</code> is <code>3.0</code>.</li>
          <li><code>{"//"}</code> divides and rounds <strong>down</strong>, towards minus infinity: <code>{"-7 // 2"}</code> is <M>{r`-4`}</M>, not <M>{r`-3`}</M>.</li>
          <li><code>%</code> is what&rsquo;s left over: <code>-7 % 2</code> is 1, because <M>{r`-7 = 2 \times (-4) + 1`}</M>.</li>
        </ul>
        <MathBlock>{r`a = b \times (a \mathbin{//} b) + (a \bmod b), \qquad 0 \le a \bmod b < b \ \text{ when } b > 0`}</MathBlock>
        <p>
          That line never fails, so with a negative number work out <code>{"//"}</code> first and get <code>%</code> from it. Two everyday uses: <code>n % 10</code> is the last digit and{" "}
          <code>{"n // 10"}</code> is the rest, and <code>i % n</code> wraps a position round a ring. <code>int(x)</code> is different: it cuts towards zero, so <code>int(-3.5)</code> is{" "}
          <M>{r`-3`}</M>.
        </p>

        <h2>True is 1, and most things are true</h2>
        <p>
          A comparison gives <code>True</code> or <code>False</code>, and those count as 1 and 0. So <code>sum(x &gt; 3 for x in v)</code> counts the big ones. Comparisons can be chained:{" "}
          <code>1 &lt; x &lt; 5</code> means both at once. Put brackets in and it means something else: <code>(3 &gt; 2) &gt; 1</code> asks whether <code>True</code>, which is 1, is more than 1.
        </p>
        <p>
          In an <code>if</code>, any value will do. Zero, <code>None</code> and anything empty count as false. Everything else counts as true, <code>&quot;0&quot;</code> and <code>[0]</code>{" "}
          included.
        </p>

        <Callout color={IRIS} title="x == 1 or 2 is always true">
          <p style={{ marginBottom: 0 }}>
            It reads like English and means <code>(x == 1) or 2</code>. If the comparison fails, you get 2, and 2 counts as true. Write <code>x == 1 or x == 2</code>, or{" "}
            <code>x in (1, 2)</code>.
          </p>
        </Callout>

        <h2>Working on the bits</h2>
        <p>
          Whole numbers are stored in binary, and four operators work on the digits column by column. <code>&amp;</code> keeps the 1s that are in both, <code>|</code> those in either, and{" "}
          <code>^</code> those in exactly one. <code>&lt;&lt; k</code> multiplies by <M>{r`2^k`}</M> and <code>&gt;&gt; k</code> divides by it, rounding down. Three tricks worth knowing:{" "}
          <code>n &amp; 1</code> is 1 for odd numbers, <code>x ^ x</code> is 0, and <code>n &amp; (n - 1)</code> wipes out the lowest 1.
        </p>
        <CodeBlock setup={PYTHON_SETUP} fromScratch={codeOps} />
        <CodeOutput>{outOps}</CodeOutput>
        <p>
          Two surprises in there. <code>round</code> sends a half to the nearest <em>even</em> number, so 2.5 becomes 2. And 0.1 can&rsquo;t be written exactly in binary, just as a third can&rsquo;t
          in decimals. So never test two decimals with <code>==</code>. Ask whether they&rsquo;re very close.
        </p>

        <h2>Four worked examples</h2>

        <Worked
          n={1}
          verify="26"
          title="One long expression"
          technique="bracket the strongest operators first, then read left to right"
          given={<>What is the value of <code>{w1}</code>?</>}
          read={<>Five operators of three different strengths.</>}
          plan={<>Power, then the row of <code>*</code> and <code>{"//"}</code> from left to right, then plus and minus from left to right.</>}
          steps={[
            { do: <>The power is the strongest. Do it first.</>, math: r`2^3 = 8` },
            { do: <>Then come times and <code>//</code>. They’re equally strong, so go from left to right.</>, math: r`3 \cdot 4 = 12, \qquad 12 \mathbin{//} 5 = 2` },
            { do: <>Now only plus and minus are left. Again from left to right.</>, math: r`20 - 2 + 8 = 18 + 8 = 26` },
          ]}
          answer={<>26.</>}
          check={<>With brackets it&rsquo;s <code>{"(20 - ((3 * 4) // 5)) + (2 ** 3)"}</code>. Every operator now has two clear neighbours.</>}
          trap={<>Doing <code>{"4 // 5"}</code> first, which gives 0 and an answer of 28.</>}
        />

        <Worked
          n={2}
          verify="-4, 3"
          title="Dividing a negative number"
          technique="round down, then get the remainder from the quotient"
          given={<>What are <code>{"-17 // 5"}</code> and <code>-17 % 5</code>?</>}
          read={<>Quotient and remainder of a negative number, by Python&rsquo;s rule.</>}
          plan={<>Find the multiple of 5 just <em>below</em> <M>{r`-17`}</M>. The rest follows.</>}
          parts={[
            {
              title: <>The quotient</>,
              steps: [
                { do: <>Divide the ordinary way first.</>, math: r`-17 : 5 = -3.4` },
                { do: <><code>//</code> rounds <em>down</em>, to the next smaller whole number. Below −3.4 that’s −4, and not −3.</> },
              ],
              so: <>−4</>,
            },
            {
              title: <>The remainder</>,
              steps: [
                { do: <>The remainder is what’s missing between <M>{r`5 \cdot (-4) = -20`}</M> and −17.</>, math: r`-17 - (-20) = 3` },
              ],
              so: <>3</>,
            },
          ]}
          answer={<><M>{r`-4`}</M> and 3.</>}
          check={<>The remainder is between 0 and 4, as it must be, and <M>{r`5 \times (-4) + 3 = -17`}</M>.</>}
          trap={<>Taking <M>{r`17 \mathbin{//} 5 = 3`}</M> with a minus sign, and a remainder of 2. Some other languages do that. Python doesn&rsquo;t.</>}
        />

        <Worked
          n={3}
          verify="1, 3, 4, 1"
          title="Which calls really happen?"
          technique="stop as soon as the left side settles it"
          given={<>What four numbers are printed? <Snippet>{w3}</Snippet></>}
          read={<>The function prints before it answers, so the output shows which parts Python looked at.</>}
          plan={<><code>and</code> is stronger, so it&rsquo;s <code>(f(1) and f(5)) or (f(3) and f(4))</code>. Go from left to right and skip what isn&rsquo;t needed.</>}
          steps={[
            { do: <><code>and</code> is stronger than <code>or</code>. So put brackets round the two <code>and</code>s.</>, why: <><Snippet>{"(f(1) and f(5)) or (f(3) and f(4))"}</Snippet></> },
            { do: <>Python starts on the left. <code>f(1)</code> prints 1, and <M>{r`1 > 2`}</M> is false. The first bracket can’t become true any more, so <code>f(5)</code> isn’t called.</>, why: <>Printed: 1</> },
            { do: <>False on the left doesn’t settle an <code>or</code>. So go to the second bracket. <code>f(3)</code> prints 3, and it’s true.</>, why: <>Printed: 1 3</> },
            { do: <>True on the left doesn’t settle an <code>and</code>. So <code>f(4)</code> is needed too. It prints 4, and it’s true.</>, why: <>Printed: 1 3 4</> },
            { do: <>The result is true, and <code>int(True)</code> is 1.</>, why: <>Printed: 1 3 4 1</> },
          ]}
          answer={<>1 3 4 1.</>}
          check={<>The 5 can&rsquo;t appear: something false <code>and</code> anything is false.</>}
          trap={<>Printing 1 5 3 4, as if all four calls were made first.</>}
        />

        <Worked
          n={4}
          verify="3, 33, 11"
          title="Three bit tricks"
          technique="write the binary digits in columns"
          given={<>What three numbers are printed? <Snippet>{w4}</Snippet></>}
          read={<>A loop that shrinks <code>n</code> in an odd way, an exclusive or, and a shift.</>}
          plan={<>Write <M>{r`44 = 101100_2`}</M>, since <M>{r`32 + 8 + 4 = 44`}</M>, and <M>{r`13 = 1101_2`}</M>.</>}
          parts={[
            {
              title: <>The loop</>,
              steps: [
                { do: <>Write 44 in binary.</>, math: r`44 = 32 + 8 + 4 = 101100_2` },
                { do: <><code>{"n & (n - 1)"}</code> turns the last 1 into a 0. Try it for 44: <M>{r`n - 1 = 43`}</M> is 101011, and both have a 1 only in the first and third place.</>, math: r`101100 \to 101000 \to 100000 \to 000000` },
                { do: <>Three rounds, one for each 1.</> },
              ],
              so: <>3</>,
            },
            {
              title: <>44 ^ 13</>,
              steps: [
                { do: <>13 is <M>{r`8 + 4 + 1`}</M>, so 001101. The <code>^</code> gives a 1 where the two digits differ.</>, math: r`\begin{array}{r} 101100 \\ 001101 \\ \hline 100001 \end{array}` },
                { do: <>Turn it back.</>, math: r`100001_2 = 32 + 1 = 33` },
              ],
              so: <>33</>,
            },
            {
              title: <>44 &gt;&gt; 2</>,
              steps: [
                { do: <>This drops the last two digits.</>, math: r`101100_2 \to 1011_2 = 8 + 2 + 1 = 11`, why: <>That’s the same as <M>{r`44 \mathbin{//} 4`}</M>.</> },
              ],
              so: <>11</>,
            },
          ]}
          answer={<>3, 33 and 11.</>}
          check={<>Undo the middle one: <M>{r`33 \oplus 13`}</M> gives 44 back. Exclusive or undoes itself.</>}
          trap={<>Reading <code>^</code> as a power. In Python that&rsquo;s <code>**</code>.</>}
        />

        <Proof title="why the quotient and remainder always fit, and why there is only one pair" color={IRIS}>
          <p>
            Take <M>{r`b > 0`}</M> and any whole number <M>a</M>. The multiples of <M>b</M> are spaced <M>b</M> apart along the whole line, so exactly one of them, <M>bq</M>, satisfies
          </p>
          <MathBlock>{r`bq \;\le\; a \;<\; b(q + 1).`}</MathBlock>
          <p>
            Dividing by <M>b</M> gives <M>{r`q \le a/b < q + 1`}</M>, which says that <M>q</M> is <M>{r`a/b`}</M> rounded down. That&rsquo;s <code>{"a // b"}</code>. Put{" "}
            <M>{r`s = a - bq`}</M>. The first line turns into <M>{r`0 \le s < b`}</M>, and that&rsquo;s <code>a % b</code>.
          </p>
          <p>
            Only one <M>q</M> works, so only one pair does. If you&rsquo;ve found numbers with <M>{r`a = bq + s`}</M> and <M>{r`0 \le s < b`}</M>, by any method, you&rsquo;re finished. It also
            shows why remainders can be added: replace <M>a</M> by <M>{r`a + b`}</M> and <M>q</M> goes up by one, while <M>s</M> stays.
          </p>
        </Proof>

        <h2>What the third band is testing</h2>
        <p>
          Every one of these can be run by brute force, for a very long time. Look for a pattern that repeats, or things that cancel in groups, or rewrite the condition until you recognise it.
        </p>
        <Practice accent={IRIS} problems={OPERATOR_PROBLEMS} />

        <PrevNext
          prev={{ href: "/learn/programming-and-algorithms", label: "Names and what they point to" }}
          next={{ href: "/learn/programming-and-algorithms/strings-and-slices", label: "Strings and slices" }}
        />
        <p style={{ fontSize: 13.5, color: "var(--muted)" }}>
          A comparison that counts as 0 or 1 is how accuracy gets measured: <Link href="/learn/evaluation/the-confusion-matrix" style={link}>the four cells of a confusion matrix</Link> are four
          sums of true-or-false answers.
        </p>
      </div>
    </article>
  );
}

const RANKS = [
  ["**", "-2 ** 2 is −4, because the power goes before the minus sign"],
  ["-x", "a minus sign in front of one value"],
  ["*  /  //  %", "all equally strong, left to right"],
  ["+  -", ""],
  ["<<  >>  &  ^  |", "in that order, and all of them before comparisons"],
  ["<  <=  ==  !=  in  is", "equally strong, and they can be chained"],
  ["not", "after comparisons, so not a == b means not (a == b)"],
  ["and", ""],
  ["or", "the weakest of all"],
];

const w1 = `20 - 3 * 4 // 5 + 2 ** 3`;

const w3 = `def f(x):
    print(x, end=" ")
    return x > 2

print(int(f(1) and f(5) or f(3) and f(4)))`;

const w4 = `n, c = 44, 0
while n:
    n = n & (n - 1)
    c += 1
print(c, 44 ^ 13, 44 >> 2)`;

const codeOps = `print("dividing: ", 7 / 2, 7 // 2, -7 // 2, int(-7 / 2))
print("left over:", 7 % 3, -7 % 3, 7 % -3, divmod(-7, 3))
print("powers:   ", -2 ** 2, (-2) ** 2, 2 ** 3 ** 2)
print("and, or:  ", 0 or 5, 3 and 4, "" or "none", [] and 1)
print("chains:   ", 1 < 3 < 5, 3 > 2 > 1, (3 > 2) > 1)
print("rounding: ", round(2.5), round(3.5), int(2.9), 0.1 + 0.2 == 0.3)

n, digits = 2027, 0
while n:
    digits, n = digits + n % 10, n // 10
print("the digits of 2027 add up to", digits)`;

const outOps = `dividing:  3.5 3 -4 -3
left over: 1 2 -2 (-3, 2)
powers:    -4 4 512
and, or:   5 4 none []
chains:    True True False
rounding:  2 4 2 False
the digits of 2027 add up to 11`;
