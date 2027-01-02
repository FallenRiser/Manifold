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
import { WordsLookLab } from "@/components/labs/WordsLookLab";

export const metadata = {
  title: "Every word looks at every word — Manifold",
  description:
    "Self-attention: each word of a sentence asks the others what it needs to know, and comes back with a mixture of them. With a trained network in which you can click on any word and see where it looks, and the comparison with recurrent networks.",
};

const BLUE = "var(--c-regression)";
const R = "/learn/attention-and-transformers";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
import seq from "@/data/seqFacts.json";

const A = facts.agree as unknown as Record<string, { mean: number[]; curve: number[]; starts: number; size: number }>;
const S = seq.agree as unknown as Record<string, { mean: number[]; curve: number[]; starts: number; size: number }>;
const codeSelf = `def softmax(z):
    e = np.exp(z - z.max(axis=-1, keepdims=True))
    return e / e.sum(axis=-1, keepdims=True)

words = ["dog", "near", "cats"]
x = np.array([[2.0, 0.0, 1.0],           # one row for each word
              [0.0, 2.0, 0.0],
              [2.0, 0.0, -1.0]])

scores = x @ x.T / np.sqrt(3)            # every word asks every word
weights = softmax(scores)
new_x = weights @ x                      # every word comes back with a mixture

print("who looks at whom:")
for word, row in zip(words, weights):
    print(f"{word:>5}", np.round(row, 2))
print("cats before:", x[2], " after:", np.round(new_x[2], 2))`;
const outSelf = `who looks at whom:
  dog [0.73 0.04 0.23]
 near [0.08 0.83 0.08]
 cats [0.23 0.04 0.73]
cats before: [ 2.  0. -1.]  after: [ 1.92  0.08 -0.5 ]`;

