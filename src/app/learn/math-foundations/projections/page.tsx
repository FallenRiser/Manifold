import Link from "next/link";
import { M, MathBlock } from "@/components/Math";
import { LessonHeader, Callout, Proof, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { PredictPrompt } from "@/components/PredictPrompt";
import { Worked } from "@/components/Worked";
import { Practice } from "@/components/Practice";
import { ShadowLab } from "@/components/labs/ShadowLab";
import { LINALG_SETUP } from "@/lib/runtimeSetup";
import { PROJECTION_PROBLEMS } from "@/content/math/projections";

export const metadata = {
  title: "Projections and idempotent matrices — Manifold",
  description:
    "The nearest point of a line, a plane or a column space is where you drop the perpendicular, and doing it twice changes nothing. Projection matrices, distances, eigenvalues 0 and 1, least squares and the centring matrix. A lab with shadows, four worked examples and a graded problem set.",
};

const LIME = "var(--c-fundamentals)";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const cell: React.CSSProperties = { padding: "7px 14px 7px 0", textAlign: "left", verticalAlign: "top" };
const line: React.CSSProperties = { borderBottom: "1px solid var(--border)" };
const r = String.raw;

export default function ProjectionsPage() {
  return (
    <article>
      <LessonHeader
        chips={[{ label: "Linear algebra", color: LIME }, { label: "Core idea", color: LIME }]}
        time="about 55 minutes, and the practice is most of it"
        title={<>Projections and idempotent matrices</>}
        intro={<>You stand in a field beside a straight road. Which point of it is closest to you, and how do you compute it? The same calculation fits a line through a thousand data points.</>}
      />

      <div className="lesson">
        <h2>Drop the perpendicular</h2>
        <p>
          Put the origin on the road, and let <M>{r`\mathbf a`}</M> be its direction. You stand at <M>{r`\mathbf b`}</M>. The nearest point of the road is the <M>{r`\mathbf p`}</M> from which the way
          to you stands at a right angle to it. Why that one? Take any other point <M>{r`\mathbf q`}</M> of the road. Then <M>{r`\mathbf b, \mathbf p, \mathbf q`}</M> form a triangle with its right angle
          at <M>{r`\mathbf p`}</M>. The way from <M>{r`\mathbf q`}</M> to you is the side opposite the right angle, and that&rsquo;s the longest one.
        </p>
        <p>
          Now <M>{r`\mathbf p`}</M> is some multiple <M>{r`\hat x\,\mathbf a`}</M>, and the <strong>error</strong> <M>{r`\mathbf e = \mathbf b - \mathbf p`}</M> has dot product 0 with{" "}
          <M>{r`\mathbf a`}</M>. So <M>{r`\mathbf a^\top\mathbf b - \hat x\,\mathbf a^\top\mathbf a = 0`}</M>:
        </p>
        <MathBlock>{r`\hat x = \frac{\mathbf a^\top\mathbf b}{\mathbf a^\top\mathbf a}, \qquad \mathbf p = \hat x\,\mathbf a.`}</MathBlock>
        <p>
          <M>{r`\mathbf p`}</M> is the <strong>projection</strong> of <M>{r`\mathbf b`}</M>, or its shadow. Write it as <M>{r`\mathbf a(\mathbf a^\top\mathbf b)/\mathbf a^\top\mathbf a`}</M> and regroup. Then
          it&rsquo;s a matrix times <M>{r`\mathbf b`}</M>:
        </p>
        <MathBlock>{r`\mathbf p = P\mathbf b, \qquad P = \frac{\mathbf a\mathbf a^\top}{\mathbf a^\top\mathbf a}.`}</MathBlock>
        <p>
          For <M>{r`\mathbf a = (1, 2)`}</M> that&rsquo;s <M>{r`P = \tfrac15\begin{pmatrix}1&2\\2&4\end{pmatrix}`}</M>. How long <M>{r`\mathbf a`}</M> is doesn&rsquo;t matter. With{" "}
          <M>{r`(2, 4)`}</M>, top and bottom both get 4 times as large.
        </p>

        <PredictPrompt
          accent={LIME}
          prompt={<>You may put <M>{r`\mathbf b`}</M> anywhere and turn the line any way you like. Can the shadow <M>{r`\mathbf p`}</M> be longer than <M>{r`\mathbf b`}</M> itself?</>}
          options={["Yes, if b is far away from the line", "Yes, if the line is steep", "No, at most as long", "No, always shorter"]}
          nudge="Locked in. Compare the two lengths in the lab, with the light straight across the line."
        />

        <LabFrame
          accent={LIME}
          tryThis={<>Slide q until it&rsquo;s as close to b as you can get. Then drag b, turn the line, and compare the two lengths. Press &ldquo;Project again&rdquo;. Last, switch to slanted light. What
            breaks, and what doesn&rsquo;t?</>}
          insight={<>With the light straight across, p is the closest point of the line and never longer than b. It&rsquo;s as long only if b is on the line. Slanted light breaks both. But in both kinds
            of light, projecting again moves nothing: <M>{r`P^2 = P`}</M>. What marks the straight one is that <M>P</M> is symmetric.</>}
        >
          <ShadowLab />
        </LabFrame>

        <h2>Onto a whole subspace</h2>
        <p>
          Let the subspace be spanned by the columns of <M>A</M>. Its points are <M>{r`A\mathbf x`}</M>. The same triangle shows that the error must stand at a right angle to it, so to every column:
        </p>
        <MathBlock>{r`A^\top(\mathbf b - A\hat{\mathbf x}) = \mathbf 0, \qquad \text{so} \quad A^\top A\,\hat{\mathbf x} = A^\top\mathbf b.`}</MathBlock>
        <p>If the columns are independent, <M>{r`A^\top A`}</M> has an inverse, and <M>{r`\mathbf p = A\hat{\mathbf x} = P\mathbf b`}</M> with</p>
        <MathBlock>{r`P = A(A^\top A)^{-1}A^\top.`}</MathBlock>
        <p>Don&rsquo;t split that inverse into <M>{r`A^{-1}`}</M> and <M>{r`(A^\top)^{-1}`}</M>. A tall <M>A</M> has none. Four things to know:</p>
        <ul>
          <li>
            <strong><Link href="/learn/math-foundations/orthogonal-matrices" style={link}>Orthonormal columns</Link></strong> make it short. Then <M>{r`Q^\top Q = I`}</M>, and{" "}
            <M>{r`P = QQ^\top`}</M>.
          </li>
          <li><strong>Perpendicular columns:</strong> add up the shadows on each of them. At any other angle, that&rsquo;s wrong.</li>
          <li><strong>Only the subspace counts.</strong> Any other basis of it gives the same <M>P</M>.</li>
          <li>
            <strong>This is least squares.</strong> The entries of <M>{r`\mathbf p`}</M> are the fitted values, and those of <M>{r`\mathbf e`}</M> the residuals. If <M>A</M> has a column of ones, the
            residuals add up to 0, because <M>{r`\mathbf e`}</M> is perpendicular to it.
          </li>
        </ul>

        <h2>What&rsquo;s left is a projection too</h2>
        <p>
          Split <M>{r`\mathbf b = P\mathbf b + (I - P)\mathbf b`}</M>. The second part is the error, and <M>{r`I - P`}</M> is the projection on everything perpendicular to the subspace. The two parts form a
          right angle, so <M>{r`\lVert\mathbf b\rVert^2 = \lVert\mathbf p\rVert^2 + \lVert\mathbf e\rVert^2`}</M>.
        </p>
        <p>
          Use that when the rest is the smaller part. A plane through the origin with the normal <M>{r`\mathbf n`}</M> leaves only one line. So take the part along <M>{r`\mathbf n`}</M> away:
        </p>
        <MathBlock>{r`P = I - \frac{\mathbf n\mathbf n^\top}{\mathbf n^\top\mathbf n}.`}</MathBlock>
        <p>
          A line or a plane that misses the origin isn&rsquo;t a subspace. Subtract one of its points first, project, and add the point again. For the plane <M>{r`\mathbf n^\top\mathbf x = d`}</M> that
          gives
        </p>
        <MathBlock>{r`\text{distance} = \frac{|\mathbf n^\top\mathbf b - d|}{\lVert\mathbf n\rVert}, \qquad \text{nearest point} = \mathbf b - \frac{\mathbf n^\top\mathbf b - d}{\mathbf n^\top\mathbf n}\,\mathbf n.`}</MathBlock>

        <h2>Two tests, and you need both</h2>
        <p>
          <M>{r`P^2 = P`}</M> says: whatever is already there stays. Such a matrix is called <strong>idempotent</strong>. A <strong>projection matrix</strong> also drops perpendiculars, and you see that from{" "}
          <M>{r`P^\top = P`}</M>. (The proof is below.)
        </p>
        <Callout color={LIME} title={<>Idempotent, but slanted</>}>
          <p>
            <M>{r`\begin{pmatrix}1&1\\0&0\end{pmatrix}`}</M> is equal to its square. It sends <M>{r`(1, 1)`}</M> to <M>{r`(2, 0)`}</M>. But the nearest point of the <M>x</M>-axis is{" "}
            <M>{r`(1, 0)`}</M>. The matrix isn&rsquo;t symmetric, and its light comes in at an angle.
          </p>
          <p style={{ marginBottom: 0 }}>
            Books differ here. Some call every idempotent matrix a projection, and the symmetric ones <em>orthogonal projections</em>. On this page, &ldquo;projection matrix&rdquo; always means the
            symmetric kind. And it&rsquo;s never an orthogonal <em>matrix</em>, except for <M>I</M>: shadows don&rsquo;t keep lengths.
          </p>
        </Callout>

        <h2>Only zeros and ones</h2>
        <p>
          Let <M>{r`P^2 = P`}</M> and <M>{r`P\mathbf x = \lambda\mathbf x`}</M>. Applying <M>P</M> again multiplies by <M>{r`\lambda`}</M> once more, and still nothing may change. So{" "}
          <M>{r`\lambda^2 = \lambda`}</M>, and every eigenvalue is 0 or 1. None of what follows needs symmetry:
        </p>
        <ul>
          <li><strong>1</strong> belongs to the vectors that stay. They&rsquo;re the column space. <strong>0</strong> belongs to those whose shadow is <M>{r`\mathbf 0`}</M>, the null space.</li>
          <li>
            Every <M>{r`\mathbf x`}</M> is <M>{r`P\mathbf x`}</M> plus <M>{r`\mathbf x - P\mathbf x`}</M>, one vector of each kind. So there are enough eigenvectors for a basis, and the trace counts the ones:{" "}
            <M>{r`\operatorname{rank}P = \operatorname{tr}P`}</M>.
          </li>
          <li>Unless <M>{r`P = I`}</M>, some <M>{r`\mathbf x`}</M> moves, and then <M>{r`\mathbf x - P\mathbf x`}</M> isn&rsquo;t <M>{r`\mathbf 0`}</M> but has the shadow <M>{r`\mathbf 0`}</M>. So <M>{r`\det P = 0`}</M>, and there&rsquo;s no inverse.</li>
          <li><M>{r`P^k = P`}</M> for every <M>{r`k \ge 1`}</M>.</li>
        </ul>
        <p>
          So a formula in <M>P</M> has to be worked out for the numbers 0 and 1 only. Take <M>{r`I - 2P`}</M>. It multiplies the null space by <M>{r`1 - 0 = 1`}</M> and the column space by{" "}
          <M>{r`1 - 2 = -1`}</M>. Both squares are 1, so <M>{r`(I - 2P)^2 = I`}</M>. In the same way, <M>{r`I + P`}</M> doubles what stays and leaves the rest alone.
        </p>

        <h2>Two projections at once</h2>
        <p>If <M>P</M> and <M>Q</M> are projection matrices, their sum, difference or product usually isn&rsquo;t one. Exactly these cases work:</p>
        <div style={{ overflowX: "auto", overflowY: "hidden", margin: "1.2rem 0" }}>
          <table style={{ borderCollapse: "collapse", fontSize: 14.5, minWidth: 480 }}>
            <thead><tr style={{ borderBottom: "2px solid var(--border-strong)" }}><th style={cell}>matrix</th><th style={cell}>if</th><th style={cell}>it projects on</th></tr></thead>
            <tbody>
              <tr style={line}><td style={cell}><M>{r`P + Q`}</M></td><td style={cell}><M>{r`PQ = 0`}</M>: the subspaces are perpendicular</td><td style={cell}>both together</td></tr>
              <tr style={line}><td style={cell}><M>{r`P - Q`}</M></td><td style={cell}><M>{r`PQ = Q`}</M>: <M>Q</M>&rsquo;s subspace lies in <M>P</M>&rsquo;s</td><td style={cell}>what <M>P</M> has beyond <M>Q</M></td></tr>
              <tr><td style={cell}><M>{r`PQ`}</M></td><td style={cell}><M>{r`PQ = QP`}</M></td><td style={cell}>what they share</td></tr>
            </tbody>
          </table>
        </div>
        <p>
          <M>{r`0`}</M> and <M>I</M> count as projection matrices too. For the sum of two matrices that are only idempotent, you need <M>{r`PQ = 0`}</M> and <M>{r`QP = 0`}</M>.
        </p>

        <h2>Taking away the mean</h2>
        <p>
          Let <M>{r`\mathbf 1`}</M> be the vector of ones, and project <M>n</M> data values <M>{r`\mathbf x`}</M> on its line. The number in front is{" "}
          <M>{r`\mathbf 1^\top\mathbf x/n`}</M>, the mean <M>{r`\bar x`}</M>. What&rsquo;s left are the deviations from the mean. The <strong>centring matrix</strong> does that:
        </p>
        <MathBlock>{r`H = I - \tfrac1n\mathbf 1\mathbf 1^\top, \qquad H\mathbf x = \mathbf x - \bar x\,\mathbf 1.`}</MathBlock>
        <p>
          It projects on the vectors whose entries add up to 0, so its rank is <M>{r`n - 1`}</M>. And since <M>{r`H = H^\top H`}</M>, it gives you the sum of squares that you know from the variance:
        </p>
        <MathBlock>{r`\mathbf x^\top H\mathbf x = \lVert H\mathbf x\rVert^2 = \sum_i(x_i - \bar x)^2.`}</MathBlock>
        <CodeBlock setup={LINALG_SETUP} fromScratch={codeProj} />
        <CodeOutput>{outProj}</CodeOutput>

        <h2>Four worked examples</h2>

        <Worked
          n={1}
          verify="2, 4, 4, 3"
          title="The nearest point on a line"
          technique="one number, then a multiple"
          given={<>Find the point nearest to <M>{r`\mathbf b = (4, 2, 5)`}</M> on the line through the origin and <M>{r`\mathbf a = (1, 2, 2)`}</M>. How far away is it?</>}
          read={<>The projection <M>{r`\mathbf p`}</M>, and the length of the error.</>}
          plan={<>Find <M>{r`\hat x`}</M>. You don&rsquo;t need the 3 by 3 matrix <M>P</M> for a single point.</>}
          steps={[
            { math: r`\hat x = \frac{4 + 4 + 10}{1 + 4 + 4} = 2`, why: <>Dot product over squared length.</> },
            { math: r`\mathbf p = 2\mathbf a = (2, 4, 4)`, why: <>The shadow.</> },
            { math: r`\mathbf e = \mathbf b - \mathbf p = (2, -2, 1), \qquad \lVert\mathbf e\rVert = 3`, why: <>The way from the line to <M>{r`\mathbf b`}</M>.</> },
          ]}
          answer={<><M>{r`(2, 4, 4)`}</M>, at the distance 3.</>}
          check={<>The right angle: <M>{r`2 - 4 + 2 = 0`}</M>. And the squares fit: <M>{r`16 + 4 + 25 = 45 = 36 + 9`}</M>.</>}
          trap={<>Dividing by the length of <M>{r`\mathbf a`}</M> instead of its square. That&rsquo;s right only if <M>{r`\mathbf a`}</M> has length 1.</>}
        />

        <Worked
          n={2}
          verify="2, 2, -1, 4"
          title="Two planes with the same normal"
          technique="take away the part along the normal"
          given={<>Project <M>{r`\mathbf b = (4, 1, 1)`}</M> on the plane <M>{r`2x - y + 2z = 0`}</M>. Then find the distance from <M>{r`\mathbf b`}</M> to the plane <M>{r`2x - y + 2z = -3`}</M>.</>}
          read={<>The first plane is a subspace, the second one isn&rsquo;t.</>}
          plan={<>The obvious route is to find two directions in the plane and compute <M>{r`A(A^\top A)^{-1}A^\top`}</M>. It&rsquo;s much shorter to subtract the part along the normal.</>}
          steps={[
            { math: r`\mathbf n = (2, -1, 2), \qquad \mathbf n^\top\mathbf b = 8 - 1 + 2 = 9, \qquad \mathbf n^\top\mathbf n = 9`, why: <>The normal is in the equation.</> },
            { math: r`\mathbf p = \mathbf b - \tfrac99\mathbf n = (2, 2, -1)`, why: <>What&rsquo;s left lies in the plane.</> },
            { math: r`\frac{|\mathbf n^\top\mathbf b - d|}{\lVert\mathbf n\rVert} = \frac{|9 + 3|}3 = 4`, why: <>The second plane, with <M>{r`d = -3`}</M>.</> },
          ]}
          answer={<><M>{r`(2, 2, -1)`}</M>, and the distance 4.</>}
          check={<><M>{r`\mathbf p`}</M> satisfies the first equation: <M>{r`4 - 2 - 2 = 0`}</M>. The origin is <M>{r`\tfrac33 = 1`}</M> away from the second plane, so the two planes are 1 apart. And{" "}
            <M>{r`\mathbf b`}</M> is 3 above the first: <M>{r`3 + 1 = 4`}</M>.</>}
          trap={<>Mixing up the two divisors. The distance divides by the length 3, and the nearest point by the squared length 9.</>}
        />

        <Worked
          n={3}
          verify="3, 7, 8"
          title="A 10 by 10 matrix without a single entry"
          technique="count zeros and ones"
          given={<><M>A</M> has 10 rows and 3 independent columns, and <M>{r`P = A(A^\top A)^{-1}A^\top`}</M>. Find the rank of <M>P</M>, the rank of <M>{r`I - P`}</M>, and{" "}
            <M>{r`\det(I + P)`}</M>.</>}
          read={<>You don&rsquo;t know <M>A</M>, so the answers can depend on the sizes alone.</>}
          plan={<><M>P</M> projects on the span of the columns. Find out how often each eigenvalue appears.</>}
          steps={[
            { math: r`P^2 = A(A^\top A)^{-1}\,(A^\top A)\,(A^\top A)^{-1}A^\top = P`, why: <>The bracket in the middle cancels one of the inverses.</> },
            { math: r`\operatorname{rank}P = 3, \qquad \operatorname{rank}(I - P) = 10 - 3 = 7`, why: <>The span has dimension 3, and what&rsquo;s left has 7. So 1 appears three times and 0 seven times.</> },
            { math: r`\det(I + P) = 2^3 \cdot 1^7 = 8`, why: <><M>{r`I + P`}</M> has the eigenvalues <M>{r`1 + 1`}</M> and <M>{r`1 + 0`}</M>.</> },
          ]}
          answer={<>3, 7 and 8.</>}
          check={<>Move <M>A</M> to the other end inside the trace: <M>{r`\operatorname{tr}P = \operatorname{tr}\big((A^\top A)^{-1}A^\top A\big) = 3`}</M>, the trace of a 3 by 3 matrix <M>I</M>.</>}
          trap={<>&ldquo;Simplifying&rdquo; <M>{r`(A^\top A)^{-1}`}</M> to <M>{r`A^{-1}(A^\top)^{-1}`}</M>. Then <M>P</M> would be <M>I</M>, and three columns would reach all 10 dimensions.</>}
        />

        <Worked
          n={4}
          verify="2, 3, 4, 6"
          title="A best line in one step"
          technique="project on the error instead"
          given={<>Fit <M>{r`y = c + mx`}</M> to the points <M>{r`(1, 1), (2, 5), (3, 3)`}</M> by least squares. What are the three fitted values? What do the squared residuals add up to?</>}
          read={<>Project <M>{r`\mathbf y = (1, 5, 3)`}</M> on the span of <M>{r`(1, 1, 1)`}</M> and <M>{r`(1, 2, 3)`}</M>.</>}
          plan={<>That span is a plane in space, so only one direction is left for the error. Find it, and take the part along it away.</>}
          steps={[
            { math: r`\mathbf n = (1, -2, 1)`, why: <>It has dot product 0 with <M>{r`(1, 1, 1)`}</M> and with <M>{r`(1, 2, 3)`}</M>.</> },
            { math: r`\frac{\mathbf n^\top\mathbf y}{\mathbf n^\top\mathbf n} = \frac{1 - 10 + 3}6 = -1, \qquad \mathbf e = -\mathbf n = (-1, 2, -1)`, why: <>The residuals.</> },
            { math: r`\mathbf p = \mathbf y - \mathbf e = (2, 3, 4), \qquad 1 + 4 + 1 = 6`, why: <>The fitted values, and the sum of the squares.</> },
          ]}
          answer={<>2, 3 and 4, and 6.</>}
          check={<>The fitted values lie on the line <M>{r`y = 1 + x`}</M>. And the residuals add up to 0, as they must with a constant in the model.</>}
          trap={<>Building the 3 by 3 matrix <M>P</M> from <M>{r`A(A^\top A)^{-1}A^\top`}</M>. It works, but you&rsquo;d invert a matrix and fill in nine entries to use them once.</>}
        />

        <Proof title="the two tests are enough, and when a sum is one again" color={LIME}>
          <p>
            <strong>Symmetric and idempotent means perpendicular.</strong> Every point of the column space is some <M>{r`P\mathbf y`}</M>. Its dot product with the error <M>{r`\mathbf x - P\mathbf x`}</M> is
          </p>
          <MathBlock>{r`(P\mathbf y)^\top(\mathbf x - P\mathbf x) = \mathbf y^\top P^\top(I - P)\,\mathbf x.`}</MathBlock>
          <p>
            If <M>{r`P^\top = P`}</M> and <M>{r`P^2 = P`}</M>, then <M>{r`P^\top(I - P) = P - P^2 = 0`}</M>. So the error is perpendicular to the whole column space, and <M>{r`P\mathbf x`}</M> is the nearest
            point.
          </p>
          <p>
            <strong>And the other way round.</strong> If the error is always perpendicular, the right side is 0 for all <M>{r`\mathbf x`}</M> and <M>{r`\mathbf y`}</M>. So{" "}
            <M>{r`P^\top(I - P) = 0`}</M>, which says <M>{r`P^\top = P^\top P`}</M>. The matrix <M>{r`P^\top P`}</M> is symmetric. So <M>{r`P^\top`}</M> is too, and <M>{r`P = P^\top`}</M>. Put that in,
            and you have <M>{r`P = P^2`}</M>.
          </p>
          <p>
            <strong>Sums.</strong> Let <M>P</M> and <M>Q</M> be idempotent. Then <M>{r`(P + Q)^2 = P + PQ + QP + Q`}</M>, so <M>{r`P + Q`}</M> is idempotent exactly when{" "}
            <M>{r`PQ + QP = 0`}</M>. Multiply that by <M>P</M>, once from the left and once from the right:
          </p>
          <MathBlock>{r`PQ + PQP = 0, \qquad PQP + QP = 0.`}</MathBlock>
          <p>
            So <M>{r`PQ = QP`}</M>. Together with <M>{r`PQ + QP = 0`}</M> both are 0. If <M>P</M> and <M>Q</M> are symmetric, one of the two is enough, because{" "}
            <M>{r`QP = (PQ)^\top`}</M>.
          </p>
          <p>
            <strong>Differences.</strong> <M>{r`P - Q`}</M> is idempotent exactly when <M>{r`I - (P - Q) = (I - P) + Q`}</M> is. That&rsquo;s a sum, so the condition is <M>{r`(I - P)Q = 0`}</M> and{" "}
            <M>{r`Q(I - P) = 0`}</M>. In other words, <M>{r`PQ = Q = QP`}</M>.
          </p>
          <p>
            <strong>Products.</strong> A projection matrix is symmetric, and <M>{r`(PQ)^\top = QP`}</M>. So <M>{r`PQ`}</M> can only be one if <M>{r`PQ = QP`}</M>. And that&rsquo;s enough:{" "}
            <M>{r`PQPQ = P^2Q^2 = PQ`}</M>.
          </p>
        </Proof>

        <h2>What the third band is testing</h2>
        <p>Recognising a projection that nobody calls by its name. Look for a squared distance to make small, or for something that changes nothing the second time.</p>
        <Practice accent={LIME} problems={PROJECTION_PROBLEMS} />

        <PrevNext
          prev={{ href: "/learn/math-foundations/orthogonal-matrices", label: <>← Orthogonal matrices and rotations</> }}
          next={{ href: "/learn/math-foundations/spd-matrices", label: <>Next up · Quadratic forms →</> }}
        />
        <p style={{ fontSize: 14.5, color: "var(--muted)" }}>
          Where this leads: the predictions of a linear regression are <M>{r`P\mathbf y`}</M>. The diagonal of <M>P</M> says how strongly each data point pulls on its own prediction. That&rsquo;s{" "}
          <Link href="/learn/linear-regression/outliers-leverage-influence" style={link}>its leverage</Link>, and leverages add up to the number of columns.
        </p>
      </div>
    </article>
  );
}

const codeProj = `def onto(A):
    "the matrix that drops a perpendicular on the span of the columns of A"
    A = np.array(A, float)
    return A @ np.linalg.solve(A.T @ A, A.T)

show = lambda v: np.round(v, 4) + 0.0

x = np.array([0, 1, 2, 3])
y = np.array([1, 1, 3, 7])
A = np.column_stack([np.ones(4), x])                        # c + m*x reaches the span of these two
P = onto(A)
fitted = P @ y
print("fitted    ", show(fitted))
print("residuals ", show(y - fitted), " sum", show((y - fitted).sum()))
print("once more ", show(P @ fitted))
print("P*P == P: ", np.allclose(P @ P, P), "  symmetric:", np.allclose(P, P.T))
print("trace     ", show(np.trace(P)), "  eigenvalues", show(np.linalg.eigvalsh(P)))
print("another basis, same P:", np.allclose(onto(A @ [[1, 2], [1, 3]]), P), "\\n")

S, b = np.array([[1, 1], [0, 0]]), np.array([1, 1])         # idempotent, but slanted
print("S*S == S: ", np.allclose(S @ S, S), "  symmetric:", np.allclose(S, S.T))
print("S b =", S @ b, "  distance", show(np.linalg.norm(b - S @ b)))
near = onto([[1], [0]]) @ b
print("nearest =", near, " distance", show(np.linalg.norm(b - near)))`;

const outProj = `fitted     [0. 2. 4. 6.]
residuals  [ 1. -1. -1.  1.]  sum 0.0
once more  [0. 2. 4. 6.]
P*P == P:  True   symmetric: True
trace      2.0   eigenvalues [0. 0. 1. 1.]
another basis, same P: True 

S*S == S:  True   symmetric: False
S b = [2 0]   distance 1.4142
nearest = [1. 0.]  distance 1.0`;
