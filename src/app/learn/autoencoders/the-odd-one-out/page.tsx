import Link from "next/link";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { PredictPrompt } from "@/components/PredictPrompt";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { PIXEL_SETUP } from "@/lib/runtimeSetup";
import { DecisionPoint } from "@/components/DecisionPoint";
import { Quiz } from "@/components/Quiz";
import { Backlinks } from "@/components/Backlinks";
import facts from "@/data/genFacts.json";
import { big, share } from "@/lib/say";
import { Facts } from "@/components/textDraw";
import { OddDigitLab } from "@/components/labs/OddDigitLab";

export const metadata = {
  title: "Spotting the odd one out — Manifold",
  description:
    "Finding faults without having examples of them: train on normal cases only and use the rebuilding error as an alarm. Measured with one digit missing from training, against PCA and the nearest neighbour, including the digit that slips through.",
};

const VIOLET = "var(--c-dimred)";
const R = "/learn/autoencoders";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const O = facts.odd as unknown as { network: number[]; pca: number[]; nearest: number[]; means: Record<string, number> };
const worst = O.network.indexOf(Math.min(...O.network));
const codeOdd = `normal = train_y != 7                                          # the 7 never comes up in training
x = train_x.reshape(-1, 64)[normal]
new, is_odd = test_x.reshape(-1, 64), test_y == 7

middle = x.mean(0)
V = np.linalg.svd(x - middle, full_matrices=False)[2][:12].T   # the simplest "autoencoder": PCA with 12 numbers
error = (((new - middle) @ V @ V.T + middle - new) ** 2).mean(axis=1)
print(f"mean error: normal digits {error[~is_odd].mean():.4f}, sevens {error[is_odd].mean():.4f}")

# AUC: how often does a seven have a larger error than a normal digit?
pairs = error[is_odd][:, None] > error[~is_odd][None, :]
print(f"AUC {pairs.mean():.2f}")

# An alarm that goes off by mistake in 5% of the normal cases
alarm = np.quantile((((x - middle) @ V @ V.T + middle - x) ** 2).mean(axis=1), 0.95)
print(f"alarm above {alarm:.4f}: finds {(error[is_odd] > alarm).mean():.0%} of the sevens, false alarms {(error[~is_odd] > alarm).mean():.0%}")`;
const outOdd = `mean error: normal digits 0.0155, sevens 0.0335
AUC 0.94
alarm above 0.0269: finds 76% of the sevens, false alarms 7%`;

