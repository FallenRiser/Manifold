import { Backlinks } from "@/components/Backlinks";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { LabFrame } from "@/components/LabFrame";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { M } from "@/components/Math";
import { PredictPrompt } from "@/components/PredictPrompt";
import { Quiz } from "@/components/Quiz";
import { NeoPairsLab } from "@/components/labs/NeoPairsLab";
import { AnalystQuestion, TransferBox, PlaybookRule } from "@/components/capstone/pedagogy";
import { NEO_SETUP } from "@/lib/neoSetup";

export const metadata = {
  title: "Redundancy: one feature in disguise — Manifold",
  description:
    "Three of the size columns are the same column. A plain correlation of −0.56 hides it completely; on a log scale it is exactly −1. Hunt through the pairs and find out why.",
};

const SPACE = "var(--c-space)";

export default function RedundancyPage() {
  return (
    <article>
      <LessonHeader
        chips={["Capstone", "Act 2 · First contact"]}
        title={<>Redundancy: one feature in disguise</>}
        intro={<>Five number columns are left. That doesn’t mean five pieces of information. Some columns are another column wearing a hat.</>}
      />

      <div className="lesson">
        <AnalystQuestion>Are any of my columns secretly the <em>same</em> column: a copy, a rescaling, or a formula of another?</AnalystQuestion>

        <h2>Correlate everything with everything</h2>
        <p>
          People use a correlation table to find columns that go with the <em>target</em>. Its quieter use is finding
          columns that go with <em>each other</em>. A correlation of exactly 1 or −1 isn’t a strong relationship. It’s one
          column, twice.
        </p>
        <PredictPrompt
          accent={SPACE}
          prompt={<>The width of a rock is worked out from its brightness H. So how strongly will the two correlate?</>}
          options={["Perfectly, −1.00", "Strongly, around −0.9", "Only so-so, around −0.6"]}
          nudge="Locked in. Find that pair in the grid, on both scales."
        />
        <LabFrame
          accent={SPACE}
          tryThis={<>There are ten pairs. Hunt for pairs at exactly 1 or −1 on the plain scale. Then switch to the log scale and hunt again.</>}
          insight={<>One perfect pair turns into three. H and the two widths are one fact in three outfits. The plain scale shows −0.56 for a pair that’s locked together, because correlation only sees straight lines and this relationship is a curve.</>}
        >
          <NeoPairsLab />
        </LabFrame>

        <h2>Why −0.56 was hiding a −1</h2>
        <p>
          Width falls by a constant <em>factor</em> for every step of H: <M>{String.raw`D \propto 10^{-0.2H}`}</M>. That’s
          a steep curve, and correlation measures how well a straight line fits. Take the log of the width and the curve
          becomes a line.
        </p>
        <CodeBlock fromScratch={codePairs} setup={NEO_SETUP} />
        <CodeOutput>{outPairs}</CodeOutput>

        <h2>Where the two widths come from</h2>
        <p>
          The largest width is always 2.236 times the smallest one. Why that number? Brightness doesn’t give you size on
          its own. A small shiny rock and a big dull one look equally bright. So NASA works the width out twice, once as if
          the rock reflects 25% of the light and once as if it reflects 5%.
        </p>
        <CodeBlock fromScratch={codeWidth} setup={NEO_SETUP} />
        <CodeOutput>{outWidth}</CodeOutput>
        <p>
          Both columns come back to the last digit, out of H alone, and <M>{String.raw`\sqrt{0.25/0.05} = \sqrt5 = 2.236`}</M>.
          The range between them is an honest one: it says how little we know about the rock’s colour. But for a model there’s
          one fact here, and it’s H.
        </p>
        <Callout color={SPACE} title={<>Keep the source, drop the copies</>}>
          We keep <code>absolute_magnitude</code>, because it’s the one that was measured. The copies don’t only take up
          room. Three copies of size would make a linear model spread one weight over three columns, and none of the three
          would mean anything. We’re down to <strong>three features</strong>: size, speed and distance.
        </Callout>

        <Quiz
          title="Act 2 checkpoint"
          accent={SPACE}
          questions={[
            { q: <>Two columns correlate at 0.55. Could they still be exactly the same information?</>, options: ["No. That would show as 1", "Yes, if one is a curved function of the other", "Only if one of them has missing values"], answer: 1, explain: <>Correlation measures straight lines. A steep curve can hide a perfect relationship. Plot the pair, or try a log.</> },
            { q: <>A hospital file has one row per blood test, and you want to predict which <em>patients</em> will be readmitted. What do you do before splitting?</>, options: ["Shuffle the rows well", "Find out which patients have several rows, and keep each patient on one side", "Drop every patient with several rows"], answer: 1, explain: <>It’s the asteroids again. The row is a test and the prediction is about a patient. A random split would put the same person on both sides.</> },
            { q: <>A column called <code>is_high_risk</code> is False in every one of your million rows. Keep it?</>, options: ["Yes, the name says it matters", "Drop it as a feature, and note what it says about who’s in the file", "Yes, trees will sort it out"], answer: 1, explain: <>It can’t separate any two rows. But it does tell you that your file holds no high-risk cases, and that limits what you may claim.</> },
          ]}
        />

        <Backlinks label="Go deeper" items={[{ href: "/learn/linear-regression/multicollinearity", label: "Multicollinearity" }]} />

        <TransferBox>
          Compute all the pairs early, and look for the extremes. Miles and kilometres, a price with and without tax, a
          date of birth and an age. And when you find a twin, ask why it’s there. The answer usually tells you how the data
          was made.
        </TransferBox>

        <PlaybookRule n={6}>
          <strong>Look for columns that are the same column.</strong> A correlation of exactly 1 or −1 on the right scale,
          or a ratio that never changes. Keep the source.
        </PlaybookRule>

        <PrevNext
          prev={{ href: "/learn/asteroid-hazard-capstone/integrity", label: "Integrity audit: can I trust every row?" }}
          next={{ href: "/learn/asteroid-hazard-capstone/distributions", label: "Distributions & transforms" }}
        />
      </div>
    </article>
  );
}

const codePairs = `H = df["absolute_magnitude"]
width = df["est_diameter_min"]

print("H and width          :", round(np.corrcoef(H, width)[0, 1], 3))
print("H and the log of width:", round(np.corrcoef(H, np.log10(width))[0, 1], 6))

ratio = df["est_diameter_max"] / df["est_diameter_min"]
print("largest / smallest width, over all rows:", round(ratio.min(), 6), "to", round(ratio.max(), 6))`;

const outPairs = `H and width          : -0.56
H and the log of width: -1.0
largest / smallest width, over all rows: 2.236068 to 2.236068`;

const codeWidth = `first = df.iloc[0]
print("in the file :", round(first["est_diameter_min"], 6), round(first["est_diameter_max"], 6))

for shine in (0.25, 0.05):                       # share of sunlight the rock reflects
    km = 1329 / shine ** 0.5 * 10 ** (-first["absolute_magnitude"] / 5)
    print(f"if {shine:.0%} shiny:", round(km, 6))`;

const outWidth = `in the file : 1.198271 2.679415
if 25% shiny: 1.198271
if 5% shiny: 2.679415`;
