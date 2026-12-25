import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { DecisionPoint } from "@/components/DecisionPoint";
import { LabFrame } from "@/components/LabFrame";
import { M } from "@/components/Math";
import { NeoGatesLab } from "@/components/labs/NeoGatesLab";
import { AnalystQuestion, TransferBox, PlaybookRule } from "@/components/capstone/pedagogy";

export const metadata = {
  title: "The NEO field guide — Manifold",
  description:
    "What each column of the asteroid file means, and NASA's definition of hazardous read word by word: a size gate and an orbit gate. Move both, then cover the one the file doesn't have.",
};

const SPACE = "var(--c-space)";

export default function NeoFieldGuidePage() {
  return (
    <article>
      <LessonHeader
        chips={["Capstone", "Act 1 · Frame the field"]}
        title={<>The NEO field guide</>}
        intro={<>Read the columns like a local, then read the label’s definition word by word. That second read hands you the most important fact in the project.</>}
      />

      <div className="lesson">
        <AnalystQuestion>
          What does each column mean, and does the label’s official definition quietly depend on any of them?
        </AnalystQuestion>

        <h2>How NASA decides</h2>
        <p>An asteroid is <strong>potentially hazardous</strong> when it gets through two gates:</p>
        <ol style={ol}>
          <li><strong>It’s big enough.</strong> Its absolute magnitude is <M>{String.raw`H \le 22`}</M>, which means about 140 metres across or more.</li>
          <li><strong>Its orbit comes near enough.</strong> The closest the two <em>orbits</em> ever get is 0.05 AU or less, about 7.5 million km. Astronomers call that distance the <strong>MOID</strong>, the minimum orbit intersection distance.</li>
        </ol>
        <LabFrame
          accent={SPACE}
          tryThis={<>Get an asteroid through both gates. Then press “Cover what the file doesn’t have” and move the size again. When can you still be sure?</>}
          insight={<>With the second gate covered you can still wave through anything small, because it fails the first gate whatever its orbit does. Among the big ones you’re stuck. The file shows you half of the rule.</>}
        >
          <NeoGatesLab />
        </LabFrame>

        <h2>Reading the columns like a local</h2>
        <dl style={dl}>
          <div style={row}>
            <dt style={dt}><code>id</code>, <code>name</code></dt>
            <dd style={dd}>Which asteroid it is. They don’t predict anything, but keep <code>id</code>. You’ll need it.</dd>
          </div>
          <div style={row}>
            <dt style={dt}><code>absolute_magnitude</code></dt>
            <dd style={dd}>Brightness on a fixed scale, called H, and our stand-in for size. The scale runs <em>backwards</em>: a <strong>smaller H is a bigger rock</strong>. Going down by 5 makes it ten times as wide.</dd>
          </div>
          <div style={row}>
            <dt style={dt}><code>est_diameter_min</code>, <code>est_diameter_max</code></dt>
            <dd style={dd}>Estimated width in kilometres. Nobody measured it. It’s worked out from H.</dd>
          </div>
          <div style={row}>
            <dt style={dt}><code>relative_velocity</code></dt>
            <dd style={dd}>Speed past Earth on this flyby, in km/h.</dd>
          </div>
          <div style={row}>
            <dt style={dt}><code>miss_distance</code></dt>
            <dd style={dd}>How far from Earth it passed on this flyby, in km.</dd>
          </div>
          <div style={row}>
            <dt style={dt}><code>orbiting_body</code>, <code>sentry_object</code></dt>
            <dd style={dd}>What it goes around, and whether it’s on NASA’s list of objects watched for a possible impact.</dd>
          </div>
          <div style={row}>
            <dt style={dt}><code>hazardous</code></dt>
            <dd style={dd}>The label: NASA’s flag.</dd>
          </div>
        </dl>

        <DecisionPoint
          accent={SPACE}
          question={<>NASA’s first gate is in the file: it’s <code>absolute_magnitude</code>. Which column is the second gate?</>}
          options={[
            { label: "miss_distance", verdict: "miss", response: <>It’s the natural guess, and it’s wrong in a way that matters. <code>miss_distance</code> is where the rock was on <em>one</em> flyby. The MOID is the nearest the two orbits come <em>at all</em>. An asteroid can miss us by 60 million km this year and still be on an orbit that almost touches ours.</> },
            { label: "relative_velocity", verdict: "miss", response: <>Speed says how hard it would hit. NASA’s rule doesn’t mention speed.</> },
            { label: "None of them", verdict: "best", response: <>The second gate isn’t in the file. <code>miss_distance</code> looks like it, but it’s one flyby’s distance, and the MOID is the nearest the two orbits ever come. They’re related, and how to use that will take us most of the project to work out.</> },
          ]}
        />

        <Callout color={SPACE} title={<>The fact that shapes everything</>}>
          Half of the label is in our columns and half is missing. So size will look almost good enough, because it{" "}
          <em>is</em> half of the answer. The honest work is the other half: among the big ones, which orbits come near?
        </Callout>

        <TransferBox>
          Once you know how a label is made, sort your columns into <strong>gimmes</strong> (part of the definition) and{" "}
          <strong>real work</strong>. If one column is the whole definition, you don’t need a model. You need a lookup.
        </TransferBox>

        <PlaybookRule n={2}>
          <strong>Read the label’s definition word by word.</strong> A column that helped make the label is a gimme.
          Expect it to dominate, and judge yourself on what you add to it.
        </PlaybookRule>

        <PrevNext
          prev={{ href: "/learn/asteroid-hazard-capstone/researching-the-field", label: "Researching an unfamiliar field" }}
          next={{ href: "/learn/asteroid-hazard-capstone/research-questions", label: "Research questions & hypotheses" }}
        />
      </div>
    </article>
  );
}

const ol: React.CSSProperties = { margin: "0 0 14px", paddingLeft: "1.3em", fontSize: 15.5, color: "var(--muted)", lineHeight: 1.75 };
const dl: React.CSSProperties = { margin: "0 0 8px", display: "grid", gap: 1, background: "var(--border)", border: "1px solid var(--border)", borderRadius: 12, overflow: "hidden" };
const row: React.CSSProperties = { display: "flex", flexWrap: "wrap", gap: "2px 14px", background: "var(--surface)", padding: "12px 15px" };
const dt: React.CSSProperties = { flex: "0 0 170px", fontSize: 13.5, color: "var(--ink)", fontWeight: 500 };
const dd: React.CSSProperties = { flex: "1 1 260px", margin: 0, fontSize: 14.5, color: "var(--muted)", lineHeight: 1.6 };
