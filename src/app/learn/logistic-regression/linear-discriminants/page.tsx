import Link from "next/link";
import { M, MathBlock } from "@/components/Math";
import { LessonHeader, Callout, Proof, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { PredictPrompt } from "@/components/PredictPrompt";
import { Worked } from "@/components/Worked";
import { Practice } from "@/components/Practice";
import { FisherShadowLab } from "@/components/labs/FisherShadowLab";
import { LINALG_SETUP } from "@/lib/runtimeSetup";
import { DISCRIMINANT_PROBLEMS } from "@/content/learning/discriminants";

export const metadata = {
  title: "Linear discriminants — Manifold",
  description:
    "Find the one direction from which two classes look most different. Within and between scatter, Fisher's direction by hand, the threshold, normal clouds with a shared covariance, how many directions there are, and how it compares with logistic regression and principal components. A lab, four worked examples and a graded problem set.",
};

const PINK = "var(--c-classification)";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const cell: React.CSSProperties = { textAlign: "left", padding: "7px 14px 7px 0", borderBottom: "1px solid var(--border)", verticalAlign: "top" };
const head: React.CSSProperties = { ...cell, borderBottom: "1.5px solid var(--border-strong)" };
const r = String.raw;

const KIN: [string, string, string, string][] = [
  ["looks at", "features, given the class", "the class, given the features", "features only"],
  ["assumes", "normal clouds, one covariance", "linear log odds", "nothing about classes"],
  ["finds its answer by", "a formula", "walking downhill", "eigenvectors"],
  ["useful directions", "at most classes − 1", "one for two classes", "as many as features"],
  ["weak spot", "outliers, odd shapes", "perfect separation", "may drop what separates"],
];

export default function DiscriminantsPage() {
  return (
    <article>
      <LessonHeader
        chips={["Classification", "Core idea"]}
        title={<>Linear discriminants</>}
        intro={<>You sort two kinds of beans by length and weight. On each scale alone, the two kinds overlap badly. Yet there&rsquo;s a mix of length and weight that keeps them apart. How do you find it?</>}
      />

      <div className="lesson">
        <h2>Look at the shadows</h2>
        <p>
          Choose a direction <M>{r`\mathbf w`}</M>, and give every row the single number <M>{r`z = \mathbf w \cdot \mathbf x`}</M>. That&rsquo;s the place of its shadow on a line. Now all rows stand on one scale, and a single cut splits them. So the question is only which
          direction to look along.
        </p>
        <p>A good one keeps two things in view. The two class means should land far apart, and each class should stay close together. Put both into one number, <strong>Fisher&rsquo;s ratio</strong>:</p>
        <MathBlock>{r`J = \frac{(\text{distance of the two means})^2}{\text{scatter inside the classes}}.`}</MathBlock>
        <p>The <strong>scatter</strong> of a class is the sum of the squared distances from its own mean, the variance without the division. Below stands the scatter of class 0 plus that of class 1, all measured on the line.</p>

        <PredictPrompt
          accent={PINK}
          prompt={<>Two long, thin clouds lie side by side, both tilted the same way. Along which direction do you look, to tell them apart best?</>}
          options={["Along the line from one mean to the other", "Along the length of the clouds, where the spread is largest", "Across the clouds, even if the means get closer there", "It makes no difference"]}
          nudge="Locked in. The three buttons in the lab jump to three candidates."
        />

        <LabFrame
          accent={PINK}
          tryThis={<>Turn the line, and watch the shadows below. Try &ldquo;along the means&rdquo; and &ldquo;along the largest spread&rdquo;. Do the colours overlap? Then press &ldquo;best direction&rdquo;, and compare the two numbers of the readout.</>}
          insight={<>Along the means, the shadows of the means are as far apart as they can get, and the classes still overlap, because each cloud is long in that direction too. The best direction brings the means closer, from 10 to 4. But it cuts the scatter from 30 to 5.5, and
            the two colours come apart completely.</>}
        >
          <FisherShadowLab />
        </LabFrame>

        <h2>The best direction, as a formula</h2>
        <p>
          Collect the scatter of all directions at once in a matrix. For each row, take its distance <M>{r`\mathbf x - \mathbf m_c`}</M> from the mean of its own class, and add up over both classes:
        </p>
        <MathBlock>{r`S_W = \sum_{\text{classes}}\ \sum_{\mathbf x \text{ in class } c}(\mathbf x - \mathbf m_c)(\mathbf x - \mathbf m_c)^\top.`}</MathBlock>
        <p>
          That&rsquo;s the <strong>within-class scatter</strong>. Along <M>{r`\mathbf w`}</M>, the scatter is <M>{r`\mathbf w^\top S_W\mathbf w`}</M>. The means are <M>{r`\mathbf w \cdot \mathbf d`}</M> apart, where <M>{r`\mathbf d = \mathbf m_1 - \mathbf m_0`}</M>. So
        </p>
        <MathBlock>{r`J(\mathbf w) = \frac{(\mathbf w \cdot \mathbf d)^2}{\mathbf w^\top S_W\mathbf w}, \qquad \text{largest for}\quad \mathbf w = S_W^{-1}\mathbf d,\ \text{ with }\ J = \mathbf d^\top S_W^{-1}\mathbf d.`}</MathBlock>
        <p>
          Read the formula like this. Start with the direction of the means. Then turn away from where the classes are wide, and towards where they&rsquo;re thin. Only the direction counts: any multiple of <M>{r`\mathbf w`}</M> has the same <M>J</M>. Books often write the top as{" "}
          <M>{r`\mathbf w^\top S_B\mathbf w`}</M>, with the <strong>between-class scatter</strong> <M>{r`S_B = \mathbf d\mathbf d^\top`}</M>. Set the derivative of <M>J</M> to 0, and you get{" "}
          <M>{r`S_B\mathbf w = J\,S_W\mathbf w`}</M>, so <M>{r`\mathbf w`}</M> is an eigenvector of <M>{r`S_W^{-1}S_B`}</M>, and its eigenvalue is the ratio itself.
        </p>

        <Callout color={PINK} title="Not the line through the means">
          <p style={{ marginBottom: 0 }}>
            <M>{r`S_W^{-1}\mathbf d`}</M> points along <M>{r`\mathbf d`}</M> only in special cases, above all if the clouds are round. If the features are related inside the classes, the best direction can be far off, and it can even give a large weight to a feature whose
            mean is the same in both classes.
          </p>
        </Callout>

        <h2>Where to cut</h2>
        <p>
          Project both means, and take the middle. That&rsquo;s right if both classes are equally frequent. If one is rarer, move the cut towards its mean, so that the frequent class gets more room. How far? For that you need a model.
        </p>

        <h2>The same direction from two normal clouds</h2>
        <p>
          Now suppose that each class is a normal cloud with its own mean, <M>{r`\boldsymbol\mu_0`}</M> or <M>{r`\boldsymbol\mu_1`}</M>, and that both have the <strong>same covariance matrix</strong> <M>{r`\Sigma`}</M>. Use Bayes&rsquo; rule, take the logarithm of the ratio, and the squares cancel:
        </p>
        <MathBlock>{r`\text{log odds} = \mathbf w \cdot \mathbf x + b, \qquad \mathbf w = \Sigma^{-1}(\boldsymbol\mu_1 - \boldsymbol\mu_0), \qquad b = -\mathbf w \cdot \tfrac{\boldsymbol\mu_0 + \boldsymbol\mu_1}2 + \ln\frac{\pi_1}{\pi_0}.`}</MathBlock>
        <p>
          Here <M>{r`\pi_0`}</M> and <M>{r`\pi_1`}</M> are the shares of the classes. It&rsquo;s Fisher&rsquo;s direction again, since <M>{r`\Sigma`}</M> is estimated by <M>{r`S_W`}</M> divided by a number. This is <strong>linear discriminant analysis</strong>, LDA for short.
        </p>
        <ul>
          <li>The boundary is a line (or plane) perpendicular to <M>{r`\mathbf w`}</M>. With equal shares it goes through the midpoint of the means. Other shares shift it, and it stays parallel.</li>
          <li>If the clouds are round, <M>{r`\Sigma = s^2I`}</M>, the rule is: take the nearer mean.</li>
          <li>If each class has a covariance matrix of its own, the squares don&rsquo;t cancel, and the boundary is a curve. That&rsquo;s <em>quadratic</em> discriminant analysis. It needs many more numbers: one more matrix with <M>{r`\tfrac{d(d + 1)}2`}</M> entries for each further class.</li>
        </ul>

        <h2>More than two classes</h2>
        <p>
          With <M>K</M> classes, the between-class scatter is <M>{r`S_B = \sum n_c(\mathbf m_c - \mathbf m)(\mathbf m_c - \mathbf m)^\top`}</M>, where <M>{r`\mathbf m`}</M> is the mean of all rows and <M>{r`n_c`}</M> the size of class <M>c</M>. Within and between add up to the total scatter. The best directions are
          the eigenvectors of <M>{r`S_W^{-1}S_B`}</M>, largest eigenvalue first.
        </p>
        <p>
          How many are useful? <M>K</M> points span at most <M>{r`K - 1`}</M> dimensions: two points a line, three a plane. So there are <strong>at most <M>{r`K - 1`}</M> directions</strong>, and never more than there are features. That makes LDA a way to shrink the number of
          features too: 100 features and 4 classes, down to 3.
        </p>

        <h2>Its relatives</h2>
        <div style={{ overflowX: "auto", overflowY: "hidden", margin: "1.1rem 0" }}>
          <table style={{ borderCollapse: "collapse", fontSize: 14.5, minWidth: 580 }}>
            <thead><tr>{["", "discriminants", "logistic regression", "principal components"].map((h) => <th key={h} style={head}>{h}</th>)}</tr></thead>
            <tbody>{KIN.map((row) => <tr key={row[0]}>{row.map((c, i) => <td key={i} style={i ? cell : { ...cell, fontWeight: 650 }}>{c}</td>)}</tr>)}</tbody>
          </table>
        </div>
        <p>
          The boundary of LDA has the same form as that of <Link href="/learn/logistic-regression/by-hand" style={link}>logistic regression</Link>. If the clouds really are normal, LDA gets by with fewer rows. If they aren&rsquo;t, logistic regression is safer. And one surprise: code the two classes as 0 and 1, fit the labels by{" "}
          <Link href="/learn/linear-regression/the-normal-equation" style={link}>least squares</Link>, and the weights point in Fisher&rsquo;s direction too.
        </p>
        <p>
          <M>{r`S_W`}</M> must have an inverse. With more features than rows it doesn&rsquo;t. Then reduce the features first, or add a little to the diagonal, as in <Link href="/learn/regularized-regression/ridge-by-hand" style={link}>ridge regression</Link>.
        </p>

        <CodeBlock setup={LINALG_SETUP} fromScratch={codeLda} />
        <CodeOutput>{outLda}</CodeOutput>
        <p>
          These are the points of the lab. Along the best direction no shadow of one class falls among those of the other. The last lines fit the labels by least squares, and find the same direction with another length.
        </p>

        <h2>Four worked examples</h2>

        <Worked
          n={1}
          accent={PINK}
          verify="-0.4, 4.5, 12"
          title="Fisher's direction from two summaries"
          technique="S_W inverse times the difference of the means"
          given={<>For two classes, <M>{r`S_W = \begin{pmatrix}4&2\\2&3\end{pmatrix}`}</M>, and the means are <M>{r`\mathbf m_0 = (1, 1)`}</M> and <M>{r`\mathbf m_1 = (5, 2)`}</M>. Fisher&rsquo;s direction is a multiple of <M>{r`(1, a)`}</M>. Find <M>a</M> and the largest <M>J</M>. With{" "}
            <M>{r`\mathbf w = (5, -2)`}</M>, where&rsquo;s the cut halfway between the projected means?</>}
          read={<>One 2 by 2 inverse, then two dot products.</>}
          plan={<>You only need the direction. So leave out the determinant until you want <M>J</M>.</>}
          steps={[
            { math: r`\mathbf d = (4, 1), \qquad \begin{pmatrix}3&-2\\-2&4\end{pmatrix}\begin{pmatrix}4\\1\end{pmatrix} = \begin{pmatrix}10\\-4\end{pmatrix}`, why: <>Swap the diagonal, turn the signs of the others. The direction is (5, −2), so <M>{r`a = -0.4`}</M>.</> },
            { math: r`J = \mathbf d^\top S_W^{-1}\mathbf d = \frac{4 \cdot 10 + 1 \cdot (-4)}{8} = 4.5`, why: <>Now the determinant, 8, is needed.</> },
            { math: r`\mathbf w \cdot \mathbf m_0 = 3, \qquad \mathbf w \cdot \mathbf m_1 = 21, \qquad \tfrac{3 + 21}2 = 12`, why: <>Project the means, and take the middle.</> },
          ]}
          answer={<><M>{r`a = -0.4`}</M>, <M>{r`J = 4.5`}</M>, and the cut at 12.</>}
          check={<>From the definition: <M>{r`(21 - 3)^2 = 324`}</M>, and <M>{r`\mathbf w^\top S_W\mathbf w = 100 - 40 + 12 = 72`}</M>. <M>{r`324/72 = 4.5`}</M>.</>}
          trap={<>Looking along <M>{r`\mathbf d`}</M> itself. That gives <M>{r`17^2/(64 + 16 + 3) \approx 3.5`}</M>, clearly less.</>}
        />

        <Worked
          n={2}
          accent={PINK}
          verify="10, 2, 4, 0, 2.5"
          title="From the points"
          technique="distances from each class's own mean"
          given={<>Class A has the points (0, 0) and (4, 2), class B has (6, 3) and (8, 1). Find <M>{r`S_W`}</M> (upper left entry, the entry beside it, lower right entry). Fisher&rsquo;s direction is a multiple of <M>{r`(1, a)`}</M>. Find <M>a</M> and <M>J</M>.</>}
          read={<>The whole routine, with two points for each class.</>}
          plan={<>Means first. With two points, both are off by the same vector, once with plus and once with minus.</>}
          steps={[
            { math: r`\mathbf m_A = (2, 1),\ \ \pm(2, 1), \qquad \mathbf m_B = (7, 2),\ \ \pm(1, -1)`, why: <>The means, and the distances from them.</> },
            { math: r`S_W = 2\begin{pmatrix}4&2\\2&1\end{pmatrix} + 2\begin{pmatrix}1&-1\\-1&1\end{pmatrix} = \begin{pmatrix}10&2\\2&4\end{pmatrix}`, why: <>Each vector times itself, twice.</> },
            { math: r`\mathbf d = (5, 1), \qquad \begin{pmatrix}4&-2\\-2&10\end{pmatrix}\begin{pmatrix}5\\1\end{pmatrix} = \begin{pmatrix}18\\0\end{pmatrix}`, why: <>The second entry vanishes, so <M>{r`a = 0`}</M>. The best direction is the first feature alone.</> },
            { math: r`J = \frac{5 \cdot 18 + 1 \cdot 0}{36} = 2.5`, why: <>The determinant is <M>{r`40 - 4 = 36`}</M>.</> },
          ]}
          answer={<><M>{r`S_W`}</M> has 10, 2 and 4, <M>{r`a = 0`}</M>, and <M>{r`J = 2.5`}</M>.</>}
          check={<>Look at the first coordinates only: 0 and 4 against 6 and 8. The means are 2 and 7, the scatter is <M>{r`8 + 2`}</M>, and <M>{r`25/10 = 2.5`}</M>.</>}
          trap={<>Measuring the distances from the mean of all four points. That&rsquo;s the total scatter, and it already contains the gap between the classes.</>}
        />

        <Worked
          n={3}
          accent={PINK}
          verify="2, 2, -6, 2"
          title="Two normal clouds"
          technique="w from the covariance, b from the midpoint"
          given={<>Two equally frequent classes are normal with <M>{r`\boldsymbol\mu_0 = (0, 0)`}</M>, <M>{r`\boldsymbol\mu_1 = (4, 2)`}</M> and the common covariance <M>{r`\Sigma = \begin{pmatrix}2&0\\0&1\end{pmatrix}`}</M>. The log odds of class 1 are <M>{r`w_1x_1 + w_2x_2 + b`}</M>. Find{" "}
            <M>{r`w_1`}</M>, <M>{r`w_2`}</M> and <M>b</M>. What are the log odds at (1, 3)?</>}
          read={<>The formula for the shared covariance, with equal shares.</>}
          plan={<>The logarithm of the shares is 0. So <M>b</M> only has to make the midpoint 0.</>}
          steps={[
            { math: r`\mathbf w = (\tfrac42, \tfrac21) = (2, 2)`, why: <>Divide each difference by its variance.</> },
            { math: r`\text{midpoint } (2, 1): \qquad 2 \cdot 2 + 2 \cdot 1 + b = 0 \;\Rightarrow\; b = -6`, why: <>Both bells are equally high there.</> },
            { math: r`2 \cdot 1 + 2 \cdot 3 - 6 = 2`, why: <>Positive, so class 1, with odds of <M>{r`e^2 \approx 7.4`}</M>.</> },
          ]}
          answer={<><M>{r`w = (2, 2)`}</M>, <M>{r`b = -6`}</M>, log odds 2.</>}
          check={<>Directly from the exponents: <M>{r`\tfrac12\big(\tfrac{1^2}2 + 3^2\big) - \tfrac12\big(\tfrac{3^2}2 + 1^2\big) = 4.75 - 2.75 = 2`}</M>.</>}
          trap={<>Taking the nearer mean. (1, 3) has the same squared distance 10 from both, so that rule can&rsquo;t decide. The second feature has the smaller variance, so its differences count more.</>}
        />

        <Worked
          n={4}
          accent={PINK}
          verify="3, 98, 263"
          title="Directions and numbers"
          technique="count classes for directions, matrices for numbers"
          given={<>There are 4 classes and 10 features. How many useful directions are there at most? How many numbers does LDA estimate (means, one covariance matrix, free class shares)? And how many with a covariance matrix for each class?</>}
          read={<>One count about geometry, two about estimation.</>}
          plan={<>A symmetric matrix of size <M>d</M> has <M>{r`\tfrac{d(d + 1)}2`}</M> free entries.</>}
          steps={[
            { math: r`\min(4 - 1, 10) = 3`, why: <>Four means span at most three dimensions.</> },
            { math: r`4 \cdot 10 + \tfrac{10 \cdot 11}2 + 3 = 40 + 55 + 3 = 98`, why: <>The covariance matrix is counted once.</> },
            { math: r`40 + 4 \cdot 55 + 3 = 263`, why: <>Now four times.</> },
          ]}
          answer={<>3, 98 and 263.</>}
          check={<>A softmax regression for the same task has <M>{r`3 \cdot 11 = 33`}</M> free numbers. LDA estimates more, because it also describes what the features look like.</>}
          trap={<>Counting <M>{r`10 \cdot 10 = 100`}</M> for a covariance matrix. The two halves are the same.</>}
        />

        <Proof title="why S_W⁻¹d can't be beaten" color={PINK}>
          <p>
            <M>{r`S_W`}</M> is symmetric, and we assume that it has an inverse. Then all its eigenvalues are positive, and it has a symmetric root <M>R</M> with <M>{r`R^2 = S_W`}</M>: keep the eigenvectors, and take the roots of the eigenvalues.
          </p>
          <p>
            <strong>Change the variable.</strong> Let <M>{r`\mathbf u = R\mathbf w`}</M>, so <M>{r`\mathbf w = R^{-1}\mathbf u`}</M>. The scatter below becomes a plain length, and the top a dot product with a fixed vector <M>{r`\mathbf e = R^{-1}\mathbf d`}</M>:
          </p>
          <MathBlock>{r`\mathbf w^\top S_W\mathbf w = \mathbf w^\top R\,R\,\mathbf w = |\mathbf u|^2, \qquad \mathbf w \cdot \mathbf d = R^{-1}\mathbf u \cdot \mathbf d = \mathbf u \cdot \mathbf e.`}</MathBlock>
          <p>
            <strong>In these coordinates the classes are round,</strong> and the answer is easy. The dot product <M>{r`\mathbf u \cdot \mathbf e`}</M> is <M>{r`|\mathbf u||\mathbf e|\cos\theta`}</M>, so
          </p>
          <MathBlock>{r`J = \frac{(\mathbf u \cdot \mathbf e)^2}{|\mathbf u|^2} = |\mathbf e|^2\cos^2\theta \ \le\ |\mathbf e|^2.`}</MathBlock>
          <p>
            It&rsquo;s largest exactly when <M>{r`\mathbf u`}</M> points along <M>{r`\mathbf e`}</M>, or the opposite way. Go back to the old variable: <M>{r`\mathbf w = R^{-1}\mathbf e = R^{-1}R^{-1}\mathbf d = S_W^{-1}\mathbf d`}</M>. And the largest value is{" "}
            <M>{r`|\mathbf e|^2 = \mathbf d^\top R^{-1}R^{-1}\mathbf d = \mathbf d^\top S_W^{-1}\mathbf d`}</M>.
          </p>
          <p>
            So here&rsquo;s the idea in one line: squeeze the space until the classes are round, take the direction of the means there, and undo the squeezing.
          </p>
        </Proof>

        <h2>What the third band is testing</h2>
        <p>Thinking in scatter, not in means. A feature may be worth having only because it cancels noise, and a direction is useful only if the means differ along it. Ask what each direction separates, and what it spreads.</p>
        <Practice accent={PINK} problems={DISCRIMINANT_PROBLEMS} />

        <PrevNext
          prev={{ href: "/learn/logistic-regression/generative-twin-naive-bayes-lda", label: "The generative twin: naive Bayes & LDA" }}
          next={{ href: "/learn/logistic-regression/when-to-use-logistic-regression", label: "When to use it (vs trees, SVMs, k-NN)" }}
        />
        <p style={{ fontSize: 14.5, color: "var(--muted)" }}>
          Where this leads: <Link href="/learn/pca/why-reduce" style={link}>principal components</Link> also project onto a few directions, but without looking at labels. And <Link href="/learn/support-vector-machines/by-hand" style={link}>support vector machines</Link> draw
          a straight boundary with yet another aim: the widest gap.
        </p>
      </div>
    </article>
  );
}

const codeLda = `shape = np.array([[-2, -2], [2, 2], [-1, 0], [1, 0], [0, -1], [0, 1]])
A, B = shape + [-1.5, -0.5], shape + [1.5, 0.5]
d = B.mean(0) - A.mean(0)
scatter = lambda P: (P - P.mean(0)).T @ (P - P.mean(0))
S = scatter(A) + scatter(B)

def ratio(w):
    a, b = A @ w, B @ w                                     # the shadows
    return (b.mean() - a.mean()) ** 2 / (((a - a.mean()) ** 2).sum() + ((b - b.mean()) ** 2).sum())

best = np.linalg.solve(S, d)
widest = np.linalg.svd(np.vstack([A, B]))[2][0]             # first principal component
print("within-class scatter", S.tolist(), "  difference of the means", d.tolist())
for name, w in (("means", d), ("largest spread", widest), ("Fisher", best)):
    a, b = np.sort(A @ w), np.sort(B @ w)
    print(f"{name:15} ratio {ratio(w):.3f}   classes overlap: {bool(a[0] < b[-1] and b[0] < a[-1])}")

X = np.column_stack([np.vstack([A, B]), np.ones(12)])
y = np.repeat([0, 1], 6)                                    # least squares on the labels
w = np.linalg.lstsq(X, y, rcond=None)[0]
print("\\nsecond weight / first weight:  Fisher", round(best[1] / best[0], 4), "  least squares", round(w[1] / w[0], 4))`;

const outLda = `within-class scatter [[20.0, 16.0], [16.0, 20.0]]   difference of the means [3.0, 1.0]
means           ratio 0.338   classes overlap: True
largest spread  ratio 0.274   classes overlap: True
Fisher          ratio 0.722   classes overlap: False

second weight / first weight:  Fisher -0.6364   least squares -0.6364`;
