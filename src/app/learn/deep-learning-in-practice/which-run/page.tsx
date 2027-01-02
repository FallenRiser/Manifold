import Link from "next/link";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { PredictPrompt } from "@/components/PredictPrompt";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { Quiz } from "@/components/Quiz";
import { Backlinks } from "@/components/Backlinks";
import Ru from "@/data/more/runs.json";
import { big, share } from "@/lib/say";
import { Facts } from "@/components/textDraw";
import { RunNotebookLab } from "@/components/labs/RunNotebookLab";

export const metadata = {
  title: "Which run was that? — Manifold",
  description:
    "Experiment tracking without any special tool: what to write down for every run, why you change one thing at a time, how large luck is, and a notebook of ten real runs in which only one change mattered.",
};

const CORAL = "var(--c-neural)";
const R = "/learn/deep-learning-in-practice";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
type Run = { step: number; width: number; batch: number; rows: string; start: number; right: number; fresh: number };
const D = Ru as unknown as { runs: Run[]; "same settings": Record<string, number>; sixty: Record<string, number>; "checked on": number; "fresh rows": number };
const L = D["same settings"], S = D.sixty, R1 = D.runs;
const codeNote = `import json, hashlib, time
import numpy as np

notebook = []                                        # in real life: a file, one line for each run

def note(settings, rows, score):
    stamp = hashlib.sha256(rows.tobytes()).hexdigest()[:8]        # a fingerprint of the data
    notebook.append({"run": len(notebook) + 1, **settings, "rows": stamp, "right": score})

rows = np.arange(12.0).reshape(4, 3)
note({"step": 0.1, "width": 32, "start": 0}, rows, 0.747)
note({"step": 0.1, "width": 128, "start": 0}, rows, 0.753)
rows[2, 1] = 99                                      # somebody "only" repaired one number
note({"step": 0.1, "width": 128, "start": 0}, rows, 0.933)

for line in notebook:
    print(json.dumps(line))

a, b = notebook[1], notebook[2]
print("changed between 2 and 3:", [k for k in a if a[k] != b[k] and k not in ("run", "right")])`;
const outNote = `{"run": 1, "step": 0.1, "width": 32, "start": 0, "rows": "3cdb8485", "right": 0.747}
{"run": 2, "step": 0.1, "width": 128, "start": 0, "rows": "3cdb8485", "right": 0.753}
{"run": 3, "step": 0.1, "width": 128, "start": 0, "rows": "cf1990ee", "right": 0.933}
changed between 2 and 3: ['rows']`;