export default function EveryWordPage() {
  return (
    <article>
      <LessonHeader
        chips={["Attention & transformers", "Core idea"]}
        title={<>Every word looks at every word</>}
        intro={<>So far a writer looked back at a reader. Now drop the two roles. Let the words of one sentence look at each other, all at once, and no reading in order is needed any more.</>}
      />

      <div className="lesson">
        <h2>One text, looking at itself</h2>
        <p>
          The word &ldquo;runs&rdquo; can&rsquo;t know on its own whether it should have an s. It needs to know its subject. &ldquo;Bank&rdquo; can&rsquo;t know whether it&rsquo;s about money or a river. It needs the words around it. Nearly every word needs something from the others.
        </p>
        <p>
          So let each word ask. Every word makes a query, every word offers a key and a value, and each one gets back a mixture of what it was looking for. The queries, keys and values all come from the <em>same</em> sentence. That&rsquo;s why it&rsquo;s called <strong>self-attention</strong>.
        </p>
        <p>
          What comes out has the same shape as what went in: one vector for each word. But now each vector knows something about its surroundings. A second layer can start from there, and ask better questions.
        </p>

        <PredictPrompt
          accent={BLUE}
          prompt={<>A small network with one round of self-attention was trained to go on with our sentences. It has to choose the verb after &ldquo;the dog near the cats behind the children&rdquo;. Where will the last word look?</>}
          options={["Mostly at the subject, “dog”", "At all nouns alike", "At itself and its neighbour"]}
          nudge="Locked in. The lab opens with the last word asking."
        />

        <LabFrame
          accent={BLUE}
          tryThis={<>Look where the last word looks, then add more nouns in between. Does it still find what it needs? Then click on other words. What do they look at, and why might that be?</>}
          insight={<>With two nouns in between, the last word gives 72% of its attention to the subject, with four it&rsquo;s 87%, and with eight 55%, which is still enough. The other words look elsewhere. &ldquo;Near&rdquo; looks at the very first word, and each &ldquo;the&rdquo; shares itself among the others of its kind. They don&rsquo;t need the subject: after &ldquo;near&rdquo; comes &ldquo;the&rdquo;, whoever the sentence is about.</>}
        >
          <WordsLookLab />
        </LabFrame>

        <h2>In numbers</h2>
        <p>If X is the table with one row for each word, everything happens in three lines:</p>
        <CodeBlock setup={SENTENCES_SETUP} fromScratch={codeSelf} />
        <CodeOutput>{outSelf}</CodeOutput>
        <p>
          This is the simplest version. Each word asks with its own vector and is found by its own vector. So words look at words that are <em>like</em> them: the two nouns see each other, and <em>near</em> sees mostly itself. That isn&rsquo;t what a verb needs, which looks for something <em>unlike</em> itself. The <Link href={`${R}/queries-keys-values`} style={link}>next page</Link> repairs it.
        </p>

        <h2>Against the recurrent networks</h2>
        <p>
          The last track asked how far back each model can look. Here&rsquo;s the same test: the same sentences, the same number of steps, the best of three step sizes, five starts. All networks have to guess <em>every</em> next word, and we look only at the verb:
        </p>
        <Facts
          head={["Right verbs, after", "500 steps", "1,000", "1,500", "2,500", "starts that found it"]}
          nums={[1, 2, 3, 4, 5]}
          on={3}
          rows={[["plain recurrent", S["all RNN"]], ["GRU", S["all GRU"]], ["LSTM", S["all LSTM+"]], ["one round of attention", A.all]].map(([n, q]) => { const v = q as { curve: number[]; starts: number }; return [n as string, ...[1, 3, 5, 9].map((i) => share(v.curve[i])), `${v.starts} of 5`]; })}
        />
        <p>
          All five starts find the subject, and they need about 1,000 steps. Of the recurrent networks, one start in five never finds it, and the others need up to twice as long. Finding a distant word is simply an easier thing to learn if you can look at it.
        </p>
        <p>
          Two honest remarks. This network has 16,039 weights, the GRU only 8,775, so it had more to work with. And the table shows sentences with four nouns in between, as in training. With <em>twelve</em>, more than any training sentence had, it falls to {share(A.all.mean[6])}. The plain recurrent network stays at {share(S["all RNN"].mean[6])}. Looking anywhere is one thing. Knowing <em>where</em>, in a sentence longer than any you&rsquo;ve seen, is another, and it depends on how the places are marked. That&rsquo;s a chapter of its own.
        </p>

        <h2>Why the distance no longer matters</h2>
        <p>
          In a recurrent network, news from word 2 has to pass through every state on its way to word 40, and the lesson has to come all the way back. Here, word 40 looks at word 2 <em>directly</em>. It&rsquo;s one step, whether two words lie in between or two hundred. So there&rsquo;s nothing on the way where the <Link href="/learn/recurrent-networks/why-it-fades" style={link}>lesson could fade</Link>.
        </p>
        <Facts
          head={["", "Recurrent network", "Self-attention"]}
          rows={[["steps between two words n apart", "n", "1"], ["can the words be worked out side by side?", "no, one after the other", "yes, all at once"], ["work for a text of n words", "grows with n", "grows with n times n"], ["knows the order", "yes, by reading in order", "no, that has to be added"]]}
        />
        <p>The last two rows are the price. Both get their own chapter.</p>

        <Quiz
          accent={BLUE}
          quick
          questions={[{
            q: <>A sentence has 10 words with vectors of 32 numbers. What&rsquo;s the shape of the output of self-attention?</>,
            options: ["10 by 10", "10 by 32", "One row of 32"],
            answer: 1,
            explain: <>One new vector for each word, as long as the old one. The 10 by 10 table of weights is worked out on the way and then thrown away. Because the shape stays the same, you can put as many of these layers on top of each other as you like.</>,
          }]}
        />

        <Backlinks items={[{ label: "Keeping is easy, finding is hard", href: "/learn/recurrent-networks/keeping-and-finding" }, { label: "Opening the squeeze", href: R }]} />
      </div>

      <PrevNext prev={{ href: "/learn/attention-and-transformers/attention-by-hand", label: "Attention by hand" }} next={{ href: "/learn/attention-and-transformers/queries-keys-values", label: "Queries, keys and values" }} />
    </article>
  );
}
