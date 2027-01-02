import Link from "next/link";
import { M, MathBlock } from "@/components/Math";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { Backlinks } from "@/components/Backlinks";
import { Practice } from "@/components/Practice";
import { FastRoute } from "@/components/FastRoute";
import { TRANSFORMER_PROBLEMS } from "@/content/language/transformers";

export const metadata = {
  title: "Mixed set — Manifold",
  description:
    "Sixteen problems across the whole track on attention and transformers: weights by hand, what must be covered, counting parameters and memory, waves and rotations, windows, experts, fading memories, and when a transformer is the right choice. Complete solutions.",
};

const BLUE = "var(--c-regression)";
const R = "/learn/attention-and-transformers";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const r = String.raw;

export default function MixedSetPage() {
  return (
    <article>
      <LessonHeader
        chips={["Attention & transformers", "Practice"]}
        title={<>Mixed set</>}
        intro={<>Weights, waves, windows, experts and memory. Sixteen problems from the whole track, in no helpful order, the way questions come at work.</>}
      />

      <div className="lesson">
        <h2>Before you start</h2>
        <p>The three pages by hand were each about one thing. Here you first have to find out <em>what</em> a question is about. Often there&rsquo;s a number in it that you don&rsquo;t need.</p>

        <FastRoute
          accent={BLUE}
          moves={[
            [<>&ldquo;What comes out of attention?&rdquo;</>, <>Take the smallest score away from all, then e, shares, mean of the values.</>],
            [<>&ldquo;How many weights?&rdquo;</>, <><M>{r`12\,L\,d^2 + V\,d`}</M>. Heads and text length don&rsquo;t count.</>],
            [<>&ldquo;How much work?&rdquo;</>, <><M>{r`2n^2d + 12nd^2`}</M> for each layer. Equal at n = 6d.</>],
            [<>&ldquo;How much memory while it writes?&rdquo;</>, <><M>{r`2\,L\,n\,d`}</M> numbers for each reader.</>],
            [<>&ldquo;How far does news travel?&rdquo;</>, <>The window minus one, for each layer.</>],
            [<>&ldquo;Must it be covered?&rdquo;</>, <>Only if the later words won&rsquo;t be there when the model is used.</>],
          ]}
          heart={[<>Turned by the same angle, two vectors keep their dot product. Only the difference of places counts.</>, <>A share of a at each step leaves <M>{"a^n"}</M> after n.</>]}
          careful={[<>In a mixture of experts, the part outside the experts never sleeps.</>, <>Across: rows for the writer, columns for the reader.</>]}
        />

        <h2>Practice</h2>
        <Practice accent={BLUE} problems={TRANSFORMER_PROBLEMS} />

        <Backlinks items={[{ label: "Attention by hand", href: `${R}/attention-by-hand` }, { label: "Several heads by hand", href: `${R}/heads-by-hand` }, { label: "Counting the weights", href: `${R}/counting-weights` }]} />
      </div>

      <PrevNext prev={{ href: "/learn/attention-and-transformers/playbook", label: "The transformer playbook" }} next={{ href: "/learn/convolutional-networks", label: "Convolutional networks", lead: "Next track:" }} />
    </article>
  );
}
