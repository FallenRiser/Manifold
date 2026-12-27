import Link from "next/link";
import { M, MathBlock } from "@/components/Math";
import { LessonHeader, Callout, Proof, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { PredictPrompt } from "@/components/PredictPrompt";
import { Worked } from "@/components/Worked";
import { Practice } from "@/components/Practice";
import { QuadraticFormLab } from "@/components/labs/QuadraticFormLab";
import { LINALG_SETUP } from "@/lib/runtimeSetup";
import { QUADRATIC_PROBLEMS } from "@/content/math/quadraticForms";

export const metadata = {
  title: "Quadratic forms — Manifold",
  description:
    "A quadratic form is a landscape: a bowl, a trough, a dome or a saddle. Write one as a symmetric matrix, tell positive definite from semidefinite and indefinite by eigenvalues, minors or completing the square, and find its highest and lowest point on a circle. A lab, four worked examples and a graded problem set.",
};

const LIME = "var(--c-fundamentals)";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const cell: React.CSSProperties = { textAlign: "left", padding: "7px 16px 7px 0", verticalAlign: "top" };
const line: React.CSSProperties = { borderBottom: "1px solid var(--border)" };
const r = String.raw;

export default function QuadraticFormsPage() {
  return (
    <article>
      <LessonHeader
        chips={["Linear algebra", "Core idea"]}
        title={<>Quadratic forms</>}
        intro={<>On a mountain pass you stand at the lowest point of the ridge and the highest point of the road, both at once. How can a formula tell you that it&rsquo;s a pass?</>}
      />

      <div className="lesson">
        <h2>Every term has degree two</h2>
        <p>Take a formula made only of squares and products of the unknowns. No <M>x</M> by itself, and no constant:</p>
        <MathBlock>{r`q(x, y) = 5x^2 + 4xy + 2y^2.`}</MathBlock>
        <p>
          That&rsquo;s a <strong>quadratic form</strong>. Read it as a landscape: <M>q</M> is the height above the point <M>{r`(x, y)`}</M>. At the origin the height is 0. Go to any point,
          and then twice as far in the same direction: you&rsquo;re four times as high, because both factors of every term have doubled. So each way out from the origin leads up, or down, or stays level, and it
          never changes its mind. If it isn&rsquo;t level everywhere, you get one of these five landscapes:
        </p>
        <Landscapes />
        <ul>
          <li><strong>Positive definite:</strong> <M>{r`q(\mathbf x) > 0`}</M> for every <M>{r`\mathbf x \ne \mathbf 0`}</M>. That&rsquo;s the bowl.</li>
          <li>
            <strong>Positive semidefinite:</strong> <M>{r`q(\mathbf x) \ge 0`}</M> everywhere, and points away from the origin may have height 0 too, like the dark line in the trough. Every bowl counts as well.
          </li>
          <li><strong>Negative definite</strong> and <strong>negative semidefinite:</strong> the same upside down, a dome and a ridge.</li>
          <li><strong>Indefinite:</strong> above 0 in some places and below 0 in others. That&rsquo;s the saddle, and the mountain pass.</li>
        </ul>

        <h2>The matrix behind it is symmetric</h2>
        <p>
          Every quadratic form is <M>{r`\mathbf x^\top A\mathbf x`}</M> for some matrix <M>A</M>. The squares go on the diagonal. The mixed term is made in two places, as <M>{r`a_{12}xy`}</M> and as{" "}
          <M>{r`a_{21}yx`}</M>, so give each of them <strong>half</strong>:
        </p>
        <MathBlock>{r`5x^2 + 4xy + 2y^2 = \begin{pmatrix}x&y\end{pmatrix}\begin{pmatrix}5&2\\2&2\end{pmatrix}\begin{pmatrix}x\\y\end{pmatrix}.`}</MathBlock>
        <p>
          With three unknowns, <M>{r`-6xz`}</M> puts −3 in row 1, column 3 and another −3 in row 3, column 1. Splitting 4 into 4 and 0 would give the same form. But only the equal split is symmetric,
          and a symmetric matrix has real eigenvalues and perpendicular eigenvectors to work with. So replace any other matrix <M>B</M> by its symmetric part{" "}
          <M>{r`\tfrac12(B + B^\top)`}</M>. The skew-symmetric rest contributes 0 to the form.
        </p>

        <PredictPrompt
          accent={LIME}
          prompt={<>In <M>{r`x^2 + 4xy + y^2`}</M> every number is positive. Which landscape is it?</>}
          options={["A bowl", "A trough", "A saddle", "It depends on the point"]}
          nudge="Locked in. In the lab, set a = 1, b = 2 and c = 1."
        />

        <LabFrame
          accent={LIME}
          tryThis={<>You&rsquo;re looking at the landscape from above, and each curve joins points of equal height. After your guess, set <M>{r`a = 4`}</M> and <M>{r`c = 1`}</M> and raise <M>b</M> from
            0. At which <M>b</M> does the bowl break, and into what? Then look for a bowl with a negative <M>a</M>.</>}
          insight={<>At <M>{r`b = 2`}</M> the smaller eigenvalue reaches 0 and the ellipses open up into parallel lines. One step further and it&rsquo;s a saddle, though <M>a</M> and <M>c</M> are the
            same as before. A bowl with a negative <M>a</M> doesn&rsquo;t exist: <M>a</M> is the height at the point <M>{r`(1, 0)`}</M>.</>}
        >
          <QuadraticFormLab />
        </LabFrame>

        <h2>The eigenvalues name the landscape</h2>
        <p>
          A symmetric matrix has <Link href="/learn/math-foundations/diagonalisation" style={link}>perpendicular eigenvectors</Link>. Use them as the new axes, and let <M>{r`y_1`}</M> and{" "}
          <M>{r`y_2`}</M> be the coordinates along them. The mixed term is gone:
        </p>
        <MathBlock>{r`\mathbf x^\top A\mathbf x = \lambda_1y_1^2 + \lambda_2y_2^2.`}</MathBlock>
        <p>Now the signs of the eigenvalues tell you everything about the shape:</p>
        <div style={{ overflowX: "auto", overflowY: "hidden", margin: "1.2rem 0" }}>
          <table style={{ borderCollapse: "collapse", fontSize: 15, minWidth: 470 }}>
            <thead><tr style={{ borderBottom: "2px solid var(--border-strong)" }}><th style={cell}>eigenvalues</th><th style={cell}>name</th><th style={cell}>landscape</th><th style={cell}>points at height 1</th></tr></thead>
            <tbody>
              <tr style={line}><td style={cell}>both positive</td><td style={cell}>positive definite</td><td style={cell}>bowl</td><td style={cell}>an ellipse</td></tr>
              <tr style={line}><td style={cell}>one positive, one 0</td><td style={cell}>positive semidefinite</td><td style={cell}>trough</td><td style={cell}>two parallel lines</td></tr>
              <tr style={line}><td style={cell}>one of each sign</td><td style={cell}>indefinite</td><td style={cell}>saddle</td><td style={cell}>a hyperbola</td></tr>
              <tr style={line}><td style={cell}>one negative, one 0</td><td style={cell}>negative semidefinite</td><td style={cell}>ridge</td><td style={cell}>none</td></tr>
              <tr><td style={cell}>both negative</td><td style={cell}>negative definite</td><td style={cell}>dome</td><td style={cell}>none</td></tr>
            </tbody>
          </table>
        </div>
        <p>
          The dome and the ridge have such curves at height −1. A saddle has height 0 along two lines that cross at the origin. In more dimensions the names work the same way: all positive, none negative,
          some of each.
        </p>
        <p>
          <strong>How big is the ellipse?</strong> In the example the eigenvalues are 6 and 1, so height 1 means <M>{r`6y_1^2 + y_2^2 = 1`}</M>. The half-axes are{" "}
          <M>{r`\tfrac1{\sqrt6}`}</M> and 1, in general <M>{r`\tfrac1{\sqrt{\lambda}}`}</M>, and at height <M>h</M> they&rsquo;re <M>{r`\sqrt{h/\lambda}`}</M>. The <em>large</em> eigenvalue belongs to the <em>short</em> axis, because that way is steeper.
        </p>
        <p>
          <strong>How high does it get on the unit circle?</strong> There <M>{r`y_1^2 + y_2^2 = 1`}</M>, so the height is an average of <M>{r`\lambda_1`}</M> and <M>{r`\lambda_2`}</M>. The largest value is
          the largest eigenvalue, reached at its eigenvector, and the same goes for the smallest. At distance <M>r</M> from the origin everything is <M>{r`r^2`}</M> times as high. So for every{" "}
          <M>{r`\mathbf x \ne \mathbf 0`}</M>:
        </p>
        <MathBlock>{r`\lambda_{\min} \;\le\; \frac{\mathbf x^\top A\mathbf x}{\mathbf x^\top\mathbf x} \;\le\; \lambda_{\max}.`}</MathBlock>

        <h2>For the name, signs are enough</h2>
        <p>The eigenvalues of a 3 by 3 matrix can be ugly numbers. Their signs are easier to get, in three ways.</p>
        <p>
          <strong>1. Look at the diagonal.</strong> <M>{r`a_{ii}`}</M> is the height at the end of the <M>i</M>-th unit vector. In a positive definite matrix all of them are positive. Also{" "}
          <M>{r`a_{ij}^2 < a_{ii}a_{jj}`}</M> for every pair, because the form stays a bowl if you set all the other unknowns to 0. From 3 by 3 on, these two can only rule a
          matrix out. With 4 on the diagonal and −3 everywhere else it passes both, and at <M>{r`(1, 1, 1)`}</M> the height is <M>{r`12 - 18 = -6`}</M>.
        </p>
        <p>
          <strong>2. Leading minors.</strong> Take the determinants <M>{r`d_1, d_2, d_3, \dots`}</M> of the upper left corners.
        </p>
        <ul>
          <li>Positive definite: all of them are positive.</li>
          <li>
            Negative definite: the signs go <M>{r`-, +, -, +`}</M> and so on. That&rsquo;s the first rule for <M>{r`-A`}</M>, because turning all signs round multiplies a <M>k</M> by <M>k</M> determinant
            by <M>{r`(-1)^k`}</M>.
          </li>
        </ul>
        <p>
          Both are exact: a symmetric matrix that passes has the name, and one that fails doesn&rsquo;t. For 2 by 2 you see everything at a glance. If <M>{r`\det A > 0`}</M>, it&rsquo;s a bowl or a dome, and the sign of the upper left entry says which. If{" "}
          <M>{r`\det A < 0`}</M>, it&rsquo;s a saddle. If <M>{r`\det A = 0`}</M>, some direction is flat, so it&rsquo;s a trough or a ridge (or <M>{r`A = 0`}</M>).
        </p>
        <p>
          <strong>3. Complete the square.</strong> Collect everything that contains <M>x</M> in one square, then go on with the rest:
        </p>
        <MathBlock>{r`5x^2 + 4xy + 2y^2 = 5\left(x + \tfrac25y\right)^2 + \tfrac65y^2.`}</MathBlock>
        <p>
          The numbers in front, 5 and <M>{r`\tfrac65`}</M>, are the pivots of elimination. They aren&rsquo;t the eigenvalues, but there are <strong>as many plus signs as positive eigenvalues, and as many
          minus signs as negative ones</strong>. The brackets must be independent for that. Here they are, since each square starts with a new unknown. If there&rsquo;s no square to begin with, make one: <M>{r`xy = \tfrac14(x + y)^2 - \tfrac14(x - y)^2`}</M>.
        </p>
        <p>
          <strong>Semidefinite needs more care.</strong> <M>{r`d_k \ge 0`}</M> isn&rsquo;t enough: <M>{r`\begin{pmatrix}0&0\\0&-1\end{pmatrix}`}</M> has <M>{r`d_1 = d_2 = 0`}</M>, and its form is{" "}
          <M>{r`-y^2`}</M>. Here you need <em>all principal minors</em>: choose any rows, keep the same columns, take the determinant. The matrix is positive semidefinite exactly when none of them is
          negative. In the example, row 2 by itself gives −1. For negative semidefinite, test <M>{r`-A`}</M>.
        </p>

        <Callout color={LIME} title={<>Positive entries, a positive determinant, positive definite</>}>
          <p>These are three different things.</p>
          <ul style={{ marginBottom: 0 }}>
            <li><M>{r`\begin{pmatrix}1&2\\2&1\end{pmatrix}`}</M> has only positive entries, and at <M>{r`(1, -1)`}</M> its form is −2.</li>
            <li><M>{r`\begin{pmatrix}-1&0\\0&-1\end{pmatrix}`}</M> has determinant 1, and it&rsquo;s a dome.</li>
            <li><M>{r`\begin{pmatrix}2&-1\\-1&2\end{pmatrix}`}</M> has negative entries, and it&rsquo;s positive definite.</li>
            <li><M>{r`\begin{pmatrix}1&4\\0&1\end{pmatrix}`}</M> has the eigenvalues 1 and 1, but it isn&rsquo;t symmetric. Its form is the one from the first line. So take the symmetric part before you test
              anything.</li>
          </ul>
        </Callout>

        <h2>Squared lengths make bowls</h2>
        <p>For any matrix <M>A</M>, of any shape, the matrix <M>{r`A^\top A`}</M> has the form</p>
        <MathBlock>{r`\mathbf x^\top A^\top A\,\mathbf x = (A\mathbf x)^\top(A\mathbf x) = |A\mathbf x|^2 \ge 0.`}</MathBlock>
        <p>
          So <M>{r`A^\top A`}</M> is always positive semidefinite. The height is 0 only where <M>{r`A\mathbf x = \mathbf 0`}</M>, so it&rsquo;s positive definite exactly when the columns of <M>A</M> are
          independent. And a positive definite matrix stays one if you
        </p>
        <ul>
          <li><strong>add</strong> another one, or a semidefinite one, since the heights add up</li>
          <li><strong>invert</strong> it: the eigenvalues <M>{r`\tfrac1\lambda`}</M> have the same signs</li>
          <li>
            <strong>wrap</strong> it as <M>{r`B^\top AB`}</M>, if the columns of <M>B</M> are independent. The height is <M>{r`(B\mathbf x)^\top A(B\mathbf x)`}</M>. For any other <M>B</M> it&rsquo;s still
            semidefinite.
          </li>
        </ul>
        <p>Differences don&rsquo;t work, and neither do products: <M>{r`AB`}</M> usually isn&rsquo;t even symmetric.</p>

        <h2>Machine learning is full of them</h2>
        <ul>
          <li>
            <strong>Covariance matrices</strong> are positive semidefinite. <M>{r`\mathbf x^\top\Sigma\,\mathbf x`}</M> is the variance of a mixture of the features, with the weights{" "}
            <M>{r`\mathbf x`}</M>, and a variance is never negative. The <Link href="/learn/pca/centering-and-covariance" style={link}>ellipse round a cloud of points</Link> comes from such a form.
          </li>
          <li>
            <strong>Kernel matrices</strong> hold the dot products of all pairs of data points, often after new features were added. So they&rsquo;re of the type <M>{r`A^\top A`}</M>. That&rsquo;s why{" "}
            <Link href="/learn/kernel-ridge-regression" style={link}>kernel methods</Link> only accept functions that give positive semidefinite matrices.
          </li>
          <li>
            <strong>Minimum, maximum or neither?</strong> Suppose both <Link href="/learn/math-foundations/gradients" style={link}>partial derivatives</Link> of <M>{r`f(x, y)`}</M> are 0 at a point. Around
            it, <M>f</M> looks like a constant plus half the form of its second derivatives (<M>{r`f_{xy}`}</M> means first in <M>x</M>, then in <M>y</M>):
          </li>
        </ul>
        <MathBlock>{r`H = \begin{pmatrix}f_{xx}&f_{xy}\\f_{xy}&f_{yy}\end{pmatrix}.`}</MathBlock>
        <p>
          A bowl means a local minimum, a dome a local maximum, and a saddle neither. If <M>H</M> is semidefinite and not definite, you don&rsquo;t know yet: <M>{r`x^2 + y^4`}</M> and{" "}
          <M>{r`x^2 - y^4`}</M> have the same <M>H</M> at the origin, and only the first has a minimum there. A loss whose <M>H</M> is positive semidefinite <em>everywhere</em> is{" "}
          <Link href="/learn/math-foundations/convexity" style={link}>convex</Link>, so every valley is the deepest one.
        </p>

        <p>
          Four forms, looked at in three ways: their pivots, their eigenvalues, and their height at 1,800 points of the unit circle.
        </p>
        <CodeBlock setup={LINALG_SETUP} fromScratch={codeQuad} />
        <CodeOutput>{outQuad}</CodeOutput>
        <p>Pivots and eigenvalues are different numbers with the same signs. And 1800 directions tried one by one find nothing outside the eigenvalues.</p>

        <h2>Four worked examples</h2>

        <Worked
          n={1}
          verify="2, 2, 7"
          title="From the formula to the name"
          technique="halve the mixed term, then trace and determinant"
          given={<><M>{r`q(x, y) = 6x^2 + 4xy + 3y^2`}</M>. Which number stands off the diagonal of its symmetric matrix? What are the eigenvalues, smaller one first?</>}
          read={<>Matrix first. Its eigenvalues give the landscape.</>}
          plan={<>For 2 by 2, the trace is the sum of the eigenvalues and the determinant is their product.</>}
          steps={[
            { do: <>The numbers in front of the squares go on the diagonal: 6 and 3.</> },
            { do: <>The mixed term <M>{r`4xy`}</M> is made in two places, as <M>{r`xy`}</M> and as <M>{r`yx`}</M>. Give each of them half.</>, math: r`A = \begin{pmatrix}6&2\\2&3\end{pmatrix}` },
            { do: <>The eigenvalues add up to the trace, and multiply to the determinant.</>, math: r`6 + 3 = 9, \qquad 6 \cdot 3 - 2 \cdot 2 = 14` },
            { do: <>Which two numbers have the sum 9 and the product 14? That’s 2 and 7.</>, why: <>Both are positive, so the form is positive definite: a bowl.</> },
          ]}
          answer={<>2, and the eigenvalues 2 and 7.</>}
          check={<>Complete the square: <M>{r`6(x + \tfrac13y)^2 + \tfrac73y^2`}</M>. Two plus signs.</>}
          trap={<>Writing 4 in both places. That&rsquo;s the matrix of <M>{r`6x^2 + 8xy + 3y^2`}</M>.</>}
        />

        <Worked
          n={2}
          verify="7/25, 1"
          title="Which correlations are possible?"
          technique="a parameter: minors instead of eigenvalues"
          given={<>Three measurements each have variance 1. The first and the second have covariance <M>{r`\tfrac45`}</M>, and so have the second and the third. Which covariances <M>c</M> between the
            first and the third are possible? Give the smallest and the largest.</>}
          read={<>The covariance matrix <M>{r`\begin{pmatrix}1&\frac45&c\\\frac45&1&\frac45\\c&\frac45&1\end{pmatrix}`}</M> must be positive semidefinite.</>}
          plan={<>The eigenvalues would be the roots of a cubic with a letter in it. Principal minors are only determinants. It has to be all of them, because 0 is allowed here.</>}
          steps={[
            { do: <>A covariance matrix must be positive semidefinite. So none of its principal minors may be negative. Go through them.</> },
            { do: <>One row at a time, you get the diagonal: 1, 1 and 1. These are fine.</> },
            { do: <>Two rows at a time. Rows 1 and 2, and rows 2 and 3, give the same.</>, math: r`1 \cdot 1 - \tfrac45 \cdot \tfrac45 = \tfrac{9}{25}` },
            { do: <>Rows 1 and 3 give the first condition.</>, math: r`1 - c^2 \ge 0 \;\Rightarrow\; -1 \le c \le 1` },
            { do: <>All three rows. Work out the determinant along the first row.</>, math: r`1\left(1 - \tfrac{16}{25}\right) - \tfrac45\left(\tfrac45 - \tfrac45c\right) + c\left(\tfrac{16}{25} - c\right)` },
            { do: <>Multiply out, and collect.</>, math: r`\tfrac{9}{25} - \tfrac{16}{25} + \tfrac{16}{25}c + \tfrac{16}{25}c - c^2 = -\tfrac{7}{25} + \tfrac{32}{25}c - c^2` },
            { do: <>That must not be negative. Multiply by −25, and the sign turns round.</>, math: r`25c^2 - 32c + 7 \le 0` },
            { do: <>Factor it.</>, math: r`(25c - 7)(c - 1) \le 0` },
            { do: <>A product is negative between its two zeros, and 0 at them.</>, math: r`\tfrac{7}{25} \le c \le 1` },
          ]}
          answer={<>From <M>{r`\tfrac7{25}`}</M> to 1.</>}
          check={<><M>{r`c = 1`}</M> means that the first and the third are the same measurement, and that fits. At the other end, think of unit vectors: each has <M>{r`\tfrac45`}</M> in the direction of the
            second and <M>{r`\tfrac35`}</M> across, on opposite sides. That gives <M>{r`\tfrac{16}{25} - \tfrac9{25}`}</M>.</>}
          trap={<>Believing that any numbers between −1 and 1 will do. Two strong correlations force a third.</>}
        />

        <Worked
          n={3}
          verify="9, 54, 2"
          title="Highest and lowest point on a circle"
          technique="eigenvalues times the squared radius"
          given={<>Find the smallest and the largest value of <M>{r`2x^2 + 4xy + 5y^2`}</M> on the circle <M>{r`x^2 + y^2 = 9`}</M>. On which line <M>{r`y = mx`}</M> is the largest one reached? Give the{" "}
            <M>m</M>.</>}
          read={<>A form on a circle round the origin, with radius 3.</>}
          plan={<>Eigenvalues give the unit circle. Radius 3 makes everything 9 times as high.</>}
          parts={[
            {
              title: <>The smallest and the largest value</>,
              steps: [
                { do: <>Write down the matrix. Half of the 4 goes to each side.</>, math: r`A = \begin{pmatrix}2&2\\2&5\end{pmatrix}` },
                { do: <>Its eigenvalues have the sum 7 and the product <M>{r`10 - 4 = 6`}</M>. That’s 1 and 6.</> },
                { do: <>On the circle with radius 1, the form runs from 1 to 6.</> },
                { do: <>Here <M>{r`x^2 + y^2 = 9`}</M>, so the radius is 3. Every term has degree two, so everything is <M>{r`3^2 = 9`}</M> times as large.</>, math: r`9 \cdot 1 = 9, \qquad 9 \cdot 6 = 54` },
              ],
              so: <>9 and 54</>,
            },
            {
              title: <>Where the largest value is</>,
              steps: [
                { do: <>It lies along the eigenvector for 6. Subtract 6 from the diagonal.</>, math: r`A - 6I = \begin{pmatrix}-4&2\\2&-1\end{pmatrix}` },
                { do: <>The first row says</>, math: r`-4x + 2y = 0 \;\Rightarrow\; y = 2x` },
              ],
              so: <><M>{r`m = 2`}</M></>,
            },
          ]}
          answer={<>9 and 54, and <M>{r`m = 2`}</M>.</>}
          check={<>At <M>{r`(1, 2)`}</M> the form is <M>{r`2 + 8 + 20 = 30`}</M>, and <M>{r`|\mathbf x|^2 = 5`}</M>. The ratio is 6.</>}
          trap={<>Multiplying by 3 instead of 9. The form has degree two.</>}
        />

        <Worked
          n={4}
          verify="1, 2"
          title="No squares at all"
          technique="make squares, then count signs"
          given={<>How many positive and how many negative eigenvalues does the matrix of <M>{r`xy + yz + zx`}</M> have?</>}
          read={<>Only signs are asked for, not the eigenvalues themselves.</>}
          plan={<>There&rsquo;s no square to complete. The product <M>{r`xy`}</M> turns into squares with <M>{r`x = u + v`}</M> and <M>{r`y = u - v`}</M>.</>}
          steps={[
            { do: <>There’s no square to begin with, so make one. Replace <M>{r`x`}</M> and <M>{r`y`}</M> by a sum and a difference.</>, math: r`x = u + v, \qquad y = u - v` },
            { do: <>Then the first product becomes a difference of squares.</>, math: r`xy = (u + v)(u - v) = u^2 - v^2` },
            { do: <>The other two share a <M>{r`z`}</M>.</>, math: r`yz + zx = (x + y)\,z = 2uz` },
            { do: <>Put them together.</>, math: r`u^2 + 2uz - v^2` },
            { do: <>Now complete the square for <M>{r`u`}</M>.</>, math: r`u^2 + 2uz = (u + z)^2 - z^2` },
            { do: <>So the whole form is</>, math: r`(u + z)^2 - z^2 - v^2` },
            { do: <>The three brackets <M>{r`u + z`}</M>, <M>{r`z`}</M> and <M>{r`v`}</M> are independent. So you may count the signs: one plus, two minus.</> },
          ]}
          answer={<>1 positive and 2 negative.</>}
          check={<>The matrix has <M>{r`\tfrac12`}</M> everywhere off the diagonal. Each row adds up to 1, so 1 is an eigenvalue. Add <M>{r`\tfrac12I`}</M>, and every entry is <M>{r`\tfrac12`}</M>. That has rank 1, so{" "}
            <M>{r`-\tfrac12`}</M> is an eigenvalue twice.</>}
          trap={<>Writing <M>{r`\tfrac12\left((x + y + z)^2 - x^2 - y^2 - z^2\right)`}</M> and counting three minus signs. It&rsquo;s correct, but four squares in three unknowns depend on each other, and
            then counting means nothing.</>}
        />

        <Proof title="why the range ends at the eigenvalues, and why minors and signs can be trusted" color={LIME}>
          <p>
            <strong>The range.</strong> Write <M>{r`A = Q\Lambda Q^\top`}</M> with orthonormal eigenvectors in <M>Q</M>, and put <M>{r`\mathbf y = Q^\top\mathbf x`}</M>. Then
          </p>
          <MathBlock>{r`\mathbf x^\top A\mathbf x = \mathbf y^\top\Lambda\mathbf y = \sum_i \lambda_iy_i^2, \qquad \sum_i y_i^2 = |\mathbf y|^2 = |\mathbf x|^2.`}</MathBlock>
          <p>
            Replace every <M>{r`\lambda_i`}</M> by the largest one. The sum can only grow, and it becomes <M>{r`\lambda_{\max}|\mathbf x|^2`}</M>. At an eigenvector of <M>{r`\lambda_{\max}`}</M> the two are
            equal. The same works for the smallest one. So all heights are positive exactly when <M>{r`\lambda_{\min} > 0`}</M>.
          </p>
          <p>
            <strong>Leading minors.</strong> Let <M>A</M> be positive definite. Set the last unknowns to 0, and what&rsquo;s left is the form of an upper left corner. So every corner is positive definite,
            its eigenvalues are positive, and so is their product, the minor.
          </p>
          <p>
            Now the other direction. Let all the minors be positive. Then <Link href="/learn/math-foundations/lu-decomposition" style={link}>elimination needs no swaps</Link>, and the pivots{" "}
            <M>{r`p_k = d_k/d_{k-1}`}</M> (with <M>{r`d_0 = 1`}</M>) are positive. Since <M>A</M> is
            symmetric, <M>{r`A = LDL^\top`}</M> with the pivots in <M>D</M>:
          </p>
          <MathBlock>{r`\mathbf x^\top A\mathbf x = (L^\top\mathbf x)^\top D\,(L^\top\mathbf x) = \sum_k p_k\,(L^\top\mathbf x)_k^2.`}</MathBlock>
          <p>
            That&rsquo;s the form with completed squares. It&rsquo;s 0 only for <M>{r`L^\top\mathbf x = \mathbf 0`}</M>. <M>L</M> has an inverse, so that means <M>{r`\mathbf x = \mathbf 0`}</M>.
          </p>
          <p>
            <strong>Counting signs.</strong> Write the form with <M>n</M> independent squares, some of them perhaps with a 0 in front. Suppose one way has <M>p</M> plus signs, and another has only{" "}
            <M>{r`p' < p`}</M>. Set all the other squares of the first way to 0: that leaves a subspace of dimension <M>p</M> where the form is positive (except at <M>{r`\mathbf 0`}</M>). Set the <M>{r`p'`}</M> plus squares of the second way to 0: that
            leaves dimension <M>{r`n - p'`}</M>, where the form is never positive. Together they have more than <M>n</M> dimensions, so they share a vector other than <M>{r`\mathbf 0`}</M>. There the form would
            have to be positive and not positive. So the number of plus signs is always the same, and with <M>{r`-A`}</M> you get it for the minus signs. One of the ways is
            the sum with the eigenvalues in front.
          </p>
        </Proof>

        <h2>What the third band is testing</h2>
        <p>Looking for squares before you build the matrix. A sum, a product or a pattern of entries often is a form in disguise, and one well-chosen direction can settle the rest.</p>
        <Practice accent={LIME} problems={QUADRATIC_PROBLEMS} />

        <PrevNext
          prev={{ href: "/learn/math-foundations/projections", label: "Projections and idempotent matrices" }}
          next={{ href: "/learn/math-foundations/partitioned-matrices", label: "Partitioned matrices" }}
        />
        <p style={{ fontSize: 14.5, color: "var(--muted)" }}>
          Where this leads: principal component analysis looks for the direction in which the data varies most. That&rsquo;s{" "}
          <Link href="/learn/pca/rayleigh-and-eigen" style={link}>the highest point of a quadratic form on the unit circle</Link>.
        </p>
      </div>
    </article>
  );
}

/** The five landscapes as a net over a disk, seen at an angle: above 0, below 0, and the flat line at 0 where there is one. */
function Landscapes() {
  const r1 = (v: number) => Math.round(v * 10) / 10;
  const shapes: { l: [number, number]; name: string; say: string }[] = [
    { l: [1, 1], name: "bowl", say: "positive definite" },
    { l: [1, 0], name: "trough", say: "positive semidefinite" },
    { l: [1, -1], name: "saddle", say: "indefinite" },
    { l: [-1, 0], name: "ridge", say: "negative semidefinite" },
    { l: [-1, -1], name: "dome", say: "negative definite" },
  ];
  const strokes = [["var(--mark-neural)", 1.3], ["var(--ink)", 2.4], ["var(--mark-regression)", 1.3]] as const;
  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(118px, 1fr))", gap: "14px 10px", margin: "1.3rem 0" }}>
      {shapes.map(({ l, name, say }) => {
        const z = (x: number, y: number) => l[0] * x * x + l[1] * y * y, mid = (Math.max(0, ...l) + Math.min(0, ...l)) / 2;
        const at = (x: number, y: number) => `${r1(80 + 61.4 * x - 33.6 * y)} ${r1(72 + 14.1 * x + 25.8 * y - 40 * (z(x, y) - mid))}`;
        const paths = ["", "", ""];
        const add = (a: number, b: number, c: number, d: number) => { const h = z((a + c) / 2, (b + d) / 2); paths[h > 1e-9 ? 2 : h < -1e-9 ? 0 : 1] += `M${at(a, b)}L${at(c, d)}`; };
        for (let i = 0; i < 48; i++) add(Math.cos((i * Math.PI) / 24), Math.sin((i * Math.PI) / 24), Math.cos(((i + 1) * Math.PI) / 24), Math.sin(((i + 1) * Math.PI) / 24));
        for (const g of [-0.75, -0.5, -0.25, 0, 0.25, 0.5, 0.75]) for (let i = 0; i < 12; i++) {
          const e = Math.sqrt(1 - g * g), s = -e + (e * i) / 6, t = s + e / 6;
          add(g, s, g, t);
          add(s, g, t, g);
        }
        return (
          <figure key={name} style={{ margin: 0, textAlign: "center" }}>
            <svg viewBox="0 0 160 144" role="img" aria-label={`a ${name}`} style={{ width: "100%", maxWidth: 190, height: "auto", display: "block", margin: "0 auto" }}>
              {paths.map((d, i) => <path key={i} d={d} fill="none" stroke={strokes[i][0]} strokeWidth={strokes[i][1]} strokeLinecap="round" />)}
            </svg>
            <figcaption style={{ fontSize: 14, lineHeight: 1.4, color: "var(--muted)" }}><b style={{ color: "var(--ink)" }}>{name}</b><br />{say}</figcaption>
          </figure>
        );
      })}
    </div>
  );
}

