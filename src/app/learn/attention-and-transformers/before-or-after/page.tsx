import Link from "next/link";
import { M, MathBlock } from "@/components/Math";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { PredictPrompt } from "@/components/PredictPrompt";
import { Quiz } from "@/components/Quiz";
import { Backlinks } from "@/components/Backlinks";
import facts from "@/data/attnFacts.json";
import { big, share } from "@/lib/say";
import { Facts } from "@/components/textDraw";
import { LabFrame } from "@/components/LabFrame";
import { DepthTryLab } from "@/components/labs/DepthTryLab";

export const metadata = {
  title: "Norm before or after — Manifold",
  description:
    "Pre-norm and post-norm: what the order changes about the road the gradient takes, why the original transformer needed a careful warm-up, and what the two do at 1, 2, 4 and 8 blocks in our own test.",
};

const BLUE = "var(--c-regression)";
const R = "/learn/attention-and-transformers";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const D = facts.depth as unknown as Record<string, { mean: number; starts: number[]; lr: number }>;
const E = facts.deep as unknown as { steps: number; "step sizes": number[] } & Record<string, number[][]>;
const made = (k: string) => E[k].map((st) => `${st.filter((v) => v > 0.9).length} of ${st.length}`);

export default function BeforeOrAfterPage() {
  return (
    <article>
      <LessonHeader
        chips={["Attention & transformers", "Practitioner"]}
        title={<>Norm before or after</>}
        intro={<>The famous paper put the norm <em>after</em> each part. Nearly everybody today puts it <em>before</em>. It&rsquo;s the same two pieces in another order, and it decides whether a deep model starts to learn at all.</>}
      />

      <div className="lesson">
        <h2>One word moved</h2>
        <p>The original transformer of 2017 did this at each half:</p>
        <MathBlock>{String.raw`\text{after:}\quad x \leftarrow \text{norm}\big(x + f(x)\big)`}</MathBlock>
        <p>Most models since about 2019 do this:</p>
        <MathBlock>{String.raw`\text{before:}\quad x \leftarrow x + f\big(\text{norm}(x)\big)`}</MathBlock>
        <p>The weights are the same, and so is the work. Look at where the norm sits, though, and follow the straight road.</p>
        <p>
          In the first version, every block ends in a norm. So there <em>is</em> no straight road. Whoever wants to go from top to bottom has to pass through every norm on the way, 24 of them for 12 blocks. In the second version, the norms stand beside the road, at the entrance to each part. The road itself is clear.
        </p>

        <PredictPrompt
          accent={BLUE}
          prompt={<>In which version is the lesson at the bottom of a deep stack harder to predict, much weaker or much stronger than at the top?</>}
          options={["Norm after", "Norm before", "No difference, the parts are the same"]}
          nudge="Locked in. Compare the two in the lab, up to 8 blocks."
        />

        <LabFrame
          accent={BLUE}
          tryThis={<>Compare the two versions at each depth. Look not only at the length of the bars but also at the number in brackets: how many of the three starts made it?</>}
          insight={<>With its best step size, each version solves the task at every depth up to 8 blocks, and all three starts make it. So at this size, the order doesn&rsquo;t decide <em>whether</em> it can learn. Look at the step sizes instead: from 2 blocks on, the norm after needed the small one, {D["2 both, after"].lr}, while the norm before still managed {D["2 both, before"].lr}.</>}
        >
          <DepthTryLab kinds={["both, before", "both, after"]} />
        </LabFrame>

        <h2>Our test, honestly</h2>
        <Facts
          head={["Blocks", "norm before", "best step size", "norm after", "best step size"]}
          nums={[0, 1, 2, 3, 4]}
          rows={[1, 2, 4, 8].map((L) => { const a = D[`${L} both, before`], b = D[`${L} both, after`]; return [L, share(a.mean), a.lr, share(b.mean), b.lr]; })}
        />
        <p>
          Picking the best step size hides the real difference. So I kept every step size, at 8 and at 16 blocks, {E.steps} steps each, three starts. How many starts reach 90%?
        </p>
        <Facts
          head={["Blocks and order", ...E["step sizes"].map(String)]}
          nums={[1, 2, 3, 4]}
          rows={([["8 both, before", "8, norm before"], ["8 both, after", "8, norm after"], ["16 both, before", "16, norm before"], ["16 both, after", "16, norm after"]] as const).map(([k, n]) => [n, ...made(k)])}
        />
        <p>
          The norm before trains at every step size, at both depths, in every start. The norm after loses the largest step size at 8 blocks, and the two larger ones at 16. There, every start stays at 51%, the level where every failed run ends. So the order decides how wide the window of working step sizes is, and for the norm after, that window closes as the model gets deeper. With a hundred blocks, that window is what the warm-up below protects.
        </p>

        <h2>The warm-up</h2>
        <p>
          The authors of the first transformer knew that their version was touchy. They began with a tiny step size and raised it over 4,000 steps, before letting it fall again. That&rsquo;s the <Link href="/learn/optimisation/warm-up-and-cooling" style={link}>warm-up</Link> you may have met. Without it, their model didn&rsquo;t learn. With the norm in front, a short warm-up is enough, and small models manage without.
        </p>
        <p>
          So why did anybody ever put it after? Because when it <em>does</em> train, it&rsquo;s sometimes slightly better. With the norm before, nothing keeps the numbers on the road from growing from block to block, and the last blocks have less and less influence. Some of the newest models therefore use norms at both places.
        </p>

        <Facts
          head={["", "Norm after", "Norm before"]}
          rows={[["The road", "goes through every norm", "is clear"], ["Warm-up", "needed, and carefully tuned", "short, or none"], ["One more norm", "no", "yes, one at the very end, before the output"], ["Used in", "the 2017 transformer, BERT", "GPT-2 and nearly everything after"]]}
        />

        <Callout color={BLUE} title="Don't forget the last one">
          <p style={{ marginBottom: 0 }}>
            With the norm before, the numbers on the road are never brought to a standard size at the end. So there has to be one more norm after the last block, before the layer that gives the scores. If you copy a model and its output is far too sure of everything, look there first.
          </p>
        </Callout>

        <Quiz
          accent={BLUE}
          quick
          questions={[{
            q: <>Your 24-block model with norms after each part doesn&rsquo;t learn. You have one afternoon. What do you try first?</>,
            options: ["More data", "Move the norms to the front, or add a warm-up", "Fewer heads"],
            answer: 1,
            explain: <>Both attack the actual fault: a lesson that arrives at the bottom in a size nobody can predict. Moving the norm is a change of two lines.</>,
          }]}
        />

        <Backlinks items={[{ label: "Warm-up and cooling", href: "/learn/optimisation/warm-up-and-cooling" }, { label: "Skip connections and layer norm", href: `${R}/skips-and-norms` }]} />
      </div>

      <PrevNext prev={{ href: "/learn/attention-and-transformers/skips-and-norms", label: "Skip connections and layer norm" }} next={{ href: "/learn/attention-and-transformers/counting-weights", label: "Counting the weights" }} />
    </article>
  );
}
