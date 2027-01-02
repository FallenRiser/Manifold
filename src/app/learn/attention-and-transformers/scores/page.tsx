import Link from "next/link";
import { M, MathBlock } from "@/components/Math";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { PredictPrompt } from "@/components/PredictPrompt";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { NUMBERS_SETUP } from "@/lib/runtimeSetup";
import { Quiz } from "@/components/Quiz";
import { Backlinks } from "@/components/Backlinks";
import { Facts } from "@/components/textDraw";
import { ArrowScoresLab } from "@/components/labs/ArrowScoresLab";

export const metadata = {
  title: "Scores from dot products — Manifold",
  description:
    "The score between a query and a key is a dot product: large when two arrows point the same way, zero at a right angle, negative when they disagree. With arrows you can drag, and the whole of attention in one line of matrix multiplication.",
};

const BLUE = "var(--c-regression)";
const R = "/learn/attention-and-transformers";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const codeAttend = `def attention(queries, keys, values):
    scores = queries @ keys.T                                    # one row for each query, one column for each key
    e = np.exp(scores - scores.max(axis=1, keepdims=True))
    weights = e / e.sum(axis=1, keepdims=True)                   # each row adds up to 1
    return weights @ values, weights

keys = np.array([[2.2, 1.2], [1.4, 2.1], [-2.1, 1.3], [-0.8, -2.2]])       # coffee, tea, cake, soup
values = np.array([[3.0], [2.0], [4.0], [6.0]])                            # their prices
queries = np.array([[2.0, 0.0], [0.0, -1.0], [0.0, 0.0]])

result, weights = attention(queries, keys, values)
print("weights:")
print(np.round(weights, 2))
print("prices: ", np.round(result[:, 0], 2))`;
const outAttend = `weights:
[[0.83 0.17 0.   0.  ]
 [0.03 0.01 0.03 0.93]
 [0.25 0.25 0.25 0.25]]
prices:  [2.84 5.8  3.75]`;

export default function ScoresPage() {
  return (
    <article>
      <LessonHeader
        chips={["Attention & transformers", "Core idea"]}
        title={<>Scores from dot products</>}
        intro={<>How well does a question fit a note? You could measure the distance. Attention does something simpler: it multiplies, number by number, and adds up.</>}
      />

      <div className="lesson">
        <h2>Agreement in one number</h2>
        <p>
          On the price list, a key was one number, and closeness was easy. In a network, queries and keys are rows of numbers, in other words <Link href="/learn/math-foundations/vectors" style={link}>arrows</Link>. The score between them is the <Link href="/learn/math-foundations/dot-product" style={link}>dot product</Link>:
        </p>
        <MathBlock>{String.raw`\text{score} = q\cdot k = q_1k_1 + q_2k_2 + \dots + q_dk_d`}</MathBlock>
        <p>Think of each number as one property, say &ldquo;hot&rdquo; or &ldquo;sweet&rdquo;. The query says how much it wants of each, and the key says how much there is. Wanted and there: plus. Wanted, but the opposite is there: minus. Not wanted: 0, whatever there is.</p>
        <Facts
          head={["The two arrows", "Dot product", "Weight"]}
          rows={[["point the same way", "large", "large"], ["stand at a right angle", "0", "small, but not nothing"], ["point in opposite directions", "negative", "nearly nothing"], ["same direction, but the query is longer", "larger still", "the choice gets sharper"]]}
        />

        <PredictPrompt
          accent={BLUE}
          prompt={<>A query is an arrow of length 0. It asks for nothing at all. Which word gets the most weight?</>}
          options={["None, all weights are 0", "The one with the longest key", "All of them get the same"]}
          nudge="Locked in. Drag the query into the middle of the lab."
        />

        <LabFrame
          accent={BLUE}
          tryThis={<>Drag the black arrow to &ldquo;soup&rdquo;. What does the price do? Then go halfway between coffee and tea. After that, bring the arrow into the middle, and at last turn up the multiplier.</>}
          insight={<>The weights follow the <em>direction</em> of the query. Its <em>length</em> says how decided it is: in the middle, all four words get 25% and the price is the plain mean, 3.75. Multiplying all scores by 3 does the same as an arrow three times as long. So the network can learn both: what to ask for, and how firmly.</>}
        >
          <ArrowScoresLab />
        </LabFrame>

        <h2>All questions at once</h2>
        <p>
          Put all queries into a table Q, one row each, and all keys into a table K. Then one <Link href="/learn/math-foundations/matrix-multiplication" style={link}>matrix multiplication</Link> gives all scores, one row for each question. Softmax goes over each row, and a second multiplication mixes the values:
        </p>
        <MathBlock>{String.raw`\text{attention}(Q, K, V) = \operatorname{softmax}\!\big(Q\,K^{\top}\big)\,V`}</MathBlock>
        <CodeBlock setup={NUMBERS_SETUP} fromScratch={codeAttend} />
        <CodeOutput>{outAttend}</CodeOutput>
        <p>
          Three questions, three rows of weights. The last one asked for nothing and got the plain mean. (The line with <code>max</code> only keeps the numbers small, so that e to the power of them doesn&rsquo;t overflow. The weights stay the same, because only <em>differences</em> between scores count.)
        </p>
        <p>
          This is the reason for its success, as much as the idea itself. There&rsquo;s no loop over the words. All words are compared with all others in one go, and graphics cards do exactly this kind of sum best.
        </p>

        <h2>Why not a distance?</h2>
        <p>
          You could use one. If all arrows had the same length, a dot product and a distance would even give the same ranking. The dot product is simply the cheapest measure of agreement there is, and it lets a key say &ldquo;I&rsquo;m important&rdquo; by being long. The first version of attention, from 2014, used a small network to work out each score. It works just as well, but it&rsquo;s slower.
        </p>

        <Quiz
          accent={BLUE}
          quick
          questions={[{
            q: <>You add 100 to <em>all</em> scores of a query. What happens to the weights?</>,
            options: ["They get sharper", "Nothing", "They all become nearly equal"],
            answer: 1,
            explain: <>Every power of e is multiplied by the same huge number, and it cancels when you divide by the sum. Multiplying the scores changes the weights. Adding doesn&rsquo;t.</>,
          }]}
        />

        <Backlinks items={[{ label: "The dot product", href: "/learn/math-foundations/dot-product" }, { label: "The angle between two texts", href: "/learn/text-as-numbers/the-angle" }]} />
      </div>

      <PrevNext prev={{ href: "/learn/attention-and-transformers/soft-look-up", label: "Looking something up, softly" }} next={{ href: "/learn/attention-and-transformers/divide-by-the-root", label: "Why divide by √d" }} />
    </article>
  );
}
