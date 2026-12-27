import Link from "next/link";
import { M, MathBlock } from "@/components/Math";
import { LessonHeader, Callout, Proof, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { PredictPrompt } from "@/components/PredictPrompt";
import { Worked } from "@/components/Worked";
import { Practice } from "@/components/Practice";
import { IntervalEndsLab } from "@/components/labs/IntervalEndsLab";
import { CALCULUS_SETUP } from "@/lib/runtimeSetup";
import { OPTIMISING_PROBLEMS } from "@/content/math/optimising";

export const metadata = {
  title: "Optimising over an interval — Manifold",
  description:
    "The best value over a whole range, not only nearby. Why the ends count, what an open end changes, what a convex function guarantees, how to turn a word problem into one variable, and stepping towards the best point when you can't solve for it. A lab, four worked examples and a graded problem set.",
};

const LIME = "var(--c-fundamentals)";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const r = String.raw;

export default function OptimisingPage() {
  return (
    <article>
      <LessonHeader
        chips={["Calculus & optimisation", "Core idea"]}
        title={<>Optimising over an interval</>}
        intro={<>A road climbs to a pass, dips into a valley, and then climbs until your map ends. The highest point on the map may well be neither pass nor peak. It may be the edge of the
          paper.</>}
      />

      <div className="lesson">
        <h2>The ends count too</h2>
        <p>
          A <strong>global maximum</strong> beats every other point of the range you&rsquo;re allowed to use, not only its neighbours. On a closed interval, from <M>a</M> to <M>b</M> with
          both included, a continuous function always has one, and a global minimum as well. There are only three kinds of place where they can be:
        </p>
        <ul>
          <li>points inside where the slope is 0</li>
          <li>points inside where there&rsquo;s no slope</li>
          <li>the two ends</li>
        </ul>
        <p>So make a list, put each one into <M>f</M>, and compare. You don&rsquo;t need to test which kind of point it is.</p>

        <PredictPrompt
          accent={LIME}
          prompt={<><M>{r`f(x) = x^3 - 3x`}</M> has a local maximum at −1 with value 2. What is the largest value of <M>f</M> on −2 to 3?</>}
          options={["2, at x = −1", "18, at x = 3", "There is none", "−2, at x = 1"]}
          nudge="Locked in. The lab opens with these two ends. Move them and see which candidate wins."
        />

        <LabFrame
          accent={LIME}
          tryThis={<>Move the right end in from 3 until the winner changes. At which end point are there two winners? Then open the right end and look at what&rsquo;s left of the
            maximum.</>}
          insight={<>The hilltop at −1 is only the best <em>nearby</em>. Beyond 2 the right end is higher. At exactly 2 they tie. And if that end isn&rsquo;t included, the function comes as
            close to its value as you like without reaching it. Then there&rsquo;s no largest value at all.</>}
        >
          <IntervalEndsLab />
        </LabFrame>

        <h2>Open ends</h2>
        <p>
          If an end is missing, or the range goes on for ever, use the limit there instead of the value. A limit can rule out a maximum or a minimum, and it can never <em>be</em> one. On 0 to
          1 without the ends, <M>x</M> has neither, while <M>{r`x(1 - x)`}</M> has its maximum safely inside.
        </p>
        <p>
          One case comes up all the time: <strong>if there&rsquo;s only one critical point in the range, and it&rsquo;s a local minimum, it&rsquo;s the global minimum</strong>, with open ends
          or without.
        </p>

        <h2>Convex: one bowl</h2>
        <p>
          <M>f</M> is <strong>convex</strong> if the straight line between any two points of its graph never runs below the graph. If <M>f</M> has a second derivative, that means{" "}
          <M>{r`f'' \ge 0`}</M>. In formulas, for any <M>t</M> between 0 and 1:
        </p>
        <MathBlock>{r`f\big(ta + (1 - t)b\big) \;\le\; t\,f(a) + (1-t)\,f(b).`}</MathBlock>
        <p>What it gives you:</p>
        <ul>
          <li>Every local minimum is a global one. There&rsquo;s no better valley to miss.</li>
          <li>Every tangent line lies below the graph.</li>
          <li>On a closed interval, the <em>maximum</em> is at an end.</li>
          <li>With <M>{r`f'' > 0`}</M> there&rsquo;s at most one lowest point.</li>
        </ul>

        <Callout color={LIME} title={<>&ldquo;At most one&rdquo; isn&rsquo;t &ldquo;exactly one&rdquo;</>}>
          <p style={{ marginBottom: 0 }}>
            <M>{r`e^{-x}`}</M> is convex on all real numbers, and it has no minimum at all. It falls towards 0 for ever. Convexity says that you&rsquo;ll never find two separate valleys. It
            doesn&rsquo;t promise one. For that you need more, such as a closed interval, or a function that grows on both sides.
          </p>
        </Callout>

        <h2>From words to one variable</h2>
        <ol>
          <li>Name what has to be largest or smallest, and write it down as a formula. It may have two variables.</li>
          <li>Use the condition in the text to get rid of one of them.</li>
          <li>Write down the range that makes sense. Lengths aren&rsquo;t negative.</li>
          <li>Find the candidates and compare.</li>
          <li>Answer the question that was asked: the place, the value, or something else.</li>
        </ol>

        <h2>When you can&rsquo;t solve it: step towards it</h2>
        <p>Often <M>{r`f'(x) = 0`}</M> has no solution you can write down. Then start somewhere and improve.</p>
        <MathBlock>{r`\text{gradient step: } x \leftarrow x - \eta f'(x), \qquad \text{Newton step: } x \leftarrow x - \frac{f'(x)}{f''(x)}.`}</MathBlock>
        <p>
          The first goes downhill by a length you choose with <M>{r`\eta`}</M>. Too small is slow, and too large jumps over the valley and may run away. The second fits a parabola to the curve and
          jumps to its lowest point. It&rsquo;s much faster near the goal, but it needs <M>{r`f''`}</M>, and where the curve bends down it heads for a hilltop.
        </p>
        <p>
          Take <M>{r`f(x) = e^x - 3x`}</M>. Its lowest point is at <M>{r`\ln 3`}</M>, so you can watch how far each method is still away from it. All three start at 1.
        </p>
        <CodeBlock setup={CALCULUS_SETUP} fromScratch={codeOpt} />
        <CodeOutput>{outOpt}</CodeOutput>
        <p>
          Newton roughly doubles the number of correct digits with every step here. Gradient descent with 0.1 gets there too, a little at a time. With 0.8 every step jumps over the valley to the other side, and after six steps it&rsquo;s six times as far away as after the first.
        </p>

        <h2>Four worked examples</h2>

        <Worked
          n={1}
          verify="9, 0, 5"
          title="A list of four candidates"
          technique="critical points and ends, then compare values"
          given={<><M>{r`f(x) = 2x^3 - 9x^2 + 12x`}</M>. Find its largest and smallest value on 0 to 3, ends included. What is its largest value on 0 to 2.4, ends included?</>}
          read={<>The function stays the same and the range changes.</>}
          plan={<>The critical points are the same for both. Only the last candidate differs.</>}
          parts={[
            {
              title: <>On 0 to 3</>,
              steps: [
                { do: <>Find the places inside where the slope is 0.</>, math: r`f'(x) = 6x^2 - 18x + 12 = 6(x^2 - 3x + 2) = 6(x - 1)(x - 2)` },
                { do: <>So 1 and 2 are candidates. Add the two ends, 0 and 3.</> },
                { do: <>Work out <M>{r`f`}</M> at all four.</>, math: r`\begin{aligned}f(0) &= 0\\ f(1) &= 2 - 9 + 12 = 5\\ f(2) &= 16 - 36 + 24 = 4\\ f(3) &= 54 - 81 + 36 = 9\end{aligned}` },
                { do: <>Compare.</> },
              ],
              so: <>The largest value is 9, and the smallest is 0.</>,
            },
            {
              title: <>On 0 to 2.4</>,
              steps: [
                { do: <>1 and 2 still lie inside. Only the right end is new.</>, math: r`f(2.4) = 27.648 - 51.84 + 28.8 = 4.608` },
                { do: <>Compare 0, 5, 4 and 4.608.</> },
              ],
              so: <>The largest value is 5.</>,
            },
          ]}
          answer={<>9 and 0. On the shorter range, 5.</>}
          check={<><M>f</M> is back at the height 5 where <M>{r`2x^3 - 9x^2 + 12x - 5 = (x-1)^2(2x - 5)`}</M> is 0: at 2.5. So the winner changes there.</>}
          trap={<>Looking only at critical points. That gives 5 and 4 for the first range, and both are wrong.</>}
        />

        <Worked
          n={2}
          verify="4, 1024"
          title="A box from a sheet of card"
          technique="one variable, and a sensible range"
          given={<>From each corner of a 24 by 24 cm sheet you cut a square with side <M>x</M>, and then fold up the sides to make an open box. Which <M>x</M> gives the largest volume, and how
            large is it?</>}
          read={<>The volume is base times height, and both depend on <M>x</M>.</>}
          plan={<>The base is <M>{r`24 - 2x`}</M> on each side. The range is 0 to 12, and at both ends the volume is 0.</>}
          steps={[
            { do: <>Cutting <M>{r`x`}</M> from both corners of a side leaves <M>{r`24 - 2x`}</M>. So the base of the box is a square with that side, and its height is <M>{r`x`}</M>.</>, math: r`V(x) = x(24 - 2x)^2` },
            { do: <>Which <M>{r`x`}</M> make sense? You can’t cut less than 0, or more than half the sheet. So <M>{r`x`}</M> runs from 0 to 12.</> },
            { do: <>Use the product rule. The bracket has the slope <M>{r`2(24 - 2x) \cdot (-2)`}</M>.</>, math: r`V'(x) = (24 - 2x)^2 + x \cdot 2(24 - 2x) \cdot (-2)` },
            { do: <>Both terms contain <M>{r`24 - 2x`}</M>. Take it out.</>, math: r`V'(x) = (24 - 2x)\big((24 - 2x) - 4x\big) = (24 - 2x)(24 - 6x)` },
            { do: <>A product is 0 when one of its factors is.</>, math: r`24 - 6x = 0 \;\Rightarrow\; x = 4, \qquad 24 - 2x = 0 \;\Rightarrow\; x = 12` },
            { do: <>Compare the candidates 0, 4 and 12. At both ends the volume is 0.</>, math: r`V(4) = 4 \cdot 16^2 = 4 \cdot 256 = 1024` },
          ]}
          answer={<><M>{r`x = 4`}</M> cm, with 1024 cubic centimetres.</>}
          check={<><M>{r`V(3) = 972`}</M> and <M>{r`V(5) = 980`}</M>, both smaller.</>}
          trap={<>Multiplying the cube out before differentiating. The factors do the solving for you.</>}
        />

        <Worked
          n={3}
          verify="20, 110, 130"
          title="A limit you can't cross"
          technique="if the best point is out of reach, go to the nearest end"
          given={<>Running a machine at speed <M>{r`x > 0`}</M> costs <M>{r`2x + \tfrac{800}{x} + 30`}</M>. Which speed is cheapest, and what does it cost? What is the lowest cost if the speed may
            not pass 10?</>}
          read={<>The same function, first on an open range and then on a shorter one.</>}
          plan={<>One critical point. See whether it&rsquo;s allowed.</>}
          parts={[
            {
              title: <>Without a limit</>,
              steps: [
                { do: <>Find the slope of the cost. The 30 has none, and <M>{r`\tfrac{800}{x} = 800x^{-1}`}</M>.</>, math: r`f'(x) = 2 - \frac{800}{x^2}` },
                { do: <>Set it to 0.</>, math: r`x^2 = \frac{800}{2} = 400 \;\Rightarrow\; x = 20` },
                { do: <>Is it the lowest point? The second derivative is <M>{r`\tfrac{1600}{x^3}`}</M>, and that’s positive for every <M>{r`x > 0`}</M>. So the curve bends up everywhere, and this is the lowest point.</> },
                { do: <>Find the cost.</>, math: r`2 \cdot 20 + \frac{800}{20} + 30 = 40 + 40 + 30 = 110` },
              ],
              so: <>Speed 20, cost 110</>,
            },
            {
              title: <>If the speed may not pass 10</>,
              steps: [
                { do: <>20 isn’t allowed any more. Below 20 the slope is negative, so the cost still falls as <M>{r`x`}</M> grows. The best you can do is to go as far as you may.</>, math: r`x = 10` },
                { do: <>Find the cost there.</>, math: r`2 \cdot 10 + \frac{800}{10} + 30 = 20 + 80 + 30 = 130` },
              ],
              so: <>Cost 130</>,
            },
          ]}
          answer={<>Speed 20 with cost 110. With the limit, 130.</>}
          check={<>At the best point the two changing parts are equal, 40 and 40. That&rsquo;s typical of <M>{r`ax + \tfrac bx`}</M>.</>}
          trap={<>Still answering 20 when it isn&rsquo;t allowed.</>}
        />

        <Worked
          n={4}
          verify="1.1036, 1.0282"
          title="One step each"
          technique="put the numbers into the two update rules"
          given={<>You want the minimum of <M>{r`f(x) = e^x - 3x`}</M> and start at <M>{r`x = 1`}</M>. Where does one Newton step take you? One gradient step with{" "}
            <M>{r`\eta = 0.1`}</M>? Give four decimal places.</>}
          read={<>The true minimum is at <M>{r`\ln 3 = 1.0986`}</M>, which gives you something to compare with.</>}
          plan={<>You need the first and the second derivative at 1.</>}
          parts={[
            {
              title: <>What both steps need</>,
              steps: [
                { do: <>Differentiate twice.</>, math: r`f'(x) = e^x - 3, \qquad f''(x) = e^x` },
                { do: <>Put in the start, <M>{r`x = 1`}</M>.</>, math: r`f'(1) = 2.71828 - 3 = -0.28172, \qquad f''(1) = 2.71828` },
              ],
            },
            {
              title: <>The Newton step</>,
              steps: [
                { do: <>Go from <M>{r`x`}</M> to <M>{r`x`}</M> minus slope over bend.</>, math: r`1 - \frac{-0.28172}{2.71828} = 1 + 0.10364 = 1.1036` },
              ],
              so: <>1.1036</>,
            },
            {
              title: <>The gradient step</>,
              steps: [
                { do: <>Go from <M>{r`x`}</M> to <M>{r`x`}</M> minus <M>{r`\eta`}</M> times the slope.</>, math: r`1 - 0.1 \cdot (-0.28172) = 1 + 0.02817 = 1.0282` },
              ],
              so: <>1.0282</>,
            },
          ]}
          answer={<>1.1036 and 1.0282.</>}
          check={<>Newton is off by 0.005 after one step, and the gradient step by 0.07.</>}
          trap={<>Stepping in the direction of the slope. For a minimum you go against it.</>}
        />

        <Proof title="why a convex function has no second-best valley" color={LIME}>
          <p>
            Let <M>c</M> be a local minimum of a convex <M>f</M>, and suppose that some point <M>d</M> were lower: <M>{r`f(d) < f(c)`}</M>. Walk a small part <M>t</M> of the way from{" "}
            <M>c</M> to <M>d</M>. By convexity
          </p>
          <MathBlock>{r`f\big((1-t)c + td\big) \le (1-t)f(c) + t f(d) < f(c).`}</MathBlock>
          <p>That holds for every <M>t</M>, however small. So there are lower points as close to <M>c</M> as you like, and <M>c</M> wasn&rsquo;t a local minimum. A contradiction.</p>
          <p>
            <strong>Tangents.</strong> If <M>{r`f'' \ge 0`}</M>, then <Link href="/learn/math-foundations/taylor-series" style={link}>Taylor</Link> with the exact error says{" "}
            <M>{r`f(x) = f(c) + f'(c)(x - c) + \tfrac12f''(s)(x-c)^2`}</M> for some <M>s</M> between. The last term isn&rsquo;t negative, so the graph lies above its tangent. At a point with{" "}
            <M>{r`f'(c) = 0`}</M> that reads <M>{r`f(x) \ge f(c)`}</M> for all <M>x</M>.
          </p>
        </Proof>

        <h2>What the third band is testing</h2>
        <p>
          Finding a way around the calculation. Reflect a point, balance two costs, look for where two lines cross. A picture often gives the answer before the derivative does.
        </p>
        <Practice accent={LIME} problems={OPTIMISING_PROBLEMS} />

        <PrevNext
          prev={{ href: "/learn/math-foundations/maxima-and-minima", label: "Maxima and minima" }}
          next={{ href: "/learn/math-foundations/integrals", label: "Integrals you need for probability" }}
        />
        <p style={{ fontSize: 14.5, color: "var(--muted)" }}>
          Where this leads: the same step with many variables is <Link href="/learn/math-foundations/gradient-descent" style={link}>gradient descent</Link>, and the loss of{" "}
          <Link href="/learn/logistic-regression/convexity-of-log-loss" style={link}>logistic regression</Link> is convex, so it can&rsquo;t get stuck.
        </p>
      </div>
    </article>
  );
}

const codeOpt = `def slope(x):
    return math.exp(x) - 3

def bend(x):
    return math.exp(x)

best = math.log(3)                    # where the slope is 0
newton = 1.0
careful = 1.0                         # gradient steps with 0.1
greedy = 1.0                          # gradient steps with 0.8

print("step  Newton         0.1        0.8        (distance from the best x)")
for step in range(1, 7):
    newton = newton - slope(newton) / bend(newton)
    careful = careful - 0.1 * slope(careful)
    greedy = greedy - 0.8 * slope(greedy)
    misses = [abs(newton - best), abs(careful - best), abs(greedy - best)]
    print(step, "  ", f"{misses[0]:.10f}   {misses[1]:.6f}   {misses[2]:.6f}")`;

const outOpt = `step  Newton         0.1        0.8        (distance from the best x)
1    0.0050260348   0.070440   0.126762
2    0.0000126094   0.050035   0.197591
3    0.0000000001   0.035394   0.232716
4    0.0000000000   0.024962   0.396139
5    0.0000000000   0.017566   0.388869
6    0.0000000000   0.012342   0.751879`;
