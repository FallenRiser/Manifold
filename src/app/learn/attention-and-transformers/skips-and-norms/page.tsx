import Link from "next/link";
import { M, MathBlock } from "@/components/Math";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { PredictPrompt } from "@/components/PredictPrompt";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { SENTENCES_SETUP } from "@/lib/runtimeSetup";
import { Quiz } from "@/components/Quiz";
import { Backlinks } from "@/components/Backlinks";
import facts from "@/data/attnFacts.json";
import { big, share } from "@/lib/say";
import { Facts } from "@/components/textDraw";
import { DepthTryLab } from "@/components/labs/DepthTryLab";

export const metadata = {
  title: "Skip connections and layer norm, in place — Manifold",
  description:
    "How the two halves of a transformer block are wrapped: add the input back, and bring each vector to a standard size. What happens to deep transformers without one or both, measured at 1, 2, 4, 8 and 16 blocks.",
};

const BLUE = "var(--c-regression)";
const R = "/learn/attention-and-transformers";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const D = facts.depth as unknown as Record<string, { mean: number; starts: number[]; lr: number }>;
const E = facts.deep as unknown as { "step sizes": number[] } & Record<string, number[][]>;
const FAIL = ["16 only skips", "16 only norms", "16 neither"];
const codeBlock = `rng = np.random.default_rng(0)
n, d = 6, 8
def table(a, b):
    return rng.normal(size=(a, b)) / np.sqrt(a)

def layer_norm(x):                                       # each word on its own: mean 0, spread 1
    return (x - x.mean(axis=1, keepdims=True)) / (x.std(axis=1, keepdims=True) + 1e-5)

def attention(x, W):
    q, k, v = x @ W[0], x @ W[1], x @ W[2]
    scores = q @ k.T / np.sqrt(d)
    scores[np.triu(np.ones((n, n), dtype=bool), 1)] = -np.inf
    e = np.exp(scores - scores.max(axis=1, keepdims=True))
    return e / e.sum(axis=1, keepdims=True) @ v @ W[3]

def second_half(x, W):
    return np.maximum(0, x @ W[0]) @ W[1]

def block(x, W, wrapped):
    if wrapped:
        x = x + attention(layer_norm(x), W[:4])          # the input goes past, untouched
        return x + second_half(layer_norm(x), W[4:])
    return second_half(attention(x, W[:4]), W[4:])

x = rng.normal(size=(n, d))
blocks = [[table(d, d) for _ in range(4)] + [table(d, 4 * d), table(4 * d, d)] for _ in range(12)]
for wrapped in [False, True]:
    y = x
    for W in blocks:
        y = block(y, W, wrapped)
    alike = np.corrcoef(x[0], y[0])[0, 1]
    print("wrapped  " if wrapped else "unwrapped", f"- after 12 blocks: size {np.abs(y).mean():.1e},",
          f"difference between words {y.std(axis=0).mean():.1e}")`;
const outBlock = `unwrapped - after 12 blocks: size 7.5e-03, difference between words 6.6e-06
wrapped   - after 12 blocks: size 3.2e+00, difference between words 2.3e+00`;

