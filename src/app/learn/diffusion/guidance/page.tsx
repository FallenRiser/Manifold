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
import { PushLabelLab } from "@/components/labs/PushLabelLab";
import { NotThisLab } from "@/components/labs/NotThisLab";

export const metadata = {
  title: "Pushing towards a label — Manifold",
  description:
    "Classifier-free guidance: train with and without the label, guess twice, and exaggerate the difference. What the guidance scale does to accuracy and variety, live on three overlapping clouds and on digits, and how a negative prompt works.",
};

const VIOLET = "var(--c-dimred)";
const R = "/learn/diffusion";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const Q = facts.push as unknown as { push: number[]; rows: Record<string, number>[] };
const C = facts.clouds as unknown as Record<string, { "own cloud": number; spread: number }>;
const codePush = `import numpy as np

rng = np.random.default_rng(0)
# Two overlapping kinds of things on a line: kind A around -1, kind B around +1, both with spread 1.
n, mid = 100, {"A": -1.0, "B": 1.0}
left = np.concatenate([[1.0], np.cos((np.arange(1, n + 1) / n + 0.008) / 1.008 * np.pi / 2) ** 2]).clip(1e-4, 1)
one = lambda x, a, m: np.sqrt(1 - a) * (x - m * np.sqrt(a))                    # the ideal guess for one kind
def any_kind(x, a):                                                            # ... and without an order
    b = 1 / (1 + np.exp(-2 * np.sqrt(a) * x))
    return b * one(x, a, 1.0) + (1 - b) * one(x, a, -1.0)

def draw(kind, push, count=20_000):
    x = rng.normal(size=count)
    for t in range(n, 0, -1):
        A, B = left[t], left[t - 1]
        with_order, without = one(x, A, mid[kind]), any_kind(x, A)
        noise = with_order + push * (with_order - without)                     # exaggerate the difference
        x = np.sqrt(B) * (x - np.sqrt(1 - A) * noise) / np.sqrt(A) + np.sqrt(1 - B) * noise
    return x

for push in [0, 1, 3, 7]:
    x = draw("B", push)
    sure = 1 / (1 + np.exp(-2 * x))                                            # how clearly is it a B?
    print(f"push {push}: middle {x.mean():.2f}, spread {x.std():.2f}, clearly a B (over 90% sure): {(sure > 0.9).mean():.0%}")`;
const outPush = `push 0: middle 0.99, spread 0.98, clearly a B (over 90% sure): 46%
push 1: middle 1.60, spread 0.76, clearly a B (over 90% sure): 74%
push 3: middle 2.33, spread 0.58, clearly a B (over 90% sure): 100%
push 7: middle 3.23, spread 0.49, clearly a B (over 90% sure): 100%`;

