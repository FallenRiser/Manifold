import Link from "next/link";
import { M, MathBlock } from "@/components/Math";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { PredictPrompt } from "@/components/PredictPrompt";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { Quiz } from "@/components/Quiz";
import { OPTIM_SETUP } from "@/lib/runtimeSetup";
import facts from "@/data/optimFacts.json";
import { big, share } from "@/lib/say";
import { ClipLab } from "@/components/labs/ClipLab";

export const metadata = {
  title: "Clipping: by value or by length — Manifold",
  description:
    "Two ways of cutting a gradient that's too long. Cutting each number turns the arrow, shortening the whole arrow keeps its direction. Which one to use, how to choose the limit, and what to watch while training.",
};

const AMBER = "var(--c-data)";
const R = "/learn/optimisation";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const r = String.raw;
const codeClip = `def clip_by_value(g, limit):
    """Cut every number on its own."""
    return np.clip(g, -limit, limit)

def clip_by_length(g, limit):
    """Shorten the whole arrow, if it's too long."""
    length = np.linalg.norm(g)
    if length > limit:
        g = g * limit / length
    return g

def angle(a, b):
    cosine = a @ b / np.linalg.norm(a) / np.linalg.norm(b)
    return np.degrees(np.arccos(np.clip(cosine, -1, 1)))

g = np.array([30.0, 4.0, -0.5])
for name, clip in [("by value ", clip_by_value), ("by length", clip_by_length)]:
    c = clip(g, 1.0)
    print(name, np.round(c, 3), f"  turned by {angle(g, c):.0f} degrees")`;
const outClip = `by value  [ 1.   1.  -0.5]   turned by 41 degrees
by length [ 0.991  0.132 -0.017]   turned by 0 degrees`;

export default function ClippingPage() {
  return (
    <article>
      <LessonHeader
        chips={["Optimisation", "Practitioner"]}
        title={<>Clipping: by value or by length</>}
        intro={<>The gradient is far too long, and you want to cut it. Cut every number that&rsquo;s too large? Or shorten the whole arrow? It sounds like the same thing. One of them changes where you&rsquo;re going.</>}
      />

      <div className="lesson">
        <h2>Two ways to cut</h2>
        <p><strong>By value:</strong> every number that&rsquo;s larger than the limit is set to the limit. The others stay.</p>
        <p><strong>By length:</strong> measure the length of the whole gradient. If it&rsquo;s over the limit, multiply <em>all</em> numbers by the same factor, so that the length becomes the limit:</p>
        <MathBlock>{r`g \leftarrow g \cdot \min\!\left(1,\ \frac{\text{limit}}{|g|}\right)`}</MathBlock>

        <PredictPrompt
          accent={AMBER}
          prompt={<>The gradient is (5, 1) and the limit is 1. Which way of clipping keeps the direction?</>}
          options={["By value", "By length", "Both"]}
          nudge="Locked in. The lab opens with this gradient."
        />

        <LabFrame
          accent={AMBER}
          tryThis={<>Compare both ways for the gradient (5, 1). By how many degrees does each one turn it? Drag the tip of the grey arrow around. Is there a direction in which clipping by value does no harm?</>}
          insight={<>Clipping by value turns (5, 1) into (1, 1), and that&rsquo;s 34 degrees off. The first weight was five times as important as the second, and now they count the same. Clipping by length never turns anything. By value does no harm only along the axes and exactly along the diagonals.</>}
        >
          <ClipLab />
        </LabFrame>

        <h2>With many weights it&rsquo;s worse</h2>
        <p>
          Two weights are harmless. I drew 2,000 random gradients with 50 numbers each, a few of them large and many small, and clipped every number at 1. On average, the cosine between the gradient and its clipped version was {facts.blow.by_value_cosine}. That&rsquo;s an angle of {Math.round((Math.acos(facts.blow.by_value_cosine) * 180) / Math.PI)} degrees. You still go downhill, since every number keeps its sign.
          But it isn&rsquo;t the steepest way any more.
        </p>
        <p>
          So <strong>clip by length</strong>, over all weights of the network together. In PyTorch that&rsquo;s <code>clip_grad_norm_</code>, called after <code>backward()</code> and before <code>step()</code>. The one for values is called <code>clip_grad_value_</code>, and the names are easy to mix up.
        </p>

        <CodeBlock setup={OPTIM_SETUP} fromScratch={codeClip} />
        <CodeOutput>{outClip}</CodeOutput>
        <p>By length, the small numbers become tiny as well. That&rsquo;s right: they were tiny compared with the first one, and they still are.</p>

        <h2>Which limit?</h2>
        <ol>
          <li>Train for a few hundred steps without clipping, and write down the length of the gradient at each step.</li>
          <li>Set the limit a little above what&rsquo;s usual, for example where 95% of the lengths are below it.</li>
          <li>While training, log how often it cuts. A few per cent is a seat belt. If it cuts at every step, you&rsquo;re no longer doing gradient descent. You&rsquo;re taking steps of a fixed length, and the limit has quietly become your step size.</li>
        </ol>

        <Quiz
          accent={AMBER}
          quick
          questions={[{
            q: <>With Adam, somebody clips the gradient to length 1 at every single step, and the true lengths are all around 100. What happens to Adam&rsquo;s steps?</>,
            options: ["They get 100 times smaller", "Hardly anything", "They explode"],
            answer: 1,
            explain: <>Adam divides by the usual size of the slopes. If all of them are 100 times smaller, it divides by a number that&rsquo;s 100 times smaller, and the steps come out the same. For Adam, clipping matters only for the <em>odd</em> gradient that&rsquo;s much longer than the rest.</>,
          }]}
        />

        <Callout color={AMBER} title="Clip each example, not only the batch">
          <p style={{ marginBottom: 0 }}>
            Clipping usually acts on the mean gradient of a batch. If a single example is crazy, it has already spoiled the mean by then, and clipping only makes the spoiled arrow shorter. Cutting the gradient of <em>each example</em> before the mean is far stronger. We&rsquo;ll build exactly that in the last chapter, for <Link href={`${R}/case-wrong-labels`} style={link}>labels that are wildly wrong</Link>.
          </p>
        </Callout>
      </div>

      <PrevNext prev={{ href: "/learn/optimisation/exploding-gradients", label: "Gradients that blow up" }} next={{ href: "/learn/optimisation/flat-places", label: "Flat places and saddles" }} />
    </article>
  );
}
