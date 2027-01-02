import Link from "next/link";
import { M, MathBlock } from "@/components/Math";
import { LessonHeader, Callout, Proof, PrevNext } from "@/components/lesson";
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
import { ShuffleWordsLab } from "@/components/labs/ShuffleWordsLab";

export const metadata = {
  title: "Attention can't see order — Manifold",
  description:
    "Shuffle the words of a sentence, and self-attention gives the same results in another order. Why that is, what it costs on sentences where the first noun decides, and the simplest repair: add a mark for each place.",
};

const BLUE = "var(--c-regression)";
const R = "/learn/attention-and-transformers";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const O = facts.order as unknown as { ks: number[]; shuffle: number } & Record<string, { mean: number[]; low: number[] }>;
const codeShuffle = `rng = np.random.default_rng(0)

def self_attention(x):
    scores = x @ x.T / np.sqrt(x.shape[1])
    e = np.exp(scores - scores.max(axis=1, keepdims=True))
    return e / e.sum(axis=1, keepdims=True) @ x

vectors = {word: rng.normal(size=6) for word in ["dog", "bites", "man"]}

def result_at(sentence, word, marks=None):
    x = np.array([vectors[w] for w in sentence])
    if marks is not None:
        x = x + marks                               # each place has a mark of its own
    return self_attention(x)[sentence.index(word)]

one, other = ["dog", "bites", "man"], ["man", "bites", "dog"]
difference = np.abs(result_at(one, "bites") - result_at(other, "bites")).max()
print("without marks:", "no difference" if difference < 1e-12 else f"{difference:.1e}")

marks = rng.normal(size=(3, 6)) * 0.3
difference = np.abs(result_at(one, "bites", marks) - result_at(other, "bites", marks)).max()
print("with marks:   ", f"{difference:.1e}")`;
const outShuffle = `without marks: no difference
with marks:    2.3e-02`;

