import Link from "next/link";
import { M, MathBlock } from "@/components/Math";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { PredictPrompt } from "@/components/PredictPrompt";
import { Quiz } from "@/components/Quiz";
import { Backlinks } from "@/components/Backlinks";
import facts from "@/data/genFacts.json";
import { big, share } from "@/lib/say";
import { Facts } from "@/components/textDraw";
import { BetaDialLab } from "@/components/labs/BetaDialLab";

export const metadata = {
  title: "One dial, two failures — Manifold",
  description:
    "The weight beta between rebuilding and tidiness, measured from 0 to 30: how many hidden numbers are still used, how many bits the code holds, and how good new digits are. Holes on one side, posterior collapse on the other, and what helps.",
};

const VIOLET = "var(--c-dimred)";
const R = "/learn/autoencoders";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const D = facts.dial as unknown as { beta: number[]; rows: { error: number; bits: number; used: number; clear: number }[] };

export default function TwoFailuresPage() {
  return (
    <article>
      <LessonHeader
        chips={["Autoencoders & VAEs", "Practitioner"]}
        title={<>One dial, two failures</>}
        intro={<>Turned to the left, new pictures are nonsense. Turned to the right, they&rsquo;re all the same. In between lies everything a VAE can do.</>}
      />

      <div className="lesson">
        <h2>A dial in the loss</h2>
        <p>The loss of a VAE has two parts. Nobody says that both must count equally. So put a weight in front of the second one:</p>
        <MathBlock>{String.raw`L = \text{rebuilding error} + \beta\cdot\mathrm{KL}`}</MathBlock>
        <p>
          With &beta; = 1, it&rsquo;s the bound from before. With &beta; = 0, only the rebuilding counts, and you have an ordinary autoencoder with some dice in it. With a large &beta;, the map must be tidy, whatever it costs. (The noise on the pixels does the same thing the other way round: twice the spread s has the same effect as four times the &beta;.)
        </p>

        <PredictPrompt
          accent={VIOLET}
          prompt={<>You turn &beta; up to 30. What does the encoder do?</>}
          options={["It works especially carefully", "It gives up: it says the same about every picture, because that costs nothing", "It learns more slowly"]}
          nudge="Locked in. The eight squares in the lab show how many hidden numbers are still in use."
        />

        <LabFrame
          accent={VIOLET}
          tryThis={<>Turn the dial from left to right and watch three things: the mistake when rebuilding, the quality of new digits, and the squares. Where do the hidden numbers begin to fall asleep? Which setting would you take?</>}
          insight={<>From &beta; = 0 to 1, the rebuilding error hardly moves ({D.rows[0].error.toFixed(3)} to {D.rows[4].error.toFixed(3)}), while new digits go from {share(D.rows[0].clear)} to {share(D.rows[4].clear)} recognisable. The code shrinks from {D.rows[0].bits.toFixed(0)} bits to {D.rows[4].bits.toFixed(0)}, and that&rsquo;s what tidies the map. From &beta; = 3, hidden numbers fall asleep: {+D.rows[5].used.toFixed(1)} of 8 are in use, at 10 only {+D.rows[6].used.toFixed(1)}, at 30 none.</>}
        >
          <BetaDialLab />
        </LabFrame>

        <Facts
          head={["β", ...D.beta.map(String)]}
          nums={D.beta.map((_, i) => i + 1)}
          rows={[["rebuilding error", ...D.rows.map((r) => r.error.toFixed(3))], ["bits in the code", ...D.rows.map((r) => (r.bits > 900 ? "very many" : r.bits.toFixed(1)))], ["hidden numbers in use, of 8", ...D.rows.map((r) => String(+r.used.toFixed(1)))], ["new ones look like digits", ...D.rows.map((r) => share(r.clear))]]}
        />
        <p>So the dial trades one thing for another. Far left, the rebuilding is excellent and new pictures are mostly nonsense. Around &beta; = 1 to 3, both are acceptable: {share(D.rows[4].clear)} to {share(D.rows[5].clear)} of new pictures look like digits, at an error of {D.rows[4].error.toFixed(3)} to {D.rows[5].error.toFixed(3)}. Beyond that, the code dies. Be careful with the last column. At &beta; = 30, {share(D.rows[7].clear)} sounds like the best result, but the code holds {D.rows[7].bits.toFixed(3)} bits. It says nothing about the picture, so every new picture comes from the same blurred guess. One picture that looks like a digit doesn&rsquo;t make a generator.</p>

        <h2>Failure 1: the map falls apart</h2>
        <p>With a small &beta;, the clouds shrink to points, because narrow clouds make rebuilding easier. Then you have the old problem back: <Link href={`${R}/holes-in-the-map`} style={link}>holes</Link>. The rebuilding is excellent, and the new pictures are nonsense.</p>

        <h2>Failure 2: nobody&rsquo;s home</h2>
        <p>
          With a large &beta;, saying something about the picture costs more than it brings. So the encoder says &mu; = 0 and &sigma; = 1 for <em>every</em> picture. That&rsquo;s free. The decoder gets pure noise and draws the mean of all digits. This is called <strong>posterior collapse</strong>, and it can happen at &beta; = 1 as well, if the decoder is so strong that it gets along without the code. With texts, that&rsquo;s nearly the rule: a language model as a decoder simply writes on and ignores z.
        </p>
        <Facts
          head={["Remedy against falling asleep", "Idea"]}
          rows={[
            ["warm up β", "start at 0 and raise it slowly to 1, so that the codes have time to become useful"],
            ["free bits", "the first half bit or so for each hidden number costs nothing"],
            ["a weaker decoder", "whoever can do little needs the code"],
            ["watch the KL of each hidden number", "that’s how you notice it at all. The loss alone doesn’t tell you"],
          ]}
        />

        <h2>And in between?</h2>
        <p>
          With a &beta; somewhat above 1, the hidden numbers are few and well separated. Sometimes one of them then stands for something you can name, such as slant or thickness. That&rsquo;s why people hoped for years that &beta; would sort the world into its natural properties. Later it was shown that this can&rsquo;t work without further information: there are always turned maps that explain the pictures just as well.
        </p>

        <Quiz
          accent={VIOLET}
          quick
          questions={[{
            q: <>Your VAE has 32 hidden numbers. For 27 of them, the KL is 0.00, for the other 5 it&rsquo;s between 1 and 3. What does that mean?</>,
            options: ["A bug in the program", "It needs only 5, and the others are asleep", "You need more hidden numbers"],
            answer: 1,
            explain: <>A KL of 0 means that this number is the same bell curve for every picture, so it says nothing. That isn&rsquo;t bad as such: the model has worked out by itself how many it needs at this &beta;.</>,
          }]}
        />

        <Backlinks items={[{ label: "How strong a penalty?", href: "/learn/regularized-regression/choosing-lambda" }, { label: "The bound you can climb", href: `${R}/the-bound` }]} />
      </div>

      <PrevNext prev={{ href: "/learn/autoencoders/why-blurry", label: "Why it's blurry" }} next={{ href: "/learn/autoencoders/which-digit", label: "Which digit, please?" }} />
    </article>
  );
}
