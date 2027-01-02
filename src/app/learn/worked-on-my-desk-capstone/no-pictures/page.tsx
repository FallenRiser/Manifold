import Link from "next/link";
import { M, MathBlock } from "@/components/Math";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { PredictPrompt } from "@/components/PredictPrompt";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { Quiz } from "@/components/Quiz";
import { Backlinks } from "@/components/Backlinks";
import facts from "@/data/deskFacts.json";
import { big, share } from "@/lib/say";
import { Facts } from "@/components/textDraw";
import { WardScaleLab } from "@/components/labs/WardScaleLab";
import { Letter, Redirect, RuleStamp } from "@/components/capstone/postoffice";

export const metadata = {
  title: "Far: no pictures at all — Manifold",
  description:
    "The same fault in a table: a tumour classifier whose columns are scaled with each batch's own mean instead of the stored one falls from 97% to 54% on a ward with many sick patients, and lengths in centimetres cost as much. Real data, ten splits.",
};

const CORAL = "var(--c-neural)";
const R = "/learn/worked-on-my-desk-capstone";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const Q = facts.cells as unknown as Record<string, number>;
const codeBatch = `from sklearn.datasets import load_breast_cancer
from sklearn.linear_model import LogisticRegression
import numpy as np

X, y = load_breast_cancer(return_X_y=True); y = 1 - y                     # 1: malignant
rng = np.random.default_rng(0); p = rng.permutation(len(y)); tr, te = p[:380], p[380:]
mean, spread = X[tr].mean(axis=0), X[tr].std(axis=0)                      # belongs to the model
model = LogisticRegression(max_iter=1000).fit((X[tr] - mean) / spread, y[tr])

def ward(sick):                                                           # twenty patients, a given number of them sick
    i = np.r_[rng.choice(te[y[te] == 1], sick, replace=False), rng.choice(te[y[te] == 0], 20 - sick, replace=False)]
    return X[i], y[i]
print("sick of 20   scaled with the stored numbers   scaled with the batch's own")
for sick in [1, 7, 13, 18]:
    a, b = [], []
    for _ in range(60):
        Z, t = ward(sick)
        a.append(model.score((Z - mean) / spread, t)); b.append(model.score((Z - Z.mean(axis=0)) / (Z.std(axis=0) + 1e-9), t))
    print(f"{sick:10}   {np.mean(a):30.0%}   {np.mean(b):27.0%}")`;
const outBatch = `sick of 20   scaled with the stored numbers   scaled with the batch's own
         1                             100%                           68%
         7                              98%                           97%
        13                              96%                           80%
        18                              95%                           52%`;

export default function NoPicturesPage() {
  return (
    <article>
      <LessonHeader
        chips={["Capstone", "Somewhere else"]}
        title={<>Far: no pictures at all</>}
        intro={<>A hospital, 569 patients, 30 measurements each. No pen, no pixel, no field. And the same fault, letter for letter.</>}
      />

      <div className="lesson">
        <Letter act={6} page={23}>Can you recognise it when nothing reminds you of it?</Letter>
        <h2>Another trade, another fault?</h2>
        <p>
          The data is real and comes with scikit-learn: 569 tumours, 30 numbers for each, such as the size and roughness of the cells. A straight classifier says whether a tumour is malignant. In the test, it&rsquo;s right in {share(Q["scaled with the stored numbers"])} of the cases. Before the training, each column was <strong>scaled</strong>: minus the mean, divided by the spread, as one does.
        </p>
        <p>
          In use, the results come from the laboratory in batches of 20 patients. The program scales each batch, minus the mean, divided by the spread, as one does. Then comes the model.
        </p>

        <PredictPrompt
          accent={CORAL}
          prompt={<>Stop. Read the last paragraph again. Where&rsquo;s the fault?</>}
          options={["20 patients are too few for a classifier", "It’s scaled with the batch’s mean, not with the one from training", "There’s no fault"]}
          nudge="Locked in. Try both in the lab."
        />

        <LabFrame
          accent={CORAL}
          tryThis={<>Leave it at 40% sick and compare both ways of scaling. Do you see a difference? Then move the share up to 90%, and down to 5%. What does the line do? Who gets the wrong diagnosis?</>}
          insight={<>With a mixture as in training, you notice practically nothing. That&rsquo;s why such a fault passes every test on the desk. On a ward full of sick people, &ldquo;sick&rdquo; is the average there, and so whoever is average counts as healthy.</>}
        >
          <WardScaleLab />
        </LabFrame>

        <CodeBlock setup={""} fromScratch={codeBatch} />
        <CodeOutput>{outBatch}</CodeOutput>

        <h2>The same thing on the real data</h2>
        <Facts
          head={["In use", "Right, ten splits"]}
          nums={[1]}
          rows={Object.entries(Q).filter(([k]) => !["patients", "sick"].includes(k)).map(([k, v]) => [k, share(v)])}
        />
        <p>
          The last line is another old acquaintance: a laboratory delivers lengths in centimetres instead of millimetres. That&rsquo;s &ldquo;numbers divided by 16 twice&rdquo;, only in a white coat.
        </p>

        <h2>Translate</h2>
        <Facts
          head={["At the post office", "In the hospital"]}
          rows={[
            ["the recipe on the box", "mean and spread of the 30 columns"],
            ["0.305, the ink", "60 stored numbers"],
            ["resize(8, 8)", "scale(batch), one line that fits and is wrong"],
            ["93% on the desk", `${share(Q["scaled with the stored numbers"])} in the test`],
            ["always says 4", "calls sick people healthy, because they’re average on their ward"],
            ["size of the crop in the evening", "mean of the columns in each batch"],
          ]}
        />
        <p>
          This fault has a hundred faces. Text that was turned into lower case in training and isn&rsquo;t in use. A list of kinds that gets a new order. Missing values that were filled with the mean of all, and later with 0. Always the same: <strong>something was worked out from the training data, and that something wasn&rsquo;t stored with the model.</strong>
        </p>

        <Quiz
          accent={CORAL}
          quick
          questions={[{
            q: <>In a pipeline there&rsquo;s <code>scaler.fit_transform(new_data)</code> followed by <code>model.predict(...)</code>. What&rsquo;s wrong?</>,
            options: ["Nothing, that’s the usual way", "fit works out a new mean and a new spread from the new data. It has to be transform, with the stored scaler", "The order is wrong"],
            answer: 1,
            explain: <>Three letters too many. Put the scaler and the model into one <Link href="/learn/data-workflow" style={link}>pipeline</Link> object and store them together. Then nobody can write this line any more.</>,
          }]}
        />

        <Redirect>Search your own code for <code>fit</code>. Does it occur anywhere after the training? Each such place is a candidate for this morning at the post office.</Redirect>
        <RuleStamp page="no-pictures" />
      </div>

      <PrevNext prev={{ href: "/learn/worked-on-my-desk-capstone/photos", label: "Near: photos of digits" }} next={{ href: "/learn/worked-on-my-desk-capstone/takeaways", label: "What to take with you" }} />
    </article>
  );
}
