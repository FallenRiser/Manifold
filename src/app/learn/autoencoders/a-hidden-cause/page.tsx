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
import { HiddenCauseLab } from "@/components/labs/HiddenCauseLab";

export const metadata = {
  title: "A story with a hidden cause — Manifold",
  description:
    "Latent variable models: first a hidden number is drawn, then it is turned into what we see. How likely is a picture under such a story, which causes come into question, and why both questions need an integral nobody can work out.",
};

const VIOLET = "var(--c-dimred)";
const R = "/learn/autoencoders";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const codeCause = `import numpy as np

rng = np.random.default_rng(0)
f = lambda z: 1.6 * np.tanh(1.2 * z)                         # how the hidden number shows itself
spread = 0.4                                                 # and how much noise comes on top

z = rng.normal(size=5)                                       # 1. nature draws a hidden number
x = f(z) + spread * rng.normal(size=5)                       # 2. we see only this
print("hidden:", z.round(2)); print("seen:  ", x.round(2))

def chance(x, z):
    return np.exp(-(x - f(z)) ** 2 / (2 * spread ** 2)) / (spread * np.sqrt(2 * np.pi))

seen = 1.2
for n in [10, 1_000, 100_000]:                               # p(x): the mean over all possible causes
    print(f"p(x = 1.2) from {n:7,} drawn causes: {chance(seen, rng.normal(size=n)).mean():.4f}")

causes = np.linspace(-4, 4, 4001)                            # which causes come into question?
weight = np.exp(-causes ** 2 / 2) * chance(seen, causes)
weight /= weight.sum()
middle = (weight * causes).sum()
print(f"the cause was about {middle:.2f}, give or take {np.sqrt((weight * (causes - middle) ** 2).sum()):.2f}")`;
const outCause = `hidden: [ 0.13 -0.13  0.64  0.1  -0.54]
seen:   [ 0.38  0.27  1.41 -0.08 -1.41]
p(x = 1.2) from      10 drawn causes: 0.1445
p(x = 1.2) from   1,000 drawn causes: 0.2872
p(x = 1.2) from 100,000 drawn causes: 0.3079
the cause was about 0.98, give or take 0.51`;

export default function AHiddenCausePage() {
  return (
    <article>
      <LessonHeader
        chips={["Autoencoders & VAEs", "Core idea"]}
        title={<>A story with a hidden cause</>}
        intro={<>You see wet streets. Was it rain, a burst pipe, or the street sweeper? You never see the cause. You only see what it does, and work your way back.</>}
      />

      <div className="lesson">
        <h2>How a digit comes into the world</h2>
        <p>
          Tell yourself a story about where a digit comes from. First somebody decides on something you can&rsquo;t see: which digit it will be, how slanted, how thick the pen is. Then they write, and the hand trembles a little. What you get is the picture. The decisions remain hidden.
        </p>
        <p>In formulas, it&rsquo;s a story in two steps:</p>
        <MathBlock>{String.raw`z \sim \mathcal N(0, 1) \qquad\qquad x \sim \mathcal N\big(f(z),\ \sigma^2\big)`}</MathBlock>
        <p>
          z is the <strong>hidden cause</strong>, also called the <em>latent variable</em>. It always comes from the same simple bell curve. f turns it into a picture, and that&rsquo;s a network, the decoder. A bit of noise comes on top. If f is good, you can make new pictures: draw a z, put it in, done. And this time you know <em>where</em> to draw, because it was laid down from the start.
        </p>

        <h2>Two questions</h2>
        <ol>
          <li><strong>How likely is this picture under my story?</strong> You need that for training: turn f so that the real pictures become likely.</li>
          <li><strong>Which cause is behind this picture?</strong> You need that for the encoder: from the picture back to the code.</li>
        </ol>

        <PredictPrompt
          accent={VIOLET}
          prompt={<>In the lab, there&rsquo;s a world with a single hidden number and a single number that you see. You see a very large x, at the upper end. How exactly can you say what the cause was?</>}
          options={["Very exactly, it must have been a large z", "Not very exactly, because many large z lead to nearly the same x", "Not at all"]}
          nudge="Locked in. Move “you see x” up to 2 in the lab."
        />

        <LabFrame
          accent={VIOLET}
          tryThis={<>Let cases rain down and see how the points follow the curve. Then look at the violet curve on the left: which x are frequent? At last, move the orange line. It says which causes come into question for this x. When is the orange hill narrow, and when wide?</>}
          insight={<>In the middle, where the curve is steep, x gives the cause away quite well. At the ends, where it&rsquo;s flat, the hill gets wide. A z of 1.5 and a z of 2.5 look nearly the same from outside. And the violet curve has two humps, although the hidden number comes from a simple bell curve. A simple cause and a bent f are enough for complicated things.</>}
        >
          <HiddenCauseLab />
        </LabFrame>

        <h2>The sums</h2>
        <p>The picture x can come from any cause z. So add them all up, each weighted by how often it occurs. That answers the first question, and Bayes&rsquo; rule then answers the second:</p>
        <MathBlock>{String.raw`p(x) = \int p(z)\,p(x\mid z)\,dz \qquad\qquad p(z\mid x) = \frac{p(z)\,p(x\mid z)}{p(x)}`}</MathBlock>
        <CodeBlock setup={""} fromScratch={codeCause} />
        <CodeOutput>{outCause}</CodeOutput>

        <h2>Where it gets stuck</h2>
        <p>
          With one hidden number, that&rsquo;s done in a moment. Draw a few thousand causes and take the mean. But a picture needs perhaps 20 hidden numbers. Of a million causes drawn at random, not one produces anything like <em>this</em> picture. All the terms are practically 0, and the mean as well. You&rsquo;d have to look at the few causes that come into question. But you&rsquo;d only know those if you knew <M>{String.raw`p(z\mid x)`}</M>, and for that you need p(x).
        </p>
        <p>
          A vicious circle. The way out is as cheeky as it&rsquo;s clever: let a second network <strong>guess</strong> which causes come into question. That&rsquo;s the encoder. And then find a formula that says how good the guess is, without knowing the truth. It&rsquo;s on the <Link href={`${R}/the-bound`} style={link}>next page</Link>.
        </p>

        <Quiz
          accent={VIOLET}
          quick
          questions={[{
            q: <>In this story, what&rsquo;s the job of the noise that comes on top of f(z)?</>,
            options: ["It makes the pictures prettier", "It gives every x a chance above 0, so that you can say how likely it is", "It has none"],
            answer: 1,
            explain: <>Without noise, only the pictures that f can draw exactly would be possible. A real picture is never exactly among them, and its chance would be 0. Then you couldn&rsquo;t compare and couldn&rsquo;t train.</>,
          }]}
        />

        <Backlinks items={[{ label: "Bayes' rule", href: "/learn/math-foundations/bayes" }, { label: "Holes in the map", href: `${R}/holes-in-the-map` }]} />
      </div>

      <PrevNext prev={{ href: "/learn/autoencoders/holes-in-the-map", label: "Holes in the map" }} next={{ href: "/learn/autoencoders/the-bound", label: "The bound you can climb (ELBO)" }} />
    </article>
  );
}
