import Link from "next/link";
import { M, MathBlock } from "@/components/Math";
import { LessonHeader, Callout, Proof, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { FastRoute } from "@/components/FastRoute";
import { PredictPrompt } from "@/components/PredictPrompt";
import { Quiz } from "@/components/Quiz";
import { Worked } from "@/components/Worked";
import { Practice } from "@/components/Practice";
import { SlopeTraceLab } from "@/components/labs/SlopeTraceLab";
import { CALCULUS_SETUP } from "@/lib/runtimeSetup";
import { DERIVATIVE_PROBLEMS } from "@/content/math/derivatives";

export const metadata = {
  title: "Derivatives: the rate of change — Manifold",
  description:
    "How fast is something changing right now? The slope as a limit, every slope worth knowing by heart, the sum, product and quotient rules with their reasons, and tangent lines. A lab that draws the slopes of a curve, four worked examples and a graded problem set.",
};

const LIME = "var(--c-fundamentals)";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const r = String.raw;

export default function DerivativesPage() {
  return (
    <article>
      <LessonHeader
        chips={["Calculus & optimisation", "Core idea"]}
        title={<>Derivatives: the rate of change</>}
        intro={<>Your car says 72 km/h right now. But speed is distance divided by time, and &ldquo;right now&rdquo; takes no time at all. So what does that number mean?</>}
      />

      <div className="lesson">
        <h2>Speed at one moment</h2>
        <p>
          A ball rolls down a ramp. After <M>x</M> seconds it has gone <M>{r`x^2`}</M> metres. Between second 3 and second 4 it goes from 9 to 16 metres. That&rsquo;s 7 metres in one second, so its
          average speed is 7. But it kept getting faster. To find its speed <em>at</em> second 3, look at a shorter stretch, and then at a shorter one still:
        </p>
        <div style={{ overflowX: "auto", margin: "1.2rem 0" }}>
          <table style={{ borderCollapse: "collapse", fontSize: 15.5 }}>
            <thead><tr>{["from 3 to", "metres", "seconds", "average speed"].map((t) => <th key={t} style={{ ...cell, color: "var(--muted)", fontWeight: 500 }}>{t}</th>)}</tr></thead>
            <tbody>
              {[["4", "7", "1", "7"], ["3.1", "0.61", "0.1", "6.1"], ["3.01", "0.0601", "0.01", "6.01"], ["3.001", "0.006001", "0.001", "6.001"]].map((t) => (
                <tr key={t[0]} style={line}>{t.map((v, i) => <td key={i} style={{ ...cell, fontVariantNumeric: "tabular-nums", fontWeight: i === 3 ? 700 : undefined }}>{v}</td>)}</tr>
              ))}
            </tbody>
          </table>
        </div>
        <p>The numbers settle on 6. A line of algebra shows why. Call the length of the stretch <M>h</M>:</p>
        <MathBlock>{r`\frac{(3 + h)^2 - 3^2}{h} = \frac{6h + h^2}{h} = 6 + h.`}</MathBlock>
        <p>
          As <M>h</M> shrinks, only the 6 is left. That&rsquo;s the speed at second 3. Note the order: divide first, and only then let <M>h</M> go to 0. If you put in{" "}
          <M>{r`h = 0`}</M> at the start, you get <M>{r`\tfrac00`}</M>, and that says nothing.
        </p>
        <p>The same steps work for any function <M>f</M> at any place <M>x</M>. The result is its <strong>derivative</strong>:</p>
        <MathBlock>{r`f'(x) = \lim_{h \to 0}\frac{f(x + h) - f(x)}{h}.`}</MathBlock>
        <p>
          In a picture it&rsquo;s the <strong>slope</strong> of the curve: how far it rises for each step to the right, measured over a step so short that the curve looks straight. You&rsquo;ll also
          see it written as <M>{r`\tfrac{dy}{dx}`}</M> or <M>{r`\tfrac{d}{dx}f(x)`}</M>. All three mean the same.
        </p>

        <PredictPrompt
          accent={LIME}
          prompt={<>You measure the slope of <M>{r`\sin x`}</M> at every place, and draw the slopes as a curve of their own. Which curve is it?</>}
          options={["sin x again", "cos x", "−sin x", "A straight line"]}
          nudge="Locked in. The lab opens on sin x. Slide to the right and look at the lower graph."
        />

        <LabFrame
          accent={LIME}
          tryThis={<>Slide from left to right, and let the lower graph mark the slope at every place. Which curve does it draw for <M>{r`\sin x`}</M>? For <M>{r`e^x`}</M>? For <M>{r`|x|`}</M>? Then set the step
            to 1, and trace <M>{r`\sin x`}</M> once more.</>}
          insight={<>The slopes of <M>{r`\sin x`}</M> draw <M>{r`\cos x`}</M>. Those of <M>{r`e^x`}</M> draw <M>{r`e^x`}</M> again. Those of <M>{r`|x|`}</M> jump from −1 to 1, so at 0 there&rsquo;s no slope. And with a
            step of 1 the curve comes out half a step too far left, because an average belongs to the middle of its stretch.</>}
        >
          <SlopeTraceLab />
        </LabFrame>

        <h2>What the number tells you</h2>
        <ul>
          <li><strong>Its sign</strong> says which way the curve goes: plus is up, minus is down (always read from left to right).</li>
          <li><strong>Its size</strong> says how steep it is. With slope 6, a step of 0.01 changes the height by about 0.06.</li>
          <li><strong>Zero</strong> means level. That may be a hilltop, a valley, or a ledge in between. How to tell is the subject of <Link href="/learn/math-foundations/maxima-and-minima" style={link}>maxima and minima</Link>.</li>
        </ul>
        <p>
          Close to a place <M>a</M>, the curve nearly is a straight line: the <strong>tangent</strong>. It starts at the height <M>{r`f(a)`}</M> and climbs with the slope{" "}
          <M>{r`f'(a)`}</M>:
        </p>
        <MathBlock>{r`f(x) \approx f(a) + f'(a)\,(x - a).`}</MathBlock>
        <p>
          That lets you do roots in your head. The slope of <M>{r`\sqrt x`}</M> at 4 is <M>{r`\tfrac14`}</M> (the table below says why). So <M>{r`\sqrt{4.1}`}</M> is about{" "}
          <M>{r`2 + \tfrac14 \cdot 0.1 = 2.025`}</M>. The calculator says 2.0248.
        </p>

        <Quiz
          quick accent={LIME}
          questions={[
            { q: <>You know that <M>{r`f(2) = 10`}</M> and <M>{r`f'(2) = -3`}</M>. About how large is <M>{r`f(2.1)`}</M>?</>, options: ["7", "9.7", "10.3", "−0.3"], answer: 1, explain: <>A step of 0.1 times the slope −3 is −0.3. So the height goes from 10 to about 9.7.</> },
          ]}
        />

        <h2>The slopes to know by heart</h2>
        <div style={{ overflowX: "auto", margin: "1.2rem 0" }}>
          <table style={{ borderCollapse: "collapse", width: "100%", maxWidth: 560, fontSize: 15.5 }}>
            <thead><tr>{["function", "slope", "for example"].map((t) => <th key={t} style={{ ...cell, color: "var(--muted)", fontWeight: 500 }}>{t}</th>)}</tr></thead>
            <tbody>
              {SLOPES.map(([f, d, e]) => <tr key={f} style={line}><td style={cell}><M>{f}</M></td><td style={cell}><M>{d}</M></td><td style={{ ...cell, color: "var(--muted)" }}>{e}</td></tr>)}
            </tbody>
          </table>
        </div>
        <ul>
          <li>
            <strong>Roots and fractions are powers.</strong> <M>{r`\sqrt x = x^{1/2}`}</M> and <M>{r`\tfrac1x = x^{-1}`}</M>. So the first rule gives you both, and you never have to learn them separately.
          </li>
          <li>
            <strong>The power goes down by one,</strong> also when it&rsquo;s negative: from <M>{r`x^{-1}`}</M> to <M>{r`x^{-2}`}</M>.
          </li>
          <li>
            <strong><M>{r`x^2`}</M> and <M>{r`2^x`}</M> are different things.</strong> In the first, <M>x</M> is the base, and the rule for powers works. In the second it&rsquo;s the exponent, and the slope is the
            function itself times a number.
          </li>
          <li>
            <strong>Angles are in radians.</strong> With degrees, every slope of a sine would come with a factor <M>{r`\tfrac{\pi}{180}`}</M>.
          </li>
        </ul>

        <h2>Sums: one term at a time</h2>
        <p>If two things grow together, their speeds add. And three times as much grows three times as fast:</p>
        <MathBlock>{r`(u + v)' = u' + v', \qquad (c\,u)' = c\,u'.`}</MathBlock>
        <p>
          So <M>{r`(5x^3 + 2\ln x - 4)' = 15x^2 + \tfrac2x`}</M>. The −4 disappears, because moving a graph up or down doesn&rsquo;t tilt it.
        </p>

        <h2>Products: each part gets its turn</h2>
        <p>
          A rectangle has the sides <M>u</M> and <M>v</M>, so its area is <M>{r`uv`}</M>. Now both sides grow a little. The area gains a strip on the right and a strip on top. The small corner is a tiny amount times
          a tiny amount, and it doesn&rsquo;t matter in the limit:
        </p>
        <Strips />
        <MathBlock>{r`(uv)' = u'v + uv'.`}</MathBlock>
        <p>
          For example, <M>{r`(x\sin x)' = 1 \cdot \sin x + x\cos x`}</M>. It&rsquo;s tempting to multiply the two slopes instead. Test that on something you know:{" "}
          <M>{r`x^2 \cdot x^3 = x^5`}</M> has the slope <M>{r`5x^4`}</M>. The rule gives <M>{r`2x \cdot x^3 + x^2 \cdot 3x^2 = 5x^4`}</M>. Multiplying the slopes gives <M>{r`6x^3`}</M>, and that&rsquo;s wrong.
        </p>

        <h2>Quotients: top first, then a minus</h2>
        <MathBlock>{r`\left(\frac uv\right)' = \frac{u'v - uv'}{v^2}.`}</MathBlock>
        <p>
          A growing top makes a fraction larger, and a growing bottom makes it smaller. That&rsquo;s why the second part has the minus. With it you get the last line of the table:
        </p>
        <MathBlock>{r`(\tan x)' = \left(\frac{\sin x}{\cos x}\right)' = \frac{\cos x \cdot \cos x + \sin x \cdot \sin x}{\cos^2x} = \frac{1}{\cos^2x}.`}</MathBlock>
        <p>
          If there&rsquo;s only one term below, don&rsquo;t use the rule at all. Divide: <M>{r`\tfrac{x^3 + 5}{x} = x^2 + 5x^{-1}`}</M>, and the slope is <M>{r`2x - 5x^{-2}`}</M>.
        </p>

        <Quiz
          quick accent={LIME}
          questions={[
            { q: <>What is the slope of <M>{r`x^3e^x`}</M>?</>, options: [<M key="a">{r`3x^2e^x`}</M>, <M key="b">{r`3x^2e^x + x^3e^x`}</M>, <M key="c">{r`3x^2 + e^x`}</M>], answer: 1, explain: <>Each part gets its turn, and the other one stays. The first answer lets only <M>{r`x^3`}</M> have a turn.</> },
            { q: <>And of <M>{r`\dfrac{x}{e^x}`}</M>?</>, options: [<M key="a">{r`\dfrac{1}{e^x}`}</M>, <M key="b">{r`\dfrac{x - 1}{e^x}`}</M>, <M key="c">{r`\dfrac{1 - x}{e^x}`}</M>], answer: 2, explain: <><M>{r`\tfrac{1 \cdot e^x - x \cdot e^x}{e^{2x}} = \tfrac{1 - x}{e^x}`}</M>. The second answer starts with the bottom, and that turns the sign round.</> },
          ]}
        />

        <Callout color={LIME} title="A curve can refuse to have a slope">
          <p style={{ marginBottom: 0 }}>
            At a corner, like that of <M>{r`|x|`}</M> at 0, the slope is −1 from the left and 1 from the right. The limit needs one number, so there&rsquo;s no derivative there. Machine learning is full of
            such corners. The most used activation of neural networks, <M>{r`\max(0, x)`}</M>, has one. What to do about them is on{" "}
            <Link href="/learn/math-foundations/continuity-and-differentiability" style={link}>continuity and differentiability</Link>.
          </p>
        </Callout>

        <p>
          Never sure of a rule? Measure it. This program takes a tiny step to the left and to the right of 2, and compares the slope it finds with what the rule says.
        </p>
        <CodeBlock setup={CALCULUS_SETUP} fromScratch={codeSlopes} />
        <CodeOutput>{outSlopes}</CodeOutput>
        <p>
          That&rsquo;s how you check any derivative you&rsquo;re unsure of: measure it. Going a little to the left <em>and</em> a little to the right is more exact than going one way, for the reason you saw in the lab.
        </p>

        <FastRoute
          accent={LIME}
          moves={[
            [<>A root, or <M>x</M> below a fraction line</>, <>Write it as a power first: <M>{r`\tfrac{1}{\sqrt x} = x^{-1/2}`}</M>.</>],
            [<>One single term below</>, <>Divide every term by it. No quotient rule.</>],
            [<>A long product, and the slope at one of its zeros</>, <>Differentiate only the factor that&rsquo;s 0 there. Every other term still contains it, so they all vanish.</>],
            [<>A limit like <M>{r`\tfrac{g(a + h) - g(a)}{h}`}</M></>, <>That <em>is</em> <M>{r`g'(a)`}</M>. Take the slope and don&rsquo;t expand anything.</>],
            [<>&ldquo;The tangent at <M>a</M>&rdquo;</>, <><M>{r`y = f(a) + f'(a)(x - a)`}</M>. If it has to pass through a point that isn&rsquo;t on the curve, make <M>a</M> the unknown.</>],
          ]}
          heart={[
            <span key="ln"><M>{r`(\ln x)' = \tfrac1x`}</M>, <M>{r`(\sin x)' = \cos x`}</M>, <M>{r`(\cos x)' = -\sin x`}</M></span>,
            <span key="rt"><M>{r`(\sqrt x)' = \tfrac{1}{2\sqrt x}`}</M>, <M>{r`(\tfrac1x)' = -\tfrac1{x^2}`}</M></span>,
            <span key="pr"><M>{r`(uv)' = u'v + uv'`}</M>, <M>{r`(\tfrac uv)' = \tfrac{u'v - uv'}{v^2}`}</M></span>,
          ]}
          careful={[
            <span key="p"><M>{r`(uv)'`}</M> isn&rsquo;t <M>{r`u'v'`}</M>.</span>,
            <span key="e"><M>{r`(e^x)'`}</M> isn&rsquo;t <M>{r`x\,e^{x-1}`}</M>. The power rule needs <M>x</M> in the base.</span>,
            <span key="c">The minus in <M>{r`(\cos x)' = -\sin x`}</M>, and the order in the quotient rule.</span>,
          ]}
          sheet={{ href: "/learn/revision/calculus", label: "calculus" }}
        />

        <h2>Four worked examples</h2>

        <Worked
          n={1}
          verify="6*x - 5, 7"
          title="From the definition"
          technique="expand, cancel the h, and then take the limit"
          given={<>Use the definition to find the slope of <M>{r`f(x) = 3x^2 - 5x + 2`}</M> at any <M>x</M>, and then at 2.</>}
          read={<>&ldquo;Use the definition&rdquo; is an order. The rules give the answer at once, and they aren&rsquo;t what&rsquo;s asked for.</>}
          plan={<>Work out <M>{r`f(x + h) - f(x)`}</M>. Everything without an <M>h</M> has to cancel. Then you can divide by <M>h</M>.</>}
          steps={[
            { do: <>Put <M>{r`x + h`}</M> in for <M>x</M>, and multiply out.</>, math: r`\begin{aligned}f(x + h) &= 3(x + h)^2 - 5(x + h) + 2\\ &= 3x^2 + 6xh + 3h^2 - 5x - 5h + 2\end{aligned}` },
            { do: <>Take away <M>{r`f(x) = 3x^2 - 5x + 2`}</M>.</>, math: r`f(x + h) - f(x) = 6xh + 3h^2 - 5h`, why: <>Every term without an <M>h</M> has cancelled. If one is left, there&rsquo;s a slip before it.</> },
            { do: <>Divide by <M>h</M>.</>, math: r`\frac{6xh + 3h^2 - 5h}{h} = 6x + 3h - 5`, why: <>That&rsquo;s allowed, because <M>h</M> gets small and is never 0.</> },
            { do: <>Now let <M>h</M> go to 0. Nothing is divided by it any more.</>, math: r`6x + 3h - 5 \;\to\; 6x - 5` },
            { do: <>Put in <M>{r`x = 2`}</M>.</>, math: r`6 \cdot 2 - 5 = 7` },
          ]}
          answer={<><M>{r`f'(x) = 6x - 5`}</M>, and the slope at 2 is 7.</>}
          check={<>The slope is 0 at <M>{r`\tfrac56`}</M>, and that&rsquo;s where this parabola has its lowest point: at <M>{r`-\tfrac{b}{2a}`}</M>.</>}
          trap={<>Putting in <M>{r`h = 0`}</M> too early, and concluding that there&rsquo;s no answer because <M>{r`\tfrac00`}</M> came out.</>}
        />

        <Worked
          n={2}
          verify="3*exp(1), -3/25, 1"
          title="One product, one quotient"
          technique="name the two parts, and write down four small pieces"
          given={<>What is the slope of <M>{r`x^2\ln x`}</M> at <M>{r`x = e`}</M>? What is the slope of <M>{r`\dfrac{x}{x^2 + 1}`}</M> at 2, and at which positive <M>x</M> is it 0?</>}
          read={<>Two different rules. The last question asks for a place and not for a slope.</>}
          plan={<>Write <M>u</M>, <M>v</M>, <M>{r`u'`}</M> and <M>{r`v'`}</M> down separately, then put them together. Most mistakes happen when you try to do it in one go.</>}
          parts={[
            {
              title: <>The slope of <M>{r`x^2\ln x`}</M> at <M>e</M></>,
              steps: [
                { do: <>Name the two parts, and find the slope of each.</>, math: r`\begin{aligned}u &= x^2 & u' &= 2x\\ v &= \ln x & v' &= \tfrac1x\end{aligned}` },
                { do: <>Put the four pieces into <M>{r`u'v + uv'`}</M>.</>, math: r`2x \cdot \ln x + x^2 \cdot \tfrac1x = 2x\ln x + x` },
                { do: <>Put in <M>{r`x = e`}</M>, and use <M>{r`\ln e = 1`}</M>.</>, math: r`2e \cdot 1 + e = 3e \approx 8.15` },
              ],
              so: <>The slope is <M>{r`3e`}</M>.</>,
            },
            {
              title: <>The slope of <M>{r`\dfrac{x}{x^2 + 1}`}</M> at 2, and where it&rsquo;s 0</>,
              steps: [
                { do: <>Again the four pieces first.</>, math: r`\begin{aligned}u &= x & u' &= 1\\ v &= x^2 + 1 & v' &= 2x\end{aligned}` },
                { do: <>Put them into <M>{r`\tfrac{u'v - uv'}{v^2}`}</M>.</>, math: r`\frac{1 \cdot (x^2 + 1) - x \cdot 2x}{(x^2 + 1)^2}` },
                { do: <>Tidy up the top before you do anything else.</>, math: r`x^2 + 1 - 2x^2 = 1 - x^2 \;\Rightarrow\; \frac{1 - x^2}{(x^2 + 1)^2}` },
                { do: <>Put in <M>{r`x = 2`}</M>.</>, math: r`\frac{1 - 4}{(4 + 1)^2} = -\frac{3}{25}` },
                { do: <>A fraction is 0 when its top is 0.</>, math: r`1 - x^2 = 0 \;\Rightarrow\; x = 1 \text{ or } x = -1`, why: <>The question asks for the positive one.</> },
              ],
              so: <>The slope at 2 is <M>{r`-\tfrac{3}{25}`}</M>, and it&rsquo;s 0 at 1.</>,
            },
          ]}
          answer={<><M>{r`3e`}</M>, then <M>{r`-\tfrac3{25}`}</M>, and 1.</>}
          check={<>The quotient is 0.5 at 1 and 0.4 at 2. So it goes down after 1, as the minus says.</>}
          trap={<>Differentiating top and bottom separately. That would give <M>{r`\tfrac1{2x}`}</M>, which is never 0.</>}
        />

        <Worked
          n={3}
          verify="13/16"
          title="Rewrite before you differentiate"
          technique="divide first, and only powers are left"
          given={<>Find the slope of <M>{r`\dfrac{x^2 + 3\sqrt x}{x}`}</M> at 4.</>}
          read={<>It looks like a job for the quotient rule.</>}
          plan={<>There&rsquo;s a single term below. Divide by it, and the quotient is gone. The rule would give the same, after a root inside a fraction inside a fraction.</>}
          steps={[
            { do: <>Write the root as a power, and divide each term above by the <M>x</M> below.</>, math: r`\frac{x^2 + 3x^{1/2}}{x} = \frac{x^2}{x} + \frac{3x^{1/2}}{x}` },
            { do: <>Dividing subtracts the exponents.</>, math: r`= x + 3x^{1/2 - 1} = x + 3x^{-1/2}` },
            { do: <>Now use the power rule on each term. The exponent comes down to the front, and goes down by one.</>, math: r`1 + 3 \cdot \left(-\tfrac12\right)x^{-1/2 - 1} = 1 - \tfrac32x^{-3/2}` },
            { do: <>Work out the power at 4. The minus means one over, the 2 below means a root, and the 3 means cubed.</>, math: r`4^{-3/2} = \frac{1}{(\sqrt4)^3} = \frac{1}{2^3} = \frac18` },
            { do: <>Put it in.</>, math: r`1 - \tfrac32 \cdot \tfrac18 = 1 - \tfrac{3}{16} = \tfrac{13}{16}` },
          ]}
          answer={<><M>{r`\tfrac{13}{16}`}</M>.</>}
          check={<>At 4 the function is 5.5, and at 4.1 it&rsquo;s about 5.5816. That&rsquo;s 0.816 for each unit, and <M>{r`\tfrac{13}{16} = 0.8125`}</M>.</>}
          trap={<>Going from <M>{r`-\tfrac12`}</M> to <M>{r`+\tfrac12`}</M>. One less than <M>{r`-\tfrac12`}</M> is <M>{r`-\tfrac32`}</M>.</>}
        />

        <Worked
          n={4}
          verify="33/14, 3/14"
          title="A line that fits three points"
          technique="write the miss as a function of the unknown, and set its slope to 0"
          given={<>You measured <M>{r`(1, 2)`}</M>, <M>{r`(2, 5)`}</M> and <M>{r`(3, 7)`}</M>, and look for a line <M>{r`y = wx`}</M>. Which <M>w</M> makes the sum of the squared misses smallest, and how large is that sum?</>}
          read={<>The unknown is <M>w</M>. The <M>x</M>s and <M>y</M>s are measured numbers, so they&rsquo;re constants here.</>}
          plan={<>Write down the sum, multiply it out, and find where its slope in <M>w</M> is 0. It&rsquo;s a parabola that opens upwards, so that place is the lowest one.</>}
          steps={[
            { do: <>At each point, the miss is the measured <M>y</M> minus the predicted <M>{r`wx`}</M>.</>, math: r`2 - 1w, \qquad 5 - 2w, \qquad 7 - 3w` },
            { do: <>Square the three misses, and add them up.</>, math: r`L(w) = (2 - w)^2 + (5 - 2w)^2 + (7 - 3w)^2` },
            { do: <>Multiply out each square.</>, math: r`\begin{aligned}(2 - w)^2 &= 4 - 4w + w^2\\ (5 - 2w)^2 &= 25 - 20w + 4w^2\\ (7 - 3w)^2 &= 49 - 42w + 9w^2\end{aligned}` },
            { do: <>Add the three lines, column by column.</>, math: r`L(w) = 78 - 66w + 14w^2` },
            { do: <>Differentiate by <M>w</M>. The 78 has no <M>w</M> in it, so it plays no part.</>, math: r`L'(w) = -66 + 28w` },
            { do: <>At the lowest point the slope is 0.</>, math: r`-66 + 28w = 0 \;\Rightarrow\; w = \tfrac{66}{28} = \tfrac{33}{14} \approx 2.36` },
            { do: <>Put it back in to see how large the miss is.</>, math: r`78 - 66 \cdot \tfrac{33}{14} + 14 \cdot \left(\tfrac{33}{14}\right)^2 = 78 - \tfrac{1089}{14} = \tfrac{3}{14}` },
          ]}
          answer={<><M>{r`w = \tfrac{33}{14}`}</M>, and the sum is <M>{r`\tfrac3{14} \approx 0.21`}</M>.</>}
          check={<>Taken alone, the three points ask for 2, 2.5 and 2.33. The answer lies between them.</>}
          trap={<>Differentiating by <M>x</M>, out of habit. The letter you may change is the one you differentiate by.</>}
        />
        <p>
          The last example is how a model learns. It has one weight and three points, and a real model has millions of both. But the plan is the same: write down how wrong you are, and follow the slope down.
        </p>

        <Proof title="where the table comes from" color={LIME}>
          <p>
            <strong>Powers.</strong> Expand <M>{r`(x + h)^n = x^n + n\,x^{n-1}h + (\text{terms with } h^2 \text{ or more})`}</M>. Subtract <M>{r`x^n`}</M> and divide by <M>h</M>. The first term left is{" "}
            <M>{r`n\,x^{n-1}`}</M>, and all the others still contain an <M>h</M>, so they go to 0. That&rsquo;s for whole <M>n</M>. For any other power use <M>{r`x^a = e^{a\ln x}`}</M> and the{" "}
            <Link href="/learn/math-foundations/chain-rule" style={link}>chain rule</Link>: the slope is <M>{r`x^a \cdot \tfrac ax = a\,x^{a-1}`}</M>.
          </p>
          <p>
            <strong>The other three</strong> each come from one of the <Link href="/learn/math-foundations/limits" style={link}>standard limits</Link>:
          </p>
          <MathBlock>{r`\frac{e^{x+h} - e^x}{h} = e^x \cdot \frac{e^h - 1}{h} \;\to\; e^x \cdot 1,`}</MathBlock>
          <MathBlock>{r`\frac{\ln(x + h) - \ln x}{h} = \frac1x \cdot \frac{\ln(1 + \frac hx)}{\frac hx} \;\to\; \frac1x \cdot 1,`}</MathBlock>
          <MathBlock>{r`\frac{\sin(x + h) - \sin x}{h} = \cos x \cdot \frac{\sin h}{h} - \sin x \cdot \frac{1 - \cos h}{h} \;\to\; \cos x.`}</MathBlock>
          <p>
            In the last line, <M>{r`\tfrac{1 - \cos h}{h} = h \cdot \tfrac{1 - \cos h}{h^2} \to 0 \cdot \tfrac12`}</M>. The cosine works in the same way.
          </p>
          <p>
            <strong>Products.</strong> Add and subtract <M>{r`u(x)\,v(x + h)`}</M>, and the change of the product splits into the two strips:
          </p>
          <MathBlock>{r`\frac{u(x+h)v(x+h) - u(x)v(x)}{h} = \frac{u(x+h) - u(x)}{h}\,v(x+h) + u(x)\,\frac{v(x+h) - v(x)}{h}.`}</MathBlock>
          <p>
            In the limit that&rsquo;s <M>{r`u'v + uv'`}</M>. For the quotient <M>{r`q = \tfrac uv`}</M>, use the product rule on <M>{r`u = qv`}</M>. It says <M>{r`u' = q'v + qv'`}</M>, and you solve for{" "}
            <M>{r`q'`}</M>.
          </p>
        </Proof>

        <h2>What the third band is testing</h2>
        <p>
          Looking before calculating. A place where most terms vanish, a limit you already know under another name, a place that should be the unknown. If you&rsquo;re multiplying out ten brackets, stop.
        </p>
        <Practice accent={LIME} problems={DERIVATIVE_PROBLEMS} />

        <PrevNext
          prev={{ href: "/learn/math-foundations/limits", label: "Limits" }}
          next={{ href: "/learn/math-foundations/chain-rule", label: "The chain rule" }}
        />
        <p style={{ fontSize: 14.5, color: "var(--muted)" }}>
          Where this leads: to train a model you need the slope of its error for every weight. For one weight, that&rsquo;s{" "}
          <Link href="/learn/linear-regression/what-is-a-gradient" style={link}>what a gradient is</Link>.
        </p>
      </div>
    </article>
  );
}

const cell: React.CSSProperties = { textAlign: "left", padding: "8px 22px 8px 0", verticalAlign: "top" };
const line: React.CSSProperties = { borderTop: "1px solid var(--border)" };
const SLOPES: [string, string, React.ReactNode][] = [
  [r`x^n`, r`n\,x^{n-1}`, <><M>{r`x^3`}</M> at 2: slope 12</>],
  [r`\sqrt x`, r`\tfrac{1}{2\sqrt x}`, <>at 4: <M>{r`\tfrac14`}</M></>],
  [r`\tfrac1x`, r`-\tfrac{1}{x^2}`, <>at 3: <M>{r`-\tfrac19`}</M></>],
  [r`e^x`, r`e^x`, <>at 0: 1</>],
  [r`a^x`, r`a^x\ln a`, <><M>{r`2^x`}</M> at 0: <M>{r`\ln 2 \approx 0.693`}</M></>],
  [r`\ln x`, r`\tfrac1x`, <>at 2: <M>{r`\tfrac12`}</M></>],
  [r`\sin x`, r`\cos x`, <>at 0: 1</>],
  [r`\cos x`, r`-\sin x`, <>at 0: 0</>],
  [r`\tan x`, r`\tfrac{1}{\cos^2x}`, <>at 0: 1</>],
];

/** A rectangle u by v whose sides both grow a little: the product rule as two strips. */
function Strips() {
  const word = { fontSize: 17, fontWeight: 700, textAnchor: "middle" as const, fill: "var(--ink)" };
  return (
    <svg viewBox="0 0 380 224" role="img" aria-label="A rectangle with sides u and v. Growing u adds a strip on the right, growing v adds a strip on top, and a tiny corner is left over." style={{ width: "100%", maxWidth: 400, height: "auto", display: "block", margin: "14px auto" }}>
      <rect x={46} y={56} width={220} height={130} fill="color-mix(in srgb, var(--mark-fundamentals) 26%, var(--surface))" stroke="var(--ink)" strokeWidth={1.6} />
      <rect x={266} y={56} width={44} height={130} fill="var(--mark-regression)" />
      <rect x={46} y={24} width={220} height={32} fill="var(--mark-neural)" />
      <rect x={266} y={24} width={44} height={32} fill="var(--border-strong)" />
      <text x={156} y={127} {...word}>uv</text>
      <text x={156} y={46} {...word} fill="var(--surface)">u · change of v</text>
      <text x={318} y={127} {...word} textAnchor="start" fontSize={15}>change</text>
      <text x={318} y={146} {...word} textAnchor="start" fontSize={15}>of u · v</text>
      <text x={156} y={210} {...word}>u</text>
      <text x={28} y={127} {...word}>v</text>
    </svg>
  );
}

const codeSlopes = `def slope(f, x):
    "how steep f is at x, measured with a tiny step to both sides"
    h = 0.00001
    return (f(x + h) - f(x - h)) / (2 * h)

# four functions
def cube(x):      return x**3
def one_over(x):  return 1 / x
def product(x):   return x * math.sin(x)
def quotient(x):  return x / math.exp(x)

def compare(name, f, by_rule):
    print(f"{name}   measured {slope(f, 2):9.6f}   by the rule {by_rule:9.6f}")

compare("x^3    ", cube, 3 * 2**2)
compare("1/x    ", one_over, -1 / 2**2)
compare("ln x   ", math.log, 1 / 2)
compare("cos x  ", math.cos, -math.sin(2))
compare("x sin x", product, math.sin(2) + 2 * math.cos(2))
compare("x / e^x", quotient, (1 - 2) / math.exp(2))`;

const outSlopes = `x^3       measured 12.000000   by the rule 12.000000
1/x       measured -0.250000   by the rule -0.250000
ln x      measured  0.500000   by the rule  0.500000
cos x     measured -0.909297   by the rule -0.909297
x sin x   measured  0.077004   by the rule  0.077004
x / e^x   measured -0.135335   by the rule -0.135335`;