export default function NoOrderPage() {
  return (
    <article>
      <LessonHeader
        chips={["Attention & transformers", "Core idea"]}
        title={<>Attention can&rsquo;t see order</>}
        intro={<>&ldquo;Dog bites man&rdquo; and &ldquo;man bites dog&rdquo;. For a layer of attention, that&rsquo;s the same news. Not almost the same. Exactly the same, to the last digit.</>}
      />

      <div className="lesson">
        <h2>A heap of words again</h2>
        <p>
          A recurrent network reads word by word. It knows what came first because it <em>happened</em> first. In attention, all words lie on the table at the same time. Each is compared with each, and then there&rsquo;s a weighted sum. And a sum doesn&rsquo;t care in which order you add.
        </p>
        <p>
          So shuffle the words, and each word gets exactly the same result as before. We&rsquo;ve built an expensive <Link href="/learn/text-as-numbers/bag-of-words" style={link}>bag of words</Link>, only with a separate bag for every word that asks.
        </p>

        <PredictPrompt
          accent={BLUE}
          prompt={<>The word &ldquo;bites&rdquo; collects information from the other words. Once in &ldquo;dog bites old man&rdquo;, once in &ldquo;old man bites dog&rdquo;. How different is what it gets?</>}
          options={["Clearly different, the roles are exchanged", "Slightly different", "Not at all"]}
          nudge="Locked in. The lab shows the four numbers."
        />

        <LabFrame
          accent={BLUE}
          tryThis={<>Read the four numbers for the first sentence. Then choose the second. Then switch on the marks for places and compare again.</>}
          insight={<>Without marks, the four numbers are identical for all three orders. The largest difference is 0. As soon as each place adds a small mark of its own to its word, the order leaves a trace. The model can use it, or ignore it.</>}
        >
          <ShuffleWordsLab />
        </LabFrame>

        <Proof title="Shuffle in, shuffle out">
          <p>
            Let X be the table with one word in each row, and P a table that shuffles rows. The shuffled text is <M>{"PX"}</M>. Queries, keys and values are made row by row, so they&rsquo;re shuffled in the same way: <M>{"PQ"}</M>, <M>{"PK"}</M>, <M>{"PV"}</M>. The scores become
          </p>
          <MathBlock>{String.raw`(PQ)(PK)^{\top} = P\,(QK^{\top})\,P^{\top}`}</MathBlock>
          <p>
            That&rsquo;s the old table with its rows and columns shuffled. Softmax works on each row alone, so it doesn&rsquo;t mind: <M>{String.raw`\operatorname{softmax}(PSP^{\top}) = P\operatorname{softmax}(S)P^{\top}`}</M>. Multiply by the values, and use that shuffling back and forth cancels, <M>{String.raw`P^{\top}P = I`}</M>:
          </p>
          <MathBlock>{String.raw`P\operatorname{softmax}(S)\,P^{\top}\,P\,V = P\,\big(\operatorname{softmax}(S)\,V\big)`}</MathBlock>
          <p style={{ marginBottom: 0 }}>
            So shuffling the words shuffles the results, and changes nothing else. A cover breaks this a little, because it depends on places. But a word still can&rsquo;t tell in which order the words before it stood.
          </p>
        </Proof>

        <CodeBlock setup={SENTENCES_SETUP} fromScratch={codeShuffle} />
        <CodeOutput>{outShuffle}</CodeOutput>

        <h2>What it costs</h2>
        <p>
          In our sentences, the <em>first</em> noun decides. A model that can&rsquo;t see order sees only a heap of nouns and can&rsquo;t say which was first. The best it can do is to go with the majority. Here&rsquo;s what networks with one layer of attention reached, with and without learned marks for places:
        </p>
        <Facts
          head={["Nouns in between", ...[0, 1, 2, 4, 8].map(String)]}
          nums={[1, 2, 3, 4, 5]}
          rows={[["no marks", "none 1"], ["a learned mark for each place", "learned 1"]].map(([n, k]) => [n, ...O[k].mean.slice(0, 5).map((v) => share(v))])}
        />
        <p>
          On the first page of the last track, we worked out the best a heap of words can do: 100%, 75%, 75%, 69% for 0, 1, 2 and 4 other nouns. The networks without marks land there. There&rsquo;s nothing wrong with their training. The information simply isn&rsquo;t in what they see.
        </p>

        <h2>The simplest repair</h2>
        <p>
          Give every <em>place</em> a vector of its own, and add it to the vector of the word that stands there:
        </p>
        <MathBlock>{String.raw`x_t = \text{vector of word}_t + \text{vector of place } t`}</MathBlock>
        <p>
          Now &ldquo;dog in first place&rdquo; and &ldquo;dog in third place&rdquo; are different inputs. A query can ask for a noun, for the second place, or for both. How such marks should look is a question with several good answers. The next two pages show them.
        </p>
        <p>
          Isn&rsquo;t the word spoiled if you add something to it? In practice, no. The vectors are long, and the network learns to keep the two apart, for example by using some directions for words and others for places.
        </p>

        <Quiz
          accent={BLUE}
          quick
          questions={[{
            q: <>For which job would attention <em>without</em> any marks for places be just right?</>,
            options: ["Translating sentences", "Working with a set of points or a basket of goods, where order means nothing", "Guessing the next word"],
            answer: 1,
            explain: <>If the order carries no meaning, it&rsquo;s a strength not to see it. The model then can&rsquo;t learn silly rules such as &ldquo;the third item matters&rdquo;. Models for sets and for <em>graphs</em> use exactly that.</>,
          }]}
        />

        <Backlinks items={[{ label: "One thing after another", href: "/learn/recurrent-networks" }, { label: "Word order is gone", href: "/learn/text-as-numbers/word-order" }]} />
      </div>

      <PrevNext prev={{ href: "/learn/attention-and-transformers/heat-maps", label: "What a heat map can’t tell you" }} next={{ href: "/learn/attention-and-transformers/waves", label: "Waves as positions" }} />
    </article>
  );
}
