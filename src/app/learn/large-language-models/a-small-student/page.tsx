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
import { TeacherOddsLab } from "@/components/labs/TeacherOddsLab";

export const metadata = {
  title: "A small student — Manifold",
  description:
    "Distillation: a small network learns from the answers of a large one instead of from labels. What the teacher's odds say beyond the label, what temperature does here, and an honest measurement of where the gain really came from.",
};

const BLUE = "var(--c-regression)";
const R = "/learn/large-language-models";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const S = facts.student as unknown as Record<string, { right: number; spread?: number; weights: number }>;
const ROWS: [string, string][] = [["student, 300 true labels", "300 true labels"], ["student, the teacher's choice for 1,200 pictures", "the teacher’s first choice for 1,200 pictures"], ["student, the teacher's odds, temperature 1", "the teacher’s odds, temperature 1"], ["student, the teacher's odds, temperature 3", "the teacher’s odds, temperature 3"], ["student, the teacher's odds, temperature 6", "the teacher’s odds, temperature 6"]];
const BIG = S["teacher, ten large networks"];
const codeSoft = `import numpy as np

def softmax(z, T=1.0):
    e = np.exp((z - z.max()) / T)
    return e / e.sum()

names = ["cat", "lynx", "dog", "truck"]
teacher = np.array([6.0, 4.5, 2.0, -3.0])                 # its scores for a photo of a cat
print("the label says:    ", dict(zip(names, [1, 0, 0, 0])))
for T in [1, 4]:
    print(f"the teacher, T = {T}:", {n: round(float(p), 3) for n, p in zip(names, softmax(teacher, T))})

student = np.array([2.0, 1.9, 1.8, 1.0])
for name, target in [("label", np.array([1.0, 0, 0, 0])), ("teacher, T = 4", softmax(teacher, 4))]:
    T = 4 if "T" in name else 1
    slope = (softmax(student, T) - target) * T             # what the student is told, score by score
    print(f"push from the {name:15}", (-slope).round(2))`;
const outSoft = `the label says:     {'cat': 1, 'lynx': 0, 'dog': 0, 'truck': 0}
the teacher, T = 1: {'cat': 0.805, 'lynx': 0.18, 'dog': 0.015, 'truck': 0.0}
the teacher, T = 4: {'cat': 0.463, 'lynx': 0.318, 'dog': 0.17, 'truck': 0.049}
push from the label           [ 0.68 -0.29 -0.26 -0.12]
push from the teacher, T = 4  [ 0.77  0.22 -0.35 -0.65]`;

export default function ASmallStudentPage() {
  return (
    <article>
      <LessonHeader
        chips={["Large language models", "Practitioner"]}
        title={<>A small student</>}
        intro={<>Ten large networks agree on something. A tiny one listens to them and does the job nearly as well, with a hundred-and-fiftieth of the weights.</>}
      />

      <div className="lesson">
        <h2>Learn from somebody who knows</h2>
        <p>
          A large model is good but slow and dear. A small one is quick, but if you train it on the same data, it gets worse. There&rsquo;s a third way. Let the large one be the <strong>teacher</strong>. It answers questions, and the small one, the <strong>student</strong>, learns to give the same answers. That&rsquo;s called <strong>distillation</strong>.
        </p>
        <p>
          A label says: this is a 4. A teacher says: this is a 4 with 60%, but it could also be a 9. That&rsquo;s more. It tells the student which pictures are <em>similar</em>. That&rsquo;s the idea at least.
        </p>

        <LabFrame
          accent={BLUE}
          tryThis={<>What would you call this digit? Look at what the teacher thinks. Then turn up the temperature. Which digits become visible, and do they make sense?</>}
          insight={<>The label calls it a 4. The teacher&rsquo;s first choice is another one, but it gives the 4 a good chance as well. At a higher temperature, the small chances come forward. Behind the first choice, there&rsquo;s a whole table of similarities, which a plain label doesn&rsquo;t show.</>}
        >
          <TeacherOddsLab />
        </LabFrame>

        <CodeBlock setup={""} fromScratch={codeSoft} />
        <CodeOutput>{outSoft}</CodeOutput>
        <p>From the label, the student hears only &ldquo;more cat, less of everything else&rdquo;. From the teacher, it also hears that the lynx isn&rsquo;t so wrong and the truck is.</p>

        <PredictPrompt
          accent={BLUE}
          prompt={<>A tiny student with 1,210 weights gets 300 labelled digits. Or it gets 1,200 pictures <em>without</em> labels, and ten large networks tell it what they see. What helps the student most?</>}
          options={["The teacher’s odds, warmed up", "Having more pictures, whoever labels them", "Nothing helps, it’s too small"]}
          nudge="Locked in. The table separates the two effects."
        />

        <h2>Where does the gain come from?</h2>
        <Facts
          head={["The student learned from", "New digits right", "Varies by"]}
          nums={[1, 2]}
          rows={[...ROWS.map(([k, n]) => [n, share(S[k].right, 1), `± ${share(S[k].spread ?? 0, 1)}`]), [<b key="t">the teacher itself, {big(BIG.weights)} weights</b>, share(BIG.right, 1), "–"]]}
        />
        <p>
          The student gets as good as its teacher, with 159 times fewer weights. That&rsquo;s impressive. But look closely at the rows in the middle. The famous <em>odds</em> brought nothing here. The teacher&rsquo;s plain first choice was just as good, and with a high temperature it even got a little worse. The whole gain came from the 900 <strong>additional pictures</strong>, which nobody had labelled and which the teacher labelled for free.
        </p>
        <p>
          On larger tasks with many similar classes, others have found that the odds do help. But this is worth remembering: when somebody shows you a gain from distillation, ask what the student would have reached with the same number of examples and plain labels.
        </p>

        <h2>With language models</h2>
        <p>
          For language models, there&rsquo;s a simple form that needs no odds at all: let the large model answer 50,000 questions, and <Link href={`${R}/fine-tuning`} style={link}>fine-tune</Link> the small one on them. Many of the good small models were made that way.
        </p>
        <Facts
          head={["Works well if", "Beware"]}
          rows={[["the task is narrow: sorting, extracting, one kind of answer", "the student also takes over the teacher’s mistakes, and says them with the same confidence"], ["there are many real inputs without labels", "check the teacher’s answers, at least a sample"], ["the small model runs millions of times", "some providers forbid using their answers to train another model. Read the terms"]]}
        />

        <Quiz
          accent={BLUE}
          quick
          questions={[{
            q: <>Your teacher is right in 90% of the cases. Can the student get better than 90%?</>,
            options: ["Never, it only copies", "Yes, a little, because the teacher’s random mistakes partly cancel out for it", "Yes, if the temperature is high enough"],
            answer: 1,
            explain: <>If the teacher&rsquo;s mistakes don&rsquo;t follow a pattern, a small student can&rsquo;t learn them by heart and learns the rule behind them. In our table, the student was even a touch better. But <em>systematic</em> mistakes, it will learn faithfully.</>,
          }]}
        />

        <Backlinks items={[{ label: "Label smoothing", href: "/learn/nn-regularisation/label-smoothing" }, { label: "Very few pictures", href: "/learn/convolutional-networks/few-pictures" }]} />
      </div>

      <PrevNext prev={{ href: "/learn/large-language-models/fewer-bits", label: "Fewer bits" }} next={{ href: "/learn/large-language-models/many-readers", label: "Many readers at once" }} />
    </article>
  );
}
