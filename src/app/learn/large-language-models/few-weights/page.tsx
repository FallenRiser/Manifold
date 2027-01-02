import Link from "next/link";
import { M, MathBlock } from "@/components/Math";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { PredictPrompt } from "@/components/PredictPrompt";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { Quiz } from "@/components/Quiz";
import { Backlinks } from "@/components/Backlinks";
import facts from "@/data/llmFacts.json";
import { big, share } from "@/lib/say";
import { Facts } from "@/components/textDraw";
import { ThinTablesLab } from "@/components/labs/ThinTablesLab";
import { OldAndNewLab } from "@/components/labs/OldAndNewLab";

export const metadata = {
  title: "Changing few weights (LoRA) — Manifold",
  description:
    "Low-rank adaptation: freeze the large tables and add the product of two thin ones. How many numbers that saves, why the result has rank r, what it brings and what it spares, measured on a small language model against training all weights.",
};

const BLUE = "var(--c-regression)";
const R = "/learn/large-language-models";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const F = facts.borrow as unknown as { base: { new: number; old: number }; weights: number } & Record<string, { new: number; old: number; learn: number; lr: number }>;
const WAYS: [string, string][] = [["last layer", "only the last layer"], ["thin 1", "thin tables, r = 1"], ["thin 4", "thin tables, r = 4"], ["thin 16", "thin tables, r = 16"], ["everything", "all weights"]];
const codeThin = `import numpy as np

rng = np.random.default_rng(0)
d, r = 512, 8
W = rng.normal(size=(d, d)) / np.sqrt(d)                    # the large table, frozen
A = rng.normal(size=(r, d)) / np.sqrt(d)                    # thin and wide
B = np.zeros((d, r))                                        # tall and thin, starts at 0

x = rng.normal(size=d)
print("at the start, nothing changes:", np.allclose((W + B @ A) @ x, W @ x))
print(f"numbers in W: {W.size:,}   in A and B: {A.size + B.size:,}   that is {(A.size + B.size) / W.size:.1%}")

B = rng.normal(size=(d, r)) * 0.1                           # after some training
print("rank of what was added:", np.linalg.matrix_rank(B @ A))

slow = (W + B @ A) @ x                                      # put together once ...
quick = W @ x + B @ (A @ x)                                 # ... or kept apart: two small multiplications more
print("both ways give the same:", np.allclose(slow, quick))`;
const outThin = `at the start, nothing changes: True
numbers in W: 262,144   in A and B: 8,192   that is 3.1%
rank of what was added: 8
both ways give the same: True`;

