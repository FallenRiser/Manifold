import { PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { ModelAnatomy } from "@/components/ModelAnatomy";
import { NeoField } from "@/components/figures/NeoField";
import { SkyPanel } from "@/components/figures/SkyPanel";
import { NeoTriageLab } from "@/components/labs/NeoTriageLab";

export const metadata = {
  title: "Capstone: Asteroid hazard — Manifold",
  description:
    "A complete classification project on 90,836 real asteroid flybys, worked the way a data scientist works a field they've never seen. A rule that only asks how big a rock is scores 0.87 and is nearly useless. Find out why, build something better, then do it again on two datasets of your own.",
};

const SPACE = "var(--c-space)";
const skyChip: React.CSSProperties = { fontSize: 13, borderRadius: 999, padding: "3px 11px" };

export default function NeoCapstoneHubPage() {
  return (
    <article>
      <SkyPanel motif>
        <div style={{ display: "flex", gap: 8, marginBottom: 14, flexWrap: "wrap" }}>
          <span style={{ ...skyChip, color: "var(--space-ink)", border: "1px solid var(--space-safe)" }}>Capstone</span>
          <span style={{ ...skyChip, color: "var(--space-faint)", border: "1px solid var(--space-border)" }}>End to end, classification</span>
        </div>
        <h1 className="font-display" style={{ fontSize: "clamp(36px, 6vw, 50px)", lineHeight: 1.04, margin: "0 0 14px", maxWidth: 640, color: "var(--space-ink)" }}>
          Is this asteroid worth <em>worrying</em> about?
        </h1>
        <p style={{ fontSize: 17.5, lineHeight: 1.6, maxWidth: 600, margin: 0, color: "var(--space-ink-soft)" }}>
          NASA tracks tens of thousands of rocks that pass near Earth, and almost none of them matter. The job is
          triage: which few deserve a person’s time?
        </p>
        <div style={{ marginTop: 20, borderTop: "1px solid var(--space-border)", paddingTop: 14 }}>
          <NeoField onDark />
          <div style={{ fontSize: 13.5, color: "var(--space-faint)", marginTop: 6, lineHeight: 1.55 }}>
            200 real asteroids. The{" "}<span style={{ color: "var(--space-haz)" }}>orange ones</span> carry NASA’s
            hazardous flag, and every one of them is above the dashed line, so they’re all big. But that top band is
            full of harmless big rocks too. <strong style={{ color: "var(--space-ink)" }}>That crowd is the whole job.</strong>
          </div>
        </div>
      </SkyPanel>

      <div className="lesson" style={{ marginTop: 18 }}>
        <h2>Do the job by hand first</h2>
        <p>
          Before any code, sit at the desk. You get twelve asteroids, and what the data file knows about each one: how
          big it is, how fast it went and how near it came. Three are hazardous. You have time to look into three.
        </p>
        <LabFrame
          accent={SPACE}
          tryThis={<>Play a few deals of round 1 and find a trick that works. Then take the same trick to round 2.</>}
          insight={<>In round 1, flagging the three biggest finds 1.7 of the 3 on average, more than twice what blind luck finds. In round 2 the same trick finds 0.67, and blind luck finds 0.75. Once every rock is big, size tells you nothing. This capstone is about round 2.</>}
        >
          <NeoTriageLab />
        </LabFrame>

        <h2>The uncomfortable number</h2>
        <p>
          Your round 1 trick is a real model: rank asteroids by size and flag the biggest. On the measure most people
          reach for, it scores <strong>0.87 out of 1</strong>. Most would call that a success and ship it. You’ve just
          seen what it’s worth among the rocks that matter.
        </p>
        <p>
          So this project isn’t about a clever algorithm. It’s about building a test that can’t flatter you, and then
          earning every improvement on it. Twice along the way, a number will look settled and turn out to be our own
          mistake. Both times the clue is on an earlier page, so keep your eyes open.
        </p>

        <ModelAnatomy
          accent={SPACE}
          form={<>A classifier that turns three facts about an asteroid (how big, how fast, how near) into a hazard score</>}
          loss={<>Log-loss while it trains. We judge it on precision and recall, because only one row in ten is hazardous</>}
          optimiser={<>Boosted trees in the end, but only after simpler models have shown what they can’t do</>}
        />

        <h2>What every page asks of you</h2>
        <ol style={ol}>
          <li><strong>The question</strong>, before asteroids come into it: “could the same thing be in both training and test?”</li>
          <li><strong>A guess.</strong> You commit to an answer first. That’s the part that makes it stick.</li>
          <li><strong>The real result</strong>, in a lab or in code you can run and change right here. The data comes with it.</li>
          <li><strong>One rule for your Playbook.</strong> By the end you’ll have twenty-one that work on any dataset.</li>
        </ol>
        <p>
          Then you graduate on two datasets nobody has framed for you: one about dead stars, and one about a bank.
        </p>

        <h2>The route</h2>
        <ol style={ol}>
          <li><strong>Frame the field.</strong> Learn enough about asteroids to not fool yourself, and write down what you expect.</li>
          <li><strong>First contact.</strong> Meet the data and find what’s wrong with it.</li>
          <li><strong>Explore.</strong> Turn pictures into numbers that could prove you wrong.</li>
          <li><strong>Lock the harness.</strong> Fix the measure and the split before there’s a model to fall in love with.</li>
          <li><strong>Climb.</strong> Five models, each one earning its place, until the climb stops and you have to ask why.</li>
          <li><strong>Interpret and hand over.</strong> What did it learn, what can it never know, and could you defend it?</li>
        </ol>

        <PrevNext
          prev={{ href: "/learn/boosting", label: "Boosting" }}
          next={{ href: "/learn/asteroid-hazard-capstone/researching-the-field", label: "Researching an unfamiliar field" }}
        />
      </div>
    </article>
  );
}

const ol: React.CSSProperties = { margin: "0 0 12px", paddingLeft: "1.3em", fontSize: 15.5, color: "var(--muted)", lineHeight: 1.8 };
