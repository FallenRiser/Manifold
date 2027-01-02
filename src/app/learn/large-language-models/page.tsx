import Link from "next/link";
import { M, MathBlock } from "@/components/Math";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { PredictPrompt } from "@/components/PredictPrompt";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { Quiz } from "@/components/Quiz";
import { Backlinks } from "@/components/Backlinks";
import { Facts } from "@/components/textDraw";
import { OneJobLab } from "@/components/labs/OneJobLab";

export const metadata = {
  title: "One job: the next word — Manifold",
  description:
    "Why guessing the next word is enough to learn grammar, facts, sums and translation: seven jobs written as texts that break off, with the real odds of a small open model. How one sentence becomes many exercises, and what the loss measures.",
};

const BLUE = "var(--c-regression)";
const R = "/learn/large-language-models";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const codeCount = `import numpy as np

text = "the dog near the cats behind the kings runs".split()
print("one sentence,", len(text) - 1, "exercises:")
for i in range(1, 5):
    print("  ", " ".join(text[:i]), "->", text[i])

# The loss: how surprised was the model by the word that really came?
odds = {"runs": 0.6, "run": 0.3, "sleeps": 0.1}
for word, p in odds.items():
    print(f"if '{word}' comes: loss {-np.log(p):.2f}, that is {-np.log2(p):.2f} bits")`;
const outCount = `one sentence, 8 exercises:
   the -> dog
   the dog -> near
   the dog near -> the
   the dog near the -> cats
if 'runs' comes: loss 0.51, that is 0.74 bits
if 'run' comes: loss 1.20, that is 1.74 bits
if 'sleeps' comes: loss 2.30, that is 3.32 bits`;

export default function LargeLanguageModelsPage() {
  return (
    <article>
      <LessonHeader
        chips={["Large language models", "Beginner"]}
        title={<>One job: the next word</>}
        intro={<>It translates, writes code, consoles and calculates. And it was trained for exactly one thing: to guess the next word.</>}
      />

      <div className="lesson">
        <h2>A text that breaks off</h2>
        <p>
          A <strong>large language model</strong> is a <Link href="/learn/attention-and-transformers" style={link}>transformer</Link> that has read a very large amount of text. At each place it had to guess what comes next. Nobody labelled anything, because the text itself holds the right answer: it&rsquo;s simply the next word.
        </p>
        <p>
          That sounds like a small skill. But think about what you need for it. To guess the word after &ldquo;the capital of Italy is&rdquo;, you must know something about the world. After &ldquo;7 + 5 = 12, 8 + 6 =&rdquo;, you must calculate. After a detective story that ends with &ldquo;the murderer was&rdquo;, you must have understood the whole story. Whoever guesses well <em>everywhere</em> has had to learn a great deal on the way.
        </p>

        <PredictPrompt
          accent={BLUE}
          prompt={<>The model has never been trained as a classifier. How could you still use it to tell good reviews from bad ones?</>}
          options={["Not at all, it needs labels first", "Write the review as a text whose next word is “good” or “bad”", "Ask it to rate its own answer"]}
          nudge="Locked in. It’s the second job in the lab."
        />

        <LabFrame
          accent={BLUE}
          tryThis={<>Go through the seven jobs. Read each text to the end and say aloud what comes next, before you look at the odds. Where is the model sure, and where isn&rsquo;t it? Does its first choice always do the job?</>}
          insight={<>Its first choice does the job five times out of seven: &ldquo;chien&rdquo; with 85%, &ldquo;+&rdquo;, &ldquo;3&rdquo; with 99%, &ldquo;goes&rdquo; and &ldquo;oven&rdquo;. Twice it doesn&rsquo;t. After the review, its likeliest next sign is a line break (34%). And after the capital of Italy, it first wants to start a sentence with &ldquo;The&rdquo; (38%), while &ldquo;Rome&rdquo; comes third with 8%. So don&rsquo;t take the first choice. Read off the words you care about: &ldquo;bad&rdquo; gets 11% and &ldquo;Good&rdquo; 2%, and that&rsquo;s a clear verdict.</>}
        >
          <OneJobLab />
        </LabFrame>
        <p>These are the real odds of a small open model, Qwen 3.5 with 0.8 billion weights. It runs on an ordinary computer without a graphics card, and you&rsquo;ll meet it all through this track. The well-known models are a hundred to a thousand times as large. They do the same thing, better.</p>

        <h2>One sentence, many exercises</h2>
        <CodeBlock setup={""} fromScratch={codeCount} />
        <CodeOutput>{outCount}</CodeOutput>
        <p>
          A text with 1,000 words holds 999 exercises, and thanks to the <Link href="/learn/attention-and-transformers/no-peeking" style={link}>cover</Link>, a transformer works on all of them at once. The loss is the <Link href="/learn/recurrent-networks/how-surprised" style={link}>surprise</Link>, minus the logarithm of the chance that the model gave the word that really came:
        </p>
        <MathBlock>{String.raw`L = -\frac{1}{n}\sum_{t=1}^{n} \log p(w_t \mid w_1, \dots, w_{t-1})`}</MathBlock>
        <p>
          In truth, it doesn&rsquo;t guess words but <strong>tokens</strong>, the <Link href="/learn/text-as-numbers/pieces-of-words" style={link}>pieces of words</Link> you know. &ldquo;Next word&rdquo; is just nicer to say. In English, 100 tokens are about 75 words.
        </p>

        <h2>From guesser to assistant</h2>
        <Facts
          head={["Step", "What it learns from", "What it can do afterwards"]}
          rows={[
            ["1. Reading", "very much text, just as it is", "carry on with any text"],
            [<Link key="a" href={`${R}/following-instructions`} style={link}>2. Showing</Link>, "thousands of good answers to questions", "answer instead of carrying on"],
            [<Link key="b" href={`${R}/preferences`} style={link}>3. Choosing</Link>, "pairs of answers, and which one people liked better", "answer the way people like it"],
          ]}
        />
        <p>
          Step 1 costs nearly all the money and brings nearly all the knowledge. Steps 2 and 3 are small in comparison, but without them you have a brilliant mimic that answers your question with three more questions. This track goes through all three, and then through everything that happens <em>after</em> the training: getting text out, connecting it with the world, making it cheap, and judging it.
        </p>

        <Quiz
          accent={BLUE}
          quick
          questions={[{
            q: <>The model gives the word that really comes a chance of 25%. What&rsquo;s the loss at this place, in bits?</>,
            options: ["0.25", "2", "4"],
            answer: 1,
            explain: <>Minus log&#8322; of 0.25 is 2. It was as surprised as you are by two coin tosses. At 50% it would be 1 bit, and at 100% none.</>,
          }]}
        />

        <Backlinks items={[{ label: "Guessing by counting", href: "/learn/recurrent-networks/guessing-by-counting" }, { label: "Building a transformer", href: "/learn/attention-and-transformers/building-one" }]} />
      </div>

      <PrevNext prev={{ href: "/learn/deep-learning-in-practice", label: "Deep learning in practice" }} next={{ href: "/learn/large-language-models/where-the-text-comes-from", label: "Where the text comes from" }} />
    </article>
  );
}
