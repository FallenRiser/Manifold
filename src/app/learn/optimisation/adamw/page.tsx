import Link from "next/link";
import { M, MathBlock } from "@/components/Math";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { PredictPrompt } from "@/components/PredictPrompt";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { Backlinks } from "@/components/Backlinks";
import { OPTIM_SETUP } from "@/lib/runtimeSetup";
import { DecayLab } from "@/components/labs/DecayLab";

export const metadata = {
  title: "Weight decay, done right — Manifold",
  description:
    "With plain descent, an L2 penalty and shrinking the weights are the same thing. With Adam they aren't: the penalty is divided by the size of each weight's slopes. AdamW takes it out of the fraction, and that one line is why it's the default today.",
};

const AMBER = "var(--c-data)";
const R = "/learn/optimisation";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const r = String.raw;
const codeDecay = `def train(how, noise, decay, steps=2000, step_size=0.001):
    """One weight that the data doesn't care about: its slopes are pure noise."""
    rng = np.random.default_rng(0)
    w, m, s = 1.0, 0.0, 0.0
    for t in range(1, steps + 1):
        g = noise * rng.normal()
        if how == "L2":
            g = g + decay * w                    # the pull goes through Adam
        m = 0.9 * m + 0.1 * g
        s = 0.999 * s + 0.001 * g ** 2
        step = (m / (1 - 0.9 ** t)) / (np.sqrt(s / (1 - 0.999 ** t)) + 1e-8)
        if how == "AdamW":
            w = w - step_size * decay * w        # the pull goes straight to the weight
        w = w - step_size * step
    return w

print("weight after training, start 1.0")
print("                    loud slopes   quiet slopes")
for how, decay in [("L2", 0.01), ("AdamW", 1.0)]:
    loud, quiet = train(how, 3.0, decay), train(how, 0.03, decay)
    print(f"{how:6} decay {decay:4}   {loud:11.2f}   {quiet:12.2f}")`;
const outDecay = `weight after training, start 1.0
                    loud slopes   quiet slopes
L2     decay 0.01          1.05           0.56
AdamW  decay  1.0          0.17           0.17`;

export default function AdamWPage() {
  return (
    <article>
      <LessonHeader
        chips={["Optimisation", "Practitioner"]}
        title={<>Weight decay, done right</>}
        intro={<>You add a penalty so that all weights are gently pulled towards zero. With plain descent, that works. With Adam, some weights hardly feel the pull at all, and for years nobody noticed.</>}
      />

      <div className="lesson">
        <h2>Two ways to say the same thing</h2>
        <p>To keep weights small, you can add a <strong>penalty</strong> to the loss, <M>{r`\tfrac{\lambda}{2}w^2`}</M>. Its slope is <M>{r`\lambda w`}</M>, so it goes into the gradient:</p>
        <MathBlock>{r`w \leftarrow w - \eta\,(g + \lambda w)`}</MathBlock>
        <p>Or you <strong>shrink</strong> the weight directly in every step, and leave the gradient alone:</p>
        <MathBlock>{r`w \leftarrow w - \eta\,g - \eta\lambda\,w`}</MathBlock>
        <p>Multiply out the first line, and you get the second. For plain descent, the two are one and the same. That&rsquo;s why people used both names, L2 penalty and weight decay, for the same thing.</p>

        <h2>With Adam they come apart</h2>
        <p>Now put the penalty into Adam&rsquo;s gradient. Everything in there is divided by the usual size of the slopes, and that includes the pull:</p>
        <MathBlock>{r`\text{pull} \approx \eta\,\frac{\lambda w}{\sqrt{\hat s}}`}</MathBlock>
        <p>
          A weight with large, noisy slopes has a large <M>{r`\hat s`}</M>. So its pull is divided by a large number and nearly vanishes. A weight with small slopes gets the full pull, or more. You asked for the same decay for all, and each weight got something different.
        </p>

        <PredictPrompt
          accent={AMBER}
          prompt={<>Two weights that the data doesn&rsquo;t care about. One has loud, noisy slopes, the other one quiet slopes. Both start at 1 and get the same penalty through Adam. Which one shrinks more?</>}
          options={["The loud one", "The quiet one", "Both alike"]}
          nudge="Locked in. The lab opens with this case."
        />

        <LabFrame
          accent={AMBER}
          tryThis={<>Start with the pull added to the slope, and raise its strength step by step. Can you find a strength that shrinks both weights alike? Then switch to AdamW and do the same.</>}
          insight={<>Added to the slope with strength 0.01, the quiet weight falls to 0.54, and the loud one stays at 0.99. Even with 0.1, when the quiet one is nearly gone at 0.05, the loud one is still at 0.94. With AdamW and strength 1, both end at 0.15. Notice that the numbers for the strength can&rsquo;t be compared: a decay for L2 isn&rsquo;t a decay for AdamW.</>}
        >
          <DecayLab />
        </LabFrame>

        <h2>AdamW: take the pull out of the fraction</h2>
        <MathBlock>{r`w \leftarrow w - \eta\,\frac{\hat m}{\sqrt{\hat s} + \varepsilon} - \eta\lambda\,w`}</MathBlock>
        <p>
          That&rsquo;s all. The gradient goes through Adam, and the decay goes straight to the weight. Ilya Loshchilov and Frank Hutter described it in 2017, and it became the standard for training transformers. The <strong>W</strong> stands for weight decay.
        </p>

        <CodeBlock setup={OPTIM_SETUP} fromScratch={codeDecay} />
        <CodeOutput>{outDecay}</CodeOutput>
        <p>The two versions differ only in <em>where</em> one line stands. A single run wobbles a bit, but the picture is clear.</p>

        <h2>In practice</h2>
        <ul>
          <li>Use <code>AdamW</code> and not <code>Adam</code> with <code>weight_decay</code>. In PyTorch, the second one is the version with the penalty inside the slope.</li>
          <li>Values between 0.01 and 0.1 are common. Leave the biases and the weights of normalisation layers out of it. Shrinking them has no purpose.</li>
          <li>The step size is in front of the decay. If you lower the step size during training, the decay gets weaker along with it.</li>
        </ul>

        <Callout color={AMBER} title="The lesson behind it">
          <p style={{ marginBottom: 0 }}>
            An optimiser isn&rsquo;t a neutral tool. As soon as it scales the gradient, everything you&rsquo;ve hidden in the gradient gets scaled as well. So whatever has nothing to do with the data, such as a wish for small weights, keep out of the gradient. You&rsquo;ll need this rule when you <Link href={`${R}/start-from-the-fault`} style={link}>design your own</Link>.
          </p>
        </Callout>

        <Backlinks items={[{ label: "Weight decay is not L2, in a network", href: "/learn/nn-regularisation/weight-decay-vs-l2" }, { label: "Ridge regression", href: "/learn/regularized-regression/ridge-regression" }]} />
      </div>

      <PrevNext prev={{ href: "/learn/optimisation/adaptive-by-hand", label: "AdaGrad, RMSProp and Adam by hand" }} next={{ href: "/learn/optimisation/where-adam-fails", label: "Where Adam goes wrong" }} />
    </article>
  );
}
