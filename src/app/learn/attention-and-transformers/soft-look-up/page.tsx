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
import { SoftLookupLab } from "@/components/labs/SoftLookupLab";

export const metadata = {
  title: "Looking something up, softly — Manifold",
  description:
    "From a table that knows only exact matches to one that mixes everything, the nearer the more: keys, values, a query, and one dial for how picky the look-up is. It's the idea behind attention, tried out on a price list.",
};

const BLUE = "var(--c-regression)";
const R = "/learn/attention-and-transformers";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const codeSoft = `sizes = np.array([1, 2, 3, 5, 6])                 # the keys: what you can ask for
prices = np.array([1.80, 2.60, 3.20, 4.40, 5.00])  # the values: what you get

def soft_look_up(size, picky):
    scores = -picky * (sizes - size) ** 2          # near keys get high scores
    weights = np.exp(scores) / np.exp(scores).sum()
    return weights, weights @ prices

for picky in [0.0, 0.8, 5.0]:
    weights, price = soft_look_up(4, picky)
    print(f"picky {picky}: weights {np.round(weights, 2)}  price {price:.2f}")`;
const outSoft = `picky 0.0: weights [0.2 0.2 0.2 0.2 0.2]  price 3.40
picky 0.8: weights [0.   0.04 0.46 0.46 0.04]  price 3.80
picky 5.0: weights [0.  0.  0.5 0.5 0. ]  price 3.80`;

export default function SoftLookUpPage() {
  return (
    <article>
      <LessonHeader
        chips={["Attention & transformers", "Core idea"]}
        title={<>Looking something up, softly</>}
        intro={<>You ask for a coffee &ldquo;between medium and large&rdquo;. It isn&rsquo;t on the list. A computer says: not found. A good waiter says: about 3.80.</>}
      />

      <div className="lesson">
        <h2>A dictionary with sharp edges</h2>
        <p>
          You know the ordinary look-up from Python: a <strong>key</strong> on the left, a <strong>value</strong> on the right. You ask with a key, and you get the value that belongs to it. If the key isn&rsquo;t there, you get an error.
        </p>
        <Facts head={["Key (size)", "Value (price)"]} nums={[1]} rows={[["1, espresso", "€1.80"], ["2, small", "€2.60"], ["3, medium", "€3.20"], ["5, large", "€4.40"], ["6, bowl", "€5.00"]]} />
        <p>
          For a network, that&rsquo;s useless, for two reasons. Its questions are rows of decimal numbers that never match exactly. And there&rsquo;s nothing to learn from an error: a look-up that says &ldquo;found&rdquo; or &ldquo;not found&rdquo; has <Link href="/learn/optimisation" style={link}>no slope</Link>. A tiny change of the question changes nothing, until suddenly everything changes.
        </p>

        <h2>Let every line answer</h2>
        <p>
          The soft version asks <em>every</em> line of the table: how close are you to what I want? Then it mixes all the values. Close lines count a lot, distant ones a little.
        </p>
        <ol>
          <li>Give each key a <strong>score</strong>. The better it fits the question, the higher.</li>
          <li>Turn the scores into <strong>weights</strong> that are positive and add up to 1. That&rsquo;s <Link href="/learn/logistic-regression" style={link}>softmax</Link>: e to the power of each score, divided by the sum.</li>
          <li>Take the <strong>weighted mean</strong> of the values.</li>
        </ol>
        <MathBlock>{String.raw`a_i = \frac{e^{\text{score}_i}}{\sum_j e^{\text{score}_j}} \qquad\qquad \text{result} = \sum_i a_i\, v_i`}</MathBlock>

        <PredictPrompt
          accent={BLUE}
          prompt={<>You ask for size 4, exactly halfway between medium (3.20) and large (4.40), and the look-up is fairly picky. What price comes out?</>}
          options={["3.20 or 4.40, it has to decide", "About 3.80, the two in equal parts", "3.40, the mean of the whole list"]}
          nudge="Locked in. The lab starts at size 4."
        />

        <LabFrame
          accent={BLUE}
          tryThis={<>Move the size slowly from 3 to 5. What does the hard price do in the middle, and what does the soft one do? Then set the pickiness to 0, and to 8.</>}
          insight={<>The hard price jumps from 3.20 to 4.40 at one point. The soft one glides, and at size 4 it&rsquo;s 3.80. With a pickiness of 0, all five lines count the same and you always get 3.40. At 8, it&rsquo;s a hard look-up again. So the ordinary dictionary is only one end of a dial.</>}
        >
          <SoftLookupLab />
        </LabFrame>

        <CodeBlock setup={NUMBERS_SETUP} fromScratch={codeSoft} />
        <CodeOutput>{outSoft}</CodeOutput>

        <h2>Three words you&rsquo;ll need all the time</h2>
        <ul>
          <li>The <strong>query</strong> is what you ask for.</li>
          <li>The <strong>key</strong> is how an entry can be found.</li>
          <li>The <strong>value</strong> is what the entry gives you.</li>
        </ul>
        <p>
          Key and value are different things. The size on the list helps you to find the line. The price is what you take home. In attention, every word of a text will have both: something by which it&rsquo;s found, and something that it tells.
        </p>

        <Quiz
          accent={BLUE}
          quick
          questions={[{
            q: <>Can the soft look-up ever give a price above 5.00, the highest on the list?</>,
            options: ["Yes, if you ask for size 9", "No, a weighted mean stays between the smallest and the largest value", "Only if it’s very picky"],
            answer: 1,
            explain: <>It can mix, but it can&rsquo;t continue a trend. Asked for size 9, it says 5.00 or a little less. If you know <Link href="/learn/k-nearest-neighbors" style={link}>nearest neighbours</Link>, you&rsquo;ve seen this before: that method can&rsquo;t go beyond its examples either.</>,
          }]}
        />

        <Backlinks items={[{ label: "Weighted nearest neighbours", href: "/learn/k-nearest-neighbors" }, { label: "Softmax", href: "/learn/logistic-regression" }]} />
      </div>

      <PrevNext prev={{ href: "/learn/attention-and-transformers", label: "Opening the squeeze" }} next={{ href: "/learn/attention-and-transformers/scores", label: "Scores from dot products" }} />
    </article>
  );
}
