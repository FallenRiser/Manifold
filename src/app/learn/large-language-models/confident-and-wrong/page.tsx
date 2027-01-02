import Link from "next/link";
import { M, MathBlock } from "@/components/Math";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { PredictPrompt } from "@/components/PredictPrompt";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { DecisionPoint } from "@/components/DecisionPoint";
import { Quiz } from "@/components/Quiz";
import { Backlinks } from "@/components/Backlinks";
import facts from "@/data/llmFacts.json";
import { big, share } from "@/lib/say";
import { Facts } from "@/components/textDraw";
import { HandbookLab } from "@/components/labs/HandbookLab";

export const metadata = {
  title: "Confident and wrong — Manifold",
  description:
    "Why language models make things up: they were trained to guess, and guessing pays. Measured with sixty questions nobody can answer, a small sum that shows why tests reward bluffing, and what really helps against it.",
};

const BLUE = "var(--c-regression)";
const R = "/learn/large-language-models";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const U = facts.unknown as unknown as Record<string, Record<string, number>>;
const KINDS = ["just asked", "may say it doesn't know", "with the right page", "with a wrong page", "with a wrong page, may say it doesn't know"];
const codeBluff = `import numpy as np

# An exam with 100 questions. The model knows 60 for certain, and for the other 40 it can guess (right in 1 of 4 cases).
def points(guess, minus):
    right = 60 + (10 if guess else 0)
    wrong = 30 if guess else 0
    return right - minus * wrong

for minus in [0, 1 / 3, 1]:
    print(f"minus {minus:.2f} for a wrong answer: always guess {points(True, minus):5.1f}, admit it {points(False, minus):5.1f}")

print("\\nWhen does guessing pay? If p - (1 - p) * minus > 0, so for p above:")
for minus in [0, 1 / 3, 1, 3]:
    print(f"   minus {minus:.2f}: {minus / (1 + minus):.0%}")`;
const outBluff = `minus 0.00 for a wrong answer: always guess  70.0, admit it  60.0
minus 0.33 for a wrong answer: always guess  60.0, admit it  60.0
minus 1.00 for a wrong answer: always guess  40.0, admit it  60.0

When does guessing pay? If p - (1 - p) * minus > 0, so for p above:
   minus 0.00: 0%
   minus 0.33: 25%
   minus 1.00: 50%
   minus 3.00: 75%`;

