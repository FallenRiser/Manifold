import Link from "next/link";
import { M, MathBlock } from "@/components/Math";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { PredictPrompt } from "@/components/PredictPrompt";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { Backlinks } from "@/components/Backlinks";
import { OPTIM_SETUP } from "@/lib/runtimeSetup";
import facts from "@/data/optimFacts.json";
import { big, share } from "@/lib/say";
import { PerWeightLab } from "@/components/labs/PerWeightLab";

export const metadata = {
  title: "Often and rarely used weights — Manifold",
  description:
    "AdaGrad gives every weight a step size of its own: the more slope a weight has already seen, the smaller its steps. Made for rare words and rare features, with one flaw that shows after a while.",
};

const AMBER = "var(--c-data)";
const R = "/learn/optimisation";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const r = String.raw;
const F = facts.rare as unknown as Record<string, [number, number, number]>;
const codeAda = `# Two weights. The first has a slope in every step, the second only in every 20th.
rng = np.random.default_rng(0)
truth = np.array([1.0, 1.0])

def train(adapt, step_size, steps=400):
    w = np.zeros(2)
    total = np.zeros(2)                       # sum of squared slopes, one for each weight
    for step in range(steps):
        x = np.array([1.0, 1.0 if step % 20 == 0 else 0.0])
        slope = (x @ w - x @ truth) * x
        if adapt:
            total = total + slope ** 2
            w = w - step_size * slope / (np.sqrt(total) + 1e-8)
        else:
            w = w - step_size * slope
    return w

print("goal:             ", truth)
print("plain, step 0.05: ", train(False, 0.05).round(2))
print("AdaGrad, step 0.5:", train(True, 0.5).round(2))`;
const outAda = `goal:              [1. 1.]
plain, step 0.05:  [1.01 0.66]
AdaGrad, step 0.5: [1. 1.]`;

export default function AdaGradPage() {
  return (
    <article>
      <LessonHeader
        chips={["Optimisation", "Core idea"]}
        title={<>Often and rarely used weights</>}
        intro={<>The weight for the word <em>the</em> gets a push in every batch. The weight for <em>goalie</em> waits for hours until the word turns up, and then it gets the same small push as everybody else. That isn&rsquo;t fair.</>}
      />

      <div className="lesson">
        <h2>One step size isn&rsquo;t enough</h2>
        <p>
          So far, all weights shared one step size. Think of a model that reads texts, with one weight for each word. <em>The</em> is in every batch. Its weight has been pushed ten thousand times and is long where it belongs. It should take small, careful steps. <em>Goalie</em> has come up five times. We know very little about its weight, so when the word finally appears,
          it should take a <em>big</em> step.
        </p>
        <p>
          <strong>AdaGrad</strong> does that. For each weight it adds up the squares of all slopes so far, and divides the step by the root of that sum:
        </p>
        <MathBlock>{r`s \leftarrow s + g^2, \qquad w \leftarrow w - \frac{\eta}{\sqrt{s}}\;g`}</MathBlock>
        <p>
          Everything here is done for each weight on its own. A weight that has already been pushed a lot has a large <M>s</M> and takes small steps. A weight that&rsquo;s hardly been touched has a small <M>s</M> and takes large ones. The squares make sure that pushes to the left and to the right both count. (In a program, a tiny number is added
          below, so that you never divide by zero.)
        </p>

        <PredictPrompt
          accent={AMBER}
          prompt={<><em>The</em> has been in 200 batches, <em>goalie</em> in 4 of them. How much larger is the next step for <em>goalie</em> with AdaGrad?</>}
          options={["The same size", "About 7 times", "50 times"]}
          nudge="Locked in. The lab opens with exactly these numbers. Switch it to AdaGrad."
        />

        <LabFrame
          accent={AMBER}
          tryThis={<>Look at both words with plain descent first. How far can each weight have moved after 200 batches? Then switch to AdaGrad. After that, let the rare word come up only in every 200th batch, and go to 1,000 batches. And watch the step of <em>the</em>: does it ever stop shrinking?</>}
          insight={<>With plain descent, both words take the same steps, so <em>the</em> gets 50 times as far. With AdaGrad, the rare word&rsquo;s step is 7.1 times as large, the root of 50, and <em>the</em> is only 9.7 times ahead. But the step of <em>the</em> keeps shrinking: 0.100 at first, 0.007 after 200 batches, 0.003 after 1,000. It never recovers.</>}
        >
          <PerWeightLab />
        </LabFrame>

        <h2>What it&rsquo;s worth</h2>
        <p>
          I built 6,000 small texts from 2,000 words, some of them common and most of them rare, and let a straight-line model find out which words matter. After a single walk through the texts, with the best step size for each optimiser, plain descent sorted {share(F.sgd[2], 1)} of new texts correctly, and AdaGrad {share(F.adagrad[2], 1)}. The loss went from {F.sgd[1].toFixed(3)} to{" "}
          {F.adagrad[1].toFixed(3)}. That&rsquo;s what it gains from treating each word according to its history.
        </p>

        <CodeBlock setup={OPTIM_SETUP} fromScratch={codeAda} />
        <CodeOutput>{outAda}</CodeOutput>
        <p>Both weights should become 1. With plain descent, the common one is there, and the rare one has made it only a part of the way. With AdaGrad, both are close.</p>

        <h2>The flaw</h2>
        <p>
          The sum <M>s</M> only ever grows. So all steps get smaller and smaller, whether you&rsquo;ve arrived or not. In a simple bowl that&rsquo;s even useful, because it brings the ball to rest. In a long training run through changing country, AdaGrad runs out of breath: it takes tiny steps because of slopes it saw a week ago. The{" "}
          <Link href={`${R}/rmsprop`} style={link}>next page</Link> repairs that.
        </p>

        <Callout color={AMBER} title="When to reach for it">
          <p style={{ marginBottom: 0 }}>
            Counted words, recommendations, clicks: whenever the inputs are mostly zeros and some of them are rare, AdaGrad is still an excellent choice, and it&rsquo;s easy to tune. For deep networks, take one of its descendants.
          </p>
        </Callout>

        <Backlinks items={[{ label: "Why most words are rare", href: "/learn/text-as-numbers/a-wide-empty-table" }, { label: "The embedding layer", href: "/learn/text-as-numbers/the-embedding-layer" }]} />
      </div>

      <PrevNext prev={{ href: "/learn/optimisation/momentum-by-hand", label: "Momentum by hand" }} next={{ href: "/learn/optimisation/rmsprop", label: "Forgetting the old" }} />
    </article>
  );
}
