import Link from "next/link";
import { M, MathBlock } from "@/components/Math";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { PredictPrompt } from "@/components/PredictPrompt";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { Quiz } from "@/components/Quiz";
import { Backlinks } from "@/components/Backlinks";
import { Facts } from "@/components/textDraw";
import { CirclingLab } from "@/components/labs/CirclingLab";

export const metadata = {
  title: "Keeping the detective gentle — Manifold",
  description:
    "Why the two players circle instead of settling, shown on the smallest GAN there is, and how a limit on the detective's steepness calms the game: clipping weights, a penalty on the gradient, spectral normalisation. What each costs.",
};

const VIOLET = "var(--c-dimred)";
const R = "/learn/gans";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const codePenalty = `import numpy as np

# The smallest GAN: the truth is 0, the forger says t, the detective is a line with slope p
def play(penalty, step=0.2, n=400):
    t, p = 1.2, 0.0
    for i in range(n):
        s = 1 / (1 + np.exp(t * p))
        t, p = t - step * p * s, p + step * (t * s - penalty * p)
    return np.hypot(t, p)

for penalty in [0, 0.1, 0.3, 1.0]:
    print(f"penalty {penalty:3}: distance from the goal after 400 steps {play(penalty):.3f}   (at the start 1.200)")

# How steep can a layer be? Its largest singular value tells you, and a few rounds of multiplying find it
rng = np.random.default_rng(0)
W = rng.normal(size=(30, 20)); u = rng.normal(size=30)
for _ in range(100):
    v = W.T @ u; v /= np.linalg.norm(v); u = W @ v; u /= np.linalg.norm(u)
print("steepest direction of W:", (u @ W @ v).round(3), " exactly:", np.linalg.svd(W)[1][0].round(3))`;
const outPenalty = `penalty   0: distance from the goal after 400 steps 3.169   (at the start 1.200)
penalty 0.1: distance from the goal after 400 steps 0.153   (at the start 1.200)
penalty 0.3: distance from the goal after 400 steps 0.000   (at the start 1.200)
penalty 1.0: distance from the goal after 400 steps 0.000   (at the start 1.200)
steepest direction of W: 9.287  exactly: 9.287`;

export default function AGentleDetectivePage() {
  return (
    <article>
      <LessonHeader
        chips={["GANs", "Practitioner"]}
        title={<>Keeping the detective gentle</>}
        intro={<>Two magnets that circle each other and never touch. Put them into honey, and they find each other. The detective needs a little honey.</>}
      />

      <div className="lesson">
        <h2>Two who chase each other</h2>
        <p>
          The smallest GAN in the world. All real &ldquo;pictures&rdquo; are the number 0. The forger always says the same number &theta;. The detective is a straight line with the slope &psi;. If the forger stands on the right, the detective tilts its line to the left. That pushes the forger to the left. It crosses 0, and now the detective has to tilt the other way. By the time it has, the forger is far over on the left.
        </p>
        <p>In an ordinary training, everybody rolls into the same valley. Here, two players push each other round a point that neither of them reaches.</p>

        <PredictPrompt
          accent={VIOLET}
          prompt={<>Both take small steps at the same time, 400 of them. Where do they end up?</>}
          options={["At the goal, it only takes a while", "They circle the goal, and the circles get wider", "They fly off at once"]}
          nudge="Locked in. First without the honey in the lab."
        />

        <LabFrame
          accent={VIOLET}
          tryThis={<>Look at the way without gentleness, first with a step size of 0.2, then with 0.5. Do smaller steps solve the problem? Then give it just a little gentleness, 0.1, and more and more.</>}
          insight={<>Without gentleness, the distance grows from 1.2 to 3.2, and with larger steps even faster. Smaller steps only slow it down: at 0.05, it still creeps outwards. With a penalty of 0.3, the circle turns into a spiral that ends exactly at the goal. A small change with a large effect, and more training wouldn&rsquo;t have replaced it.</>}
        >
          <CirclingLab />
        </LabFrame>

        <h2>Three kinds of honey</h2>
        <p>All of them limit how <strong>steep</strong> the detective may be, so how much its verdict may change if the picture changes a little.</p>
        <h3>1. Cut the weights off</h3>
        <p>After each step, set every weight above 0.01 to 0.01. Simple, and it was the first idea. But then nearly all weights end up at the limit, and the detective becomes primitive. The inventors themselves called it &ldquo;a clearly terrible way&rdquo;.</p>
        <h3>2. A price for steepness</h3>
        <p>Pick places between real and forged pictures, work out how steep the detective is there, and charge for everything that differs from 1:</p>
        <MathBlock>{String.raw`\lambda\cdot\mathbb E\Big[\big(\|\nabla_x D(x)\| - 1\big)^2\Big]`}</MathBlock>
        <p>This is the <strong>gradient penalty</strong>. It works well and costs time, because you have to go backwards through the backward pass. A related version charges only at the real pictures, and wants the slope to be 0 there: when everything is right, the detective should keep quiet.</p>
        <h3>3. Tame each layer</h3>
        <p>
          A chain of layers is at most as steep as the product of its links. And how steep a layer is, its largest <Link href="/learn/math-foundations/svd" style={link}>singular value</Link> says. So divide each table by it, and the whole detective can&rsquo;t get steeper than 1. The value is found by multiplying a vector back and forth a few times. It&rsquo;s called <strong>spectral normalisation</strong>, costs next to nothing, and is in very many GANs.
        </p>
        <CodeBlock setup={""} fromScratch={codePenalty} />
        <CodeOutput>{outPenalty}</CodeOutput>

        <h2>A recipe that usually works</h2>
        <ol>
          <li>The usual loss, or Wasserstein with a penalty. Not the formula as it stands.</li>
          <li>Spectral normalisation in the detective, or a penalty at the real pictures.</li>
          <li><Link href="/learn/optimisation/adam" style={link}>Adam</Link> with little memory: &beta;<sub>1</sub> = 0 or 0.5 instead of 0.9. Momentum is poison if the ground keeps turning.</li>
          <li>A running mean of the forger&rsquo;s weights for the pictures you show.</li>
          <li>Save every few thousand steps. The best forger is often not the last one.</li>
        </ol>

        <Quiz
          accent={VIOLET}
          quick
          questions={[{
            q: <>Why is momentum, which helps nearly everywhere else, harmful in a GAN?</>,
            options: ["It uses too much memory", "It carries on in directions that were right a moment ago, and that widens the circles", "It’s too slow"],
            answer: 1,
            explain: <>In a valley, the old direction is usually still good. In a circle, it points outwards after a quarter turn. That&rsquo;s why GANs are trained with little momentum or none.</>,
          }]}
        />

        <Backlinks items={[{ label: "Momentum", href: "/learn/optimisation/momentum" }, { label: "Singular values", href: "/learn/math-foundations/svd" }]} />
      </div>

      <PrevNext prev={{ href: "/learn/gans/moving-earth", label: "Moving earth instead (Wasserstein)" }} next={{ href: "/learn/gans/pictures", label: "GANs for pictures" }} />
    </article>
  );
}
