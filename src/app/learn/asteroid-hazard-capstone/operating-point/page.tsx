import { Backlinks } from "@/components/Backlinks";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { LabFrame } from "@/components/LabFrame";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { PredictPrompt } from "@/components/PredictPrompt";
import { Quiz } from "@/components/Quiz";
import { NeoCutoffLab } from "@/components/labs/NeoCutoffLab";
import { AnalystQuestion, TransferBox, PlaybookRule } from "@/components/capstone/pedagogy";
import { NEO_ROCK_SETUP } from "@/lib/neoSetup";

export const metadata = {
  title: "Choosing the operating point — Manifold",
  description:
    "The model gives every asteroid a score, and somebody has to say where “look at this one” starts. Put a price on a miss, find the cheapest cut-off on the training asteroids, then use it once on the test.",
};

const SPACE = "var(--c-space)";

export default function OperatingPointPage() {
  return (
    <article>
      <LessonHeader
        chips={["Capstone", "Act 5 · Model, rung by rung"]}
        title={<>Choosing the operating point</>}
        intro={<>A score isn’t a decision. Somebody has to say where “look at this one” starts, and that’s a question about money and time, not about models.</>}
      />

      <div className="lesson">
        <AnalystQuestion>The model gives a number between 0 and 1. Where do I draw the line, and who decides?</AnalystQuestion>

        <h2>Nobody chose 0.5</h2>
        <p>
          Call <code>model.predict()</code> and you get a cut-off of 0.5. That’s only right if a miss and a false alarm cost
          the same. In act 4 you said that a miss is far worse. So put a price on it: how many hours on harmless rocks would
          you spend to avoid missing one hazardous one?
        </p>
        <PredictPrompt
          accent={SPACE}
          prompt={<>Say a miss costs as much as 10 false alarms. Where will the cheapest cut-off be?</>}
          options={["Far below 0.5", "About 0.5", "Far above 0.5"]}
          nudge="Locked in. Set the price below and look for the lowest point of the curve."
        />
        <LabFrame
          accent={SPACE}
          tryThis={<>Start at 0.5 with a price of 10. Find the cheapest cut-off by hand, then try prices of 1 and 50. When you’ve settled on one, use it on the test asteroids.</>}
          insight={<>The dearer a miss, the lower the line. At a price of 1 it sits near a half. At 10 it’s down at 0.05, and at 50 the model flags most of the big rocks to be safe. The bottom of the curve is wide, so being a little off costs hardly anything. The model never changed. Only the price did.</>}
        >
          <NeoCutoffLab />
        </LabFrame>

        <h2>Choose it where it can’t flatter you</h2>
        <p>
          A cut-off is a setting, like the depth of a tree. If you choose it on the test asteroids, their score stops being a
          fair one. So the cell below scores each training rock with a model that never saw it, picks the line there, and only
          then meets the test. The aim is to catch 90% of the hazards.
        </p>
        <CodeBlock fromScratch={codeCut} setup={NEO_ROCK_SETUP} />
        <CodeOutput>{outCut}</CodeOutput>
        <p>
          We aimed at 90% and got 89.8% on rocks nobody had touched. That’s what an honest choice looks like: near, and not
          exact. And here’s what the whole project was worth, in the only unit an analyst cares about. To catch as many
          hazards, “flag the biggest” raises <strong>1,620</strong> false alarms. This model raises <strong>846</strong>.
        </p>

        <Callout color={SPACE} title={<>The line is a policy</>}>
          Next year there may be more analysts, or fewer. You won’t need a new model for that, only a new line. So write the
          cut-off down with its reason, keep it out of the code, and let the people who pay for the mistakes move it.
        </Callout>

        <Quiz
          title="Act 5 checkpoint"
          accent={SPACE}
          questions={[
            { q: <>Three strong models agree on the same mediocre score. What does that prove?</>, options: ["You’ve reached the limit of the data", "You’ve reached the limit of these features", "You need a stronger model"], answer: 1, explain: <>They all saw the same columns. Change what a row knows, and the limit may move a long way. Ours went from 0.48 to 0.71 with one column.</> },
            { q: <>You try 40 cut-offs on the test set and report the best. What’s wrong?</>, options: ["Nothing. The model didn’t change", "The score now fits those test rows and will disappoint on new ones", "Forty is too few"], answer: 1, explain: <>Choosing is a kind of fitting. Choose on held-back training data, and use the test once.</> },
            { q: <>For a spam filter, losing a real mail is far worse than letting some spam through. Where does the cut-off for “spam” go?</>, options: ["Low, to catch everything", "High, so that it only flags what it’s sure of", "At 0.5"], answer: 1, explain: <>It’s the asteroids turned around. Here the false alarm is the expensive mistake, so you flag only when the score is high.</> },
          ]}
        />

        <Backlinks label="Go deeper" items={[{ href: "/learn/evaluation/cost-sensitive-thresholds", label: "Cost-sensitive thresholds" }]} />

        <TransferBox>
          Ask the people who’ll use your model for one number: how many false alarms would they accept to avoid one miss? With
          that number, the cut-off follows. Without it, you’re guessing on their behalf.
        </TransferBox>

        <PlaybookRule n={19}>
          <strong>A cut-off is a decision about cost.</strong> Price the mistakes, choose the line on held-back training data,
          and leave it where someone can move it.
        </PlaybookRule>

        <PrevNext
          prev={{ href: "/learn/asteroid-hazard-capstone/model-comparison", label: "Model comparison" }}
          next={{ href: "/learn/asteroid-hazard-capstone/interpretation", label: "Interpretation: does the model agree with reality?" }}
        />
      </div>
    </article>
  );
}

const codeCut = `from sklearn.model_selection import StratifiedKFold, cross_val_predict

cols = ["H", "closest", "speed"]
known = rocks_train["hazardous"].to_numpy()
model = HistGradientBoostingClassifier(random_state=0)

# score every training asteroid with a model that has not seen it
folds = StratifiedKFold(5, shuffle=True, random_state=0)
unseen = cross_val_predict(model, rocks_train[cols], known, cv=folds, method="predict_proba")[:, 1]

# the highest line that still catches 90% of the training hazards
line = np.sort(unseen[known == 1])[::-1][int(np.ceil(0.9 * known.sum())) - 1]
print("cut-off:", round(line, 3))

truth = rocks_test["hazardous"].to_numpy()                       # now, once, the test
flagged = model.fit(rocks_train[cols], known).predict_proba(rocks_test[cols])[:, 1] >= line
caught = (flagged & (truth == 1)).sum()
print("caught       :", caught, "of", truth.sum(), f"({caught / truth.sum():.1%})")
print("false alarms :", (flagged & (truth == 0)).sum())`;

const outCut = `cut-off: 0.121
caught       : 512 of 570 (89.8%)
false alarms : 846`;
