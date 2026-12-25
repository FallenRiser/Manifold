import { Backlinks } from "@/components/Backlinks";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { LabFrame } from "@/components/LabFrame";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { ModelAnatomy } from "@/components/ModelAnatomy";
import { PredictPrompt } from "@/components/PredictPrompt";
import { NeoWeightsLab } from "@/components/labs/NeoWeightsLab";
import { AnalystQuestion, TransferBox, PlaybookRule } from "@/components/capstone/pedagogy";
import { NEO_MODEL_SETUP } from "@/lib/neoSetup";

export const metadata = {
  title: "Logistic regression: the honest first model — Manifold",
  description:
    "Set the weights of a linear model by hand and score it on 22,660 real flybys. You can beat the fitted one, and then you hit a wall no straight line gets past. That wall is the reason for the next model.",
};

const SPACE = "var(--c-space)";

export default function LogisticPage() {
  return (
    <article>
      <LessonHeader
        chips={["Capstone", "Act 5 · Model, rung by rung"]}
        title={<>Logistic regression: the honest first model</>}
        intro={<>The harness is locked, so now you may fit something. Start with the simplest model that could work, because it’s the one you can read.</>}
      />

      <div className="lesson">
        <AnalystQuestion>What does the simplest honest model say, and does its story match what I found out by looking?</AnalystQuestion>

        <h2>A weight for each fact</h2>
        <p>
          Logistic regression gives every feature a weight, adds them up, and turns the sum into a hazard score. In a plot
          of size against distance, that means drawing <strong>one straight line</strong> and flagging one side of it.
        </p>
        <ModelAnatomy
          accent={SPACE}
          form={<>a weighted sum of size, speed and distance, squeezed into a score between 0 and 1</>}
          loss={<>log-loss, with the rare hazards counted up so that they weigh as much as the crowd</>}
          optimiser={<>one valley with one lowest point, so any decent method finds it</>}
        />

        <h2>Be the optimiser</h2>
        <p>
          The size weight is fixed at −1, since smaller H means bigger. You set the other two. The big dots are hazards, and
          everything on the bright side of the line gets flagged.
        </p>
        <PredictPrompt
          accent={SPACE}
          prompt={<>Size alone scores 0.289. With the best possible weights for speed and distance, how far can a straight line get?</>}
          options={["Barely past it, about 0.33", "To about 0.45", "To about 0.60"]}
          nudge="Locked in. Go and find out how far you can push it."
        />
        <LabFrame
          accent={SPACE}
          tryThis={<>First use distance alone, then add speed. Beat the fitted model, and then see how much further you can get.</>}
          insight={<>The best anyone can do here is about 0.335. You can beat the fitted model, because it was trained to give good probabilities and not a good PR-AUC. But look at the wall. The hazards sit in a region a straight line can’t cut out, whatever its weights.</>}
        >
          <NeoWeightsLab />
        </LabFrame>

        <h2>Read the fitted model before you score it</h2>
        <CodeBlock fromScratch={codeFit} setup={NEO_MODEL_SETUP} />
        <CodeOutput>{outFit}</CodeOutput>
        <p>
          The features were put on the same scale first, so the weights can be compared. Size towers over the rest, as it
          should. And <strong>distance outweighs speed</strong>, with a minus sign: farther away means less likely. That’s
          what you found in act 3 by taking the small rocks away. Two very different methods tell the same story, and that’s
          worth more than either of them alone.
        </p>

        <Callout color={SPACE} title={<>Don’t read the scores as probabilities</>}>
          We told the model to count each hazard about nine times, so that it wouldn’t ignore them. That’s fine for{" "}
          <em>ranking</em> rocks. But a score of 0.8 no longer means an 80% chance. If you need real probabilities, train
          without the extra weight, or calibrate afterwards.
        </Callout>

        <h2>What the small gain tells you</h2>
        <p>
          0.309, against a bar of 0.289. Either there’s hardly anything left to find, or there is and a straight line can’t
          reach it. Those two look exactly the same from here. A model that can bend will tell them apart.
        </p>

        <Backlinks label="Go deeper" items={[{ href: "/learn/logistic-regression", label: "From numbers to categories" }, { href: "/learn/evaluation/calibration", label: "Calibration" }]} />

        <TransferBox>
          Read a simple model’s weights before its score. A weight with the wrong sign is a gift: it’s a leak, a unit
          mix-up, or something you didn’t know about your field.
        </TransferBox>

        <PlaybookRule n={13}>
          <strong>Start with a model you can read, and read it before you score it.</strong> A story that makes sense comes
          first.
        </PlaybookRule>

        <PrevNext
          prev={{ href: "/learn/asteroid-hazard-capstone/baselines", label: "Baselines: the number to beat" }}
          next={{ href: "/learn/asteroid-hazard-capstone/decision-tree", label: "Decision tree" }}
        />
      </div>
    </article>
  );
}

const codeFit = `from sklearn.preprocessing import StandardScaler
from sklearn.linear_model import LogisticRegression
from sklearn.pipeline import make_pipeline

model = make_pipeline(StandardScaler(), LogisticRegression(max_iter=1000, class_weight="balanced"))
model.fit(X_train, y_train)

for name, weight in zip(features, model[-1].coef_[0]):
    print(f"{name:19} {weight:+.2f}")

scores = model.predict_proba(X_test)[:, 1]
print("PR-AUC:", round(average_precision_score(y_test, scores), 3))`;

const outFit = `absolute_magnitude  -2.33
relative_velocity   +0.22
miss_distance       -0.32
PR-AUC: 0.309`;
