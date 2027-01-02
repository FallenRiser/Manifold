import Link from "next/link";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { PredictPrompt } from "@/components/PredictPrompt";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { Quiz } from "@/components/Quiz";
import { Backlinks } from "@/components/Backlinks";
import facts from "@/data/seeFacts.json";
import { big, share } from "@/lib/say";
import { Facts } from "@/components/textDraw";
import { PixelMaskLab } from "@/components/labs/PixelMaskLab";

export const metadata = {
  title: "A label for every pixel — Manifold",
  description:
    "Semantic segmentation: classification for each pixel at once, why accuracy is the wrong score, IoU per kind instead, and the conflict between knowing what something is and knowing exactly where it ends.",
};

const AQUA = "var(--c-clustering)";
const R = "/learn/seeing-more";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
type Q_ = { "pixels right": number; digits: number; ink: number; weights: number };
const Q = facts.masks as unknown as Record<string, Q_>;
const NOTHING = (facts.masks as unknown as Record<string, number>)["nothing everywhere"];
const codeMiou = `import numpy as np

true = np.array([[0, 0, 0, 0, 0, 0],                     # 0 nothing, 1 a snake, 2 a stone
                 [0, 1, 1, 1, 1, 0],
                 [0, 0, 0, 0, 1, 0],
                 [2, 2, 0, 0, 0, 0],
                 [2, 2, 0, 0, 0, 0]])
said = np.array([[0, 0, 0, 0, 0, 0],
                 [0, 1, 1, 0, 0, 0],
                 [0, 0, 0, 0, 0, 0],
                 [2, 2, 2, 0, 0, 0],
                 [2, 2, 0, 0, 0, 0]])

def report(name, guess):
    print(f"{name}: {np.mean(guess == true):.0%} of the pixels right")
    scores = []
    for kind, word in enumerate(["nothing", "snake", "stone"]):
        both, either = (guess == kind) & (true == kind), (guess == kind) | (true == kind)
        scores.append(both.sum() / either.sum())
        print(f"   {word:8} {both.sum():2} of {either.sum():2} -> {scores[-1]:.2f}")
    print(f"   mean over the kinds: {np.mean(scores):.2f}")
report("the network", said)
report("always nothing", np.zeros_like(true))`;
const outMiou = `the network: 87% of the pixels right
   nothing  20 of 24 -> 0.83
   snake     2 of  5 -> 0.40
   stone     4 of  5 -> 0.80
   mean over the kinds: 0.68
always nothing: 70% of the pixels right
   nothing  21 of 30 -> 0.70
   snake     0 of  5 -> 0.00
   stone     0 of  4 -> 0.00
   mean over the kinds: 0.23`;

export default function EveryPixelPage() {
  return (
    <article>
      <LessonHeader
        chips={["Seeing more than a label", "Core idea"]}
        title={<>A label for every pixel</>}
        intro={<>A box around a snake is mostly lawn. If you want to know which pixels belong to the snake, you have to ask every single one of them.</>}
      />

      <div className="lesson">
        <h2>The same question, 1,024 times</h2>
        <p>
          In <strong>segmentation</strong>, the network gives a label for each pixel: this one belongs to a 3, that one to a 7, that one to nothing. So the output is a picture again, as large as the input, and the loss is the ordinary <Link href="/learn/logistic-regression" style={link}>cross-entropy</Link>, once for each pixel, and then the mean.
        </p>
        <Facts
          head={["Used for", "The kinds"]}
          rows={[["medicine", "tumour, healthy tissue, vessel"], ["driving", "road, pavement, person, sky"], ["satellite pictures", "forest, field, water, roof"], ["video calls", "you, and everything behind you"]]}
        />

        <h2>What and where get in each other&rsquo;s way</h2>
        <p>
          To know <strong>what</strong> a pixel belongs to, the network has to see a large piece of the picture. A single bright pixel could be part of any digit. So it uses pooling and gets a small, clever map. To know <strong>where</strong> the thing ends, it needs exactly the fine details that pooling has thrown away. The next pages are about this one conflict.
        </p>

        <PredictPrompt
          accent={AQUA}
          prompt={<>A network that says &ldquo;nothing&rdquo; for every pixel of our trays: how many pixels does it get right?</>}
          options={["About 10%", "About 50%", "About 85 to 90%"]}
          nudge="Locked in. The lab shows it in the last tile."
        />

        <LabFrame
          accent={AQUA}
          tryThis={<>Compare the truth with what the network says, tray by tray. Where are most of the mistakes: in the middle of the strokes, or at their edges? Is there a digit that gets two colours?</>}
          insight={<>Whether a pixel is ink is hardly ever the problem. Most of the wrong pixels lie on a stroke and got the colour of another digit: 166 of 216 on these six trays. In the second tray, a 0 and an 8 touch, and the network takes the 8 for a 1 with a bit of a 6. A single digit in two colours: each pixel decides for itself, and nobody makes them agree.</>}
        >
          <PixelMaskLab only />
        </LabFrame>

        <h2>Don&rsquo;t count pixels</h2>
        <p>
          Most pixels are background. So &ldquo;always nothing&rdquo; looks excellent as long as you count right pixels. Better: the <Link href={`${R}/iou`} style={link}>IoU</Link>, this time not for boxes but for <em>sets of pixels</em>, separately for each kind. Then take the mean over the kinds, so that small kinds count as much as large ones.
        </p>
        <CodeBlock setup={""} fromScratch={codeMiou} />
        <CodeOutput>{outMiou}</CodeOutput>
        <p>87% of the pixels are right, and yet more than half of the snake is missing. The IoU of 0.40 says so. And always saying nothing gets 70% of the pixels, but a mean IoU of only 0.23.</p>

        <h2>Kinds or individuals?</h2>
        <p>
          Two sheep standing side by side both become &ldquo;sheep&rdquo;, a single woolly patch. If you want to count them, you need to separate the individuals: <em>instance segmentation</em>. The simplest way: first <Link href={`${R}/look-twice`} style={link}>find boxes</Link>, then a mask in each box. If you want both, each pixel with its kind and its individual, it&rsquo;s called <em>panoptic</em>.
        </p>

        <Quiz
          accent={AQUA}
          quick
          questions={[{
            q: <>99% of the pixels in a picture are healthy tissue. A network gets 99.2% of the pixels right. What do you know about how well it finds tumours?</>,
            options: ["It finds nearly all of them", "Hardly anything. It could be missing most of them", "It finds 80%"],
            answer: 1,
            explain: <>99% would be reached by &ldquo;all healthy&rdquo;. What counts is the overlap on the tumour pixels alone.</>,
          }]}
        />

        <Backlinks items={[{ label: "How well do two boxes agree?", href: `${R}/iou` }, { label: "When one kind is rare", href: "/learn/evaluation" }]} />
      </div>

      <PrevNext prev={{ href: "/learn/seeing-more/boxes-by-hand", label: "Boxes by hand" }} next={{ href: "/learn/seeing-more/bigger-again", label: "Making pictures bigger again" }} />
    </article>
  );
}
