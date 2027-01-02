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
import { Facts } from "@/components/textDraw";
import { Backlinks } from "@/components/Backlinks";
import { WordMapLab } from "@/components/labs/WordMapLab";

export const metadata = {
  title: "Squeezing the table — Manifold",
  description:
    "Eight thousand words with eight thousand numbers each, almost all zero. Keep the hundred directions that matter most, and each word becomes a short row of numbers, a point in space. Similar words land together, and the squeeze even makes them better.",
};

const BLUE = "var(--c-regression)";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const r = String.raw;
const F = facts.vectors;
const O = F.odd as Record<string, number>;
const DIM = F.odd_dims as Record<string, number>;
const codeSqueeze = `words = sorted({w for sentence in sentences for w in sentence})
place = {w: i for i, w in enumerate(words)}

# 1. The table of neighbours, up to two words away.
table = np.zeros((len(words), len(words)))
for sentence in sentences:
    for i in range(len(sentence)):
        for j in range(len(sentence)):
            if i != j and abs(i - j) <= 2:
                table[place[sentence[i]], place[sentence[j]]] += 1

# 2. Counts become surprises. What's less frequent than chance becomes 0.
row_sum = table.sum(axis=1)
by_chance = np.outer(row_sum, row_sum) / table.sum()
ratio = np.maximum(table, 1e-9) / by_chance
surprise = np.maximum(np.log2(ratio), 0)

# 3. Squeeze: keep only the six most important directions of the table.
U, strength, _ = np.linalg.svd(surprise)
vectors = U[:, :6] * np.sqrt(strength[:6])
vectors = vectors / np.linalg.norm(vectors, axis=1, keepdims=True)
print("table:", surprise.shape, " vectors:", vectors.shape)

# 4. Who points the same way?
for word in ["coffee", "hot", "cook", "cake"]:
    likeness = vectors @ vectors[place[word]]
    order = np.argsort(-likeness)
    others = [words[i] for i in order if words[i] != word]
    print(f"{word:7} nearest: {others[:3]}")`;
const outSqueeze = `table: (29, 29)  vectors: (29, 6)
coffee  nearest: ['tea', 'cup', 'juice']
hot     nearest: ['warm', 'cold', 'a']
cook    nearest: ['waiter', 'child', 'guest']
cake    nearest: ['pie', 'bread', 'kitchen']`;

