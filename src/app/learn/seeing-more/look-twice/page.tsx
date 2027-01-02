import Link from "next/link";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { PredictPrompt } from "@/components/PredictPrompt";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { Quiz } from "@/components/Quiz";
import { Backlinks } from "@/components/Backlinks";
import facts from "@/data/seeFacts.json";
import { big, share } from "@/lib/say";
import { Facts } from "@/components/textDraw";

export const metadata = {
  title: "Look twice (R-CNN) — Manifold",
  description:
    "Two-stage detectors: first propose regions, then cut each one out of the feature map, bring it to one size and look again. From R-CNN to Faster R-CNN, what the second look gains and costs, measured on trays.",
};

const AQUA = "var(--c-clustering)";
const R = "/learn/seeing-more";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const Q = facts.twice as unknown as { once: { mean: number }; twice: { mean: number }; "ms once": number; "ms for the second look": number };
const codeCut = `import numpy as np

# A map of 8 by 8 places. A proposal covers rows 1.5 to 5.5 and columns 2 to 7. We want 2 by 2 numbers from it, whatever its size.
rng = np.random.default_rng(0)
m = rng.integers(0, 10, size=(8, 8)).astype(float)

def at(y, x):                                           # read between the places: a mean of the four neighbours
    a, b = int(y), int(x); v, w = y - a, x - b
    return (1 - v) * (1 - w) * m[a, b] + (1 - v) * w * m[a, b + 1] + v * (1 - w) * m[a + 1, b] + v * w * m[a + 1, b + 1]

def cut(top, left, bottom, right, n=2):
    ys = top + (np.arange(n) + 0.5) / n * (bottom - top)
    xs = left + (np.arange(n) + 0.5) / n * (right - left)
    return np.array([[at(y, x) for x in xs] for y in ys])

print("a wide proposal:", cut(1.5, 2, 5.5, 7).round(2).tolist())
print("a small one:    ", cut(3, 3, 4, 4).round(2).tolist())
print("\\nWork for 2,000 proposals, if a full look at a picture costs 1 and the small end costs 0.002:")
print(f"   cut from the picture, one full look each:   {2000 * 1:7.0f}")
print(f"   one look, then cut from the map:            {1 + 2000 * 0.002:7.0f}")
print(f"   and only the 300 best proposals:            {1 + 300 * 0.002:7.1f}")`;
const outCut = `a wide proposal: [[4.5, 7.12], [2.25, 4.38]]
a small one:     [[2.25, 4.25], [3.25, 2.25]]

Work for 2,000 proposals, if a full look at a picture costs 1 and the small end costs 0.002:
   cut from the picture, one full look each:      2000
   one look, then cut from the map:                  5
   and only the 300 best proposals:                1.6`;

export default function LookTwicePage() {
  return (
    <article>
      <LessonHeader
        chips={["Seeing more than a label", "Practitioner"]}
        title={<>Look twice (R-CNN)</>}
        intro={<>When you&rsquo;re looking for your keys, you first scan the room, and then you look at each shiny spot more closely. The first good detectors did exactly that.</>}
      />

      <div className="lesson">
        <h2>First look: anything here at all?</h2>
        <p>
          The first network only has to make a rough decision: thing or background? It may be wrong now and then, as long as it <strong>doesn&rsquo;t miss</strong> anything. It delivers some hundred proposals, boxes that could contain something.
        </p>

        <h2>Second look: what exactly?</h2>
        <p>
          Each proposal is cut out and brought to <strong>one fixed size</strong>, whether it was small or large. A second network looks at this piece and says: which kind is it? And how should the box be moved a little so that it sits better?
        </p>
        <p>That&rsquo;s easier than the job of a detector that only looks once. The thing is always in the middle, always equally large, and there&rsquo;s hardly any background.</p>

        <h2>How it became fast</h2>
        <Facts
          head={["Generation", "Proposals from", "Cut out of", "Speed"]}
          rows={[["R-CNN, 2014", "a classic program for edges and colours", "the picture; a full look for each piece", "about a minute per picture"], ["Fast R-CNN, 2015", "the same", "the map of the first layers, worked out once", "about two seconds"], ["Faster R-CNN, 2015", "a small network on the same map", "the map", "about five pictures a second"]]}
        />
        <p>
          The decisive idea is in the third column. The convolution layers would work out the same thing again and again for overlapping pieces. So <strong>look once</strong> at the whole picture and cut the pieces out of the <em>map</em>.
        </p>
        <CodeBlock setup={""} fromScratch={codeCut} />
        <CodeOutput>{outCut}</CodeOutput>
        <p>Reading between the places is important. The first version rounded to whole places, and for small things, half a place is a lot. Without rounding (&ldquo;RoIAlign&rdquo;), boxes and above all outlines got clearly better.</p>

        <PredictPrompt
          accent={AQUA}
          prompt={<>On our trays, a detector that looks once gets a second look: a separate network sees each piece that&rsquo;s been cut out. How much does that bring?</>}
          options={["A great deal, the score doubles", "Something, because the piece is always centred and equally large", "Nothing"]}
          nudge="Locked in. Measured below, three starts."
        />

        <h2>What does the second look bring?</h2>
        <Facts
          head={["", "mAP at IoU 0.5", "Time per tray"]}
          nums={[1, 2]}
          rows={[["look once", share(Q.once.mean), `${Q["ms once"].toFixed(1)} ms`], ["with a second look at each box", share(Q.twice.mean), `+ ${Q["ms for the second look"].toFixed(1)} ms`]]}
        />
        <p>
          Something, and reliably: from {share(Q.once.mean, 1)} to {share(Q.twice.mean, 1)}, and in each of the three starts, the second look gained about 3 points. The price is time: {Q["ms for the second look"].toFixed(2)} ms more on top of {Q["ms once"].toFixed(2)}, nearly two thirds more for each tray. These trays hold only a few things. With many boxes in a picture, the second look has to run once for each of them, and it gets dearer and dearer.
        </p>

        <h2>When is it worth it?</h2>
        <ul>
          <li><strong>Small or similar things</strong>, such as cells or screws: the second look at full resolution pays off.</li>
          <li><strong>Outlines</strong>: for each piece, a small network can draw a mask as well. That&rsquo;s Mask R-CNN.</li>
          <li><strong>Not for video.</strong> There, time per picture counts, and <Link href={`${R}/look-once`} style={link}>looking once</Link> is the better choice.</li>
        </ul>
        <p>By now, the gap has nearly closed. Detectors that look once have learned to use maps at several sizes, and they keep up in quality as well.</p>

        <Quiz
          accent={AQUA}
          quick
          questions={[{
            q: <>The first stage misses 8% of the things. The second one is perfect. What&rsquo;s the highest possible recall?</>,
            options: ["100%", "92%", "It depends on the threshold of the second stage"],
            answer: 1,
            explain: <>What isn&rsquo;t proposed is never seen again. So the first stage reports generously, 300 to 1,000 proposals, and leaves the sorting out to the second.</>,
          }]}
        />

        <Backlinks items={[{ label: "Borrowing a trained network", href: "/learn/convolutional-networks/borrowing" }, { label: "A box around it", href: R }]} />
      </div>

      <PrevNext prev={{ href: "/learn/seeing-more/scoring", label: "Scoring a detector" }} next={{ href: "/learn/seeing-more/look-once", label: "Look once (YOLO)" }} />
    </article>
  );
}
