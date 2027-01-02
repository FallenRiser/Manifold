import Link from "next/link";
import { M, MathBlock } from "@/components/Math";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { Backlinks } from "@/components/Backlinks";
import { FastRoute } from "@/components/FastRoute";
import { Worked } from "@/components/Worked";
import { Practice } from "@/components/Practice";
import { HEAD_PROBLEMS } from "@/content/language/heads";

export const metadata = {
  title: "Several heads by hand — Manifold",
  description:
    "Self-attention as a table: rows that ask, columns that answer, covered cells, and heads whose results are laid side by side. Four worked examples, then fourteen problems in three bands with complete solutions.",
};

const BLUE = "var(--c-regression)";
const R = "/learn/attention-and-transformers";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const r = String.raw;

export default function HeadsByHandPage() {
  return (
    <article>
      <LessonHeader
        chips={["Attention & transformers", "Practice"]}
        title={<>Several heads by hand</>}
        intro={<>Now all words ask at once, some places are covered, and two heads come home with different things. It&rsquo;s the same small sums as before, only arranged in a table.</>}
      />

      <div className="lesson">
        <h2>Keep the table in your head</h2>
        <p>Every sum on this page lives in one table. <strong>Row</strong>: who asks. <strong>Column</strong>: who answers. Softmax goes along the rows, so each row adds up to 1:</p>
        <MathBlock>{r`A = \operatorname{softmax}\!\left(\frac{QK^{\top}}{\sqrt{d_{\text{head}}}}\right), \qquad \text{result} = A\,V`}</MathBlock>
        <p>A cover writes minus infinity into every cell above the diagonal <em>before</em> softmax. After it, those cells are 0 and the rest of the row still adds up to 1.</p>
        <p>With h heads, each works with <M>{"d/h"}</M> numbers. Their results are laid side by side and multiplied by the output table. The four tables have <M>{"4d^2"}</M> weights, whatever h is.</p>

        <FastRoute
          accent={BLUE}
          moves={[
            [<>&ldquo;What does word i get?&rdquo;</>, <>Take row i of the scores, cover, e, shares, then mix the values. The other rows don&rsquo;t matter.</>],
            [<>&ldquo;Equal scores&rdquo;</>, <>An ordinary mean of everything that&rsquo;s allowed. With a cover: the running mean.</>],
            [<>&ldquo;How many pairs are allowed?&rdquo;</>, <><M>{r`\tfrac{n(n+1)}2`}</M> with a cover, <M>{"n^2"}</M> without.</>],
            [<>&ldquo;How many weights?&rdquo;</>, <><M>{"4d^2"}</M> without biases. Heads don&rsquo;t change it.</>],
            [<>&ldquo;How much work?&rdquo;</>, <><M>{"2n^2d"}</M> for scores and mixing. Twice the text, four times the work.</>],
          ]}
          heart={[<>Rows add up to 1, columns don&rsquo;t.</>, <>Without a cover and without marks for places, shuffling the words only shuffles the results.</>]}
          careful={[<>Cover first, then softmax.</>, <>Heads are laid side by side, never averaged.</>]}
        />

        <h2>Four worked examples</h2>

        <Worked
          n={1} accent={BLUE} verify="1/4, 1/4, 1/2, 6.75"
          title="The last row of a covered table"
          technique="only the row of the asking word"
          given={<>Three words have the vectors <M>{r`(1, 0)`}</M>, <M>{r`(0, 1)`}</M> and <M>{r`(1, 1)`}</M>. Keys are the vectors, queries are <M>{r`\ln 2`}</M> times the vectors, no root. The values are 6, 3 and 9. No word may look ahead. What are the weights of word 3, and what does it get?</>}
          read={<>Word 3 is the last one, so nothing is covered for it.</>}
          plan={<>You don&rsquo;t need the whole table. Take the query of word 3 and compare it with the three keys.</>}
          steps={[
            { do: <>Dot products of (1, 1) with the three vectors.</>, math: r`1, \quad 1, \quad 2` },
            { do: <>Times ln 2, and e to the power of it.</>, math: r`2^1 = 2, \quad 2^1 = 2, \quad 2^2 = 4` },
            { do: <>Shares of the sum 8.</>, math: r`\tfrac14, \quad \tfrac14, \quad \tfrac12` },
            { do: <>Mix the values.</>, math: r`\tfrac14\cdot 6 + \tfrac14\cdot 3 + \tfrac12\cdot 9 = 1.5 + 0.75 + 4.5 = 6.75` },
          ]}
          answer={<>&frac14;, &frac14;, &frac12;, and 6.75.</>}
          check={<>Word 3 looks at itself most, because its vector agrees with itself more than with the others. That&rsquo;s typical when queries and keys come from the same table.</>}
        />

        <Worked
          n={2} accent={BLUE} verify="64, 2359296, 147456"
          title="Shares and weights"
          technique="divide the numbers, not the words"
          given={<>A model has vectors of 768 numbers and 12 heads. How many numbers does each head work with? How many weights are in the four tables together, without biases? And how many belong to the queries, keys and values of <em>one</em> head?</>}
          read={<>These are the sizes of a well-known small language model.</>}
          plan={<>First the share for each head. Then the whole tables. Then one slice.</>}
          steps={[
            { do: <>Each head gets a twelfth.</>, math: r`\frac{768}{12} = 64` },
            { do: <>Four tables from 768 to 768.</>, math: r`4\cdot 768^2 = 4\cdot 589\,824 = 2\,359\,296` },
            { do: <>One head: three slices from 768 to 64.</>, math: r`3\cdot 768\cdot 64 = 147\,456` },
          ]}
          answer={<>64, 2,359,296 and 147,456.</>}
          check={<>Twelve heads with 147,456 weights make 1,769,472. That&rsquo;s three quarters of the whole, and the last quarter is the output table, which belongs to all of them.</>}
        />

        <Worked
          n={3} accent={BLUE} verify="1/2, 1/2, 0, 2/3, 1/6, 1/6"
          title="Two rows of a covered table"
          technique="minus infinity, then softmax along the row"
          given={<>Three words have this table of scores: row 1 is <M>{r`(0, \ln 3, 0)`}</M>, row 2 is <M>{r`(0, 0, \ln 2)`}</M>, row 3 is <M>{r`(\ln 4, 0, 0)`}</M>. No word may look ahead. What are the weights in rows 2 and 3?</>}
          read={<>The scores are given, only covering and softmax are left.</>}
          plan={<>Cross out everything to the right of the diagonal. Then work along each row.</>}
          steps={[
            { do: <>Row 2: the third cell is covered, so its ln 2 doesn&rsquo;t count.</>, math: r`(0,\ 0,\ -\infty) \to (1,\ 1,\ 0) \to \left(\tfrac12,\ \tfrac12,\ 0\right)` },
            { do: <>Row 3: nothing is covered.</>, math: r`(\ln 4,\ 0,\ 0) \to (4,\ 1,\ 1) \to \left(\tfrac23,\ \tfrac16,\ \tfrac16\right)` },
          ]}
          answer={<>&frac12;, &frac12;, 0 and &frac23;, <M>{r`\tfrac16`}</M>, <M>{r`\tfrac16`}</M>.</>}
          check={<>Row 1 has only one open cell, so its weights are 1, 0, 0, whatever the scores say. Without the cover, word 1 would have given 60% to word 2.</>}
          trap={<>Don&rsquo;t go down the columns. The first column adds up to <M>{r`1 + \tfrac12 + \tfrac23`}</M>, and that&rsquo;s fine.</>}
        />

        <Worked
          n={4} accent={BLUE} verify="2, 9, 7, 5.5"
          title="What two heads can do and one can't"
          technique="keep apart what has to be compared"
          given={<>Two words have the values 2 and 9. Head 1 puts all its weight on the first word, head 2 on the second. What do they bring home, and what&rsquo;s the difference &ldquo;second minus first&rdquo;? What does a single head get that puts one half on each?</>}
          read={<>A look with all the weight on one word is a hard look-up.</>}
          plan={<>Work out each head on its own, then let the output table subtract.</>}
          steps={[
            { do: <>Head 1 and head 2.</>, math: r`1\cdot 2 + 0\cdot 9 = 2, \qquad 0\cdot 2 + 1\cdot 9 = 9` },
            { do: <>Side by side, the output table can subtract.</>, math: r`9 - 2 = 7` },
            { do: <>One head with one half each.</>, math: r`\tfrac12\cdot 2 + \tfrac12\cdot 9 = 5.5` },
          ]}
          answer={<>2 and 9, a difference of 7, and 5.5 for the single head.</>}
          check={<>5.5 could also be 5 and 6, or 11 and 0. The mean has forgotten what it was made of. That&rsquo;s fine if you want a mean, and fatal if you want to compare.</>}
        />

        <h2>Practice</h2>
        <Practice accent={BLUE} problems={HEAD_PROBLEMS} />

        <Backlinks items={[{ label: "Several heads", href: `${R}/several-heads` }, { label: "Rank of a matrix", href: "/learn/math-foundations/rank-and-systems" }]} />
      </div>

      <PrevNext prev={{ href: "/learn/attention-and-transformers/several-heads", label: "Several heads" }} next={{ href: "/learn/attention-and-transformers/heat-maps", label: "What a heat map can’t tell you" }} />
    </article>
  );
}
