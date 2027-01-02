import Link from "next/link";
import { M, MathBlock } from "@/components/Math";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { PredictPrompt } from "@/components/PredictPrompt";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { CONV_ENGINE_SETUP } from "@/lib/runtimeSetup";
import { Quiz } from "@/components/Quiz";
import { Backlinks } from "@/components/Backlinks";
import { Facts } from "@/components/textDraw";

export const metadata = {
  title: "The backward pass — Manifold",
  description:
    "How a window learns: every place where it lay adds its share to the slope, the way back through a convolution is a convolution again, and only the winner of a pooling square hears about the mistake. With a small convolutional network that you train in the browser.",
};

const AQUA = "var(--c-clustering)";
const R = "/learn/convolutional-networks";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const codeSlope = `rng = np.random.default_rng(0)
picture = np.array([[0.0, 1.0, 5.0, 1.0, 0.0, 2.0]])
window = np.array([1.0, 2.0, 1.0])
wish = np.array([3.0, -1.0, 2.0, 0.5])                       # how the loss reacts to each result

results = [float((picture[0, i:i + 3] * window).sum()) for i in range(4)]
print("results:", results)

slope = np.zeros(3)
for place in range(4):                                       # every place has a say
    slope += wish[place] * picture[0, place:place + 3]
print("slope of the three weights:   ", slope)
print("the same by sliding the wishes:", [float((picture[0, j:j + 4] * wish).sum()) for j in range(3)])`;
const outSlope = `results: [7.0, 12.0, 7.0, 3.0]
slope of the three weights:    [ 9.5  0.  15. ]
the same by sliding the wishes: [9.5, 0.0, 15.0]`;
const codeTrain = `rng = np.random.default_rng(0)
W1, b1 = Tensor(rng.normal(size=(9, 8)) * 0.3), Tensor(np.zeros((1, 8, 1, 1)))        # 8 windows on 1 map
W2, b2 = Tensor(rng.normal(size=(9 * 8, 16)) * 0.2), Tensor(np.zeros((1, 16, 1, 1)))  # 16 windows through 8 maps
V, c = Tensor(rng.normal(size=(16, 10)) * 0.2), Tensor(np.zeros(10))                  # from 16 numbers to 10 scores

def network(pictures):
    x = pool(relu(convolve(Tensor(pictures), W1) + b1))
    x = relu(convolve(x, W2) + b2)
    return largest_of_map(x) @ V + c

weights = [W1, b1, W2, b2, V, c]
print("weights:", sum(w.value.size for w in weights))
optimiser = Adam(weights, step_size=0.01)
new = on_canvas(test_x, np.random.default_rng(9))                     # digits it never trains on, anywhere
for step in range(1, 301):
    some = rng.integers(0, 1200, size=32)
    loss(network(on_canvas(train_x[some], rng)), train_y[some]).backward()
    optimiser.step()
    if step % 100 == 0:
        right = (network(new).value.argmax(axis=1) == test_y).mean()
        print(f"after {step} steps: {right:.0%} of new digits right")`;
const outTrain = `weights: 1418
after 100 steps: 76% of new digits right
after 200 steps: 88% of new digits right
after 300 steps: 91% of new digits right`;

export default function BackwardPage() {
  return (
    <article>
      <LessonHeader
        chips={["Convolutional networks", "Practitioner"]}
        title={<>The backward pass</>}
        intro={<>One weight, used at 400 places. The answer was wrong. Which of the 400 is to blame? All of them, and they each send in a note.</>}
      />

      <div className="lesson">
        <h2>Everybody who used it has a say</h2>
        <p>
          You know this situation from <Link href="/learn/recurrent-networks/through-time" style={link}>recurrent networks</Link>. There, one weight was used at every step in time. Here, it&rsquo;s used at every place of the picture. The rule is the same: each use sends its share, and the shares are <strong>added up</strong>.
        </p>
        <MathBlock>{String.raw`\frac{\partial L}{\partial w_j} = \sum_{\text{places } t} \underbrace{\frac{\partial L}{\partial\,\text{map}_t}}_{\text{what this place wishes}}\cdot\underbrace{\text{picture}_{t+j}}_{\text{the pixel under } w_j}`}</MathBlock>
        <p>Look at the sum closely. You take the &ldquo;wishes&rdquo; of all places and slide them over the picture, multiplying and adding. That&rsquo;s a convolution again.</p>
        <CodeBlock setup={CONV_ENGINE_SETUP} fromScratch={codeSlope} />
        <CodeOutput>{outSlope}</CodeOutput>
        <p>Both ways give the same three numbers. That&rsquo;s good news for fast programs: one well-made piece of code does the way there and the way back.</p>

        <h2>Back through pooling</h2>
        <p>
          In a pooling square, only the largest number was passed on. So only that one gets the lesson, and the other three hear nothing. A tiny change of theirs wouldn&rsquo;t have changed the result. With the mean instead, all four get a quarter.
        </p>

        <PredictPrompt
          accent={AQUA}
          prompt={<>A window that lay at 400 places gets the sum of 400 shares as its slope. A weight in the plain layer at the end gets just one. Which of the two will usually have the larger slope?</>}
          options={["The window’s weight", "The one in the plain layer", "Always the same"]}
          nudge="Locked in. The answer is under the next cell."
        />

        <h2>Train one</h2>
        <p>
          The engine from the last tracks gets a few more operations: <code>convolve</code>, <code>pool</code> and <code>largest_of_map</code>, each with its rule for the way back. Then a complete convolutional network fits into ten lines:
        </p>
        <CodeBlock setup={CONV_ENGINE_SETUP} fromScratch={codeTrain} />
        <CodeOutput>{outTrain}</CodeOutput>
        <p>
          It starts from random windows and reads nine out of ten digits that it has never seen, wherever they stand, after 300 steps. With 1,418 weights. The plain network at the start of this track needed six times as many and got nowhere near.
        </p>
        <p>
          (And the prediction: usually the window&rsquo;s, because so many shares are added up. That&rsquo;s one reason why step sizes that work for plain layers can be too large for convolutional ones, and why <Link href="/learn/optimisation/adam" style={link}>Adam</Link>, which gives each weight its own scale, is so convenient here.)
        </p>

        <h2>What to remember</h2>
        <Facts
          head={["Part", "On the way back"]}
          rows={[["the window", "the sum over all places, itself a convolution"], ["the picture below", "every pixel gets shares from all windows that touched it"], ["ReLU", "nothing where the result was below 0"], ["largest value", "everything to the winner, nothing to the others"], ["mean", "the same small share to everybody"]]}
        />

        <Quiz
          accent={AQUA}
          quick
          questions={[{
            q: <>A window finds nothing in any picture of a batch: all its results are below 0 and are cut off by ReLU. What does it learn in this step?</>,
            options: ["It gets a large slope, to find something at last", "Nothing at all", "It learns only its bias"],
            answer: 1,
            explain: <>Where ReLU cuts, the slope is 0, for weights and bias alike. If that&rsquo;s so for every picture, the window is dead. Good starting values and batch norm keep that rare.</>,
          }]}
        />

        <Backlinks items={[{ label: "A small engine", href: "/learn/recurrent-networks/a-small-engine" }, { label: "The backward pass", href: "/learn/backpropagation/the-backward-pass" }]} />
      </div>

      <PrevNext prev={{ href: "/learn/convolutional-networks/shared-weights", label: "One big matrix with shared weights" }} next={{ href: "/learn/convolutional-networks/where-things-are", label: "Does it ignore where things are?" }} />
    </article>
  );
}
