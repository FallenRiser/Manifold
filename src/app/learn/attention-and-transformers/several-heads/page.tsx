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
import { HeadsOffLab } from "@/components/labs/HeadsOffLab";

export const metadata = {
  title: "Several heads — Manifold",
  description:
    "Why attention is split into several heads that look at different things at the same time, why that costs no extra weights, and a job that one head can't do and two can. With a trained network whose heads you can switch off one by one.",
};

const BLUE = "var(--c-regression)";
const R = "/learn/attention-and-transformers";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const H = facts.heads as unknown as Record<string, { mean: number; starts: number[]; size: number }>;
const codeHeads = `rng = np.random.default_rng(0)
n, d, heads = 5, 8, 2                                   # 5 words, 8 numbers each, 2 heads
size = d // heads                                       # each head works with 4 numbers

x = rng.normal(size=(n, d))
W_query, W_key, W_value, W_out = [rng.normal(size=(d, d)) * 0.5 for _ in range(4)]

def split(table):                                       # (words, 8) -> (heads, words, 4)
    return table.reshape(n, heads, size).transpose(1, 0, 2)

q, k, v = split(x @ W_query), split(x @ W_key), split(x @ W_value)
scores = q @ k.transpose(0, 2, 1) / np.sqrt(size)       # one table of scores for each head
e = np.exp(scores - scores.max(axis=2, keepdims=True))
weights = e / e.sum(axis=2, keepdims=True)

found = weights @ v                                     # each head brings home its own mixture
side_by_side = found.transpose(1, 0, 2).reshape(n, d)
result = side_by_side @ W_out                           # and only here they meet

print("tables of weights:", weights.shape, "  result:", result.shape)
print("word 5 looks at (head 1):", np.round(weights[0, 4], 2))
print("word 5 looks at (head 2):", np.round(weights[1, 4], 2))`;
const outHeads = `tables of weights: (2, 5, 5)   result: (5, 8)
word 5 looks at (head 1): [0.17 0.01 0.62 0.1  0.1 ]
word 5 looks at (head 2): [0.47 0.04 0.05 0.03 0.41]`;

