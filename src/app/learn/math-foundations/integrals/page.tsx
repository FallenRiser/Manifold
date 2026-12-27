import Link from "next/link";
import { M, MathBlock } from "@/components/Math";
import { LessonHeader, Callout, Proof, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { PredictPrompt } from "@/components/PredictPrompt";
import { Worked } from "@/components/Worked";
import { Practice } from "@/components/Practice";
import { EndlessAreaLab } from "@/components/labs/EndlessAreaLab";
import { CALCULUS_SETUP } from "@/lib/runtimeSetup";
import { INTEGRAL_PROBLEMS } from "@/content/math/integrals";

export const metadata = {
  title: "Integrals you need for probability — Manifold",
  description:
    "The part of integration that probability uses, from the beginning: areas from antiderivatives, regions that never end, substitution, integration by parts, symmetry shortcuts, and integrals over a two-dimensional region. A lab, four worked examples and a graded problem set.",
};

const LIME = "var(--c-fundamentals)";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const cell: React.CSSProperties = { padding: "9px 16px 9px 0", textAlign: "left" };
const line: React.CSSProperties = { borderBottom: "1px solid var(--border)" };
const r = String.raw;

/** the triangle 0 < x < y < 1, sliced one way or the other */
function Slices({ across }: { across: boolean }) {
  const S = 150, O = 26, X = (v: number) => O + v * S, Y = (v: number) => 14 + (1 - v) * S;
  return (
    <figure style={{ flex: "1 1 210px", maxWidth: 270, margin: 0 }}>
      <svg viewBox="0 0 200 196" style={{ width: "100%", height: "auto", display: "block" }} role="img"
        aria-label={across ? "The triangle above the diagonal, cut into horizontal slices from x = 0 to x = y" : "The same triangle, cut into vertical slices from y = x to y = 1"}>
        <polygon points={`${X(0)},${Y(0)} ${X(0)},${Y(1)} ${X(1)},${Y(1)}`} fill="var(--mark-fundamentals)" opacity={0.22} />
        {[0.2, 0.4, 0.6, 0.8].map((v) => (across
          ? <line key={v} x1={X(0)} x2={X(v)} y1={Y(v)} y2={Y(v)} stroke="var(--mark-fundamentals)" strokeWidth={v === 0.6 ? 6 : 2} />
          : <line key={v} x1={X(v)} x2={X(v)} y1={Y(v)} y2={Y(1)} stroke="var(--mark-fundamentals)" strokeWidth={v === 0.4 ? 6 : 2} />))}
        <line x1={X(0)} y1={Y(0)} x2={X(1)} y2={Y(1)} stroke="var(--ink)" strokeWidth={1.5} strokeDasharray="4 4" />
        <path d={`M${X(0)} ${Y(1.02)}V${Y(0)}H${X(1.05)}`} fill="none" stroke="var(--muted)" strokeWidth={1.5} />
        <text x={X(0.5)} y={Y(0) + 17} fontSize={13} textAnchor="middle" fill="var(--muted)">x</text>
        <text x={X(0) - 13} y={Y(0.5) + 4} fontSize={13} textAnchor="middle" fill="var(--muted)">y</text>
        <text x={X(0.7)} y={Y(0.42)} fontSize={13} textAnchor="middle" fill="var(--muted)">y = x</text>
      </svg>
      <figcaption style={{ fontSize: 14, color: "var(--muted)", lineHeight: 1.5 }}>
        {across ? <>Fix <M>y</M>. The slice runs from <M>{r`x = 0`}</M> to <M>{r`x = y`}</M>.</> : <>Fix <M>x</M>. The slice runs from <M>{r`y = x`}</M> to <M>{r`y = 1`}</M>.</>}
      </figcaption>
    </figure>
  );
}

export default function IntegralsPage() {
  return (
    <article>
      <LessonHeader
        chips={["Calculus & optimisation", "Beginner"]}
        title={<>Integrals you need for probability</>}
        intro={<>Draw <M>{r`1/x`}</M> and <M>{r`1/x^2`}</M> and you can hardly tell them apart. Both sink towards zero and never arrive. But the area
          under one of them stops growing, and the area under the other never does.</>}
      />

      <div className="lesson">
        <h2>An area, from a derivative run backwards</h2>
        <p>
          The <strong>integral</strong> <M>{r`\int_a^b f(x)\,dx`}</M> is the area between the curve and the axis from <M>a</M> to <M>b</M>. Parts below
          the axis count as negative. You could cut it into thin strips and add them. There&rsquo;s a much shorter way.
        </p>
        <p>
          Slide the right end along. When it moves a little, the area grows by a thin strip as tall as the curve. So{" "}
          <strong>the area grows at the rate <M>{r`f(x)`}</M></strong>, and its <Link href="/learn/math-foundations/derivatives" style={link}>derivative</Link>{" "}
          is <M>f</M>. To find an area, look for a function <M>F</M> whose derivative is <M>f</M>, and subtract:
        </p>
        <MathBlock>{r`\int_a^b f(x)\,dx = F(b) - F(a), \qquad\text{where } F' = f.`}</MathBlock>
        <p>These are the ones you&rsquo;ll use nearly every time. Differentiate the right column to check it.</p>
        <div style={{ overflowX: "auto", overflowY: "hidden", margin: "1.2rem 0" }}>
          <table style={{ borderCollapse: "collapse", fontSize: 15, minWidth: 330 }}>
            <thead><tr style={{ borderBottom: "2px solid var(--border-strong)" }}><th style={cell}><M>{r`f(x)`}</M></th><th style={cell}><M>{r`F(x)`}</M></th></tr></thead>
            <tbody>
              <tr style={line}><td style={cell}><M>{r`x^n`}</M>, if <M>{r`n \ne -1`}</M></td><td style={cell}><M>{r`\dfrac{x^{n+1}}{n+1}`}</M></td></tr>
              <tr style={line}><td style={cell}><M>{r`\dfrac1x`}</M>, for <M>{r`x > 0`}</M></td><td style={cell}><M>{r`\ln x`}</M></td></tr>
              <tr style={line}><td style={cell}><M>{r`e^{ax}`}</M></td><td style={cell}><M>{r`\dfrac{e^{ax}}{a}`}</M></td></tr>
              <tr><td style={cell}><M>{r`\cos x`}</M>, <M>{r`\sin x`}</M></td><td style={cell}><M>{r`\sin x`}</M>, <M>{r`-\cos x`}</M></td></tr>
            </tbody>
          </table>
        </div>
        <p>
          Sums and constant factors go straight through: <M>{r`\int (3f + g) = 3\int f + \int g`}</M>. Products do not. For the area between two
          curves, integrate the upper one minus the lower one.
        </p>

        <h2>A region with no end can have an area</h2>
        <PredictPrompt
          accent={LIME}
          prompt={<>Start at <M>{r`x = 1`}</M> and go right for ever. Which curves have only a finite area under them?</>}
          options={["1/x and 1/x² both do", "Only 1/x² does", "Neither, since they never reach zero"]}
          nudge="Locked in. Drag the right end of the lab far out and follow the lower graph, the area so far."
        />

        <LabFrame
          accent={LIME}
          tryThis={<>Take each curve out to 1,000,000. Watch the lower graph, where every step to the right makes the region ten times as long. Which
            areas are still rising?</>}
          insight={<>Under <M>{r`1/x`}</M>, every tenfold stretch adds the same 2.303, for ever. Under <M>{r`1/x^2`}</M> it adds a tenth of what the last
            one did, and the total closes in on 1. Going down to zero isn&rsquo;t enough. The curve has to go down <em>fast enough</em>.</>}
        >
          <EndlessAreaLab />
        </LabFrame>

        <p>To get the area of an endless region, stop at <M>b</M>, and then let <M>b</M> run:</p>
        <MathBlock>{r`\int_1^\infty \frac{dx}{x^2} = \lim_{b \to \infty}\left[-\frac1x\right]_1^b = \lim_{b\to\infty}\left(1 - \frac1b\right) = 1, \qquad \int_1^b \frac{dx}{x} = \ln b \to \infty.`}</MathBlock>
        <ul>
          <li><M>{r`\int_1^\infty x^{-p}\,dx`}</M> is finite exactly when <M>{r`p > 1`}</M>.</li>
          <li>A curve that shoots up at 0 works the other way round: <M>{r`\int_0^1 x^{-p}\,dx`}</M> is finite exactly when <M>{r`p < 1`}</M>.</li>
          <li>An exponential always goes down fast enough: <M>{r`\int_0^\infty e^{-ax}\,dx = \tfrac1a`}</M> for <M>{r`a > 0`}</M>.</li>
        </ul>

        <h2>Substitution undoes the chain rule</h2>
        <p>
          Look for a function <em>together with its derivative</em>. In <M>{r`\int_0^1 x\,e^{-x^2}dx`}</M> the inside is <M>{r`u = x^2`}</M>, and its
          derivative <M>{r`2x`}</M> is there too, up to a 2. Put <M>{r`du = 2x\,dx`}</M>, and move the limits as well:
        </p>
        <MathBlock>{r`\int_0^1 x\,e^{-x^2}\,dx = \int_{0}^{1} \tfrac12 e^{-u}\,du = \tfrac12\left(1 - e^{-1}\right).`}</MathBlock>

        <Callout color={LIME} title="New letter, new limits">
          <p style={{ marginBottom: 0 }}>
            The limits belong to the letter. In <M>{r`\int_0^3 x\,e^{-x^2}dx`}</M> with <M>{r`u = x^2`}</M>, the upper limit becomes 9, not 3. Change them
            at once and you never have to go back to <M>x</M>. In the example above 0 and 1 stayed the same only because they&rsquo;re their own
            squares.
          </p>
        </Callout>

        <h2>Integration by parts undoes the product rule</h2>
        <p>When you see a power times an exponential, differentiate the power until it&rsquo;s gone:</p>
        <MathBlock>{r`\int_a^b u\,v'\,dx = \big[u\,v\big]_a^b - \int_a^b u'\,v\,dx.`}</MathBlock>
        <MathBlock>{r`\int_0^\infty x\,e^{-x}dx = \underbrace{\big[-x\,e^{-x}\big]_0^\infty}_{0} + \int_0^\infty e^{-x}dx = 1.`}</MathBlock>
        <p>
          The bracket is 0 at both ends, because the exponential beats any power. Repeat it and you get the most useful integral in this subject:
        </p>
        <MathBlock>{r`\int_0^\infty x^n e^{-x}\,dx = n!, \qquad\qquad \int_0^\infty x^n e^{-ax}\,dx = \frac{n!}{a^{n+1}}.`}</MathBlock>

        <h2>Three shortcuts</h2>
        <ul>
          <li><strong>Symmetry.</strong> Over an interval from <M>{r`-a`}</M> to <M>a</M>, an odd function such as <M>{r`x^3`}</M> gives 0, and an even one
            gives twice its right half.</li>
          <li><strong>Flip it.</strong> <M>{r`\int_0^a f(x)\,dx = \int_0^a f(a - x)\,dx`}</M>. It&rsquo;s the same area read from right to left. That turns{" "}
            <M>{r`x(1 - x)^5`}</M> into <M>{r`(1 - x)x^5`}</M>, which you can multiply out.</li>
          <li><strong>The bell.</strong> <M>{r`\int_{-\infty}^{\infty} e^{-x^2/2}dx = \sqrt{2\pi}`}</M>. No antiderivative can be written down for it, so
            remember the number.</li>
        </ul>

        <h2>Two variables: slice, then add the slices</h2>
        <p>
          An integral over a flat region is done one variable at a time. The outer limits are numbers. <strong>The inner limits say where the slice
          starts and stops, so they may contain the outer variable.</strong> Sketch the region first, every time. For{" "}
          <M>{r`0 < x < y < 1`}</M>:
        </p>
        <div style={{ display: "flex", flexWrap: "wrap", gap: "16px 34px", margin: "1.2rem 0" }}>
          <Slices across />
          <Slices across={false} />
        </div>
        <MathBlock>{r`\int_0^1\!\!\int_0^y f(x, y)\,dx\,dy \;=\; \int_0^1\!\!\int_x^1 f(x, y)\,dy\,dx.`}</MathBlock>
        <p>Both orders give the same number, and often one of them is far easier. Swapping them means reading new limits off the sketch. Never just
          exchange the old ones.</p>
        <p>
          A computer finds an area by cutting it into thin strips and adding them up. This program does that with 200,000 strips.
        </p>
        <CodeBlock setup={CALCULUS_SETUP} fromScratch={codeStrips} />
        <CodeOutput>{outStrips}</CodeOutput>
        <p>
          The area under <M>{r`\tfrac1x`}</M> grows by 2.3026 every time you go ten times as far, and never stops. The one under <M>{r`\tfrac{1}{x^2}`}</M> closes in on 1. And the last lines confirm the factorial formula. When you don’t trust an antiderivative, this is how to check it.
        </p>

        <h2>Four worked examples</h2>

        <Worked
          n={1}
          verify="2, 1/6"
          title="A polynomial, and the gap between two curves"
          technique="antiderivative, then top minus bottom"
          given={<>Find <M>{r`\int_0^2 (3x^2 - 4x + 1)\,dx`}</M>, and the area enclosed by <M>{r`y = x`}</M> and <M>{r`y = x^2`}</M>.</>}
          read={<>One plain integral, then one where you have to find the limits yourself.</>}
          plan={<>Term by term for the first. For the second, see where the curves meet and which one is on top.</>}
          parts={[
            {
              title: <>The integral</>,
              steps: [
                { do: <>Find an antiderivative, one term at a time: raise the power by one, and divide by the new power.</>, math: r`\begin{aligned}3x^2 &\to x^3\\ -4x &\to -2x^2\\ 1 &\to x\end{aligned}` },
                { do: <>Put in the upper limit 2, then the lower limit 0, and subtract.</>, math: r`(2^3 - 2 \cdot 2^2 + 2) - 0 = 8 - 8 + 2 = 2` },
              ],
              so: <>2</>,
            },
            {
              title: <>The area between the two curves</>,
              steps: [
                { do: <>Where do they meet? Set them equal.</>, math: r`x = x^2 \;\Rightarrow\; x(1 - x) = 0 \;\Rightarrow\; x = 0 \text{ or } x = 1` },
                { do: <>Which one is on top in between? Try <M>{r`x = \tfrac12`}</M>.</>, math: r`\tfrac12 > \left(\tfrac12\right)^2 = \tfrac14`, why: <>So the line <M>{r`y = x`}</M> is on top.</> },
                { do: <>Integrate the upper one minus the lower one, from 0 to 1.</>, math: r`\int_0^1 (x - x^2)\,dx = \left[\tfrac{x^2}{2} - \tfrac{x^3}{3}\right]_0^1` },
                { do: <>Put in the limits.</>, math: r`\tfrac12 - \tfrac13 = \tfrac16` },
              ],
              so: <><M>{r`\tfrac16`}</M></>,
            },
          ]}
          answer={<>2 and <M>{r`\tfrac16`}</M>.</>}
          check={<>The gap is at most <M>{r`\tfrac14`}</M>, at <M>{r`x = \tfrac12`}</M>, over a width of 1. An average gap of <M>{r`\tfrac16`}</M> fits: a parabola&rsquo;s
            average is two thirds of its peak.</>}
          trap={<>Taking the first answer for a true area. <M>{r`3x^2 - 4x + 1`}</M> is below the axis between <M>{r`\tfrac13`}</M> and 1, and that part was
            subtracted.</>}
        />

        <Worked
          n={2}
          verify="0.3161, 1"
          title="Two substitutions"
          technique="find a function with its derivative beside it, and change the limits"
          given={<>Find <M>{r`\int_0^1 x\,e^{-x^2}dx`}</M> to four decimal places, and <M>{r`\int_0^\infty x\,e^{-x^2/2}dx`}</M>.</>}
          read={<>The curve <M>{r`e^{-x^2}`}</M> alone has no antiderivative you can write down. The <M>x</M> in front is what saves you.</>}
          plan={<>Let <M>u</M> be the exponent without its sign.</>}
          parts={[
            {
              title: <>The first integral</>,
              steps: [
                { do: <>Name the inside of the exponential, without its sign.</>, math: r`u = x^2` },
                { do: <>Find <M>{r`du`}</M>. You have <M>{r`x\,dx`}</M> in the integral, so solve for that.</>, math: r`du = 2x\,dx \;\Rightarrow\; x\,dx = \tfrac12\,du` },
                { do: <>Move the limits as well. <M>{r`x = 0`}</M> becomes <M>{r`u = 0`}</M>, and <M>{r`x = 1`}</M> becomes <M>{r`u = 1`}</M>.</>, math: r`\int_0^1 x\,e^{-x^2}\,dx = \tfrac12\int_0^1 e^{-u}\,du` },
                { do: <>An antiderivative of <M>{r`e^{-u}`}</M> is <M>{r`-e^{-u}`}</M>.</>, math: r`\tfrac12\left[-e^{-u}\right]_0^1 = \tfrac12\left(-e^{-1} + 1\right) = 0.3161` },
              ],
              so: <>0.3161</>,
            },
            {
              title: <>The second integral</>,
              steps: [
                { do: <>The inside is now <M>{r`\tfrac{x^2}{2}`}</M>.</>, math: r`u = \tfrac{x^2}{2} \;\Rightarrow\; du = x\,dx` },
                { do: <>This time <M>{r`x\,dx`}</M> is exactly <M>{r`du`}</M>. The limits stay 0 and infinity.</>, math: r`\int_0^\infty x\,e^{-x^2/2}\,dx = \int_0^\infty e^{-u}\,du = 1` },
              ],
              so: <>1</>,
            },
          ]}
          answer={<>0.3161 and 1.</>}
          check={<>Differentiate: <M>{r`-e^{-x^2/2}`}</M> has derivative <M>{r`x\,e^{-x^2/2}`}</M>, and it goes from −1 up to 0.</>}
          trap={<>Losing the factor <M>{r`\tfrac12`}</M> in the first. Write <M>{r`x\,dx = \tfrac12 du`}</M> as a line of its own.</>}
        />

        <Worked
          n={3}
          verify="1/9, 2/27"
          title="A power times an exponential"
          technique="by parts once, then the factorial formula"
          given={<>Find <M>{r`\int_0^\infty x\,e^{-3x}dx`}</M> and <M>{r`\int_0^\infty x^2 e^{-3x}dx`}</M>.</>}
          read={<>A power that differentiation will wear down, times something easy to integrate.</>}
          plan={<>Do the first by parts, to see it work. Then use the formula with <M>{r`n = 2, a = 3`}</M>, and check it by parts from the first.</>}
          parts={[
            {
              title: <>The first integral, by parts</>,
              steps: [
                { do: <>Choose the part that gets simpler when you differentiate it. That’s <M>{r`x`}</M>.</>, math: r`\begin{aligned}u &= x & u' &= 1\\ v' &= e^{-3x} & v &= -\tfrac13e^{-3x}\end{aligned}` },
                { do: <>Put the four pieces into the formula <M>{r`\big[uv\big] - \int u'v`}</M>.</>, math: r`\left[-\tfrac{x}{3}e^{-3x}\right]_0^\infty + \tfrac13\int_0^\infty e^{-3x}\,dx` },
                { do: <>The bracket is 0 at 0, because of the <M>{r`x`}</M>. And it goes to 0 at infinity, because the exponential wins.</> },
                { do: <>What’s left is an integral you know: <M>{r`\int_0^\infty e^{-3x}dx = \tfrac13`}</M>.</>, math: r`\tfrac13 \cdot \tfrac13 = \tfrac19` },
              ],
              so: <><M>{r`\tfrac19`}</M></>,
            },
            {
              title: <>The second integral, with the formula</>,
              steps: [
                { do: <>Compare it with <M>{r`\int_0^\infty x^n e^{-ax}dx = \tfrac{n!}{a^{n+1}}`}</M>. Here <M>{r`n = 2`}</M> and <M>{r`a = 3`}</M>.</>, math: r`\frac{2!}{3^{2+1}} = \frac{2}{27}` },
              ],
              so: <><M>{r`\tfrac{2}{27}`}</M></>,
            },
          ]}
          answer={<><M>{r`\tfrac19`}</M> and <M>{r`\tfrac2{27}`}</M>.</>}
          check={<>By parts, the second is <M>{r`\tfrac23`}</M> times the first: <M>{r`\tfrac23 \cdot \tfrac19 = \tfrac2{27}`}</M>.</>}
          trap={<>Forgetting that <M>a</M> has the power <M>{r`n + 1`}</M>. With <M>{r`3^2`}</M> you&rsquo;d get <M>{r`\tfrac29`}</M>.</>}
        />

        <Worked
          n={4}
          verify="1, 1/16"
          title="Over a triangle"
          technique="sketch the region, then let the inner limits depend on the outer variable"
          given={<>Integrate <M>{r`8xy`}</M> over the region <M>{r`0 < x < y < 1`}</M>. Then over the part of it where <M>{r`y < \tfrac12`}</M>.</>}
          read={<>It&rsquo;s the triangle in the pictures above. The second region is a smaller copy at the bottom left.</>}
          plan={<>Fix <M>y</M>. Then <M>x</M> runs from 0 to <M>y</M>.</>}
          parts={[
            {
              title: <>Over the whole triangle</>,
              steps: [
                { do: <>Fix a value of <M>{r`y`}</M>. In the region <M>{r`x`}</M> is smaller than <M>{r`y`}</M>, so it runs from 0 to <M>{r`y`}</M>. Integrate by <M>{r`x`}</M> first, and treat <M>{r`y`}</M> as a number.</>, math: r`\int_0^y 8xy\,dx = 8y\left[\tfrac{x^2}{2}\right]_0^y = 8y \cdot \tfrac{y^2}{2} = 4y^3` },
                { do: <>Now let <M>{r`y`}</M> run over all its values, from 0 to 1.</>, math: r`\int_0^1 4y^3\,dy = \left[y^4\right]_0^1 = 1` },
              ],
              so: <>1</>,
            },
            {
              title: <>Only where y is below one half</>,
              steps: [
                { do: <>The slices are the same. Just stop earlier.</>, math: r`\int_0^{1/2} 4y^3\,dy = \left[y^4\right]_0^{1/2} = \left(\tfrac12\right)^4 = \tfrac{1}{16}` },
              ],
              so: <><M>{r`\tfrac{1}{16}`}</M></>,
            },
          ]}
          answer={<>1 and <M>{r`\tfrac1{16}`}</M>.</>}
          check={<>The other order: <M>{r`\int_0^1\!\int_x^1 8xy\,dy\,dx = \int_0^1 4x(1 - x^2)\,dx = 2 - 1 = 1`}</M>.</>}
          trap={<>Writing 0 to 1 for both variables. That covers the whole square and gives 2.</>}
        />

        <Proof title="the factorial formula, and which powers are fast enough" color={LIME}>
          <p>
            <strong>Parts</strong> is the product rule, integrated: <M>{r`(uv)' = u'v + uv'`}</M>, so{" "}
            <M>{r`[uv]_a^b = \int u'v + \int uv'`}</M>.
          </p>
          <p>
            <strong>Factorials.</strong> Let <M>{r`I_n = \int_0^\infty x^n e^{-x}dx`}</M>. Take <M>{r`u = x^n`}</M> and <M>{r`v' = e^{-x}`}</M>:
          </p>
          <MathBlock>{r`I_n = \big[-x^n e^{-x}\big]_0^\infty + n\int_0^\infty x^{n-1}e^{-x}dx = n\,I_{n-1}.`}</MathBlock>
          <p>
            The bracket is 0 because <M>{r`e^x`}</M> contains the term <M>{r`x^{n+1}/(n+1)!`}</M> in its series, so{" "}
            <M>{r`x^n/e^x < (n+1)!/x \to 0`}</M>. With <M>{r`I_0 = 1`}</M> that gives <M>{r`I_n = n!`}</M>. For the version with <M>a</M>, substitute{" "}
            <M>{r`u = ax`}</M>: each <M>x</M> brings a factor <M>{r`\tfrac1a`}</M>, and <M>{r`dx`}</M> brings one more.
          </p>
          <p><strong>Powers.</strong> For <M>{r`p \ne 1`}</M>,</p>
          <MathBlock>{r`\int_1^b x^{-p}dx = \frac{b^{1-p} - 1}{1 - p}.`}</MathBlock>
          <p>
            If <M>{r`p > 1`}</M>, then <M>{r`b^{1-p} \to 0`}</M> and the area is <M>{r`\tfrac{1}{p-1}`}</M>. If <M>{r`p < 1`}</M> it grows without
            limit, and <M>{r`p = 1`}</M> gives <M>{r`\ln b`}</M>, which also does. Near 0 the same formula from <M>{r`\varepsilon`}</M> to 1 contains{" "}
            <M>{r`\varepsilon^{1-p}`}</M>, so there the roles are exchanged.
          </p>
        </Proof>

        <h2>What the third band is testing</h2>
        <p>
          Not longer calculations. Each of these has an integral you can&rsquo;t or shouldn&rsquo;t do head on, and one move that dissolves it: flip the
          interval, change the order, or differentiate instead.
        </p>
        <Practice accent={LIME} problems={INTEGRAL_PROBLEMS} />

        <PrevNext
          prev={{ href: "/learn/math-foundations/optimising-on-an-interval", label: "Optimising over an interval" }}
          next={{ href: "/learn/math-foundations/gradients", label: "Gradients & partial derivatives" }}
        />
        <p style={{ fontSize: 14.5, color: "var(--muted)" }}>
          Where this leads: <Link href="/learn/math-foundations/densities" style={link}>densities</Link>, where every probability is an area under a
          curve.
        </p>
      </div>
    </article>
  );
}

const codeStrips = `def area(f, start, end):
    "add up 200,000 thin strips, each as high as f in its middle"
    strips = 200_000
    width = (end - start) / strips
    middles = start + (np.arange(strips) + 0.5) * width
    return float(np.sum(f(middles)) * width)

def one_over_x(x):
    return 1 / x

def one_over_x_squared(x):
    return 1 / x**2

for end in [10, 100, 1000]:
    a = round(area(one_over_x, 1, end), 4)
    b = round(area(one_over_x_squared, 1, end), 4)
    print("from 1 to", end, "   under 1/x:", a, "   under 1/x^2:", b)

def cube_times_exp(x):
    return x**3 * np.exp(-x)

result = area(cube_times_exp, 0, 60)
print("x^3 e^-x from 0 to 60:", round(result, 4), " and 3! =", math.factorial(3))

def inside_example(x):
    return x * np.exp(-x * x)

print("x e^(-x^2) from 0 to 1:", round(area(inside_example, 0, 1), 4))`;

const outStrips = `from 1 to 10    under 1/x: 2.3026    under 1/x^2: 0.9
from 1 to 100    under 1/x: 4.6052    under 1/x^2: 0.99
from 1 to 1000    under 1/x: 6.9078    under 1/x^2: 0.999
x^3 e^-x from 0 to 60: 6.0  and 3! = 6
x e^(-x^2) from 0 to 1: 0.3161`;
