import Link from "next/link";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { M, MathBlock } from "@/components/Math";
import { LabFrame } from "@/components/LabFrame";
import { PredictPrompt } from "@/components/PredictPrompt";
import { Quiz } from "@/components/Quiz";
import { Backlinks } from "@/components/Backlinks";
import Mi from "@/data/more/mixed.json";
import { big, share } from "@/lib/say";
import { Facts } from "@/components/textDraw";
import { DecisionPoint } from "@/components/DecisionPoint";
import { BlendTwoLab } from "@/components/labs/BlendTwoLab";

export const metadata = {
  title: "Two pictures in one — Manifold",
  description:
    "Mixup and cutout, measured on small digits: blending two pictures and their labels helps at every size, covering a piece and moving it do harm here. Why blending works, what it does to certainty, and how to find out whether a trick fits your pictures.",
};

const AQUA = "var(--c-clustering)";
const R = "/learn/convolutional-networks";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const r = String.raw;
type R = { right: number; from: number; to: number; sure: number };
const D = Mi as unknown as { sizes: number[]; tested: number; ways: Record<string, R[]> };
const W = Object.keys(D.ways), plain = D.ways["as they are"], mix = D.ways["two blended"], move = D.ways["moved by a pixel"], cover = D.ways["a piece covered"];

export default function TwoInOnePage() {
  return (
    <article>
      <LessonHeader
        chips={["Convolutional networks", "Practitioner"]}
        title={<>Two pictures in one</>}
        intro={<>Lay a 3 over a 7, half see-through. That&rsquo;s no digit any more, it&rsquo;s nonsense. Train a network with such nonsense, and it reads real digits better.</>}
      />

      <div className="lesson">
        <h2>Beyond bending</h2>
        <p>
          The last page <Link href={`${R}/bending`} style={link}>bent the training pictures</Link>: turned them, moved them, made them lighter. Every result was still a proper picture with a proper label. Two popular tricks go further, and the results look like mistakes.
        </p>
        <ul>
          <li><strong>Cover a piece.</strong> Paint a random square black. The network can&rsquo;t rely on a single spot any more. It&rsquo;s called <em>cutout</em>.</li>
          <li><strong>Blend two.</strong> Mix two pictures, and mix their labels in the same way. That&rsquo;s <em>mixup</em>.</li>
        </ul>
        <MathBlock>{r`x = \lambda x_1 + (1 - \lambda)\,x_2, \qquad y = \lambda y_1 + (1 - \lambda)\,y_2`}</MathBlock>
        <p>
          70% of a 3 and 30% of a 7 is supposed to give the answer &ldquo;70% three, 30% seven&rdquo;. The share <M>{r`\lambda`}</M> is drawn anew for each pair, mostly close to 0 or 1.
        </p>

        <PredictPrompt
          accent={AQUA}
          prompt={<>Small digits, 8 by 8 pixels, always centred. Which trick helps most if you have few pictures?</>}
          options={["Moving them by a pixel", "Covering a piece", "Blending two"]}
          nudge="Locked in. The lower half of the lab has the results."
        />
        <LabFrame
          accent={AQUA}
          tryThis={<>First blend a few pairs and look at the right answer below. Then go through the five ways of training, with 50 pictures and with 1,000. Look at both tiles.</>}
          insight={<>Only blending helps, with 50 pictures by {((mix[0].right - plain[0].right) * 100).toFixed(0)} points. Moving and covering do harm here. And look at the certainty: without tricks the network is far too sure with 50 pictures. With blending, it gets too modest with 1,000.</>}
        >
          <BlendTwoLab />
        </LabFrame>

        <h2>All results</h2>
        <p>Read right among {big(D.tested)} new digits, the average over five starts:</p>
        <Facts
          head={["Trained with", ...D.sizes.map((s) => `${big(s)} pictures`)]}
          nums={[1, 2, 3]}
          rows={W.map((k) => [k, ...D.ways[k].map((r) => k === "two blended" ? <strong key={r.right}>{share(r.right, 1)}</strong> : share(r.right, 1))])}
        />

        <h2>Why does nonsense help?</h2>
        <p>
          A network that has only seen pure pictures may do anything it likes in between them. It jumps from &ldquo;certainly 3&rdquo; to &ldquo;certainly 7&rdquo; somewhere, at a place that the data never tested. With blending, it&rsquo;s told: on the way from a 3 to a 7, change your mind <em>gradually</em>. That&rsquo;s a simple rule, and simple rules carry over to new pictures better than wild ones.
        </p>
        <p>
          It also becomes hard to learn pictures by heart. The same two pictures never come back in the same mixture.
        </p>

        <h2>And why did the others do harm?</h2>
        <p>
          Because of <em>these</em> pictures. Our digits are always centred and fill the whole square. If you move one by a pixel, you cut off a row, and you train for shifts that never occur in the test. A covered piece of 3 by 3 pixels is a seventh of the whole picture, sometimes the very stroke that makes a 7 a 7. On photographs of 224 by 224 pixels, where a cat may sit anywhere, both tricks usually help.
        </p>
        <Callout color={AQUA} title={<>The question to ask</>}>
          <em>Could this happen in the test?</em> If so, bending in this way teaches something useful. If not, it costs room in the network for nothing. Blending is the exception: it never happens in the test, and it still helps, because it acts on the space between the pictures.
        </Callout>

        <DecisionPoint
          question={<>You classify X-ray pictures, 800 of them. Which trick would you try first?</>}
          options={[
            { label: "Small turns and shifts, then blending, each tested on its own", verdict: "best", response: <>Yes. Patients never lie exactly straight, so small turns do happen. And test each trick separately: here, moving and blending together were worse than blending alone.</> },
            { label: "Mirroring left and right", verdict: "miss", response: <>In a chest picture the heart is on the left. A mirrored one shows something that hardly ever occurs, and may confuse exactly what matters.</> },
            { label: "All tricks at once, as strong as possible", verdict: "miss", response: <>With &ldquo;moved and blended&rdquo;, our network got worse than with nothing. More isn&rsquo;t better.</> },
          ]}
        />

        <Quiz
          accent={AQUA}
          questions={[
            { q: "You blend 60% of a cat picture with 40% of a dog picture. What’s the label?", options: ["Cat, it’s the larger part", "0.6 cat and 0.4 dog", "A new class, “cat-dog”"], answer: 1, explain: "Labels are blended with the same shares. Calling it a cat would teach the network to be completely sure about a picture that’s 40% dog." },
            { q: "After training with blending, the network says 80% where it’s right in 97% of cases. What does that mean?", options: ["It’s broken", "Its percentages are too modest. Repair them if somebody uses them", "It should be trained longer"], answer: 1, explain: "It has rarely been rewarded for full certainty. The order is fine, the numbers aren’t. A small correction on held-out data puts them right, as with any badly calibrated model." },
            { q: "Moving the digits by a pixel made our network worse. What follows?", options: ["Never move pictures", "It depends on whether shifts occur in the real pictures. Here, they don’t", "The network was too small"], answer: 1, explain: "All digits in training and test are centred. In a task where objects can be anywhere, the same trick is one of the best there is." },
          ]}
        />
        <Backlinks label="Goes with" items={[{ label: "Data augmentation (networks)", href: "/learn/nn-regularisation/data-augmentation" }, { label: "Label smoothing and mixup", href: "/learn/nn-regularisation/label-smoothing" }]} />
      </div>

      <PrevNext prev={{ href: "/learn/convolutional-networks/bending", label: "Bending the training pictures" }} next={{ href: "/learn/convolutional-networks/what-filters-learned", label: "What the filters learned" }} />
    </article>
  );
}