export default function SeveralHeadsPage() {
  return (
    <article>
      <LessonHeader
        chips={["Attention & transformers", "Core idea"]}
        title={<>Several heads</>}
        intro={<>A weighted mean brings home <em>one</em> thing. If you send somebody to fetch the salt and the sugar in one bowl, you&rsquo;ll get a mixture you can&rsquo;t take apart. So send two people.</>}
      />

      <div className="lesson">
        <h2>One mean can&rsquo;t carry two things</h2>
        <p>
          Suppose a word needs to know two things: who is the subject, <em>and</em> is there a &ldquo;not&rdquo;? With one round of attention, it can put half of its weight on each. What it gets is the average of the two, stirred together. Which half came from where can&rsquo;t be told any more.
        </p>
        <p>
          The way out: let it look <strong>several times at once</strong>, with different questions. Each of these looks is called a <strong>head</strong>. Every head has its own queries, keys and values. Their results are put <em>side by side</em>, not added up, and a last table mixes them.
        </p>
        <MathBlock>{String.raw`\text{result} = \big[\,\text{head}_1\ ;\ \text{head}_2\ ;\ \dots\ ;\ \text{head}_h\,\big]\;W^O`}</MathBlock>

        <h2>For the same price</h2>
        <p>
          That sounds like h times the work. It isn&rsquo;t, because the heads <strong>share out the numbers</strong>. With vectors of 512 numbers and 8 heads, each head works with 64. Together they have exactly as many weights as one large head, and nearly the same work.
        </p>
        <Facts
          head={["Heads", "Numbers for each", "Weights in Q, K, V and O"]}
          nums={[0, 1, 2]}
          rows={[1, 2, 8, 16].map((h) => [h, 512 / h, big(4 * 512 * 512)])}
        />
        <p>The price is something else: each head sees through a narrower window. Sixteen heads with 32 numbers can ask sixteen simple questions. One head can ask a single complicated one.</p>

        <PredictPrompt
          accent={BLUE}
          prompt={<>A list tells you a number for each of six names. Then comes a question: <em>is Ann&rsquo;s number larger than Tom&rsquo;s?</em> How often is a network right that has one head and nothing after it but a weighted sum?</>}
          options={["50%, it can’t do it at all", "Clearly better than guessing, but far from perfect", "Nearly always"]}
          nudge="Locked in. The table is below the lab."
        />

        <h2>A job for two</h2>
        <p>
          That&rsquo;s a job where the word that asks has to fetch two things and keep them apart. I trained networks with one, two and four heads on it, all with the same number of weights, from five starts each:
        </p>
        <Facts
          head={["Heads", "Is Ann’s number larger?"]}
          nums={[0, 1]}
          rows={["1", "2", "4"].map((h) => [h, share(H[`larger ${h} 0`].mean, 1)])}
        />
        <p>
          One head gets stuck at 78%. It has to fetch two numbers with one weighted mean, and in a mean the two melt together. (It&rsquo;s better than guessing, because it can still look at only one of the two and say &ldquo;large numbers usually win&rdquo;.) With two heads, each fetches one number, and the job is solved. Four heads bring nothing more, because there&rsquo;s nothing left to fetch.
        </p>

        <h2>Switch them off</h2>
        <p>
          What do the heads of a trained network do? The most honest way to find out is to take one away and look at what breaks. This network has two layers with two heads each, and it was trained on our sentences:
        </p>

        <LabFrame
          accent={BLUE}
          tryThis={<>First look at where the four heads look. Which one would you call the important one? Switch it off, and check. Then find out how many heads you can switch off before the share drops.</>}
          insight={<>The first head of layer 2 gives 47% to the subject. Switch it off, and the network falls to 52%, a coin flip. The other head of layer 2 isn&rsquo;t missed at all. In layer 1, each head is worth a few points. And if you leave only that one important head running, 95% are still right. So three of the four heads do next to nothing for this job, although their patterns look just as meaningful.</>}
        >
          <HeadsOffLab />
        </LabFrame>

        <CodeBlock setup={SENTENCES_SETUP} fromScratch={codeHeads} />
        <CodeOutput>{outHeads}</CodeOutput>
        <p>
          The function <code>split</code> is where most mistakes happen. You have to cut the <em>numbers</em> into heads, not the words, and then bring the heads to the front. Mix up the two moves, and the program runs without an error and gives nonsense.
        </p>

        <Quiz
          accent={BLUE}
          quick
          questions={[{
            q: <>Why does each head divide by the root of 64 and not of 512 (d = 512, 8 heads)?</>,
            options: ["It’s a convention", "Because each score is a sum of only 64 products", "Because there are 8 heads"],
            answer: 1,
            explain: <>The root repairs the growth of a sum. Each head adds up 64 products, so its raw scores have the typical size 8.</>,
          }]}
        />

        <Callout color={BLUE} title="In an interview">
          <p style={{ marginBottom: 0 }}>
            &ldquo;Why several heads?&rdquo; &ldquo;One head gives one weighted mean, so it can only bring back one mixture. Several heads look at different places at the same time and keep the results apart until the output table. They share out the dimensions, so the number of weights stays the same.&rdquo;
          </p>
        </Callout>

        <Backlinks items={[{ label: "Queries, keys and values", href: `${R}/queries-keys-values` }, { label: "Shapes in a network", href: "/learn/perceptron-to-mlp/shapes" }]} />
      </div>

      <PrevNext prev={{ href: "/learn/attention-and-transformers/no-peeking", label: "No peeking ahead" }} next={{ href: "/learn/attention-and-transformers/heads-by-hand", label: "Several heads by hand" }} />
    </article>
  );
}
