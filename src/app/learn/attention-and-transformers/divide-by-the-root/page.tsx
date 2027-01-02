import Link from "next/link";
import { M, MathBlock } from "@/components/Math";
import { LessonHeader, Callout, Proof, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { PredictPrompt } from "@/components/PredictPrompt";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { NUMBERS_SETUP } from "@/lib/runtimeSetup";
import { Quiz } from "@/components/Quiz";
import { Backlinks } from "@/components/Backlinks";
import facts from "@/data/attnFacts.json";
import { big, share } from "@/lib/say";
import { Facts } from "@/components/textDraw";
import { RootScaleLab } from "@/components/labs/RootScaleLab";

export const metadata = {
  title: "Why divide by √d — Manifold",
  description:
    "Dot products grow with the length of the vectors, and softmax turns large scores into a hard choice that can hardly be unlearned. The root of d repairs that. Worked out, measured, and tested on networks that had to do without it.",
};

const BLUE = "var(--c-regression)";
const R = "/learn/attention-and-transformers";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const D = facts.root as unknown as Record<string, number[]> & Record<string, { mean: number; starts: number[]; lr: number }>;
const codeRoot = `rng = np.random.default_rng(0)

def softmax(z):
    e = np.exp(z - z.max(axis=-1, keepdims=True))
    return e / e.sum(axis=-1, keepdims=True)

print("   d   typical score   biggest weight: raw   scaled")
for d in [4, 64, 1024]:
    query = rng.normal(size=(500, 1, d))              # 500 random queries,
    keys = rng.normal(size=(500, 16, d))              # each with 16 random keys
    scores = (keys * query).sum(axis=2)
    raw = softmax(scores).max(axis=1).mean()
    scaled = softmax(scores / np.sqrt(d)).max(axis=1).mean()
    print(f"{d:4}   {scores.std():13.1f}   {raw:19.2f}   {scaled:6.2f}")`;
const outRoot = `   d   typical score   biggest weight: raw   scaled
   4             2.0                  0.43     0.24
  64             8.1                  0.84     0.25
1024            32.5                  0.96     0.25`;

export default function DivideByTheRootPage() {
  return (
    <article>
      <LessonHeader
        chips={["Attention & transformers", "Core idea"]}
        title={<>Why divide by √d</>}
        intro={<>In every formula for attention there&rsquo;s a small root under the scores. Leave it out, and a network with long vectors makes up its mind before it has learned anything.</>}
      />

      <div className="lesson">
        <h2>Long vectors make loud scores</h2>
        <p>
          A dot product is a sum with d parts. Take random numbers with mean 0 and variance 1, as they are at the start of training. Each product has variance 1, and <Link href="/learn/math-foundations/expectation-and-variance" style={link}>variances add up</Link>. So the score has variance d, and its typical size is <M>{String.raw`\sqrt d`}</M>.
        </p>
        <p>
          With 4 numbers, that&rsquo;s 2. With 1,024 numbers it&rsquo;s 32. And now remember what softmax does: it raises e to these scores. A difference of 32 means a ratio of about <M>{String.raw`10^{14}`}</M>.
        </p>

        <PredictPrompt
          accent={BLUE}
          prompt={<>Sixteen words, vectors of 1,024 random numbers, nothing learned. How much weight does the luckiest word get, without the root?</>}
          options={["About 1/16, it’s all random", "About 40%", "More than 95%"]}
          nudge="Locked in. Move the slider in the lab to 1,024."
        />

        <LabFrame
          accent={BLUE}
          tryThis={<>Leave the scores raw and go from d = 2 up to 1,024. Watch the slope that&rsquo;s left for learning. Then switch on the division and go through the sizes again.</>}
          insight={<>Raw, the largest weight grows from about 28% to 96%, and the slope that&rsquo;s left falls from 0.05 to 0.003. With the root, the weights look the same at every size: the largest at about a quarter, the slope at 0.05. So the root makes the start independent of how long the vectors are.</>}
        >
          <RootScaleLab />
        </LabFrame>

        <h2>Why that&rsquo;s bad for learning</h2>
        <p>
          If one word has 96% by chance, isn&rsquo;t that just a bad start that training will repair? The trouble is <em>how</em> it would be repaired. The slope of a weight a, seen from its own score, is <M>{"a(1 - a)"}</M>:
        </p>
        <Facts head={["Weight", "Slope a(1 − a)"]} nums={[0, 1]} rows={[["0.5", "0.25"], ["0.06", "0.056"], ["0.96", "0.038"], ["0.9999", "0.0001"]]} />
        <p>Where softmax has decided, pushing the scores hardly moves the weights. So the network can&rsquo;t find out that it should look somewhere else. It&rsquo;s the same trap as a <Link href="/learn/activation-functions" style={link}>saturated sigmoid</Link>.</p>
        <MathBlock>{String.raw`\text{attention}(Q, K, V) = \operatorname{softmax}\!\left(\frac{Q\,K^{\top}}{\sqrt{d}}\right)V`}</MathBlock>
        <p>That&rsquo;s the complete formula, as it stands in the 2017 paper. You can now read every sign in it.</p>

        <Proof title="Where the variance d comes from">
          <p>
            Let <M>{"q_i"}</M> and <M>{"k_i"}</M> be independent, with mean 0 and variance 1. The mean of a product of independent numbers is the product of the means, so <M>{String.raw`E[q_ik_i] = 0`}</M>.
          </p>
          <p>Its variance is therefore the mean of its square, and the squares are independent as well:</p>
          <MathBlock>{String.raw`\operatorname{Var}(q_ik_i) = E[q_i^2k_i^2] = E[q_i^2]\cdot E[k_i^2] = 1\cdot 1 = 1`}</MathBlock>
          <p>The score is a sum of d such independent products, and the variances of independent numbers add up:</p>
          <MathBlock>{String.raw`\operatorname{Var}(q\cdot k) = \sum_{i=1}^{d}\operatorname{Var}(q_ik_i) = d`}</MathBlock>
          <p style={{ marginBottom: 0 }}>
            Dividing by a number c divides the variance by <M>{"c^2"}</M>. So dividing by <M>{String.raw`\sqrt d`}</M> brings it back to 1. Dividing by d would make the scores tiny and all weights equal.
          </p>
        </Proof>

        <CodeBlock setup={NUMBERS_SETUP} fromScratch={codeRoot} />
        <CodeOutput>{outRoot}</CodeOutput>

        <h2>Does it really hurt?</h2>
        <p>
          I trained a small network with one round of attention on the <Link href="/learn/recurrent-networks" style={link}>sentences about dogs and cats</Link>, with and without the root. Three sizes, the best of three step sizes for each, five starts. The share of right verbs with six nouns in between:
        </p>
        <Facts
          head={["Numbers in each vector", "with the root", "without it"]}
          nums={[1, 2]}
          rows={["16", "64", "256"].map((d) => [d, share(D[`with ${d}`].mean), share(D[`without ${d}`].mean)])}
        />
        <p>
          With 16 numbers, you&rsquo;d hardly notice if you forgot the root. With 64, it&rsquo;s ahead by four points, and with 256 by twelve, just as the sums above suggest. But look at the single starts, too. With 64, the two groups overlap: 95 to 100% with the root, 90 to 100% without it. With 256, both were mostly stuck. With the root, one start in five made it to 96%, and the other four stayed at 59 to 65%. Without it, not a single one got beyond 59%. So the root helps, and the more so the longer the vectors are. It isn&rsquo;t a magic switch.
        </p>

        <Quiz
          accent={BLUE}
          quick
          questions={[{
            q: <>A model has d = 512 and 8 heads, and each head compares vectors of 64 numbers. Which root does it divide by?</>,
            options: ["The root of 512", "8, the root of 64", "The root of 8"],
            answer: 1,
            explain: <>What counts is how many products are added up in <em>one</em> score. Each head works with 64 numbers.</>,
          }]}
        />

        <Backlinks items={[{ label: "Variance of a sum", href: "/learn/math-foundations/expectation-and-variance" }, { label: "Good starting values", href: "/learn/initialisation-and-normalisation" }]} />
      </div>

      <PrevNext prev={{ href: "/learn/attention-and-transformers/scores", label: "Scores from dot products" }} next={{ href: "/learn/attention-and-transformers/attention-by-hand", label: "Attention by hand" }} />
    </article>
  );
}
