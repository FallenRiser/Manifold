import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { Quiz } from "@/components/Quiz";
import { NeoPredictionSheet } from "@/components/labs/NeoPredictionSheet";
import { AnalystQuestion, TransferBox, PlaybookRule } from "@/components/capstone/pedagogy";

export const metadata = {
  title: "Research questions & hypotheses — Manifold",
  description:
    "Write down what you expect, with numbers, before you look. Three hypotheses about hazardous asteroids and a prediction sheet that is kept for you until the end of the exploration.",
};

const SPACE = "var(--c-space)";

export default function ResearchQuestionsPage() {
  return (
    <article>
      <LessonHeader
        chips={["Capstone", "Act 1 · Frame the field"]}
        title={<>Research questions &amp; hypotheses</>}
        intro={<>Once you’ve seen a chart, it always looks like what you expected. So write down what you expect now, with numbers, while you can still be wrong.</>}
      />

      <div className="lesson">
        <AnalystQuestion>What will you test, and what do you think will happen, <em>in writing</em>, before you look?</AnalystQuestion>

        <h2>Three hunches from the field guide</h2>
        <ol style={ol}>
          <li><strong>H1. Size decides it.</strong> Size is half of NASA’s rule, so nearly every hazardous asteroid should be big, and size alone should get you a long way.</li>
          <li><strong>H2. Speed and distance sort out the big ones.</strong> The orbit half of the rule is missing. Maybe how fast and how near a rock passed can stand in for it.</li>
          <li><strong>H3. Asteroids will leak.</strong> A row is one flyby, and asteroids come back. The same rock could end up in both training and test, and make a model look better than it is.</li>
        </ol>

        <h2>Put numbers on them</h2>
        <p>
          “Size matters” can’t be wrong, so it teaches you nothing. “90% of hazardous flybys are by big rocks” can. Make
          your four predictions now. This page keeps them for you, and they’ll be waiting at the end of act 3.
        </p>
        <LabFrame
          accent={SPACE}
          tryThis={<>Set all four from what the field guide told you. Don’t look anything up. A wild miss is worth more to you than a lucky hit.</>}
          insight={<>Notice which one you were least sure about. That’s the one to watch in the next two acts.</>}
        >
          <NeoPredictionSheet />
        </LabFrame>

        <Callout color={SPACE} title={<>How each one could fail</>}>
          H1 fails if hazardous asteroids come in every size. H2 fails if speed and distance are no better than a coin
          flip among the big ones. H3 fails if every row is a different asteroid. If you can’t say how a hypothesis would
          fail, it isn’t one yet.
        </Callout>

        <Quiz
          title="Act 1 checkpoint"
          accent={SPACE}
          questions={[
            { q: <>A colleague predicts loan defaults. One column is <code>days_overdue</code>, and a loan counts as defaulted after 90 days overdue. What have they got?</>, options: ["An excellent feature", "The label’s definition, sitting in the columns", "A column to standardise"], answer: 1, explain: <>The label is made from that column. The model will look perfect and will have learnt a definition. Ask what you’d know on the day the loan is granted.</> },
            { q: <>Which of these is a hypothesis?</>, options: ["“There will be interesting patterns in speed”", "“Speed may or may not matter”", "“Among big asteroids, speed alone will separate the classes better than a coin flip”"], answer: 2, explain: <>Only the last one can turn out false. It also tells you exactly what to measure.</> },
            { q: <>Asteroid A has H = 17 and asteroid B has H = 22. Which is bigger, and by how much?</>, options: ["B, slightly", "A, about ten times as wide", "A, about five times as wide"], answer: 1, explain: <>The scale runs backwards, and five steps of H make a factor of ten in width.</> },
          ]}
        />

        <TransferBox>
          Before the first chart of your next project, write two or three predictions with numbers in them and leave them
          where you can’t edit them. Afterwards, look at the ones you got wrong. That’s where you learnt the field.
        </TransferBox>

        <PlaybookRule n={3}>
          <strong>Write predictions that could be wrong, before you look.</strong> With a number, and with a way to fail.
        </PlaybookRule>

        <PrevNext
          prev={{ href: "/learn/asteroid-hazard-capstone/neo-field-guide", label: "The NEO field guide" }}
          next={{ href: "/learn/asteroid-hazard-capstone/first-look", label: "Load & look: what is one row?" }}
        />
      </div>
    </article>
  );
}

const ol: React.CSSProperties = { margin: "0 0 14px", paddingLeft: "1.3em", fontSize: 15.5, color: "var(--muted)", lineHeight: 1.75 };
