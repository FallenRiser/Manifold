import Link from "next/link";
import { M } from "@/components/Math";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { PredictPrompt } from "@/components/PredictPrompt";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { Backlinks } from "@/components/Backlinks";
import { OPTIM_SETUP } from "@/lib/runtimeSetup";
import { DescentLab } from "@/components/labs/DescentLab";

export const metadata = {
  title: "Flat places and saddles — Manifold",
  description:
    "A gradient close to zero doesn't mean you've arrived. Plateaus and saddles hold plain descent up for a long time, momentum and per-weight scaling leave them faster, and a little noise is better than it sounds.",
};

const AMBER = "var(--c-data)";
const R = "/learn/optimisation";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const codeFlat = `def descend(slope, w, step_size, steps):
    for _ in range(steps):
        w = w - step_size * slope(w)
    return w

# Start exactly on the ridge, and a hair next to it.
for start in [0.0, -1e-9, -0.01]:
    w = descend(saddle_slope, np.array([start, 1.8]), 0.1, 100)
    print(f"start at {start:6}: after 100 steps at {w[0]:9.6f}, height {saddle(w):.4f}")

# The same ridge with slopes that are a little noisy.
rng = np.random.default_rng(0)
w = np.array([0.0, 1.8])
for _ in range(100):
    w = w - 0.1 * (saddle_slope(w) + rng.normal(0, 0.01, 2))
print(f"with a little noise: at {w[0]:9.6f}, height {saddle(w):.4f}")`;
const outFlat = `start at    0.0: after 100 steps at  0.000000, height 0.2500
start at -1e-09: after 100 steps at -0.000014, height 0.2500
start at  -0.01: after 100 steps at -0.999995, height 0.0000
with a little noise: at  1.001702, height 0.0000`;

export default function FlatPage() {
  return (
    <article>
      <LessonHeader
        chips={["Optimisation", "Core idea"]}
        title={<>Flat places and saddles</>}
        intro={<>The loss hasn&rsquo;t moved for an hour. Are you at the bottom? Or on a wide, flat plain with the valley still ahead? From the loss alone, you can&rsquo;t tell.</>}
      />

      <div className="lesson">
        <h2>Three places where the slope is nearly zero</h2>
        <ul>
          <li><strong>A lowest point.</strong> That&rsquo;s where you want to be.</li>
          <li><strong>A plateau.</strong> Flat in all directions, far from anything. A sigmoid that&rsquo;s fully on or fully off makes one.</li>
          <li><strong>A saddle.</strong> Like the seat on a horse: from the front it curves up, to the sides it goes down. In the very middle the slope is 0.</li>
        </ul>
        <p>
          Plain descent takes steps in proportion to the slope. So on flat ground it takes tiny steps, in exactly the places where you&rsquo;d like it to hurry.
        </p>

        <PredictPrompt
          accent={AMBER}
          prompt={<>On the saddle, the ball starts a hair&rsquo;s breadth to the left of the ridge, at &minus;0.01. What does plain descent do?</>}
          options={["It slides down to the left at once", "It first runs into the middle, stays there for a while, and then leaves", "It stays in the middle for ever"]}
          nudge="Locked in. Use the slider for the steps and go through them slowly."
        />

        <LabFrame
          accent={AMBER}
          tryThis={<>On the saddle, move &ldquo;steps taken&rdquo; slowly from 0 upwards. How long does plain descent hang about in the middle? Compare with momentum and Adam. Then go to the plateau and do the same.</>}
          insight={<>On the saddle, plain descent needs 120 steps at this step size and spends most of them near the middle, where the sideways slope is only 0.01 at first. Momentum needs 75 and Adam 77. On the plateau it&rsquo;s 162 against 98 and 92. Momentum adds up many small pushes in the same direction. Adam divides by the small slopes, so its steps don&rsquo;t shrink.</>}
        >
          <DescentLab lands={["saddle", "plateau"]} opts={["sgd", "momentum", "adam"]} rate={0.05} steps={300} rates={[0.01, 0.5]} />
        </LabFrame>

        <h2>Which of the three is it usually?</h2>
        <p>
          With two weights, you may well picture many small hollows in which the ball gets stuck. With a million weights it&rsquo;s different. For a hollow, the ground has to curve up in <em>every single</em> direction. For a saddle, one direction that goes down is enough. Imagine that each direction were a coin toss. Then the chance of a hollow with only 20 weights would already be <M>{String.raw`1/2^{20}`}</M>,
          about one in a million.
        </p>
        <p>
          Real landscapes aren&rsquo;t coin tosses. But the picture is right: high up, nearly every flat place in a big network has a way out. If training gets stuck, it&rsquo;s much more often on a plateau or a saddle than in a hollow, and the cure is patience, noise or another optimiser, not a new start.
        </p>

        <CodeBlock setup={OPTIM_SETUP} fromScratch={codeFlat} />
        <CodeOutput>{outFlat}</CodeOutput>
        <p>
          Exactly on the ridge, the sideways slope is 0, and the ball stays there for ever, at height 0.25. A billionth next to it, it hasn&rsquo;t moved visibly after 100 steps, since each step makes the distance only 10% larger. With a bit of noise in the slopes it&rsquo;s down at the bottom. In real training, the noise comes for free, because the slope is taken from a <Link href={`${R}/one-example`} style={link}>small batch</Link>.
        </p>

        <Callout color={AMBER} title="Is it finished or stuck?">
          <p style={{ marginBottom: 0 }}>
            When the loss goes flat, ask three things. Is the training loss <em>good enough</em> for the job? Does it move again if you raise the step size for a while? Can the network learn 20 examples by heart? If the last answer is no, it isn&rsquo;t a flat place at all. Then something is broken.
          </p>
        </Callout>

        <Backlinks items={[{ label: "Saddles and plateaus in networks", href: "/learn/backpropagation/saddles-and-plateaus" }]} />
      </div>

      <PrevNext prev={{ href: "/learn/optimisation/clipping", label: "Clipping: by value or by length" }} next={{ href: "/learn/optimisation/gradient-or-optimiser", label: "Is it the gradient or the optimiser?" }} />
    </article>
  );
}
