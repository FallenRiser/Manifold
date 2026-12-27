import Link from "next/link";
import { M, MathBlock } from "@/components/Math";
import { LessonHeader, Callout, Proof, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { PredictPrompt } from "@/components/PredictPrompt";
import { Worked } from "@/components/Worked";
import { Practice } from "@/components/Practice";
import { DetAreaLab } from "@/components/labs/DetAreaLab";
import { LINALG_SETUP } from "@/lib/runtimeSetup";
import { DETERMINANT_PROBLEMS } from "@/content/math/determinants";

export const metadata = {
  title: "Determinants — Manifold",
  description:
    "The factor by which a matrix changes area or volume, with a sign for turning over. What every row and column move does to it, expansion along the emptiest line, the rules for products and multiples, triangles and boxes, the adjugate, and the patterns worth knowing. A lab, four worked examples and a graded problem set.",
};

const LIME = "var(--c-fundamentals)";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const r = String.raw;

export default function DeterminantsPage() {
  return (
    <article>
      <LessonHeader
        chips={["Linear algebra", "Core idea"]}
        title={<>Determinants</>}
        intro={<>You stretch and slant a logo until it fits the poster. How much more ink does it need? One number answers that for every logo, and you can read it off the matrix.</>}
      />

      <div className="lesson">
        <h2>The area between two columns</h2>
        <p>
          A 2 by 2 matrix <Link href="/learn/math-foundations/matrices" style={link}>sends the two axes to its columns</Link>. So the unit square lands on the parallelogram between them. The{" "}
          <strong>determinant</strong> is the area of that parallelogram, with a sign. You write it as <M>{r`\det A`}</M>, or with straight bars around the entries:
        </p>
        <MathBlock>{r`\det\begin{pmatrix}a&b\\c&d\end{pmatrix} = \begin{vmatrix}a&b\\c&d\end{vmatrix} = ad - bc.`}</MathBlock>
        <p>
          Any other shape can be filled with tiny squares, and they all change in the same way. So <em>every</em> area is multiplied by the same factor.
        </p>
        <p>
          The sign is <strong>plus</strong> if you turn left to get from the first column to the second (the short way round), and <strong>minus</strong> if you turn right. Minus means that the matrix has
          turned the plane over, like a sheet of paper. If both columns lie on one line, the area is 0.
        </p>
        <p>
          In space, the three columns are the edges of a slanted box, and the determinant is its volume, again with a sign. For larger square matrices the idea stays the same, only nobody can draw it. A matrix that isn&rsquo;t square has no determinant.
        </p>

        <PredictPrompt
          accent={LIME}
          prompt={<>You add the first column of a matrix to the second one. What happens to the area of the parallelogram?</>}
          options={["It doubles", "It stays exactly the same", "It grows, but how much depends on the columns", "It can grow or shrink"]}
          nudge="Locked in. The lab has a button that does exactly this."
        />

        <LabFrame
          accent={LIME}
          tryThis={<>Press each of the three buttons and compare the number before and after. The dashed outline is the old shape. Then drag an arrow until the area is 0. How many places can you find for it?</>}
          insight={<>Swapping gives the same parallelogram with the other sign. Doubling an edge doubles the area. And adding one column to the other only slides the shape along that edge: same base, same
            height, same area. The area is 0 as soon as one column lies anywhere on the line of the other.</>}
        >
          <DetAreaLab />
        </LabFrame>

        <h2>Three moves are all you need</h2>
        <div style={{ overflowX: "auto", overflowY: "hidden", margin: "1.2rem 0" }}>
          <table style={{ borderCollapse: "collapse", fontSize: 15, minWidth: 480 }}>
            <thead><tr style={{ borderBottom: "2px solid var(--border-strong)" }}><th style={cell}>move</th><th style={cell}>the determinant</th><th style={cell}>because</th></tr></thead>
            <tbody>
              <tr style={line}><td style={cell}>swap two columns</td><td style={cell}>changes its sign</td><td style={cell}>same box, other order</td></tr>
              <tr style={line}><td style={cell}>multiply <em>one</em> column by <M>k</M></td><td style={cell}>is multiplied by <M>k</M></td><td style={cell}>one edge is <M>k</M> times as long</td></tr>
              <tr><td style={cell}>add a multiple of one column to another: a <em>slide</em></td><td style={cell}>doesn&rsquo;t change</td><td style={cell}>base and height stay the same</td></tr>
            </tbody>
          </table>
        </div>
        <p>
          All of that holds for <strong>rows</strong> too, since <M>{r`\det A^\top = \det A`}</M> (the argument is further down). You may even mix the two kinds.
        </p>
        <p>
          That&rsquo;s already a complete method. Use slides, and a swap if you need one, until the matrix is <strong>triangular</strong>. Then multiply the diagonal. More slides would clear the
          remaining entries, and what&rsquo;s left is an upright box with these edges. (If one of the diagonal entries is 0, the box is flat, and the product is right as well.)
        </p>
        <MathBlock>{r`\begin{vmatrix}1&2&3\\2&5&8\\3&4&9\end{vmatrix} = \begin{vmatrix}1&2&3\\0&1&2\\0&-2&0\end{vmatrix} \qquad = \begin{vmatrix}1&2&3\\0&1&2\\0&0&4\end{vmatrix} = 1 \cdot 1 \cdot 4 = 4.`}</MathBlock>

        <h2>Zero means flat</h2>
        <p>For a square matrix, these five sentences say the same thing:</p>
        <ul>
          <li><M>{r`\det A = 0`}</M></li>
          <li>the columns are dependent: one lies in the span of the others, so the box has no height</li>
          <li>the rows are dependent</li>
          <li><M>A</M> has no inverse: what&rsquo;s been squashed can&rsquo;t be blown up again</li>
          <li><M>{r`A\mathbf x = \mathbf 0`}</M> has a solution besides <M>{r`\mathbf 0`}</M></li>
        </ul>
        <p>So if a letter stands in the matrix, compute the determinant and see where it&rsquo;s 0. Two equal columns, or one that&rsquo;s a multiple of another, give 0 at a glance.</p>

        <h2>One column at a time, and what follows from it</h2>
        <p>Keep all the columns but one. Then the base of the box is fixed, and only its height changes. Heights add up:</p>
        <MathBlock>{r`\det(\mathbf a, \mathbf b, \mathbf c + \mathbf d) = \det(\mathbf a, \mathbf b, \mathbf c) + \det(\mathbf a, \mathbf b, \mathbf d).`}</MathBlock>
        <p>
          That works for one column or one row at a time. For two whole matrices it doesn&rsquo;t: with 2 by 2 matrices, <M>{r`\det(I + I) = 4`}</M>, but <M>{r`\det I + \det I = 2`}</M>.
        </p>
        <p>
          Now split a row into pieces with one entry each, <M>{r`(a, b, c) = (a, 0, 0) + (0, b, 0) + (0, 0, c)`}</M>, and you get the <strong>expansion</strong>. Choose any row or column. Take each
          entry, times the determinant of what&rsquo;s left when you cross out its row and its column, times the sign at its place:
        </p>
        <MathBlock>{r`\begin{pmatrix}+&-&+\\-&+&-\\+&-&+\end{pmatrix} \qquad \begin{vmatrix}3&1&2\\5&0&4\\2&0&1\end{vmatrix} = -1 \cdot \begin{vmatrix}5&4\\2&1\end{vmatrix} = -(5 - 8) = 3.`}</MathBlock>
        <p>
          In the piece <M>{r`(0, b, 0)`}</M>, the entry <M>b</M> is the height, and the small determinant is the base. The signs count the swaps that bring the entry into the upper left corner. So the place in
          row <M>i</M> and column <M>j</M> has a plus when <M>{r`i + j`}</M> is even. The small determinant together with its sign is called the <strong>cofactor</strong> <M>{r`C_{ij}`}</M>.
        </p>
        <p>
          The second column above has only one entry that isn&rsquo;t 0, so only one small determinant is left. <strong>Always expand along the emptiest line.</strong> And if there isn&rsquo;t an empty
          one, make one with slides first.
        </p>

        <h2>Rules for whole matrices</h2>
        <MathBlock>{r`\det(AB) = \det A \cdot \det B, \qquad \det A^\top = \det A, \qquad \det A^{-1} = \frac1{\det A}, \qquad \det A^k = (\det A)^k, \qquad \det(kA) = k^n\det A.`}</MathBlock>
        <p>
          Two matrices one after the other multiply every area by one factor and then by the other. The rules for the inverse and for powers follow from that. In the last one, <M>A</M> is{" "}
          <M>{r`n \times n`}</M>, and a <M>k</M> comes out of each of its <M>n</M> rows.
        </p>
        <p>
          A sum has no rule. So <strong>turn it into a product first</strong>: <M>{r`AB + A = A(B + I)`}</M>, and <M>{r`A^2 - A = A(A - I)`}</M>. Take a factor out on the side where it stands in every
          term.
        </p>

        <Callout color={LIME} title={<>Doubling a row, or doubling the matrix</>}>
          <p>
            Straight bars and round brackets behave differently. A 2 in front of a <em>matrix</em> doubles all its entries. A 2 in front of a <em>determinant</em> belongs to a single row or column. So for a
            3 by 3 matrix <M>{r`\det(2A) = 8\det A`}</M>.
          </p>
          <p style={{ marginBottom: 0 }}>
            The same goes for a minus: <M>{r`\det(-A)`}</M> is <M>{r`\det A`}</M> for even sizes and <M>{r`-\det A`}</M> for odd ones. That has a nice consequence. If <M>{r`A^\top = -A`}</M> and the size
            is odd, then <M>{r`\det A = \det A^\top = \det(-A) = -\det A`}</M>, and that leaves only 0.
          </p>
        </Callout>

        <h2>Areas and volumes</h2>
        <ul>
          <li><strong>Parallelogram</strong> with the sides <M>{r`\mathbf u`}</M> and <M>{r`\mathbf v`}</M>: <M>{r`|\det(\mathbf u, \mathbf v)|`}</M>. A slanted <strong>box</strong> in space: the same with three edges.</li>
          <li>
            <strong>Triangle:</strong> half a parallelogram. Take the two sides that start at one corner. Or take half of the 3 by 3 determinant with a row <M>{r`(1, x, y)`}</M> for each corner.
            Subtract its first row from the others, and the two sides appear.
          </li>
          <li><strong>A shape moved by <M>A</M>:</strong> its old area times <M>{r`|\det A|`}</M>.</li>
        </ul>
        <p>An area is never negative. So drop the sign, but only at the very end.</p>

        <h2>The inverse, one entry at a time</h2>
        <p>
          Collect all cofactors in a matrix and transpose it. That&rsquo;s the <strong>adjugate</strong> <M>{r`\operatorname{adj}A`}</M>, and
        </p>
        <MathBlock>{r`A \cdot \operatorname{adj}A = (\det A)\,I, \qquad A^{-1} = \frac{\operatorname{adj}A}{\det A}, \qquad (A^{-1})_{ij} = \frac{C_{ji}}{\det A}.`}</MathBlock>
        <p>
          Why? On the diagonal of the product, a row of <M>A</M> meets its own cofactors: that&rsquo;s the expansion. Off the diagonal it meets the cofactors of <em>another</em> row. That&rsquo;s the
          expansion of a matrix with two equal rows, so it&rsquo;s 0.
        </p>
        <p>
          Watch the order of <M>i</M> and <M>j</M>. For row 1, column 3 of the inverse you cross out row <em>3</em> and column <em>1</em> of <M>A</M>. For a 2 by 2 matrix this is the formula you know: swap
          the diagonal, flip the other two signs, divide.
        </p>
        <p>
          The adjugate consists of products and sums of entries. So if <M>A</M> has only whole numbers and its determinant is 1 or −1, the inverse has only whole numbers too.
        </p>
        <p>
          The determinant of the adjugate follows from the first formula. On the right, <M>{r`(\det A)\,I`}</M> has the determinant <M>{r`(\det A)^n`}</M>. On the left, <M>A</M> brings one of these{" "}
          <M>n</M> factors. The other <M>{r`n - 1`}</M> belong to the adjugate:
        </p>
        <MathBlock>{r`\det(\operatorname{adj}A) = (\det A)^{n-1}.`}</MathBlock>
        <p>From size 2 by 2 on, that&rsquo;s also right when <M>{r`\det A = 0`}</M>. Then the adjugate has the determinant 0 too.</p>

        <h2>Patterns worth recognising</h2>
        <div style={{ overflowX: "auto", overflowY: "hidden", margin: "1.2rem 0" }}>
          <table style={{ borderCollapse: "collapse", fontSize: 15, minWidth: 560 }}>
            <thead><tr style={{ borderBottom: "2px solid var(--border-strong)" }}><th style={cell}>pattern</th><th style={cell}>determinant</th><th style={cell}>because</th></tr></thead>
            <tbody>
              <tr style={line}><td style={cell}>square blocks <M>{r`\begin{pmatrix}A&B\\0&D\end{pmatrix}`}</M></td><td style={cell}><M>{r`\det A \cdot \det D`}</M></td><td style={cell}>each block becomes triangular by itself</td></tr>
              <tr style={line}><td style={cell}><M>x</M> on the diagonal, <M>y</M> everywhere else</td><td style={cell}><M>{r`(x - y)^{n-1}(x + (n - 1)y)`}</M></td><td style={cell}>worked example 4</td></tr>
              <tr style={line}><td style={cell}>rows <M>{r`(1, x, x^2)`}</M>, <M>{r`(1, y, y^2)`}</M>, <M>{r`(1, z, z^2)`}</M></td><td style={cell}><M>{r`(y - x)(z - x)(z - y)`}</M></td><td style={cell}>subtract the first row, and a difference comes out of each of the others</td></tr>
              <tr style={line}><td style={cell}>skew-symmetric, odd size</td><td style={cell}>0</td><td style={cell}>the note above</td></tr>
              <tr><td style={cell}><M>a</M> on the diagonal, <M>b</M> directly above, <M>c</M> directly below, else 0</td><td style={cell}><M>{r`D_n = aD_{n-1} - bc\,D_{n-2}`}</M></td><td style={cell}>expand along the first row, then along the first column</td></tr>
            </tbody>
          </table>
        </div>
        <p>
          The third one is named after Vandermonde. The last one starts with <M>{r`D_1 = a`}</M> and <M>{r`D_2 = a^2 - bc`}</M>. And the first one needs its block of zeros: for four full blocks there&rsquo;s
          no such rule.
        </p>

        <p>
          Two ways to the same number. The first makes zeros and multiplies the diagonal. The second expands along the first row, again and again. Both count their multiplications.
        </p>
        <CodeBlock setup={LINALG_SETUP} fromScratch={codeDet} />
        <CodeOutput>{outDet}</CodeOutput>
        <p>
          Both ways give the same number. But each step of the expansion opens <M>n</M> smaller determinants, and the work explodes. Zeros first isn&rsquo;t only a trick for lazy people.
        </p>

        <h2>Four worked examples</h2>

        <Worked
          n={1}
          verify="22, 176"
          title="Zeros first"
          technique="slide to triangular, multiply the diagonal"
          given={<>Find <M>{r`\det A`}</M> and <M>{r`\det(2A)`}</M> for <M>{r`A = \begin{pmatrix}2&3&1\\4&7&5\\6&5&2\end{pmatrix}`}</M>.</>}
          read={<>No line has a 0. So you make some.</>}
          plan={<>The multipliers for the first column are 2 and 3, so there are no fractions. Slides don&rsquo;t change the determinant.</>}
          parts={[
            {
              title: <>The determinant of A</>,
              steps: [
                { do: <>Make zeros below the 2. Subtracting a multiple of one row from another doesn’t change the determinant.</>, math: r`\begin{aligned}R_2 - 2R_1 &= (4, 7, 5) - (4, 6, 2) = (0, 1, 3)\\ R_3 - 3R_1 &= (6, 5, 2) - (6, 9, 3) = (0, -4, -1)\end{aligned}` },
                { do: <>Make a zero below the 1. Row 3 has −4 there, so add row 2 four times.</>, math: r`(0, -4, -1) + 4\,(0, 1, 3) = (0, 0, 11)` },
                { do: <>Now the matrix is triangular. Multiply its diagonal.</>, math: r`\det A = \begin{vmatrix}2&3&1\\0&1&3\\0&0&11\end{vmatrix} = 2 \cdot 1 \cdot 11 = 22` },
              ],
              so: <>22</>,
            },
            {
              title: <>The determinant of 2A</>,
              steps: [
                { do: <>The 2 multiplies every entry, so it multiplies each of the three rows. From every row a factor 2 comes out.</>, math: r`\det(2A) = 2 \cdot 2 \cdot 2 \cdot \det A = 8 \cdot 22 = 176` },
              ],
              so: <>176</>,
            },
          ]}
          answer={<>22 and 176.</>}
          check={<>Expand along the first row: <M>{r`2(14 - 25) - 3(8 - 30) + 1(20 - 42) = -22 + 66 - 22 = 22`}</M>.</>}
          trap={<>Replacing a row by <em>twice itself</em> minus another one, to avoid a fraction. That&rsquo;s no slide. It doubles the determinant on the way.</>}
        />

        <Worked
          n={2}
          verify="-97"
          title="Large numbers, small differences"
          technique="subtract neighbours before anything else"
          given={<>Find <M>{r`\begin{vmatrix}101&102&103\\102&103&105\\104&106&107\end{vmatrix}`}</M> without large products.</>}
          read={<>You could expand, and work with six products above a million. But the columns hardly differ.</>}
          plan={<>Subtract neighbouring columns. That leaves tiny numbers, and then a zero or two is easy to make.</>}
          steps={[
            { do: <>The columns hardly differ, so subtract neighbours. First column 3 minus column 2.</>, math: r`(103, 105, 107) - (102, 103, 106) = (1, 2, 1)` },
            { do: <>Then column 2 minus column 1.</>, math: r`(102, 103, 106) - (101, 102, 104) = (1, 1, 2)` },
            { do: <>The determinant hasn’t changed, and now it reads</>, math: r`\begin{vmatrix}101&1&1\\102&1&2\\104&2&1\end{vmatrix}` },
            { do: <>Make zeros in the second column. Row 2 minus row 1, and row 3 minus twice row 1.</>, math: r`\begin{aligned}(102, 1, 2) - (101, 1, 1) &= (1, 0, 1)\\ (104, 2, 1) - 2\,(101, 1, 1) &= (-98, 0, -1)\end{aligned}` },
            { do: <>Now the second column has a single entry, the 1 at the top. Expand along it. The place in row 1, column 2 has a minus.</>, math: r`\begin{vmatrix}101&1&1\\1&0&1\\-98&0&-1\end{vmatrix} = -1 \cdot \begin{vmatrix}1&1\\-98&-1\end{vmatrix}` },
            { do: <>Work out the small one.</>, math: r`1 \cdot (-1) - 1 \cdot (-98) = -1 + 98 = 97` },
            { do: <>With the minus in front, that’s −97.</> },
          ]}
          answer={<>−97.</>}
          check={<>The last digit of a determinant depends only on the last digits of its entries. With <M>{r`\begin{vmatrix}1&2&3\\2&3&5\\4&6&7\end{vmatrix} = 3`}</M> the result must be 3 plus a multiple of
            10, and <M>{r`-97 = 3 - 100`}</M>.</>}
          trap={<>Subtracting in a circle: <M>{r`C_1 - C_2`}</M>, <M>{r`C_2 - C_3`}</M> and <M>{r`C_3 - C_1`}</M>, all from the old columns. The three new ones add up to 0, so you&rsquo;d get 0 for every
            matrix.</>}
        />

        <Worked
          n={3}
          verify="16/3, 4, 10"
          title="Determinants without a matrix"
          technique="one rule for each piece, and count the size"
          given={<><M>A</M> and <M>B</M> are 3 by 3 with <M>{r`\det A = 2`}</M> and <M>{r`\det B = -3`}</M>. Find <M>{r`\det(-2A^\top B^{-1})`}</M>, then <M>{r`\det(\operatorname{adj}A)`}</M>, and then the
            determinant of the matrix with the rows <M>{r`\mathbf r_1 + \mathbf r_2`}</M>, <M>{r`\mathbf r_2`}</M>, <M>{r`5\mathbf r_3`}</M>, where <M>{r`\mathbf r_1, \mathbf r_2, \mathbf r_3`}</M> are the
            rows of <M>A</M>.</>}
          read={<>You don&rsquo;t know a single entry, and you don&rsquo;t need one.</>}
          plan={<>Take each expression apart: numbers in front, products, transposes, inverses. Rows are changed by moves.</>}
          parts={[
            {
              title: <>The first one</>,
              steps: [
                { do: <>Take it apart. The −2 comes out of each of the 3 rows.</>, math: r`(-2)^3 = -8` },
                { do: <>The transpose has the same determinant as <M>{r`A`}</M>, and the inverse has one over that of <M>{r`B`}</M>.</>, math: r`\det A^\top = 2, \qquad \det B^{-1} = \frac{1}{-3} = -\tfrac13` },
                { do: <>The determinant of a product is the product of the determinants.</>, math: r`-8 \cdot 2 \cdot \left(-\tfrac13\right) = \tfrac{16}{3}` },
              ],
              so: <><M>{r`\tfrac{16}{3}`}</M></>,
            },
            {
              title: <>The adjugate</>,
              steps: [
                { do: <>You know that <M>{r`A \cdot \operatorname{adj}A = (\det A)\,I = 2I`}</M>. Take determinants on both sides.</>, math: r`\det A \cdot \det(\operatorname{adj}A) = 2^3` },
                { do: <>Put in <M>{r`\det A = 2`}</M>, and divide.</>, math: r`\det(\operatorname{adj}A) = \frac82 = 4` },
              ],
              so: <>4</>,
            },
            {
              title: <>The matrix with the changed rows</>,
              steps: [
                { do: <>Go row by row. <M>{r`\mathbf r_1 + \mathbf r_2`}</M> in place of <M>{r`\mathbf r_1`}</M>: a row was added to another one, and that changes nothing.</> },
                { do: <><M>{r`\mathbf r_2`}</M> is as before. <M>{r`5\mathbf r_3`}</M> in place of <M>{r`\mathbf r_3`}</M>: one row was multiplied by 5, so the determinant is too.</>, math: r`5 \cdot 2 = 10` },
              ],
              so: <>10</>,
            },
          ]}
          answer={<><M>{r`\tfrac{16}3`}</M>, 4 and 10.</>}
          check={<>Try the simplest matrices with these determinants: <M>A</M> with the diagonal <M>{r`2, 1, 1`}</M> and <M>B</M> with <M>{r`-3, 1, 1`}</M>. Then <M>{r`-2A^\top B^{-1}`}</M> has the diagonal{" "}
            <M>{r`\tfrac43, -2, -2`}</M>, with the product <M>{r`\tfrac{16}3`}</M>.</>}
          trap={<>Taking out the −2 only once. That would give <M>{r`\tfrac43`}</M>.</>}
        />

        <Worked
          n={4}
          verify="297, -6, 2"
          title="One number on the diagonal, another everywhere else"
          technique="add everything into one row, and take out the common factor"
          given={<>A 4 by 4 matrix has 5 on the diagonal and 2 everywhere else. What&rsquo;s its determinant? And with which two numbers on the diagonal, instead of 5, would it have no inverse? (Smaller one
            first.)</>}
          read={<>Every row contains the same numbers, in another order. So all rows have the same sum, and all columns too.</>}
          plan={<>Clearing the first column would bring fractions. If you first add all rows to the first one, it becomes constant.</>}
          parts={[
            {
              title: <>With 5 on the diagonal</>,
              steps: [
                { do: <>Every column holds one 5 and three 2s. So add the other three rows to the first one.</>, math: r`5 + 2 + 2 + 2 = 11 \;\Rightarrow\; (11, 11, 11, 11)` },
                { do: <>Take the 11 out of this row.</>, math: r`11 \cdot \begin{vmatrix}1&1&1&1\\2&5&2&2\\2&2&5&2\\2&2&2&5\end{vmatrix}` },
                { do: <>Subtract the first row twice from each of the others.</>, math: r`(2, 5, 2, 2) - 2\,(1, 1, 1, 1) = (0, 3, 0, 0)` },
                { do: <>The same happens in the last two rows. Now it’s triangular.</>, math: r`11 \cdot \begin{vmatrix}1&1&1&1\\0&3&0&0\\0&0&3&0\\0&0&0&3\end{vmatrix} = 11 \cdot 3^3 = 11 \cdot 27 = 297` },
              ],
              so: <>297</>,
            },
            {
              title: <>With which x on the diagonal is there no inverse?</>,
              steps: [
                { do: <>Do the same steps with <M>{r`x`}</M> in place of 5. The sum of a column is now <M>{r`x + 6`}</M>, and in the last step <M>{r`x - 2`}</M> is left on the diagonal.</>, math: r`\det = (x + 6)(x - 2)^3` },
                { do: <>There’s no inverse where that’s 0.</>, math: r`x + 6 = 0 \;\Rightarrow\; x = -6, \qquad x - 2 = 0 \;\Rightarrow\; x = 2` },
              ],
              so: <>−6 and 2</>,
            },
          ]}
          answer={<>297. No inverse for −6 and 2.</>}
          check={<>With 2 on the diagonal, all rows are equal. With −6, each row adds up to <M>{r`-6 + 6 = 0`}</M>, so the four columns add up to the zero column.</>}
          trap={<>Stopping at 2, because equal rows are easy to see. The other factor is just as good at being 0.</>}
        />

        <Proof title="why three moves give the product rule and the transpose" color={LIME}>
          <p>
            Start from <M>{r`\det I = 1`}</M> and the three column moves. Each move is a multiplication from the right: do the move to <M>I</M>, call the result <M>E</M>, and <M>{r`AE`}</M> is <M>A</M> after
            the same move. Its determinant is −1 for a swap, <M>k</M> for multiplying a column by <M>k</M>, and 1 for a slide. So the table says
          </p>
          <MathBlock>{r`\det(AE) = \det A \cdot \det E.`}</MathBlock>
          <p>
            <strong>Products.</strong> If <M>B</M> has an inverse, elimination with columns turns it into <M>I</M>. Go backwards, and moves turn <M>I</M> into <M>B</M>. So{" "}
            <M>{r`B = E_1E_2 \cdots E_k`}</M>, and every move adds its factor:
          </p>
          <MathBlock>{r`\det(AB) = \det A \cdot \det E_1 \cdots \det E_k = \det A \cdot \det B.`}</MathBlock>
          <p>
            If <M>B</M> has no inverse, there&rsquo;s an <M>{r`\mathbf x \ne \mathbf 0`}</M> with <M>{r`B\mathbf x = \mathbf 0`}</M>. Then <M>{r`AB\mathbf x = \mathbf 0`}</M> too, so <M>{r`AB`}</M> has no
            inverse either. Both sides are 0.
          </p>
          <p>
            <strong>Transpose.</strong> The matrix of a swap and that of a multiplication are symmetric. The transpose of a slide is a slide the other way, with determinant 1. So{" "}
            <M>{r`\det E^\top = \det E`}</M> for every move. Write a matrix with an inverse as <M>{r`A = E_1 \cdots E_k`}</M>. Then
          </p>
          <MathBlock>{r`\det A^\top = \det(E_k^\top \cdots E_1^\top) = \det E_k \cdots \det E_1 = \det A.`}</MathBlock>
          <p>
            If <M>A</M> has no inverse, <M>{r`A^\top`}</M> has none, and both are 0. That&rsquo;s why everything you know about columns also holds for rows: the rows of <M>A</M> are the columns of{" "}
            <M>{r`A^\top`}</M>.
          </p>
        </Proof>

        <h2>What the third band is testing</h2>
        <p>Looking before calculating. A sum that hides a product, rows with equal differences, a factor in every row: each of them does most of the work before you multiply anything.</p>
        <Practice accent={LIME} problems={DETERMINANT_PROBLEMS} />

        <PrevNext
          prev={{ href: "/learn/math-foundations/lu-decomposition", label: "LU decomposition" }}
          next={{ href: "/learn/math-foundations/four-subspaces", label: "Rank, nullity and the four subspaces" }}
        />
        <p style={{ fontSize: 14.5, color: "var(--muted)" }}>
          Where this leads: if a matrix stretches a cloud of data points to twice the area, the cloud gets half as dense. That&rsquo;s why the determinant of the covariance matrix stands in the formula of a
          Gaussian with several variables. <Link href="/learn/pca/whitening" style={link}>Whitening</Link> undoes the stretching, and brings that determinant back to 1.
        </p>
      </div>
    </article>
  );
}

const cell: React.CSSProperties = { textAlign: "left", padding: "7px 18px 7px 0" };
const line: React.CSSProperties = { borderBottom: "1px solid var(--border)" };

const codeDet = `def by_zeros(rows):
    "make the matrix triangular, then multiply the diagonal"
    A = [[F(value) for value in row] for row in rows]          # exact fractions
    n = len(A)
    determinant = F(1)
    work = 0
    for p in range(n):
        # if the pivot is 0, swap a better row up. That turns the sign round.
        row = p
        while row < n and A[row][p] == 0:
            row = row + 1
        if row == n:
            return F(0), work
        if row != p:
            A[p], A[row] = A[row], A[p]
            determinant = -determinant
        # clear the column below the pivot
        for i in range(p + 1, n):
            multiplier = A[i][p] / A[p][p]
            work = work + 1
            for j in range(p, n):
                A[i][j] = A[i][j] - multiplier * A[p][j]
                work = work + (j > p)
        determinant = determinant * A[p][p]
        work = work + (p > 0)
    return determinant, work

def by_expanding(A):
    "along the first row, down to 1 by 1"
    if len(A) == 1:
        return A[0][0], 0
    total = 0
    work = 0
    sign = 1
    for j in range(len(A)):
        smaller = [row[:j] + row[j + 1:] for row in A[1:]]     # without row 1, column j
        value, steps = by_expanding(smaller)
        total = total + sign * A[0][j] * value
        work = work + steps + 1
        sign = -sign
    return total, work

print("the first example below:", by_zeros([[2, 3, 1], [4, 7, 5], [6, 5, 2]])[0])

# larger matrices, filled by a simple rule
for n in [3, 5, 8]:
    A = [[(i * i + 3 * j + i * j * j) % 11 + 1 for j in range(n)] for i in range(n)]
    d1, work1 = by_zeros(A)
    d2, work2 = by_expanding(A)
    print(n, "by", n, "  with zeros:", d1, "in", work1, "steps",
          "  by expanding:", d2, "in", work2, "steps")`;

const outDet = `the first example below: 22
3 by 3   with zeros: -76 in 10 steps   by expanding: -76 in 9 steps
5 by 5   with zeros: -1936 in 44 steps   by expanding: -1936 in 205 steps
8 by 8   with zeros: 18359814 in 175 steps   by expanding: 18359814 in 69280 steps`;
