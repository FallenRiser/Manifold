import { M, MathBlock } from "@/components/Math";
import { opts } from "@/components/opts";
import type { Problem } from "@/components/Practice";

// Practice set for logistic-regression/linear-discriminants. Recomputed in scripts/alg_cases/lda.py.
const r = String.raw;

export const DISCRIMINANT_PROBLEMS: Problem[] = [
  {
    id: "ld-a1", band: 1,
    statement: <>After projecting, class A has the values 1 and 3, and class B has 6, 8 and 10. What&rsquo;s Fisher&rsquo;s ratio: the squared distance of the two means, divided by the scatter inside the classes?</>,
    answer: r`3.6`, verify: "3.6",
    solution: (
      <>
        <p>The means are 2 and 8. The scatter is the sum of the squared distances from a class&rsquo;s own mean: <M>{r`1 + 1 = 2`}</M> for A and <M>{r`4 + 0 + 4 = 8`}</M> for B.</p>
        <MathBlock>{r`J = \frac{(8 - 2)^2}{2 + 8} = 3.6.`}</MathBlock>
        <p><strong>Check:</strong> multiply all five values by 10, and both parts grow a hundredfold. The ratio doesn&rsquo;t notice the unit.</p>
      </>
    ),
  },
  {
    id: "ld-a2", band: 1,
    statement: <>The within-class scatter is <M>{r`S_W = \begin{pmatrix}2&0\\0&5\end{pmatrix}`}</M>, and the difference of the class means is <M>{r`\mathbf d = (4, -5)`}</M>. Fisher&rsquo;s direction is a multiple of <M>{r`(1, a)`}</M>. Find <M>a</M>, and the largest possible
      ratio <M>J</M>.</>,
    answer: r`-\tfrac12,\ \ 13`, verify: "-1/2, 13",
    solution: (
      <>
        <MathBlock>{r`S_W^{-1}\mathbf d = (\tfrac42, -\tfrac55) = (2, -1), \qquad J = \mathbf d \cdot S_W^{-1}\mathbf d = 4 \cdot 2 + 5 \cdot 1 = 13.`}</MathBlock>
        <p>So <M>{r`a = -\tfrac12`}</M>.</p>
        <p><strong>Check:</strong> with a diagonal scatter, each feature has its own ratio, <M>{r`\tfrac{16}2 = 8`}</M> and <M>{r`\tfrac{25}5 = 5`}</M>. The best mix adds them up.</p>
      </>
    ),
  },
  {
    id: "ld-a3", band: 1, many: true,
    statement: <>Which are true about Fisher&rsquo;s linear discriminant?</>,
    options: opts(<>It uses the class labels.</>, <>For the same distance between the projected means, less scatter inside the classes is better.</>, <>The best direction always points from one class mean to the other.</>, <>If <M>{r`\mathbf w`}</M> is a best direction, then so is <M>{r`-3\mathbf w`}</M>.</>),
    verify: "A, B, D",
    solution: (
      <>
        <p>A: without labels there are no class means. B: the scatter stands below in the ratio. D: a factor multiplies both parts of the ratio by its square.</p>
        <p><strong>C</strong>: the best direction is <M>{r`S_W^{-1}\mathbf d`}</M>. That&rsquo;s a multiple of <M>{r`\mathbf d`}</M> only if <M>{r`\mathbf d`}</M> is an eigenvector of <M>{r`S_W`}</M>, for instance if the classes are round.</p>
        <p><strong>Check:</strong> for <M>{r`S_W = \begin{pmatrix}2&0\\0&5\end{pmatrix}`}</M> and <M>{r`\mathbf d = (1, 1)`}</M>, the best direction is <M>{r`(5, 2)`}</M>.</p>
      </>
    ),
  },
  {
    id: "ld-a4", band: 1,
    statement: <>The direction is <M>{r`\mathbf w = (1, 2)`}</M>, and the class means are <M>{r`(1, 1)`}</M> and <M>{r`(5, 3)`}</M>. Both classes are equally frequent. What are the projected means, the first class first? Where&rsquo;s the threshold?</>,
    answer: r`3,\ \ 11,\ \ 7`, verify: "3, 11, 7",
    solution: (
      <>
        <MathBlock>{r`1 + 2 = 3, \qquad 5 + 6 = 11, \qquad \tfrac{3 + 11}2 = 7.`}</MathBlock>
        <p>Rows with <M>{r`x_1 + 2x_2 > 7`}</M> go to the second class.</p>
        <p><strong>Check:</strong> the midpoint of the two means, (3, 2), projects to <M>{r`3 + 4 = 7`}</M>. So the boundary passes through it.</p>
      </>
    ),
  },
  {
    id: "ld-a5", band: 1,
    statement: <>How many useful directions does discriminant analysis give at most: for 3 classes and 10 features, for 6 classes and 4 features, and for 2 classes and 50 features?</>,
    answer: r`2,\ \ 4,\ \ 1`, verify: "2, 4, 1",
    solution: (
      <>
        <p>It&rsquo;s the smaller of (classes minus 1) and (features): <M>{r`\min(2, 10)`}</M>, <M>{r`\min(5, 4)`}</M> and <M>{r`\min(1, 50)`}</M>.</p>
        <p><strong>Check:</strong> three points always lie in a plane, and two on a line. Outside of the plane of the class means, all means project to the same place, and there&rsquo;s nothing to separate.</p>
      </>
    ),
  },
  {
    id: "ld-b1", band: 2,
    statement: <>Class A has the points (1, 0) and (3, 2), and class B has (3, 11) and (5, 7). Fisher&rsquo;s direction is a multiple of <M>{r`(1, a)`}</M>. Find <M>a</M>, and the largest ratio <M>J</M>.</>,
    answer: r`1,\ \ 10`, verify: "1, 10",
    solution: (
      <>
        <p>The means are (2, 1) and (4, 9). The points of A are off by <M>{r`\pm(1, 1)`}</M>, and those of B by <M>{r`\pm(1, -2)`}</M>:</p>
        <MathBlock>{r`S_W = \begin{pmatrix}2&2\\2&2\end{pmatrix} + \begin{pmatrix}2&-4\\-4&8\end{pmatrix} = \begin{pmatrix}4&-2\\-2&10\end{pmatrix}, \qquad \mathbf d = (2, 8).`}</MathBlock>
        <MathBlock>{r`S_W^{-1}\mathbf d = \tfrac1{36}\begin{pmatrix}10&2\\2&4\end{pmatrix}\begin{pmatrix}2\\8\end{pmatrix} = (1, 1), \qquad J = 2 + 8 = 10.`}</MathBlock>
        <p><strong>Check:</strong> project onto (1, 1): A gives 1 and 5, B gives 14 and 12. The means are 3 and 13, the scatter is <M>{r`8 + 2`}</M>, and <M>{r`100/10 = 10`}</M>.</p>
      </>
    ),
  },
  {
    id: "ld-b2", band: 2,
    statement: <>One feature is normal in both classes, with the variance 9. The means are 10 and 16, and both classes are equally frequent. Where&rsquo;s the boundary? The log odds of the second class are <M>{r`b + wx`}</M>. What&rsquo;s <M>w</M>, and what are the log odds at{" "}
      <M>{r`x = 19`}</M>?</>,
    answer: r`13,\ \ \tfrac23,\ \ 4`, verify: "13, 2/3, 4",
    solution: (
      <>
        <MathBlock>{r`w = \frac{\mu_1 - \mu_0}{s^2} = \frac69 = \frac23, \qquad \text{boundary } \tfrac{10 + 16}2 = 13, \qquad \tfrac23(19 - 13) = 4.`}</MathBlock>
        <p><strong>Check:</strong> from the two bells directly: <M>{r`-\tfrac{(19 - 16)^2}{18} + \tfrac{(19 - 10)^2}{18} = \tfrac{81 - 9}{18} = 4`}</M>.</p>
      </>
    ),
  },
  {
    id: "ld-b3", band: 2, many: true,
    statement: <>You compare linear discriminant analysis with logistic regression, for two classes. Which are true?</>,
    options: opts(<>Both have a linear boundary.</>, <>Discriminant analysis assumes normal clouds with the same covariance matrix in both classes.</>, <>If a line separates the classes perfectly, the weights of discriminant analysis grow without end.</>, <>Logistic regression doesn&rsquo;t assume how the features are spread inside the classes.</>),
    verify: "A, B, D",
    solution: (
      <>
        <p>A: both have log odds of the form <M>{r`b + \mathbf w \cdot \mathbf x`}</M>. B is how discriminant analysis gets there. D: logistic regression only models the label, given the features.</p>
        <p><strong>C</strong> happens to logistic regression. Discriminant analysis computes means and one covariance matrix, and as long as that has an inverse, the weights are finite.</p>
        <p><strong>Check:</strong> the price of B: a few outliers shift the means and blow up the covariance. Logistic regression hardly cares about points that lie far out on the right side.</p>
      </>
    ),
  },
  {
    id: "ld-b4", band: 2,
    statement: <>Three classes have the values (1, 3), (5, 7) and (9, 11). Find the total scatter around the mean of all six, the scatter within the classes, and the scatter between them (each class mean&rsquo;s squared distance from the overall mean, times the size of the class).</>,
    answer: r`70,\ \ 6,\ \ 64`, verify: "70, 6, 64",
    solution: (
      <>
        <p>The overall mean is 6, and the class means are 2, 6 and 10.</p>
        <MathBlock>{r`25 + 9 + 1 + 1 + 9 + 25 = 70, \qquad 2 + 2 + 2 = 6, \qquad 2(16 + 0 + 16) = 64.`}</MathBlock>
        <p><strong>Check:</strong> <M>{r`6 + 64 = 70`}</M>. Total is always within plus between. So if you know two of them, you have the third.</p>
      </>
    ),
  },
  {
    id: "ld-b5", band: 2,
    statement: <>One feature is normal with the variance 4 in both classes. The means are 0 for class A and 4 for class B. Class A is <M>{r`e^2`}</M> times as frequent as class B. Where&rsquo;s the boundary? And where would it be if B were <M>{r`e^2`}</M> times as frequent as A?</>,
    answer: r`4,\ \ 0`, verify: "4, 0",
    solution: (
      <>
        <p>The log odds of B are <M>{r`\tfrac44(x - 2)`}</M>, plus the logarithm of the ratio of the shares:</p>
        <MathBlock>{r`(x - 2) - 2 = 0 \;\Rightarrow\; x = 4, \qquad (x - 2) + 2 = 0 \;\Rightarrow\; x = 0.`}</MathBlock>
        <p><strong>Check:</strong> in the first case the boundary has moved right onto the mean of B. So half of all B cases get called A, and still that&rsquo;s the best rule, because B is so rare.</p>
      </>
    ),
  },
  {
    id: "ld-b6", band: 2, many: true,
    statement: <>You compare Fisher&rsquo;s directions with principal components. Which are true?</>,
    options: opts(<>The first principal component can be the worst direction for telling the classes apart.</>, <>For 3 classes, discriminant analysis gives at most 2 directions, whatever the number of features.</>, <>Principal components need the class labels.</>, <>Both give new features that are linear combinations of the old ones.</>),
    verify: "A, B, D",
    solution: (
      <>
        <p>A: take two long, thin, parallel clouds, side by side. The largest spread runs along both, and their shadows on it cover each other completely. B: the class means span a plane at most. D: each new feature is <M>{r`\mathbf w \cdot \mathbf x`}</M>.</p>
        <p><strong>C</strong>: they only look at the spread of all rows together. That&rsquo;s why A can happen.</p>
        <p><strong>Check:</strong> so if you reduce the features before you classify, principal components may throw away exactly the direction you need.</p>
      </>
    ),
  },
  {
    id: "ld-b7", band: 2,
    statement: <>There are 3 classes and 5 features. How many numbers does discriminant analysis with one shared covariance matrix estimate: means, covariance, and free class shares? And how many if each class gets its own covariance matrix?</>,
    answer: r`32,\ \ 62`, verify: "32, 62",
    solution: (
      <>
        <p>The means are <M>{r`3 \cdot 5 = 15`}</M> numbers. A symmetric 5 by 5 matrix has <M>{r`\tfrac{5 \cdot 6}2 = 15`}</M> free ones. The shares of the classes have 2.</p>
        <MathBlock>{r`15 + 15 + 2 = 32, \qquad 15 + 3 \cdot 15 + 2 = 62.`}</MathBlock>
        <p><strong>Check:</strong> with 50 features, one covariance matrix already has 1,275 numbers. With few rows, that&rsquo;s where the method gets into trouble, and separate matrices make it worse.</p>
      </>
    ),
  },
  {
    id: "ld-b8", band: 2, many: true,
    statement: <>You multiply the first feature by 10, for all rows, and repeat the analysis. Which of these change?</>,
    options: opts(<>the class that discriminant analysis predicts for each row</>, <>the largest value of Fisher&rsquo;s ratio</>, <>the direction <M>{r`\mathbf w`}</M></>, <>the directions of the principal components</>),
    verify: "C, D",
    solution: (
      <>
        <p>C: the weight of the first feature becomes a tenth, compared with the other weights. So <M>{r`\mathbf w \cdot \mathbf x`}</M> is the same number as before. D: the first feature now has a hundred times the variance, and pulls the first component towards itself.</p>
        <p><strong>A</strong> and <strong>B</strong> depend only on <M>{r`\mathbf w \cdot \mathbf x`}</M>, and that hasn&rsquo;t changed.</p>
        <p><strong>Check:</strong> with <M>{r`S_W = \begin{pmatrix}2&0\\0&5\end{pmatrix}`}</M> and <M>{r`\mathbf d = (4, -5)`}</M>, the new numbers are 200 and 40, and <M>{r`\tfrac{40^2}{200} + 5 = 13`}</M>, as before. You don&rsquo;t have to scale the features for discriminant analysis. For principal components
          you do.</p>
      </>
    ),
  },
  {
    id: "ld-c1", band: 3,
    statement: <>The within-class scatter is <M>{r`S_W = \begin{pmatrix}1&0.8\\0.8&1\end{pmatrix}`}</M>, and the class means differ by <M>{r`\mathbf d = (1, 0)`}</M>. So the second feature has the same mean in both classes. Is it useless? Fisher&rsquo;s direction is a multiple of <M>{r`(1, a)`}</M>.
      Find <M>a</M>, and the largest ratio <M>J</M>. (With the first feature alone, <M>J</M> is 1.)</>,
    hints: [<span key="1">The two features go up and down together inside each class. What does the second one tell you about the noise in the first?</span>, <span key="2">Subtract a part of the second feature, so that some of the noise cancels.</span>],
    answer: r`-0.8,\ \ \tfrac{25}9`, verify: "-0.8, 25/9",
    technique: "a feature without a signal can cancel noise",
    solution: (
      <>
        <MathBlock>{r`S_W^{-1}\mathbf d = \frac1{0.36}\begin{pmatrix}1&-0.8\\-0.8&1\end{pmatrix}\begin{pmatrix}1\\0\end{pmatrix} = \frac1{0.36}(1, -0.8), \qquad J = \frac1{0.36} = \frac{25}9 \approx 2.78.`}</MathBlock>
        <p>The ratio nearly triples.</p>
        <p><strong>Check:</strong> along (1, −0.8) the means still differ by 1, but the scatter is <M>{r`1 - 2 \cdot 0.64 + 0.64 = 0.36`}</M>. So looking at one feature at a time, and throwing out those that say nothing, can cost you a lot.</p>
      </>
    ),
  },
  {
    id: "ld-c2", band: 3,
    statement: <>You have 7 features. How many useful directions does discriminant analysis give for 4 classes whose means all lie on one straight line? And for 5 classes whose means all lie in one plane, but not on a line?</>,
    hints: [<span key="1">&ldquo;Classes minus one&rdquo; is only an upper limit. What is it really that counts?</span>, <span key="2">The between-class scatter is built from the differences of the means. How many independent ones are there?</span>],
    answer: r`1,\ \ 2`, verify: "1, 2",
    technique: "count the dimensions that the means span",
    solution: (
      <>
        <p>The between-class scatter is a sum of terms <M>{r`(\mathbf m_c - \mathbf m)(\mathbf m_c - \mathbf m)^\top`}</M>. Its rank is the number of independent differences between means: 1 for a line, 2 for a plane.</p>
        <p><strong>Check:</strong> four points &ldquo;normally&rdquo; span a space of 3 dimensions, and that&rsquo;s the usual 4 − 1. Only a special position gives less. The number of features doesn&rsquo;t matter, as long as it&rsquo;s large enough.</p>
      </>
    ),
  },
  {
    id: "ld-c3", band: 3, many: true,
    statement: <>Two normal classes share one covariance matrix <M>{r`\Sigma`}</M> and are equally frequent. Which are always true for the boundary of the best classifier?</>,
    hints: [<span key="1">At the midpoint of the two means, how do the two bells compare?</span>, <span key="2">The boundary is perpendicular to <M>{r`\mathbf w = \Sigma^{-1}(\boldsymbol\mu_1 - \boldsymbol\mu_0)`}</M>.</span>],
    options: opts(<>It passes through the midpoint of the two means.</>, <>It&rsquo;s perpendicular to the line that connects the means.</>, <>If one class becomes more frequent, it moves, but stays parallel to itself.</>, <>If both means are shifted by the same vector, the boundary is shifted by that vector too.</>),
    verify: "A, C, D",
    technique: "through the middle, but tilted by the covariance",
    solution: (
      <>
        <p>A: the midpoint is equally far from both means in the same way, so both bells have the same height there. C: only the constant <M>b</M> changes, not <M>{r`\mathbf w`}</M>. D: <M>{r`\mathbf w`}</M> depends on the difference of the means, and the midpoint moves along.</p>
        <p><strong>B</strong> would need <M>{r`\mathbf w`}</M> to be a multiple of <M>{r`\boldsymbol\mu_1 - \boldsymbol\mu_0`}</M>. For <M>{r`\Sigma = \begin{pmatrix}1&0\\0&4\end{pmatrix}`}</M> and the difference (1, 1), <M>{r`\mathbf w = (1, \tfrac14)`}</M>.</p>
        <p><strong>Check:</strong> B is right for round clouds, <M>{r`\Sigma = s^2I`}</M>. Then the rule is &ldquo;take the nearer mean&rdquo;.</p>
      </>
    ),
  },
  {
    id: "ld-c4", band: 3,
    statement: <>For some data with two classes, Fisher&rsquo;s direction is <M>{r`(3, -1)`}</M>. You code the classes as 0 and 1, and fit the labels by ordinary least squares with an intercept. The weight of the first feature comes out as 0.6. What&rsquo;s the weight of the second one?</>,
    hints: [<span key="1">You don&rsquo;t need the data. What do the two methods have in common?</span>, <span key="2">They give the same direction. Only the length is different.</span>],
    answer: r`-0.2`, verify: "-0.2",
    technique: "least squares on the labels finds Fisher's direction",
    solution: (
      <>
        <p>Least squares on 0 and 1 gives a multiple of Fisher&rsquo;s direction. The factor is <M>{r`0.6/3 = 0.2`}</M>, so the second weight is −0.2.</p>
        <p><strong>Check:</strong> why? The normal equation is <M>{r`S_T\mathbf w = c_1\mathbf d`}</M>, with the total scatter <M>{r`S_T = S_W + c_2\mathbf d\mathbf d^\top`}</M>. The extra part only produces another multiple of <M>{r`\mathbf d`}</M>. So <M>{r`S_W\mathbf w`}</M> is a multiple of{" "}
          <M>{r`\mathbf d`}</M>, and that&rsquo;s Fisher&rsquo;s condition.</p>
      </>
    ),
  },
];
