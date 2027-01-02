import Link from "next/link";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { PredictPrompt } from "@/components/PredictPrompt";
import { DecisionPoint } from "@/components/DecisionPoint";
import { Quiz } from "@/components/Quiz";
import { Backlinks } from "@/components/Backlinks";
import facts from "@/data/convFacts.json";
import { big, share } from "@/lib/say";
import { Facts } from "@/components/textDraw";

export const metadata = {
  title: "Very few pictures — Manifold",
  description:
    "What works with 5, 20 or 100 labelled pictures: the most similar picture, borrowed networks, bending, made-up pictures, and asking the right person for the right labels. With measurements that show from which point on a network is worth it at all.",
};

const AQUA = "var(--c-clustering)";
const R = "/learn/convolutional-networks";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const B = facts.bend as unknown as Record<string, { mean: number; starts: number[] }>;
const L = facts.borrow as unknown as Record<string, Record<string, { mean: number }>>;

export default function FewPicturesPage() {
  return (
    <article>
      <LessonHeader
        chips={["Convolutional networks", "Practitioner"]}
        title={<>Very few pictures</>}
        intro={<>Twelve photos of cracks in a bridge. That&rsquo;s all there is, and nobody wishes for more. What can you do with twelve?</>}
      />

      <div className="lesson">
        <h2>First, the rival without a network</h2>
        <p>
          With very few examples, the most boring method deserves the first try: look for the <Link href="/learn/k-nearest-neighbors" style={link}>most similar picture</Link> among the ones you have, and say what it says. Nothing to train, nothing to tune, and it can explain itself: &ldquo;because it looks like this one&rdquo;.
        </p>
        <Facts
          head={["Labelled digits of each kind", "5", "20", "100"]}
          nums={[1, 2, 3]}
          rows={[["the most similar picture", ...[5, 20, 100].map((n) => share(B[`${n} nearest`].mean, 1))], ["a small network", ...[5, 20, 100].map((n) => share(B[`${n} nothing`].mean, 1))], ["the network, with moved and turned pictures", ...[5, 20, 100].map((n) => share(B[`${n} move turn`].mean, 1))]]}
        />
        <p>
          The most similar picture is never beaten. With 5 pictures of each kind, it&rsquo;s level with the bent network ({share(B["5 nearest"].mean, 1)}), and with 100, it&rsquo;s {share(B["100 nearest"].mean, 1)} against {share(B["100 nothing"].mean, 1)} for the network. Moving and turning helps a little with 5 pictures and costs two points with 100. So on these digits, there&rsquo;s no point up to 100 pictures where a network is clearly worth it. Try the boring method first, and keep it as the bar to beat.
        </p>

        <PredictPrompt
          accent={AQUA}
          prompt={<>You have 200 labelled pictures and money for a hundred more labels. Which pictures should be labelled?</>}
          options={["A hundred at random", "Those about which your present model is most unsure", "The clearest ones, so that it learns the basics"]}
          nudge="Locked in. It’s point 4 below."
        />

        <h2>Six ways to stretch a little</h2>
        <ol>
          <li><strong><Link href={`${R}/borrowing`} style={link}>Borrow</Link>.</strong> The largest step by far, if your pictures are anything like photos.</li>
          <li><strong><Link href={`${R}/bending`} style={link}>Bend</Link>.</strong> The fewer pictures, the more it brings, because it writes down what you know about the world.</li>
          <li><strong>Compare instead of sorting.</strong> Let a borrowed network turn each picture into a vector, and look for the nearest. A new class then needs one picture and no training.</li>
          <li><strong>Ask for the right labels.</strong> Train on what you have, let the model go through the unlabelled pictures, and label those it&rsquo;s most unsure about. This is called <em>active learning</em>. Mix in some random ones, or you&rsquo;ll only collect oddities.</li>
          <li><strong>Make pictures.</strong> Paste the crack onto photos of clean concrete. Draw it with a program. Made-up pictures are a good addition and a bad replacement: test only on real ones.</li>
          <li><strong>Ask an easier question.</strong> &ldquo;Is there anything unusual here?&rdquo; needs only pictures of <em>good</em> bridges, and of those you have thousands.</li>
        </ol>

        <h2>How do you even test with twelve?</h2>
        <p>
          With so few pictures, a test set is a gamble. Of 20 test pictures, one more or less is 5 points. So use <Link href="/learn/model-selection" style={link}>cross-validation</Link>: every picture is tested once by a model that hasn&rsquo;t seen it. Report the spread, not only the mean. And if several photos show the same bridge, they belong into the same part. Otherwise you test whether the network recognises the bridge.
        </p>

        <DecisionPoint
          accent={AQUA}
          question={<>A vineyard wants to spot a rare disease on leaves. There are 40 photos of sick leaves and 5,000 of healthy ones, all taken with one phone. What do you do first?</>}
          options={[
            { label: "Train a large network from nothing on all 5,040", verdict: "miss", response: "It will say “healthy” to everything and have 99.2%. And 40 examples are far too few to learn seeing from nothing." },
            { label: "Borrow a network, turn each leaf into a vector, and measure how far it lies from the healthy ones", verdict: "best", response: "It uses the 5,000 healthy leaves, which you have plenty of, and the 40 sick ones only for choosing the threshold and for testing. Then go and take photos with a second phone, in other light." },
            { label: "Copy the 40 sick photos 125 times, so that both classes are equal", verdict: "close", response: "Balancing is sensible, but 125 copies of the same leaf teach it that one leaf by heart. If you repeat them, bend them each time, and borrow a network as well." },
          ]}
        />

        <Quiz
          accent={AQUA}
          quick
          questions={[{
            q: <>Somebody reports 100% with 30 pictures. What&rsquo;s your first question?</>,
            options: ["Which network?", "Do several of the pictures show the same object, and are they in training and test?", "How long did it train?"],
            answer: 1,
            explain: <>With so few pictures, they often come from a handful of objects. If the same mole, bridge or leaf is on both sides, the network only has to recognise it again.</>,
          }]}
        />

        <Backlinks items={[{ label: "Nearest neighbours", href: "/learn/k-nearest-neighbors" }, { label: "Few labels for text", href: "/learn/text-as-numbers/borrowing-vectors" }]} />
      </div>

      <PrevNext prev={{ href: "/learn/convolutional-networks/borrowing", label: "Borrowing a trained network" }} next={{ href: "/learn/convolutional-networks/text-and-sound", label: "Sliding over text and sound" }} />
    </article>
  );
}
