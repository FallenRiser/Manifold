import Link from "next/link";
import { M, MathBlock } from "@/components/Math";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { PredictPrompt } from "@/components/PredictPrompt";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { SMALL_WORLD_SETUP } from "@/lib/runtimeSetup";
import facts from "@/data/textFacts.json";
import { big, share } from "@/lib/say";
import { Facts } from "@/components/textDraw";
import { SentenceMeanLab } from "@/components/labs/SentenceMeanLab";

export const metadata = {
  title: "From words to sentences — Manifold",
  description:
    "A model wants one row for a whole text, and you have a vector for each word. The simplest answer is to take the average. It works better than it should, it closes the gap between hot coffee and warm tea, and it forgets the order once more.",
};

const BLUE = "var(--c-regression)";
const R = "/learn/text-as-numbers";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const r = String.raw;
const S = facts.use.score as Record<string, number[]>;
const codeMean = `words = sorted({w for sentence in sentences for w in sentence})
place = {w: i for i, w in enumerate(words)}

# Word vectors as on the page about squeezing: count, surprise, squeeze.
table = np.zeros((len(words), len(words)))
for sentence in sentences:
    for i in range(len(sentence)):
        for j in range(max(0, i - 2), min(len(sentence), i + 3)):
            if i != j:
                table[place[sentence[i]], place[sentence[j]]] += 1
totals = table.sum(axis=1)
by_chance = np.outer(totals, totals) / table.sum()
surprise = np.maximum(np.log2(np.maximum(table, 1e-9) / by_chance), 0)
U, strength, _ = np.linalg.svd(surprise)
vectors = U[:, :6] * np.sqrt(strength[:6])
vectors = vectors / np.linalg.norm(vectors, axis=1, keepdims=True)

def mean_vector(text):
    lines = [place[word] for word in text.split()]
    return vectors[lines].mean(axis=0)

def likeness(a, b):
    u, v = mean_vector(a), mean_vector(b)
    return u @ v / np.linalg.norm(u) / np.linalg.norm(v)

pairs = [
    ("hot coffee", "warm tea"),
    ("hot coffee", "the child bakes"),
    ("the child eats the cake", "the cake eats the child"),
]
for a, b in pairs:
    print(f"{likeness(a, b):5.2f}   {a}  |  {b}")`;
const outMean = ` 1.00   hot coffee  |  warm tea
 0.08   hot coffee  |  the child bakes
 1.00   the child eats the cake  |  the cake eats the child`;

export default function SentencesPage() {
  return (
    <article>
      <LessonHeader
        chips={["Language & sequences", "Core idea"]}
        title={<>From words to sentences</>}
        intro={<>Every word has its point now. But a review isn&rsquo;t a point, it&rsquo;s nine of them. And the next review has four. Your model still wants one row, always of the same length.</>}
      />

      <div className="lesson">
        <h2>Take the average</h2>
        <p>
          The simplest idea is hard to beat: add up the vectors of all words and divide by their number.
        </p>
        <MathBlock>{r`v_{\text{text}} = \frac{1}{n}\,(v_1 + v_2 + \dots + v_n)`}</MathBlock>
        <p>
          The result has as many numbers as a single word vector, whatever the length of the text. Think of it as the centre of a cloud of points. A text about car repairs has its centre in the car region, whether it says <em>engine</em> or <em>motor</em>.
        </p>

        <PredictPrompt
          accent={BLUE}
          prompt={<>&ldquo;The car engine is broken&rdquo; and &ldquo;my bike has a bad battery&rdquo; share no word. &ldquo;The team won the game&rdquo; and &ldquo;the doctor treated the disease&rdquo; share <em>the</em>, twice. Which pair does the average call more alike?</>}
          options={["The first", "The second", "Both the same"]}
          nudge="Locked in. The first two buttons in the lab are these pairs."
        />

        <LabFrame
          accent={BLUE}
          tryThis={<>Go through the four pairs and compare the two bars each time. Where are the vectors right and the shared words wrong? In the last two pairs, something goes wrong with both. What?</>}
          insight={<>Same subject, no shared word: 0.00 by words, 0.83 by vectors. Different subjects that share only <em>the</em>: 0.57 against 0.51. But &ldquo;the dog chased the man&rdquo; and its reverse are <em>exactly</em> the same for both, because a sum doesn&rsquo;t know its order. And a hot engine is like a cold one with 0.96. The average repaired one
            gap and left the other open.</>}
        >
          <SentenceMeanLab />
        </LabFrame>

        <h2>Not all words deserve the same voice</h2>
        <p>
          In a plain average, <em>the</em> counts as much as <em>engine</em>. You already know the cure: weigh each word by how <Link href={`${R}/rare-words`} style={link}>rare</Link> it is, before you average. On the forum messages, with 2 labelled examples for each of the 20 forums, that alone lifts the score from {share(S["mean of vectors"][0], 1)} to{" "}
          {share(S["weighted mean"][0], 1)}. With all labels it&rsquo;s {share(S["mean of vectors"][4], 1)} against {share(S["weighted mean"][4], 1)}.
        </p>

        <CodeBlock setup={SMALL_WORLD_SETUP} fromScratch={codeMean} />
        <CodeOutput>{outMean}</CodeOutput>
        <p>
          <em>Hot coffee</em> and <em>warm tea</em>, the two that shared nothing at the beginning of this track, are now practically the same text. And a child that eats a cake is the same as a cake that eats a child.
        </p>

        <h2>What an average can&rsquo;t hold</h2>
        <ul>
          <li><strong>Long texts blur.</strong> The centre of a cloud that touches five subjects lies in the middle, near none of them. For long documents, cut them into paragraphs and give each its own vector.</li>
          <li><strong>One word, one point.</strong> <em>Bank</em> has the same vector by the river and in the city. The vectors of this track are fixed. The words around it can&rsquo;t change them.</li>
          <li><strong>Order is lost</strong>, as in every bag.</li>
        </ul>

        <Callout color={BLUE} title="The better tool, and why you understand it now">
          <p style={{ marginBottom: 0 }}>
            Today&rsquo;s <strong>sentence embeddings</strong> come from a transformer that reads the whole sentence and first gives each word a vector that fits <em>this</em> sentence. After that, many of them do what you did here: they take the average. In the <Link href="/learn/message-routing-capstone/pretrained-embeddings" style={link}>message-routing capstone</Link>{" "}
            you can see what such a model brings in a real job.
          </p>
        </Callout>
      </div>

      <PrevNext prev={{ href: "/learn/text-as-numbers/the-embedding-layer", label: "The embedding layer" }} next={{ href: "/learn/text-as-numbers/borrowing-vectors", label: "Borrowing vectors" }} />
    </article>
  );
}
