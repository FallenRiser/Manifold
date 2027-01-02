import Link from "next/link";
import { M, MathBlock } from "@/components/Math";
import { LessonHeader, Callout, Proof, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { PredictPrompt } from "@/components/PredictPrompt";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { Quiz } from "@/components/Quiz";
import { Backlinks } from "@/components/Backlinks";
import facts from "@/data/genFacts.json";
import { big, share } from "@/lib/say";
import { Facts } from "@/components/textDraw";
import { BoundLab } from "@/components/labs/BoundLab";

export const metadata = {
  title: "The bound you can climb (ELBO) — Manifold",
  description:
    "The evidence lower bound in small steps: guess the hidden cause, and get a number that is never larger than the true log-likelihood. What's missing is exactly the KL divergence. With a lab in which you close the gap yourself.",
};

const VIOLET = "var(--c-dimred)";
const R = "/learn/autoencoders";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const B = facts.bound as unknown as { x: number; true: number; rows: { m: number; s: number; bound: number; gap: number; together: number }[]; posterior: number[] };
const num = (v: number, d = 2) => v.toFixed(d).replace("-", "−");
const codeBound = `import numpy as np

f = lambda z: 1.6 * np.tanh(1.2 * z)
bell = lambda x, m, s: np.exp(-(x - m) ** 2 / (2 * s * s)) / (s * np.sqrt(2 * np.pi))
z = np.linspace(-8, 8, 160_001); dz = z[1] - z[0]
x = 1.2

prior, story = bell(z, 0, 1), bell(x, f(z), 0.4)             # p(z) and p(x given z)
truth = np.log((prior * story).sum() * dz)
print(f"the truth, log p(x):        {truth:.3f}")

for m, s in [(0.0, 1.0), (0.5, 0.6), (0.9, 0.4)]:            # guesses about the hidden cause
    q = bell(z, m, s)
    rebuild = (q * np.log(story + 1e-300)).sum() * dz        # how well do the guessed causes explain x?
    tidy = np.log(1 / s) + (s * s + m * m - 1) / 2           # KL to the bell curve, by formula
    print(f"guess {m} plus or minus {s}: {rebuild:7.3f} - {tidy:.3f} = {rebuild - tidy:7.3f}")`;
const outBound = `the truth, log p(x):        -1.183
guess 0.0 plus or minus 1.0:  -8.190 - 0.000 =  -8.190
guess 0.5 plus or minus 0.6:  -2.649 - 0.316 =  -2.965
guess 0.9 plus or minus 0.4:  -0.388 - 0.901 =  -1.290`;

export default function TheBoundPage() {
  return (
    <article>
      <LessonHeader
        chips={["Autoencoders & VAEs", "Core idea"]}
        title={<>The bound you can climb (ELBO)</>}
        intro={<>You want to know how high a mountain is that&rsquo;s hidden in fog. You can&rsquo;t see the summit. But you have a ladder that never reaches above it, and you can make it longer.</>}
      />

      <div className="lesson">
        <h2>A guess with a price</h2>
        <p>
          On the last page, two things were out of reach: the chance of a picture p(x), and the true causes <M>{String.raw`p(z\mid x)`}</M>. So let&rsquo;s <strong>guess</strong> the causes. For the picture x, the encoder gives a bell curve q(z), with a middle and a spread: &ldquo;the cause was probably about here&rdquo;.
        </p>
        <p>Any guess gives you a number, made of two parts:</p>
        <MathBlock>{String.raw`\text{ELBO} = \underbrace{\mathbb E_{q}\big[\log p(x\mid z)\big]}_{\text{do the guessed causes explain } x\text{?}} \;-\; \underbrace{\mathrm{KL}\big(q(z)\,\|\,p(z)\big)}_{\text{how far from the bell curve?}}`}</MathBlock>
        <p>
          The first part rewards guesses that lead to the picture. The second one charges for guesses that stray far from what&rsquo;s usual. And now the wonderful thing: <strong>this number is never larger than log p(x)</strong>. Whatever you guess. That&rsquo;s why it&rsquo;s called a <em>lower bound</em>, in full: <em>evidence lower bound</em>.
        </p>

        <PredictPrompt
          accent={VIOLET}
          prompt={<>You improve your guess, and the bound rises. How far can it rise?</>}
          options={["Without limit", "Up to log p(x), and it gets there exactly if the guess is the true distribution of causes", "Always up to half of log p(x)"]}
          nudge="Locked in. Try to close the striped gap in the lab."
        />

        <LabFrame
          accent={VIOLET}
          tryThis={<>Move the middle of your guess until the striped part is smallest. Then adjust the spread. How close do you get? Then make the guess very narrow and put it slightly beside the right place. What does that cost?</>}
          insight={<>With a middle of about 0.9 and a spread of about 0.4, only 0.11 is missing. It doesn&rsquo;t get any closer, because the true distribution (orange) isn&rsquo;t quite a bell curve, and you may only guess bell curves. Too narrow is dearer than too wide: a guess that&rsquo;s sure and wrong is punished hard.</>}
        >
          <BoundLab />
        </LabFrame>

        <h2>What&rsquo;s missing has a name</h2>
        <MathBlock>{String.raw`\log p(x) = \text{ELBO} + \mathrm{KL}\big(q(z)\,\|\,p(z\mid x)\big)`}</MathBlock>
        <p>The gap is exactly the <Link href="/learn/math-foundations/kl-divergence" style={link}>KL divergence</Link> between your guess and the truth, and that&rsquo;s never negative. Here it is with numbers, worked out for four guesses:</p>
        <Facts
          head={["Guess: middle, spread", "Bound", "KL to the truth", "Together"]}
          nums={[1, 2, 3]}
          rows={B.rows.map((r) => [`${r.m}, ${r.s}`, num(r.bound), num(r.gap), num(r.together)])}
        />
        <p>The last column is always the same: {num(B.true)}, the true log p(x). So if you push the bound up, only two things can happen. Either the picture gets more likely, or your guess gets closer to the truth. Both are good.</p>

        <Proof color={VIOLET} title="where the bound comes from, in four lines">
          <p>Start with the chance of the picture and slip in the guess q, once above and once below the line:</p>
          <MathBlock>{String.raw`\log p(x) = \log\int p(x,z)\,dz = \log\int q(z)\,\frac{p(x,z)}{q(z)}\,dz = \log\,\mathbb E_q\!\left[\frac{p(x,z)}{q(z)}\right]`}</MathBlock>
          <p>The logarithm bends downwards, so the logarithm of a mean is at least the mean of the logarithms (<Link href="/learn/math-foundations/convexity" style={link}>Jensen&rsquo;s inequality</Link>):</p>
          <MathBlock>{String.raw`\log p(x) \;\ge\; \mathbb E_q\!\left[\log\frac{p(x,z)}{q(z)}\right]`}</MathBlock>
          <p>Split up the joint chance into <M>{String.raw`p(x,z) = p(x\mid z)\,p(z)`}</M> and sort the terms. That&rsquo;s the ELBO:</p>
          <MathBlock>{String.raw`\mathbb E_q[\log p(x\mid z)] + \mathbb E_q\!\left[\log\frac{p(z)}{q(z)}\right] = \mathbb E_q[\log p(x\mid z)] - \mathrm{KL}(q\,\|\,p)`}</MathBlock>
          <p>For the exact gap, write the joint chance the other way round, <M>{String.raw`p(x,z) = p(z\mid x)\,p(x)`}</M>. Then log p(x) comes out of the mean, because it doesn&rsquo;t depend on z, and minus <M>{String.raw`\mathrm{KL}(q\,\|\,p(z\mid x))`}</M> is left over.</p>
        </Proof>

        <CodeBlock setup={""} fromScratch={codeBound} />
        <CodeOutput>{outBound}</CodeOutput>

        <h2>For two bell curves, there&rsquo;s a formula</h2>
        <p>The second part doesn&rsquo;t need an integral. If the guess has the middle &mu; and the spread &sigma;, and the target is the standard bell curve, then for each hidden number</p>
        <MathBlock>{String.raw`\mathrm{KL} = \tfrac12\left(\mu^2 + \sigma^2 - 1 - \ln\sigma^2\right)`}</MathBlock>
        <p>Read it: a middle away from 0 costs. A spread other than 1 costs, whether it&rsquo;s larger or smaller. And it&rsquo;s 0 exactly for &mu; = 0 and &sigma; = 1. You&rsquo;ll practise that <Link href={`${R}/bound-by-hand`} style={link}>by hand</Link>.</p>

        <Quiz
          accent={VIOLET}
          quick
          questions={[{
            q: <>During training, the ELBO rises from &minus;120 to &minus;90. What do you know about log p(x)?</>,
            options: ["It has risen by 30", "It’s at least −90 now", "It’s exactly −90"],
            answer: 1,
            explain: <>The bound says only &ldquo;not lower than&rdquo;. Perhaps the pictures have really become more likely, perhaps only the guesses have got better. Usually, it&rsquo;s a bit of both.</>,
          }]}
        />

        <Backlinks items={[{ label: "KL divergence", href: "/learn/math-foundations/kl-divergence" }, { label: "A story with a hidden cause", href: `${R}/a-hidden-cause` }]} />
      </div>

      <PrevNext prev={{ href: "/learn/autoencoders/a-hidden-cause", label: "A story with a hidden cause" }} next={{ href: "/learn/autoencoders/bound-by-hand", label: "ELBO and KL by hand" }} />
    </article>
  );
}
