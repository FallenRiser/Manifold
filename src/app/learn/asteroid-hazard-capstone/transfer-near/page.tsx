import { DecisionPoint } from "@/components/DecisionPoint";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { PulsarPanel } from "@/components/figures/PulsarPanel";
import { PredictPrompt } from "@/components/PredictPrompt";
import { AnalystQuestion, TransferBox } from "@/components/capstone/pedagogy";

export const metadata = {
  title: "Transfer test I · Pulsars (near) — Manifold",
  description:
    "Your first graduation: 17,898 signals from a radio telescope, about one in eleven a real pulsar. Make the five decisions a senior would make before fitting anything, and find out which rules travel and which don't.",
};

const RADIO = "var(--c-clustering)";

export default function TransferNearPage() {
  return (
    <article>
      <LessonHeader
        chips={["Capstone", "Act 6 · Transfer test"]}
        title={<>Transfer test I · Pulsars (near)</>}
        intro={<>Same sky, new data. A radio telescope recorded thousands of signals, and a few of them are dead stars that tick like clocks. You decide, then you see what a senior would do.</>}
      />

      <div className="lesson">
        <PulsarPanel>
          <div style={{ fontSize: 14, color: "var(--radio-pulse)", fontWeight: 600, marginBottom: 8 }}>The dataset: HTRU2</div>
          <div style={{ fontSize: 16.5, lineHeight: 1.6, color: "var(--radio-ink)", maxWidth: "52ch" }}>
            17,898 candidate signals from a sky survey. <strong>1,639 are real pulsars.</strong> The rest is noise and radio
            interference. Every candidate has eight numbers: the mean, spread, kurtosis and skewness of its pulse shape, and
            the same four for a second curve. People checked every label.
          </div>
          <div style={{ fontSize: 13.5, color: "var(--radio-faint)", marginTop: 12 }}>From the UCI Machine Learning Repository, by Robert Lyon and colleagues. The file has no names and no positions in the sky.</div>
        </PulsarPanel>

        <AnalystQuestion>Which of my rules apply here, which don’t, and how can I tell?</AnalystQuestion>

        <h2>Five decisions before you fit anything</h2>
        <DecisionPoint
          accent={RADIO}
          question={<><strong>The split.</strong> On asteroids, you had to split by asteroid. What about here?</>}
          options={[
            { label: "Split by group again. It was right last time", verdict: "miss", response: <>By which group? There’s no id in the file. A fix from the last project isn’t a rule. The rule is the question behind it: could the same thing fill several rows?</> },
            { label: "A random split. Every row is a separate signal", verdict: "close", response: <>You’ll end up there, but the reason isn’t safe. Surveys often record the same pulsar more than once, and this file has no names or positions, so you can’t check. Use a random split that keeps the share of pulsars equal, and write the doubt into your limits.</> },
            { label: "A random split, plus a note that repeats can’t be ruled out", verdict: "best", response: <>That’s the honest version. The question is the same as before: could one star fill several rows? This time the file can’t answer it, because names and positions were taken out. So you do the best you can and say what you couldn’t check.</> },
          ]}
        />
        <DecisionPoint
          accent={RADIO}
          question={<><strong>The measure.</strong> A model that says “noise” every time is right for 16,259 of the 17,898. What do you report?</>}
          options={[
            { label: "Accuracy, with a warning about the imbalance", verdict: "miss", response: <>Doing nothing gets 91% here. No warning makes that a useful scale.</> },
            { label: "PR-AUC, next to the 0.092 that guessing gets", verdict: "best", response: <>It’s a rare thing, and telescope time for following it up is scarce. That’s the same shape as the asteroids. The floor is the share of pulsars: 1,639 out of 17,898.</> },
            { label: "ROC-AUC, because it’s the standard", verdict: "close", response: <>You’ll want it for comparing with papers. But with ten times as much noise as signal, it’ll look excellent before the model is.</> },
          ]}
        />
        <DecisionPoint
          accent={RADIO}
          question={<><strong>The columns.</strong> Eight features, but only two curves behind them. What do you do first?</>}
          options={[
            { label: "Use all eight. More is better", verdict: "miss", response: <>Maybe in the end. But if two of them are nearly the same number, a linear model will split one weight between them, and neither will mean anything.</> },
            { label: "Correlate all pairs, and plot the strongest ones", verdict: "best", response: <>Kurtosis and skewness of the same curve are both about its shape, so look at that pair first. You may not find a perfect −1 like last time. You’re finding out how many <em>different</em> facts you have.</> },
            { label: "Keep one feature per curve", verdict: "close", response: <>You might get there. But decide it from a table of correlations, not from the names.</> },
          ]}
        />
        <DecisionPoint
          accent={RADIO}
          question={<><strong>The bar.</strong> What does your first model have to beat?</>}
          options={[
            { label: "0.092, what guessing gets", verdict: "miss", response: <>That’s the floor. Almost anything beats it, so beating it says nothing.</> },
            { label: "The best single feature, used on its own", verdict: "best", response: <>That’s this problem’s “flag the biggest”. Score all eight one at a time, take the winner, and count every model from there.</> },
            { label: "The best score somebody has published", verdict: "close", response: <>It’s good to know, and it’s usually on a different split. It tells you what’s possible, not what your model added.</> },
          ]}
        />
        <PredictPrompt
          accent={RADIO}
          prompt={<><strong>The climb.</strong> A pulsar’s pulse has a shape that noise hardly ever makes. So how far ahead of logistic regression will boosting be, compared with the asteroids?</>}
          options={["Much less far. The classes are easier to tell apart", "About as far", "Farther"]}
          nudge="Write it down. This one you’ll have to settle yourself: there’s no answer on this page."
        />

        <Callout color={RADIO} title={<>What this one tests</>}>
          Not whether you can split by group. It’s whether you ask the question again. A method without the reason behind it is
          a habit, and habits don’t check whether they fit.
        </Callout>

        <TransferBox>
          Now run it. Get HTRU2 from the UCI repository, and write your five decisions at the top of the notebook before the
          first cell. When you’re done, compare. Did boosting get as far ahead as you thought? If not, what does that say about
          the data?
        </TransferBox>

        <PrevNext
          prev={{ href: "/learn/asteroid-hazard-capstone/takeaways", label: "Verdict, playbook & notebook" }}
          next={{ href: "/learn/asteroid-hazard-capstone/transfer-far", label: "Transfer test II · Bank marketing (far)" }}
        />
      </div>
    </article>
  );
}
