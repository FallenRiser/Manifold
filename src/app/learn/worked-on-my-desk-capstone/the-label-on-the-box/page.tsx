import Link from "next/link";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { PredictPrompt } from "@/components/PredictPrompt";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { Quiz } from "@/components/Quiz";
import { Backlinks } from "@/components/Backlinks";
import facts from "@/data/deskFacts.json";
import { big, share } from "@/lib/say";
import { Facts } from "@/components/textDraw";
import { Letter, Redirect, RuleStamp } from "@/components/capstone/postoffice";

export const metadata = {
  title: "The label on the box — Manifold",
  description:
    "First contact with the digits: 1,797 pictures of 8 by 8, 13 writers, and a short text that says how they were prepared. What the numbers show about it: every digit fills the height, the edges are empty, 30.5% ink.",
};

const CORAL = "var(--c-neural)";
const R = "/learn/worked-on-my-desk-capstone";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const S = facts.split as unknown as { counts: number[]; columns: number[]; rows: number[]; ink: number };
const codeLook = `from sklearn.datasets import load_digits
import numpy as np

digits = load_digits()
X, y = digits.data / 16, digits.target                      # 64 numbers from 0 to 1 for each digit
print(X.shape, " each digit occurs", np.bincount(y).min(), "to", np.bincount(y).max(), "times")

text = digits.DESCR
start = text.index("From a\\ntotal of"); print(text[start:text.index("This reduces")].replace("\\n", " "))

P = X.reshape(-1, 8, 8)
print("\\nmean ink in each column:", P.mean(axis=(0, 1)).round(2))
print("mean ink in each row:   ", P.mean(axis=(0, 2)).round(2))
rows_used = (P.max(axis=2) > 0).sum(axis=1)
print("digits that reach from the top row to the bottom row:", f"{(rows_used == 8).mean():.0%}")
print("ink overall:", round(X.mean(), 3))`;
const outLook = `(1797, 64)  each digit occurs 174 to 183 times
From a total of 43 people, 30 contributed to the training set and different 13 to the test set. 32x32 bitmaps are divided into nonoverlapping blocks of 4x4 and the number of on pixels are counted in each block. This generates an input matrix of 8x8 where each element is an integer in the range 0..16. 

mean ink in each column: [0.   0.1  0.49 0.61 0.61 0.48 0.15 0.01]
mean ink in each row:    [0.28 0.35 0.28 0.31 0.32 0.27 0.31 0.3 ]
digits that reach from the top row to the bottom row: 100%
ink overall: 0.305`;

export default function LabelOnTheBoxPage() {
  return (
    <article>
      <LessonHeader
        chips={["Capstone", "The job"]}
        title={<>The label on the box</>}
        intro={<>The data comes with a description. Hardly anybody reads it. It contains the solution to act 2.</>}
      />

      <div className="lesson">
        <Letter act={1} page={3}>What was done to these digits before you got them?</Letter>
        <h2>Open the box</h2>
        <p>Every project begins with the same three questions: What is one row? Where does it come from? What has already been done to it? The first one is quickly answered: one row is one digit, 8 by 8 pixels, each with a number from 0 to 16 for how much ink there is.</p>
        <CodeBlock setup={""} fromScratch={codeLook} />
        <CodeOutput>{outLook}</CodeOutput>

        <h2>Now read the text slowly</h2>
        <p>
          It&rsquo;s easy to skim over it: a form from the 1990s, 43 people, <em>&ldquo;normalized bitmaps&rdquo;</em>. Then: 32 by 32 pixels, cut into blocks of 4 by 4, and in each block the <strong>number of pixels with ink</strong> is counted.
        </p>
        <p>So these digits aren&rsquo;t small photos. They&rsquo;re the result of a recipe with several steps:</p>
        <ol>
          <li>Somebody wrote on a form, in a printed field.</li>
          <li>A program found the digit, cut it out and brought it to a standard size: 32 by 32, black or white, nothing in between.</li>
          <li>Blocks of 4 by 4 were counted. That&rsquo;s why the numbers go from 0 to 16.</li>
        </ol>
        <p>Whoever wants to use this network has to do <strong>exactly the same</strong> to each new digit. It says so on the box. It doesn&rsquo;t say &ldquo;careful&rdquo;, though.</p>

        <PredictPrompt
          accent={CORAL}
          prompt={<>The mean ink in the first and in the last column is practically 0. In the rows, it&rsquo;s about 0.3 everywhere. What does that tell you?</>}
          options={["People write in the middle", "Every digit was scaled so that it fills the full height, and centred from left to right", "The scanner was dirty"]}
          nudge="Locked in. Look at the output once more."
        />

        <h2>What the numbers give away</h2>
        <Facts
          head={["What you see", "What must have happened"]}
          rows={[
            ["every row has about equally much ink, the top one as much as the middle one", "each digit was scaled to the full height"],
            ["left and right columns are empty", "the shape was kept and centred; digits are narrower than tall"],
            [`${(S.ink * 100).toFixed(1)}% ink on average`, "fairly thick strokes in relation to the size"],
            ["every digit occurs about 180 times", "people were asked to write, these aren’t real letters"],
          ]}
        />
        <p>
          The last row is a trap in itself. In real codes, digits aren&rsquo;t equally frequent. For our network, that&rsquo;s fine, since it judges single digits. But remember it when it comes to counting mistakes.
        </p>

        <h2>And who wrote them?</h2>
        <p>
          The text names 43 people, 30 for training and 13 for the test. What comes with scikit-learn is only the <strong>test part</strong>: 1,797 digits by 13 people, so nearly 140 from each. Remember this number. On the next page, it&rsquo;ll cost us three points.
        </p>

        <Quiz
          accent={CORAL}
          quick
          questions={[{
            q: <>You get a table with the column &ldquo;income&rdquo;, and its mean is 0.00 and its spread 1.00. What do you ask before you train?</>,
            options: ["Whether there are more columns", "With which mean and which spread it was scaled, because you’ll need exactly those two numbers for every new customer", "Nothing, scaled data is good data"],
            answer: 1,
            explain: <>Somebody has already done something to it. If the two numbers are lost, no new customer can ever be put in rightly. That&rsquo;s this capstone in one table column, and we&rsquo;ll meet it again <Link href={`${R}/no-pictures`} style={link}>on page 23</Link>.</>,
          }]}
        />

        <Redirect>Take a data set you&rsquo;ve worked with and write down every step it had gone through before you saw it. Scaled? Cropped? Cleaned of outliers? By hand? Each of these steps will have to be done in use as well, by whom?</Redirect>
        <RuleStamp page="the-label-on-the-box" />
      </div>

      <PrevNext prev={{ href: "/learn/worked-on-my-desk-capstone/the-sorting-office", label: "How a letter finds its town" }} next={{ href: "/learn/worked-on-my-desk-capstone/whole-writers", label: "Keep each writer together" }} />
    </article>
  );
}
