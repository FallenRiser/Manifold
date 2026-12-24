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
      <>
        <p>Solve <M>{r`4w_1 + 2w_2 = 10`}</M> and <M>{r`2w_1 + 3w_2 = 9`}</M>. Twice the second minus the first is <M>{r`4w_2 = 8`}</M>, so <M>{r`w_2 = 2`}</M> and <M>{r`w_1 = 1.5`}</M>.</p>
        <p><strong>Check:</strong> <M>{r`2 \cdot 1.5 + 3 \cdot 2 = 9`}</M>. You never saw a single row of the data. These two tables of sums hold everything that least squares wants to know.</p>
      </>
    ),
  },
  {
    id: "rg-a2", band: 1,
    statement: <>One feature, with both columns centred: <M>{r`S_{xy} = 30`}</M> and <M>{r`S_{xx} = 10`}</M>. What&rsquo;s the least squares slope? And the ridge slope with <M>{r`\lambda = 5`}</M>?</>,
    answer: r`3,\ \ 2`, verify: "3, 2",
    solution: (
      <>
        <MathBlock>{r`\frac{30}{10} = 3, \qquad \frac{30}{10 + 5} = 2.`}</MathBlock>
        <p><strong>Check:</strong> the factor is <M>{r`\tfrac{10}{15} = \tfrac23`}</M>. With ten times as much data, <M>{r`S_{xx} = 100`}</M>, it would be <M>{r`\tfrac{100}{105}`}</M>. The more the data says, the less the penalty matters.</p>
      </>
    ),
  },
  {
    id: "rg-a3", band: 1, many: true,
    statement: <>In which cases does least squares <em>not</em> have a single answer for the weights?</>,
    options: opts(<>Two columns are exactly the same.</>, <>There are 10 features and only 8 rows.</>, <>There&rsquo;s an intercept, and a yes-or-no column for each of the three colours a car can have.</>, <>Two columns have the correlation 0.9.</>),
    verify: "A, B, C",
    solution: (
      <>
        <p>In each of these, some column is a combination of the others. A is plain. B: ten columns with only 8 entries each can&rsquo;t be independent. C: every car has exactly one colour, so the three columns add up to the column of ones.</p>
        <p><strong>D</strong>: 0.9 is close, but not the same. There&rsquo;s one answer. It&rsquo;s only very shaky, because a small change in the data moves it a lot.</p>
        <p><strong>Check:</strong> the test is whether <M>{r`X\mathbf w = \mathbf 0`}</M> has a solution other than 0. In A it&rsquo;s (1, −1), in C it&rsquo;s (1, −1, −1, −1).</p>
      </>
    ),
  },
  {
    id: "rg-a4", band: 1,
    statement: <>You fit 100 rows with 4 features and an intercept, all columns independent. How many rows does the matrix <M>{r`X^\top X`}</M> have? What&rsquo;s the trace of the hat matrix? By which number do you divide the sum of the squared residuals to estimate the variance of the
      noise?</>,
    answer: r`5,\ \ 5,\ \ 95`, verify: "5, 5, 95",
    solution: (
      <>
        <p>The column of ones counts, so there are 5 columns, and <M>{r`X^\top X`}</M> is 5 by 5. The hat matrix is 100 by 100, but it projects onto a space of dimension 5, so its trace is 5. The residuals live in what&rsquo;s left: <M>{r`100 - 5 = 95`}</M>.</p>
        <p><strong>Check:</strong> if there were 5 rows, the fit would go through all points, and nothing would be left to tell you about the noise: <M>{r`5 - 5 = 0`}</M>.</p>
      </>
    ),
  },
  {
    id: "rg-a5", band: 1, many: true,
    statement: <>You raise the ridge penalty <M>{r`\lambda`}</M> step by step, on the same data. Which are always true?</>,
    options: opts(<>The squared error on the training rows never gets smaller.</>, <>The length of the weight vector never gets larger.</>, <>Each single weight never gets larger in size.</>, <>From some <M>{r`\lambda`}</M> on, all weights are exactly 0.</>),
    verify: "A, B",
    solution: (
      <>
        <p>A larger <M>{r`\lambda`}</M> makes length more expensive. So the best answer gets shorter (B) and pays for it with a worse fit (A).</p>
        <p><strong>C</strong>: only the length as a whole is promised. With <M>{r`X^\top X = \begin{pmatrix}1&0.9\\0.9&1\end{pmatrix}`}</M> and the plain weights (2, −0.5), the second weight first rises through 0 and becomes positive.</p>
        <p><strong>D</strong>: a weight like <M>{r`\tfrac{30}{10 + \lambda}`}</M> gets as small as you like, and it&rsquo;s never 0.</p>
        <p><strong>Check:</strong> for C, two alike columns share the work under a penalty. Before, one of them had been used to correct the other.</p>
      </>
    ),
  },
  {
    id: "rg-b1", band: 2,
    statement: <>Three columns: (1, 1, 1, 1), (1, 1, −1, −1) and (1, −1, 1, −1), and <M>{r`\mathbf y = (10, 6, 4, 0)`}</M>. Find the three least squares weights.</>,
    answer: r`5,\ \ 3,\ \ 2`, verify: "5, 3, 2",
    solution: (
      <>
        <p>The columns are perpendicular, so <M>{r`X^\top X = 4I`}</M>, and each weight can be found alone: a dot product with <M>{r`\mathbf y`}</M>, divided by 4.</p>
        <MathBlock>{r`\tfrac{10 + 6 + 4 + 0}4 = 5, \qquad \tfrac{10 + 6 - 4 - 0}4 = 3, \qquad \tfrac{10 - 6 + 4 - 0}4 = 2.`}</MathBlock>
        <p><strong>Check:</strong> the predictions are 10, 6, 4 and 0, a perfect fit. And if you dropped the third column, the other two weights wouldn&rsquo;t change. With columns that aren&rsquo;t perpendicular, they would.</p>
      </>
    ),
  },
  {
    id: "rg-b2", band: 2,
    statement: <>Let <M>{r`X^\top X = \begin{pmatrix}3&1\\1&3\end{pmatrix}`}</M> and <M>{r`X^\top\mathbf y = (13, 7)`}</M>. Find the two least squares weights, and then the two ridge weights for <M>{r`\lambda = 1`}</M>.</>,
    answer: r`4,\ \ 1,\ \ 3,\ \ 1`, verify: "4, 1, 3, 1",
    solution: (
      <>
        <p>Plain: the determinant is 8.</p>
        <MathBlock>{r`\mathbf w = \tfrac18(3 \cdot 13 - 7,\ 3 \cdot 7 - 13) = \tfrac18(32, 8) = (4, 1).`}</MathBlock>
        <p>Ridge: put 4 on the diagonal instead of 3. The determinant is 15.</p>
        <MathBlock>{r`\mathbf w = \tfrac1{15}(4 \cdot 13 - 7,\ 4 \cdot 7 - 13) = \tfrac1{15}(45, 15) = (3, 1).`}</MathBlock>
        <p><strong>Check:</strong> only the first weight changed. The penalty shortens the vector from <M>{r`\sqrt{17}`}</M> to <M>{r`\sqrt{10}`}</M>, but it doesn&rsquo;t shrink every weight by the same share.</p>
      </>
    ),
  },
  {
    id: "rg-b3", band: 2, many: true,
    statement: <>Let <M>{r`H = X(X^\top X)^{-1}X^\top`}</M> be the hat matrix of a least squares fit with independent columns. Which are true?</>,
    options: opts(<>The residuals are <M>{r`(I - H)\mathbf y`}</M>.</>, <>Its trace is the number of weights.</>, <>If an entry <M>{r`h_{ii}`}</M> is almost 1, the fit passes almost exactly through point <M>i</M>, whatever its <M>y</M> is.</>, <><M>H</M> changes when you measure <M>{r`\mathbf y`}</M> again.</>),
    verify: "A, B, C",
    solution: (
      <>
        <p>A: <M>{r`\mathbf y - \hat{\mathbf y} = \mathbf y - H\mathbf y`}</M>. B: <M>H</M> is a projection, and its trace is the dimension it projects onto. C: <M>{r`\hat y_i = h_{ii}y_i`}</M> plus the other terms. In a projection the squares of row <M>i</M> add up to <M>{r`h_{ii}`}</M>, so if <M>{r`h_{ii}`}</M> is almost
          1, the rest of the row is almost 0.</p>
        <p><strong>D</strong>: there&rsquo;s no <M>{r`\mathbf y`}</M> in the formula. <M>H</M> depends only on where you measured.</p>
        <p><strong>Check:</strong> so you can find the points with the most pull before you&rsquo;ve seen a single result.</p>
      </>
    ),
  },
  {
    id: "rg-b4", band: 2,
    statement: <>The loss is <M>{r`(y - wx)^2 + \lambda w^2`}</M> with a single point <M>{r`x = 2`}</M>, <M>{r`y = 5`}</M>, and <M>{r`\lambda = 3`}</M>. Start at <M>{r`w = 1`}</M> and take one step of gradient descent with the learning rate 0.05. What&rsquo;s the new <M>w</M>? And where does <M>w</M> end up
      after very many steps?</>,
    answer: r`1.3,\ \ \tfrac{10}7`, verify: "1.3, 10/7",
    solution: (
      <>
        <MathBlock>{r`\frac{dL}{dw} = -2x(y - wx) + 2\lambda w = -4 \cdot 3 + 6 \cdot 1 = -6, \qquad w = 1 + 0.05 \cdot 6 = 1.3.`}</MathBlock>
        <p>It stops where the slope is 0: <M>{r`w = \frac{xy}{x^2 + \lambda} = \frac{10}{4 + 3} = \frac{10}7`}</M>.</p>
        <p><strong>Check:</strong> <M>{r`\tfrac{10}7 \approx 1.43`}</M>, and the step went towards it. Without the penalty the goal would be 2.5, and the first step would lead to 1.6.</p>
      </>
    ),
  },
  {
    id: "rg-b5", band: 2,
    statement: <>One centred feature with <M>{r`S_{xx} = 2`}</M>. The true weight is 2, and the noise in <M>y</M> has the variance 8. What&rsquo;s the variance of the least squares weight? For ridge with <M>{r`\lambda = 2`}</M>, what are the squared bias and the variance of the weight?</>,
    answer: r`4,\ \ 1,\ \ 1`, verify: "4, 1, 1",
    solution: (
      <>
        <p>Least squares: <M>{r`\sigma^2/S_{xx} = \tfrac82 = 4`}</M>.</p>
        <p>Ridge multiplies that weight by <M>{r`\frac{S_{xx}}{S_{xx} + \lambda} = \tfrac12`}</M>. On average it&rsquo;s 1 instead of 2, so the squared bias is 1. The variance is multiplied by <M>{r`(\tfrac12)^2`}</M>, so it&rsquo;s 1 too.</p>
        <p><strong>Check:</strong> together 2, against 4 without a penalty. A wrong aim with a steady hand is better here than a true aim with a shaky one.</p>
      </>
    ),
  },
  {
    id: "rg-b6", band: 2, many: true,
    statement: <>Two columns are exactly the same, and least squares only tells you that <M>{r`w_1 + w_2 = 5`}</M>. Now you use ridge with some <M>{r`\lambda > 0`}</M>. Which are true?</>,
    options: opts(<>The two weights are equal.</>, <>Their sum is less than 5.</>, <>The predictions are the same as with least squares.</>, <>As <M>{r`\lambda`}</M> goes to 0, both weights go to 2.5.</>),
    verify: "A, B, D",
    solution: (
      <>
        <p>A: for a fixed sum, the predictions are fixed, and <M>{r`w_1^2 + w_2^2`}</M> is smallest when both are equal. B: the penalty pulls the sum down as well. D: the shrinking vanishes with <M>{r`\lambda`}</M>, and the equal split stays.</p>
        <p><strong>C</strong>: the predictions use the sum, and that&rsquo;s smaller now.</p>
        <p><strong>Check:</strong> let each column have the squared length <M>s</M>. Then both equations read <M>{r`s(w_1 + w_2) + \lambda w_i = 5s`}</M>. Subtract them, and <M>{r`w_1 = w_2`}</M>. The sum is <M>{r`\frac{10s}{2s + \lambda}`}</M>.</p>
      </>
    ),
  },
  {
    id: "rg-b7", band: 2,
    statement: <>A line with an intercept is fitted at <M>{r`x = 0, 1, 2, 3, 9`}</M>. What&rsquo;s the leverage of the point at 9? And of the point at 3?</>,
    answer: r`0.92,\ \ 0.2`, verify: "0.92, 0.2",
    solution: (
      <>
        <p>The mean is 3, and <M>{r`S_{xx} = 9 + 4 + 1 + 0 + 36 = 50`}</M>.</p>
        <MathBlock>{r`h = \frac1n + \frac{(x - \bar x)^2}{S_{xx}}: \qquad 0.2 + \tfrac{36}{50} = 0.92, \qquad 0.2 + 0 = 0.2.`}</MathBlock>
        <p><strong>Check:</strong> all five are 0.38, 0.28, 0.22, 0.2 and 0.92. They add up to 2, the number of weights. The point at 9 has used up nearly one of the two alone.</p>
      </>
    ),
  },
  {
    id: "rg-b8", band: 2,
    statement: <>One centred feature is given in metres, with <M>{r`S_{xx} = 100`}</M>. By which factor does ridge with <M>{r`\lambda = 100`}</M> shrink the least squares slope? By which factor if the same lengths are given in centimetres, with the same <M>{r`\lambda`}</M>? (Round the second to four
      decimals.)</>,
    answer: r`0.5,\ \ 0.9999`, verify: "0.5, 0.9999",
    solution: (
      <>
        <p>In metres: <M>{r`\frac{100}{100 + 100} = 0.5`}</M>.</p>
        <p>In centimetres each <M>x</M> is 100 times as large, so <M>{r`S_{xx} = 1{,}000{,}000`}</M>, and the factor is <M>{r`\frac{1000000}{1000100} \approx 0.9999`}</M>.</p>
        <p><strong>Check:</strong> least squares wouldn&rsquo;t have noticed the change of units. Ridge does, because a slope for each centimetre is a small number and costs nearly nothing. So bring all columns to the same scale before you use a penalty.</p>
      </>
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
      <>
        <p>The row adds <M>{r`x^2w^2`}</M> to the error, and the penalty is <M>{r`9w^2`}</M>. So <M>{r`x = 3`}</M>.</p>
        <MathBlock>{r`w = \frac{1 \cdot 3 + 2 \cdot 6 + 3 \cdot 0}{1 + 4 + 9} = \frac{15}{14}.`}</MathBlock>
        <p><strong>Check:</strong> the ridge formula has the same numbers: <M>{r`\frac{15}{5 + 9}`}</M>. With several features you add one such row for each, <M>{r`\sqrt\lambda`}</M> in its own column and 0 elsewhere. That also shows why ridge always has a single answer: those rows make the
          columns independent.</p>
      </>
    ),
  },
  {
    id: "rg-c2", band: 3,
    statement: <>For one centred feature, least squares gives the slope 6, and ridge with <M>{r`\lambda = 10`}</M> gives 4. What does ridge give with <M>{r`\lambda = 20`}</M>?</>,
    hints: [<span key="1">You don&rsquo;t know <M>{r`S_{xx}`}</M>. But one of the numbers tells you.</span>, <span key="2">The factor is <M>{r`\frac{S_{xx}}{S_{xx} + 10} = \frac46`}</M>.</span>],
    answer: r`3`, verify: "3",
    technique: "one shrunken slope reveals how much data there is",
    solution: (
      <>
        <MathBlock>{r`\frac{S_{xx}}{S_{xx} + 10} = \frac23 \;\Rightarrow\; S_{xx} = 20, \qquad 6 \cdot \frac{20}{20 + 20} = 3.`}</MathBlock>
        <p>The slope falls from 6 to 4 to 3, not by the same amount each time.</p>
        <p><strong>Check:</strong> look at <M>{r`1/w`}</M>: <M>{r`\tfrac16, \tfrac14, \tfrac13`}</M>, that&rsquo;s <M>{r`\tfrac2{12}, \tfrac3{12}, \tfrac4{12}`}</M>. The reciprocal grows evenly with <M>{r`\lambda`}</M>, and then you don&rsquo;t even need <M>{r`S_{xx}`}</M>.</p>
      </>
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
      <>
        <p>A: the old fit is one of the new candidates, so the best new one is at least as good. D: a random column is hardly ever exactly perpendicular to the residuals, so it always helps a little on the training rows.</p>
        <p>C: a weight <M>u</M> used to cost <M>{r`\lambda u^2`}</M>. Split over two copies it costs <M>{r`2\lambda(u/2)^2 = \tfrac12\lambda u^2`}</M>. So this feature now gets away with half the penalty and shrinks less.</p>
        <p><strong>B</strong>: a copy brings no new direction. The column space is the same, and so is the nearest point in it.</p>
        <p><strong>Check:</strong> D is why a smaller training error proves nothing. It&rsquo;s what A promises for any column, useful or not.</p>
      </>
    ),
  },
  {
    id: "rg-c4", band: 3,
    statement: <>One centred feature has <M>{r`S_{xx} = 1`}</M>. The noise in <M>y</M> has the variance 9, and the true weight is 3. Which <M>{r`\lambda`}</M> makes squared bias plus variance of the ridge weight smallest? And how large is that sum then?</>,
    hints: [<span key="1">Write both parts as fractions with <M>{r`(1 + \lambda)^2`}</M> below.</span>, <span key="2">The sum is <M>{r`\frac{9 + 9\lambda^2}{(1 + \lambda)^2}`}</M>. Where is it smallest? Try <M>{r`\lambda = 1`}</M> and its neighbours, or use the proof on this page.</span>],
    answer: r`1,\ \ 4.5`, verify: "1, 4.5",
    technique: "the best penalty is noise over signal",
    solution: (
      <>
        <p>By the proof on this page, the best <M>{r`\lambda`}</M> is the variance of the noise over the squared weight, <M>{r`\tfrac99 = 1`}</M>. Then</p>
        <MathBlock>{r`\frac{9 + 9}{(1 + 1)^2} = 4.5.`}</MathBlock>
        <p><strong>Check:</strong> at <M>{r`\lambda = 0`}</M> it&rsquo;s 9, at <M>{r`\lambda = \tfrac12`}</M> it&rsquo;s 5, and at <M>{r`\lambda = 2`}</M> it&rsquo;s 5 again. The catch: you&rsquo;d have to know the true weight. That&rsquo;s why <M>{r`\lambda`}</M> is chosen by testing on held-out rows.</p>
      </>
    ),
  },
];
