import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { Quiz } from "@/components/Quiz";
import { SkyPanel } from "@/components/figures/SkyPanel";
import { AnalystQuestion, TransferBox } from "@/components/capstone/pedagogy";
import { asset } from "@/lib/asset";

export const metadata = {
  title: "Verdict, playbook & notebook — Manifold",
  description:
    "Half the false alarms for the same catch, and a model that worked out NASA's two limits by itself. Recall the Playbook on six problems from other fields, keep all twenty-one rules, download the notebook, and defend the project in an interview.",
};

const SPACE = "var(--c-space)";

const PLAYBOOK: { phase: string; rules: string[] }[] = [
  { phase: "Frame the field", rules: [
    "Research before you open the file: who made it, what the columns mean, how the label is decided.",
    "Read the label’s definition word by word. A column that helped make it is a gimme.",
    "Write predictions that could be wrong, with numbers, before you look.",
  ] },
  { phase: "First contact", rules: [
    "Look at shape, types, holes and a few rows. Then ask what one row is.",
    "Audit: columns that never change, how rare the target is, who fills more than one row.",
    "Look for columns that are the same column, on the right scale. Keep the source.",
  ] },
  { phase: "Explore", rules: [
    "Measure the shape of a column before you change it, and after.",
    "Score every feature twice: on everything, and with the dominant feature held still.",
    "Turn every plot into a number that could sink you, and write a verdict.",
  ] },
  { phase: "Lock the harness", rules: [
    "Choose the measure from the cost of the mistakes, before there’s a model.",
    "Split by the thing, not by the row.",
    "Set the bar: the simplest sensible rule, not guessing.",
  ] },
  { phase: "Climb", rules: [
    "Start with a model you can read, and read it before you score it.",
    "Turn the dial while watching seen and unseen data. Open the test set once.",
    "Average nervous models, and confirm the gain on the honest split.",
    "Never crown a winner on one split. Play the same deals and count the wins.",
    "When the climb stops, suspect yourself first. What did you throw away to make a row?",
    "Complexity has to earn its keep. Better rows beat better models.",
    "A cut-off is a decision about cost. Choose it on held-back training data.",
  ] },
  { phase: "Interpret and hand over", rules: [
    "Question the model, not only its score. Shuffle a column, slide an input, compare with what’s known.",
    "Say who it fails, and when you shouldn’t use it.",
  ] },
];

const DEFEND: { q: string; a: React.ReactNode }[] = [
  { q: "Your PR-AUC is 0.675. Is that good?", a: <>Per asteroid, guessing gets 0.083 and “flag the biggest” gets 0.231. In practice, it catches 90% of the hazards with 846 false alarms, and the size rule needs 1,620 for the same catch. I’d show you that number first.</> },
  { q: "An earlier version of this got 0.478. What changed?", a: <>Not the model. The label is a fact about an asteroid, and we were showing the model one flyby at a time. Adding the closest pass on the asteroid’s record took the same boosting on the same split from 0.472 to 0.709. Then we made the asteroid the row and scored everything again, which gives 0.675 on the new scale.</> },
  { q: "Isn’t that a leak? You used other rows.", a: <>They’re other flybys of the same rock, with no labels, and the split keeps a rock’s flybys together. The real condition is that they’re on record when you have to decide. For a rock found last night they aren’t, and there the score falls to 0.549. That’s in the report.</> },
  { q: "Why did you split by asteroid?", a: <>Because 87% of the rows belong to a rock with other rows. With a random split, the forest scores 0.566. On rocks it has never met, it scores 0.478. The difference is memory.</> },
  { q: "Why boosting? Didn’t the forest beat it?", a: <>On one split. Over twenty deals of single flybys, boosting won 16. With one row per asteroid it won all 20, by 0.014 on average, and its file is about 270 times smaller.</> },
  { q: "How do you know that it learnt something real?", a: <>We asked it about rocks of every size at every distance. It changes its mind at about 140 metres and at about 7.5 million km. Those are NASA’s two limits, and it was never told either of them.</> },
  { q: "When shouldn’t I use it?", a: <>When the orbit is known. Then you can look up the MOID, and NASA’s own rule beats any model. It’s for the time before that, and it gets better with every flyby on record.</> },
];

