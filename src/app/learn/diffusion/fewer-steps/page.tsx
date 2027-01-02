import Link from "next/link";
import { M, MathBlock } from "@/components/Math";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { PredictPrompt } from "@/components/PredictPrompt";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { Quiz } from "@/components/Quiz";
import { Backlinks } from "@/components/Backlinks";
import facts from "@/data/diffFacts.json";
import { big, share } from "@/lib/say";
import { Facts } from "@/components/textDraw";
import { StepsBackLab } from "@/components/labs/StepsBackLab";

export const metadata = {
  title: "Fewer steps — Manifold",
  description:
    "DDIM and friends: skipping steps by jumping along a fixed path instead of rolling dice, why the same noise then always gives the same picture, how quality falls from 200 steps to 1, and how models with one to four steps are made.",
};

const VIOLET = "var(--c-dimred)";
const R = "/learn/diffusion";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const Q = facts.steps as unknown as { steps: number[]; "with fresh dice": { clear: number; far: number }[]; "always the same path": { clear: number; far: number }[] };
const codeSkip = `import numpy as np

rng = np.random.default_rng(0)
n, spread = 200, 0.2                                        # two clusters at -2 and +2 again, with the ideal guess
left = np.concatenate([[1.0], np.cos((np.arange(1, n + 1) / n + 0.008) / 1.008 * np.pi / 2) ** 2]).clip(1e-4, 1)
def ideal(x, a):
    m, v = 2 * np.sqrt(a), a * spread ** 2 + 1 - a
    return np.sqrt(1 - a) * (x - m * np.tanh(m * x / v)) / v

def draw(x, steps, dice):
    stops = np.linspace(n, 0, steps + 1).round().astype(int)
    for now, then in zip(stops, stops[1:]):
        A, B = left[now], left[then]
        noise = ideal(x, A)
        clean = (x - np.sqrt(1 - A) * noise) / np.sqrt(A)
        s = dice * np.sqrt((1 - B) / (1 - A) * (1 - A / B))
        x = np.sqrt(B) * clean + np.sqrt(1 - B - s * s) * noise + s * rng.normal(size=x.size)
    return x

start = rng.normal(size=20_000)
print("steps   with dice: spread of a cluster   without dice   (wanted 0.20)")
for steps in [200, 20, 10, 5, 2, 1]:
    a, b = draw(start, steps, 1.0), draw(start, steps, 0.0)
    print(f"{steps:5}   {a[a > 0].std():26.2f}   {b[b > 0].std():12.2f}")
print("the same noise twice, without dice:", draw(start[:3], 20, 0.0).round(2), draw(start[:3], 20, 0.0).round(2))`;
const outSkip = `steps   with dice: spread of a cluster   without dice   (wanted 0.20)
  200                         0.19           0.19
   20                         0.16           0.18
   10                         0.14           0.16
    5                         0.15           0.16
    2                         0.58           0.57
    1                         0.02           0.02
the same noise twice, without dice: [ 1.75 -1.75  1.97] [ 1.75 -1.75  1.97]`;

