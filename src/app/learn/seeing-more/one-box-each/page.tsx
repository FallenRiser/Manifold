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
import { OneBoxEachLab } from "@/components/labs/OneBoxEachLab";

export const metadata = {
  title: "One box per thing — Manifold",
  description:
    "Non-max suppression in four lines: the surest box stays and throws out those that overlap it too much. The limit measured on spread-out and crowded trays, why crowds break it, and the ways to do without it.",
};

const AQUA = "var(--c-clustering)";
const R = "/learn/seeing-more";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const Q = facts.boxes as unknown as { limits: number[]; "spread out": number[]; crowded: number[]; "by strictness": Record<string, number>; "boxes per thing before": number; weights: number; "by threshold": number[][] };
const codeNms = `def iou(a, b):
    wide, high = min(a[2], b[2]) - max(a[0], b[0]), min(a[3], b[3]) - max(a[1], b[1])
    common = max(0, wide) * max(0, high)
    return common / ((a[2] - a[0]) * (a[3] - a[1]) + (b[2] - b[0]) * (b[3] - b[1]) - common)

def one_box_each(boxes, limit):
    waiting = sorted(boxes, key=lambda b: -b[4])        # the surest first
    stay = []
    while waiting:
        best = waiting.pop(0)
        stay.append(best)
        waiting = [b for b in waiting if iou(best, b) <= limit]
    return stay

# left, top, right, bottom, how sure. Two things: one around (10, 10), another close by
boxes = [(4, 4, 16, 16, 0.95), (5, 4, 17, 16, 0.90), (4, 6, 15, 17, 0.60),
         (12, 5, 24, 17, 0.88), (13, 4, 25, 16, 0.70)]
print("overlap of the two things:", round(iou(boxes[0], boxes[3]), 2))
for limit in [0.05, 0.4, 0.75, 1.0]:
    left = one_box_each(boxes, limit)
    print(f"limit {limit:4}: {len(left)} boxes stay, with", [b[4] for b in left])`;
const outNms = `overlap of the two things: 0.18
limit 0.05: 1 boxes stay, with [0.95]
limit  0.4: 2 boxes stay, with [0.95, 0.88]
limit 0.75: 4 boxes stay, with [0.95, 0.88, 0.7, 0.6]
limit  1.0: 5 boxes stay, with [0.95, 0.9, 0.88, 0.7, 0.6]`;

export default function OneBoxEachPage() {
  return (
    <article>
      <LessonHeader
        chips={["Seeing more than a label", "Core idea"]}
        title={<>One box per thing</>}
        intro={<>The network has found the seven. Five times. Every report is right, and still the list is wrong.</>}
      />

      <div className="lesson">
        <h2>Why so many?</h2>
        <p>
          Each place in the last map looks at a piece of the picture and reports what it sees. Neighbouring places look at nearly the same piece. So they see the same seven and all report it, and they&rsquo;re right to do so. On our trays, the trained network reports {Q["boxes per thing before"].toFixed(1)} boxes per digit before anything is tidied up. And that&rsquo;s on purpose: in training, all the places near the middle are supposed to answer. Then it doesn&rsquo;t matter if one of them fails.
        </p>

        <h2>The surest one stays</h2>
        <p>The usual recipe is called <em>non-max suppression</em>:</p>
        <ol>
          <li>Take the box with the greatest certainty. It stays.</li>
          <li>Throw out all others that overlap it by more than a limit (say, an <Link href={`${R}/iou`} style={link}>IoU</Link> of 0.5).</li>
          <li>From what&rsquo;s left, take the surest one again. And so on, until nothing&rsquo;s left.</li>
        </ol>
        <CodeBlock setup={""} fromScratch={codeNms} />
        <CodeOutput>{outNms}</CodeOutput>
        <p>With a limit that&rsquo;s too small, the neighbour gets thrown out as well. With one that&rsquo;s too large, duplicates stay.</p>

        <PredictPrompt
          accent={AQUA}
          prompt={<>On trays where digits lie close together or overlap: do you need a larger or a smaller limit than on trays where they&rsquo;re spread out?</>}
          options={["A smaller one, so that more gets thrown out", "A larger one, because real neighbours overlap", "The same"]}
          nudge="Locked in. The table shows both kinds of trays."
        />

        <LabFrame
          accent={AQUA}
          tryThis={<>Choose a crowded tray and move the limit from 100% down to 5%. At which point does the last duplicate disappear? At which point does the first <em>real</em> digit disappear? Is there a gap between the two?</>}
          insight={<>On the ten crowded trays, there&rsquo;s no gap. With a limit of 100%, 30 of the 40 digits are found, along with 69 superfluous boxes. At 50%, 8 of these are left, but 5 digits have gone as well, thrown out by their neighbours. At 5%, it&rsquo;s tidy, and only 19 digits are still there. On the spread-out trays, it&rsquo;s easy: anything between 20 and 60% will do.</>}
        >
          <OneBoxEachLab />
        </LabFrame>

        <h2>Which limit is best?</h2>
        <Facts
          head={["Limit", "Score, spread out", "Score, crowded"]}
          nums={[1, 2]}
          rows={Q.limits.map((l, i) => [l === 1 ? "never throw out" : l.toFixed(1), share(Q["spread out"][i]), share(Q.crowded[i])])}
        />
        <p>Without any tidying up, the score falls by a quarter on both kinds of trays. On the spread-out ones, any limit from 20 to 60% is fine. On the crowded ones, 60% is best, and a strict limit of 10% costs 15 points, since real neighbours get thrown out. And even the best value there is only 66%. Where digits lie on top of each other, the network itself has a hard time. (The score is the mean average precision, explained on the <Link href={`${R}/scoring`} style={link}>next page</Link>.)</p>

        <h2>Its blind spot</h2>
        <p>
          The recipe assumes that two boxes that overlap a lot mean the same thing. In a crowd of people, that&rsquo;s wrong. The person at the back gets thrown out by the one in front. Three remedies:
        </p>
        <ul>
          <li><strong>Per kind.</strong> Only boxes with the same label throw each other out. A dog on a sofa stays.</li>
          <li><strong>Softly.</strong> Don&rsquo;t throw out, only lower the certainty, the more the greater the overlap.</li>
          <li><strong>Not at all.</strong> Train the network so that from the beginning, <em>exactly one</em> output is responsible for each thing, and all others have to keep quiet. For that, answers and things are matched one to one in training. A transformer whose outputs can look at each other learns it (DETR). Newer networks of the YOLO kind do it as well.</li>
        </ul>

        <Quiz
          accent={AQUA}
          quick
          questions={[{
            q: <>Two boxes, both &ldquo;person&rdquo;, 0.92 and 0.90 sure, IoU 0.6, limit 0.5. There really are two people. What happens?</>,
            options: ["Both stay because both are very sure", "The box with 0.90 is thrown out, and one person is missing", "Both go"],
            answer: 1,
            explain: <>The recipe looks only at overlap and order. How sure the second one is makes no difference.</>,
          }]}
        />

        <Backlinks items={[{ label: "How well do two boxes agree?", href: `${R}/iou` }, { label: "How much can one unit see?", href: "/learn/convolutional-networks/the-view" }]} />
      </div>

      <PrevNext prev={{ href: "/learn/seeing-more/iou", label: "How well do two boxes agree?" }} next={{ href: "/learn/seeing-more/scoring", label: "Scoring a detector" }} />
    </article>
  );
}
