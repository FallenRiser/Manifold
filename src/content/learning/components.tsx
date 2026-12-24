import { M, MathBlock } from "@/components/Math";
import { opts } from "@/components/opts";
import type { Problem } from "@/components/Practice";

// Practice set for pca/by-hand. Recomputed in scripts/alg_cases/pcomp.py.
const r = String.raw;

export const COMPONENT_PROBLEMS: Problem[] = [
  {
    id: "pc-a1", band: 1,
    statement: <>Three rows are already centred: (3, 1), (−1, 1) and (−2, −2). Find the covariance matrix, dividing by 3: the variance of the first feature, the covariance, and the variance of the second one.</>,
    answer: r`\tfrac{14}3,\ \ 2,\ \ 2`, verify: "14/3, 2, 2",
    solution: (
      <>
        <MathBlock>{r`\frac{9 + 1 + 4}3 = \frac{14}3, \qquad \frac{3 - 1 + 4}3 = 2, \qquad \frac{1 + 1 + 4}3 = 2.`}</MathBlock>
        <p><strong>Check:</strong> are the rows really centred? <M>{r`3 - 1 - 2 = 0`}</M> and <M>{r`1 + 1 - 2 = 0`}</M>. If not, take the means away first.</p>
      </>
    ),
  },
  {
    id: "pc-a2", band: 1,
    statement: <>The variances along four components are 5, 3, 1.5 and 0.5. Which share of the total do the first two keep? How many components do you need for at least 90%?</>,
    answer: r`0.8,\ \ 3`, verify: "0.8, 3",
    solution: (
      <>
        <p>The total is 10. Two components keep <M>{r`\tfrac8{10}`}</M>, three keep <M>{r`\tfrac{9.5}{10}`}</M>.</p>
        <p><strong>Check:</strong> the last component holds only 5%. If you leave it out, the average row is off by a squared distance of 0.5.</p>
      </>
    ),
  },
  {
    id: "pc-a3", band: 1, many: true,
    statement: <>Which are true about principal components?</>,
    options: opts(<>If <M>{r`\mathbf v`}</M> is a component, <M>{r`-\mathbf v`}</M> would do just as well.</>, <>The scores along two different components are uncorrelated.</>, <>Turning the axes makes the total variance larger.</>, <>To find them, you need the labels of the rows.</>),
    verify: "A, B",
    solution: (
      <>
        <p>A: the spread along a line doesn&rsquo;t care which end you call the front. B: in the new axes the covariance matrix is diagonal, with the eigenvalues on the diagonal.</p>
        <p><strong>C</strong>: the total variance is the mean squared distance from the centre, and turning changes no distance. It&rsquo;s only divided up differently.</p>
        <p><strong>D</strong>: it only looks at the features. That&rsquo;s why it can throw away exactly what separates two classes.</p>
        <p><strong>Check:</strong> A explains why two programs can give you scores with opposite signs. Both are right.</p>
      </>
    ),
  },
  {
    id: "pc-a4", band: 1,
    statement: <>The covariance matrix is <M>{r`\begin{pmatrix}5&3\\3&5\end{pmatrix}`}</M>. What are the variances along the two components, the larger one first? And which share does the first one keep?</>,
    answer: r`8,\ \ 2,\ \ 0.8`, verify: "8, 2, 0.8",
    solution: (
      <>
        <p>With equal numbers on the diagonal, the components are (1, 1) and (1, −1), and the variances are <M>{r`5 + 3`}</M> and <M>{r`5 - 3`}</M>.</p>
        <p><strong>Check:</strong> their sum is the trace 10, and their product the determinant <M>{r`25 - 9 = 16`}</M>.</p>
      </>
    ),
  },
  {
    id: "pc-a5", band: 1,
    statement: <>The mean of the rows is (2, 1), and the first component is <M>{r`(0.6, 0.8)`}</M>. What&rsquo;s the score of the row (7, 6)? And which point do you get if you rebuild the row from this one number?</>,
    answer: r`7,\ \ (6.2, 6.6)`, verify: "7, 6.2, 6.6",
    solution: (
      <>
        <MathBlock>{r`(5, 5) \cdot (0.6, 0.8) = 7, \qquad (2, 1) + 7 \cdot (0.6, 0.8) = (6.2, 6.6).`}</MathBlock>
        <p><strong>Check:</strong> what&rsquo;s missing is <M>{r`(7, 6) - (6.2, 6.6) = (0.8, -0.6)`}</M>, at a right angle to the component: <M>{r`0.48 - 0.48 = 0`}</M>.</p>
      </>
    ),
  },
  {
    id: "pc-b1", band: 2,
    statement: <>The variances along the components are 9 and 4, and the first component is <M>{r`(0.6, 0.8)`}</M>. Rebuild the covariance matrix: upper left entry, the entry beside it, lower right entry.</>,
    answer: r`5.8,\ \ 2.4,\ \ 7.2`, verify: "5.8, 2.4, 7.2",
    solution: (
      <>
        <p>The second component is perpendicular: <M>{r`(0.8, -0.6)`}</M>. Add up the two layers:</p>
        <MathBlock>{r`9\begin{pmatrix}0.36&0.48\\0.48&0.64\end{pmatrix} + 4\begin{pmatrix}0.64&-0.48\\-0.48&0.36\end{pmatrix} = \begin{pmatrix}5.8&2.4\\2.4&7.2\end{pmatrix}.`}</MathBlock>
        <p><strong>Check:</strong> the trace is <M>{r`13 = 9 + 4`}</M>, and the determinant <M>{r`41.76 - 5.76 = 36 = 9 \cdot 4`}</M>.</p>
      </>
    ),
  },
  {
    id: "pc-b2", band: 2, many: true,
    statement: <>Which are true about scaling before you look for components?</>,
    options: opts(<>If one of several related features is multiplied by 10, the components can point somewhere else.</>, <>If every feature is scaled to the standard deviation 1, the total variance is the number of features.</>, <>Two features, both scaled to the standard deviation 1 and correlated: the first component always lies at 45 degrees to the axes.</>, <>If you add 5 to every value of a feature, the components turn.</>),
    verify: "A, B, C",
    solution: (
      <>
        <p>A: this feature now has 100 times the variance, and pulls the first component towards itself. B: each one brings 1. C: the matrix is <M>{r`\begin{pmatrix}1&\rho\\\rho&1\end{pmatrix}`}</M>, with the eigenvectors (1, 1) and (1, −1), whatever <M>{r`\rho \ne 0`}</M> is.</p>
        <p><strong>D</strong>: centring takes the 5 away again.</p>
        <p><strong>Check:</strong> C is a nice surprise: for two scaled features there&rsquo;s nothing to calculate. The variances are <M>{r`1 + \rho`}</M> and <M>{r`1 - \rho`}</M>.</p>
      </>
    ),
  },
  {
    id: "pc-b3", band: 2,
    statement: <>50 rows have four features. The variances along the components (dividing by 50) are 12, 5, 2 and 1. You keep two components and rebuild all rows. What&rsquo;s the mean squared distance between a row and its copy? What do all 50 squared distances add up to? And which share of the variance is lost?</>,
    answer: r`3,\ \ 150,\ \ 0.15`, verify: "3, 150, 0.15",
    solution: (
      <>
        <p>What&rsquo;s lost is what lies along the dropped components: <M>{r`2 + 1 = 3`}</M> on average, so <M>{r`50 \cdot 3 = 150`}</M> in all, and <M>{r`\tfrac3{20} = 0.15`}</M> of the total.</p>
        <p><strong>Check:</strong> any other plane through the centre would lose more. That&rsquo;s the other way to say what PCA does: smallest loss instead of largest spread.</p>
      </>
    ),
  },
  {
    id: "pc-b4", band: 2,
    statement: <>The rows are (1, 2), (2, 4) and (3, 6). What are the variances along the two components, dividing by 3, the larger one first? And what&rsquo;s the slope of the first component?</>,
    answer: r`\tfrac{10}3,\ \ 0,\ \ 2`, verify: "10/3, 0, 2",
    solution: (
      <>
        <p>All rows lie on the line <M>{r`y = 2x`}</M>, so that&rsquo;s the first component, and across it there&rsquo;s nothing. Then the first one holds the whole variance:</p>
        <MathBlock>{r`\frac{1 + 0 + 1}3 + \frac{4 + 0 + 4}3 = \frac23 + \frac83 = \frac{10}3.`}</MathBlock>
        <p><strong>Check:</strong> the distances from the centre (2, 4) along the line are <M>{r`-\sqrt5, 0, \sqrt5`}</M>, and <M>{r`\tfrac{5 + 0 + 5}3 = \tfrac{10}3`}</M>.</p>
      </>
    ),
  },
  {
    id: "pc-b5", band: 2, many: true,
    statement: <>Let <M>X</M> be a table with <M>n</M> rows, already centred, and <M>{r`X = U\Sigma V^\top`}</M> its singular value decomposition. Which are true?</>,
    options: opts(<>The columns of <M>V</M> are the components.</>, <>The variance along component <M>i</M> is <M>{r`\sigma_i^2/n`}</M> (dividing by <M>n</M>).</>, <>If you forget to centre, you get the same components.</>, <>With 20 rows and 500 features, at most 19 components have a variance above 0.</>),
    verify: "A, B, D",
    solution: (
      <>
        <p>A and B: <M>{r`\tfrac1nX^\top X = V\left(\tfrac1n\Sigma^\top\Sigma\right)V^\top`}</M>, and that&rsquo;s the covariance matrix with its eigenvectors. D: 20 centred rows add up to <M>{r`\mathbf 0`}</M>, so they&rsquo;re dependent and span at most 19 dimensions.</p>
        <p><strong>C</strong>: without centring, the first direction points towards the mean, wherever the cloud is stretched. Take rows near (100, 0) that only differ in the second feature.</p>
        <p><strong>Check:</strong> D for two rows: they span one line, and the only component goes through both.</p>
      </>
    ),
  },
  {
    id: "pc-b6", band: 2, many: true,
    statement: <>You rebuild rows from their first few scores. Which are true?</>,
    options: opts(<>With all components, every row comes back exactly.</>, <>One more component never makes the total error larger.</>, <>A row that equals the mean comes back exactly, however few components you keep.</>, <>A rebuilt value never lies outside the range that this feature had in the table.</>),
    verify: "A, B, C",
    solution: (
      <>
        <p>A: then you&rsquo;ve only turned the axes, and turned them back. B: it adds something that was missing, at a right angle to the rest. C: its scores are all 0, and what&rsquo;s rebuilt is the mean.</p>
        <p><strong>D</strong>: take the centred rows (1, 3), (1, 1), (−1, −1) and (−1, −3). No first value is larger than 1. But from one component, (1, 3) is rebuilt as about (1.21, 2.91).</p>
        <p><strong>Check:</strong> so a rebuilt share can come out negative, or a rebuilt age at −2. PCA knows nothing of what the numbers mean.</p>
      </>
    ),
  },
  {
    id: "pc-b7", band: 2,
    statement: <>The covariance matrix is <M>{r`\begin{pmatrix}4&1\\1&2\end{pmatrix}`}</M>. What&rsquo;s the variance along the direction (1, 1), and what along (1, −1)? (Make them unit vectors first.)</>,
    answer: r`4,\ \ 2`, verify: "4, 2",
    solution: (
      <>
        <MathBlock>{r`\frac{4 + 2 \cdot 1 + 2}2 = 4, \qquad \frac{4 - 2 \cdot 1 + 2}2 = 2.`}</MathBlock>
        <p>The 2 below comes from the length: <M>{r`|(1, 1)|^2 = 2`}</M>.</p>
        <p><strong>Check:</strong> together 6, the trace, as for any two perpendicular directions. The best direction reaches <M>{r`3 + \sqrt2 \approx 4.41`}</M>, so (1, 1) isn&rsquo;t bad, but it isn&rsquo;t the first component.</p>
      </>
    ),
  },
  {
    id: "pc-b8", band: 2,
    statement: <>Two features have the standard deviations 3 and 2, and their correlation is exactly 1. What are the variances along the two components, the larger one first? What&rsquo;s the slope of the first component?</>,
    answer: r`13,\ \ 0,\ \ \tfrac23`, verify: "13, 0, 2/3",
    solution: (
      <>
        <p>The covariance is <M>{r`1 \cdot 3 \cdot 2 = 6`}</M>, so the matrix is <M>{r`\begin{pmatrix}9&6\\6&4\end{pmatrix}`}</M>, with the determinant 0 and the trace 13. The first component is (3, 2).</p>
        <p><strong>Check:</strong> with correlation 1, all rows lie on one line, and for 3 to the right it goes 2 up. One number is enough for both features.</p>
      </>
    ),
  },
  {
    id: "pc-c1", band: 3,
    statement: <>The rows are the six corners of a regular hexagon with its centre at the origin and a distance of 2 from the centre to each corner. What&rsquo;s the variance along the first component (dividing by 6)? Which share of the total does it keep?</>,
    hints: [<span key="1">Which direction could be special in a hexagon?</span>, <span key="2">Turn it by 60 degrees, and it looks the same. So how can the variances differ?</span>],
    answer: r`2,\ \ \tfrac12`, verify: "2, 1/2",
    technique: "symmetry leaves no first direction",
    solution: (
      <>
        <p>The total variance is the mean squared distance from the centre: <M>{r`2^2 = 4`}</M>. If one direction had a larger variance than all others, turning by 60 degrees would give another one. The first component would have to be in several places at once. So all directions are equal, and each of the two axes gets 2.</p>
        <p><strong>Check:</strong> with the corners at (±2, 0) and <M>{r`(\pm1, \pm\sqrt3)`}</M>, the first feature gives <M>{r`\tfrac{4 + 4 + 1 + 1 + 1 + 1}6 = 2`}</M>. Here every direction is a &ldquo;first component&rdquo;, and a program will give you some arbitrary one.</p>
      </>
    ),
  },
  {
    id: "pc-c2", band: 3,
    statement: <>Ten features are scaled to variance 1, and every two of them have the correlation 0.4. What&rsquo;s the variance along the first component? And along each of the other nine?</>,
    hints: [<span key="1">Every row of the matrix has the same numbers in it. What does that say about the vector of ones?</span>, <span key="2">The matrix is <M>{r`0.6\,I + 0.4\,J`}</M>, where <M>J</M> is all ones.</span>],
    answer: r`4.6,\ \ 0.6`, verify: "4.6, 0.6",
    technique: "a multiple of I plus a matrix of ones",
    solution: (
      <>
        <p>Multiply the matrix by <M>{r`(1, \dots, 1)`}</M>: every entry becomes the row sum <M>{r`1 + 9 \cdot 0.4 = 4.6`}</M>. That&rsquo;s the largest one. Vectors that add up to 0 are sent to 0 by <M>J</M>, so only the 0.6 is left.</p>
        <p><strong>Check:</strong> <M>{r`4.6 + 9 \cdot 0.6 = 10`}</M>, the number of features. The first component is the plain sum of all features. That&rsquo;s typical when everything goes up and down together: test results, or the prices of shares.</p>
      </>
    ),
  },
  {
    id: "pc-c3", band: 3, many: true,
    statement: <><M>X</M> and <M>Y</M> have the same variance and the correlation 0.3. Which are true?</>,
    hints: [<span key="1">Write down the covariance matrix with <M>{r`s^2`}</M> on the diagonal. What are its eigenvectors?</span>, <span key="2">(1, 1) and (1, −1). So the components are the sum and the difference.</span>],
    options: opts(<>The first component points along (1, 1).</>, <><M>{r`X + Y`}</M> and <M>{r`X - Y`}</M> are uncorrelated.</>, <>With the correlation −0.3, the first component would point along (1, −1).</>, <>The first component keeps 30% of the variance.</>),
    verify: "A, B, C",
    technique: "equal variances: the components are the sum and the difference",
    solution: (
      <>
        <p>The matrix is <M>{r`s^2\begin{pmatrix}1&0.3\\0.3&1\end{pmatrix}`}</M>. A: along (1, 1) stands <M>{r`1.3s^2`}</M>, along (1, −1) only <M>{r`0.7s^2`}</M>. B: scores along different components are uncorrelated. Or directly: <M>{r`\operatorname{Cov}(X + Y, X - Y) = \operatorname{Var}X - \operatorname{Var}Y = 0`}</M>. C: then the two numbers change places.</p>
        <p><strong>D</strong>: it keeps <M>{r`\tfrac{1.3}2 = 65\%`}</M>.</p>
        <p><strong>Check:</strong> even with no correlation at all, one of two axes keeps half. Compare a share with that, and not with 0.</p>
      </>
    ),
  },
  {
    id: "pc-c4", band: 3,
    statement: <>A table has three features. If you replace every row by the mean, the mean squared error is 20. If you rebuild the rows from one component, it&rsquo;s 8, and from two components 3. What are the variances along the three components?</>,
    hints: [<span key="1">What&rsquo;s the error with no component at all?</span>, <span key="2">Each further component lowers the error by its own variance.</span>],
    answer: r`12,\ 5,\ 3`, verify: "12, 5, 3",
    technique: "what the error loses, the component has",
    solution: (
      <>
        <MathBlock>{r`20 - 8 = 12, \qquad 8 - 3 = 5, \qquad 3 - 0 = 3.`}</MathBlock>
        <p><strong>Check:</strong> they come out in falling order, as they must: 12, 5, 3. If a list of errors gave 5 first and then 12, somebody would have mixed up the components.</p>
      </>
    ),
  },
];