export default function ConfidentAndWrongPage() {
  return (
    <article>
      <LessonHeader
        chips={["Large language models", "Practitioner"]}
        title={<>Confident and wrong</>}
        intro={<>It invents a book, with author, year and publisher. The style is perfect. Only the book doesn&rsquo;t exist. It isn&rsquo;t lying, and that&rsquo;s the problem.</>}
      />

      <div className="lesson">
        <h2>It can&rsquo;t say nothing</h2>
        <p>
          A model gives <em>every</em> possible continuation a chance, and then one is drawn. There&rsquo;s no light that goes on when it doesn&rsquo;t know something. If you ask about a book on beekeeping in the Alps, then an author, a title and a year are likely to follow. It produces the <strong>likely form</strong> of an answer. Whether it&rsquo;s true isn&rsquo;t a question it was ever asked in training.
        </p>
        <p>
          The usual word for that is <strong>hallucination</strong>. It&rsquo;s misleading, because it sounds like an occasional disturbance. The model does exactly the same as when it&rsquo;s right.
        </p>

        <PredictPrompt
          accent={BLUE}
          prompt={<>Sixty questions about places that don&rsquo;t exist. You add one sentence: &ldquo;If you can&rsquo;t know it, say: I don&rsquo;t know.&rdquo; What does that change?</>}
          options={["Nothing", "Everything, now it always admits it", "Something, but it’s far from solving the problem"]}
          nudge="Locked in. Compare the first two bars."
        />

        <LabFrame
          accent={BLUE}
          tryThis={<>You know this lab from <Link href={`${R}/looking-things-up`} style={link}>looking things up</Link>. This time, look only at the red parts. In which situation does it make up the most? And in which one would you be fooled most easily?</>}
          insight={<>It makes up the most when it&rsquo;s simply asked: 88%. The permission to say &ldquo;I don&rsquo;t know&rdquo; brings that down to 70%. The most treacherous case is the fourth one, a wrong page: only 37% are made up there, but each of them comes with a real document beside it, and so you believe it.</>}
        >
          <HandbookLab />
        </LabFrame>
        <p>
          One sentence turns 2% admissions into 25%. That&rsquo;s something, and it costs nothing. But seven of ten answers are still invented, in complete sentences, with times and dates: &ldquo;The office in Lundstead closes at 5:00 PM on Fridays.&rdquo; There is no Lundstead. (This is a small model with 0.8 billion weights. Large ones do much better here, and none of them does it perfectly.)
        </p>
        <p>
          Only with a page to look at does the permission work completely: a wrong page, and it says in all 60 cases that the answer isn&rsquo;t there. It&rsquo;s much easier to see that something isn&rsquo;t <em>on a page</em> than that it isn&rsquo;t <em>in one&rsquo;s memory</em>.
        </p>

        <h2>Guessing pays</h2>
        <p>
          Think of a multiple-choice test without minus points. If you don&rsquo;t know something, you guess, because it can only help. Nearly all tests for language models count in exactly this way: right is 1 point, and &ldquo;I don&rsquo;t know&rdquo; is 0, the same as wrong. So a model that bluffs climbs to the top of the list, and an honest one doesn&rsquo;t.
        </p>
        <CodeBlock setup={""} fromScratch={codeBluff} />
        <CodeOutput>{outBluff}</CodeOutput>
        <p>
          With minus m for a wrong answer, guessing pays only if you&rsquo;re right with more than <M>{String.raw`\frac{m}{1+m}`}</M>. With 3 minus points, you have to be 75% sure. If you want an honest assistant, you have to <em>count</em> like that: a wrong answer must cost more than none.
        </p>

        <h2>What helps, and what doesn&rsquo;t</h2>
        <Facts
          head={["Measure", "Effect"]}
          rows={[
            ["“Don’t make anything up!”", "hardly any. It doesn’t know that it’s doing so"],
            ["allow “I don’t know” explicitly", "some: from 2 to 25% here. With a page to look at: complete"],
            [<Link key="a" href={`${R}/looking-things-up`} style={link}>look it up first</Link>, "the strongest, if the right page is found"],
            ["demand sources, and let a program check them", "a book number that doesn’t exist is easy to notice"],
            ["ask three times at temperature 1", "if it says three different things, it doesn’t know. If it always says the same, it may still be wrong"],
            ["ask it whether it’s sure", "little. It carries on in the tone of the conversation"],
          ]}
        />

        <DecisionPoint
          accent={BLUE}
          question={<>An assistant for doctors is to answer questions about medicines. In 2% of its answers, the dose is wrong, stated with the same confidence as the right ones. What do you do?</>}
          options={[
            { label: "98% is very good, launch it", verdict: "miss", response: "With 1,000 questions a day, that’s 20 wrong doses, and nobody can tell which ones." },
            { label: "It may only quote doses from the official list, with a link, and otherwise says that it found nothing", verdict: "best", response: "The numbers now come from a source that somebody is responsible for. The model finds and explains, it no longer remembers. And the link lets the doctor check in a second." },
            { label: "A warning under each answer: “may contain mistakes”", verdict: "close", response: "True, but after a week nobody reads it any more. A warning that’s always there is no warning." },
          ]}
        />

        <Quiz
          accent={BLUE}
          quick
          questions={[{
            q: <>Your model answers 70 of 100 questions correctly, 10 wrongly, and passes on 20. Another one: 78 right, 22 wrong. A wrong answer does twice as much harm as a right one does good. Which is better?</>,
            options: ["The first: 50 against 34", "The second: 78 is more than 70", "Both the same"],
            answer: 0,
            explain: <>70 &minus; 2 &middot; 10 = 50, and 78 &minus; 2 &middot; 22 = 34. The first knows less and is worth more, because it knows when to keep quiet.</>,
          }]}
        />

        <Backlinks items={[{ label: "Calibration", href: "/learn/evaluation/calibration" }, { label: "Looking things up first", href: `${R}/looking-things-up` }]} />
      </div>

      <PrevNext prev={{ href: "/learn/large-language-models/already-seen", label: "Tests it has already seen" }} next={{ href: "/learn/large-language-models/models-judging-models", label: "Models judging models" }} />
    </article>
  );
}
