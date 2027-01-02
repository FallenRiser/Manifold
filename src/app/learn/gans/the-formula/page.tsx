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
import { ForgerLossLab } from "@/components/labs/ForgerLossLab";

export const metadata = {
  title: "The game as one formula — Manifold",
  description:
    "The minimax objective of GANs, term by term: what each player can influence, how the training alternates, and why the forger's part is never used as it stands but replaced by a version that pushes harder at the start.",
};

const VIOLET = "var(--c-dimred)";
const R = "/learn/gans";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const codeValue = `import numpy as np

# What the detective says ("real" with this chance) about four real pictures and four forged ones
about_real = np.array([0.9, 0.8, 0.95, 0.7])
about_fake = np.array([0.1, 0.3, 0.05, 0.2])

value = np.log(about_real).mean() + np.log(1 - about_fake).mean()
print(f"value of the game now:                    {value:.3f}")
print(f"a perfect detective would reach:          {np.log(1.0) + np.log(1.0):.3f}")
print(f"one that always says one half:            {np.log(0.5) + np.log(0.5):.3f}")

print("\\nhow hard is the forger pushed, for each picture? (slope with respect to the raw score)")
print("  detective says real with ", about_fake)
print("  by log(1 - D):           ", about_fake.round(2))
print("  by -log D:               ", (1 - about_fake).round(2))`;
const outValue = `value of the game now:                    -0.368
a perfect detective would reach:          0.000
one that always says one half:            -1.386

how hard is the forger pushed, for each picture? (slope with respect to the raw score)
  detective says real with  [0.1  0.3  0.05 0.2 ]
  by log(1 - D):            [0.1  0.3  0.05 0.2 ]
  by -log D:                [0.9  0.7  0.95 0.8 ]`;

export default function TheFormulaPage() {
  return (
    <article>
      <LessonHeader
        chips={["GANs", "Core idea"]}
        title={<>The game as one formula</>}
        intro={<>Two players, one number. One of them wants it to be as large as possible, the other as small as possible.</>}
      />

      <div className="lesson">
        <h2>What the detective wants</h2>
        <p>
          The detective says for each picture x how sure it is that it&rsquo;s real, a number D(x) between 0 and 1. For real ones, it should say something close to 1, for forged ones close to 0. That&rsquo;s ordinary <Link href="/learn/logistic-regression" style={link}>classification</Link>, with the usual <em>log loss</em>. Turned round, so that larger is better:
        </p>
        <MathBlock>{String.raw`V = \underbrace{\mathbb E_{x\,\text{real}}\big[\log D(x)\big]}_{\text{say “real” to real ones}} + \underbrace{\mathbb E_{z}\big[\log\big(1 - D(G(z))\big)\big]}_{\text{say “fake” to forged ones}}`}</MathBlock>
        <p>G(z) is what the forger makes of the random numbers z. The detective wants V to be large.</p>

        <h2>What the forger wants</h2>
        <p>The opposite. It can&rsquo;t change the first term, because it has nothing to do with real pictures. It wants the second one to be small. So it&rsquo;s a game with one number:</p>
        <MathBlock>{String.raw`\min_G\;\max_D\;\; \mathbb E\big[\log D(x)\big] + \mathbb E\big[\log(1 - D(G(z)))\big]`}</MathBlock>
        <p>In practice, the two take turns. One step for the detective, one for the forger, and so on, thousands of times. Neither is ever trained to the end, because the other one has moved in the meantime.</p>

        <CodeBlock setup={""} fromScratch={codeValue} />
        <CodeOutput>{outValue}</CodeOutput>

        <PredictPrompt
          accent={VIOLET}
          prompt={<>At the beginning, the forger paints pure rubbish. The detective is quite sure: D = 0.02. How hard does the formula push the forger to get better?</>}
          options={["Very hard, it’s doing so badly", "Hardly at all", "Moderately"]}
          nudge="Locked in. Move the slider in the lab to the left."
        />

        <LabFrame
          accent={VIOLET}
          tryThis={<>Put the detective at &ldquo;real with 2%&rdquo; and look at the thick pieces of tangent. Which curve is steep there, which one flat? Then move over to the right. Who gets quiet now?</>}
          insight={<>At D = 0.02, the formula pushes with 0.02, the other curve with 0.98. That&rsquo;s fifty times as hard. The formula helps the forger most when it hardly needs help any more. The other curve does it the right way round: loud at the start, quiet at the end.</>}
        >
          <ForgerLossLab />
        </LabFrame>

        <h2>The usual change</h2>
        <p>So hardly anybody uses the formula as it stands. Instead of &ldquo;make it small that you&rsquo;re called a fake&rdquo;, the forger gets the task &ldquo;make it large that you&rsquo;re called real&rdquo;:</p>
        <MathBlock>{String.raw`\text{instead of}\;\;\min_G \log\big(1 - D(G(z))\big) \qquad\text{use}\qquad \min_G\; -\log D(G(z))`}</MathBlock>
        <p>
          The goal is the same: D(G(z)) should rise. Only the strength of the push is different. In books, it&rsquo;s called the <em>non-saturating loss</em>. In code, it&rsquo;s simply the ordinary classification loss with the wrong label on purpose: &ldquo;pretend my pictures were real&rdquo;. That&rsquo;s how it stands in the cell on the <Link href={R} style={link}>first page</Link>.
        </p>

        <Quiz
          accent={VIOLET}
          quick
          questions={[{
            q: <>During training, the forger&rsquo;s loss rises for a while. Is something wrong?</>,
            options: ["Yes, a loss must fall", "Not necessarily. Perhaps the detective has just got better", "Yes, the step size is too large"],
            answer: 1,
            explain: <>Its loss measures how it does against <em>this</em> opponent, and the opponent is learning too. So the losses of a GAN say little about the quality of the pictures. You have to look at them, or <Link href={`${R}/scoring`} style={link}>score them</Link>.</>,
          }]}
        />

        <Backlinks items={[{ label: "Log loss", href: "/learn/logistic-regression" }, { label: "A forger and a detective", href: R }]} />
      </div>

      <PrevNext prev={{ href: "/learn/gans", label: "A forger and a detective" }} next={{ href: "/learn/gans/the-best-detective", label: "The best possible detective" }} />
    </article>
  );
}