const codeQuad = `def pivots(a, b, d):
    "completing the square for a x^2 + 2b xy + d y^2 gives these two numbers"
    return [float(a), d - b * b / a]

def heights(a, b, d):
    "lowest and highest value on the unit circle, tried in 1800 directions"
    angle = np.radians(np.arange(0, 180, 0.1))
    x = np.cos(angle)
    y = np.sin(angle)
    height = a * x**2 + 2 * b * x * y + d * y**2
    return [round(float(height.min()), 2), round(float(height.max()), 2)]

for a, b, d in [(5, 2, 2), (1, 2, 1), (1, 2, 4), (-3, 1, -3)]:
    A = np.array([[a, b], [b, d]])
    low, high = np.linalg.eigvalsh(A)
    if low > 0.000001:
        name = "positive definite"
    elif high < -0.000001:
        name = "negative definite"
    elif low < -0.000001 and high > 0.000001:
        name = "indefinite"
    else:
        name = "semidefinite"
    print(A.tolist(), name)
    print("   pivots     ", np.round(pivots(a, b, d), 2))
    print("   eigenvalues", round(float(low), 2) + 0.0, round(float(high), 2))
    print("   heights    ", heights(a, b, d))`;

const outQuad = `[[5, 2], [2, 2]] positive definite
   pivots      [5.  1.2]
   eigenvalues 1.0 6.0
   heights     [1.0, 6.0]
[[1, 2], [2, 1]] indefinite
   pivots      [ 1. -3.]
   eigenvalues -1.0 3.0
   heights     [-1.0, 3.0]
[[1, 2], [2, 4]] semidefinite
   pivots      [1. 0.]
   eigenvalues 0.0 5.0
   heights     [0.0, 5.0]
[[-3, 1], [1, -3]] negative definite
   pivots      [-3.   -2.67]
   eigenvalues -4.0 -2.0
   heights     [-4.0, -2.0]`;
