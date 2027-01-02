import Link from "next/link";
import { M, MathBlock } from "@/components/Math";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { PredictPrompt } from "@/components/PredictPrompt";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { CAFE_SETUP } from "@/lib/runtimeSetup";
import { EmbeddingLookupLab } from "@/components/labs/EmbeddingLookupLab";

export const metadata = {
  title: "The embedding layer — Manifold",
  description:
    "The first layer of nearly every network that reads text is a table: one line of numbers for each word. Why looking up a line is the same as multiplying by a one-hot row, which lines learn, and why this layer often holds most of the weights.",
};

const BLUE = "var(--c-regression)";
const R = "/learn/text-as-numbers";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const r = String.raw;
const codeLook = `words = ["cake", "coffee", "soup", "tea", "warm"]
rng = np.random.default_rng(1)
table = rng.normal(0, 1, (5, 3)).round(1)       # one line of 3 numbers for each word

# Way 1: a row with a single 1, times the whole table.
one_hot = np.array([0, 1, 0, 0, 0])              # coffee
print("one-hot times table:", one_hot @ table)

# Way 2: read the line.
print("just the line:      ", table[1])

# Learning: only the lines of words that came up get a gradient.
text = [1, 3, 1]                                 # coffee, tea, coffee
target = np.array([1.0, 0.0, 0.0])
mean = table[text].mean(axis=0)
error = 2 * (mean - target)                      # slope of the squared distance

gradient = np.zeros_like(table)
for line in text:
    gradient[line] += error / len(text)
print("gradient for each word:")
for word, row in zip(words, gradient):
    print(f"  {word:7}", row.round(2))`;
const outLook = `one-hot times table: [-1.3  0.9  0.4]
just the line:       [-1.3  0.9  0.4]
gradient for each word:
  cake    [0. 0. 0.]
  coffee  [-2.36  0.8   0.58]
  soup    [0. 0. 0.]
  tea     [-1.18  0.4   0.29]
  warm    [0. 0. 0.]`;
const inTorch = `import torch
from torch import nn

layer = nn.Embedding(num_embeddings=5, embedding_dim=3)
text = torch.tensor([1, 3, 1])       # word numbers, not one-hot rows
print(layer(text).shape)             # three words, three numbers each`;

export default function EmbeddingLayerPage() {
  return (
    <article>
      <LessonHeader
        chips={["Language & sequences", "Practitioner"]}
        title={<>The embedding layer</>}
        intro={<>Open up any network that reads text, from a small classifier to a large language model. The first thing inside is always the same, and it&rsquo;s the simplest thing in there: a table.</>}
      />

      <div className="lesson">
        <h2>From a word to a line of numbers</h2>
        <p>
          A network wants numbers. So give each word of your vocabulary a number, only as an address: <em>cake</em> is 0, <em>coffee</em> is 1, and so on. Then keep a table with one line for each address. When <em>coffee</em> comes along, the network reads line 1 and works with what stands there. That&rsquo;s an <strong>embedding layer</strong>.
        </p>
        <p>
          You know this table from the last chapter. It holds the word vectors. What&rsquo;s new is that it now sits <em>inside</em> a network and learns together with everything else.
        </p>

        <h2>It&rsquo;s an ordinary layer in disguise</h2>
        <p>
          Write <em>coffee</em> as a one-hot row, a 1 in place 1 and zeros elsewhere, and multiply it by the table <M>E</M>. All lines get multiplied by 0, except one:
        </p>
        <MathBlock>{r`(0\ \ 1\ \ 0\ \ 0\ \ 0)\; E = \text{line 1 of } E`}</MathBlock>
        <p>
          So the layer is a normal <Link href="/learn/perceptron-to-mlp/a-layer-is-a-matrix-multiply" style={link}>matrix multiplication</Link> without a bias, and everything you know about layers holds. But nobody computes it like that.
        </p>

        <PredictPrompt
          accent={BLUE}
          prompt={<>A network reads the text &ldquo;coffee tea coffee&rdquo; and takes one training step. Which lines of the table change?</>}
          options={["All of them, it’s one matrix", "The lines of coffee and tea", "Only the line of the last word"]}
          nudge="Locked in. The lab shows why, and the code below prints the gradient."
        />

        <LabFrame
          accent={BLUE}
          tryThis={<>Choose a word and compare the two ways of getting its vector. Do the results ever differ? How many multiplications does each way need, here and with a real vocabulary?</>}
          insight={<>The result is always the same line. Multiplying takes 15 multiplications here, and 12 of them are by zero. With 50,000 words and 300 numbers for each, it&rsquo;s 15 million, for one single word. Reading a line takes none.</>}
        >
          <EmbeddingLookupLab />
        </LabFrame>

        <h2>Only the words that came up learn</h2>
        <p>
          On the way back it&rsquo;s the same story. A line that wasn&rsquo;t read had no influence on the result, so its gradient is 0. In one step, only the few words of the current texts move. That has consequences:
        </p>
        <ul>
          <li><strong>Rare words learn slowly.</strong> A word that comes up in one of ten thousand texts gets one step in the time in which <em>the</em> gets ten thousand. That&rsquo;s why people like optimisers that give each weight its own step size.</li>
          <li><strong>Words that never come up keep their random start.</strong> They aren&rsquo;t neutral. They&rsquo;re noise.</li>
          <li><strong>Unknown words need a line too.</strong> One line is reserved for &ldquo;anything I don&rsquo;t know&rdquo;. If it never comes up in training, it&rsquo;s also just noise. So people replace a few rare words by it on purpose. With <Link href={`${R}/pieces-of-words`} style={link}>pieces of words</Link> you don&rsquo;t need it.</li>
        </ul>

        <CodeBlock setup={CAFE_SETUP} fromScratch={codeLook} />
        <CodeOutput>{outLook}</CodeOutput>
        <p>
          Two ways, one result. In the gradient, <em>cake</em>, <em>soup</em> and <em>warm</em> have only zeros. <em>Coffee</em> came up twice, so its line gets exactly twice as much as <em>tea</em>.
        </p>
        <p>In PyTorch, the layer takes the word numbers directly:</p>
        <CodeBlock fromScratch={inTorch} />

        <h2>Where the weights are</h2>
        <p>
          Count them. A vocabulary of 8,000 words with 100 numbers each gives 800,000 weights. A layer behind it with 64 units has <M>{r`100 \cdot 64 + 64 = 6464`}</M>. So more than 99% of this little network is the table. If it overfits, or if it&rsquo;s too big for a phone, start there: fewer words, or fewer numbers for each.
        </p>

        <Callout color={BLUE} title="Should you train it yourself?">
          <p style={{ marginBottom: 0 }}>
            With a few hundred labelled texts, no. Most lines would hardly ever be touched. Fill the table with vectors that were learned from a lot of unlabelled text, and leave it alone at first. With many labels, let it learn along. The page on <Link href={`${R}/borrowing-vectors`} style={link}>borrowing vectors</Link> shows where the line runs on real messages.
          </p>
        </Callout>
      </div>

      <PrevNext prev={{ href: "/learn/text-as-numbers/vectors-by-hand", label: "Word vectors by hand" }} next={{ href: "/learn/text-as-numbers/words-to-sentences", label: "From words to sentences" }} />
    </article>
  );
}
