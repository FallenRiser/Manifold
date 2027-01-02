import Link from "next/link";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { PredictPrompt } from "@/components/PredictPrompt";
import { DecisionPoint } from "@/components/DecisionPoint";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { OPTIM_SETUP } from "@/lib/runtimeSetup";
import facts from "@/data/optimFacts.json";
import { big, share } from "@/lib/say";
import { Facts } from "@/components/textDraw";

export const metadata = {
  title: "Is it the gradient or the optimiser? — Manifold",
  description:
    "A ten-layer network that won't train. We change the optimiser, then the activation function, and measure what each of them brings. Then five quick tests that tell you where the fault is before you swap anything.",
};

const AMBER = "var(--c-data)";
const R = "/learn/optimisation";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const RUN = facts.fade.runs as unknown as Record<string, { acc: number; loss: number; lr: number }>;
const acc = (k: string) => share(RUN[k].acc, 1);
const codeDiagnose = `def layer_gradients(bend, slope_of_bend, weight_size, layers=10, width=32):
    """Size of the gradient in every layer of a random network, before training."""
    rng = np.random.default_rng(0)
    x = rng.normal(size=(200, width))
    weights = [rng.normal(0, weight_size, (width, width)) for _ in range(layers)]

    # Forward: remember what goes into each layer.
    inputs, sums = [], []
    for W in weights:
        inputs.append(x)
        z = x @ W
        sums.append(z)
        x = bend(z)

    # Backward: start with random news about the mistake.
    news = rng.normal(size=x.shape)
    sizes = []
    for W, before, z in zip(weights[::-1], inputs[::-1], sums[::-1]):
        news = news * slope_of_bend(z)
        gradient = before.T @ news / len(before)
        sizes.append(np.sqrt((gradient ** 2).mean()))
        news = news @ W.T
    return sizes[::-1]

sigmoid = lambda z: 1 / (1 + np.exp(-z))
sigmoid_slope = lambda z: sigmoid(z) * (1 - sigmoid(z))
relu = lambda z: np.maximum(z, 0)
relu_slope = lambda z: (z > 0) * 1.0

for name, bend, slope, size in [
    ("sigmoid", sigmoid, sigmoid_slope, np.sqrt(1 / 32)),
    ("ReLU   ", relu, relu_slope, np.sqrt(2 / 32)),
]:
    g = layer_gradients(bend, slope, size)
    print(f"{name}  layer 1: {g[0]:.1e}   layer 5: {g[4]:.1e}   layer 10: {g[9]:.1e}")`;
const outDiagnose = `sigmoid  layer 1: 2.3e-08   layer 5: 5.1e-06   layer 10: 8.8e-03
ReLU     layer 1: 5.6e-02   layer 5: 6.8e-02   layer 10: 4.9e-02`;

export default function GradientOrOptimiserPage() {
  return (
    <article>
      <LessonHeader
        chips={["Optimisation", "Practitioner"]}
        title={<>Is it the gradient or the optimiser?</>}
        intro={<>The network doesn&rsquo;t learn. Somebody says &ldquo;try Adam&rdquo;. Sometimes that helps. Sometimes it hides the real fault for another week. Here&rsquo;s how to tell the two apart in ten minutes.</>}
      />

      <div className="lesson">
        <h2>An experiment</h2>
        <p>
          Take a network with ten layers that&rsquo;s supposed to read digits. It uses sigmoids and is trained with plain descent, and it doesn&rsquo;t learn at all. There are two obvious repairs. You could swap the <strong>optimiser</strong> and take Adam. Or you could swap the <strong>activation function</strong>, so that the gradient gets through, and leave plain
          descent as it is.
        </p>

        <PredictPrompt
          accent={AMBER}
          prompt={<>Which repair brings more? Both are given the best step size from a list.</>}
          options={["Adam instead of plain descent", "ReLU instead of the sigmoid", "Both about the same"]}
          nudge="Locked in. Here are the four combinations."
        />

        <Facts
          head={["Digits read correctly", "Plain descent", "Adam"]} nums={[1, 2]}
          rows={[["sigmoid, gradient fades", acc("sigmoid, plain descent"), acc("sigmoid, Adam")], ["ReLU with a matching start, gradient arrives", acc("ReLU, plain descent"), acc("ReLU, Adam")]]}
        />
        <p>
          (600 steps, four starts each. Guessing gives 10%.) Read it row by row and then column by column. Changing the optimiser took the broken network from {acc("sigmoid, plain descent")} to {acc("sigmoid, Adam")}. Changing the gradient took it to {acc("ReLU, plain descent")}, with the simplest optimiser there is. And once the gradient was in order, Adam added less than a point.
        </p>
        <p>
          <strong>Adam did help a little, and that&rsquo;s the danger.</strong> If you try it first, you see an improvement, think you&rsquo;re on the right track, and spend days tuning Adam. The fault is still there.
        </p>

        <h2>Five quick tests, before you swap anything</h2>
        <ol>
          <li><strong>Learn twenty examples by heart.</strong> Any network can do that. If yours can&rsquo;t, there&rsquo;s a mistake in the code or in the gradient, and no optimiser will help.</li>
          <li><strong>Print the gradient of each layer.</strong> Falling by a factor of 10 from layer to layer: it fades. Growing: it explodes. About the same everywhere: the gradient is fine.</li>
          <li><strong>Compare each step with the weights.</strong> Divide the size of a step by the size of the weights it changes. Around one in a thousand is healthy. One in a million means standing still, one in ten means shaking.</li>
          <li><strong>Try three step sizes</strong>, each ten times the last. If one of them works, it was the step size.</li>
          <li><strong>Only now</strong> try another optimiser.</li>
        </ol>

        <CodeBlock setup={OPTIM_SETUP} fromScratch={codeDiagnose} />
        <CodeOutput>{outDiagnose}</CodeOutput>
        <p>
          This is test 2, on networks that haven&rsquo;t been trained at all. You don&rsquo;t need data for it, only random numbers. If the sizes in the first line looked like that in your project, you&rsquo;d know where to look.
        </p>

        <DecisionPoint
          accent={AMBER}
          question={<>A six-layer ReLU network. The gradients of all layers have about the same size. It learns twenty examples by heart in no time. On the full data the loss falls very slowly, but steadily. What now?</>}
          options={[
            { label: "Replace ReLU by something newer", verdict: "miss", response: <>Test 2 says that the gradient arrives everywhere. There&rsquo;s nothing to repair there.</> },
            { label: "Raise the step size, then try momentum or Adam", verdict: "best", response: <>The gradient is fine and the code is fine. &ldquo;Slow but steady&rdquo; is the picture of a step size that&rsquo;s too small, or of a narrow valley. That&rsquo;s the optimiser&rsquo;s job.</> },
            { label: "Make the network deeper", verdict: "miss", response: <>It can already learn what it&rsquo;s shown. More layers make the walk longer, not faster.</> },
          ]}
        />

        <Callout color={AMBER} title="One sentence to remember">
          <p style={{ marginBottom: 0 }}>
            An optimiser decides what to <em>do</em> with the news. It can&rsquo;t repair news that never arrives.
          </p>
        </Callout>
      </div>

      <PrevNext prev={{ href: "/learn/optimisation/flat-places", label: "Flat places and saddles" }} next={{ href: "/learn/optimisation/one-example", label: "One example at a time" }} />
    </article>
  );
}
