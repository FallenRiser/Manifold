import Link from "next/link";
import { M, MathBlock } from "@/components/Math";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { PredictPrompt } from "@/components/PredictPrompt";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { Quiz } from "@/components/Quiz";
import { Backlinks } from "@/components/Backlinks";
import { Facts } from "@/components/textDraw";
import { TemperatureLab } from "@/components/labs/TemperatureLab";

export const metadata = {
  title: "Temperature — Manifold",
  description:
    "What the temperature of a language model does: divide the scores before softmax. Shown on the real odds of an open model, with the limits at 0 and at infinity, what it can't repair, and which value to use for what.",
};

const BLUE = "var(--c-regression)";
const R = "/learn/large-language-models";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const codeHeat = `import numpy as np

words  = ["coffee", "tea", "milk", "soup", "gravel"]
scores = np.array([4.0, 3.0, 2.0, 0.5, -3.0])               # what the last layer gives

def softmax(z):
    e = np.exp(z - z.max())
    return e / e.sum()

print("temperature " + "".join(f"{w:>9}" for w in words))
for T in [0.25, 0.5, 1.0, 2.0, 10.0]:
    print(f"{T:11} " + "".join(f"{p:9.1%}" for p in softmax(scores / T)))`;
const outHeat = `temperature    coffee      tea     milk     soup   gravel
       0.25     98.2%     1.8%     0.0%     0.0%     0.0%
        0.5     86.6%    11.7%     1.6%     0.1%     0.0%
        1.0     65.2%    24.0%     8.8%     2.0%     0.1%
        2.0     45.9%    27.8%    16.9%     8.0%     1.4%
       10.0     25.5%    23.1%    20.9%    18.0%    12.7%`;

export default function TemperaturePage() {
  return (
    <article>
      <LessonHeader
        chips={["Large language models", "Core idea"]}
        title={<>Temperature</>}
        intro={<>One slider decides whether the model writes like a civil servant or like a drunken poet. It&rsquo;s a single division.</>}
      />

      <div className="lesson">
        <h2>From scores to dice</h2>
        <p>
          The last layer of the model gives a <strong>score</strong> to every word it knows. Softmax turns the scores into chances. Then a word is <em>drawn</em>, as with a loaded die with 100,000 sides. That&rsquo;s why you get another answer each time you ask.
        </p>
        <p>
          Between the scores and the softmax, there&rsquo;s room for one small intervention. Divide all the scores by a number T, the <strong>temperature</strong>:
        </p>
        <MathBlock>{String.raw`p_i = \frac{e^{z_i/T}}{\sum_j e^{z_j/T}}`}</MathBlock>
        <p>
          With T = 0.5, all differences between scores become twice as large. The favourite pulls away. With T = 2, they become half as large, and the others catch up. Nothing about the model changes, only how it throws the dice.
        </p>

        <PredictPrompt
          accent={BLUE}
          prompt={<>A word is 4 times as likely as another one. Now you set the temperature to 0.5. How many times as likely is it then?</>}
          options={["2 times", "8 times", "16 times"]}
          nudge="Locked in. The explanation is below the lab."
        />

        <LabFrame
          accent={BLUE}
          tryThis={<>Take the cup of something. Go from 0 up to 2.5 and watch the twelve words that are drawn. When does it get boring, when silly? Then compare it with &ldquo;To be or not to&rdquo;. How warm must it get there until something else comes?</>}
          insight={<>At 1, coffee leads, and the model chooses as if among ten equally likely words. At 0.5 it&rsquo;s among 3, at 0.1 only coffee is left. After &ldquo;To be or not to&rdquo;, even 2 isn&rsquo;t enough to shake it. So the same temperature does very different things, depending on how sure the model is at this place.</>}
        >
          <TemperatureLab />
        </LabFrame>
        <p>The lab shows the twenty likeliest words that the model gave. The other hundred thousand share the rest, and I&rsquo;ve left them out here. That matters, and the <Link href={`${R}/top-k-and-top-p`} style={link}>next page</Link> is about it.</p>

        <h2>Ratios get a power</h2>
        <p>
          The answer to the prediction: 16 times. Dividing the scores by T raises each <em>ratio</em> of two chances to the power 1/T, because
        </p>
        <MathBlock>{String.raw`\frac{p_i}{p_j} = e^{(z_i - z_j)/T} = \left(e^{z_i - z_j}\right)^{1/T}`}</MathBlock>
        <p>With T = 0.5, that&rsquo;s the power of 2, and 4&sup2; = 16. With T = 2 it&rsquo;s the root, and 4 times becomes 2 times.</p>
        <CodeBlock setup={""} fromScratch={codeHeat} />
        <CodeOutput>{outHeat}</CodeOutput>
        <p>
          Look at the column with the gravel. At 1, a cup of gravel is practically impossible. At 10, it comes in one of ten cases. Heat doesn&rsquo;t make the model more creative. It makes it take its own judgement less seriously.
        </p>

        <h2>Which one for what?</h2>
        <Facts
          head={["Temperature", "Good for", "Watch out"]}
          rows={[
            ["0", "reading data out of texts, program code, tests that must be repeatable", <>long texts <Link key="a" href={`${R}/why-likely-is-dull`} style={link}>go round in circles</Link></>],
            ["0.3 to 0.7", "answers to questions, summaries", "it’s still not always the same"],
            ["0.7 to 1", "stories, ideas, several different suggestions", "a slip now and then"],
            ["above 1", "hardly anything", "words nobody would say"],
          ]}
        />
        <Callout color={BLUE} title="0 doesn&rsquo;t mean true">
          <p style={{ marginBottom: 0 }}>
            At 0, the model always says what it thinks is likeliest. If that&rsquo;s wrong, it says the wrong thing every time, reliably. Temperature is about variety, not about truth. And even at 0, two runs on a graphics card can differ, because sums are added in another order there.
          </p>
        </Callout>

        <Quiz
          accent={BLUE}
          quick
          questions={[{
            q: <>What happens to the chances if T becomes endlessly large?</>,
            options: ["The favourite gets 100%", "All words become equally likely", "They stay as they are"],
            answer: 1,
            explain: <>All scores divided by something endless are 0, and softmax of equal scores gives equal chances. With T towards 0, it&rsquo;s the other extreme: everything on the largest score.</>,
          }]}
        />

        <Backlinks items={[{ label: "Softmax", href: "/learn/logistic-regression" }, { label: "Sampling by hand", href: `${R}/sampling-by-hand` }]} />
      </div>

      <PrevNext prev={{ href: "/learn/large-language-models/bigger-longer-more", label: "Bigger, longer, more" }} next={{ href: "/learn/large-language-models/top-k-and-top-p", label: "Top-k and top-p" }} />
    </article>
  );
}
