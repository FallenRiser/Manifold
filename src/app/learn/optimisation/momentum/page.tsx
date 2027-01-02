import Link from "next/link";
import { M, MathBlock } from "@/components/Math";
import { LessonHeader, Callout, Proof, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { PredictPrompt } from "@/components/PredictPrompt";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { Backlinks } from "@/components/Backlinks";
import { OPTIM_SETUP } from "@/lib/runtimeSetup";
import { DescentLab } from "@/components/labs/DescentLab";

export const metadata = {
  title: "A ball with weight — Manifold",
  description:
    "Momentum keeps part of the last step and adds the new slope to it. Along the floor of a valley the speed builds up to ten times the step, across it the pushes cancel. When it helps, when it overshoots, and the square root it saves.",
};

const AMBER = "var(--c-data)";
const R = "/learn/optimisation";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const r = String.raw;
const codeBall = `def descend(memory, step_size, steps=100):
    w = np.array([-2.6, 1.0])
    speed = np.zeros(2)
    for _ in range(steps):
        speed = memory * speed - step_size * valley_slope(w)
        w = w + speed
    return valley(w)

print("memory   step size 0.01   step size 0.03")
for memory in [0.0, 0.5, 0.8, 0.9, 0.95]:
    a = descend(memory, 0.01)
    b = descend(memory, 0.03)
    print(f"{memory:6}   {a:14.5f}   {b:14.5f}")

# If the slope is always 1, how fast does the ball get?
speed = 0.0
for step in range(1, 51):
    speed = 0.9 * speed + 0.1 * 1.0        # step size 0.1
    if step in [1, 5, 10, 50]:
        print(f"after {step:2} steps the speed is {speed:.3f}")`;
const outBall = `memory   step size 0.01   step size 0.03
   0.0          0.45285          0.00764
   0.5          0.05695          0.00001
   0.8          0.00000          0.00000
   0.9          0.00002          0.00006
  0.95          0.03765          0.08871
after  1 steps the speed is 0.100
after  5 steps the speed is 0.410
after 10 steps the speed is 0.651
after 50 steps the speed is 0.995`;

export default function MomentumPage() {
  return (
    <article>
      <LessonHeader
        chips={["Optimisation", "Core idea"]}
        title={<>A ball with weight</>}
        intro={<>A walker in the fog stops after every step and thinks again. A heavy ball doesn&rsquo;t. It has speed, it rolls on, and small bumps in the ground don&rsquo;t change its mind.</>}
      />

      <div className="lesson">
        <h2>Keep part of the last step</h2>
        <p>
          Give the ball a <strong>speed</strong>. In each step, keep most of the old speed, add a push from the slope, and move by the result:
        </p>
        <MathBlock>{r`v \leftarrow \beta\,v - \eta\,\nabla L(w), \qquad w \leftarrow w + v`}</MathBlock>
        <p>
          <M>{r`\beta`}</M> says how much of the speed is kept. With 0 you&rsquo;re back at plain descent. The usual value is 0.9: a tenth is lost in each step, like friction.
        </p>

        <h2>Why that helps in a valley</h2>
        <p>
          Look at the two directions separately. <strong>Across</strong> the valley, the slope changes its sign each time the ball crosses the floor: left, right, left. Added up, these pushes largely cancel. <strong>Along</strong> the floor, the slope always points the same way. These pushes add up.
        </p>
        <p>
          How much? If the slope stays the same, the speed grows until friction eats as much as the push adds: <M>{r`v = \beta v + \text{push}`}</M>, so <M>{r`v = \text{push}/(1 - \beta)`}</M>. With 0.9 that&rsquo;s <strong>ten times</strong> the single push. The ball moves along the floor as if the step size were ten times larger, without having to be ten times larger on the walls.
        </p>

        <PredictPrompt
          accent={AMBER}
          prompt={<>So momentum is faster in the narrow valley. And in the round bowl, where there&rsquo;s nothing to rock against?</>}
          options={["Faster there too", "The same", "Slower, it rolls past the lowest point"]}
          nudge="Locked in. Try step size 0.3 in the bowl."
        />

        <LabFrame
          accent={AMBER}
          tryThis={<>In the valley, set step size 0.01 and compare. Then move the third slider: what happens with 0, with 0.5, with 0.98? Now go to the bowl with step size 0.3 and compare again.</>}
          insight={<>In the valley with 0.01, momentum is down after 87 steps, while plain descent needs more than 300. With 0.98 the ball hardly loses speed and swings back and forth for ages. In the round bowl with 0.3, plain descent needs 12 steps and momentum 79, because it shoots past the goal again and again. Momentum is a repair for valleys, not a gift for every landscape.</>}
        >
          <DescentLab lands={["valley", "bowl"]} opts={["sgd", "momentum"]} rate={0.01} steps={300} rates={[0.003, 0.5]} b1 />
        </LabFrame>

        <CodeBlock setup={OPTIM_SETUP} fromScratch={codeBall} />
        <CodeOutput>{outBall}</CodeOutput>
        <p>
          With the small step size, more memory helps, up to about 0.8 or 0.9. With the larger one, a memory of 0.5 is already plenty, and 0.95 is worse than none at all. Step size and memory belong together. In the last lines you see the speed grow towards 1, ten times the push of 0.1. It takes about 1/(1 &minus; 0.9) = 10 steps to get going.
        </p>

        <h2>How to use it</h2>
        <ul>
          <li>Start with 0.9 and tune the <strong>step size</strong>. If you switch momentum on, divide the step size by about 10, because the ball gets up to ten times as fast.</li>
          <li>It also smooths the noise of small batches, since it averages over the last ten slopes or so.</li>
          <li>SGD with momentum is still the usual choice for training image networks, and it&rsquo;s the rival that every new optimiser has to beat.</li>
        </ul>

        <Callout color={AMBER} title="Two ways of writing it">
          <p style={{ marginBottom: 0 }}>
            Some programs put the step size outside: <M>{r`v \leftarrow \beta v + g`}</M> and <M>{r`w \leftarrow w - \eta v`}</M>. That&rsquo;s what PyTorch does. With a constant step size it&rsquo;s the same thing. Others, Adam among them, take a fading <em>mean</em>, <M>{r`m \leftarrow \beta m + (1 - \beta) g`}</M>. Then the speed doesn&rsquo;t grow to ten times the push, and the step size means something else. If
            you copy a step size from a paper, look which of them it uses.
          </p>
        </Callout>

        <Proof title="momentum turns the condition number into its square root">
          <p>
            Take one direction with curvature <M>c</M>, so that the slope is <M>{r`c\,w`}</M>. Since <M>{r`v_t = w_t - w_{t-1}`}</M>, the two rules together are
          </p>
          <MathBlock>{r`w_{t+1} = w_t - \eta c\,w_t + \beta\,(w_t - w_{t-1}) = (1 + \beta - \eta c)\,w_t - \beta\,w_{t-1}.`}</MathBlock>
          <p>
            Try <M>{r`w_t = \lambda^t`}</M>. That works if <M>{r`\lambda^2 - (1 + \beta - \eta c)\lambda + \beta = 0`}</M>. The product of the two solutions is <M>{r`\beta`}</M>. If they&rsquo;re complex, they&rsquo;re conjugates with the same size, and that size is <M>{r`\sqrt\beta`}</M>, <em>whatever the curvature is</em>. So in every direction for which the solutions are complex, the ball approaches at the same speed.
          </p>
          <p>
            They&rsquo;re complex if <M>{r`(1 + \beta - \eta c)^2 < 4\beta`}</M>, that is, if <M>{r`(1 - \sqrt\beta)^2 < \eta c < (1 + \sqrt\beta)^2`}</M>. We want that for all curvatures from <M>{r`c_{\min}`}</M> to <M>{r`c_{\max}`}</M> with the smallest possible <M>{r`\beta`}</M>. Put the ends on the borders and divide the two equations:
          </p>
          <MathBlock>{r`\frac{(1 + \sqrt\beta)^2}{(1 - \sqrt\beta)^2} = \frac{c_{\max}}{c_{\min}} = \kappa \quad\Longrightarrow\quad \sqrt\beta = \frac{\sqrt\kappa - 1}{\sqrt\kappa + 1}.`}</MathBlock>
          <p>
            Plain descent at its best shrinks the distance by <M>{r`\frac{\kappa - 1}{\kappa + 1}`}</M> in each step (<Link href={`${R}/narrow-valleys`} style={link}>narrow valleys</Link>). Here the same formula stands there with <M>{r`\sqrt\kappa`}</M>. For <M>{r`\kappa = 25`}</M> that&rsquo;s 0.667 against 0.923, and for <M>{r`\kappa = 10\,000`}</M>, about a hundred times fewer steps. The best <M>{r`\beta`}</M> depends
            on the landscape, though, and nobody tells you <M>{r`\kappa`}</M>. That&rsquo;s why 0.9 is a habit and not a law.
          </p>
        </Proof>

        <Backlinks items={[{ label: "Momentum and Adam in networks", href: "/learn/backpropagation/momentum-and-adaptive-methods" }]} />
      </div>

      <PrevNext prev={{ href: "/learn/optimisation/one-example", label: "One example at a time" }} next={{ href: "/learn/optimisation/nesterov", label: "Looking before you step" }} />
    </article>
  );
}
