import Link from "next/link";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { M, MathBlock } from "@/components/Math";
import { LabFrame } from "@/components/LabFrame";
import { PredictPrompt } from "@/components/PredictPrompt";
import { Quiz } from "@/components/Quiz";
import { Backlinks } from "@/components/Backlinks";
import Wh from "@/data/more/which.json";
import { big, share } from "@/lib/say";
import { Facts } from "@/components/textDraw";
import { WhichDigitLab } from "@/components/labs/WhichDigitLab";

export const metadata = {
  title: "Which digit, please? — Manifold",
  description:
    "The conditional variational autoencoder: tell both halves which digit it is. Then it draws the digit you ask for, and the code keeps only what the label doesn't say: slant, width, thickness. With one style worn by all ten digits.",
};

const VIOLET = "var(--c-dimred)";
const R = "/learn/autoencoders";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const r = String.raw;
type Q = { "the digit asked for": number; clear: number; "digit still in the code": number };
const D = Wh as unknown as Record<string, Q>;
const no = D["not told"], yes = D["told on both sides"];

export default function WhichDigitPage() {
  return (
    <article>
      <LessonHeader
        chips={["Autoencoders & VAEs", "Practitioner"]}
        title={<>Which digit, please?</>}
        intro={<>The machine makes new digits now. But you can&rsquo;t order one. You roll the dice and get a 4, although you wanted a 7. How do you tell it what you want?</>}
      />

      <div className="lesson">
        <h2>One more input, on both sides</h2>
        <p>
          The <Link href={`${R}/cell-by-cell`} style={link}>variational autoencoder</Link> puts everything about a picture into its code: which digit it is, and how it&rsquo;s written. The two are mixed up in the same few numbers. So if you roll a code, both are left to chance.
        </p>
        <p>
          The change is small. Hand over the digit as an extra input, ten switches of which one is on. Give it to the <strong>encoder</strong> and to the <strong>decoder</strong>:
        </p>
        <MathBlock>{r`\text{encoder}(x, y) \to z, \qquad \text{decoder}(z, y) \to x`}</MathBlock>
        <p>
          When you make something new, you choose <M>{r`y`}</M> yourself and only roll <M>{r`z`}</M>.
        </p>

        <PredictPrompt
          accent={VIOLET}
          prompt={<>The decoder is told the digit now. What will the code still contain after training?</>}
          options={["The digit and the style, as before", "Mostly the style. The digit would be said twice", "Nothing, the label is enough"]}
          nudge="Locked in. The table below the lab has the test."
        />
        <LabFrame
          accent={VIOLET}
          tryThis={<>Order a 3, then a 7 and a 0. After that, move one of the style numbers slowly from left to right and watch the row of ten. Do they all change in the same way? At last, take the style of a real 1.</>}
          insight={<>The four numbers never change <em>which</em> digit it is, only how it&rsquo;s written: slanted, wide, thin. The same setting does the same to all ten. So you get ten digits in one hand, though the network never saw more than one of them from that writer in a row.</>}
        >
          <WhichDigitLab />
        </LabFrame>

        <h2>Why the code forgets the digit</h2>
        <p>
          Every bit in the code costs something. That&rsquo;s the second part of the loss, the <Link href={`${R}/the-bound`} style={link}>price for the code</Link>. If the decoder knows the digit already, saying it again in the code brings nothing and costs something. So training squeezes it out.
        </p>
        <p>I tested that: take the codes and try to read off the digit from the nearest known codes.</p>
        <Facts
          head={["", "Draws the digit asked for", "Clearly a digit", "Digit readable from the code"]}
          nums={[1, 2, 3]}
          rows={[
            ["not told", `${share(no["the digit asked for"])}, pure luck`, share(no.clear), share(no["digit still in the code"])],
            [<strong key="t">told on both sides</strong>, share(yes["the digit asked for"], 1), share(yes.clear), share(yes["digit still in the code"])],
          ]}
        />
        <p>
          From {share(no["digit still in the code"])} down to {share(yes["digit still in the code"])}, where guessing would give 10%. Nobody asked for this separation. It follows from the price. And there&rsquo;s a bonus: with the digit out of the way, there are fewer empty regions between the kinds, so far more of the new digits are clear.
        </p>

        <h2>What it&rsquo;s good for</h2>
        <ul>
          <li><strong>Ordering.</strong> A 7, a face with glasses, a molecule that dissolves well. Anything you have as a label.</li>
          <li><strong>Changing one thing.</strong> Take a real picture, get its code, then decode with another label. The hand stays, the digit changes.</li>
          <li><strong>Several good answers.</strong> Give it a road ahead instead of a label, and it draws several ways a car might go.</li>
        </ul>
        <Callout color={VIOLET} title={<>Only what you label gets separated</>}>
          The digit has a handle of its own because you gave it one. Slant and thickness are still mixed over the four numbers, and there&rsquo;s no guarantee that one of them is &ldquo;the slant&rdquo;. Methods that hope to find such handles without labels work now and then, and nobody can promise it.
        </Callout>
        <p>
          The same trick works for the other generators, too: a <Link href="/learn/gans/on-request" style={link}>forger on request</Link>, or diffusion that&rsquo;s <Link href="/learn/diffusion/guidance" style={link}>pushed towards a label</Link>.
        </p>

        <Quiz
          accent={VIOLET}
          questions={[
            { q: "Why must the encoder get the label as well?", options: ["So that it knows what it needn’t put into the code", "To train faster", "It’s only for symmetry"], answer: 0, explain: "The encoder has to find the code that explains the picture given the label. If it knows the digit, it can use the few numbers for the rest, the style." },
            { q: "You take the code of a slanted 4 and decode it with the label 9. What do you get?", options: ["A slanted 4", "A slanted 9", "A mixture of both"], answer: 1, explain: "The code carries the style, the label carries the digit." },
            { q: "You train with the label “smiling” or “not smiling”. Will the code still say something about the smile?", options: ["Hardly, since it’s already said by the label", "Yes, exactly as before", "It will only contain the smile"], answer: 0, explain: "Whatever the label tells the decoder needn’t be paid for a second time in the code. Shades that the label doesn’t cover, such as how broad the smile is, stay in." },
          ]}
        />
        <Backlinks label="Goes with" items={[{ label: "A VAE, cell by cell", href: `${R}/cell-by-cell` }, { label: "Asking for something (GANs)", href: "/learn/gans/on-request" }]} />
      </div>

      <PrevNext prev={{ href: "/learn/autoencoders/two-failures", label: "One dial, two failures" }} next={{ href: "/learn/autoencoders/a-fixed-list", label: "Codes from a fixed list (VQ)" }} />
    </article>
  );
}
