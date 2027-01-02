import Link from "next/link";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { PredictPrompt } from "@/components/PredictPrompt";
import { Quiz } from "@/components/Quiz";
import { Backlinks } from "@/components/Backlinks";
import facts from "@/data/seeFacts.json";
import { big, share } from "@/lib/say";
import { Facts } from "@/components/textDraw";
import { HideMostLab } from "@/components/labs/HideMostLab";

export const metadata = {
  title: "Hide most of it — Manifold",
  description:
    "Masked autoencoders: hide tiles, let a transformer see only the rest and fill in the gaps. How much should be hidden, measured from 25% to 87.5%, why pictures need far more hiding than text, and what is kept afterwards.",
};

const AQUA = "var(--c-clustering)";
const R = "/learn/seeing-more";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
type H_ = { "error on hidden tiles"?: number; "50": number; "200": number };
const Q = facts.hide as unknown as Record<string, H_>;
const ROWS = [["0.25", "25%"], ["0.5", "50%"], ["0.75", "75%"], ["0.875", "87.5%"]] as const;

export default function HideMostOfItPage() {
  return (
    <article>
      <LessonHeader
        chips={["Seeing more than a label", "Core idea"]}
        title={<>Hide most of it</>}
        intro={<>Cover three quarters of a picture and let the network paint the rest. To do that, it has to know what the world looks like.</>}
      />

      <div className="lesson">
        <h2>A gap text for pictures</h2>
        <p>
          In <Link href="/learn/large-language-models/fill-or-carry-on" style={link}>language</Link>, a network learns by filling gaps: &ldquo;The cat sits on the ___.&rdquo; With tiles, the same thing works. Hide some, show the rest, and let the network guess the <strong>pixels</strong> of the hidden ones. The loss is a squared error, counted only at the hidden tiles. No labels, no pairs, no collapse.
        </p>

        <PredictPrompt
          accent={AQUA}
          prompt={<>In text, about 15% of the words get hidden. How much should you hide in pictures?</>}
          options={["15% as well", "About half", "Much more, up to three quarters"]}
          nudge="Locked in. Think of how much a tile gives away about its neighbour."
        />

        <LabFrame
          accent={AQUA}
          tryThis={<>Begin with 25% hidden. Could you fill in the gaps yourself, just by continuing the strokes? Then go up to 87.5%. Which digits does the network still get, and where does it paint a different digit from the true one?</>}
          insight={<>With 25% hidden, it sees 12 of the 16 tiles, and the gaps are mostly strokes that go on. With 87.5%, it sees 2 tiles and has to paint 14. Its error at the hidden tiles is then {(Q["0.875"]["error on hidden tiles"]! / Q["0.25"]["error on hidden tiles"]!).toFixed(0)} times as large, and its paintings get soft wherever several digits would fit. That&rsquo;s the squared error choosing the mean again. A small error isn&rsquo;t the goal, though. The table below shows what it&rsquo;s good for.</>}
        >
          <HideMostLab />
        </LabFrame>

        <h2>Why so much?</h2>
        <p>
          A word that&rsquo;s missing is a real gap. A tile that&rsquo;s missing often isn&rsquo;t. Its neighbours give it away: the stroke simply goes on. If you hide only a little, the network gets by with <em>continuing strokes</em> and never has to understand anything. Only when most is gone does it have to ask itself: what is this at all?
        </p>
        <Facts
          head={["Hidden", "Error at the hidden tiles", "Right with 50 labels", "Right with 200 labels"]}
          nums={[1, 2, 3]}
          rows={[...ROWS.map(([k, n]) => [n, Q[k]["error on hidden tiles"]!.toFixed(4), share(Q[k]["50"]), share(Q[k]["200"])]), ["for comparison: raw pixels", "", share(Q["raw pixels"]["50"]), share(Q["raw pixels"]["200"])]]}
        />
        <p>
          The error at the hidden tiles grows with every step, of course. But what counts is how useful the learned features are for recognising digits with few labels. With 50 labels, hiding 75% gives {share(Q["0.75"]["50"], 1)}, against {share(Q["0.25"]["50"], 1)} for 25% and {share(Q["raw pixels"]["50"], 1)} for raw pixels. Hiding only a quarter is hardly better than no network at all. With 200 labels, the gaps shrink to a point or two, and half is best ({share(Q["0.5"]["200"], 1)}). Hiding 87.5% is too much: {share(Q["0.875"]["50"], 1)} with 50 labels. So the best share lies between a half and three quarters, much more than in text, and that&rsquo;s what large picture models use.
        </p>

        <h2>Two halves of different size</h2>
        <p>
          There&rsquo;s a clever saving in it. The large part of the network, the <em>encoder</em>, sees <strong>only the visible tiles</strong>. If 75% are hidden, it has a quarter of the words and a sixteenth of the pairs. Then come a few placeholders for the gaps and a small <em>decoder</em> that paints. After training, you throw the decoder away. What you wanted was the encoder.
        </p>

        <h2>Twins or gaps?</h2>
        <Facts
          head={["", "The same picture twice", "Hide most of it"]}
          rows={[
            ["needs", "well-chosen bending, large heaps", "only pictures"],
            ["learns", "what a picture shows as a whole", "what lies where, in detail"],
            ["use directly with a simple classifier", "strong", "weaker"],
            ["use as a starting point and go on training", "strong", "strong, above all for boxes and masks"],
          ]}
        />
        <p>Large models today mix both.</p>

        <Quiz
          accent={AQUA}
          quick
          questions={[{
            q: <>The network fills in the gaps with a blur instead of sharp strokes. Is its training a failure?</>,
            options: ["Yes, it should paint sharply", "Not necessarily: with a squared error, it paints the mean of everything that’s possible. What matters is what the encoder has learned", "Yes, too few layers"],
            answer: 1,
            explain: <>The <Link href="/learn/autoencoders/why-blurry" style={link}>blur</Link> shows where it&rsquo;s unsure, and that&rsquo;s honest. If you want to <em>paint</em> pictures, take <Link href="/learn/diffusion" style={link}>diffusion</Link>.</>,
          }]}
        />

        <Backlinks items={[{ label: "Repairing noise", href: "/learn/autoencoders/repairing-noise" }, { label: "Patches as words", href: `${R}/patches-as-words` }]} />
      </div>

      <PrevNext prev={{ href: "/learn/seeing-more/why-no-collapse", label: "Why it doesn't collapse" }} next={{ href: "/learn/seeing-more/pictures-and-words", label: "Pictures and words together (CLIP)" }} />
    </article>
  );
}
