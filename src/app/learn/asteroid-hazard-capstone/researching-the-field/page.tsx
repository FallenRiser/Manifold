import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { NeoLookupLab } from "@/components/labs/NeoLookupLab";
import { AnalystQuestion, TransferBox, PlaybookRule } from "@/components/capstone/pedagogy";

export const metadata = {
  title: "Researching an unfamiliar field — Manifold",
  description:
    "Ten minutes before you open a file from a field you don't know: which lookups are worth the time? A five-step routine that works on any dataset, starting with who made it and ending with a list of what you still don't know.",
};

const SPACE = "var(--c-space)";

export default function ResearchingTheFieldPage() {
  return (
    <article>
      <LessonHeader
        chips={["Capstone", "Act 1 · Frame the field"]}
        title={<>Researching an unfamiliar field</>}
        intro={<>Someone hands you a table about asteroids, and you’re not an astronomer. That’s normal. Most projects start in a field you don’t know, and there’s a routine for it.</>}
      />

      <div className="lesson">
        <AnalystQuestion>
          You’ve been handed data from a field you know nothing about. What do you look up before you open it?
        </AnalystQuestion>

        <h2>You have ten minutes</h2>
        <p>
          There’s a meeting soon, and you haven’t opened the file. Four traps are waiting in it. A good lookup takes a
          trap away before you ever step on it, and a pleasant one just takes time.
        </p>
        <LabFrame
          accent={SPACE}
          tryThis={<>Spend your ten minutes, then open the file and see which traps are left. Can you get rid of three?</>}
          insight={<>The four minutes on how the label is decided are the best value on the list. Everything else in this project follows from that definition. You can’t clear all four traps in ten minutes, and that’s real life too. The one you left will turn up in the next act or two, and you’ll know it when you see it.</>}
        >
          <NeoLookupLab />
        </LabFrame>

        <h2>The routine, for any field</h2>
        <p>You don’t need to become an expert. You need a working model of the field, and these five steps build one:</p>
        <ol style={ol}>
          <li><strong>Who made this, and why?</strong> A dataset is collected for a purpose. Knowing the purpose tells you what the collector didn’t care about.</li>
          <li><strong>What does each column mean, in which units?</strong> Never guess from a name. A wrong unit doesn’t raise an error. It just makes everything after it wrong.</li>
          <li><strong>How is the label decided?</strong> The most important step, and the one most people skip. If a column was used to <em>make</em> the label, predicting the label from it isn’t clever. You’re reading the answer back.</li>
          <li><strong>What would normal look like?</strong> Look up typical values. If a column of ages has a 300 in it, the problem is the data, not the world.</li>
          <li><strong>What don’t you know?</strong> Write it down. An unknown on a list is a question. An unknown in your head becomes a bug.</li>
        </ol>

        <Callout color={SPACE} title={<>What a senior does first</>}>
          They don’t open the CSV. They search for “what makes an asteroid potentially hazardous”. Step 3 decides which
          columns are honest work and which are the answer in disguise, and it takes four minutes.
        </Callout>

        <h2>Doing it here</h2>
        <p>
          The file comes from NASA’s Center for Near-Earth Object Studies, by way of Kaggle. Each row is one recorded
          pass of an asteroid near Earth. The label, <code>hazardous</code>, is NASA’s official “potentially hazardous”
          flag, and it has a published definition. The next page reads that definition word by word, and half of it turns
          out to be sitting in the columns.
        </p>

        <TransferBox>
          Take the next dataset you’re handed, whatever it’s about, and answer step 3 first: <strong>how was this label
          decided, and by whom?</strong> Many models that are too good to be true are a column that already knew.
        </TransferBox>

        <PlaybookRule n={1}>
          <strong>Research before you open the file.</strong> Who made it, what each column means, how the label is
          decided, what normal looks like, and what you don’t know.
        </PlaybookRule>

        <PrevNext
          prev={{ href: "/learn/asteroid-hazard-capstone", label: "Overview & goal" }}
          next={{ href: "/learn/asteroid-hazard-capstone/neo-field-guide", label: "The NEO field guide" }}
        />
      </div>
    </article>
  );
}

const ol: React.CSSProperties = { margin: "0 0 14px", paddingLeft: "1.3em", fontSize: 15.5, color: "var(--muted)", lineHeight: 1.75 };
