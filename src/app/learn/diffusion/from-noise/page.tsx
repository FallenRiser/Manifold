import Link from "next/link";
import { M, MathBlock } from "@/components/Math";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { PredictPrompt } from "@/components/PredictPrompt";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { Quiz } from "@/components/Quiz";
import { Backlinks } from "@/components/Backlinks";
import { CloudBackLab } from "@/components/labs/CloudBackLab";

export const metadata = {
  title: "From noise to a picture — Manifold",
  description:
    "The sampling loop of a diffusion model: guess the noise, work out what lies behind, take one step, add a little fresh noise. Why noise gets added on the way back, why the last step gets none, and when a sample decides what it wants to be.",
};

const VIOLET = "var(--c-dimred)";
const R = "/learn/diffusion";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const codeExact = `import numpy as np

rng = np.random.default_rng(0)
# A world with two clusters, at -2 and +2. For it, the ideal guess of the noise can be worked out, so no network is needed.
n, spread = 200, 0.2
left = np.concatenate([[1.0], np.cos((np.arange(1, n + 1) / n + 0.008) / 1.008 * np.pi / 2) ** 2]).clip(1e-4, 1)

def ideal(x, a):                                            # mean of the noise, given what you see
    m, v = 2 * np.sqrt(a), a * spread ** 2 + 1 - a
    right = 1 / (1 + np.exp(-2 * m * x / v))                # how probable is it that it came from +2?
    middle = m * (2 * right - 1)
    return np.sqrt(1 - a) * (x - middle) / v

x = rng.normal(size=5000)                                   # pure noise
for t in range(n, 0, -1):
    A, B = left[t], left[t - 1]                             # share left now, and after this step
    noise = ideal(x, A)
    clean = (x - np.sqrt(1 - A) * noise) / np.sqrt(A)        # what probably lies behind
    s = np.sqrt((1 - B) / (1 - A) * (1 - A / B))            # how much fresh noise
    x = np.sqrt(B) * clean + np.sqrt(1 - B - s * s) * noise + s * rng.normal(size=x.size)
    if t in (200, 120, 60, 20, 1):
        print(f"after step {t:3}: spread {x.std():.2f}, near a cluster {(np.abs(np.abs(x) - 2) < 0.5).mean():4.0%}")
print(f"left {(x < 0).mean():.0%}, right {(x > 0).mean():.0%}, spread of a cluster {x[x > 0].std():.2f} (wanted {spread})")`;
const outExact = `after step 200: spread 1.00, near a cluster  12%
after step 120: spread 1.44, near a cluster  29%
after step  60: spread 1.84, near a cluster  63%
after step  20: spread 1.98, near a cluster  95%
after step   1: spread 2.01, near a cluster  99%
left 50%, right 50%, spread of a cluster 0.19 (wanted 0.2)`;

