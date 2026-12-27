import Link from "next/link";
import { M, MathBlock } from "@/components/Math";
import { LessonHeader, Callout, Proof, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { PredictPrompt } from "@/components/PredictPrompt";
import { Worked } from "@/components/Worked";
import { Practice } from "@/components/Practice";
import { TurnAxisLab } from "@/components/labs/TurnAxisLab";
import { LINALG_SETUP } from "@/lib/runtimeSetup";
import { COMPONENT_PROBLEMS } from "@/content/learning/components";

export const metadata = {
  title: "Principal components by hand — Manifold",
  description:
    "Centre, build the covariance matrix, find its eigenvectors, and you have the components. Scores, the share of variance, rebuilding rows and the error that's left, scaling, and the link to singular values, all with numbers small enough for paper. A lab, four worked examples and a graded problem set.",
};

const VIOLET = "var(--c-dimred)";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const r = String.raw;

export default function ComponentsByHandPage() {
  return (
    <article>
      <LessonHeader
        chips={["Dimensionality reduction", "Core idea"]}
        title={<>Principal components by hand</>}
        intro={<>A tailor writes down two numbers for each customer, height and arm span. They&rsquo;re nearly always alike. Could one number do, and how much would be lost?</>}
      />

      <div className="lesson">
        <h2>Turn the axes until the first one says most</h2>
        <p>
          Two related features draw a long, slanted cloud. Lay a new axis along its length, and a second one across. Along the first the rows differ a lot, along the second hardly at all. So you can often do without the second. The new axes are the <strong>principal components</strong>, and there&rsquo;s a recipe for
          them:
        </p>
        <ol>
          <li><strong>Centre.</strong> Take away the mean of each feature. Now the cloud sits around the origin.</li>
          <li>
            <strong>Covariance.</strong> Put the variances on the diagonal and the covariances beside them. With the centred rows in <M>X</M>, that&rsquo;s <M>{r`S = \tfrac1nX^\top X`}</M>.
          </li>
          <li>
            <strong>Eigenvectors.</strong> The eigenvectors of <M>S</M>, with length 1, are the components. The <strong>eigenvalue is the variance</strong> along its component. Order them, largest first.
          </li>
          <li>
            <strong>Scores.</strong> The dot product of a centred row with a component is its place on that axis: <M>{r`z = \mathbf v \cdot (\mathbf x - \mathbf m)`}</M>.
          </li>
        </ol>
        <p>
          Some books divide by <M>{r`n - 1`}</M>. Then all variances grow by the same factor. The components and all shares stay the same.
        </p>

        <h2>Two features: the short way</h2>
        <p>
          For a 2 by 2 matrix you know the <Link href="/learn/math-foundations/eigenvectors" style={link}>two shortcuts</Link>: the eigenvalues add up to the trace, and multiply to the determinant. For the matrix with 2.5 twice on the diagonal and 2 beside it, that&rsquo;s <M>{r`\lambda_1 + \lambda_2 = 5`}</M> and{" "}
          <M>{r`\lambda_1\lambda_2 = 2.25`}</M>, so 4.5 and 0.5. And if both numbers on the diagonal are equal, the components are always (1, 1) and (1, −1): the sum and the difference of the two features.
        </p>

        <h2>How much is kept, and how much is lost</h2>
        <p>
          The variances of all features add up to the trace of <M>S</M>, and so do the eigenvalues. Turning the axes doesn&rsquo;t change the total, it only divides it up differently. So the first <M>k</M> components keep the share
        </p>
        <MathBlock>{r`\frac{\lambda_1 + \dots + \lambda_k}{\lambda_1 + \dots + \lambda_d}.`}</MathBlock>
        <p>
          You can also go back. Start at the mean, and walk along the kept components by the scores: <M>{r`\hat{\mathbf x} = \mathbf m + z_1\mathbf v_1 + \dots + z_k\mathbf v_k`}</M>. What&rsquo;s missing is the part along the dropped ones. On average, its squared length is{" "}
          <M>{r`\lambda_{k + 1} + \dots + \lambda_d`}</M>.
        </p>

        <PredictPrompt
          accent={VIOLET}
          prompt={<>An axis turns through a cloud of points. You measure the variance along the axis, and the mean squared distance of the points from it. When you turn the axis so that the first one grows, what does the second one do?</>}
          options={["It grows too", "It falls by exactly as much", "It falls, but by less", "It stays the same"]}
          nudge="Locked in. Turn the axis in the lab, and watch the bar."
        />

        <LabFrame
          accent={VIOLET}
          tryThis={<>Turn the axis, and look for the largest variance along it. Then look for the smallest distances from it. Is that the same place? Then give the second feature in half units, so that its numbers double. Is the old direction still the best one?</>}
          insight={<>For each point, the distance from the centre is fixed. The axis only splits it into a part along and a part across, and by Pythagoras their squares add up. So the largest spread and the smallest loss are the same direction. But the direction depends on the units. With doubled numbers, the second feature gets more say, and the axis turns towards it.</>}
        >
          <TurnAxisLab />
        </LabFrame>

        <h2>Units decide, unless you scale</h2>
        <p>
          Give a length in millimetres instead of metres, and its variance grows by a million. Now this feature <em>is</em> the first component, whatever the others do. So if the units have nothing to do with each other, divide every feature by its standard deviation first. Then the matrix holds the <strong>correlations</strong>, with
          ones on the diagonal, and each feature brings a variance of 1. For two scaled features with the correlation <M>{r`\rho`}</M> there&rsquo;s nothing left to calculate:
        </p>
        <MathBlock>{r`\begin{pmatrix}1&\rho\\\rho&1\end{pmatrix}: \qquad \lambda = 1 + \rho \ \text{ and }\ 1 - \rho, \qquad \text{directions } (1, 1) \text{ and } (1, -1).`}</MathBlock>

        <h2>The same thing through singular values</h2>
        <p>
          Decompose the centred table itself, <M>{r`X = U\Sigma V^\top`}</M>, as on the page about the <Link href="/learn/math-foundations/svd" style={link}>singular value decomposition</Link>. Then <M>{r`X^\top X = V\Sigma^\top\Sigma V^\top`}</M>, and you can read everything off:
        </p>
        <ul>
          <li>The columns of <M>V</M> are the components.</li>
          <li>The variances are <M>{r`\lambda_i = \sigma_i^2/n`}</M>.</li>
          <li>The scores of all rows are <M>{r`XV = U\Sigma`}</M>.</li>
        </ul>
        <p>
          Programs do it this way, because they never have to build <M>{r`X^\top X`}</M>. And you see at once that with <M>n</M> rows there can&rsquo;t be more than <M>{r`n - 1`}</M> components with any variance: centred rows add up to <M>{r`\mathbf 0`}</M>, so one of them is superfluous.
        </p>

        <Callout color={VIOLET} title="Largest variance doesn't mean most useful">
          <p style={{ marginBottom: 0 }}>
            The components only know how the features spread, not what you want to do with them. Two classes can differ in the very direction in which there&rsquo;s least variance, and then the first component mixes them up completely. If you have labels, look at <Link href="/learn/logistic-regression/linear-discriminants" style={link}>discriminants</Link>,
            or keep more components and let the classifier decide.
          </p>
        </Callout>

        <CodeBlock setup={LINALG_SETUP} fromScratch={codePca} />
        <CodeOutput>{outPca}</CodeOutput>
        <p>
          The first part follows the recipe, the second goes through the singular values. The signs of a component may come out the other way round, and that means nothing. At the end, each row is rebuilt from a single number, and the mean squared error is the variance that was dropped.
        </p>

        <h2>Four worked examples</h2>

        <Worked
          n={1}
          accent={VIOLET}
          verify="2.5, 2, 4.5, 0.5, 0.9"
          title="From four rows to two components"
          technique="centre first, then trace and determinant"
          given={<>The rows are (7, 4), (6, 5), (4, 1) and (3, 2). Find the covariance matrix, dividing by 4: both variances are equal, so give one of them, and the covariance. Then find the variances along the components, and the share that the first one keeps.</>}
          read={<>The whole recipe, with four rows.</>}
          plan={<>Means, differences, products. Then two eigenvalues from their sum and their product.</>}
          parts={[
            {
              title: <>The covariance matrix</>,
              steps: [
                { do: <>Find the mean of each column.</>, math: r`\frac{7 + 6 + 4 + 3}{4} = 5, \qquad \frac{4 + 5 + 1 + 2}{4} = 3` },
                { do: <>Take it away from every row.</>, math: r`(2, 1), \quad (1, 2), \quad (-1, -2), \quad (-2, -1)` },
                { do: <>The variance is the mean of the squares. For the first column:</>, math: r`\frac{4 + 1 + 1 + 4}{4} = 2.5`, why: <>The second column has the same squares in another order, so 2.5 too.</> },
                { do: <>The covariance is the mean of the products.</>, math: r`\frac{2 \cdot 1 + 1 \cdot 2 + (-1)(-2) + (-2)(-1)}{4} = \frac84 = 2` },
              ],
              so: <>2.5 and 2</>,
            },
            {
              title: <>The variances along the components</>,
              steps: [
                { do: <>These are the eigenvalues of</>, math: r`\begin{pmatrix}2.5&2\\2&2.5\end{pmatrix}` },
                { do: <>Both numbers on the diagonal are equal. Then the eigenvalues are the sum and the difference.</>, math: r`2.5 + 2 = 4.5, \qquad 2.5 - 2 = 0.5` },
              ],
              so: <>4.5 and 0.5</>,
            },
            {
              title: <>The share of the first component</>,
              steps: [
                { do: <>Divide by the sum of both.</>, math: r`\frac{4.5}{4.5 + 0.5} = 0.9` },
              ],
              so: <>0.9</>,
            },
          ]}
          answer={<>2.5 and 2, then 4.5 and 0.5, and 0.9.</>}
          check={<>Along (1, 1), the four rows have the scores <M>{r`\tfrac3{\sqrt2}, \tfrac3{\sqrt2}, -\tfrac3{\sqrt2}, -\tfrac3{\sqrt2}`}</M>. The mean of their squares is <M>{r`\tfrac92 = 4.5`}</M>.</>}
          trap={<>Forgetting to centre. Then the largest direction points from the origin to the middle of the cloud, and says nothing about its shape.</>}
        />

        <Worked
          n={2}
          accent={VIOLET}
          verify="7, 2, 4, 2, 5"
          title="Rebuild a row from one number"
          technique="project onto the first component"
          given={<>The covariance matrix is <M>{r`\begin{pmatrix}6&2\\2&3\end{pmatrix}`}</M>. What are the variances along the components? A centred row is (3, 4). Which centred point do you get if you keep only its first score, and how large is the squared error?</>}
          read={<>Eigenvalues, one eigenvector, one projection.</>}
          plan={<>You don&rsquo;t need a vector of length 1: divide by the squared length in the projection.</>}
          parts={[
            {
              title: <>The variances</>,
              steps: [
                { do: <>The eigenvalues add up to the trace, and multiply to the determinant.</>, math: r`6 + 3 = 9, \qquad 6 \cdot 3 - 2 \cdot 2 = 14` },
                { do: <>Which two numbers have the sum 9 and the product 14?</> },
              ],
              so: <>7 and 2</>,
            },
            {
              title: <>The rebuilt point</>,
              steps: [
                { do: <>Find the direction of the first component, for the eigenvalue 7. Take 7 off the diagonal.</>, math: r`\begin{pmatrix}6 - 7&2\\2&3 - 7\end{pmatrix} = \begin{pmatrix}-1&2\\2&-4\end{pmatrix}` },
                { do: <>The first row says <M>{r`-x + 2y = 0`}</M>, so <M>{r`x = 2y`}</M>. Take <M>{r`\mathbf v = (2, 1)`}</M>.</> },
                { do: <>Drop the row (3, 4) on this direction: dot product over squared length, times the direction.</>, math: r`\frac{3 \cdot 2 + 4 \cdot 1}{2^2 + 1^2} = \frac{10}{5} = 2, \qquad 2\,(2, 1) = (4, 2)` },
              ],
              so: <>(4, 2)</>,
            },
            {
              title: <>The squared error</>,
              steps: [
                { do: <>Take the difference, and add up its squares.</>, math: r`(3, 4) - (4, 2) = (-1, 2), \qquad 1 + 4 = 5` },
              ],
              so: <>5</>,
            },
          ]}
          answer={<>7 and 2, the point (4, 2), and 5.</>}
          check={<><M>{r`|(3, 4)|^2 = 25 = 20 + 5`}</M>, by Pythagoras. This row is unlucky: on average, the squared error is only 2.</>}
          trap={<>Projecting with (2, 1) and forgetting the 5 below. The result would be five times too long.</>}
        />

        <Worked
          n={3}
          accent={VIOLET}
          verify="0.6, 1.6, 0.4, 0.8"
          title="Before and after scaling"
          technique="turn covariances into correlations"
          given={<>The covariance matrix of two features is <M>{r`\begin{pmatrix}100&12\\12&4\end{pmatrix}`}</M>. What&rsquo;s their correlation? You scale both features to the standard deviation 1. What are the variances along the components now, and which share does the first one keep?</>}
          read={<>The standard deviations are 10 and 2.</>}
          plan={<>Divide the covariance by both standard deviations. The rest is <M>{r`1 \pm \rho`}</M>.</>}
          parts={[
            {
              title: <>The correlation</>,
              steps: [
                { do: <>The variances are 100 and 4. So the standard deviations are 10 and 2.</> },
                { do: <>Divide the covariance by both.</>, math: r`\rho = \frac{12}{10 \cdot 2} = 0.6` },
              ],
              so: <>0.6</>,
            },
            {
              title: <>After scaling</>,
              steps: [
                { do: <>Now both variances are 1, and the covariance is the correlation.</>, math: r`\begin{pmatrix}1&0.6\\0.6&1\end{pmatrix}` },
                { do: <>Equal numbers on the diagonal: the eigenvalues are the sum and the difference.</>, math: r`1 + 0.6 = 1.6, \qquad 1 - 0.6 = 0.4` },
              ],
              so: <>1.6 and 0.4</>,
            },
            {
              title: <>The share of the first component</>,
              steps: [
                { do: <>Divide by the sum of both.</>, math: r`\frac{1.6}{1.6 + 0.4} = 0.8` },
              ],
              so: <>0.8</>,
            },
          ]}
          answer={<>0.6, then 1.6 and 0.4, and 0.8.</>}
          check={<>Without scaling, the variances would be about 101.5 and 2.5, and the share about 98%. It looks better and isn&rsquo;t: the first component is then almost the first feature alone, because its numbers are large.</>}
          trap={<>Comparing the two shares, and choosing the version with the higher one. A share only compares components of the same table.</>}
        />

        <Worked
          n={4}
          accent={VIOLET}
          verify="4, 36/49, 4/9"
          title="From singular values"
          technique="square, and divide by the number of rows"
          given={<>A centred table has 9 rows and three features, and its singular values are 6, 3 and 2. What&rsquo;s the variance along the first component, dividing by 9? Which share does the first component keep? What&rsquo;s the mean squared error if you rebuild the rows from two components?</>}
          read={<>No covariance matrix is needed.</>}
          plan={<><M>{r`\lambda = \sigma^2/n`}</M>, for each of the three.</>}
          parts={[
            {
              title: <>The variance along the first component</>,
              steps: [
                { do: <>Square the singular value, and divide by the number of rows.</>, math: r`\frac{6^2}{9} = \frac{36}{9} = 4` },
              ],
              so: <>4</>,
            },
            {
              title: <>The share of the first component</>,
              steps: [
                { do: <>Do the same for the other two.</>, math: r`\frac{3^2}{9} = 1, \qquad \frac{2^2}{9} = \frac49` },
                { do: <>Divide the first by the sum. The 9 cancels, so you may use the squares.</>, math: r`\frac{36}{36 + 9 + 4} = \frac{36}{49} \approx 0.73` },
              ],
              so: <><M>{r`\tfrac{36}{49}`}</M></>,
            },
            {
              title: <>The error with two components</>,
              steps: [
                { do: <>You lose exactly the variance along the one you dropped.</> },
              ],
              so: <><M>{r`\tfrac49`}</M></>,
            },
          ]}
          answer={<>4, <M>{r`\tfrac{36}{49} \approx 0.73`}</M>, and <M>{r`\tfrac49`}</M>.</>}
          check={<>The squares of all entries of the table add up to <M>{r`36 + 9 + 4 = 49`}</M>. After rebuilding, the squared errors of all 9 rows add up to 4, and that&rsquo;s <M>{r`9 \cdot \tfrac49`}</M>.</>}
          trap={<>Taking the share from the singular values themselves, <M>{r`\tfrac6{11}`}</M>. Variances are squares.</>}
        />

        <Proof title="why the best axis is an eigenvector" color={VIOLET}>
          <p>
            Let the rows be centred, and let <M>{r`\mathbf u`}</M> be a direction of length 1. The score of row <M>i</M> is <M>{r`\mathbf x_i \cdot \mathbf u`}</M>. The scores have the mean 0, so their variance is the mean of their squares:
          </p>
          <MathBlock>{r`\frac1n\sum_i(\mathbf x_i \cdot \mathbf u)^2 = \frac1n|X\mathbf u|^2 = \mathbf u^\top S\,\mathbf u.`}</MathBlock>
          <p>
            <strong>The largest value.</strong> <M>S</M> is symmetric, so it has perpendicular eigenvectors <M>{r`\mathbf v_1, \dots, \mathbf v_d`}</M> of length 1. Write <M>{r`\mathbf u = c_1\mathbf v_1 + \dots + c_d\mathbf v_d`}</M>, with <M>{r`c_1^2 + \dots + c_d^2 = 1`}</M>. Then
          </p>
          <MathBlock>{r`\mathbf u^\top S\,\mathbf u = \lambda_1c_1^2 + \dots + \lambda_dc_d^2.`}</MathBlock>
          <p>
            That&rsquo;s a weighted average of the eigenvalues. It can&rsquo;t be larger than <M>{r`\lambda_1`}</M>, and it reaches it if all the weight lies on the first one: <M>{r`\mathbf u = \mathbf v_1`}</M>. Among the directions perpendicular to <M>{r`\mathbf v_1`}</M>, we have <M>{r`c_1 = 0`}</M>, and the best is{" "}
            <M>{r`\mathbf v_2`}</M>. And so on.
          </p>
          <p>
            <strong>The smallest loss.</strong> Split a row into its shadow on <M>{r`\mathbf u`}</M> and the rest. By Pythagoras, <M>{r`|\mathbf x_i|^2 = (\mathbf x_i \cdot \mathbf u)^2 + \text{distance}^2`}</M>. Take the mean over all rows. On the left stands the total variance, a fixed number. So the mean squared distance is smallest exactly when the
            variance along <M>{r`\mathbf u`}</M> is largest.
          </p>
          <p>
            <strong>No correlation.</strong> The covariance of the scores along <M>{r`\mathbf v_i`}</M> and <M>{r`\mathbf v_j`}</M> is <M>{r`\mathbf v_i^\top S\,\mathbf v_j = \lambda_j\,\mathbf v_i \cdot \mathbf v_j = 0`}</M>.
          </p>
        </Proof>

        <h2>What the third band is testing</h2>
        <p>Knowing the components before you calculate. Symmetry, equal variances or equal correlations give them away. And if you only know errors, the eigenvalues are the steps between them.</p>
        <Practice accent={VIOLET} problems={COMPONENT_PROBLEMS} />

        <PrevNext
          prev={{ href: "/learn/pca/linear-autoencoder", label: "PCA is a linear autoencoder" }}
          next={{ href: "/learn/pca/two-objectives", label: "Two objectives, one answer" }}
        />
        <p style={{ fontSize: 14.5, color: "var(--muted)" }}>
          Where this leads: the same recipe turns <Link href="/learn/pca/case-digits" style={link}>pictures of digits</Link> into a few dozen numbers each. And if the cloud is bent, no straight axis will do, and you need{" "}
          <Link href="/learn/pca/vs-alternatives" style={link}>other maps</Link>.
        </p>
      </div>
    </article>
  );
}

const codePca = `rows = np.array([[7, 4], [6, 5], [4, 1], [3, 2.]])
mean = rows.mean(axis=0)
X = rows - mean
S = X.T @ X / len(X)
print("covariance matrix")
print(S)

values, vectors = np.linalg.eigh(S)                     # smallest first
values, V = values[::-1], vectors[:, ::-1]
V = V * np.sign(V.sum(axis=0) + 1e-9)                   # one of the two possible signs
print("variances", values, " shares", values / values.sum())
print("first component", V[:, 0])

U, sigma, Vt = np.linalg.svd(X, full_matrices=False)
print("from the singular values", sigma ** 2 / len(X))

scores = X @ V[:, 0]
back = mean + np.outer(scores, V[:, 0])
print("scores", scores)
print("rebuilt from one number")
print(back)
print("mean squared error", round(((rows - back) ** 2).sum(axis=1).mean(), 4))`;

const outPca = `covariance matrix
[[2.5 2. ]
 [2.  2.5]]
variances [4.5 0.5]  shares [0.9 0.1]
first component [0.7071 0.7071]
from the singular values [4.5 0.5]
scores [ 2.1213  2.1213 -2.1213 -2.1213]
rebuilt from one number
[[6.5 4.5]
 [6.5 4.5]
 [3.5 1.5]
 [3.5 1.5]]
mean squared error 0.5`;
