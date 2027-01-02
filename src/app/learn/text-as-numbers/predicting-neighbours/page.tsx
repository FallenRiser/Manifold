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
import { SkipGramLab } from "@/components/labs/SkipGramLab";

export const metadata = {
  title: "Predicting the neighbours — Manifold",
  description:
    "Give the model a word and let it guess who stands nearby. Every wrong guess moves the word's point a little, and in the end words with the same neighbours stand in the same place. The skip-gram model behind word2vec, trained in your browser.",
};

const BLUE = "var(--c-regression)";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const r = String.raw;
const codeSoft = `words = sorted({w for sentence in sentences for w in sentence})
place = {w: i for i, w in enumerate(words)}
V, D = len(words), 6

# How often does each word have each other word as a neighbour?
table = np.zeros((V, V))
for sentence in sentences:
    for i in range(len(sentence)):
        for j in range(len(sentence)):
            if i != j and abs(i - j) <= 2:
                table[place[sentence[i]], place[sentence[j]]] += 1
share = table / table.sum()

rng = np.random.default_rng(0)
centre = rng.normal(0, 0.1, (V, D))      # a word when it asks
around = rng.normal(0, 0.1, (V, D))      # a word when it stands nearby

for step in range(2001):
    # The guess: a softmax over all words, for every word at once.
    scores = centre @ around.T
    guess = np.exp(scores - scores.max(axis=1, keepdims=True))
    guess = guess / guess.sum(axis=1, keepdims=True)

    if step % 1000 == 0:
        loss = -(share * np.log2(guess)).sum()
        print(f"step {step:4}  surprise at the true neighbour: {loss:.2f} bits")

    # Too much probability on a word gives a positive error, too little a negative one.
    error = share.sum(axis=1, keepdims=True) * guess - share
    new_centre = centre - 2 * error @ around
    around = around - 2 * error.T @ centre
    centre = new_centre

unit = centre / np.linalg.norm(centre, axis=1, keepdims=True)
for word in ["coffee", "cook", "cake"]:
    order = np.argsort(-(unit @ unit[place[word]]))
    print(f"{word:7} nearest three: {sorted(words[i] for i in order[1:4])}")`;
const outSoft = `step    0  surprise at the true neighbour: 4.86 bits
step 1000  surprise at the true neighbour: 2.88 bits
step 2000  surprise at the true neighbour: 2.87 bits
coffee  nearest three: ['juice', 'soup', 'tea']
cook    nearest three: ['child', 'guest', 'waiter']
cake    nearest three: ['bread', 'kitchen', 'pie']`;

