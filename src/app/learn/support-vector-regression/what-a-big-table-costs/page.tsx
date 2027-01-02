import Link from "next/link";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { M, MathBlock } from "@/components/Math";
import { LabFrame } from "@/components/LabFrame";
import { PredictPrompt } from "@/components/PredictPrompt";
import { Quiz } from "@/components/Quiz";
import { Backlinks } from "@/components/Backlinks";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import facts from "@/data/secondFacts.json";
import { big, share } from "@/lib/say";
import { Facts } from "@/components/textDraw";
import { BigTableLab } from "@/components/labs/BigTableLab";

export const metadata = {
  title: "What a big table costs — Manifold",
  description:
    "Support vector regression on the clock: training and answering for 500 to 8,000 rows, against 300 landmarks and a straight line. Twice the rows take four times as long, and the shortcut is 46 times faster for a little accuracy.",
};

const BLUE = "var(--c-regression)";
const R = "/learn/support-vector-regression";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
type Row = { train: number; "answer 1000": number; off: number; kept: number };
const C = facts.clock as unknown as { rows: number[]; ways: Record<string, Row[]>; luck: number };
const [full, short] = Object.values(C.ways), last = C.rows.length - 1;
const codeLandmarks = `import numpy as np
from sklearn.kernel_approximation import Nystroem
from sklearn.linear_model import Ridge
from sklearn.pipeline import make_pipeline
from sklearn.svm import SVR

rng = np.random.default_rng(1)
X = rng.uniform(-1, 1, (1500, 6))
y = 3 * np.sin(2.5 * X[:, 0] * X[:, 1]) + X[:, 3] + rng.normal(0, 0.3, 1500)
old, new = slice(0, 1000), slice(1000, 1500)

exact = SVR(C=10, epsilon=0.2, gamma=0.6)
short = make_pipeline(Nystroem(gamma=0.6, n_components=100, random_state=0), Ridge(alpha=0.01))

for name, model in [("exact", exact), ("100 landmarks", short)]:
    model.fit(X[old], y[old])
    miss = np.sqrt(np.mean((model.predict(X[new]) - y[new]) ** 2))
    print(f"{name:14} off by {miss:.2f}")
print("rows the exact model keeps:", len(exact.support_), "of 1000")`;
const outLandmarks = `exact          off by 0.42
100 landmarks  off by 0.59
rows the exact model keeps: 612 of 1000`;

