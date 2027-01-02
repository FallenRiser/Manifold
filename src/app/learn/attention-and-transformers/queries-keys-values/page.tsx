import Link from "next/link";
import { M, MathBlock } from "@/components/Math";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { PredictPrompt } from "@/components/PredictPrompt";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { SENTENCES_SETUP } from "@/lib/runtimeSetup";
import { Quiz } from "@/components/Quiz";
import { Backlinks } from "@/components/Backlinks";
import { Facts } from "@/components/textDraw";

export const metadata = {
  title: "Queries, keys and values — Manifold",
  description:
    "Why each word gets three different vectors, made by three learned tables, and what goes wrong with only one. Worked out on a verb that looks for its subject, with tables set by hand so that you can follow every number.",
};

const BLUE = "var(--c-regression)";
const R = "/learn/attention-and-transformers";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const codeQkv = `def softmax(z):
    e = np.exp(z - z.max(axis=-1, keepdims=True))
    return e / e.sum(axis=-1, keepdims=True)

# Four properties for each word:   noun?  verb?  first?  plural?
words = {"dogs": [1, 0, 1, 1], "near": [0, 0, 0, 0], "cat": [1, 0, 0, -1], "(verb)": [0, 1, 0, 0]}
x = np.array(list(words.values()), dtype=float)

# Tables set by hand. Each turns the four properties into the numbers that are needed.
W_query = np.array([[0, 0], [4, 4], [0, 0], [0, 0]], float)      # a verb asks for: a noun, and the first one
W_key = np.array([[1, 0], [0, 0], [0, 1], [0, 0]], float)        # a word is found by: noun?, first?
W_value = np.array([[0], [0], [0], [1]], float)                  # and it tells: plural?

queries, keys, values = x @ W_query, x @ W_key, x @ W_value
weights = softmax(queries @ keys.T)
print("the verb looks at:", dict(zip(words, np.round(weights[3], 2).tolist())))
print("and learns: plural =", round(float((weights @ values)[3, 0]), 2))

one_table = softmax(x @ x.T * 4)                                  # ask, be found and tell with the same vector
print("with one vector for everything:", dict(zip(words, np.round(one_table[3], 2).tolist())))`;
const outQkv = `the verb looks at: {'dogs': 0.98, 'near': 0.0, 'cat': 0.02, '(verb)': 0.0}
and learns: plural = 0.96
with one vector for everything: {'dogs': 0.02, 'near': 0.02, 'cat': 0.02, '(verb)': 0.95}`;

