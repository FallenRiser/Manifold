import Link from "next/link";
import { M, MathBlock } from "@/components/Math";
import { LessonHeader, Callout, Proof, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { PredictPrompt } from "@/components/PredictPrompt";
import { Worked } from "@/components/Worked";
import { Practice } from "@/components/Practice";
import { FourSpacesLab } from "@/components/labs/FourSpacesLab";
import { LINALG_SETUP } from "@/lib/runtimeSetup";
import { FOUR_SPACES_PROBLEMS } from "@/content/math/fourSpaces";

export const metadata = {
  title: "Rank, nullity and the four subspaces — Manifold",
  description:
    "Every input splits into a part the matrix uses and a part it ignores. Rank counts the first, nullity the second. The row space, null space, column space and left null space, bases of all four from one elimination, and what products, sums and transposes do to the rank. A lab, four worked examples and a graded problem set.",
};

const LIME = "var(--c-fundamentals)";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const r = String.raw;

export default function FourSpacesPage() {
  return (
    <article>
      <LessonHeader
        chips={[{ label: "Linear algebra", color: LIME }, { label: "Core idea", color: LIME }]}
        time="about 55 minutes, and the practice is most of it"
        title={<>Rank, nullity and the four subspaces</>}
        intro={<>A thermostat reads four sensors and uses only their average. Raise one by a degree and lower another, and nothing happens. How much of its input does a matrix ignore?</>}
      />

      <div className="lesson">
        <h2>The part that counts, and the part that doesn&rsquo;t</h2>
        <p>
          The thermostat multiplies its readings by a matrix with a single row, <M>{r`A = \tfrac14(1\;\;1\;\;1\;\;1)`}</M>. Every matrix works like that: each row asks one question, and the answer is the dot
          product of that row with <M>{r`\mathbf x`}</M>. Now split the readings <M>{r`(20, 22, 19, 23)`}</M> in two:
        </p>
        <MathBlock>{r`(20, 22, 19, 23) = (21, 21, 21, 21) \qquad + (-1, 1, -2, 2).`}</MathBlock>
        <p>
          The first part is a multiple of the row, and it gives the whole answer, 21. The second is perpendicular to the row, so it gives 0. Every input of every matrix splits like that, in exactly one way:
        </p>
        <ul>
          <li>a part in the <strong>row space</strong>, the span of the rows. That&rsquo;s what the matrix uses.</li>
          <li>a part in the <strong>null space</strong>, all <M>{r`\mathbf x`}</M> with <M>{r`A\mathbf x = \mathbf 0`}</M>. That&rsquo;s what it ignores.</li>
        </ul>
        <p>
          The <strong>rank</strong> is the dimension of the first, and the <strong>nullity</strong> is the dimension of the second. Together they fill the input. For a matrix with <M>n</M> columns:
        </p>
        <MathBlock>{r`\operatorname{rank}A + \operatorname{nullity}A = n.`}</MathBlock>
        <p>For the thermostat that&rsquo;s <M>{r`1 + 3 = 4`}</M>. Three of its four directions are invisible to it.</p>

        <PredictPrompt
          accent={LIME}
          prompt={<>The first matrix in the lab is 2 by 2 and has rank 1. You move <M>{r`\mathbf x`}</M>, and the output <M>{r`A\mathbf x`}</M> stays exactly where it was. Where can <M>{r`\mathbf x`}</M> have
            gone?</>}
          options={["Nowhere, a new input gives a new output", "To one other point", "Along one line", "Anywhere in the plane"]}
          nudge="Locked in. In the lab, move x and try to keep the right side still."
        />

        <LabFrame
          accent={LIME}
          tryThis={<>Step along the null space a few times and watch the right side. Then step along the row space. Then find your own path: drag <M>{r`\mathbf x`}</M> so that <M>{r`A\mathbf x`}</M> doesn&rsquo;t move. What changes with rank 2,
            and with rank 0?</>}
          insight={<>Everything on the dashed line through <M>{r`\mathbf x`}</M> has the same output, because the row part stays the same. Only the row part gets through. With rank 2 there&rsquo;s nothing to ignore, so different
            inputs always have different outputs. With rank 0 everything is ignored.</>}
        >
          <FourSpacesLab />
        </LabFrame>

        <h2>Four spaces, two on each side</h2>
        <p>
          The outputs have two such spaces of their own: those of <M>{r`A^\top`}</M>. Let <M>A</M> be a matrix of real numbers with <M>m</M> rows, <M>n</M> columns and rank <M>r</M>. Its inputs have{" "}
          <M>n</M> entries, and its outputs have <M>m</M>.
        </p>
        <div style={{ overflowX: "auto", overflowY: "hidden", margin: "1.2rem 0" }}>
          <table style={{ borderCollapse: "collapse", fontSize: 15, minWidth: 540 }}>
            <thead><tr style={{ borderBottom: "2px solid var(--border-strong)" }}><th style={cell}>space</th><th style={cell}>what&rsquo;s in it</th><th style={cell}>its vectors have</th><th style={cell}>dimension</th></tr></thead>
            <tbody>
              <tr style={line}><td style={cell}><strong>row space</strong></td><td style={cell}>combinations of the rows</td><td style={cell}><M>n</M> entries</td><td style={cell}><M>r</M></td></tr>
              <tr style={{ borderBottom: "2px solid var(--border-strong)" }}><td style={cell}><strong>null space</strong></td><td style={cell}>all <M>{r`\mathbf x`}</M> with <M>{r`A\mathbf x = \mathbf 0`}</M></td><td style={cell}><M>n</M> entries</td><td style={cell}><M>{r`n - r`}</M></td></tr>
              <tr style={line}><td style={cell}><strong>column space</strong></td><td style={cell}>all outputs <M>{r`A\mathbf x`}</M></td><td style={cell}><M>m</M> entries</td><td style={cell}><M>r</M></td></tr>
              <tr><td style={cell}><strong>left null space</strong></td><td style={cell}>all <M>{r`\mathbf y`}</M> with <M>{r`A^\top\mathbf y = \mathbf 0`}</M></td><td style={cell}><M>m</M> entries</td><td style={cell}><M>{r`m - r`}</M></td></tr>
            </tbody>
          </table>
        </div>
        <p>
          The same <M>r</M> stands in two lines: there are as many independent rows as independent columns. So <M>{r`\operatorname{rank}A^\top = \operatorname{rank}A`}</M>. (The argument is at the end of the page.)
        </p>
        <p>
          The left null space has its name from <M>{r`\mathbf y^\top A = \mathbf 0`}</M>, where <M>{r`\mathbf y`}</M> stands on the left. It knows which outputs are impossible:{" "}
          <M>{r`\mathbf y \cdot (A\mathbf x) = 0`}</M> for every <M>{r`\mathbf x`}</M>, so <M>{r`A\mathbf x = \mathbf b`}</M> has a solution exactly when <M>{r`\mathbf y \cdot \mathbf b = 0`}</M> for all of
          these <M>{r`\mathbf y`}</M>. Other books say <em>kernel</em> for the null space, and <em>image</em> or <em>range</em> for the column space.
        </p>

        <h2>The pair on each side is perpendicular</h2>
        <p>
          Read <M>{r`A\mathbf x = \mathbf 0`}</M> row by row: the dot product of <M>{r`\mathbf x`}</M> with each row is 0. So a null vector is perpendicular to every row, and then to every combination of
          rows. Since the two together fill the input, each of them holds <em>everything</em> that&rsquo;s perpendicular to the other. Say the same about <M>{r`A^\top`}</M>, and you have it for the column space
          and the left null space.
        </p>
        <p>
          That makes the row part special: it&rsquo;s the <strong>shortest</strong> of all inputs with the same output. Any other one has a perpendicular part added, and that only makes it longer.
        </p>
        <p>
          It works within one side only. For a square matrix, all four spaces lie among vectors of the same size, and still the null space and the column space don&rsquo;t have to be perpendicular. For{" "}
          <M>{r`N = \begin{pmatrix}0&1\\0&0\end{pmatrix}`}</M> they&rsquo;re the same line.
        </p>

        <h2>All four from one elimination</h2>
        <p>Write <M>I</M> behind the matrix, and eliminate as usual:</p>
        <MathBlock>{r`\left(\begin{array}{cccc|ccc}1&2&0&1&1&0&0\\2&4&1&4&0&1&0\\3&6&1&5&0&0&1\end{array}\right) \qquad \to \left(\begin{array}{cccc|ccc}1&2&0&1&1&0&0\\0&0&1&2&-2&1&0\\0&0&0&0&-1&-1&1\end{array}\right)`}</MathBlock>
        <p>Two pivots, in columns 1 and 3. So the rank is 2, and you can read off a basis of each space:</p>
        <ul>
          <li><strong>Row space:</strong> the rows that aren&rsquo;t 0, <M>{r`(1, 2, 0, 1)`}</M> and <M>{r`(0, 0, 1, 2)`}</M>. Row moves only combine rows, so the span stays the same.</li>
          <li><strong>Column space:</strong> the pivot columns <em>of <M>A</M> itself</em>, <M>{r`(1, 2, 3)`}</M> and <M>{r`(0, 1, 1)`}</M>.</li>
          <li>
            <strong>Null space:</strong> one vector for each free unknown. Set that one to 1 and the other free ones to 0. That gives <M>{r`(-2, 1, 0, 0)`}</M> and <M>{r`(-1, 0, -2, 1)`}</M>.
          </li>
          <li>
            <strong>Left null space:</strong> what stands behind the bar in a row of zeros, <M>{r`(-1, -1, 1)`}</M>. It&rsquo;s the recipe for that zero row: <M>{r`-R_1 - R_2 + R_3 = \mathbf 0`}</M>.
          </li>
        </ul>
        <p>
          Don&rsquo;t take the columns from the echelon form. All of them end with 0, and <M>{r`(1, 2, 3)`}</M> doesn&rsquo;t. Row moves change the column space. What they keep is <em>which</em> columns are
          independent.
        </p>

        <Callout color={LIME} title={<>Nullity counts from the columns</>}>
          <p style={{ marginBottom: 0 }}>
            A matrix with 3 rows, 5 columns and rank 2 has nullity <M>{r`5 - 2 = 3`}</M>. If you subtract from the 3 rows, you get 1, and that&rsquo;s the dimension of the <em>left</em> null space, the
            nullity of <M>{r`A^\top`}</M>. So ask first: is it about inputs or about outputs?
          </p>
        </Callout>

        <h2>What products and sums do to the rank</h2>
        <ul>
          <li>
            <strong>A product can&rsquo;t beat its factors:</strong> <M>{r`\operatorname{rank}(AB)`}</M> is at most <M>{r`\operatorname{rank}A`}</M> and at most <M>{r`\operatorname{rank}B`}</M>. The columns of{" "}
            <M>{r`AB`}</M> are combinations of the columns of <M>A</M>, and its rows are combinations of the rows of <M>B</M>.
          </li>
          <li><strong>A factor with an inverse changes nothing.</strong> You could undo it, so nothing got lost.</li>
          <li>
            <strong>But it can&rsquo;t lose too much either:</strong> <M>{r`\operatorname{rank}(AB) \ge \operatorname{rank}A + \operatorname{rank}B - n`}</M>, where <M>n</M> is the size in the middle.{" "}
            <M>B</M> hands over <M>{r`\operatorname{rank}B`}</M> dimensions, and <M>A</M> can wipe out at most its nullity.
          </li>
          <li>
            <strong>If <M>{r`AB = 0`}</M></strong>, every column of <M>B</M> lies in the null space of <M>A</M>. So <M>{r`\operatorname{rank}A + \operatorname{rank}B \le n`}</M>.
          </li>
          <li>
            <strong>Sums:</strong> <M>{r`\operatorname{rank}(A + B) \le \operatorname{rank}A + \operatorname{rank}B`}</M>. It&rsquo;s also at least the difference of the two ranks, since{" "}
            <M>{r`A = (A + B) - B`}</M>.
          </li>
          <li>
            <strong><M>{r`A^\top A`}</M> has the same null space as <M>A</M>.</strong> From <M>{r`A^\top A\mathbf x = \mathbf 0`}</M> you get{" "}
            <M>{r`\mathbf x^\top A^\top A\mathbf x = |A\mathbf x|^2 = 0`}</M>, and so <M>{r`A\mathbf x = \mathbf 0`}</M>. So <M>A</M>, <M>{r`A^\top`}</M>, <M>{r`A^\top A`}</M> and{" "}
            <M>{r`AA^\top`}</M> all have the same rank.
          </li>
        </ul>
        <p>
          <M>{r`A^2`}</M> isn&rsquo;t on that list. <M>N</M> from above has rank 1, and <M>{r`N^2 = 0`}</M>.
        </p>

        <h2>Rank one, and everything built from it</h2>
        <p>
          A column times a row, <M>{r`\mathbf u\mathbf v^\top`}</M>, has rank 1 if neither is <M>{r`\mathbf 0`}</M>. Each column is a multiple of <M>{r`\mathbf u`}</M>, and each row a multiple of{" "}
          <M>{r`\mathbf v^\top`}</M>. Every matrix of rank 1 can be written that way.
        </p>
        <p>
          A matrix of rank <M>r</M> is a <strong>sum of <M>r</M> such pieces</strong>, and never of fewer: with <M>{r`r - 1`}</M> pieces you only get up to rank <M>{r`r - 1`}</M>. The elimination gives you the pieces: each pivot column of <M>A</M>{" "}
          times the matching row of the <em>reduced</em> echelon form. For the matrix above:
        </p>
        <MathBlock>{r`\begin{pmatrix}1&2&0&1\\2&4&1&4\\3&6&1&5\end{pmatrix} = \qquad \begin{pmatrix}1\\2\\3\end{pmatrix}(1\;\;2\;\;0\;\;1) + \begin{pmatrix}0\\1\\1\end{pmatrix}(0\;\;0\;\;1\;\;2).`}</MathBlock>

        <h2>Full rank, and rank with a letter</h2>
        <ul>
          <li>
            <strong>Full column rank, <M>{r`r = n`}</M>:</strong> the null space is only <M>{r`\mathbf 0`}</M>. Nothing is ignored, so different inputs have different outputs. And <M>{r`A^\top A`}</M> has an
            inverse.
          </li>
          <li>
            <strong>Full row rank, <M>{r`r = m`}</M>:</strong> the left null space is only <M>{r`\mathbf 0`}</M>. Every output can be reached. And <M>{r`AA^\top`}</M> has an inverse.
          </li>
        </ul>
        <p>
          With a letter in the matrix, eliminate and see where a pivot becomes 0. Then <strong>count all pivots again</strong> for that value, because more than one may be gone:
        </p>
        <MathBlock>{r`\begin{pmatrix}1&1&1\\1&k&1\\1&1&k^2\end{pmatrix} \to \begin{pmatrix}1&1&1\\0&k-1&0\\0&0&k^2-1\end{pmatrix}`}</MathBlock>
        <p>For most <M>k</M> that&rsquo;s rank 3. For <M>{r`k = -1`}</M> it&rsquo;s 2, and for <M>{r`k = 1`}</M> only 1.</p>

        <CodeBlock setup={LINALG_SETUP} fromScratch={codeFour} />
        <CodeOutput>{outFour}</CodeOutput>
        <p>The last line is the split of one input. Its two parts have the dot product 0, and only the first changes the output.</p>

        <h2>Four worked examples</h2>

        <Worked
          n={1}
          verify="2, 2, 1, 1"
          title="One elimination, four answers"
          technique="keep the recipe of the zero row"
          given={<><M>{r`A = \begin{pmatrix}1&1&2&0\\2&1&3&1\\1&0&1&1\end{pmatrix}`}</M>. What are its rank, its nullity and the dimension of its left null space? And for which <M>k</M> is{" "}
            <M>{r`(3, 4, k)`}</M> in the column space?</>}
          read={<>Three counts and one test. All of them come from the same elimination.</>}
          plan={<>Eliminate, count pivots, and note how the zero row came about.</>}
          steps={[
            { math: r`R_2 - 2R_1 = (0, -1, -1, 1), \qquad R_3 - R_1 = (0, -1, -1, 1)`, why: <>The two new rows are equal, so their difference is a row of zeros. Two pivots: rank 2.</> },
            { math: r`4 - 2 = 2, \qquad 3 - 2 = 1`, why: <>The nullity counts from the 4 columns, the left null space from the 3 rows.</> },
            { math: r`(R_3 - R_1) - (R_2 - 2R_1) = R_1 - R_2 + R_3 = \mathbf 0`, why: <>So the left null space is spanned by <M>{r`(1, -1, 1)`}</M>.</> },
            { math: r`3 - 4 + k = 0, \qquad k = 1`, why: <>A reachable vector must be perpendicular to it.</> },
          ]}
          answer={<>2, 2, 1, and <M>{r`k = 1`}</M>.</>}
          check={<>With the first two columns: <M>{r`(3, 4, 1) = 1 \cdot (1, 2, 1) + 2 \cdot (1, 1, 0)`}</M>.</>}
          trap={<>Subtracting the rank from the wrong side, and mixing up nullity and left null space.</>}
        />

        <Worked
          n={2}
          verify="2, 2, 1, -2"
          title="A matrix you never multiply out"
          technique="read the two pieces as two questions"
          given={<><M>{r`A = \begin{pmatrix}1\\2\\0\\1\end{pmatrix}(1\;\;1\;\;1\;\;1) + \begin{pmatrix}0\\1\\1\\2\end{pmatrix}(1\;\;2\;\;3\;\;4)`}</M>. Find its rank and its nullity. Then find the first two entries of the
            null vector with <M>{r`x_3 = 1`}</M> and <M>{r`x_4 = 0`}</M>.</>}
          read={<>You could work out all 16 entries and eliminate. But the sum already shows what <M>A</M> does to <M>{r`\mathbf x`}</M>.</>}
          plan={<>Multiply the sum by <M>{r`\mathbf x`}</M>. Each row turns into a number.</>}
          steps={[
            { math: r`A\mathbf x = (x_1 + x_2 + x_3 + x_4)\begin{pmatrix}1\\2\\0\\1\end{pmatrix} \qquad + (x_1 + 2x_2 + 3x_3 + 4x_4)\begin{pmatrix}0\\1\\1\\2\end{pmatrix}`, why: <>Two numbers, times two fixed columns.</> },
            { math: r`x_1 + x_2 + x_3 + x_4 = 0, \qquad x_1 + 2x_2 + 3x_3 + 4x_4 = 0`, why: <>The two columns are independent, so <M>{r`A\mathbf x = \mathbf 0`}</M> only if both numbers are 0.</> },
            { math: r`\text{nullity} = 4 - 2 = 2, \qquad \text{rank} = 2`, why: <>The two rows are independent as well, so these are two real conditions on 4 unknowns.</> },
            { math: r`x_1 + x_2 = -1, \; x_1 + 2x_2 = -3: \quad x_2 = -2, \; x_1 = 1`, why: <>With <M>{r`x_3 = 1`}</M> and <M>{r`x_4 = 0`}</M>.</> },
          ]}
          answer={<>Rank 2, nullity 2, and the null vector is <M>{r`(1, -2, 1, 0)`}</M>.</>}
          check={<>The last row of <M>A</M> is <M>{r`(3, 5, 7, 9)`}</M>, and <M>{r`3 - 10 + 7 + 0 = 0`}</M>.</>}
          trap={<>Saying &ldquo;two pieces, so rank 2&rdquo; without looking. If both rows were <M>{r`(1\;\;1\;\;1\;\;1)`}</M>, the pieces would merge into one, and the rank would be 1.</>}
        />

        <Worked
          n={3}
          verify="1, 3, 2, 4"
          title="How far can the rank move?"
          technique="a lower and an upper bound, then an example for each"
          given={<><M>A</M> is 4 by 6 with rank 3, <M>B</M> is 6 by 5 with rank 4, and <M>C</M> is 4 by 6 with rank 1. What are the smallest and the largest possible rank of <M>{r`AB`}</M>? And of{" "}
            <M>{r`A + C`}</M>?</>}
          read={<>You only know sizes and ranks. So the answer is a range.</>}
          plan={<>Ask what <M>A</M> can wipe out, and what <M>C</M> can add or take away.</>}
          steps={[
            { math: r`\operatorname{rank}(AB) \ge 3 + 4 - 6 = 1`, why: <><M>A</M> has nullity 3. Of the 4 dimensions that <M>B</M> hands over, it can wipe out 3.</> },
            { math: r`\operatorname{rank}(AB) \le 3`, why: <>No more than <M>A</M> has itself.</> },
            { math: r`3 - 1 = 2 \le \operatorname{rank}(A + C) \le 3 + 1 = 4`, why: <>A matrix of rank 1 moves the rank by at most 1. And 4 rows leave room for 4.</> },
          ]}
          answer={<>1 and 3, then 2 and 4.</>}
          check={<>All four really happen. Let <M>A</M> have three ones on its diagonal and zeros elsewhere, so that it keeps the first three entries of its input. If the columns of <M>B</M> span the last four entries, one dimension survives. If they span the first four, three do. And a
            single entry in <M>C</M> can remove one of the ones in <M>A</M>, or add a fourth.</>}
          trap={<>Using 4 or 5 in the lower bound. The size that counts is the one in the middle, where the output of <M>B</M> meets <M>A</M>.</>}
        />

        <Worked
          n={4}
          verify="2, -1, 1"
          title="Split an input"
          technique="take off the part that's easier to find"
          given={<><M>{r`A = \begin{pmatrix}1&0&1\\0&1&1\end{pmatrix}`}</M> and <M>{r`\mathbf x = (4, 1, -1)`}</M>. Find the shortest input with the same output as <M>{r`\mathbf x`}</M>.</>}
          read={<>That&rsquo;s the row space part of <M>{r`\mathbf x`}</M>.</>}
          plan={<>The row space is a plane, and the null space is only a line. So find the part on the line, and subtract it.</>}
          steps={[
            { math: r`x_1 = -x_3, \; x_2 = -x_3: \quad \mathbf n = (1, 1, -1)`, why: <>The null space.</> },
            { math: r`\frac{\mathbf x \cdot \mathbf n}{\mathbf n \cdot \mathbf n}\,\mathbf n = \frac{4 + 1 + 1}{3}\,\mathbf n = (2, 2, -2)`, why: <>The shadow of <M>{r`\mathbf x`}</M> on that line, as with the{" "}
              <Link href="/learn/math-foundations/dot-product" style={link}>dot product</Link>.</> },
            { math: r`(4, 1, -1) - (2, 2, -2) = (2, -1, 1)`, why: <>What&rsquo;s left is perpendicular to the null space, so it&rsquo;s in the row space.</> },
          ]}
          answer={<><M>{r`(2, -1, 1)`}</M>.</>}
          check={<>It&rsquo;s a combination of the rows, <M>{r`2(1, 0, 1) - 1(0, 1, 1)`}</M>. Both inputs give the output <M>{r`(3, 0)`}</M>. And the squared lengths add up: <M>{r`6 + 12 = 18`}</M>.</>}
          trap={<>Taking the shadow on each row and adding the two. That works only if the rows are perpendicular to each other, and these aren&rsquo;t.</>}
        />

        <Proof title="why the two parts always fill the input, and why rows and columns have the same rank" color={LIME}>
          <p>
            <strong>Counting.</strong> Row moves change neither the row space nor the null space. So look at the end of the elimination: <M>r</M> rows aren&rsquo;t 0. Each starts with a pivot further to the right than the one above, so they&rsquo;re independent, and the row space has
            dimension <M>r</M>. The other <M>{r`n - r`}</M> unknowns are free, and each gives one null vector. These are independent, because each has a 1 where the others have 0. And they give every null vector, since the free unknowns fix all the others. So the null space has dimension{" "}
            <M>{r`n - r`}</M>.
          </p>
          <p>
            <strong>Splitting.</strong> Put the two bases together. Suppose a combination of all <M>n</M> vectors is <M>{r`\mathbf 0`}</M>. Then a row space vector equals a null space vector. That one is
            perpendicular to itself, so its squared length is 0, and it&rsquo;s <M>{r`\mathbf 0`}</M>. So all the coefficients are 0. That makes <M>n</M> independent vectors with <M>n</M> entries: a basis. Every
            input has exactly one description in it, and that&rsquo;s the split.
          </p>
          <p>
            <strong>Rows and columns.</strong> Every output is <M>{r`A\mathbf x = A\mathbf x_{\text{row}}`}</M>, so the row space alone produces the whole column space. And two different vectors of the row space never have the
            same output: their difference would be in the null space and in the row space, so it&rsquo;s <M>{r`\mathbf 0`}</M>. So <M>A</M> carries a basis of the row space to a basis of the column space. Both
            have dimension <M>r</M>. And the column space of <M>A</M> is the row space of <M>{r`A^\top`}</M>, so <M>{r`\operatorname{rank}A^\top = \operatorname{rank}A`}</M>.
          </p>
        </Proof>

        <h2>What the third band is testing</h2>
        <p>Asking what a matrix does, before asking what&rsquo;s in it. How many numbers does it let through? What can&rsquo;t it see? Then its size stops mattering, and 100 by 100 is as easy as 3 by 3.</p>
        <Practice accent={LIME} problems={FOUR_SPACES_PROBLEMS} />

        <PrevNext
          prev={{ href: "/learn/math-foundations/determinants", label: <>← Determinants</> }}
          next={{ href: "/learn/math-foundations/eigenvectors", label: <>Next up · Eigenvalues and eigenvectors →</> }}
        />
        <p style={{ fontSize: 14.5, color: "var(--muted)" }}>
          Where this leads: a table of real data seldom has a low rank, but it&rsquo;s often very close to one that does. Keeping only a few rank-one pieces is called a{" "}
          <Link href="/learn/pca/low-rank-approximation" style={link}>low-rank approximation</Link>, and PCA finds the best ones.
        </p>
      </div>
    </article>
  );
}

const cell: React.CSSProperties = { textAlign: "left", padding: "7px 18px 7px 0" };
const line: React.CSSProperties = { borderBottom: "1px solid var(--border)" };

const codeFour = `def four(rows):
    "a basis of each of the four spaces, from one elimination of A with I behind it"
    m, n, pivots = len(rows), len(rows[0]), []
    W = [[F(v) for v in row] + [F(int(i == j)) for j in range(m)] for i, row in enumerate(rows)]
    for col in range(n):
        top = len(pivots)
        good = [i for i in range(top, m) if W[i][col] != 0]
        if not good:
            continue                                        # a free unknown
        W[top], W[good[0]] = W[good[0]], W[top]
        W[top] = [v / W[top][col] for v in W[top]]
        for i in range(m):
            if i != top:
                W[i] = [a - W[i][col] * b for a, b in zip(W[i], W[top])]
        pivots.append(col)
    r, null = len(pivots), []
    for free in [c for c in range(n) if c not in pivots]:
        x = [F(int(c == free)) for c in range(n)]
        for i, p in enumerate(pivots):
            x[p] = -W[i][free]
        null.append(x)
    return {"row space": [w[:n] for w in W[:r]], "null space": null,
            "column space": [[row[p] for row in rows] for p in pivots], "left null space": [w[n:] for w in W[r:]]}

show = lambda v: "(" + ", ".join(str(a) for a in v) + ")"
A = [[1, 2, 0, 1], [2, 4, 1, 4], [3, 6, 1, 5]]
for name, basis in four(A).items():
    print(f"{name:>15}: dimension {len(basis)}  ", "  ".join(show(v) for v in basis))

B = np.array(A)
print("ranks of A, its transpose, A'A and AA':", [int(np.linalg.matrix_rank(X)) for X in (B, B.T, B.T @ B, B @ B.T)])

T = [[1, 0, 1], [0, 1, 1]]                                  # split one input of this matrix
x, n = [F(4), F(1), F(-1)], four(T)["null space"][0]
t = sum(a * b for a, b in zip(x, n)) / sum(b * b for b in n)
print(show(x), "=", show([a - t * b for a, b in zip(x, n)]), "+", show([t * b for b in n]))`;

const outFour = `      row space: dimension 2   (1, 2, 0, 1)  (0, 0, 1, 2)
     null space: dimension 2   (-2, 1, 0, 0)  (-1, 0, -2, 1)
   column space: dimension 2   (1, 2, 3)  (0, 1, 1)
left null space: dimension 1   (-1, -1, 1)
ranks of A, its transpose, A'A and AA': [2, 2, 2, 2]
(4, 1, -1) = (2, -1, 1) + (2, 2, -2)`;
