import Link from "next/link";
import { M, MathBlock } from "@/components/Math";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { PredictPrompt } from "@/components/PredictPrompt";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { Backlinks } from "@/components/Backlinks";
import { OPTIM_SETUP } from "@/lib/runtimeSetup";
import { NoisyStepsLab } from "@/components/labs/NoisyStepsLab";

export const metadata = {
  title: "One example at a time — Manifold",
  description:
    "Stochastic gradient descent: estimate the slope from a small batch. The error falls only with the square root of the batch, so small batches are a bargain, and the noise is the price you pay near the bottom.",
};

const AMBER = "var(--c-data)";
const R = "/learn/optimisation";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const r = String.raw;
const codeBatch = `rng = np.random.default_rng(0)
n = 10000
X = rng.normal(size=(n, 2))
y = X @ np.array([2.0, 1.0]) + rng.normal(0, 1, n)     # the truth: 2 and 1, plus noise

def slope(w, rows):
    error = X[rows] @ w - y[rows]
    return X[rows].T @ error / len(rows)

w = np.array([0.0, 0.0])
exact = slope(w, np.arange(n))
print("exact slope:", exact.round(2))
print("batch   typical error of the slope   examples read")
for batch in [1, 4, 16, 64, 256]:
    errors = []
    for _ in range(500):
        rows = rng.integers(n, size=batch)
        errors.append(np.linalg.norm(slope(w, rows) - exact))
    print(f"{batch:5}   {np.mean(errors):26.2f}   {batch:13}")`;
const outBatch = `exact slope: [-1.95 -0.97]
batch   typical error of the slope   examples read
    1                         2.93               1
    4                         1.70               4
   16                         0.86              16
   64                         0.44              64
  256                         0.22             256`;

export default function OneExamplePage() {
  return (
    <article>
      <LessonHeader
        chips={["Optimisation", "Core idea"]}
        title={<>One example at a time</>}
        intro={<>A million examples, and the exact slope needs all of them for a single step. Or you look at 32, get a rough slope, and take thirty thousand steps in the same time. Rough and often beats exact and rare.</>}
      />

      <div className="lesson">
        <h2>You don&rsquo;t need the exact slope</h2>
        <p>
          The loss is an average over all examples, and so is its slope. To estimate an average, you don&rsquo;t need everybody. You take a random sample. That&rsquo;s <strong>stochastic gradient descent</strong>, SGD for short: draw a small <strong>batch</strong>, compute the slope on it, take a step, draw the next one.
        </p>
        <p>
          The estimate is right on average, but it has an error. How large? As with every <Link href="/learn/statistical-inference/estimators-and-bias" style={link}>sample mean</Link>, it falls with the square root of the sample:
        </p>
        <MathBlock>{r`\text{error of the slope} \approx \frac{\text{error with one example}}{\sqrt{\text{batch}}}`}</MathBlock>
        <p>
          Four times as many examples cost four times as much and make the slope only <em>twice</em> as good. That&rsquo;s a bad trade. So small batches are a bargain, as long as you&rsquo;re far from the goal and a rough direction is good enough.
        </p>

        <PredictPrompt
          accent={AMBER}
          prompt={<>With a constant step size, you train for ever on batches of 4. Does the ball come to rest at the lowest point?</>}
          options={["Yes, if you wait long enough", "No, it keeps wandering around it", "It flies away in the end"]}
          nudge="Locked in. Look at the end of the path in the lab."
        />

        <LabFrame
          accent={AMBER}
          tryThis={<>Start with batches of 4 and step size 0.02. Make the batch larger, up to 256. What happens to the path, and what to the number of examples you&rsquo;ve looked at? Now go back to a batch of 1 and use the step size to calm the ball down.</>}
          insight={<>With step size 0.01, one example in a batch ends at a height of 0.058 on average, 16 end at 0.012, and 256 at 0.009. So 256 cost sixteen times as much as 16 and bring almost nothing. And a smaller step size calms the ball too: with one example, 0.05 ends at 0.41 and 0.01 at 0.058. Noise and step size are two sides of one thing.</>}
        >
          <NoisyStepsLab />
        </LabFrame>

        <h2>Why it never comes to rest</h2>
        <p>
          At the lowest point the <em>exact</em> slope is 0. But the slope of a small batch isn&rsquo;t. Some examples pull left, others right, and it&rsquo;s only the average that cancels. So each step kicks the ball a little. How far it wanders depends on step size and noise: the larger the steps and the smaller the batch, the wider the circle.
        </p>
        <p>There are three ways out, and all of them have a page: make the <Link href={`${R}/warm-up-and-cooling`} style={link}>steps smaller</Link> towards the end, make the <Link href={`${R}/batch-and-step`} style={link}>batches larger</Link>, or take the <Link href={`${R}/averaging`} style={link}>average</Link> of the places you&rsquo;ve been.</p>

        <CodeBlock setup={OPTIM_SETUP} fromScratch={codeBatch} />
        <CodeOutput>{outBatch}</CodeOutput>
        <p>From one row to the next, you read four times as many examples, and the error halves. The exact slope is about 2.2 long, so with 16 examples you already know quite well where to go.</p>

        <h2>In practice</h2>
        <ul>
          <li><strong>Batches of 32 to 256</strong> are a good start. Computers work through 32 examples at once nearly as fast as through one, so a batch of 1 wastes the machine.</li>
          <li><strong>Shuffle the examples</strong> before every walk through the data. If all the cats come first and then all the dogs, the slopes aren&rsquo;t right on average any more.</li>
          <li><strong>The noise isn&rsquo;t only bad.</strong> It pushes the ball off <Link href={`${R}/flat-places`} style={link}>saddles</Link>. It&rsquo;s often said to lead to better solutions as well. Sometimes that&rsquo;s so, but don&rsquo;t count on it without measuring.</li>
        </ul>

        <Callout color={AMBER} title="Words you'll meet">
          <p style={{ marginBottom: 0 }}>
            One walk through all examples is an <strong>epoch</strong>. With 10,000 examples and batches of 50, an epoch has 200 steps. When somebody says &ldquo;SGD&rdquo;, they nearly always mean batches, and often momentum as well. Ask.
          </p>
        </Callout>

        <Backlinks items={[{ label: "Batch against stochastic descent", href: "/learn/linear-regression/batch-vs-sgd" }, { label: "Batch size and noise in networks", href: "/learn/backpropagation/batch-size-and-noise" }]} />
      </div>

      <PrevNext prev={{ href: "/learn/optimisation/gradient-or-optimiser", label: "Is it the gradient or the optimiser?" }} next={{ href: "/learn/optimisation/momentum", label: "A ball with weight" }} />
    </article>
  );
}