export default function SkipsAndNormsPage() {
  return (
    <article>
      <LessonHeader
        chips={["Attention & transformers", "Core idea"]}
        title={<>Skip connections and layer norm, in place</>}
        intro={<>Attention, then a small network. Now stack that block sixteen times, and it stops learning. Two old friends from the deep networks put it right.</>}
      />

      <div className="lesson">
        <h2>Two halves make a block</h2>
        <p>
          One round of attention plus one small network: that&rsquo;s a <strong>block</strong>. A transformer is a stack of such blocks, 6, 12 or 80 of them. Each block may ask new questions about what the ones before have found out.
        </p>
        <p>
          But you know what happens to <Link href="/learn/backpropagation/why-depth-was-hard" style={link}>deep stacks</Link>. The lesson has to come all the way down, and every layer can shrink it or blow it up. So each half gets the same wrapping:
        </p>
        <MathBlock>{String.raw`x \leftarrow x + \text{attention}(\text{norm}(x)) \qquad\qquad x \leftarrow x + \text{small network}(\text{norm}(x))`}</MathBlock>

        <h2>The skip: add, don&rsquo;t replace</h2>
        <p>
          The <Link href="/learn/architecture-design/skip-connections" style={link}>skip connection</Link> adds the input to the output. So a block doesn&rsquo;t have to hand on everything it was given. It only has to say what should be <em>changed</em>. If it has nothing to say, it says 0, and the words pass through unharmed. And the lesson has a straight way down, past all the layers. It&rsquo;s the same trick as the <Link href="/learn/recurrent-networks/a-memory-you-add-to" style={link}>memory you add to</Link>, only from layer to layer instead of from word to word.
        </p>
        <p>
          For attention there&rsquo;s one more reason. Without the skip, a word is <em>replaced</em> by a mean of other words. Do that a few times, and all words become the same mush. With the skip, &ldquo;dog&rdquo; stays &ldquo;dog&rdquo; and only gets something added.
        </p>

        <h2>The norm: a standard size</h2>
        <p>
          <Link href="/learn/initialisation-and-normalisation/layer-norm" style={link}>Layer norm</Link> takes the vector of one word, subtracts its mean and divides by its spread. Then it multiplies each number by a learned factor. So each half always gets inputs of the same size, however much the blocks below have added.
        </p>
        <p>
          Why layer norm and not <em>batch</em> norm? Batch norm needs the mean over many texts, and texts have different lengths, with filling at the end. Layer norm needs only the word itself. It does the same in training and in use, with one text or a thousand.
        </p>

        <PredictPrompt
          accent={BLUE}
          prompt={<>A transformer with 8 blocks on our sentences, with neither skips nor norms. How often does it choose the right verb after training?</>}
          options={["About as often as with them, only slower to train", "Around 80%", "About 50%, it learns nothing"]}
          nudge="Locked in. Set the lab to 8 blocks."
        />

        <LabFrame
          accent={BLUE}
          tryThis={<>Start with one block and go up to eight. Which version fails first? Which of the two helpers seems to matter more?</>}
          insight={<>Up to 8 blocks, hardly anything fails. With its best step size, even the version with neither skips nor norms gets every verb right, in all three starts. Only norms without skips slips at 8 blocks: {share(D["8 only norms"].mean, 1)}, with one start at {share(Math.min(...D["8 only norms"].starts), 1)}. On a task this small, 8 blocks aren&rsquo;t deep enough to need the helpers.</>}
        >
          <DepthTryLab kinds={["both, before", "only skips", "only norms", "neither"]} />
        </LabFrame>

        <h2>What happens inside</h2>
        <CodeBlock setup={SENTENCES_SETUP} fromScratch={codeBlock} />
        <CodeOutput>{outBlock}</CodeOutput>
        <p>
          Twelve blocks with random weights, before any training. Without the wrapping, the numbers have shrunk to nearly nothing, and so has the difference between the six words. The network can&rsquo;t tell them apart any more. With it, both are still there.
        </p>
        <p>
          So where do they matter? At 16 blocks. I trained every version at 16 blocks, with {E["step sizes"].length} step sizes and three starts each. Skips alone, norms alone and neither: none of their {FAIL.reduce((n, k) => n + E[k].flat().length, 0)} runs got above {share(Math.max(...FAIL.flatMap((k) => E[k].flat())))}, whatever the step size. With both, and the norm before, every run learned. The test with random weights above shows why. Without the wrapping, the differences between words are gone before training even starts, and from 16 blocks on, no step size can bring them back. The order of the two helpers matters too, as the <Link href={`${R}/before-or-after`} style={link}>next page</Link> shows.
        </p>

        <Quiz
          accent={BLUE}
          quick
          questions={[{
            q: <>A skip connection adds the input of a block to its output. What does that demand of the shapes?</>,
            options: ["Nothing", "Input and output must have the same shape", "The output must be larger"],
            answer: 1,
            explain: <>You can only add tables of the same size. That&rsquo;s why the vector has the same length d all the way through a transformer, from the first block to the last.</>,
          }]}
        />

        <Callout color={BLUE} title="A picture that helps">
          <p style={{ marginBottom: 0 }}>
            Think of a road that runs straight from the bottom to the top, one lane for each word. Each block stands beside the road, reads what&rsquo;s on it, and adds a note. Nobody ever takes anything off the road. People call it the <em>residual stream</em>.
          </p>
        </Callout>

        <Backlinks items={[{ label: "Residual blocks", href: "/learn/architecture-design/residual-blocks" }, { label: "Layer norm", href: "/learn/initialisation-and-normalisation/layer-norm" }]} />
      </div>

      <PrevNext prev={{ href: "/learn/attention-and-transformers/the-other-half", label: "The other half: feed-forward" }} next={{ href: "/learn/attention-and-transformers/before-or-after", label: "Norm before or after" }} />
    </article>
  );
}
