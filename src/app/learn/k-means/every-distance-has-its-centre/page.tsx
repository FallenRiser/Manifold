import Link from "next/link";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { PredictPrompt } from "@/components/PredictPrompt";
import { Quiz } from "@/components/Quiz";
import { Backlinks } from "@/components/Backlinks";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import facts from "@/data/secondFacts.json";
import { big, share } from "@/lib/say";
import { Facts } from "@/components/textDraw";
import { OwnCentreLab } from "@/components/labs/OwnCentreLab";

export const metadata = {
  title: "Every distance has its own centre — Manifold",
  description:
    "The average is the best centre only for squared straight-line distance. City blocks want the median, angles want a direction, and mixing the wrong pair makes k-means go uphill in more than half of all runs.",
};

const AQUA = "var(--c-clustering)";
const R = "/learn/k-means";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const mixed = facts.centre as unknown as { average: number; median: number };
const codeCentres = `import numpy as np

x = np.array([1, 2, 3, 10])
for name, centre in [("average", x.mean()), ("median", np.median(x))]:
    squared = ((x - centre) ** 2).sum()
    plain = np.abs(x - centre).sum()
    print(f"{name:8} {centre}   squared {squared}   plain {plain}")`;
const outCentres = `average  4.0   squared 50.0   plain 12.0
median   2.5   squared 59.0   plain 10.0`;

