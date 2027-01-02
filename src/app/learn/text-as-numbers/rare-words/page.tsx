import Link from "next/link";
import { M, MathBlock } from "@/components/Math";
import { LessonHeader, Callout, Proof, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { PredictPrompt } from "@/components/PredictPrompt";
import { Facts } from "@/components/textDraw";
import { RareWordsLab } from "@/components/labs/RareWordsLab";
import { CAFE_SETUP } from "@/lib/runtimeSetup";
import facts from "@/data/textFacts.json";
import { big, share } from "@/lib/say";

export const metadata = {
  title: "Rare words say more — Manifold",
  description:
    "'The' comes up in every text and says nothing. 'Refund' comes up in few and says a lot. TF-IDF multiplies each count by how rare the word is. Where the logarithm comes from, what it's worth on real messages, and the three slightly different formulas you'll meet.",
};

const BLUE = "var(--c-regression)";
const R = "/learn/text-as-numbers";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const r = String.raw;
const S = facts.count.score;

const codeRare = `N = len(reviews)

# In how many reviews does each word come up? (Once or twice in a review: it counts once.)
in_reviews = Counter()
for text in reviews:
    for word in set(text.split()):
        in_reviews[word] += 1

# Rare words get a big number, a word that's everywhere gets 0.
rarity = {}
for word, n in in_reviews.items():
    rarity[word] = np.log2(N / n)

text = reviews[4]
print(text)
counts = Counter(text.split())
rows = []
for word, count in counts.items():
    rows.append((count * rarity[word], word, count))

for weight, word, count in sorted(rows, reverse=True):
    print(f"  {word:6} count {count}  in {in_reviews[word]:2} of {N}  weight {weight:.2f}")`;
const outRare = `the soup was hot and the bread was fresh
  hot    count 1  in  2 of 12  weight 2.58
  fresh  count 1  in  2 of 12  weight 2.58
  bread  count 1  in  2 of 12  weight 2.58
  was    count 2  in  6 of 12  weight 2.00
  the    count 2  in  6 of 12  weight 2.00
  soup   count 1  in  3 of 12  weight 2.00
  and    count 1  in  6 of 12  weight 1.00`;

export default function RareWordsPage() {
  return (
    <article>
      <LessonHeader
        chips={["Language & sequences", "Core idea"]}
        title={<>Rare words say more</>}
        intro={<>The most frequent word in a complaint about a broken heater is <em>the</em>. The second most frequent is <em>and</em>. Counting alone puts the weight on exactly those words that tell you nothing.</>}
      />

      <div className="lesson">
        <h2>How much does a word tell you?</h2>
        <p>
          Imagine a pile of twelve reviews, and I&rsquo;ve picked one of them. I tell you that it contains <em>the</em>. That hardly helps, because half of the twelve do. Then I tell you that it contains <em>hot</em>. Only two are left. So <em>hot</em> tells you more about which text this is, and it should count for more.
        </p>
        <p>
          That&rsquo;s the whole idea. Multiply each count by a number that says how rare the word is over all texts. The count is called the <strong>term frequency</strong>, the number for rarity the <strong>inverse document frequency</strong>, and the product is <strong>TF-IDF</strong>.
        </p>

        <h2>From &ldquo;rare&rdquo; to a number</h2>
        <p>
          Let <M>N</M> be the number of texts, and <M>{r`n`}</M> the number of texts that contain the word. Then <M>{r`N/n`}</M> is large for rare words and 1 for a word that&rsquo;s in every text. Take the logarithm of it:
        </p>
        <MathBlock>{r`\text{weight} = \text{count} \cdot \log_2\frac{N}{n}`}</MathBlock>
        <p>
          Why the logarithm? Look at the pile again. A word that&rsquo;s in half of the texts cuts the pile in half once, and <M>{r`\log_2 2 = 1`}</M>. A word that&rsquo;s in a quarter of them cuts it in half twice, and <M>{r`\log_2 4 = 2`}</M>. The logarithm counts the halvings. A word that&rsquo;s in every text cuts nothing, and{" "}
          <M>{r`\log_2 1 = 0`}</M>: it disappears by itself. You don&rsquo;t need a list of stop words any more.
        </p>

        <PredictPrompt
          accent={BLUE}
          prompt={<>&ldquo;The soup was hot and the bread was fresh.&rdquo; <em>The</em> comes up twice, <em>fresh</em> only once. But <em>the</em> is in 6 of the 12 reviews, and <em>fresh</em> in 2. Which one weighs more after multiplying by rarity?</>}
          options={["the, because of its two hits", "They come out equal", "fresh"]}
          nudge="Locked in. Switch the lab to count × rarity."
        />

        <LabFrame
          accent={BLUE}
          tryThis={<>First look at the plain counts: which words win? Switch to count × rarity and compare. Then use the slider to write <em>the</em> into all twelve reviews, and after that into a single one. What happens to its bar?</>}
          insight={<>By counts, <em>the</em> and <em>was</em> win with 2 each. With rarity, <em>bread</em>, <em>fresh</em> and <em>hot</em> win with 2.58, ahead of <em>the</em> and <em>was</em> with 2.00. If <em>the</em> stands in every review, it counts for exactly 0. If it stood in only one, it would be the strongest word of all, with 7.17. The weight isn&rsquo;t a property
            of the word. It depends on the pile of texts around it.</>}
        >
          <RareWordsLab />
        </LabFrame>

        <h2>What it&rsquo;s worth, measured</h2>
        <p>The same straight-line model, the same {big(facts.cut.test)} unseen forum messages, three ways of filling the table:</p>
        <Facts head={["What stands in the table", "Sorted correctly"]} nums={[1]} on={2} rows={[["counts", share(S.counts, 1)], ["count × rarity", share(S["tf-idf"], 1)], ["(1 + log of the count) × rarity", share(S["tf-idf, log counts"], 1)]]} />
        <p>
          Five points more, for one multiplication. That&rsquo;s more than lowercase, stems and stop words brought together. The last row also dampens the counts: a message that says <em>goal</em> ten times isn&rsquo;t ten times as much about hockey as one that says it once. It adds a little on top, so little that it could be chance here.
        </p>

        <CodeBlock setup={CAFE_SETUP} fromScratch={codeRare} />
        <CodeOutput>{outRare}</CodeOutput>
        <p>Compare the list with the lab: it&rsquo;s the same review and the same numbers.</p>

        <Callout color={BLUE} title="Three formulas, one idea">
          <p>
            If your numbers don&rsquo;t match those of a library, it&rsquo;s nearly always one of these. Some use the natural logarithm. That multiplies all weights by the same factor and changes nothing. Some add 1 to the rarity, so that words in every text don&rsquo;t vanish completely. And some pretend that there&rsquo;s one more text which contains every
            word, so that you never divide by zero. scikit-learn does all three:
          </p>
          <MathBlock>{r`\ln\frac{1 + N}{1 + n} + 1`}</MathBlock>
          <p style={{ marginBottom: 0 }}>After that it scales every row to length 1. The <Link href={`${R}/the-angle`} style={link}>next page</Link> shows why.</p>
        </Callout>

        <Proof title="the same number from information theory">
          <p>
            Pick one of the <M>N</M> texts at random, each with probability <M>{r`1/N`}</M>. The event &ldquo;the text contains this word&rdquo; has probability <M>{r`p = n/N`}</M>. In <Link href="/learn/math-foundations/entropy" style={link}>information theory</Link>, the surprise of an event with probability <M>p</M> is
          </p>
          <MathBlock>{r`-\log_2 p = -\log_2\frac{n}{N} = \log_2\frac{N}{n},`}</MathBlock>
          <p>
            measured in bits. So the rarity weight is exactly the surprise of finding the word in a random text. A word that&rsquo;s in 1 of 1,024 texts carries 10 bits, one that&rsquo;s in every second text carries 1 bit.
          </p>
          <p>
            It also shows what the formula assumes when it <em>adds</em> the weights of several words: surprises may only be added if the events are independent. Words aren&rsquo;t. After <em>New</em>, the word <em>York</em> isn&rsquo;t surprising any more. TF-IDF counts both in full, so it&rsquo;s a rule of thumb with a good reason, not a law.
          </p>
        </Proof>
      </div>

      <PrevNext prev={{ href: "/learn/text-as-numbers/pairs-and-triples", label: "Pairs and triples of words" }} next={{ href: "/learn/text-as-numbers/the-angle", label: "The angle between two texts" }} />
    </article>
  );
}