export default function FewWeightsPage() {
  return (
    <article>
      <LessonHeader
        chips={["Large language models", "Practitioner"]}
        title={<>Changing few weights (LoRA)</>}
        intro={<>A model with 7 billion weights doesn&rsquo;t fit into your card if you want to train it. So leave it alone, and put two thin tables next to each large one.</>}
      />

      <div className="lesson">
        <h2>A small change to a large table</h2>
        <p>
          When you fine-tune a model, each large table W becomes W plus a <em>change</em>. The change has as many numbers as W itself. But is it really that complicated? Usually not. The model should do nearly the same as before, only a little differently.
        </p>
        <p>
          So look for a <strong>simple</strong> change. A simple table is one that you can write as a tall, thin one times a flat, wide one:
        </p>
        <MathBlock>{String.raw`W_{\text{new}} = \underbrace{W}_{\text{frozen}} + \underbrace{B}_{d\times r}\;\underbrace{A}_{r\times d}`}</MathBlock>
        <p>
          With r = 8 and d = 4,096, that&rsquo;s 65,536 numbers instead of 16.8 million. The large table isn&rsquo;t touched. Only the two thin ones learn. That&rsquo;s <strong>LoRA</strong>, <em>low-rank adaptation</em>. Why low rank? Because B times A has at most the <Link href="/learn/math-foundations/rank-and-systems" style={link}>rank</Link> r.
        </p>

        <LabFrame
          accent={BLUE}
          tryThis={<>Take a table of 4,096 by 4,096 and r = 8. What share of the numbers learns? Then make the table smaller and smaller. When do the thin tables stop being a saving?</>}
          insight={<>At 4,096 and r = 8, it&rsquo;s 0.4%. The larger the table, the better the bargain, because W grows with the square of d and the thin tables only with d. It stops being a saving when 2r reaches d. For a table of 64 by 64, that&rsquo;s at r = 32.</>}
        >
          <ThinTablesLab />
        </LabFrame>

        <CodeBlock setup={""} fromScratch={codeThin} />
        <CodeOutput>{outThin}</CodeOutput>
        <p>
          One detail is important: B starts at 0. So at the beginning, the change is 0, and the model is exactly the one you borrowed. From there, it moves away step by step. If both started at random, you&rsquo;d hit it over the head first.
        </p>

        <PredictPrompt
          accent={BLUE}
          prompt={<>Back to the forum model that learns the language of this site. The thinnest version, r = 1, changes less than one weight in fifty. How much of the possible gain does it reach?</>}
          options={["Next to nothing", "About half", "Nearly all of it"]}
          nudge="Locked in. The numbers are below the next lab."
        />

        <LabFrame
          accent={BLUE}
          tryThis={<>Compare all the ways with little text, then with much. Look at both directions: how far to the left does each one get, and how far up does it drift? Which one would you take if the forum still matters?</>}
          insight={<>With little text, the thinnest tables, r = 1, do exactly as well on the site as all weights ({F["thin 1 | little"].new.toFixed(2)} bits each), and forget far less: {F["thin 1 | little"].old.toFixed(2)} bits on the forum against {F["everything | little"].old.toFixed(2)}. With much text, it&rsquo;s different. Then r = 1 gets only about a third of the gain ({F["thin 1 | much"].new.toFixed(2)} against {F["everything | much"].new.toFixed(2)}), and each step up in r gains more on the site and loses more on the forum.</>}
        >
          <OldAndNewLab ways={["last layer", "thin 1", "thin 4", "thin 16", "everything"]} />
        </LabFrame>

        <Facts
          head={["All of the site&rsquo;s text", "Weights that learn", "This site", "The forum"].map((h) => h.replace("&rsquo;", "’"))}
          nums={[1, 2, 3]}
          rows={[["before", "–", F.base.new.toFixed(2), F.base.old.toFixed(2)], ...WAYS.map(([k, n]) => [n, big(F[`${k} | much`].learn), F[`${k} | much`].new.toFixed(2), F[`${k} | much`].old.toFixed(2)])]}
        />
        <p>
          Read the table as a trade. Down the rows, more weights learn, the site gets cheaper, and the forum gets dearer. With r = 16, a fifth of the weights learn, and the site gets to {F["thin 16 | much"].new.toFixed(2)} bits, close to all weights, while the forum suffers less ({F["thin 16 | much"].old.toFixed(2)} against {F["everything | much"].old.toFixed(2)}). And with little text, which is the usual case, the thinnest tables are already enough.
        </p>

        <h2>Why everybody uses it</h2>
        <ul>
          <li><strong>Memory.</strong> Gradients and the optimiser&rsquo;s <Link href="/learn/deep-learning-in-practice/when-it-doesnt-fit" style={link}>notes</Link> are needed only for the thin tables. A model with 7 billion weights suddenly fits.</li>
          <li><strong>Small files.</strong> You save only A and B, a few megabytes. One large model, and a hundred thin attachments for a hundred customers.</li>
          <li><strong>The way back is open.</strong> Take the attachment off, and the old model is there again.</li>
          <li><strong>Even smaller.</strong> The frozen tables can be kept with 4 bits, because they no longer learn. That&rsquo;s called QLoRA.</li>
        </ul>

        <Quiz
          accent={BLUE}
          quick
          questions={[{
            q: <>A table has 1,000 rows and 200 columns, and r = 4. How many numbers learn, and what share is that?</>,
            options: ["4,800, so 2.4%", "8,000, so 4%", "800, so 0.4%"],
            answer: 0,
            explain: <>B has 1,000 times 4, A has 4 times 200. That&rsquo;s 4,000 + 800 = 4,800 of 200,000.</>,
          }]}
        />

        <Backlinks items={[{ label: "Rank", href: "/learn/math-foundations/rank-and-systems" }, { label: "Fewer bits", href: `${R}/fewer-bits` }]} />
      </div>

      <PrevNext prev={{ href: "/learn/large-language-models/fine-tuning", label: "Fine-tuning" }} next={{ href: "/learn/large-language-models/preferences", label: "Learning from preferences" }} />
    </article>
  );
}
