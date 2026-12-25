import Link from "next/link";
import { Backlinks } from "@/components/Backlinks";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { DecisionPoint } from "@/components/DecisionPoint";
import { GuessSlider } from "@/components/capstone/GuessSlider";
import { LabFrame } from "@/components/LabFrame";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { NeoRecordLab } from "@/components/labs/NeoRecordLab";
import { AnalystQuestion, TransferBox, PlaybookRule } from "@/components/capstone/pedagogy";
import { NEO_MODEL_SETUP } from "@/lib/neoSetup";

export const metadata = {
  title: "The plateau: the data, or us? — Manifold",
  description:
    "Two strong models have stopped at the same score. It looks like the ceiling of the data, and it isn't. Turn over sixteen asteroids' records, one flyby at a time, and find what we threw away.",
};

const SPACE = "var(--c-space)";

export default function ThePlateauPage() {
  return (
    <article>
      <LessonHeader
        chips={["Capstone", "Act 5 · Model, rung by rung"]}
        title={<>The plateau: the data, or us?</>}
        intro={<>The forest and boosting have both stopped just under 0.5. When a climb stops, there are two suspects. One is much more comfortable to accuse.</>}
      />

      <div className="lesson">
        <AnalystQuestion>My scores have stopped rising. Is that everything the data has to give, or is it something I did?</AnalystQuestion>

        <h2>The comfortable explanation</h2>
        <p>
          It practically writes itself. NASA’s rule needs the MOID, how near the two <em>orbits</em> come, and that isn’t in
          the file. Two strong models agree at about 0.48. So that must be the ceiling, and no model on these columns can do
          better. The first version of this project said exactly that.
        </p>
        <p>It’s a good story. It was also wrong, and the clue was on a page you’ve already read.</p>

        <DecisionPoint
          accent={SPACE}
          question={<>You have an afternoon left. What do you try?</>}
          options={[
            { label: "Tune boosting: more trees, smaller steps, other depths", verdict: "miss", response: <>We tried twelve settings. The best one got 0.479, up from 0.472. When the information isn’t in the row, no setting will find it there.</> },
            { label: "Ask NASA for the missing column", verdict: "close", response: <>It would work, and act 6 comes back to it. But first be sure you’ve used what you already have.</> },
            { label: "Go back and ask again what one row is", verdict: "best", response: <>A row is one <em>flyby</em>. The label is about the <em>asteroid</em>. Every model so far has looked at a single flyby and been asked about the rock behind it, while the other flybys of that same rock sat a few rows further down. Nobody ever showed it those.</> },
          ]}
        />

        <h2>What one flyby can prove</h2>
        <DecisionPoint
          accent={SPACE}
          question={<>An asteroid was once recorded passing 5 million km from Earth. What does that tell you about its MOID, the nearest the two orbits come?</>}
          options={[
            { label: "Nothing. It’s one flyby", verdict: "miss", response: <>It tells you quite a lot. The rock and Earth were each somewhere on their orbits, 5 million km apart. So the orbits come at least that near.</> },
            { label: "It’s 5 million km at the most", verdict: "best", response: <>The rock was on its orbit and Earth was on its own, and they were 5 million km apart. So the orbits come at least that near. Every flyby puts a <em>lid</em> on the MOID, and the lowest lid is the closest pass on record.</> },
            { label: "It’s 5 million km at the least", verdict: "miss", response: <>It’s the other way round. They could well come nearer somewhere else along the way. They can’t be farther apart than a gap we’ve actually seen.</> },
          ]}
        />
        <p>
          So a far flyby proves nothing. The rock may have been on the wrong side of its orbit. But a near one proves the
          orbits come near, and it goes on proving it. Turn over some records and see how that feels.
        </p>
        <LabFrame
          accent={SPACE}
          tryThis={<>Call the first few asteroids after a single flyby. Then change your ways, and turn over the whole record before you call. The shaded strip is NASA’s 7.5 million km.</>}
          insight={<>One flyby is a random draw. The record is evidence. The closest pass can only ever move nearer, and once it’s inside the strip you know. Far passes never settle it, but ten of them in a row do start to mean something.</>}
        >
          <NeoRecordLab />
        </LabFrame>

        <h2>One extra column</h2>
        <GuessSlider
          accent={SPACE}
          prompt={<>Same boosting, same rows, same split. We add one column to every row: the closest pass on that asteroid’s whole record. Boosting had 0.472. What does it get now?</>}
          min={0.4} max={1} step={0.01} start={0.5} actual={0.709} decimals={3}
          reveal={<>From 0.472 to 0.709, without a single new measurement. It was in the file the whole time.</>}
        />
        <CodeBlock fromScratch={codeColumn} setup={NEO_MODEL_SETUP} />
        <CodeOutput>{outColumn}</CodeOutput>
        <p>
          We dealt again twenty times, as you’d expect by now. The new column wins every deal, and boosting’s worst score with
          it, 0.698, is far above the best it ever got without it.
        </p>

        <DecisionPoint
          accent={SPACE}
          question={<>We’ve just used other rows to fill in a row. Is that a leak?</>}
          options={[
            { label: "Yes. Rows mustn’t know about each other", verdict: "miss", response: <>It’s a good reflex. But ask what crossed the line. The split deals out whole asteroids, so a test rock’s record is made of its own flybys only. No training rock went into it, and no label did.</> },
            { label: "No. It’s only a column", verdict: "close", response: <>You’re right, but that isn’t a reason. Plenty of leaks are only a column. Check where the numbers come from: this rock’s own flybys, no labels, and nothing from the other side of the split.</> },
            { label: "No, if those flybys are on record on the day you have to decide", verdict: "best", response: <>That’s the test for any feature: would I have this number at that moment? For an asteroid that’s been in the catalogue for years, yes. For one that was found last night, there’s only one flyby. Act 6 looks at those separately.</> },
          ]}
        />

        <h2>Now make the row the thing</h2>
        <p>
          Once you’ve seen it, go all the way. The question is about an asteroid, so give each asteroid <strong>one row</strong>:
          its size, its closest pass, and its typical speed. 90,836 flybys become 27,423 rocks.
        </p>
        <CodeBlock fromScratch={codeRocks} setup={NEO_MODEL_SETUP} />
        <CodeOutput>{outRocks}</CodeOutput>
        <p>
          The scoreboard has changed, so every score has to be taken again. A rock now counts once, and not once for every
          visit. Guessing falls to 0.083, the size rule to 0.231, and the leak from act 4 can’t happen any more, because no rock
          has two rows. Even the test got simpler when the row became the right thing.
        </p>

        <Callout color={SPACE} title={<>The ceiling was ours</>}>
          We’d written it down ourselves in act 2: “the thing we want to predict is a fact about a rock, and we’ve been given a
          list of events”. Then we handled it as a problem for the <em>split</em>, and forgot that it was also a problem for the{" "}
          <em>features</em>. (<Link href="/learn/asteroid-hazard-capstone/first-look">Load &amp; look</Link> is where it stands.)
        </Callout>

        <Backlinks label="Go deeper" items={[{ href: "/learn/data-workflow/the-unit-of-analysis", label: "What is one row?" }]} />

        <TransferBox>
          Write down what one row is and what your prediction is about. If they’re different things, ask what you know about
          the whole thing: a customer’s last ten orders, a patient’s highest reading, a machine’s longest stop. The best
          feature is often one line of <code>groupby</code>.
        </TransferBox>

        <PlaybookRule n={17}>
          <strong>When the climb stops, suspect yourself first.</strong> Before you blame the data, ask again what a row is,
          and what you threw away to make it.
        </PlaybookRule>

        <PrevNext
          prev={{ href: "/learn/asteroid-hazard-capstone/gradient-boosting", label: "Gradient boosting" }}
          next={{ href: "/learn/asteroid-hazard-capstone/model-comparison", label: "Model comparison" }}
        />
      </div>
    </article>
  );
}

