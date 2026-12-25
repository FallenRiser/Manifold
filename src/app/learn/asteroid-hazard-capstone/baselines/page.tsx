import { Backlinks } from "@/components/Backlinks";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { LabFrame } from "@/components/LabFrame";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { PredictPrompt } from "@/components/PredictPrompt";
import { Quiz } from "@/components/Quiz";
import { NeoRuleLab } from "@/components/labs/NeoRuleLab";
import { AnalystQuestion, TransferBox, PlaybookRule } from "@/components/capstone/pedagogy";
import { NEO_MODEL_SETUP } from "@/lib/neoSetup";

export const metadata = {
  title: "Baselines: the number to beat — Manifold",
  description:
    "Before any model, write rules by hand and score them on 22,660 real flybys. Flagging the biggest is the bar every model has to clear. NASA's own two numbers are right 98% of the time and find almost nothing.",
};

const SPACE = "var(--c-space)";

export default function BaselinesPage() {
  return (
    <article>
      <LessonHeader
        chips={["Capstone", "Act 4 · Lock the harness"]}
        title={<>Baselines: the number to beat</>}
        intro={<>One thing left before the first model: how well can you do <em>without</em> one? If you skip this, you’ll never know what the model added.</>}
      />

      <div className="lesson">
        <AnalystQuestion>What’s the score for doing nothing, and what’s the score for the first idea anyone would have?</AnalystQuestion>

        <h2>A floor and a bar</h2>
        <p>
          The <strong>floor</strong> is guessing. It tells you what no skill looks like. The <strong>bar</strong> is the
          simplest sensible rule, and that’s the one that hurts. Here it’s “flag the biggest”. A model that can’t beat one
          line of common sense is just an expensive line of common sense.
        </p>

        <h2>Write a better rule by hand</h2>
        <p>
          You know the field now, so use it. The curve below is “flag the biggest”, at every possible size. Your rule is the
          orange dot. If the dot is above the curve, you’ve beaten the bar.
        </p>
        <LabFrame
          accent={SPACE}
          tryThis={<>Get your dot above the curve. Then go back to NASA’s definition and set its two numbers: 140 metres and 7.5 million km. What do you get?</>}
          insight={<>NASA’s two numbers flag 131 flybys, and 129 of them are hazardous. It’s almost never wrong. But there are 2,266 hazards in the test, so it finds about one in eighteen. When a rock passes that near, you know. Most hazardous rocks just weren’t near on the day we saw them.</>}
        >
          <NeoRuleLab />
        </LabFrame>

        <PredictPrompt
          accent={SPACE}
          prompt={<>Guessing scores 0.10 on the test. What does “flag the biggest” get in PR-AUC?</>}
          options={["About 0.15", "About 0.30", "About 0.60", "About 0.85"]}
          nudge="Locked in. Run the cell."
        />
        <CodeBlock fromScratch={codeBase} setup={NEO_MODEL_SETUP} />
        <CodeOutput>{outBase}</CodeOutput>

        <Callout color={SPACE} title={<>The bar is 0.289, not 0.10</>}>
          A model with 0.30 is three times better than guessing, and no better than one line. So from now on we’ll judge every
          model by how far it gets past <strong>0.289</strong>.
        </Callout>

        <Quiz
          title="Act 4 checkpoint"
          accent={SPACE}
          questions={[
            { q: <>You add a million easy negatives to a test set. What happens to ROC-AUC and PR-AUC of a model that ranks them all at the bottom?</>, options: ["Both rise", "ROC-AUC rises, PR-AUC stays", "PR-AUC rises, ROC-AUC stays"], answer: 1, explain: <>ROC-AUC gives credit for every easy negative ranked low. PR-AUC only looks at what’s flagged, and they never are.</> },
            { q: <>With a random split your forest gets 0.92 and logistic regression 0.71. With a grouped split they get 0.73 and 0.71. What’s the best reading?</>, options: ["The grouped split is too hard", "The forest had memorised things that were in both sets", "Logistic regression needs tuning"], answer: 1, explain: <>Only the model with room to remember lost its lead. That’s what a leak looks like.</> },
            { q: <>Your churn model scores 0.41. What do you ask first?</>, options: ["Whether deep learning would do better", "What “everyone who hasn’t logged in for 30 days” would score", "How many trees it has"], answer: 1, explain: <>Without the simplest sensible rule beside it, 0.41 doesn’t mean anything.</> },
          ]}
        />

        <Backlinks label="Go deeper" items={[{ href: "/learn/data-workflow/start-with-a-baseline", label: "Start with a baseline" }]} />

        <TransferBox>
          Always bring two baselines: one that does nothing, and the first idea a sensible person would have. Last week’s
          value for a forecast, the average for a price, one strong column for a class. Then report what you added.
        </TransferBox>

        <PlaybookRule n={12}>
          <strong>Set the bar before you jump.</strong> Judge a model by its margin over the simplest sensible rule, not
          over guessing.
        </PlaybookRule>

        <PrevNext
          prev={{ href: "/learn/asteroid-hazard-capstone/the-split", label: "The split: the leakage trap" }}
          next={{ href: "/learn/asteroid-hazard-capstone/logistic", label: "Logistic regression" }}
        />
      </div>
    </article>
  );
}

const codeBase = `size, speed, distance = X_test.T                   # the held-back asteroids

print("guessing         :", round(y_test.mean(), 3))
print("flag the biggest :", round(average_precision_score(y_test, -size), 3))

nasa = (size <= 22) & (distance <= 0.05 * 149_597_871)      # 0.05 AU in km
print("NASA's two limits:", nasa.sum(), "flags,", y_test[nasa].sum(), "right,", y_test.sum(), "hazards in all")`;

const outBase = `guessing         : 0.1
flag the biggest : 0.289
NASA's two limits: 131 flags, 129 right, 2266 hazards in all`;
