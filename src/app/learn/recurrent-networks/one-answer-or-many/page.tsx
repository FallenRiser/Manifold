import Link from "next/link";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { PredictPrompt } from "@/components/PredictPrompt";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { SENTENCES_SETUP } from "@/lib/runtimeSetup";
import { Quiz } from "@/components/Quiz";
import { Backlinks } from "@/components/Backlinks";
import { Facts } from "@/components/textDraw";
import { Strip } from "@/components/textDraw";
import { JobShapeLab } from "@/components/labs/JobShapeLab";

export const metadata = {
  title: "One answer, or one per word — Manifold",
  description:
    "Many in and one out, one out for each one in, one in and many out: the arrangements of a recurrent network, which jobs need which, and what the shapes of the numbers look like in code. With the trick that turns one sentence into many lessons.",
};

const BLUE = "var(--c-regression)";
const R = "/learn/recurrent-networks";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const codeShapes = `rng = np.random.default_rng(0)
word_size, state_size = 5, 6
vectors = rng.normal(size=(len(vocabulary), word_size))
W = rng.normal(size=(word_size, state_size)) * 0.5
U = rng.normal(size=(state_size, state_size)) * 0.3

texts, answers = batch(rng, 3, gap=2)          # three sentences of eight words, as word numbers
print("texts:        ", texts.shape)

h = np.zeros((3, state_size))                  # one note for each sentence
notes = []
for t in range(texts.shape[1]):
    x = vectors[texts[:, t]]                   # word t of all three sentences at once
    h = np.tanh(x @ W + h @ U)
    notes.append(h)

all_notes = np.stack(notes, axis=1)
print("one per word: ", all_notes.shape, " (sentences, words, size of the note)")
print("one answer:   ", all_notes[:, -1].shape, "    (sentences, size of the note)")

words = "the dog near the cats runs".split()
print("reads:        ", words[:-1])
print("should say:   ", words[1:])`;
const outShapes = `texts:         (3, 8)
one per word:  (3, 8, 6)  (sentences, words, size of the note)
one answer:    (3, 6)     (sentences, size of the note)
reads:         ['the', 'dog', 'near', 'the', 'cats']
should say:    ['dog', 'near', 'the', 'cats', 'runs']`;

export default function OneAnswerOrManyPage() {
  return (
    <article>
      <LessonHeader
        chips={["Recurrent networks", "Core idea"]}
        title={<>One answer, or one per word</>}
        intro={<>The same cell can judge a review, guess every next word, or translate. Nothing inside it changes. You only decide at which steps you listen to it.</>}
      />

      <div className="lesson">
        <h2>Every step leaves a note</h2>
        <p>
          After each word there&rsquo;s a state. So a sentence of eight words gives eight states, and you may do with them what you like. Put a small layer on a state, and it becomes an answer:
        </p>
        <ul>
          <li><strong>Listen only at the end</strong>, and you get one answer for the whole text: is this review friendly? Which verb comes next?</li>
          <li><strong>Listen at every step</strong>, and you get one answer for each word: is this a name? Does a word end here?</li>
          <li><strong>Feed the answer back in</strong>, and the network writes: each word it says is the next one it reads.</li>
        </ul>

        <PredictPrompt
          accent={BLUE}
          prompt={<>&ldquo;Forty-one&rdquo; in French is &ldquo;quarante et un&rdquo;: two words become three. Which arrangement can do that?</>}
          options={["One answer for each word read", "Read everything first, then write", "One answer at the end"]}
          nudge="Locked in. The lab draws all of them."
        />

        <LabFrame
          accent={BLUE}
          tryThis={<>Go through the five jobs. For each one, ask at which box the answer is needed, and what has been read by then. Which jobs could also use a second network that reads from the right?</>}
          insight={<>The box in the middle is always the same. &ldquo;Mark where words end&rdquo; answers at every step, and it answers before it has seen the rest. Since the whole text is there anyway, a second reader from the right may help. &ldquo;Guess every next word&rdquo; may never do that: the right-hand reader would have seen the answer.</>}
        >
          <JobShapeLab />
        </LabFrame>

        <h2>The best trade in the business</h2>
        <p>
          Suppose you want a network that chooses verbs. You could train it with one lesson for each sentence: here&rsquo;s the beginning, that&rsquo;s the verb. Or you let it guess <em>every</em> next word. Then the text is its own teacher. What it reads is the sentence, and what it should say is the same sentence, moved by one place:
        </p>
        <Strip items={["the", "dog", "near", "the", "cats"]} label="reads" />
        <Strip items={["dog", "near", "the", "cats", "runs"]} on={(_, i) => i === 4} label="should say" />
        <p>
          Five lessons instead of one, and nobody had to label anything. All the large language models were trained this way. It has a catch, too: four of these five lessons are about something else than the verb. You&rsquo;ll see on a <Link href={`${R}/keeping-and-finding`} style={link}>later page</Link> what that does.
        </p>

        <h2>What it looks like in numbers</h2>
        <p>
          In practice, many texts are read at once, so there&rsquo;s one more direction. Look at the shapes, because most of the errors you&rsquo;ll ever get with recurrent networks are about them:
        </p>
        <CodeBlock setup={SENTENCES_SETUP} fromScratch={codeShapes} />
        <CodeOutput>{outShapes}</CodeOutput>

        <h2>Which note stands for the text?</h2>
        <p>For one answer about a whole text, there&rsquo;s a choice to make:</p>
        <Facts
          head={["Take", "Good when", "Watch out"]}
          rows={[
            ["the last state", "everything that matters can be carried to the end", "in a batch, short texts are filled up with empty places. Take the state at the last real word, not after the filling"],
            ["the mean of all states", "the evidence is spread over the text, as in reviews", "one important word in a long text gets diluted"],
            ["the largest value of each number", "one strong sign anywhere should decide", "it can’t count, and it can’t say where"],
          ]}
        />
        <p>
          The first row hides the most common mistake of all. If you read 40 steps of filling after a text of 10 words, the network has 40 chances to forget it.
        </p>

        <Quiz
          accent={BLUE}
          questions={[
            {
              q: <>A sensor writes one value each second. An alarm should go off <em>as soon as</em> something is wrong. Which arrangement?</>,
              options: ["One answer at the end of the day", "One answer at every step", "Read everything, then write"],
              answer: 1,
              explain: <>The answer is needed right away, at each second. And no reader from the right: tomorrow&rsquo;s values aren&rsquo;t there yet.</>,
            },
            {
              q: <>A network that guesses every next word is trained on 1,000 sentences of 21 words. How many lessons is that?</>,
              options: ["1,000", "20,000", "21,000"],
              answer: 1,
              explain: <>Each sentence of 21 words has 20 words that have a word before them. (With a sign for &ldquo;start&rdquo; in front, it would be 21.)</>,
            },
          ]}
        />

        <Backlinks items={[{ label: "Shapes in a network", href: "/learn/perceptron-to-mlp/shapes" }, { label: "The output layer", href: "/learn/perceptron-to-mlp/the-output-layer" }]} />
      </div>

      <PrevNext prev={{ href: "/learn/recurrent-networks/the-same-weights", label: "The same weights at every step" }} next={{ href: "/learn/recurrent-networks/recurrent-by-hand", label: "A recurrent network by hand" }} />
    </article>
  );
}
