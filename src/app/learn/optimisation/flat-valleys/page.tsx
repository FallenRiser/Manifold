import Link from "next/link";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { M, MathBlock } from "@/components/Math";
import { LabFrame } from "@/components/LabFrame";
import { PredictPrompt } from "@/components/PredictPrompt";
import { Quiz } from "@/components/Quiz";
import { Backlinks } from "@/components/Backlinks";
import Fl from "@/data/more/flat.json";
import { big, share } from "@/lib/say";
import { Facts } from "@/components/textDraw";
import { DecisionPoint } from "@/components/DecisionPoint";
import { FlatValleyLab } from "@/components/labs/FlatValleyLab";

export const metadata = {
  title: "Flat valleys — Manifold",
  description:
    "Sharpness-aware minimisation: make the worst loss in the neighbourhood small, not the loss itself. The two-step recipe, a fair test with clean and with wrong labels, and why flat isn't a proof of anything.",
};

const AMBER = "var(--c-data)";
const R = "/learn/optimisation";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const r = String.raw;
type Q = { right: number; from: number; to: number; look: number; "on its own rows": number };
const D = Fl as unknown as { ways: Record<string, Record<string, Q>> };
const C = D.ways["clean labels"], N = D.ways["30% wrong labels"], O = "ordinary", A = "looking for flat ground";

