import Link from "next/link";
import { M, MathBlock } from "@/components/Math";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { PredictPrompt } from "@/components/PredictPrompt";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { OPTIM_SETUP } from "@/lib/runtimeSetup";
import facts from "@/data/optimFacts.json";
import { big, share } from "@/lib/say";
import { DescentLab } from "@/components/labs/DescentLab";

export const metadata = {
  title: "Only the direction counts — Manifold",
  description:
    "Sign descent moves every weight by the same amount and ignores how steep the slope is. That makes it immune to wild slopes and unable to stop. Lion adds a memory and needs half of Adam's, with an honest measurement.",
};

const AMBER = "var(--c-data)";
const R = "/learn/optimisation";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const r = String.raw;
const F = facts.fair.shallow as unknown as Record<string, { acc: number; loss: number }>;
const codeSign = `def walk(rule, w, steps, cooling):
    """rule turns the slope into a direction. Cooling lowers the step size to zero."""
    w = w.copy()
    for step in range(steps):
        size = 0.07
        if cooling:
            size = size * (1 - step / steps)
        w = w - size * rule(valley_slope(w))
    return valley(w)

start = np.array([-2.6, 1.0])
only_the_sign = np.sign
print("sign, constant step:", round(walk(only_the_sign, start, 200, False), 5))
print("sign, cooling:      ", round(walk(only_the_sign, start, 200, True), 5))

# What the sign throws away, and what it doesn't care about:
slope = np.array([0.003, -800.0])
print("slope", slope, "-> direction", np.sign(slope))`;
const outSign = `sign, constant step: 0.0068
sign, cooling:       0.0
slope [ 3.e-03 -8.e+02] -> direction [ 1. -1.]`;

export default function SignPage() {
  return (
    <article>
      <LessonHeader
        chips={["Optimisation", "Practitioner"]}
        title={<>Only the direction counts</>}
        intro={<>Throw away how steep it is. Keep only whether it goes up or down. Every weight moves by the same tiny amount, left or right. It sounds far too crude to work.</>}
      />

      <div className="lesson">
        <h2>One bit for each weight</h2>
        <p>
          <strong>Sign descent</strong> asks each weight a single question: should you go up or down? The answer is +1 or &minus;1, and the step always has the same size:
        </p>
        <MathBlock>{r`w \leftarrow w - \eta\;\text{sign}(g)`}</MathBlock>
        <p>
          That&rsquo;s less strange than it looks. Adam divides a slope by its own usual size. If the slope of a weight stays about the same, slope over size is just the sign. So Adam already goes most of the way to this idea.
        </p>
        <p>
          It has two good sides. A slope that&rsquo;s a million times too large does no more harm than an ordinary one. And if a thousand computers work on one model together, each of them needs to send only one bit for each weight.
        </p>

        <PredictPrompt
          accent={AMBER}
          prompt={<>Every weight moves by exactly 0.03 in each step. The lowest point lies at 0, and a weight stands at 0.01. What happens?</>}
          options={["It stops at 0", "It jumps to −0.02, then back to 0.01, and so on", "It slowly creeps closer"]}
          nudge="Locked in. Look at the very end of the path in the lab."
        />

        <LabFrame
          accent={AMBER}
          tryThis={<>In the valley, compare the three at step size 0.03. Which one takes the walls least seriously? Watch the direction of the first steps of &ldquo;sign only&rdquo;. Then look at its final height, and make the step size smaller. What do you win, and what do you lose?</>}
          insight={<>Sign descent walks at exactly 45 degrees, because both weights move by the same amount. It isn&rsquo;t impressed by the steep walls. But it can&rsquo;t get closer to the goal than about one step. In the valley it never gets below 0.001 within 300 steps, at any step size: large steps can&rsquo;t settle, and small ones don&rsquo;t get there in time.</>}
        >
          <DescentLab lands={["valley", "bowl"]} opts={["sgd", "sign", "adam"]} rate={0.03} steps={300} rates={[0.003, 0.3]} />
        </LabFrame>

        <CodeBlock setup={OPTIM_SETUP} fromScratch={codeSign} />
        <CodeOutput>{outSign}</CodeOutput>
        <p>With a constant step it hovers around the goal. If the step size shrinks to zero, it comes to rest. For this family, cooling down isn&rsquo;t a refinement, it&rsquo;s a must.</p>

        <h2>Lion: the sign with a memory</h2>
        <p>
          The slope of a single small batch often has the wrong sign. So average first, and take the sign afterwards. <strong>Lion</strong> does that. It keeps one fading mean of the slopes, mixes in the current one, and moves by the sign:
        </p>
        <MathBlock>{r`w \leftarrow w - \eta\;\text{sign}\big(0.9\,m + 0.1\,g\big), \qquad m \leftarrow 0.99\,m + 0.01\,g`}</MathBlock>
        <p>
          Its story is unusual. Researchers at Google let a program search through thousands of possible optimisers, and this one came out. It needs only <em>one</em> extra number for each weight, where Adam needs two. For a very large model that&rsquo;s a good reason.
        </p>
        <p>
          On our digits, with the best step size for each, Lion read {share(F.lion.acc, 1)} of the new ones correctly, and Adam {share(F.adam.acc, 1)}. Its training loss was twice as high, {F.lion.loss.toFixed(3)} against {F.adam.loss.toFixed(3)}. It was made for huge models and large batches, and a small network isn&rsquo;t where it shines.
        </p>

        <Callout color={AMBER} title="If you try it">
          <p style={{ marginBottom: 0 }}>
            Take a step size that&rsquo;s 3 to 10 times smaller than for Adam. With Adam, a step gets shorter when the slopes contradict each other. With the sign, every weight always moves by the full step.
          </p>
        </Callout>
      </div>

      <PrevNext prev={{ href: "/learn/optimisation/ada-names", label: "AdaGrad, Adam, AdaBoost" }} next={{ href: "/learn/optimisation/large-batches", label: "Very large batches" }} />
    </article>
  );
}
