import Link from "next/link";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { PredictPrompt } from "@/components/PredictPrompt";
import { Quiz } from "@/components/Quiz";
import { Backlinks } from "@/components/Backlinks";
import { Facts } from "@/components/textDraw";

export const metadata = {
  title: "The vision playbook — Manifold",
  description:
    "From question to method: the cheapest answer that suffices, what labels cost, a plan for the first week, how to split and score honestly, typical faults with their causes, and when not to use a network at all.",
};

const AQUA = "var(--c-clustering)";
const R = "/learn/seeing-more";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };

export default function VisionPlaybookPage() {
  return (
    <article>
      <LessonHeader
        chips={["Seeing more than a label", "Practitioner"]}
        title={<>The vision playbook</>}
        intro={<>Label, box, mask, sentence. Which of them do you really need, what does it cost to get it, and what do you try on the first day?</>}
      />

      <div className="lesson">
        <h2>Ask for the least that&rsquo;s enough</h2>
        <Facts
          head={["You need to know", "Take", "What one label costs"]}
          rows={[
            ["is there one in it?", "a classifier", "2 seconds: a click"],
            ["how many, and roughly where?", "a detector", "10 to 30 seconds per thing: a box"],
            ["how large, which shape?", "a mask", "1 to 5 minutes per thing: an outline"],
            ["find pictures by description", "pictures and words", "nothing"],
            ["describe, answer questions", "a model that sees and talks", "nothing at first, but checking costs time"],
          ]}
        />
        <p>From line to line, the labels get ten times as expensive. If you want to count screws, you don&rsquo;t need outlines. And sometimes <em>is there one?</em> for each of 64 tiles is as good as a box.</p>

        <PredictPrompt
          accent={AQUA}
          prompt={<>You&rsquo;re to count parked cars from a fixed camera above a car park. What do you try first?</>}
          options={["Train a detector on 5,000 labelled photos", "Cut out each parking space once and ask: free or taken?", "A model that sees and talks"]}
          nudge="Locked in. See “A fixed camera is a gift” below."
        />

        <h2>The first week</h2>
        <ol>
          <li><strong>Day 1: look.</strong> 200 pictures by eye. What varies: light, distance, dirt, background? Which pictures couldn&rsquo;t you judge yourself?</li>
          <li><strong>Day 1: try finished things.</strong> A finished detector, sentences with CLIP, a model that sees and talks. An hour each. Write down the numbers.</li>
          <li><strong>Day 2: a test set.</strong> 200 to 500 pictures, labelled carefully, by two people. From other days, other cameras or other places than what you train on.</li>
          <li><strong>Days 3 and 4: borrow.</strong> A trained network, a new end, 100 to 500 labels of your own.</li>
          <li><strong>Day 5: look at the mistakes.</strong> Sort 50 of them into heaps. The largest heap decides what comes next, and mostly it&rsquo;s data, not the network.</li>
        </ol>

        <h2>A fixed camera is a gift</h2>
        <p>
          If camera, light and distance never change, half of the problem is solved. Cut out where the thing has to be. Compare with a picture of the empty scene. Often a threshold is enough. A network that has to work <em>everywhere</em> is a hundred times as much work as one that has to work <em>here</em>.
        </p>

        <h2>Split honestly</h2>
        <ul>
          <li>Pictures from one video, one patient or one day belong <strong>on the same side</strong>. Otherwise the network recognises the background.</li>
          <li>Bent copies of a picture don&rsquo;t belong in the test.</li>
          <li>Look at <Link href="/learn/convolutional-networks/where-it-looks" style={link}>where it&rsquo;s looking</Link>. If it recognises ships by the water, the test won&rsquo;t tell you.</li>
        </ul>

        <h2>It goes wrong. Why?</h2>
        <Facts
          head={["What you see", "Look here first"]}
          rows={[
            ["each thing reported several times", <Link key="a" href={`${R}/one-box-each`} style={link}>limit for tidying up too high</Link>],
            ["things missing in crowds", "the same limit too low"],
            ["small things not found", "picture made too small, map too coarse"],
            ["mask says “nothing” everywhere", <Link key="b" href={`${R}/mostly-background`} style={link}>loss drowned by background</Link>],
            ["edges of the mask frayed", <Link key="c" href={`${R}/u-net`} style={link}>shortcuts missing, enlarged too much at the end</Link>],
            ["great in the test, bad outside", "same day, same camera on both sides"],
            ["names things that aren’t there", <Link key="d" href={`${R}/see-and-talk`} style={link}>never saw an example of “nothing”</Link>],
            ["learning without labels gives nothing", <Link key="e" href={`${R}/why-no-collapse`} style={link}>collapsed: look at the spread</Link>],
          ]}
        />

        <h2>When not to</h2>
        <p>
          When a barcode, a scale or a light barrier does the job. When a mistake can hurt somebody and nobody checks. And when it&rsquo;s about recognising people who don&rsquo;t know about it: that something is technically easy doesn&rsquo;t make it right, and in many places it isn&rsquo;t legal either.
        </p>

        <Quiz
          accent={AQUA}
          quick
          questions={[
            {
              q: <>You have 40,000 pictures without labels, 300 with labels, and a week. What&rsquo;s a sensible first step?</>,
              options: ["Have all 40,000 labelled", "Take a network trained on lots of other pictures, put a simple classifier on top with the 300 labels, and see how far that gets", "Train a transformer from nothing on the 300"],
              answer: 1,
              explain: <>That takes an afternoon and gives you a number to beat. After that, you&rsquo;ll know whether learning from your own unlabelled pictures is worth it.</>,
            },
            {
              q: <>Your detector has a mAP of 0.62 at an IoU of 0.5 and 0.21 at 0.75. What does that tell you?</>,
              options: ["It mostly finds the things, but its boxes don’t sit well", "It names the things wrongly", "It reports too many duplicates"],
              answer: 0,
              explain: <>Wrong names or duplicates would hurt at both thresholds. Only the strict one suffers from badly placed boxes. So look at the box part: maps that are too coarse, or labels drawn sloppily.</>,
            },
          ]}
        />

        <Backlinks items={[{ label: "The convolution playbook", href: "/learn/convolutional-networks/playbook" }, { label: "Data workflow", href: "/learn/data-workflow" }]} />
      </div>

      <PrevNext prev={{ href: "/learn/seeing-more/see-and-talk", label: "Models that see and talk" }} next={{ href: "/learn/networks-on-graphs", label: "Networks on graphs", lead: "Next track:" }} />
    </article>
  );
}
