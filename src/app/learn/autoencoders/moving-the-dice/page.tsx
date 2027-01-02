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
import { DiceAsideLab } from "@/components/labs/DiceAsideLab";

export const metadata = {
  title: "Moving the randomness aside — Manifold",
  description:
    "The reparameterisation trick: draw the noise first, then stretch and shift it. Why you can't send a slope through a random draw, how one line repairs that, and how much calmer the slope gets compared with the alternative.",
};

const VIOLET = "var(--c-dimred)";
const R = "/learn/autoencoders";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const codeDice = `import numpy as np

rng = np.random.default_rng(0)
middle, spread, goal = 0.0, 1.0, 3.0                        # we want z close to 3: loss (z - 3) squared
truth = 2 * (middle - goal)
print("true slope with respect to the middle:", truth)

through, score = [], []
for trial in range(2000):
    e = rng.normal(size=20)                                  # the dice, thrown on the side
    z = middle + spread * e                                  # ... and only then stretched and shifted
    through.append((2 * (z - goal)).mean())                  # chain rule: dz / d middle = 1
    score.append(((z - goal) ** 2 * e / spread).mean())      # without the trick: loss times "which way was it drawn?"

for name, g in [("through the dice", through), ("without the trick", score)]:
    print(f"{name:18} mean {np.mean(g):6.2f}, varies by {np.std(g):.2f}")
print(f"so the second one needs about {(np.std(score) / np.std(through)) ** 2:.0f} times as many draws")`;
const outDice = `true slope with respect to the middle: -6.0
through the dice   mean  -6.00, varies by 0.46
without the trick  mean  -6.00, varies by 3.42
so the second one needs about 56 times as many draws`;

export default function MovingTheDicePage() {
  return (
    <article>
      <LessonHeader
        chips={["Autoencoders & VAEs", "Core idea"]}
        title={<>Moving the randomness aside</>}
        intro={<>Backpropagation can go back through anything. Except through a die. So take the die out of the way and put it on the side.</>}
      />

      <div className="lesson">
        <h2>The die in the middle of the road</h2>
        <p>
          The encoder gives a middle &mu; and a spread &sigma;. Then a hidden number z is <strong>drawn</strong> from that bell curve, and the decoder draws a picture from it. The picture is compared, and the slope goes back: through the decoder, no problem. And then it stands in front of the draw.
        </p>
        <p>
          &ldquo;If &mu; had been a little larger, what would z have been?&rdquo; For a throw of dice, that question makes no sense. A new throw gives something entirely different. So there&rsquo;s no slope, and the encoder never learns anything.
        </p>

        <h2>One line</h2>
        <p>Throw the dice <em>first</em>, always from the same bell curve around 0. Then turn the result into what you need by stretching and shifting:</p>
        <MathBlock>{String.raw`\varepsilon \sim \mathcal N(0, 1) \qquad\qquad z = \mu + \sigma\cdot\varepsilon`}</MathBlock>
        <p>
          z has exactly the same distribution as before. But now the question has an answer. The die &epsilon; has been thrown and stays as it is. If &mu; grows by 0.1, z grows by 0.1. If &sigma; grows by 0.1, z changes by 0.1 times &epsilon;:
        </p>
        <MathBlock>{String.raw`\frac{\partial z}{\partial\mu} = 1 \qquad\qquad \frac{\partial z}{\partial\sigma} = \varepsilon`}</MathBlock>
        <p>The randomness is still there. But it comes in from the side, and the road back is clear. It&rsquo;s called the <strong>reparameterisation trick</strong>.</p>

        <PredictPrompt
          accent={VIOLET}
          prompt={<>There&rsquo;s also a way that needs no trick: draw, look how good it was, and push &mu; towards draws that were good. Both ways are right on average. What&rsquo;s the difference?</>}
          options={["None, right is right", "The one without the trick wobbles much more", "The one with the trick is slower"]}
          nudge="Locked in. Compare the two clouds of points in the lab."
        />

        <LabFrame
          accent={VIOLET}
          tryThis={<>Move μ and watch the lines from the dice to the numbers. What moves, and what doesn&rsquo;t? Then compare the two ways: the cloud at the bottom shows sixty attempts at the slope. Make σ small, 0.3. What happens to the second way?</>}
          insight={<>At μ = 0 and σ = 1, the slope varies by 0.45 with the trick and by 3.5 without, around a true value of −6. With σ = 0.3, it&rsquo;s 0.13 against 7.4. The narrower the bell curve, the worse the second way gets. In a VAE, the curves get very narrow.</>}
        >
          <DiceAsideLab />
        </LabFrame>

        <CodeBlock setup={""} fromScratch={codeDice} />
        <CodeOutput>{outDice}</CodeOutput>
        <p>Because errors shrink with the root of the number of draws, a wobble more than seven times as large means more than fifty times as many draws. A VAE gets along with <em>one</em> draw for each picture.</p>

        <h2>When it doesn&rsquo;t work</h2>
        <p>
          The trick needs something that can be shifted <em>a little</em>. A bell curve can. &ldquo;Heads or tails&rdquo; can&rsquo;t, and neither can the choice of a word from a list. There&rsquo;s nothing halfway between two words. Then you have these options:
        </p>
        <Facts
          head={["Way", "Idea", "Used for"]}
          rows={[
            ["without the trick, with many draws", "push towards what was good", <><Link key="a" href="/learn/large-language-models/preferences" style={link}>reinforcement learning</Link>. There, too, choices are often discrete</>],
            ["soften it", "a softmax with a low temperature instead of a hard choice (Gumbel-softmax)", "choices among few options"],
            ["pretend", "forwards a hard choice, backwards as if nothing had happened", <Link key="b" href={`${R}/a-fixed-list`} style={link}>codes from a fixed list</Link>],
          ]}
        />

        <Quiz
          accent={VIOLET}
          quick
          questions={[{
            q: <>In use, after training, the encoder gives μ and σ for a picture. You want to rebuild it as well as possible. What do you put into the decoder?</>,
            options: ["A random z, as in training", "μ, without any dice", "σ"],
            answer: 1,
            explain: <>μ is the likeliest cause. The dice were needed in training so that there are no gaps. If you want <em>new</em> pictures, though, you draw z from the standard bell curve and don&rsquo;t need the encoder at all.</>,
          }]}
        />

        <Backlinks items={[{ label: "Gradients for free", href: "/learn/deep-learning-in-practice/gradients" }, { label: "The bound you can climb", href: `${R}/the-bound` }]} />
      </div>

      <PrevNext prev={{ href: "/learn/autoencoders/bound-by-hand", label: "ELBO and KL by hand" }} next={{ href: "/learn/autoencoders/cell-by-cell", label: "A VAE, cell by cell" }} />
    </article>
  );
}
