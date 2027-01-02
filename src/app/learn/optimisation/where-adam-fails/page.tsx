import Link from "next/link";
import { M } from "@/components/Math";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { PredictPrompt } from "@/components/PredictPrompt";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { OPTIM_SETUP } from "@/lib/runtimeSetup";
import facts from "@/data/optimFacts.json";
import { big, share } from "@/lib/say";
import { Facts } from "@/components/textDraw";
import { ForgetLab } from "@/components/labs/ForgetLab";

export const metadata = {
  title: "Where Adam goes wrong — Manifold",
  description:
    "A rare but important slope, forgotten before the next one comes: a small example where Adam walks to the worst possible place, and the repair called AMSGrad. Plus three everyday weaknesses, with measurements.",
};

const AMBER = "var(--c-data)";
const R = "/learn/optimisation";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const F = facts.fair.shallow as unknown as Record<string, { loss: number; acc: number; spread: number }>;
const codeForget = `def drift(keep_largest, b2, steps=3000):
    """The slope is +110 once in 100 steps and -1 otherwise. On average that's +0.11."""
    w, s, top = 0.0, 0.0, 0.0
    for t in range(1, steps + 1):
        g = 110.0 if t % 100 == 1 else -1.0
        s = b2 * s + (1 - b2) * g ** 2
        top = max(top, s)
        divisor = top if keep_largest else s
        w = w - 0.1 / np.sqrt(t) * g / np.sqrt(divisor)
        w = min(1.0, max(-1.0, w))           # the weight has to stay between -1 and 1
    return w

print("the average slope is positive, so the best place is -1")
for b2 in [0.9, 0.99, 0.999]:
    adam, ams = drift(False, b2), drift(True, b2)
    print(f"squares fade with {b2}:  Adam {adam:5.2f}   AMSGrad {ams:5.2f}")`;
const outForget = `the average slope is positive, so the best place is -1
squares fade with 0.9:  Adam  1.00   AMSGrad -0.31
squares fade with 0.99:  Adam -0.73   AMSGrad -0.95
squares fade with 0.999:  Adam -0.66   AMSGrad -0.70`;

export default function AdamFailsPage() {
  return (
    <article>
      <LessonHeader
        chips={["Optimisation", "Practitioner"]}
        title={<>Where Adam goes wrong</>}
        intro={<>The most popular optimiser in the world can walk steadily in the wrong direction, on a problem with a single weight. It isn&rsquo;t a bug. It&rsquo;s the price of forgetting.</>}
      />

      <div className="lesson">
        <h2>One loud voice, ninety-nine quiet ones</h2>
        <p>
          Take one weight that may lie between &minus;1 and 1. In 99 of 100 batches, its slope is &minus;1: &ldquo;go right a little&rdquo;. In one of 100 it&rsquo;s +110: &ldquo;go left, urgently!&rdquo;. Add it all up: <M>{String.raw`110 - 99 = 11`}</M>. On average the slope is positive, so the best place is on the left, at &minus;1.
        </p>
        <p>
          Such things happen. Think of a rare kind of example that matters a lot: one fraud among a hundred payments. The ninety-nine others all say the same thing, politely and wrongly.
        </p>

        <PredictPrompt
          accent={AMBER}
          prompt={<>Adam divides each slope by the usual size of the recent slopes. What does it do with the 110, and what with the many ones that follow?</>}
          options={["It gives the 110 its full weight", "It shrinks the 110 and lets the ones grow back", "It ignores the ones"]}
          nudge="Locked in. The lab shows where that leads."
        />

        <LabFrame
          accent={AMBER}
          tryThis={<>Start with 0.9 and see where Adam ends up. Then let the squares fade more slowly, up to 0.999. At which value does Adam turn round? Look at the third tile: how much of the large slope is left just before the next one comes?</>}
          insight={<>With 0.9, Adam walks to +1, the worst place there is. The 110 is divided by its own size and becomes one ordinary step to the left. After that, its square fades, the divisor shrinks, and 99 steps to the right get larger and larger. From 0.99 on, 37% of the large square is still there when the next one comes, and Adam goes the right way. AMSGrad goes the right way
            everywhere.</>}
        >
          <ForgetLab />
        </LabFrame>

        <h2>AMSGrad: never let the divisor shrink</h2>
        <p>
          The repair is one line. Besides the fading mean of the squares, keep the <strong>largest value it has ever had</strong>, and divide by that. Then a loud slope makes the steps small for good, and the quiet ones can&rsquo;t blow themselves up afterwards.
        </p>
        <p>
          It has a cost: like AdaGrad, it never forgets, so one crazy batch slows it down for ever. In ordinary training, people have found little difference between the two. In PyTorch it&rsquo;s the switch <code>amsgrad=True</code>. The more useful lesson is about the knob: <strong>if the important batches are rare, the squares must fade slowly</strong>, more slowly than
          the time between two of them. That&rsquo;s one reason why 0.999 is the usual value.
        </p>

        <CodeBlock setup={OPTIM_SETUP} fromScratch={codeForget} />
        <CodeOutput>{outForget}</CodeOutput>

        <h2>Three everyday weaknesses</h2>
        <ul>
          <li>
            <strong>It doesn&rsquo;t come to rest.</strong> Near the goal the slopes get small, but so does the divisor, and the steps stay about as large as the step size. So with Adam you nearly always <Link href={`${R}/warm-up-and-cooling`} style={link}>cool the step size down</Link>.
          </li>
          <li>
            <strong>It needs memory.</strong> Two extra numbers for each weight. A model of 4 gigabytes needs another 8 while it&rsquo;s being trained.
          </li>
          <li>
            <strong>The lowest training loss isn&rsquo;t always the best model.</strong> On our digits, with every optimiser at its best step size, it looked like this:
          </li>
        </ul>
        <Facts
          head={["Optimiser", "Training loss", "New digits read correctly", "Spread over 5 starts"]} nums={[1, 2, 3]} on={0}
          rows={[["adam", "Adam"], ["sgd", "plain descent"], ["momentum", "momentum"], ["adagrad", "AdaGrad"]].map(([k, n]) => [n, F[k].loss.toFixed(3), share(F[k].acc, 1), `${(F[k].spread * 100).toFixed(1)} points`])}
        />
        <p>
          Adam got the training loss down furthest. On new digits, plain descent and AdaGrad were just as good or a touch better, and all of that lies within the spread. You may read that &ldquo;Adam generalises worse&rdquo;. On some image tasks that has been found. Here you can&rsquo;t see it, and you can&rsquo;t see the opposite either. Measure it on your job.
        </p>

        <Callout color={AMBER} title="Don't be afraid of it">
          <p style={{ marginBottom: 0 }}>
            Every optimiser has a landscape that breaks it. That&rsquo;s no reason not to use it. But if training does something strange, it helps to know <em>which</em> strange things your optimiser is able to do.
          </p>
        </Callout>
      </div>

      <PrevNext prev={{ href: "/learn/optimisation/adamw", label: "Weight decay, done right" }} next={{ href: "/learn/optimisation/ada-names", label: "AdaGrad, Adam, AdaBoost" }} />
    </article>
  );
}
