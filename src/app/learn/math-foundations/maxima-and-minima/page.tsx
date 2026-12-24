import Link from "next/link";
import { M, MathBlock } from "@/components/Math";
import { LessonHeader, Callout, Proof, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { PredictPrompt } from "@/components/PredictPrompt";
import { Worked } from "@/components/Worked";
import { Practice } from "@/components/Practice";
import { SlopeSignLab } from "@/components/labs/SlopeSignLab";
import { CALCULUS_SETUP } from "@/lib/runtimeSetup";
import { MAXIMA_PROBLEMS } from "@/content/math/maxima";

export const metadata = {
  title: "Maxima and minima — Manifold",
  description:
    "Finding hills, valleys and flat spots that are neither. Critical points, including the ones without a derivative, the first, second and higher derivative tests, inflection points, and counting the roots of an equation from its shape. A lab, four worked examples and a graded problem set.",
};

const LIME = "var(--c-fundamentals)";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const r = String.raw;

export default function MaximaPage() {
  return (
    <article>
      <LessonHeader
        chips={[{ label: "Calculus", color: LIME }, { label: "Core idea", color: LIME }]}
        time="about 50 minutes, and the practice is most of it"
        title={<>Maxima and minima</>}
        intro={<>You walk through fog, and the ground under your feet is perfectly level. You might be on a hilltop, at the bottom of a valley, or on a ledge halfway up. How do you find
          out?</>}
      />

      <div className="lesson">
        <h2>Level ground isn&rsquo;t enough</h2>
        <p>
          <M>f</M> has a <strong>local maximum</strong> at <M>c</M> if no point close by is higher, and a <strong>local minimum</strong> if none is lower. If <M>f</M> has a derivative there,
          it must be 0. Otherwise a step to one side would take you higher.
        </p>
        <p>
          So the only candidates inside an interval are the <strong>critical points</strong>: where <M>{r`f'(c) = 0`}</M>, <em>or where <M>{r`f'(c)`}</M> doesn&rsquo;t exist</em>. The second
          kind gets forgotten. <M>{r`|x|`}</M> has its minimum at a corner.
        </p>
        <p>But a critical point is only a candidate.</p>

        <PredictPrompt
          accent={LIME}
          prompt={<><M>{r`f(x) = x^3`}</M> and <M>{r`g(x) = x^4`}</M> both have slope 0 <em>and</em> second derivative 0 at <M>{r`x = 0`}</M>. What do they have there?</>}
          options={["Both a minimum", "Neither has anything, since the test gives 0", "g has a minimum and f has neither", "f has a maximum and g a minimum"]}
          nudge="Locked in. In the lab, look at the sign of the slope just before 0 and just after it, for both."
        />

        <LabFrame
          accent={LIME}
          tryThis={<>Walk <M>x</M> from left to right through every critical point, and watch the colour of the slope. What does the colour do at a hilltop, in a valley, and on a ledge?</>}
          insight={<>Rising then falling is a hilltop. Falling then rising is a valley. If the slope keeps its sign, it&rsquo;s neither, however flat it is. <M>{r`x^3`}</M> rises, pauses and
            goes on rising. <M>{r`x^4`}</M> really turns.</>}
        >
          <SlopeSignLab />
        </LabFrame>

        <h2>Three tests</h2>
        <p>
          <strong>1. The sign of the slope.</strong> Factor <M>{r`f'`}</M>, mark its zeros and gaps on a line, and write + or − into each stretch. <M>{r`+\,-`}</M> is a maximum,{" "}
          <M>{r`-\,+`}</M> a minimum, and no change is neither. This always works, even at corners.
        </p>
        <p>
          A quick way to the signs: at a simple zero of <M>{r`f'`}</M> the sign changes. At a double zero such as <M>{r`(x - 1)^2`}</M> it doesn&rsquo;t. Odd powers change it, even powers
          keep it.
        </p>
        <p><strong>2. The bend.</strong> If <M>{r`f'(c) = 0`}</M>, look at the second derivative:</p>
        <MathBlock>{r`f''(c) > 0:\ \text{minimum}, \qquad f''(c) < 0:\ \text{maximum}, \qquad f''(c) = 0:\ \text{no answer}.`}</MathBlock>
        <p>
          A curve that bends upwards holds water, so its level point is at the bottom. Quicker than signs, but it can stay silent.
        </p>
        <p>
          <strong>3. Keep differentiating.</strong> If the second derivative is 0 too, go on until some <M>{r`f^{(n)}(c)`}</M> isn&rsquo;t. If <M>n</M> is <em>odd</em>, it&rsquo;s neither. If{" "}
          <M>n</M> is <em>even</em>, plus means a minimum and minus a maximum. Near <M>c</M> the function looks like <M>{r`f(c) + a(x - c)^n`}</M>, and that explains it.
        </p>

        <h2>Where the bend changes</h2>
        <p>
          <M>f</M> is <strong>convex</strong> (bends up) where <M>{r`f'' > 0`}</M> and <strong>concave</strong> (bends down) where <M>{r`f'' < 0`}</M>. A point where it switches is an{" "}
          <strong>inflection point</strong>.
        </p>

        <Callout color={LIME} title={<><M>{r`f'' = 0`}</M> doesn&rsquo;t make an inflection point</>}>
          <p style={{ marginBottom: 0 }}>
            It only makes a candidate, just as <M>{r`f' = 0`}</M> does for extremes. <M>{r`x^4`}</M> has <M>{r`f''(0) = 0`}</M>, and it bends upwards on both sides. The sign of{" "}
            <M>{r`f''`}</M> has to <em>change</em>.
          </p>
        </Callout>

        <h2>Count roots from the shape</h2>
        <p>
          How often does <M>{r`x^3 - 3x + 1`}</M> cross zero? You don&rsquo;t need the roots. The slope <M>{r`3(x-1)(x+1)`}</M> says that it climbs to a hilltop at −1, falls to a valley at 1,
          and climbs again. The hilltop has height 3 and the valley −1. So it crosses on the way up, on the way down, and on the way up again: three times.
        </p>
        <p>
          In general, list the heights at the critical points and at both far ends. <strong>Every change of sign along that list is one root.</strong>
        </p>
        <CodeBlock setup={CALCULUS_SETUP} fromScratch={codeMax} />
        <CodeOutput>{outMax}</CodeOutput>

        <h2>Four worked examples</h2>

        <Worked
          n={1}
          verify="6, 2, 2"
          title="A cubic, completely"
          technique="factor the slope, then check the bend"
          given={<>Find the local maximum value, the local minimum value and the inflection point (its <M>x</M>) of <M>{r`f(x) = x^3 - 6x^2 + 9x + 2`}</M>.</>}
          read={<>Values are wanted for the first two, and a place for the third.</>}
          plan={<>Zeros of <M>{r`f'`}</M>, signs of <M>{r`f''`}</M>, then put them back into <M>f</M>.</>}
          steps={[
            { math: r`f'(x) = 3x^2 - 12x + 9 = 3(x - 1)(x - 3)`, why: <>Critical at 1 and 3.</> },
            { math: r`f''(x) = 6x - 12: \quad f''(1) = -6, \; f''(3) = 6`, why: <>A maximum at 1 and a minimum at 3.</> },
            { math: r`f(1) = 6, \qquad f(3) = 2, \qquad f''(x) = 0 \text{ at } x = 2`, why: <>There the bend changes from down to up.</> },
          ]}
          answer={<>6, 2, and <M>{r`x = 2`}</M>.</>}
          check={<>For a cubic, the inflection point lies halfway between the two extremes, and <M>{r`\tfrac{1+3}2 = 2`}</M>.</>}
          trap={<>Answering 1 and 3. The question asks for the values, not the places.</>}
        />

        <Worked
          n={2}
          verify="0, 2, 4.762"
          title="A minimum with no derivative"
          technique="look for places where the slope doesn't exist"
          given={<><M>{r`f(x) = x^{2/3}(5 - x)`}</M>. At which <M>x</M> does it have a local minimum? At which a local maximum, and what is the value there, to three decimal places?</>}
          read={<>The power <M>{r`\tfrac23`}</M> is a warning.</>}
          plan={<>Differentiate, factor, and keep the zeros of the bottom as well.</>}
          steps={[
            { math: r`f'(x) = \tfrac{10}3x^{-1/3} - \tfrac53x^{2/3} = \frac{5(2 - x)}{3x^{1/3}}`, why: <>Zero at 2, and missing at 0.</> },
            { math: r`x < 0: -, \qquad 0 < x < 2: +, \qquad x > 2: -`, why: <>A minimum at 0 and a maximum at 2.</> },
            { math: r`f(2) = 2^{2/3} \cdot 3 = 4.762`, why: <>And <M>{r`f(0) = 0`}</M>.</> },
          ]}
          answer={<>Minimum at 0, maximum at 2 with value 4.762.</>}
          check={<><M>{r`x^{2/3}`}</M> is never negative, so just beside 0 the function is above 0. It really is a valley, with a sharp point.</>}
          trap={<>Solving only <M>{r`f' = 0`}</M>. That finds the maximum and misses the minimum.</>}
        />

        <Worked
          n={3}
          verify="0, -256"
          title="When the second derivative says nothing"
          technique="go on to the first derivative that isn't 0"
          given={<><M>{r`f(x) = x^5 - 5x^4`}</M>. Find its local maximum value and its local minimum value.</>}
          read={<>Two critical points, and one of them is very flat.</>}
          plan={<>The second-derivative test works at one of them. For the other, use signs or higher derivatives.</>}
          steps={[
            { math: r`f'(x) = 5x^3(x - 4), \qquad f''(x) = 20x^2(x - 3)`, why: <>Critical at 0 and 4.</> },
            { math: r`f''(4) = 320 > 0 \;\Rightarrow\; \text{minimum}, \quad f(4) = 1024 - 1280 = -256`, why: <>The usual test.</> },
            { math: r`f''(0) = f'''(0) = 0, \quad f^{(4)}(0) = -120 < 0`, why: <>The first one that isn&rsquo;t 0 is the 4th. Even, and negative: a maximum.</> },
          ]}
          answer={<>0 at <M>{r`x = 0`}</M>, and −256 at <M>{r`x = 4`}</M>.</>}
          check={<>By signs: just left of 0, <M>{r`5x^3(x-4)`}</M> is minus times minus, so plus. Just right of 0 it&rsquo;s minus. Up, then down.</>}
          trap={<>Writing &ldquo;<M>{r`f''(0) = 0`}</M>, so it&rsquo;s an inflection point&rdquo;.</>}
        />

        <Worked
          n={4}
          verify="3, -2, 2"
          title="How many roots?"
          technique="heights at the turning points against zero"
          given={<>How many real roots does <M>{r`x^3 - 3x + 1`}</M> have? Between which two numbers must <M>c</M> lie for <M>{r`x^3 - 3x + c`}</M> to have three different real
            roots?</>}
          read={<>Changing <M>c</M> only moves the graph up and down.</>}
          plan={<>One hilltop, one valley. Three roots need the hilltop above 0 and the valley below.</>}
          steps={[
            { math: r`f'(x) = 3(x - 1)(x + 1): \quad f(-1) = 2 + c,\; f(1) = -2 + c`, why: <>Hilltop and valley.</> },
            { math: r`c = 1: \quad -\infty,\ 3,\ -1,\ +\infty`, why: <>Three changes of sign, so 3 roots.</> },
            { math: r`2 + c > 0 > -2 + c \iff -2 < c < 2`, why: <>Both conditions together.</> },
          ]}
          answer={<>3 roots, and <M>c</M> between −2 and 2.</>}
          check={<>At <M>{r`c = 2`}</M> it&rsquo;s <M>{r`(x - 1)^2(x + 2)`}</M>: the valley just touches zero, and two roots have merged.</>}
          trap={<>Trying to solve the cubic. The shape answers the question by itself.</>}
        />

        <Proof title="the general test, from Taylor" color={LIME}>
          <p>
            Let the first derivative of <M>f</M> at <M>c</M> that isn&rsquo;t 0 be number <M>{r`n \ge 2`}</M>. In the{" "}
            <Link href="/learn/math-foundations/taylor-series" style={link}>Taylor expansion</Link> around <M>c</M> everything before it drops out:
          </p>
          <MathBlock>{r`f(x) - f(c) = \frac{f^{(n)}(c)}{n!}(x - c)^n\,\big(1 + r(x)\big), \qquad r(x) \to 0 \text{ as } x \to c.`}</MathBlock>
          <p>
            Close to <M>c</M> the last bracket is positive, so the sign of <M>{r`f(x) - f(c)`}</M> is the sign of <M>{r`f^{(n)}(c)\,(x - c)^n`}</M>.
          </p>
          <p>
            If <M>n</M> is even, <M>{r`(x - c)^n`}</M> is positive on both sides. So <M>f</M> is above <M>{r`f(c)`}</M> on both sides when <M>{r`f^{(n)}(c) > 0`}</M>, a minimum, and below when
            it&rsquo;s negative, a maximum. If <M>n</M> is odd, the sign flips at <M>c</M>, and <M>f</M> is higher on one side and lower on the other. With <M>{r`n = 2`}</M> this is the usual
            test.
          </p>
        </Proof>

        <h2>What the third band is testing</h2>
        <p>
          Choosing the function to look at. The question is about numbers, sequences or solutions, and once you&rsquo;ve found a function whose peak decides it, one derivative finishes the job.
        </p>
        <Practice accent={LIME} problems={MAXIMA_PROBLEMS} />

        <PrevNext
          prev={{ href: "/learn/math-foundations/taylor-series", label: <>← Series and Taylor expansion</> }}
          next={{ href: "/learn/math-foundations/optimising-on-an-interval", label: <>Next up · Optimising over an interval →</> }}
        />
        <p style={{ fontSize: 14.5, color: "var(--muted)" }}>
          Where this leads: with millions of weights, most level points of a loss are neither hills nor valleys. They&rsquo;re{" "}
          <Link href="/learn/backpropagation/saddles-and-plateaus" style={link}>saddles</Link>.
        </p>
      </div>
    </article>
  );
}

const codeMax = `def signs(slope, points):
    "the sign of the slope in each stretch between the critical points"
    cuts = [points[0] - 1] + [(a + b) / 2 for a, b in zip(points, points[1:])] + [points[-1] + 1]
    return ["+" if slope(c) > 0 else "-" for c in cuts]

kind = {("+", "-"): "maximum", ("-", "+"): "minimum"}
for name, slope, points in [("x^3 - 6x^2 + 9x + 2", lambda x: 3 * (x - 1) * (x - 3), [1, 3]),
                            ("x^3               ", lambda x: 3 * x**2, [0]),
                            ("x^4 - 4x^3        ", lambda x: 4 * x**2 * (x - 3), [0, 3])]:
    s = signs(slope, points)
    print(name, " slope", " ".join(s), "  ", {p: kind.get(pair, "neither") for p, pair in zip(points, zip(s, s[1:]))})`;

const outMax = `x^3 - 6x^2 + 9x + 2  slope + - +    {1: 'maximum', 3: 'minimum'}
x^3                 slope + +    {0: 'neither'}
x^4 - 4x^3          slope - - +    {0: 'neither', 3: 'minimum'}`;
