import Link from "next/link";
import { M, MathBlock } from "@/components/Math";
import { LessonHeader, Callout, Proof, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { PredictPrompt } from "@/components/PredictPrompt";
import { Worked } from "@/components/Worked";
import { Practice } from "@/components/Practice";
import { Quiz } from "@/components/Quiz";
import { CircleToEllipseLab } from "@/components/labs/CircleToEllipseLab";
import { LINALG_SETUP } from "@/lib/runtimeSetup";
import { SINGULAR_PROBLEMS } from "@/content/math/singular";

export const metadata = {
  title: "The singular value decomposition — Manifold",
  description:
    "Every matrix sends some set of perpendicular vectors to perpendicular vectors. How much it stretches them are its singular values. Find U, Σ and V by hand, tell singular values from eigenvalues, cut a matrix into layers, and use the best low-rank approximation, the condition number and the pseudo-inverse. A lab, four worked examples and a graded problem set.",
};

const LIME = "var(--c-fundamentals)";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const cell: React.CSSProperties = { textAlign: "left", padding: "7px 16px 7px 0", borderBottom: "1px solid var(--border)", verticalAlign: "top" };
const head: React.CSSProperties = { ...cell, borderBottom: "1.5px solid var(--border-strong)" };
const r = String.raw;

export default function SvdPage() {
  return (
    <article>
      <LessonHeader
        chips={["Linear algebra", "Core idea"]}
        title={<>The singular value decomposition</>}
        intro={<>A photo is a matrix with 1,000 rows and 800 columns. It has no eigenvectors, because it isn&rsquo;t square. Yet you can cut it into layers, keep the 20 best, and still see who&rsquo;s in it.</>}
      />

      <div className="lesson">
        <h2>Perpendicular in, perpendicular out</h2>
        <p>
          An <Link href="/learn/math-foundations/eigenvectors" style={link}>eigenvector</Link> comes out along its own line. Only square matrices can do that, and not all of them. So ask for less. Take two vectors at
          right angles, and only ask that their images are at right angles too:
        </p>
        <MathBlock>{r`A\mathbf v_1 = \sigma_1\mathbf u_1, \qquad A\mathbf v_2 = \sigma_2\mathbf u_2.`}</MathBlock>
        <p>
          Here <M>{r`\mathbf v_1`}</M> and <M>{r`\mathbf v_2`}</M> are perpendicular with length 1, and so are <M>{r`\mathbf u_1`}</M> and <M>{r`\mathbf u_2`}</M>. The stretch factors{" "}
          <M>{r`\sigma_1 \ge \sigma_2 \ge 0`}</M> are the <strong>singular values</strong>. (<M>{r`\sigma`}</M> is the Greek letter sigma.) And here&rsquo;s the surprise: <strong>every matrix has such vectors.</strong>
        </p>

        <PredictPrompt
          accent={LIME}
          prompt={<>A vector <strong>v</strong> of length 1 turns round the circle, and <M>{r`A\mathbf v`}</M> runs round an ellipse. Take the <strong>v</strong> with the longest image and the <strong>v</strong> with the shortest one. How do these two lie?</>}
          options={["At right angles, for every matrix", "At right angles only if the matrix is symmetric", "On the same line", "It can be any angle"]}
          nudge="Locked in. Turn the two arrows in the lab, and watch the lengths."
        />

        <LabFrame
          accent={LIME}
          tryThis={<>Turn the two arrows slowly from 0° to 90°, and watch the angle between their images. Where does it become a right angle? Look at the two lengths there. Then try the other three
            matrices.</>}
          insight={<>There&rsquo;s always a place where the images are perpendicular, and exactly there one of them is as long as possible and the other as short as possible. They&rsquo;re the two half-axes of the
            ellipse. Matrix 3 has rank 1: its ellipse is flat, and one arrow shrinks to nothing. Matrix 4 only turns and enlarges, so every position works.</>}
        >
          <CircleToEllipseLab />
        </LabFrame>

        <h2>Why there&rsquo;s always such a pair</h2>
        <p>Whether two images are perpendicular is a question about their dot product. Move one <M>A</M> to the other side:</p>
        <MathBlock>{r`A\mathbf v \cdot A\mathbf w = \mathbf v \cdot (A^\top A)\mathbf w.`}</MathBlock>
        <p>
          <M>{r`A^\top A`}</M> is square and symmetric, whatever shape <M>A</M> has. So it has{" "}
          <Link href="/learn/math-foundations/diagonalisation" style={link}>perpendicular eigenvectors</Link>. Take them as your <M>{r`\mathbf v`}</M>&rsquo;s. If <M>{r`A^\top A\mathbf w = \lambda\mathbf w`}</M>, the right side
          is <M>{r`\lambda\,\mathbf v \cdot \mathbf w = 0`}</M>, so the images are perpendicular. And with the same vector on both sides,
        </p>
        <MathBlock>{r`|A\mathbf v|^2 = \mathbf v \cdot (A^\top A)\mathbf v = \lambda\,|\mathbf v|^2 = \lambda.`}</MathBlock>
        <p>
          So <M>{r`\lambda`}</M> can&rsquo;t be negative, and the stretch is its root: <strong><M>{r`\sigma = \sqrt\lambda`}</M></strong>.
        </p>

        <h2>The recipe</h2>
        <ol>
          <li>Compute <M>{r`A^\top A`}</M> and its eigenvalues. Order them, largest first. Their roots are the singular values.</li>
          <li>Find the eigenvectors with length 1. They&rsquo;re the columns of <M>V</M>.</li>
          <li>For each <M>{r`\sigma_i > 0`}</M>, compute <M>{r`\mathbf u_i = A\mathbf v_i / \sigma_i`}</M>. They&rsquo;re the first columns of <M>U</M>.</li>
          <li>If <M>U</M> needs more columns, add vectors of length 1 that are perpendicular to all the others.</li>
        </ol>
        <p>
          All equations <M>{r`A\mathbf v_i = \sigma_i\mathbf u_i`}</M> together say <M>{r`AV = U\Sigma`}</M>, with the singular values on the diagonal of <M>{r`\Sigma`}</M>. And <M>{r`V^{-1} = V^\top`}</M>, so
        </p>
        <MathBlock>{r`A = U\,\Sigma\,V^\top.`}</MathBlock>
        <p>
          Read it from the right: turn the input (or flip it), stretch along the axes, turn the output. That&rsquo;s all any matrix can do. For <M>m</M> rows and <M>n</M> columns, <M>U</M> is{" "}
          <M>{r`m \times m`}</M>, <M>{r`\Sigma`}</M> is <M>{r`m \times n`}</M> like <M>A</M>, and <M>V</M> is <M>{r`n \times n`}</M>.
        </p>
        <ul>
          <li>
            <strong>Wide matrix?</strong> Use <M>{r`AA^\top`}</M>, which is smaller. It has the same positive eigenvalues, and its eigenvectors are the <M>{r`\mathbf u`}</M>&rsquo;s. Then{" "}
            <M>{r`\mathbf v_i = A^\top\mathbf u_i/\sigma_i`}</M>.
          </li>
          <li>
            <strong>Don&rsquo;t compute both sides separately.</strong> An eigenvector may point either way, and if you choose <M>{r`\mathbf u`}</M> and <M>{r`\mathbf v`}</M> independently, the signs may not fit together. Get one from the
            other.
          </li>
        </ul>

        <h2>Four things you can read off without the recipe</h2>
        <ul>
          <li><strong>The rank</strong> is the number of positive singular values. The <M>{r`\mathbf v`}</M>&rsquo;s that belong to 0 are a basis of the null space, and the <M>{r`\mathbf u`}</M>&rsquo;s that belong to positive ones span the column space.</li>
          <li><strong>The largest stretch</strong> of any unit vector is <M>{r`\sigma_1`}</M>. That&rsquo;s the <em>norm</em> of <M>A</M>. If the columns are independent, the smallest stretch is the last one, <M>{r`\sigma_n`}</M>.</li>
          <li><strong>The sum of the squares of all entries</strong> is <M>{r`\sigma_1^2 + \sigma_2^2 + \dots`}</M>, because both are the trace of <M>{r`A^\top A`}</M>. Its root is the <em>Frobenius norm</em>.</li>
          <li><strong>For a square matrix, their product</strong> is <M>{r`|\det A|`}</M>, because <M>U</M> and <M>V</M> have the determinant 1 or −1.</li>
        </ul>
        <p>For a 2 by 2 matrix, the last two already give you both singular values.</p>

        <Callout color={LIME} title="Singular values are not eigenvalues">
          <p>
            <M>{r`\begin{pmatrix}0&1\\0&0\end{pmatrix}`}</M> has only the eigenvalue 0. Its singular values are 1 and 0: it does send <M>{r`(0, 1)`}</M> to a vector of length 1.
          </p>
          <p style={{ marginBottom: 0 }}>
            For a symmetric matrix they&rsquo;re the absolute values of the eigenvalues, so a −3 becomes a 3. If no eigenvalue is negative either, the two lists are the same. For all other matrices, expect
            different numbers. No eigenvalue is larger in size than <M>{r`\sigma_1`}</M>, and none of a square matrix is smaller than <M>{r`\sigma_n`}</M>.
          </p>
        </Callout>
        <p>What happens to the singular values when you change the matrix:</p>
        <div style={{ overflowX: "auto", overflowY: "hidden", margin: "1rem 0" }}>
          <table style={{ borderCollapse: "collapse", fontSize: 14.5 }}>
            <thead><tr>{["matrix", "singular values"].map((h) => <th key={h} style={head}>{h}</th>)}</tr></thead>
            <tbody>
              <tr><td style={cell}><M>{r`A^\top`}</M>, <M>{r`QA`}</M>, <M>{r`AQ`}</M> with <M>Q</M> orthogonal</td><td style={cell}>the same</td></tr>
              <tr><td style={cell}><M>{r`cA`}</M></td><td style={cell}><M>{r`|c|\,\sigma`}</M></td></tr>
              <tr><td style={cell}><M>{r`A^{-1}`}</M></td><td style={cell}><M>{r`1/\sigma`}</M>, so the order turns round</td></tr>
              <tr><td style={cell}><M>{r`A^\top A`}</M></td><td style={cell}><M>{r`\sigma^2`}</M></td></tr>
              <tr><td style={cell}><M>{r`A^2`}</M>, <M>{r`A + I`}</M>, <M>{r`A + B`}</M></td><td style={cell}>no rule. Work them out again</td></tr>
            </tbody>
          </table>
        </div>
        <p>All singular values are 1 exactly when <M>A</M> is <Link href="/learn/math-foundations/orthogonal-matrices" style={link}>orthogonal</Link> (or, for a tall matrix, has orthonormal columns).</p>

        <h2>A matrix is a pile of layers, and the first ones matter most</h2>
        <p>Multiply out <M>{r`U\Sigma V^\top`}</M> column by row, and you get a sum of matrices of rank one:</p>
        <MathBlock>{r`A = \sigma_1\mathbf u_1\mathbf v_1^\top + \sigma_2\mathbf u_2\mathbf v_2^\top + \dots + \sigma_r\mathbf u_r\mathbf v_r^\top.`}</MathBlock>
        <p>
          Keep the first <M>k</M> layers and drop the rest. The result <M>{r`A_k`}</M> has rank <M>k</M>, and <strong>no other matrix of rank <M>k</M> is closer to <M>A</M></strong>. (That&rsquo;s the
          Eckart-Young theorem.) The error is exactly what you dropped:
        </p>
        <ul>
          <li>the largest stretch of <M>{r`A - A_k`}</M> is <M>{r`\sigma_{k+1}`}</M>,</li>
          <li>and the squares of its entries add up to <M>{r`\sigma_{k+1}^2 + \dots + \sigma_r^2`}</M>.</li>
        </ul>
        <p>
          By hand you never need the roots for a layer, because <M>{r`\sigma_i\mathbf u_i\mathbf v_i^\top = A\mathbf v_i\mathbf v_i^\top`}</M>. And one layer takes only <M>{r`1 + m + n`}</M> numbers to store. For the photo, 20 layers
          are 36,020 numbers instead of 800,000.
        </p>

        <CodeBlock setup={LINALG_SETUP} fromScratch={codeSvd} />
        <CodeOutput>{outSvd}</CodeOutput>
        <p>
          The picture is a square frame with a small cross in it. Its rank is 4, so four layers give it back exactly, and there are only four positive singular values. Two layers already show the frame. The error after <M>k</M> layers is the
          sum of the squares of those you left out.
        </p>

        <h2>How far errors can grow: the condition number</h2>
        <p>
          You solve <M>{r`A\mathbf x = \mathbf b`}</M>, but <M>{r`\mathbf b`}</M> was measured, and it&rsquo;s off by 1%. How far off is <M>{r`\mathbf x`}</M>? In the worst case, <M>{r`\mathbf b`}</M> lies along{" "}
          <M>{r`\mathbf u_1`}</M> and its error along <M>{r`\mathbf u_n`}</M>. Going back divides the first by <M>{r`\sigma_1`}</M> and the second by <M>{r`\sigma_n`}</M>. So the 1% can grow by the factor
        </p>
        <MathBlock>{r`\kappa(A) = \frac{\sigma_1}{\sigma_n},`}</MathBlock>
        <p>
          the <strong>condition number</strong>. (<M>{r`\kappa`}</M> is the Greek kappa.) It&rsquo;s at least 1, and 1 is best. Don&rsquo;t judge by the determinant: <M>{r`0.1\,I`}</M> of size 10 has the
          determinant <M>{r`10^{-10}`}</M>, and its condition number is 1. And <M>{r`\kappa(A^\top A) = \kappa(A)^2`}</M>, which is why good software for least squares avoids <M>{r`A^\top A`}</M>.
        </p>

        <h2>Going back when there&rsquo;s no way back: the pseudo-inverse</h2>
        <p>
          An inverse would turn <M>{r`\mathbf u_i`}</M> back into <M>{r`\mathbf v_i/\sigma_i`}</M>. Do exactly that wherever <M>{r`\sigma_i > 0`}</M>, and send everything else to 0. That&rsquo;s the{" "}
          <strong>pseudo-inverse</strong>, and every matrix has one:
        </p>
        <MathBlock>{r`A^+ = \frac1{\sigma_1}\mathbf v_1\mathbf u_1^\top + \dots + \frac1{\sigma_r}\mathbf v_r\mathbf u_r^\top.`}</MathBlock>
        <ul>
          <li>If <M>A</M> has an inverse, <M>{r`A^+ = A^{-1}`}</M>.</li>
          <li>If the columns are independent, <M>{r`A^+ = (A^\top A)^{-1}A^\top`}</M>, the formula of <Link href="/learn/math-foundations/projections" style={link}>least squares</Link>. If the rows are, <M>{r`A^+ = A^\top(AA^\top)^{-1}`}</M>.</li>
          <li><M>{r`AA^+`}</M> projects onto the column space, and <M>{r`A^+A`}</M> onto the row space.</li>
          <li><M>{r`\mathbf x = A^+\mathbf b`}</M> always answers <M>{r`A\mathbf x = \mathbf b`}</M> as well as possible. It has the smallest error, and <strong>among all vectors with that error it&rsquo;s the shortest one</strong>, because nothing of it lies in the null space.</li>
        </ul>

        <h2>Four worked examples</h2>

        <Worked
          n={1}
          verify="40, 10, 1, 2, 2, -1"
          title="All of U, Σ and V"
          technique="eigenvectors of A transpose A, then u = Av over sigma"
          given={<>Decompose <M>{r`A = \begin{pmatrix}4&0\\3&5\end{pmatrix}`}</M>. Give <M>{r`\sigma_1^2`}</M> and <M>{r`\sigma_2^2`}</M>, and then <M>{r`\sqrt5\,\mathbf u_1`}</M> and{" "}
            <M>{r`\sqrt5\,\mathbf u_2`}</M>, both with a positive first entry.</>}
          read={<>Everything, in the order of the recipe.</>}
          plan={<>The eigenvalues 4 and 5 stand on the diagonal of <M>A</M>, and they&rsquo;re no help at all. You need those of <M>{r`A^\top A`}</M>.</>}
          steps={[
            { math: r`A^\top A = \begin{pmatrix}25&15\\15&25\end{pmatrix}, \qquad \lambda = 25 \pm 15 = 40,\ 10`, why: <>Equal numbers on the diagonal: the eigenvectors are <M>{r`(1, 1)`}</M> and <M>{r`(1, -1)`}</M>.</> },
            { math: r`\sigma_1 = 2\sqrt{10}, \qquad \sigma_2 = \sqrt{10}, \qquad V = \tfrac1{\sqrt2}\begin{pmatrix}1&1\\1&-1\end{pmatrix}`, why: <>Take the roots, and give the eigenvectors length 1.</> },
            { math: r`A(1, 1) = (4, 8), \qquad A(1, -1) = (4, -2)`, why: <>These are the directions of <M>{r`\mathbf u_1`}</M> and <M>{r`\mathbf u_2`}</M>. They&rsquo;re perpendicular, as promised: <M>{r`16 - 16 = 0`}</M>.</> },
            { math: r`\mathbf u_1 = \tfrac1{\sqrt5}(1, 2), \qquad \mathbf u_2 = \tfrac1{\sqrt5}(2, -1)`, why: <>For the direction alone, you can skip dividing by <M>{r`\sigma`}</M>. Only make the length 1.</> },
          ]}
          answer={<><M>{r`\sigma^2 = 40`}</M> and 10, <M>{r`\sqrt5\,\mathbf u_1 = (1, 2)`}</M> and <M>{r`\sqrt5\,\mathbf u_2 = (2, -1)`}</M>.</>}
          check={<>The product of the singular values is <M>{r`2 \cdot 10 = 20 = \det A`}</M>, and the squares of the entries add up to <M>{r`16 + 9 + 25 = 50 = 40 + 10`}</M>.</>}
          trap={<>Answering 5 and 4, the eigenvalues. No vector comes out longer than <M>{r`2\sqrt{10} \approx 6.3`}</M> times its length, but some do come out longer than 5 times.</>}
        />

        <Worked
          n={2}
          verify="9, 3, -1, 1"
          title="A wide matrix, from the small side"
          technique="use A A transpose, which is 2 by 2"
          given={<>For <M>{r`A = \begin{pmatrix}1&2&1\\2&1&-1\end{pmatrix}`}</M>, find <M>{r`\sigma_1^2`}</M> and <M>{r`\sigma_2^2`}</M>. The third column of <M>V</M> is a multiple of <M>{r`(1, a, b)`}</M>. Find <M>a</M>{" "}
            and <M>b</M>.</>}
          read={<><M>{r`A^\top A`}</M> would be 3 by 3, with a cubic equation. Its third eigenvalue is 0 anyway, because the rank is at most 2.</>}
          plan={<>Take <M>{r`AA^\top`}</M>. It has the same positive eigenvalues. The third column of <M>V</M> spans the null space.</>}
          steps={[
            { math: r`AA^\top = \begin{pmatrix}6&3\\3&6\end{pmatrix}, \qquad \lambda = 9,\ 3`, why: <>The entries are the dot products of the rows.</> },
            { math: r`\mathbf u_1 = \tfrac1{\sqrt2}(1, 1), \qquad A^\top(1, 1) = (3, 3, 0)`, why: <>So <M>{r`\mathbf v_1`}</M> points along <M>{r`(1, 1, 0)`}</M>: the sum of the two rows.</> },
            { math: r`\mathbf u_2 = \tfrac1{\sqrt2}(1, -1), \qquad A^\top(1, -1) = (-1, 1, 2)`, why: <>The difference of the rows gives <M>{r`\mathbf v_2`}</M>.</> },
            { math: r`1 + a = 0, \qquad -1 + a + 2b = 0`, why: <><M>{r`\mathbf v_3`}</M> is perpendicular to both.</> },
          ]}
          answer={<>9 and 3, <M>{r`a = -1`}</M> and <M>{r`b = 1`}</M>.</>}
          check={<><M>{r`A(1, -1, 1) = (1 - 2 + 1,\ 2 - 1 - 1) = (0, 0)`}</M>.</>}
          trap={<>Taking the eigenvectors of <M>{r`AA^\top`}</M> for the columns of <M>V</M>. They have two entries, and an input has three.</>}
        />

        <Worked
          n={3}
          verify="2, 2, 4, 4, 10, 1/5"
          title="The best matrix of rank 1"
          technique="keep the first layer, A v v transpose"
          given={<>Which matrix <M>B</M> of rank 1 is closest to <M>{r`A = \begin{pmatrix}4&0\\3&5\end{pmatrix}`}</M>? Give its first and its second row, then the sum of the squares of <M>{r`A - B`}</M>, and what share that is of the
            sum for <M>A</M> itself.</>}
          read={<>The first layer from the first example, and what&rsquo;s lost.</>}
          plan={<>Use <M>{r`B = A\mathbf v_1\mathbf v_1^\top`}</M>, so that no roots appear.</>}
          steps={[
            { math: r`\mathbf v_1\mathbf v_1^\top = \tfrac12\begin{pmatrix}1&1\\1&1\end{pmatrix}`, why: <>The projection onto the direction <M>{r`(1, 1)`}</M>.</> },
            { math: r`B = \begin{pmatrix}4&0\\3&5\end{pmatrix} \cdot \tfrac12\begin{pmatrix}1&1\\1&1\end{pmatrix} = \begin{pmatrix}2&2\\4&4\end{pmatrix}`, why: <>Each row is replaced by its average.</> },
            { math: r`\sigma_2^2 = 10, \qquad \tfrac{10}{50} = \tfrac15`, why: <>The squares you lose are those of the dropped singular values.</> },
          ]}
          answer={<><M>{r`B = \begin{pmatrix}2&2\\4&4\end{pmatrix}`}</M>, the error is 10, and that&rsquo;s <M>{r`\tfrac15`}</M> of the total.</>}
          check={<><M>{r`A - B = \begin{pmatrix}2&-2\\-1&1\end{pmatrix}`}</M>, with the squares <M>{r`4 + 4 + 1 + 1 = 10`}</M>. It has rank 1 itself: it&rsquo;s the second layer.</>}
          trap={<>Keeping the larger column, or the larger row, and putting zeros for the rest. Keeping the row <M>{r`(3, 5)`}</M> loses 16.</>}
        />

        <Worked
          n={4}
          verify="1, 2, 5"
          title="No solution, and also too many"
          technique="the pseudo-inverse of one layer"
          given={<>Let <M>{r`A = \begin{pmatrix}1&2\\2&4\\2&4\end{pmatrix}`}</M> and <M>{r`\mathbf b = (3, 6, 15)`}</M>. Find <M>{r`A^+\mathbf b`}</M>. How long is it, squared?</>}
          read={<>The second and third equation contradict each other, so there&rsquo;s no solution. And the columns are dependent, so there are many best ones. You want the shortest of those.</>}
          plan={<>The rank is 1, so <M>A</M> is a single layer <M>{r`\mathbf p\mathbf q^\top`}</M>. Write it with lengths taken out, and invert the one singular value.</>}
          steps={[
            { math: r`A = \begin{pmatrix}1\\2\\2\end{pmatrix}\begin{pmatrix}1&2\end{pmatrix}, \qquad |\mathbf p| = 3, \qquad |\mathbf q| = \sqrt5`, why: <>So <M>{r`\sigma_1 = 3\sqrt5`}</M>, with <M>{r`\mathbf u_1 = \mathbf p/3`}</M> and <M>{r`\mathbf v_1 = \mathbf q/\sqrt5`}</M>.</> },
            { math: r`A^+ = \frac{1}{\sigma_1}\mathbf v_1\mathbf u_1^\top = \frac{\mathbf q\mathbf p^\top}{45}`, why: <>All the lengths together: <M>{r`3\sqrt5 \cdot 3 \cdot \sqrt5 = 45`}</M>.</> },
            { math: r`\mathbf p \cdot \mathbf b = 3 + 12 + 30 = 45, \qquad A^+\mathbf b = \mathbf q = (1, 2)`, why: <>First the dot product, then the direction.</> },
          ]}
          answer={<><M>{r`(1, 2)`}</M>, with the squared length 5.</>}
          check={<><M>{r`A(1, 2) = (5, 10, 10)`}</M>, and the error <M>{r`(-2, -4, 5)`}</M> is perpendicular to <M>{r`\mathbf p`}</M>: <M>{r`-2 - 8 + 10 = 0`}</M>. <M>{r`(5, 0)`}</M> has the same image, but it&rsquo;s
            longer.</>}
          trap={<>Using <M>{r`(A^\top A)^{-1}A^\top`}</M>. Here <M>{r`A^\top A`}</M> has the determinant 0, so there&rsquo;s no such inverse.</>}
        />

        <Proof title="why no other matrix of rank k is closer" color={LIME}>
          <p>
            Let <M>B</M> be any matrix of rank <M>k</M> with the shape of <M>A</M>. We show that <M>{r`A - B`}</M> stretches some unit vector by at least <M>{r`\sigma_{k+1}`}</M>. Since <M>{r`A - A_k`}</M> stretches nothing
            by more than that, <M>{r`A_k`}</M> can&rsquo;t be beaten.
          </p>
          <p>
            <strong>Step 1: find a vector that B ignores.</strong> The null space of <M>B</M> has the dimension <M>{r`n - k`}</M>. The vectors <M>{r`\mathbf v_1, \dots, \mathbf v_{k+1}`}</M> span a space of dimension{" "}
            <M>{r`k + 1`}</M>. Together that&rsquo;s <M>{r`n + 1`}</M>, more than the <M>n</M> dimensions there are. So the two spaces share a vector other than 0. Scale it to length 1 and call it <M>{r`\mathbf z`}</M>.
          </p>
          <p>
            <strong>Step 2: A stretches it a lot.</strong> Write <M>{r`\mathbf z = c_1\mathbf v_1 + \dots + c_{k+1}\mathbf v_{k+1}`}</M>. The <M>{r`\mathbf v`}</M>&rsquo;s are orthonormal, so{" "}
            <M>{r`c_1^2 + \dots + c_{k+1}^2 = 1`}</M>. The <M>{r`\mathbf u`}</M>&rsquo;s are too, so
          </p>
          <MathBlock>{r`|A\mathbf z|^2 = \sigma_1^2c_1^2 + \dots + \sigma_{k+1}^2c_{k+1}^2 \ \ge\ \sigma_{k+1}^2\,(c_1^2 + \dots + c_{k+1}^2) = \sigma_{k+1}^2.`}</MathBlock>
          <p>
            <strong>Step 3: put them together.</strong> <M>{r`(A - B)\mathbf z = A\mathbf z`}</M>, because <M>{r`B\mathbf z = \mathbf 0`}</M>. So <M>{r`A - B`}</M> stretches <M>{r`\mathbf z`}</M> by at least{" "}
            <M>{r`\sigma_{k+1}`}</M>.
          </p>
          <p>
            <strong>And for the sum of squares?</strong> Let <M>{r`s_1 \ge s_2 \ge \dots`}</M> be the singular values of <M>{r`A - B`}</M>. Add its first <M>{r`i - 1`}</M> layers to <M>B</M>. That gives a matrix of rank at
            most <M>{r`k + i - 1`}</M> whose distance to <M>A</M> stretches nothing by more than <M>{r`s_i`}</M>. By what we&rsquo;ve just shown, <M>{r`s_i \ge \sigma_{k+i}`}</M>. Square and add up over all <M>i</M>: the
            squares of <M>{r`A - B`}</M> are at least <M>{r`\sigma_{k+1}^2 + \sigma_{k+2}^2 + \dots`}</M>, and that&rsquo;s what <M>{r`A_k`}</M> reaches.
          </p>
        </Proof>

        <h2>What the third band is testing</h2>
        <p>
          Seeing the ellipse before you compute. Are the columns perpendicular already? Is it a circle? What do the determinant and the sum of squares say? A singular value is a length, and lengths can often be read
          off.
        </p>
        <Practice accent={LIME} problems={SINGULAR_PROBLEMS} />

        <Quiz
          title="Checkpoint · linear algebra"
          accent={LIME}
          questions={[
            {
              q: <>The columns of a matrix tell you…</>,
              options: ["its determinant directly", "where the basis vectors land under the transformation", "its rank, always"],
              answer: 1,
              explain: <>Reading a matrix as a transformation: column j is the image of the j-th basis vector. Everything else follows by linearity.</>,
            },
            {
              q: <>A determinant of zero means the matrix…</>,
              options: ["is symmetric", "collapses space to a lower dimension and has no inverse", "has negative eigenvalues"],
              answer: 1,
              explain: <>Space is flattened onto a plane, a line or a point. Different inputs land in the same place, so there&rsquo;s no way back.</>,
            },
            {
              q: <>An eigenvector of <M>A</M> is a direction that <M>A</M>…</>,
              options: ["rotates by 90°", "keeps on the same line, only scaled by its eigenvalue", "sends to zero always"],
              answer: 1,
              explain: <><M>{r`A\mathbf v = \lambda\mathbf v`}</M>: the same line, scaled by <M>{r`\lambda`}</M>. A negative <M>{r`\lambda`}</M> turns it round, and only <M>{r`\lambda = 0`}</M> collapses it.</>,
            },
            {
              q: <>Covariance and kernel matrices are always positive semidefinite because…</>,
              options: ["they're square", "their quadratic form is a variance or a squared length, so it can't be negative", "they have determinant 1"],
              answer: 1,
              explain: <>The variance in any direction is <M>{r`\ge 0`}</M>, so <M>{r`\mathbf x^\top\Sigma\mathbf x \ge 0`}</M> for every <M>{r`\mathbf x`}</M>. That&rsquo;s the definition, and it means that no eigenvalue is negative.</>,
            },
          ]}
        />

        <PrevNext
          prev={{ href: "/learn/math-foundations/partitioned-matrices", label: "Partitioned matrices" }}
          next={{ href: "/learn/math-foundations/functions-and-growth", label: "Functions: shape, inverse and growth" }}
        />
        <p style={{ fontSize: 14.5, color: "var(--muted)" }}>
          Where this leads: put your data into the rows of a matrix, centre it, and the <M>{r`\mathbf v`}</M>&rsquo;s are its <Link href="/learn/pca/svd" style={link}>principal components</Link>. Keeping the first layers is{" "}
          <Link href="/learn/pca/low-rank-approximation" style={link}>compression</Link>, and with a table of ratings it&rsquo;s the idea behind recommending films.
        </p>
      </div>
    </article>
  );
}

const codeSvd = `def svd(A):                                       # the recipe, for the positive singular values
    values, V = np.linalg.eigh(A.T @ A)           # symmetric: real eigenvalues, perpendicular vectors
    keep = [i for i in np.argsort(-values) if values[i] > 1e-9]
    s, V = np.sqrt(values[keep]), V[:, keep]
    return A @ V / s, s, V

picture = """
#######
#.....#
#..#..#
#.###.#
#..#..#
#.....#
#######"""
A = np.array([[c == "#" for c in row] for row in picture.split()], float)

U, s, V = svd(A)
print("by the recipe:", s.round(4))
print("NumPy:        ", np.linalg.svd(A)[1][:len(s)].round(4), " rank", np.linalg.matrix_rank(A))
print("squares of all entries:", int((A ** 2).sum()), " squares of the singular values:", round((s ** 2).sum(), 6))

for k in (1, 2, 4):
    Ak = (U[:, :k] * s[:k]) @ V[:, :k].T
    print(f"\\n{k} layer{'s' * (k > 1)}: error {((A - Ak) ** 2).sum():.4f}, dropped squares {(s[k:] ** 2).sum():.4f}")
    for row in Ak[:4]:                            # the lower half mirrors the upper one
        print("  ", "".join(" .:+#"[int(np.clip(round(v * 4), 0, 4))] for v in row))`;

const outSvd = `by the recipe: [4.8284 2.     1.     0.8284]
NumPy:         [4.8284 2.     1.     0.8284]  rank 4
squares of all entries: 29  squares of the singular values: 29.0

1 layer: error 5.6863, dropped squares 5.6863
   #:+#+:#
   :..:..:
   +.:+:.+
   #:+#+:#

2 layers: error 1.6863, dropped squares 1.6863
   #+###+#
   +  :  +
   #  +  #
   #:+#+:#

4 layers: error 0.0000, dropped squares 0.0000
   #######
   #     #
   #  #  #
   # ### #`;