export default function WhichRunPage() {
  return (
    <article>
      <LessonHeader
        chips={["Deep learning in practice", "Practitioner"]}
        title={<>Which run was that?</>}
        intro={<>Last week you had 95%. Today, with the same program, it&rsquo;s 93%, and you can&rsquo;t remember what was different. Everybody has been there. Ten lines of code prevent it.</>}
      />

      <div className="lesson">
        <h2>A real notebook</h2>
        <p>
          I trained a small network on digits ten times and tinkered in between, as one does: a larger step, a wider net, a smaller batch. In the middle, I also noticed that some labels in the first export were wrong, and cleaned them. Here&rsquo;s the notebook.
        </p>
        <PredictPrompt
          accent={CORAL}
          prompt={<>Run 1 had {share(R1[0].right, 1)}, the best one {share(Math.max(...R1.map((r) => r.right)), 1)}. In between, step size, width, batch, labels and starting point were changed. How many of these changes really mattered for the better?</>}
          options={["Nearly all, a little each", "Two or three", "One"]}
          nudge="Locked in. Find pairs of runs in the lab that differ in one thing only."
        />
        <LabFrame
          accent={CORAL}
          tryThis={<>First compare run 1 with run 7. What did it? You can&rsquo;t tell. Then look for pairs with only one difference: 3 and 4, 4 and 5, 4 and 7, 4 and 9.</>}
          insight={<>Cleaning the labels brought {((R1[3].right - R1[2].right) * 100).toFixed(0)} points. The width made no difference at all, the start up to {((L.to - L.from) * 100).toFixed(0)} points by itself. And the tiny batches did harm. Without the notebook, I&rsquo;d have told everybody about my wide network.</>}
        >
          <RunNotebookLab />
        </LabFrame>

        <h2>What belongs in a line</h2>
        <Facts
          head={["Write down", "Because"]}
          rows={[
            ["all settings, also those you didn’t touch", "the default may change with the next version of a library"],
            ["the version of the code", "if you use git: the short code of the commit, and whether anything was unsaved"],
            ["a fingerprint of the data", "“the same file” is the most common lie in this trade"],
            ["the seed", "so that you can repeat it, and see how large luck is"],
            ["the score on the checking rows, and the curve", "a single number hides that it was still rising"],
            ["one sentence: what did you want to find out?", "in three weeks, that’s the only thing you won’t be able to reconstruct"],
          ]}
        />
        <p>
          All of it can be written by the program itself, except for the last one. Do that from the very first run on. A person who has to write it by hand stops after the fourth.
        </p>
        <CodeBlock setup={""} fromScratch={codeNote} />
        <CodeOutput>{outNote}</CodeOutput>
        <p>
          The fingerprint is a sum over all bytes of the data. If a single number changes, the whole fingerprint changes. In line three, it gives away what was really different, though the settings look the same.
        </p>

        <h2>One thing at a time?</h2>
        <p>
          If you want to know <em>why</em> something works: yes. Change one thing, repeat it with a few starts, compare. If you only want the best result, change everything at once and draw the settings at random, as in <Link href="/learn/optimisation/tuning" style={link}>tuning with ten tries</Link>. That finds good values faster, but it won&rsquo;t tell you the reason. Decide beforehand which of the two you&rsquo;re doing.
        </p>

        <h2>The best of many is a little lucky</h2>
        <p>
          With the same settings and twelve different starts, the scores ran from {share(L.from)} to {share(L.to)}. So the winner of a long list owes a part of its lead to luck. Here the part was small: of 60 runs with random settings, the best showed {share(S["best looks like"], 1)} on the {D["checked on"]} checking rows and has {share(S["best is"], 1)} on {big(D["fresh rows"])} fresh ones. With fewer checking rows or more runs, the gap grows. So the last word always belongs to rows that weren&rsquo;t used for choosing.
        </p>
        <Callout color={CORAL} title={<>Which tool?</>}>
          A text file with one line for each run is enough to begin with, and it still opens in ten years. As soon as several people work together or the runs last for days, a proper tool pays off: it draws the curves, compares runs and keeps the files. MLflow, Weights &amp; Biases, Aim and TensorBoard do roughly the same thing. What matters is that no run goes unrecorded.
        </Callout>

        <Quiz
          accent={CORAL}
          questions={[
            { q: "You changed the step size and the data, and the score rose by 6 points. What do you know?", options: ["The step size was the reason", "That the two together helped. Not which of them", "Nothing at all"], answer: 1, explain: "Undo one of them and run again. Then you know. That’s one more run, and it saves you from telling a wrong story." },
            { q: "Two runs with equal settings and different starts gave 94% and 96%. A new idea gives 95.5%. What now?", options: ["Take it, it’s better than 94%", "Repeat both several times. The difference is within the luck of the start", "Drop it, it’s worse than 96%"], answer: 1, explain: "A single run each can’t decide this. Five starts of each will show whether the averages differ by more than their spread." },
            { q: "Why a fingerprint of the data and not just the file name?", options: ["It’s shorter", "The name stays the same when the content changes", "File names are secret"], answer: 1, explain: "Files get repaired, sorted anew, exported again. The name says nothing about it. The fingerprint changes with every single byte." },
          ]}
        />
        <Backlinks label="Goes with" items={[{ label: "The same result twice", href: `${R}/the-same-twice` }, { label: "A fair race", href: "/learn/optimisation/a-fair-race" }]} />
      </div>

      <PrevNext prev={{ href: "/learn/deep-learning-in-practice/the-same-twice", label: "The same result twice" }} next={{ href: "/learn/deep-learning-in-practice/choosing-the-optimiser", label: "Choosing the optimiser" }} />
    </article>
  );
}