export default function OwnCentrePage() {
  return (
    <article>
      <LessonHeader
        chips={["Clustering", "Core idea"]}
        title={<>Every distance has its own centre</>}
        intro={<>k-means puts the centre of a group at the average of its points. Why the average? Because of how it measures distance. Measure in another way, and the right centre is somewhere else.</>}
      />

      <div className="lesson">
        <h2>Four numbers, two centres</h2>
        <p>Take the points 1, 2, 3 and 10 on a line. Which place is &ldquo;in the middle&rdquo;?</p>
        <ul>
          <li><strong>The average</strong> is 16 / 4 = 4.</li>
          <li><strong>The median</strong> lies between 2 and 3, so 2.5.</li>
        </ul>
        <p>Let&rsquo;s add up the distances from all four points to each of the two:</p>
        <Facts
          head={["Centre", "Distances", "Added up", "Squared and added up"]}
          nums={[2, 3]}
          rows={[
            ["4, the average", "3, 2, 1, 6", "12", "9 + 4 + 1 + 36 = 50"],
            ["2.5, the median", "1.5, 0.5, 0.5, 7.5", "10", "2.25 + 0.25 + 0.25 + 56.25 = 59"],
          ]}
        />
        <p>
          Added up plainly, the median wins. Squared first, the average wins. So neither is &ldquo;the&rdquo; middle. Each one is the best answer to its own way of counting.
        </p>
        <CodeBlock fromScratch={codeCentres} />
        <CodeOutput>{outCentres}</CodeOutput>

        <h2>The same in the plane</h2>
        <PredictPrompt
          accent={AQUA}
          prompt={<>Eight points lie close together, a ninth is far away. Which centre is pulled towards the far one the most?</>}
          options={["The one for squared straight lines", "The one for city blocks", "Both the same"]}
          nudge="Locked in. The ring in the lab marks the average. Look for the darkest place with each way of counting."
        />
        <LabFrame
          accent={AQUA}
          tryThis={<>Drag your centre to the darkest place for &ldquo;straight line, squared&rdquo;. Then switch to &ldquo;city blocks&rdquo; and do it again. How far apart are the two?</>}
          insight={<>For squared lines, the best centre is the average, in the ring. For city blocks it&rsquo;s 3 across and 3 up, the median in each direction, right among the eight. One far point drags the average out of the crowd and can&rsquo;t move the median at all.</>}
        >
          <OwnCentreLab />
        </LabFrame>

        <h2>Why the pair must match</h2>
        <p>
          k-means repeats two steps. Each point goes to its nearest centre, then each centre moves to the best place for its points. Both steps make the total distance smaller. That&rsquo;s why it <Link href="/learn/k-means/why-it-converges" style={link}>always comes to rest</Link>.
        </p>
        <p>
          Now measure in city blocks and still move the centres to the average. The first step makes the city-block total smaller. The second one makes a <em>different</em> total smaller, and may push yours up. Does that really happen? I tried it 400 times on small random tables:
        </p>
        <Facts
          head={["Distances in city blocks, and centres at the", "Runs in which the total went up at least once"]}
          nums={[1]}
          rows={[["average", share(mixed.average)], ["median", share(mixed.median)]]}
        />
        <p>More than half of the runs climbed at some point. With the median, not a single one did.</p>

        <h2>Which distance, which centre, which method</h2>
        <Facts
          head={["You measure", "The centre is", "The method is called"]}
          rows={[
            ["straight lines, squared", "the average", "k-means"],
            ["city blocks", "the median in each column", <Link key="a" href="/learn/k-means/k-medians-and-k-modes" style={link}>k-medians</Link>],
            ["how many entries differ", "the most frequent value in each column", <Link key="b" href="/learn/k-means/k-medians-and-k-modes" style={link}>k-modes</Link>],
            ["the angle between two arrows", "the average direction, made length 1 again", <Link key="c" href="/learn/k-means/kernel-and-spherical" style={link}>spherical k-means</Link>],
            ["anything else, even a table of travel times", "the row that’s closest to all others", <Link key="d" href="/learn/k-means/k-medoids" style={link}>k-medoids</Link>],
          ]}
        />
        <p>
          What the distances themselves mean, and which one suits which data, is taught with the method that lives from them: <Link href="/learn/k-nearest-neighbors/distance-metrics-for-k-nn" style={link}>distance metrics for k-NN</Link>. For clustering, remember the second half of the choice. <strong>Whoever picks a distance picks a centre.</strong>
        </p>
        <Callout color={AQUA} title={<>Text is the common trap</>}>
          For texts and word vectors you want the angle, not the length. You don&rsquo;t need a new program for that. Divide each row by its length first, so that every arrow has length 1. Then ordinary k-means does nearly the same thing.
        </Callout>

        <Quiz
          accent={AQUA}
          questions={[
            { q: "The points are 0, 0, 0 and 8. Which centre makes the plain distances, added up, smallest?", options: ["2", "0", "4"], answer: 1, explain: "The median is 0, and the total is 8. At the average, 2, it is 2 + 2 + 2 + 6 = 12. With squares it’s the other way round: 48 at the average, 64 at 0." },
            { q: "You only have a table of travel times between 200 shops, no coordinates. Which method can group them?", options: ["k-means", "k-medoids", "k-medians"], answer: 1, explain: "Without coordinates there’s no average and no median to compute. k-medoids takes one of the shops itself as the centre, and for that the table is enough." },
            { q: "Somebody changes the distance in k-means to city blocks and leaves the rest as it is. What’s the problem?", options: ["None, it’s just another distance", "The average is no longer the best centre, so the total can go up and the run may never settle", "It becomes too slow"], answer: 1, explain: "Both steps must lower the same total. With city blocks, the second step has to move to the median. That’s k-medians." },
          ]}
        />
        <Backlinks label="Goes on in" items={[{ label: "The objective: inertia", href: "/learn/k-means/the-objective-inertia" }, { label: "Bregman divergences: every distance whose centre is the average", href: "/learn/k-means/bregman-divergences" }, { label: "The guess each error wants", href: "/learn/evaluation/the-guess-each-error-wants" }]} />
      </div>

      <PrevNext prev={{ href: "/learn/k-means/similarity-and-distance", label: "Similarity & distance" }} next={{ href: "/learn/k-means/useless-columns", label: "When useless columns drown the groups" }} />
    </article>
  );
}