export default function PredictingPage() {
  return (
    <article>
      <LessonHeader
        chips={["Language & sequences", "Core idea"]}
        title={<>Predicting the neighbours</>}
        intro={<>Here&rsquo;s a word: <em>pours</em>. Guess which words stand near it. <em>Coffee</em>? <em>Cup</em>? To get good at this game, you have to know what the word means. So let a model play it.</>}
      />

      <div className="lesson">
        <h2>The other way round</h2>
        <p>
          So far you counted first and squeezed afterwards. Now you skip the big table. Give every word a short row of numbers right away, at random. Then go through the text. At each word, let the model guess the neighbours, see how wrong it was, and move the numbers a little so that it would have guessed better. That&rsquo;s{" "}
          <Link href="/learn/linear-regression/roll-downhill" style={link}>gradient descent</Link>, and the numbers you&rsquo;re left with are word vectors.
        </p>
        <p>
          Nobody is interested in the guesses themselves. They&rsquo;re an excuse. The game can only be won by a model that puts similar words in similar places, and the places are what we want. This recipe became famous in 2013 under the name <strong>word2vec</strong>.
        </p>

        <h2>How it guesses</h2>
        <p>
          Every word <M>w</M> has two rows of numbers: <M>{r`c_w`}</M> for the times when it stands in the <em>centre</em> and asks, and <M>{r`o_w`}</M> for the times when it stands <em>around</em> somebody else. How well does a neighbour fit the word in the centre? Take the dot product. A <Link href="/learn/logistic-regression/softmax-and-multinomial" style={link}>softmax</Link>{" "}
          over all words turns the fits into probabilities:
        </p>
        <MathBlock>{r`P(\text{neighbour } n \mid \text{centre } w) = \frac{e^{\,c_w \cdot o_n}}{\sum_{v} e^{\,c_w \cdot o_v}}`}</MathBlock>
        <p>
          On top stands the neighbour you ask about, and below the sum over the whole vocabulary, so that the probabilities add up to 1. The loss is the surprise at the neighbour that was really there, <M>{r`-\log_2 P`}</M>. If the model gave it 1/8, the loss is 3 bits.
        </p>

        <h2>Why similar words end up together</h2>
        <p>
          Think of <em>coffee</em> and <em>tea</em>. The model must give both of them the same guesses: <em>hot</em>, <em>pours</em>, <em>drinks</em>, <em>cup</em>. The guesses depend only on the row <M>{r`c_w`}</M>. So the easiest way to give the same guesses is to have nearly the same row. Descent finds it without being told.
        </p>

        <PredictPrompt
          accent={BLUE}
          prompt={<>A small café language has people, food, drinks, and the words <em>hot</em> and <em>warm</em>. In its sentences, only coffee, tea and <em>soup</em> are ever called hot. After training, where does <em>soup</em> stand?</>}
          options={["With the bread and the cake", "With coffee and tea", "Alone in the middle"]}
          nudge="Locked in. Move the slider slowly from 0 to 300 and follow the green dots."
        />

        <LabFrame
          accent={BLUE}
          tryThis={<>Move the slider from 0 to 300. After how many steps can you see the first groups? Which four words belong together at the end, and why might <em>milk</em> and <em>juice</em> stand apart from <em>coffee</em> and <em>tea</em>? Follow <em>soup</em> in particular.</>}
          insight={<>After about 100 steps the groups are there: people, baked things, hot things to drink. <em>Soup</em> leaves the food and goes to <em>coffee</em> and <em>tea</em>, because all three stand after <em>hot</em> and <em>warm</em>. <em>Milk</em> and <em>juice</em> never do, so they stay apart. The map shows how words are used in this
            text, not what a cookbook says.</>}
        >
          <SkipGramLab />
        </LabFrame>
        <p>
          The lab uses two numbers for each word, so that you can see the points. Real vectors have hundreds, because with two there isn&rsquo;t enough room to be close to some words and far from all the others.
        </p>

        <CodeBlock setup={SMALL_WORLD_SETUP} fromScratch={codeSoft} />
        <CodeOutput>{outSoft}</CodeOutput>
        <p>
          The loss starts at 4.86 bits. That&rsquo;s <M>{r`\log_2 29`}</M>, pure guessing among 29 words. It falls to 2.87 and hardly moves after that. It can&rsquo;t reach 0, because a word really does have many different neighbours. The best you can do is know how often each one comes.
        </p>

        <Callout color={BLUE} title="A free teacher">
          <p>
            Look at what was <em>not</em> needed here: labels. The text itself says who the true neighbour was. You can train on every sentence ever written, without paying anybody to mark anything. That&rsquo;s called <strong>self-supervised learning</strong>.
          </p>
          <p style={{ marginBottom: 0 }}>
            Remember this trick. Large language models are trained in the same way. They guess the <em>next</em> word and not a neighbour, and they use a much larger network. The free teacher is the same.
          </p>
        </Callout>

        <h2>The catch</h2>
        <p>
          Look at the formula again. For <em>one</em> guess, the sum below the line goes over the <em>whole vocabulary</em>. With 29 words nobody notices. Our forum messages have {big(facts.w2v.pairs)} pairs of neighbours and 8,000 words. That would be {Math.round((facts.w2v.pairs * 8000) / 1e9)} billion dot products for a single walk through the text. There&rsquo;s
          a wonderfully simple way out, and it&rsquo;s on the next page.
        </p>
      </div>

      <PrevNext prev={{ href: "/learn/text-as-numbers/topics", label: "What are these texts about?" }} next={{ href: "/learn/text-as-numbers/wrong-pairs", label: "Learning from wrong pairs" }} />
    </article>
  );
}
