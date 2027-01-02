import Link from "next/link";
import { M, MathBlock } from "@/components/Math";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { PredictPrompt } from "@/components/PredictPrompt";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { Quiz } from "@/components/Quiz";
import { Backlinks } from "@/components/Backlinks";
import facts from "@/data/llmFacts.json";
import { big, share } from "@/lib/say";
import { Facts } from "@/components/textDraw";
import { ScaleLab } from "@/components/labs/ScaleLab";

export const metadata = {
  title: "Bigger, longer, more — Manifold",
  description:
    "Scaling laws: how the loss falls with the size of the model and the amount of text, measured on sixteen small models. The straight line on paper with factors, how to share out a budget between weights and text, and where the law ends.",
};

const BLUE = "var(--c-regression)";
const R = "/learn/large-language-models";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const S = facts.scale as unknown as { letters: number[]; weights: number[]; bits: Record<string, number[]>; "steps at 64": Record<string, number> };
const codeLaw = `import numpy as np

# Work needed for training: about 6 operations for each weight and each piece of text
def work(weights, tokens):
    return 6 * weights * tokens

for name, w in [("1 billion weights", 1e9), ("70 billion weights", 70e9)]:
    t = 20 * w                                              # rule of thumb: 20 pieces of text for each weight
    days = work(w, t) / (1000 * 4e14) / 86400               # 1,000 cards, 400 trillion operations a second each
    print(f"{name}: {t:.0e} pieces of text, {work(w, t):.1e} operations, {days:.1f} days on 1,000 cards")

# A straight line on paper with factors: each doubling cuts the same SHARE of what's left above the floor
floor, size = 1.8, np.array([1e6, 2e6, 4e6, 8e6])
loss = floor + 2.0 * (size / 1e6) ** -0.35
print("loss:            ", loss.round(3))
print("above the floor: ", (loss - floor).round(3), " each time times", round(2 ** -0.35, 3))`;
const outLaw = `1 billion weights: 2e+10 pieces of text, 1.2e+20 operations, 0.0 days on 1,000 cards
70 billion weights: 1e+12 pieces of text, 5.9e+23 operations, 17.0 days on 1,000 cards
loss:             [3.8   3.369 3.031 2.766]
above the floor:  [2.    1.569 1.231 0.966]  each time times 0.785`;

