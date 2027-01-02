import Link from "next/link";
import { M, MathBlock } from "@/components/Math";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { PredictPrompt } from "@/components/PredictPrompt";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { Backlinks } from "@/components/Backlinks";
import { OPTIM_SETUP } from "@/lib/runtimeSetup";
import { DescentLab } from "@/components/labs/DescentLab";

export const metadata = {
  title: "Long narrow valleys — Manifold",
  description:
    "When one direction is much steeper than another, no single step size suits both. The condition number says how bad it is, the number of steps grows with it, and momentum and per-weight scaling are two different ways out.",
};

const AMBER = "var(--c-data)";
const R = "/learn/optimisation";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const r = String.raw;
const codeNarrow = `def steps_needed(steepness, step_size):
    """Plain descent in a valley whose walls are steepness times as steep."""
    w = np.array([-2.6, 1.0])
    curvature = np.array([1.0, steepness])
    for step in range(1, 100000):
        w = w - step_size * curvature * w
        if (curvature * w * w).sum() / 2 < 0.001:
            return step

print("steepness  best step size  steps")
for steepness in [1, 5, 25, 100, 1000]:
    best = 2 / (1 + steepness)
    print(f"{steepness:9}  {best:14.4f}  {steps_needed(steepness, best):5}")`;
const outNarrow = `steepness  best step size  steps
        1          1.0000      1
        5          0.3333     11
       25          0.0769     61
      100          0.0198    273
     1000          0.0020   3283`;

export default function NarrowPage() {
  return (
    <article>
      <LessonHeader
        chips={["Optimisation", "Core idea"]}
        title={<>Long narrow valleys</>}
        intro={<>The walls are steep and the floor is nearly flat. A step that&rsquo;s safe for the walls is far too short for the floor. This one landscape is the reason for most of the optimisers you&rsquo;ve heard of.</>}
      />

      <div className="lesson">
        <h2>One step size for two needs</h2>
        <p>
          Across the valley the curvature is 25, so the step size must stay below 0.08. Along the floor the curvature is 1, and there you&rsquo;d like a step size of 1. With 0.07 you&rsquo;re just about safe across, and each step takes away only 7% of the way along the floor. You have to obey the walls, and you pay on the floor.
        </p>
        <p>
          The ratio of the largest to the smallest curvature is called the <strong>condition number</strong>, <M>{r`\kappa = c_{\max}/c_{\min}`}</M>. Here it&rsquo;s 25. In real networks it can be in the thousands.
        </p>

        <PredictPrompt
          accent={AMBER}
          prompt={<>You always use the best possible step size. If the walls get 4 times as steep, from 25 to 100, how many more steps does plain descent need?</>}
          options={["About the same number", "Twice as many", "About 4 times as many"]}
          nudge="Locked in. The code below measures it."
        />

        <LabFrame
          accent={AMBER}
          tryThis={<>First find the best step size for plain descent. Then switch momentum and RMSProp on. How do their paths differ? One of the two still rocks across the valley, and the other hardly notices the walls.</>}
          insight={<>Plain descent is at its best at 0.07 with 56 steps. Nesterov&rsquo;s momentum manages 48 at 0.05, because its speed builds up along the floor. RMSProp divides each weight&rsquo;s step by the size of its slopes, so for it the walls and the floor look the same. It walks almost diagonally and needs 34 steps at 0.05. These are the two great ideas: <strong>remember
            the direction</strong>, or <strong>scale each weight</strong>.</>}
        >
          <DescentLab lands={["valley"]} opts={["sgd", "nesterov", "rmsprop"]} on={["sgd"]} rate={0.03} steps={150} rates={[0.005, 0.12]} />
        </LabFrame>

        <h2>How bad is it?</h2>
        <p>
          The best step size makes the factor on the walls and the factor on the floor equally large. That happens at <M>{r`\eta = \frac{2}{c_{\min} + c_{\max}}`}</M>, and both factors then have the size
        </p>
        <MathBlock>{r`\frac{\kappa - 1}{\kappa + 1}.`}</MathBlock>
        <p>For <M>{r`\kappa = 1`}</M> that&rsquo;s 0, one step. For 25 it&rsquo;s 0.923, and for 1,000 it&rsquo;s 0.998. So each step removes only about <M>{r`2/\kappa`}</M> of the distance, and the number of steps grows in proportion to <M>{r`\kappa`}</M>.</p>

        <CodeBlock setup={OPTIM_SETUP} fromScratch={codeNarrow} />
        <CodeOutput>{outNarrow}</CodeOutput>
        <p>
          Every row uses the best possible step size. From steepness 25 on, four times the steepness costs about four times the steps. Tuning the step size can&rsquo;t save you here. You need another idea.
        </p>

        <h2>Where narrow valleys come from</h2>
        <ul>
          <li><strong>Features in different units.</strong> A price in thousands next to an age in tens stretches the bowl. <Link href="/learn/linear-regression/feature-scaling" style={link}>Scaling the features</Link> makes it round, and that&rsquo;s often worth more than any optimiser.</li>
          <li><strong>Features that say the same thing.</strong> If two columns are nearly copies, you can shift weight from one to the other and the loss hardly changes. That&rsquo;s a flat floor.</li>
          <li><strong>Depth.</strong> In a deep network, layers near the input and near the output often have slopes of very different size.</li>
        </ul>

        <Callout color={AMBER} title="First make the valley round">
          <p style={{ marginBottom: 0 }}>
            Scaled inputs, a good <Link href="/learn/initialisation-and-normalisation" style={link}>start</Link> and normalisation layers change the landscape itself. An optimiser only changes how you walk through it. If you can choose, change the landscape. Then the walk is easy for every optimiser.
          </p>
        </Callout>

        <Backlinks items={[{ label: "Descent on the loss surface", href: "/learn/linear-regression/descent-on-the-surface" }, { label: "Eigenvectors", href: "/learn/math-foundations/eigenvectors" }]} />
      </div>

      <PrevNext prev={{ href: "/learn/optimisation/step-size", label: "Too short, too long, and the edge between" }} next={{ href: "/learn/optimisation/descent-by-hand", label: "Descent by hand" }} />
    </article>
  );
}
