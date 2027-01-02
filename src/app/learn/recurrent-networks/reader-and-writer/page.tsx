import Link from "next/link";
import { M, MathBlock } from "@/components/Math";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { PredictPrompt } from "@/components/PredictPrompt";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { ENGINE_NUMBERS_SETUP } from "@/lib/runtimeSetup";
import { Quiz } from "@/components/Quiz";
import { Backlinks } from "@/components/Backlinks";
import facts from "@/data/seqFacts.json";
import { big, share } from "@/lib/say";
import { Facts } from "@/components/textDraw";
import { NumberTranslatorLab } from "@/components/labs/NumberTranslatorLab";

export const metadata = {
  title: "A reader and a writer — Manifold",
  description:
    "Encoder and decoder: one recurrent network reads the whole sentence into a row of numbers, a second one writes from it. With a trained translator from English to French numbers that runs live in the page, and a smaller one you train yourself.",
};

const BLUE = "var(--c-regression)";
const R = "/learn/recurrent-networks";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const T = facts.numbers;
const codePair = `rng = np.random.default_rng(0)
english_words = ["(nothing)"] + sorted({w for n in range(1000) for w in english(n)})
french_words = ["(begin)", "(stop)"] + sorted({w for n in range(1000) for w in french(n)})
size = 64

def table(rows_, columns, scale):
    return Tensor(rng.normal(size=(rows_, columns)) * scale)

E1, W1, U1, b1 = table(len(english_words), 16, 0.5), table(16, size, 0.3), table(size, size, 0.1), table(1, size, 0)
E2, W2, U2, b2 = table(len(french_words), 16, 0.5), table(16, size, 0.3), table(size, size, 0.1), table(1, size, 0)
V, c = table(size, len(french_words), 0.1), table(1, len(french_words), 0)

def prepare(numbers):                             # word numbers; short sentences are filled up
    A = [[english_words.index(w) for w in english(n)] for n in numbers]
    B = [[0] + [french_words.index(w) for w in french(n)] + [1] for n in numbers]
    long_a, long_b = max(map(len, A)), max(map(len, B))
    return (np.array([[0] * (long_a - len(a)) + a for a in A]),
            np.array([b + [1] * (long_b - len(b)) for b in B]))

def read(texts):                                  # the reader
    h = Tensor(np.zeros((len(texts), size)))
    for t in range(texts.shape[1]):
        h = tanh(rows(E1, texts[:, t]) @ W1 + h @ U1 + b1)
    return h

def write_one(h, word):                           # one step of the writer
    h = tanh(rows(E2, word) @ W2 + h @ U2 + b2)
    return h, h @ V + c

order = rng.permutation(1000)
known, unseen = order[:800], order[800:]
optimiser = Adam([E1, W1, U1, b1, E2, W2, U2, b2, V, c], step_size=0.004)
for step in range(1100):
    texts, target = prepare(rng.choice(known, 32))
    h, mistake = read(texts), Tensor([0.0])       # the reader's last note is the writer's first
    for t in range(target.shape[1] - 1):
        h, scores = write_one(h, target[:, t])
        mistake = mistake + loss(scores, target[:, t + 1])
    mistake.backward()
    optimiser.step()

def translate(n):
    h, word, out = read(prepare([n])[0]), np.array([0]), []
    for _ in range(10):
        h, scores = write_one(h, word)
        word = scores.value.argmax(axis=1)
        if word[0] == 1:
            break
        out.append(french_words[word[0]])
    return out

right = [translate(n) == french(n) for n in unseen]
print("numbers it has never seen:", round(100 * np.mean(right)), "% right")
for n in unseen[:4]:
    print(n, "->", " ".join(translate(n)))`;
const outPair = `numbers it has never seen: 73 % right
355 -> trois cent cinquante cinq
50 -> huit cent cinquante deux
785 -> sept cent quatre vingt cinq
912 -> trois cent douze`;