export default function QueriesKeysValuesPage() {
  return (
    <article>
      <LessonHeader
        chips={["Attention & transformers", "Core idea"]}
        title={<>Queries, keys and values</>}
        intro={<>A verb looks for a noun. But if a word can only ask with its own vector, a verb will find other verbs. Every word needs three faces: one to ask with, one to be found by, and one to tell its story.</>}
      />

      <div className="lesson">
        <h2>Looking for something unlike yourself</h2>
        <p>
          On the <Link href={`${R}/every-word`} style={link}>last page</Link>, each word asked with its own vector and was found by its own vector. Then the score of two words is the dot product of their vectors, and that&rsquo;s large when they&rsquo;re <em>alike</em>. Nouns find nouns, verbs find verbs.
        </p>
        <p>
          But a verb needs its <em>subject</em>. An adjective needs the noun it describes. A closing bracket needs an opening one. What a word is and what it&rsquo;s looking for are two different things. So give each word three vectors instead of one:
        </p>
        <Facts
          head={["Vector", "In words", "For the verb", "For a noun"]}
          rows={[
            [<strong key="1">Query</strong>, "what am I looking for?", "“a noun, the first one”", "something else, or nothing"],
            [<strong key="2">Key</strong>, "how can I be found?", "“I’m a verb”", "“I’m a noun, and I’m the first”"],
            [<strong key="3">Value</strong>, "what do I tell whoever finds me?", "—", "“I’m plural”"],
          ]}
        />
        <p>
          Think of a library. Your question is the query. The words on the spine of a book are its key. What&rsquo;s inside is the value. You compare your question with the <em>spines</em>, and take home the <em>content</em>.
        </p>

        <h2>Three tables, learned</h2>
        <p>Where do the three vectors come from? From the word&rsquo;s own vector x, by multiplying it with three tables:</p>
        <MathBlock>{String.raw`q = x\,W^Q, \qquad k = x\,W^K, \qquad v = x\,W^V`}</MathBlock>
        <p>
          The tables are the same for all words, and they&rsquo;re what the network learns. Nobody writes &ldquo;verbs look for nouns&rdquo; into them. If that helps to guess the next word, the slope pushes the tables there.
        </p>

        <PredictPrompt
          accent={BLUE}
          prompt={<>With one vector for all three roles: if word A gives word B a high score, what score does B give to A?</>}
          options={["The same", "A lower one", "It depends on the word"]}
          nudge="Locked in. Read on for the reason."
        />

        <p>
          The same, always, because <M>{String.raw`a\cdot b = b\cdot a`}</M>. But looking isn&rsquo;t mutual. The verb needs the subject far more than the subject needs the verb. With separate tables for asking and being found, the two directions are independent.
        </p>

        <h2>By hand, once</h2>
        <p>Here are four words with four properties each, and tables chosen by hand. The verb&rsquo;s query says: a noun, please, and the first one.</p>
        <CodeBlock setup={SENTENCES_SETUP} fromScratch={codeQkv} />
        <CodeOutput>{outQkv}</CodeOutput>
        <p>
          The verb looks at <em>dogs</em> with nearly all its weight and comes home with &ldquo;plural&rdquo;. The word <em>cat</em> is a noun too, so it fits half of the question and gets a little. With one vector for everything, the verb looks at the only verb in the sentence: itself.
        </p>
        <p>
          (How can a word know that it&rsquo;s <em>first</em>? For now, we simply wrote it down. A <Link href={`${R}/no-order`} style={link}>later chapter</Link> shows how the network gets to know it.)
        </p>

        <h2>And a fourth table</h2>
        <p>
          Real layers have one more, <M>{"W^O"}</M>, for the output. It takes the mixture of values and turns it into something that fits back into the word&rsquo;s own vector. With one head, you could leave it out, because <M>{"W^V"}</M> could do its job. With <Link href={`${R}/several-heads`} style={link}>several heads</Link>, it&rsquo;s where they meet.
        </p>

        <Quiz
          accent={BLUE}
          questions={[
            {
              q: <>Which two of the three vectors must have the same length?</>,
              options: ["Query and key", "Key and value", "All three"],
              answer: 0,
              explain: <>Queries and keys meet in a dot product, so they have to fit. Values are only mixed, so they may be as long as you like. In practice all three are usually equal, for convenience.</>,
            },
            {
              q: <>The table <M>{"W^K"}</M> is all zeros. What does attention do?</>,
              options: ["Nothing comes out", "It gives every word the plain mean of all values", "Every word looks only at itself"],
              answer: 1,
              explain: <>All keys are zero, so all scores are 0, and softmax shares equally. No word can be told from another any more.</>,
            },
          ]}
        />

        <Callout color={BLUE} title="Don't look for meaning in every head">
          <p style={{ marginBottom: 0 }}>
            &ldquo;The verb asks for its subject&rdquo; is a good story for a table set by hand. Trained tables rarely tell such clean stories. Often a head does several half-things at once. There&rsquo;s a <Link href={`${R}/heat-maps`} style={link}>page</Link> on what you may read into them.
          </p>
        </Callout>

        <Backlinks items={[{ label: "Matrix multiplication", href: "/learn/math-foundations/matrix-multiplication" }, { label: "Looking something up, softly", href: `${R}/soft-look-up` }]} />
      </div>

      <PrevNext prev={{ href: "/learn/attention-and-transformers/every-word", label: "Every word looks at every word" }} next={{ href: "/learn/attention-and-transformers/no-peeking", label: "No peeking ahead" }} />
    </article>
  );
}
