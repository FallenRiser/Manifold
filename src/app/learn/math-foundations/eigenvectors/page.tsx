import Link from "next/link";
import { M, MathBlock } from "@/components/Math";
import { LessonHeader, Callout, Proof, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { PredictPrompt } from "@/components/PredictPrompt";
import { Worked } from "@/components/Worked";
import { Practice } from "@/components/Practice";
import { Arrow, Plane, Tag, planeOf } from "@/components/plane";
import { EigenHuntLab } from "@/components/labs/EigenHuntLab";
import { PowerIterationLab } from "@/components/labs/PowerIterationLab";
import { LINALG_SETUP } from "@/lib/runtimeSetup";
import { EIGEN_PROBLEMS } from "@/content/math/eigenvalues";

export const metadata = {
  title: "Eigenvalues and eigenvectors — Manifold",
  description:
    "Most arrows turn when a matrix acts on them, and a few only stretch. Find those directions and their factors with the characteristic equation, and read them off without it: trace and determinant, triangular and rank-one matrices, equal row sums, powers, inverses and shifts. Two labs, four worked examples and a graded problem set.",
};

const LIME = "var(--c-fundamentals)";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const r = String.raw;
const pic = planeOf([-1.6, 4.3], [-1.6, 3.9], 58);

export default function EigenvectorsPage() {
  return (
    <article>
      <LessonHeader
        chips={["Linear algebra", "Core idea"]}
        title={<>Eigenvalues and eigenvectors</>}
        intro={<>Draw arrows on a rubber sheet and stretch it. Most of them now point somewhere else. A few stay on their old line, only longer or shorter. Which ones, and by how much?</>}
      />

      <div className="lesson">
        <h2>Most directions turn, a few only stretch</h2>
        <p>
          Here&rsquo;s what <M>{r`A = \begin{pmatrix}1&2\\2&1\end{pmatrix}`}</M> does to three arrows. The thin ones are before, the thick ones after.
        </p>
        <Plane p={pic} max={350} label="(1, 0) goes to (1, 2) and has turned. (1, 1) goes to (3, 3) on the same line. (1, −1) goes to (−1, 1) on the same line, the other way.">
          <Arrow p={pic} to={[1, 2]} ink="var(--mark-regression)" w={6} />
          <Arrow p={pic} to={[3, 3]} ink="var(--mark-fundamentals)" w={6} />
          <Arrow p={pic} to={[-1, 1]} ink="var(--mark-neural)" w={6} />
          <Arrow p={pic} to={[1, 0]} ink="var(--ink)" w={2.2} />
          <Arrow p={pic} to={[1, 1]} ink="var(--ink)" w={2.2} />
          <Arrow p={pic} to={[1, -1]} ink="var(--ink)" w={2.2} />
          <Tag p={pic} at={[1, 0]} text="(1, 0)" size={15} />
          <Tag p={pic} at={[1, 2]} text="(1, 2)" size={15} ink="var(--c-regression)" />
          <Tag p={pic} at={[1, 1]} from={[0, 2]} text="(1, 1)" size={15} />
          <Tag p={pic} at={[3, 3]} text="(3, 3)" size={15} gap={22} ink="var(--c-fundamentals)" />
          <Tag p={pic} at={[1, -1]} from={[0, -1]} text="(1, −1)" size={15} />
          <Tag p={pic} at={[-1, 1]} text="(−1, 1)" size={15} ink="var(--c-neural)" />
        </Plane>
        <ul>
          <li><M>{r`(1, 0)`}</M> goes to <M>{r`(1, 2)`}</M>. It has turned.</li>
          <li><M>{r`(1, 1)`}</M> goes to <M>{r`(3, 3)`}</M>. Same line, three times as long.</li>
          <li><M>{r`(1, -1)`}</M> goes to <M>{r`(-1, 1)`}</M>. Same line, the other way round.</li>
        </ul>
        <p>
          The last two are <strong>eigenvectors</strong> of <M>A</M>, and the factors 3 and −1 are their <strong>eigenvalues</strong>. <em>Eigen</em> is German for &ldquo;own&rdquo;: these are the
          matrix&rsquo;s own directions. For any square matrix:
        </p>
        <MathBlock>{r`A\mathbf v = \lambda\mathbf v, \qquad \mathbf v \ne \mathbf 0.`}</MathBlock>
        <p>
          The usual letter for the factor is <M>{r`\lambda`}</M>, lambda. To test a given vector, multiply it by <M>A</M> and see whether you get a multiple of it. Two conventions go with this:
        </p>
        <ul>
          <li>
            <strong>The zero vector never counts.</strong> <M>{r`A\mathbf 0 = \lambda\mathbf 0`}</M> holds for every <M>{r`\lambda`}</M>, so it would tell you nothing. The <em>factor</em> may be 0,
            though. Then <M>A</M> squashes <M>{r`\mathbf v`}</M> to a point.
          </li>
          <li>
            <strong>Every multiple is the same direction.</strong> If <M>{r`\mathbf v`}</M> is stretched by 3, then so is <M>{r`5\mathbf v`}</M>, and <M>{r`-\mathbf v`}</M> too. So you may multiply an
            eigenvector by any number except 0, for example to get rid of fractions.
          </li>
        </ul>

        <PredictPrompt
          accent={LIME}
          prompt={<>You turn an arrow through half a circle, so that it passes every direction once. How many of these directions can a 2 by 2 matrix leave on their line?</>}
          options={["Always two", "One or two", "None, one or two", "None, one, two or all of them"]}
          nudge="Locked in. The lab has six matrices. Hunt through all of them."
        />

        <LabFrame
          accent={LIME}
          tryThis={<>Turn <strong>v</strong> until <strong>Av</strong> lies on the same line. Once you think you have every direction of the first matrix, press &ldquo;That&rsquo;s all of
            them&rdquo;. Then do the same with the other five.</>}
          insight={<>Matrix 1 has two such directions, matrix 2 only one. Matrix 3 turns every arrow, so it has none. Matrix 4 squashes one direction to a point, and that counts, with the factor 0. The
            two directions of matrix 5 are at right angles. It&rsquo;s symmetric, and the next page shows why that matters. And matrix 6 stretches everything by 2.</>}
        >
          <EigenHuntLab />
        </LabFrame>

        <h2>Find the factors first, then the directions</h2>
        <p>
          In the plane you can hunt. For anything larger you need an equation. Move everything to one side, and <M>{r`A\mathbf v = \lambda\mathbf v`}</M> becomes{" "}
          <M>{r`(A - \lambda I)\mathbf v = \mathbf 0`}</M>. So <M>{r`A - \lambda I`}</M> has to squash some direction to a point. A square matrix does that exactly when its determinant is 0:
        </p>
        <MathBlock>{r`\det(A - \lambda I) = 0.`}</MathBlock>
        <p>
          This is the <strong>characteristic equation</strong>, and the vector has dropped out of it. For size 2, and for size 3, you can write it down straight away:
        </p>
        <MathBlock>{r`\lambda^2 - (\text{trace})\,\lambda + \det A = 0, \qquad \lambda^3 - (\text{trace})\,\lambda^2 + m\,\lambda - \det A = 0.`}</MathBlock>
        <p>
          Here <M>m</M> is the sum of three small determinants. Cross out row 1 and column 1, then row 2 and column 2, then row 3 and column 3, and each time take the 2 by 2 determinant that&rsquo;s left.
        </p>
        <ul>
          <li>For size 2, look for two numbers whose sum is the trace and whose product is the determinant.</li>
          <li>
            For size 3 with whole entries, a whole solution always divides <M>{r`\det A`}</M>. Try those numbers until one works. The other two then have a known sum and product. (If{" "}
            <M>{r`\det A = 0`}</M>, then 0 is a solution.)
          </li>
        </ul>
        <p>
          Now take one <M>{r`\lambda`}</M> at a time, and solve <M>{r`(A - \lambda I)\mathbf v = \mathbf 0`}</M> by elimination. All its solutions together form the <strong>eigenspace</strong> of{" "}
          <M>{r`\lambda`}</M>, the null space of <M>{r`A - \lambda I`}</M>. Its dimension <M>{r`n - \operatorname{rank}(A - \lambda I)`}</M> is the number of independent eigenvectors for this
          eigenvalue. If you find only <M>{r`\mathbf v = \mathbf 0`}</M>, your <M>{r`\lambda`}</M> is wrong.
        </p>

        <Callout color={LIME} title="Subtract λ before you eliminate, never after">
          <p style={{ marginBottom: 0 }}>
            Row operations keep the solutions of <M>{r`A\mathbf x = \mathbf 0`}</M>, but they change the eigenvalues. Our <M>{r`\begin{pmatrix}1&2\\2&1\end{pmatrix}`}</M> has 3 and −1. Its echelon form{" "}
            <M>{r`\begin{pmatrix}1&2\\0&-3\end{pmatrix}`}</M> has 1 and −3. The product is the same, and that&rsquo;s why this mistake is so easy to miss. Pivots aren&rsquo;t eigenvalues.
          </p>
        </Callout>

        <h2>Often you can read them off</h2>
        <p>Before you calculate anything, look for one of these:</p>
        <ul>
          <li>
            <strong>Sum and product.</strong> The eigenvalues add up to the trace, and multiply to the determinant. Count repeated and complex ones as often as they solve the equation, and there are
            exactly <M>n</M>. So <strong>0 is an eigenvalue exactly when <M>A</M> has no inverse</strong>. For size 3, <M>m</M> is the sum of their products in pairs,{" "}
            <M>{r`\lambda_1\lambda_2 + \lambda_1\lambda_3 + \lambda_2\lambda_3`}</M>. You see that when you multiply out <M>{r`(\lambda - \lambda_1)(\lambda - \lambda_2)(\lambda - \lambda_3)`}</M>.
          </li>
          <li>
            <strong>Triangular.</strong> The eigenvalues are the diagonal entries, because <M>{r`\det(A - \lambda I)`}</M> is the product of the <M>{r`a_{ii} - \lambda`}</M>. If the matrix is triangular
            in blocks, put the eigenvalues of the diagonal blocks together. The block beside them doesn&rsquo;t matter:
          </li>
        </ul>
        <MathBlock>{r`\left(\begin{array}{cc|c}1&2&7\\2&1&9\\\hline0&0&5\end{array}\right): \qquad \lambda = 3,\ -1 \text{ from the block, and } 5.`}</MathBlock>
        <ul>
          <li>
            <strong>Equal row sums.</strong> If every row adds up to <M>s</M>, then <M>A</M> sends <M>{r`(1, 1, \dots, 1)`}</M> to <M>{r`(s, s, \dots, s)`}</M>. So <M>s</M> is an eigenvalue. If every{" "}
            <em>column</em> adds up to <M>s</M>, it&rsquo;s one too, because <M>A</M> and <M>{r`A^\top`}</M> have the same eigenvalues.
          </li>
          <li>
            <strong>Rank one.</strong> <M>{r`A = \mathbf u\mathbf v^\top`}</M> sends <M>{r`\mathbf u`}</M> to <M>{r`\mathbf u(\mathbf v^\top\mathbf u)`}</M>. That gives the eigenvalue{" "}
            <M>{r`\mathbf v^\top\mathbf u`}</M>, which is also the trace. All the others are 0, because every vector perpendicular to <M>{r`\mathbf v`}</M> goes to <M>{r`\mathbf 0`}</M>. The{" "}
            <M>{r`n \times n`}</M> matrix of ones has <M>n</M> once, and 0 for the rest.
          </li>
          <li>
            <strong>Rank one plus <M>{r`cI`}</M>.</strong> Adding <M>{r`cI`}</M> adds <M>c</M> to every eigenvalue. So <M>{r`cI + \mathbf u\mathbf v^\top`}</M> has{" "}
            <M>{r`c + \mathbf v^\top\mathbf u`}</M> once, and <M>c</M> for the rest.
          </li>
        </ul>

        <h2>New matrix, old directions</h2>
        <p>
          If <M>{r`A\mathbf v = \lambda\mathbf v`}</M>, then <M>{r`A^2\mathbf v = A(\lambda\mathbf v) = \lambda^2\mathbf v`}</M>. The vector stays, and the factor is squared. The same goes for everything
          you build from <M>A</M> and <M>I</M>:
        </p>
        <div style={{ overflowX: "auto", overflowY: "hidden", margin: "1.2rem 0" }}>
          <table style={{ borderCollapse: "collapse", fontSize: 15, minWidth: 430 }}>
            <thead><tr style={{ borderBottom: "2px solid var(--border-strong)" }}><th style={cell}>matrix</th><th style={cell}>eigenvalue</th><th style={cell}>eigenvector</th></tr></thead>
            <tbody>
              <tr style={line}><td style={cell}><M>{r`A^k`}</M></td><td style={cell}><M>{r`\lambda^k`}</M></td><td style={cell}><M>{r`\mathbf v`}</M></td></tr>
              <tr style={line}><td style={cell}><M>{r`A^{-1}`}</M>, if it exists</td><td style={cell}><M>{r`1/\lambda`}</M></td><td style={cell}><M>{r`\mathbf v`}</M></td></tr>
              <tr style={line}><td style={cell}><M>{r`cA`}</M></td><td style={cell}><M>{r`c\lambda`}</M></td><td style={cell}><M>{r`\mathbf v`}</M></td></tr>
              <tr style={line}><td style={cell}><M>{r`A + cI`}</M></td><td style={cell}><M>{r`\lambda + c`}</M></td><td style={cell}><M>{r`\mathbf v`}</M></td></tr>
              <tr style={line}><td style={cell}><M>{r`A^2 - 3A + 2I`}</M></td><td style={cell}><M>{r`\lambda^2 - 3\lambda + 2`}</M></td><td style={cell}><M>{r`\mathbf v`}</M></td></tr>
              <tr style={line}><td style={cell}><M>{r`A^\top`}</M></td><td style={cell}><M>{r`\lambda`}</M></td><td style={cell}>usually another one</td></tr>
              <tr><td style={cell}><M>{r`BA`}</M>, where <M>{r`AB\mathbf v = \lambda\mathbf v`}</M>, <M>{r`\lambda \ne 0`}</M></td><td style={cell}><M>{r`\lambda`}</M></td><td style={cell}><M>{r`B\mathbf v`}</M></td></tr>
            </tbody>
          </table>
        </div>
        <ul>
          <li>
            <strong>Transpose:</strong> a determinant doesn&rsquo;t change when you transpose. So <M>{r`A - \lambda I`}</M> and <M>{r`A^\top - \lambda I`}</M> have the same one, and the equation is the
            same.
          </li>
          <li>
            <strong><M>{r`AB`}</M> against <M>{r`BA`}</M>:</strong> multiply <M>{r`AB\mathbf v = \lambda\mathbf v`}</M> by <M>B</M> from the left, and read <M>{r`BA(B\mathbf v) = \lambda(B\mathbf v)`}</M>.
            For square matrices of the same size, all the eigenvalues agree. That includes 0, because the two determinants are equal. If <M>{r`AB`}</M> is larger than <M>{r`BA`}</M>, it has additional zeros and nothing else.
          </li>
          <li>
            <strong>Squares:</strong> a trace adds up eigenvalues, so the trace of <M>{r`A^2`}</M> adds up their squares: <M>{r`\operatorname{tr}(A^2) = \lambda_1^2 + \dots + \lambda_n^2`}</M>.
          </li>
        </ul>
        <p>
          Two <em>different</em> matrices don&rsquo;t play along. Both <M>{r`\begin{pmatrix}0&1\\0&0\end{pmatrix}`}</M> and <M>{r`\begin{pmatrix}0&0\\1&0\end{pmatrix}`}</M> have only the eigenvalue 0. Their
          sum has 1 and −1. The table works because everything in it acts on one common eigenvector.
        </p>

        <h2>Real or complex?</h2>
        <p>
          The solutions for size 2 have <M>{r`(\text{trace})^2 - 4\det A`}</M> under the root. If that&rsquo;s positive, you get two real eigenvalues. If it&rsquo;s 0, you get one that counts twice. If
          it&rsquo;s negative, none of them is real. Matrix 3 in the lab is <M>{r`\begin{pmatrix}1&-1\\1&1\end{pmatrix}`}</M>, with
        </p>
        <MathBlock>{r`\lambda^2 - 2\lambda + 2 = 0, \qquad \lambda = 1 \pm i, \quad\text{where } i^2 = -1.`}</MathBlock>
        <p>No real factor means that no arrow stays on its line. For a matrix with real entries, three things are certain:</p>
        <ul>
          <li>Complex eigenvalues come in pairs <M>{r`a + bi`}</M> and <M>{r`a - bi`}</M>, because the equation has only real numbers in it.</li>
          <li>So a matrix of size 3, 5 or 7 has at least one real eigenvalue. Pairs can&rsquo;t fill an odd number of places.</li>
          <li>
            A symmetric matrix has only real ones. For <M>{r`\begin{pmatrix}a&b\\b&d\end{pmatrix}`}</M>, under the root stands <M>{r`(a - d)^2 + 4b^2`}</M>, and that&rsquo;s never negative. The{" "}
            <Link href="/learn/math-foundations/diagonalisation" style={link}>next page</Link> proves it for every size.
          </li>
        </ul>

        <h2>How many directions do you get?</h2>
        <p>
          Eigenvectors for <em>different</em> eigenvalues are always independent. So <M>n</M> different eigenvalues give <M>n</M> independent directions. With a repeated one it depends. Both of these have
          the eigenvalue 2 twice, and nothing else:
        </p>
        <MathBlock>{r`\begin{pmatrix}2&0\\0&2\end{pmatrix}: \text{ every direction}, \qquad \begin{pmatrix}2&1\\0&2\end{pmatrix}: \text{ only } (1, 0).`}</MathBlock>
        <p>
          How often an eigenvalue solves the equation is its <strong>algebraic multiplicity</strong>. The number of independent eigenvectors it has is its <strong>geometric multiplicity</strong>. The
          second is at least 1, and never larger than the first. The next page depends on whether they&rsquo;re equal.
        </p>

        <p>
          First the three numbers of the characteristic equation, for the matrix of the second example below. Then the eigenvalues of matrices built from it.
        </p>
        <CodeBlock setup={LINALG_SETUP} fromScratch={codeEigen} />
        <CodeOutput>{outEigen}</CodeOutput>
        <p>
          Compare each line with the first one: squared, turned into fractions, moved up by 2, unchanged. The last two lines agree with each other: <M>AB</M> and <M>BA</M> are different matrices with the same eigenvalues.
        </p>

        <h2>How a computer finds the largest one</h2>
        <p>
          From size 5 on, no formula with roots can solve every such equation. So computers don&rsquo;t even write it down. The simplest method is <strong>power iteration</strong>. Start with
          any arrow, multiply by the matrix, shorten it to length 1, and repeat. The part along the eigenvector whose factor is largest in size grows fastest, and soon it&rsquo;s all you can see.
        </p>
        <LabFrame
          accent={LIME}
          tryThis={<>Take a few steps, and watch the angle. Then try a random start. Does it end somewhere else? (The matrix is called Σ here, and its strongest direction PC1. Those are the names from{" "}
            <Link href="/learn/pca" style={link}>principal component analysis</Link>, where this is used.)</>}
          insight={<>It ends on the same line from nearly every start, and <M>{r`\mathbf v^\top\Sigma\mathbf v`}</M> climbs to the largest eigenvalue. The other factor is about seven times smaller here, so
            each step makes the angle about seven times smaller too.</>}
        >
          <PowerIterationLab />
        </LabFrame>
        <p>
          It needs one eigenvalue that&rsquo;s larger in size than all the others. If the two largest are close, it takes many steps. If they&rsquo;re 2 and −2, or a complex pair, it never settles.
        </p>

        <h2>Four worked examples</h2>

        <Worked
          n={1}
          verify="3, 1, 1, 2"
          title="Two by two, start to finish"
          technique="sum and product, then a null space"
          given={<>Find the eigenvalues of <M>{r`A = \begin{pmatrix}5&-2\\4&-1\end{pmatrix}`}</M>, the larger one first. Then, in the same order, find the second entry of the eigenvector that starts with
            1.</>}
          read={<>Two factors, and one direction for each.</>}
          plan={<>Trace and determinant give the equation. Then subtract each <M>{r`\lambda`}</M> from the diagonal and solve.</>}
          parts={[
            {
              title: <>The eigenvalues</>,
              steps: [
                { do: <>Find the trace and the determinant.</>, math: r`5 + (-1) = 4, \qquad 5 \cdot (-1) - (-2) \cdot 4 = -5 + 8 = 3` },
                { do: <>Put them into the characteristic equation.</>, math: r`\lambda^2 - 4\lambda + 3 = 0` },
                { do: <>Which two numbers have the sum 4 and the product 3?</>, math: r`(\lambda - 3)(\lambda - 1) = 0` },
              ],
              so: <>3 and 1</>,
            },
            {
              title: <>The eigenvector for 3</>,
              steps: [
                { do: <>Subtract 3 from the diagonal.</>, math: r`A - 3I = \begin{pmatrix}2&-2\\4&-4\end{pmatrix}` },
                { do: <>You look for <M>{r`(x, y)`}</M> that this matrix sends to <M>{r`\mathbf 0`}</M>. The first row says</>, math: r`2x - 2y = 0 \;\Rightarrow\; y = x`, why: <>The second row says the same, twice over. That’s always so. If it isn’t, the eigenvalue is wrong.</> },
                { do: <>The vector starts with 1.</> },
              ],
              so: <><M>{r`(1, 1)`}</M></>,
            },
            {
              title: <>The eigenvector for 1</>,
              steps: [
                { do: <>Subtract 1 from the diagonal.</>, math: r`A - I = \begin{pmatrix}4&-2\\4&-2\end{pmatrix}` },
                { do: <>The first row says</>, math: r`4x - 2y = 0 \;\Rightarrow\; y = 2x` },
                { do: <>With <M>{r`x = 1`}</M> that’s</> },
              ],
              so: <><M>{r`(1, 2)`}</M></>,
            },
          ]}
          answer={<>3 with <M>{r`(1, 1)`}</M>, and 1 with <M>{r`(1, 2)`}</M>.</>}
          check={<>Multiply: <M>{r`A(1, 2) = (5 - 4,\ 4 - 2) = (1, 2)`}</M>, so this one doesn&rsquo;t move at all. And <M>{r`A(1, 1) = (3, 3)`}</M>.</>}
          trap={<>Reading the row <M>{r`(4, -2)`}</M> as the eigenvector. It&rsquo;s the equation. The eigenvector is perpendicular to it.</>}
        />

        <Worked
          n={2}
          verify="1, 3, 4, -1, 1"
          title="Three by three"
          technique="trace, three small determinants, determinant"
          given={<>Find the eigenvalues of <M>{r`A = \begin{pmatrix}1&-1&1\\1&4&0\\1&1&3\end{pmatrix}`}</M>, from the smallest to the largest. Then find <M>y</M> and <M>z</M> so that{" "}
            <M>{r`(1, y, z)`}</M> is an eigenvector for the middle one.</>}
          read={<>A cubic equation, and then one null space.</>}
          plan={<>Three numbers give the cubic without expanding <M>{r`\det(A - \lambda I)`}</M>. Guess one solution, and the trace and the determinant give the other two.</>}
          parts={[
            {
              title: <>The eigenvalues</>,
              steps: [
                { do: <>The trace is the sum of the diagonal.</>, math: r`1 + 4 + 3 = 8` },
                { do: <>For <M>{r`m`}</M>, cross out one row and the column with the same number, and take the determinant of what’s left. Do that three times.</>, math: r`\begin{aligned}\text{without 3:}\quad \begin{vmatrix}1&-1\\1&4\end{vmatrix} &= 4 + 1 = 5\\ \text{without 2:}\quad \begin{vmatrix}1&1\\1&3\end{vmatrix} &= 3 - 1 = 2\\ \text{without 1:}\quad \begin{vmatrix}4&0\\1&3\end{vmatrix} &= 12 - 0 = 12\end{aligned}` },
                { do: <>Add them.</>, math: r`m = 5 + 2 + 12 = 19` },
                { do: <>Find the determinant, along the second row. It has a 0 in it.</>, math: r`-1\,\begin{vmatrix}-1&1\\1&3\end{vmatrix} + 4\,\begin{vmatrix}1&1\\1&3\end{vmatrix} = -1 \cdot (-4) + 4 \cdot 2 = 12` },
                { do: <>Put the three numbers into the equation. The signs take turns.</>, math: r`\lambda^3 - 8\lambda^2 + 19\lambda - 12 = 0` },
                { do: <>A whole solution has to divide 12. Try 1.</>, math: r`1 - 8 + 19 - 12 = 0`, why: <>It works, so 1 is an eigenvalue.</> },
                { do: <>The other two add up to <M>{r`8 - 1 = 7`}</M>, and multiply to <M>{r`12 : 1 = 12`}</M>. That’s 3 and 4.</> },
              ],
              so: <>1, 3 and 4</>,
            },
            {
              title: <>The eigenvector for 3</>,
              steps: [
                { do: <>Subtract 3 from the diagonal.</>, math: r`A - 3I = \begin{pmatrix}-2&-1&1\\1&1&0\\1&1&0\end{pmatrix}` },
                { do: <>The second row says <M>{r`x + y = 0`}</M>. With <M>{r`x = 1`}</M> you get</>, math: r`1 + y = 0 \;\Rightarrow\; y = -1` },
                { do: <>The first row says <M>{r`-2x - y + z = 0`}</M>.</>, math: r`-2 + 1 + z = 0 \;\Rightarrow\; z = 1` },
              ],
              so: <><M>{r`(1, -1, 1)`}</M></>,
            },
          ]}
          answer={<>1, 3, 4, and <M>{r`(1, -1, 1)`}</M>.</>}
          check={<><M>{r`A(1, -1, 1) = (3, -3, 3)`}</M>, from three short row sums.</>}
          trap={<>The signs in the cubic. They alternate: minus the trace, plus the small determinants, minus the determinant.</>}
        />

        <Worked
          n={3}
          verify="9, 2, 2, 2"
          title="Four by four, without a determinant"
          technique="subtract cI and find rank one"
          given={<>Find the four eigenvalues of <M>{r`A = \begin{pmatrix}3&2&3&1\\1&4&3&1\\1&2&5&1\\1&2&3&3\end{pmatrix}`}</M>, from the largest to the smallest.</>}
          read={<>In each column, the three entries off the diagonal are the same.</>}
          plan={<>The equation would have degree 4. Look for a number that you can subtract from the diagonal so that all the rows become equal.</>}
          steps={[
            { do: <>Look at the first column: 3, 1, 1, 1. Off the diagonal it’s always the same number. The second column has a 2 there, the third a 3, and the last a 1.</> },
            { do: <>What must you take off the diagonal so that every row becomes <M>{r`(1, 2, 3, 1)`}</M>?</>, math: r`3 - 1 = 2, \qquad 4 - 2 = 2, \qquad 5 - 3 = 2, \qquad 3 - 1 = 2` },
            { do: <>Always 2. So subtract <M>{r`2I`}</M>.</>, math: r`A - 2I = \begin{pmatrix}1&2&3&1\\1&2&3&1\\1&2&3&1\\1&2&3&1\end{pmatrix}` },
            { do: <>All rows are equal, so this matrix has rank 1. It has one eigenvalue that isn’t 0, and that’s its trace.</>, math: r`1 + 2 + 3 + 1 = 7` },
            { do: <>So <M>{r`A - 2I`}</M> has the eigenvalues 7, 0, 0 and 0.</> },
            { do: <>Add <M>{r`2I`}</M> back. That raises every eigenvalue by 2.</>, math: r`7 + 2 = 9, \qquad 0 + 2 = 2` },
          ]}
          answer={<>9, 2, 2, 2.</>}
          check={<>They add up to 15, and so does the diagonal: <M>{r`3 + 4 + 5 + 3 = 15`}</M>.</>}
          trap={<>Stopping at 7, 0, 0, 0. Those belong to <M>{r`A - 2I`}</M>.</>}
        />

        <Worked
          n={4}
          verify="4, 1, -3, -18"
          title="A matrix you never see"
          technique="two traces and a determinant give the cubic"
          given={<>A 3 by 3 matrix has <M>{r`\operatorname{tr}A = 2`}</M>, <M>{r`\operatorname{tr}(A^2) = 26`}</M> and <M>{r`\det A = -12`}</M>. Find its eigenvalues from the largest to the smallest, and
            then <M>{r`\det(A + 2I)`}</M>.</>}
          read={<>You know the sum of the eigenvalues, the sum of their squares, and their product.</>}
          plan={<>For the cubic only <M>m</M> is missing, the sum of the products in pairs. Squaring the sum gives it to you.</>}
          parts={[
            {
              title: <>The eigenvalues</>,
              steps: [
                { do: <>Call them <M>{r`\lambda_1, \lambda_2, \lambda_3`}</M>. The trace is their sum, and the trace of <M>{r`A^2`}</M> is the sum of their squares.</>, math: r`\begin{aligned}\lambda_1 + \lambda_2 + \lambda_3 &= 2\\ \lambda_1^2 + \lambda_2^2 + \lambda_3^2 &= 26\end{aligned}` },
                { do: <>For the equation you also need <M>{r`m`}</M>, the sum of their products in pairs. Square the first line. Every pair appears twice.</>, math: r`(\lambda_1 + \lambda_2 + \lambda_3)^2 = \lambda_1^2 + \lambda_2^2 + \lambda_3^2 + 2m` },
                { do: <>Put in the numbers.</>, math: r`4 = 26 + 2m \;\Rightarrow\; m = -11` },
                { do: <>Now you have trace 2, <M>{r`m = -11`}</M> and determinant −12. The signs in front take turns: minus, plus, minus.</>, math: r`\lambda^3 - 2\lambda^2 - 11\lambda + 12 = 0` },
                { do: <>Try 1.</>, math: r`1 - 2 - 11 + 12 = 0` },
                { do: <>So 1 is an eigenvalue. The other two add up to <M>{r`2 - 1 = 1`}</M> and multiply to <M>{r`-12 : 1 = -12`}</M>. That’s 4 and −3.</> },
              ],
              so: <>4, 1 and −3</>,
            },
            {
              title: <>The determinant of A + 2I</>,
              steps: [
                { do: <>Adding <M>{r`2I`}</M> raises each eigenvalue by 2.</>, math: r`4 + 2 = 6, \qquad 1 + 2 = 3, \qquad -3 + 2 = -1` },
                { do: <>The determinant is their product.</>, math: r`6 \cdot 3 \cdot (-1) = -18` },
              ],
              so: <>−18</>,
            },
          ]}
          answer={<>4, 1, −3, and the determinant is −18.</>}
          check={<>Squares: <M>{r`16 + 1 + 9 = 26`}</M>.</>}
          trap={<>Writing <M>{r`\det(A + 2I) = \det A + 2`}</M>, or <M>{r`\det A + 8`}</M>. A determinant doesn&rsquo;t split a sum. The eigenvalues do the work.</>}
        />

        <Proof title="why different eigenvalues give independent vectors, and why they add up to the trace" color={LIME}>
          <p>
            <strong>Independent.</strong> Suppose some eigenvectors with different eigenvalues were dependent. Among all such cases, take one with as few vectors as possible:{" "}
            <M>{r`c_1\mathbf v_1 + \dots + c_k\mathbf v_k = \mathbf 0`}</M>. None of the numbers <M>{r`c_i`}</M> is 0, or you could leave that vector out. And <M>k</M> is at least 2, because a single
            vector that isn&rsquo;t <M>{r`\mathbf 0`}</M> can&rsquo;t give <M>{r`\mathbf 0`}</M>. Apply <M>A</M> to the equation, and subtract <M>{r`\lambda_1`}</M> times the equation:
          </p>
          <MathBlock>{r`c_2(\lambda_2 - \lambda_1)\mathbf v_2 + \dots + c_k(\lambda_k - \lambda_1)\mathbf v_k = \mathbf 0.`}</MathBlock>
          <p>
            The first vector is gone, and none of the new numbers is 0, since the eigenvalues are different. So <M>{r`k - 1`}</M> of them are already dependent. But we started with the shortest case.
            There is no such case.
          </p>
          <p>
            <strong>Sum and product.</strong> With complex numbers allowed, every polynomial of degree <M>n</M> splits into <M>n</M> factors. So{" "}
            <M>{r`\det(A - \lambda I) = (\lambda_1 - \lambda)(\lambda_2 - \lambda) \cdots (\lambda_n - \lambda)`}</M>. Put <M>{r`\lambda = 0`}</M>, and you have{" "}
            <M>{r`\det A = \lambda_1\lambda_2 \cdots \lambda_n`}</M>.
          </p>
          <p>
            For the sum, compare what stands in front of <M>{r`\lambda^{n-1}`}</M>. On the right that&rsquo;s <M>{r`\lambda_1 + \dots + \lambda_n`}</M>, with the sign <M>{r`(-1)^{n-1}`}</M>. On the left, a
            determinant is a sum of products with one entry from each row and each column. A product that misses one diagonal entry misses at least two, so it has at most <M>{r`n - 2`}</M> factors with{" "}
            <M>{r`\lambda`}</M>. Only <M>{r`(a_{11} - \lambda) \cdots (a_{nn} - \lambda)`}</M> is left, and it gives <M>{r`a_{11} + \dots + a_{nn}`}</M> with the same sign.
          </p>
          <p>
            For size 3, the terms with a single <M>{r`\lambda`}</M> arise when you take <M>{r`-\lambda`}</M> in one diagonal place, and the determinant of what&rsquo;s left after crossing out that row and
            column. That&rsquo;s where the three small determinants come from.
          </p>
        </Proof>

        <h2>What the third band is testing</h2>
        <p>
          Asking what the matrix <em>does</em> before you calculate. Which vectors can you see it stretch? How many eigenvalues must be 0? Two or three such facts, and the trace does the rest.
        </p>
        <Practice accent={LIME} problems={EIGEN_PROBLEMS} />

        <PrevNext
          prev={{ href: "/learn/math-foundations/four-subspaces", label: "Rank, nullity and the four subspaces" }}
          next={{ href: "/learn/math-foundations/diagonalisation", label: "Diagonalising a matrix" }}
        />
        <p style={{ fontSize: 14.5, color: "var(--muted)" }}>
          Where this leads: a cloud of data has a covariance matrix, and its eigenvectors are <Link href="/learn/pca/eigenvectors" style={link}>the axes of the cloud</Link>. The{" "}
          <Link href="/learn/pca/rayleigh-and-eigen" style={link}>Rayleigh quotient</Link> explains why the largest eigenvalue belongs to the direction in which the data spreads most.
        </p>
      </div>
    </article>
  );
}

const cell: React.CSSProperties = { textAlign: "left", padding: "7px 16px 7px 0", verticalAlign: "top" };
const line: React.CSSProperties = { borderBottom: "1px solid var(--border)" };

const codeEigen = `A = np.array([[1, -1, 1],
              [1, 4, 0],
              [1, 1, 3]])

trace = A[0, 0] + A[1, 1] + A[2, 2]
m = ((A[0, 0] * A[1, 1] - A[0, 1] * A[1, 0])         # rows and columns 1 and 2
     + (A[0, 0] * A[2, 2] - A[0, 2] * A[2, 0])       # 1 and 3
     + (A[1, 1] * A[2, 2] - A[1, 2] * A[2, 1]))      # 2 and 3
det = round(np.linalg.det(A))
print("trace", trace, "  m", m, "  determinant", det)

# try every whole number that could solve the equation
for x in range(-12, 13):
    if x**3 - trace * x**2 + m * x - det == 0:
        print("a solution:", x)

def eigenvalues(M):
    return np.sort(np.linalg.eigvals(M).real).round(3)

B = np.array([[2, 1, 0], [0, 1, 1], [1, 0, 3]])
print("A            ", eigenvalues(A))
print("A squared    ", eigenvalues(A @ A))
print("A inverse    ", eigenvalues(np.linalg.inv(A)))
print("A + 2I       ", eigenvalues(A + 2 * np.eye(3)))
print("A transposed ", eigenvalues(A.T))
print("AB           ", eigenvalues(A @ B))
print("BA           ", eigenvalues(B @ A))`;

const outEigen = `trace 8   m 19   determinant 12
a solution: 1
a solution: 3
a solution: 4
A             [1. 3. 4.]
A squared     [ 1.  9. 16.]
A inverse     [0.25  0.333 1.   ]
A + 2I        [3. 5. 6.]
A transposed  [1. 3. 4.]
AB            [ 1.708  4.    12.292]
BA            [ 1.708  4.    12.292]`;
