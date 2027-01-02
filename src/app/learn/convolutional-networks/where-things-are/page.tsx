import Link from "next/link";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { PredictPrompt } from "@/components/PredictPrompt";
import { Quiz } from "@/components/Quiz";
import { Backlinks } from "@/components/Backlinks";
import facts from "@/data/convFacts.json";
import { big, share } from "@/lib/say";
import { Facts } from "@/components/textDraw";
import { ShiftTestLab } from "@/components/labs/ShiftTestLab";

export const metadata = {
  title: "Does it ignore where things are? — Manifold",
  description:
    "The most repeated sentence about convolutional networks, tested: digits that stand 0 to 6 pixels away from where they were in training, for a plain network and three convolutional ones. What the promise really says, and what training has to add.",
};

const AQUA = "var(--c-clustering)";
const R = "/learn/convolutional-networks";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const S = facts.shift as unknown as { far: number[] } & Record<string, number[]>;
const P = facts.place as unknown as Record<string, Record<string, { mean: number }>>;

export default function WhereThingsArePage() {
  return (
    <article>
      <LessonHeader
        chips={["Convolutional networks", "Core idea"]}
        title={<>Does it ignore where things are?</>}
        intro={<>&ldquo;Convolutional networks don&rsquo;t care where the cat is.&rdquo; It&rsquo;s on every slide. I trained four of them on digits in the middle, and moved the digits.</>}
      />

      <div className="lesson">
        <h2>What was really promised</h2>
        <p>
          On the page about the <Link href={`${R}/shared-weights`} style={link}>big matrix</Link>, we proved something: if the picture moves, the maps <em>move along</em>. That&rsquo;s all that sliding a window guarantees. It doesn&rsquo;t say that the final answer stays the same. For that, something has to throw the place away.
        </p>
        <p>
          Many networks end like this: the last maps are laid out in one long row, and a plain layer takes over. That layer has a weight for every pixel of every map. It does care about places, very much. And if it only ever saw digits in the middle, it only learned about the middle.
        </p>

        <PredictPrompt
          accent={AQUA}
          prompt={<>A convolutional network of this kind was trained on digits in the middle. The digits move by 4 pixels. How many does it still read?</>}
          options={["Nearly all, that’s what convolution is for", "About two thirds", "Under a third"]}
          nudge="Locked in. The lab has the measured curves."
        />

        <LabFrame
          accent={AQUA}
          tryThis={<>Set the distance to 0, then go outwards pixel by pixel. Which network falls first, and which one holds longest? What do the last two have that the second one doesn&rsquo;t?</>}
          insight={<>The plain network and the one with a weight for every place fall equally fast: one pixel costs them half, and from three pixels on, they&rsquo;re guessing. The one with the largest value holds, but look at its curve: 96% at 0, 2 and 4 pixels, 75% at 1, 3 and 5. The first pooling cuts the picture into squares of 2. A move by two pixels moves everything by exactly one square. A move by one pixel cuts every digit differently.</>}
        >
          <ShiftTestLab />
        </LabFrame>

        <h2>Three endings, three behaviours</h2>
        <Facts
          head={["Pixels away from the middle", ...S.far.map(String)]}
          nums={[1, 2, 3, 4, 5, 6, 7]}
          rows={[["plain network", "plain"], ["convolutional, a weight for every place", "keeps places"], ["convolutional, largest of each map", "largest value"], ["convolutional, mean of each map", "mean value"]].map(([n, k]) => [n, ...S[k].map((v) => share(v))])}
        />
        <p>So the windows alone don&rsquo;t do it. The second network has the same convolutions as the third one, and after four pixels it&rsquo;s as lost as the plain one. What helps is the <strong>ending</strong> that throws the places away.</p>
        <p>And even that isn&rsquo;t complete. Because of the poolings, the network only copes perfectly with moves that fit their squares. That&rsquo;s been known for real photo networks since 2019: move a photo by a single pixel, and sometimes the answer changes. The mean of each map has the same teeth, only that they fit at four pixels instead of two.</p>

        <h2>Say it like this</h2>
        <ul>
          <li>Windows with shared weights make the maps <strong>move along</strong> with the picture.</li>
          <li>Pooling makes the network <strong>forgive small moves</strong>, as far as its squares reach.</li>
          <li>One number for each map at the end makes it <strong>nearly blind to places</strong>.</li>
          <li>Everything else has to be learned, from pictures in which things stand in different places.</li>
        </ul>
        <p>
          And moving is the easy case. For a digit that&rsquo;s <em>turned</em>, or twice as large, or seen from the side, convolution promises nothing at all. An upright edge that is turned needs another window.
        </p>

        <Quiz
          accent={AQUA}
          quick
          questions={[{
            q: <>A company trained a network on product photos with the product always in the centre. Customers send photos where it&rsquo;s anywhere. What&rsquo;s the cheapest repair?</>,
            options: ["A larger network", "Train again with the same photos, moved at random", "Collect a million new photos"],
            answer: 1,
            explain: <>The pictures are there. Moving them costs nothing and shows the network exactly what it hasn&rsquo;t seen. The next page is about that.</>,
          }]}
        />

        <Callout color={AQUA} title="In an interview">
          <p style={{ marginBottom: 0 }}>
            &ldquo;Are CNNs translation invariant?&rdquo; &ldquo;The convolution is <em>equivariant</em>: shift the input, and the feature maps shift too. Invariance comes from pooling, above all from global pooling, and from data. A CNN that ends in a flattened dense layer and was trained on centred objects fails on shifted ones.&rdquo; Most candidates say yes and stop there.
          </p>
        </Callout>

        <Backlinks items={[{ label: "One big matrix with shared weights", href: `${R}/shared-weights` }, { label: "Pooling", href: `${R}/pooling` }]} />
      </div>

      <PrevNext prev={{ href: "/learn/convolutional-networks/backward", label: "The backward pass" }} next={{ href: "/learn/convolutional-networks/bending", label: "Bending the training pictures" }} />
    </article>
  );
}
