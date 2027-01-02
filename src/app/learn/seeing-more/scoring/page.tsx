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
import { StrictScoreLab } from "@/components/labs/StrictScoreLab";

export const metadata = {
  title: "Scoring a detector — Manifold",
  description:
    "Average precision step by step: sort the reports by certainty, count hits and false alarms, draw precision against recall, take the area. Then the mean over all kinds and over stricter and stricter boxes, measured on 400 trays.",
};

const AQUA = "var(--c-clustering)";
const R = "/learn/seeing-more";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const Q = facts.boxes as unknown as { limits: number[]; "spread out": number[]; crowded: number[]; "by strictness": Record<string, number>; "boxes per thing before": number; weights: number; "by threshold": number[][] };
const codeAp = `import numpy as np

# Seven reports, the surest first: was there really something (1) or not (0)? There are 5 things in total.
hit = np.array([1, 1, 0, 1, 0, 0, 1])
things = 5

found = np.cumsum(hit)
right = found / np.arange(1, len(hit) + 1)              # precision: of all reports so far, how many are right
recall = found / things                                 # of all the things, how many have been found
print("report    ", *range(1, 8), sep="     ")
print("precision ", right.round(2))
print("recall    ", recall.round(2))

best_from_here = np.maximum.accumulate(right[::-1])[::-1]        # smooth the zigzag: the best that still comes
steps = np.diff(np.concatenate([[0], recall]))
print("average precision:", round((steps * best_from_here).sum(), 3))
print("one of the five was never found. Its share counts as 0.")`;
const outAp = `report         1     2     3     4     5     6     7
precision  [1.   1.   0.67 0.75 0.6  0.5  0.57]
recall     [0.2 0.4 0.4 0.6 0.6 0.6 0.8]
average precision: 0.664
one of the five was never found. Its share counts as 0.`;

export default function DetectorScoringPage() {
  return (
    <article>
      <LessonHeader
        chips={["Seeing more than a label", "Core idea"]}
        title={<>Scoring a detector</>}
        intro={<>It finds nine out of ten things and reports two that aren&rsquo;t there. Another one finds seven and never invents any. Which is better? It depends on where you set the bar. So look at all the bars at once.</>}
      />

      <div className="lesson">
        <h2>When is a report right?</h2>
        <p>A box counts as a hit if three things are true:</p>
        <ul>
          <li>the label is right,</li>
          <li>its <Link href={`${R}/iou`} style={link}>IoU</Link> with a true box is at least 0.5,</li>
          <li>and that true box hasn&rsquo;t been taken by a surer report. <strong>Duplicates count as false alarms.</strong></li>
        </ul>
        <p>Then you can count, as with <Link href="/learn/evaluation" style={link}>any classifier</Link>. <strong>Precision</strong>: which share of the reports is right? <strong>Recall</strong>: which share of the things was found? What you can&rsquo;t count is &ldquo;rightly reported nothing&rdquo;. There are infinitely many places with nothing. So there&rsquo;s no accuracy for detectors.</p>

        <PredictPrompt
          accent={AQUA}
          prompt={<>You demand more certainty before a box is reported. What happens to precision and recall?</>}
          options={["Both rise", "Precision mostly rises, recall can only fall or stay", "Precision falls, recall rises"]}
          nudge="Locked in. Move the slider in the lab."
        />

        <LabFrame
          accent={AQUA}
          tryThis={<>Move the threshold from 10% to 90%. On which stretch do you gain precision nearly for free? And where does each further percent cost a lot of finds? Which point would you choose for a search in a photo album, and which one for an automatic emergency brake?</>}
          insight={<>From 10 to 60%, you gain four points of precision and lose only one point of finds. That&rsquo;s nearly free. From 60 to 90%, five more points of precision cost six points of finds. For the photo album, you&rsquo;d go to the left: looking through a few wrong pictures doesn&rsquo;t hurt. For the brake, a missed child and a sudden stop on the motorway are both terrible, and this curve is far too low for that.</>}
        >
          <StrictScoreLab />
        </LabFrame>

        <h2>One number for the whole curve</h2>
        <p>
          Two detectors should be compared without arguing about the threshold. So you go through <em>all</em> thresholds. Sort the reports by certainty, go down the list, and after each report, note precision and recall. That gives a curve. The <strong>area under it</strong> is the <em>average precision</em>, AP:
        </p>
        <MathBlock>{String.raw`\mathrm{AP} = \sum_{k} (r_k - r_{k-1})\; \max_{j \ge k} p_j`}</MathBlock>
        <p>The maximum smooths the zigzag: at each recall, the best precision that you can still get from there on counts.</p>
        <CodeBlock setup={""} fromScratch={codeAp} />
        <CodeOutput>{outAp}</CodeOutput>
        <p>By hand: the finds come at reports 1, 2, 4 and 7, each worth a fifth of the recall. The smoothed precisions there are 1, 1, 0.75 and 0.57. So (1 + 1 + 0.75 + 0.57)/5 = 0.664.</p>

        <h2>Mean over kinds, and over strictness</h2>
        <p>Work out the AP for each kind of thing on its own and take the mean: <strong>mAP</strong>. So rare kinds count as much as frequent ones. And then there&rsquo;s the question of how well the box has to sit. The same three networks, judged more and more strictly:</p>
        <Facts
          head={["IoU at least", "mAP"]}
          nums={[1]}
          rows={Object.entries(Q["by strictness"]).map(([k, v]) => [k, share(v)])}
        />
        <p>Up to 0.6, it hardly falls. Then it collapses: 57% at 0.75, and 1% at 0.9. So the network finds the digits and names them rightly, but its boxes don&rsquo;t sit to the pixel. With things that are 8 to 16 pixels in size, one pixel is a lot. That&rsquo;s why papers usually give the mean over ten thresholds from 0.5 to 0.95. So with &ldquo;mAP 50&rdquo;, ask which one is meant: 50% on the scale from 0.5 to 0.95 is very good, 50% at a threshold of 0.5 isn&rsquo;t.</p>

        <Quiz
          accent={AQUA}
          quick
          questions={[{
            q: <>A detector reports each thing exactly twice, with perfect boxes, and never invents anything. What are its precision and recall, if you count all reports?</>,
            options: ["100% and 100%", "50% and 100%", "100% and 50%"],
            answer: 1,
            explain: <>Everything&rsquo;s found, but half of the reports are duplicates and count as false alarms. That&rsquo;s how the score forces you to <Link href={`${R}/one-box-each`} style={link}>tidy up</Link>.</>,
          }]}
        />

        <Backlinks items={[{ label: "The precision-recall curve", href: "/learn/evaluation" }, { label: "One box per thing", href: `${R}/one-box-each` }]} />
      </div>

      <PrevNext prev={{ href: "/learn/seeing-more/one-box-each", label: "One box per thing" }} next={{ href: "/learn/seeing-more/look-twice", label: "Look twice (R-CNN)" }} />
    </article>
  );
}
