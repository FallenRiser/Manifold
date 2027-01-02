import Link from "next/link";
import { M, MathBlock } from "@/components/Math";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { PredictPrompt } from "@/components/PredictPrompt";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { ENGINE_SENTENCES_SETUP } from "@/lib/runtimeSetup";
import { Quiz } from "@/components/Quiz";
import { Backlinks } from "@/components/Backlinks";
import { Facts } from "@/components/textDraw";

export const metadata = {
  title: "The decoder — Manifold",
  description:
    "A stack of covered blocks that guesses the next word: how it's trained on every place of a text at once, how it writes, and what it has in common with counting pairs of words. With a complete small decoder in forty lines of NumPy.",
};

const BLUE = "var(--c-regression)";
const R = "/learn/attention-and-transformers";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const codeDecoder = `rng = np.random.default_rng(0)

def softmax_(z):
    e = np.exp(z - z.max(axis=-1, keepdims=True))
    return e / e.sum(axis=-1, keepdims=True)

def norm(x):
    return (x - x.mean(axis=-1, keepdims=True)) / (x.std(axis=-1, keepdims=True) + 1e-5)

class Decoder:
    def __init__(self, vocabulary_size, d=32, heads=4, blocks=2, longest=50):
        t = lambda a, b: rng.normal(size=(a, b)) / np.sqrt(a)
        self.words, self.places = rng.normal(size=(vocabulary_size, d)), rng.normal(size=(longest, d)) * 0.1
        self.blocks = [{"look": [t(d, d) for _ in range(4)], "think": [t(d, 4 * d), t(4 * d, d)]} for _ in range(blocks)]
        self.heads = heads

    def look(self, x, tables):
        n, d = x.shape
        cut = lambda y: y.reshape(n, self.heads, d // self.heads).transpose(1, 0, 2)
        q, k, v = [cut(x @ table) for table in tables[:3]]
        scores = q @ k.transpose(0, 2, 1) / np.sqrt(d // self.heads)
        scores[:, np.triu(np.ones((n, n), dtype=bool), 1)] = -np.inf          # no peeking
        return (softmax_(scores) @ v).transpose(1, 0, 2).reshape(n, d) @ tables[3]

    def __call__(self, text):
        x = self.words[text] + self.places[:len(text)]
        for block in self.blocks:
            x = x + self.look(norm(x), block["look"])
            x = x + np.maximum(0, norm(x) @ block["think"][0]) @ block["think"][1]
        return softmax_(norm(x) @ self.words.T)                 # the table of words is used once more

model = Decoder(len(vocabulary))
text = np.array([number_of[w] for w in "the dog near the cats".split()])
chances = model(text)
print("chances:", chances.shape, "- one row for each word, one column for each word it may write")

shorter = model(text[:3])
print("row 3 the same for a shorter text:", np.allclose(chances[2], shorter[2]))
print("its guess after the last word:", vocabulary[chances[-1].argmax()], "(untrained, so nonsense)")`;
const outDecoder = `chances: (5, 21) - one row for each word, one column for each word it may write
row 3 the same for a shorter text: True
its guess after the last word: cats (untrained, so nonsense)`;

export default function TheDecoderPage() {
  return (
    <article>
      <LessonHeader
        chips={["Attention & transformers", "Core idea"]}
        title={<>The decoder</>}
        intro={<>Cover the future, stack the blocks, guess the next word. That&rsquo;s all there is inside the large chat models. The rest is size.</>}
      />

      <div className="lesson">
        <h2>An encoder with a cover</h2>
        <p>
          Take the stack from the <Link href={`${R}/the-encoder`} style={link}>last page</Link> and make two changes. Cover the future in every round of attention. And at the end, turn each output vector into a chance for every word of the vocabulary. That&rsquo;s a <strong>decoder</strong>. (The name is a leftover from translation, where one half encodes and the other decodes. Here nothing is being decoded.)
        </p>
        <p>
          Everything called GPT is of this kind, and so are nearly all other chat models.
        </p>

        <h2>The oldest question of this family</h2>
        <p>
          What it does is what a <Link href="/learn/recurrent-networks/guessing-by-counting" style={link}>counting model</Link> did on the second page of the last track: given what came before, what&rsquo;s the chance of each next word? It&rsquo;s trained on the same <Link href="/learn/recurrent-networks/how-surprised" style={link}>surprise in bits</Link>. Only it no longer looks at two or three words. It looks at all of them.
        </p>
        <Facts
          head={["", "Counting", "Recurrent", "Decoder"]}
          rows={[["Looks at", "the last few words", "one note about everything", "every earlier word, directly"], ["Similar words", "strangers to each other", "similar vectors", "similar vectors"], ["Lessons in a text of 1,000 words", "1,000", "1,000, one after the other", "1,000, side by side"]]}
        />

        <PredictPrompt
          accent={BLUE}
          prompt={<>A decoder is given 5 words. How many guesses does it make in one pass?</>}
          options={["1, for word 6", "5, one after each word", "As many as there are words in the vocabulary"]}
          nudge="Locked in. Look at the shape in the output below."
        />

        <h2>Forty lines</h2>
        <CodeBlock setup={ENGINE_SENTENCES_SETUP} fromScratch={codeDecoder} />
        <CodeOutput>{outDecoder}</CodeOutput>
        <p>
          Five rows, because it guesses after <em>every</em> word. In training, all five are compared with what really came next. In use, only the last row counts.
        </p>
        <p>
          The second line is the cover at work: the row after word 3 is the same, whether words 4 and 5 are there or not. That&rsquo;s what makes the five lessons honest. It will also be the key to <Link href={`${R}/not-twice`} style={link}>saving a lot of work</Link>.
        </p>
        <p>
          Look at the line that begins with <code>return softmax_</code>. The score of a word is the dot product of the last vector with that word&rsquo;s own vector from the table at the start. So the model&rsquo;s last vector says where it wants to go, and the nearest words get the highest chances.
        </p>

        <h2>How it writes</h2>
        <ol>
          <li>Put in the text so far.</li>
          <li>Take the last row, and choose a word: the likeliest one, or one drawn by lot with these chances.</li>
          <li>Add it to the text, and start again.</li>
        </ol>
        <p>
          It sees its own words exactly like yours. There&rsquo;s no plan behind it, no draft, and nothing is taken back. That such a simple loop can write programs and poems is astonishing, and nobody fully understands it. But the loop itself is no secret. You could write it now.
        </p>

        <Quiz
          accent={BLUE}
          quick
          questions={[{
            q: <>Why can a decoder also sort messages, although it only guesses next words?</>,
            options: ["It can’t", "You can ask for the answer as a next word: “This message is about: ___”", "It has a second output for that"],
            answer: 1,
            explain: <>Nearly any job can be written as a text that wants to be continued. That&rsquo;s the reason why one kind of model has taken over so many jobs. Whether it&rsquo;s the <em>cheapest</em> way to sort messages is another question.</>,
          }]}
        />

        <Backlinks items={[{ label: "No peeking ahead", href: `${R}/no-peeking` }, { label: "Guessing by counting", href: "/learn/recurrent-networks/guessing-by-counting" }]} />
      </div>

      <PrevNext prev={{ href: "/learn/attention-and-transformers/the-encoder", label: "The encoder" }} next={{ href: "/learn/attention-and-transformers/looking-across", label: "Looking across" }} />
    </article>
  );
}
