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
import { RuinSpeedLab } from "@/components/labs/RuinSpeedLab";

export const metadata = {
  title: "How fast to ruin it — Manifold",
  description:
    "Noise schedules: evenly growing noise against a cosine. In how many steps there is really something to learn, what it changes for small digits, why large pictures need more noise, and what must be left at the very end.",
};

const VIOLET = "var(--c-dimred)";
const R = "/learn/diffusion";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const Q = facts.targets as unknown as Record<string, { clear: number; far: number }> & { "left at the end": Record<string, number>; "half gone after": Record<string, number> };
const codeSpeed = `import numpy as np

n = 1000
t = np.arange(1, n + 1) / n
even = np.cumprod(1 - np.linspace(0.0001, 0.02, n))
f = np.cos((t + 0.008) / 1.008 * np.pi / 2) ** 2
cosine = f / np.cos(0.008 / 1.008 * np.pi / 2) ** 2

for name, left in [("even", even), ("cosine", cosine)]:
    half = np.argmax(left < 0.5) + 1
    dead = (left < 0.05).mean()
    print(f"{name:7} half gone after step {half}, practically only noise in {dead:.0%} of the steps, left at the end {max(left[-1], 0):.1e}")

# Large pictures: neighbouring pixels say nearly the same, so noise averages out
rng = np.random.default_rng(0)
for size in [8, 64, 256]:
    noise = rng.normal(size=(size, size))
    small = noise.reshape(8, size // 8, 8, size // 8).mean(axis=(1, 3))        # what you see from far away
    print(f"{size:3} pixels wide: noise seen from far away has the spread {small.std():.3f}")`;
const outSpeed = `even    half gone after step 260, practically only noise in 46% of the steps, left at the end 4.0e-05
cosine  half gone after step 497, practically only noise in 14% of the steps, left at the end 3.7e-33
  8 pixels wide: noise seen from far away has the spread 0.912
 64 pixels wide: noise seen from far away has the spread 0.129
256 pixels wide: noise seen from far away has the spread 0.028`;

export default function HowFastPage() {
  return (
    <article>
      <LessonHeader
        chips={["Diffusion & flows", "Practitioner"]}
        title={<>How fast to ruin it</>}
        intro={<>If the picture is gone after a third of the steps, the network practises on pure noise for the rest of the time. It learns nothing there, except patience.</>}
      />

      <div className="lesson">
        <h2>The time table of ruin</h2>
        <p>
          How much noise comes in which step is up to you. The list of the &beta;s is called the <strong>noise schedule</strong>. The first models took the obvious one: small steps at the beginning, then evenly larger and larger ones. The end result is the same, pure noise. But on the way, there&rsquo;s a difference.
        </p>

        <PredictPrompt
          accent={VIOLET}
          prompt={<>With evenly growing steps, in how many of 200 steps is there really something to learn, so neither practically clean nor practically pure noise?</>}
          options={["In nearly all of them", "In not even half", "In about 20"]}
          nudge="Locked in. The lab counts them for both schedules."
        />

        <LabFrame
          accent={VIOLET}
          tryThis={<>Look at the film strip of the even schedule. From which picture on is it only noise? Then switch to the cosine. Which strip shows more <em>different</em> stages? Compare the numbers at the bottom.</>}
          insight={<>With evenly growing steps, only 94 of the 200 steps lie between 5% and 95%. After step 108, the picture is practically gone, and the remaining 92 steps show nothing but noise. Along the cosine, it&rsquo;s 144 steps, and half of the picture is gone exactly at half-time, at step 100.</>}
        >
          <RuinSpeedLab />
        </LabFrame>

        <CodeBlock setup={""} fromScratch={codeSpeed} />
        <CodeOutput>{outSpeed}</CodeOutput>

        <h2>Does it matter for the result?</h2>
        <Facts
          head={["Little digits, 50 steps back", "Clearly recognised", "Distance to real ones"]}
          nums={[1, 2]}
          rows={[["evenly growing noise", share(Q["noise, even"].clear), Q["noise, even"].far.toFixed(2)], ["cosine", share(Q["noise, cosine"].clear), Q["noise, cosine"].far.toFixed(2)]]}
        />
        <p>
          On the little digits, the cosine wins, but only a little: {share(Q["noise, cosine"].clear, 1)} clearly recognised against {share(Q["noise, even"].clear, 1)}, and a distance of {Q["noise, cosine"].far.toFixed(2)} against {Q["noise, even"].far.toFixed(2)}. With evenly growing noise, half of the picture is gone after {Q["half gone after"].even} steps. Along the cosine, that takes {Q["half gone after"].cosine}. For 8 by 8 pixels, wasting steps on pure noise costs little. The larger the picture, the more it matters, as the next section shows.
        </p>

        <h2>Large pictures need more noise</h2>
        <p>
          Look at the last lines of the output. If you look at a noisy picture from far away, the noise averages out, the more so the larger the picture is. In a photo with 1,024 by 1,024 pixels, you still recognise the cat when small digits would long have been drowned. So the same schedule that suits small pictures leaves far too much in large ones. The remedy is simple: ruin large pictures <strong>faster</strong>, shift the whole curve to the left.
        </p>

        <h2>Nothing may be left at the end</h2>
        <p>
          In use, you start with <em>pure</em> noise. In training, the last step had perhaps still 0.5% of the picture in it. That sounds like nothing, but the network notices it: the mean brightness still shines through. So it learns to trust it. In use, the mean brightness of pure noise is always medium. The result was a famous fault: some models could paint neither a black night nor a white wall. Everything came out in medium grey. Since then, people make sure that the last step really has nothing left.
        </p>

        <Quiz
          accent={VIOLET}
          quick
          questions={[{
            q: <>You take a model made for 64 by 64 pixels and train it on 512 by 512, with the same schedule. The pictures have good details, but the composition is chaotic: three arms, two horizons. Why?</>,
            options: ["Too few weights", "In large pictures, the rough shape was never really hidden during training, so the network hardly learned to make it up", "Too little training"],
            answer: 1,
            explain: <>It learned: &ldquo;the rough shape is always there already&rdquo;. In use, it isn&rsquo;t, and nobody makes a plan. More noise in training forces it to learn that as well.</>,
          }]}
        />

        <Backlinks items={[{ label: "Warm-up and cooling", href: "/learn/optimisation/warm-up-and-cooling" }, { label: "Jumping to any step", href: `${R}/any-step` }]} />
      </div>

      <PrevNext prev={{ href: "/learn/diffusion/any-step", label: "Jumping to any step" }} next={{ href: "/learn/diffusion/undoing-one-step", label: "Learning to undo one step" }} />
    </article>
  );
}
