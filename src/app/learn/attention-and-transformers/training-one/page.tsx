import Link from "next/link";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { PredictPrompt } from "@/components/PredictPrompt";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { FORMER_NUMBERS_SETUP } from "@/lib/runtimeSetup";
import { Quiz } from "@/components/Quiz";
import { Backlinks } from "@/components/Backlinks";
import { Facts } from "@/components/textDraw";

export const metadata = {
  title: "Training one — Manifold",
  description:
    "A decoder that learns to translate only by guessing the next word of lines like 'ninety seven = quatre vingt dix sept', trained in your browser. How the lessons are cut from the text, what to watch while it trains, and the recipe behind every language model.",
};

const BLUE = "var(--c-regression)";
const R = "/learn/attention-and-transformers";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const codeTrain = `rng = np.random.default_rng(0)
lines = {n: english(n) + ["="] + french(n) + ["."] for n in range(1000)}      # the training text
vocabulary = sorted({w for line in lines.values() for w in line})
number = {w: i for i, w in enumerate(vocabulary)}
order = rng.permutation(1000)
known, unseen = order[:800], order[800:]

d = 48
def table(a, b):
    return Tensor(rng.normal(size=(a, b)) / np.sqrt(a))
words, spots = Tensor(rng.normal(size=(len(vocabulary), d)) * 0.5), Tensor(rng.normal(size=(20, d)) * 0.1)
Q, K, V, O, A, B, out = table(d, d), table(d, d), table(d, d), table(d, d), table(d, 2 * d), table(2 * d, d), table(d, len(vocabulary))
a, b, root = Tensor(np.zeros(2 * d)), Tensor(np.zeros(d)), Tensor(1 / np.sqrt(d))

def model(texts):
    n = texts.shape[1]
    x = rows(words, texts) + rows(spots, np.arange(n))
    y = norm(x)
    x = x + shares((y @ Q) @ swap(y @ K) * root + Tensor(np.triu(np.full((n, n), -1e9), 1))) @ (y @ V) @ O
    x = x + relu(norm(x) @ A + a) @ B + b
    return norm(x) @ out

def write(n):                                                  # go on after "ninety seven ="
    text = [number[w] for w in english(n) + ["="]]
    start = len(text)
    while len(text) < start + 11 and vocabulary[text[-1]] != ".":
        text.append(int(model(np.array([text])).value[0, -1].argmax()))
    return [vocabulary[i] for i in text[start:-1]]

optimiser = Adam([words, spots, Q, K, V, O, A, a, B, b, out], step_size=0.005)
for step in range(1, 301):
    some = [lines[n] for n in rng.choice(known, 32)]
    longest = max(map(len, some))
    texts = np.array([[number[w] for w in line] + [number["."]] * (longest - len(line)) for line in some])
    reads, should_say = texts[:, :-1], texts[:, 1:]            # the same text, moved by one word
    mistake = loss(flat(model(reads)), should_say.reshape(-1))
    mistake.backward()
    optimiser.step()
    if step % 100 == 0:
        right = np.mean([write(n) == french(n) for n in unseen[:100]])
        print(f"step {step}: loss {float(mistake.value):.2f}, new numbers right: {right:.0%}")

for n in [97, 71, 342]:
    print("seen before:" if n in known else "never seen: ", " ".join(english(n)), "=", " ".join(write(n)))`;
const outTrain = `step 100: loss 0.45, new numbers right: 75%
step 200: loss 0.45, new numbers right: 90%
step 300: loss 0.40, new numbers right: 95%
seen before: ninety seven = quatre vingt dix sept
seen before: seventy one = soixante et un
seen before: three hundred and forty two = trois cent quarante deux`;

