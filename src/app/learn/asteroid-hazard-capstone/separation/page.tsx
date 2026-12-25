import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { LabFrame } from "@/components/LabFrame";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { PredictPrompt } from "@/components/PredictPrompt";
import { NeoField } from "@/components/figures/NeoField";
import { NeoNarrowLab } from "@/components/labs/NeoNarrowLab";
import { AnalystQuestion, TransferBox, PlaybookRule } from "@/components/capstone/pedagogy";
import { NEO_MODEL_SETUP } from "@/lib/neoSetup";

export const metadata = {
  title: "What separates the classes? — Manifold",
  description:
    "On the whole file speed tells hazardous from harmless better than distance does. Throw out the small rocks and the order flips. Slide the size gate and watch a signal turn out to be borrowed.",
};

const SPACE = "var(--c-space)";

export default function SeparationPage() {
  return (
    <article>
      <LessonHeader
        chips={["Capstone", "Act 3 · Explore & analyse"]}
        title={<>What separates the classes?</>}
        intro={<>For each feature: do hazardous and harmless rocks look different? You’ll get an answer, and then you’ll watch it turn around.</>}
      />

      <div className="lesson">
        <AnalystQuestion>Which features tell the two classes apart, and is that real, or borrowed from something I already know?</AnalystQuestion>

        <h2>Look before you count</h2>
        <figure style={{ margin: "18px 0 6px" }}>
          <NeoField />
          <figcaption style={cap}>200 asteroids. Orange is hazardous, indigo is harmless. Bigger rocks are higher up.</figcaption>
        </figure>
        <p>
          The split is nearly all up and down. Every orange dot is above the size gate, and from left to right the colours
          are mixed. So size does the heavy lifting, and distance seems to do nothing. Seems.
        </p>

        <h2>One number per feature</h2>
        <p>
          Take a random hazardous flyby and a random harmless one, and use a single feature to say which is which. How
          often is it right? That’s the feature’s <strong>AUC</strong>. A coin flip gets 0.5 and a perfect feature gets 1.
        </p>
        <PredictPrompt
          accent={SPACE}
          prompt={<>After size, which feature does better on the whole file?</>}
          options={["Speed", "Miss distance", "They tie"]}
          nudge="Locked in. The code scores all three."
        />
        <CodeBlock fromScratch={codeAll} setup={NEO_MODEL_SETUP} />
        <CodeOutput>{outAll}</CodeOutput>
        <p>
          Speed looks like the second-best feature, and distance looks worthless. Plenty of people would drop it right
          here. But look at the picture again. What does the crowd of small rocks at the bottom do to these numbers?
        </p>

        <h2>Now take the small rocks away</h2>
        <p>
          We already know the small ones are harmless. They’re settled. What we need is a feature that works on the ones
          that <em>aren’t</em> settled.
        </p>
        <LabFrame
          accent={SPACE}
          tryThis={<>Slide slowly to the right, throwing out bigger and bigger rocks. Watch the two lines, and stop at 140 metres.</>}
          insight={<>Speed never knew anything about hazard. Big rocks happen to be measured at higher speeds, and big rocks are the hazardous ones, so speed was passing on what size already said. Hold size still and it falls to a coin flip. Distance goes the other way, and overtakes it at about 90 metres.</>}
        >
          <NeoNarrowLab />
        </LabFrame>
        <CodeBlock fromScratch={codeBig} setup={NEO_MODEL_SETUP} />
        <CodeOutput>{outBig}</CodeOutput>

        <Callout color={SPACE} title={<>The order flips, and that’s the finding</>}>
          Among the rocks that matter, <strong>how near it passed</strong> beats how fast it went. That makes sense. The
          missing half of NASA’s rule is about how near the orbits come, and distance is the only column that has anything
          to do with it. It’s a weak clue, at 0.604. Remember that it’s weak. We’ll come back to ask why.
        </Callout>

        <TransferBox>
          When one feature dominates, score the others again with it held still: only big companies, only adults, only
          weekdays. What survives is real. What vanishes was borrowed.
        </TransferBox>

        <PlaybookRule n={8}>
          <strong>Score every feature twice</strong>: on everything, and with the dominant feature held still. Believe the
          second number.
        </PlaybookRule>

        <PrevNext
          prev={{ href: "/learn/asteroid-hazard-capstone/distributions", label: "Distributions & transforms" }}
          next={{ href: "/learn/asteroid-hazard-capstone/hypotheses", label: "From plots to testable checks" }}
        />
      </div>
    </article>
  );
}

const codeAll = `def auc(rows, col):                      # whichever way round it works better
    a = roc_auc_score(rows["hazardous"], rows[col])
    return max(a, 1 - a)

for col in features:
    print(f"{col:19} {auc(df, col):.3f}")`;

const outAll = `absolute_magnitude  0.865
relative_velocity   0.679
miss_distance       0.542`;

const codeBig = `def auc(rows, col):
    a = roc_auc_score(rows["hazardous"], rows[col])
    return max(a, 1 - a)

big = df[df["absolute_magnitude"] <= 22]
print(len(big), "flybys by big asteroids,", f"{big['hazardous'].mean():.0%} hazardous")
for col in features:
    print(f"{col:19} {auc(big, col):.3f}")`;

const outBig = `29101 flybys by big asteroids, 30% hazardous
absolute_magnitude  0.539
relative_velocity   0.535
miss_distance       0.604`;

const cap: React.CSSProperties = { marginTop: 8, fontSize: 13.5, color: "var(--muted)", lineHeight: 1.55 };
