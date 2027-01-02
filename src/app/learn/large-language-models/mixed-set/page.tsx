import Link from "next/link";
import { M, MathBlock } from "@/components/Math";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { Backlinks } from "@/components/Backlinks";
import { Practice } from "@/components/Practice";
import { FastRoute } from "@/components/FastRoute";
import { LLM_PROBLEMS } from "@/content/language/llm";

export const metadata = {
  title: "Mixed set — Manifold",
  description:
    "Sixteen problems across the whole track on large language models: bits and perplexity, budgets for training, memory for weights and notes, LoRA, chains of steps, search and answer, contaminated tests, kappa, and when guessing pays. Complete solutions.",
};

const BLUE = "var(--c-regression)";
const R = "/learn/large-language-models";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const r = String.raw;

export default function MixedSetPage() {
  return (
    <article>
      <LessonHeader
        chips={["Large language models", "Practice"]}
        title={<>Mixed set</>}
        intro={<>Costs, chances, thin tables, unfair judges and a password that nobody should have typed in. Sixteen problems from the whole track.</>}
      />

      <div className="lesson">
        <h2>Before you start</h2>
        <p>These are the sums that come up again and again when you work with language models. None of them is difficult. What&rsquo;s difficult is seeing <em>which</em> one it is.</p>

        <FastRoute
          accent={BLUE}
          moves={[
            [<>&ldquo;How many bits, which perplexity?&rdquo;</>, <><M>{r`-\log_2 p`}</M> for each word, then the mean. 2 to the power of it is the perplexity.</>],
            [<>&ldquo;Does it fit?&rdquo;</>, <>Weights times bits, divided by 8. Notes: words times layers times 2 times d times bytes.</>],
            [<>&ldquo;How much work is the training?&rdquo;</>, <>6 times weights times tokens.</>],
            [<>&ldquo;LoRA?&rdquo;</>, <>r times (rows + columns).</>],
            [<>&ldquo;Several steps, all must work&rdquo;</>, <>Multiply.</>],
            [<>&ldquo;Search and answer&rdquo;</>, <>Multiply as well, and work on the smaller number.</>],
          ]}
          heart={[<>Adding means &ldquo;one or the other&rdquo;, multiplying means &ldquo;one and the other&rdquo;.</>, <><M>{r`\kappa`}</M> = (agreed &minus; chance) / (1 &minus; chance).</>]}
          careful={[<>Tokens aren&rsquo;t words. 100 tokens are about 75 words.</>, <>1 byte is 8 bits. 4-bit weights take half a byte each.</>]}
        />

        <h2>Practice</h2>
        <Practice accent={BLUE} problems={LLM_PROBLEMS} />

        <Backlinks items={[{ label: "Sampling by hand", href: `${R}/sampling-by-hand` }, { label: "Prompt, look up or fine-tune?", href: `${R}/which-way` }]} />
      </div>

      <PrevNext prev={{ href: "/learn/large-language-models/which-way", label: "Prompt, look up or fine-tune?" }} next={{ href: "/learn/autoencoders", label: "Autoencoders and VAEs", lead: "Next track:" }} />
    </article>
  );
}
