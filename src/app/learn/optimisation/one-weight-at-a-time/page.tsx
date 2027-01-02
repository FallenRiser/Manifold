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
import { OneByOneLab } from "@/components/labs/OneByOneLab";

export const metadata = {
  title: "One weight at a time — Manifold",
  description:
    "Coordinate descent solves for one weight while the others stand still. No step size, no slope to tune, and unbeatable for the lasso, where it finds exact zeros. It gets stuck in the mud only when features overlap.",
};

const AMBER = "var(--c-data)";
const R = "/learn/optimisation";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const r = String.raw;
const codeOneByOne = `# A line with 5 features. Two of them overlap a lot. Lasso penalty: 0.1.
rng = np.random.default_rng(0)
n = 200
X = rng.normal(size=(n, 5))
X[:, 1] = 0.9 * X[:, 0] + 0.4 * X[:, 1]
X = X / np.sqrt((X ** 2).mean(axis=0))
y = X @ np.array([3.0, 0.0, -2.0, 0.0, 0.0]) + rng.normal(size=n)

def shrink(value, amount):
    """Move towards zero by amount, and stay at zero if you get there."""
    return np.sign(value) * max(abs(value) - amount, 0)

w = np.zeros(5)
for sweep in range(1, 7):
    for j in range(5):
        # What's left to explain, if feature j weren't there?
        rest = y - X @ w + X[:, j] * w[j]
        # The best weight for feature j alone, straight away. No step size.
        w[j] = shrink(X[:, j] @ rest / n, 0.1)
    print(f"sweep {sweep}: {w.round(3)}")`;
const outOneByOne = `sweep 1: [ 2.902 -0.    -1.936  0.     0.   ]
sweep 2: [ 2.952  0.    -1.937  0.     0.   ]
sweep 3: [ 2.953  0.    -1.937  0.     0.   ]
sweep 4: [ 2.953  0.    -1.937  0.     0.   ]
sweep 5: [ 2.953  0.    -1.937  0.     0.   ]
sweep 6: [ 2.953  0.    -1.937  0.     0.   ]`;

export default function OneByOnePage() {
  return (
    <article>
      <LessonHeader
        chips={["Optimisation", "Core idea"]}
        title={<>One weight at a time</>}
        intro={<>Forget the slope for a moment. Hold all weights still except one, and put that one exactly where it&rsquo;s best. Then take the next. Round and round, until nothing moves.</>}
      />

      <div className="lesson">
        <h2>Many small easy problems</h2>
        <p>
          Finding the best million weights at once is hard. Finding the best <em>single</em> weight, while all others stay as they are, is often so easy that there&rsquo;s a formula for it. <strong>Coordinate descent</strong> makes use of that. It goes through the weights one by one, solves for each exactly, and starts again from the front.
        </p>
        <p>There&rsquo;s no step size, because every move goes straight to the best place along its line.</p>

        <PredictPrompt
          accent={AMBER}
          prompt={<>Two weights influence the loss completely independently of each other. How many rounds does coordinate descent need?</>}
          options={["One", "Two", "It gets closer for ever"]}
          nudge="Locked in. Set the overlap in the lab to 0."
        />

        <LabFrame
          accent={AMBER}
          tryThis={<>Start with an overlap of 0 and count the rounds. Then raise it: 0.3, 0.6, 0.9, 0.98. How does the staircase change? Why does it become so slow, although every single move is perfect?</>}
          insight={<>Without overlap, one round is enough. At 0.6 it takes 4, at 0.9 it takes 14, and at 0.98 it takes 50. Each round leaves the square of the overlap: at 0.9 that&rsquo;s 81% of the distance. The valley then lies crosswise, and you may only move along the axes. Every step is the best one possible, and tiny.</>}
        >
          <OneByOneLab />
        </LabFrame>

        <h2>Where it&rsquo;s unbeatable: the lasso</h2>
        <p>
          The <Link href="/learn/regularized-regression/the-lasso" style={link}>lasso</Link> has a penalty with a kink at 0, <M>{r`\lambda|w|`}</M>. Slopes have a hard time there. But for a single weight, the best place has a simple formula: work out the weight without the penalty, move it towards zero by <M>{r`\lambda`}</M>, and if it would cross zero, leave it at zero.
        </p>
        <p>
          So you get weights that are <em>exactly</em> 0, with no rounding. And most of them stay there, so later rounds can skip them. On a problem with 200 features of which 10 matter, coordinate descent needed {facts.onebyone.sweeps} rounds, and a descent with whole steps {facts.onebyone["whole steps"]} steps for the same result. A round costs about as much as a step.
        </p>

        <CodeBlock setup={OPTIM_SETUP} fromScratch={codeOneByOne} />
        <CodeOutput>{outOneByOne}</CodeOutput>
        <p>
          The true weights are 3, 0, &minus;2, 0, 0. After three rounds, nothing moves any more. The three useless features are at exactly 0, and the other two are a bit too small, because the penalty pulls them.
        </p>

        <h2>Where you&rsquo;ve already used it</h2>
        <ul>
          <li><code>Lasso</code> and <code>ElasticNet</code> in scikit-learn work this way.</li>
          <li>So does the solver behind <code>LinearSVC</code>, one training example at a time.</li>
          <li>The <Link href="/learn/support-vector-machines/solving-it-smo" style={link}>SMO algorithm</Link> for support vector machines takes <em>two</em> at a time, because a single one isn&rsquo;t allowed to move alone.</li>
          <li>And <Link href="/learn/k-means/assign-and-update" style={link}>k-means</Link> does it with two blocks: first all the memberships with fixed centres, then all the centres with fixed memberships.</li>
        </ul>

        <Callout color={AMBER} title="Why not for neural networks?">
          <p style={{ marginBottom: 0 }}>
            Backpropagation gives you the slopes of <em>all</em> weights for about the price of one. If you then moved a single weight, you&rsquo;d throw away nearly everything you paid for. Coordinate descent pays off when changing one weight is much cheaper than changing all.
          </p>
        </Callout>

        <Backlinks items={[{ label: "The lasso", href: "/learn/regularized-regression/the-lasso" }]} />
      </div>

      <PrevNext prev={{ href: "/learn/optimisation/using-curvature", label: "Using the curvature" }} next={{ href: "/learn/optimisation/warm-up-and-cooling", label: "Warm up, then cool down" }} />
    </article>
  );
}