export default function FlatValleysPage() {
  return (
    <article>
      <LessonHeader
        chips={["Optimisation", "Practitioner"]}
        title={<>Flat valleys</>}
        intro={<>Two networks with the same loss on the training rows. One of them sits in a narrow crack, the other in a wide valley. Which one would you rather take out into the world?</>}
      />

      <div className="lesson">
        <h2>The same height, another place</h2>
        <p>
          The loss you make small is that of the training rows. New rows have a slightly different loss, as if somebody had shifted the whole landscape a little. In a wide valley, that hardly matters. In a narrow crack, a small shift puts you halfway up the wall.
        </p>
        <p>
          That&rsquo;s the idea, at least. So why not look for wide valleys on purpose? Instead of the loss at a point, make <strong>the worst loss in its neighbourhood</strong> small:
        </p>
        <MathBlock>{r`\min_w\ \max_{\lVert d \rVert \le \rho}\ L(w + d)`}</MathBlock>
        <p>
          Read it from the inside: go any distance up to <M>{r`\rho`}</M> away from <M>{r`w`}</M>, in the direction where it gets worst. Then choose the <M>{r`w`}</M> for which even that is harmless.
        </p>

        <PredictPrompt
          accent={AMBER}
          prompt={<>A landscape with a narrow hole, loss 0.10 at the bottom, and a wide valley, loss 0.32. How far around itself must the search look before it prefers the wide valley?</>}
          options={["As far as the valley is wide", "Only a little, less than a tenth", "It always prefers the hole, it’s deeper"]}
          nudge="Locked in. Move the slider in the lab slowly."
        />
        <LabFrame
          accent={AMBER}
          tryThis={<>Increase the distance step by step and watch the second curve. What happens to the hole, and what happens to the valley? Where does the dot jump?</>}
          insight={<>The hole is so narrow that its walls come into view at once. At a distance of 0.07, the worst nearby is already higher than in the wide valley, and the dot jumps over. The valley itself hardly changes: there, nothing nearby is much worse.</>}
        >
          <FlatValleyLab />
        </LabFrame>

        <h2>The recipe: one look uphill</h2>
        <p>
          With millions of weights, nobody can search the whole neighbourhood. But the slope tells you which way it gets worse fastest. So take one step <em>up</em>, look at the slope there, go back, and use that slope for the step down:
        </p>
        <ol>
          <li>Compute the slope <M>{r`g`}</M> at <M>{r`w`}</M>.</li>
          <li>Go uphill by the length <M>{r`\rho`}</M>: <M>{r`w' = w + \rho\, g / \lVert g \rVert`}</M>.</li>
          <li>Compute the slope <M>{r`g'`}</M> up there.</li>
          <li>Return to <M>{r`w`}</M> and step: <M>{r`w \leftarrow w - \eta\, g'`}</M>.</li>
        </ol>
        <p>
          That&rsquo;s <strong>sharpness-aware minimisation</strong>, SAM for short. The price is easy to see: two slopes for every step, so twice the time. It resembles <Link href={`${R}/nesterov`} style={link}>looking before you step</Link>, only that you look in the bad direction.
        </p>

        <h2>Is it any good?</h2>
        <p>
          A small network, 400 digits, five starts. Both ways got their own best step size, tuned on separate rows. SAM also got the best distance.
        </p>
        <Facts
          head={["Right on new digits", "Ordinary descent", "Looking for flat ground"]}
          nums={[1, 2]}
          rows={[
            ["clean labels", `${share(C[O].right, 1)} (${share(C[O].from, 1)} to ${share(C[O].to, 1)})`, `${share(C[A].right, 1)} (${share(C[A].from, 1)} to ${share(C[A].to, 1)})`],
            ["30% of the labels wrong", `${share(N[O].right, 1)} (${share(N[O].from, 1)} to ${share(N[O].to, 1)})`, <strong key="s">{`${share(N[A].right, 1)} (${share(N[A].from, 1)} to ${share(N[A].to, 1)})`}</strong>],
          ]}
        />
        <p>
          With clean labels: nothing gained, for twice the price. With wrong labels: {((N[A].right - N[O].right) * 100).toFixed(0)} points, and the worst start with SAM beats the best one without. That fits the picture. To learn a wrong label by heart, the network has to bend sharply around a single row, and that makes a narrow crack.
        </p>
        <p>
          Keep in mind what was compared: plain descent without other help. <Link href="/learn/optimisation/case-wrong-labels" style={link}>A loss that forgives</Link> or simply stopping earlier are cheaper remedies for wrong labels.
        </p>

        <Callout color={AMBER} title={<>Flat is a hint, not a proof</>}>
          In a network with ReLU you can double all weights of one layer and halve those of the next. The answers stay exactly the same, but the landscape around the point is stretched, so it looks sharper in one direction. Same network, same answers, another &ldquo;width&rdquo;. So width alone can&rsquo;t explain why a network works on new rows. As a <em>search method</em> it&rsquo;s useful sometimes. As an explanation it&rsquo;s disputed.
        </Callout>

        <DecisionPoint
          question={<>Your network gets 97% on training rows and 91% on new ones. The labels come from volunteers and are often wrong. You have time for one attempt this week. What do you do?</>}
          options={[
            { label: "Have the 200 rows with the largest loss checked by hand", verdict: "best", response: <>Yes. Wrong labels gather among the rows with the largest loss. Repairing them helps every method, and you learn something about your data.</> },
            { label: "Train with SAM", verdict: "close", response: <>Not a bad idea with wrong labels, and we&rsquo;ve just seen it work. But it treats the symptom, and it doubles the time for every training from now on.</> },
            { label: "A larger network", verdict: "miss", response: <>It would learn the wrong labels by heart even better.</> },
          ]}
        />

        <Quiz
          accent={AMBER}
          questions={[
            { q: "Why does each step of SAM take twice as long?", options: ["It needs two slopes: one to find the way uphill, one up there", "It uses two networks", "It tries two step sizes"], answer: 0, explain: "The first slope only serves to find the worst direction nearby. The second one is used for the step." },
            { q: "At one point, the loss is 0.10, and the worst within 0.2 is 0.90. At another, it’s 0.30 and 0.34. Which one does SAM prefer with ρ = 0.2?", options: ["The first, its loss is lower", "The second, its worst nearby is lower", "Neither"], answer: 1, explain: "It compares 0.90 with 0.34. The loss at the point itself doesn’t matter to it." },
            { q: "Somebody measures the width of two networks’ valleys and concludes that the wider one will be better on new rows. What’s wrong with that?", options: ["Nothing", "Width can be changed by rescaling weights without changing a single answer", "Width can’t be measured"], answer: 1, explain: "Two networks with identical answers can have very different widths. So the number says something about how the weights are written down, not only about how the network behaves." },
          ]}
        />
        <Backlinks label="Goes with" items={[{ label: "The average of where you've been", href: `${R}/averaging` }, { label: "Batch size and noise", href: "/learn/backpropagation/batch-size-and-noise" }]} />
      </div>

      <PrevNext prev={{ href: "/learn/optimisation/averaging", label: "The average of where you’ve been" }} next={{ href: "/learn/optimisation/batch-and-step", label: "Batch size and step size move together" }} />
    </article>
  );
}
