import { Backlinks } from "@/components/Backlinks";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { LabFrame } from "@/components/LabFrame";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { PredictPrompt } from "@/components/PredictPrompt";
import { NeoRowLab } from "@/components/labs/NeoRowLab";
import { AnalystQuestion, TransferBox, PlaybookRule } from "@/components/capstone/pedagogy";
import { NEO_SETUP } from "@/lib/neoSetup";

export const metadata = {
  title: "Load & look: what is one row? — Manifold",
  description:
    "The first five minutes with a new table: its shape, its types, a few real rows, the holes. Then the question that decides everything later: what is one row? Sort thirteen real rows and find out.",
};

const SPACE = "var(--c-space)";

export default function FirstLookPage() {
  return (
    <article>
      <LessonHeader
        chips={["Capstone", "Act 2 · First contact"]}
        title={<>Load &amp; look: what is one row?</>}
        intro={<>Five minutes to meet the data. Four quick looks that everyone does, and one question that most people skip and then pay for.</>}
      />

      <div className="lesson">
        <AnalystQuestion>I’ve just loaded a table I’ve never seen. What do I look at first, and what does one row stand for?</AnalystQuestion>

        <h2>Four quick looks</h2>
        <p>
          <strong>Shape</strong>: how much is there? <strong>Types</strong>: is each column what it says it is?{" "}
          <strong>Holes</strong>: what’s missing? <strong>A few real rows</strong>: numbers you can point at. Press Run.
          The whole file comes along, and you can change the code.
        </p>
        <CodeBlock fromScratch={codeLook} setup={NEO_SETUP} />
        <CodeOutput>{outLook}</CodeOutput>
        <p>
          It’s tidy. Not one hole in 90,836 rows, which is unusual enough to be a small warning. Real data has gaps, so
          somebody cleaned this before you got it. What did they throw away? Put it on the list of things you don’t know.
        </p>

        <h2>The fifth look: what is one row?</h2>
        <p>
          A table of asteroids <em>looks</em> as if one row is one asteroid. Don’t assume it. Here are thirteen real rows
          to check it on.
        </p>
        <LabFrame
          accent={SPACE}
          tryThis={<>Guess how many asteroids you’re looking at, then sort by id. After that, test the four columns: which ones stay the same inside an asteroid?</>}
          insight={<>Size and the hazard flag belong to the rock. Speed and distance belong to the flyby. The label sits at one level and half of your features at another. Hold on to that, because it comes back twice, and once it’s going to hurt.</>}
        >
          <NeoRowLab />
        </LabFrame>

        <PredictPrompt
          accent={SPACE}
          prompt={<>Now the whole file: 90,836 rows. How many different asteroids?</>}
          options={["About 90,000", "About 60,000", "About 27,000", "About 5,000"]}
          nudge="Locked in. The next cell counts them, and tests the columns on every asteroid."
        />
        <CodeBlock fromScratch={codeRow} setup={NEO_SETUP} />
        <CodeOutput>{outRow}</CodeOutput>

        <Callout color={SPACE} title={<>One row is one flyby</>}>
          27,423 asteroids stand behind 90,836 rows. The flag and the size never change inside an asteroid, in the whole
          file. The speed and the distance change almost every time. So the thing we want to predict is a fact about a{" "}
          <em>rock</em>, and we’ve been given a list of <em>events</em>.
        </Callout>

        <Backlinks label="Go deeper" items={[{ href: "/learn/data-workflow/the-unit-of-analysis", label: "What is one row?" }]} />

        <TransferBox>
          Say it out loud on your next dataset: is one row a customer or a purchase? A patient or a visit? A machine or a
          reading? If the row isn’t the thing you’re predicting about, everything after this needs more care.
        </TransferBox>

        <PlaybookRule n={4}>
          <strong>Look at shape, types, holes and a few rows, then ask what one row is.</strong> Check it. Does the thing
          you’re predicting about fill more than one row?
        </PlaybookRule>

        <PrevNext
          prev={{ href: "/learn/asteroid-hazard-capstone/research-questions", label: "Research questions & hypotheses" }}
          next={{ href: "/learn/asteroid-hazard-capstone/integrity", label: "Integrity audit: can I trust every row?" }}
        />
      </div>
    </article>
  );
}

const codeLook = `df = pd.read_csv("neo_v2.csv")

print("shape:", df.shape)
print("missing cells:", df.isna().sum().sum())
print()
print(df.dtypes)
print()
print(df[["id", "absolute_magnitude", "relative_velocity", "hazardous"]].head(3))`;

const outLook = `shape: (90836, 10)
missing cells: 0

id                      int64
name                   object
est_diameter_min      float64
est_diameter_max      float64
relative_velocity     float64
miss_distance         float64
orbiting_body          object
sentry_object            bool
absolute_magnitude    float64
hazardous                bool
dtype: object

        id  absolute_magnitude  relative_velocity  hazardous
0  2162635               16.73       13569.249224      False
1  2277475               20.00       73588.726663       True
2  2512244               17.83      114258.692129      False`;

const codeRow = `print("rows     :", len(df))
print("asteroids:", df["id"].nunique())
print()

by_rock = df.groupby("id")
for col in ["hazardous", "absolute_magnitude", "relative_velocity", "miss_distance"]:
    changes = (by_rock[col].nunique() > 1).sum()
    print(f"{col:19} changes inside {changes:6,} asteroids")`;

const outRow = `rows     : 90836
asteroids: 27423

hazardous           changes inside      0 asteroids
absolute_magnitude  changes inside      0 asteroids
relative_velocity   changes inside 15,902 asteroids
miss_distance       changes inside 15,902 asteroids`;
