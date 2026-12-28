import { Solve } from "@/components/Solve";
import { M } from "@/components/Math";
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
      <Solve
        idea={<>The rows are centred, so their means are 0. Then the <strong>variance</strong> of a feature is the mean of its squares, and the <strong>covariance</strong> the mean of the products. Go through each column.</>}
        steps={[
          { do: <>The variance of the first.</>, math: r`\frac{3^2 + (-1)^2 + (-2)^2}{3} = \frac{14}{3}` },
          { do: <>For the covariance, multiply the two numbers of each row, add up, and divide by 3.</>, math: r`\frac{3 \cdot 1 + (-1) \cdot 1 + (-2)(-2)}{3} = \frac{6}{3} = 2` },
          { do: <>The variance of the second.</>, math: r`\frac{1 + 1 + 4}{3} = 2` },
        ]}
        check={<>Are the rows really centred? <M>{r`3 - 1 - 2 = 0`}</M> and <M>{r`1 + 1 - 2 = 0`}</M>. Yes. If not, you’d have to take the means away first.</>}
      />
    ),
  },
  {
    id: "pc-a2", band: 1,
    statement: <>The variances along four components are 5, 3, 1.5 and 0.5. Which share of the total do the first two keep? How many components do you need for at least 90%?</>,
    answer: r`0.8,\ \ 3`, verify: "0.8, 3",
    solution: (
      <Solve
        idea={<>The variances along the components add up to the total variance. So each component holds a <strong>share</strong> of it. Take the largest ones first, until the shares are enough.</>}
        steps={[
          { do: <>The total variance is the sum along all components.</>, math: r`5 + 3 + 1.5 + 0.5 = 10` },
          { do: <>Divide what the first two hold by the total.</>, math: r`\frac{5 + 3}{10} = 0.8` },
          { do: <>That’s not enough. So add the third, and test again.</>, math: r`\frac{9.5}{10} = 0.95 \ge 0.9 \quad\Rightarrow\quad 3` },
        ]}
        check={<>The last component holds only 5%. If you leave it out, a row is off by a squared distance of 0.5 on average.</>}
      />
    ),
  },
  {
    id: "pc-a3", band: 1, many: true,
    statement: <>Which are true about principal components?</>,
    options: opts(<>If <M>{r`\mathbf v`}</M> is a component, <M>{r`-\mathbf v`}</M> would do just as well.</>, <>The scores along two different components are uncorrelated.</>, <>Turning the axes makes the total variance larger.</>, <>To find them, you need the labels of the rows.</>),
    verify: "A, B",
    solution: (
      <Solve
        idea={<><strong>Principal components</strong> are new axes: turned so that the first runs along the largest spread, the second at a right angle to it, and so on. Turning doesn’t change any distances. And only the features are used.</>}
        choices={[
          <>The spread along a line doesn’t care which end is the front.</>,
          <>The components are chosen so that the covariance matrix is diagonal in the new axes. The entries beside the diagonal are the covariances of the scores, and they’re all 0.</>,
          <>The total variance is the mean squared distance from the centre. Turning doesn’t change it. It’s only divided up differently.</>,
          <>Nobody asks for labels. That’s why it can throw away just what separates two classes.</>,
        ]}
        right="A, B"
        check={<>A explains why two programs can give you scores with opposite signs. Both are right.</>}
      />
    ),
  },
  {
    id: "pc-a4", band: 1,
    statement: <>The covariance matrix is <M>{r`\begin{pmatrix}5&3\\3&5\end{pmatrix}`}</M>. What are the variances along the two components, the larger one first? And which share does the first one keep?</>,
    answer: r`8,\ \ 2,\ \ 0.8`, verify: "8, 2, 0.8",
    solution: (
      <Solve
        idea={<>The variances along the components are the <strong>eigenvalues</strong> of the covariance matrix. If both numbers on the diagonal are equal, you see them at once: the components are (1, 1) and (1, −1).</>}
        steps={[
          { do: <>Diagonal plus and minus the covariance.</>, math: r`5 + 3 = 8, \qquad 5 - 3 = 2` },
          { do: <>Divide the first variance by the sum of both.</>, math: r`\frac{8}{8 + 2} = 0.8` },
        ]}
        check={<>The sum must be the trace: <M>{r`8 + 2 = 10 = 5 + 5`}</M>. And the product the determinant: <M>{r`8 \cdot 2 = 16 = 25 - 9`}</M>.</>}
      />
    ),
  },
  {
    id: "pc-a5", band: 1,
    statement: <>The mean of the rows is (2, 1), and the first component is <M>{r`(0.6, 0.8)`}</M>. What&rsquo;s the score of the row (7, 6)? And which point do you get if you rebuild the row from this one number?</>,
    answer: r`7,\ \ (6.2, 6.6)`, verify: "7, 6.2, 6.6",
    solution: (
      <Solve
        idea={<>The <strong>score</strong> says how far a row lies from the mean along the component. So first take the mean away, then form the dot product with the (unit) component. To rebuild: start at the mean and walk that far.</>}
        steps={[
          { do: <>First take the mean away, because components are measured from the mean.</>, math: r`(7, 6) - (2, 1) = (5, 5)` },
          { do: <>The score is the dot product with the first component.</>, math: r`5 \cdot 0.6 + 5 \cdot 0.8 = 7` },
          { do: <>To rebuild, go from the mean 7 steps along the component.</>, math: r`(2, 1) + 7 \cdot (0.6, 0.8) = (6.2, 6.6)` },
        ]}
        check={<>What’s missing is <M>{r`(7, 6) - (6.2, 6.6) = (0.8, -0.6)`}</M>. It must stand at a right angle to the component: <M>{r`0.8 \cdot 0.6 - 0.6 \cdot 0.8 = 0`}</M>. It does.</>}
      />
    ),
  },
  {
    id: "pc-b1", band: 2,
    statement: <>The variances along the components are 9 and 4, and the first component is <M>{r`(0.6, 0.8)`}</M>. Rebuild the covariance matrix: upper left entry, the entry beside it, lower right entry.</>,
    answer: r`5.8,\ \ 2.4,\ \ 7.2`, verify: "5.8, 2.4, 7.2",
    solution: (
      <Solve
        idea={<>The covariance matrix is a sum of <strong>layers</strong>: for each component, its variance times the matrix of the products of its entries. The second component stands at a right angle to the first.</>}
        steps={[
          { do: <>The second component stands at a right angle to the first. Swap the entries, and turn one sign.</>, math: r`(0.8, -0.6)` },
          { do: <>Add the layers.</>, math: r`9\begin{pmatrix} 0.36 & 0.48 \\ 0.48 & 0.64 \end{pmatrix} + 4\begin{pmatrix} 0.64 & -0.48 \\ -0.48 & 0.36 \end{pmatrix} = \begin{pmatrix} 5.8 & 2.4 \\ 2.4 & 7.2 \end{pmatrix}`, why: <>For example upper left: <M>{r`9 \cdot 0.36 + 4 \cdot 0.64 = 3.24 + 2.56 = 5.8`}</M>.</> },
        ]}
        check={<>The trace: <M>{r`5.8 + 7.2 = 13 = 9 + 4`}</M>. The determinant: <M>{r`5.8 \cdot 7.2 - 2.4^2 = 41.76 - 5.76 = 36 = 9 \cdot 4`}</M>. Both fit.</>}
      />
    ),
  },
  {
    id: "pc-b2", band: 2, many: true,
    statement: <>Which are true about scaling before you look for components?</>,
    options: opts(<>If one of several related features is multiplied by 10, the components can point somewhere else.</>, <>If every feature is scaled to the standard deviation 1, the total variance is the number of features.</>, <>Two features, both scaled to the standard deviation 1 and correlated: the first component always lies at 45 degrees to the axes.</>, <>If you add 5 to every value of a feature, the components turn.</>),
    verify: "A, B, C",
    solution: (
      <Solve
        idea={<>PCA looks for large <strong>variance</strong>. If you multiply a feature by 10, its variance grows by 100, and it draws the first component to itself. Shifting a feature changes no variance.</>}
        choices={[
          <>Ten times the values means a hundred times the variance. So this feature suddenly dominates, and the first component leans towards it.</>,
          <>After scaling, each feature has the variance 1. The total is the sum of the variances, so it’s the number of features.</>,
          <>The matrix has ones on the diagonal and <M>{r`\rho`}</M> beside them. Its eigenvectors are (1, 1) and (1, −1), whatever <M>{r`\rho`}</M> is.</>,
          <>Before anything else, the mean of each feature is taken away. If every value is 5 larger, the mean is 5 larger too, and after subtracting it nothing has changed.</>,
        ]}
        right="A, B, C"
        check={<>C is a nice surprise: for two scaled features there’s nothing to calculate. The variances are <M>{r`1 + \rho`}</M> and <M>{r`1 - \rho`}</M>, and together they make 2.</>}
      />
    ),
  },
  {
    id: "pc-b3", band: 2,
    statement: <>50 rows have four features. The variances along the components (dividing by 50) are 12, 5, 2 and 1. You keep two components and rebuild all rows. What&rsquo;s the mean squared distance between a row and its copy? What do all 50 squared distances add up to? And which share of the variance is lost?</>,
    answer: r`3,\ \ 150,\ \ 0.15`, verify: "3, 150, 0.15",
    solution: (
      <Solve
        idea={<>If you leave components out, you lose exactly what lies <strong>along them</strong>. On average, the squared distance between a row and its copy is the sum of the dropped variances.</>}
        steps={[
          { do: <>The mean squared distance.</>, math: r`2 + 1 = 3` },
          { do: <>That’s the average for one row. So multiply by 50.</>, math: r`50 \cdot 3 = 150` },
          { do: <>The share of the total variance, <M>{r`12 + 5 + 2 + 1 = 20`}</M>.</>, math: r`\frac{3}{20} = 0.15` },
        ]}
        check={<>Any other plane through the centre would lose more. So PCA can be described in two ways: the largest spread kept, or the smallest loss. It’s the same thing.</>}
      />
    ),
  },
  {
    id: "pc-b4", band: 2,
    statement: <>The rows are (1, 2), (2, 4) and (3, 6). What are the variances along the two components, dividing by 3, the larger one first? And what&rsquo;s the slope of the first component?</>,
    answer: r`\tfrac{10}3,\ \ 0,\ \ 2`, verify: "10/3, 0, 2",
    solution: (
      <Solve
        idea={<>Look at the rows before you calculate: (1, 2), (2, 4), (3, 6) all lie on the line <M>{r`y = 2x`}</M>. So along this line is all the spread, and across it there’s none.</>}
        steps={[
          { do: <>The first component has the slope</>, math: r`2` },
          { do: <>All points lie on one line. So across it, the variance is</>, math: r`0` },
          { do: <>So the first holds the whole variance. The means are 2 and 4.</>, math: r`\frac{1 + 0 + 1}{3} + \frac{4 + 0 + 4}{3} = \frac23 + \frac83 = \frac{10}{3}` },
        ]}
        check={<>Along the line the rows lie <M>{r`-\sqrt5`}</M>, 0 and <M>{r`\sqrt5`}</M> from the centre. The variance is <M>{r`\frac{5 + 0 + 5}{3} = \frac{10}{3}`}</M>. The same.</>}
      />
    ),
  },
  {
    id: "pc-b5", band: 2, many: true,
    statement: <>Let <M>X</M> be a table with <M>n</M> rows, already centred, and <M>{r`X = U\Sigma V^\top`}</M> its singular value decomposition. Which are true?</>,
    options: opts(<>The columns of <M>V</M> are the components.</>, <>The variance along component <M>i</M> is <M>{r`\sigma_i^2/n`}</M> (dividing by <M>n</M>).</>, <>If you forget to centre, you get the same components.</>, <>With 20 rows and 500 features, at most 19 components have a variance above 0.</>),
    verify: "A, B, D",
    solution: (
      <Solve
        idea={<>The covariance matrix is <M>{r`\frac1n X^\top X`}</M>. Put the <strong>singular value decomposition</strong> in: <M>{r`X^\top X = V \Sigma^\top \Sigma V^\top`}</M>. So V holds the eigenvectors, and the squared singular values are <M>{r`n`}</M> times the eigenvalues.</>}
        choices={[
          <>The columns of V are the eigenvectors of the covariance matrix.</>,
          <>The variance along a component is the eigenvalue of the covariance matrix. That matrix is <M>{r`\frac1n X^\top X`}</M>, and <M>{r`X^\top X`}</M> has the eigenvalues <M>{r`\sigma_i^2`}</M>. So it’s <M>{r`\frac{\sigma_i^2}{n}`}</M>.</>,
          <>Without centring, the first direction points towards the mean, wherever the cloud is stretched.</>,
          <>20 centred rows add up to 0. So they’re dependent and span at most 19 dimensions.</>,
        ]}
        right="A, B, D"
        check={<>Test C: rows near (100, 0) that differ only in the second feature. Without centring the first direction is about (1, 0), though all the spread is along (0, 1). And D for two rows: they span one line.</>}
      />
    ),
  },
  {
    id: "pc-b6", band: 2, many: true,
    statement: <>You rebuild rows from their first few scores. Which are true?</>,
    options: opts(<>With all components, every row comes back exactly.</>, <>One more component never makes the total error larger.</>, <>A row that equals the mean comes back exactly, however few components you keep.</>, <>A rebuilt value never lies outside the range that this feature had in the table.</>),
    verify: "A, B, C",
    solution: (
      <Solve
        idea={<>Rebuilding means: start at the mean and add for each kept component “score times direction”. With all components you’ve only turned the axes and turned them back. With fewer, something at a right angle is missing.</>}
        choices={[
          <>All components together are only another set of axes for the same space. If you keep the score on every axis, you’ve lost nothing, and turning back gives the row exactly.</>,
          <>One component more adds one of the pieces that were missing. It takes nothing away, so the error can only fall or stay.</>,
          <>Such a row has the score 0 on every component. What’s rebuilt is the mean plus nothing, so it’s the mean itself, and that’s the row.</>,
          <>Take the centred rows (1, 3), (1, 1), (−1, −1) and (−1, −3). From one component (1, 3) comes back as about (1.21, 2.91), and no first value was above 1.</>,
        ]}
        right="A, B, C"
        check={<>So a rebuilt share can come out negative, or an age at −2. PCA knows nothing of what the numbers mean.</>}
      />
    ),
  },
  {
    id: "pc-b7", band: 2,
    statement: <>The covariance matrix is <M>{r`\begin{pmatrix}4&1\\1&2\end{pmatrix}`}</M>. What&rsquo;s the variance along the direction (1, 1), and what along (1, −1)? (Make them unit vectors first.)</>,
    answer: r`4,\ \ 2`, verify: "4, 2",
    solution: (
      <Solve
        idea={<>The variance along a direction <M>{r`\mathbf u`}</M> of length 1 is <M>{r`\mathbf u^\top C \mathbf u`}</M>. If the vector doesn’t have the length 1, divide by its squared length at the end. For (1, 1) and (1, −1) that’s 2.</>}
        steps={[
          { do: <>Along (1, 1): add up all four entries.</>, math: r`\frac{4 + 1 + 1 + 2}{2} = \frac82 = 4` },
          { do: <>Along (1, −1): the covariance counts with a minus.</>, math: r`\frac{4 - 1 - 1 + 2}{2} = \frac42 = 2` },
        ]}
        check={<>Two directions at a right angle always add up to the trace: <M>{r`4 + 2 = 6`}</M>. The best direction reaches <M>{r`3 + \sqrt2 \approx 4.41`}</M>. So (1, 1) isn’t bad, but it isn’t the first component.</>}
      />
    ),
  },
  {
    id: "pc-b8", band: 2,
    statement: <>Two features have the standard deviations 3 and 2, and their correlation is exactly 1. What are the variances along the two components, the larger one first? What&rsquo;s the slope of the first component?</>,
    answer: r`13,\ \ 0,\ \ \tfrac23`, verify: "13, 0, 2/3",
    solution: (
      <Solve
        idea={<>Correlation 1 means that all rows lie exactly on <strong>one line</strong>. So one component holds everything and the other nothing. Work out the covariance: correlation times both standard deviations.</>}
        steps={[
          { do: <>The covariance, and the matrix.</>, math: r`1 \cdot 3 \cdot 2 = 6, \qquad \begin{pmatrix} 9 & 6 \\ 6 & 4 \end{pmatrix}` },
          { do: <>Its determinant is <M>{r`36 - 36 = 0`}</M>, so one eigenvalue is 0. The other is the trace.</>, math: r`13, \qquad 0` },
          { do: <>The line: for 3 to the right it goes 2 up.</>, math: r`\frac23` },
        ]}
        check={<><M>{r`\begin{pmatrix} 9 & 6 \\ 6 & 4 \end{pmatrix} (3, 2) = (39, 26) = 13 \cdot (3, 2)`}</M>. So (3, 2) is the first component. One number is enough for both features.</>}
      />
    ),
  },
  {
    id: "pc-c1", band: 3,
    statement: <>The rows are the six corners of a regular hexagon with its centre at the origin and a distance of 2 from the centre to each corner. What&rsquo;s the variance along the first component (dividing by 6)? Which share of the total does it keep?</>,
    hints: [<span key="1">Which direction could be special in a hexagon?</span>, <span key="2">Turn it by 60 degrees, and it looks the same. So how can the variances differ?</span>],
    answer: r`2,\ \ \tfrac12`, verify: "2, 1/2",
    technique: "symmetry leaves no first direction",
    solution: (
      <Solve
        idea={<>Use the <strong>symmetry</strong>: turn the hexagon by 60 degrees, and it looks the same. If one direction had a larger variance than all others, turning would give another one. That can’t be. So all directions are equal.</>}
        steps={[
          { do: <>The total variance: every corner is 2 from the centre.</>, math: r`2^2 = 4` },
          { do: <>Two axes share it equally.</>, math: r`2, \qquad \frac12` },
        ]}
        check={<>With the corners (±2, 0) and <M>{r`(\pm1, \pm\sqrt3)`}</M> the first feature gives <M>{r`\frac{4 + 4 + 1 + 1 + 1 + 1}{6} = 2`}</M>. Every direction is a “first component” here, and a program will give you some arbitrary one.</>}
      />
    ),
  },
  {
    id: "pc-c2", band: 3,
    statement: <>Ten features are scaled to variance 1, and every two of them have the correlation 0.4. What&rsquo;s the variance along the first component? And along each of the other nine?</>,
    hints: [<span key="1">Every row of the matrix has the same numbers in it. What does that say about the vector of ones?</span>, <span key="2">The matrix is <M>{r`0.6\,I + 0.4\,J`}</M>, where <M>J</M> is all ones.</span>],
    answer: r`4.6,\ \ 0.6`, verify: "4.6, 0.6",
    technique: "a multiple of I plus a matrix of ones",
    solution: (
      <Solve
        idea={<>The matrix has 1 on the diagonal and 0.4 everywhere else. So try the vector with <strong>all ones</strong>: each entry of the result is a row sum, the same for all rows. So it’s an eigenvector.</>}
        steps={[
          { do: <>The direction <M>{r`(1, 1, \dots, 1)`}</M> gives the same sum in every row, and that’s the largest variance.</>, math: r`1 + 9 \cdot 0.4 = 4.6` },
          { do: <>Vectors whose entries add up to 0: the common part 0.4 cancels, and only <M>{r`1 - 0.4`}</M> is left.</>, math: r`0.6` },
        ]}
        check={<>All ten variances must add up to the number of features: <M>{r`4.6 + 9 \cdot 0.6 = 4.6 + 5.4 = 10`}</M>. The first component is simply the sum of all features. That’s typical when everything goes up and down together, such as test results.</>}
      />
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
      <Solve
        idea={<>Equal variances and a correlation: the matrix is <M>{r`s^2`}</M> times <M>{r`\begin{pmatrix} 1 & 0.3 \\ 0.3 & 1 \end{pmatrix}`}</M>. Its eigenvectors are (1, 1) and (1, −1), with <M>{r`1 + 0.3`}</M> and <M>{r`1 - 0.3`}</M>.</>}
        choices={[
          <>With equal variances <M>{r`s^2`}</M> and the correlation 0.3, the variance along (1, 1) is <M>{r`1.3s^2`}</M> and along (1, −1) it’s <M>{r`0.7s^2`}</M>. The larger one is the first component.</>,
          <>The covariance of <M>{r`X + Y`}</M> and <M>{r`X - Y`}</M> is <M>{r`\operatorname{Var}X - \operatorname{Var}Y = 0`}</M>.</>,
          <>With −0.3 the two numbers change places: <M>{r`0.7s^2`}</M> along (1, 1) and <M>{r`1.3s^2`}</M> along (1, −1). So now (1, −1) comes first.</>,
          <>With equal variances and the correlation 0.3, the two components have the shares <M>{r`\frac{1 + 0.3}{2}`}</M> and <M>{r`\frac{1 - 0.3}{2}`}</M>. So the first one keeps 65%, not 30%.</>,
        ]}
        right="A, B, C"
        check={<>Even without any correlation one of two axes keeps half. So compare a share with <strong>that</strong>, and not with 0. The correlation is not the share.</>}
      />
    ),
  },
  {
    id: "pc-c4", band: 3,
    statement: <>A table has three features. If you replace every row by the mean, the mean squared error is 20. If you rebuild the rows from one component, it&rsquo;s 8, and from two components 3. What are the variances along the three components?</>,
    hints: [<span key="1">What&rsquo;s the error with no component at all?</span>, <span key="2">Each further component lowers the error by its own variance.</span>],
    answer: r`12,\ 5,\ 3`, verify: "12, 5, 3",
    technique: "what the error loses, the component has",
    solution: (
      <Solve
        idea={<>If you rebuild from the mean alone, you lose the whole variance. Each further component takes its own variance off the error. So the <strong>differences</strong> of neighbouring errors are the variances.</>}
        steps={[
          { do: <>Each further component lowers the error by its own variance. So take the differences.</>, math: r`20 - 8 = 12, \qquad 8 - 3 = 5, \qquad 3 - 0 = 3` },
        ]}
        check={<>They must add up to the total, <M>{r`12 + 5 + 3 = 20`}</M>. And they must come out in falling order. If not, somebody has mixed up the components.</>}
      />
    ),
  },
];
