import Link from "next/link";
import { M, MathBlock } from "@/components/Math";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { PredictPrompt } from "@/components/PredictPrompt";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { Quiz } from "@/components/Quiz";
import { Backlinks } from "@/components/Backlinks";
import { Facts } from "@/components/textDraw";
import { TwoBoxesLab } from "@/components/labs/TwoBoxesLab";

export const metadata = {
  title: "How well do two boxes agree? — Manifold",
  description:
    "Intersection over union: the common area divided by the covered area. Drag two boxes and watch the score, see why it is strict with small things, how to compute it in three lines, and where it fails.",
};

const AQUA = "var(--c-clustering)";
const R = "/learn/seeing-more";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const codeIou = `def iou(a, b):                                          # boxes as left, top, right, bottom
    wide = min(a[2], b[2]) - max(a[0], b[0])
    high = min(a[3], b[3]) - max(a[1], b[1])
    common = max(0, wide) * max(0, high)                # careful: two negative numbers would give a positive area!
    area = lambda q: (q[2] - q[0]) * (q[3] - q[1])
    return common / (area(a) + area(b) - common)

true = (10, 10, 20, 20)
print("the same box:           ", iou(true, (10, 10, 20, 20)))
print("shifted by 1 pixel:     ", round(iou(true, (11, 10, 21, 20)), 2))
print("shifted by 1 both ways: ", round(iou(true, (11, 11, 21, 21)), 2))
print("too large by 2 all round:", round(iou(true, (8, 8, 22, 22)), 2))
print("far away:               ", iou(true, (30, 30, 40, 40)))
print()
print("both ways by 2 pixels, for things of different size:")
for size in [8, 16, 32, 128]:
    print(f"   {size:3} pixels wide: {iou((0, 0, size, size), (2, 2, size + 2, size + 2)):.2f}")`;
const outIou = `the same box:            1.0
shifted by 1 pixel:      0.82
shifted by 1 both ways:  0.68
too large by 2 all round: 0.51
far away:                0.0

both ways by 2 pixels, for things of different size:
     8 pixels wide: 0.39
    16 pixels wide: 0.62
    32 pixels wide: 0.78
   128 pixels wide: 0.94`;

export default function IouPage() {
  return (
    <article>
      <LessonHeader
        chips={["Seeing more than a label", "Core idea"]}
        title={<>How well do two boxes agree?</>}
        intro={<>The network&rsquo;s box is two pixels too far to the left. Is that right or wrong? You need a number that&rsquo;s 1 for a perfect match and 0 for nothing in common.</>}
      />

      <div className="lesson">
        <h2>Common, divided by covered</h2>
        <p>Lay the two boxes on top of each other. Count the area that <strong>both</strong> cover, and divide it by the area that <strong>at least one</strong> covers:</p>
        <MathBlock>{String.raw`\mathrm{IoU}(A, B) = \frac{|A \cap B|}{|A \cup B|} = \frac{|A\cap B|}{|A| + |B| - |A\cap B|}`}</MathBlock>
        <p>
          The name comes from <em>intersection over union</em>. In the denominator, you subtract the common part once because it was counted twice, once in each box. The number doesn&rsquo;t depend on whether you measure in pixels or metres, and it lies between 0 and 1.
        </p>
        <p><strong>Example.</strong> Two boxes of 10 by 10 pixels, one shifted to the right by 5. In common: 5 &middot; 10 = 50. Covered: 100 + 100 &minus; 50 = 150. So 50/150 = 1/3. <em>Half</em> of each box is right, and yet the score is only a third.</p>

        <PredictPrompt
          accent={AQUA}
          prompt={<>The guess has exactly the right size, but it&rsquo;s shifted by a tenth of its width to the right and by a tenth downwards. What&rsquo;s the score?</>}
          options={["90%", "81%", "About 68%"]}
          nudge="Locked in. In the lab, press “shifted by one” for something similar."
        />

        <LabFrame
          accent={AQUA}
          tryThis={<>Start at &ldquo;exactly right&rdquo; and drag the box away slowly. How far may it go until the score falls below 50%? Then make a guess that contains the whole green box and still doesn&rsquo;t reach 50%.</>}
          insight={<>A guess of the right size shifted by one square in both directions has 42 of 56 squares in common, but it covers 70, so it scores 60%. Being too large is punished just like missing something. &ldquo;Much too large&rdquo; contains the whole thing and gets only 24%. So you can&rsquo;t cheat with a box round the whole picture.</>}
        >
          <TwoBoxesLab />
        </LabFrame>

        <CodeBlock setup={""} fromScratch={codeIou} />
        <CodeOutput>{outIou}</CodeOutput>
        <p>Look at the last lines. A mistake of two pixels ruins the score of a small thing and hardly matters for a large one. That&rsquo;s one reason why detectors look bad on small things.</p>

        <h2>From which number on is it &ldquo;right&rdquo;?</h2>
        <Facts
          head={["IoU at least", "Meaning"]}
          rows={[["0.5", "the usual rule: “found”. To the eye, that’s already quite sloppy"], ["0.75", "strict: the box sits well"], ["0.9", "hardly anybody manages that, not even two people drawing the same box"], ["0", "nothing in common, near or far"]]}
        />

        <h2>Where it lets you down</h2>
        <p>
          As a <em>score</em>, it&rsquo;s fine. As a <em>loss</em> for training, it has a hole. If the boxes don&rsquo;t touch, it&rsquo;s 0, whether they&rsquo;re one pixel apart or a hundred. Then the slope is 0 as well, and the network doesn&rsquo;t learn in which direction to go, just like <Link href="/learn/gans/moving-earth" style={link}>Jensen&ndash;Shannon with two separate heaps</Link>. So a penalty is added that still works then: how far apart are the middles, compared with the box around both? You&rsquo;ll meet it as GIoU, DIoU or CIoU.
        </p>

        <Quiz
          accent={AQUA}
          quick
          questions={[{
            q: <>A small box lies completely inside a large one. The small one has 30 pixels, the large one 120. What&rsquo;s the IoU?</>,
            options: ["1", "0.25", "0.2"],
            answer: 1,
            explain: <>In common: 30, the whole small box. Covered: 120, the whole large one. 30/120 = 0.25. If one lies inside the other, it&rsquo;s simply the ratio of the areas.</>,
          }]}
        />

        <Backlinks items={[{ label: "Precision, recall and F1", href: "/learn/evaluation" }, { label: "Boxes by hand", href: `${R}/boxes-by-hand` }]} />
      </div>

      <PrevNext prev={{ href: "/learn/seeing-more", label: "A box around it" }} next={{ href: "/learn/seeing-more/one-box-each", label: "One box per thing" }} />
    </article>
  );
}