export default function SqueezingPage() {
  return (
    <article>
      <LessonHeader
        chips={["Language & sequences", "Core idea"]}
        title={<>Squeezing the table</>}
        intro={<>Every word now has a row that says who keeps it company. The row is 8,000 numbers long. Could you describe a word in 100 numbers, and lose nothing that matters?</>}
      />

      <div className="lesson">
        <h2>Many columns say the same thing</h2>
        <p>
          In the table of neighbours, the columns <em>drink</em>, <em>cup</em> and <em>pour</em> are filled for the same words. If you know one of them, you can nearly guess the others. So the 8,000 columns don&rsquo;t hold 8,000 independent facts. They hold far fewer, written down again and again in slightly different ways.
        </p>
        <p>
          You know a tool for exactly this. The <Link href="/learn/math-foundations/svd" style={link}>singular value decomposition</Link> finds the directions along which a table varies most, and sorts them by strength. Keep the first <M>k</M> of them:
        </p>
        <MathBlock>{r`\text{table} \approx U_k\,\Sigma_k\,V_k^{\mathsf T}, \qquad \text{vector of word } i = \text{row } i \text{ of } U_k\,\Sigma_k^{1/2}`}</MathBlock>
        <p>
          <M>{r`U_k`}</M> has a row for each word and only <M>k</M> columns. Multiplied by the square roots of the strengths, that row is the <strong>word vector</strong>, also called an <strong>embedding</strong>. (Why the square root? The strength belongs to the words and to their neighbours equally, so each side gets half of it. It&rsquo;s a
          convention that works well.)
        </p>

        <PredictPrompt
          accent={BLUE}
          prompt={<>I test the vectors with a puzzle: three words from one group, one stranger, for example <em>red, blue, green, truck</em>. The vectors have to find the stranger. With all 8,000 columns they manage {share(O["ppmi, smoothed"], 1)}. What happens if only 100 numbers are left for each word?</>}
          options={["Clearly worse, 99% of the numbers are gone", "About the same", "A bit better"]}
          nudge="Locked in. Explore the 40-number version in the lab first."
        />

        <LabFrame
          accent={BLUE}
          tryThis={<>Look up the words on the buttons and then some of your own. Does a word bring its relatives along? Compare the two kinds of neighbours for <em>hockey</em>. And look closely at <em>good</em>: which word in its list doesn&rsquo;t mean the same?</>}
          insight={<><em>Monday</em> finds the other six days, <em>moon</em> finds the planets, <em>went</em> finds <em>came</em> and <em>ran</em>, all from counting neighbours. With the narrow window, <em>hockey</em> stands next to the other sports, with the wide one next to teams and games. And beside <em>good</em> you always find <em>bad</em>. Used alike isn&rsquo;t
            the same as meaning the same.</>}
        >
          <WordMapLab />
        </LabFrame>

        <h2>Squeezing makes it better</h2>
        <Facts
          head={["A word is described by", "Finds the stranger"]} nums={[1]} on={3}
          rows={[["raw counts of 8,000 neighbours", share(O["raw counts"], 1)], ["surprises instead of counts", share(O.ppmi, 1)], ["the same, rare neighbours toned down", share(O["ppmi, smoothed"], 1)], ["the same, squeezed to 100 numbers", share(O["squeezed to 100"], 1)]]}
        />
        <p>
          (4,000 puzzles from 15 groups of words. Pure guessing gives 25%.) The biggest step is from counts to surprises. But the squeeze doesn&rsquo;t cost anything. It even helps a little, for the same reason as in <Link href="/learn/pca" style={link}>PCA</Link>: what gets thrown away is mostly accident, a pair that met once by chance. And
          words that never met can now be close, because both lie in the direction of &ldquo;things you drink&rdquo;.
        </p>
        <p>
          How many numbers do you need? With 2 numbers for a word, {share(DIM["2"], 0)} of the puzzles are solved, with 5 numbers {share(DIM["5"], 0)}, with 20 already {share(DIM["20"], 0)}, and 300 don&rsquo;t bring anything more. That holds for these simple puzzles. For finer jobs, 100 to 300 numbers are usual.
        </p>

        <CodeBlock setup={SMALL_WORLD_SETUP} fromScratch={codeSqueeze} />
        <CodeOutput>{outSqueeze}</CodeOutput>
        <p>
          Three steps, thirty lines: count the neighbours, turn counts into surprises, squeeze. Nobody told the program that a waiter is a person. For <em>coffee</em>, the second nearest word is <em>cup</em>, and for <em>cake</em> it finds the <em>kitchen</em> in third place. Words from the same scene come along, as always.
        </p>

        <Callout color={BLUE} title="What a single number in the vector means: nothing">
          <p style={{ marginBottom: 0 }}>
            People like to ask &ldquo;which of the 100 numbers stands for gender?&rdquo;. Usually none does. You can turn the whole cloud of points round, and all angles stay the same while every number changes. Only the <em>positions of the words to each other</em> carry meaning. That&rsquo;s why you also can&rsquo;t mix vectors from two different runs.
          </p>
        </Callout>

        <Backlinks items={[{ label: "Singular values", href: "/learn/math-foundations/svd" }, { label: "Low-rank approximation", href: "/learn/pca/low-rank-approximation" }]} />
      </div>

      <PrevNext prev={{ href: "/learn/text-as-numbers/surprising-pairs", label: "How surprising is this pair?" }} next={{ href: "/learn/text-as-numbers/topics", label: "What are these texts about?" }} />
    </article>
  );
}
