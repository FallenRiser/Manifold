import Link from "next/link";
import { M, MathBlock } from "@/components/Math";
import { LessonHeader, Callout, Proof, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { PredictPrompt } from "@/components/PredictPrompt";
import { Worked } from "@/components/Worked";
import { Practice } from "@/components/Practice";
import { LeaveOutLab } from "@/components/labs/LeaveOutLab";
import { LINALG_SETUP } from "@/lib/runtimeSetup";
import { FOLD_PROBLEMS } from "@/content/learning/folds";

export const metadata = {
  title: "Bias, variance and cross-validation by hand — Manifold",
  description:
    "Where an error comes from, and how to measure it honestly on paper: squared bias, variance and noise, learning curves, counting fits in k-fold, leave-one-out and nested schemes, leave-one-out by a shortcut, stratified folds and leakage. A lab, four worked examples and a graded problem set.",
};

const ORCHID = "var(--c-theory)";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const cell: React.CSSProperties = { textAlign: "left", padding: "7px 16px 7px 0", borderBottom: "1px solid var(--border)", verticalAlign: "top" };
const head: React.CSSProperties = { ...cell, borderBottom: "1.5px solid var(--border-strong)" };
const r = String.raw;

const MOVES: [string, string, string][] = [
  ["more training rows", "stays", "falls"],
  ["a simpler model, a stronger penalty, a larger k in nearest neighbours", "rises", "falls"],
  ["more features, a deeper tree, a higher degree", "falls", "rises"],
  ["the average of several models", "stays", "falls"],
];

/** training and validation error against the number of rows: `floor` is where they meet, `spread` how far apart they start */
function Curves({ title, floor, spread, slow }: { title: string; floor: number; spread: number; slow: number }) {
  const n = Array.from({ length: 41 }, (_, i) => i / 40), X = (t: number) => Math.round((14 + t * 172) * 10) / 10, Y = (v: number) => Math.round((128 - v * 108) * 10) / 10;
  const line = (sign: number) => n.map((t, i) => `${i ? "L" : "M"}${X(t)} ${Y(floor + (sign * spread) / (1 + slow * t))}`).join("");
  return (
    <svg viewBox="0 0 200 160" role="img" aria-label={`${title}: training and validation error against the number of rows`} style={{ flex: "1 1 200px", maxWidth: 300, height: "auto" }}>
      <path d="M14 14V130H190" fill="none" stroke="var(--border-strong)" strokeWidth={1.4} />
      <path d={line(1)} fill="none" stroke="var(--mark-neural)" strokeWidth={2.6} />
      <path d={line(-1)} fill="none" stroke="var(--mark-regression)" strokeWidth={2.6} strokeDasharray="6 4" />
      <text x={102} y={150} fontSize={11.5} textAnchor="middle" fill="var(--ink)" fontWeight={600}>{title}</text>
    </svg>
  );
}

export default function FoldsByHandPage() {
  return (
    <article>
      <LessonHeader
        chips={["Model selection", "Core idea"]}
        title={<>Bias, variance and cross-validation by hand</>}
        intro={<>Two archers miss the target by the same distance on average. One always hits the same spot, too far left. The other&rsquo;s arrows land all around the middle. They need very different advice, and so do two models.</>}
      />

      <div className="lesson">
        <h2>Where an error comes from</h2>
        <p>
          Imagine you could collect training rows many times, and train the same kind of model on each set. At one place <M>x</M> you&rsquo;d get many predictions. Two things can be wrong with them:
        </p>
        <ul>
          <li><strong>Bias:</strong> their average is off. The model can&rsquo;t follow the truth, however often you try.</li>
          <li><strong>Variance:</strong> they scatter around their average. The model depends too much on which rows it happened to get.</li>
        </ul>
        <p>
          And there&rsquo;s a third thing that isn&rsquo;t the model&rsquo;s fault, the <strong>noise</strong>: equal cases can end differently. Squared and averaged, the three add up without a rest:
        </p>
        <MathBlock>{r`\text{expected squared error} = \text{bias}^2 + \text{variance} + \text{noise}.`}</MathBlock>
        <p>
          Why? Write the error as (truth plus noise minus average prediction) minus (this prediction minus the average prediction), and square it. The mixed terms have the mean 0, because the noise knows nothing of the training rows, and the scatter around an average cancels. What&rsquo;s left are the three squares.
        </p>
        <div style={{ overflowX: "auto", overflowY: "hidden", margin: "1.1rem 0" }}>
          <table style={{ borderCollapse: "collapse", fontSize: 14.5, minWidth: 440 }}>
            <thead><tr>{["if you take", "bias", "variance"].map((h) => <th key={h} style={head}>{h}</th>)}</tr></thead>
            <tbody>{MOVES.map(([m, b, v]) => <tr key={m}><td style={cell}>{m}</td><td style={cell}>{b}</td><td style={cell}>{v}</td></tr>)}</tbody>
          </table>
        </div>
        <p>
          For <M>m</M> models that don&rsquo;t depend on each other, the average has only the <M>m</M>th part of the variance. Models trained on the same rows are related, so for them it falls less.
        </p>

        <h2>Which of the two is it? Look at the curves</h2>
        <p>
          In practice you have one training set, and no truth. But you can measure two errors, on the training rows (dashed) and on rows the model hasn&rsquo;t seen, and watch them while the number of rows grows:
        </p>
        <div style={{ display: "flex", flexWrap: "wrap", gap: "8px 26px", justifyContent: "center", margin: "14px 0" }}>
          <Curves title="met, and high: bias" floor={0.62} spread={0.3} slow={16} />
          <Curves title="far apart: variance" floor={0.42} spread={0.4} slow={0.7} />
        </div>
        <ul>
          <li><strong>They&rsquo;ve met, and both are high.</strong> The model is too simple. More rows won&rsquo;t help. Give it more freedom or better features.</li>
          <li><strong>There&rsquo;s a wide gap.</strong> The model knows its training rows too well. More rows help, and so do a simpler model and a stronger penalty.</li>
        </ul>

        <h2>Rows the model hasn&rsquo;t seen, without wasting any</h2>
        <p>
          A single split wastes rows, and its result depends on luck. In <strong><M>k</M>-fold cross-validation</strong> you divide the rows into <M>k</M> equal folds. Each fold is the test set once, and the other <M>{r`k - 1`}</M> are for training. So every row is tested exactly once, by a model that has never seen it. With{" "}
          <M>{r`k = n`}</M> it&rsquo;s called <strong>leave-one-out</strong>.
        </p>
        <p>Questions about cross-validation are mostly questions about counting. Take <M>n</M> rows, after the test set has been put aside:</p>
        <ul>
          <li><M>k</M> folds: <M>k</M> models, each trained on <M>{r`\tfrac{k - 1}kn`}</M> rows. Leave-one-out: <M>n</M> models with <M>{r`n - 1`}</M> rows.</li>
          <li><M>m</M> settings to compare: <M>{r`m \cdot k`}</M> models. One more if the winner is trained again on all <M>n</M> rows.</li>
          <li><strong>Nested</strong>, with <M>K</M> outer folds: the whole search runs inside each outer training set, so <M>{r`K(mk + 1)`}</M> models.</li>
        </ul>
        <p>
          Why nested? The best of many settings looks better than it is, because luck helped to choose it. The outer folds had no part in the choice, so their verdict is fair. They judge the recipe, not a single model.
        </p>
        <p>
          <strong>How many folds?</strong> With few folds, the models see fewer rows than the final one will, so the estimate is a bit too gloomy. With many, it costs more. 5 or 10 is usual, and leave-one-out is for small tables, or for models with a shortcut.
        </p>

        <PredictPrompt
          accent={ORCHID}
          prompt={<>You fit a line to five points, and look at the error at one of them. Then you leave this point out, fit again, and measure its error from the new line. How do the two errors compare?</>}
          options={["The second is always at least as large", "The second is always smaller", "They’re equal on average", "It depends on the point"]}
          nudge="Locked in. Try each of the five points in the lab, and move them around."
        />

        <LabFrame
          accent={ORCHID}
          tryThis={<>Leave out each point in turn. For which one do the two lines differ most? Then drag point 5 up and down. The first line runs after it. What does the dashed one do?</>}
          insight={<>A point pulls the line towards itself, so its own error always looks smaller than it is. In the middle the pull is weak. Point 5 stands far out, with a leverage of 0.86, and its true error is about seven times what the first line shows. The dashed line can&rsquo;t follow it, because it has never seen it.</>}
        >
          <LeaveOutLab />
        </LabFrame>

        <h2>Leave-one-out without leaving anything out</h2>
        <p>
          For least squares (and also for ridge) you don&rsquo;t need the <M>n</M> extra fits. Take the ordinary residual <M>{r`e_i`}</M> and the <Link href="/learn/regularized-regression/ridge-by-hand" style={link}>leverage</Link> <M>{r`h_{ii}`}</M>, the diagonal of the hat matrix:
        </p>
        <MathBlock>{r`\text{left-out error} = \frac{e_i}{1 - h_{ii}}.`}</MathBlock>
        <p>
          The proof is below. Three cases to know by heart: for the plain mean, <M>{r`h = \tfrac1n`}</M>. For a line through the origin, <M>{r`h = x_i^2/\sum x^2`}</M>. For a line with an intercept, <M>{r`h = \tfrac1n + (x_i - \bar x)^2/S_{xx}`}</M>.
        </p>

        <h2>Folds that are fair</h2>
        <ul>
          <li>
            <strong>Rare classes.</strong> With 10 positive rows among 100, a random fold of 20 has none at all about once in ten times. So deal out each class separately. That&rsquo;s called <strong>stratified</strong>.
          </li>
          <li><strong>Rows that belong together</strong>, such as ten X-rays of one patient, go into the same fold. Otherwise the model recognises the patient and not the illness.</li>
          <li><strong>Time.</strong> If you want to predict tomorrow, train on the past and test on what came after it. Never the other way round.</li>
        </ul>

        <Callout color={ORCHID} title="Everything you learn from the rows belongs inside the folds">
          <p style={{ marginBottom: 0 }}>
            A mean for scaling, a list of the best columns, a value for the gaps: all of these are learned. Work them out from the training folds only, again in every round. If the test fold had a hand in them, that&rsquo;s <strong>leakage</strong>, and the estimate is too good. The worst case is choosing columns by
            the labels of all rows. The code shows how bad it gets.
          </p>
        </Callout>

        <CodeBlock setup={LINALG_SETUP} fromScratch={codeFolds} />
        <CodeOutput>{outFolds}</CodeOutput>
        <p>
          The first part compares the shortcut with five real fits. In the second, the labels have nothing to do with the 1,000 features, so nobody can be better than 50%. Choose the ten best columns with all rows, and cross-validation reports far fewer mistakes. Choose them inside each round, and the truth comes out.
        </p>

        <h2>Four worked examples</h2>

        <Worked
          n={1}
          accent={ORCHID}
          verify="4, 1.5, 6.5"
          title="One error, three parts"
          technique="average first, then measure the scatter around the average"
          given={<>At one place the true value is 10. Four training sets give the predictions 6, 9, 8 and 9. The noise in new measurements has the variance 1. What are the squared bias and the variance (dividing by 4)? What&rsquo;s the expected squared error on a new measurement?</>}
          read={<>Four predictions stand for &ldquo;many training sets&rdquo;.</>}
          plan={<>The mean of the predictions, its distance from the truth, and the scatter around it.</>}
          parts={[
            {
              title: <>The squared bias</>,
              steps: [
                { do: <>What does the model predict on average?</>, math: r`\frac{6 + 9 + 8 + 9}{4} = \frac{32}{4} = 8` },
                { do: <>The truth is 10. Square the distance.</>, math: r`(8 - 10)^2 = 4` },
              ],
              so: <>4</>,
            },
            {
              title: <>The variance</>,
              steps: [
                { do: <>Now measure how far each prediction is from their own average, 8, and square that.</>, math: r`(6 - 8)^2 = 4, \qquad (9 - 8)^2 = 1, \qquad (8 - 8)^2 = 0, \qquad (9 - 8)^2 = 1` },
                { do: <>Take the mean.</>, math: r`\frac{4 + 1 + 0 + 1}{4} = 1.5` },
              ],
              so: <>1.5</>,
            },
            {
              title: <>The expected squared error</>,
              steps: [
                { do: <>Squared bias, plus variance, plus the variance of the noise.</>, math: r`4 + 1.5 + 1 = 6.5` },
              ],
              so: <>6.5</>,
            },
          ]}
          answer={<>4, 1.5 and 6.5.</>}
          check={<>The squared distances from the truth are 16, 1, 4 and 1, with the mean 5.5. That&rsquo;s <M>{r`4 + 1.5`}</M>. Then add the noise.</>}
          trap={<>Measuring the scatter from the truth. That already contains the bias, and you&rsquo;d count it twice.</>}
        />

        <Worked
          n={2}
          accent={ORCHID}
          verify="400, 61, 244"
          title="How many models?"
          technique="count from the inside to the outside"
          given={<>You have 600 rows and put 100 aside as a test set. On the rest you compare 12 settings with 5-fold cross-validation, and then train the winner on all 500. How many rows does each model in the comparison see, and how many models are trained in all? A colleague uses no test set. They run the same search on
            nested folds, with 4 outer ones. How many models do they train?</>}
          read={<>Three counts. The size of the test set matters for the first one only.</>}
          plan={<>Settings times folds, plus one. Then the same for every outer fold.</>}
          parts={[
            {
              title: <>The rows for each model</>,
              steps: [
                { do: <>The test set is put aside.</>, math: r`600 - 100 = 500` },
                { do: <>With 5 folds, one fold is left out each time, and the model sees the other four.</>, math: r`500 \cdot \frac45 = 400` },
              ],
              so: <>400</>,
            },
            {
              title: <>The models in all</>,
              steps: [
                { do: <>Every setting is trained once for each fold.</>, math: r`12 \cdot 5 = 60` },
                { do: <>At the end, the winner is trained once more, on all 500.</>, math: r`60 + 1 = 61` },
              ],
              so: <>61</>,
            },
            {
              title: <>With nested folds</>,
              steps: [
                { do: <>For each of the 4 outer folds, the whole recipe is run again.</>, math: r`4 \cdot 61 = 244` },
              ],
              so: <>244</>,
            },
          ]}
          answer={<>400 rows, 61 models, and 244 for the nested version.</>}
          check={<>The nested version gives four winners, and they may be different settings. That&rsquo;s fine. It answers &ldquo;how good is this way of choosing?&rdquo;</>}
          trap={<>Starting from 600 rows. The test set is put aside before anything else happens.</>}
        />

        <Worked
          n={3}
          accent={ORCHID}
          verify="0.6, 5, 12.05"
          title="Five fits for the price of one"
          technique="divide by one minus the leverage"
          given={<>A line with an intercept was fitted at <M>{r`x = 1, 2, 3, 4, 5`}</M>. Its residuals are 2, −1.4, −1.2, −1.4 and 2. What&rsquo;s the leverage of the first point? How large would its error be if it were left out? What&rsquo;s the mean squared error with leave-one-out?</>}
          read={<>The points themselves aren&rsquo;t given, and you don&rsquo;t need them.</>}
          plan={<>All five leverages from the places on the <M>x</M> axis. Then five divisions.</>}
          parts={[
            {
              title: <>The leverage of the first point</>,
              steps: [
                { do: <>The leverage only depends on where the points stand on the <M>{r`x`}</M> axis.</>, math: r`\bar x = 3, \qquad S_{xx} = 4 + 1 + 0 + 1 + 4 = 10` },
                { do: <>For the first point, <M>{r`x = 1`}</M>.</>, math: r`h = \frac1n + \frac{(x - \bar x)^2}{S_{xx}} = \frac15 + \frac{4}{10} = 0.6` },
              ],
              so: <>0.6</>,
            },
            {
              title: <>Its error if it’s left out</>,
              steps: [
                { do: <>Divide its residual by 1 minus its leverage. That’s exact, and you don’t have to fit again.</>, math: r`\frac{2}{1 - 0.6} = \frac{2}{0.4} = 5` },
              ],
              so: <>5</>,
            },
            {
              title: <>Leave-one-out for all five</>,
              steps: [
                { do: <>Do the same for every point.</>, math: r`\begin{array}{c|ccccc} x & 1 & 2 & 3 & 4 & 5 \\ \hline \text{residual} & 2 & -1.4 & -1.2 & -1.4 & 2 \\ \text{leverage} & 0.6 & 0.3 & 0.2 & 0.3 & 0.6 \\ \text{error if left out} & 5 & -2 & -1.5 & -2 & 5 \end{array}` },
                { do: <>Square the last row and take the mean.</>, math: r`\frac{25 + 4 + 2.25 + 4 + 25}{5} = \frac{60.25}{5} = 12.05` },
              ],
              so: <>12.05</>,
            },
          ]}
          answer={<>0.6, then 5, and 12.05.</>}
          check={<>On the training rows it&rsquo;s <M>{r`\tfrac15(4 + 1.96 + 1.44 + 1.96 + 4) = 2.672`}</M>. With two weights for five points, the training error was far too flattering.</>}
          trap={<>Correcting the mean squared error with one factor for all. Each point has its own leverage.</>}
        />

        <Worked
          n={4}
          accent={ORCHID}
          verify="9, 5, 12"
          title="What averaging can repair"
          technique="only the variance gets divided"
          given={<>A model has the squared bias 1 and the variance 6, and the noise is 2. What&rsquo;s its expected squared error? What is it for the average of 3 such models, trained on separate data? How many would you have to average for an error of at most 3.5?</>}
          read={<>Independent models, so the variance is divided by their number.</>}
          plan={<>Add up the three parts. For the last question, solve for the number of models.</>}
          parts={[
            {
              title: <>One model</>,
              steps: [
                { do: <>Add up the three parts: squared bias, variance and noise.</>, math: r`1 + 6 + 2 = 9` },
              ],
              so: <>9</>,
            },
            {
              title: <>The average of 3</>,
              steps: [
                { do: <>If the models are independent, averaging divides the variance by their number. The bias and the noise stay.</>, math: r`1 + \frac63 + 2 = 5` },
              ],
              so: <>5</>,
            },
            {
              title: <>How many for 3.5?</>,
              steps: [
                { do: <>Write down the error for <M>{r`m`}</M> models.</>, math: r`1 + \frac6m + 2 \le 3.5` },
                { do: <>Take away the 3.</>, math: r`\frac6m \le 0.5` },
                { do: <>Multiply by <M>{r`m`}</M> and divide by 0.5.</>, math: r`m \ge \frac{6}{0.5} = 12` },
              ],
              so: <>12</>,
            },
          ]}
          answer={<>9, 5 and 12 models.</>}
          check={<>With endlessly many it would be 3. The first three models brought 4 points, the next nine only 1.5.</>}
          trap={<>Dividing everything by 3. Three archers who all aim too far left still miss on the left.</>}
        />

        <Proof title="why the shortcut is exact" color={ORCHID}>
          <p>
            A least squares fit gives the predictions <M>{r`\hat{\mathbf y} = H\mathbf y`}</M>. So the prediction at point <M>i</M> is <M>{r`\hat y_i = \sum_j h_{ij}y_j`}</M>, and the <M>{r`h_{ij}`}</M> depend only on the features, not on the targets.
          </p>
          <p>
            Leave out point <M>i</M>, fit to the others, and let <M>{r`\tilde y`}</M> be what this fit predicts at point <M>i</M>. Now a small trick: <strong>put the point back, but with the target <M>{r`\tilde y`}</M></strong> in place of <M>{r`y_i`}</M>.
          </p>
          <p>
            What&rsquo;s the best fit to these <M>n</M> points? The old one. It was the best for the others, and at the new point its error is 0. Any other fit is at least as bad for the others, and can&rsquo;t be better than 0 at the new one.
          </p>
          <p>So the ordinary formula, used with the changed target, must also give <M>{r`\tilde y`}</M> at point <M>i</M>:</p>
          <MathBlock>{r`\tilde y = \sum_{j \ne i}h_{ij}y_j + h_{ii}\tilde y = \hat y_i - h_{ii}y_i + h_{ii}\tilde y.`}</MathBlock>
          <p>
            In the second step, the sum over the others is the whole sum <M>{r`\hat y_i`}</M> minus its own term. Now look at the left-out error <M>{r`y_i - \tilde y`}</M>:
          </p>
          <MathBlock>{r`y_i - \tilde y = y_i - \hat y_i + h_{ii}(y_i - \tilde y) \qquad\Rightarrow\qquad y_i - \tilde y = \frac{y_i - \hat y_i}{1 - h_{ii}}.`}</MathBlock>
          <p>
            Since <M>{r`0 \le h_{ii} < 1`}</M>, the left-out error is never smaller than the ordinary one. (If <M>{r`h_{ii} = 1`}</M>, the point is the only one that fixes some weight, and without it there&rsquo;s no single fit.) For ridge, the same argument works with the ridge matrix in place of <M>H</M>: the penalty is the same for both
            fits.
          </p>
        </Proof>

        <h2>What the third band is testing</h2>
        <p>Asking what a row has already told the model. Its twin, its label, its own pull on the line: whatever has slipped through makes the error look smaller. And two measurements are often enough to split an error into its parts.</p>
        <Practice accent={ORCHID} problems={FOLD_PROBLEMS} />

        <PrevNext
          prev={{ href: "/learn/model-selection/when-data-isnt-iid", label: "When your data isn't i.i.d." }}
          next={{ href: "/learn/model-selection/the-checklist", label: "The model-selection checklist" }}
        />
        <p style={{ fontSize: 14.5, color: "var(--muted)" }}>
          Where this leads: averaging many models with little bias and lots of variance is the whole idea of a <Link href="/learn/random-forests" style={link}>random forest</Link>. And how far a measured error can lie from the true one is a question for{" "}
          <Link href="/learn/statistical-inference" style={link}>statistical inference</Link>.
        </p>
      </div>
    </article>
  );
}

const codeFolds = `x, y = np.array([1, 2, 3, 4, 8.]), np.array([2, 4, 3, 5, 4.])
X = np.column_stack([np.ones(5), x])
H = X @ np.linalg.inv(X.T @ X) @ X.T
shortcut = (y - H @ y) / (1 - np.diag(H))
real = []
for i in range(5):
    keep = np.arange(5) != i
    w = np.linalg.solve(X[keep].T @ X[keep], X[keep].T @ y[keep])
    real.append(y[i] - X[i] @ w)
print("shortcut ", shortcut)
print("five fits", np.array(real))

rng = np.random.default_rng(1)
rows, columns, folds = 40, 1000, 10
features, labels = rng.normal(size=(rows, columns)), np.tile([0, 1], rows // 2)      # nothing to find here

def centres(F, l):
    return F[l == 0].mean(0), F[l == 1].mean(0)

def best(F, l, keep=10):
    a, b = centres(F, l)
    return np.argsort(-abs(a - b))[:keep]                                             # the columns that differ most

def cross_validate(choose_inside):
    wrong, outside = 0, best(features, labels)
    for f in range(folds):
        test = np.arange(rows) // (rows // folds) == f
        cols = best(features[~test], labels[~test]) if choose_inside else outside
        a, b = centres(features[~test][:, cols], labels[~test])
        T = features[test][:, cols]
        said = ((T - b) ** 2).sum(1) < ((T - a) ** 2).sum(1)                          # the nearer centre
        wrong += (said != labels[test]).sum()
    return wrong / rows

print("columns chosen with all rows:   ", cross_validate(False), "wrong")
print("columns chosen inside the folds:", cross_validate(True), "wrong")`;

const outFolds = `shortcut  [-1.8434  1.0385 -0.6     1.6552 -3.9   ]
five fits [-1.8434  1.0385 -0.6     1.6552 -3.9   ]
columns chosen with all rows:    0.1 wrong
columns chosen inside the folds: 0.425 wrong`;
