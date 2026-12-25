import { Backlinks } from "@/components/Backlinks";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { DecisionPoint } from "@/components/DecisionPoint";
import { LabFrame } from "@/components/LabFrame";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { ModelAnatomy } from "@/components/ModelAnatomy";
import { NeoDepthLab } from "@/components/labs/NeoDepthLab";
import { AnalystQuestion, TransferBox, PlaybookRule } from "@/components/capstone/pedagogy";
import { NEO_MODEL_SETUP } from "@/lib/neoSetup";

export const metadata = {
  title: "Decision tree: how deep is too deep — Manifold",
  description:
    "Grow a tree on real asteroids and watch its map go from two boxes to six thousand splinters. Choose the depth on held-back training asteroids, commit, and only then open the test set. Once.",
};

const SPACE = "var(--c-space)";

export default function DecisionTreePage() {
  return (
    <article>
      <LessonHeader
        chips={["Capstone", "Act 5 · Model, rung by rung"]}
        title={<>Decision tree: how deep is too deep</>}
        intro={<>A straight line hit a wall. A tree cuts the plot into boxes, so it can bend. It can also bend until it’s only memorising.</>}
      />

      <div className="lesson">
        <AnalystQuestion>Can a model that bends beat the straight one, and how do I notice when it starts learning things by heart?</AnalystQuestion>

        <ModelAnatomy
          accent={SPACE}
          form={<>a chain of yes-or-no questions, each about one feature. Every end box has a share of hazards</>}
          loss={<>how mixed the two boxes are after a cut</>}
          optimiser={<>greedy: take the best single cut, then do the same inside each box</>}
        />

        <h2>First, a question about the test set</h2>
        <DecisionPoint
          accent={SPACE}
          question={<>You’ll try nine depths and keep the best. Which asteroids decide which one is best?</>}
          options={[
            { label: "The test asteroids. That’s what they’re for", verdict: "miss", response: <>Then the winner is the depth that happens to suit <em>those</em> rocks, and its score is no longer a fair test of anything. The more settings you try, the worse it gets. It’s a leak through you.</> },
            { label: "The training asteroids it was fitted on", verdict: "miss", response: <>The deepest tree always wins there. It knows them by heart.</> },
            { label: "Training asteroids that were held back from the fit", verdict: "best", response: <>Hold some back, choose the depth on those, and leave the test shut. Then open it once, for the depth you chose. It’s called validation, and doing it five times with different rocks held back is cross-validation.</> },
          ]}
        />

        <h2>Grow it</h2>
        <p>
          The map shows what the tree thinks of a rock of every size at every distance, at a typical speed. Orange is
          hazardous. The curve beside it scores the tree on the rows it trained on, and on training asteroids it was kept
          away from.
        </p>
        <LabFrame
          accent={SPACE}
          tryThis={<>Slide from one question to no limit, and watch the map as much as the curve. Then commit to a depth. You only get one look at the test set.</>}
          insight={<>Up to about depth 8, both curves rise: the tree is learning something true about asteroids. After that the solid one falls while the dashed one goes on to a perfect 1. That gap is the memorising. The map shows it too, as thin splinters around single rocks.</>}
        >
          <NeoDepthLab />
        </LabFrame>
        <CodeBlock fromScratch={codeDepth} setup={NEO_MODEL_SETUP} />
        <CodeOutput>{outDepth}</CodeOutput>
        <p>
          This cell holds back a single group instead of five, so its numbers differ a little from the lab’s. The shape is the
          same, and so is the choice.
        </p>

        <Callout color={SPACE} title={<>Perfect is a symptom</>}>
          With no limit, the tree scores 1.000 on the rows it saw and 0.201 on the test. That’s worse than “flag the
          biggest”. If a model is perfect on its training data, it isn’t strong. It’s reciting.
        </Callout>

        <h2>Did bending help?</h2>
        <p>
          Very much. At depth 8 the tree gets <strong>0.435</strong> on the test, against 0.309 for the straight line. So
          there <em>was</em> something left to find, and it has corners. But one tree is a nervous thing. Give it slightly
          different rocks and it cuts differently. What if you asked a few hundred of them?
        </p>

        <Backlinks label="Go deeper" items={[{ href: "/learn/decision-trees/how-trees-overfit", label: "How a tree overfits" }, { href: "/learn/model-selection/train-validation-test", label: "Train, validation, test" }]} />

        <TransferBox>
          Whatever your model’s dial is (depth, degree, number of layers), plot the score on seen and unseen data across its
          whole range. Choose where the unseen curve peaks, and don’t let the test set anywhere near that choice.
        </TransferBox>

        <PlaybookRule n={14}>
          <strong>Turn the dial while watching seen and unseen data together.</strong> Choose on held-back training data,
          and open the test set once.
        </PlaybookRule>

        <PrevNext
          prev={{ href: "/learn/asteroid-hazard-capstone/logistic", label: "Logistic regression" }}
          next={{ href: "/learn/asteroid-hazard-capstone/random-forest", label: "Random forest" }}
        />
      </div>
    </article>
  );
}

const codeDepth = `from sklearn.tree import DecisionTreeClassifier

# hold back a quarter of the TRAINING asteroids; the test set stays shut
seen, held = next(GroupShuffleSplit(test_size=0.25, random_state=1)
                  .split(X_train, y_train, groups=df["id"].iloc[train]))

print("depth    rows it saw    held back")
for depth in [1, 2, 4, 6, 8, 12, None]:
    tree = DecisionTreeClassifier(max_depth=depth, class_weight="balanced", random_state=0)
    tree.fit(X_train[seen], y_train[seen])
    a, b = [average_precision_score(y_train[part], tree.predict_proba(X_train[part])[:, 1]) for part in (seen, held)]
    print(f"{str(depth):5} {a:13.3f} {b:12.3f}")`;

const outDepth = `depth    rows it saw    held back
1             0.298        0.289
2             0.369        0.369
4             0.429        0.419
6             0.463        0.448
8             0.505        0.453
12            0.579        0.441
None          1.000        0.211`;
