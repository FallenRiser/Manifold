import Link from "next/link";
import { M, MathBlock } from "@/components/Math";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { PredictPrompt } from "@/components/PredictPrompt";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { Backlinks } from "@/components/Backlinks";
import { OPTIM_SETUP } from "@/lib/runtimeSetup";
import facts from "@/data/optimFacts.json";
import { big, share } from "@/lib/say";
import { Facts } from "@/components/textDraw";
import { PaceLab } from "@/components/labs/PaceLab";

export const metadata = {
  title: "Warm up, then cool down — Manifold",
  description:
    "The step size needn't stay the same. Cooling it down lets noisy training settle, seven times lower in our valley. Warming it up saves deep networks from their dangerous first steps. When each of the two helps, and when cooling costs you something.",
};

const AMBER = "var(--c-data)";
const R = "/learn/optimisation";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const r = String.raw;
const W = facts.warm as unknown as Record<string, [number, number, number][]>;
const codePace = `def pace(step, steps, warm=0.1):
    """Share of the full step size: up in a straight line, then down along a cosine."""
    up = min(1.0, (step + 1) / (warm * steps))
    down = 0.5 * (1 + np.cos(np.pi * step / steps))
    return up * down

def train(cooling, step_size, runs=200, steps=400):
    """Mean final height in the valley, with slopes from small, noisy batches."""
    rng = np.random.default_rng(0)
    w = np.tile([-2.6, 1.0], (runs, 1))
    for step in range(steps):
        size = step_size * (pace(step, steps) if cooling else 1.0)
        noise = rng.normal(0, 3, w.shape)
        w = w - size * (w * np.array([1.0, 25.0]) + noise)
    return ((w[:, 0] ** 2 + 25 * w[:, 1] ** 2) / 2).mean()

print("pace at steps 0, 20, 40, 200, 399:",
      [round(float(pace(s, 400)), 3) for s in [0, 20, 40, 200, 399]])
print("step size   always the same   warm-up and cooling")
for size in [0.01, 0.02, 0.04, 0.06]:
    print(f"{size:9}   {train(False, size):15.3f}   {train(True, size):19.3f}")`;
const outPace = `pace at steps 0, 20, 40, 200, 399: [0.025, 0.522, 0.976, 0.5, 0.0]
step size   always the same   warm-up and cooling
     0.01             0.053                 0.105
     0.02             0.115                 0.021
     0.04             0.287                 0.022
     0.06             0.692                 0.024`;

export default function WarmUpPage() {
  return (
    <article>
      <LessonHeader
        chips={["Optimisation", "Practitioner"]}
        title={<>Warm up, then cool down</>}
        intro={<>At first you know nothing, so take small steps. Then hurry. And at the end, when you&rsquo;re close, take tiny ones, so that you can sit down exactly where it&rsquo;s lowest.</>}
      />

      <div className="lesson">
        <h2>Cooling: get there fast, then settle</h2>
        <p>
          With noisy slopes you can&rsquo;t have both. Large steps cross the country quickly and then <Link href={`${R}/one-example`} style={link}>wander</Link> around the goal for ever. Small steps settle, but they take ages to arrive. So don&rsquo;t choose. Start large and end small. A plan for the step size over time is called a <strong>schedule</strong>.
        </p>
        <p>The most popular one follows half a cosine wave, from the full step size down to 0:</p>
        <MathBlock>{r`\eta_t = \eta \cdot \tfrac12\Big(1 + \cos\frac{\pi t}{T}\Big)`}</MathBlock>
        <p>
          It stays high for a while, falls in the middle, and lands softly. You have to know in advance how many steps <M>T</M> you&rsquo;ll take. Others lower the step size by a factor of 10 whenever the loss stops falling. That&rsquo;s cruder and works as well.
        </p>

        <PredictPrompt
          accent={AMBER}
          prompt={<>With cooling, which <em>largest</em> step size should you use, compared with a constant one?</>}
          options={["A smaller one", "The same", "A larger one"]}
          nudge="Locked in. Find the best size for each of the two in the lab."
        />

        <LabFrame
          accent={AMBER}
          tryThis={<>Keep the step size constant and find the size that ends lowest. Then switch to cooling and do the same. How low does each of them get? What happens with cooling at the very smallest step size?</>}
          insight={<>Constant steps are at their best at 0.01, with 0.0586. With 0.02 and cooling you get down to 0.0187, a third of that. And cooling doesn&rsquo;t mind large steps: from 0.02 to 0.06 it always ends near 0.02, while a constant 0.06 ends at 0.82. Only at 0.005 is cooling worse, 0.47 against 0.10. There it slows down before it has even arrived.</>}
        >
          <PaceLab />
        </LabFrame>

        <h2>Warm-up: don&rsquo;t trust the first slopes</h2>
        <p>
          In the first steps, the weights are random and the slopes are large and point anywhere. Adam&rsquo;s means rest on a handful of batches. A full step now can throw a deep network somewhere it doesn&rsquo;t recover from. So begin close to 0 and raise the step size in a straight line, over the first few per cent of the training.
        </p>
        <p>I trained the network with eight narrow layers with Adam, ten starts each, and wrote down the mean and the <em>worst</em> of the ten:</p>
        <Facts
          head={["Step size", "Constant", "worst", "Slow start", "worst", "Slow start and cooling", "worst"]} nums={[0, 1, 2, 3, 4, 5, 6]}
          rows={[0, 1, 2].map((i) => [W.constant[i][0], ...["constant", "slow start", "slow start, then cooling"].flatMap((k) => [share(W[k][i][1], 1), share(W[k][i][2])])])}
        />
        <p>
          With a small step size, warm-up brings nothing. With 0.01 it lifts the mean by almost four points, and the worst run by eleven. That&rsquo;s its real purpose. <strong>It doesn&rsquo;t make good runs better, it saves the bad ones</strong>, and so you can afford larger steps.
        </p>
        <p>
          Now look at the last two columns. Cooling is a bit <em>worse</em> here in the first two rows. The training was short, only 600 steps, and cooling spent a good part of them with tiny steps, although the network wasn&rsquo;t nearly done. In the valley above it was the other way round. Cooling pays when you&rsquo;ve arrived and noise is what&rsquo;s left. It costs when you&rsquo;re still on the way.
        </p>

        <CodeBlock setup={OPTIM_SETUP} fromScratch={codePace} />
        <CodeOutput>{outPace}</CodeOutput>

        <Callout color={AMBER} title="A plan that's hard to get wrong">
          <p style={{ marginBottom: 0 }}>
            Warm up over the first 5% of the steps, then cool down along a cosine to nearly 0. It&rsquo;s the usual recipe for transformers. If the final loss is still falling quickly when the step size gets small, you haven&rsquo;t trained long enough. Then use more steps, not another schedule.
          </p>
        </Callout>

        <Backlinks items={[{ label: "Schedules in networks", href: "/learn/backpropagation/learning-rate-schedules" }, { label: "Adam's first steps", href: "/learn/optimisation/first-steps" }]} />
      </div>

      <PrevNext prev={{ href: "/learn/optimisation/one-weight-at-a-time", label: "One weight at a time" }} next={{ href: "/learn/optimisation/averaging", label: "The average of where you’ve been" }} />
    </article>
  );
}
