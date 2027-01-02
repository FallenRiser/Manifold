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
  title: "Keep each writer together — Manifold",
  description:
    "A shuffled split puts every writer on both sides. Cutting the file into whole blocks of writers costs the network almost three points, and three nearest neighbours two. Five splits, three methods.",
};

const CORAL = "var(--c-neural)";
const R = "/learn/worked-on-my-desk-capstone";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
type M_ = { mean: number; starts: number[] };
const S = facts.split as unknown as Record<"shuffled" | "whole writers", Record<string, M_>>;
const codeSplit = `from sklearn.datasets import load_digits
from sklearn.neighbors import KNeighborsClassifier, NearestCentroid
import numpy as np

X, y = load_digits(return_X_y=True); X = X / 16
n, test = len(X), 599
def score(order):
    tr, te = order[:-test], order[-test:]
    return [m.fit(X[tr], y[tr]).score(X[te], y[te]) for m in (NearestCentroid(), KNeighborsClassifier(3))]

shuffled = [score(np.random.default_rng(s).permutation(n)) for s in range(5)]
blocks = [score(np.r_[0:a, a + test:n, a:a + test]) for a in (0, 300, 599, 900, 1198)]      # a piece of the file: about four whole people
print("                nearest mean   three nearest")
print(f"shuffled        {np.mean(shuffled, axis=0)[0]:12.1%}   {np.mean(shuffled, axis=0)[1]:13.1%}")
print(f"whole writers   {np.mean(blocks, axis=0)[0]:12.1%}   {np.mean(blocks, axis=0)[1]:13.1%}")

# How alike are neighbours in the file?
D = lambda i, j: np.sqrt(((X[i] - X[j]) ** 2).sum(axis=1)).mean()
rng = np.random.default_rng(0); i = rng.integers(0, n - 60, 40_000)
j = i + rng.integers(5, 60, len(i)); near = y[i] == y[j]
k = rng.integers(0, n, len(i)); far = (y[i] == y[k]) & (np.abs(i - k) > 300)
print(f"\\nsame digit, close together in the file: distance {D(i[near], j[near]):.2f},  far apart: {D(i[far], k[far]):.2f}")`;
const outSplit = `                nearest mean   three nearest
shuffled               89.7%           98.8%
whole writers          88.2%           96.9%

same digit, close together in the file: distance 1.87,  far apart: 2.28`;

export default function WholeWritersPage() {
  return (
    <article>
      <LessonHeader
        chips={["Capstone", "The job"]}
        title={<>Keep each writer together</>}
        intro={<>You shuffle the digits, set a third aside, and test. Tidy, as in every textbook. And three points too optimistic.</>}
      />

      <div className="lesson">
        <Letter act={1} page={4}>Will the machine ever meet a digit by somebody it has trained on?</Letter>
        <h2>The question behind the test</h2>
        <p>
          A test is supposed to say what will happen in use. So ask what&rsquo;s <strong>new</strong> in use. New digits? Yes. But above all, new <em>people</em>. The machine reads letters from the whole city, and practically none of these writers took part in the training.
        </p>
        <p>
          If you shuffle the 1,797 digits and split them, each of the 13 writers ends up on both sides. The network then gets tested on a 7 by somebody whose fourteen other 7s it knows by heart. That&rsquo;s a different, easier test.
        </p>

        <PredictPrompt
          accent={CORAL}
          prompt={<>Shuffled, the network gets {share(S.shuffled.network.mean)}. How much does it lose if whole writers are set aside?</>}
          options={["Nothing, digits are digits", "About three points", "About fifteen points"]}
          nudge="Locked in. The table below has five splits for each."
        />

        <h2>But who wrote what?</h2>
        <p>
          The file has no column with names. A dead end? No, look at the order. The digits were stored as they came in, form after form, person after person. So a piece of 599 digits <em>in a row</em> contains about four whole people. That can be checked: if it&rsquo;s true, the same digit must look more alike when it&rsquo;s close together in the file than when it&rsquo;s far apart.
        </p>
        <CodeBlock setup={""} fromScratch={codeSplit} />
        <CodeOutput>{outSplit}</CodeOutput>
        <p>It&rsquo;s true. Close together in the file means: the same hand.</p>

        <Facts
          head={["Right, mean of five splits", "Shuffled", "Whole writers", "Too optimistic by"]}
          nums={[1, 2, 3]}
          rows={([["network", "network with 64 units"], ["straight", "a straight classifier"], ["three nearest", "the three nearest digits"]] as const).map(([k, n]) => [n, share(S.shuffled[k].mean, 1), share(S["whole writers"][k].mean, 1), `${((S.shuffled[k].mean - S["whole writers"][k].mean) * 100).toFixed(1)} points`])}
        />
        <p>
          All three lose. That sounds like little, but think in mistakes: for the network, they <strong>double</strong>, from {((1 - S.shuffled.network.mean) * 100).toFixed(1)}% to {((1 - S["whole writers"].network.mean) * 100).toFixed(1)}%. From here on, only whole writers get set aside: the last 599 digits of the file. On those, the network of the first page reaches 93%.
        </p>

        <h2>Did that explain the first day?</h2>
        <p>
          No. Three points aren&rsquo;t seventy. It was a mistake that had to be cleared away first, so that we don&rsquo;t compare apples with pears. But an honest split only makes sure that the test asks about new <em>people</em>. That new digits come in through a <strong>different door</strong> than the old ones is something no split of the old data in the world can show you.
        </p>

        <Quiz
          accent={CORAL}
          quick
          questions={[{
            q: <>You predict from 20 X-rays per patient whether a bone is broken. How do you split?</>,
            options: ["Shuffle all pictures", "Whole patients on one side each, and if the hospital will be new as well, whole hospitals", "By date of the X-ray"],
            answer: 1,
            explain: <>Whatever will be new in use has to be new in the test. With 20 pictures of the same leg on both sides, the network only needs to recognise the leg.</>,
          }]}
        />

        <Redirect>What&rsquo;s the &ldquo;writer&rdquo; in your data? A customer, a machine, a day, a clinic? Is there a column for it? If not: does the order of the file give it away?</Redirect>
        <RuleStamp page="whole-writers" />
      </div>

      <PrevNext prev={{ href: "/learn/worked-on-my-desk-capstone/the-label-on-the-box", label: "The label on the box" }} next={{ href: "/learn/worked-on-my-desk-capstone/the-network", label: "The network on the desk" }} />
    </article>
  );
}
