import Link from "next/link";
import { M, MathBlock } from "@/components/Math";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { PredictPrompt } from "@/components/PredictPrompt";
import { Facts } from "@/components/textDraw";
import { VocabularyGrowthLab } from "@/components/labs/VocabularyGrowthLab";
import { CAFE_SETUP } from "@/lib/runtimeSetup";
import facts from "@/data/textFacts.json";
import { big, share } from "@/lib/say";

export const metadata = {
  title: "A wide, empty table — Manifold",
  description:
    "A table of word counts has a column for every word and almost only zeros. Why new words never stop coming, why half of them come up a single time, and how storing only what isn't zero turns 6.9 gigabytes into a few megabytes.",
};

const BLUE = "var(--c-regression)";
const R = "/learn/text-as-numbers";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const r = String.raw;
const F = facts.count;
const Z = F.zipf as [number, number, string][];
const at = (rank: number) => Z.find((q) => q[0] === rank)!;

const codeSparse = `columns = sorted(set(" ".join(reviews).split()))
place = {word: i for i, word in enumerate(columns)}

# The full table: every zero is written down.
full = np.zeros((len(reviews), len(columns)), dtype=int)
for row, text in enumerate(reviews):
    for word in text.split():
        full[row, place[word]] += 1

# The short form: for each review, only the columns that aren't zero.
short = []
for text in reviews:
    counts = Counter(text.split())
    short.append({place[word]: n for word, n in counts.items()})

numbers_full = full.size
numbers_short = sum(2 * len(row) for row in short)   # a place and a count each
print("full table: ", numbers_full, "numbers")
print("not zero:   ", np.count_nonzero(full))
print("short form: ", numbers_short, "numbers")
print("review 3 in short form:", short[2])

# A weighted sum works on the short form too, and it skips the zeros.
weights = np.arange(len(columns)) / 10
slow = (full[2] * weights).sum()
quick = sum(n * weights[column] for column, n in short[2].items())
print("same result:", round(slow, 2), round(quick, 2))`;
const outSparse = `full table:  336 numbers
not zero:    66
short form:  132 numbers
review 3 in short form: {13: 2, 4: 1, 1: 1, 5: 1}
same result: 3.6 3.6`;