export default function TrainingOnePage() {
  return (
    <article>
      <LessonHeader
        chips={["Attention & transformers", "Practitioner"]}
        title={<>Training one</>}
        intro={<>No reader, no writer, no two languages. One text, &ldquo;ninety seven = quatre vingt dix sept&rdquo;, and a model that guesses the next word. It has learned to translate by accident.</>}
      />

      <div className="lesson">
        <h2>Everything is text</h2>
        <p>
          The <Link href={`${R}/looking-across`} style={link}>translator with two halves</Link> had a reader for English and a writer for French. Now throw that away. Take a <Link href={`${R}/the-decoder`} style={link}>decoder</Link>, the model that only ever guesses the next word, and give it lines like this one:
        </p>
        <p style={{ fontFamily: "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace" }}>ninety seven = quatre vingt dix sept .</p>
        <p>
          Nobody tells it that these are two languages, or what the sign = means. It simply learns what comes next. After &ldquo;=&rdquo;, some French word comes, and which one depends on what stood before. To guess well, it <em>has</em> to translate.
        </p>
        <p>
          Afterwards you use it by giving it the beginning, &ldquo;ninety seven =&rdquo;, and letting it go on. If that reminds you of how people talk to chat models, you&rsquo;re right. It&rsquo;s the same thing.
        </p>

        <PredictPrompt
          accent={BLUE}
          prompt={<>One block, one head, 48 numbers for each word, 300 steps, 800 lines of text. How many of the numbers it has never seen will it translate without a mistake?</>}
          options={["About 10%", "About 50%", "More than 90%"]}
          nudge="Locked in. It takes about ten seconds in your browser."
        />

        <CodeBlock setup={FORMER_NUMBERS_SETUP} fromScratch={codeTrain} />
        <CodeOutput>{outTrain}</CodeOutput>
        <p>
          After 300 steps, about 95% of the numbers it has never seen come out perfectly. The pair of recurrent networks that you <Link href="/learn/recurrent-networks/reader-and-writer" style={link}>trained in the last track</Link> stopped at 73%, after nearly four times as many steps.
        </p>
        <p>
          Look at the second example, though. Seventy-one is <em>soixante et onze</em>, &ldquo;sixty and eleven&rdquo;. The model writes <em>soixante et un</em>, 61, although it has seen the right line. It&rsquo;s the only number of its kind, and the rule for 21, 31, 41 and 61 is stronger. Exceptions have to be seen often, or they&rsquo;re smoothed away.
        </p>

        <h2>Where the lessons come from</h2>
        <p>
          The line that matters is <code>reads, should_say = texts[:, :-1], texts[:, 1:]</code>. What the model reads is the text without its last word. What it should say is the text without its first. At each place, the right answer is the word that stands one further on. The cover makes sure that it can&rsquo;t simply look.
        </p>
        <p>
          So a line of 7 words gives 6 lessons, and nobody had to label anything. Some of them are hopeless: what comes after &ldquo;ninety&rdquo;? It could be any digit. That&rsquo;s why the loss doesn&rsquo;t go to 0. It sinks to the <Link href="/learn/recurrent-networks/how-surprised" style={link}>surprise</Link> that&rsquo;s really in the text, and stays there.
        </p>

        <h2>What to watch</h2>
        <Facts
          head={["You see", "It probably means"]}
          rows={[
            ["the loss doesn’t move at all from the start", "step size too small or far too large, or norms in the wrong place"],
            ["it falls to nearly 0 within minutes", <>the model sees its answers. Check the <Link key="a" href={`${R}/no-peeking`} style={link}>cover</Link></>],
            ["it jumps up and stays there", <>one huge slope. <Link key="b" href="/learn/optimisation/clipping" style={link}>Clip</Link>, and warm up more slowly</>],
            ["training loss falls, loss on new text rises", "it learns the text by heart. More text, a smaller model, or dropout"],
            ["both fall, but what it writes is poor", "look at the texts themselves. The loss is an average over easy words, too"],
          ]}
        />

        <h2>The recipe, large and small</h2>
        <ol>
          <li>Text, cut into <Link href="/learn/text-as-numbers/pieces-of-words" style={link}>pieces of words</Link>.</li>
          <li>A decoder with d, L and V as your budget allows.</li>
          <li>Stretches of a fixed length, many at once, and the next word as the answer everywhere.</li>
          <li>AdamW, a warm-up, then slow cooling, clipping at 1.</li>
          <li>A stretch of text that&rsquo;s never trained on, to check.</li>
        </ol>
        <p>
          That&rsquo;s the recipe of this page, and it&rsquo;s also the recipe of the largest models. They have 100,000 times more numbers, a million times more text, and thousands of computers. What such a model can do afterwards, and how you teach it to be helpful, is the subject of the next track.
        </p>

        <Quiz
          accent={BLUE}
          questions={[
            {
              q: <>The model is good at &ldquo;ninety seven =&rdquo;. What happens if you give it &ldquo;quatre vingt dix sept =&rdquo;?</>,
              options: ["It translates back into English", "It writes something, but not a sensible translation", "It says that it doesn’t know"],
              answer: 1,
              explain: <>It has only ever seen lines in one direction, so French before the sign is new to it. And it can&rsquo;t say &ldquo;I don&rsquo;t know&rdquo;. It always gives a next word. You&rsquo;ll meet both facts again with much larger models.</>,
            },
            {
              q: <>Why are the 200 test numbers never used in training?</>,
              options: ["To save time", "Because otherwise you couldn’t tell knowing by heart from having understood the pattern", "Because they’re too hard"],
              answer: 1,
              explain: <>A model that has seen all 1,000 lines could store them. Only new numbers show whether it has learned how the words are put together.</>,
            },
          ]}
        />

        <Backlinks items={[{ label: "The decoder", href: `${R}/the-decoder` }, { label: "Learning with the answer in hand", href: "/learn/recurrent-networks/answer-in-hand" }]} />
      </div>

      <PrevNext prev={{ href: "/learn/attention-and-transformers/building-one", label: "Building one, cell by cell" }} next={{ href: "/learn/attention-and-transformers/a-head-that-copies", label: "A head that copies" }} />
    </article>
  );
}
