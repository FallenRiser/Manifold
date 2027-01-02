import Link from "next/link";
import { M, MathBlock } from "@/components/Math";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { PredictPrompt } from "@/components/PredictPrompt";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { DecisionPoint } from "@/components/DecisionPoint";
import { OPTIM_SETUP } from "@/lib/runtimeSetup";
import facts from "@/data/optimFacts.json";
import { big, share } from "@/lib/say";
import { Facts } from "@/components/textDraw";

export const metadata = {
  title: "Batch size and step size move together — Manifold",
  description:
    "A larger batch means fewer steps, so each step must be longer. The rule of thumb says: batch times four, step size times four. We tested it on digits, and it works up to a point and then breaks.",
};

const AMBER = "var(--c-data)";
const R = "/learn/optimisation";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const r = String.raw;
const B = facts.batch as unknown as Record<string, [number, Record<string, [number, number, number]>]>;
const codeWander = `def wander(batch, step_size, runs=400, steps=600):
    """How far from the goal does the ball end up in a round bowl, on average?"""
    rng = np.random.default_rng(0)
    w = np.zeros((runs, 2))
    for _ in range(steps):
        noise = rng.normal(0, 3 / np.sqrt(batch), w.shape)
        w = w - step_size * (w + noise)
    return np.sqrt((w ** 2).sum(axis=1).mean())

print("batch   step size   step size / batch   distance from the goal")
for batch, step_size in [(1, 0.01), (4, 0.01), (4, 0.04), (16, 0.04), (16, 0.16)]:
    ratio = step_size / batch
    print(f"{batch:5}   {step_size:9}   {ratio:17}   {wander(batch, step_size):22.3f}")`;
const outWander = `batch   step size   step size / batch   distance from the goal
    1        0.01                0.01                    0.296
    4        0.01              0.0025                    0.148
    4        0.04                0.01                    0.306
   16        0.04              0.0025                    0.153
   16        0.16                0.01                    0.314`;

export default function BatchStepPage() {
  return (
    <article>
      <LessonHeader
        chips={["Optimisation", "Practitioner"]}
        title={<>Batch size and step size move together</>}
        intro={<>You get a bigger graphics card and make the batch four times as large. Everything else stays as it was. The results get worse, and you&rsquo;ve paid more for them. What went wrong?</>}
      />

      <div className="lesson">
        <h2>Fewer steps, so longer steps</h2>
        <p>
          You compare trainings by epochs, walks through the data. With a batch four times as large, an epoch has only a quarter of the steps. If the steps stay as long as before, you get only a quarter as far.
        </p>
        <p>
          On the other hand, the slope is better now, so you may trust it more. That leads to the <strong>linear rule</strong>: <em>multiply the batch by k, and multiply the step size by k as well.</em> Then one large step does about what k small ones did together.
        </p>

        <PredictPrompt
          accent={AMBER}
          prompt={<>The rule works from 16 to 64 examples. Will it still work from 16 to 256, that is, with a step size 16 times as large?</>}
          options={["Yes, the rule is exact", "No, at some point the steps are too long", "Even better, because the slopes are nearly exact"]}
          nudge="Locked in. Here&rsquo;s the measurement."
        />

        <h2>Tested on digits</h2>
        <p>Plain descent, ten epochs each, starting from a good setting: batch 16 with step size 0.1. That reads {share(B["16"][1]["same step"][2], 1)} of the new digits.</p>
        <Facts
          head={["Batch", "Steps", "Same step size", "Step size × k", "Step size × √k"]} nums={[0, 1, 2, 3, 4]}
          rows={["16", "64", "256"].map((k) => [k, B[k][0], share(B[k][1]["same step"][2], 1), share(B[k][1]["step grows along"][2], 1), share(B[k][1]["step grows with the root"][2], 1)])}
        />
        <p>
          Read the third column first: with the same step size, larger batches are clearly worse. That&rsquo;s the trap from the introduction. At 64, both rules repair most of it. At 256, the linear rule breaks: the step size is 1.6, and that&rsquo;s <Link href={`${R}/step-size`} style={link}>over the edge</Link> for some directions. The careful rule with the root still works.
        </p>
        <p>None of the larger batches reached the result of the small one within the same ten epochs. They were only <em>quicker</em> on a machine that can work on many examples at once.</p>

        <h2>What stays the same: the ratio</h2>
        <p>
          Close to the goal, the ball wanders. How far? The noise of a slope shrinks with <M>{r`1/\sqrt{\text{batch}}`}</M>, and the wandering grows with <M>{r`\sqrt{\text{step size}}`}</M>. Together, the distance depends on the ratio
        </p>
        <MathBlock>{r`\sqrt{\frac{\text{step size}}{\text{batch}}}.`}</MathBlock>
        <p>So as long as step size over batch stays the same, the ball wanders equally far. Four times the batch or a quarter of the step size: for the last phase of the training, that&rsquo;s the same thing.</p>

        <CodeBlock setup={OPTIM_SETUP} fromScratch={codeWander} />
        <CodeOutput>{outWander}</CodeOutput>
        <p>
          Rows 1, 3 and 5 have the same ratio of 0.01 and nearly the same distance. It gets a bit larger towards the end, because with step size 0.16 the rule isn&rsquo;t exact any more.
        </p>

        <DecisionPoint
          accent={AMBER}
          question={<>Your training runs well with AdamW, batches of 32 and step size 0.0003. Now it moves to a machine that can take batches of 128. What do you do with the step size?</>}
          options={[
            { label: "Leave it at 0.0003", verdict: "miss", response: <>Then you have a quarter of the steps, each as long as before. After the same number of epochs you&rsquo;ll be behind, and somebody will say that large batches are bad.</> },
            { label: "Try 0.0006, that's times √4, with a warm-up", verdict: "best", response: <>For Adam and its relatives, the root is the usual rule, because Adam already divides by the size of the slopes. Add a warm-up, and compare with one neighbouring value to be sure.</> },
            { label: "0.0012, that's times 4", verdict: "close", response: <>That&rsquo;s the linear rule, and it was found with plain descent and momentum. For Adam it&rsquo;s often too much. It may work, but it&rsquo;s the riskier first try.</> },
          ]}
        />

        <Callout color={AMBER} title="Two rules in one line">
          <p style={{ marginBottom: 0 }}>
            SGD with momentum: multiply the step size by k. Adam and AdamW: multiply it by <M>{r`\sqrt k`}</M>. Both are starting points and not laws, and both fail when k gets large.
          </p>
        </Callout>
      </div>

      <PrevNext prev={{ href: "/learn/optimisation/flat-valleys", label: "Flat valleys" }} next={{ href: "/learn/optimisation/a-fair-race", label: "A fair race" }} />
    </article>
  );
}
