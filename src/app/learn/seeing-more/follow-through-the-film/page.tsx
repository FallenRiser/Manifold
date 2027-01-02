import Link from "next/link";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { M, MathBlock } from "@/components/Math";
import { LabFrame } from "@/components/LabFrame";
import { PredictPrompt } from "@/components/PredictPrompt";
import { Quiz } from "@/components/Quiz";
import { Backlinks } from "@/components/Backlinks";
import Fb from "@/data/more/film_boxes.json";
import { Facts } from "@/components/textDraw";
import { FilmTagsLab } from "@/components/labs/FilmTagsLab";

export const metadata = {
  title: "Follow it through the film — Manifold",
  description:
    "Tracking: giving each thing a name that lasts. Linking boxes by overlap, waiting for things that vanish for a moment, and guessing where each one will be next. One film of four things, with ten names, five, and then four.",
};

const AQUA = "var(--c-clustering)";
const R = "/learn/seeing-more";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const r = String.raw;
type Way = { names: number; changes: number };
const D = Fb as unknown as { film: number[][][]; ways: Record<string, Way>; seen: number };
const W = Object.keys(D.ways);

export default function FollowFilmPage() {
  return (
    <article>
      <LessonHeader
        chips={["Seeing more than a label", "Practitioner"]}
        title={<>Follow it through the film</>}
        intro={<>The detector looks at every picture of a film afresh. It sees a car, and a car, and a car. How do you know that it&rsquo;s the same one?</>}
      />

      <div className="lesson">
        <h2>Boxes have no memory</h2>
        <p>
          Run a detector over sixty pictures of a film, and you get sixty lists of boxes. Which box in picture 8 belongs to which box in picture 7? Without that, you can&rsquo;t count how many cars passed, how fast they were, or whether somebody is walking in circles.
        </p>
        <p>
          The simple idea: things don&rsquo;t jump. If a box in this picture overlaps a box in the last one a lot, it&rsquo;s the same thing. You know how to measure that, with <Link href={`${R}/iou`} style={link}>IoU</Link>. And you know how to form the pairs, by <Link href={`${R}/who-gets-which`} style={link}>matching</Link>.
        </p>

        <PredictPrompt
          accent={AQUA}
          prompt={<>Four things move across the picture. The detector misses each of them in about 6 pictures out of 100, and it can&rsquo;t see one that&rsquo;s behind another. You link by overlap with the last picture. How many names have you given out in the end?</>}
          options={["4", "About 10", "About 50"]}
          nudge="Locked in. Press Play in the lab."
        />
        <LabFrame
          accent={AQUA}
          tryThis={<>Play the film with the first way and watch the numbers on the boxes. When do they change? Then do the same with the second and third way, and look closely where two of them meet.</>}
          insight={<>Linking by overlap alone gives out {D.ways[W[0]].names} names for four things. Waiting for a few pictures brings it down to {D.ways[W[1]].names}, and two still swap names when they cross. Guessing where each one is heading makes it {D.ways[W[2]].names}, without a single mix-up.</>}
        >
          <FilmTagsLab />
        </LabFrame>

        <h2>Three ideas, one after the other</h2>
        <Facts
          head={["Way", "Names for four things", "A thing got another name"]}
          nums={[1, 2]}
          rows={W.map((k) => [k, D.ways[k].names, `${D.ways[k].changes} times`])}
        />
        <ol>
          <li><strong>Overlap.</strong> Link a box to the one it overlaps most in the last picture. If nothing overlaps, it&rsquo;s something new.</li>
          <li><strong>Wait.</strong> If a thing isn&rsquo;t seen, don&rsquo;t forget it at once. Keep its name for a dozen pictures. Detectors miss things all the time.</li>
          <li><strong>Guess ahead.</strong> While it&rsquo;s out of sight, it goes on moving. So compare with where it <em>should</em> be by now, not with where it was.</li>
        </ol>
        <p>The guess for the third step is as simple as can be. Take the last place and the speed so far:</p>
        <MathBlock>{r`\text{expected place} = \text{last place} + \text{speed} \cdot \text{pictures since then}`}</MathBlock>
        <p>
          And update the speed carefully, because boxes tremble: keep 80% of the old speed and add 20% of the new one. That&rsquo;s the same running average as in <Link href="/learn/optimisation/momentum" style={link}>momentum</Link>. The usual tool is a <strong>Kalman filter</strong>. It does the same and also keeps track of how unsure it is, so it knows how far to trust its guess against the new box.
        </p>

        <h2>Where it still goes wrong</h2>
        <ul>
          <li><strong>Sudden turns.</strong> A ball that bounces isn&rsquo;t where a straight line says.</li>
          <li><strong>Long absences.</strong> After ten seconds behind a house, the guess is worth nothing. Then only <em>looks</em> help: compare the picture inside the box with the ones from before, with <Link href={`${R}/the-same-picture-twice`} style={link}>codes that put the same thing close together</Link>.</li>
          <li><strong>A poor detector.</strong> No linking repairs that. Most trackers get better when you improve the detector, not the linking.</li>
        </ul>
        <Callout color={AQUA} title={<>How trackers are scored</>}>
          Two different mistakes count: boxes that are missing or wrong, and names that change. A tracker may find every box and still be useless for counting, because each person gets counted four times. So always look at both numbers.
        </Callout>

        <Quiz
          accent={AQUA}
          questions={[
            { q: "A thing was at x = 100 and moves 6 to the right per picture. It’s been out of sight for 5 pictures. Where do you look for it?", options: ["At 100", "At 106", "At 130"], answer: 2, explain: "100 + 6 · 5 = 130. At 100, there may be something else by now, and its name would be given to the wrong thing." },
            { q: "Two people cross. Afterwards their names are swapped. What helps most?", options: ["A larger limit for the overlap", "Guessing each one’s next place from its movement", "Forgetting names sooner"], answer: 1, explain: "At the crossing, their boxes lie on top of each other, so overlap can’t tell them apart. Their directions can." },
            { q: "You want to count the visitors of a museum. Which mistake is worst?", options: ["A box that’s a little too large", "Names that change", "A slow computer"], answer: 1, explain: "Each new name counts as a new visitor. A slightly wrong box doesn’t change the count at all." },
          ]}
        />
        <Backlinks label="Goes with" items={[{ label: "Moving pictures", href: "/learn/convolutional-networks/moving-pictures" }, { label: "How well do two boxes agree?", href: `${R}/iou` }]} />
      </div>

      <PrevNext prev={{ href: "/learn/seeing-more/who-gets-which", label: "Who gets which box?" }} next={{ href: "/learn/seeing-more/boxes-by-hand", label: "Boxes by hand" }} />
    </article>
  );
}
