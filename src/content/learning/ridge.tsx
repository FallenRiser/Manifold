import { Solve } from "@/components/Solve";
import { M, MathBlock } from "@/components/Math";
import { opts } from "@/components/opts";
import type { Problem } from "@/components/Practice";

// Practice set for regularized-regression/ridge-by-hand. Recomputed in scripts/alg_cases/ridge.py.
const r = String.raw;

export const RIDGE_PROBLEMS: Problem[] = [
  {
    id: "rg-a1", band: 1,
    statement: <>For some data, <M>{r`X^\top X = \begin{pmatrix}4&2\\2&3\end{pmatrix}`}</M> and <M>{r`X^\top\mathbf y = (10, 9)`}</M>. Find the two least squares weights.</>,
    answer: r`1.5,\ \ 2`, verify: "1.5, 2",
    solution: (
      <Solve
        idea={<>Least squares needs only two tables of sums: <M>{r`X^\top X`}</M> and <M>{r`X^\top \mathbf y`}</M>. The weights solve the <strong>normal equations</strong> <M>{r`X^\top X \mathbf w = X^\top \mathbf y`}</M>. Here that’s two equations with two unknowns.</>}
        steps={[
          { do: <>Write the matrix equation as two ordinary equations.</>, math: r`4w_1 + 2w_2 = 10, \qquad 2w_1 + 3w_2 = 9` },
          { do: <>Twice the second minus the first.</>, math: r`4w_2 = 8 \quad\Rightarrow\quad w_2 = 2` },
          { do: <>That gave <M>{r`w_2 = 2`}</M>. Put it into the first equation.</>, math: r`4w_1 = 10 - 4 = 6 \quad\Rightarrow\quad w_1 = 1.5` },
        ]}
        check={<>The second equation: <M>{r`2 \cdot 1.5 + 3 \cdot 2 = 9`}</M>. Right. And you never saw a single row of the data: the sums hold everything that least squares wants to know.</>}
      />
    ),
  },
  {
    id: "rg-a2", band: 1,
    statement: <>One feature, with both columns centred: <M>{r`S_{xy} = 30`}</M> and <M>{r`S_{xx} = 10`}</M>. What&rsquo;s the least squares slope? And the ridge slope with <M>{r`\lambda = 5`}</M>?</>,
    answer: r`3,\ \ 2`, verify: "3, 2",
    solution: (
      <Solve
        idea={<>With one centred feature, least squares gives <M>{r`\frac{S_{xy}}{S_{xx}}`}</M>. <strong>Ridge</strong> adds the penalty below the line. So the slope gets smaller, but never exactly 0.</>}
        steps={[
          { do: <>With one centred feature, the slope is <M>{r`\frac{S_{xy}}{S_{xx}}`}</M>.</>, math: r`\frac{30}{10} = 3` },
          { do: <>Ridge adds <M>{r`\lambda`}</M> below, and that makes the slope smaller.</>, math: r`\frac{30}{10 + 5} = 2` },
        ]}
        check={<>The factor is <M>{r`\frac{10}{15} = \frac23`}</M>. With ten times as much data <M>{r`S_{xx}`}</M> would be 100, and the factor <M>{r`\frac{100}{105}`}</M>. So the more the data says, the less the penalty matters.</>}
      />
    ),
  },
  {
    id: "rg-a3", band: 1, many: true,
    statement: <>In which cases does least squares <em>not</em> have a single answer for the weights?</>,
    options: opts(<>Two columns are exactly the same.</>, <>There are 10 features and only 8 rows.</>, <>There&rsquo;s an intercept, and a yes-or-no column for each of the three colours a car can have.</>, <>Two columns have the correlation 0.9.</>),
    verify: "A, B, C",
    solution: (
      <Solve
        idea={<>There’s a single answer exactly if the columns of X are <strong>independent</strong>. If one column is a combination of the others, you can shift weight between them without changing any prediction.</>}
        choices={[
          <>If both columns are the same, only the sum of their two weights matters. You can take 1 away from one weight and add it to the other, and every prediction stays. So there are endlessly many best answers.</>,
          <>Ten columns with only 8 entries each can’t be independent.</>,
          <>Every car has exactly one colour. So the three columns add up to the column of ones.</>,
          <>Close, but not the same. There’s one answer, only a very shaky one.</>,
        ]}
        right="A, B, C"
        check={<>The test: is there a combination of the columns, not all weights 0, that gives 0 everywhere? In A it’s (1, −1), in C it’s (1, −1, −1, −1). For C, leave one colour out, and all is well.</>}
      />
    ),
  },
  {
    id: "rg-a4", band: 1,
    statement: <>You fit 100 rows with 4 features and an intercept, all columns independent. How many rows does the matrix <M>{r`X^\top X`}</M> have? What&rsquo;s the trace of the hat matrix? By which number do you divide the sum of the squared residuals to estimate the variance of the
      noise?</>,
    answer: r`5,\ \ 5,\ \ 95`, verify: "5, 5, 95",
    solution: (
      <Solve
        idea={<>The intercept is a column of ones, so it counts. The <strong>hat matrix</strong> turns the targets into predictions. It projects onto the space of the columns, and its trace is the dimension of that space. What’s left for the residuals is the rest.</>}
        steps={[
          { do: <>Columns, so rows of <M>{r`X^\top X`}</M>.</>, math: r`4 + 1 = 5` },
          { do: <>The trace of the hat matrix is the number of columns:</>, math: r`5` },
          { do: <>For the variance of the noise divide by</>, math: r`100 - 5 = 95` },
        ]}
        check={<>Think of 5 rows only: the fit would pass through all points, and nothing would be left to tell you about the noise: <M>{r`5 - 5 = 0`}</M>. So every weight uses up one row, so to speak.</>}
      />
    ),
  },
  {
    id: "rg-a5", band: 1, many: true,
    statement: <>You raise the ridge penalty <M>{r`\lambda`}</M> step by step, on the same data. Which are always true?</>,
    options: opts(<>The squared error on the training rows never gets smaller.</>, <>The length of the weight vector never gets larger.</>, <>Each single weight never gets larger in size.</>, <>From some <M>{r`\lambda`}</M> on, all weights are exactly 0.</>),
    verify: "A, B",
    solution: (
      <Solve
        idea={<>A larger penalty makes length more expensive. So the best answer gets <strong>shorter</strong> and pays for it with a worse fit. That’s a promise about the length as a whole, not about each weight.</>}
        choices={[
          <>At <M>{r`\lambda = 0`}</M> the method looks only at the squared error and finds the smallest possible. A higher penalty makes it look more at the weights and less at the error. So the error on the training rows can only grow or stay.</>,
          <>A higher <M>{r`\lambda`}</M> makes long weight vectors more expensive. So the method never chooses a longer one than before, and the length can only fall or stay.</>,
          <>Two alike columns share the work under a penalty. Then the smaller weight can grow.</>,
          <>A weight such as <M>{r`\frac{30}{10 + \lambda}`}</M> gets as small as you like, and it’s never 0.</>,
        ]}
        right="A, B"
        check={<>For C: with the matrix <M>{r`\begin{pmatrix} 1 & 0.9 \\ 0.9 & 1 \end{pmatrix}`}</M> and the plain weights (2, −0.5) the second weight first rises through 0 and becomes positive. For exact zeros you need the lasso.</>}
      />
    ),
  },
  {
    id: "rg-b1", band: 2,
    statement: <>Three columns: (1, 1, 1, 1), (1, 1, −1, −1) and (1, −1, 1, −1), and <M>{r`\mathbf y = (10, 6, 4, 0)`}</M>. Find the three least squares weights.</>,
    answer: r`5,\ \ 3,\ \ 2`, verify: "5, 3, 2",
    solution: (
      <Solve
        idea={<>Look at the columns first: every two of them have the dot product 0. So <M>{r`X^\top X`}</M> is diagonal, 4 on the diagonal, and each weight can be found <strong>alone</strong>: the dot product with y, divided by 4.</>}
        steps={[
          { do: <>The columns are at right angles. So each weight can be found alone: dot product with <M>{r`\mathbf y`}</M>, divided by the squared length.</>, math: r`\frac{10 + 6 + 4 + 0}{4} = 5`, why: <><MathBlock tight>{r`\frac{10 + 6 - 4 - 0}{4} = 3`}</MathBlock><MathBlock tight>{r`\frac{10 - 6 + 4 - 0}{4} = 2`}</MathBlock></> },
        ]}
        check={<>The predictions: <M>{r`5 + 3 + 2 = 10`}</M>, <M>{r`5 + 3 - 2 = 6`}</M>, <M>{r`5 - 3 + 2 = 4`}</M>, <M>{r`5 - 3 - 2 = 0`}</M>. A perfect fit. And if you dropped the third column, the other two weights wouldn’t change.</>}
      />
    ),
  },
  {
    id: "rg-b2", band: 2,
    statement: <>Let <M>{r`X^\top X = \begin{pmatrix}3&1\\1&3\end{pmatrix}`}</M> and <M>{r`X^\top\mathbf y = (13, 7)`}</M>. Find the two least squares weights, and then the two ridge weights for <M>{r`\lambda = 1`}</M>.</>,
    answer: r`4,\ \ 1,\ \ 3,\ \ 1`, verify: "4, 1, 3, 1",
    solution: (
      <Solve
        idea={<>Ridge solves nearly the same equations: only <M>{r`\lambda`}</M> is added to the <strong>diagonal</strong>. So solve twice, with 3 and with 4 on the diagonal. For a 2 by 2 matrix the inverse is quick: swap the diagonal, negate the others, divide by the determinant.</>}
        steps={[
          { do: <>Plain: the determinant is <M>{r`9 - 1 = 8`}</M>.</>, math: r`w_1 = \frac{3 \cdot 13 - 7}{8} = 4, \qquad w_2 = \frac{3 \cdot 7 - 13}{8} = 1` },
          { do: <>Ridge: the determinant is <M>{r`16 - 1 = 15`}</M>.</>, math: r`w_1 = \frac{4 \cdot 13 - 7}{15} = 3, \qquad w_2 = \frac{4 \cdot 7 - 13}{15} = 1` },
        ]}
        check={<>Put the last one in: <M>{r`4 \cdot 3 + 1 = 13`}</M> and <M>{r`3 + 4 = 7`}</M>. Right. Only the first weight changed. So the penalty shortens the vector as a whole, but it doesn’t shrink every weight by the same share.</>}
      />
    ),
  },
  {
    id: "rg-b3", band: 2, many: true,
    statement: <>Let <M>{r`H = X(X^\top X)^{-1}X^\top`}</M> be the hat matrix of a least squares fit with independent columns. Which are true?</>,
    options: opts(<>The residuals are <M>{r`(I - H)\mathbf y`}</M>.</>, <>Its trace is the number of weights.</>, <>If an entry <M>{r`h_{ii}`}</M> is almost 1, the fit passes almost exactly through point <M>i</M>, whatever its <M>y</M> is.</>, <><M>H</M> changes when you measure <M>{r`\mathbf y`}</M> again.</>),
    verify: "A, B, C",
    solution: (
      <Solve
        idea={<>The <strong>hat matrix</strong> H gives the predictions: <M>{r`\hat{\mathbf y} = H \mathbf y`}</M>. It’s a projection, and it’s built from X alone. The entries on its diagonal are the leverages.</>}
        choices={[
          <>The residuals are what’s left over: the measured values minus the predictions. So <M>{r`\mathbf y - H \mathbf y = (I - H) \mathbf y`}</M>.</>,
          <>The trace of a projection is the dimension it projects onto.</>,
          <>In a projection the squares of row i add up to <M>{r`h_{ii}`}</M>. If that’s almost 1, the rest of the row is almost 0. So the prediction is nearly <M>{r`y_i`}</M> itself.</>,
          <>Look at the formula: only X stands in it. If you measure again at the same places, X is the same, so H is the same.</>,
        ]}
        right="A, B, C"
        check={<>So you can find the points with the most pull <strong>before</strong> you’ve seen a single result. They depend only on where you measured.</>}
      />
    ),
  },
  {
    id: "rg-b4", band: 2,
    statement: <>The loss is <M>{r`(y - wx)^2 + \lambda w^2`}</M> with a single point <M>{r`x = 2`}</M>, <M>{r`y = 5`}</M>, and <M>{r`\lambda = 3`}</M>. Start at <M>{r`w = 1`}</M> and take one step of gradient descent with the learning rate 0.05. What&rsquo;s the new <M>w</M>? And where does <M>w</M> end up
      after very many steps?</>,
    answer: r`1.3,\ \ \tfrac{10}7`, verify: "1.3, 10/7",
    solution: (
      <Solve
        idea={<>The derivative has two parts: one from the error and one from the penalty. Take one step against it. In the end the walk stops where the derivative is 0, and that you can solve directly.</>}
        steps={[
          { do: <>The derivative at w = 1. The residual is <M>{r`5 - 2 = 3`}</M>.</>, math: r`-2 \cdot 2 \cdot 3 + 2 \cdot 3 \cdot 1 = -12 + 6 = -6` },
          { do: <>Go against the derivative, with the learning rate 0.05.</>, math: r`1 + 0.05 \cdot 6 = 1.3` },
          { do: <>The end: the ridge formula.</>, math: r`\frac{xy}{x^2 + \lambda} = \frac{10}{4 + 3} = \frac{10}{7}` },
        ]}
        check={<><M>{r`\frac{10}{7} \approx 1.43`}</M>, and the step went towards it. Without the penalty the goal would be 2.5, and the first step would lead to 1.6.</>}
      />
    ),
  },
  {
    id: "rg-b5", band: 2,
    statement: <>One centred feature with <M>{r`S_{xx} = 2`}</M>. The true weight is 2, and the noise in <M>y</M> has the variance 8. What&rsquo;s the variance of the least squares weight? For ridge with <M>{r`\lambda = 2`}</M>, what are the squared bias and the variance of the weight?</>,
    answer: r`4,\ \ 1,\ \ 1`, verify: "4, 1, 1",
    solution: (
      <Solve
        idea={<>Ridge multiplies the least squares weight by a factor below 1. So on average it’s <strong>too small</strong>: that’s the bias. But it also jumps about less: the variance falls by the square of the factor.</>}
        steps={[
          { do: <>The variance of the least squares weight is the noise divided by <M>{r`S_{xx}`}</M>.</>, math: r`\frac{\sigma^2}{S_{xx}} = \frac82 = 4` },
          { do: <>Ridge multiplies this weight by a fixed factor.</>, math: r`\frac{2}{2 + 2} = \frac12` },
          { do: <>The squared bias: on average 1 in place of 2.</>, math: r`(1 - 2)^2 = 1` },
          { do: <>A factor comes out of a variance squared.</>, math: r`\left(\frac12\right)^2 \cdot 4 = 1` },
        ]}
        check={<>Together 2, against 4 without a penalty. A wrong aim with a steady hand is better here than a true aim with a shaky one.</>}
      />
    ),
  },
  {
    id: "rg-b6", band: 2, many: true,
    statement: <>Two columns are exactly the same, and least squares only tells you that <M>{r`w_1 + w_2 = 5`}</M>. Now you use ridge with some <M>{r`\lambda > 0`}</M>. Which are true?</>,
    options: opts(<>The two weights are equal.</>, <>Their sum is less than 5.</>, <>The predictions are the same as with least squares.</>, <>As <M>{r`\lambda`}</M> goes to 0, both weights go to 2.5.</>),
    verify: "A, B, D",
    solution: (
      <Solve
        idea={<>With two equal columns only the <strong>sum</strong> of the weights matters for the predictions. Ridge also looks at the squares. For a fixed sum, two squares are smallest when both weights are equal.</>}
        choices={[
          <>Only the sum of the two weights matters for the predictions. For a given sum, the squares are smallest when both weights are equal. For a sum of 4, <M>{r`2^2 + 2^2 = 8`}</M>, but <M>{r`1^2 + 3^2 = 10`}</M>.</>,
          <>Least squares gives the sum 5. The penalty makes every weight a little dearer, so it also pulls the sum down a bit.</>,
          <>The predictions use the sum of the two weights. That’s smaller than 5 now, so the predictions change as well.</>,
          <>The shrinking vanishes with <M>{r`\lambda`}</M>, and the equal split stays.</>,
        ]}
        right="A, B, D"
        check={<>In formulas, if each column has the squared length s: <M>{r`s(w_1 + w_2) + \lambda w_i = 5s`}</M> for both. Subtract: <M>{r`w_1 = w_2`}</M>. The sum is <M>{r`\frac{10s}{2s + \lambda}`}</M>, below 5.</>}
      />
    ),
  },
  {
    id: "rg-b7", band: 2,
    statement: <>A line with an intercept is fitted at <M>{r`x = 0, 1, 2, 3, 9`}</M>. What&rsquo;s the leverage of the point at 9? And of the point at 3?</>,
    answer: r`0.92,\ \ 0.2`, verify: "0.92, 0.2",
    solution: (
      <Solve
        idea={<>The <strong>leverage</strong> says how much a point pulls the line towards itself. It has two parts: <M>{r`\frac1n`}</M>, the same for all, and a part that grows with the squared distance from the mean of x.</>}
        steps={[
          { do: <>The mean is <M>{r`\frac{0 + 1 + 2 + 3 + 9}{5} = 3`}</M>. The sum of the squares.</>, math: r`9 + 4 + 1 + 0 + 36 = 50` },
          { do: <>The point at 9 is 6 away from the mean, and <M>{r`6^2 = 36`}</M>. Put that into the formula for the leverage.</>, math: r`\frac15 + \frac{36}{50} = 0.2 + 0.72 = 0.92` },
          { do: <>The point at 3 stands at the mean.</>, math: r`0.2` },
        ]}
        check={<>All five are 0.38, 0.28, 0.22, 0.2 and 0.92. They add up to 2, the number of weights. So the point at 9 has used up nearly one of the two alone.</>}
      />
    ),
  },
  {
    id: "rg-b8", band: 2,
    statement: <>One centred feature is given in metres, with <M>{r`S_{xx} = 100`}</M>. By which factor does ridge with <M>{r`\lambda = 100`}</M> shrink the least squares slope? By which factor if the same lengths are given in centimetres, with the same <M>{r`\lambda`}</M>? (Round the second to four
      decimals.)</>,
    answer: r`0.5,\ \ 0.9999`, verify: "0.5, 0.9999",
    solution: (
      <Solve
        idea={<>The factor is <M>{r`\frac{S_{xx}}{S_{xx} + \lambda}`}</M>. In centimetres every x is 100 times as large, so <M>{r`S_{xx}`}</M> is <strong>10,000</strong> times as large. The same penalty then hardly counts.</>}
        steps={[
          { do: <>In metres, <M>{r`S_{xx}`}</M> is 100. The factor is <M>{r`\frac{S_{xx}}{S_{xx} + \lambda}`}</M>.</>, math: r`\frac{100}{100 + 100} = 0.5` },
          { do: <>In centimetres every length is 100 times as large, so <M>{r`S_{xx}`}</M> is 10,000 times as large.</>, math: r`\frac{1000000}{1000000 + 100} \approx 0.9999` },
        ]}
        check={<>Least squares wouldn’t have noticed the change of units. Ridge does, because a slope for each centimetre is a small number and costs nearly nothing. So bring all columns to the same scale before you use a penalty.</>}
      />
    ),
  },
  {
    id: "rg-c1", band: 3,
    statement: <>You only have a program for plain least squares without an intercept. One feature has the values 1 and 2, with the targets 3 and 6. You want the ridge weight for <M>{r`\lambda = 9`}</M>. Add one more row with the target 0. Which positive <M>x</M> do you give it? And what weight comes
      out?</>,
    hints: [<span key="1">Write down the sum of squares for the three rows. What does the new row add?</span>, <span key="2">It adds <M>{r`(0 - wx)^2 = x^2w^2`}</M>. Compare that with the penalty.</span>],
    answer: r`3,\ \ \tfrac{15}{14}`, verify: "3, 15/14",
    technique: "a penalty is a few extra rows",
    solution: (
      <Solve
        idea={<>An extra row with the target 0 adds <M>{r`(0 - xw)^2 = x^2 w^2`}</M> to the squared error. That looks just like the penalty <M>{r`\lambda w^2`}</M>. So choose x so that they’re equal.</>}
        steps={[
          { do: <>A row with x and target 0 adds <M>{r`w^2x^2`}</M> to the error. For the penalty <M>{r`9w^2`}</M>, <M>{r`x^2`}</M> must be 9.</>, math: r`x = 3` },
          { do: <>Plain least squares with three rows.</>, math: r`w = \frac{1 \cdot 3 + 2 \cdot 6 + 3 \cdot 0}{1 + 4 + 9} = \frac{15}{14}` },
        ]}
        check={<>The ridge formula has the same numbers: <M>{r`\frac{15}{5 + 9}`}</M>. With several features you add one such row for each. That also shows why ridge always has a single answer: these rows make the columns independent.</>}
      />
    ),
  },
  {
    id: "rg-c2", band: 3,
    statement: <>For one centred feature, least squares gives the slope 6, and ridge with <M>{r`\lambda = 10`}</M> gives 4. What does ridge give with <M>{r`\lambda = 20`}</M>?</>,
    hints: [<span key="1">You don&rsquo;t know <M>{r`S_{xx}`}</M>. But one of the numbers tells you.</span>, <span key="2">The factor is <M>{r`\frac{S_{xx}}{S_{xx} + 10} = \frac46`}</M>.</span>],
    answer: r`3`, verify: "3",
    technique: "one shrunken slope reveals how much data there is",
    solution: (
      <Solve
        idea={<>From two slopes you can work out <M>{r`S_{xx}`}</M>, because the factor <M>{r`\frac{S_{xx}}{S_{xx} + \lambda}`}</M> is known for one <M>{r`\lambda`}</M>. Then use it for the other one.</>}
        steps={[
          { do: <>Ridge multiplies the slope by <M>{r`\frac{S_{xx}}{S_{xx} + \lambda}`}</M>. Here 6 has become 4, so solve for <M>{r`S_{xx}`}</M>.</>, math: r`\frac{S_{xx}}{S_{xx} + 10} = \frac46 = \frac23 \quad\Rightarrow\quad 3S_{xx} = 2S_{xx} + 20 \quad\Rightarrow\quad S_{xx} = 20` },
          { do: <>Now put in <M>{r`\lambda = 20`}</M>.</>, math: r`6 \cdot \frac{20}{20 + 20} = 3` },
        ]}
        check={<>The slope falls from 6 to 4 to 3, not by equal amounts. But the <strong>reciprocals</strong> grow evenly: <M>{r`\frac{2}{12}, \frac{3}{12}, \frac{4}{12}`}</M>. So you don’t even need <M>{r`S_{xx}`}</M>.</>}
      />
    ),
  },
  {
    id: "rg-c3", band: 3, many: true,
    statement: <>You add one more column to <M>X</M> and fit again. Which are true?</>,
    hints: [<span key="1">The old weights, with 0 for the new column, are still allowed. What does that say about the error?</span>, <span key="2">For a copy, ask in how many ways the same prediction can now be written, and which of them costs least under the penalty.</span>],
    options: opts(<>With least squares, the squared error on the training rows can&rsquo;t get larger.</>, <>If the new column is a copy of an old one, the predictions of least squares change.</>, <>If the new column is a copy of an old one, the predictions of ridge can change.</>, <>Even a column of random numbers can make the training error of least squares smaller.</>),
    verify: "A, C, D",
    technique: "the old answer is still on offer",
    solution: (
      <Solve
        idea={<>A new column gives <strong>more</strong> candidates: the old fit is still possible, with the weight 0 for the new one. So the training error can’t rise. For a copy ask: does it bring a new direction? And what does it do to the penalty?</>}
        choices={[
          <>Give the new column the weight 0, and you have the old fit again. So the best new fit is at least as good on the training rows.</>,
          <>A copy brings no new direction. So the nearest point stays.</>,
          <>A weight u, split over two copies, costs <M>{r`2 \cdot (\frac u2)^2 = \frac12 u^2`}</M>. Half the penalty, so this feature shrinks less.</>,
          <>A random column is hardly ever exactly perpendicular to the residuals. So it always helps a little on the training rows.</>,
        ]}
        right="A, C, D"
        check={<>D is why a smaller training error proves nothing. It’s just what A promises for any column, useful or not.</>}
      />
    ),
  },
  {
    id: "rg-c4", band: 3,
    statement: <>One centred feature has <M>{r`S_{xx} = 1`}</M>. The noise in <M>y</M> has the variance 9, and the true weight is 3. Which <M>{r`\lambda`}</M> makes squared bias plus variance of the ridge weight smallest? And how large is that sum then?</>,
    hints: [<span key="1">Write both parts as fractions with <M>{r`(1 + \lambda)^2`}</M> below.</span>, <span key="2">The sum is <M>{r`\frac{9 + 9\lambda^2}{(1 + \lambda)^2}`}</M>. Where is it smallest? Try <M>{r`\lambda = 1`}</M> and its neighbours, or use the proof on this page.</span>],
    answer: r`1,\ \ 4.5`, verify: "1, 4.5",
    technique: "the best penalty is noise over signal",
    solution: (
      <Solve
        idea={<>From the proof on this page: the best <M>{r`\lambda`}</M> is the variance of the noise divided by the squared true weight. Then put it into “squared bias plus variance”.</>}
        steps={[
          { do: <>The best penalty is the noise variance divided by the squared true weight.</>, math: r`\lambda = \frac{9}{3^2} = 1` },
          { do: <>The factor is <M>{r`\frac{1}{1 + 1} = \frac12`}</M>. The squared bias, and the variance.</>, math: r`(1.5 - 3)^2 = 2.25, \qquad \frac14 \cdot 9 = 2.25` },
          { do: <>Add the squared bias and the variance.</>, math: r`4.5` },
        ]}
        check={<>Try neighbours: at 0 it’s 9, at <M>{r`\frac12`}</M> it’s 5, at 2 it’s 5 again. So 1 is the lowest. The catch: you’d have to know the true weight. That’s why <M>{r`\lambda`}</M> is chosen by testing on held-out rows.</>}
      />
    ),
  },
];
