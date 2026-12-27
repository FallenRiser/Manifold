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
import { NudgeChainLab } from "@/components/labs/NudgeChainLab";
import { CALCULUS_SETUP } from "@/lib/runtimeSetup";
import { CHAIN_PROBLEMS } from "@/content/math/chain";

export const metadata = {
  title: "The chain rule — Manifold",
  description:
    "The slope of a function inside a function: outside slope times inside slope. Why the two multiply, how to peel several layers, when a log helps, and the slope of an inverse. A lab that shows both stretches, four worked examples and a graded problem set.",
};

const LIME = "var(--c-fundamentals)";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const r = String.raw;

export default function ChainRulePage() {
  return (
    <article>
      <LessonHeader
        chips={["Calculus & optimisation", "Core idea"]}
        title={<>The chain rule</>}
        intro={<>You turn a crank. The first gear spins three times as fast as your hand, and the second one twice as fast as the first. How fast does the second gear spin? You&rsquo;ve just used the chain rule.</>}
      />

      <div className="lesson">
        <h2>Speeds multiply</h2>
        <p>
          <M>{r`(3x + 1)^2`}</M> is done in two steps. First <M>{r`u = 3x + 1`}</M>, and then <M>{r`y = u^2`}</M>. Start at <M>{r`x = 1`}</M> and nudge <M>x</M> a little:
        </p>
        <ul>
          <li>In the first step, <M>u</M> moves 3 times as far as <M>x</M>. That&rsquo;s the slope of <M>{r`3x + 1`}</M>.</li>
          <li>In the second step, <M>u</M> is at 4, and there <M>{r`u^2`}</M> has the slope <M>{r`2u = 8`}</M>. So <M>y</M> moves 8 times as far as <M>u</M>.</li>
          <li>Together, <M>y</M> moves <M>{r`8 \cdot 3 = 24`}</M> times as far as <M>x</M>.</li>
        </ul>
        <p>
          You can check that without the rule. Multiply out, <M>{r`(3x + 1)^2 = 9x^2 + 6x + 1`}</M>. The slope is <M>{r`18x + 6`}</M>, and at 1 that&rsquo;s 24. In general, for a function <M>g</M> inside a function{" "}
          <M>f</M>:
        </p>
        <MathBlock>{r`\big(f(g(x))\big)' = f'(g(x)) \cdot g'(x), \qquad \frac{dy}{dx} = \frac{dy}{du} \cdot \frac{du}{dx}.`}</MathBlock>
        <p>
          Both say the same: <strong>outside slope times inside slope</strong>. Look at where the outside slope is taken. The outer function never sees <M>x</M>. It gets <M>{r`g(x)`}</M>, so that&rsquo;s the place where you need
          its slope. In the example that was 4, not 1.
        </p>

        <PredictPrompt
          accent={LIME}
          prompt={<><M>{r`\sin x`}</M> has the slope 1 at 0. What slope does <M>{r`\sin(3x)`}</M> have there?</>}
          options={["1", "3", "1/3", "0"]}
          nudge="Locked in. The lab opens on just that. Compare the piece on the first line with the piece on the last one."
        />

        <LabFrame
          accent={LIME}
          tryThis={<>A small piece of the first line goes through both steps. Read off how much each step stretches it, and make the nudge smaller. Then slide <M>x</M> to about 0.5. What happens to the last piece, and
            which of the two steps is to blame?</>}
          insight={<>At 0 the first step stretches by 3 and the second by nearly 1, so <M>{r`\sin(3x)`}</M> has the slope 3. Near 0.52 the first step still stretches by 3. But there <M>{r`\sin u`}</M> is at its top and flat, and 3
            times 0 is 0. And at any size of the nudge, the two numbers multiply to the third.</>}
        >
          <NudgeChainLab />
        </LabFrame>

        <h2>How to use it: name the inside</h2>
        <ol>
          <li><strong>Find the inside.</strong> If you computed the value with a calculator, what would you work out first? That&rsquo;s <M>u</M>.</li>
          <li><strong>Differentiate the outside,</strong> and leave the inside alone. It stays in there just as it is.</li>
          <li><strong>Multiply by the slope of the inside.</strong></li>
        </ol>
        <p>With the slopes you know by heart, that gives a pattern for each kind of outside:</p>
        <div style={{ overflowX: "auto", overflowY: "hidden", margin: "1.2rem 0" }}>
          <table style={{ borderCollapse: "collapse", width: "100%", fontSize: 15.5 }}>
            <thead><tr>{["function", "slope", "for example"].map((t) => <th key={t} style={{ ...cell, color: "var(--muted)", fontWeight: 500 }}>{t}</th>)}</tr></thead>
            <tbody>
              {PATTERNS.map(([f, d, e]) => <tr key={f} style={line}><td style={cell}><M>{f}</M></td><td style={cell}><M>{d}</M></td><td style={cell}><M>{e}</M></td></tr>)}
            </tbody>
          </table>
        </div>
        <p>Don&rsquo;t learn the table. Go through the three steps for each line once, and you&rsquo;ll be able to write it down yourself.</p>

        <Quiz
          quick accent={LIME}
          questions={[
            { q: <>What is the slope of <M>{r`(5 - 2x)^3`}</M>?</>, options: [<M key="a">{r`3(5 - 2x)^2`}</M>, <M key="b">{r`-6(5 - 2x)^2`}</M>, <M key="c">{r`6(5 - 2x)^2`}</M>], answer: 1, explain: <>The outside gives <M>{r`3(5 - 2x)^2`}</M>, and the inside has the slope −2. The first answer forgets the inside, and the last one forgets its sign.</> },
            { q: <>In <M>{r`\ln(\cos x)`}</M>, which one is the inside?</>, options: [<M key="a">{r`\ln x`}</M>, <M key="b">{r`\cos x`}</M>, <M key="c">{r`x`}</M>], answer: 1, explain: <>You work out the cosine first, and then take its log. So the slope is <M>{r`\tfrac{1}{\cos x} \cdot (-\sin x) = -\tan x`}</M>.</> },
          ]}
        />

        <h2>Several layers: peel from the outside</h2>
        <p>
          If the inside has an inside of its own, the same step comes again. Each layer adds one factor. Take <M>{r`y = \ln(1 + e^{2x})`}</M>. From the outside in, that&rsquo;s a log, then 1 plus something, then an
          exponential, then <M>{r`2x`}</M>:
        </p>
        <MathBlock>{r`y' = \underbrace{\frac{1}{1 + e^{2x}}}_{\text{log}} \cdot \underbrace{e^{2x}}_{\text{exponential}} \cdot \underbrace{2}_{2x} \qquad = \frac{2e^{2x}}{1 + e^{2x}}.`}</MathBlock>
        <p>The 1 in the middle adds nothing, because a constant has the slope 0. At <M>{r`x = 0`}</M> the result is <M>{r`\tfrac{2}{2} = 1`}</M>.</p>
        <p>
          A deep neural network is just that, with a hundred layers. To train it, a computer peels it from the outside and keeps the product so far, so nothing is worked out twice. That&rsquo;s called{" "}
          <Link href="/learn/backpropagation/the-chain-rule" style={link}>backpropagation</Link>.
        </p>

        <h2>Take the log first</h2>
        <p>
          The slope of <M>{r`\ln f`}</M> is <M>{r`\tfrac{f'}{f}`}</M>. Turn that round, and you have a second way to any slope:
        </p>
        <MathBlock>{r`f' = f \cdot (\ln f)'.`}</MathBlock>
        <p>
          It pays when the log makes things simpler, because it turns products into sums and brings exponents down. The classic is <M>{r`x^x`}</M>. It isn&rsquo;t a power, since the exponent moves. And it isn&rsquo;t an exponential,
          since the base moves too. But <M>{r`\ln x^x = x\ln x`}</M> is an ordinary product:
        </p>
        <MathBlock>{r`(x\ln x)' = \ln x + 1 \qquad\Rightarrow\qquad (x^x)' = x^x(\ln x + 1).`}</MathBlock>
        <p>At 1 the slope is <M>{r`1 \cdot (0 + 1) = 1`}</M>.</p>

        <h2>The slope of an inverse</h2>
        <p>
          An inverse leads back: <M>{r`f^{-1}(f(x)) = x`}</M>. Differentiate both sides. On the left that&rsquo;s the chain rule, and on the right it&rsquo;s 1. So the two slopes multiply to 1:
        </p>
        <MathBlock>{r`(f^{-1})'(y) = \frac{1}{f'(x)}, \qquad \text{where } y = f(x).`}</MathBlock>
        <p>
          If <M>f</M> climbs 5 for every step, the way back climbs a fifth. For example, <M>{r`\ln`}</M> undoes <M>{r`e^x`}</M>. At <M>{r`y = e^x`}</M> its slope is <M>{r`\tfrac{1}{e^x} = \tfrac1y`}</M>, and that&rsquo;s the rule you
          know. Mind the place: you need the <M>x</M> that leads to <M>y</M>.
        </p>

        <Callout color={LIME} title="The slope that gets lost">
          <p style={{ marginBottom: 0 }}>
            The usual mistake is to stop after the outside: <M>{r`(\sin 2x)' = \cos 2x`}</M>. It looks finished, and it&rsquo;s wrong by a factor of 2. So make it a habit. After every slope, ask: was there more than a plain{" "}
            <M>x</M> inside? If so, there&rsquo;s one more factor.
          </p>
        </Callout>

        <p>
          This program works out the slope of <M>{r`\sqrt{1 + e^{2x}}`}</M> at 0, one layer at a time. It keeps two numbers: the value so far, and the slope so far.
        </p>
        <CodeBlock setup={CALCULUS_SETUP} fromScratch={codeChain} />
        <CodeOutput>{outChain}</CodeOutput>
        <p>
          The code keeps two numbers: the value so far, and the slope so far. Every layer updates both. That&rsquo;s all there is to it, and it works for as many layers as you like.
        </p>

        <FastRoute
          accent={LIME}
          moves={[
            [<>A bracket, root, log, sine or <M>e</M> with more than <M>x</M> inside</>, <>Outside slope with the inside untouched, times the slope of the inside.</>],
            [<>A log of a product, a quotient or a power</>, <>Split it with the log rules first: <M>{r`\ln\tfrac{a}{b} = \ln a - \ln b`}</M>. Then differentiate.</>],
            [<><M>x</M> below and in the exponent, or many factors</>, <><M>{r`f' = f \cdot (\ln f)'`}</M>.</>],
            [<>The slope of an inverse at <M>y</M></>, <>Find the <M>x</M> with <M>{r`f(x) = y`}</M> by trying small numbers. Then take one over <M>{r`f'(x)`}</M>.</>],
            [<>Only a few values given, no formula</>, <><M>{r`f'(g(a)) \cdot g'(a)`}</M>. Look up <M>{r`g(a)`}</M> first. It tells you where to look up <M>{r`f'`}</M>.</>],
          ]}
          heart={[
            <span key="1"><M>{r`(e^{ax})' = a\,e^{ax}`}</M>, <M>{r`(\ln g)' = \tfrac{g'}{g}`}</M>, <M>{r`(\sqrt g)' = \tfrac{g'}{2\sqrt g}`}</M></span>,
            <span key="2">The sigmoid: <M>{r`\sigma' = \sigma(1 - \sigma)`}</M>, at most <M>{r`\tfrac14`}</M></span>,
          ]}
          careful={[
            <span key="1">Forgetting the inside slope, above all a −1 as in <M>{r`e^{-x}`}</M>.</span>,
            <span key="2">Taking <M>{r`f'`}</M> at <M>x</M> instead of at <M>{r`g(x)`}</M>.</span>,
            <span key="3"><M>{r`\sin^2x`}</M> means <M>{r`(\sin x)^2`}</M>. There the square is the outside. In <M>{r`\sin(x^2)`}</M> it&rsquo;s the inside.</span>,
          ]}
          sheet={{ href: "/learn/revision/calculus", label: "calculus" }}
        />

        <h2>Four worked examples</h2>

        <Worked
          n={1}
          verify="160, -exp(-1/2)"
          title="Name the inside"
          technique="u for the inside, then two easy slopes"
          given={<>Find the slopes of <M>{r`(x^2 + 1)^5`}</M> and of <M>{r`e^{-x^2/2}`}</M> at 1.</>}
          read={<>Two functions, each with something inside.</>}
          plan={<>You could multiply out the first one. That&rsquo;s six terms, and it never works for the second. Name the inside instead.</>}
          parts={[
            {
              title: <>The slope of <M>{r`(x^2 + 1)^5`}</M> at 1</>,
              steps: [
                { do: <>What would you work out first? The bracket. That&rsquo;s the inside.</>, math: r`u = x^2 + 1, \qquad y = u^5` },
                { do: <>Find the slope of each of the two.</>, math: r`\frac{du}{dx} = 2x, \qquad \frac{dy}{du} = 5u^4` },
                { do: <>Multiply them.</>, math: r`\frac{dy}{dx} = 5u^4 \cdot 2x` },
                { do: <>At <M>{r`x = 1`}</M> the inside is <M>{r`u = 1 + 1 = 2`}</M>.</>, math: r`5 \cdot 2^4 \cdot 2 \cdot 1 = 5 \cdot 16 \cdot 2 = 160` },
              ],
              so: <>The slope is 160.</>,
            },
            {
              title: <>The slope of <M>{r`e^{-x^2/2}`}</M> at 1</>,
              steps: [
                { do: <>You work out the exponent first. So that&rsquo;s the inside.</>, math: r`u = -\tfrac{x^2}{2}, \qquad y = e^u` },
                { do: <>Find both slopes. The outside is its own slope.</>, math: r`\frac{du}{dx} = -\tfrac{2x}{2} = -x, \qquad \frac{dy}{du} = e^u` },
                { do: <>Multiply them, and put in 1.</>, math: r`e^{-x^2/2} \cdot (-x) \;\Rightarrow\; -e^{-1/2} \approx -0.6065` },
              ],
              so: <>The slope is <M>{r`-e^{-1/2} \approx -0.6065`}</M>.</>,
            },
          ]}
          answer={<>160, and <M>{r`-e^{-1/2} \approx -0.6065`}</M>.</>}
          check={<>The second is the bell curve. To the right of 0 it falls, so the minus is right.</>}
          trap={<>Writing <M>{r`5(2x)^4`}</M>. That differentiates the inside <em>inside</em> the bracket. The bracket stays as it was.</>}
        />

        <Worked
          n={2}
          verify="1/sqrt(2)"
          title="Three layers"
          technique="peel from the outside, one factor for each layer"
          given={<>Find the slope of <M>{r`\sqrt{1 + e^{2x}}`}</M> at 0.</>}
          read={<>A root, around a sum, around an exponential, around <M>{r`2x`}</M>.</>}
          plan={<>Say the layers aloud from the outside in, and write one factor for each.</>}
          steps={[
            { do: <>List the layers from the outside in: a root, then 1 plus something, then an exponential, then <M>{r`2x`}</M>.</> },
            { do: <>The root first. Its slope is one over twice the root, with everything inside left as it is.</>, math: r`\frac{1}{2\sqrt{1 + e^{2x}}}` },
            { do: <>Next, <M>{r`1 + e^{2x}`}</M>. The 1 has no slope. The exponential is its own slope, so the factor is</>, math: r`e^{2x}` },
            { do: <>Last, the inside of the exponential, <M>{r`2x`}</M>. Its slope is</>, math: r`2` },
            { do: <>Multiply all three. The 2 above and the 2 below cancel.</>, math: r`\frac{1}{2\sqrt{1 + e^{2x}}} \cdot e^{2x} \cdot 2 = \frac{e^{2x}}{\sqrt{1 + e^{2x}}}` },
            { do: <>Put in <M>{r`x = 0`}</M>, where <M>{r`e^0 = 1`}</M>.</>, math: r`\frac{1}{\sqrt{1 + 1}} = \frac{1}{\sqrt2} \approx 0.7071` },
          ]}
          answer={<><M>{r`\tfrac{1}{\sqrt2} \approx 0.7071`}</M>.</>}
          check={<>For large <M>x</M> the 1 doesn&rsquo;t matter, and the function is about <M>{r`e^x`}</M>. The slope is then about <M>{r`\tfrac{e^{2x}}{e^x} = e^x`}</M> too, as it should be.</>}
          trap={<>Losing the last factor 2. It cancels the 2 of the root here, so without it you&rsquo;d get exactly half.</>}
        />

        <Worked
          n={3}
          verify="0, 2/3"
          title="A product with something inside"
          technique="product rule outside, chain rule in one of the parts, then factor"
          given={<>At which two places does <M>{r`x^2e^{-3x}`}</M> have slope 0? The smaller one first.</>}
          read={<>A product of <M>{r`x^2`}</M> and <M>{r`e^{-3x}`}</M>. Only the second part has an inside.</>}
          plan={<>The last step of a calculation decides which rule comes first. Here you multiply last, so it&rsquo;s the product rule.</>}
          steps={[
            { do: <>Name the two parts of the product. The slope of <M>v</M> needs the chain rule: the inside <M>{r`-3x`}</M> has the slope −3.</>, math: r`\begin{aligned}u &= x^2 & u' &= 2x\\ v &= e^{-3x} & v' &= -3e^{-3x}\end{aligned}` },
            { do: <>Put them into <M>{r`u'v + uv'`}</M>.</>, math: r`2x\,e^{-3x} - 3x^2e^{-3x}` },
            { do: <>Both terms contain an <M>x</M> and <M>{r`e^{-3x}`}</M>. Take them out.</>, math: r`x\,e^{-3x}\,(2 - 3x)` },
            { do: <>A product is 0 when one of its factors is. <M>{r`e^{-3x}`}</M> never is, so two are left.</>, math: r`x = 0 \qquad\text{or}\qquad 2 - 3x = 0 \;\Rightarrow\; x = \tfrac23` },
          ]}
          answer={<>0 and <M>{r`\tfrac23`}</M>.</>}
          check={<>The function is 0 at 0 and positive everywhere else, so 0 is a valley. It dies out on the right, so there&rsquo;s a hill in between, at <M>{r`\tfrac23`}</M>.</>}
          trap={<>Dividing the equation by <M>x</M>. That throws away the solution 0.</>}
        />

        <Worked
          n={4}
          verify="1/4, 1/1048576"
          title="Why deep sigmoid networks stopped learning"
          technique="write the slope with the function itself"
          given={<>The sigmoid is <M>{r`\sigma(x) = \dfrac{1}{1 + e^{-x}}`}</M>. How steep can it be at most? A signal passes through ten sigmoids in a row. What&rsquo;s the largest factor that these ten can put into the slope?</>}
          read={<>First the slope at every place, then its largest value, then ten of them multiplied.</>}
          plan={<>One over something is a power: <M>{r`(1 + e^{-x})^{-1}`}</M>. Two layers of inside follow.</>}
          parts={[
            {
              title: <>The slope of the sigmoid</>,
              steps: [
                { do: <>Write it as a power, and name the inside.</>, math: r`\sigma = u^{-1}, \qquad u = 1 + e^{-x}` },
                { do: <>Find both slopes. In <M>u</M>, the exponent <M>{r`-x`}</M> has the slope −1.</>, math: r`\frac{d\sigma}{du} = -u^{-2}, \qquad \frac{du}{dx} = -e^{-x}` },
                { do: <>Multiply. The two minus signs cancel.</>, math: r`\sigma'(x) = \frac{e^{-x}}{(1 + e^{-x})^2}` },
                { do: <>Split it into two fractions.</>, math: r`= \frac{1}{1 + e^{-x}} \cdot \frac{e^{-x}}{1 + e^{-x}}`, why: <>The first one is <M>{r`\sigma`}</M>. And the two add up to 1, so the second one is <M>{r`1 - \sigma`}</M>.</> },
              ],
              so: <><M>{r`\sigma' = \sigma(1 - \sigma)`}</M></>,
            },
            {
              title: <>How steep can it be, and what do ten in a row leave?</>,
              steps: [
                { do: <><M>{r`\sigma`}</M> and <M>{r`1 - \sigma`}</M> are two numbers with the sum 1. Their product is largest when they&rsquo;re equal.</>, math: r`\sigma = \tfrac12 \;\Rightarrow\; \sigma' = \tfrac12 \cdot \tfrac12 = \tfrac14`, why: <>That happens at <M>{r`x = 0`}</M>.</> },
                { do: <>The chain rule multiplies one such factor for every layer. At best, each is a quarter.</>, math: r`\left(\tfrac14\right)^{10} = \frac{1}{1048576} \approx 0.00000095` },
              ],
              so: <>At most <M>{r`\tfrac14`}</M> each, and less than a millionth after ten.</>,
            },
          ]}
          answer={<><M>{r`\tfrac14`}</M>, and ten layers leave less than a millionth.</>}
          check={<>At 0, <M>{r`\sigma`}</M> is <M>{r`\tfrac12`}</M>, and at 0.1 it&rsquo;s 0.52498. That&rsquo;s 0.2498 for each unit.</>}
          trap={<>Thinking that the weights of the first layer just learn a bit more slowly. A step that small changes nothing at all, and that&rsquo;s <Link href="/learn/activation-functions/saturation" style={link}>why other activations took over</Link>.</>}
        />

        <Proof title="why the slopes multiply" color={LIME}>
          <p>
            It&rsquo;s tempting to write <M>{r`\tfrac{\Delta y}{\Delta x} = \tfrac{\Delta y}{\Delta u} \cdot \tfrac{\Delta u}{\Delta x}`}</M> and let everything shrink. The lab does just that. But <M>{r`\Delta u`}</M> may be 0
            although <M>x</M> has moved, and then you&rsquo;d divide by 0. Here&rsquo;s a way that never divides by it.
          </p>
          <p>
            Let <M>{r`u = g(x)`}</M>. That <M>f</M> has a slope at <M>u</M> means that for a small step <M>k</M>
          </p>
          <MathBlock>{r`f(u + k) = f(u) + \big(f'(u) + \varepsilon(k)\big)\,k, \qquad \varepsilon(k) \to 0 \text{ as } k \to 0.`}</MathBlock>
          <p>
            Put <M>{r`\varepsilon(0) = 0`}</M>, and it holds for <M>{r`k = 0`}</M> too. Now let <M>x</M> move by <M>h</M>. Then <M>u</M> moves by <M>{r`k = g(x + h) - g(x)`}</M>, and
          </p>
          <MathBlock>{r`\frac{f(g(x + h)) - f(g(x))}{h} = \big(f'(u) + \varepsilon(k)\big) \cdot \frac{g(x + h) - g(x)}{h}.`}</MathBlock>
          <p>
            Let <M>{r`h \to 0`}</M>. The fraction on the right goes to <M>{r`g'(x)`}</M>. And <M>k</M> goes to 0, because <M>g</M> has a slope at <M>x</M> and so doesn&rsquo;t jump there. With it <M>{r`\varepsilon(k)`}</M> goes to 0.
            What&rsquo;s left is <M>{r`f'(g(x)) \cdot g'(x)`}</M>.
          </p>
        </Proof>

        <h2>What the third band is testing</h2>
        <p>
          Using the rule without a formula in front of you. It works for a function you know at a single place only, for an equation that holds everywhere, and for one step repeated five times.
        </p>
        <Practice accent={LIME} problems={CHAIN_PROBLEMS} />

        <PrevNext
          prev={{ href: "/learn/math-foundations/derivatives", label: "Derivatives: the rate of change" }}
          next={{ href: "/learn/math-foundations/continuity-and-differentiability", label: "Continuity and differentiability" }}
        />
        <p style={{ fontSize: 14.5, color: "var(--muted)" }}>
          Where this leads: read backwards, the chain rule becomes <Link href="/learn/math-foundations/integrals" style={link}>substitution in an integral</Link>. With many weights at once, it becomes{" "}
          <Link href="/learn/backpropagation" style={link}>the training of a neural network</Link>.
        </p>
      </div>
    </article>
  );
}

