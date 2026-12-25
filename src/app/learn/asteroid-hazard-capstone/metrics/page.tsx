import Link from "next/link";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { DecisionPoint } from "@/components/DecisionPoint";
import { LabFrame } from "@/components/LabFrame";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { M } from "@/components/Math";
import { PredictPrompt } from "@/components/PredictPrompt";
import { RocVsPr } from "@/components/figures/RocVsPr";
import { NeoPebblesLab } from "@/components/labs/NeoPebblesLab";
import { AnalystQuestion, TransferBox, PlaybookRule } from "@/components/capstone/pedagogy";
import { NEO_MODEL_SETUP } from "@/lib/neoSetup";

export const metadata = {
  title: "Choose the metric by cost — Manifold",
  description:
    "Keep one simple rule fixed and pour harmless pebbles into the file. Accuracy and ROC-AUC climb from poor to excellent, though the rule hasn't changed. Only PR-AUC stays where it was.",
};

const SPACE = "var(--c-space)";

export default function MetricsPage() {
  return (
    <article>
      <LessonHeader
        chips={["Capstone", "Act 4 · Lock the harness"]}
        title={<>Choose the metric by cost</>}
        intro={<>No model yet, on purpose. First you decide what a good score is, while there’s nothing around that you’d like to look good.</>}
      />

      <div className="lesson">
        <AnalystQuestion>What does each kind of mistake cost, and which measure notices the expensive one?</AnalystQuestion>

        <h2>Start with the mistakes</h2>
        <p>
          There are two ways to be wrong. A <strong>miss</strong> calls a hazardous rock harmless, and nobody looks at it
          again. A <strong>false alarm</strong> sends an analyst to a harmless one, and that costs an hour. A miss is far
          worse. So the measure we want has to care about the hazards, one row in ten, and not be charmed by the other nine.
        </p>

        <h2>Three measures of one rule</h2>
        <p>
          Take the simplest rule there is: rank rocks by size. We’ll keep the rule exactly as it is, and change only its{" "}
          <em>surroundings</em>. We start with the flybys that are really in play, and then pour in the small harmless
          rocks that nobody would ever worry about.
        </p>
        <PredictPrompt
          accent={SPACE}
          prompt={<>The rule stays the same while 61,645 easy, harmless rocks are added. Which measure of the rule will <em>not</em> move?</>}
          options={["Accuracy", "ROC-AUC", "PR-AUC", "They’ll all rise"]}
          nudge="Locked in. Pour them in."
        />
        <LabFrame
          accent={SPACE}
          tryThis={<>Pour in the pebbles slowly and watch the three bars. Then ask yourself what the size rule has learnt along the way.</>}
          insight={<>The rule goes from worse than a coin (0.457) to near excellent (0.865) on ROC-AUC, and it hasn’t learnt a thing. It gets credit for ranking pebbles below giants. PR-AUC only looks at what gets flagged, so the pebbles never come into it.</>}
        >
          <NeoPebblesLab />
        </LabFrame>
        <CodeBlock fromScratch={codeLie} setup={NEO_MODEL_SETUP} />
        <CodeOutput>{outLie}</CodeOutput>

        <h2>What PR-AUC is</h2>
        <p>
          Go down the ranked list, flagging one rock at a time, and keep asking two questions. How many of the hazards have
          I found so far? That’s <strong>recall</strong>. And how many of my flags were right? That’s{" "}
          <strong>precision</strong>.
        </p>
        <p style={{ textAlign: "center" }}>
          <M>{String.raw`\text{recall}=\frac{\text{hazards flagged}}{\text{all hazards}} \qquad \text{precision}=\frac{\text{hazards flagged}}{\text{everything flagged}}`}</M>
        </p>
        <p>
          Plot precision against recall all the way down the list, and PR-AUC is the area under that curve. Look at the two
          fractions: the harmless rocks you left alone aren’t in either of them. That’s why the pebbles can’t help.
        </p>
        <figure style={{ margin: "20px 0 6px" }}>
          <RocVsPr />
          <figcaption style={cap}>
            The same rule on the same data. On the left it looks like a good model. On the right, its flags are right about
            three times in ten, and never better than that. The dashed line is what guessing gets.
          </figcaption>
        </figure>
        <p>
          One thing to remember when you read a PR-AUC: guessing doesn’t score 0.5. It scores the share of hazards, here{" "}
          <strong>0.097</strong>. So 0.277 is about three times better than guessing, and a long way from good.
        </p>

        <DecisionPoint
          accent={SPACE}
          question={<>A dating app wants to know which of two profile photos people prefer. Half of the votes go each way, and both mistakes cost the same. PR-AUC again?</>}
          options={[
            { label: "Yes. We’ve just seen that it’s the honest one", verdict: "miss", response: <>It’s honest <em>about rare things</em>. Here nothing is rare and neither side is special, so throwing away half of the picture gains you nothing.</> },
            { label: "ROC-AUC or plain accuracy is fine here", verdict: "best", response: <>Balanced classes and equal costs are what those measures were made for. A measure isn’t good or bad. It fits a problem or it doesn’t.</> },
            { label: "Compute all of them and report the best", verdict: "miss", response: <>Then you’re choosing the measure by its result. Choose it by the cost of the mistakes, before there’s a result.</> },
          ]}
        />

        <h2>Three questions that choose for you</h2>
        <ol style={ol}>
          <li><strong>Is the thing you’re after rare?</strong> Under about one in five, ROC-AUC starts to flatter.</li>
          <li><strong>Do you ever act on the ones you leave alone?</strong> If not, don’t give credit for them.</li>
          <li><strong>Does one mistake cost much more than the other?</strong> If so, look at that one directly.</li>
        </ol>
        <p>
          Asteroids say yes, no and yes. So PR-AUC decides which model is better from here on, and near the end we’ll choose
          a cut-off by its cost. <Link href="/learn/evaluation/roc-auc-and-pr-curves">ROC/AUC &amp; precision–recall</Link>{" "}
          builds both curves from scratch.
        </p>

        <Callout color={SPACE} title={<>In an interview</>}>
          “Your model has an AUC of 0.87. Is it good?” Ask how rare the positives are. If the answer is one in ten, ask for
          the precision at the recall they need.
        </Callout>

        <TransferBox>
          Write the two mistakes in plain words, with a price on each, before you open the list of metrics. Fraud, faults
          and rare diseases will send you to PR-AUC. A coin-flip problem won’t.
        </TransferBox>

        <PlaybookRule n={10}>
          <strong>Choose the measure from the cost of the mistakes, before there’s a model.</strong> For rare things, use
          one that ignores the easy crowd.
        </PlaybookRule>

        <PrevNext
          prev={{ href: "/learn/asteroid-hazard-capstone/hypotheses", label: "From plots to testable checks" }}
          next={{ href: "/learn/asteroid-hazard-capstone/the-split", label: "The split: the leakage trap" }}
        />
      </div>
    </article>
  );
}

const codeLie = `hazard = df["hazardous"]
size_rule = -df["absolute_magnitude"]              # smaller H, bigger rock, higher score

print("accuracy of flagging nothing:", round(1 - hazard.mean(), 3))
print("size rule, ROC-AUC          :", round(roc_auc_score(hazard, size_rule), 3))
print("size rule, PR-AUC           :", round(average_precision_score(hazard, size_rule), 3))
print("guessing, PR-AUC            :", round(hazard.mean(), 3))`;

const outLie = `accuracy of flagging nothing: 0.903
size rule, ROC-AUC          : 0.865
size rule, PR-AUC           : 0.277
guessing, PR-AUC            : 0.097`;

const ol: React.CSSProperties = { margin: "0 0 14px", paddingLeft: "1.3em", fontSize: 15.5, color: "var(--muted)", lineHeight: 1.75 };
const cap: React.CSSProperties = { marginTop: 8, fontSize: 13.5, color: "var(--muted)", lineHeight: 1.55 };
