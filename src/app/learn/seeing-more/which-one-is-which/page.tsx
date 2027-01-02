import Link from "next/link";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { M, MathBlock } from "@/components/Math";
import { LabFrame } from "@/components/LabFrame";
import { PredictPrompt } from "@/components/PredictPrompt";
import { Quiz } from "@/components/Quiz";
import { Backlinks } from "@/components/Backlinks";
import To from "@/data/more/touching.json";
import { big, share } from "@/lib/say";
import { Facts } from "@/components/textDraw";
import { TouchingCellsLab } from "@/components/labs/TouchingCellsLab";

export const metadata = {
  title: "Which one is which? — Manifold",
  description:
    "Instance segmentation: a mask for every single thing. Why pixels that hang together aren't enough, a classic cut without a network, arrows to the middle, Mask R-CNN and queries, measured on round cells that touch.",
};

const AQUA = "var(--c-clustering)";
const R = "/learn/seeing-more";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
type Q = { "counted right": number; "cells found": number; counted: number; there: number };
const D = To as unknown as { ways: Record<string, Record<string, Q>>; "trained on": number; weights: number };
const T = D.ways.touching, F = D.ways.apart, K = Object.keys(T);

export default function WhichOnePage() {
  return (
    <article>
      <LessonHeader
        chips={["Seeing more than a label", "Practitioner"]}
        title={<>Which one is which?</>}
        intro={<>A label for every pixel: cell, cell, cell, background. Everything right. And you still can&rsquo;t say how many cells there are, because two of them touch.</>}
      />

      <div className="lesson">
        <h2>A label for each pixel isn&rsquo;t enough</h2>
        <p>
          The last pages gave every pixel a <strong>kind</strong>. For &ldquo;how much of this field is maize?&rdquo;, that&rsquo;s all you need. But a doctor wants to know how many cells there are, how large each one is, and whether one of them looks odd. For that, every pixel must also know <em>to which</em> cell it belongs.
        </p>
        <p>
          The first idea costs nothing: whatever hangs together is one thing. Start at a pixel, go to all neighbours that are also &ldquo;cell&rdquo;, and so on until you can&rsquo;t get any further.
        </p>

        <PredictPrompt
          accent={AQUA}
          prompt={<>If the cells lie apart, this counts every picture right. In how many pictures is the count still right if some cells touch?</>}
          options={["About 70%", "About 30%", "About 2%"]}
          nudge="Locked in. The lab shows six of these pictures."
        />
        <LabFrame
          accent={AQUA}
          tryThis={<>Go through the pictures with &ldquo;pieces that hang together&rdquo; and count for yourself. Then try the cut. And with the arrows, look closely at the border between two cells.</>}
          insight={<>All three start from the same network and nearly the same pixels. Only the grouping differs, and the count goes from {share(T[K[0]]["counted right"])} right to {share(T[K[1]]["counted right"])} and {share(T[K[2]]["counted right"])}. At the border between two cells, the arrows turn from one side to the other within a single pixel.</>}
        >
          <TouchingCellsLab />
        </LabFrame>

        <h2>A cut without a network</h2>
        <p>
          Two round things that touch look like an 8. The waist of the 8 is the border. A classic way finds it: work out for each pixel how far it is from the rim. In the middle of each cell that distance has a peak. Take the peaks as seeds, and give every pixel to the nearest one. It&rsquo;s known as the <strong>watershed</strong> method, because you can think of it as flooding a landscape from its lowest points.
        </p>
        <p>
          On our cells, it gets {share(T[K[1]]["counted right"])} of the counts right without having learned anything. It fails when two cells overlap so much that no waist is left, and when a long cell has two peaks. If your things are round and hardly overlap, start here.
        </p>

        <h2>Arrows to the middle</h2>
        <p>
          A network can do better if you ask the right question. Besides &ldquo;cell or not?&rdquo;, let each pixel answer: <em>where&rsquo;s the middle of the thing I belong to?</em> That&rsquo;s two more numbers for each pixel, one sideways, one up and down.
        </p>
        <p>In a single row, it looks like this. Two cells touch, pixels 3 to 5 and 6 to 8:</p>
        <Facts
          head={["Pixel", "3", "4", "5", "6", "7", "8"]}
          nums={[1, 2, 3, 4, 5, 6]}
          rows={[["its arrow", "+1", "0", "−1", "+1", "0", "−1"], ["where it lands", "4", "4", "4", "7", "7", "7"]]}
        />
        <p>
          Pixels 5 and 6 are neighbours and look alike, but they point in opposite directions. So follow all arrows, see where they gather, and every gathering place is a thing. The network needs only {big(D.weights)} weights for that, and {big(D["trained on"])} pictures.
        </p>

        <h2>The three great families</h2>
        <Facts
          head={["Way", "How it works", "Good for"]}
          rows={[
            ["box first, then a mask", <>find <Link key="b" href={R} style={link}>a box for each thing</Link>, then decide inside each box which pixels belong to it. Known as Mask R-CNN</>, "people, cars, animals: things of many shapes that a box surrounds well"],
            ["pixels first, then group", "arrows, or a code for each pixel that’s similar within one thing", "many small, similar things close together: cells, grains, leaves"],
            ["a list of questions", "a transformer with, say, 100 slots. Each slot looks for one thing and delivers its mask, or says “nothing”", "everything at once, with much data. No grouping afterwards"],
          ]}
        />
        <p>
          There are also large ready-made models that you give a point or a box, and they deliver the mask of the thing at that place, whatever it is. For labelling your own data, they save days of work.
        </p>

        <h2>How to score it</h2>
        <p>
          As with boxes: a thing counts as found if its mask and the true one overlap by more than half. Only that the <Link href={`${R}/iou`} style={link}>overlap</Link> is counted in pixels now, not in rectangles. And do count the things separately. A network can have 99% of its pixels right and still merge half of the cells, as you&rsquo;ve just seen.
        </p>
        <Callout color={AQUA} title={<>Three words you&rsquo;ll meet</>}>
          <strong>Semantic</strong> segmentation: a kind for every pixel. <strong>Instance</strong> segmentation: a mask for every single thing. <strong>Panoptic</strong>: both at once. The sky and the road get a kind, and each car gets a number.
        </Callout>

        <Quiz
          accent={AQUA}
          questions={[
            { q: "You want to know what share of a satellite picture is forest. What do you need?", options: ["A kind for every pixel", "A mask for every tree", "A box for every tree"], answer: 0, explain: "Count the forest pixels and divide. Which tree is which doesn’t matter for a share." },
            { q: "In a row, pixels 10 to 14 are one thing. What’s the arrow of pixel 11?", options: ["−1", "+1", "+3"], answer: 1, explain: "The middle is pixel 12. From 11, that’s one step to the right." },
            { q: "Your things are round and rarely overlap, and you have no labelled pictures. What’s the first thing you try?", options: ["Mask R-CNN from scratch", "Separate bright from dark, then cut at the waists", "Collect 10,000 labels"], answer: 1, explain: "It needs no training, and you’ll know within an hour how far it takes you. Where it fails, you’ll also see which labels are worth collecting." },
          ]}
        />
        <Backlinks label="Goes with" items={[{ label: "A label for every pixel", href: `${R}/every-pixel` }, { label: "One box per thing", href: `${R}/one-box-each` }]} />
      </div>

      <PrevNext prev={{ href: "/learn/seeing-more/mostly-background", label: "When almost everything is background" }} next={{ href: "/learn/seeing-more/patches-as-words", label: "Patches as words" }} />
    </article>
  );
}
