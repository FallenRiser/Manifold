import Link from "next/link";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { M, MathBlock } from "@/components/Math";
import { LabFrame } from "@/components/LabFrame";
import { PredictPrompt } from "@/components/PredictPrompt";
import { Quiz } from "@/components/Quiz";
import { Backlinks } from "@/components/Backlinks";
import Ho from "@/data/more/hole.json";
import { big, share } from "@/lib/say";
import { Facts } from "@/components/textDraw";
import { FillHoleLab } from "@/components/labs/FillHoleLab";

export const metadata = {
  title: "Fill the hole — Manifold",
  description:
    "Inpainting with an ordinary diffusion model: at each step, put the known part back in, just as noisy as the rest. Why the strokes don't meet at first, what going back and forth does, and an honest comparison with copying from the most similar picture.",
};

const VIOLET = "var(--c-dimred)";
const R = "/learn/diffusion";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const r = String.raw;
type Q = { "same digit": number; clear: number; variety: number };
const D = Ho as unknown as { cut: Record<string, Record<string, Q>>; "from nothing": { clear: number } };
const CUT = Object.keys(D.cut), WAY = ["empty", "the average digit", "from the most similar digit", "invented by the network", "the same, 5 times back and forth"];

export default function FillHolePage() {
  return (
    <article>
      <LessonHeader
        chips={["Diffusion & flows", "Practitioner"]}
        title={<>Fill the hole</>}
        intro={<>Half of the photo is gone. The network has never been trained for that. You don&rsquo;t have to train it again, you only have to hold on to the other half.</>}
      />

      <div className="lesson">
        <h2>Hold on to what you know</h2>
        <p>
          A diffusion model starts from noise and repairs it step by step. At every step, the whole picture is a little less noisy than before. Now suppose you know the upper half. Then you also know how that half looks at <em>any</em> level of noise. You just add the noise yourself, with <Link href={`${R}/any-step`} style={link}>the formula for any step</Link>.
        </p>
        <p>So do this at every step:</p>
        <ol>
          <li>Let the network repair the whole picture by one step.</li>
          <li>Throw away what it did in the known half. Put in the real half, with as much noise as this step should have.</li>
          <li>Go on.</li>
        </ol>
        <MathBlock>{r`x_{t-1} = \begin{cases} \text{the known part, noised to step } t-1 & \text{where we know it} \\ \text{one step of the network} & \text{in the hole} \end{cases}`}</MathBlock>
        <p>
          The network never notices. It gets a noisy picture, as always. But in every step it sees real strokes next to the hole and continues them. No new training, not a single weight changed.
        </p>

        <PredictPrompt
          accent={VIOLET}
          prompt={<>A rival with no network at all: find the training digit whose known half is most similar, and copy the rest from it. Who restores the right digit more often?</>}
          options={["The network, clearly", "Copying, clearly", "Both the same"]}
          nudge="Locked in. The lab has the shares over 597 digits."
        />
        <LabFrame
          accent={VIOLET}
          tryThis={<>Take away the lower half and compare the four ways. Roll the dice again with the invented ones. Then look at the hole in the middle: do the strokes meet?</>}
          insight={<>The network invents a new lower half each time, and going back and forth makes the strokes fit better. But copying wins on these pictures: {share(D.cut[CUT[0]][WAY[2]]["same digit"])} against {share(D.cut[CUT[0]][WAY[4]]["same digit"])}. With 1,200 centred digits of 8 by 8 pixels, there&rsquo;s nearly always one that fits.</>}
        >
          <FillHoleLab />
        </LabFrame>

        <h2>Why the strokes don&rsquo;t meet at first</h2>
        <p>
          In step 2, you glue two halves together that don&rsquo;t know of each other. The network made its half to fit the <em>old</em> upper half, and now there&rsquo;s a new one with fresh noise. It has one step to adjust, then the same thing happens again.
        </p>
        <p>
          The remedy is to give them more time. After each step, add the noise back on, one step&rsquo;s worth, and repair again. Five times back and forth, then on to the next step. It costs five times as much, and the two halves grow together.
        </p>
        <Facts
          head={["Still read as the same digit", ...CUT]}
          nums={[1, 2, 3]}
          rows={WAY.map((w) => [w === "empty" ? "left empty" : w, ...CUT.map((c) => share(D.cut[c][w]["same digit"]))])}
        />

        <h2>So is the network any good?</h2>
        <p>
          Be fair to both. &ldquo;The same digit&rdquo; is only one question. If the lower half of a 5 is missing, a 3 or a 9 may be a perfectly good answer. And my little network makes a clear digit from nothing in only {share(D["from nothing"].clear)} of cases, so it can&rsquo;t do wonders here.
        </p>
        <p>
          Copying works because everything here has been seen before. In a photo of your garden with a stranger in it, no training picture has <em>your</em> fence behind the stranger. There, copying fails, and a large network continues the fence. That&rsquo;s the case it&rsquo;s made for. But do try the simple rival first.
        </p>

        <h2>The same trick, other uses</h2>
        <ul>
          <li><strong>Beyond the edge.</strong> The hole can lie outside. Then the picture gets wider than it ever was.</li>
          <li><strong>Change a little.</strong> Add noise to a finished picture, but only half of the way, and repair it with another description. What&rsquo;s large stays, what&rsquo;s small becomes new. The more noise, the freer it is.</li>
          <li><strong>A better way, if you do it often.</strong> Train the network with holes from the start, and tell it where they are. That&rsquo;s how picture editors do it today.</li>
        </ul>
        <Callout color={VIOLET} title={<>A filled hole is an invention</>}>
          Nothing in it was ever photographed. For removing a bin from a holiday picture, nobody minds. In news, in court or in a scientific paper, it&rsquo;s a forgery. Many programs write a <Link href={`${R}/fakes-and-marks`} style={link}>mark</Link> into such pictures, and you should leave it in.
        </Callout>

        <Quiz
          accent={VIOLET}
          questions={[
            { q: "Why is noise added to the known part?", options: ["So that it fits the noise level the network expects at this step", "To hide the original", "To make the result more varied"], answer: 0, explain: "The network has learned to repair pictures with exactly this much noise. A clean half beside a noisy half is something it has never seen." },
            { q: "What does going back and forth do?", options: ["It makes the picture sharper", "It gives the invented part more chances to fit the known part", "It saves time"], answer: 1, explain: "Each time, the network repairs both halves together, so they influence each other. It costs several times as many steps." },
            { q: "On small digits, copying beat the network. When would you expect the opposite?", options: ["Never", "When the picture shows something that no stored picture has", "With fewer training pictures and the same digits"], answer: 1, explain: "Copying needs a similar example. Large, varied pictures hardly ever have one for exactly this place, and then somebody has to make up something that fits." },
          ]}
        />
        <Backlinks label="Goes with" items={[{ label: "Jumping to any step", href: `${R}/any-step` }, { label: "k-NN for filling gaps in tables", href: "/learn/k-nearest-neighbors/k-nn-for-imputation-and-anomaly-detection" }]} />
      </div>

      <PrevNext prev={{ href: "/learn/diffusion/from-words", label: "From words to pictures" }} next={{ href: "/learn/diffusion/straight-paths", label: "Straight paths (flow matching)" }} />
    </article>
  );
}
