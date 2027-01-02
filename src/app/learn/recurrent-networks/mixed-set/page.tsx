import Link from "next/link";
import { M, MathBlock } from "@/components/Math";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { Backlinks } from "@/components/Backlinks";
import { Practice } from "@/components/Practice";
import { FastRoute } from "@/components/FastRoute";
import { SEQUENCE_PROBLEMS } from "@/content/language/sequences";

export const metadata = {
  title: "Mixed set — Manifold",
  description:
    "Sixteen problems across the whole recurrent networks track: perplexity, beam search, BLEU, F1 for marking words, honest rivals for a forecast, the cost of looking back, and what a short lesson can still teach. Complete solutions.",
};

const BLUE = "var(--c-regression)";
const R = "/learn/recurrent-networks";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const r = String.raw;

export default function MixedSetPage() {
  return (
    <article>
      <LessonHeader
        chips={["Recurrent networks", "Practice"]}
        title={<>Mixed set</>}
        intro={<>Splitting words, scoring translations, searching sentences, beating a lazy forecast. Sixteen problems from the whole track, in no helpful order, as at work.</>}
      />

      <div className="lesson">
        <h2>Before you start</h2>
        <p>The two pages by hand were about the cell and its gates. These problems are about everything around them: which arrangement a job needs, what a score really says, and whether a network is worth its price at all.</p>

        <FastRoute
          accent={BLUE}
          moves={[
            [<>&ldquo;How good is this forecast?&rdquo;</>, <>First work out the error of &ldquo;the same as now&rdquo; and of &ldquo;the usual&rdquo;. Then compare.</>],
            [<>&ldquo;How likely is the whole sentence?&rdquo;</>, <>Multiply along the path. If lengths differ, compare the mean logarithm for each word.</>],
            [<>&ldquo;What&rsquo;s the BLEU score?&rdquo;</>, <>Four shares, always over what the <em>model</em> wrote. Multiply, fourth root, then the punishment for being short.</>],
            [<>&ldquo;May it read from the right?&rdquo;</>, <>Only if the end is already there when the answer is due.</>],
            [<>&ldquo;Will it fit into the vector?&rdquo;</>, <>Bits: the logarithm to base 2 of the number of possibilities.</>],
            [<>&ldquo;Which is cheaper?&rdquo;</>, <>A recurrent network costs the same for every word. Looking back costs more with every word. Set them equal.</>],
          ]}
          heart={[<><M>{r`F_1 = \dfrac{2\cdot\text{hits}}{\text{marked} + \text{true}}`}</M></>, <>Chances for &ldquo;all of them right&rdquo; are multiplied, so 95% for a word is about half for a sentence of 12.</>]}
          careful={[<>In BLEU, a run counts at most as often as it stands in the reference.</>, <>Surprises are averaged in bits, not in chances.</>]}
        />

        <h2>Practice</h2>
        <Practice accent={BLUE} problems={SEQUENCE_PROBLEMS} />

        <Backlinks items={[{ label: "A recurrent network by hand", href: `${R}/recurrent-by-hand` }, { label: "Gates by hand", href: `${R}/gates-by-hand` }]} />
      </div>

      <PrevNext prev={{ href: "/learn/recurrent-networks/when-to-use", label: "When to still use one" }} next={{ href: "/learn/attention-and-transformers", label: "Attention and transformers", lead: "Next track:" }} />
    </article>
  );
}
