import { Solve } from "@/components/Solve";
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
      <Solve
        idea={<><strong>Fisher’s ratio</strong> compares two things: how far apart are the class means (squared), and how much do the classes scatter around their own means? The first should be large, the second small.</>}
        steps={[
          { do: <>First the mean of each class.</>, math: r`\frac{1 + 3}{2} = 2, \qquad \frac{6 + 8 + 10}{3} = 8` },
          { do: <>For each value, take the distance from its own class mean, square it, and add up.</>, math: r`(1 + 1) + (4 + 0 + 4) = 10` },
          { do: <>Divide the squared distance of the means by the scatter.</>, math: r`\frac{(8 - 2)^2}{10} = 3.6` },
        ]}
        check={<>Multiply all five values by 10: the distance squared and the scatter both grow a hundredfold. The ratio stays. So it doesn’t notice the unit.</>}
      />
    ),
  },
  {
    id: "ld-a2", band: 1,
    statement: <>The within-class scatter is <M>{r`S_W = \begin{pmatrix}2&0\\0&5\end{pmatrix}`}</M>, and the difference of the class means is <M>{r`\mathbf d = (4, -5)`}</M>. Fisher&rsquo;s direction is a multiple of <M>{r`(1, a)`}</M>. Find <M>a</M>, and the largest possible
      ratio <M>J</M>.</>,
    answer: r`-\tfrac12,\ \ 13`, verify: "-1/2, 13",
    solution: (
      <Solve
        idea={<>The best direction is <M>{r`S_W^{-1}\mathbf d`}</M>: the difference of the means, but each feature <strong>divided</strong> by how much it scatters. A steady feature counts more. With a diagonal matrix you simply divide.</>}
        steps={[
          { do: <>The matrix is diagonal, so simply divide each entry of <M>{r`\mathbf d`}</M> by its scatter.</>, math: r`\left(\frac42, \frac{-5}{5}\right) = (2, -1)` },
          { do: <>Write it as a multiple of <M>{r`(1, a)`}</M>: divide both entries by 2.</>, math: r`a = -\frac12` },
          { do: <>The largest ratio is <M>{r`\mathbf d \cdot S_W^{-1}\mathbf d`}</M>.</>, math: r`4 \cdot 2 + (-5)(-1) = 13` },
        ]}
        check={<>With a diagonal scatter each feature has a ratio of its own: <M>{r`\frac{16}{2} = 8`}</M> and <M>{r`\frac{25}{5} = 5`}</M>. The best mix adds them up: 13.</>}
      />
    ),
  },
  {
    id: "ld-a3", band: 1, many: true,
    statement: <>Which are true about Fisher&rsquo;s linear discriminant?</>,
    options: opts(<>It uses the class labels.</>, <>For the same distance between the projected means, less scatter inside the classes is better.</>, <>The best direction always points from one class mean to the other.</>, <>If <M>{r`\mathbf w`}</M> is a best direction, then so is <M>{r`-3\mathbf w`}</M>.</>),
    verify: "A, B, D",
    solution: (
      <Solve
        idea={<>Fisher’s method uses the labels, because without them there are no class means. And its direction isn’t simply the line between the means: the scatter turns it.</>}
        choices={[
          <>The method wants the classes to end up far apart. For that it needs the mean of each class, so it must know which row belongs to which class.</>,
          <>In Fisher’s ratio, the distance of the means stands on top and the scatter inside the classes below. For the same top, a smaller bottom gives a larger ratio.</>,
          <>The best direction is <M>{r`S_W^{-1}\mathbf d`}</M>. That’s along <M>{r`\mathbf d`}</M> only in special cases, for example for round classes.</>,
          <>A factor multiplies both parts of the ratio by its square.</>,
        ]}
        right="A, B, D"
        check={<>An example for C: with the scatter 2 and 5 on the diagonal and <M>{r`\mathbf d = (1, 1)`}</M> the direction is <M>{r`(\frac12, \frac15)`}</M>, so a multiple of (5, 2). That’s not (1, 1).</>}
      />
    ),
  },
  {
    id: "ld-a4", band: 1,
    statement: <>The direction is <M>{r`\mathbf w = (1, 2)`}</M>, and the class means are <M>{r`(1, 1)`}</M> and <M>{r`(5, 3)`}</M>. Both classes are equally frequent. What are the projected means, the first class first? Where&rsquo;s the threshold?</>,
    answer: r`3,\ \ 11,\ \ 7`, verify: "3, 11, 7",
    solution: (
      <Solve
        idea={<>To project means: form the dot product with <M>{r`\mathbf w`}</M>. Then every row is just one number. If both classes are equally frequent, the threshold lies halfway between the projected means.</>}
        steps={[
          { do: <>Project each mean: take its dot product with <M>{r`(1, 2)`}</M>.</>, math: r`1 \cdot 1 + 2 \cdot 1 = 3, \qquad 1 \cdot 5 + 2 \cdot 3 = 11` },
          { do: <>Both classes are equally frequent, so the threshold lies halfway.</>, math: r`\frac{3 + 11}{2} = 7` },
        ]}
        check={<>The midpoint of the two means is (3, 2), and it projects to <M>{r`3 + 4 = 7`}</M>. So the boundary <M>{r`x_1 + 2x_2 = 7`}</M> passes through it.</>}
      />
    ),
  },
  {
    id: "ld-a5", band: 1,
    statement: <>How many useful directions does discriminant analysis give at most: for 3 classes and 10 features, for 6 classes and 4 features, and for 2 classes and 50 features?</>,
    answer: r`2,\ \ 4,\ \ 1`, verify: "2, 4, 1",
    solution: (
      <Solve
        idea={<>Only directions in which the class <strong>means</strong> differ are useful. With <M>{r`C`}</M> classes the means span at most <M>{r`C - 1`}</M> dimensions: two points lie on a line, three in a plane. And you can’t have more directions than features.</>}
        steps={[
          { do: <>Take the smaller of “classes minus 1” and “features”.</>, math: r`\min(2, 10) = 2, \qquad \min(5, 4) = 4, \qquad \min(1, 50) = 1` },
        ]}
        check={<>For two classes it’s always a single direction, however many features there are. That’s why Fisher’s method for two classes gives one vector.</>}
      />
    ),
  },
  {
    id: "ld-b1", band: 2,
    statement: <>Class A has the points (1, 0) and (3, 2), and class B has (3, 11) and (5, 7). Fisher&rsquo;s direction is a multiple of <M>{r`(1, a)`}</M>. Find <M>a</M>, and the largest ratio <M>J</M>.</>,
    answer: r`1,\ \ 10`, verify: "1, 10",
    solution: (
      <Solve
        idea={<>Four steps: the class means, the scatter matrix of each class (add them), the inverse, and then <M>{r`S_W^{-1}\mathbf d`}</M>. Each class has two points, so they lie at plus and minus the same vector from their mean.</>}
        steps={[
          { do: <>The means, and their difference.</>, math: r`(2, 1), \quad (4, 9), \qquad \mathbf d = (2, 8)` },
          { do: <>A is off by ±(1, 1), B by ±(1, −2).</>, math: r`S_W = \begin{pmatrix} 2 & 2 \\ 2 & 2 \end{pmatrix} + \begin{pmatrix} 2 & -4 \\ -4 & 8 \end{pmatrix} = \begin{pmatrix} 4 & -2 \\ -2 & 10 \end{pmatrix}` },
          { do: <>The determinant is <M>{r`40 - 4 = 36`}</M>. The direction.</>, math: r`\frac{1}{36}\begin{pmatrix} 10 & 2 \\ 2 & 4 \end{pmatrix}\begin{pmatrix} 2 \\ 8 \end{pmatrix} = \frac{1}{36}\begin{pmatrix} 36 \\ 36 \end{pmatrix} = (1, 1)` },
          { do: <>So <M>{r`a = 1`}</M>, and the ratio.</>, math: r`\mathbf d \cdot (1, 1) = 2 + 8 = 10` },
        ]}
        check={<>Project onto (1, 1): A gives 1 and 5, B gives 14 and 12. The means are 3 and 13, the scatter is <M>{r`8 + 2 = 10`}</M>, and <M>{r`\frac{100}{10} = 10`}</M>.</>}
      />
    ),
  },
  {
    id: "ld-b2", band: 2,
    statement: <>One feature is normal in both classes, with the variance 9. The means are 10 and 16, and both classes are equally frequent. Where&rsquo;s the boundary? The log odds of the second class are <M>{r`b + wx`}</M>. What&rsquo;s <M>w</M>, and what are the log odds at{" "}
      <M>{r`x = 19`}</M>?</>,
    answer: r`13,\ \ \tfrac23,\ \ 4`, verify: "13, 2/3, 4",
    solution: (
      <Solve
        idea={<>Two bells of equal width: the boundary lies halfway between the means (for equally frequent classes). The <strong>log odds</strong> are a straight line that’s 0 at the boundary. Its slope is the distance of the means, divided by the variance.</>}
        steps={[
          { do: <>With equal shares and the same variance, the boundary lies halfway.</>, math: r`\frac{10 + 16}{2} = 13` },
          { do: <>The slope is the difference of the means divided by the variance.</>, math: r`\frac{16 - 10}{9} = \frac23` },
          { do: <>The log odds are 0 at the boundary, and rise by <M>{r`\frac23`}</M> with each step. 19 is 6 steps away.</>, math: r`\frac23 (19 - 13) = 4` },
        ]}
        check={<>From the two bells directly: the exponents are <M>{r`-\frac{(19-16)^2}{18}`}</M> and <M>{r`-\frac{(19-10)^2}{18}`}</M>. Their difference is <M>{r`\frac{81 - 9}{18} = 4`}</M>.</>}
      />
    ),
  },
  {
    id: "ld-b3", band: 2, many: true,
    statement: <>You compare linear discriminant analysis with logistic regression, for two classes. Which are true?</>,
    options: opts(<>Both have a linear boundary.</>, <>Discriminant analysis assumes normal clouds with the same covariance matrix in both classes.</>, <>If a line separates the classes perfectly, the weights of discriminant analysis grow without end.</>, <>Logistic regression doesn&rsquo;t assume how the features are spread inside the classes.</>),
    verify: "A, B, D",
    solution: (
      <Solve
        idea={<>Both methods end with log odds of the form <M>{r`b + \mathbf w \cdot \mathbf x`}</M>. But they get there in different ways: discriminant analysis models how the <strong>features</strong> are spread in each class, logistic regression only the <strong>label</strong>, given the features.</>}
        choices={[
          <>Both work out a weighted sum of the features and compare it with a number. The points where the two are equal lie on a straight line, or a plane.</>,
          <>Its line comes from comparing two bell curves with the same shape. That’s what “normal with a common covariance matrix” means. Logistic regression doesn’t assume anything of the kind about the features.</>,
          <>That happens to logistic regression. Discriminant analysis computes means and a covariance matrix, and those are finite.</>,
          <>It only models the chance of the label, given the features. How the features themselves are spread never appears in its formula.</>,
        ]}
        right="A, B, D"
        check={<>The price of B: a few outliers shift the means and blow up the covariance. Logistic regression hardly cares about points far out on the right side.</>}
      />
    ),
  },
  {
    id: "ld-b4", band: 2,
    statement: <>Three classes have the values (1, 3), (5, 7) and (9, 11). Find the total scatter around the mean of all six, the scatter within the classes, and the scatter between them (each class mean&rsquo;s squared distance from the overall mean, times the size of the class).</>,
    answer: r`70,\ \ 6,\ \ 64`, verify: "70, 6, 64",
    solution: (
      <Solve
        idea={<>Three sums of squares. <strong>Total</strong>: every value against the overall mean. <strong>Within</strong>: every value against its class mean. <strong>Between</strong>: every class mean against the overall mean, times the size of the class.</>}
        steps={[
          { do: <>The means: 6 overall, and 2, 6, 10 for the classes.</> },
          { do: <>Total: the squared distance of every value from 6.</>, math: r`25 + 9 + 1 + 1 + 9 + 25 = 70` },
          { do: <>Within: each value is 1 away from its class mean.</>, math: r`6 \cdot 1 = 6` },
          { do: <>Between: the squared distance of each class mean from 6, times its 2 members.</>, math: r`2 \cdot (16 + 0 + 16) = 64` },
        ]}
        check={<>Total is always within plus between: <M>{r`6 + 64 = 70`}</M>. So if you know two of them, you have the third.</>}
      />
    ),
  },
  {
    id: "ld-b5", band: 2,
    statement: <>One feature is normal with the variance 4 in both classes. The means are 0 for class A and 4 for class B. Class A is <M>{r`e^2`}</M> times as frequent as class B. Where&rsquo;s the boundary? And where would it be if B were <M>{r`e^2`}</M> times as frequent as A?</>,
    answer: r`4,\ \ 0`, verify: "4, 0",
    solution: (
      <Solve
        idea={<>The log odds have two parts: what the feature says, and how frequent the classes are. If A is <M>{r`e^2`}</M> times as frequent, the log odds of B get <M>{r`-2`}</M>. The boundary is where the sum is 0.</>}
        steps={[
          { do: <>The feature: the slope is <M>{r`\frac{4 - 0}{4} = 1`}</M>, and it’s 0 at the middle, 2.</>, math: r`x - 2` },
          { do: <>If A is <M>{r`e^2`}</M> times as frequent, 2 is taken away from the log odds. Set them to 0.</>, math: r`(x - 2) - 2 = 0 \quad\Rightarrow\quad x = 4` },
          { do: <>If B is <M>{r`e^2`}</M> times as frequent, 2 is added instead.</>, math: r`(x - 2) + 2 = 0 \quad\Rightarrow\quad x = 0` },
        ]}
        check={<>The boundary moves <strong>away</strong> from the frequent class. In the first case it stands right on the mean of B: half of all B get called A, and that’s still the best rule, because B is so rare.</>}
      />
    ),
  },
  {
    id: "ld-b6", band: 2, many: true,
    statement: <>You compare Fisher&rsquo;s directions with principal components. Which are true?</>,
    options: opts(<>The first principal component can be the worst direction for telling the classes apart.</>, <>For 3 classes, discriminant analysis gives at most 2 directions, whatever the number of features.</>, <>Principal components need the class labels.</>, <>Both give new features that are linear combinations of the old ones.</>),
    verify: "A, B, D",
    solution: (
      <Solve
        idea={<><strong>PCA</strong> looks for the largest spread of all rows and doesn’t know the classes. <strong>Fisher</strong> looks for the direction that separates the classes. The two can be completely different.</>}
        choices={[
          <>Take two long, thin, parallel clouds side by side. The largest spread runs along both, and there their shadows cover each other.</>,
          <>The directions come from the differences between the class means. Three points always lie in one plane, so there are at most 2 such directions, even with 50 features. With K classes there are at most <M>{r`K - 1`}</M>.</>,
          <>Principal components only look for the directions in which the rows spread out most. Which class a row belongs to is never asked.</>,
          <>Every new feature is a dot product <M>{r`\mathbf w \cdot \mathbf x`}</M>.</>,
        ]}
        right="A, B, D"
        check={<>So if you reduce the features <strong>before</strong> you classify, PCA may throw away just the direction you need.</>}
      />
    ),
  },
  {
    id: "ld-b7", band: 2,
    statement: <>There are 3 classes and 5 features. How many numbers does discriminant analysis with one shared covariance matrix estimate: means, covariance, and free class shares? And how many if each class gets its own covariance matrix?</>,
    answer: r`32,\ \ 62`, verify: "32, 62",
    solution: (
      <Solve
        idea={<>Count what has to be estimated: a mean for each class and feature, the covariance matrix (it’s symmetric, so only the upper half), and the shares of the classes (they add up to 1, so one is free of charge).</>}
        steps={[
          { do: <>Three means with 5 entries, a symmetric 5 by 5 matrix, and two free class shares.</>, math: r`3 \cdot 5 = 15, \qquad \frac{5 \cdot 6}{2} = 15, \qquad 3 - 1 = 2` },
          { do: <>With one shared matrix, add the three numbers.</>, math: r`15 + 15 + 2 = 32` },
          { do: <>With a matrix for each class, the 15 come three times.</>, math: r`15 + 3 \cdot 15 + 2 = 62` },
        ]}
        check={<>With 50 features a single covariance matrix already has 1,275 numbers. With few rows that’s where the method gets into trouble, and separate matrices make it worse.</>}
      />
    ),
  },
  {
    id: "ld-b8", band: 2, many: true,
    statement: <>You multiply the first feature by 10, for all rows, and repeat the analysis. Which of these change?</>,
    options: opts(<>the class that discriminant analysis predicts for each row</>, <>the largest value of Fisher&rsquo;s ratio</>, <>the direction <M>{r`\mathbf w`}</M></>, <>the directions of the principal components</>),
    verify: "C, D",
    solution: (
      <Solve
        idea={<>If a feature is given in another unit, Fisher’s method simply gives it another <strong>weight</strong>: a tenth, for a feature ten times as large. The projected number stays the same. PCA has no such safeguard.</>}
        choices={[
          <>It depends only on <M>{r`\mathbf w \cdot \mathbf x`}</M>, and that hasn’t changed.</>,
          <>Fisher’s ratio is worked out from the projected numbers. The new weights balance the factor 10, so the projected numbers stay the same, and the ratio does too.</>,
          <>The weight of the first feature becomes a tenth, compared with the others.</>,
          <>The first feature now has a hundred times the variance and draws the first component to itself.</>,
        ]}
        right="C, D"
        check={<>With the numbers from ld-a2: 200 and 40 in place of 2 and 4. <M>{r`\frac{40^2}{200} + 5 = 13`}</M>, as before. So scale the features for PCA, but you don’t have to for discriminant analysis.</>}
      />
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
      <Solve
        idea={<>A feature whose mean is the same in both classes seems useless. But if it goes along with the first one, it can <strong>take noise out</strong>: it tells you which part of the first feature is just scatter. The inverse of <M>{r`S_W`}</M> does that by itself.</>}
        steps={[
          { do: <>The inverse has the determinant <M>{r`1 - 0.64 = 0.36`}</M>.</>, math: r`S_W^{-1}\mathbf d = \frac{1}{0.36}\begin{pmatrix} 1 & -0.8 \\ -0.8 & 1 \end{pmatrix}\begin{pmatrix} 1 \\ 0 \end{pmatrix} = \frac{1}{0.36}(1, -0.8)`, why: <><MathBlock tight>{r`a = -0.8`}</MathBlock></> },
          { do: <>The largest value of Fisher’s ratio is <M>{r`\mathbf d \cdot S_W^{-1}\mathbf d`}</M>.</>, math: r`\mathbf d \cdot S_W^{-1}\mathbf d = \frac{1}{0.36} = \frac{25}{9} \approx 2.78` },
        ]}
        check={<>Along (1, −0.8) the means still differ by 1, but the scatter is only <M>{r`1 - 2 \cdot 0.64 + 0.64 = 0.36`}</M>. So throwing out features one at a time because they “say nothing” can cost you a lot.</>}
      />
    ),
  },
  {
    id: "ld-c2", band: 3,
    statement: <>You have 7 features. How many useful directions does discriminant analysis give for 4 classes whose means all lie on one straight line? And for 5 classes whose means all lie in one plane, but not on a line?</>,
    hints: [<span key="1">&ldquo;Classes minus one&rdquo; is only an upper limit. What is it really that counts?</span>, <span key="2">The between-class scatter is built from the differences of the means. How many independent ones are there?</span>],
    answer: r`1,\ \ 2`, verify: "1, 2",
    technique: "count the dimensions that the means span",
    solution: (
      <Solve
        idea={<>Useful are only directions in which the class means differ. So count the dimension of the space that the means span, seen from their centre. Normally that’s classes minus 1, but a special position gives <strong>less</strong>.</>}
        steps={[
          { do: <>If all means lie on one line, there’s only one direction in which they differ. So the number is</>, math: r`1` },
          { do: <>Means in one plane, not on a line.</>, math: r`2` },
        ]}
        check={<>Four points normally span a space of 3 dimensions: that’s the usual 4 − 1. The number of features, 7, doesn’t matter here, as long as it’s large enough.</>}
      />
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
      <Solve
        idea={<>The boundary is <M>{r`\mathbf w \cdot \mathbf x + b = 0`}</M> with <M>{r`\mathbf w = \Sigma^{-1}(\text{difference of the means})`}</M>. The shares of the classes are only in <M>{r`b`}</M>. For equal shares the midpoint of the means lies on it.</>}
        choices={[
          <>At the midpoint, both bells have the same height, and the classes are equally frequent. So neither class is ahead there, and the boundary passes through it.</>,
          <>That needs <M>{r`\mathbf w`}</M> to point along the difference. That’s so only for special clouds, for example round ones.</>,
          <>How often a class appears enters only the constant <M>{r`b`}</M>. The direction <M>{r`\mathbf w`}</M> comes from the means and the covariance matrix alone. So the line shifts sideways, and it doesn’t turn.</>,
          <>The difference of the means stays, and the midpoint moves along.</>,
        ]}
        right="A, C, D"
        check={<>Break B: the variances 1 and 4, and the difference (1, 1). Then <M>{r`\mathbf w = (1, \frac14)`}</M>, not (1, 1). For round clouds the rule is simply “take the nearer mean”.</>}
      />
    ),
  },
  {
    id: "ld-c4", band: 3,
    statement: <>For some data with two classes, Fisher&rsquo;s direction is <M>{r`(3, -1)`}</M>. You code the classes as 0 and 1, and fit the labels by ordinary least squares with an intercept. The weight of the first feature comes out as 0.6. What&rsquo;s the weight of the second one?</>,
    hints: [<span key="1">You don&rsquo;t need the data. What do the two methods have in common?</span>, <span key="2">They give the same direction. Only the length is different.</span>],
    answer: r`-0.2`, verify: "-0.2",
    technique: "least squares on the labels finds Fisher's direction",
    solution: (
      <Solve
        idea={<>A fact worth knowing: if you code the two classes as 0 and 1 and fit an ordinary least squares line, the weights are a <strong>multiple</strong> of Fisher’s direction. So you only need the factor.</>}
        steps={[
          { do: <>The factor from the first weight.</>, math: r`\frac{0.6}{3} = 0.2` },
          { do: <>The second weight is the same factor times <M>{r`-1`}</M>.</>, math: r`0.2 \cdot (-1) = -0.2` },
        ]}
        check={<>Why is it so? The normal equation contains the total scatter, that’s <M>{r`S_W`}</M> plus a multiple of <M>{r`\mathbf d \mathbf d^\top`}</M>. The extra part only produces another multiple of <M>{r`\mathbf d`}</M>. So <M>{r`S_W \mathbf w`}</M> points along <M>{r`\mathbf d`}</M>: Fisher’s condition.</>}
      />
    ),
  },
];
