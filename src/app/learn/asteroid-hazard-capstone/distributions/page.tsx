import { Backlinks } from "@/components/Backlinks";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { LabFrame } from "@/components/LabFrame";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { PredictPrompt } from "@/components/PredictPrompt";
import { NeoShapeLab } from "@/components/labs/NeoShapeLab";
import { AnalystQuestion, TransferBox, PlaybookRule } from "@/components/capstone/pedagogy";
import { NEO_SETUP } from "@/lib/neoSetup";

export const metadata = {
  title: "Distributions & transforms — Manifold",
  description:
    "Everyone's reflex with astronomical numbers is to take the log. Try four transforms on three real columns and read the skew: not one of them wants a log.",
};

const SPACE = "var(--c-space)";

export default function DistributionsPage() {
  return (
    <article>
      <LessonHeader
        chips={["Capstone", "Act 3 · Explore & analyse"]}
        title={<>Distributions &amp; transforms</>}
        intro={<>Three real features are left. These are astronomical numbers, so the reflex is to take the log of everything. Check whether they want it.</>}
      />

      <div className="lesson">
        <AnalystQuestion>What shape is each column, and does it need changing, or am I about to do it out of habit?</AnalystQuestion>

        <h2>What a long tail does</h2>
        <p>
          <strong>Skew</strong> measures how lopsided a column is. Zero is balanced, plus means a long tail to the right,
          minus means a long tail to the left. A long tail bothers any model that adds things up: a handful of extreme rows
          pull on the fit harder than thousands of ordinary ones. Changing the scale can even it out. It can also make
          things worse.
        </p>
        <PredictPrompt
          accent={SPACE}
          prompt={<>How many of the three (size, speed, distance) end up most balanced with a log?</>}
          options={["All three", "Two", "One", "None"]}
          nudge="Locked in. Find the best treatment for each column below."
        />
        <LabFrame
          accent={SPACE}
          tryThis={<>For each column, find the treatment that gets the seesaw level, and keep it. Try the log on miss distance and watch what it does.</>}
          insight={<>Speed is lopsided, and a square root levels it. A log goes too far and tips it the other way. Size and distance are fine as they are. “Take the log” would have been wrong three times out of three.</>}
        >
          <NeoShapeLab />
        </LabFrame>
        <CodeBlock fromScratch={codeSkew} setup={NEO_SETUP} />
        <CodeOutput>{outSkew}</CodeOutput>

        <h2>Why each one is the way it is</h2>
        <ul style={ul}>
          <li><strong>Size is already a log.</strong> Astronomers define magnitude on a logarithmic scale of brightness. Taking its log again would be the log of a log.</li>
          <li><strong>Speed has a tail.</strong> A typical rock passes at about 44,000 km/h, and three of them went over 200,000.</li>
          <li><strong>Distance is nearly flat.</strong> Rocks pass at every distance, right up to 75 million km, where the file stops. That edge is half of the distance from Earth to the Sun, and somebody chose it. It’s a property of the file, not of space.</li>
        </ul>

        <Callout color={SPACE} title={<>Does it matter here?</>}>
          Less than you’d think. A tree only asks “is it more than this?”, and a square root doesn’t change the order of
          anything, so trees don’t notice. Logistic regression does notice, because it adds the columns up. We’ll leave the
          three as they are and say so, which is a decision too.
        </Callout>

        <Backlinks label="Go deeper" items={[{ href: "/learn/data-workflow/one-variable-at-a-time", label: "One variable at a time" }]} />

        <TransferBox>
          Before you change a column, ask what it <em>is</em>. Decibels, pH and earthquake magnitudes are logs already.
          Money and city sizes usually do want one. Then measure the skew before and after. It takes one line.
        </TransferBox>

        <PlaybookRule n={7}>
          <strong>Measure the shape before you change it.</strong> Column by column, before and after. A habit isn’t a
          reason.
        </PlaybookRule>

        <PrevNext
          prev={{ href: "/learn/asteroid-hazard-capstone/redundancy", label: "Redundancy: one feature in disguise" }}
          next={{ href: "/learn/asteroid-hazard-capstone/separation", label: "What separates the classes?" }}
        />
      </div>
    </article>
  );
}

const codeSkew = `ways = {"as it is": lambda v: v, "square root": np.sqrt, "log": np.log10}

print(f"{'skew':20}", *[f"{w:>12}" for w in ways])
for col in ["absolute_magnitude", "relative_velocity", "miss_distance"]:
    print(f"{col:20}", *[f"{change(df[col]).skew():12.2f}" for change in ways.values()])`;

const outSkew = `skew                     as it is  square root          log
absolute_magnitude          -0.14        -0.29        -0.45
relative_velocity            0.91         0.20        -0.69
miss_distance               -0.04        -0.61        -1.90`;

const ul: React.CSSProperties = { margin: "0 0 10px", paddingLeft: "1.3em", fontSize: 15.5, color: "var(--muted)", lineHeight: 1.75 };
