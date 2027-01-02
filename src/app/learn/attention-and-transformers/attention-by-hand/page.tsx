import Link from "next/link";
import { M, MathBlock } from "@/components/Math";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { Backlinks } from "@/components/Backlinks";
import { FastRoute } from "@/components/FastRoute";
import { Worked } from "@/components/Worked";
import { Practice } from "@/components/Practice";
import { ATTENTION_PROBLEMS } from "@/content/language/attention";

export const metadata = {
  title: "Attention by hand — Manifold",
  description:
    "Scaled dot-product attention with numbers small enough for paper: scores, the root, weights and the weighted mean, and how much louder a score must be to win. Four worked examples, then fourteen problems in three bands with complete solutions.",
};

const BLUE = "var(--c-regression)";
const R = "/learn/attention-and-transformers";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const r = String.raw;

export default function AttentionByHandPage() {
  return (
    <article>
      <LessonHeader
        chips={["Attention & transformers", "Practice"]}
        title={<>Attention by hand</>}
        intro={<>Dot products, a root, powers of e, shares, a mean. Five small moves with a pencil, and the most famous formula of the last ten years is yours.</>}
      />

      <div className="lesson">
        <h2>Five moves</h2>
        <p>For one query q, keys <M>{"k_i"}</M> and values <M>{"v_i"}</M> it&rsquo;s always the same way:</p>
        <MathBlock>{r`s_i = \frac{q\cdot k_i}{\sqrt d}, \qquad a_i = \frac{e^{s_i}}{\sum_j e^{s_j}}, \qquad \text{result} = \sum_i a_i\,v_i`}</MathBlock>
        <p>Scores that are logarithms make it easy, because e undoes them: <M>{r`e^{\ln 3} = 3`}</M> and <M>{r`e^0 = 1`}</M>. And only <em>differences</em> of scores count. So you may take away the same number from all of them, for example to turn the smallest one into 0.</p>

        <FastRoute
          accent={BLUE}
          moves={[
            [<>&ldquo;What are the weights?&rdquo;</>, <>e to each score, then each over the sum. Check: they add up to 1.</>],
            [<>&ldquo;What comes out?&rdquo;</>, <>The mean of the <em>values</em> with these weights. The keys play no part any more.</>],
            [<>&ldquo;How much louder must it be?&rdquo;</>, <>For a weight a against m others at the same score: <M>{r`\Delta = \ln\frac{a\,m}{1 - a}`}</M>.</>],
            [<>&ldquo;How large is a random score?&rdquo;</>, <><M>{r`\sqrt d`}</M> for numbers with variance 1. After the division: 1.</>],
            [<>&ldquo;Scores times c?&rdquo;</>, <>The powers of e are raised to c. Larger c: sharper. c = 0: all equal.</>],
          ]}
          heart={[<>A score of 0 isn&rsquo;t a weight of 0. <M>{r`e^0 = 1`}</M>.</>, <>The slope of a weight for its own score is <M>{"a(1 - a)"}</M>, at most <M>{r`\tfrac14`}</M>.</>]}
          careful={[<>Divide by the root of d, the length of <em>one</em> key, before softmax.</>, <>Mix the values, not the keys.</>]}
        />

        <h2>Four worked examples</h2>

        <Worked
          n={1} accent={BLUE} verify="1/2, 1/4, 1/4, 4"
          title="From a query to a number"
          technique="dot product, e, shares, mean"
          given={<>The query is <M>{r`(1, 0)`}</M>. Three words have the keys <M>{r`(\ln 2, 7)`}</M>, <M>{r`(0, 1)`}</M> and <M>{r`(0, 0)`}</M> and the values 4, 8 and 0. Without the root: what are the weights, and what comes out?</>}
          read={<>Keys are used for the weights, values for the result.</>}
          plan={<>Do the dot products first. The query has a 0 at the second place, so the second number of every key drops out.</>}
          steps={[
            { do: <>The three scores.</>, math: r`1\cdot\ln 2 + 0\cdot 7 = \ln 2, \qquad 0, \qquad 0` },
            { do: <>e to the scores.</>, math: r`2, \quad 1, \quad 1` },
            { do: <>Each over the sum 4.</>, math: r`\tfrac12, \quad \tfrac14, \quad \tfrac14` },
            { do: <>The mean of the values with these weights.</>, math: r`\tfrac12\cdot 4 + \tfrac14\cdot 8 + \tfrac14\cdot 0 = 2 + 2 + 0 = 4` },
          ]}
          answer={<>Weights &frac12;, &frac14;, &frac14;, and the result is 4.</>}
          check={<>The weights add up to 1, and 4 lies between 0 and 8. The plain mean would be the same, 4, by chance: here the weights and the values pull in opposite directions.</>}
          trap={<>The 7 in the first key is bait. Whatever a key offers, it counts only where the query asks for it.</>}
        />

        <Worked
          n={2} accent={BLUE} verify="2, 1, 1"
          title="Scores with the root"
          technique="dot product over the root of the length"
          given={<>The query is <M>{r`(2, 1, 0, 1)`}</M>. The keys are <M>{r`(1, 1, 3, 1)`}</M>, <M>{r`(0, 2, 1, 0)`}</M> and <M>{r`(1, 0, 0, 0)`}</M>. What are the scaled scores?</>}
          read={<>Only the scores are asked for, not the weights.</>}
          plan={<>Each vector has 4 numbers, so the root is 2. Do the three dot products, then halve them.</>}
          steps={[
            { do: <>The first key: the 3 meets a 0 in the query.</>, math: r`2 + 1 + 0 + 1 = 4` },
            { do: <>The second and the third.</>, math: r`0 + 2 + 0 + 0 = 2, \qquad 2 + 0 + 0 + 0 = 2` },
            { do: <>Divide by the root of 4.</>, math: r`2, \quad 1, \quad 1` },
          ]}
          answer={<>2, 1 and 1.</>}
          check={<>Before the division, the first was ahead by 2, and now by 1. So its share falls from <M>{r`\frac{e^2}{e^2 + 2} = 0.79`}</M> to <M>{r`\frac{e}{e + 2} = 0.58`}</M>. The order stays, the choice gets softer.</>}
        />

        <Worked
          n={3} accent={BLUE} verify="9/10, 1/10, 2.8, 0.4"
          title="The whole formula, with vectors as values"
          technique="five moves in order"
          given={<>The query is <M>{r`(1, 1, 1, 1)`}</M>. The first key has <M>{r`\ln 3`}</M> at all four places, the second is all zeros. Their values are <M>{r`(2, 0)`}</M> and <M>{r`(10, 4)`}</M>. What does scaled dot-product attention give?</>}
          read={<>The values have two numbers, the keys four. That&rsquo;s allowed. Only queries and keys must have the same length.</>}
          plan={<>Scores, root, e, shares. Then mix the two values number by number.</>}
          parts={[
            { title: <>The weights</>, steps: [
              { do: <>The raw scores.</>, math: r`4\ln 3, \qquad 0` },
              { do: <>Divide by 2.</>, math: r`2\ln 3 = \ln 9, \qquad 0` },
              { do: <>e to the scores, over the sum 10.</>, math: r`\tfrac{9}{10}, \qquad \tfrac{1}{10}` },
            ], so: <>The first word gets 90%.</> },
            { title: <>The mixture</>, steps: [
              { do: <>The first number.</>, math: r`0.9\cdot 2 + 0.1\cdot 10 = 1.8 + 1 = 2.8` },
              { do: <>The second number.</>, math: r`0.9\cdot 0 + 0.1\cdot 4 = 0.4` },
            ], so: <>The result is (2.8, 0.4).</> },
          ]}
          answer={<>Weights 0.9 and 0.1, result (2.8, 0.4).</>}
          check={<>With 90% on (2, 0), the result should lie close to it. It does. The large 10 of the second word still pulls the first number up by almost a half.</>}
        />

        <Worked
          n={4} accent={BLUE} verify="16, 0.9999999, 0.731"
          title="What the root prevents"
          technique="typical score, with and without"
          given={<>Queries and keys have 256 random numbers with variance 1. What&rsquo;s the typical size of a raw score? Two words have raw scores that differ by this much. What&rsquo;s the weight of the better one without the root, and with it?</>}
          read={<>&ldquo;Typical size&rdquo; means the standard deviation.</>}
          plan={<>The root of 256 first. Then a softmax for two words, which depends only on their difference.</>}
          steps={[
            { do: <>The typical raw score.</>, math: r`\sqrt{256} = 16` },
            { do: <>Without the root, the difference is 16.</>, math: r`\frac{e^{16}}{e^{16} + 1} = 0.9999999` },
            { do: <>With it, the difference is 1.</>, math: r`\frac{e}{e + 1} = 0.731` },
          ]}
          answer={<>16; then 0.9999999 without and 0.731 with the root.</>}
          check={<>The slopes: <M>{r`a(1 - a)`}</M> is about 0.0000001 in the first case and 0.197 in the second. The first network has decided for good, over a difference that was pure chance.</>}
          trap={<>Don&rsquo;t divide by 256. Then the difference would be 0.06, and both words would always get about one half.</>}
        />

        <h2>Practice</h2>
        <Practice accent={BLUE} problems={ATTENTION_PROBLEMS} />

        <Backlinks items={[{ label: "Softmax and its slope", href: "/learn/logistic-regression" }, { label: "The dot product", href: "/learn/math-foundations/dot-product" }]} />
      </div>

      <PrevNext prev={{ href: "/learn/attention-and-transformers/divide-by-the-root", label: "Why divide by √d" }} next={{ href: "/learn/attention-and-transformers/every-word", label: "Every word looks at every word" }} />
    </article>
  );
}