export default function BiggerLongerMorePage() {
  return (
    <article>
      <LessonHeader
        chips={["Large language models", "Practitioner"]}
        title={<>Bigger, longer, more</>}
        intro={<>Ten times the text, ten times the weights, ten times the money. And the astonishing thing is: you can say <em>beforehand</em> how good it will get.</>}
      />

      <div className="lesson">
        <h2>Four sizes, four amounts of text</h2>
        <p>
          Before you spend millions on a large model, you want to know what you&rsquo;ll get for it. So people train small ones, measure, and continue the line. I&rsquo;ve done the same in miniature: models with {big(S.weights[0])} to {big(S.weights[3])} weights, with {big(S.letters[0])} letters up to {(S.letters[3] / 1e6).toFixed(0)} million.
        </p>

        <PredictPrompt
          accent={BLUE}
          prompt={<>You have very little text, about 15 pages. You take a model that&rsquo;s forty times as large. What happens on new text?</>}
          options={["It gets much better", "Hardly anything, or it even gets worse", "It gets forty times better"]}
          nudge="Locked in. Look at the curve for 20,000 letters in the lab."
        />

        <LabFrame
          accent={BLUE}
          tryThis={<>Click on the points. For the smallest model, how much does ten times more text bring, again and again? For the smallest amount of text, what does a larger model bring? Where would you put your money?</>}
          insight={<>For the smallest model, more text brings almost nothing: {S.bits["16"][0].toFixed(2)} bits for each letter with {big(S.letters[0])} letters, {S.bits["16"][3].toFixed(2)} with {(S.letters[3] / 1e6).toFixed(1)} million. It&rsquo;s too small to use it. For the smallest amount of text, the largest model is <em>worse</em>, {S.bits["128"][0].toFixed(2)} against {S.bits["16"][0].toFixed(2)}, because it learns those few pages by heart. The money goes where both grow together: the largest model with {big(S.letters[1])} letters or more gets {Math.min(...S.bits["128"].slice(1)).toFixed(2)} to {Math.max(...S.bits["128"].slice(1)).toFixed(2)} bits, the best in the table.</>}
        >
          <ScaleLab />
        </LabFrame>
        <p>
          One thing in this table isn&rsquo;t a law, and you should know about it. Every model trained for the same 1,200 steps, each with 24 pieces of 128 letters, so each one read about 3.7 million letters. That&rsquo;s why more text beyond {big(S.letters[1])} letters hardly helps here: the models never get to read most of it. Training the middle model for longer shows the other side. It gets {S["steps at 64"]["1200"].toFixed(2)} bits after 1,200 steps and {S["steps at 64"]["2400"].toFixed(2)} after 2,400. The scaling laws for large models let weights, text and training time grow together.
        </p>

        <h2>The law</h2>
        <p>
          For large models, the measurements lie astonishingly well on a simple curve. Each time you double something, the distance to a floor shrinks by the <strong>same share</strong>:
        </p>
        <MathBlock>{String.raw`L(N, D) \approx L_{\text{floor}} + \frac{a}{N^{\alpha}} + \frac{b}{D^{\beta}}`}</MathBlock>
        <p>
          N is the number of weights, D the amount of text. The floor is what nobody can guess, because people sometimes simply write surprising things. The exponents are around 0.3. So to halve a part, you need about ten times as much. This is called a <strong>scaling law</strong>.
        </p>

        <h2>How do you share out a budget?</h2>
        <p>
          The cost is roughly 6 times N times D operations. With a fixed budget, you can take a large model and little text, or a small one and much text. If one of the two parts of the sum is much larger than the other, you&rsquo;re wasting money. In 2022, a team worked out the best balance and found that nearly all large models of that time were <em>too big for their text</em>. The rule of thumb that came out of it: about <strong>20 pieces of text for each weight</strong>.
        </p>
        <CodeBlock setup={""} fromScratch={codeLaw} />
        <CodeOutput>{outLaw}</CodeOutput>
        <p>
          Today, many models get far more than 20. That sounds like a waste, but it isn&rsquo;t. The rule counts only the training. A small model that was trained too long is dearer to make, but cheaper <em>each time somebody uses it</em>. With millions of users, that pays off.
        </p>

        <h2>Where the law ends</h2>
        <ul>
          <li><strong>It predicts the loss, not abilities.</strong> Whether a model can solve a certain task may stay at 0 for a long time and then rise quickly. Often that&rsquo;s because of how you count: ten steps, each 80% right, are 11% for the whole job, and at 95% they&rsquo;re 60%.</li>
          <li><strong>Good text runs out.</strong> There isn&rsquo;t ten times as much of it. That&rsquo;s why so much work goes into <Link href={`${R}/where-the-text-comes-from`} style={link}>sieves</Link>, pictures, and text written by other models.</li>
          <li><strong>It says nothing about truth.</strong> A model that guesses the internet better also guesses its mistakes better.</li>
        </ul>

        <Quiz
          accent={BLUE}
          quick
          questions={[{
            q: <>The part that depends on the weights is 0.4, and the part that depends on the text is 0.1. You have ten times as much computing power. Where does it go first?</>,
            options: ["Into more text", "Into more weights", "Half and half"],
            answer: 1,
            explain: <>The larger part has more to give. Ten times the weights cut 0.4 to about 0.2, which brings 0.2. Ten times the text would bring only 0.05.</>,
          }]}
        />

        <Backlinks items={[{ label: "Learning curves", href: "/learn/model-selection/learning-curves" }, { label: "Shapes and memory by hand", href: "/learn/deep-learning-in-practice/by-hand" }]} />
      </div>

      <PrevNext prev={{ href: "/learn/large-language-models/training-a-small-one", label: "Training a small one" }} next={{ href: "/learn/large-language-models/temperature", label: "Temperature" }} />
    </article>
  );
}
