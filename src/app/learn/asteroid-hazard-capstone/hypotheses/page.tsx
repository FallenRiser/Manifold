import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { LabFrame } from "@/components/LabFrame";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { Quiz } from "@/components/Quiz";
import { NeoPredictionSheet } from "@/components/labs/NeoPredictionSheet";
import { NeoVerdictLab } from "@/components/labs/NeoVerdictLab";
import { AnalystQuestion, TransferBox, PlaybookRule } from "@/components/capstone/pedagogy";
import { NEO_SETUP } from "@/lib/neoSetup";

export const metadata = {
  title: "From plots to testable checks — Manifold",
  description:
    "Open the predictions you wrote in act 1 beside the measured numbers, then stamp each of the three hypotheses yourself: it stands, it's wrong, or it needs rewriting.",
};

const SPACE = "var(--c-space)";

export default function HypothesesPage() {
  return (
    <article>
      <LessonHeader
        chips={["Capstone", "Act 3 · Explore & analyse"]}
        title={<>From plots to testable checks</>}
        intro={<>In act 1 you wrote four predictions. Time to open the envelope. Then you decide what becomes of the three hypotheses.</>}
      />

      <div className="lesson">
        <AnalystQuestion>Which of my hunches survive a check, and can I put each one down to a single number that could have sunk it?</AnalystQuestion>

        <h2>Open your predictions</h2>
        <LabFrame
          accent={SPACE}
          tryThis={<>Look for your widest miss, and say out loud what you were thinking when you wrote it.</>}
          insight={<>Most people get the first one about right and overshoot the second by a lot. “Nearly all hazards are big” feels as if it should mean “nearly all big ones are hazards”. It doesn’t, and mixing those two up is one of the most common mistakes in statistics.</>}
        >
          <NeoPredictionSheet mode="open" />
        </LabFrame>
        <CodeBlock fromScratch={codeCheck} setup={NEO_SETUP} />
        <CodeOutput>{outCheck}</CodeOutput>

        <h2>Now stamp the hypotheses</h2>
        <p>
          A hypothesis doesn’t only pass or fail. The most useful verdict is often the third one: it was nearly right, and
          now you can say it better.
        </p>
        <LabFrame
          accent={SPACE}
          tryThis={<>Read the numbers under each claim before you stamp it. Watch for a claim that says more than its numbers do.</>}
          insight={<>All three needed rewriting. That isn’t a bad result. You went in with “size matters” and you come out with “size is a gate, distance sorts the big ones a little, and a leak is possible”. Each of those tells you what to do next.</>}
        >
          <NeoVerdictLab />
        </LabFrame>

        <Callout color={SPACE} title={<>What you take into the next act</>}>
          One open question: does a leak really change a score, and by how much? No chart can settle that. It takes an
          experiment, with the same model on two different splits.
        </Callout>

        <Quiz
          title="Act 3 checkpoint"
          accent={SPACE}
          questions={[
            { q: <>99% of hazardous flybys are by big asteroids. How likely is a big asteroid’s flyby to be hazardous?</>, options: ["About 99%", "About 30%", "You can’t tell from the data"], answer: 1, explain: <>Those are two different questions. One starts from the hazards and asks how many are big. The other starts from the big ones and asks how many are hazards.</> },
            { q: <>In a file of patients, coffee drinkers have more heart disease. Among non-smokers, they don’t. What happened?</>, options: ["Coffee was passing on what smoking says", "Coffee protects non-smokers", "The second group is too small"], answer: 0, explain: <>Smokers drink more coffee. Hold smoking still and coffee’s signal is gone, as speed’s was once size was held still.</> },
            { q: <>A column has skew −0.04. A colleague takes its log “because that’s what you do”. What will the skew be?</>, options: ["Closer to zero", "The same", "Probably further from zero"], answer: 2, explain: <>It was balanced already. A log squeezes the right side and stretches the left, so a balanced column gets a tail to the left. Miss distance went from −0.04 to −1.90.</> },
          ]}
        />

        <TransferBox>
          End every exploration with one line per hypothesis: what you thought, the number, and the sentence you’d write
          now. If a chart can’t settle one, turn it into an experiment.
        </TransferBox>

        <PlaybookRule n={9}>
          <strong>Turn every plot into a number that could sink you, and write a verdict.</strong> The rewritten ones are
          what you came for.
        </PlaybookRule>

        <PrevNext
          prev={{ href: "/learn/asteroid-hazard-capstone/separation", label: "What separates the classes?" }}
          next={{ href: "/learn/asteroid-hazard-capstone/metrics", label: "Choose the metric by cost" }}
        />
      </div>
    </article>
  );
}

const codeCheck = `big = df["absolute_magnitude"] <= 22
haz = df["hazardous"]

print("of the hazardous flybys, by big asteroids:", f"{big[haz].mean():.1%}")
print("of the flybys by big asteroids, hazardous:", f"{haz[big].mean():.1%}")
print("of the flybys by small ones, hazardous   :", f"{haz[~big].mean():.2%}")
print("dimmest hazardous asteroid               : H =", df.loc[haz, "absolute_magnitude"].max())`;

const outCheck = `of the hazardous flybys, by big asteroids: 99.0%
of the flybys by big asteroids, hazardous: 30.1%
of the flybys by small ones, hazardous   : 0.15%
dimmest hazardous asteroid               : H = 22.4`;
