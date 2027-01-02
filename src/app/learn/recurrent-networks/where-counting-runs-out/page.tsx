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
import { SeenBeforeLab } from "@/components/labs/SeenBeforeLab";

export const metadata = {
  title: "Where counting runs out — Manifold",
  description:
    "Two walls that every counting model hits: long contexts have never been seen before, and the counts can't know that dog and cat are alike. Measured on 3.6 million words of real posts and on our sentences about dogs and cats.",
};

const BLUE = "var(--c-regression)";
const R = "/learn/recurrent-networks";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const C = facts.count;
const A = facts.agree as unknown as Record<string, number[]>;
const codeGrow = `rng = np.random.default_rng(0)

# How many different sentences are there with a given number of other nouns?
# And how many of the sentences in a new batch have we seen before, word for word?
for gap in [0, 1, 2, 3]:
    possible = 16 * (4 * 16) ** gap              # 16 nouns, then each time 4 places and 16 nouns

    seen = set()
    for _ in range(10000):                       # the training text: 10,000 sentences
        words, _ = sentence(rng, gap)
        seen.add(" ".join(words))

    known = 0
    for _ in range(1000):                        # 1,000 new sentences
        words, _ = sentence(rng, gap)
        known += " ".join(words) in seen
    print(f"{gap} other nouns: {possible:>7,} possible, {known / 10:5.1f}% of new ones seen before")`;
const outGrow = `0 other nouns:      16 possible, 100.0% of new ones seen before
1 other nouns:   1,024 possible, 100.0% of new ones seen before
2 other nouns:  65,536 possible,  12.2% of new ones seen before
3 other nouns: 4,194,304 possible,   0.4% of new ones seen before`;

export default function WhereCountingRunsOutPage() {
  return (
    <article>
      <LessonHeader
        chips={["Recurrent networks", "Core idea"]}
        title={<>Where counting runs out</>}
        intro={<>Looking back further helps. So why not look back twenty words? Because nobody has ever written those twenty words before, and there&rsquo;s nothing to count.</>}
      />

      <div className="lesson">
        <h2>The first wall: nobody has said it before</h2>
        <p>
          Our counting model knows {big(C.vocab)} words. So there are {big(C.vocab)} times {big(C.vocab)} possible pairs, about 400 million, and 8 million million triples. Most of them are nonsense that nobody will ever write. But even the sensible ones are far more than any text contains.
        </p>
        <p>
          You can see it in real posts. Take a new post and look at its last few words, again and again. How often had exactly these words come up before, in {big(C.train)} words of training text?
        </p>

        <PredictPrompt
          accent={BLUE}
          prompt={<>You look back four words. For how many places in a new post have these four words, in this order, come up before?</>}
          options={["About 80%, people repeat themselves", "About 55%", "About a third"]}
          nudge="Locked in. Now move the slider to 4."
        />

        <LabFrame
          accent={BLUE}
          tryThis={<>Go from 0 to 5 words. Watch two things: how quickly the bars shrink, and how much the perplexity still gains with each further word. Where would you stop?</>}
          insight={<>One word back has always been seen, two words in 87% of the cases, three in 56%, four in 32%. The perplexity falls from 762 to 233 with the first word, and by only 2.7 with the fifth. At the same time the model has to store 3.1 million different beginnings, most of which came up a single time.</>}
        >
          <SeenBeforeLab />
        </LabFrame>

        <p>
          That&rsquo;s why the gains dry up. Looking back further would help, but in more and more places there&rsquo;s nothing to look up, and the model falls back on fewer words. Ten times as much text pushes the wall out by about one word. It doesn&rsquo;t take it away.
        </p>

        <h2>Our sentences hit it too</h2>
        <p>
          The verb needs the subject, and each further noun in between pushes it three words away. Here is how often counting chooses the right verb, after {big(150 * 64)} training sentences:
        </p>
        <Facts
          head={["It looks back", "no noun between", "1", "2", "4"]}
          nums={[1, 2, 3, 4]}
          rows={[2, 5, 8].map((n) => [`${n} words`, ...[0, 1, 2, 3].map((i) => share(A[`last${n}`][i]))])}
        />
        <p>
          Two words are enough if nothing stands in between, and useless otherwise. Five words do reach the subject if there&rsquo;s one other noun. But at the end of a longer sentence, the same five words stand there with the subject further left, and the counts mix up the two cases. Eight words see a bit more, and are seldom the same twice. A table can&rsquo;t win this race:
        </p>
        <CodeBlock setup={SENTENCES_SETUP} fromScratch={codeGrow} />
        <CodeOutput>{outGrow}</CodeOutput>
        <p>With three nouns in between, there are more than four million sentences, and this tiny language has only 21 words, not counting the verbs.</p>

        <h2>The second wall: every word is a stranger</h2>
        <p>
          Suppose the model has seen &ldquo;the dogs near the cat run&rdquo; a thousand times, and now it reads &ldquo;the dogs near the <em>bird</em>&rdquo;. For a counting model that&rsquo;s a new beginning, and all it learned about the other one is worth nothing. It doesn&rsquo;t know that a bird is a noun as well, or that the noun in the middle doesn&rsquo;t matter at all.
        </p>
        <p>
          <Link href="/learn/text-as-numbers/neighbours" style={link}>Word vectors</Link> repair this one. If <em>cat</em> and <em>bird</em> have similar vectors, a network that reads vectors treats them alike without being told. The first neural language models did just that: take the vectors of the last few words, put them side by side, and let a small network guess the next word. They beat counting.
        </p>
        <p>
          But they still looked at a <em>fixed</em> number of words. To look back 20 words instead of 5, they need four times the input and four times the first layer. And each place has its own weights, so what the network learns about a noun at place 3 doesn&rsquo;t help at place 4.
        </p>

        <h2>What we&rsquo;d like instead</h2>
        <ol>
          <li>No fixed limit to how far back something may lie.</li>
          <li>The same number of weights for short and long texts.</li>
          <li>What&rsquo;s learned about a word helps wherever that word stands.</li>
        </ol>
        <p>
          All three follow from one idea, and it&rsquo;s how you read yourself. You don&rsquo;t keep the last five words in your head. You keep a <em>note</em> of what matters so far, and you change it with each word. That&rsquo;s the <Link href={`${R}/the-recurrent-cell`} style={link}>next page</Link>.
        </p>

        <Quiz
          accent={BLUE}
          quick
          questions={[{
            q: <>A counting model that looks back 5 words has stored a beginning that came up once, followed by <em>table</em>. What does pure counting say when it meets it again?</>,
            options: ["Table, with a chance of 100%", "Table, with a small chance", "Nothing, once is too little"],
            answer: 0,
            explain: <>One out of one is 100%. That&rsquo;s the other side of rare beginnings: where the model has something, it&rsquo;s much too sure. Blending with shorter beginnings repairs that as well.</>,
          }]}
        />

        <Backlinks items={[{ label: "A wide, empty table", href: "/learn/text-as-numbers/a-wide-empty-table" }, { label: "The curse of dimensionality", href: "/learn/k-nearest-neighbors/the-curse-of-dimensionality" }]} />
      </div>

      <PrevNext prev={{ href: "/learn/recurrent-networks/how-surprised", label: "How surprised was the model?" }} next={{ href: "/learn/recurrent-networks/the-recurrent-cell", label: "The recurrent cell" }} />
    </article>
  );
}
