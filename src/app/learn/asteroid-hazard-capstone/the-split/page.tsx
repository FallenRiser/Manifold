import { Backlinks } from "@/components/Backlinks";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { LabFrame } from "@/components/LabFrame";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { PredictPrompt } from "@/components/PredictPrompt";
import { SplitLeakLab } from "@/components/labs/SplitLeakLab";
import { AnalystQuestion, TransferBox, PlaybookRule } from "@/components/capstone/pedagogy";
import { NEO_MODEL_SETUP } from "@/lib/neoSetup";

export const metadata = {
  title: "The split: the leakage trap — Manifold",
  description:
    "The same models on two splits. When an asteroid may sit in both training and test, the forest gains 0.088 it didn't earn, and the simple models gain nothing. Predict who profits, then switch the split.",
};

const SPACE = "var(--c-space)";

export default function TheSplitPage() {
  return (
    <article>
      <LessonHeader
        chips={["Capstone", "Act 4 · Lock the harness"]}
        title={<>The split: the leakage trap</>}
        intro={<>Rows repeat, so a leak is possible. Does it change anything? Here’s the experiment you left open at the end of act 3.</>}
      />

      <div className="lesson">
        <AnalystQuestion>Could my test set contain things my model has already met, and how much would that be worth to it?</AnalystQuestion>

        <h2>What a shuffle assumes</h2>
        <p>
          <code>train_test_split</code> shuffles rows and deals them into two piles. That’s fair if every row is a new
          thing. Ours aren’t. One asteroid has up to 43 rows, all with the same size and the same flag. Shuffle them, and at
          test time the model may be looking at a rock it already knows by its size.
        </p>
        <p>
          The other way is a <strong>grouped split</strong>. It deals out whole asteroids, so every rock in the test is new.
        </p>
        <PredictPrompt
          accent={SPACE}
          prompt={<>Train the same five models on both splits. Who gains most from the leaky one?</>}
          options={["The simple ones: the size rule and logistic regression", "The flexible ones: the forest and boosting", "All of them, about equally"]}
          nudge="Locked in. Switch the split below and watch the bars."
        />
        <LabFrame
          accent={SPACE}
          tryThis={<>Start on the random split and count the asteroids that sit on both sides. Then switch, and see whose score falls.</>}
          insight={<>Only the flexible models fall. To cheat, you have to be able to remember, and a forest has room to remember every rock it has seen. The size rule has nowhere to put a memory.</>}
        >
          <SplitLeakLab />
        </LabFrame>

        <h2>Try it yourself</h2>
        <p>
          The next cell trains one strong model twice. The only difference is how the test set was chosen. It takes a few
          seconds.
        </p>
        <CodeBlock fromScratch={codeSplit} setup={NEO_MODEL_SETUP} />
        <CodeOutput>{outSplit}</CodeOutput>

        <Callout color={SPACE} title={<>The leak pays the models you’d like to win</>}>
          On the random split the forest leads with 0.566. On asteroids it has never met, it gets 0.478. Trust the first
          number and you’d promise 0.088 that isn’t there. And notice how it feels: the leak shows up as{" "}
          <em>good news</em>. Nobody goes looking for a bug when the score is high.
        </Callout>

        <p>
          So the harness is locked. PR-AUC, on a quarter of the asteroids that no model touches: 22,660 flybys by 6,856
          rocks.
        </p>

        <Backlinks label="Go deeper" items={[{ href: "/learn/model-selection/when-data-isnt-iid", label: "When your data isn't i.i.d." }, { href: "/learn/data-workflow/the-many-faces-of-leakage", label: "The many faces of leakage" }]} />

        <TransferBox>
          If something fills more than one row, split by that thing: patients, customers, documents, cameras. If your rows
          have a time, train on the past and test on the future. And if the flexible models suddenly tower over the simple
          ones, look for a leak before you celebrate.
        </TransferBox>

        <PlaybookRule n={11}>
          <strong>Split by the thing, not by the row.</strong> And measure what the lazy split would have given you, so you
          know what you turned down.
        </PlaybookRule>

        <PrevNext
          prev={{ href: "/learn/asteroid-hazard-capstone/metrics", label: "Choose the metric by cost" }}
          next={{ href: "/learn/asteroid-hazard-capstone/baselines", label: "Baselines: the number to beat" }}
        />
      </div>
    </article>
  );
}

const codeSplit = `from sklearn.model_selection import train_test_split
from sklearn.ensemble import HistGradientBoostingClassifier

rows = np.arange(len(X))
splits = {
    "shuffled rows": train_test_split(rows, test_size=0.25, stratify=y, random_state=0),
    "whole asteroids": next(GroupShuffleSplit(test_size=0.25, random_state=0).split(X, y, groups=df["id"])),
}
for name, (tr, te) in splits.items():
    shared = set(df["id"].iloc[tr]) & set(df["id"].iloc[te])
    model = HistGradientBoostingClassifier(random_state=0).fit(X[tr], y[tr])
    score = average_precision_score(y[te], model.predict_proba(X[te])[:, 1])
    print(f"{name:16} on both sides: {len(shared):6,} asteroids    PR-AUC {score:.3f}")`;

const outSplit = `shuffled rows    on both sides: 10,225 asteroids    PR-AUC 0.520
whole asteroids  on both sides:      0 asteroids    PR-AUC 0.472`;