const cell: React.CSSProperties = { textAlign: "left", padding: "9px 22px 9px 0", verticalAlign: "middle" };
const line: React.CSSProperties = { borderTop: "1px solid var(--border)" };
const PATTERNS: [string, string, string][] = [
  [r`g^n`, r`n\,g^{n-1} \cdot g'`, r`(x^2 + 3)^4 \to 4(x^2 + 3)^3 \cdot 2x`],
  [r`\sqrt g`, r`\tfrac{g'}{2\sqrt g}`, r`\sqrt{1 + x^2} \to \tfrac{x}{\sqrt{1 + x^2}}`],
  [r`\tfrac1g`, r`-\tfrac{g'}{g^2}`, r`\tfrac{1}{1 + x^2} \to -\tfrac{2x}{(1 + x^2)^2}`],
  [r`e^g`, r`e^g \cdot g'`, r`e^{-3x} \to -3e^{-3x}`],
  [r`\ln g`, r`\tfrac{g'}{g}`, r`\ln(1 + x^2) \to \tfrac{2x}{1 + x^2}`],
  [r`\sin g`, r`\cos g \cdot g'`, r`\sin(x^2) \to 2x\cos(x^2)`],
];

const codeChain = `value = 0.0            # start at x = 0
slope = 1.0            # so far nothing has been stretched

# layer 1: double it. Its slope is 2 everywhere.
slope = slope * 2
value = 2 * value
print("after 2x:        value", value, "  slope", slope)

# layer 2: e to that. The slope of e^u at u is e^u.
slope = slope * math.exp(value)
value = math.exp(value)
print("after e^u:       value", value, "  slope", slope)

# layer 3: add 1. Its slope is 1.
slope = slope * 1
value = 1 + value
print("after 1 + u:     value", value, "  slope", slope)

# layer 4: take the root. The slope of sqrt(u) at u is 1 / (2 sqrt(u)).
slope = slope * 1 / (2 * math.sqrt(value))
value = math.sqrt(value)
print("after the root:  value", round(value, 4), "  slope", round(slope, 4))

# check: measure the slope of the whole thing directly
def whole(x):
    return math.sqrt(1 + math.exp(2 * x))
h = 0.000001
print("measured directly:", round((whole(h) - whole(-h)) / (2 * h), 4))`;

const outChain = `after 2x:        value 0.0   slope 2.0
after e^u:       value 1.0   slope 2.0
after 1 + u:     value 2.0   slope 2.0
after the root:  value 1.4142   slope 0.7071
measured directly: 0.7071`;
