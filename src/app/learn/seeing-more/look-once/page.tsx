import Link from "next/link";
import { M, MathBlock } from "@/components/Math";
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
import { PlacesLab } from "@/components/labs/PlacesLab";

export const metadata = {
  title: "Look once (YOLO) — Manifold",
  description:
    "A one-stage detector from the inside: a grid of places, 15 numbers for each, which place is responsible, the three-part loss, and the full PyTorch training step. Trained on trays of digits, with an interactive look at the targets.",
};

const AQUA = "var(--c-clustering)";
const R = "/learn/seeing-more";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const Q = facts.boxes as unknown as { limits: number[]; "spread out": number[]; crowded: number[]; "by strictness": Record<string, number>; "boxes per thing before": number; weights: number; "by threshold": number[][] };
const torchNet = `def block(a, b): return [nn.Conv2d(a, b, 3, padding=1), nn.ReLU()]

finder = nn.Sequential(
    *block(1, 16), nn.MaxPool2d(2),                     # 32 x 32 pixels become 16 x 16 places
    *block(16, 32), nn.MaxPool2d(2),                    # ... and 8 x 8
    *block(32, 48), *block(48, 48),
    nn.Conv2d(48, 15, 1),                               # 15 answers per place: 1 there? + 4 box + 10 which digit
)

out = finder(trays)                                     # (batch, 15, 8, 8)
there, box, digit = out[:, 0], out[:, 1:5], out[:, 5:]
on = target_there == 1                                  # the places near the middle of a thing

loss = (4 * F.binary_cross_entropy_with_logits(there, target_there)                              # all 64 places answer this
        + F.l1_loss(box.permute(0, 2, 3, 1)[on], target_box.permute(0, 2, 3, 1)[on])             # only the responsible ones
        + F.cross_entropy(digit.permute(0, 2, 3, 1)[on], target_digit[on]))`;
const codeDecode = `import numpy as np

cell = 4                                                # one place stands for 4 x 4 pixels
# What the place in row 3, column 5 answered: certainty (raw), shift right, shift down, log width, log height
raw = 2.2, 0.35, -0.60, 0.18, 0.33
row, col = 3, 5

sure = 1 / (1 + np.exp(-raw[0]))
x = (col + 0.5) * cell + raw[1] * cell                  # middle of the place, plus the shift
y = (row + 0.5) * cell + raw[2] * cell
w, h = 10 * np.exp(raw[3]), 10 * np.exp(raw[4])         # sizes as a multiple of a typical 10 pixels
print(f"{sure:.0%} sure, middle ({x:.1f}, {y:.1f}), size {w:.1f} x {h:.1f}")
print(f"box: left {x - w / 2:.1f}, top {y - h / 2:.1f}, right {x + w / 2:.1f}, bottom {y + h / 2:.1f}")`;
const outDecode = `90% sure, middle (23.4, 11.6), size 12.0 x 13.9
box: left 17.4, top 4.6, right 29.4, bottom 18.6`;

