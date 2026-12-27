import Link from "next/link";
import { M, MathBlock } from "@/components/Math";
import { LessonHeader, Callout, Proof, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { PredictPrompt } from "@/components/PredictPrompt";
import { Worked } from "@/components/Worked";
import { Practice } from "@/components/Practice";
import { RemainingWaitLab } from "@/components/labs/RemainingWaitLab";
import { CALCULUS_SETUP } from "@/lib/runtimeSetup";
import { EXPONENTIAL_PROBLEMS } from "@/content/math/exponential";

export const metadata = {
  title: "Uniform and exponential — Manifold",
  description:
    "The two densities you meet first: every place equally likely, and the wait for something that can happen at any moment. Why the exponential forgets how long you've waited, which of several events comes first, and what rounding or capping a wait does. A lab, four worked examples and a graded problem set.",
};

const LIME = "var(--c-fundamentals)";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const cell: React.CSSProperties = { padding: "9px 16px 9px 0", textAlign: "left", verticalAlign: "middle" };
const line: React.CSSProperties = { borderBottom: "1px solid var(--border)" };
const r = String.raw;

export default function UniformExponentialPage() {
  return (
    <article>
      <LessonHeader
        chips={["Probability", "Core idea"]}
        title={<>Uniform and exponential</>}
        intro={<>Taxis pass at random moments, one every 10 minutes on average. You&rsquo;ve already waited 10 minutes. How much longer
          should you expect to stand there?</>}
      />

      <div className="lesson">
        <h2>Uniform: no place is special</h2>
        <p>
          <M>X</M> is <strong>uniform</strong> on <M>a</M> to <M>b</M> when equal lengths have equal chances. The density is flat, and its area must
          be 1, so its height is <M>{r`\tfrac{1}{b-a}`}</M>. You rarely need an integral: <strong>probability is length divided by length</strong>.
        </p>
        <MathBlock>{r`E[X] = \frac{a+b}{2}, \qquad \operatorname{Var}(X) = \frac{(b-a)^2}{12}, \qquad F(x) = \frac{x-a}{b-a}.`}</MathBlock>
        <p>
          If you learn that <M>X</M> landed in some smaller stretch, it&rsquo;s uniform on that stretch. The rest has been ruled out, and what&rsquo;s
          left is still flat.
        </p>

        <h2>Exponential: the gap in a random stream</h2>
        <p>
          Events arrive as a <Link href="/learn/math-foundations/poisson" style={link}>Poisson stream</Link> at rate <M>{r`\lambda`}</M>. How long until
          the next one, <M>T</M>? &ldquo;Longer than <M>t</M>&rdquo; means that nothing happened during <M>t</M>, and you know the chance of that:
        </p>
        <MathBlock>{r`P(T > t) = e^{-\lambda t}, \qquad f(t) = \lambda e^{-\lambda t}, \qquad E[T] = \frac1\lambda, \qquad \operatorname{Var}(T) = \frac1{\lambda^2}.`}</MathBlock>
        <p>
          That&rsquo;s the <strong>exponential distribution</strong>. Learn the first formula and work from there, because nearly every question is about
          the tail. Counting events and waiting for them are two views of the same stream.
        </p>
        <div style={{ overflowX: "auto", overflowY: "hidden", margin: "1.3rem 0" }}>
          <table style={{ borderCollapse: "collapse", fontSize: 14.5, minWidth: 470 }}>
            <thead><tr style={{ borderBottom: "2px solid var(--border-strong)" }}><th style={cell}></th><th style={cell}>Uniform on <M>a</M> to <M>b</M></th><th style={cell}>Exponential, rate <M>{r`\lambda`}</M></th></tr></thead>
            <tbody>
              <tr style={line}><td style={cell}>mean</td><td style={cell}><M>{r`\tfrac{a+b}{2}`}</M></td><td style={cell}><M>{r`\tfrac1\lambda`}</M></td></tr>
              <tr style={line}><td style={cell}>standard deviation</td><td style={cell}><M>{r`\tfrac{b-a}{\sqrt{12}}`}</M></td><td style={cell}><M>{r`\tfrac1\lambda`}</M>, the same as the mean</td></tr>
              <tr style={line}><td style={cell}>median</td><td style={cell}><M>{r`\tfrac{a+b}{2}`}</M></td><td style={cell}><M>{r`\tfrac{\ln 2}\lambda`}</M>, well below the mean</td></tr>
              <tr><td style={cell}>longer than <M>t</M></td><td style={cell}><M>{r`\tfrac{b-t}{b-a}`}</M></td><td style={cell}><M>{r`e^{-\lambda t}`}</M></td></tr>
            </tbody>
          </table>
        </div>

        <h2>It doesn&rsquo;t know how long you&rsquo;ve waited</h2>
        <PredictPrompt
          accent={LIME}
          prompt={<>Taxis pass at random, every 10 minutes on average. You&rsquo;ve been standing there for 10 minutes. How long do you still have to wait, on
            average?</>}
          options={["Hardly at all, one is due", "About 5 minutes", "About 10 minutes", "About 20 minutes"]}
          nudge="Locked in. In the lab, slide the time you've already waited and watch the lower curve."
        />

        <LabFrame
          accent={LIME}
          tryThis={<>Slide the time already waited from 0 to 15 minutes, first for the random taxis. Then switch to the bus that&rsquo;s certain to come within
            20 minutes, and do it again.</>}
          insight={<>For the taxis, cutting off the part you&rsquo;ve lived through and stretching the rest back to area 1 gives <em>exactly</em> the curve you
            began with. Ten more minutes, however long you&rsquo;ve stood there. The bus is different: every minute you wait really does bring it closer.</>}
        >
          <RemainingWaitLab />
        </LabFrame>

        <MathBlock>{r`P(T > s + t \mid T > s) = \frac{e^{-\lambda(s+t)}}{e^{-\lambda s}} = e^{-\lambda t} = P(T > t).`}</MathBlock>
        <p>
          This is called being <strong>memoryless</strong>, and among continuous waits only the exponential is. It&rsquo;s right for things that strike
          from outside: a call, a radioactive decay, a power cut. It&rsquo;s wrong for things that wear out, like a tyre.
        </p>

        <Callout color={LIME} title="Rate or mean? They're each other upside down">
          <p style={{ marginBottom: 0 }}>
            &ldquo;Exponential with parameter 5&rdquo; can mean 5 events per minute or 5 minutes per event, depending on the book. Look at the unit. The
            exponent has no unit, so it must be <em>time divided by the mean</em>. With a mean of 8 minutes,{" "}
            <M>{r`P(T > 12) = e^{-12/8}`}</M>. Written that way, you can&rsquo;t get it wrong.
          </p>
        </Callout>

        <h2>Several clocks at once</h2>
        <p>
          Two independent waits with rates <M>a</M> and <M>b</M>. The <em>first</em> to ring is later than <M>t</M> when both are:{" "}
          <M>{r`e^{-at}e^{-bt} = e^{-(a+b)t}`}</M>. So <strong>the first of several is exponential, and the rates add</strong>. And which one is it?
        </p>
        <MathBlock>{r`P(\text{the one with rate } a \text{ comes first}) = \frac{a}{a+b}.`}</MathBlock>
        <p>
          For the <em>last</em> of two, go in stages: wait for the first, and then the other one starts afresh, because it has no memory. With equal means of
          6 minutes that&rsquo;s <M>{r`3 + 6 = 9`}</M>.
        </p>

        <h2>Rounded, capped, and made to order</h2>
        <ul>
          <li><strong>Rounded up</strong> to whole units, an exponential becomes a <Link href="/learn/math-foundations/binomial" style={link}>geometric</Link>{" "}
            wait. Every new unit ends the wait with the same chance, <M>{r`1 - e^{-\lambda}`}</M>.</li>
          <li><strong>Capped</strong> at <M>c</M>, it has a lump of probability <M>{r`e^{-\lambda c}`}</M> sitting exactly at <M>c</M>, and its mean is the area
            under the tail up to there: <M>{r`\int_0^c e^{-\lambda t}dt = \tfrac{1 - e^{-\lambda c}}{\lambda}`}</M>.</li>
          <li><strong>Made to order.</strong> If <M>U</M> is uniform on 0 to 1, then <M>{r`-\tfrac1\lambda \ln U`}</M> is exponential. In general{" "}
            <M>{r`F^{-1}(U)`}</M> has CDF <M>F</M>. That&rsquo;s how a computer turns one random number generator into every distribution there is.</li>
        </ul>
        <p>
          A million people wait, 10 minutes on average. The waits are made from evenly spread numbers with the formula above. Then the program asks: if you’ve already waited, how much longer will it take?
        </p>
        <CodeBlock setup={CALCULUS_SETUP} fromScratch={codeExpo} />
        <CodeOutput>{outExpo}</CodeOutput>
        <p>
          The mean and the standard deviation are both 10, and half of the people are done after 6.93 minutes. However long you’ve waited, the average rest is again 10 minutes. And counted in blocks of 10 minutes, the exponential turns into the geometric.
        </p>

        <h2>Four worked examples</h2>

        <Worked
          n={1}
          verify="15, 75, 1/4"
          title="A train some time in the next half hour"
          technique="length over length, and a shorter stretch after a clue"
          given={<>A train arrives at a moment spread evenly over the next 30 minutes. Find the mean and variance of the arrival time. If it hasn&rsquo;t come
            after 10 minutes, what is the chance that it comes in the 5 minutes after that?</>}
          read={<>A uniform on 0 to 30, and then a clue that rules out the first third.</>}
          plan={<>Formulas for the first part. For the second, start again with the stretch that&rsquo;s left.</>}
          parts={[
            {
              title: <>Mean and variance</>,
              steps: [
                { do: <>The arrival time is uniform from <M>{r`a = 0`}</M> to <M>{r`b = 30`}</M>. The mean is the middle.</>, math: r`\frac{0 + 30}{2} = 15` },
                { do: <>The variance is the squared length, divided by 12.</>, math: r`\frac{(30 - 0)^2}{12} = \frac{900}{12} = 75` },
              ],
              so: <>15 minutes, and 75</>,
            },
            {
              title: <>After 10 minutes without a train</>,
              steps: [
                { do: <>The first 10 minutes are ruled out. What’s left runs from 10 to 30, a length of 20.</> },
                { do: <>On that stretch every moment is still equally likely. The next 5 minutes are a length of 5.</>, math: r`\frac{5}{20} = \frac14` },
              ],
              so: <><M>{r`\tfrac14`}</M></>,
            },
          ]}
          answer={<>15, 75 and <M>{r`\tfrac14`}</M>.</>}
          check={<>By the definition: <M>{r`\frac{P(10 < X < 15)}{P(X > 10)} = \frac{5/30}{20/30} = \frac14`}</M>.</>}
          trap={<>Answering <M>{r`\tfrac5{30}`}</M>. That was true before you&rsquo;d waited. Unlike the exponential, a uniform remembers.</>}
        />

        <Worked
          n={2}
          verify="0.2231, 0.2387, 5.545"
          title="Waits with a mean of 8 minutes"
          technique="everything from the tail"
          given={<>Waits are exponential with a mean of 8 minutes. Find <M>{r`P(T > 12)`}</M> and <M>{r`P(4 < T < 8)`}</M> to four decimal places, and the
            median to three.</>}
          read={<>The mean is given, not the rate. So the exponent is time over 8.</>}
          plan={<>A range is a difference of two tails. The median is where the tail is one half.</>}
          parts={[
            {
              title: <>Longer than 12 minutes</>,
              steps: [
                { do: <>The tail of an exponential is <M>{r`e`}</M> to the minus time over mean.</>, math: r`P(T > 12) = e^{-12/8} = e^{-1.5} = 0.2231` },
              ],
              so: <>0.2231</>,
            },
            {
              title: <>Between 4 and 8 minutes</>,
              steps: [
                { do: <>“Longer than 4, but not longer than 8” is a difference of two tails.</>, math: r`P(T > 4) = e^{-4/8} = e^{-0.5} = 0.6065, \qquad P(T > 8) = e^{-8/8} = e^{-1} = 0.3679` },
                { do: <>Subtract. (With more decimals it’s <M>{r`0.60653 - 0.36788`}</M>.)</>, math: r`0.60653 - 0.36788 = 0.2387` },
              ],
              so: <>0.2387</>,
            },
            {
              title: <>The median</>,
              steps: [
                { do: <>Half of all waits are longer than the median <M>{r`m`}</M>.</>, math: r`e^{-m/8} = \tfrac12` },
                { do: <>The unknown is in the exponent, so take the log.</>, math: r`-\frac m8 = \ln\tfrac12 = -\ln 2` },
                { do: <>Multiply by −8.</>, math: r`m = 8\ln 2 = 8 \times 0.693147 = 5.545` },
              ],
              so: <>5.545 minutes</>,
            },
          ]}
          answer={<>0.2231, 0.2387 and 5.545 minutes.</>}
          check={<>A few long waits pull the mean up to 8 while the median stays at 5.5. The tail at the mean is always{" "}
            <M>{r`e^{-1} = 0.368`}</M>, less than a half.</>}
          trap={<>Using <M>{r`e^{-8 \times 12}`}</M>. If a perfectly ordinary wait comes out as impossible, you&rsquo;ve mixed up rate and mean.</>}
        />

        <Worked
          n={3}
          verify="1, 1/3, 0.1353"
          title="Which part fails first?"
          technique="turn means into rates, then add the rates"
          given={<>A machine has three parts whose lifetimes are independent and exponential, with means of 2, 3 and 6 years. How long until the first failure,
            on average? What is the chance that the part with the 3-year mean is the first to fail? That nothing fails in two years?</>}
          read={<>Three clocks running together, and we want the first to ring.</>}
          plan={<>Means don&rsquo;t add. Rates do.</>}
          parts={[
            {
              title: <>The time until the first failure</>,
              steps: [
                { do: <>Turn each mean into a rate: one over the mean.</>, math: r`\tfrac12, \qquad \tfrac13, \qquad \tfrac16 \quad \text{failures per year}` },
                { do: <>The first of several exponentials is exponential too, and its rate is the sum of the rates.</>, math: r`\tfrac12 + \tfrac13 + \tfrac16 = \tfrac36 + \tfrac26 + \tfrac16 = 1` },
                { do: <>The mean is one over the rate.</>, math: r`\frac11 = 1 \text{ year}` },
              ],
              so: <>1 year</>,
            },
            {
              title: <>Which part fails first?</>,
              steps: [
                { do: <>Each part comes first with its share of the total rate. The part with the 3-year mean has the rate <M>{r`\tfrac13`}</M>.</>, math: r`\frac{1/3}{1} = \frac13` },
              ],
              so: <><M>{r`\tfrac13`}</M></>,
            },
            {
              title: <>No failure in two years</>,
              steps: [
                { do: <>That’s the tail of the first failure at 2, with the rate 1.</>, math: r`e^{-1 \cdot 2} = e^{-2} = 0.1353` },
              ],
              so: <>0.1353</>,
            },
          ]}
          answer={<>1 year, <M>{r`\tfrac13`}</M> and 0.1353.</>}
          check={<>The three shares are <M>{r`\tfrac12, \tfrac13, \tfrac16`}</M> and add to 1. The first failure comes earlier than even the weakest part&rsquo;s own
            mean of 2 years, as it should.</>}
          trap={<>Averaging the means, or taking the smallest of them. Three chances to fail make trouble come sooner than any single one.</>}
        />

        <Worked
          n={4}
          verify="4.3233, 5.5167"
          title="Two ways to charge for a call"
          technique="area under the tail for a cap, geometric for rounding up"
          given={<>Calls last an exponential time with a mean of 5 minutes. Plan A charges for the actual time, but never more than 10 minutes. Plan B charges
            for every minute that is started. How many minutes are charged on average under each? Give four decimal places.</>}
          read={<>Two functions of <M>T</M>: <M>{r`\min(T, 10)`}</M>, and <M>T</M> rounded up.</>}
          plan={<>Neither needs a new density. For the cap, stop the tail integral at 10. For rounding up, find the chance that a started minute is the
            last.</>}
          parts={[
            {
              title: <>Plan A: charged time, at most 10 minutes</>,
              steps: [
                { do: <>For something that can’t be negative, the average is the area under its tail. So look at the tail of the charged time.</> },
                { do: <>Up to 10 minutes it’s the tail of the call itself, <M>{r`e^{-t/5}`}</M>. Beyond 10 it’s 0, because nobody is charged more.</>, math: r`E = \int_0^{10} e^{-t/5}\,dt` },
                { do: <>An antiderivative of <M>{r`e^{-t/5}`}</M> is <M>{r`-5e^{-t/5}`}</M>.</>, math: r`\left[-5e^{-t/5}\right]_0^{10} = -5e^{-2} + 5 = 5(1 - e^{-2})` },
                { do: <>Work it out.</>, math: r`5 \times (1 - 0.135335) = 4.3233` },
              ],
              so: <>4.3233 minutes</>,
            },
            {
              title: <>Plan B: every started minute</>,
              steps: [
                { do: <>Take a minute that has just started. The call doesn’t remember how long it has lasted. So the chance that it ends within this minute is always the same.</>, math: r`p = 1 - e^{-1/5} = 1 - 0.818731 = 0.181269` },
                { do: <>So the number of started minutes is a wait for the first success, with probability <M>{r`p`}</M> each time. On average that takes <M>{r`\tfrac1p`}</M>.</>, math: r`\frac{1}{0.181269} = 5.5167` },
              ],
              so: <>5.5167 minutes</>,
            },
          ]}
          answer={<>4.3233 minutes under A and 5.5167 under B.</>}
          check={<>A must be a little below 5, since it only cuts off long calls. B must be above 5 by about half a minute, the average rounding.</>}
          trap={<>Taking <M>{r`\min(5, 10) = 5`}</M> for plan A. The average of a capped call isn&rsquo;t the cap of the average call.</>}
        />

        <Proof title="the variance, who comes first, and why nothing else forgets" color={LIME}>
          <p>
            <strong>Mean and variance.</strong> With the <Link href="/learn/math-foundations/integrals" style={link}>factorial integral</Link>,{" "}
            <M>{r`E[T^n] = \int_0^\infty t^n \lambda e^{-\lambda t}dt = \tfrac{n!}{\lambda^n}`}</M>. So <M>{r`E[T] = \tfrac1\lambda`}</M>,{" "}
            <M>{r`E[T^2] = \tfrac2{\lambda^2}`}</M>, and the variance is <M>{r`\tfrac1{\lambda^2}`}</M>. For the uniform on 0 to 1,{" "}
            <M>{r`E[U^2] - E[U]^2 = \tfrac13 - \tfrac14 = \tfrac1{12}`}</M>, and stretching by <M>{r`b - a`}</M> multiplies by its square.
          </p>
          <p><strong>Who comes first.</strong> The clock with rate <M>a</M> rings around <M>t</M> while the other is still silent:</p>
          <MathBlock>{r`\int_0^\infty a e^{-at} \cdot e^{-bt}\,dt = \frac{a}{a+b}.`}</MathBlock>
          <p>
            <strong>Nothing else forgets.</strong> Let <M>{r`G(t) = P(T > t)`}</M>. Being memoryless says <M>{r`G(s + t) = G(s)\,G(t)`}</M>. Then{" "}
            <M>{r`G(n) = G(1)^n`}</M>, and <M>{r`G(\tfrac1n)^n = G(1)`}</M>, so <M>{r`G(q) = G(1)^q`}</M> for every fraction <M>q</M>. <M>G</M> never rises, so
            there&rsquo;s no room for it to do anything else in between. Write <M>{r`G(1) = e^{-\lambda}`}</M> and you have the exponential.
          </p>
        </Proof>

        <h2>What the third band is testing</h2>
        <p>
          Trading one picture for another: a sum of waits for a count of events, points on a line for the gaps between them, a race for one step at a time.
          The integrals you&rsquo;d otherwise need disappear.
        </p>
        <Practice accent={LIME} problems={EXPONENTIAL_PROBLEMS} />

        <PrevNext
          prev={{ href: "/learn/math-foundations/densities", label: "Density: probability as area" }}
          next={{ href: "/learn/math-foundations/distributions", label: "Distributions you'll actually meet" }}
        />
        <p style={{ fontSize: 14.5, color: "var(--muted)" }}>
          Where this leads: put two exponentials back to back and you get the sharp-peaked density behind{" "}
          <Link href="/learn/regularized-regression/lasso-as-a-laplace-prior" style={link}>the lasso</Link>.
        </p>
      </div>
    </article>
  );
}

const codeExpo = `people = 1_000_000
u = (np.arange(people) + 0.5) / people        # spread evenly over 0 to 1
wait = -10 * np.log(u)                        # exponential with mean 10

print("mean", round(wait.mean(), 2))
print("standard deviation", round(wait.std(), 2))
print("median", round(np.median(wait), 2))

for already in [0, 10, 30]:
    still_there = wait[wait > already]
    share = len(still_there) / people
    rest = still_there.mean() - already
    print(f"after {already} minutes, {share:.1%} are still waiting")
    print(f"   for another {rest:.2f} minutes on average")

# in which block of 10 minutes does the wait end?
p = 1 - math.exp(-1)                          # chance that a block is the last one
for block in [1, 2, 3]:
    counted = np.mean((wait > 10 * (block - 1)) & (wait <= 10 * block))
    geometric = (1 - p)**(block - 1) * p
    print("ends in block", block, " counted:", round(counted, 4))
    print("                 geometric:", round(geometric, 4))`;

const outExpo = `mean 10.0
standard deviation 10.0
median 6.93
after 0 minutes, 100.0% are still waiting
   for another 10.00 minutes on average
after 10 minutes, 36.8% are still waiting
   for another 10.00 minutes on average
after 30 minutes, 5.0% are still waiting
   for another 10.00 minutes on average
ends in block 1  counted: 0.6321
                 geometric: 0.6321
ends in block 2  counted: 0.2325
                 geometric: 0.2325
ends in block 3  counted: 0.0855
                 geometric: 0.0855`;
