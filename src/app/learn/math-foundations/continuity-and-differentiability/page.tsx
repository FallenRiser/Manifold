import Link from "next/link";
import { M, MathBlock } from "@/components/Math";
import { LessonHeader, Callout, Proof, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { PredictPrompt } from "@/components/PredictPrompt";
import { Worked } from "@/components/Worked";
import { Practice } from "@/components/Practice";
import { JoinPiecesLab } from "@/components/labs/JoinPiecesLab";
import { CALCULUS_SETUP } from "@/lib/runtimeSetup";
import { CONTINUITY_PROBLEMS } from "@/content/math/continuity";

export const metadata = {
  title: "Continuity and differentiability — Manifold",
  description:
    "Unbroken is one thing and smooth is another. The kinds of break, joining two pieces so that they fit, where a derivative fails, the rules for building new derivatives, and what the intermediate value, Rolle and mean value theorems let you conclude. A lab, four worked examples and a graded problem set.",
};

const LIME = "var(--c-fundamentals)";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const r = String.raw;

export default function ContinuityPage() {
  return (
    <article>
      <LessonHeader
        chips={["Calculus & optimisation", "Core idea"]}
        title={<>Continuity and differentiability</>}
        intro={<>Two pieces of railway track have to meet. Ends at the same height are enough for them to join. For a train to pass at full speed, they need something
          more.</>}
      />

      <div className="lesson">
        <h2>No break: the limit is the value</h2>
        <p>
          <M>f</M> is <strong>continuous</strong> at <M>a</M> if <M>{r`\lim_{x \to a} f(x) = f(a)`}</M>. That&rsquo;s three demands in one: there&rsquo;s a value, there&rsquo;s a limit, and
          they&rsquo;re equal. Each can fail in its own way:
        </p>
        <ul>
          <li><strong>A hole:</strong> the limit exists, but the value is missing or wrong. <M>{r`\tfrac{\sin x}{x}`}</M> at 0. Fill in the limit and it&rsquo;s mended, so it&rsquo;s also
            called removable.</li>
          <li><strong>A jump:</strong> the sides have different limits. <M>{r`\lfloor x \rfloor`}</M> at every whole number.</li>
          <li><strong>An escape:</strong> it runs off to infinity. <M>{r`\tfrac1x`}</M> at 0.</li>
          <li><strong>A wild one:</strong> it never settles. <M>{r`\sin\tfrac1x`}</M> at 0.</li>
        </ul>
        <p>
          Polynomials, exponentials, sines and roots are continuous wherever they&rsquo;re defined, and so is anything you build from them with <M>{r`+, -, \times`}</M>, with one inside the
          other, and with <M>{r`\div`}</M> where the bottom isn&rsquo;t 0. So you only need to look at the seams.
        </p>

        <h2>Joining two pieces</h2>
        <PredictPrompt
          accent={LIME}
          prompt={<>On the left of 1 the curve is <M>{r`x^2`}</M>. On the right it&rsquo;s a line <M>{r`ax + b`}</M>. How many choices of <M>a</M> and <M>b</M> join them without a gap, and how
            many join them smoothly?</>}
          options={["One, and the same one", "Endlessly many, and exactly one", "Endlessly many, both times", "Exactly one, and none"]}
          nudge="Locked in. In the lab, first close the gap. Then keep it closed while you remove the corner."
        />

        <LabFrame
          accent={LIME}
          tryThis={<>Close the gap in two different ways. Then find the one line that leaves the curve without a corner.</>}
          insight={<>Any line with <M>{r`a + b = 1`}</M> meets the curve at height 1, and there are endlessly many of them. Only one also has the curve&rsquo;s slope there, 2. That fixes{" "}
            <M>{r`a = 2`}</M> and so <M>{r`b = -1`}</M>. One condition for unbroken, a second one for smooth.</>}
        >
          <JoinPiecesLab />
        </LabFrame>

        <p>So for two pieces that meet at <M>c</M>, write two equations, always in this order:</p>
        <MathBlock>{r`\text{left value} = \text{right value at } c, \qquad \text{left slope} = \text{right slope at } c.`}</MathBlock>

        <h2>Smooth is more than unbroken</h2>
        <p>
          <M>f</M> is <strong>differentiable</strong> at <M>a</M> if <M>{r`\tfrac{f(a + h) - f(a)}{h}`}</M> has a limit as <M>{r`h \to 0`}</M>, the same from both sides. Zoomed in far enough,
          the graph is then a straight line that isn&rsquo;t vertical.
        </p>
        <MathBlock>{r`\text{differentiable at } a \;\Longrightarrow\; \text{continuous at } a, \qquad \text{but not the other way round.}`}</MathBlock>
        <p>A function can be unbroken and still have no derivative at a point. It may have</p>
        <ul>
          <li>a <strong>corner</strong>, like <M>{r`|x|`}</M> at 0, where the slopes are −1 and 1</li>
          <li>a <strong>cusp</strong>, like <M>{r`x^{2/3}`}</M> at 0, where the slopes run to <M>{r`-\infty`}</M> and <M>{r`+\infty`}</M></li>
          <li>a <strong>vertical tangent</strong>, like <M>{r`x^{1/3}`}</M> at 0</li>
        </ul>

        <Callout color={LIME} title="Value first, then slopes">
          <p style={{ marginBottom: 0 }}>
            Two pieces can have the same slope at the seam and still not fit. <M>{r`x`}</M> on the left and <M>{r`x + 5`}</M> on the right both have slope 1, and there&rsquo;s a jump of 5. A
            jump has no derivative, whatever the formulas on either side say. So comparing <M>{r`f'`}</M> of the pieces means nothing until you&rsquo;ve checked that they meet.
          </p>
        </Callout>

        <h2>Building new derivatives</h2>
        <MathBlock>{r`(fg)' = f'g + fg', \qquad \left(\frac fg\right)' = \frac{f'g - fg'}{g^2}, \qquad \big(f(g(x))\big)' = f'(g(x)) \cdot g'(x), \qquad (f^{-1})'(y) = \frac{1}{f'(x)} \text{ with } y = f(x)`}</MathBlock>
        <p>
          If the parts are differentiable, so is the result (where nothing is divided by 0). For <M>{r`f(g(x))`}</M> look at the right places: <M>g</M> needs its derivative at <M>x</M>, and <M>f</M> needs one at{" "}
          <M>{r`g(x)`}</M>. For something like <M>{r`x^x`}</M>, with <M>x</M> above and below, rewrite it as{" "}
          <M>{r`e^{x\ln x}`}</M> first.
        </p>

        <h2>Three theorems that tell you something exists</h2>
        <p>All three need <M>f</M> to be continuous on the closed interval from <M>a</M> to <M>b</M>. The last two also need a derivative inside.</p>
        <ul>
          <li><strong>Intermediate value:</strong> <M>f</M> takes every value between <M>{r`f(a)`}</M> and <M>{r`f(b)`}</M>. If the signs differ, there&rsquo;s a zero between them.</li>
          <li><strong>Rolle:</strong> if <M>{r`f(a) = f(b)`}</M>, the slope is 0 somewhere between. So <strong>between two zeros of <M>f</M> there&rsquo;s always a zero of{" "}
            <M>{r`f'`}</M></strong>, and that limits how many zeros <M>f</M> can have.</li>
          <li><strong>Mean value:</strong> somewhere between, the slope equals the average slope:</li>
        </ul>
        <MathBlock>{r`f'(c) = \frac{f(b) - f(a)}{b - a} \qquad\text{for some } c \text{ between } a \text{ and } b.`}</MathBlock>
        <p>
          The last one turns facts about slopes into facts about values. A slope that&rsquo;s 0 everywhere means a constant. A positive slope means rising. And if the slope never passes{" "}
          <M>L</M> in size, the value can&rsquo;t change by more than <M>{r`L\,|b - a|`}</M>.
        </p>
        <p>
          Is there a slope at 0? Measure it from the left and from the right, with smaller and smaller steps, and see whether the two agree.
        </p>
        <CodeBlock setup={CALCULUS_SETUP} fromScratch={codeCont} />
        <CodeOutput>{outCont}</CodeOutput>
        <p>
          For <M>{r`|x|`}</M> the two sides settle on −1 and 1. That’s a corner. For <M>{r`x^{2/3}`}</M> they run off in opposite directions, and that’s a cusp. For <M>{r`x\,|x|`}</M> both go to 0, so it’s smooth, although it’s made of two pieces. The program can’t prove any of it. It shows you what to prove.
        </p>

        <h2>Four worked examples</h2>

        <Worked
          n={1}
          verify="6, 3"
          title="Mending a hole and closing a jump"
          technique="set the value equal to the limit, or one side equal to the other"
          given={<><M>{r`f(x) = \tfrac{x^2 - 9}{x - 3}`}</M> for <M>{r`x \ne 3`}</M> and <M>{r`f(3) = k`}</M>. And <M>g</M> is <M>{r`mx + 1`}</M> for <M>{r`x < 2`}</M> and{" "}
            <M>{r`x^2 + m`}</M> for <M>{r`x \ge 2`}</M>. Which <M>k</M> and <M>m</M> make them continuous?</>}
          read={<>One hole and one seam.</>}
          plan={<>For the hole, find the limit. For the seam, put 2 into both pieces.</>}
          parts={[
            {
              title: <>The hole</>,
              steps: [
                { do: <><M>{r`f`}</M> is continuous at 3 if its value there equals its limit. So find the limit. Factor the top.</>, math: r`\frac{x^2 - 9}{x - 3} = \frac{(x - 3)(x + 3)}{x - 3} = x + 3` },
                { do: <>Let <M>{r`x`}</M> go to 3.</>, math: r`x + 3 \to 6` },
                { do: <>So the value has to be 6.</> },
              ],
              so: <><M>{r`k = 6`}</M></>,
            },
            {
              title: <>The seam</>,
              steps: [
                { do: <>The two pieces meet at 2. Put 2 into the left piece.</>, math: r`m \cdot 2 + 1 = 2m + 1` },
                { do: <>Put 2 into the right piece.</>, math: r`2^2 + m = 4 + m` },
                { do: <>Without a jump, the two are equal.</>, math: r`2m + 1 = 4 + m \;\Rightarrow\; m = 3` },
              ],
              so: <><M>{r`m = 3`}</M></>,
            },
          ]}
          answer={<><M>{r`k = 6`}</M> and <M>{r`m = 3`}</M>.</>}
          check={<>With <M>{r`m = 3`}</M> both pieces give 7 at 2.</>}
          trap={<>Leaving <M>m</M> out of the right piece. The letter appears on both sides.</>}
        />

        <Worked
          n={2}
          verify="4, -3"
          title="No gap and no corner"
          technique="two equations at the seam"
          given={<><M>{r`f(x) = x^2 + 1`}</M> for <M>{r`x \le 2`}</M> and <M>{r`f(x) = ax + b`}</M> for <M>{r`x > 2`}</M>. Which <M>a</M> and <M>b</M> make it differentiable
            everywhere?</>}
          read={<>Only the point 2 can cause trouble.</>}
          plan={<>Slopes give <M>a</M> directly. Values then give <M>b</M>.</>}
          steps={[
            { do: <>Away from 2 each piece is smooth. So only 2 matters, and there you need two things: the same value, and the same slope.</> },
            { do: <><strong>The slopes.</strong> On the left the slope of <M>{r`x^2 + 1`}</M> is <M>{r`2x`}</M>, and at 2 that’s 4. On the right the slope of <M>{r`ax + b`}</M> is <M>{r`a`}</M>.</>, math: r`a = 4` },
            { do: <><strong>The values.</strong> On the left you get <M>{r`2^2 + 1 = 5`}</M>, and on the right <M>{r`2a + b`}</M>.</>, math: r`5 = 2a + b` },
            { do: <>Put in <M>{r`a = 4`}</M>.</>, math: r`5 = 8 + b \;\Rightarrow\; b = -3` },
          ]}
          answer={<><M>{r`a = 4`}</M>, <M>{r`b = -3`}</M>.</>}
          check={<>The line <M>{r`4x - 3`}</M> is the tangent of <M>{r`x^2 + 1`}</M> at 2. A smooth joint with a line always is.</>}
          trap={<>Using only the slope condition. Any <M>b</M> would satisfy it, and all but one leave a jump.</>}
        />

        <Worked
          n={3}
          verify="0, 0, 2"
          title="Straight from the definition"
          technique="when the rules don't apply, use the limit of the quotient"
          given={<><M>{r`f(x) = x^2\sin\tfrac1x`}</M> with <M>{r`f(0) = 0`}</M>, and <M>{r`g(x) = x|x|`}</M>. Find <M>{r`f'(0)`}</M> and <M>{r`g'(0)`}</M>. In how many points is{" "}
            <M>{r`|x^2 - 4|`}</M> not differentiable?</>}
          read={<>The product rule needs a derivative of <M>{r`\sin\tfrac1x`}</M> at 0, and there isn&rsquo;t one.</>}
          plan={<>Write <M>{r`\tfrac{f(h) - f(0)}h`}</M> and look at it. For the last, find where the inside changes sign.</>}
          parts={[
            {
              title: <>The slope of the first function at 0</>,
              steps: [
                { do: <>Write down the quotient from the definition. <M>{r`f(0)`}</M> is 0.</>, math: r`\frac{f(h) - f(0)}{h} = \frac{h^2\sin\frac1h}{h} = h\sin\tfrac1h` },
                { do: <>A sine lies between −1 and 1. So this lies between <M>{r`-|h|`}</M> and <M>{r`|h|`}</M>, and both of these go to 0.</>, math: r`h\sin\tfrac1h \to 0` },
              ],
              so: <><M>{r`f'(0) = 0`}</M></>,
            },
            {
              title: <>The slope of the second function at 0</>,
              steps: [
                { do: <>Again the quotient. <M>{r`g(0)`}</M> is 0.</>, math: r`\frac{h\,|h|}{h} = |h|` },
                { do: <>That goes to 0 from both sides.</> },
              ],
              so: <><M>{r`g'(0) = 0`}</M></>,
            },
            {
              title: <>Corners of the third function</>,
              steps: [
                { do: <>Bars can only make a corner where the inside is 0.</>, math: r`x^2 - 4 = 0 \;\Rightarrow\; x = 2 \text{ or } x = -2` },
                { do: <>Look at the slope of the inside there. It’s <M>{r`2x`}</M>, so 4 and −4. The inside goes <em>through</em> 0, and doesn’t only touch it.</> },
                { do: <>To the left and to the right of such a place the bars turn the sign round on one side. The slope jumps from −4 to 4, and that’s a corner.</> },
              ],
              so: <>2 points</>,
            },
          ]}
          answer={<>0, 0, and 2 points.</>}
          check={<><M>{r`x|x|`}</M> is <M>{r`x^2`}</M> on the right and <M>{r`-x^2`}</M> on the left. Both have slope 0 at 0.</>}
          trap={<>Thinking that every absolute value has a corner where the inside is 0. If the inside only touches 0 with slope 0, there&rsquo;s none:{" "}
            <M>{r`|x^2| = x^2`}</M>.</>}
        />

        <Worked
          n={4}
          verify="1.1547, 1"
          title="What must exist"
          technique="average slope for a point, sign change and rising for a root"
          given={<>For <M>{r`f(x) = x^3 - x`}</M> on 0 to 2, find the <M>c</M> that the mean value theorem promises, to four decimal places. How many real solutions does{" "}
            <M>{r`x^3 + x = 1`}</M> have?</>}
          read={<>The first asks for a place. The second only for a count.</>}
          plan={<>Set the slope equal to the average slope. For the count, use a sign change, and then the slope.</>}
          parts={[
            {
              title: <>The point c</>,
              steps: [
                { do: <>Find the average slope between 0 and 2. The values at the ends are <M>{r`f(0) = 0`}</M> and <M>{r`f(2) = 8 - 2 = 6`}</M>.</>, math: r`\frac{6 - 0}{2 - 0} = 3` },
                { do: <>The slope at <M>{r`c`}</M> is <M>{r`3c^2 - 1`}</M>. Set it equal to the average slope.</>, math: r`3c^2 - 1 = 3 \;\Rightarrow\; c^2 = \tfrac43` },
                { do: <>Take the root. The negative one lies outside 0 to 2.</>, math: r`c = \sqrt{\tfrac43} = 1.1547` },
              ],
              so: <>1.1547</>,
            },
            {
              title: <>The number of solutions</>,
              steps: [
                { do: <>Bring everything to one side, so that solutions become zeros.</>, math: r`g(x) = x^3 + x - 1` },
                { do: <><strong>Is there one at all?</strong> Try two easy places.</>, math: r`g(0) = -1, \qquad g(1) = 1`, why: <>The sign changes, and <M>{r`g`}</M> has no jumps. So there’s a zero between 0 and 1.</> },
                { do: <><strong>Can there be a second one?</strong> Look at the slope.</>, math: r`g'(x) = 3x^2 + 1 > 0`, why: <><M>{r`g`}</M> only rises. Once it’s above 0, it never comes back.</> },
              ],
              so: <>Exactly 1</>,
            },
          ]}
          answer={<>1.1547, and exactly 1 solution.</>}
          check={<>Two zeros of <M>g</M> would force a zero of <M>{r`g'`}</M> between them, and <M>{r`g'`}</M> has none.</>}
          trap={<>Counting to three because it&rsquo;s a cubic. Three is the most it can have.</>}
        />

        <Proof title="Rolle and the mean value theorem" color={LIME}>
          <p>
            <strong>Differentiable means continuous.</strong>{" "}
            <M>{r`f(a + h) - f(a) = \tfrac{f(a+h) - f(a)}{h} \cdot h \to f'(a) \cdot 0 = 0`}</M>.
          </p>
          <p>
            <strong>Rolle.</strong> A continuous function on a closed interval has a largest and a smallest value there. If both occur at the ends, where <M>{r`f(a) = f(b)`}</M>, the
            function is constant and every slope is 0. Otherwise one of them occurs at some <M>c</M> inside. Say it&rsquo;s the largest. From the left,{" "}
            <M>{r`\tfrac{f(c + h) - f(c)}{h} \ge 0`}</M>, and from the right it&rsquo;s <M>{r`\le 0`}</M>. Both have the same limit, so that&rsquo;s 0.
          </p>
          <p><strong>Mean value.</strong> Tilt the picture. Take away the straight line through the ends:</p>
          <MathBlock>{r`g(x) = f(x) - \frac{f(b) - f(a)}{b - a}\,(x - a).`}</MathBlock>
          <p>
            Now <M>{r`g(a) = g(b) = f(a)`}</M>. Rolle gives a <M>c</M> with <M>{r`g'(c) = 0`}</M>, and that says <M>{r`f'(c)`}</M> is the average slope.
          </p>
        </Proof>

        <h2>What the third band is testing</h2>
        <p>
          Getting information out of very little. You won&rsquo;t be given a formula, or it won&rsquo;t help. Go back to the definition of the derivative, or ask what the slope being bounded, or
          zero, forces on the values.
        </p>
        <Practice accent={LIME} problems={CONTINUITY_PROBLEMS} />

        <PrevNext
          prev={{ href: "/learn/math-foundations/chain-rule", label: "The chain rule" }}
          next={{ href: "/learn/math-foundations/taylor-series", label: "Series and Taylor expansion" }}
        />
        <p style={{ fontSize: 14.5, color: "var(--muted)" }}>
          Where this leads: <Link href="/learn/activation-functions/relu" style={link}>ReLU</Link> has a corner at 0, and networks train with it anyway. The{" "}
          <Link href="/learn/math-foundations/subgradients" style={link}>subgradient</Link> is what they use there.
        </p>
      </div>
    </article>
  );
}

const codeCont = `def corner(x):
    return abs(x)

def cusp(x):
    return abs(x) ** (2 / 3)

def smooth(x):
    return x * abs(x)

def slope_from_left(f, step):
    return (f(0) - f(-step)) / step

def slope_from_right(f, step):
    return (f(step) - f(0)) / step

for step in [0.1, 0.01, 0.001]:
    print("step", step)
    print("   |x|      left", round(slope_from_left(corner, step), 3),
          "  right", round(slope_from_right(corner, step), 3))
    print("   x^(2/3)  left", round(slope_from_left(cusp, step), 3),
          "  right", round(slope_from_right(cusp, step), 3))
    print("   x |x|    left", round(slope_from_left(smooth, step), 3),
          "  right", round(slope_from_right(smooth, step), 3))`;

const outCont = `step 0.1
   |x|      left -1.0   right 1.0
   x^(2/3)  left -2.154   right 2.154
   x |x|    left 0.1   right 0.1
step 0.01
   |x|      left -1.0   right 1.0
   x^(2/3)  left -4.642   right 4.642
   x |x|    left 0.01   right 0.01
step 0.001
   |x|      left -1.0   right 1.0
   x^(2/3)  left -10.0   right 10.0
   x |x|    left 0.001   right 0.001`;