export default function GuidancePage() {
  return (
    <article>
      <LessonHeader
        chips={["Diffusion & flows", "Core idea"]}
        title={<>Pushing towards a label</>}
        intro={<>&ldquo;Paint a four.&rdquo; The model paints something that could be a four. Now ask it a second time without the order, and exaggerate the difference. Suddenly, it&rsquo;s unmistakably a four.</>}
      />

      <div className="lesson">
        <h2>Two guesses instead of one</h2>
        <p>
          Giving the network a label is easy. It&rsquo;s a further input, like the time. The model then paints fours when you order fours. But often only half-heartedly: some look like a nine. In the training data, there are such fours after all.
        </p>
        <p>Now the trick that every picture generator uses. During training, leave the label out <strong>one time in ten</strong>. So a single network learns both: painting with an order, and painting just anything. When drawing, ask it twice at each step and compare:</p>
        <MathBlock>{String.raw`\tilde\varepsilon = \underbrace{\varepsilon_\theta(x_t, t, y)}_{\text{with the order}} + w\,\big(\varepsilon_\theta(x_t, t, y) - \underbrace{\varepsilon_\theta(x_t, t)}_{\text{without}}\big)`}</MathBlock>
        <p>
          The difference in the bracket says: &ldquo;that&rsquo;s what&rsquo;s special about a four.&rdquo; And w exaggerates precisely that. With w = 0, it&rsquo;s the ordinary drawing. The method is called <em>classifier-free guidance</em>, and w is the slider that&rsquo;s called &ldquo;guidance&rdquo; or &ldquo;CFG&rdquo; in many programs. (Careful: some count from 1. Their 7.5 is our 6.5.)
        </p>

        <PredictPrompt
          accent={VIOLET}
          prompt={<>You push harder and harder. The samples fit the order better and better. What do you pay for it?</>}
          options={["Nothing but computing time", "Variety: the samples become more and more alike", "They get blurred"]}
          nudge="Locked in. Watch the size of the cloud in the lab."
        />

        <LabFrame
          accent={VIOLET}
          tryThis={<>Order the orange cloud and move the push from 0 to 10. Look at two things: how many points could just as well be of another colour? And how large is the cloud still, compared with the pale circles? At which push would you stop?</>}
          insight={<>Without a push, 91% of the orange points lie nearest to their own cloud, with a spread of 0.44, close to the real 0.50. At a push of 1, all but one of the 240 do, and the spread is 0.32. After that, there&rsquo;s nothing left to gain, only to lose. At 2, the spread is 0.25, half the real cloud, and at 10, it&rsquo;s 0.09. So stop at about 1: every point fits, and the cloud keeps two thirds of its size.</>}
        >
          <PushLabelLab />
        </LabFrame>

        <CodeBlock setup={""} fromScratch={codePush} />
        <CodeOutput>{outPush}</CodeOutput>
        <p>The points don&rsquo;t only move closer together. They move <strong>away from the other kind</strong>, out to where a real B hardly ever is. It&rsquo;s like a caricature: what sets it apart from the others gets exaggerated.</p>

        <h2>Measured on digits</h2>
        <Facts
          head={["Push w", "Fits the order", "Clearly recognised", "Variety against real digits", "Distance to real ones"]}
          nums={[1, 2, 3, 4]}
          rows={Q.push.map((w, i) => [String(w), share(Q.rows[i]["as ordered"]), share(Q.rows[i].clear), share(Q.rows[i].variety), Q.rows[i].far.toFixed(1)])}
        />
        <p>
          On digits, it&rsquo;s the same story. Even without a push, {share(Q.rows[0]["as ordered"])} fit the order, and a push of 0.5 gets nearly all the rest. Clearly recognised digits go from {share(Q.rows[0].clear)} to {share(Q.rows[1].clear)}. Variety falls all the way, from {share(Q.rows[0].variety)} of the real digits&rsquo; variety to {share(Q.rows[5].variety)} at 8. And the distance to real digits is best at 0.5, with {Q.rows[1].far.toFixed(2)} against {Q.rows[0].far.toFixed(2)} without a push. Then it grows quickly, to {Q.rows[5].far.toFixed(1)} at 8, because every digit has become a caricature of its kind. Many picture programs default to 7.5, our 6.5, but their models and orders are far richer. For these small digits, a gentle half is the sweet spot.
        </p>

        <h2>&ldquo;Not like this&rdquo;</h2>
        <p>
          Nobody says that the second guess has to be &ldquo;without an order&rdquo;. Put in something that you <em>don&rsquo;t</em> want, and you get pushed away from it. Picture programs call that a <strong>negative prompt</strong>: &ldquo;blurred, six fingers&rdquo;.
        </p>
        <LabFrame
          accent={VIOLET}
          tryThis={<>Order a 4 with a push of 2. Then add: not a 9. What changes at the top of the fours? Try 3 and not 8, or 1 and not 7. And what happens at a push of 8?</>}
          insight={<>Order a 4 with a push of 2, and a classifier already reads all 60 of them as fours, so there&rsquo;s no 9 left to remove. What &ldquo;not a 9&rdquo; changes is the shape. The fours lose ink in the upper middle, where a 9 would close its loop, and about one pixel in ten changes clearly. With 1 and not 7, the top of the stroke gets thinner and the foot heavier. A quarter of the pixels change, and 3 of the 60 are no longer read as ones. At a push of 8, the changes grow further: a caricature of &ldquo;not that&rdquo;.</>}
        >
          <NotThisLab />
        </LabFrame>

        <Quiz
          accent={VIOLET}
          quick
          questions={[{
            q: <>With the order, the network guesses a noise of 0.8 at one pixel, and without it, 0.5. What&rsquo;s used with w = 3?</>,
            options: ["1.1", "1.7", "2.4"],
            answer: 1,
            explain: <>0.8 + 3 &middot; (0.8 &minus; 0.5) = 1.7. That&rsquo;s far beyond both guesses, which is why pixels can run out of their range when you push hard. Then colours get garish.</>,
          }]}
        />

        <Backlinks items={[{ label: "On request (GANs)", href: "/learn/gans/on-request" }, { label: "Preferences", href: "/learn/large-language-models/preferences" }]} />
      </div>

      <PrevNext prev={{ href: "/learn/diffusion/small-pictures", label: "Training on small pictures" }} next={{ href: "/learn/diffusion/a-small-space", label: "Working in a small space" }} />
    </article>
  );
}
