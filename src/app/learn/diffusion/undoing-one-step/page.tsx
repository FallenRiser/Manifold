import Link from "next/link";
import { M, MathBlock } from "@/components/Math";
import { LessonHeader, Callout, Proof, PrevNext } from "@/components/lesson";
import { PredictPrompt } from "@/components/PredictPrompt";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { Quiz } from "@/components/Quiz";
import { Backlinks } from "@/components/Backlinks";
import { Facts } from "@/components/textDraw";

export const metadata = {
  title: "Learning to undo one step — Manifold",
  description:
    "The reverse step: why the way back is a bell curve if the steps are small, its middle and its spread if you know the clean picture, and why guessing the clean picture is therefore all that's needed.",
};

const VIOLET = "var(--c-dimred)";
const R = "/learn/diffusion";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const codeBack = `import numpy as np

rng = np.random.default_rng(0)
# One pixel that is -1 (70%) or +1 (30%). Ruin it, look at all cases that ended near 0.5, and ask: where were they before?
def look(beta, before=0.90):
    x0 = np.where(rng.random(4_000_000) < 0.7, -1.0, 1.0)
    x1 = np.sqrt(before) * x0 + np.sqrt(1 - before) * rng.normal(size=x0.size)       # only slightly ruined so far
    x2 = np.sqrt(1 - beta) * x1 + np.sqrt(beta) * rng.normal(size=x0.size)           # one more step
    was = x1[np.abs(x2 - 0.5) < 0.02]
    z = (was - was.mean()) / was.std()
    return was.mean(), was.std(), (z ** 3).mean(), (z ** 4).mean()

print("size of the step   it was at     lopsided?  humps? (a bell curve: 0 and 3)")
for beta in [0.02, 0.2, 0.9]:
    m, s, skew, four = look(beta)
    print(f"beta = {beta:4}        {m:5.2f} +- {s:.2f}   {skew:6.2f}    {four:.2f}")`;
const outBack = `size of the step   it was at     lopsided?  humps? (a bell curve: 0 and 3)
beta = 0.02         0.58 +- 0.13     0.01    3.00
beta =  0.2         0.71 +- 0.48    -1.56    5.57
beta =  0.9        -0.21 +- 0.96     0.43    1.61`;