const codeColumn = `from sklearn.ensemble import HistGradientBoostingClassifier

closest = df.groupby("id")["miss_distance"].transform("min").to_numpy()   # nearest pass of this row's asteroid
X_plus = np.column_stack([X, closest])

for name, data in {"one flyby": X, "plus closest pass": X_plus}.items():
    model = HistGradientBoostingClassifier(random_state=0).fit(data[train], y[train])
    print(f"{name:18} {average_precision_score(y[test], model.predict_proba(data[test])[:, 1]):.3f}")`;

const outColumn = `one flyby          0.472
plus closest pass  0.709`;

const codeRocks = `from sklearn.ensemble import HistGradientBoostingClassifier

rocks = df.groupby("id").agg(
    H=("absolute_magnitude", "first"),
    closest=("miss_distance", "min"),
    speed=("relative_velocity", "median"),
    hazardous=("hazardous", "first"),
)
held_out = rocks.index.isin(df["id"].iloc[test])          # the same test asteroids as before
cols = ["H", "closest", "speed"]
print(len(rocks), "asteroids,", held_out.sum(), "of them held back")

model = HistGradientBoostingClassifier(random_state=0)
model.fit(rocks.loc[~held_out, cols], rocks.loc[~held_out, "hazardous"])
truth = rocks.loc[held_out, "hazardous"]
print("guessing         :", round(truth.mean(), 3))
print("flag the biggest :", round(average_precision_score(truth, -rocks.loc[held_out, "H"]), 3))
print("boosting         :", round(average_precision_score(truth, model.predict_proba(rocks.loc[held_out, cols])[:, 1]), 3))`;

const outRocks = `27423 asteroids, 6856 of them held back
guessing         : 0.083
flag the biggest : 0.231
boosting         : 0.675`;
