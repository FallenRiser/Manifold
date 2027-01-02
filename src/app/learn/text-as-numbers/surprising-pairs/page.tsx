import Link from "next/link";
import { M, MathBlock } from "@/components/Math";
import { LessonHeader, Callout, Proof, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { PredictPrompt } from "@/components/PredictPrompt";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { SMALL_WORLD_SETUP } from "@/lib/runtimeSetup";
import facts from "@/data/textFacts.json";
import { big, share } from "@/lib/say";
import { Facts } from "@/components/textDraw";
import { SurpriseLab } from "@/components/labs/SurpriseLab";

export const metadata = {
  title: "How surprising is this pair? — Manifold",
  description:
    "Coffee stands next to 'and' more often than next to 'tea', and it means nothing. Compare each count with what chance alone would give, take the logarithm, and the telling pairs come out on top. Pointwise mutual information, with its one bad habit.",
};

const BLUE = "var(--c-regression)";
const R = "/learn/text-as-numbers";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const r = String.raw;
const RAW = facts.vectors.raw_top as unknown as Record<string, [string, number][]>;
const PMI = facts.vectors.pmi_top as unknown as Record<string, [string, number][]>;
const codePairs = `# Everybody who stands within two words of somebody else, as one long list of pairs.
pairs = Counter()
for sentence in sentences:
    for i in range(len(sentence)):
        for j in range(len(sentence)):
            if i != j and abs(i - j) <= 2:
                pairs[sentence[i], sentence[j]] += 1

total = sum(pairs.values())
first = Counter()
for (a, b), n in pairs.items():
    first[a] += n          # in how many pairs does this word take part?

def surprise(a, b):
    """log2 of how often they meet, divided by how often chance would have it."""
    if pairs[a, b] == 0:
        return float("-inf")
    by_chance = first[a] * first[b] / total
    return np.log2(pairs[a, b] / by_chance)

for a, b in [("coffee", "the"), ("coffee", "hot"), ("coffee", "pours"), ("coffee", "bakes")]:
    n = pairs[a, b]
    print(f"{a} & {b:6} together {n:4}   surprise {surprise(a, b):5.2f}")`;
const outPairs = `coffee & the    together  271   surprise -0.31
coffee & hot    together   91   surprise  2.12
coffee & pours  together  143   surprise  1.58
coffee & bakes  together    0   surprise  -inf`;

export default function SurprisingPairsPage() {
  return (
    <article>
      <LessonHeader
        chips={["Language & sequences", "Core idea"]}
        title={<>How surprising is this pair?</>}
        intro={<>In our messages, <em>coffee</em> stands near <em>and</em> 17 times and near <em>tea</em> only 8 times. So is coffee more closely related to <em>and</em>?</>}
      />

      <div className="lesson">
        <h2>Compare with chance</h2>
        <p>
          <em>And</em> stands near everything, because it&rsquo;s everywhere. <em>Tea</em> is rare, and still it met <em>coffee</em> 8 times. What counts isn&rsquo;t how often two words meet, but <strong>how often they meet compared with what you&rsquo;d expect if they ignored each other</strong>.
        </p>
        <p>
          What would chance give? Say there are <M>N</M> pairs of neighbours in all. The first word is in <M>a</M> of them, the second in <M>b</M>. If the two had nothing to do with each other, a share <M>{r`a/N`}</M> of the second word&rsquo;s <M>b</M> pairs would hold the first word as well. So you&rsquo;d expect
        </p>
        <MathBlock>{r`\text{expected} = \frac{a \cdot b}{N}.`}</MathBlock>
        <p>Now divide what you counted by that, and take the logarithm:</p>
        <MathBlock>{r`\text{surprise} = \log_2\frac{\text{counted}}{\text{expected}} = \log_2\frac{k \cdot N}{a \cdot b}.`}</MathBlock>
        <p>
          If the pair comes up exactly as often as by chance, the ratio is 1 and the surprise is 0. Twice as often gives 1, four times gives 2, half as often gives &minus;1. This number is called <strong>pointwise mutual information</strong>, or PMI.
        </p>

        <PredictPrompt
          accent={BLUE}
          prompt={<><em>Coffee</em> and another word stand together 20 times in 100,000 pairs. <em>Coffee</em> is in 400 of the pairs. When is that a strong sign that the two belong together?</>}
          options={["When the other word is very common", "When the other word is rare", "20 is 20, it doesn’t matter"]}
          nudge="Locked in. Keep the 20 fixed in the lab and move the upper slider."
        />

        <LabFrame
          accent={BLUE}
          tryThis={<>Leave the lower slider at 20. For which number of pairs does the surprise become exactly 0? Now make the other word rare, down to 400. Then make it as common as possible and try to get a positive surprise again.</>}
          insight={<>With 5,000 pairs, chance alone gives 20 meetings, so 20 tells you nothing. If the other word is in only 400 pairs, chance would give 1.6, and 20 meetings are 3.64 bits of surprise. If it&rsquo;s in 20,000, chance gives 80, and even 60 meetings are fewer than expected. The same count can mean attraction, nothing, or avoidance.</>}
        >
          <SurpriseLab />
        </LabFrame>

        <h2>On the real messages</h2>
        <p>These are the strongest neighbours of <em>coffee</em>, by count and by surprise:</p>
        <Facts head={["By count", "", "By surprise", ""]} nums={[1, 3]} rows={[0, 1, 2, 3, 4, 5].map((i) => [RAW.coffee[i][0], RAW.coffee[i][1], PMI.coffee[i][0], PMI.coffee[i][1].toFixed(1)])} />
        <p>
          On the left you see what a table of counts shows: small words that go with everything. On the right, <em>tea</em>, <em>drink</em> and <em>pot</em> have come up. But <em>waving</em> and <em>coffey</em> are there as well.
        </p>

        <h2>Its bad habit: rare words</h2>
        <p>
          Suppose a word comes up only twice in the whole collection, and once it happens to stand near <em>coffee</em>. By chance you&rsquo;d expect almost nothing, so the ratio is huge. One accident is enough for the top of the list. There are three usual remedies, and real systems use all of them:
        </p>
        <ul>
          <li><strong>Ignore rare words.</strong> We kept the 8,000 most common ones.</li>
          <li><strong>Set everything below 0 to 0.</strong> That two words <em>avoid</em> each other can only be seen with an enormous amount of text. What&rsquo;s left is called positive PMI, and the table stays nearly empty, which saves space.</li>
          <li><strong>Pretend that rare words are a bit less rare.</strong> Raise the frequency of the neighbour to the power 0.75 before you work out the expected number. A rare neighbour then counts as more frequent than it is, and its surprise shrinks.</li>
        </ul>

        <CodeBlock setup={SMALL_WORLD_SETUP} fromScratch={codePairs} />
        <CodeOutput>{outPairs}</CodeOutput>
        <p>
          In the small café language, <em>coffee</em> meets <em>the</em> most often of all four, and the surprise is below 0. <em>Hot</em> comes up a third as often and wins. And <em>bakes</em> never stood near <em>coffee</em>, so its logarithm is minus infinity. That&rsquo;s the practical reason for setting negative values to 0.
        </p>

        <Callout color={BLUE} title="You know this from another page">
          <p style={{ marginBottom: 0 }}>
            <Link href={`${R}/rare-words`} style={link}>TF-IDF</Link> had the same idea: don&rsquo;t trust a count before you&rsquo;ve asked how common the word is anyway. TF-IDF asks it about words in texts, PMI about words next to words. Whenever you see a table of raw counts, ask what chance would have given.
          </p>
        </Callout>

        <Proof title="why it's called mutual information">
          <p>
            Write the shares as probabilities: <M>{r`p(x) = a/N`}</M>, <M>{r`p(y) = b/N`}</M> and <M>{r`p(x, y) = k/N`}</M>. Then
          </p>
          <MathBlock>{r`\log_2\frac{k\,N}{a\,b} = \log_2\frac{k/N}{(a/N)(b/N)} = \log_2\frac{p(x, y)}{p(x)\,p(y)}.`}</MathBlock>
          <p>
            Below stands what <Link href="/learn/math-foundations/independence" style={link}>independence</Link> would give, the product of the two probabilities. So the surprise is 0 exactly when the pair behaves as if the two were independent.
          </p>
          <p>
            Take the average of this over all pairs, each weighted by how often it comes up, and you get
          </p>
          <MathBlock>{r`I(X;Y) = \sum_{x,y} p(x, y)\,\log_2\frac{p(x, y)}{p(x)\,p(y)},`}</MathBlock>
          <p>
            the <Link href="/learn/math-foundations/mutual-information" style={link}>mutual information</Link> of a word and its neighbour: by how many bits one makes the other easier to guess. PMI is a single term of that sum, hence &ldquo;pointwise&rdquo;. The average is never negative. A single term can be.
          </p>
        </Proof>
      </div>

      <PrevNext prev={{ href: "/learn/text-as-numbers/neighbours", label: "You know a word by its neighbours" }} next={{ href: "/learn/text-as-numbers/squeezing", label: "Squeezing the table" }} />
    </article>
  );
}
