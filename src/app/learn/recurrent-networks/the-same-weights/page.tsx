import Link from "next/link";
import { M, MathBlock } from "@/components/Math";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { PredictPrompt } from "@/components/PredictPrompt";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { SENTENCES_SETUP } from "@/lib/runtimeSetup";
import { Quiz } from "@/components/Quiz";
import { Backlinks } from "@/components/Backlinks";
import facts from "@/data/seqFacts.json";
import { big, share } from "@/lib/say";
import { Facts } from "@/components/textDraw";
import { UnrollLab } from "@/components/labs/UnrollLab";

export const metadata = {
  title: "The same weights at every step — Manifold",
  description:
    "What it means to unroll a recurrent network, why its size doesn't depend on the length of the text, and what sharing the weights buys. With a trained network of four memory cells that you can watch word by word.",
};

const BLUE = "var(--c-regression)";
const R = "/learn/recurrent-networks";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const L = facts.live as unknown as Record<string, { acc: number[]; size: number }>;
const codeForward = `rng = np.random.default_rng(0)
word_size, state_size = 5, 4

vectors = rng.normal(size=(len(vocabulary), word_size))    # one row for each word
W = rng.normal(size=(word_size, state_size)) * 0.5         # from the word to the state
U = rng.normal(size=(state_size, state_size)) * 0.5        # from the old state to the new one
b = np.zeros(state_size)

def read(text):
    h = np.zeros(state_size)
    for word in text.split():
        x = vectors[number_of[word]]
        h = np.tanh(x @ W + h @ U + b)                     # the same W, U and b every time
    return h

for text in ["the dog", "the dog near the cats behind the kings under the birds"]:
    print(len(text.split()), "words, state:", np.round(read(text), 2))

print("weights, for any length:", W.size + U.size + b.size)`;
const outForward = `2 words, state: [-0.04 -0.62  0.26 -0.54]
11 words, state: [-0.94 -0.53  0.29 -0.64]
weights, for any length: 40`;

export default function TheSameWeightsPage() {
  return (
    <article>
      <LessonHeader
        chips={["Recurrent networks", "Core idea"]}
        title={<>The same weights at every step</>}
        intro={<>In books, a recurrent network looks like a deep tower lying on its side, with a layer for every word. It isn&rsquo;t. There&rsquo;s one layer, and it&rsquo;s used again and again.</>}
      />

      <div className="lesson">
        <h2>One cell, drawn many times</h2>
        <p>
          The <Link href={`${R}/the-recurrent-cell`} style={link}>cell</Link> takes a word and a note and makes a new note. For a sentence of eight words, it works eight times. If you draw each of these moments next to the others, you get a long chain. That&rsquo;s called <strong>unrolling</strong> the network.
        </p>
        <p>
          The picture is useful, because you can follow the numbers from left to right. But it misleads in one point: all the boxes are <em>the same</em> box. They have the same weights, and if training changes them in one place, they&rsquo;ve changed everywhere.
        </p>

        <h2>Watch one read</h2>
        <p>
          The network in this lab was trained on our sentences. Its note has only four numbers, and in total it has {L.tiny.size} weights, {39 * 8} of which are its word vectors. It&rsquo;s small enough to look into while it reads.
        </p>

        <PredictPrompt
          accent={BLUE}
          prompt={<>After &ldquo;the dog&rdquo;, the network is sure that the verb will be <em>runs</em>. Then it reads &ldquo;near the cats&rdquo;. What happens to its four numbers?</>}
          options={["They stay exactly as they were", "They change, but the verdict stays the same", "They turn round, and it says run until the next noun"]}
          nudge="Locked in. Read the sentence word by word."
        />

        <LabFrame
          accent={BLUE}
          tryThis={<>Start at word 0 and go through the sentence. At which word does the bar jump? Then switch to &ldquo;the dogs&rdquo; and compare the states at the end. Which of the four numbers carries the answer?</>}
          insight={<>The bar jumps at the second word, the subject. From then on the four numbers keep moving with every word, but the verdict hardly moves. The network has learned to keep the one fact apart from everything else. Nobody told it which number to use for that.</>}
        >
          <UnrollLab />
        </LabFrame>

        <h2>What sharing buys you</h2>
        <ul>
          <li><strong>Any length.</strong> The same step can be done 5 times or 5,000 times. The network needs no new weights for that.</li>
          <li><strong>What&rsquo;s learned here helps there.</strong> Once it knows what a noun looks like at place 2, it knows it at place 20, because it&rsquo;s the same W.</li>
          <li><strong>More lessons from each sentence.</strong> A sentence of 20 words trains the same small set of weights 20 times.</li>
        </ul>
        <p>Compare the number of weights with a network that looks at a fixed window, for word vectors of 50 numbers and a layer of 64:</p>
        <Facts
          head={["To look back", "Window network", "Recurrent network"]}
          nums={[1, 2]}
          rows={[5, 20, 100].map((n) => [`${n} words`, big(n * 50 * 64 + 64), big(50 * 64 + 64 * 64 + 64)])}
        />

        <CodeBlock setup={SENTENCES_SETUP} fromScratch={codeForward} />
        <CodeOutput>{outForward}</CodeOutput>
        <p>
          Two words or eleven, the result is always four numbers, from the same 40 weights. Whatever comes after the network, for example a layer that chooses the verb, always gets a row of the same length. The problem of different lengths is gone.
        </p>

        <h2>What it costs</h2>
        <p>
          Sharing has a price. The steps have to be done <strong>one after the other</strong>, because each needs the note from the one before. A graphics card that could do a thousand things at once has to wait here. That, more than anything else, is why the largest language models of today are built differently.
        </p>
        <p>
          And the note is all there is. After 500 words, 64 numbers have to hold whatever is still needed. What didn&rsquo;t make it into the note is gone.
        </p>

        <Quiz
          accent={BLUE}
          quick
          questions={[{
            q: <>You change one weight in U. At which steps does the network behave differently?</>,
            options: ["Only at the last one", "At every step that has an old note", "Only where that weight was trained"],
            answer: 1,
            explain: <>There&rsquo;s only one U. At the first step the old note is all zeros, so U plays no part there. From the second word on, the change is felt at every step, and it adds up from step to step.</>,
          }]}
        />

        <Backlinks items={[{ label: "The embedding layer", href: "/learn/text-as-numbers/the-embedding-layer" }, { label: "Counting weights", href: "/learn/architecture-design/parameters-and-cost" }]} />
      </div>

      <PrevNext prev={{ href: "/learn/recurrent-networks/the-recurrent-cell", label: "The recurrent cell" }} next={{ href: "/learn/recurrent-networks/one-answer-or-many", label: "One answer, or one per word" }} />
    </article>
  );
}
