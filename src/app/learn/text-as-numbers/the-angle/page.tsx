import Link from "next/link";
import { M, MathBlock } from "@/components/Math";
import { LessonHeader, Callout, Proof, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { PredictPrompt } from "@/components/PredictPrompt";
import { Backlinks } from "@/components/Backlinks";
import { AngleLab } from "@/components/labs/AngleLab";
import { CAFE_SETUP } from "@/lib/runtimeSetup";
import facts from "@/data/textFacts.json";
import { big, share } from "@/lib/say";

export const metadata = {
  title: "The angle between two texts — Manifold",
  description:
    "A text and the same text written twice are far apart by distance and identical by angle. Why cosine similarity is the measure for word counts, what goes wrong with plain distance on real messages, and the link between the two.",
};

const BLUE = "var(--c-regression)";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const r = String.raw;
const F = facts.count;

const codeAngle = `def cosine(a, b):
    """1 means the same direction, 0 means no word in common."""
    length_a = np.sqrt((a * a).sum())
    length_b = np.sqrt((b * b).sum())
    return (a * b).sum() / (length_a * length_b)

columns = sorted(set(" ".join(reviews).split()))

def to_row(text):
    words = text.split()
    return np.array([words.count(column) for column in columns])

short = "hot coffee and fast service"
twice = short + " " + short
other = "the cake was dry"

a, b, c = to_row(short), to_row(twice), to_row(other)

print("distance to the same text, twice: ", round(np.linalg.norm(a - b), 2))
print("distance to a different review:   ", round(np.linalg.norm(a - c), 2))
print("cosine with the same text, twice: ", round(cosine(a, b), 2))
print("cosine with a different review:   ", round(cosine(a, c), 2))

# Which review is most like review 1, "the coffee was good not bad"?
scores = []
for i, text in enumerate(reviews):
    if i != 0:
        scores.append((round(cosine(to_row(reviews[0]), to_row(text)), 2), text))
for score, text in sorted(scores, reverse=True)[:3]:
    print(score, text)`;
const outAngle = `distance to the same text, twice:  2.24
distance to a different review:    3.0
cosine with the same text, twice:  1.0
cosine with a different review:    0.0
1.0 the coffee was bad not good
0.5 slow service the coffee was cold
0.45 the soup was hot and the bread was fresh`;

export default function TheAnglePage() {
  return (
    <article>
      <LessonHeader
        chips={["Language & sequences", "Core idea"]}
        title={<>The angle between two texts</>}
        intro={<>Copy a review and paste it below itself. It says the same thing twice, about the same subject. But every count has doubled, and by distance the two are now far apart.</>}
      />

      <div className="lesson">
        <h2>Long texts lie far out</h2>
        <p>
          A row of counts is a <Link href="/learn/math-foundations/vectors" style={link}>vector</Link>, an arrow in a space with one direction for each word. A long text has large counts, so its arrow is long. A short text about the same subject has a short arrow that points <em>the same way</em>.
        </p>
        <p>
          Plain distance measures from tip to tip. So it finds a short text about soup closer to a short text about coffee than to a long text about coffee. It compares lengths where you wanted to compare subjects.
        </p>
        <p>
          Look at the angle instead. If two texts use the same words in the same proportions, their arrows point in the same direction, and the angle is 0. If they share no word at all, the arrows are at right angles.
        </p>

        <PredictPrompt
          accent={BLUE}
          prompt={<>I took 3,000 forum messages and looked for the nearest earlier message, once by distance between the counts. The typical message is {F.dist_picks_length[0]} words long. How long is the typical &ldquo;nearest&rdquo; one?</>}
          options={["About the same length", "Clearly longer", "Less than half as long"]}
          nudge="Locked in. Play with the lab, and the reason becomes clear before the answer does."
        />

        <LabFrame
          accent={BLUE}
          tryThis={<>Your text says <em>coffee</em> twice and <em>soup</em> once. Which review is nearer by distance, and which is more alike by cosine? Now write your text out two, three, four times. Which numbers change?</>}
          insight={<>Written once, your text is nearer to the soup review (2.24 against 4.12), although it&rsquo;s mostly about coffee. Written twice, distance changes its mind (3.16 against 2.00). The cosines stay at 0.99 for coffee and 0.71 for soup the whole time. The direction says what a text is about. The length only says how much
            was written.</>}
        >
          <AngleLab />
        </LabFrame>

        <h2>The formula</h2>
        <MathBlock>{r`\cos\theta = \frac{a \cdot b}{|a|\,|b|} = \frac{a_1b_1 + a_2b_2 + \dots}{\sqrt{a_1^2 + a_2^2 + \dots}\ \sqrt{b_1^2 + b_2^2 + \dots}}`}</MathBlock>
        <p>
          On top is the <Link href="/learn/math-foundations/dot-product" style={link}>dot product</Link>. A word adds to it only if it&rsquo;s in <em>both</em> texts, because otherwise one of the factors is 0. Below are the lengths of the two arrows. Dividing by them takes the length of the texts out of the game. This number is called{" "}
          <strong>cosine similarity</strong>. With counts, which are never negative, it runs from 0 (nothing in common) to 1 (same proportions).
        </p>
        <p>
          In practice you scale every row to length 1 once, and from then on the dot product <em>is</em> the cosine. That&rsquo;s fast: for sparse rows, only the shared words have to be multiplied.
        </p>

        <h2>What it means for real messages</h2>
        <p>
          For each of the 3,000 messages I looked up the nearest of the {big(F.rows)} earlier ones and checked whether it came from the same forum. By angle, with rarity weights, that&rsquo;s so in <strong>{share(F.same_forum_cos)}</strong> of the cases. By plain distance between the counts, only in <strong>{share(F.same_forum_dist)}</strong>.
        </p>
        <p>
          And here&rsquo;s the reason. The &ldquo;nearest&rdquo; messages by distance have {F.dist_picks_length[1]} words, although a typical message has {F.dist_picks_length[0]}. A short text has small counts, so it lies near the origin, and the origin isn&rsquo;t far from anybody. Distance has mostly found out who writes little.
        </p>

        <CodeBlock setup={CAFE_SETUP} fromScratch={codeAngle} />
        <CodeOutput>{outAngle}</CodeOutput>
        <p>
          By distance, the text is almost as far from its own double as from a completely different review. By cosine, the double is a perfect match. In the last lines, the most similar review to &ldquo;good, not bad&rdquo; is &ldquo;bad, not good&rdquo;, with a perfect 1.0. That isn&rsquo;t the fault of the angle. The counts can&rsquo;t show it.
        </p>

        <Callout color={BLUE} title="In an interview">
          <p style={{ marginBottom: 0 }}>
            &ldquo;Why cosine and not Euclidean distance?&rdquo; &ldquo;Because the length of a count vector mostly says how long the text is, and I want to compare what it&rsquo;s about. And if I scale all vectors to length 1 first, it makes no difference: both give the same order.&rdquo; The second sentence is the one that shows you understand it.
          </p>
        </Callout>

        <Proof title="for vectors of length 1, distance and cosine agree">
          <p>
            Take two vectors <M>a</M> and <M>b</M> with <M>{r`|a| = |b| = 1`}</M>. The squared distance between them is
          </p>
          <MathBlock>{r`|a - b|^2 = (a - b)\cdot(a - b) = a\cdot a - 2\,a\cdot b + b\cdot b = 1 - 2\cos\theta + 1 = 2 - 2\cos\theta.`}</MathBlock>
          <p>
            In the third step, <M>{r`a \cdot b = |a|\,|b|\cos\theta = \cos\theta`}</M>, because both lengths are 1. So the squared distance is a falling function of the cosine: the larger one is, the smaller the other. The text with the largest cosine is always the text with the smallest distance, and any method that sorts by distance gives the same order.
          </p>
          <p>
            That has a practical side. Programs that only know Euclidean distance, such as <Link href="/learn/k-means/kernel-and-spherical" style={link}>k-means</Link> or many search indexes, work with angles too, if you scale the rows to length 1 before you hand them over.
          </p>
        </Proof>

        <Backlinks items={[{ label: "The dot product", href: "/learn/math-foundations/dot-product" }, { label: "Similarity & distance", href: "/learn/k-nearest-neighbors/similarity-and-distance" }]} />
      </div>

      <PrevNext prev={{ href: "/learn/text-as-numbers/rare-words", label: "Rare words say more" }} next={{ href: "/learn/text-as-numbers/counting-by-hand", label: "Counting by hand" }} />
    </article>
  );
}
