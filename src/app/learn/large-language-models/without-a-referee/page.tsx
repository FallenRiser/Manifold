import Link from "next/link";
import { M, MathBlock } from "@/components/Math";
import { LessonHeader, Callout, Proof, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { PredictPrompt } from "@/components/PredictPrompt";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { Quiz } from "@/components/Quiz";
import { Backlinks } from "@/components/Backlinks";
import { Facts } from "@/components/textDraw";
import { PreferPushLab } from "@/components/labs/PreferPushLab";

export const metadata = {
  title: "Preferences without a referee (DPO) — Manifold",
  description:
    "Direct preference optimisation: how a page of algebra turns learning from preferences into an ordinary loss on pairs, what beta does, why it stops by itself, and how it compares with a learned score.",
};

const BLUE = "var(--c-regression)";
const R = "/learn/large-language-models";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const codeDpo = `import numpy as np

old = np.log([0.20, 0.30, 0.40, 0.10])                    # four answers and the old model's odds
pairs = [(0, 2), (1, 2), (0, 1), (2, 3), (0, 3)] * 8      # (better, worse), as people clicked
pairs += [(2, 0), (2, 1), (1, 0), (3, 2)] * 2             # and sometimes they click the other way
beta = 1.0

z = old.copy()                                            # the new model starts as the old one
for step in range(400):
    push = np.zeros(4)
    for better, worse in pairs:
        moved = (z[better] - old[better]) - (z[worse] - old[worse])       # how far the pair has moved apart
        force = beta / (1 + np.exp(beta * moved))                         # large at first, then less and less
        push[better] += force; push[worse] -= force
    z += 0.5 * push / len(pairs)

p = np.exp(z - z.max()); p /= p.sum()
for name, a, b in zip(["short and right", "long and right", "polite nonsense", "rude"], np.exp(old), p):
    print(f"{name:16} {a:5.0%} -> {b:5.0%}")`;
const outDpo = `short and right    20% ->   55%
long and right     30% ->   30%
polite nonsense    40% ->   14%
rude               10% ->    1%`;

export default function WithoutARefereePage() {
  return (
    <article>
      <LessonHeader
        chips={["Large language models", "Practitioner"]}
        title={<>Preferences without a referee (DPO)</>}
        intro={<>A second network that judges, a third for comparison, and reinforcement learning on top. In 2023, somebody did the sum and found: you don&rsquo;t need any of it.</>}
      />

      <div className="lesson">
        <h2>The long way round</h2>
        <p>
          On the <Link href={`${R}/preferences`} style={link}>last page</Link>, there were two steps: learn a score from pairs, then train the model with reinforcement learning so that it scores well, on a leash. The second step is touchy. It needs several networks in memory at once, and the training easily goes off the rails.
        </p>

        <h2>The shortcut</h2>
        <p>
          The leash has a pleasant consequence. For a <em>given</em> score, you can write down the best model directly. It takes the old odds and multiplies them by something that grows with the score:
        </p>
        <MathBlock>{String.raw`\pi^*(y) \;\propto\; \pi_{\text{old}}(y)\cdot e^{\,r(y)/\beta}`}</MathBlock>
        <p>Turn that round and solve for the score. Then the score is nothing but a comparison of the two models:</p>
        <MathBlock>{String.raw`r(y) = \beta\,\log\frac{\pi(y)}{\pi_{\text{old}}(y)} + \text{constant}`}</MathBlock>
        <p>
          So every model <em>is</em> a score already. Put that into the loss for pairs from the last page, and the constant drops out because only differences count. What&rsquo;s left is a loss that you can train with directly:
        </p>
        <MathBlock>{String.raw`L = -\log\sigma\!\left(\beta\log\frac{\pi(y_w)}{\pi_{\text{old}}(y_w)} - \beta\log\frac{\pi(y_l)}{\pi_{\text{old}}(y_l)}\right)`}</MathBlock>
        <p>
          w is the winner of the pair, l the loser. In words: <strong>compared with the old model, the winner should gain more than the loser</strong>. That&rsquo;s <strong>DPO</strong>, <em>direct preference optimisation</em>.
        </p>

        <Proof color={BLUE} title="why the best model has this form">
          <p>The claim: among all odds <M>{String.raw`\pi`}</M>, the expected score minus <M>{String.raw`\beta`}</M> times the KL divergence is largest for <M>{String.raw`\pi^* \propto \pi_{\text{old}}\,e^{r/\beta}`}</M>.</p>
          <p>Write the goal as a sum over all answers y:</p>
          <MathBlock>{String.raw`J(\pi) = \sum_y \pi(y)\,r(y) - \beta\sum_y \pi(y)\log\frac{\pi(y)}{\pi_{\text{old}}(y)}`}</MathBlock>
          <p>The chances must add up to 1. So use a <Link href="/learn/math-foundations/lagrange-multipliers" style={link}>Lagrange multiplier</Link> and set the slope with respect to each <M>{String.raw`\pi(y)`}</M> to 0:</p>
          <MathBlock>{String.raw`r(y) - \beta\log\frac{\pi(y)}{\pi_{\text{old}}(y)} - \beta - \lambda = 0`}</MathBlock>
          <p>Solve for <M>{String.raw`\pi(y)`}</M>. Everything that doesn&rsquo;t depend on y goes into a constant:</p>
          <MathBlock>{String.raw`\pi(y) = \pi_{\text{old}}(y)\,e^{r(y)/\beta}\cdot e^{-1-\lambda/\beta}`}</MathBlock>
          <p>The last factor only makes the sum 1. Since the goal bends downwards everywhere (the KL divergence bends upwards), this one point is the maximum.</p>
        </Proof>

        <PredictPrompt
          accent={BLUE}
          prompt={<>You train for a very long time on the same pairs. People preferred A over B in 9 of 10 cases. What happens to B?</>}
          options={["It goes to 0", "It loses, but stops at some point", "It comes back at the end"]}
          nudge="Locked in. Move the steps in the lab to the right end."
        />

        <LabFrame
          accent={BLUE}
          tryThis={<>Turn up the steps and watch who gains and who loses. When does it come to rest? Then change β. What does a small one do, and what a large one?</>}
          insight={<>After about 40 steps, it&rsquo;s over. &ldquo;Short and right&rdquo; has risen from 20% to 47%, polite nonsense has fallen from 40% to 11%. As people weren&rsquo;t of one mind, there&rsquo;s a balance, and nobody goes to 0. A small β lets the model run: the favourite gets over 80%. With a large one, it hardly dares to move.</>}
        >
          <PreferPushLab />
        </LabFrame>

        <CodeBlock setup={""} fromScratch={codeDpo} />
        <CodeOutput>{outDpo}</CodeOutput>
        <p>
          The line with <code>force</code> is the heart of it. As long as the pair has hardly moved apart, it pushes with nearly half strength. The further it gets, the weaker the push. That&rsquo;s the same curve as in logistic regression.
        </p>

        <h2>Which one should you take?</h2>
        <Facts
          head={["", "With a score (RLHF)", "Directly (DPO)"]}
          rows={[
            ["networks in memory", "up to four", "two, and the old one only needs to be read once"],
            ["sees new answers during training", "yes, its own, all the time", "no, only the collected pairs"],
            ["difficulty", "high", "like ordinary fine-tuning"],
            ["good for", "large labs, tasks with a score that can be checked", "everybody else"],
            ["danger", "chases the score", "learns from pairs that it would never write itself"],
          ]}
        />
        <p>
          The second row is the real difference. With a score, the model can try things out and gets feedback on <em>its own</em> answers. With DPO, it has to make do with the pairs it&rsquo;s given. So collect them from the model you want to train.
        </p>

        <Quiz
          accent={BLUE}
          quick
          questions={[{
            q: <>In the DPO loss, both the winner and the loser have become twice as likely as in the old model. How large is the push on this pair?</>,
            options: ["Zero, both have gained", "The same as at the very start", "Twice as large"],
            answer: 1,
            explain: <>Only the <em>difference</em> of the gains counts. Both have gained log 2, so the difference is 0, as at the start. The pair hasn&rsquo;t moved apart at all.</>,
          }]}
        />

        <Backlinks items={[{ label: "KL divergence", href: "/learn/math-foundations/kl-divergence" }, { label: "Learning from preferences", href: `${R}/preferences` }]} />
      </div>

      <PrevNext prev={{ href: "/learn/large-language-models/preferences", label: "Learning from preferences" }} next={{ href: "/learn/large-language-models/examples-in-the-prompt", label: "Examples in the prompt" }} />
    </article>
  );
}
