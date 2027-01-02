import Link from "next/link";
import { M, MathBlock } from "@/components/Math";
import { LessonHeader, Callout, Proof, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { PredictPrompt } from "@/components/PredictPrompt";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { Quiz } from "@/components/Quiz";
import { Backlinks } from "@/components/Backlinks";
import { ArrowFieldLab } from "@/components/labs/ArrowFieldLab";

export const metadata = {
  title: "Arrows towards the data — Manifold",
  description:
    "Score matching: the score is the gradient of the log density, why it needs no normalising constant, why noise is needed to fill the empty space, and the short proof that guessing the noise means learning the score.",
};

const VIOLET = "var(--c-dimred)";
const R = "/learn/diffusion";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const codeScore = `import numpy as np

rng = np.random.default_rng(0)
# Data: 70% near -1, 30% near +2. Add noise of strength s, and learn the best guess of that noise from examples only.
data = np.where(rng.random(400_000) < 0.7, -1.0, 2.0) + 0.3 * rng.normal(size=400_000)
s = 0.8
noise = rng.normal(size=data.size)
seen = data + s * noise

def density(x):
    v = 0.3 ** 2 + s ** 2
    return sum(p * np.exp(-(x - m) ** 2 / (2 * v)) / np.sqrt(2 * np.pi * v) for p, m in [(0.7, -1.0), (0.3, 2.0)])

print("place   mean of the noise there, times -1/s   true slope of log density")
for x in [-2.0, -1.0, 0.0, 0.7, 1.5, 3.0]:
    here = np.abs(seen - x) < 0.05                          # all examples that ended up at this place
    slope = (np.log(density(x + 1e-4)) - np.log(density(x - 1e-4))) / 2e-4
    print(f"{x:5.1f}   {-noise[here].mean() / s:25.2f}   {slope:25.2f}")`;
const outScore = `place   mean of the noise there, times -1/s   true slope of log density
 -2.0                        1.36                        1.37
 -1.0                        0.00                        0.00
  0.0                       -1.15                       -1.16
  0.7                       -0.28                       -0.30
  1.5                        0.53                        0.53
  3.0                       -1.35                       -1.37`;

export default function ArrowsPage() {
  return (
    <article>
      <LessonHeader
        chips={["Diffusion & flows", "Practitioner"]}
        title={<>Arrows towards the data</>}
        intro={<>There&rsquo;s a second way to look at all this. At every place in space, an arrow says: more of the real world is over there. Follow the arrows.</>}
      />

      <div className="lesson">
        <h2>The arrow at a place</h2>
        <p>
          Think of the density p(x) of all real pictures as a landscape: high where pictures are, low where there&rsquo;s nonsense. At every place, there&rsquo;s a direction in which it goes uphill most steeply. That&rsquo;s the <Link href="/learn/math-foundations/gradients" style={link}>gradient</Link>. Here, people take the gradient of the <em>logarithm</em>, and call it the <strong>score</strong>:
        </p>
        <MathBlock>{String.raw`s(x) = \nabla_x \log p(x)`}</MathBlock>
        <p>Why the logarithm? Because of a wonderful side effect. Most formulas for a density have a constant in front that makes it all add up to 1, and that nobody can work out for pictures. In the logarithm, it becomes a summand, and the gradient makes it disappear:</p>
        <MathBlock>{String.raw`\nabla_x \log \frac{\tilde p(x)}{Z} = \nabla_x \log \tilde p(x) - \underbrace{\nabla_x \log Z}_{0}`}</MathBlock>
        <p>So you can know the arrows without knowing how high the mountains are.</p>

        <h2>Why noise is needed again</h2>
        <p>
          In between the data, there&rsquo;s nothing. No examples, so no arrows that could be learned. And that&rsquo;s exactly where you start. The remedy: add noise to the data. That blurs the mountains, and the arrows reach far into the empty space. A lot of noise gives a rough map of the whole country, little noise gives an exact one of the surroundings. So take <strong>many</strong> strengths of noise and go from rough to fine.
        </p>

        <PredictPrompt
          accent={VIOLET}
          prompt={<>You start far away from the data and follow the arrows, without any noise from the beginning. Where do you end up?</>}
          options={["Always in the densest cloud", "In some cloud, mostly the nearest one, however few data it holds", "Nowhere"]}
          nudge="Locked in. Set the noise in the lab to 0 and click around."
        />

        <LabFrame
          accent={VIOLET}
          tryThis={<>Set the noise to 0 and look at the arrows between the clouds. Then turn it up slowly. When do the three clouds become one? Click at the same place with little noise and with a lot: does the way end in the same cloud?</>}
          insight={<>Without noise, only the distance counts. I started at 20,000 random places, and the ways ended in the three clouds with 35, 33 and 31%, so practically a third each. But the data is spread 40, 35 and 25. The arrows don&rsquo;t know how much a cloud holds as long as they can&rsquo;t see the others. With a noise of 1 at the start, it was 38, 35 and 27%. At first everything flows towards the middle, and only then does it divide, in roughly the right shares.</>}
        >
          <ArrowFieldLab />
        </LabFrame>

        <h2>Guessing the noise is learning the arrows</h2>
        <p>Now the surprise. You already have a network that knows the arrows. It&rsquo;s the one that guesses the noise:</p>
        <MathBlock>{String.raw`\nabla_x \log p_t(x) = -\frac{\mathbb E[\varepsilon \mid x_t = x]}{\sqrt{1-\bar\alpha_t}}`}</MathBlock>
        <p>The noise carried you <em>away</em> from the data. So the opposite direction leads back to it.</p>
        <Proof color={VIOLET} title="noise and score">
          <p>The density of the noisy pictures is a mixture of bell curves, one around each clean picture: <M>{String.raw`p_t(x) = \int p(x_0)\,\mathcal N\big(x;\sqrt{\bar\alpha_t}x_0,\,1-\bar\alpha_t\big)\,dx_0`}</M>. The gradient of a single bell curve is</p>
          <MathBlock>{String.raw`\nabla_x \mathcal N = -\frac{x-\sqrt{\bar\alpha_t}\,x_0}{1-\bar\alpha_t}\;\mathcal N = -\frac{\varepsilon}{\sqrt{1-\bar\alpha_t}}\;\mathcal N`}</MathBlock>
          <p>since <M>{String.raw`x - \sqrt{\bar\alpha_t}x_0 = \sqrt{1-\bar\alpha_t}\,\varepsilon`}</M>. Put that under the integral and divide by <M>{"p_t(x)"}</M>. What remains is the mean of &minus;&epsilon;/&radic;(1&minus;&#x1FB;) over all clean pictures that could lie behind x, weighted by how probable they are. That&rsquo;s the formula.</p>
        </Proof>
        <CodeBlock setup={""} fromScratch={codeScore} />
        <CodeOutput>{outScore}</CodeOutput>
        <p>On the left, only examples were averaged, without any knowledge of the density. On the right, the true slope. They agree. And a network with a squared error learns exactly this <Link href="/learn/math-foundations/conditional-expectation" style={link}>mean</Link>.</p>

        <h2>One thing, two names</h2>
        <p>
          Two groups of people found the same thing from two sides. One spoke of ruining and repairing, the other of arrows and strengths of noise. In papers, you&rsquo;ll see both languages. &ldquo;Score-based model&rdquo; and &ldquo;diffusion model&rdquo; mean the same, and the score is the noise, turned round and divided.
        </p>

        <Quiz
          accent={VIOLET}
          quick
          questions={[{
            q: <>At a place x, the network guesses the noise &epsilon; = (2, 0), and <M>{String.raw`\sqrt{1-\bar\alpha_t} = 0.5`}</M>. Which way does the arrow point, and how long is it?</>,
            options: ["To the right, length 1", "To the left, length 4", "To the left, length 2"],
            answer: 1,
            explain: <>&minus;(2, 0)/0.5 = (&minus;4, 0). The noise pushed to the right, so the data lies on the left.</>,
          }]}
        />

        <Backlinks items={[{ label: "Gradients", href: "/learn/math-foundations/gradients" }, { label: "Conditional expectation", href: "/learn/math-foundations/conditional-expectation" }]} />
      </div>

      <PrevNext prev={{ href: "/learn/diffusion/one-jump", label: "One step instead of fifty" }} next={{ href: "/learn/diffusion/knowing-the-time", label: "A network that knows the time" }} />
    </article>
  );
}
