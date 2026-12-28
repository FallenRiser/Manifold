import { RowTable } from "@/components/dbDraw";
import { Solve } from "@/components/Solve";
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
      <Solve
        idea={<>The <strong>bias</strong> is how far the predictions are off on average. The <strong>variance</strong> is how much they jump about among themselves. Together (bias squared) they make up the mean squared error, if there’s no noise.</>}
        steps={[
          { do: <>The mean prediction, and the bias.</>, math: r`\frac{3 + 5 + 4}{3} = 4, \qquad (4 - 6)^2 = 4` },
          { do: <>The variance: squared distances of the three predictions from their own mean, 4.</>, math: r`\frac{1 + 1 + 0}{3} = \frac23` },
          { do: <>The mean squared error, directly from the truth.</>, math: r`\frac{(3 - 6)^2 + (5 - 6)^2 + (4 - 6)^2}{3} = \frac{9 + 1 + 4}{3} = \frac{14}{3}` },
        ]}
        check={<><M>{r`4 + \frac23 = \frac{14}{3}`}</M>. That’s the rule in numbers: squared bias plus variance is the mean squared error.</>}
      />
    ),
  },
  {
    id: "fo-a2", band: 1,
    statement: <>You have 240 rows. In 10-fold cross-validation, how many rows is each model trained on? And how many models does leave-one-out train on the same table?</>,
    answer: r`216,\ \ 240`, verify: "216, 240",
    solution: (
      <Solve
        idea={<>In <strong>k-fold cross-validation</strong> the rows are split into k parts. Each part is the test part once, and the other parts are for training. <strong>Leave-one-out</strong> makes each single row a part of its own.</>}
        steps={[
          { do: <>One fold has 24 rows. For training there are</>, math: r`240 - 24 = 216` },
          { do: <>Leave-one-out: one model for each row.</>, math: r`240` },
        ]}
        check={<>Leave-one-out is just n-fold cross-validation. Its models see 239 rows each, nearly everything, but there are many of them to train.</>}
      />
    ),
  },
  {
    id: "fo-a3", band: 1, many: true,
    statement: <>Which are true about bias and variance?</>,
    options: opts(<>More training rows usually lower the variance.</>, <>With enough training rows, a straight line loses its bias, even if the truth is a curve.</>, <>Noise in the target puts a floor under the error of every model.</>, <>A model that always predicts 7 has the variance 0.</>),
    verify: "A, C, D",
    solution: (
      <Solve
        idea={<><strong>Variance</strong>: how much the model changes with another training set. <strong>Bias</strong>: how far it’s off on average, because it can’t express the truth. <strong>Noise</strong>: what nobody can predict. More rows help only against the first.</>}
        choices={[
          <>With few rows, some odd ones can change the model a lot. With many rows they hardly matter. So the model changes less from one training set to the next.</>,
          <>More rows find the best straight line more exactly. It’s still straight.</>,
          <>If two equal cases can have different results, nobody can be right for both.</>,
          <>It doesn’t look at the training set, so it can’t depend on it.</>,
        ]}
        right="A, C, D"
        check={<>D also shows that low variance alone is worth nothing. A stopped clock has no variance either.</>}
      />
    ),
  },
  {
    id: "fo-a4", band: 1,
    statement: <>Your model predicts the mean of the training targets for everybody. The targets are 2, 4 and 9. What&rsquo;s the mean squared error on the training rows? And with leave-one-out?</>,
    answer: r`\tfrac{26}3,\ \ 19.5`, verify: "26/3, 19.5",
    solution: (
      <Solve
        idea={<>Without cross-validation you compare every target with the mean of <strong>all</strong>, itself included. With leave-one-out you compare it with the mean of the <strong>others</strong>. That’s harder, and more honest.</>}
        steps={[
          { do: <>On the training rows, with the mean 5.</>, math: r`\frac{(-3)^2 + (-1)^2 + 4^2}{3} = \frac{26}{3} \approx 8.7` },
          { do: <>Each against the mean of the other two.</>, why: <><RowTable cols="target others error squared" rows="2 6.5 -4.5 20.25 | 4 5.5 -1.5 2.25 | 9 3 6 36" /><MathBlock tight>{r`\frac{20.25 + 2.25 + 36}{3} = \frac{58.5}{3} = 19.5`}</MathBlock></> },
        ]}
        check={<>Each error is 1.5 times as large as before: −3, −1 and 4 become −4.5, −1.5 and 6. That’s the shortcut “divide by <M>{r`1 - \frac13`}</M>”.</>}
      />
    ),
  },
  {
    id: "fo-a5", band: 1, many: true,
    statement: <>You use cross-validation. Which steps have to be done anew in every round, with the training folds only?</>,
    options: opts(<>subtracting the mean of a column and dividing by its standard deviation</>, <>choosing the ten columns that go best with the target</>, <>turning pounds into kilograms</>, <>filling the gaps of a column with its median</>),
    verify: "A, B, D",
    solution: (
      <Solve
        idea={<>Ask for every step: does it <strong>learn</strong> something from the rows? Would its result change if you took a row away? Then it’s part of the training, and the test fold mustn’t be involved.</>}
        choices={[
          <>The mean and the standard deviation are worked out from rows. If the test fold is among them, it’s no longer unseen. So work them out from the training folds only.</>,
          <>The choice depends on the rows, even on their targets. That’s the worst leak of all.</>,
          <>The factor is fixed and has nothing to do with the data. Do it once.</>,
          <>The median is worked out from the rows. If the test fold is among them, it has a small say in how the gaps are filled, and it’s no longer unseen. So take the median of the training folds only.</>,
        ]}
        right="A, B, D"
        check={<>In practice you put all such steps into one <strong>pipeline</strong> together with the model, and give the pipeline to the cross-validation. Then nobody can forget it.</>}
      />
    ),
  },
  {
    id: "fo-b1", band: 2,
    statement: <>You compare 3 penalties and 4 polynomial degrees, in all combinations, with 5-fold cross-validation, and train the winner once more on all the rows it may see. Around all this you put an outer 10-fold cross-validation. How many models are trained? How many would it be with plain 10-fold cross-validation for the 12 combinations and one final training, without an outer loop?</>,
    answer: r`610,\ \ 121`, verify: "610, 121",
    solution: (
      <Solve
        idea={<>Count from the inside to the outside. For each combination of settings the inner loop trains 5 models. Then one more for the winner. The outer loop repeats all of that 10 times.</>}
        steps={[
          { do: <>Every penalty is combined with every degree.</>, math: r`3 \cdot 4 = 12` },
          { do: <>In one outer round, each combination is trained 5 times, and the winner once more.</>, math: r`12 \cdot 5 + 1 = 61` },
          { do: <>That happens in each of the ten outer rounds.</>, math: r`10 \cdot 61 = 610` },
          { do: <>Without the outer loop, with 10 folds.</>, math: r`12 \cdot 10 + 1 = 121` },
        ]}
        check={<>What do the 610 tell you? How good the <strong>whole recipe</strong> is, the choosing included. To get a model that you can use, you run the recipe once more on all rows: another 61.</>}
      />
    ),
  },
  {
    id: "fo-b2", band: 2, many: true,
    statement: <>With 500 training rows, a model is wrong in 3% of the training rows and in 15% of the validation rows. The gap was even wider with 250 rows. Which conclusions fit?</>,
    options: opts(<>More rows are likely to help.</>, <>A stronger penalty or a simpler model may help.</>, <>The model is too simple for the data.</>, <>Adding more features is the best thing to try first.</>),
    verify: "A, B",
    solution: (
      <Solve
        idea={<>Compare two numbers: the error on the <strong>training</strong> rows and on the <strong>validation</strong> rows. A large gap means that the model has learnt its rows by heart: too much variance. Both high and close together means too simple.</>}
        choices={[
          <>More rows are harder to learn by heart. And the gap has already become smaller.</>,
          <>The gap says that the model has learnt its rows by heart. With less freedom it can’t do that so easily, and the gap gets smaller.</>,
          <>Then it would be bad on the training rows too. It gets 97% of them right.</>,
          <>That gives even more freedom to a model that has too much.</>,
        ]}
        right="A, B"
        check={<>The other picture would be 14% and 15%. There more rows wouldn’t change much, and C and D would be the right thoughts.</>}
      />
    ),
  },
  {
    id: "fo-b3", band: 2,
    statement: <>A line through the origin, <M>{r`\hat y = wx`}</M>, is fitted by least squares to (1, 3), (2, 4) and (3, 1). What&rsquo;s <M>w</M>? Now the third point is left out and predicted from the other two. How large is its error, truth minus prediction?</>,
    answer: r`1,\ \ -5.6`, verify: "1, -5.6",
    solution: (
      <Solve
        idea={<>First fit the line with all three points. Then there’s a shortcut for “left out”: divide the point’s residual by <M>{r`1 - h`}</M>, where <M>{r`h`}</M> is its <strong>leverage</strong>, the pull it has on the line. Without intercept <M>{r`h = \frac{x^2}{\sum x^2}`}</M>.</>}
        steps={[
          { do: <>For a line through the origin, <M>{r`w = \frac{\sum xy}{\sum x^2}`}</M>.</>, math: r`\frac{1 \cdot 3 + 2 \cdot 4 + 3 \cdot 1}{1 + 4 + 9} = \frac{14}{14} = 1` },
          { do: <>The residual of the third point, and its leverage.</>, math: r`1 - 3 = -2, \qquad h = \frac{9}{14}` },
          { do: <>If the point is left out, its residual is the old one divided by <M>{r`1 -`}</M> leverage.</>, math: r`\frac{-2}{1 - \frac{9}{14}} = -2 \cdot \frac{14}{5} = -5.6` },
        ]}
        check={<>Directly: without the third point the slope is <M>{r`\frac{11}{5} = 2.2`}</M>. It predicts <M>{r`3 \cdot 2.2 = 6.6`}</M>, and <M>{r`1 - 6.6 = -5.6`}</M>. The same, without a second fit.</>}
      />
    ),
  },
  {
    id: "fo-b4", band: 2,
    statement: <>90 rows hold 60 of class A, 20 of class B and 10 of class C. In stratified 5-fold cross-validation, how many of A, B and C are in each fold? And what&rsquo;s the largest number of folds for which every fold can contain at least one row of each class?</>,
    answer: r`12,\ 4,\ 2,\ \ 10`, verify: "12, 4, 2, 10",
    solution: (
      <Solve
        idea={<><strong>Stratified</strong> means: every fold gets the same mix of classes as the whole table. So deal out each class separately. The rarest class sets the limit for the number of folds.</>}
        steps={[
          { do: <>Every fold should get a fifth of each class.</>, math: r`\frac{60}{5} = 12, \qquad \frac{20}{5} = 4, \qquad \frac{10}{5} = 2` },
          { do: <>10 rows of class C can be in at most</>, math: r`10 \text{ folds}` },
        ]}
        check={<>A fold has <M>{r`12 + 4 + 2 = 18 = \frac{90}{5}`}</M> rows. Without stratifying, a fold could easily get no C at all, and then the recall for C can’t even be measured there.</>}
      />
    ),
  },
  {
    id: "fo-b5", band: 2,
    statement: <>A model has the squared bias 4 and the variance 9, and the noise is 3. There are three ideas. Twice as many rows would halve the variance. A simpler model would have the squared bias 6 and the variance 4. Averaging 9 independent copies of the model would leave the bias alone. What&rsquo;s the expected squared error for each idea, in this order?</>,
    answer: r`11.5,\ \ 13,\ \ 8`, verify: "11.5, 13, 8",
    solution: (
      <Solve
        idea={<>The expected squared error is squared bias plus variance plus noise. Go through the ideas and change only the part that each one touches. The noise stays in every case.</>}
        steps={[
          { do: <>As it is now: squared bias, variance and noise.</>, math: r`4 + 9 + 3 = 16` },
          { do: <>Twice as many rows halve only the variance.</>, math: r`4 + 4.5 + 3 = 11.5` },
          { do: <>The simpler model has more bias and less variance.</>, math: r`6 + 4 + 3 = 13` },
          { do: <>Averaging 9 independent copies divides the variance by 9.</>, math: r`4 + 1 + 3 = 8` },
        ]}
        check={<>None can get below <M>{r`4 + 3 = 7`}</M> without touching the bias. And truly independent copies would need 9 separate training sets. Copies made from the same rows are related, and then averaging helps less.</>}
      />
    ),
  },
  {
    id: "fo-b6", band: 2, many: true,
    statement: <>Which are true about cross-validation with <M>k</M> folds?</>,
    options: opts(<>Every row is used for testing exactly once.</>, <>Leave-one-out gives the same result each time you repeat it (if the training itself has nothing random in it).</>, <>With more folds, each model is trained on more rows.</>, <>If you try 50 settings and take the best, its cross-validated error is a fair estimate of its error on new rows.</>),
    verify: "A, B, C",
    solution: (
      <Solve
        idea={<>Go through what cross-validation does: every row is tested once, every model is trained on the rest. And remember what happens if you <strong>choose</strong> the best of many results: you also choose luck.</>}
        choices={[
          <>The rows are split into folds, and every row lies in exactly one of them. Each fold is the test fold once. So each row is tested once.</>,
          <>There’s only one way to leave out each row once. With 10 folds it depends on how you shuffle.</>,
          <>With <M>{r`k`}</M> folds, each model is trained on the share <M>{r`\frac{k - 1}{k}`}</M> of the rows. For 5 folds that’s 80%, for 10 folds 90%. So more folds mean more rows.</>,
          <>The best of 50 is partly the <strong>luckiest</strong> of 50. So its number is too good on average.</>,
        ]}
        right="A, B, C"
        check={<>Picture 50 coins, each thrown ten times. The best one shows perhaps 8 or 9 heads. Throw it again, and expect 5. So measure the winner on rows that had no part in choosing.</>}
      />
    ),
  },
  {
    id: "fo-b7", band: 2,
    statement: <>Ten rows are divided into four folds with 3, 3, 2 and 2 rows. The models make 1, 0, 1 and 0 mistakes in them. What&rsquo;s the share of wrong rows in all? And what&rsquo;s the plain average of the four error rates?</>,
    answer: r`\tfrac15,\ \ \tfrac5{24}`, verify: "1/5, 5/24",
    solution: (
      <Solve
        idea={<>Two ways to average. Over <strong>rows</strong>: all mistakes divided by all rows. Over <strong>folds</strong>: the mean of the four error rates. If the folds aren’t equally large, the two differ.</>}
        steps={[
          { do: <>Over all rows: add the mistakes, and divide by 10.</>, math: r`\frac{1 + 0 + 1 + 0}{10} = \frac15` },
          { do: <>Over the folds: first the share in each fold, and then the average of the four.</>, math: r`\frac14\left(\frac13 + 0 + \frac12 + 0\right) = \frac14 \cdot \frac56 = \frac{5}{24}` },
        ]}
        check={<><M>{r`\frac15 = 0.2`}</M> and <M>{r`\frac{5}{24} \approx 0.208`}</M>. In the second a row in a small fold counts more. With equal folds the two agree. Say which one you report.</>}
      />
    ),
  },
  {
    id: "fo-b8", band: 2,
    statement: <>You have 12 months of sales and want to predict the next month. So you always train on all months before the one you test on. The first training set holds 4 months. How many models do you train? How many months does the last one see? And how many months do all the models read together?</>,
    answer: r`8,\ \ 11,\ \ 60`, verify: "8, 11, 60",
    solution: (
      <Solve
        idea={<>With data in time you may only train on the <strong>past</strong>. So the training set grows month by month, and the test month is always the next one. Count from month 5 to month 12.</>}
        steps={[
          { do: <>Models: one for each test month.</>, math: r`12 - 5 + 1 = 8` },
          { do: <>The last test month is 12. The model sees</>, math: r`11` },
          { do: <>All training sets together.</>, math: r`4 + 5 + 6 + \cdots + 11 = \frac{8 \cdot 15}{2} = 60` },
        ]}
        check={<>With ordinary folds a model would learn from December to predict March. In real use you’ll never have that chance. So the result would be too good.</>}
      />
    ),
  },
  {
    id: "fo-c1", band: 3,
    statement: <>A model predicts the mean for everybody. On its 5 training rows, the mean squared error is 8. You don&rsquo;t know the targets. What&rsquo;s the mean squared error with leave-one-out?</>,
    hints: [<span key="1">You don&rsquo;t need the targets. How does each single error change when its row is left out?</span>, <span key="2">The mean gives every row the same leverage, <M>{r`\tfrac1n`}</M>.</span>],
    answer: r`12.5`, verify: "12.5",
    technique: "every error grows by the same factor",
    solution: (
      <Solve
        idea={<>If the model predicts the mean, every row has the same leverage: <M>{r`\frac1n`}</M>. So the left-out error is the ordinary error divided by <M>{r`1 - \frac1n`}</M>, for each row the same factor. Then the squares grow by the square of the factor.</>}
        steps={[
          { do: <>For a mean, each of the 5 rows has the leverage <M>{r`\frac15`}</M>. Leaving a row out stretches its residual by</>, math: r`\frac{1}{1 - \frac15} = \frac54` },
          { do: <>The error is squared, so the factor is squared too.</>, math: r`\left(\frac54\right)^2 = \frac{25}{16}` },
          { do: <>So the leave-one-out error is the old 8 times this factor.</>, math: r`8 \cdot \frac{25}{16} = 12.5` },
        ]}
        check={<>Compare with fo-a4: there <M>{r`n = 3`}</M>, the factor was <M>{r`\frac32`}</M>, and <M>{r`\frac{26}{3} \cdot \frac94 = 19.5`}</M>. It’s the same shortcut. The more rows, the closer the factor is to 1.</>}
      />
    ),
  },
  {
    id: "fo-c2", band: 3,
    statement: <>A table has 50 pairs of rows. The two rows of a pair are exactly equal, label included, and different pairs are far apart. The label of each pair was a coin toss. What error does leave-one-out report for the nearest-neighbour rule with <M>{r`k = 1`}</M>? And what&rsquo;s its true error for new customers, whose labels are coin tosses too?</>,
    hints: [<span key="1">You leave out a row. Who&rsquo;s its nearest neighbour?</span>, <span key="2">Its twin is still in the training set.</span>],
    answer: r`0,\ \ \tfrac12`, verify: "0, 1/2",
    technique: "look for twins on both sides of the split",
    solution: (
      <Solve
        idea={<>The nearest neighbour of each row is its <strong>twin</strong>, at the distance 0, with the same label. So leave-one-out leaves out a row, but its answer is still in the table. New customers have no twin.</>}
        steps={[
          { do: <>Leave-one-out: the twin always knows the answer.</>, math: r`0` },
          { do: <>In truth, the labels are coin tosses.</>, math: r`\frac12` },
        ]}
        check={<>Leave out a whole <strong>pair</strong> each time, and the estimate would be about one half, as it should be. The same goes for several photos of one patient or several rows of one customer: they must all go to the same side.</>}
      />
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
      <Solve
        idea={<>The truth is 50%. A procedure is honest if the test rows had no part in anything that uses <strong>labels</strong>. So look for each: did the labels of the test rows get in somewhere?</>}
        choices={[
          <>Chosen anew in every round, from the training folds only. Clean.</>,
          <>The 20 features were chosen because they fit all labels, those of the test rows included. The estimate can come out near 0.</>,
          <>The nearest row to a training row is that row itself. So the rule simply repeats the label it knows, and the error is 0, whatever happens on new rows.</>,
          <>The scaling uses all rows, but no label. Pure chance can’t be guessed that way.</>,
        ]}
        right="A, D"
        check={<>D is no free pass: if the features do say something, scaling with the test rows makes the result slightly too good. Only here there’s nothing to leak.</>}
      />
    ),
  },
  {
    id: "fo-c4", band: 3,
    statement: <>The variance of a model falls like <M>{r`\tfrac1n`}</M>, and its bias doesn&rsquo;t depend on <M>n</M>. With 100 rows the expected squared error is 14, with 200 rows it&rsquo;s 9. What will it be with 500 rows? And how far down can it go with more and more rows?</>,
    hints: [<span key="1">Split the 14 into a part that halves and a part that stays.</span>, <span key="2">Doubling the rows took away 5. That was half of the variance.</span>],
    answer: r`6,\ \ 4`, verify: "6, 4",
    technique: "two sizes reveal the floor",
    solution: (
      <Solve
        idea={<>Split the error into a part that falls like <M>{r`\frac1n`}</M> (the variance) and a part that <strong>stays</strong> (squared bias and noise). Two measurements are enough to find both.</>}
        steps={[
          { do: <>From 100 to 200 rows half of the variance disappears.</>, math: r`14 - 9 = 5 \quad\Rightarrow\quad \text{variance at 100 rows: } 10` },
          { do: <>Take the variance away from the 14. Bias and noise are left, and they don’t depend on <M>{r`n`}</M>.</>, math: r`14 - 10 = 4` },
          { do: <>With 500 rows the variance is a fifth of 10.</>, math: r`4 + 2 = 6` },
          { do: <>With endlessly many rows the variance disappears, and only this part is left:</>, math: r`4` },
        ]}
        check={<>At 200 rows: <M>{r`4 + 5 = 9`}</M>. It fits. So 300 more rows bring 3, and all the rows of the world only 2 more. After that you need another model or better features.</>}
      />
    ),
  },
];