export default function ReaderAndWriterPage() {
  return (
    <article>
      <LessonHeader
        chips={["Recurrent networks", "Core idea"]}
        title={<>A reader and a writer</>}
        intro={<>Ninety-seven is &ldquo;quatre-vingt-dix-sept&rdquo;: four twenties, ten, seven. Two words become four, and none of them stands for another. How would you translate that word by word? You wouldn&rsquo;t.</>}
      />

      <div className="lesson">
        <h2>First understand, then write</h2>
        <p>
          In a translation, the two sentences don&rsquo;t have the same length, and their words don&rsquo;t stand in the same order. So a network that answers at each word can&rsquo;t do it. It would have to write the first French word before it has read the second English one.
        </p>
        <p>The way out is the one you&rsquo;d take yourself. Read the whole sentence. Then put it aside and write what it said. That takes two recurrent networks:</p>
        <ul>
          <li>The <strong>encoder</strong>, here called the <em>reader</em>, goes through the sentence and says nothing. Only its last state counts.</li>
          <li>The <strong>decoder</strong>, the <em>writer</em>, starts <em>from that state</em>. It writes a word, reads its own word as the next input, writes another one, and goes on until it writes a special word that means <em>stop</em>.</li>
        </ul>
        <MathBlock>{String.raw`\text{reader: } h_t = f(h_{t-1},\ \text{word}_t) \qquad \text{writer: } s_0 = h_{\text{last}},\quad s_k = g(s_{k-1},\ \text{own word}_{k-1})`}</MathBlock>
        <p>
          The writer is nothing else than a <Link href={`${R}/guessing-by-counting`} style={link}>language model</Link> of French. It guesses the next word. Only it doesn&rsquo;t start from an empty note, but from one that says what the sentence should be about.
        </p>

        <h2>A language where every answer is known</h2>
        <p>
          We translate numbers in words, from English into French. That&rsquo;s small enough to train in a minute, and yet it&rsquo;s a real translation with all its traps. In French, 71 is &ldquo;sixty and eleven&rdquo;, 80 is &ldquo;four twenties&rdquo; and 97 &ldquo;four twenties ten seven&rdquo;. The English &ldquo;and&rdquo; mostly disappears. &ldquo;One hundred&rdquo; loses its &ldquo;one&rdquo;. And unlike with real sentences, there&rsquo;s exactly one right answer, so we can count.
        </p>

        <PredictPrompt
          accent={BLUE}
          prompt={<>The translator has seen {big(T.train)} of the million numbers below 1,000,000. How many of the numbers it hasn&rsquo;t seen will it translate perfectly, down to the last word?</>}
          options={["About a third", "About two thirds", "More than nine out of ten"]}
          nudge="Locked in. The network in the lab is the real one."
        />

        <LabFrame
          accent={BLUE}
          tryThis={<>Look at 97 word by word: how sure is the writer at each step, and what were its second choices? Then try to catch it. Whole thousands and whole hundreds are a good place to look.</>}
          insight={<>It gets {share(T.live, 1)} of the unseen numbers right, and it&rsquo;s nearly always very sure. But 200 becomes &ldquo;deux cent&rdquo; without its s, and 80,000 becomes &ldquo;quatre vingt mille quatre vingts&rdquo;. Round numbers are rare if you draw at random, so it hardly ever saw a sentence that ends that early. A network knows what it has seen often.</>}
        >
          <NumberTranslatorLab />
        </LabFrame>

        <h2>Train one yourself</h2>
        <p>
          This one is smaller: numbers below 1,000, plain cells without gates, and our <Link href={`${R}/a-small-engine`} style={link}>small engine</Link>. It learns from 800 numbers, and the other 200 are the test. It takes a few seconds:
        </p>
        <CodeBlock setup={ENGINE_NUMBERS_SETUP} fromScratch={codePair} />
        <CodeOutput>{outPair}</CodeOutput>
        <p>
          Look at the two mistakes. 50 gets hundreds that aren&rsquo;t there, because nine out of ten numbers in its lessons have some. And 912 ends right and begins wrong: the end of what was read is fresher in the note than the beginning. With more numbers and with gates, as in the lab, both go away.
        </p>
        <p>
          If you run it yourself, it takes a quarter of a minute, and you may get 72% or 74%. Another computer rounds the last digits a little differently, and 1,100 steps of training blow that up.
        </p>
        <p>
          Two details of the code are worth noticing. The line <code>h, mistake = read(texts), ...</code> is the whole connection between the two networks, one row of {64} numbers. And during training the writer is handed the <em>right</em> previous word, not its own. The <Link href={`${R}/answer-in-hand`} style={link}>next page</Link> is about that.
        </p>

        <h2>What it&rsquo;s good for</h2>
        <Facts
          head={["The reader reads", "The writer writes"]}
          rows={[
            ["a sentence in one language", "the same sentence in another"],
            ["a long article", "a summary in three lines"],
            ["a question", "an answer"],
            ["a recording, cut into short sounds", "the words"],
            ["a picture (then the reader is a convolutional network)", "a sentence about it"],
          ]}
        />
        <p>
          Between 2014 and 2017, this was how machines translated. Then the reader and the writer got better insides, but the two roles are still there in many models today.
        </p>

        <Quiz
          accent={BLUE}
          quick
          questions={[{
            q: <>Why does the writer need a word for &ldquo;stop&rdquo;?</>,
            options: ["To save time", "Because nothing else tells it how long the answer should be", "Because French sentences end with a full stop"],
            answer: 1,
            explain: <>The length of the answer isn&rsquo;t known before. So stopping is something the writer has to decide, like any other word, and it can get it wrong: too early, too late, or never. That&rsquo;s why real programs also set a limit.</>,
          }]}
        />

        <Backlinks items={[{ label: "One answer, or one per word", href: `${R}/one-answer-or-many` }, { label: "Guessing by counting", href: `${R}/guessing-by-counting` }]} />
      </div>

      <PrevNext prev={{ href: "/learn/recurrent-networks/numbers-over-time", label: "Numbers over time" }} next={{ href: "/learn/recurrent-networks/answer-in-hand", label: "Learning with the answer in hand" }} />
    </article>
  );
}