export default function FewerStepsPage() {
  return (
    <article>
      <LessonHeader
        chips={["Diffusion & flows", "Practitioner"]}
        title={<>Fewer steps</>}
        intro={<>Two hundred looks at the network for a single picture. A GAN needs one. Where can you save, and what does it cost?</>}
      />

      <div className="lesson">
        <h2>Skipping steps</h2>
        <p>
          The network was trained for any step t. So nobody forces you to visit all of them on the way back. You can go from step 200 to 180, then to 160, and so on: guess the noise, look behind it, and put the same noise back in, but <em>less</em> of it, as much as belongs to the step you&rsquo;re jumping to:
        </p>
        <MathBlock>{String.raw`x_s = \sqrt{\bar\alpha_s}\;\hat x_0 + \sqrt{1-\bar\alpha_s}\;\varepsilon_\theta(x_t, t) \qquad s < t`}</MathBlock>
        <p>
          Look closely: there are <strong>no dice</strong> in it. The same noise at the start always leads to the same picture. This way of drawing is called DDIM. The only chance is in the start, and after that, it goes along a fixed path.
        </p>

        <PredictPrompt
          accent={VIOLET}
          prompt={<>From 200 steps down to 16. How much worse do the little digits get, without dice on the way?</>}
          options={["Hardly at all", "About half of them become unreadable", "They all turn into the same digit"]}
          nudge="Locked in. The lab has the measured curve, and eight live pictures below the slider."
        />

        <LabFrame
          accent={VIOLET}
          tryThis={<>Go from 1 step upwards and watch the eight pictures. They start from the same noise each time. From which number of steps on do you no longer see a difference? Then compare the two curves: who copes better with few steps, dice or no dice?</>}
          insight={<>Both curves are flat from about 4 steps on. With fresh dice, {share(Q["with fresh dice"][2].clear, 1)} of the digits are clearly recognised at 4 steps and {share(Q["with fresh dice"][6].clear, 1)} at 200. On the fixed path, it&rsquo;s {share(Q["always the same path"][2].clear, 1)} and {share(Q["always the same path"][6].clear, 1)}. Below 4 steps, both fall, and with a single step they&rsquo;re the same, {share(Q["with fresh dice"][0].clear, 1)}: one jump gives a blurred average. Fresh dice give about ten points more clear digits at every number of steps. And oddly, more steps don&rsquo;t help: 200 are a little worse than 4.</>}
        >
          <StepsBackLab />
        </LabFrame>

        <CodeBlock setup={""} fromScratch={codeSkip} />
        <CodeOutput>{outSkip}</CodeOutput>
        <p>
          But &ldquo;clearly recognised&rdquo; isn&rsquo;t everything. A second measure compares the whole collection with real digits: the Fr&eacute;chet distance between their features, where lower means closer. There, the fixed path wins from 4 steps on: {Q["always the same path"][4].far.toFixed(2)} against {Q["with fresh dice"][4].far.toFixed(2)} at 16 steps. The dice make each single digit a little more decisive, while the fixed path makes the collection as a whole more like the real one. On one thing, both measures agree: 16 steps are as good as 200, and that&rsquo;s more than twelve times faster.
        </p>

        <h2>What else you get from the fixed path</h2>
        <ul>
          <li><strong>The noise becomes an address.</strong> Each picture belongs to one noise and vice versa. Walk from one noise to another and the picture changes gradually, <Link href="/learn/gans/pictures" style={link}>as with a GAN</Link>.</li>
          <li><strong>You can walk backwards.</strong> From a real photo to its noise, change something in the order, and forwards again. That way, a photo can be edited without losing it.</li>
          <li><strong>You can calculate better.</strong> The path is the solution of a <em>differential equation</em>. For that, there are methods that are 300 years old and very good. Instead of always going straight ahead, they look at how the path bends. With them, about 15 to 25 steps are enough for large pictures.</li>
        </ul>

        <h2>One to four steps</h2>
        <p>
          For even fewer, you need another training. The idea is that of a <Link href="/learn/large-language-models/a-small-student" style={link}>student and a teacher</Link>: the teacher goes two small steps, and the student learns to do them in one. Then the student becomes the teacher, and so on: 64, 32, 16, 8, 4. Or the student learns directly to jump from any place on the path to its end. Often a GAN&rsquo;s detective watches over it as well, so that the pictures don&rsquo;t get blurred. The price is a bit of variety and an extra training.
        </p>
        <Facts
          head={["Steps", "Typical use"]}
          rows={[["200 to 1,000", "the original way, today only for comparison"], ["15 to 50", "the normal case, with a good method"], ["4 to 8", "a trained student, for quick drafts"], ["1", "a student with a detective, live while you type"]]}
        />

        <Quiz
          accent={VIOLET}
          quick
          questions={[{
            q: <>You want to compare two orders, &ldquo;a red house&rdquo; and &ldquo;a blue house&rdquo;. How do you make sure that only the order makes the difference?</>,
            options: ["Make many pictures and pick two similar ones", "Start both from the same noise and use a path without dice", "Use more steps"],
            answer: 1,
            explain: <>Then everything that chance decides is the same in both: layout, light, angle. That&rsquo;s what the &ldquo;seed&rdquo; in picture generators is for.</>,
          }]}
        />

        <Backlinks items={[{ label: "From noise to a picture", href: `${R}/from-noise` }, { label: "Walking downhill in steps", href: "/learn/math-foundations/gradient-descent" }]} />
      </div>

      <PrevNext prev={{ href: "/learn/diffusion/from-noise", label: "From noise to a picture" }} next={{ href: "/learn/diffusion/one-jump", label: "One step instead of fifty" }} />
    </article>
  );
}
