import Link from "next/link";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { PredictPrompt } from "@/components/PredictPrompt";
import { Facts } from "@/components/textDraw";
import { PairsLab } from "@/components/labs/PairsLab";
import { CAFE_SETUP } from "@/lib/runtimeSetup";
import facts from "@/data/textFacts.json";
import { big, share } from "@/lib/say";

export const metadata = {
  title: "Pairs and triples of words — Manifold",
  description:
    "Count 'not good' as one thing, and a little of the order comes back. What n-grams buy, how fast the columns explode, and an honest measurement: on forum topics, pairs of words bring nothing.",
};

const BLUE = "var(--c-regression)";
const R = "/learn/text-as-numbers";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const F = facts.count;
const G = F.ngrams as Record<string, number[]>;

const codePairs = `def runs(text, n):
    """All runs of n words in a row."""
    words = text.split()
    result = []
    for start in range(len(words) - n + 1):
        result.append(" ".join(words[start : start + n]))
    return result

happy = "the coffee was good not bad"
unhappy = "the coffee was bad not good"

for n in [1, 2, 3]:
    a = Counter(runs(happy, n))
    b = Counter(runs(unhappy, n))
    print("n =", n, " same counts?", a == b)
    if a != b:
        print("   only happy:  ", sorted(set(a) - set(b)))
        print("   only unhappy:", sorted(set(b) - set(a)))

# How many columns do all twelve reviews need?
for n in [1, 2, 3]:
    columns = set()
    for text in reviews:
        columns.update(runs(text, n))
    print("n =", n, " columns:", len(columns))`;
const outPairs = `n = 1  same counts? True
n = 2  same counts? False
   only happy:   ['good not', 'not bad', 'was good']
   only unhappy: ['bad not', 'not good', 'was bad']
n = 3  same counts? False
   only happy:   ['coffee was good', 'good not bad', 'was good not']
   only unhappy: ['bad not good', 'coffee was bad', 'was bad not']
n = 1  columns: 28
n = 2  columns: 48
n = 3  columns: 43`;

export default function PairsAndTriplesPage() {
  return (
    <article>
      <LessonHeader
        chips={["Language & sequences", "Core idea"]}
        title={<>Pairs and triples of words</>}
        intro={<>&ldquo;Not good&rdquo; is two words, and a bag of words tears them apart. So don&rsquo;t tear. Count the pair as if it were one word.</>}
      />

      <div className="lesson">
        <h2>A little order comes back</h2>
        <p>
          Slide a window over the text that shows two words at a time. &ldquo;The coffee was not good&rdquo; gives <em>the coffee</em>, <em>coffee was</em>, <em>was not</em> and <em>not good</em>. Each of these pairs gets a column of its own. Now <em>not good</em> can have a clearly negative weight, whatever <em>not</em> and{" "}
          <em>good</em> mean alone.
        </p>
        <p>
          Runs of <em>n</em> words are called <strong>n-grams</strong>. One word is a unigram, two are a bigram, three a trigram. Usually you keep the single words and <em>add</em> the pairs.
        </p>

        <PredictPrompt
          accent={BLUE}
          prompt={<>{big(F.rows)} forum messages contain {big(G["1"][0])} different words. How many different <em>pairs</em> of neighbouring words do they contain?</>}
          options={["About twice as many", "About ten times as many", "About a hundred times as many"]}
          nudge="Locked in. The third tile in the lab counts them."
        />

        <LabFrame
          accent={BLUE}
          tryThis={<>Go from single words to pairs. Which new clue tells the two guests apart? Then go to triples. Are there more clues than before? And what do the columns do?</>}
          insight={<>With single words there&rsquo;s no difference at all. With pairs there are 6 clues, and <em>not bad</em> against <em>not good</em> is the one you&rsquo;d want. Triples give 6 as well, no more. But on the forum messages the columns go from about 76,000 to 775,000 to nearly 1.6 million, and 86% of the triples
            came up a single time.</>}
        >
          <PairsLab />
        </LabFrame>

        <h2>The price: columns that you never see again</h2>
        <Facts
          head={["Counting", "Different ones", "Came up only once"]} nums={[1, 2]}
          rows={[["single words", big(G["1"][0]), share(G["1"][1])], ["pairs", big(G["2"][0]), share(G["2"][1])], ["triples", big(G["3"][0]), share(G["3"][1])]]}
        />
        <p>
          If a triple came up once in eleven thousand messages, it will probably not come up in the next one. The model has a column for it, and a weight, and never gets to use them. So longer runs know more about order, but there&rsquo;s less and less evidence for each of them.
        </p>

        <h2>Does it help? Not always</h2>
        <p>
          For sorting messages by forum I added every pair that came up in at least two messages. That made {big(F.pairs_cols)} columns. The share sorted correctly went from {share(F.score["tf-idf, log counts"], 1)} to {share(F.score["with pairs"], 1)}. In other words, nothing happened: a difference that small is chance.
        </p>
        <p>
          That&rsquo;s no surprise once you think about the job. The topic shows in single words. For opinions it&rsquo;s different, because there <em>not</em>, <em>hardly</em> and <em>too</em> turn the next word round. So ask: <strong>does a pair mean something that its two words don&rsquo;t?</strong> <em>Not good</em>, <em>hard disk</em>, <em>New York</em>{" "}
          do. <em>Of the</em> doesn&rsquo;t.
        </p>

        <CodeBlock setup={CAFE_SETUP} fromScratch={codePairs} />
        <CodeOutput>{outPairs}</CodeOutput>
        <p>
          In the library you get single words and pairs together with <code>ngram_range=(1, 2)</code>, and <code>min_df=2</code> throws out the pairs that came up in only one text.
        </p>

        <Callout color={BLUE} title="Where pairs stop helping">
          <p style={{ marginBottom: 0 }}>
            &ldquo;The soup that my colleague from Hamburg recommended was not at all good.&rdquo; Between <em>not</em> and <em>good</em> there are two words, and between <em>soup</em> and <em>good</em> there are ten. No window of two or three sees that. To connect words over any distance, you need a model that{" "}
            <Link href={`${R}/word-order`} style={link}>reads in order</Link>, and that&rsquo;s where the next tracks go.
          </p>
        </Callout>
      </div>

      <PrevNext prev={{ href: "/learn/text-as-numbers/a-wide-empty-table", label: "A wide, empty table" }} next={{ href: "/learn/text-as-numbers/rare-words", label: "Rare words say more" }} />
    </article>
  );
}