export default function BigTablePage() {
  return (
    <article>
      <LessonHeader
        chips={["Regression", "Practitioner"]}
        title={<>What a big table costs</>}
        intro={<>Twice the rows, four times the wait. And then every single answer takes longer too. When is the exact model still worth it?</>}
      />

      <div className="lesson">
        <h2>Where the time goes</h2>
        <p>
          A kernel model compares rows with rows. 1,000 rows make a million pairs, 10,000 rows a hundred million. So twice as many rows mean at least four times the work. You pay twice:
        </p>
        <ul>
          <li><strong>Once, for training.</strong> The solver goes through the pairs again and again until nothing moves any more.</li>
          <li><strong>For ever, for answering.</strong> Each new row is compared with every support vector the model has kept. And with more data it keeps more of them.</li>
        </ul>
        <PredictPrompt
          accent={BLUE}
          prompt={<>An SVR trains on 4,000 rows in {full[3].train.toFixed(1)} seconds. How long will it take for 40,000?</>}
          options={["About 20 seconds", "Several minutes", "Several hours"]}
          nudge="Locked in. Find out from the lab what happens each time the rows double. 40,000 is a bit more than three doublings."
        />
        <LabFrame
          accent={BLUE}
          tryThis={<>Double the rows step by step. By how much does each bar grow? Then compare the misses. What do you give up with the short cut?</>}
          insight={<>From 4,000 to 8,000 rows, the exact model goes from {full[3].train.toFixed(1)} to {full[last].train.toFixed(1)} seconds, four times as long. The short cut takes {short[last].train.toFixed(2)} seconds. It misses by {short[last].off.toFixed(2)} instead of {full[last].off.toFixed(2)}, and {C.luck.toFixed(1)} is pure noise that nobody can predict.</>}
        >
          <BigTableLab />
        </LabFrame>
        <p>
          So 40,000 rows, ten times 4,000, take roughly a hundred times {full[3].train.toFixed(1)} seconds. That&rsquo;s three minutes. A million rows would need more than a day, if the memory held out.
        </p>

        <h2>The short cut</h2>
        <p>
          Don&rsquo;t compare each row with all others. Pick a few hundred rows as <strong>landmarks</strong>, and describe every row by how similar it is to each landmark. Now you have an ordinary table with a few hundred columns, and an ordinary straight-line model is enough.
        </p>
        <p>
          That&rsquo;s the Nystr&ouml;m method. Why it works, and a second way to do it, is explained where the problem is even more pressing, on <Link href="/learn/kernel-ridge-regression/scaling-krr-to-large-n" style={link}>Scaling KRR to large n</Link>.
        </p>
        <CodeBlock fromScratch={codeLandmarks} />
        <CodeOutput>{outLandmarks}</CodeOutput>

        <h2>The bill nobody thinks of</h2>
        <p>Training happens once a week. Answering happens all day. So look at the second number too:</p>
        <Facts
          head={["Rows", "Support vectors kept", "1,000 answers, exact", "1,000 answers, landmarks"]}
          nums={[0, 1, 2, 3]}
          rows={C.rows.map((n, i) => [big(n), big(full[i].kept), `${Math.round(full[i]["answer 1000"])} ms`, `${Math.round(short[i]["answer 1000"])} ms`])}
        />
        <p>
          The exact model gets slower with every row you give it, because it keeps about {Math.round((100 * full[last].kept) / C.rows[last])} in 100 of them. The other one always asks 300 landmarks. (I measured on a single core of an ordinary computer. Yours has other numbers. The <em>pattern</em> stays.)
        </p>

        <h2>Which one, when?</h2>
        <Facts
          head={["Your table", "Take"]}
          rows={[
            ["up to about 5,000 rows", "the exact SVR. You wait a few seconds and get the best result"],
            ["5,000 to 50,000", "tune on a tenth of the rows, then train the exact one once. Or use landmarks if answers must be fast"],
            ["more than that", <>landmarks, or a model that was made for large tables, such as <Link key="b" href="/learn/boosting" style={link}>boosting</Link></>],
          ]}
        />
        <Callout color={BLUE} title={<>A wider free zone makes the model smaller</>}>
          Before you change the method, look at &epsilon;. Points inside the tube aren&rsquo;t kept, so a wider tube makes every answer faster. How far you can go is on <Link href="/learn/support-vector-regression/how-big-a-miss-is-free" style={link}>How big a miss is free?</Link>
        </Callout>

        <Quiz
          accent={BLUE}
          questions={[
            { q: "Training takes 10 seconds on 5,000 rows. About how long on 20,000?", options: ["40 seconds", "160 seconds", "10 seconds"], answer: 1, explain: "Four times as many rows are sixteen times as many pairs. 16 · 10 = 160 seconds, and often a little more." },
            { q: "Why does an exact SVR answer more slowly after you’ve trained it on more data?", options: ["It keeps more support vectors, and each answer asks all of them", "The kernel gets more complicated", "The computer gets warm"], answer: 0, explain: "The model is its support vectors. With noisy data, their number grows along with the table." },
            { q: "With 300 landmarks the error stops falling after 4,000 rows, but the exact model still improves. Why?", options: ["Bad luck", "300 landmarks can only draw curves of limited detail. More rows can’t change that", "Ridge is a bad model"], answer: 1, explain: "In the lab, the short cut stays at 0.38 from 4,000 rows on. More landmarks would lower it again, for more time." },
          ]}
        />
        <Backlinks label="Builds on" items={[{ label: "Solving the QP: SMO", href: "/learn/support-vector-regression/solving-the-qp-smo" }, { label: "The computational cost (kernel ridge)", href: "/learn/kernel-ridge-regression/the-computational-cost" }]} />
      </div>

      <PrevNext prev={{ href: "/learn/support-vector-regression/by-hand", label: "Support vector regression by hand" }} next={{ href: "/learn/support-vector-regression/when-to-use-svr", label: "When to use SVR" }} />
    </article>
  );
}