export default function WideTablePage() {
  return (
    <article>
      <LessonHeader
        chips={["Language & sequences", "Practitioner"]}
        title={<>A wide, empty table</>}
        intro={<>You count the words of eleven thousand messages, save the table, and your computer runs out of memory. Yet the texts themselves would fit on ten old floppy disks.</>}
      />

      <div className="lesson">
        <h2>Nearly everything is zero</h2>
        <p>
          The {big(F.rows)} training messages use {big(F.cols)} different words. So the table has {big(F.rows)} rows and {big(F.cols)} columns. Written out as ordinary numbers of 8 bytes each, that takes <strong>{F.dense_gb} gigabytes</strong>.
        </p>
        <p>
          But a typical message uses only {F.distinct_median} different words. In its row, those {F.distinct_median} places hold a number, and the other {big(F.cols - F.distinct_median)} hold a zero. Over the whole table, {share(F.filled_share, 2)} of the places are filled.
        </p>
        <p>
          So don&rsquo;t write the zeros down. For each row, store only <em>which</em> columns have a number, and the number. That&rsquo;s called a <strong>sparse</strong> table. The same counts take <strong>{F.sparse_mb} megabytes</strong>. Libraries do this for you, and all the usual linear models can work with it directly.
        </p>

        <h2>Why are there so many columns?</h2>
        <PredictPrompt
          accent={BLUE}
          prompt={<>The first thousand words of the collection contain 448 different ones. After a million words, how many of the <em>next</em> thousand are still new?</>}
          options={["None, by then you’ve seen every word", "About 2", "About 25"]}
          nudge="Locked in. Move the slider to a million and read the second number."
        />

        <LabFrame
          accent={BLUE}
          tryThis={<>Read a thousand words, then ten thousand, then a million. Watch how many of the last thousand were new. Does the curve ever become flat?</>}
          insight={<>In the first thousand words, 448 are new. Around ten thousand it&rsquo;s about 220 in every thousand, around a million still about 24, and at the end 19. The curve gets flatter, but there&rsquo;s always another name, another typing mistake, another product. A vocabulary is never finished.</>}
        >
          <VocabularyGrowthLab />
        </LabFrame>

        <p>
          On scales where each step is ten times the last, the curve is nearly a straight line. That&rsquo;s the picture of a <em>power</em>: the number of different words grows about like
        </p>
        <MathBlock>{r`\text{different words} \approx c \cdot n^{${F.heaps_power}}`}</MathBlock>
        <p>
          with <M>n</M> words read. The exponent here is the average slope between the first and the last point. In words: ten times as much text gives you about <M>{r`10^{${F.heaps_power}} \approx ${(10 ** F.heaps_power).toFixed(1)}`}</M> times as many columns. This regularity is known as <strong>Heaps&rsquo; law</strong>, and it holds, with
          other exponents, for most collections of text.
        </p>

        <h2>A few words do all the work</h2>
        <p>Sort the words by how often they come up. The counts fall incredibly fast:</p>
        <Facts head={["Place in the list", "Word", "Times"]} nums={[0, 2]} rows={[1, 10, 100, 1000, 5000, 20000].map((k) => [big(k), at(k)[2], big(at(k)[1])])} />
        <p>
          The 100 most frequent words make up {share(F.top100_share)} of the whole text. At the other end, {share(F.once_share)} of all columns belong to a word that came up <strong>exactly once</strong>. Roughly, a word ten times further down the list comes up about a tenth as often. That&rsquo;s <strong>Zipf&rsquo;s law</strong>.
        </p>
        <p>
          (Look at your own list before you trust it. In ours, place 2 is <em>{at(2)[2]}</em>, with {big(at(2)[1])} hits. It isn&rsquo;t an English word. A handful of messages carry pictures written as text, and those are full of it.)
        </p>

        <h2>What you do about it</h2>
        <ul>
          <li><strong>Drop words that came up only once.</strong> A word from a single text can&rsquo;t teach a model anything about other texts. That halves the table. In the library it&rsquo;s <code>min_df=2</code>.</li>
          <li><strong>Keep the table sparse</strong>, all the way into the model. One careless <code>.toarray()</code> brings the {F.dense_gb} gigabytes back.</li>
          <li><strong>Don&rsquo;t subtract the mean.</strong> Centring turns every zero into some other number, and the table is full. For text, scale the rows instead. That&rsquo;s the page on <Link href={`${R}/the-angle`} style={link}>angles</Link>.</li>
          <li><strong>Use a penalty.</strong> There are more columns than rows, so a model without one can fit the training texts perfectly and learn nothing. See <Link href="/learn/regularized-regression" style={link}>ridge and lasso</Link>.</li>
        </ul>

        <CodeBlock setup={CAFE_SETUP} fromScratch={codeSparse} />
        <CodeOutput>{outSparse}</CodeOutput>
        <p>
          Even with twelve tiny reviews the short form is smaller. With {big(F.cols)} columns it&rsquo;s the difference between a table that fits and one that doesn&rsquo;t.
        </p>

        <Callout color={BLUE} title="Common words are cheap, rare words are the problem">
          <p style={{ marginBottom: 0 }}>
            Most of the text consists of a few hundred words that you know very well, and most of the <em>columns</em> belong to words that you hardly know at all. Nearly every idea in this track answers that one fact: pieces of words, weights for rarity, and in the end word vectors, where a rare word can learn from its neighbours.
          </p>
        </Callout>
      </div>

      <PrevNext prev={{ href: "/learn/text-as-numbers/bag-of-words", label: "Bag of words" }} next={{ href: "/learn/text-as-numbers/pairs-and-triples", label: "Pairs and triples of words" }} />
    </article>
  );
}