export default function TheOddOneOutPage() {
  return (
    <article>
      <LessonHeader
        chips={["Autoencoders & VAEs", "Practitioner"]}
        title={<>Spotting the odd one out</>}
        intro={<>It has only ever seen normal things. Show it something strange, and it draws something normal. The difference gives the strange one away. Usually.</>}
      />

      <div className="lesson">
        <h2>No examples of the fault</h2>
        <p>
          A factory makes a million screws a day, and perhaps five are cracked. How do you train a classifier with five examples? And how do you train it for the fault that will come up next year for the first time? You can&rsquo;t. But you have <em>any number</em> of good screws.
        </p>
        <p>
          So turn it round. Train an autoencoder only on what&rsquo;s <strong>normal</strong>. It learns to rebuild normal things well. If something strange comes along, it will rebuild it badly. The size of the mistake is the alarm. This is called <strong>anomaly detection</strong>.
        </p>

        <PredictPrompt
          accent={VIOLET}
          prompt={<>I left one digit out of the training, each of the ten in turn. Will the network notice every missing digit equally well?</>}
          options={["Yes, unknown is unknown", "No, some slip through because they’re made of familiar parts", "It notices none of them"]}
          nudge="Locked in. Compare the ten bars."
        />

        <LabFrame
          accent={VIOLET}
          tryThis={<>Find the digit that&rsquo;s noticed worst. Can you imagine why? Then compare the three ways of measuring strangeness. Is the network worth the effort?</>}
          insight={<>The 1 and the 9 are noticed least, with 0.92 each. A 1 is a single stroke, and plenty of digits have one. A 9 can be put together from pieces of a 4, a 3 and a 7. So the network rebuilds them quite well, although it has never seen any. PCA is easier to fool still. And the simplest way of all is the best with every single digit.</>}
        >
          <OddDigitLab />
        </LabFrame>
        <p>
          That&rsquo;s the distance to the nearest training digit: {O.means.nearest.toFixed(2)} on average, against {O.means.network.toFixed(2)} for the network and {O.means.pca.toFixed(2)} for PCA. No training, two lines of code. So why would anybody take the network?
        </p>
        <p>
          For two reasons. The nearest one has to be looked for among <em>all</em> stored pictures, which is nothing with 1,200 digits and a lot with a million photos. And with large photos, the distance from pixel to pixel says little, because everything lies a bit differently each time. There, people first turn the picture into a <Link href="/learn/seeing-more/the-same-picture-twice" style={link}>code</Link> and then look for the nearest code. On top of that, the network shows you <em>where</em> it rebuilt badly. But do begin with the nearest neighbour.
        </p>

        <h2>In a few lines</h2>
        <CodeBlock setup={PIXEL_SETUP} fromScratch={codeOdd} />
        <CodeOutput>{outOdd}</CodeOutput>
        <p>
          The error alone isn&rsquo;t an alarm yet. You need a <strong>threshold</strong>. Take it from normal examples: if you can live with 5% false alarms, set it so that 5% of the normal ones lie above. How many real faults you&rsquo;ll find then, you only learn from real faults. So collect them, even if they&rsquo;re few. They&rsquo;re far too few for training, but not for testing.
        </p>

        <h2>What can go wrong</h2>
        <Facts
          head={["Trap", "Remedy"]}
          rows={[
            ["the network is so good that it rebuilds faults as well", "narrower, or smaller. It should only be able to do what’s normal"],
            ["a tiny scratch disappears in the mean over a million pixels", "look at the mistake in small windows and take the largest one"],
            ["there were faults among the “normal” examples", "it learns that they’re normal. Sort out the strangest per cent and train again"],
            ["normal changes: new lamp, new supplier", "everything sets off the alarm. Train again regularly"],
            ["rare isn’t faulty", "a red screw is strange and perfectly fine. Somebody has to look"],
          ]}
        />

        <DecisionPoint
          accent={VIOLET}
          question={<>A bank wants to find fraud among card payments. It has 50 million payments, and 40,000 of them were confirmed as fraud. What do you build?</>}
          options={[
            { label: "An autoencoder on the normal payments", verdict: "close", response: "It would find some, but with 40,000 labelled cases you’d be throwing away the most valuable thing you have." },
            { label: "A classifier on the labelled cases, and next to it a detector for what’s strange, whose findings people check", verdict: "best", response: "The classifier finds the known tricks. The detector finds what nobody has seen yet, and what people confirm becomes training data for the classifier." },
            { label: "A rule: everything above 1,000 euros is suspicious", verdict: "miss", response: "The thief pays 999. And your customers can’t buy a sofa any more." },
          ]}
        />

        <Quiz
          accent={VIOLET}
          quick
          questions={[{
            q: <>Your detector has an AUC of 0.95. One in 10,000 parts is faulty, and you accept 1% false alarms. It finds 80% of the faults. Of 100 alarms, how many are real?</>,
            options: ["About 95", "About 50", "About 1"],
            answer: 2,
            explain: <>In a million parts, 100 are faulty and 80 are found. But 1% of the other million gives 10,000 false alarms. So 80 of 10,080 are real, less than one in a hundred. With rare faults, false alarms decide everything.</>,
          }]}
        />

        <Backlinks items={[{ label: "ROC and AUC", href: "/learn/evaluation/roc-auc-and-pr-curves" }, { label: "Bayes' rule and rare events", href: "/learn/math-foundations/bayes" }]} />
      </div>

      <PrevNext prev={{ href: "/learn/autoencoders/few-units", label: "Few units at a time" }} next={{ href: "/learn/autoencoders/holes-in-the-map", label: "Holes in the map" }} />
    </article>
  );
}
