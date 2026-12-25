import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { DecisionPoint } from "@/components/DecisionPoint";
import { LabFrame } from "@/components/LabFrame";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { PredictPrompt } from "@/components/PredictPrompt";
import { NeoKnownLab } from "@/components/labs/NeoKnownLab";
import { AnalystQuestion, TransferBox, PlaybookRule } from "@/components/capstone/pedagogy";
import { NEO_ROCK_SETUP } from "@/lib/neoSetup";

export const metadata = {
  title: "Limits: what the model can never know — Manifold",
  description:
    "The model is weakest on the asteroids that need it most: the ones found last night, with a single flyby on record. Measure that, name the other limits, and decide what to do about the column that would make the model unnecessary.",
};

const SPACE = "var(--c-space)";

export default function LimitsPage() {
  return (
    <article>
      <LessonHeader
        chips={["Capstone", "Act 6 · Interpret & hand off"]}
        title={<>Limits: what the model can never know</>}
        intro={<>The average score is good. Now ask who it’s good <em>for</em>. Somewhere there’s a group it serves badly, and you should find it before your users do.</>}
      />

      <div className="lesson">
        <AnalystQuestion>What can this model never know, and who gets hurt if somebody uses it without asking?</AnalystQuestion>

        <h2>The night an asteroid is found</h2>
        <p>
          The model’s best clue is the closest pass on record. A rock that was discovered last night has a record of one. That’s
          also the rock people most want to hear about.
        </p>
        <PredictPrompt
          accent={SPACE}
          prompt={<>How many flybys on record does it take before the model is about as good as it gets?</>}
          options={["One will do", "About five", "Twenty or more"]}
          nudge="Locked in. Give every asteroid one flyby and build up from there."
        />
        <LabFrame
          accent={SPACE}
          tryThis={<>Slide up one flyby at a time. Where do you get the most for one more?</>}
          insight={<>With one flyby, the model is back at 0.48, about where the climb stopped in act 5. So that number did mean something. It’s what a single visit can tell you. The second flyby is worth 0.09, and after five there isn’t much more to get.</>}
        >
          <NeoKnownLab />
        </LabFrame>

        <h2>Score the groups, not only the average</h2>
        <CodeBlock fromScratch={codeGroups} setup={NEO_ROCK_SETUP} />
        <CodeOutput>{outGroups}</CodeOutput>
        <p>
          More than four in ten of the test asteroids have a single flyby, and on those the model is at its weakest. It’s still
          far better than going by size. But if you publish one number for everybody, you hide this from the very people who’d
          act on it. Put the table in the report.
        </p>

        <h2>The column that would make us unnecessary</h2>
        <DecisionPoint
          accent={SPACE}
          question={<>You show this to an astronomer. “Nice,” they say. “You know the MOID is published for every asteroid with a known orbit, don’t you?” What do you do?</>}
          options={[
            { label: "Add the MOID as a feature and enjoy a score near 1", verdict: "close", response: <>You’d get the score. But size and MOID together <em>are</em> the definition, so the model would only learn to copy a rule that fits on one line. Use the rule.</> },
            { label: "Fetch it, use NASA’s rule, and retire the model where the MOID is known", verdict: "best", response: <>Two numbers and an “and” beat any model you could train. That’s not a defeat. You found out what the missing piece was, and you can say precisely when the model is still worth having: when there’s no reliable orbit yet, and only a few passes to go on.</> },
            { label: "Leave it out. The project was about these columns", verdict: "miss", response: <>In a competition, maybe. In a job, the question was which asteroids to look at, and you’ve just been told a better way to answer it.</> },
          ]}
        />

        <h2>The rest of the list</h2>
        <ul style={ul}>
          <li><strong>There are no dates.</strong> We can’t tell which flyby came first, so we can’t replay history and check what the model would have said in time. The lab above picks flybys at random instead.</li>
          <li><strong>The file has an edge.</strong> It stops at 75 million km, and somebody chose that. The model knows nothing about rocks that stay farther out.</li>
          <li><strong>The label is a rule made by people.</strong> If NASA moves 140 metres to 100, every flag changes overnight and the model is out of date by morning.</li>
          <li><strong>It isn’t about danger.</strong> The rock over Chelyabinsk was far too small to be flagged. “Not hazardous” means it doesn’t fit the definition. It doesn’t mean safe.</li>
        </ul>

        <Callout color={SPACE} title={<>A limit you can name is useful</>}>
          “It’s 67% good” helps nobody. “Trust it from about three flybys on, and don’t use it when the orbit is known” is
          something people can work with.
        </Callout>

        <TransferBox>
          Split your test set by something your model depends on, and score every part: new customers against old ones, short
          texts against long ones, rare cases against common ones. The average is made of these.
        </TransferBox>

        <PlaybookRule n={21}>
          <strong>Say who it fails, and when you shouldn’t use it.</strong> Score the groups, name what the data can’t know, and
          ask whether something simpler would do.
        </PlaybookRule>

        <PrevNext
          prev={{ href: "/learn/asteroid-hazard-capstone/interpretation", label: "Interpretation: does the model agree with reality?" }}
          next={{ href: "/learn/asteroid-hazard-capstone/takeaways", label: "Verdict, playbook & notebook" }}
        />
      </div>
    </article>
  );
}

const codeGroups = `cols = ["H", "closest", "speed"]
model = HistGradientBoostingClassifier(random_state=0).fit(rocks_train[cols], rocks_train["hazardous"])
rocks_test = rocks_test.assign(score=model.predict_proba(rocks_test[cols])[:, 1])

print("flybys   asteroids   hazardous   model   by size")
for low, high in [(1, 1), (2, 2), (3, 4), (5, 9), (10, 99)]:
    group = rocks_test[rocks_test["flybys"].between(low, high)]
    name = f"{low}" if low == high else f"{low} to {high}" if high < 99 else "10 up"
    print(f"{name:7} {len(group):10,} {group['hazardous'].mean():11.1%}"
          f" {average_precision_score(group['hazardous'], group['score']):7.3f}"
          f" {average_precision_score(group['hazardous'], -group['H']):9.3f}")`;

const outGroups = `flybys   asteroids   hazardous   model   by size
1            2,878        4.0%   0.549     0.144
2            1,236       11.1%   0.687     0.232
3 to 4       1,117       13.6%   0.713     0.323
5 to 9       1,191        9.9%   0.698     0.323
10 up          434       10.8%   0.793     0.401`;

const ul: React.CSSProperties = { margin: "0 0 12px", paddingLeft: "1.3em", fontSize: 15.5, color: "var(--muted)", lineHeight: 1.75 };
