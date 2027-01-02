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
import facts from "@/data/attnFacts.json";
import { big, share } from "@/lib/say";
import { Facts } from "@/components/textDraw";
import { KvCacheLab } from "@/components/labs/KvCacheLab";

export const metadata = {
  title: "Not computing it twice — Manifold",
  description:
    "The KV cache: while a model writes, the keys and values of old words never change, so they can be kept. Why that's allowed, how much time it saves (measured), what it costs in memory, and why the first word takes longer than the others.",
};

const BLUE = "var(--c-regression)";
const R = "/learn/attention-and-transformers";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const C = facts.cost as unknown as { write: [number, number, number][] };
const ms = (v: number) => (v < 10 ? v.toFixed(1) : big(Math.round(v)));
const codeCache = `rng = np.random.default_rng(0)
d = 16
W_q, W_k, W_v = [rng.normal(size=(d, d)) / 4 for _ in range(3)]
text = rng.normal(size=(6, d))                        # six words

def softmax_(z):
    e = np.exp(z - z.max())
    return e / e.sum()

def from_scratch(x):                                  # everything again, only the last word is wanted
    q, k, v = x @ W_q, x @ W_k, x @ W_v
    return softmax_(q[-1] @ k.T / np.sqrt(d)) @ v

kept_k, kept_v = [], []
def with_memory(word):                                # only the new word goes through the tables
    kept_k.append(word @ W_k)
    kept_v.append(word @ W_v)
    return softmax_(np.array(kept_k) @ (word @ W_q) / np.sqrt(d)) @ np.array(kept_v)

for n in range(1, 7):
    a, b = from_scratch(text[:n]), with_memory(text[n - 1])
    print(f"word {n}: same result {np.allclose(a, b)}, tables used on {n} words against 1")`;
const outCache = `word 1: same result True, tables used on 1 words against 1
word 2: same result True, tables used on 2 words against 1
word 3: same result True, tables used on 3 words against 1
word 4: same result True, tables used on 4 words against 1
word 5: same result True, tables used on 5 words against 1
word 6: same result True, tables used on 6 words against 1`;

export default function NotTwicePage() {
  return (
    <article>
      <LessonHeader
        chips={["Attention & transformers", "Practitioner"]}
        title={<>Not computing it twice</>}
        intro={<>A model writes word 1,000. For that, it looks at 999 earlier words, exactly as it did one word ago, and one word before that. Somebody should tell it to keep notes.</>}
      />

      <div className="lesson">
        <h2>The same sums, a thousand times</h2>
        <p>
          A decoder writes word by word. For each new word, the whole text so far goes through the model. Then the new word is added, and the whole text goes through again. For the thousandth word, 999 words are worked out for the thousandth time, or nearly.
        </p>
        <p>
          But look at what really changes. The old words can&rsquo;t see the new one, because of the <Link href={`${R}/no-peeking`} style={link}>cover</Link>. So nothing about them changes. Not their vectors, not their keys, not their values. In no layer.
        </p>
        <p>
          So keep them. When a new word comes, work out <em>its</em> query, key and value, add the key and the value to the ones you&rsquo;ve kept, and let the one new query look at all of them. That memory is called the <strong>KV cache</strong>.
        </p>

        <PredictPrompt
          accent={BLUE}
          prompt={<>A model writes 1,000 words. Without the memory, how many times is a key worked out, in each layer?</>}
          options={["1,000 times", "About 10,000 times", "500,500 times"]}
          nudge="Locked in. The lab counts along."
        />

        <LabFrame
          accent={BLUE}
          tryThis={<>Write a few words without the memory and look at the orange. Then switch it on. Which number falls, and which one now grows?</>}
          insight={<>Without the memory, keys and values are worked out 500,500 times for 1,000 words, with it only 1,000 times. The scores fall as well: from 334 million to 500,500, because only the new word asks. The price is memory: one key and one value for every word, in every layer.</>}
        >
          <KvCacheLab />
        </LabFrame>

        <CodeBlock setup={SENTENCES_SETUP} fromScratch={codeCache} />
        <CodeOutput>{outCache}</CodeOutput>
        <p>Exactly the same result, at every step. This isn&rsquo;t an approximation, and nothing gets lost.</p>

        <h2>Measured</h2>
        <p>One layer with vectors of 64 numbers, on an ordinary processor, writing n words one after the other:</p>
        <Facts
          head={["Words written", "everything again, ms", "with the memory, ms", "times faster"]}
          nums={[0, 1, 2, 3]}
          rows={C.write.map(([n, a, b]) => [big(n), ms(a), ms(b), (a / b).toFixed(1)])}
        />
        <p>
          With 64 words, the memory brings nothing. At 1,024, writing is more than ten times as fast with it, and the gain grows with every further word. Without this trick, nobody would have the patience to talk to a language model.
        </p>

        <h2>What you notice as a user</h2>
        <ul>
          <li><strong>The first word takes longer.</strong> Your whole question has to go through the model once. After that, each word is quick.</li>
          <li><strong>Long conversations fill the memory.</strong> A model with 32 layers and vectors of 4,096 numbers needs 4.3 GB for 8,000 words, for a single reader. That&rsquo;s what limits how many people a server can talk to at once, not the size of the model.</li>
          <li><strong>The same beginning is cheap.</strong> If many questions begin with the same long instructions, their keys and values can be kept and used for everybody. Providers offer that, and you pay less for it.</li>
        </ul>
        <MathBlock>{String.raw`\text{memory} = 2 \cdot L \cdot n \cdot d \cdot \text{bytes for each number}`}</MathBlock>

        <Quiz
          accent={BLUE}
          questions={[
            {
              q: <>Would this memory work for an <Link href={`${R}/the-encoder`} style={link}>encoder</Link> without a cover, if words are added at the end?</>,
              options: ["Yes, just the same", "No, a new word would change what the old ones see", "Only in the first layer"],
              answer: 1,
              explain: <>Without a cover, every old word also looks at the new one, and its vector changes. From the second layer on, its key and value change as well. The memory is only right because the past can&rsquo;t see the future.</>,
            },
            {
              q: <>And how much does a recurrent network have to keep while it writes?</>,
              options: ["Nothing", "Its state, always the same size", "One state for each word"],
              answer: 1,
              explain: <>That&rsquo;s its great advantage here. A transformer keeps everything it has read. A recurrent network keeps one page of notes.</>,
            },
          ]}
        />

        <Backlinks items={[{ label: "The decoder", href: `${R}/the-decoder` }, { label: "Counting the weights", href: `${R}/counting-weights` }]} />
      </div>

      <PrevNext prev={{ href: "/learn/attention-and-transformers/cheaper", label: "Cheaper attention" }} next={{ href: "/learn/attention-and-transformers/fewer-keys", label: "Fewer keys, same questions" }} />
    </article>
  );
}
