import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { DecisionPoint } from "@/components/DecisionPoint";
import { GuessSlider } from "@/components/capstone/GuessSlider";
import { LabFrame } from "@/components/LabFrame";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { NeoAuditLab } from "@/components/labs/NeoAuditLab";
import { AnalystQuestion, TransferBox, PlaybookRule } from "@/components/capstone/pedagogy";
import { NEO_SETUP } from "@/lib/neoSetup";

export const metadata = {
  title: "Integrity audit: can I trust every row? — Manifold",
  description:
    "Three cheap checks before any modelling: columns that carry nothing, how rare the thing you're looking for is, and whether the same asteroid sits in many rows. Audit all ten columns yourself.",
};

const SPACE = "var(--c-space)";

export default function IntegrityPage() {
  return (
    <article>
      <LessonHeader
        chips={["Capstone", "Act 2 · First contact"]}
        title={<>Integrity audit: can I trust every row?</>}
        intro={<>No missing values doesn’t mean nothing’s wrong. Three cheap checks find the kind of trouble that never raises an error and quietly ruins a project.</>}
      />

      <div className="lesson">
        <AnalystQuestion>Which columns carry nothing, how rare is the thing I’m after, and who is in here more than once?</AnalystQuestion>

        <h2>Check 1: does every column say something?</h2>
        <p>
          A column with one value everywhere can’t tell any two rows apart. It takes one line of code to find those. The
          rest of the audit takes a person: what <em>is</em> each column, and what would it do in a model?
        </p>
        <LabFrame
          accent={SPACE}
          tryThis={<>Put all ten columns into a pile. Try it on the names first, then count the distinct values and see whether you’d change anything.</>}
          insight={<>One of them has a name that sounds like the most important column in the file, and it’s False in every row. Names promise things. Counts tell you.</>}
        >
          <NeoAuditLab />
        </LabFrame>
        <CodeBlock fromScratch={codeDead} setup={NEO_SETUP} />
        <CodeOutput>{outDead}</CodeOutput>
        <p>
          The two empty columns still tell you something about the file. It only holds rocks that pass Earth, and none of
          them is on the impact watch list. Drop them as features, and write that scope down.
        </p>

        <h2>Check 2: how rare is a hazard?</h2>
        <GuessSlider
          accent={SPACE}
          prompt={<>What share of the rows is hazardous, in percent?</>}
          min={0} max={50} step={0.5} start={25} actual={9.7} decimals={1}
          reveal={<>One row in ten. So a model that says “never hazardous” to everything is right 90% of the time, and finds nothing.</>}
        />
        <CodeBlock fromScratch={codeRare} setup={NEO_SETUP} />
        <CodeOutput>{outRare}</CodeOutput>
        <Callout color={SPACE} title={<>That was the fourth trap</>}>
          People post scores above 90% on this file and stop there. From now on, 90% accuracy is what you get for doing
          nothing. Act 4 picks a better measure, but this one’s already out.
        </Callout>

        <h2>Check 3: who is in here twice?</h2>
        <p>You know that asteroids come back. How much of the file is that?</p>
        <CodeBlock fromScratch={codeTwice} setup={NEO_SETUP} />
        <CodeOutput>{outTwice}</CodeOutput>
        <p>
          Almost nine rows in ten have a twin: the same rock, with the same size and the same flag, on another day. Now
          think about what comes next in every project. You’ll shuffle the rows and hold some back as a test.
        </p>
        <DecisionPoint
          accent={SPACE}
          question={<>87% of the rows belong to an asteroid with more rows elsewhere. How do you split them into train and test?</>}
          options={[
            { label: "Shuffle the rows. That’s what train_test_split does", verdict: "miss", response: <>The same rock would land on both sides, with its size and its flag. The model can recognise it instead of judging it. In act 4 you’ll measure what that does to a score.</> },
            { label: "Keep only the first row of each asteroid", verdict: "close", response: <>It closes the leak. But it also throws away two thirds of what you know, because every other flyby had a speed and a distance of its own. Keep half of this idea in your head, though. One row per asteroid is going to come back.</> },
            { label: "Split by asteroid: all of a rock’s rows on the same side", verdict: "best", response: <>The test then holds only rocks the model has never met, which is exactly the job. And you keep every flyby. In scikit-learn it’s <code>GroupShuffleSplit</code> with the <code>id</code> as the group.</> },
          ]}
        />

        <TransferBox>
          Run these three on anything: count distinct values, count the thing you’re after, and ask who appears twice. The
          last one hides well. The same patient on two visits, the same customer in two months, two photos of one street.
        </TransferBox>

        <PlaybookRule n={5}>
          <strong>Audit before you model.</strong> Drop columns that never change, know how rare your target is, and find
          out who fills more than one row.
        </PlaybookRule>

        <PrevNext
          prev={{ href: "/learn/asteroid-hazard-capstone/first-look", label: "Load & look: what is one row?" }}
          next={{ href: "/learn/asteroid-hazard-capstone/redundancy", label: "Redundancy: one feature in disguise" }}
        />
      </div>
    </article>
  );
}

const codeDead = `# how many different values does each column have?
print(df.nunique().sort_values(kind="stable").to_string())`;

const outDead = `orbiting_body             1
sentry_object             1
hazardous                 2
est_diameter_min       1638
est_diameter_max       1638
absolute_magnitude     1638
id                    27423
name                  27423
miss_distance         90536
relative_velocity     90828`;

const codeRare = `hazards = df["hazardous"].sum()
print("hazardous:", hazards)
print("harmless :", len(df) - hazards)
print("share    :", round(hazards / len(df), 4))`;

const outRare = `hazardous: 8840
harmless : 81996
share    : 0.0973`;

const codeTwice = `times = df["id"].map(df["id"].value_counts())     # how often this row's asteroid appears

print("rows whose asteroid has other rows:", (times > 1).sum(), f"({(times > 1).mean():.0%})")
print("most rows for a single asteroid   :", times.max())`;

const outTwice = `rows whose asteroid has other rows: 79315 (87%)
most rows for a single asteroid   : 43`;
