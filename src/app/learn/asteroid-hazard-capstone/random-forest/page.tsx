import { Backlinks } from "@/components/Backlinks";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { LabFrame } from "@/components/LabFrame";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { ModelAnatomy } from "@/components/ModelAnatomy";
import { PredictPrompt } from "@/components/PredictPrompt";
import { NeoCrowdLab } from "@/components/labs/NeoCrowdLab";
import { AnalystQuestion, TransferBox, PlaybookRule } from "@/components/capstone/pedagogy";
import { NEO_MODEL_SETUP } from "@/lib/neoSetup";

export const metadata = {
  title: "Random forest: ask three hundred trees — Manifold",
  description:
    "Take trees that memorise, each scoring 0.21 on its own, and average three hundred of them. Watch the map settle and the score more than double. Then ask the forest what it used, and don't quite believe the answer.",
};

const SPACE = "var(--c-space)";

export default function RandomForestPage() {
  return (
    <article>
      <LessonHeader
        chips={["Capstone", "Act 5 · Model, rung by rung"]}
        title={<>Random forest: ask three hundred trees</>}
        intro={<>The last page said that a tree with no depth limit is useless. Now take three hundred of exactly those, and let them vote.</>}
      />

      <div className="lesson">
        <AnalystQuestion>Does averaging many flexible models give a real gain, or the same mistakes with more confidence?</AnalystQuestion>

        <ModelAnatomy
          accent={SPACE}
          form={<>the average vote of many fully grown trees</>}
          loss={<>each tree cuts for the purest boxes. The average is what tames them</>}
          optimiser={<>every tree gets its own random sample of rows and picks from random features at each cut</>}
        />

        <h2>Wrong in different directions</h2>
        <p>
          A fully grown tree is right about the broad pattern and wrong about the details, because it has memorised its own
          rows. If you show each tree a different random sample, they memorise <em>different</em> details. Average them, and
          the details cancel while the pattern stays.
        </p>
        <PredictPrompt
          accent={SPACE}
          prompt={<>One fully grown tree scores about 0.21, worse than the size rule. What do three hundred of them score together?</>}
          options={["About 0.21. Averaging nonsense gives nonsense", "About 0.35, still behind the depth-8 tree", "About 0.48, the best so far"]}
          nudge="Locked in. Add the trees."
        />
        <LabFrame
          accent={SPACE}
          tryThis={<>Add trees and watch the splinters. When does the map stop changing? Does the score stop at the same place?</>}
          insight={<>Ten trees do most of the work, thirty are nearly there, and from a hundred to three hundred you gain 0.002. A forest doesn’t overfit when you add trees. It just runs out of disagreement to average away.</>}
        >
          <NeoCrowdLab />
        </LabFrame>

        <h2>Run a small one</h2>
        <p>
          Three hundred trees would keep your browser busy for minutes, so this cell grows thirty. The rest of the act uses
          the full forest, which gets <strong>0.478</strong>.
        </p>
        <CodeBlock fromScratch={codeForest} setup={NEO_MODEL_SETUP} />
        <CodeOutput>{outForest}</CodeOutput>

        <Callout color={SPACE} title={<>Remember which number is real</>}>
          On the leaky split, this forest got 0.566. If you’d kept that split, this is the page where you’d have opened the
          champagne.
        </Callout>

        <h2>What did it use? Careful</h2>
        <p>
          The last three lines come from the forest itself: how much each feature helped to clean up its boxes. Size leads,
          which is good. But then it puts <strong>speed above distance</strong>. That’s the opposite of what you found in act
          3, and the opposite of what logistic regression said.
        </p>
        <p>
          Two witnesses against one. Is the forest seeing something the others can’t, or is it the way it counts? Don’t
          decide yet. There’s a neat experiment for this in act 6.
        </p>

        <Backlinks label="Go deeper" items={[{ href: "/learn/random-forests", label: "Bagging & random forests" }, { href: "/learn/random-forests/feature-importance", label: "Feature importance in a forest" }]} />

        <TransferBox>
          If one flexible model is nervous, average many of them before you try anything clever. Then check the gain on the
          honest split, because this is just the kind of model that profits from a leak.
        </TransferBox>

        <PlaybookRule n={15}>
          <strong>Average nervous models.</strong> Confirm the gain on the honest split, and treat a model’s own story about
          itself as one witness, not as proof.
        </PlaybookRule>

        <PrevNext
          prev={{ href: "/learn/asteroid-hazard-capstone/decision-tree", label: "Decision tree" }}
          next={{ href: "/learn/asteroid-hazard-capstone/gradient-boosting", label: "Gradient boosting" }}
        />
      </div>
    </article>
  );
}

const codeForest = `from sklearn.ensemble import RandomForestClassifier

forest = RandomForestClassifier(n_estimators=30, class_weight="balanced", random_state=0)
forest.fit(X_train, y_train)
scores = forest.predict_proba(X_test)[:, 1]
print("30 trees, PR-AUC:", round(average_precision_score(y_test, scores), 3))

print("what it says it used:")
for name, share in zip(features, forest.feature_importances_):
    print(f"  {name:19} {share:.2f}")`;

const outForest = `30 trees, PR-AUC: 0.463
what it says it used:
  absolute_magnitude  0.65
  relative_velocity   0.19
  miss_distance       0.16`;