export default function UndoingOneStepPage() {
  return (
    <article>
      <LessonHeader
        chips={["Diffusion & flows", "Core idea"]}
        title={<>Learning to undo one step</>}
        intro={<>You see a noisy picture. What did it look like one step earlier? There are many answers, but if the step was small, they all lie close together. In a bell curve, in fact.</>}
      />

      <div className="lesson">
        <h2>Where were you a moment ago?</h2>
        <p>
          The ruin goes from <M>{"x_{t-1}"}</M> to <M>{"x_t"}</M>. For the way back, you need the reverse: you see <M>{"x_t"}</M> and ask where it came from. That&rsquo;s a question for Bayes, and in general it has a terribly complicated answer. It depends on what pictures there are in the world at all.
        </p>
        <p>But there&rsquo;s a fact that saves the whole thing:</p>
        <Callout color={VIOLET} title="Small steps have simple ways back">
          <p style={{ marginBottom: 0 }}>If the step was small enough, then the place you came from has <strong>a bell curve</strong> as its distribution, however complicated the world of pictures is. So the network needs to learn only its middle.</p>
        </Callout>

        <PredictPrompt
          accent={VIOLET}
          prompt={<>A pixel is either &minus;1 or +1. You make <em>one large</em> step of ruin and see a 0.5 afterwards. What does the distribution of the place before it look like?</>}
          options={["A bell curve", "Two humps, because it could have come from −1 or from +1", "Every place is equally likely"]}
          nudge="Locked in. The last row of the output."
        />

        <CodeBlock setup={""} fromScratch={codeBack} />
        <CodeOutput>{outBack}</CodeOutput>
        <p>
          With a small step, the last two numbers are 0 and 3, exactly like a bell curve. With a medium one, the distribution is lopsided. With a large one, the last number falls to 1.6, and that&rsquo;s what two humps look like: it came from &minus;1 or from +1, and the middle between them would be the one answer that&rsquo;s surely wrong. That&rsquo;s why it takes many small steps, and not five large ones.
        </p>

        <h2>If you knew the clean picture</h2>
        <p>Suppose somebody told you <M>{"x_0"}</M>. Then the way back could be worked out exactly. It&rsquo;s a bell curve whose middle lies between the clean picture and what you see now:</p>
        <MathBlock>{String.raw`\tilde\mu_t = \underbrace{\frac{\sqrt{\bar\alpha_{t-1}}\,\beta_t}{1-\bar\alpha_t}}_{\text{a little}}\;x_0 + \underbrace{\frac{\sqrt{\alpha_t}\,(1-\bar\alpha_{t-1})}{1-\bar\alpha_t}}_{\text{a lot}}\;x_t \qquad \tilde\beta_t = \frac{1-\bar\alpha_{t-1}}{1-\bar\alpha_t}\,\beta_t`}</MathBlock>
        <p>
          Read it like this: stay nearly where you are, and move <strong>a little</strong> in the direction of the clean picture. The spread &beta;&#771; is about as large as the noise that was added in this step.
        </p>

        <Proof color={VIOLET} title="where the middle comes from">
          <p>Two bell curves meet. From the front: <M>{String.raw`x_{t-1}`}</M> lies around <M>{String.raw`\sqrt{\bar\alpha_{t-1}}\,x_0`}</M> with variance <M>{String.raw`1-\bar\alpha_{t-1}`}</M>. From behind: because <M>{String.raw`x_t = \sqrt{\alpha_t}\,x_{t-1} + \text{noise}`}</M>, it lies around <M>{String.raw`x_t/\sqrt{\alpha_t}`}</M> with variance <M>{String.raw`\beta_t/\alpha_t`}</M>.</p>
          <p>Multiplying two bell curves gives a bell curve again. Its precision (1 over the variance) is the sum of the two precisions:</p>
          <MathBlock>{String.raw`\frac{1}{\tilde\beta_t} = \frac{1}{1-\bar\alpha_{t-1}} + \frac{\alpha_t}{\beta_t} = \frac{1-\bar\alpha_t}{\beta_t(1-\bar\alpha_{t-1})}`}</MathBlock>
          <p>And its middle is the mean of the two middles, weighted with their precisions. Multiply it out, and the formula above is there.</p>
        </Proof>

        <h2>But you don&rsquo;t know it</h2>
        <p>
          So let the network <strong>guess</strong> it. It gets <M>{"x_t"}</M> and t and says what the clean picture probably looks like. At the start of the way back, that&rsquo;s a poor, blurred guess. That doesn&rsquo;t matter. You go only one <em>small</em> step in its direction, then look again and guess anew, now with slightly less noise. So every mistake gets a chance of being corrected later.
        </p>
        <p>And because picture and noise together make up what you see, guessing the picture and guessing the noise are the same thing. That&rsquo;s the <Link href={`${R}/guess-the-noise`} style={link}>next page</Link>.</p>

        <Quiz
          accent={VIOLET}
          quick
          questions={[{
            q: <>At the beginning of the way back, with t near T, the network&rsquo;s guess of the clean picture is a grey smear. Why isn&rsquo;t that bad?</>,
            options: ["Because grey is a good start", "Because only a tiny step is taken in this direction, and the guess gets renewed at each step", "Because it learns on the way"],
            answer: 1,
            explain: <>The smear is the mean of all pictures that still come into question. A small step towards the mean is right. As soon as something has been decided, the guess gets sharper.</>,
          }]}
        />

        <Backlinks items={[{ label: "Bayes' rule", href: "/learn/math-foundations/bayes" }, { label: "Two bell curves meet", href: "/learn/math-foundations/gaussian" }]} />
      </div>

      <PrevNext prev={{ href: "/learn/diffusion/how-fast", label: "How fast to ruin it" }} next={{ href: "/learn/diffusion/guess-the-noise", label: "The loss: guess the noise" }} />
    </article>
  );
}
