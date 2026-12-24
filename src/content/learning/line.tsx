import { M, MathBlock } from "@/components/Math";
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
      <>
        <p>The means are 3 and 6. The distances from them are −3, −1, 1, 3 for <M>x</M> and −5, −1, 1, 5 for <M>y</M>.</p>
        <MathBlock>{r`w = \frac{15 + 1 + 1 + 15}{9 + 1 + 1 + 9} = \frac{32}{20} = 1.6, \qquad b = 6 - 1.6 \cdot 3 = 1.2.`}</MathBlock>
        <p><strong>Check:</strong> the line gives 1.2, 4.4, 7.6 and 10.8. The residuals are −0.2, 0.6, −0.6 and 0.2, and they add up to 0.</p>
      </>
    ),
  },
  {
    id: "ln-a2", band: 1,
    statement: <>The least squares line through 8 points is <M>{r`\hat y = 4 + 3x`}</M>, and the mean of the <M>x</M> values is 5. What&rsquo;s the mean of the <M>y</M> values? And their sum?</>,
    answer: r`19,\ \ 152`, verify: "19, 152",
    solution: (
      <>
        <p>The line goes through the point of means: <M>{r`\bar y = 4 + 3 \cdot 5 = 19`}</M>. Eight values with that mean add up to 152.</p>
        <p><strong>Check:</strong> the predictions add up to 152 as well, because the residuals add up to 0.</p>
      </>
    ),
  },
  {
    id: "ln-a3", band: 1, many: true,
    statement: <>A line with an intercept is fitted by least squares. Which are always true?</>,
    options: opts(<>The residuals add up to 0.</>, <>The products of each residual with its <M>x</M> add up to 0.</>, <>As many points lie above the line as below it.</>, <>No other line has a smaller sum of squared residuals.</>),
    verify: "A, B, D",
    solution: (
      <>
        <p>A and B are the two conditions that define the line, and D is what it was made for.</p>
        <p><strong>C</strong>: residuals of −1, −1, −1 and 3 add up to 0, with three points below and one above. The balance is about distances, not about heads.</p>
        <p><strong>Check:</strong> take the points (0, 0), (0, 0), (0, 0), (0, 4) and the same again at <M>{r`x = 1`}</M>. The line is flat at height 1, with six points below and two above.</p>
      </>
    ),
  },
  {
    id: "ln-a4", band: 1,
    statement: <>The squared distances of the <M>y</M> values from their mean add up to 100. For the least squares line, the squared residuals add up to 36, and the line falls. Find <M>{r`R^2`}</M> and the correlation of <M>x</M> and <M>y</M>.</>,
    answer: r`0.64,\ \ -0.8`, verify: "0.64, -0.8",
    solution: (
      <>
        <MathBlock>{r`R^2 = 1 - \tfrac{36}{100} = 0.64, \qquad r = -\sqrt{0.64} = -0.8.`}</MathBlock>
        <p>The correlation has the same sign as the slope.</p>
        <p><strong>Check:</strong> <M>{r`R^2`}</M> alone doesn&rsquo;t say whether the line rises or falls. That&rsquo;s why the question had to tell you.</p>
      </>
    ),
  },
  {
    id: "ln-a5", band: 1, many: true,
    statement: <>Which of these are regression problems?</>,
    options: opts(<>What will this flat sell for?</>, <>Will this customer leave next month?</>, <>How many hours will the machine run until it fails?</>, <>In which of five languages is this text written?</>),
    verify: "A, C",
    solution: (
      <>
        <p>A and C ask for a number, and being off by a little is better than being off by a lot.</p>
        <p><strong>B</strong> has two answers and <strong>D</strong> has five, with no order. Those are classification problems.</p>
        <p><strong>Check:</strong> the inputs don&rsquo;t matter for this. In all four cases they could be the same kind of table. Only the thing you predict decides.</p>
      </>
    ),
  },
  {
    id: "ln-b1", band: 2,
    statement: <>You only have the sums: <M>{r`n = 5`}</M>, <M>{r`\sum x = 15`}</M>, <M>{r`\sum y = 30`}</M>, <M>{r`\sum xy = 104`}</M> and <M>{r`\sum x^2 = 55`}</M>. Find the slope and the intercept.</>,
    answer: r`1.4,\ \ 1.8`, verify: "1.4, 1.8",
    solution: (
      <>
        <MathBlock>{r`w = \frac{\sum xy - n\bar x\bar y}{\sum x^2 - n\bar x^2} = \frac{104 - 5 \cdot 3 \cdot 6}{55 - 5 \cdot 9} = \frac{14}{10} = 1.4, \qquad b = 6 - 1.4 \cdot 3 = 1.8.`}</MathBlock>
        <p><strong>Check:</strong> the first condition, <M>{r`\sum y = nb + w\sum x`}</M>: <M>{r`5 \cdot 1.8 + 1.4 \cdot 15 = 9 + 21 = 30`}</M>. The second: <M>{r`1.8 \cdot 15 + 1.4 \cdot 55 = 27 + 77 = 104`}</M>.</p>
      </>
    ),
  },
  {
    id: "ln-b2", band: 2,
    statement: <>The <M>x</M> values have the mean 20 and the standard deviation 3, the <M>y</M> values 100 and 10. The correlation is 0.6. What does the line for <M>y</M> predict at <M>{r`x = 26`}</M>? And what does the line for <M>x</M> (fitted with the roles swapped) predict at{" "}
      <M>{r`y = 120`}</M>?</>,
    answer: r`112,\ \ 23.6`, verify: "112, 23.6",
    solution: (
      <>
        <p>For <M>y</M>, the slope is <M>{r`0.6 \cdot \tfrac{10}3 = 2`}</M>, so <M>{r`100 + 2 \cdot 6 = 112`}</M>.</p>
        <p>For <M>x</M>, it&rsquo;s <M>{r`0.6 \cdot \tfrac3{10} = 0.18`}</M>, so <M>{r`20 + 0.18 \cdot 20 = 23.6`}</M>.</p>
        <p><strong>Check:</strong> in standard deviations, 26 is 2 above the mean, and the prediction is <M>{r`0.6 \cdot 2 = 1.2`}</M> above. 120 is also 2 above, and again the answer is 1.2 above: <M>{r`1.2 \cdot 3 = 3.6`}</M>. Both lines pull towards the mean.</p>
      </>
    ),
  },
  {
    id: "ln-b3", band: 2, many: true,
    statement: <>You fit a line, and then again with <M>x</M> given in centimetres instead of metres. Which are true?</>,
    options: opts(<>The slope is divided by 100.</>, <>The intercept stays the same.</>, <><M>{r`R^2`}</M> stays the same.</>, <>The residuals are divided by 100.</>),
    verify: "A, B, C",
    solution: (
      <>
        <p>Every <M>x</M> is now 100 times as large. With a slope 100 times smaller, <M>{r`wx`}</M> is what it was, and so are all the predictions. So the intercept, the residuals and <M>{r`R^2`}</M> can&rsquo;t change either.</p>
        <p><strong>D</strong>: residuals are measured in the unit of <M>y</M>, and that hasn&rsquo;t changed.</p>
        <p><strong>Check:</strong> so a small slope doesn&rsquo;t mean a weak effect. It may only mean a small unit.</p>
      </>
    ),
  },
  {
    id: "ln-b4", band: 2,
    statement: <>The least squares line through 10 points is <M>{r`\hat y = 2 + 3x`}</M>, and the mean of <M>x</M> is 4. Now the point <M>{r`(4, 25)`}</M> is added. Find the new slope and the new intercept.</>,
    answer: r`3,\ \ 3`, verify: "3, 3",
    solution: (
      <>
        <p>The new point sits exactly at the mean of <M>x</M>. That mean stays 4, and the point&rsquo;s own distance from it is 0. So it adds nothing to either sum in the slope: still 3.</p>
        <p>The old mean of <M>y</M> was <M>{r`2 + 12 = 14`}</M>. The new one is <M>{r`(140 + 25)/11 = 15`}</M>, so <M>{r`b = 15 - 12 = 3`}</M>.</p>
        <p><strong>Check:</strong> the point is 11 above the old line, and the line moves up by <M>{r`11/11 = 1`}</M>. It&rsquo;s lifted, not tilted.</p>
      </>
    ),
  },
  {
    id: "ln-b5", band: 2,
    statement: <>The model <M>{r`\hat y = wx`}</M> without an intercept is fitted to <M>{r`(1, 2)`}</M>, <M>{r`(2, 3)`}</M> and <M>{r`(3, c)`}</M>, and least squares gives <M>{r`w = 2.5`}</M>. Find <M>c</M>, and the sum of the three residuals.</>,
    answer: r`9,\ \ -1`, verify: "9, -1",
    solution: (
      <>
        <MathBlock>{r`w = \frac{\sum xy}{\sum x^2} = \frac{2 + 6 + 3c}{1 + 4 + 9} = 2.5 \qquad\Rightarrow\qquad 8 + 3c = 35, \quad c = 9.`}</MathBlock>
        <p>The residuals are <M>{r`2 - 2.5`}</M>, <M>{r`3 - 5`}</M> and <M>{r`9 - 7.5`}</M>, so −0.5, −2 and 1.5. They add up to −1.</p>
        <p><strong>Check:</strong> times <M>x</M>, they do add up to 0: <M>{r`-0.5 - 4 + 4.5`}</M>. Without an intercept, that&rsquo;s the only condition.</p>
      </>
    ),
  },
  {
    id: "ln-b6", band: 2, many: true,
    statement: <>Which are true about <M>{r`R^2 = 1 - \frac{\text{squared residuals}}{\text{squared distances from the mean}}`}</M>?</>,
    options: opts(<>For a least squares line with an intercept, on the points it was fitted to, it lies between 0 and 1.</>, <>On new points it can be negative.</>, <>0.9 means that 90% of the predictions are right.</>, <>For one feature and an intercept, it&rsquo;s the square of the correlation.</>),
    verify: "A, B, D",
    solution: (
      <>
        <p>A: the flat line at the mean is one of the candidates, so the best line can&rsquo;t be worse than that. B: on new points it can be worse than their mean, and then the fraction is above 1. D follows from the slope formula.</p>
        <p><strong>C</strong>: with numbers, hardly any prediction is exactly right. 0.9 says that the squared errors are a tenth of what you&rsquo;d have if you always predicted the mean.</p>
        <p><strong>Check:</strong> for B, fit (0, 0) and (1, 1), and test on (0, 1) and (1, 0). The residuals are 1 and −1, the squares 2 against 0.5 for the mean: <M>{r`R^2 = -3`}</M>.</p>
      </>
    ),
  },
  {
    id: "ln-b7", band: 2,
    statement: <>The simplest model predicts the same number <M>b</M> for everyone. The values are 3, 3, 4, 8 and 12. Which <M>b</M> makes the sum of the squared errors smallest, and how large is it then? Which <M>b</M> makes the sum of the absolute errors smallest?</>,
    answer: r`6,\ \ 62,\ \ 4`, verify: "6, 62, 4",
    solution: (
      <>
        <p>For squares it&rsquo;s the mean, <M>{r`30/5 = 6`}</M>, with <M>{r`9 + 9 + 4 + 4 + 36 = 62`}</M>. For absolute errors it&rsquo;s the median, 4.</p>
        <p><strong>Check:</strong> move <M>b</M> from 4 to 4.1. Three values get 0.1 further away and two get 0.1 closer, so the absolute errors grow. At the median, the pull from both sides is balanced.</p>
      </>
    ),
  },
  {
    id: "ln-b8", band: 2,
    statement: <>Start with <M>{r`w = 0`}</M> and <M>{r`b = 0`}</M>, and take one step of gradient descent on the mean squared error for the points <M>{r`(1, 2)`}</M> and <M>{r`(3, 6)`}</M>, with the learning rate 0.05. What are <M>w</M> and <M>b</M> after it?</>,
    answer: r`1,\ \ 0.4`, verify: "1, 0.4",
    solution: (
      <>
        <p>All predictions are 0, so the residuals are 2 and 6.</p>
        <MathBlock>{r`\frac{\partial L}{\partial w} = -\tfrac22(2 \cdot 1 + 6 \cdot 3) = -20, \qquad \frac{\partial L}{\partial b} = -\tfrac22(2 + 6) = -8.`}</MathBlock>
        <p>Step against the slope: <M>{r`w = 0 + 0.05 \cdot 20 = 1`}</M> and <M>{r`b = 0.05 \cdot 8 = 0.4`}</M>.</p>
        <p><strong>Check:</strong> the mean squared error falls from <M>{r`(4 + 36)/2 = 20`}</M> to <M>{r`(0.6^2 + 2.6^2)/2 = 3.56`}</M>. The best line is <M>{r`\hat y = 2x`}</M>, and the step went in that direction.</p>
      </>
    ),
  },
  {
    id: "ln-c1", band: 3,
    statement: <>In a trial, 4 plants got no fertiliser (<M>{r`x = 0`}</M>) and grew 10 cm on average. 6 plants got some (<M>{r`x = 1`}</M>) and grew 15 cm on average. Find the intercept and the slope of the least squares line through all 10 points.</>,
    hints: [<span key="1">There are only two places on the <M>x</M> axis. Which height is best at each of them, taken alone?</span>, <span key="2">At one place, the best height is the mean of its values. Can one line reach both best heights?</span>],
    answer: r`10,\ \ 5`, verify: "10, 5",
    technique: "two places on the axis: the line goes through both means",
    solution: (
      <>
        <p>For the plants at <M>{r`x = 0`}</M>, the best single prediction is their mean, 10. At <M>{r`x = 1`}</M> it&rsquo;s 15. A line can pass through any two heights, so it reaches both. Nothing can be better: <M>{r`\hat y = 10 + 5x`}</M>.</p>
        <p><strong>Check:</strong> the means are 0.6 and 13, and <M>{r`10 + 5 \cdot 0.6 = 13`}</M>. So for a yes-or-no column, the slope is the difference between the two groups.</p>
      </>
    ),
  },
  {
    id: "ln-c2", band: 3,
    statement: <>The <M>x</M> values are 1, 2, 3, 4 and 5. Someone mistyped the last <M>y</M>, and it&rsquo;s really 10 higher. By how much does the slope change when you correct it? And by how much the intercept?</>,
    hints: [<span key="1">You don&rsquo;t know any <M>y</M>, and you don&rsquo;t need to. How does the slope depend on a single one of them?</span>, <span key="2"><M>{r`w = \sum(x - \bar x)\,y\,/\,S_{xx}`}</M>. So each <M>y</M> has a fixed weight in it.</span>],
    answer: r`2,\ \ -4`, verify: "2, -4",
    technique: "the slope is a weighted sum of the y values",
    solution: (
      <>
        <p>The last point has the weight <M>{r`(5 - 3)/10 = 0.2`}</M> in the slope, so 10 more in <M>y</M> are 2 more in the slope.</p>
        <p>The mean of <M>y</M> rises by 2. So <M>{r`b = \bar y - 3w`}</M> changes by <M>{r`2 - 3 \cdot 2 = -4`}</M>.</p>
        <p><strong>Check:</strong> at <M>{r`x = 5`}</M>, the line rises by <M>{r`-4 + 10 = 6`}</M>, not by 10. And had it been the middle point, the slope wouldn&rsquo;t have changed at all.</p>
      </>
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
      <>
        <p>A: both go through <M>{r`(\bar x, \bar y)`}</M>. C: <M>{r`r\frac{s_y}{s_x} \cdot r\frac{s_x}{s_y} = r^2`}</M>. D: in the picture, the first has the slope <M>{r`r\,s_y/s_x`}</M> and the second <M>{r`s_y/(r\,s_x)`}</M>. Since <M>{r`|r| < 1`}</M>, the second is steeper.</p>
        <p><strong>B</strong> would need <M>{r`r^2 = 1`}</M>, so all points on one line.</p>
        <p><strong>Check:</strong> the first makes vertical distances small, the second horizontal ones. You can&rsquo;t solve <M>{r`\hat y = b + wx`}</M> for <M>x</M> and expect the best prediction of <M>x</M>.</p>
      </>
    ),
  },
  {
    id: "ln-c4", band: 3,
    statement: <>For 8 points, <M>{r`S_{xx} = 10`}</M>, and the squared residuals of the least squares line add up to 12. What do they add up to for a line through the point of means whose slope is off by 0.5? And for a line with the right slope that lies 1 too high everywhere?</>,
    hints: [<span key="1">You don&rsquo;t need the points. How much worse does a wrong line get?</span>, <span key="2">The extra error is the sum of the squared gaps between the two lines, at the 8 places on the <M>x</M> axis.</span>],
    answer: r`14.5,\ \ 20`, verify: "14.5, 20",
    technique: "best error plus the squared gap between the lines",
    solution: (
      <>
        <p>The gap of the first line at a point is <M>{r`0.5(x - \bar x)`}</M>. Squared and added up, that&rsquo;s <M>{r`0.25 \cdot S_{xx} = 2.5`}</M>, so 14.5.</p>
        <p>The second is off by 1 at each of the 8 points: 8 more, so 20.</p>
        <p><strong>Check:</strong> the mixed terms vanish, because the residuals of the best line add up to 0, alone and times <M>x</M>. That&rsquo;s the proof on this page. And it shows that the error is a bowl around the best line, with no other low point.</p>
      </>
    ),
  },
];
