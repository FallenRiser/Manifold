import { M, MathBlock } from "@/components/Math";
import { opts } from "@/components/opts";
import type { Problem } from "@/components/Practice";

// Practice set for model-selection/by-hand. Recomputed in scripts/alg_cases/folds.py.
const r = String.raw;

export const FOLD_PROBLEMS: Problem[] = [
  {
    id: "fo-a1", band: 1,
    statement: <>The true value at some place is 6, and nothing is noisy there. Three training sets give the predictions 3, 5 and 4. What are the squared bias, the variance (dividing by 3), and the mean squared error of the three predictions?</>,
    answer: r`4,\ \ \tfrac23,\ \ \tfrac{14}3`, verify: "4, 2/3, 14/3",
    solution: (
      <>
        <p>The mean prediction is 4, so the bias is −2 and its square 4. Around their mean, the predictions are off by −1, 1 and 0: the variance is <M>{r`\tfrac23`}</M>.</p>
        <MathBlock>{r`\frac{(3 - 6)^2 + (5 - 6)^2 + (4 - 6)^2}3 = \frac{9 + 1 + 4}3 = \frac{14}3 = 4 + \frac23.`}</MathBlock>
        <p><strong>Check:</strong> that&rsquo;s the rule, seen with numbers: squared bias plus variance is the mean squared error.</p>
      </>
    ),
  },
  {
    id: "fo-a2", band: 1,
    statement: <>You have 240 rows. In 10-fold cross-validation, how many rows is each model trained on? And how many models does leave-one-out train on the same table?</>,
    answer: r`216,\ \ 240`, verify: "216, 240",
    solution: (
      <>
        <p>Each fold has 24 rows, and the other nine folds are for training: <M>{r`240 - 24 = 216`}</M>. Leave-one-out has one fold for each row.</p>
        <p><strong>Check:</strong> leave-one-out is <M>n</M>-fold cross-validation. Its models see 239 rows each, nearly everything.</p>
      </>
    ),
  },
  {
    id: "fo-a3", band: 1, many: true,
    statement: <>Which are true about bias and variance?</>,
    options: opts(<>More training rows usually lower the variance.</>, <>With enough training rows, a straight line loses its bias, even if the truth is a curve.</>, <>Noise in the target puts a floor under the error of every model.</>, <>A model that always predicts 7 has the variance 0.</>),
    verify: "A, C, D",
    solution: (
      <>
        <p>A: with many rows, a few odd ones don&rsquo;t matter any more. C: if two equal cases can have different results, nobody can be right for both. D: it doesn&rsquo;t look at the training set, so it can&rsquo;t depend on it.</p>
        <p><strong>B</strong>: more rows find the best straight line more and more exactly. It&rsquo;s still straight.</p>
        <p><strong>Check:</strong> D also shows that low variance alone is worth nothing. A stopped clock has no variance either.</p>
      </>
    ),
  },
  {
    id: "fo-a4", band: 1,
    statement: <>Your model predicts the mean of the training targets for everybody. The targets are 2, 4 and 9. What&rsquo;s the mean squared error on the training rows? And with leave-one-out?</>,
    answer: r`\tfrac{26}3,\ \ 19.5`, verify: "26/3, 19.5",
    solution: (
      <>
        <p>The mean is 5: <M>{r`(9 + 1 + 16)/3 = \tfrac{26}3 \approx 8.7`}</M>.</p>
        <p>Leave out 2, and the mean of the others is 6.5, so the error is −4.5. Leave out 4: 5.5 and −1.5. Leave out 9: 3 and 6.</p>
        <MathBlock>{r`\frac{20.25 + 2.25 + 36}3 = \frac{58.5}3 = 19.5.`}</MathBlock>
        <p><strong>Check:</strong> each error is 1.5 times as large as before: −3, −1 and 4 become −4.5, −1.5 and 6. That&rsquo;s the shortcut <M>{r`e/(1 - h)`}</M> with <M>{r`h = \tfrac13`}</M> for every row.</p>
      </>
    ),
  },
  {
    id: "fo-a5", band: 1, many: true,
    statement: <>You use cross-validation. Which steps have to be done anew in every round, with the training folds only?</>,
    options: opts(<>subtracting the mean of a column and dividing by its standard deviation</>, <>choosing the ten columns that go best with the target</>, <>turning pounds into kilograms</>, <>filling the gaps of a column with its median</>),
    verify: "A, B, D",
    solution: (
      <>
        <p>A, B and D calculate something from the rows. If the test fold is among them, it has already told the model something.</p>
        <p><strong>C</strong> uses a fixed factor that has nothing to do with the data. Do it once, for all rows.</p>
        <p><strong>Check:</strong> ask of each step: &ldquo;would its result change if I took away a row?&rdquo; If so, it&rsquo;s a part of the training.</p>
      </>
    ),
  },
  {
    id: "fo-b1", band: 2,
    statement: <>You compare 3 penalties and 4 polynomial degrees, in all combinations, with 5-fold cross-validation, and train the winner once more on all the rows it may see. Around all this you put an outer 10-fold cross-validation. How many models are trained? How many would it be with plain 10-fold cross-validation for the 12 combinations and one final training, without an outer loop?</>,
    answer: r`610,\ \ 121`, verify: "610, 121",
    solution: (
      <>
        <MathBlock>{r`10 \cdot (12 \cdot 5 + 1) = 610, \qquad 12 \cdot 10 + 1 = 121.`}</MathBlock>
        <p><strong>Check:</strong> the 610 only tell you how good the <em>whole recipe</em> is, choosing included. To get a model that you can use, you run the recipe once on all rows: another 61.</p>
      </>
    ),
  },
  {
    id: "fo-b2", band: 2, many: true,
    statement: <>With 500 training rows, a model is wrong in 3% of the training rows and in 15% of the validation rows. The gap was even wider with 250 rows. Which conclusions fit?</>,
    options: opts(<>More rows are likely to help.</>, <>A stronger penalty or a simpler model may help.</>, <>The model is too simple for the data.</>, <>Adding more features is the best thing to try first.</>),
    verify: "A, B",
    solution: (
      <>
        <p>A large gap means variance: the model knows its training rows by heart. More rows make that harder, and so does less freedom.</p>
        <p><strong>C</strong>: a model that&rsquo;s too simple would be bad on the training rows too. This one gets 97% of them right.</p>
        <p><strong>D</strong> gives even more freedom to a model that already has too much.</p>
        <p><strong>Check:</strong> the other picture is 14% and 15%. There the two curves have met, more rows won&rsquo;t change much, and C and D would be the right thoughts.</p>
      </>
    ),
  },
  {
    id: "fo-b3", band: 2,
    statement: <>A line through the origin, <M>{r`\hat y = wx`}</M>, is fitted by least squares to (1, 3), (2, 4) and (3, 1). What&rsquo;s <M>w</M>? Now the third point is left out and predicted from the other two. How large is its error, truth minus prediction?</>,
    answer: r`1,\ \ -5.6`, verify: "1, -5.6",
    solution: (
      <>
        <MathBlock>{r`w = \frac{3 + 8 + 3}{1 + 4 + 9} = 1.`}</MathBlock>
        <p>The third residual is <M>{r`1 - 3 = -2`}</M>. Its leverage is <M>{r`x^2/\sum x^2 = \tfrac9{14}`}</M>, so the left-out error is <M>{r`-2 / \tfrac5{14} = -5.6`}</M>.</p>
        <p><strong>Check:</strong> directly: without the third point, <M>{r`w = \tfrac{11}5 = 2.2`}</M>. It predicts 6.6, and <M>{r`1 - 6.6 = -5.6`}</M>.</p>
      </>
    ),
  },
  {
    id: "fo-b4", band: 2,
    statement: <>90 rows hold 60 of class A, 20 of class B and 10 of class C. In stratified 5-fold cross-validation, how many of A, B and C are in each fold? And what&rsquo;s the largest number of folds for which every fold can contain at least one row of each class?</>,
    answer: r`12,\ 4,\ 2,\ \ 10`, verify: "12, 4, 2, 10",
    solution: (
      <>
        <p>Deal out each class separately: <M>{r`60/5 = 12`}</M>, <M>{r`20/5 = 4`}</M> and <M>{r`10/5 = 2`}</M>. The rarest class sets the limit: 10 rows can&rsquo;t be in more than 10 folds.</p>
        <p><strong>Check:</strong> <M>{r`12 + 4 + 2 = 18 = 90/5`}</M>. Each fold is a small copy of the table.</p>
      </>
    ),
  },
  {
    id: "fo-b5", band: 2,
    statement: <>A model has the squared bias 4 and the variance 9, and the noise is 3. There are three ideas. Twice as many rows would halve the variance. A simpler model would have the squared bias 6 and the variance 4. Averaging 9 independent copies of the model would leave the bias alone. What&rsquo;s the expected squared error for each idea, in this order?</>,
    answer: r`11.5,\ \ 13,\ \ 8`, verify: "11.5, 13, 8",
    solution: (
      <>
        <MathBlock>{r`4 + 4.5 + 3 = 11.5, \qquad 6 + 4 + 3 = 13, \qquad 4 + \tfrac99 + 3 = 8.`}</MathBlock>
        <p>Now it&rsquo;s 16, so all three help, and averaging helps most.</p>
        <p><strong>Check:</strong> none of them can get below <M>{r`4 + 3 = 7`}</M> without touching the bias. And truly independent copies would need 9 separate training sets. Copies from the same rows are related, and then averaging helps less.</p>
      </>
    ),
  },
  {
    id: "fo-b6", band: 2, many: true,
    statement: <>Which are true about cross-validation with <M>k</M> folds?</>,
    options: opts(<>Every row is used for testing exactly once.</>, <>Leave-one-out gives the same result each time you repeat it (if the training itself has nothing random in it).</>, <>With more folds, each model is trained on more rows.</>, <>If you try 50 settings and take the best, its cross-validated error is a fair estimate of its error on new rows.</>),
    verify: "A, B, C",
    solution: (
      <>
        <p>A: each row belongs to one fold. B: there&rsquo;s only one way to leave out every row once. With 10 folds, it depends on how you shuffle. C: each model sees the share <M>{r`\tfrac{k - 1}k`}</M> of the rows.</p>
        <p><strong>D</strong>: the best of 50 is partly the luckiest of 50. Its number is too good on average. Measure it on rows that had no part in choosing.</p>
        <p><strong>Check:</strong> fifty coins, ten throws each: the best one will show 8 or 9 heads. Throw that one again, and expect 5.</p>
      </>
    ),
  },
  {
    id: "fo-b7", band: 2,
    statement: <>Ten rows are divided into four folds with 3, 3, 2 and 2 rows. The models make 1, 0, 1 and 0 mistakes in them. What&rsquo;s the share of wrong rows in all? And what&rsquo;s the plain average of the four error rates?</>,
    answer: r`\tfrac15,\ \ \tfrac5{24}`, verify: "1/5, 5/24",
    solution: (
      <>
        <MathBlock>{r`\frac{2}{10} = \frac15, \qquad \frac14\left(\frac13 + 0 + \frac12 + 0\right) = \frac14 \cdot \frac56 = \frac5{24}.`}</MathBlock>
        <p><strong>Check:</strong> the second gives a row in a small fold more weight. With folds of equal size, the two are the same. Say which one you report.</p>
      </>
    ),
  },
  {
    id: "fo-b8", band: 2,
    statement: <>You have 12 months of sales and want to predict the next month. So you always train on all months before the one you test on. The first training set holds 4 months. How many models do you train? How many months does the last one see? And how many months do all the models read together?</>,
    answer: r`8,\ \ 11,\ \ 60`, verify: "8, 11, 60",
    solution: (
      <>
        <p>The test months are 5 to 12, so 8 models. The last one sees months 1 to 11. Together: <M>{r`4 + 5 + \dots + 11 = \tfrac{8 \cdot 15}2 = 60`}</M>.</p>
        <p><strong>Check:</strong> with ordinary folds, a model would learn from December to predict March. In real use you&rsquo;ll never have that chance, so the result would be too good.</p>
      </>
    ),
  },
  {
    id: "fo-c1", band: 3,
    statement: <>A model predicts the mean for everybody. On its 5 training rows, the mean squared error is 8. You don&rsquo;t know the targets. What&rsquo;s the mean squared error with leave-one-out?</>,
    hints: [<span key="1">You don&rsquo;t need the targets. How does each single error change when its row is left out?</span>, <span key="2">The mean gives every row the same leverage, <M>{r`\tfrac1n`}</M>.</span>],
    answer: r`12.5`, verify: "12.5",
    technique: "every error grows by the same factor",
    solution: (
      <>
        <p>Each error is divided by <M>{r`1 - \tfrac15 = \tfrac45`}</M>, so it grows by <M>{r`\tfrac54`}</M>, and its square by <M>{r`\tfrac{25}{16}`}</M>:</p>
        <MathBlock>{r`8 \cdot \frac{25}{16} = 12.5.`}</MathBlock>
        <p><strong>Check:</strong> try 5 rows with that error, such as 0, 0, 0, 0 and <M>{r`\sqrt{50}`}</M>. The last one is predicted as 0 and is off by <M>{r`\sqrt{50}`}</M>, the others by <M>{r`\sqrt{50}/4`}</M>. Squares: <M>{r`50 + 4 \cdot \tfrac{50}{16} = 62.5`}</M>, and a fifth of it is 12.5.</p>
      </>
    ),
  },
  {
    id: "fo-c2", band: 3,
    statement: <>A table has 50 pairs of rows. The two rows of a pair are exactly equal, label included, and different pairs are far apart. The label of each pair was a coin toss. What error does leave-one-out report for the nearest-neighbour rule with <M>{r`k = 1`}</M>? And what&rsquo;s its true error for new customers, whose labels are coin tosses too?</>,
    hints: [<span key="1">You leave out a row. Who&rsquo;s its nearest neighbour?</span>, <span key="2">Its twin is still in the training set.</span>],
    answer: r`0,\ \ \tfrac12`, verify: "0, 1/2",
    technique: "look for twins on both sides of the split",
    solution: (
      <>
        <p>The nearest neighbour of each row is its twin, at the distance 0, and the twin knows the label. So no mistakes at all. For new customers the rule can only guess.</p>
        <p><strong>Check:</strong> leave out a whole pair each time, and the estimate would be about one half, as it should be. The same goes for several photos of one patient, or several rows of one customer: they must all go to the same side.</p>
      </>
    ),
  },
  {
    id: "fo-c3", band: 3, many: true,
    statement: <>The labels are coin tosses and have nothing to do with the 5,000 features. So the true error of every classifier is 50%. Which of these procedures give an estimate of about 50%?</>,
    hints: [<span key="1">For each one, ask whether a <em>label</em> of a test row has influenced the model.</span>, <span key="2">Among 5,000 useless features, some fit the labels of 40 rows very well by accident.</span>],
    options: opts(<>10-fold cross-validation, with the 20 best features chosen anew in every round, from the training folds</>, <>choosing the 20 best features with all rows, then 10-fold cross-validation</>, <>the error of the nearest-neighbour rule with <M>{r`k = 1`}</M> on its own training rows</>, <>scaling all columns with all rows, without looking at a label, then 10-fold cross-validation</>),
    verify: "A, D",
    technique: "did a test label reach the model?",
    solution: (
      <>
        <p>A: the test rows had no part in anything. D: scaling with all rows isn&rsquo;t clean, but it has seen no label. And labels that are pure chance can&rsquo;t be guessed from features, however you scale them.</p>
        <p><strong>B</strong>: the 20 features were chosen because they fit all labels, those of the test rows included. The estimate can come out near 0.</p>
        <p><strong>C</strong>: every row finds itself, so the error is 0.</p>
        <p><strong>Check:</strong> D is no free pass. When the features do say something, scaling with the test rows makes the estimate slightly too good. It&rsquo;s only that here, there&rsquo;s nothing to leak.</p>
      </>
    ),
  },
  {
    id: "fo-c4", band: 3,
    statement: <>The variance of a model falls like <M>{r`\tfrac1n`}</M>, and its bias doesn&rsquo;t depend on <M>n</M>. With 100 rows the expected squared error is 14, with 200 rows it&rsquo;s 9. What will it be with 500 rows? And how far down can it go with more and more rows?</>,
    hints: [<span key="1">Split the 14 into a part that halves and a part that stays.</span>, <span key="2">Doubling the rows took away 5. That was half of the variance.</span>],
    answer: r`6,\ \ 4`, verify: "6, 4",
    technique: "two sizes reveal the floor",
    solution: (
      <>
        <p>Half of the variance is <M>{r`14 - 9 = 5`}</M>, so with 100 rows the variance is 10. The other 4 are squared bias and noise, and they stay.</p>
        <MathBlock>{r`n = 500:\ \ 4 + \frac{10}5 = 6, \qquad n \to \infty:\ \ 4.`}</MathBlock>
        <p><strong>Check:</strong> with 200 rows: <M>{r`4 + 5 = 9`}</M>. So collecting 300 more rows brings 3, and all the rows of the world only 2 more. After that, you need another model or better features.</p>
      </>
    ),
  },
];