export default function TakeawaysPage() {
  return (
    <article>
      <LessonHeader
        chips={["Capstone", "Act 6 · Interpret & hand off"]}
        title={<>Verdict, playbook &amp; notebook</>}
        intro={<>Say what you found in two sentences. Then find out how much of the method has stayed with you, before you look at the list.</>}
      />

      <div className="lesson">
        <SkyPanel motif seed={5}>
          <div style={{ fontSize: 14, color: "var(--space-faint)", fontWeight: 600, marginBottom: 8 }}>The verdict</div>
          <div style={{ fontSize: 20, lineHeight: 1.5, color: "var(--space-ink)", maxWidth: "40ch" }}>
            To catch nine hazards in ten, “flag the biggest” raises 1,620 false alarms. Ours raises{" "}
            <strong style={{ color: "var(--space-haz)" }}>846</strong>.
          </div>
          <div style={{ fontSize: 15, lineHeight: 1.65, color: "var(--space-ink-soft)", marginTop: 12, maxWidth: "54ch" }}>
            The model came last and mattered least. What made the difference was a measure and a split that couldn’t flatter
            us, and one question asked a second time: what is a row?
          </div>
        </SkyPanel>

        <AnalystQuestion>What did I learn here that will still be true on the next dataset?</AnalystQuestion>

        <h2>From memory first</h2>
        <p>Six situations, and not an asteroid in sight. Which rule would have helped?</p>
        <Quiz
          title="The Playbook, somewhere else"
          accent={SPACE}
          questions={[
            { q: <>A model spots pneumonia on chest X-rays with 97% accuracy. At a second hospital it gets 71%. Many patients had several X-rays, and the images were shuffled before the split.</>, options: ["Split by patient, not by image", "Use more trees", "Take the log of the pixels"], answer: 0, explain: <>The same lungs were in training and test. The model had learnt to recognise people. (The scanner is worth checking too.)</> },
            { q: <>A model predicts which customers will cancel. Its best feature by far is <code>cancellation_reason</code>.</>, options: ["Give that feature more weight", "Ask how, and when, that column gets filled in", "Shuffle it to see how much it helps"], answer: 1, explain: <>It’s filled in after they cancel. Read how the label is made, and ask what you’d know on the day you have to decide.</> },
            { q: <>Five models for predicting broken machines all stop at 0.61. Every row is one hour of one machine.</>, options: ["0.61 is the ceiling", "Try a neural network", "Give each row something about the machine’s last week"], answer: 2, explain: <>The plateau again. The row is an hour, and the fault builds up over days. Find out what you threw away before you blame the data.</> },
            { q: <>Model A beats model B by 0.004 on the test set. The team wants to rebuild everything around A.</>, options: ["Do it. Better is better", "Play twenty more splits first, and count the wins", "Average the two scores"], answer: 1, explain: <>One split is an anecdote. If A wins 11 of 20, you’ve saved yourself a rebuild.</> },
            { q: <>A fraud team can check 50 payments a day. The model runs with the default cut-off and flags 900.</>, options: ["Move the cut-off up until it flags about 50", "Train a model that finds less fraud", "Hire more people, since 0.5 is correct"], answer: 0, explain: <>The cut-off is a policy, and here the budget sets it. The ranking stays the same.</> },
            { q: <>99.8% of the parts from a factory are fine. A supplier offers a detector with 99.8% accuracy.</>, options: ["Buy it", "Ask how many of the faulty parts it finds", "Ask for its ROC-AUC"], answer: 1, explain: <>Calling every part fine also gets 99.8%. Ask about the thing you’re after.</> },
          ]}
        />

        <h2>The Playbook</h2>
        <p>All twenty-one, to keep. Copy them into your next project and tick them off.</p>
        <div style={{ display: "grid", gap: 14, margin: "18px 0 6px" }}>
          {PLAYBOOK.map((group, gi) => {
            const start = PLAYBOOK.slice(0, gi).reduce((n, g) => n + g.rules.length, 0);
            return (
              <div key={group.phase} style={{ border: "1px solid var(--border)", borderRadius: 14, background: "var(--surface)", overflow: "hidden" }}>
                <div className="font-display" style={{ fontSize: 14, color: SPACE, fontWeight: 650, padding: "9px 14px", background: "var(--field-space)" }}>{group.phase}</div>
                <ol style={{ margin: 0, padding: "8px 0" }}>
                  {group.rules.map((r, i) => (
                    <li key={r} style={{ display: "flex", gap: 12, alignItems: "baseline", padding: "6px 14px", listStyle: "none" }}>
                      <span className="font-display" style={{ flexShrink: 0, fontSize: 13, fontWeight: 700, color: SPACE, width: 20 }}>{start + i + 1}</span>
                      <span style={{ fontSize: 14.5, color: "var(--ink)", lineHeight: 1.55 }}>{r}</span>
                    </li>
                  ))}
                </ol>
              </div>
            );
          })}
        </div>

        <h2 id="reproduce-it-yourself">Take it home</h2>
        <p>The notebook holds every cell from these pages, in order, with what each one printed. It needs the data file beside it.</p>
        <div style={{ display: "grid", gap: 8, margin: "0 0 1.4rem" }}>
          {[
            { href: "/capstone/neo-hazard-capstone.ipynb", name: "neo-hazard-capstone.ipynb", desc: "the whole project as a Jupyter notebook" },
            { href: "/capstone/neo_v2.csv", name: "neo_v2.csv", desc: "90,836 flybys, traps included" },
          ].map((f) => (
            <a key={f.name} href={asset(f.href)} download style={{ display: "block", background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 12, padding: "10px 14px", textDecoration: "none" }}>
              <span className="font-display" style={{ fontSize: 14, fontWeight: 600, color: "var(--ink)" }}>↓ {f.name}</span>
              <span style={{ display: "block", fontSize: 13.5, color: "var(--muted)", marginTop: 2, lineHeight: 1.5 }}>{f.desc}</span>
            </a>
          ))}
        </div>

        <h2>Defend it</h2>
        <p>Seven questions a sceptical panel would ask. Answer each one out loud, then open it.</p>
        {DEFEND.map((d) => (
          <details key={d.q} style={detailsBox}>
            <summary style={summaryRow}>{d.q}</summary>
            <div style={{ fontSize: 14.5, lineHeight: 1.65, color: "var(--muted)", padding: "8px 2px 4px" }}>{d.a}</div>
          </details>
        ))}

        <Callout color={SPACE} title={<>Two more to go, and nobody will hold your hand</>}>
          The next two pages are your graduation. One dataset is near: another catalogue of things in the sky. The other is far:
          a bank, its customers and a telephone. The rules are the same and the traps are different.
        </Callout>

        <TransferBox>
          Before you go on, write down the rules you remember without scrolling up. Those are the ones you already own.
        </TransferBox>

        <PrevNext
          prev={{ href: "/learn/asteroid-hazard-capstone/limits", label: "Limits: what the model can never know" }}
          next={{ href: "/learn/asteroid-hazard-capstone/transfer-near", label: "Transfer test I · Pulsars (near)" }}
        />
      </div>
    </article>
  );
}

const detailsBox: React.CSSProperties = { background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 12, padding: "11px 15px", margin: "0 0 8px" };
const summaryRow: React.CSSProperties = { fontSize: 15, fontWeight: 550, color: "var(--ink)", cursor: "pointer" };
