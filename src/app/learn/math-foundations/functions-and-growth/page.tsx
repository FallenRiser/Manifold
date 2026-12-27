import Link from "next/link";
import { M, MathBlock } from "@/components/Math";
import { LessonHeader, Callout, Proof, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { PredictPrompt } from "@/components/PredictPrompt";
import { Worked } from "@/components/Worked";
import { Practice } from "@/components/Practice";
import { GrowthRaceLab } from "@/components/labs/GrowthRaceLab";
import { CALCULUS_SETUP } from "@/lib/runtimeSetup";
import { FUNCTION_PROBLEMS } from "@/content/math/functions";

export const metadata = {
  title: "Functions: shape, inverse and growth — Manifold",
  description:
    "What a function may take in and give out, how to shift, stretch and reverse it, and who wins in the long run between powers, exponentials and logs. A growth race, four worked examples and a graded problem set.",
};

const LIME = "var(--c-fundamentals)";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const cell: React.CSSProperties = { padding: "8px 16px 8px 0", textAlign: "left", verticalAlign: "middle" };
const line: React.CSSProperties = { borderBottom: "1px solid var(--border)" };
const r = String.raw;

export default function FunctionsPage() {
  return (
    <article>
      <LessonHeader
        chips={["Calculus & optimisation", "Beginner"]}
        title={<>Functions: shape, inverse and growth</>}
        intro={<>At <M>{r`x = 10`}</M>, <M>{r`x^{10}`}</M> is ten billion and <M>{r`2^x`}</M> is about a thousand. Would you bet on <M>{r`2^x`}</M> ever catching
          up?</>}
      />

      <div className="lesson">
        <h2>Who wins in the long run?</h2>
        <PredictPrompt
          accent={LIME}
          prompt={<><M>{r`2^x`}</M> against <M>{r`x^{10}`}</M>, starting from 10. When does <M>{r`2^x`}</M> take the lead?</>}
          options={["Never", "At about x = 20", "At about x = 60", "At about x = 1000"]}
          nudge="Locked in. Slide x to the right in the lab. Every line up means ten times as much."
        />

        <LabFrame
          accent={LIME}
          tryThis={<>Find the place where the exponential passes the power. Then raise the power to 20 and look again. Can you pick a power that <M>{r`2^x`}</M> never
            passes?</>}
          insight={<><M>{r`2^x`}</M> passes <M>{r`x^{10}`}</M> just before 59, and <M>{r`x^{20}`}</M> at about 144. A higher power only delays it. On this scale an exponential is a
            straight line, and every power bends over. So the line always wins.</>}
        >
          <GrowthRaceLab />
        </LabFrame>

        <p>Remember the order, because limits, running times and series all use it:</p>
        <MathBlock>{r`\ln x \;\ll\; x^{0.01} \;\ll\; x \;\ll\; x^{100}, \qquad x^{100} \;\ll\; 1.01^x \;\ll\; 2^x \;\ll\; x!`}</MathBlock>
        <p>
          <M>{r`\ll`}</M> means that the ratio goes to 0. <strong>Every log loses to every power, and every power loses to every exponential</strong>, whatever constants stand in
          front.
        </p>

        <h2>What goes in, and what comes out</h2>
        <p>
          A <strong>function</strong> gives exactly one output for each input. Its <strong>domain</strong> is everything you may put in, and its <strong>range</strong> is everything that
          comes out. To find a domain, look for trouble: a zero below a fraction line, a negative number under an even root, a log of something that isn&rsquo;t positive.
        </p>
        <p>
          For the range, ask which <M>y</M> has a solution. <M>{r`y = x^2 + 1`}</M> needs <M>{r`x^2 = y - 1`}</M>, so <M>{r`y \ge 1`}</M>.
        </p>

        <h2>Move it, stretch it, fold it</h2>
        <div style={{ overflowX: "auto", overflowY: "hidden", margin: "1.2rem 0" }}>
          <table style={{ borderCollapse: "collapse", fontSize: 14.5, minWidth: 430 }}>
            <tbody>
              <tr style={line}><td style={cell}><M>{r`f(x) + 3`}</M></td><td style={cell}>up by 3</td></tr>
              <tr style={line}><td style={cell}><M>{r`f(x - 3)`}</M></td><td style={cell}>to the <em>right</em> by 3</td></tr>
              <tr style={line}><td style={cell}><M>{r`2f(x)`}</M></td><td style={cell}>twice as tall</td></tr>
              <tr style={line}><td style={cell}><M>{r`f(2x)`}</M></td><td style={cell}>half as <em>wide</em></td></tr>
              <tr style={line}><td style={cell}><M>{r`-f(x)`}</M> and <M>{r`f(-x)`}</M></td><td style={cell}>upside down, and left for right</td></tr>
              <tr><td style={cell}><M>{r`|f(x)|`}</M></td><td style={cell}>the part below the axis is folded up</td></tr>
            </tbody>
          </table>
        </div>
        <p>
          What you do inside the brackets happens to <M>x</M>, and it looks backwards: <M>{r`f(x - 3)`}</M> reaches at 3 what <M>f</M> had at 0.
        </p>
        <ul>
          <li><strong>Even:</strong> <M>{r`f(-x) = f(x)`}</M>, a mirror image like <M>{r`x^2`}</M> or <M>{r`\cos x`}</M>. <strong>Odd:</strong>{" "}
            <M>{r`f(-x) = -f(x)`}</M>, like <M>{r`x^3`}</M> or <M>{r`\sin x`}</M>. Products follow the signs: odd times odd is even.</li>
          <li><strong>Periodic:</strong> it repeats after <M>T</M>. <M>{r`\sin(bx)`}</M> has period <M>{r`2\pi/b`}</M>.</li>
          <li><strong>Absolute value:</strong> <M>{r`|x - a|`}</M> is the distance from <M>x</M> to <M>a</M>. Read it that way and many problems solve themselves.</li>
          <li><strong>Floor:</strong> <M>{r`\lfloor x \rfloor`}</M> is the largest whole number that isn&rsquo;t above <M>x</M>. So <M>{r`\lfloor -2.7 \rfloor = -3`}</M>.</li>
        </ul>

        <h2>One after another, and backwards</h2>
        <p>
          <M>{r`(f \circ g)(x) = f(g(x))`}</M> does <M>g</M> first. The order matters: socks then shoes isn&rsquo;t shoes then socks.
        </p>
        <p>
          If different inputs always give different outputs, <M>f</M> is <strong>one to one</strong>, and it has an <strong>inverse</strong> that leads back. A function that only rises,
          or only falls, is always one to one. To find the inverse, write <M>{r`y = f(x)`}</M> and solve for <M>x</M>. Domain and range change places, and the graph is mirrored in the
          line <M>{r`y = x`}</M>. To undo two steps, undo the last one first: <M>{r`(f \circ g)^{-1} = g^{-1} \circ f^{-1}`}</M>.
        </p>
        <p>
          The pair you&rsquo;ll use most is <M>{r`e^x`}</M> and <M>{r`\ln x`}</M>. One turns adding into multiplying, and the other turns it back:
        </p>
        <MathBlock>{r`e^{a+b} = e^a e^b, \qquad \ln(ab) = \ln a + \ln b, \qquad \ln(a^k) = k\ln a, \qquad a^x = e^{x\ln a}.`}</MathBlock>

        <Callout color={LIME} title={<>The small −1 isn&rsquo;t a power</>}>
          <p style={{ marginBottom: 0 }}>
            <M>{r`f^{-1}(x)`}</M> is the function that undoes <M>f</M>. It isn&rsquo;t <M>{r`1/f(x)`}</M>. For <M>{r`f(x) = 2x`}</M> the inverse is <M>{r`x/2`}</M>, while one over{" "}
            <M>f</M> is <M>{r`1/(2x)`}</M>. And you can&rsquo;t undo <M>{r`x^2`}</M> on all numbers, since 3 and −3 both give 9. Keep only <M>{r`x \ge 0`}</M> and you can.
          </p>
        </Callout>
        <p>
          When does <M>{r`2^x`}</M> overtake a power of <M>{r`x`}</M> for good? The program starts at 10 and walks up until it does. Then it does the same for a tiny power against the log.
        </p>
        <CodeBlock setup={CALCULUS_SETUP} fromScratch={codeRace} />
        <CodeOutput>{outRace}</CodeOutput>
        <p>The last line sets a log against a tiny power. The power does win, but only at a number with 282 digits. &ldquo;In the long run&rdquo; can be very
          long.</p>

        <h2>Four worked examples</h2>

        <Worked
          n={1}
          verify="-3, 3, 3"
          title="Where is it defined?"
          technique="list what could go wrong, and solve for it"
          given={<>Find the smallest and the largest input of <M>{r`\sqrt{9 - x^2}`}</M>. Which whole numbers from 0 to 5 may you put into <M>{r`\ln(x^2 - 4x + 3)`}</M>, and how many are
            there?</>}
          read={<>One even root and one log. Each has a single condition.</>}
          plan={<>Under the root: at least 0. Inside the log: above 0. Factor to see the signs.</>}
          parts={[
            {
              title: <>Where the root is defined</>,
              steps: [
                { do: <>Under a square root you need at least 0.</>, math: r`9 - x^2 \ge 0` },
                { do: <>Move the <M>{r`x^2`}</M> to the other side.</>, math: r`x^2 \le 9 \;\Rightarrow\; -3 \le x \le 3`, why: <>Both ends are allowed, because <M>{r`\sqrt0 = 0`}</M> exists.</> },
              ],
              so: <>From −3 to 3</>,
            },
            {
              title: <>Where the log is defined</>,
              steps: [
                { do: <>A log needs something above 0.</>, math: r`x^2 - 4x + 3 > 0` },
                { do: <>Factor it. Which two numbers have the sum 4 and the product 3? That’s 1 and 3.</>, math: r`(x - 1)(x - 3) > 0` },
                { do: <>A product is positive when both brackets have the same sign. Both are positive for <M>{r`x > 3`}</M>, and both are negative for <M>{r`x < 1`}</M>.</> },
                { do: <>Go through the whole numbers from 0 to 5. 0 is below 1, so it’s in. 1 and 3 make it exactly 0, so they’re out. 2 lies between them, so it’s out. 4 and 5 are above 3, so they’re in.</> },
              ],
              so: <>Three of them: 0, 4 and 5</>,
            },
          ]}
          answer={<>−3 and 3, and three whole numbers: 0, 4 and 5.</>}
          check={<>At <M>{r`x = 2`}</M> the inside is <M>{r`4 - 8 + 3 = -1`}</M>, so 2 really is out.</>}
          trap={<>Dividing by <M>{r`x - 1`}</M> and keeping only <M>{r`x > 3`}</M>. The sign of what you divide by matters.</>}
        />

        <Worked
          n={2}
          verify="7/2, 2"
          title="Solve it backwards"
          technique="write y = f(x) and solve for x"
          given={<><M>{r`f(x) = \dfrac{2x + 3}{x - 1}`}</M> for <M>{r`x \ne 1`}</M>. Find <M>{r`f^{-1}(4)`}</M>, and the one number that <M>f</M> never gives.</>}
          read={<>The second question is about the range, and the inverse will show it.</>}
          plan={<>Get every <M>x</M> on one side.</>}
          steps={[
            { do: <>Call the output <M>{r`y`}</M>, and solve for <M>{r`x`}</M>.</>, math: r`y = \frac{2x + 3}{x - 1}` },
            { do: <>Multiply both sides by <M>{r`x - 1`}</M>.</>, math: r`y(x - 1) = 2x + 3` },
            { do: <>Multiply out.</>, math: r`yx - y = 2x + 3` },
            { do: <>Bring everything with <M>{r`x`}</M> to the left, and the rest to the right.</>, math: r`yx - 2x = y + 3` },
            { do: <>Take out the <M>{r`x`}</M>, and divide.</>, math: r`x(y - 2) = y + 3 \;\Rightarrow\; x = \frac{y + 3}{y - 2}` },
            { do: <>That’s the inverse. Put in <M>{r`y = 4`}</M>.</>, math: r`f^{-1}(4) = \frac{4 + 3}{4 - 2} = \frac72` },
            { do: <>For which <M>{r`y`}</M> does it fail? When you’d divide by 0, so for <M>{r`y = 2`}</M>. No <M>{r`x`}</M> leads there.</> },
          ]}
          answer={<><M>{r`\tfrac72`}</M>, and <M>f</M> never gives 2.</>}
          check={<><M>{r`f(3.5) = 10/2.5 = 4`}</M>. And for huge <M>x</M> the function creeps up to <M>{r`2x/x = 2`}</M> without reaching it.</>}
          trap={<>Computing <M>{r`1/f(4)`}</M>. That&rsquo;s <M>{r`\tfrac3{11}`}</M> and answers nothing.</>}
        />

        <Worked
          n={3}
          verify="9.006, 29.92"
          title="How long until it doubles?"
          technique="a log brings the exponent down"
          given={<>A quantity grows by 8% a year. After how many years has it doubled (three decimal places)? After how many is it ten times as large (two decimal places)?</>}
          read={<>The unknown is in the exponent.</>}
          plan={<>Take logs on both sides of <M>{r`1.08^t = 2`}</M>.</>}
          parts={[
            {
              title: <>Until it has doubled</>,
              steps: [
                { do: <>After <M>{r`t`}</M> years the starting amount has been multiplied by <M>{r`1.08^t`}</M>. You want that to be 2.</>, math: r`1.08^t = 2` },
                { do: <>The unknown is in the exponent. Take the log, and it comes down.</>, math: r`t\ln 1.08 = \ln 2` },
                { do: <>Divide.</>, math: r`t = \frac{\ln 2}{\ln 1.08} = \frac{0.693147}{0.076961} = 9.006` },
              ],
              so: <>9.006 years</>,
            },
            {
              title: <>Until it’s ten times as large</>,
              steps: [
                { do: <>The same, with 10 in place of 2.</>, math: r`t = \frac{\ln 10}{\ln 1.08} = \frac{2.302585}{0.076961} = 29.92` },
              ],
              so: <>29.92 years</>,
            },
          ]}
          answer={<>9.006 years and 29.92 years.</>}
          check={<>Three doublings make 8 times and four make 16, so ten times lies between 27 and 36 years.</>}
          trap={<>Thinking that 100% growth takes <M>{r`100/8 = 12.5`}</M> years. Growth grows too.</>}
        />

        <Worked
          n={4}
          verify="12, 13"
          title="Using symmetry instead of a formula"
          technique="split into an even and an odd part"
          given={<><M>g</M> is odd and <M>{r`g(3) = 4`}</M>. Find <M>{r`h(-3)`}</M> for <M>{r`h(x) = g(x)^2 + g(x)`}</M>. Also, <M>{r`p(x) = ax^5 + bx^3 + cx + 5`}</M> has{" "}
            <M>{r`p(2) = -3`}</M>. Find <M>{r`p(-2)`}</M>.</>}
          read={<>You can&rsquo;t find <M>{r`a, b, c`}</M>, and you don&rsquo;t need to.</>}
          plan={<>Look at which parts change sign when <M>x</M> does.</>}
          parts={[
            {
              title: <>h at −3</>,
              steps: [
                { do: <><M>{r`g`}</M> is odd, so the other side has the same value with a minus.</>, math: r`g(-3) = -g(3) = -4` },
                { do: <>Put it into <M>{r`h(x) = g(x)^2 + g(x)`}</M>.</>, math: r`h(-3) = (-4)^2 + (-4) = 16 - 4 = 12` },
              ],
              so: <>12</>,
            },
            {
              title: <>p at −2</>,
              steps: [
                { do: <>Split <M>{r`p`}</M> into the part with odd powers and the rest. The rest is only the 5.</>, math: r`p(x) = \underbrace{ax^5 + bx^3 + cx}_{O(x)} + 5` },
                { do: <>Use what you know at 2.</>, math: r`O(2) + 5 = -3 \;\Rightarrow\; O(2) = -8` },
                { do: <><M>{r`O`}</M> has only odd powers, so it changes its sign when <M>{r`x`}</M> does.</>, math: r`O(-2) = 8` },
                { do: <>The 5 stays as it is.</>, math: r`p(-2) = 8 + 5 = 13` },
              ],
              so: <>13</>,
            },
          ]}
          answer={<>12 and 13.</>}
          check={<><M>{r`p(2) + p(-2) = 10`}</M>, twice the even part.</>}
          trap={<>Assuming that <M>p</M> is odd and answering 3. The 5 spoils it.</>}
        />

        <Proof title="why an exponential passes every power" color={LIME}>
          <p>
            Take any power <M>k</M>. For whole <M>{r`n > 2k + 2`}</M>, expand <M>{r`2^n = (1 + 1)^n`}</M> with the binomial formula and keep a single term:
          </p>
          <MathBlock>{r`2^n > \binom{n}{k+1} = \frac{n(n-1)\cdots(n-k)}{(k+1)!} > \frac{(n/2)^{k+1}}{(k+1)!}.`}</MathBlock>
          <p>
            Each of the <M>{r`k + 1`}</M> factors on top is larger than <M>{r`n/2`}</M>. Divide by <M>{r`n^k`}</M>, and what remains on the right is <M>n</M> times a constant. It grows
            without limit, so <M>{r`2^n/n^k`}</M> does too.
          </p>
          <p>
            Any base above 1 works, since <M>{r`a^n = 2^{cn}`}</M> with <M>{r`c = \log_2 a > 0`}</M>. For logs, put <M>{r`x = e^t`}</M>:{" "}
            <M>{r`\tfrac{\ln x}{x^c} = \tfrac{t}{e^{ct}}`}</M>, and that&rsquo;s the same race again.
          </p>
        </Proof>

        <h2>What the third band is testing</h2>
        <p>
          Seeing the shape before calculating. A symmetry, a distance on a line, or how often two graphs cross settles each of these faster than algebra does.
        </p>
        <Practice accent={LIME} problems={FUNCTION_PROBLEMS} />

        <PrevNext
          prev={{ href: "/learn/math-foundations/svd", label: "The singular value decomposition" }}
          next={{ href: "/learn/math-foundations/limits", label: "Limits" }}
        />
        <p style={{ fontSize: 14.5, color: "var(--muted)" }}>
          Where this leads: the growth order decides what an algorithm costs, on{" "}
          <Link href="/learn/programming-and-algorithms/growth-rates-and-recurrences" style={link}>growth rates and recurrences</Link>.
        </p>
      </div>
    </article>
  );
}

const codeRace = `def overtakes_at(power):
    "the first whole x from 10 on where 2^x is ahead of x^power"
    x = 10
    while 2**x <= x**power:
        x = x + 1
    return x

for power in [3, 10, 20, 100]:
    print("2^x passes x to the power", power, "at x =", overtakes_at(power))

# x^0.01 against ln x. The x gets far too large to write down,
# so go up in t = ln x instead. Then x^0.01 is e^(0.01 t).
t = 100
while math.exp(0.01 * t) < t:
    t = t + 0.1
digits = t / math.log(10)
print("x^0.01 passes ln x at about x = 10 to the power", round(digits))`;

const outRace = `2^x passes x to the power 3 at x = 10
2^x passes x to the power 10 at x = 59
2^x passes x to the power 20 at x = 144
2^x passes x to the power 100 at x = 997
x^0.01 passes ln x at about x = 10 to the power 281`;
