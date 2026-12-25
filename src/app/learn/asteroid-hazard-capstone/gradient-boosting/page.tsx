import { Backlinks } from "@/components/Backlinks";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { LabFrame } from "@/components/LabFrame";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { ModelAnatomy } from "@/components/ModelAnatomy";
import { PredictPrompt } from "@/components/PredictPrompt";
import { NeoRematchLab } from "@/components/labs/NeoRematchLab";
import { AnalystQuestion, TransferBox, PlaybookRule } from "@/components/capstone/pedagogy";
import { NEO_MODEL_SETUP } from "@/lib/neoSetup";

export const metadata = {
  title: "Gradient boosting: who really won? — Manifold",
  description:
    "On our test set the forest beats boosting, 0.478 to 0.472. Deal the asteroids again and play the match twenty times. One split had crowned the wrong model.",
};

const SPACE = "var(--c-space)";

export default function GradientBoostingPage() {
  return (
    <article>
      <LessonHeader
        chips={["Capstone", "Act 5 · Model, rung by rung"]}
        title={<>Gradient boosting: who really won?</>}
        intro={<>Boosting wins more contests on tables like this one than anything else. Here it loses to the forest by 0.006. Do you believe that?</>}
      />

      <div className="lesson">
        <AnalystQuestion>My two best models are close. Is the one in front better, or did it get the better cards?</AnalystQuestion>

        <ModelAnatomy
          accent={SPACE}
          form={<>many small trees added up, each one correcting the sum so far</>}
          loss={<>log-loss. Each new tree goes after what’s still wrong</>}
          optimiser={<>one small step at a time, downhill</>}
        />

        <h2>Trees that take turns</h2>
        <p>
          A forest grows its trees side by side and averages them. Boosting grows them one after another. Every new tree looks
          at the mistakes that are left and fixes a little. On our test asteroids, the forest gets{" "}
          <strong>0.478</strong> and boosting <strong>0.472</strong>.
        </p>
        <p>
          So the forest wins? Those 6,856 test asteroids came out of one shuffle. Another shuffle would have dealt others.
        </p>
        <PredictPrompt
          accent={SPACE}
          prompt={<>Deal the asteroids twenty times, and let both models play every deal. How does the match end?</>}
          options={["The forest wins nearly every time", "About ten each", "Boosting wins most of them"]}
          nudge="Locked in. Deal again, and keep dealing."
        />
        <LabFrame
          accent={SPACE}
          tryThis={<>Deal five or six times by hand, and see how often you’d have changed your mind. Then deal all twenty.</>}
          insight={<>Boosting wins 16 of 20, by about 0.005 on average. Our one split was among the four it lost. So the forest’s crown was luck. And the winner’s margin is so small that it hardly matters who has it.</>}
        >
          <NeoRematchLab />
        </LabFrame>

        <h2>How much does the score itself move?</h2>
        <CodeBlock fromScratch={codeDeals} setup={NEO_MODEL_SETUP} />
        <CodeOutput>{outDeals}</CodeOutput>
        <p>
          The same model on three deals already moves by more than the gap we were arguing about. That’s why the match has to
          be played on the <em>same</em> deals for both. Compare them pair by pair, and most of the luck cancels.
        </p>

        <Callout color={SPACE} title={<>A single split is an anecdote</>}>
          Before you say that A beats B, deal again. If A wins nearly every time, say so. If they trade places, say that too,
          and pick on something else: speed, size, or what you can explain to the person who has to use it.
        </Callout>

        <h2>Something odd</h2>
        <p>
          Look past the winner for a moment. Two very different methods, both strong, both end up within a hair of each other
          at just under half. The tree got 0.435, and since then we’ve gained almost nothing. The climb has stopped. The next
          page asks why.
        </p>

        <Backlinks label="Go deeper" items={[{ href: "/learn/boosting", label: "Boosting" }, { href: "/learn/statistical-inference/two-models-one-test-set", label: "Two models, one test set" }]} />

        <TransferBox>
          Next time two models are within a few hundredths, repeat the split ten or twenty times and count the wins. It’s a
          loop around code you already have.
        </TransferBox>

        <PlaybookRule n={16}>
          <strong>Never crown a winner on one split.</strong> Play the same deals with both, count the wins, and say how big
          the margin is.
        </PlaybookRule>

        <PrevNext
          prev={{ href: "/learn/asteroid-hazard-capstone/random-forest", label: "Random forest" }}
          next={{ href: "/learn/asteroid-hazard-capstone/the-plateau", label: "The plateau: the data, or us?" }}
        />
      </div>
    </article>
  );
}

const codeDeals = `from sklearn.ensemble import HistGradientBoostingClassifier

for deal in range(3):
    tr, te = next(GroupShuffleSplit(test_size=0.25, random_state=deal).split(X, y, groups=df["id"]))
    boosting = HistGradientBoostingClassifier(random_state=0).fit(X[tr], y[tr])
    score = average_precision_score(y[te], boosting.predict_proba(X[te])[:, 1])
    print(f"deal {deal + 1}: boosting {score:.3f}")`;

const outDeals = `deal 1: boosting 0.472
deal 2: boosting 0.486
deal 3: boosting 0.478`;
