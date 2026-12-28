import { Solve } from "@/components/Solve";
import { M } from "@/components/Math";
import { opts } from "@/components/opts";
import { RowTable } from "@/components/dbDraw";
import type { Problem } from "@/components/Practice";

// Practice set for linear-regression/a-line-by-hand. Recomputed in scripts/alg_cases/lsline.py.
const r = String.raw;
const BLUE = "var(--c-regression)";

export const LINE_PROBLEMS: Problem[] = [
  {
    id: "ln-a1", band: 1,
    statement: <><p style={{ margin: "0 0 8px" }}>Find the slope and the intercept of the least squares line.</p><RowTable cols="x y" rows="0 1 | 2 5 | 4 7 | 6 11" accent={BLUE} /></>,
    answer: r`1.6,\ \ 1.2`, verify: "1.6, 1.2",
    solution: (
      <Solve
        idea={<>The least squares line has a simple recipe. Take every value’s distance from its <strong>mean</strong>. The slope is the sum of the products of these distances, divided by the sum of the squared x-distances. And the line passes through the point of means.</>}
        steps={[
          { do: <>The means are 3 and 6. The distances.</>, why: <><RowTable cols="x y dx dy product square" rows="0 1 -3 -5 15 9 | 2 5 -1 -1 1 1 | 4 7 1 1 1 1 | 6 11 3 5 15 9" /></> },
          { do: <>The slope: multiply the two distances for each point, add up, and divide by the squared x distances.</>, math: r`w = \frac{15 + 1 + 1 + 15}{9 + 1 + 1 + 9} = \frac{32}{20} = 1.6` },
          { do: <>The intercept, from the point of means.</>, math: r`b = 6 - 1.6 \cdot 3 = 1.2` },
        ]}
        check={<>The line gives 1.2, 4.4, 7.6 and 10.8. The residuals are −0.2, 0.6, −0.6 and 0.2. They add up to 0, as they must.</>}
      />
    ),
  },
  {
    id: "ln-a2", band: 1,
    statement: <>The least squares line through 8 points is <M>{r`\hat y = 4 + 3x`}</M>, and the mean of the <M>x</M> values is 5. What&rsquo;s the mean of the <M>y</M> values? And their sum?</>,
    answer: r`19,\ \ 152`, verify: "19, 152",
    solution: (
      <Solve
        idea={<>A least squares line with an intercept always passes through the <strong>point of means</strong>. So put the mean of x into the line, and you get the mean of y.</>}
        steps={[
          { do: <>The line passes through the point of means. So put in the mean of x.</>, math: r`4 + 3 \cdot 5 = 19` },
          { do: <>Eight values with this mean.</>, math: r`8 \cdot 19 = 152` },
        ]}
        check={<>The predictions add up to 152 as well, because the residuals add up to 0. That’s the same fact seen from another side.</>}
      />
    ),
  },
  {
    id: "ln-a3", band: 1, many: true,
    statement: <>A line with an intercept is fitted by least squares. Which are always true?</>,
    options: opts(<>The residuals add up to 0.</>, <>The products of each residual with its <M>x</M> add up to 0.</>, <>As many points lie above the line as below it.</>, <>No other line has a smaller sum of squared residuals.</>),
    verify: "A, B, D",
    solution: (
      <Solve
        idea={<>Two conditions define the line: the residuals add up to 0, and so do the residuals <strong>times x</strong>. They come from setting the two derivatives to 0. Everything else has to follow from them.</>}
        choices={[
          <>That’s the first of the two conditions, the derivative for the intercept. If the residuals had a sum above 0, you could move the line up a little and do better.</>,
          <>That’s the second condition, the derivative for the slope. If it weren’t 0, you could turn the line a little and do better.</>,
          <>The balance is about distances, not about heads. Residuals of −1, −1, −1 and 3 add up to 0, with three points below and one above.</>,
          <>“Least squares” means exactly this: among all lines, take the one with the smallest sum of squared residuals. So no other line can have a smaller one.</>,
        ]}
        right="A, B, D"
        check={<>An example for C: take three points at (0, 0) and one at (0, 4), and the same again at x = 1. The line is flat at height 1, with six points below and two above.</>}
      />
    ),
  },
  {
    id: "ln-a4", band: 1,
    statement: <>The squared distances of the <M>y</M> values from their mean add up to 100. For the least squares line, the squared residuals add up to 36, and the line falls. Find <M>{r`R^2`}</M> and the correlation of <M>x</M> and <M>y</M>.</>,
    answer: r`0.64,\ \ -0.8`, verify: "0.64, -0.8",
    solution: (
      <Solve
        idea={<><M>{r`R^2`}</M> compares the squared residuals with the squared distances from the mean: which share has the line <strong>explained</strong>? For one feature it’s the square of the correlation. The sign comes from the direction of the line.</>}
        steps={[
          { do: <><M>{r`R^2`}</M> is 1 minus the share that’s left over in the residuals.</>, math: r`1 - \frac{36}{100} = 0.64` },
          { do: <>The correlation: the root, with a minus because the line falls.</>, math: r`r = -\sqrt{0.64} = -0.8` },
        ]}
        check={<><M>{r`(-0.8)^2 = 0.64`}</M>. <M>{r`R^2`}</M> alone doesn’t tell you whether the line rises or falls. That’s why the question had to say so.</>}
      />
    ),
  },
  {
    id: "ln-a5", band: 1, many: true,
    statement: <>Which of these are regression problems?</>,
    options: opts(<>What will this flat sell for?</>, <>Will this customer leave next month?</>, <>How many hours will the machine run until it fails?</>, <>In which of five languages is this text written?</>),
    verify: "A, C",
    solution: (
      <Solve
        idea={<>What is predicted? A <strong>number</strong>, where being off by a little is better than being off by a lot: regression. One of several <strong>answers</strong> without an order: classification.</>}
        choices={[
          <>The answer is a price, so a number on a scale. Predicting a number is regression.</>,
          <>There are only two answers, yes or no. Predicting a class is classification, even if the method first works out a probability.</>,
          <>The answer is a length of time, so a number on a scale. That’s regression.</>,
          <>One of five languages, and none lies between two others.</>,
        ]}
        right="A, C"
        check={<>The inputs don’t matter for this. In all four cases they could be the same kind of table. Only the thing you predict decides.</>}
      />
    ),
  },
  {
    id: "ln-b1", band: 2,
    statement: <>You only have the sums: <M>{r`n = 5`}</M>, <M>{r`\sum x = 15`}</M>, <M>{r`\sum y = 30`}</M>, <M>{r`\sum xy = 104`}</M> and <M>{r`\sum x^2 = 55`}</M>. Find the slope and the intercept.</>,
    answer: r`1.4,\ \ 1.8`, verify: "1.4, 1.8",
    solution: (
      <Solve
        idea={<>If only the sums are given, use the other form of the recipe: “sum of the products minus n times the product of the means”, divided by “sum of the squares minus n times the squared mean”. It’s the same as with distances, only multiplied out.</>}
        steps={[
          { do: <>First the two means, from the sums.</>, math: r`\bar x = \frac{15}{5} = 3, \qquad \bar y = \frac{30}{5} = 6` },
          { do: <>Put the sums into the formula for the slope.</>, math: r`w = \frac{104 - 5 \cdot 3 \cdot 6}{55 - 5 \cdot 3^2} = \frac{104 - 90}{55 - 45} = \frac{14}{10} = 1.4` },
          { do: <>The line passes through the point of means. That gives the intercept.</>, math: r`b = 6 - 1.4 \cdot 3 = 1.8` },
        ]}
        check={<>The first condition: <M>{r`5 \cdot 1.8 + 1.4 \cdot 15 = 9 + 21 = 30`}</M>. The second: <M>{r`1.8 \cdot 15 + 1.4 \cdot 55 = 27 + 77 = 104`}</M>. Both sums come out.</>}
      />
    ),
  },
  {
    id: "ln-b2", band: 2,
    statement: <>The <M>x</M> values have the mean 20 and the standard deviation 3, the <M>y</M> values 100 and 10. The correlation is 0.6. What does the line for <M>y</M> predict at <M>{r`x = 26`}</M>? And what does the line for <M>x</M> (fitted with the roles swapped) predict at{" "}
      <M>{r`y = 120`}</M>?</>,
    answer: r`112,\ \ 23.6`, verify: "112, 23.6",
    solution: (
      <Solve
        idea={<>With means, standard deviations and the correlation, the slope is <M>{r`r \cdot \frac{s_y}{s_x}`}</M>. If you predict x from y, the roles are swapped: <M>{r`r \cdot \frac{s_x}{s_y}`}</M>. Start at the mean and walk along the line.</>}
        steps={[
          { do: <>For y: the slope, and then 6 steps from the mean.</>, math: r`0.6 \cdot \frac{10}{3} = 2, \qquad 100 + 2 \cdot (26 - 20) = 112` },
          { do: <>For x the roles are swapped: now the spread of x stands on top.</>, math: r`0.6 \cdot \frac{3}{10} = 0.18, \qquad 20 + 0.18 \cdot (120 - 100) = 23.6` },
        ]}
        check={<>In standard deviations: 26 is 2 above the mean, and the prediction is <M>{r`0.6 \cdot 2 = 1.2`}</M> above. 120 is also 2 above, and again it’s 1.2 above: <M>{r`20 + 1.2 \cdot 3 = 23.6`}</M>. Both lines pull towards the mean.</>}
      />
    ),
  },
  {
    id: "ln-b3", band: 2, many: true,
    statement: <>You fit a line, and then again with <M>x</M> given in centimetres instead of metres. Which are true?</>,
    options: opts(<>The slope is divided by 100.</>, <>The intercept stays the same.</>, <><M>{r`R^2`}</M> stays the same.</>, <>The residuals are divided by 100.</>),
    verify: "A, B, C",
    solution: (
      <Solve
        idea={<>Every x becomes 100 times as large. Then a slope 100 times <strong>smaller</strong> gives the same product, so the same predictions. Nothing else needs to change. Go through the quantities with that.</>}
        choices={[
          <>In centimetres every x is 100 times as large. For the same prediction the weight must be 100 times smaller: <M>{r`\frac{w}{100} \cdot 100x = wx`}</M>.</>,
          <>The intercept is the prediction for x = 0. Zero metres and zero centimetres are the same place, so the intercept doesn’t change.</>,
          <>The smaller slope balances the larger x, so every prediction stays the same. Then the residuals stay the same too, and so does <M>{r`R^2`}</M>.</>,
          <>Residuals are measured in the unit of y, and that hasn’t changed.</>,
        ]}
        right="A, B, C"
        check={<>So a small slope doesn’t mean a weak effect. It may only mean a small unit. Never compare the weights of features that are measured in different units.</>}
      />
    ),
  },
  {
    id: "ln-b4", band: 2,
    statement: <>The least squares line through 10 points is <M>{r`\hat y = 2 + 3x`}</M>, and the mean of <M>x</M> is 4. Now the point <M>{r`(4, 25)`}</M> is added. Find the new slope and the new intercept.</>,
    answer: r`3,\ \ 3`, verify: "3, 3",
    solution: (
      <Solve
        idea={<>Where does the new point stand? Exactly at the <strong>mean of x</strong>. So its distance from the mean is 0, and it adds nothing to the slope, neither above nor below the line. It can only lift the line.</>}
        steps={[
          { do: <>The new point lies at the mean of x. It pulls the line up, but it can’t turn it. So the slope stays</>, math: r`3` },
          { do: <>The old mean of y was <M>{r`2 + 3 \cdot 4 = 14`}</M>. The new one.</>, math: r`\frac{10 \cdot 14 + 25}{11} = \frac{165}{11} = 15` },
          { do: <>The line has to pass through the new point of means.</>, math: r`15 - 3 \cdot 4 = 3` },
        ]}
        check={<>The point lies <M>{r`25 - 14 = 11`}</M> above the old line, and it’s one of 11. So the line moves up by <M>{r`\frac{11}{11} = 1`}</M>. Lifted, not tilted.</>}
      />
    ),
  },
  {
    id: "ln-b5", band: 2,
    statement: <>The model <M>{r`\hat y = wx`}</M> without an intercept is fitted to <M>{r`(1, 2)`}</M>, <M>{r`(2, 3)`}</M> and <M>{r`(3, c)`}</M>, and least squares gives <M>{r`w = 2.5`}</M>. Find <M>c</M>, and the sum of the three residuals.</>,
    answer: r`9,\ \ -1`, verify: "9, -1",
    solution: (
      <Solve
        idea={<>Without an intercept there’s only one condition, and the slope is <M>{r`\frac{\sum xy}{\sum x^2}`}</M>. Put in what you know and solve for c. Then work out the residuals.</>}
        steps={[
          { do: <>For a line through the origin, <M>{r`w = \frac{\sum xy}{\sum x^2}`}</M>. Set it to 2.5, and solve for <M>{r`c`}</M>.</>, math: r`\frac{1 \cdot 2 + 2 \cdot 3 + 3c}{1 + 4 + 9} = 2.5 \quad\Rightarrow\quad 8 + 3c = 35 \quad\Rightarrow\quad c = 9` },
          { do: <>The residuals: truth minus prediction (2.5, 5 and 7.5).</>, math: r`-0.5, \quad -2, \quad 1.5` },
          { do: <>Add them. Without an intercept, the sum needn’t be 0.</>, math: r`-0.5 - 2 + 1.5 = -1` },
        ]}
        check={<>Times x they do add up to 0: <M>{r`-0.5 - 4 + 4.5 = 0`}</M>. Without an intercept that’s the only condition, and so the plain sum needn’t be 0.</>}
      />
    ),
  },
  {
    id: "ln-b6", band: 2, many: true,
    statement: <>Which are true about <M>{r`R^2 = 1 - \frac{\text{squared residuals}}{\text{squared distances from the mean}}`}</M>?</>,
    options: opts(<>For a least squares line with an intercept, on the points it was fitted to, it lies between 0 and 1.</>, <>On new points it can be negative.</>, <>0.9 means that 90% of the predictions are right.</>, <>For one feature and an intercept, it&rsquo;s the square of the correlation.</>),
    verify: "A, B, D",
    solution: (
      <Solve
        idea={<><M>{r`R^2`}</M> compares your model with the simplest one: always the mean. 1 means perfect, 0 means no better than the mean, below 0 means worse. On the training points a line can’t be worse, because the flat line at the mean is one of the candidates.</>}
        choices={[
          <>The flat line at the mean has <M>{r`R^2 = 0`}</M>. It’s one of the lines to choose from, so the best line is at least as good. And no line can do better than no error at all, and that would be 1.</>,
          <>On new points, the line can be worse than simply guessing their mean. Then the errors on top are larger than those below, and 1 minus the fraction is negative.</>,
          <>With numbers hardly any prediction is exactly right. 0.9 says that the squared errors are a tenth of what the mean would give.</>,
          <>The slope is <M>{r`r\frac{s_y}{s_x}`}</M>. Put it into the predictions, and their variance is <M>{r`r^2`}</M> times the variance of y. That share is just what <M>{r`R^2`}</M> measures.</>,
        ]}
        right="A, B, D"
        check={<>For B: fit (0, 0) and (1, 1), and test on (0, 1) and (1, 0). The residuals are 1 and −1, the squares 2, against 0.5 for the mean. <M>{r`R^2 = 1 - \frac{2}{0.5} = -3`}</M>.</>}
      />
    ),
  },
  {
    id: "ln-b7", band: 2,
    statement: <>The simplest model predicts the same number <M>b</M> for everyone. The values are 3, 3, 4, 8 and 12. Which <M>b</M> makes the sum of the squared errors smallest, and how large is it then? Which <M>b</M> makes the sum of the absolute errors smallest?</>,
    answer: r`6,\ \ 62,\ \ 4`, verify: "6, 62, 4",
    solution: (
      <Solve
        idea={<>Which single number is best depends on how you count errors. For <strong>squared</strong> errors it’s the mean. For <strong>absolute</strong> errors it’s the median: there as many values pull from above as from below.</>}
        steps={[
          { do: <>Squared errors are smallest at the mean.</>, math: r`\frac{3 + 3 + 4 + 8 + 12}{5} = 6` },
          { do: <>Square each distance from 6, and add up.</>, math: r`9 + 9 + 4 + 4 + 36 = 62` },
          { do: <>The median of the five sorted values.</>, math: r`4` },
        ]}
        check={<>Move from 4 to 4.1: three values get 0.1 further away, two get 0.1 closer. So the absolute errors grow. The same if you move down. So 4 is the best.</>}
      />
    ),
  },
  {
    id: "ln-b8", band: 2,
    statement: <>Start with <M>{r`w = 0`}</M> and <M>{r`b = 0`}</M>, and take one step of gradient descent on the mean squared error for the points <M>{r`(1, 2)`}</M> and <M>{r`(3, 6)`}</M>, with the learning rate 0.05. What are <M>w</M> and <M>b</M> after it?</>,
    answer: r`1,\ \ 0.4`, verify: "1, 0.4",
    solution: (
      <Solve
        idea={<>One step of <strong>gradient descent</strong>: work out all predictions and residuals, then the two derivatives of the mean squared error, and step <strong>against</strong> them. The derivative for w weights each residual with its x, the one for b doesn’t.</>}
        steps={[
          { do: <>At the start all predictions are 0. The residuals (truth minus prediction).</>, math: r`2, \quad 6` },
          { do: <>The derivatives, with the factor 2 from the square and the mean over 2 points.</>, math: r`\frac{\partial L}{\partial w} = -\frac22 (2 \cdot 1 + 6 \cdot 3) = -20, \qquad \frac{\partial L}{\partial b} = -\frac22 (2 + 6) = -8` },
          { do: <>Go against the slope, with the learning rate 0.05.</>, math: r`w = 0 + 0.05 \cdot 20 = 1, \qquad b = 0 + 0.05 \cdot 8 = 0.4` },
        ]}
        check={<>Did it help? The mean squared error falls from <M>{r`\frac{4 + 36}{2} = 20`}</M> to <M>{r`\frac{0.6^2 + 2.6^2}{2} = 3.56`}</M>. The best line is <M>{r`\hat y = 2x`}</M>, and the step went in that direction.</>}
      />
    ),
  },
  {
    id: "ln-c1", band: 3,
    statement: <>In a trial, 4 plants got no fertiliser (<M>{r`x = 0`}</M>) and grew 10 cm on average. 6 plants got some (<M>{r`x = 1`}</M>) and grew 15 cm on average. Find the intercept and the slope of the least squares line through all 10 points.</>,
    hints: [<span key="1">There are only two places on the <M>x</M> axis. Which height is best at each of them, taken alone?</span>, <span key="2">At one place, the best height is the mean of its values. Can one line reach both best heights?</span>],
    answer: r`10,\ \ 5`, verify: "10, 5",
    technique: "two places on the axis: the line goes through both means",
    solution: (
      <Solve
        idea={<>There are only <strong>two</strong> places on the x axis, 0 and 1. A line can pass through any two heights. And the best single prediction for a group is its mean. So the line goes through both group means, and nothing can be better.</>}
        steps={[
          { do: <>For x = 0 the line gives only <M>{r`b`}</M>. The best value there is the mean of that group.</>, math: r`b = 10` },
          { do: <>For x = 1 it gives <M>{r`b + w`}</M>, and that should be the mean of the other group.</>, math: r`10 + w = 15 \quad\Rightarrow\quad w = 5` },
        ]}
        check={<>The line must pass through the point of means: the mean of x is 0.6, that of y <M>{r`\frac{4 \cdot 10 + 6 \cdot 15}{10} = 13`}</M>. And <M>{r`10 + 5 \cdot 0.6 = 13`}</M>. So for a yes-or-no column the slope is the <strong>difference</strong> of the two groups.</>}
      />
    ),
  },
  {
    id: "ln-c2", band: 3,
    statement: <>The <M>x</M> values are 1, 2, 3, 4 and 5. Someone mistyped the last <M>y</M>, and it&rsquo;s really 10 higher. By how much does the slope change when you correct it? And by how much the intercept?</>,
    hints: [<span key="1">You don&rsquo;t know any <M>y</M>, and you don&rsquo;t need to. How does the slope depend on a single one of them?</span>, <span key="2"><M>{r`w = \sum(x - \bar x)\,y\,/\,S_{xx}`}</M>. So each <M>y</M> has a fixed weight in it.</span>],
    answer: r`2,\ \ -4`, verify: "2, -4",
    technique: "the slope is a weighted sum of the y values",
    solution: (
      <Solve
        idea={<>The slope is a weighted sum of the y values. The weight of a point is its x-distance from the mean, divided by the sum of the squares. So you only need this one weight, and then see what happens to the mean of y.</>}
        steps={[
          { do: <>The mean of x is 3, the sum of the squares <M>{r`4 + 1 + 0 + 1 + 4 = 10`}</M>. The weight of the last point.</>, math: r`\frac{5 - 3}{10} = 0.2` },
          { do: <>One y rises by 10, so multiply by its weight. The slope changes by</>, math: r`0.2 \cdot 10 = 2` },
          { do: <>The mean of y rises by <M>{r`\frac{10}{5} = 2`}</M>. The intercept is <M>{r`\bar y - 3w`}</M>.</>, math: r`2 - 3 \cdot 2 = -4` },
        ]}
        check={<>At x = 5 the line rises by <M>{r`-4 + 5 \cdot 2 = 6`}</M>, not by 10: the other points hold it back. And had it been the point in the middle, the slope wouldn’t have changed at all.</>}
      />
    ),
  },
  {
    id: "ln-c3", band: 3, many: true,
    statement: <>You fit one line that predicts <M>y</M> from <M>x</M>, and another one that predicts <M>x</M> from <M>y</M>. The correlation <M>r</M> is neither 0 nor ±1. Both lines are drawn into the same picture, with <M>x</M> to the right and <M>y</M> upwards. Which are true?</>,
    hints: [<span key="1">Write both slopes with <M>r</M> and the two standard deviations.</span>, <span key="2">They&rsquo;re <M>{r`r\,s_y/s_x`}</M> and <M>{r`r\,s_x/s_y`}</M>. In the picture, the second line rises by <M>1</M> over its own slope.</span>],
    options: opts(<>They cross at the point of means.</>, <>They&rsquo;re the same line.</>, <>The product of the two slopes is <M>{r`r^2`}</M>.</>, <>The line for <M>y</M> is the flatter one.</>),
    verify: "A, C, D",
    technique: "each line makes its own kind of error small",
    solution: (
      <Solve
        idea={<>Two different questions: the first line makes the <strong>vertical</strong> distances small, the second the <strong>horizontal</strong> ones. Both pass through the point of means. Their slopes are <M>{r`r\frac{s_y}{s_x}`}</M> and <M>{r`r\frac{s_x}{s_y}`}</M> (the second for x in terms of y).</>}
        choices={[
          <>Both lines pass through the point of means, <M>{r`(\bar x, \bar y)`}</M>. So that’s where they meet.</>,
          <>The two slopes would have to be the same, and that’s only so for <M>{r`r^2 = 1`}</M>. Then all points lie on one line. Otherwise the lines differ.</>,
          <>Multiply them, and the spreads cancel: <M>{r`r\frac{s_y}{s_x} \cdot r\frac{s_x}{s_y} = r^2`}</M>.</>,
          <>In the picture the second has the slope <M>{r`\frac{s_y}{r s_x}`}</M>. Since r is smaller than 1 in size, that’s steeper.</>,
        ]}
        right="A, C, D"
        check={<>So you can’t solve <M>{r`\hat y = b + wx`}</M> for x and expect the best prediction of x. If you want to predict x, fit the other line.</>}
      />
    ),
  },
  {
    id: "ln-c4", band: 3,
    statement: <>For 8 points, <M>{r`S_{xx} = 10`}</M>, and the squared residuals of the least squares line add up to 12. What do they add up to for a line through the point of means whose slope is off by 0.5? And for a line with the right slope that lies 1 too high everywhere?</>,
    hints: [<span key="1">You don&rsquo;t need the points. How much worse does a wrong line get?</span>, <span key="2">The extra error is the sum of the squared gaps between the two lines, at the 8 places on the <M>x</M> axis.</span>],
    answer: r`14.5,\ \ 20`, verify: "14.5, 20",
    technique: "best error plus the squared gap between the lines",
    solution: (
      <Solve
        idea={<>For any other line, the squared residuals are those of the best line <strong>plus</strong> the squared gaps between the two lines at all points. The mixed terms vanish, because the residuals add up to 0, alone and times x.</>}
        steps={[
          { do: <>Slope off by 0.5: the gap at a point is 0.5 times its distance from the mean.</>, math: r`0.5^2 \cdot S_{xx} = 0.25 \cdot 10 = 2.5, \qquad 12 + 2.5 = 14.5` },
          { do: <>1 too high everywhere: a gap of 1 at each of 8 points.</>, math: r`12 + 8 \cdot 1 = 20` },
        ]}
        check={<>Both are larger than 12, as they must be. So the error is a bowl around the best line, with no other low point. That’s why gradient descent can’t get stuck here.</>}
      />
    ),
  },
];