export default function LookOncePage() {
  return (
    <article>
      <LessonHeader
        chips={["Seeing more than a label", "Core idea"]}
        title={<>Look once (YOLO)</>}
        intro={<>Lay a grid over the picture and ask every cell the same three questions: Is the middle of a thing near you? How large is it? What is it? All answers come in a single pass.</>}
      />

      <div className="lesson">
        <h2>Every place answers</h2>
        <p>
          After two rounds of pooling, the tray of 32 by 32 pixels has become a map of 8 by 8 places. Each place stands for 4 by 4 pixels, but it <Link href="/learn/convolutional-networks/the-view" style={link}>sees much more</Link> around it. Now each place gives 15 numbers:
        </p>
        <Facts
          head={["Numbers", "Question", "Counted in training at"]}
          rows={[["1", "is there a middle of a thing near me?", "all 64 places"], ["4", "how far to its middle, how wide, how high?", "only the responsible places"], ["10", "which digit?", "only the responsible places"]]}
        />
        <p>
          That&rsquo;s the whole trick. Finding and naming have become <strong>one ordinary regression</strong> with a fixed number of outputs. The name YOLO stands for &ldquo;you only look once&rdquo;.
        </p>

        <PredictPrompt
          accent={AQUA}
          prompt={<>There are about two and a half digits on a tray. Of the 64 places, how many have to report one?</>}
          options={["About 10", "About 40", "Exactly as many as there are digits"]}
          nudge="Locked in. The lab counts them on real trays."
        />

        <LabFrame
          accent={AQUA}
          tryThis={<>Tap the orange places around one digit. How does the shift change from one to the next, although they all mean the same box? Then tap a dark place: what does it have to answer? Which trays have hardly any orange places?</>}
          insight={<>On average, each digit has about three responsible places, so nine per tray, and 55 have to say &ldquo;nothing here&rdquo;. If you go from one orange place to the next, the shift changes by exactly one, because the middle is now one place further to the other side. All of them describe the same box. That&rsquo;s why there are several boxes per digit later, and somebody has to <Link href={`${R}/one-box-each`} style={link}>tidy up</Link>.</>}
        >
          <PlacesLab />
        </LabFrame>

        <h2>From answers to boxes</h2>
        <CodeBlock setup={""} fromScratch={codeDecode} />
        <CodeOutput>{outDecode}</CodeOutput>
        <p>
          Why the logarithm for the size? Because an error of 2 pixels is bad for a small thing and harmless for a large one. In the logarithm, being off by 10% counts the same everywhere. And the exponential function always gives a positive size, whatever the network says.
        </p>

        <h2>Three losses in one</h2>
        <CodeBlock fromScratch={torchNet} />
        <p>
          Two things matter. Where there&rsquo;s nothing, the box answer <strong>isn&rsquo;t counted at all</strong>. There&rsquo;s no right answer there. And the three parts are weighted against each other, here 4 to 1 to 1. If one part dominates, the others don&rsquo;t get learned.
        </p>
        <p>The finished network has {big(Q.weights)} weights and reaches a <Link href={`${R}/scoring`} style={link}>mAP</Link> of {share(Q["by strictness"]["0.5"])} on 400 trays with digits it has never seen.</p>

        <h2>Large and small at the same time</h2>
        <p>
          One grid has a weakness. On a coarse map, two small things fall into the same place, and on a fine one, no place sees enough of a large thing. So today&rsquo;s detectors work on <strong>several maps</strong>: a fine one for small things, a coarse one for large things. The knowledge of the coarse map is enlarged and added to the fine one. That&rsquo;s called a <em>feature pyramid</em>, and it&rsquo;s the same idea as the <Link href={`${R}/u-net`} style={link}>U-Net</Link> some pages further on.
        </p>
        <p>And the size? Older versions gave each place a few typical boxes to choose from (&ldquo;anchors&rdquo;). Newer ones do without them and give the size directly, as we do here.</p>

        <Quiz
          accent={AQUA}
          quick
          questions={[{
            q: <>A photo has 8,400 places on all maps together, and 12 of them are responsible for something. What does a lazy network learn first, and what helps?</>,
            options: ["To report everything; more pooling helps", "To say “nothing” everywhere, because that’s right in 99.9% of the cases. It helps to weigh the few positive ones or the hard ones more", "Nothing at all; more layers help"],
            answer: 1,
            explain: <>That&rsquo;s the trouble when <Link href={`${R}/mostly-background`} style={link}>almost everything is background</Link>. The &ldquo;focal loss&rdquo; was invented for exactly this case: places that are easy to judge hardly count any more.</>,
          }]}
        />

        <Backlinks items={[{ label: "Sizes and weights by hand", href: "/learn/convolutional-networks/sizes-by-hand" }, { label: "One box per thing", href: `${R}/one-box-each` }]} />
      </div>

      <PrevNext prev={{ href: "/learn/seeing-more/look-twice", label: "Look twice (R-CNN)" }} next={{ href: "/learn/seeing-more/who-gets-which", label: "Who gets which box?" }} />
    </article>
  );
}
