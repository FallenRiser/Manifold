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
import { RuinLab } from "@/components/labs/RuinLab";

export const metadata = {
  title: "Adding noise, step by step — Manifold",
  description:
    "The forward process: each step keeps a share of the picture and mixes in fresh noise so that the overall variance stays 1. Why you have to shrink as well, what is left at the end, and why nothing has to be learned here.",
};

const VIOLET = "var(--c-dimred)";
const R = "/learn/diffusion";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const codeRuin = `import numpy as np

rng = np.random.default_rng(0)
x = rng.choice([-1.0, 1.0], size=100_000)                 # pictures with a single pixel: black or white
print(f"start            mean of x*x {np.mean(x * x):.2f}")

only_add, shrink_too = x.copy(), x.copy()
beta = 0.05                                               # how much noise in each step
for step in range(1, 101):
    only_add = only_add + np.sqrt(beta) * rng.normal(size=x.size)
    shrink_too = np.sqrt(1 - beta) * shrink_too + np.sqrt(beta) * rng.normal(size=x.size)
    if step in (1, 10, 100):
        kept = np.corrcoef(shrink_too, x)[0, 1]
        print(f"step {step:3}: only adding: variance {only_add.var():5.2f}   shrinking too: variance {shrink_too.var():.2f}, still like the picture {kept:.2f}")
print("after 100 steps, by formula: like the picture", round(np.sqrt((1 - beta) ** 100), 2))`;
const outRuin = `start            mean of x*x 1.00
step   1: only adding: variance  1.05   shrinking too: variance 1.00, still like the picture 0.97
step  10: only adding: variance  1.50   shrinking too: variance 0.99, still like the picture 0.77
step 100: only adding: variance  5.98   shrinking too: variance 1.01, still like the picture 0.08
after 100 steps, by formula: like the picture 0.08`;

export default function AddingNoisePage() {
  return (
    <article>
      <LessonHeader
        chips={["Diffusion & flows", "Core idea"]}
        title={<>Adding noise, step by step</>}
        intro={<>In each step, shrink the picture a little and add a little noise. The shrinking is the detail that nearly everybody forgets.</>}
      />

      <div className="lesson">
        <h2>One step of ruin</h2>
        <p>Take the picture from the last step, make it a little <strong>paler</strong>, and add some fresh noise:</p>
        <MathBlock>{String.raw`x_t = \sqrt{1-\beta_t}\;x_{t-1} + \sqrt{\beta_t}\;\varepsilon_t \qquad \varepsilon_t \sim \mathcal N(0, 1)`}</MathBlock>
        <p>
          &beta;<sub>t</sub> is a small number, for instance 0.01. It says how much of the picture is replaced by noise in this step. After T steps, often 1,000, you&rsquo;re done.
        </p>

        <h2>Why make it paler?</h2>
        <p>
          If you only added noise, the numbers would get larger and larger. After a thousand steps, the picture would still be in there somewhere, but drowned in huge numbers. By shrinking it by <M>{String.raw`\sqrt{1-\beta}`}</M>, you make exactly as much room as the noise needs. If the picture has variance 1, then
        </p>
        <MathBlock>{String.raw`\mathrm{Var}(x_t) = (1-\beta_t)\cdot 1 + \beta_t\cdot 1 = 1`}</MathBlock>
        <p>The variance stays the same at every step. Only its <em>contents</em> change: less and less picture, more and more noise. The network always gets numbers of the same size, and at the end there&rsquo;s a standard bell curve. From that, you can draw without any further knowledge.</p>

        <PredictPrompt
          accent={VIOLET}
          prompt={<>A picture of a 3 and one of an 8 are both ruined completely, with 200 steps. How do the two results differ?</>}
          options={["The 3 can still be made out faintly", "In nothing. Both are pure noise, and no program could tell which was which", "The 8 has more noise because it has more ink"]}
          nudge="Locked in. Move the slider in the lab to the right end."
        />

        <LabFrame
          accent={VIOLET}
          tryThis={<>Move the slider step by step. At which step can you no longer read the digit? Look at the bar there: how much of the digit is still left? Then take other digits. Is it always about the same step?</>}
          insight={<>You can still read a digit when half of it is gone. At about 15%, it becomes guesswork, and at the very end there&rsquo;s 0.01% left, so nothing at all. People are good at this, by the way. The network has to learn to see through noise in just the same way.</>}
        >
          <RuinLab />
        </LabFrame>

        <CodeBlock setup={""} fromScratch={codeRuin} />
        <CodeOutput>{outRuin}</CodeOutput>
        <p>Without the shrinking, the variance grows to 6 and would go on growing. With it, it stays at 1.</p>

        <h2>What has been learned here?</h2>
        <p>
          Nothing. This way has no weights and no network. It&rsquo;s fixed, once and for all. That&rsquo;s a big difference from a <Link href="/learn/autoencoders/cell-by-cell" style={link}>VAE</Link>. There, an encoder has to learn how to turn a picture into a bell curve. Here, noise does it by itself. A diffusion model is a VAE with a thousand floors whose encoder nobody has to train.
        </p>
        <Facts
          head={["Name in books", "What it is"]}
          rows={[["forward process", "the ruining, fixed"], ["β, noise schedule", "how much noise in which step"], ["x₀", "the clean picture"], ["x_T", "pure noise"], ["reverse process", "the way back. That’s what’s learned"]]}
        />

        <Quiz
          accent={VIOLET}
          quick
          questions={[{
            q: <>Your pictures have pixels from 0 to 255. What must you do before the ruining?</>,
            options: ["Nothing", "Bring them to about −1 to 1, so that their variance fits that of the noise", "Turn them into black and white"],
            answer: 1,
            explain: <>The noise has a spread of 1. Against pixels of 255, it would be nothing, and the picture would never disappear. The whole calculation assumes a picture with a variance of about 1.</>,
          }]}
        />

        <Backlinks items={[{ label: "The normal distribution", href: "/learn/math-foundations/gaussian" }, { label: "Variances add up", href: "/learn/math-foundations/expectation-and-variance" }]} />
      </div>

      <PrevNext prev={{ href: "/learn/diffusion", label: "Ruin it slowly, then learn to undo it" }} next={{ href: "/learn/diffusion/any-step", label: "Jumping to any step" }} />
    </article>
  );
}
