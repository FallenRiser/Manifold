import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { DecisionPoint } from "@/components/DecisionPoint";
import { LabFrame } from "@/components/LabFrame";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { PredictPrompt } from "@/components/PredictPrompt";
import { NeoBoardLab } from "@/components/labs/NeoBoardLab";
import { AnalystQuestion, TransferBox, PlaybookRule } from "@/components/capstone/pedagogy";
import { NEO_ROCK_SETUP } from "@/lib/neoSetup";

export const metadata = {
  title: "Model comparison: did complexity earn its keep? — Manifold",
  description:
    "Eight ways to rank asteroids, each on the same twenty deals. Let any two play each other, find out what mattered more, the model or the row, and choose the one to ship.",
};

const SPACE = "var(--c-space)";

export default function ModelComparisonPage() {
  return (
    <article>
      <LessonHeader
        chips={["Capstone", "Act 5 · Model, rung by rung"]}
        title={<>Model comparison: did complexity earn its keep?</>}
        intro={<>One row per asteroid, one measure, twenty deals. Every model gets its last match, and then you have to choose one.</>}
      />

      <div className="lesson">
        <AnalystQuestion>Which model wins on the measure I chose, and did every step up pay for itself?</AnalystQuestion>

        <h2>The last round</h2>
        <p>
          Everything is scored per asteroid now. That includes the old forest, the one that sees a single flyby. To get one
          score for a rock, you can average its scores over the rock’s flybys, or take the highest one.
        </p>
        <PredictPrompt
          accent={SPACE}
          prompt={<>A plain decision tree that sees the whole record, against a forest of 300 trees that averages one-flyby scores. Who wins?</>}
          options={["The forest. It’s the far stronger model", "The tree. It has the better rows", "They trade wins"]}
          nudge="Locked in. Click those two and let them play."
        />
        <LabFrame
          accent={SPACE}
          tryThis={<>Click any two rows to set up a match. Settle your prediction first. Then find the match with the smallest margin, and the one with the largest.</>}
          insight={<>The simple tree beats the old forest in 20 of 20. Going from one tree to boosting is worth 0.049. Showing a forest the whole record instead of one flyby at a time is worth 0.175. The row mattered more than the model.</>}
        >
          <NeoBoardLab />
        </LabFrame>

        <h2>Reading the climb</h2>
        <ul style={ul}>
          <li><strong>Flag the biggest, 0.221.</strong> The bar. It’s lower than it was, because a rock with 40 visits no longer counts 40 times.</li>
          <li><strong>Logistic regression, 0.376.</strong> One straight line. It gains more than before, but NASA’s rule has a corner, and a line can’t turn.</li>
          <li><strong>Decision tree, 0.637.</strong> Corners are what trees do. This is the big step.</li>
          <li><strong>Random forest, 0.672, and boosting, 0.686.</strong> Boosting is ahead in 20 of 20. This time that’s a result, even though the margin is small.</li>
        </ul>

        <DecisionPoint
          accent={SPACE}
          question={<>The winner runs every night on a small computer at an observatory. The forest’s file is 56 MB, boosting’s is 0.2 MB, and the tree fits on a big sheet of paper. Which one do you ship?</>}
          options={[
            { label: "Boosting", verdict: "best", response: <>It wins every deal, and it’s the lightest of the strong ones. It’s rare that the best score is also the easy choice, so enjoy it. What you give up is that nobody can read it, and act 6 has to make up for that.</> },
            { label: "The decision tree", verdict: "close", response: <>You can defend this if an astronomer has to sign off on every flag by hand. You pay about 0.05 for a model that people can follow with a finger. Say that price out loud when you choose it.</> },
            { label: "The random forest", verdict: "miss", response: <>It’s behind boosting in all twenty deals, and its file is about 270 times larger. There’s nothing left that speaks for it here.</> },
          ]}
        />

        <h2>Now beat us</h2>
        <p>
          This is our model: three facts per asteroid, no tuning. There’s more in the record. How far does a typical flyby
          pass? What’s the slowest one? How many are there at all? Edit the cell, add a column, and see.
        </p>
        <CodeBlock fromScratch={codeBeat} setup={NEO_ROCK_SETUP} />
        <CodeOutput>{outBeat}</CodeOutput>
        <p>
          If you get a better number, be suspicious of it for a minute. You’re looking at the test set now, so every idea you
          keep <em>because it scored well here</em> uses it up a little. Try your ideas on other deals first.
        </p>

        <Callout color={SPACE} title={<>What the metric hid, and what it showed</>}>
          Back on single flybys, everything from logistic regression to boosting had a ROC-AUC between 0.877 and 0.906. On that
          scale they all look alike, and you might have shipped the first one. On PR-AUC, they ran from 0.309 to 0.478.
        </Callout>

        <TransferBox>
          Put your candidates in one table: the score, how often it wins, the size, the time, and who can explain it. Most
          arguments about models end there.
        </TransferBox>

        <PlaybookRule n={18}>
          <strong>Complexity has to earn its keep.</strong> Weigh the margin against the cost of running and explaining it.
          And remember that better rows beat better models.
        </PlaybookRule>

        <PrevNext
          prev={{ href: "/learn/asteroid-hazard-capstone/the-plateau", label: "The plateau: the data, or us?" }}
          next={{ href: "/learn/asteroid-hazard-capstone/operating-point", label: "Choosing the operating point" }}
        />
      </div>
    </article>
  );
}

const codeBeat = `flights = df.groupby("id")
rocks["typical"] = flights["miss_distance"].median()        # add your own columns here
rocks["slowest"] = flights["relative_velocity"].min()

cols = ["H", "closest", "speed"]                            # ... and put their names in this list

model = HistGradientBoostingClassifier(random_state=0)
model.fit(rocks.loc[~held_out, cols], rocks.loc[~held_out, "hazardous"])
scores = model.predict_proba(rocks.loc[held_out, cols])[:, 1]
print(cols, "PR-AUC", round(average_precision_score(rocks.loc[held_out, "hazardous"], scores), 3))`;

const outBeat = `['H', 'closest', 'speed'] PR-AUC 0.675`;

const ul: React.CSSProperties = { margin: "0 0 12px", paddingLeft: "1.3em", fontSize: 15.5, color: "var(--muted)", lineHeight: 1.75 };