export default function FromNoisePage() {
  return (
    <article>
      <LessonHeader
        chips={["Diffusion & flows", "Core idea"]}
        title={<>From noise to a picture</>}
        intro={<>The network is trained. Now comes the good part: roll the dice, look, take away a little noise, roll again. Two hundred times. Then there&rsquo;s a picture that nobody has ever seen.</>}
      />

      <div className="lesson">
        <h2>One step back</h2>
        <p>You&rsquo;re at step t and hold a noisy picture <M>{"x_t"}</M>. Then:</p>
        <ol>
          <li><strong>Guess.</strong> The network says which noise is in it, <M>{String.raw`\varepsilon_\theta(x_t, t)`}</M>.</li>
          <li><strong>Look behind it.</strong> Take the guess away and you get what the clean picture probably looks like:</li>
        </ol>
        <MathBlock>{String.raw`\hat x_0 = \frac{x_t - \sqrt{1-\bar\alpha_t}\;\varepsilon_\theta}{\sqrt{\bar\alpha_t}}`}</MathBlock>
        <ol start={3}>
          <li><strong>Take a small step.</strong> Don&rsquo;t jump to <M>{String.raw`\hat x_0`}</M>, but only to where the noise is a little weaker.</li>
          <li><strong>Add a little fresh noise.</strong> And start again.</li>
        </ol>
        <p>Steps 3 and 4 in one formula, the way it&rsquo;s written in most books:</p>
        <MathBlock>{String.raw`x_{t-1} = \frac{1}{\sqrt{\alpha_t}}\left(x_t - \frac{\beta_t}{\sqrt{1-\bar\alpha_t}}\;\varepsilon_\theta(x_t,t)\right) + \sigma_t\, z \qquad z\sim\mathcal N(0,1)`}</MathBlock>

        <PredictPrompt
          accent={VIOLET}
          prompt={<>You want to get rid of noise. Why would you <em>add</em> fresh noise at each step?</>}
          options={["It’s a mistake that has stayed in the formula", "Because the way back is itself a throw of dice: many earlier pictures come into question, and one gets drawn", "So that it takes longer"]}
          nudge="Locked in. Think of the bell curve on the page before last."
        />

        <h2>Why fresh noise?</h2>
        <p>
          The way back is a <Link href={`${R}/undoing-one-step`} style={link}>bell curve</Link>, not a point. The network gives its middle. If you always took the middle, you&rsquo;d always take the most average choice, and the pictures would come out too smooth. So you draw from the bell curve: middle plus a bit of dice. The next step sees the result and cleans up after it, whatever the dice did. That way, mistakes from earlier steps get washed out as well.
        </p>
        <p>Only in the very last step, there&rsquo;s no noise added. Nobody comes after it who could take it away again.</p>

        <LabFrame
          accent={VIOLET}
          tryThis={<>Compare 40 steps with 5 and with 2. Then switch the dice off: how do the paths of the orange points change? Do more or fewer points reach a cluster without dice?</>}
          insight={<>With 40 steps, about 95 of 100 points end in a cluster, with 5 steps a little more than half, with 2 only 15. Without dice, the paths are smooth curves instead of a trembling. And the two change places: with many steps the dice help a little (95 against 90), with only 5 they do harm (55 against 63). That&rsquo;s why people who want few steps leave the dice out.</>}
        >
          <CloudBackLab choose />
        </LabFrame>

        <h2>With an ideal guess</h2>
        <p>For a world with two clusters, the best possible guess of the noise can be written down. So here you see the loop on its own, without a network:</p>
        <CodeBlock setup={""} fromScratch={codeExact} />
        <CodeOutput>{outExact}</CodeOutput>
        <p>Both clusters, half and half, with the right spread. If the guess is right and the steps are small, then this loop gives the distribution of the data. All mistakes of a diffusion model come from two sources: the guess isn&rsquo;t perfect, or the steps are too large.</p>

        <h2>First the rough, then the fine</h2>
        <p>
          Follow a single point in the lab. In the first third, it hardly knows where it&rsquo;s going. Then, within a few steps, its cluster is decided. After that, there&rsquo;s only polishing. With photos, it&rsquo;s the same: first the light and the layout, then the objects, at the end hairs and pores. That&rsquo;s useful to know. If you want to <strong>change</strong> a picture, ruin it halfway and repair it with another order. The layout stays, the contents change. That&rsquo;s how &ldquo;turn my photo into a painting&rdquo; works.
        </p>

        <Quiz
          accent={VIOLET}
          quick
          questions={[{
            q: <>You ruin a photo of your cat up to step 100 of 1,000 and let the model repair it. Then the same up to step 900. What do you get?</>,
            options: ["Twice your cat", "First nearly your photo, then a completely different picture", "Twice a new picture"],
            answer: 1,
            explain: <>At step 100, only details are missing, and the model fills those in. At step 900, hardly anything of the cat is left. What comes out is the model&rsquo;s idea, not yours.</>,
          }]}
        />

        <Backlinks items={[{ label: "Learning to undo one step", href: `${R}/undoing-one-step` }, { label: "Sampling from a distribution", href: "/learn/math-foundations/distributions" }]} />
      </div>

      <PrevNext prev={{ href: "/learn/diffusion/why-that-loss", label: "Why that loss is right" }} next={{ href: "/learn/diffusion/fewer-steps", label: "Fewer steps" }} />
    </article>
  );
}
