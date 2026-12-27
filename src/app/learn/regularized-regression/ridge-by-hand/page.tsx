import Link from "next/link";
import { M, MathBlock } from "@/components/Math";
import { LessonHeader, Callout, Proof, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { PredictPrompt } from "@/components/PredictPrompt";
import { Worked } from "@/components/Worked";
import { Practice } from "@/components/Practice";
import { RidgeCloudLab } from "@/components/labs/RidgeCloudLab";
import { LINALG_SETUP } from "@/lib/runtimeSetup";
import { RIDGE_PROBLEMS } from "@/content/learning/ridge";

export const metadata = {
  title: "Several features and ridge, by hand — Manifold",
  description:
    "Solve the normal equation with a pencil, see when it has no single answer, read the hat matrix, and put λ on the diagonal. What the ridge penalty does to the size of the weights, their bias and their variance. A lab, four worked examples and a graded problem set.",
};

const BLUE = "var(--c-regression)";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const r = String.raw;

export default function RidgeByHandPage() {
  return (
    <article>
      <LessonHeader
        chips={["Regression", "Core idea"]}
        title={<>Several features and ridge, by hand</>}
        intro={<>Two thermometers hang on the same wall, and both go into your model. The weights 3 and 2 fit perfectly. So do 1003 and −998. The data can&rsquo;t choose between them. Who does?</>}
      />

      <div className="lesson">
        <h2>One condition for each column</h2>
        <p>
          Put the features into the columns of a matrix <M>X</M>, one row for each case. If you want an intercept, one of the columns is all ones. The predictions are <M>{r`X\mathbf w`}</M>, a combination of the columns.
          For <Link href="/learn/linear-regression/a-line-by-hand" style={link}>one feature</Link>, the residuals had to balance: added up, they gave 0, alone and times <M>x</M>. In general, <strong>the residuals must be perpendicular to every column</strong>:
        </p>
        <MathBlock>{r`X^\top(\mathbf y - X\mathbf w) = \mathbf 0 \qquad\Longleftrightarrow\qquad X^\top X\,\mathbf w = X^\top\mathbf y.`}</MathBlock>
        <p>
          That&rsquo;s the <strong>normal equation</strong>. By hand, you need two small tables. The entries of <M>{r`X^\top X`}</M> are the dot products of the columns with each other, and those of <M>{r`X^\top\mathbf y`}</M> are the dot products of the
          columns with the target. Then you solve a small system.
        </p>
        <p>
          <strong>If the columns are perpendicular,</strong> <M>{r`X^\top X`}</M> is diagonal, and each weight stands alone: <M>{r`w_j = \mathbf x_j \cdot \mathbf y\,/\,\mathbf x_j \cdot \mathbf x_j`}</M>. Otherwise each weight depends on which other columns are there. It says
          what this feature adds when the others are already in use.
        </p>

        <h2>When there&rsquo;s no single answer</h2>
        <p>
          <M>{r`X^\top X`}</M> has an inverse exactly when the columns are <Link href="/learn/math-foundations/basis-and-dimension" style={link}>independent</Link>. It fails if
        </p>
        <ul>
          <li>one column is a copy of another, or a combination of others, like the two thermometers,</li>
          <li>there&rsquo;s an intercept <em>and</em> a yes-or-no column for every value of a category (they add up to the ones),</li>
          <li>there are more columns than rows.</li>
        </ul>
        <p>
          Then many weight vectors are equally good. But note what stays certain: <strong>their predictions are all the same</strong>, because the nearest point in the column space is unique. Only the way to write it isn&rsquo;t.
        </p>
        <p>
          In practice columns are rarely exact copies. They&rsquo;re <em>nearly</em> the same, and that&rsquo;s almost worse. There&rsquo;s one answer, and it jumps about wildly when the data changes a little.
        </p>

        <h2>Ridge: let length cost something</h2>
        <p>
          Among 3 and 2, or 1003 and −998, you&rsquo;d take the small ones. So add a price for size to the error, with a number <M>{r`\lambda \ge 0`}</M> that you choose:
        </p>
        <MathBlock>{r`|\mathbf y - X\mathbf w|^2 + \lambda\,|\mathbf w|^2 \ \to\ \text{smallest}, \qquad\text{solved by}\qquad (X^\top X + \lambda I)\,\mathbf w = X^\top\mathbf y.`}</MathBlock>
        <p>
          By hand, that&rsquo;s the same system with <M>{r`\lambda`}</M> added to each number on the diagonal. For one centred feature it&rsquo;s <M>{r`w = \frac{S_{xy}}{S_{xx} + \lambda}`}</M>. And for every <M>{r`\lambda > 0`}</M> there&rsquo;s
          exactly one answer, since <M>{r`\mathbf z^\top(X^\top X + \lambda I)\mathbf z = |X\mathbf z|^2 + \lambda|\mathbf z|^2`}</M> is positive for every <M>{r`\mathbf z \ne \mathbf 0`}</M>. So the matrix has an inverse.
        </p>
        <ul>
          <li><strong>The penalty is one more term in the loss.</strong> For the weights (1, −2) and <M>{r`\lambda = 0.5`}</M> it&rsquo;s <M>{r`0.5 \cdot (1 + 4) = 2.5`}</M>, added to whatever error you use, squared or absolute.</li>
          <li><strong>The intercept isn&rsquo;t penalised.</strong> It only says where 0 is. The usual way: centre all columns and <M>{r`\mathbf y`}</M>, fit without an intercept, and add it afterwards.</li>
          <li><strong>Units matter now.</strong> Least squares doesn&rsquo;t care whether a length is in metres or centimetres. The penalty does. So <Link href="/learn/databases/types-and-scaling" style={link}>scale the columns</Link> first.</li>
        </ul>

        <PredictPrompt
          accent={BLUE}
          prompt={<>Two features are nearly alike. You fit eight data sets from the same source, and the eight pairs of weights scatter widely around the truth. Now you raise <M>{r`\lambda`}</M> from 0. What happens to the average squared distance from the truth?</>}
          options={["It only grows, because ridge gives wrong weights", "It only falls", "It falls first, and grows later", "It stays the same"]}
          nudge="Locked in. That's the black (or white) curve in the lab."
        />

        <LabFrame
          accent={BLUE}
          tryThis={<>Each blue dot is one data set&rsquo;s answer. Raise <M>{r`\lambda`}</M> slowly. Watch the cloud shrink, and watch its middle leave the truth. At which <M>{r`\lambda`}</M> is the sum smallest?</>}
          insight={<>Without a penalty the eight answers are right on average, and each single one is far off. A penalty of 0.3 cuts the total from 2.63 to 0.62. The middle has moved a little, and the cloud has collapsed. Beyond that you pay more in
            bias than you gain. Look which way the cloud was long: along (1, −1), the direction in which the two features can&rsquo;t be told apart. That&rsquo;s where ridge pulls hardest.</>}
        >
          <RidgeCloudLab />
        </LabFrame>

        <h2>What the penalty does, and what it can&rsquo;t do</h2>
        <p>
          Look along a direction in which <M>{r`X^\top X`}</M> stretches by <M>{r`s^2`}</M>. (These are the <Link href="/learn/math-foundations/svd" style={link}>squared singular values</Link> of <M>X</M>.) Ridge multiplies this part of the
          least squares answer by
        </p>
        <MathBlock>{r`\frac{s^2}{s^2 + \lambda}.`}</MathBlock>
        <p>
          A direction with lots of data, a large <M>{r`s^2`}</M>, hardly notices. A direction with little data gets pulled to 0. That&rsquo;s what you want: shrink where the data doesn&rsquo;t know much.
        </p>
        <ul>
          <li><strong>Size.</strong> The length of <M>{r`\mathbf w`}</M> falls as <M>{r`\lambda`}</M> grows. A single weight may rise for a while, or change its sign, when it takes over work from a neighbour.</li>
          <li><strong>Error on the training rows.</strong> It can only get worse. The gain is on new rows.</li>
          <li><strong>Bias and variance.</strong> The answers are now off on average (bias), but they depend less on which rows you happened to get (variance). For small <M>{r`\lambda`}</M> the second effect always wins. The proof below shows it.</li>
          <li><strong>The ends.</strong> <M>{r`\lambda = 0`}</M> is least squares. For very large <M>{r`\lambda`}</M> all weights go towards 0, and you predict the mean for everyone.</li>
        </ul>
        <p>
          If you <Link href="/learn/linear-regression/the-update-rule" style={link}>walk downhill</Link> instead of solving, the penalty adds <M>{r`2\lambda\mathbf w`}</M> to the gradient. So each step first multiplies the weights by a number a little below 1. In neural
          networks that&rsquo;s called weight decay.
        </p>

        <Callout color={BLUE} title="Ridge doesn't choose features">
          <p style={{ marginBottom: 0 }}>
            <M>{r`\frac{30}{10 + \lambda}`}</M> gets small, but it&rsquo;s never 0. So ridge keeps every feature with a small weight. If you want some weights to be exactly 0, use a penalty on <M>{r`|w|`}</M> instead of{" "}
            <M>{r`w^2`}</M>. That&rsquo;s the <Link href="/learn/regularized-regression/the-lasso" style={link}>lasso</Link>. With two copies of a column, ridge gives both the same weight, and the lasso may take either one.
          </p>
        </Callout>

        <h2>The hat matrix: from y to ŷ in one step</h2>
        <p>Put the solution of the normal equation back into <M>{r`X\mathbf w`}</M>, and you see that the predictions are a fixed matrix times <M>{r`\mathbf y`}</M>:</p>
        <MathBlock>{r`\hat{\mathbf y} = H\mathbf y, \qquad H = X(X^\top X)^{-1}X^\top.`}</MathBlock>
        <p>
          It puts the hat on <M>{r`\mathbf y`}</M>, hence the name. It&rsquo;s the <Link href="/learn/math-foundations/projections" style={link}>projection</Link> onto the column space, so <M>{r`H^\top = H`}</M> and <M>{r`H^2 = H`}</M>. Two things to read off:
        </p>
        <ul>
          <li>
            <strong>The trace of <M>H</M> is the number of weights,</strong> say <M>p</M>. The residuals <M>{r`(I - H)\mathbf y`}</M> live in the other <M>{r`n - p`}</M> dimensions. So you estimate the variance of the noise by dividing the squared residuals by{" "}
            <M>{r`n - p`}</M>, not by <M>n</M>.
          </li>
          <li>
            <strong>The diagonal entry <M>{r`h_{ii}`}</M> is the leverage of point <M>i</M>:</strong> how much its own <M>y</M> pulls its prediction. It lies between 0 and 1. For a line with an intercept,
            <MathBlock>{r`h_{ii} = \frac1n + \frac{(x_i - \bar x)^2}{S_{xx}}.`}</MathBlock>
          </li>
        </ul>
        <p>
          For ridge the matrix is <M>{r`X(X^\top X + \lambda I)^{-1}X^\top`}</M>. It&rsquo;s no projection any more. Its trace is <M>{r`\sum\frac{s^2}{s^2 + \lambda}`}</M>, and that&rsquo;s how many weights the fit really uses.
        </p>

        <CodeBlock setup={LINALG_SETUP} fromScratch={codeRidge} />
        <CodeOutput>{outRidge}</CodeOutput>
        <p>
          The second thermometer reads almost the same as the first. Four new sets of measurements with the same truth, 2 and 1, give very different plain weights, and nearly the same ridge weights.
        </p>

        <h2>Four worked examples</h2>

        <Worked
          n={1}
          accent={BLUE}
          verify="4/3, 7/3, 1/3"
          title="The normal equation with two features"
          technique="dot products of the columns, then a small system"
          given={<>Three cases have the features (1, 0), (0, 1) and (1, 1), and the targets 1, 2 and 4. Fit <M>{r`\hat y = w_1x_1 + w_2x_2`}</M>, without an intercept. Find both weights and the sum of the squared residuals.</>}
          read={<>Two weights for three targets. In general, no choice hits all of them.</>}
          plan={<>The columns are (1, 0, 1) and (0, 1, 1). Work out their dot products, with each other and with <M>{r`\mathbf y`}</M>.</>}
          parts={[
            {
              title: <>The two weights</>,
              steps: [
                { do: <>Write the features as columns: <M>{r`\mathbf x_1 = (1, 0, 1)`}</M> and <M>{r`\mathbf x_2 = (0, 1, 1)`}</M>. The normal equation <M>{r`X^\top X\,\mathbf w = X^\top\mathbf y`}</M> needs their dot products.</>, math: r`\begin{aligned}\mathbf x_1 \cdot \mathbf x_1 &= 1 + 0 + 1 = 2\\ \mathbf x_1 \cdot \mathbf x_2 &= 0 + 0 + 1 = 1\\ \mathbf x_2 \cdot \mathbf x_2 &= 0 + 1 + 1 = 2\end{aligned}` },
                { do: <>And those with <M>{r`\mathbf y = (1, 2, 4)`}</M>.</>, math: r`\begin{aligned}\mathbf x_1 \cdot \mathbf y &= 1 + 0 + 4 = 5\\ \mathbf x_2 \cdot \mathbf y &= 0 + 2 + 4 = 6\end{aligned}` },
                { do: <>That gives two equations.</>, math: r`\begin{cases}2w_1 + w_2 = 5 & \quad(1)\\ w_1 + 2w_2 = 6 & \quad(2)\end{cases}` },
                { do: <>Take (1) twice, and subtract (2). The <M>{r`w_2`}</M> cancels.</>, math: r`(4w_1 + 2w_2) - (w_1 + 2w_2) = 10 - 6 \;\Rightarrow\; 3w_1 = 4 \;\Rightarrow\; w_1 = \tfrac43` },
                { do: <>Put it into (1).</>, math: r`\tfrac83 + w_2 = 5 \;\Rightarrow\; w_2 = \tfrac73` },
              ],
              so: <><M>{r`w_1 = \tfrac43`}</M> and <M>{r`w_2 = \tfrac73`}</M></>,
            },
            {
              title: <>The squared residuals</>,
              steps: [
                { do: <>Work out the three predictions.</>, math: r`\begin{aligned}(1, 0):&\quad \tfrac43\\ (0, 1):&\quad \tfrac73\\ (1, 1):&\quad \tfrac43 + \tfrac73 = \tfrac{11}{3}\end{aligned}` },
                { do: <>Take them away from the targets 1, 2 and 4.</>, math: r`1 - \tfrac43 = -\tfrac13, \qquad 2 - \tfrac73 = -\tfrac13, \qquad 4 - \tfrac{11}{3} = \tfrac13` },
                { do: <>Square and add.</>, math: r`\tfrac19 + \tfrac19 + \tfrac19 = \tfrac13` },
              ],
              so: <><M>{r`\tfrac13`}</M></>,
            },
          ]}
          answer={<><M>{r`w_1 = \tfrac43`}</M>, <M>{r`w_2 = \tfrac73`}</M>, and the squared residuals add up to <M>{r`\tfrac13`}</M>.</>}
          check={<>The residuals are perpendicular to both columns: <M>{r`-\tfrac13 + \tfrac13 = 0`}</M> each time.</>}
          trap={<>Reading <M>{r`w_1 = 1`}</M> and <M>{r`w_2 = 2`}</M> off the first two cases. That fits them perfectly, and leaves the third off by 1.</>}
        />

        <Worked
          n={2}
          accent={BLUE}
          verify="2.1, 1.5, 10"
          title="Ridge with one feature"
          technique="add λ to the sum of squares"
          given={<>The centred <M>x</M> values are −2, −1, 0, 1, 2, and the centred <M>y</M> values −5, −1, 1, 0, 5. Find the least squares slope and the ridge slope with <M>{r`\lambda = 4`}</M>. Which <M>{r`\lambda`}</M> halves the least squares slope?</>}
          read={<>One division, with a different number below.</>}
          plan={<>Both sums once. Then only the denominator changes.</>}
          parts={[
            {
              title: <>Least squares</>,
              steps: [
                { do: <>Everything is centred, so you can multiply right away.</>, math: r`\begin{aligned}S_{xy} &= (-2)(-5) + (-1)(-1) + 0 \cdot 1 + 1 \cdot 0 + 2 \cdot 5 = 21\\ S_{xx} &= 4 + 1 + 0 + 1 + 4 = 10\end{aligned}` },
                { do: <>Divide.</>, math: r`w = \frac{21}{10} = 2.1` },
              ],
              so: <>2.1</>,
            },
            {
              title: <>Ridge with <M>{r`\lambda = 4`}</M></>,
              steps: [
                { do: <>The penalty is added to the number below.</>, math: r`w = \frac{21}{10 + 4} = \frac{21}{14} = 1.5` },
              ],
              so: <>1.5</>,
            },
            {
              title: <>The <M>{r`\lambda`}</M> that halves the slope</>,
              steps: [
                { do: <>The number above stays. So the one below must become twice as large.</>, math: r`10 + \lambda = 2 \cdot 10 \;\Rightarrow\; \lambda = 10` },
              ],
              so: <>10</>,
            },
          ]}
          answer={<>2.1, 1.5, and <M>{r`\lambda = 10`}</M>.</>}
          check={<>The loss at 1.5: its derivative is <M>{r`-2(21 - 1.5 \cdot 10) + 2 \cdot 4 \cdot 1.5 = -12 + 12 = 0`}</M>.</>}
          trap={<>Subtracting something from the slope, as in <M>{r`2.1 - \lambda`}</M>. Ridge multiplies by a factor. (The lasso is the one that subtracts.)</>}
        />

        <Worked
          n={3}
          accent={BLUE}
          verify="5, 1, 2, 0.5, 1"
          title="Two columns that are really one"
          technique="many answers for least squares, one for ridge"
          given={<>Two cases have the features (1, 2) and (2, 4), and the targets 3 and 11. Least squares fixes only the number <M>{r`c = w_1 + 2w_2`}</M>. What is it? To which weights does ridge go as <M>{r`\lambda \to 0`}</M>? And what does it give for <M>{r`\lambda = 25`}</M>?</>}
          read={<>The second column is twice the first. So the predictions are <M>c</M> and <M>{r`2c`}</M>.</>}
          plan={<>First treat <M>c</M> as the only weight. Then use that <M>{r`X^\top\mathbf y`}</M> points along (1, 2), so the ridge weights do too.</>}
          parts={[
            {
              title: <>The number that least squares fixes</>,
              steps: [
                { do: <>The second feature is always twice the first. So the prediction for the first case, (1, 2), is</>, math: r`1 \cdot w_1 + 2 \cdot w_2 = c` },
                { do: <>And for the second case, (2, 4), it’s</>, math: r`2 \cdot w_1 + 4 \cdot w_2 = 2c` },
                { do: <>So you fit a line through the origin, <M>{r`\hat y = c\,x`}</M>, for the points (1, 3) and (2, 11).</>, math: r`c = \frac{1 \cdot 3 + 2 \cdot 11}{1^2 + 2^2} = \frac{25}{5} = 5` },
              ],
              so: <><M>{r`c = 5`}</M></>,
            },
            {
              title: <>The ridge weights</>,
              steps: [
                { do: <>Work out the parts of the normal equation.</>, math: r`X^\top X = \begin{pmatrix}5&10\\10&20\end{pmatrix}, \qquad X^\top\mathbf y = \begin{pmatrix}1 \cdot 3 + 2 \cdot 11\\2 \cdot 3 + 4 \cdot 11\end{pmatrix} = \begin{pmatrix}25\\50\end{pmatrix}` },
                { do: <>With ridge, <M>{r`\lambda`}</M> is added on the diagonal.</>, math: r`\begin{cases}(5 + \lambda)w_1 + 10w_2 = 25 & \quad(1)\\ 10w_1 + (20 + \lambda)w_2 = 50 & \quad(2)\end{cases}` },
                { do: <>The right side of (2) is twice that of (1). Try whether <M>{r`w_2 = 2w_1`}</M> works. Put it into (1).</>, math: r`(5 + \lambda)w_1 + 20w_1 = 25 \;\Rightarrow\; w_1 = \frac{25}{25 + \lambda}` },
                { do: <>Test it in (2).</>, math: r`10w_1 + (20 + \lambda) \cdot 2w_1 = (50 + 2\lambda)w_1 = 50`, why: <>It holds. So the weights are <M>{r`w_1 = \tfrac{25}{25 + \lambda}`}</M>, and <M>{r`w_2`}</M> is twice as large.</> },
                { do: <>For <M>{r`\lambda \to 0`}</M>:</>, math: r`w_1 \to \frac{25}{25} = 1, \qquad w_2 \to 2` },
                { do: <>For <M>{r`\lambda = 25`}</M>:</>, math: r`w_1 = \frac{25}{50} = 0.5, \qquad w_2 = 1` },
              ],
              so: <>(1, 2), and then (0.5, 1)</>,
            },
          ]}
          answer={<><M>{r`c = 5`}</M>, then (1, 2), then (0.5, 1).</>}
          check={<><M>{r`1 + 2 \cdot 2 = 5`}</M>. Of all weights with <M>{r`c = 5`}</M>, such as (5, 0) or (3, 1), (1, 2) is the shortest one. So for tiny <M>{r`\lambda`}</M>, ridge picks what the pseudo-inverse picks.</>}
          trap={<>Expecting two equal weights. That&rsquo;s right for two equal columns. Here the second column is larger, so its weight does more for the same price.</>}
        />

        <Worked
          n={4}
          accent={BLUE}
          verify="5/6, 1/3, 2, 4"
          title="Leverage before any result is in"
          technique="the diagonal of the hat matrix"
          given={<>You measure at <M>{r`x = -1, 0, 1`}</M> and fit a line with an intercept. Find the leverage of an outer point and of the middle point. What&rsquo;s the trace of <M>H</M>? Then the results come in: 1, 4 and 7. What does the line predict in the middle?</>}
          read={<>The first three questions don&rsquo;t need any <M>y</M>.</>}
          plan={<>For a line with an intercept, the leverage only depends on where a point stands. The trace adds up all three leverages. And the last question is about the point of the means.</>}
          parts={[
            {
              title: <>The leverages</>,
              steps: [
                { do: <>For a line with an intercept, the leverage of a point is</>, math: r`h = \frac1n + \frac{(x - \bar x)^2}{S_{xx}}` },
                { do: <>Here <M>{r`n = 3`}</M> and <M>{r`\bar x = 0`}</M>. And <M>{r`S_{xx}`}</M> is</>, math: r`(-1)^2 + 0^2 + 1^2 = 2` },
                { do: <>An outer point:</>, math: r`\frac13 + \frac12 = \frac56` },
                { do: <>The middle point:</>, math: r`\frac13 + \frac02 = \frac13` },
              ],
              so: <><M>{r`\tfrac56`}</M> and <M>{r`\tfrac13`}</M></>,
            },
            {
              title: <>The trace of <M>{r`H`}</M></>,
              steps: [
                { do: <>It’s the sum of the leverages.</>, math: r`\frac56 + \frac13 + \frac56 = 2`, why: <>That’s the number of weights: slope and intercept.</> },
              ],
              so: <>2</>,
            },
            {
              title: <>The prediction in the middle</>,
              steps: [
                { do: <>The middle is at <M>{r`\bar x`}</M>, and there the line has the height <M>{r`\bar y`}</M>.</>, math: r`\frac{1 + 4 + 7}{3} = 4` },
              ],
              so: <>4</>,
            },
          ]}
          answer={<><M>{r`\tfrac56`}</M> and <M>{r`\tfrac13`}</M>, trace 2, prediction 4.</>}
          check={<>If the first result had been 13 instead of 1, its own prediction would rise by <M>{r`\tfrac56 \cdot 12 = 10`}</M>. The middle one would rise by only 4.</>}
          trap={<>Thinking that a point with high leverage must be bad. Leverage only says how much a point <em>could</em> pull. Whether it lies off the line is another question.</>}
        />

        <Proof title="why a little ridge always helps" color={BLUE}>
          <p>
            Take one direction in which <M>{r`X^\top X`}</M> stretches by <M>{r`s^2 > 0`}</M>. Let the true weight in that direction be <M>{r`\theta \ne 0`}</M>, and let the noise in each <M>y</M> have the variance <M>{r`\sigma^2`}</M>. (Different directions don&rsquo;t mix, so in the end you
            add up over them.)
          </p>
          <p>
            <strong>Least squares</strong> gives <M>{r`\theta`}</M> plus an error with the mean 0 and the variance <M>{r`\sigma^2/s^2`}</M>. <strong>Ridge</strong> multiplies that answer by <M>{r`\frac{s^2}{s^2 + \lambda}`}</M>. So its mean is off by{" "}
            <M>{r`\frac{s^2}{s^2 + \lambda}\theta - \theta = -\frac{\lambda}{s^2 + \lambda}\theta`}</M>, and its variance is <M>{r`\frac{s^4}{(s^2 + \lambda)^2} \cdot \frac{\sigma^2}{s^2}`}</M>. Squared bias plus variance:
          </p>
          <MathBlock>{r`f(\lambda) = \frac{\lambda^2\theta^2 + \sigma^2s^2}{(s^2 + \lambda)^2}.`}</MathBlock>
          <p>Differentiate with the quotient rule, and cancel one factor <M>{r`s^2 + \lambda`}</M>:</p>
          <MathBlock>{r`f'(\lambda) = \frac{2\lambda\theta^2(s^2 + \lambda) - 2(\lambda^2\theta^2 + \sigma^2s^2)}{(s^2 + \lambda)^3} = \frac{2s^2(\lambda\theta^2 - \sigma^2)}{(s^2 + \lambda)^3}.`}</MathBlock>
          <p>
            At <M>{r`\lambda = 0`}</M> that&rsquo;s negative, whatever the numbers are. So the first bit of penalty always lowers the total. It keeps falling until <M>{r`\lambda = \sigma^2/\theta^2`}</M>, and rises after that. The best penalty is noise over signal: large if the measurements
            are noisy, small if the effect is strong. And <M>{r`s^2`}</M> has dropped out of it.
          </p>
          <p>
            With several directions, each has its own best <M>{r`\lambda`}</M>, and one common number has to serve them all. But at <M>{r`\lambda = 0`}</M> every single derivative is negative or, where <M>{r`\theta = 0`}</M>, negative too, since then{" "}
            <M>{r`f' = -2s^2\sigma^2/(s^2 + \lambda)^3`}</M>. So their sum is negative as well, and some <M>{r`\lambda > 0`}</M> beats least squares. The proof doesn&rsquo;t tell you which one, because you don&rsquo;t know <M>{r`\theta`}</M>.
          </p>
        </Proof>

        <h2>What the third band is testing</h2>
        <p>Reading the penalty as something you already know: extra rows of data, a factor, or a bit more on the diagonal. Then ridge questions become least squares questions.</p>
        <Practice accent={BLUE} problems={RIDGE_PROBLEMS} />

        <PrevNext
          prev={{ href: "/learn/regularized-regression/the-closed-form-solution", label: "The closed-form solution" }}
          next={{ href: "/learn/regularized-regression/shrinkage-effect-and-paths", label: "The shrinkage effect & coefficient paths" }}
        />
        <p style={{ fontSize: 14.5, color: "var(--muted)" }}>
          Where this leads: how to pick <M>{r`\lambda`}</M> without knowing the truth is in <Link href="/learn/regularized-regression/choosing-lambda" style={link}>Choosing λ</Link>. And a prior belief that weights are small leads to exactly the same formula, as{" "}
          <Link href="/learn/regularized-regression/ridge-as-a-gaussian-prior" style={link}>Ridge as a Gaussian prior</Link> shows.
        </p>
      </div>
    </article>
  );
}

const codeRidge = `def fit(X, y, lam=0.0):
    return np.linalg.solve(X.T @ X + lam * np.eye(X.shape[1]), X.T @ y)      # the normal equation

wall = np.array([-3., -2, -1, 0, 1, 2, 3])                # centred temperatures
second = wall + np.array([.1, -.2, .1, 0, .2, -.1, -.1])  # the other thermometer
X = np.column_stack([wall, second])
print("X^T X =", (X.T @ X).round(2).tolist(), "  correlation", round(np.corrcoef(wall, second)[0, 1], 4))

noise = np.array([[1, -1, 0, 1, 1, -1, -1], [-1, 1, 1, -1, 0, -1, 1],
                  [0, 1, -1, 1, -1, 1, -1], [1, 0, -1, -1, 1, 1, -1]]) * 0.5
print("\\n     least squares          ridge, penalty 1")
for e in noise:
    y = 2 * wall + 1 * second + e                         # the truth: weights 2 and 1
    print("    ", fit(X, y).round(2), "        ", fit(X, y, 1.0).round(2))

A = np.column_stack([np.ones(7), wall])                   # now a plain line with an intercept
H = A @ np.linalg.inv(A.T @ A) @ A.T
print("\\nleverages", H.diagonal().round(3), " trace", H.trace().round(6))
s2 = np.linalg.eigvalsh(X.T @ X)
print("weights in use with penalty 1:", (s2 / (s2 + 1)).sum().round(3), "of 2")`;

const outRidge = `X^T X = [[28.0, 27.7], [27.7, 27.52]]   correlation 0.9979

     least squares          ridge, penalty 1
     [-0.83  3.77]          [1.31 1.56]
     [2.82 0.19]          [1.56 1.4 ]
     [ 4.2  -1.28]          [1.6  1.29]
     [1.21 1.76]          [1.45 1.47]

leverages [0.464 0.286 0.179 0.143 0.179 0.286 0.464]  trace 2.0
weights in use with penalty 1: 1.038 of 2`;
