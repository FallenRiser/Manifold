import Link from "next/link";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { PredictPrompt } from "@/components/PredictPrompt";
import { Quiz } from "@/components/Quiz";
import { Backlinks } from "@/components/Backlinks";
import facts from "@/data/seeFacts.json";
import { big, share } from "@/lib/say";
import { Facts } from "@/components/textDraw";
import { OneBoxEachLab } from "@/components/labs/OneBoxEachLab";

export const metadata = {
  title: "A box around it — Manifold",
  description:
    "From naming a picture to finding things in it: what object detection asks for, why the number of answers isn't fixed, why cutting out every window is hopeless, and the small tray of digits that this track works with.",
};

const AQUA = "var(--c-clustering)";
const R = "/learn/seeing-more";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const Q = facts.boxes as unknown as { limits: number[]; "spread out": number[]; crowded: number[]; "by strictness": Record<string, number>; "boxes per thing before": number; weights: number; "by threshold": number[][] };

export default function SeeingPage() {
  return (
    <article>
      <LessonHeader
        chips={["Seeing more than a label", "Beginner"]}
        title={<>A box around it</>}
        intro={<>&ldquo;There&rsquo;s a pedestrian in this picture.&rdquo; Thanks, but <em>where</em>? For a car that has to brake, the label alone isn&rsquo;t worth much.</>}
      />

      <div className="lesson">
        <h2>Four questions about one picture</h2>
        <p>
          So far, a network looked at a picture and said one word: &ldquo;seven&rdquo;. That&rsquo;s enough if there&rsquo;s exactly one thing in it. Real pictures are fuller, and we want to know more:
        </p>
        <Facts
          head={["Question", "Answer", "Name"]}
          rows={[
            ["What is it?", "one word for the whole picture", "classification"],
            ["What is where?", "a list of boxes, each with a word", <Link key="a" href={`${R}/look-once`} style={link}>detection</Link>],
            ["Which pixels belong to it?", "a word for each pixel", <Link key="b" href={`${R}/every-pixel`} style={link}>segmentation</Link>],
            ["What does this sentence have to do with it?", "a number: how well do they fit?", <Link key="c" href={`${R}/pictures-and-words`} style={link}>pictures and words</Link>],
          ]}
        />

        <h2>A tray with digits</h2>
        <p>
          In this track, the pictures are trays: 32 by 32 pixels with one to four little digits on them, in five sizes, anywhere. Small enough for an ordinary processor, and with everything that makes detection hard: you don&rsquo;t know <strong>how many</strong> things there are, how large they are, or where. And since I laid the digits down myself, I know each true box to the pixel. With photos, people would have had to draw thousands of boxes by hand.
        </p>

        <h2>The obvious idea, and why it fails</h2>
        <p>
          You have a network that recognises single digits. So cut out every possible window and ask it each time. How many windows are there? In a tray of 32 by 32 pixels, there are 528 choices for the left and right edge and just as many for the top and bottom one. That makes
        </p>
        <p style={{ textAlign: "center", fontSize: "1.15rem" }}>528 &middot; 528 = 278,784 windows</p>
        <p>
          for a picture that&rsquo;s smaller than an icon. In a photo, it&rsquo;s billions. And most of them show nothing. So the network would have to be right about &ldquo;nothing here&rdquo; millions of times in a row.
        </p>

        <PredictPrompt
          accent={AQUA}
          prompt={<>A better idea: the network looks at the whole tray once, and each region reports by itself if it sees something. What goes wrong at first?</>}
          options={["Nothing gets reported", "The same digit gets reported several times", "Only the largest digit gets reported"]}
          nudge="Locked in. The lab shows the unfiltered answers of a trained network."
        />

        <LabFrame
          accent={AQUA}
          tryThis={<>The first slider picks a tray. Look at how many boxes there are for each digit. Then turn down &ldquo;a box goes if &hellip;&rdquo; until each digit has only one. Does the same setting work for the crowded trays?</>}
          insight={<>On the first tray, the network gives 12 boxes for 4 digits, about three for each. With a limit of 50%, exactly one is left for every digit. On the crowded trays, it isn&rsquo;t that easy: with the same limit, 25 of 40 digits are found on the ten trays of the lab, and there&rsquo;s no setting that finds them all and leaves no duplicates.</>}
        >
          <OneBoxEachLab />
        </LabFrame>

        <h2>The three parts of a detector</h2>
        <ol>
          <li><strong>Propose.</strong> A network says where something could be, how large it is, and how sure it is. <Link href={`${R}/look-once`} style={link}>Look once</Link> or <Link href={`${R}/look-twice`} style={link}>look twice</Link>.</li>
          <li><strong>Tidy up.</strong> Of several boxes around the same thing, only the best one stays. <Link href={`${R}/one-box-each`} style={link}>One box per thing</Link>.</li>
          <li><strong>Judge.</strong> When does a box count as right? <Link href={`${R}/iou`} style={link}>How well do two boxes agree</Link>, and <Link href={`${R}/scoring`} style={link}>how do you score</Link> a whole list?</li>
        </ol>

        <Quiz
          accent={AQUA}
          quick
          questions={[{
            q: <>Why can&rsquo;t a detector simply have &ldquo;four outputs per box, times the number of things&rdquo; as its last layer?</>,
            options: ["That would be too many weights", "The number of things differs from picture to picture, and the output of a layer has a fixed size", "Boxes aren’t numbers"],
            answer: 1,
            explain: <>So you let a fixed grid of places answer and allow each one to say &ldquo;nothing here&rdquo;. From a fixed number of answers, a list of any length is made.</>,
          }]}
        />

        <Backlinks items={[{ label: "A small window that slides", href: "/learn/convolutional-networks/the-window" }, { label: "Where things are", href: "/learn/convolutional-networks/where-things-are" }]} />
      </div>

      <PrevNext prev={{ href: "/learn/diffusion", label: "Diffusion and flows" }} next={{ href: "/learn/seeing-more/iou", label: "How well do two boxes agree?" }} />
    </article>
  );
}
