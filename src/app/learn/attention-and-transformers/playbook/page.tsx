import Link from "next/link";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { DecisionPoint } from "@/components/DecisionPoint";
import { Quiz } from "@/components/Quiz";
import { Backlinks } from "@/components/Backlinks";
import { Facts } from "@/components/textDraw";

export const metadata = {
  title: "The transformer playbook — Manifold",
  description:
    "Everything from this track in the order you'll need it: should you train one at all, sensible sizes to start with, five tests before the long run, what each symptom means, and what to say when somebody asks how a transformer works.",
};

const BLUE = "var(--c-regression)";
const R = "/learn/attention-and-transformers";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };

export default function PlaybookPage() {
  return (
    <article>
      <LessonHeader
        chips={["Attention & transformers", "Practitioner"]}
        title={<>The transformer playbook</>}
        intro={<>It doesn&rsquo;t learn. It learns, and writes nonsense. It&rsquo;s wonderful in training and useless in use. For each of these there&rsquo;s a short list of usual suspects.</>}
      />

      <div className="lesson">
        <h2>Before you build anything</h2>
        <ol>
          <li><strong>Write down the lazy rival</strong> and its score: counting, the most frequent answer, the same as last time.</li>
          <li><strong>Look for a trained model.</strong> For text in a common language, there is one. Adapting it takes hours. Training your own takes weeks and will be worse.</li>
          <li><strong>Reader, writer or both?</strong> Sorting and marking: an <Link href={`${R}/the-encoder`} style={link}>encoder</Link>. Writing: a <Link href={`${R}/the-decoder`} style={link}>decoder</Link>. Something of another kind goes in than comes out: <Link href={`${R}/looking-across`} style={link}>both</Link>.</li>
        </ol>

        <h2>Sensible sizes to start with</h2>
        <Facts
          head={["Setting", "Start with", "Why"]}
          rows={[
            ["Width d", "128 to 512", "twice the width costs four times the weights"],
            ["Blocks", "2 to 6", "depth pays when there’s a lot of data"],
            ["Heads", "d divided by 64, or by 32 for small models", "a head with fewer than 16 numbers can’t ask much"],
            ["Second half", "4 times d", "a habit that has proved itself"],
            ["Norm", "before each part, and one at the very end", "learns without tricks"],
            ["Places", "turning (RoPE), or learned marks for short, fixed lengths", "adds no weights"],
            ["Optimiser", "AdamW with 0.0003, warm-up over 5% of the steps, then cooling, clipping at 1", "safe nearly everywhere"],
            ["Dropout", "0.1 with little data, 0 with a lot", "there must be something to protect"],
          ]}
        />

        <h2>Five tests before the long run</h2>
        <ol>
          <li><strong>The first loss.</strong> An untrained model guesses evenly. With V words, the loss must be about ln V. For 10,000 words, 9.2. If it isn&rsquo;t, the output is badly scaled.</li>
          <li><strong>One batch by heart.</strong> Train on the same 32 examples again and again. The loss must go to nearly 0. If it doesn&rsquo;t, there&rsquo;s a fault in the machine.</li>
          <li><strong>No peeking.</strong> <Link href={`${R}/no-peeking`} style={link}>Change the last word</Link>. Nothing before it may change.</li>
          <li><strong>Filling doesn&rsquo;t count.</strong> Add empty places to a short text. The answer must stay the same.</li>
          <li><strong>Same with and without the memory.</strong> Write a text once with <Link href={`${R}/not-twice`} style={link}>kept keys and values</Link> and once without. Both must be equal, word for word.</li>
        </ol>
        <p>Together they take an hour. Each of them has saved somebody a month.</p>

        <h2>Symptoms and suspects</h2>
        <Facts
          head={["You see", "Look here first"]}
          rows={[
            ["the loss doesn’t move", "step size, norms after instead of before, no warm-up"],
            ["it’s far too good, far too early", "the cover, or the answers aren’t moved by one place"],
            ["good at short texts, bad at long ones", "marks for places that were never trained"],
            ["“not a number” after some hours", "a missing clip, or minus infinity in a row that’s completely covered"],
            ["it repeats itself endlessly", "always taking the likeliest word. Draw by lot instead"],
            ["different answers for the same text in another batch", "filling that isn’t covered"],
            ["memory full while writing", "keys and values: shorter texts, fewer readers at once, shared keys"],
          ]}
        />

        <DecisionPoint
          accent={BLUE}
          question={<>You want to find names of medicines in doctors&rsquo; letters. You have 1,500 labelled letters, and the letters mustn&rsquo;t leave the hospital.</>}
          options={[
            { label: "Train a decoder of your own from nothing", verdict: "miss", response: "1,500 letters are far too few to learn a language from nothing. And for marking words, you don’t need a writer." },
            { label: "A list of all medicines, then a trained encoder adapted on your own machine", verdict: "best", response: "The list is the rival, and it will find most of them. The encoder adds misspellings and new names. It’s small enough to run inside the hospital." },
            { label: "Only a list of all medicines", verdict: "close", response: "A good start, and perhaps it’s even enough. Measure how many names it misses on 200 letters before you decide. Typing mistakes and new medicines will be among them." },
            { label: "Send the letters to a large chat model on the internet", verdict: "miss", response: "The letters mustn’t leave the building. That rules it out, however good it may be." },
          ]}
        />

        <h2>If somebody asks how it works</h2>
        <Callout color={BLUE} title="In an interview: one minute">
          <p style={{ marginBottom: 0 }}>
            &ldquo;Every word becomes a vector plus a mark for its place. Then come blocks with two halves. In the first, each word asks all the others: a query is compared with their keys by dot products, divided by the root of the size, softmax gives weights, and the word gets the weighted mean of their values. Several heads do that side by side. In the second half, a small network works on each word alone. Both halves add to their input, with a layer norm in front. A writer covers later words and guesses the next one. The work grows with the square of the text, so long texts are expensive, and keys and values are kept while writing.&rdquo;
          </p>
        </Callout>
        <p>If you can say this and answer one &ldquo;why?&rdquo; after each sentence, you&rsquo;ve understood this track.</p>

        <Quiz
          accent={BLUE}
          questions={[
            {
              q: <>A new model with a vocabulary of 1,000 starts with a loss of 27. What&rsquo;s wrong?</>,
              options: ["Nothing, it hasn’t learned yet", "It’s very sure of wrong answers: the output starts too large", "The step size"],
              answer: 1,
              explain: <>Even guessing costs ln 1,000, which is 6.9. More than that means that it&rsquo;s sure of the wrong thing. Often the last norm is missing, or the starting values of the output are too large.</>,
            },
            {
              q: <>Your model passes all five tests and is still worse than counting. What now?</>,
              options: ["There must be another fault", "Perhaps there’s simply too little data for it. Try a tenth and a third of your data and look at the curve", "More heads"],
              answer: 1,
              explain: <>If the curve still falls steeply with more data, more data would help. If it has gone flat, a larger model or a better idea is needed. And sometimes counting is the right answer.</>,
            },
          ]}
        />

        <Backlinks items={[{ label: "Counting the weights", href: `${R}/counting-weights` }, { label: "Choosing an optimiser", href: "/learn/optimisation/which-one-when" }]} />
      </div>

      <PrevNext prev={{ href: "/learn/attention-and-transformers/which-one", label: "Transformer or recurrent, measured" }} next={{ href: "/learn/attention-and-transformers/mixed-set", label: "Mixed set" }} />
    </article>
  );
}
