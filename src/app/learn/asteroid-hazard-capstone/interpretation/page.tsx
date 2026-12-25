import { Backlinks } from "@/components/Backlinks";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { LabFrame } from "@/components/LabFrame";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { PredictPrompt } from "@/components/PredictPrompt";
import { NeoMapLab } from "@/components/labs/NeoMapLab";
import { NeoShuffleLab } from "@/components/labs/NeoShuffleLab";
import { AnalystQuestion, TransferBox, PlaybookRule } from "@/components/capstone/pedagogy";
import { NEO_ROCK_SETUP } from "@/lib/neoSetup";

export const metadata = {
  title: "Interpretation: does the model agree with reality? — Manifold",
  description:
    "Give the forest a column of random numbers and see how much credit it hands out. Then ask the finished model about any asteroid you like, find the two places where it changes its mind, and compare them with NASA's rule.",
};

const SPACE = "var(--c-space)";

export default function InterpretationPage() {
  return (
    <article>
      <LessonHeader
        chips={["Capstone", "Act 6 · Interpret & hand off"]}
        title={<>Interpretation: does the model agree with reality?</>}
        intro={<>A good score doesn’t tell you what the model learnt. Two experiments do. The first settles an old argument, and the second is the best moment of the project.</>}
      />

      <div className="lesson">
        <AnalystQuestion>What is my model actually using, and does that fit with what I know about the world?</AnalystQuestion>

        <h2>The forest’s story about itself</h2>
        <p>
          In act 5, the forest claimed that speed mattered more than distance. Everything else said the opposite. Here’s how to
          test a witness: ask it about something you <em>know</em> is worthless. We gave the forest a fourth column, made of
          random numbers, and trained it again.
        </p>
        <PredictPrompt
          accent={SPACE}
          prompt={<>How much of the credit will the forest give to a column of random numbers?</>}
          options={["None, or nearly none", "About a tenth", "About a third"]}
          nudge="Locked in. The indigo bars below are the forest’s own answer."
        />
        <LabFrame
          accent={SPACE}
          tryThis={<>Look at the indigo bars first. Then shuffle one column at a time. Shuffling leaves the values as they are and breaks their link to the rocks, so the score drops by what the model really got from that column.</>}
          insight={<>The forest gives random numbers a tenth of the credit. Its trees grow until every row has its own box, and any column with lots of different values helps with that, meaningful or not. Shuffling asks a better question: would I miss it on new rocks? Distance yes, speed a little, random numbers not at all.</>}
        >
          <NeoShuffleLab />
        </LabFrame>
        <p>
          The argument is settled. Distance beats speed, by nearly four to one. Three methods that work in different ways now agree,
          and the odd one out has been caught giving credit to noise.
        </p>

        <h2>What did the final model learn?</h2>
        <p>
          Now for the model we’re shipping. It sees each asteroid’s size, its closest pass and its typical speed. Nobody told it
          about NASA’s rule. It never saw an orbit. All it had was 20,567 rocks and a yes or no for each.
        </p>
        <PredictPrompt
          accent={SPACE}
          prompt={<>NASA’s rule has two edges: 140 metres, and 7.5 million km for the orbits. Where will the model change its mind?</>}
          options={["At both, more or less", "At 140 metres, but nowhere special in distance", "It won’t have sharp edges at all"]}
          nudge="Locked in. Go looking for the edges."
        />
        <LabFrame
          accent={SPACE}
          tryThis={<>Bring the closest pass in from 30 million km and watch the score. Then make the rock smaller. When you’ve found both edges, uncover the map, and lay NASA’s limits over it.</>}
          insight={<>The model has drawn NASA’s rule. The bottom edge is the size gate, right at 140 metres. The left edge stands at 7.5 million km, because a rock that has passed inside it is on an orbit that comes near. Beyond that line it fades instead of stopping. Out there a far record makes a near orbit less likely, but can’t rule it out.</>}
        >
          <NeoMapLab />
        </LabFrame>

        <h2>Check it yourself</h2>
        <CodeBlock fromScratch={codeEdges} setup={NEO_ROCK_SETUP} />
        <CodeOutput>{outEdges}</CodeOutput>

        <Callout color={SPACE} title={<>Now you can trust the score</>}>
          A number like 0.675 could come from anywhere. A model that has worked out both of NASA’s limits, from nothing but
          yes and no, has understood the job. When what it learnt agrees with what experts wrote down, you’ve got something you
          can defend.
        </Callout>

        <Backlinks label="Go deeper" items={[{ href: "/learn/random-forests/feature-importance", label: "Feature importance in a forest" }, { href: "/learn/random-forests/importance-for-correlated-features", label: "Importance for correlated features" }]} />

        <TransferBox>
          Add a column of random numbers to your own data once, and see where it lands in your model’s list of important
          features. Everything below it is suspect. Then slide one input at a time through its range and look for the places
          where the prediction jumps. Can someone in the field tell you why it jumps there?
        </TransferBox>

        <PlaybookRule n={20}>
          <strong>Question the model, not only its score.</strong> Shuffle a column to see what it needs, slide an input to see
          where it changes its mind, and check both against what’s known.
        </PlaybookRule>

        <PrevNext
          prev={{ href: "/learn/asteroid-hazard-capstone/operating-point", label: "Choosing the operating point" }}
          next={{ href: "/learn/asteroid-hazard-capstone/limits", label: "Limits: what the model can never know" }}
        />
      </div>
    </article>
  );
}

const codeEdges = `cols = ["H", "closest", "speed"]
model = HistGradientBoostingClassifier(random_state=0).fit(rocks_train[cols], rocks_train["hazardous"])
speed = rocks["speed"].median()

def ask(H, million_km):
    rock = pd.DataFrame([[H, million_km * 1e6, speed]], columns=cols)
    return f"{model.predict_proba(rock)[0, 1]:.2f}"

print("a 360 m rock, by closest pass")
for d in [2, 5, 7, 8, 9, 12, 20, 40]:
    print(f"  {d:2} million km  {ask(20, d)}")
print("closest pass 3 million km, by size")
for H in [18, 20, 21.5, 22, 22.2, 23]:
    print(f"  H = {H:<4}  {ask(H, 3)}")`;

const outEdges = `a 360 m rock, by closest pass
   2 million km  0.99
   5 million km  1.00
   7 million km  0.99
   8 million km  0.85
   9 million km  0.76
  12 million km  0.45
  20 million km  0.13
  40 million km  0.03
closest pass 3 million km, by size
  H = 18    1.00
  H = 20    1.00
  H = 21.5  1.00
  H = 22    0.93
  H = 22.2  0.18
  H = 23    0.00`;
