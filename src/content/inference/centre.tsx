import { Solve } from "@/components/Solve";
import { M } from "@/components/Math";
import type { Problem } from "@/components/Practice";

// Practice set for statistical-inference/describing-a-sample, to the standard in
// docs/math-pedagogy-plan.md §5. Every `verify` field is parsed out of this file by
// scripts/math_check.py, which recomputes the answer from the statement and fails on a mismatch.
//
// Conventions, as the page states them: variance and standard deviation divide by n (the
// description of these numbers; the next page is about n − 1), and quartiles use numpy's default
// rule, position q(n − 1) counted from 0 and interpolated.

const r = String.raw;

export const CENTRE_PROBLEMS: Problem[] = [
  // ---- band 1 · Apply -----------------------------------------------------------------
  {
    id: "c-a1",
    band: 1,
    statement: (
      <>Five cross-validation folds give accuracies 0.82, 0.85, 0.85, 0.79 and 0.88. Find the mean, the median
        and the mode.</>
    ),
    answer: String.raw`\bar x = 0.838,\ \text{median } 0.85,\ \text{mode } 0.85`,
    verify: "0.838, 0.85, 0.85",
    solution: (
      <Solve
        idea={<>Three ways to name the centre. The <strong>mean</strong> is the total divided by the number. The <strong>median</strong> is the middle of the sorted list. The <strong>mode</strong> is the value that appears most often. So sort first.</>}
        steps={[
          { do: <>Sort the values first. You need that for the median.</>, math: r`0.79, \quad 0.82, \quad 0.85, \quad 0.85, \quad 0.88` },
          { do: <>Add all five, and divide by 5.</>, math: r`\frac{0.79 + 0.82 + 0.85 + 0.85 + 0.88}{5} = \frac{4.19}{5} = 0.838` },
          { do: <>The median: the third of five.</>, math: r`0.85` },
          { do: <>The mode: 0.85 is the only one that appears twice.</>, math: r`0.85` },
        ]}
        check={<>The mean is a bit below the median. The lowest fold, 0.79, is 0.06 below the middle, and the highest only 0.03 above it. The mean is always pulled towards the side with the longer reach.</>}
      />
    ),
  },
  {
    id: "c-a2",
    band: 1,
    statement: <>Find the mean, the variance and the standard deviation of 2, 4, 4, 4, 5, 5, 7, 9.</>,
    answer: String.raw`\bar x = 5,\ \ s^2 = 4,\ \ s = 2`,
    verify: "5, 4, 2",
    solution: (
      <Solve
        idea={<>The <strong>variance</strong> is the average squared distance from the mean, and the <strong>standard deviation</strong> is its root, back in the original units. Here the eight numbers are the whole set, so divide by 8.</>}
        steps={[
          { do: <>Add all eight values, and divide by 8.</>, math: r`\frac{2 + 4 + 4 + 4 + 5 + 5 + 7 + 9}{8} = \frac{40}{8} = 5` },
          { do: <>Take the 5 away from each value.</>, math: r`-3, \ -1, \ -1, \ -1, \ 0, \ 0, \ 2, \ 4` },
          { do: <>Square the distances, so that minus signs don’t cancel, and add them.</>, math: r`9 + 1 + 1 + 1 + 0 + 0 + 4 + 16 = 32` },
          { do: <>Divide by 8, and take the root.</>, math: r`\frac{32}{8} = 4, \qquad \sqrt4 = 2` },
        ]}
        check={<>The distances must add up to 0: <M>{r`-3 - 1 - 1 - 1 + 0 + 0 + 2 + 4 = 0`}</M>. If they don’t, the mean is wrong. That’s a good test to do every time.</>}
      />
    ),
  },
  {
    id: "c-a3",
    band: 1,
    statement: (
      <>Out of 100 requests to a model server, 50 needed no retry, 30 needed one, 15 needed two and 5 needed three.
        Find the mean, the median and the mode of the number of retries.</>
    ),
    answer: String.raw`\bar x = 0.75,\ \text{median } 0.5,\ \text{mode } 0`,
    verify: "0.75, 0.5, 0",
    solution: (
      <Solve
        idea={<>A frequency table is a long sorted list in short form: 50 zeros, then 30 ones, then 15 twos, then 5 threes. For the mean, count each value as often as it appears. For the median, find who stands in the middle of the list.</>}
        steps={[
          { do: <>Multiply each value by how often it comes, add up, and divide by 100.</>, math: r`\frac{0 \cdot 50 + 1 \cdot 30 + 2 \cdot 15 + 3 \cdot 5}{100} = \frac{75}{100} = 0.75` },
          { do: <>With 100 values, the median is the average of number 50 and number 51. Number 50 is the last zero, and number 51 is the first one.</>, math: r`\frac{0 + 1}{2} = 0.5` },
          { do: <>The mode is the value that comes most often.</>, math: r`0` },
        ]}
        check={<>Nobody made half a retry, and still the median is 0.5. That’s fine: with an even number of values it’s a point between the two middle ones. The usual mistake is to take the median of 0, 1, 2, 3, which would be 1.5.</>}
      />
    ),
  },
  {
    id: "c-a4",
    band: 1,
    statement: (
      <>For the nine values 2, 4, 5, 7, 8, 10, 11, 13, 20, find the quartiles <M>{String.raw`Q_1`}</M> and{" "}
        <M>{String.raw`Q_3`}</M>, the IQR, and the upper fence <M>{String.raw`Q_3 + 1.5\,\mathrm{IQR}`}</M>. Is 20 an
        outlier by the 1.5 × IQR rule?</>
    ),
    answer: String.raw`Q_1 = 5,\ Q_3 = 11,\ \mathrm{IQR} = 6,\ \text{fence } 20;\ \text{20 is not beyond it}`,
    verify: "5, 11, 6, 20",
    solution: (
      <Solve
        idea={<>The <strong>quartiles</strong> cut the sorted list into four parts. With <M>{r`n`}</M> values, the position of <M>{r`Q_1`}</M> is <M>{r`\tfrac14(n - 1)`}</M>, counted from 0. The IQR is the distance between the quartiles, and the fence is 1.5 of those above <M>{r`Q_3`}</M>. Only a value <strong>beyond</strong> the fence counts as an outlier.</>}
        steps={[
          { do: <>Position of <M>{r`Q_1`}</M>, with 9 values.</>, math: r`\frac14 \cdot 8 = 2 \quad\Rightarrow\quad \text{the third value: } 5` },
          { do: <>For <M>{r`Q_3`}</M>, go three quarters of the way through the 8 steps.</>, math: r`\frac34 \cdot 8 = 6 \quad\Rightarrow\quad \text{the seventh value: } 11` },
          { do: <>The interquartile range is the distance between the two quartiles.</>, math: r`11 - 5 = 6` },
          { do: <>The upper fence lies 1.5 of these ranges above <M>{r`Q_3`}</M>.</>, math: r`11 + 1.5 \cdot 6 = 11 + 9 = 20` },
          { do: <>20 lies exactly on the fence, not beyond it. So it isn’t marked.</> },
        ]}
        check={<>The median, 8, must lie between the quartiles, and it does. Notice how thin the line is: 20.01 would be an outlier. The rule is a habit for drawing box plots, not a proof that something is wrong with a value.</>}
      />
    ),
  },
  {
    id: "c-a5",
    band: 1,
    statement: (
      <>A mailbox has 1,000 emails, 140 of them spam. What is the mode of the labels, what accuracy does a filter
        get by always predicting it, and what share of the spam does that filter catch?</>
    ),
    answer: String.raw`\text{mode: not spam};\ \ 0.86;\ \ 0`,
    verify: "0.86, 0",
    solution: (
      <Solve
        idea={<>The mode of labels is the most common label. A filter that always says it is right for exactly those cases. That’s the simplest baseline, and it shows why accuracy can be misleading when one class is rare.</>}
        steps={[
          { do: <>Not spam: 860 of 1,000. That’s the mode.</>, math: r`1000 - 140 = 860` },
          { do: <>The accuracy of always saying “not spam”.</>, math: r`\frac{860}{1000} = 0.86` },
          { do: <>But of the 140 real spam messages, it catches none.</>, math: r`\frac{0}{140} = 0` },
        ]}
        check={<>86% sounds good, and the filter does nothing at all. So before you’re pleased with an accuracy, ask what the lazy baseline would get. Any real filter has to beat 0.86.</>}
      />
    ),
  },

  // ---- band 2 · Combine ---------------------------------------------------------------
  {
    id: "c-b1",
    band: 2,
    statement: (
      <>Delivery-time errors measured in minutes have mean 4 and standard deviation 6. A report converts them to
        hours and adds a fixed half-hour handling time to every one. What are the new mean and standard
        deviation?</>
    ),
    answer: String.raw`\bar x = \tfrac{17}{30} \approx 0.567 \text{ h},\ \ s = 0.1 \text{ h}`,
    verify: "0.567, 0.1",
    solution: (
      <Solve
        idea={<>Changing units multiplies every value, and adding a fixed time shifts every value. The <strong>mean</strong> goes along with both. The <strong>standard deviation</strong> only feels the multiplying, because a shift changes no distance between values.</>}
        steps={[
          { do: <>From minutes to hours: divide by 60. Then add half an hour.</>, math: r`\frac{4}{60} + 0.5 = 0.0667 + 0.5 \approx 0.567` },
          { do: <>The spread is only divided by 60.</>, math: r`\frac{6}{60} = 0.1` },
        ]}
        check={<>Stay in minutes: the new mean is <M>{r`4 + 30 = 34`}</M> minutes, and <M>{r`\tfrac{34}{60} = 0.567`}</M> hours. The handling time is the same for everybody, so it can’t make deliveries more or less different from each other.</>}
      />
    ),
  },
  {
    id: "c-b2",
    band: 2,
    statement: (
      <>Ten folds have a mean accuracy of 0.84. An eleventh fold scores 0.95. What is the mean of all eleven?</>
    ),
    answer: String.raw`0.85`,
    verify: "0.85",
    solution: (
      <Solve
        idea={<>You don’t need the ten single values. The mean hides their total: mean times number. Add the new value to the total, and divide by the new number.</>}
        steps={[
          { do: <>The total of the ten folds.</>, math: r`10 \cdot 0.84 = 8.4` },
          { do: <>Add the eleventh fold to this total.</>, math: r`8.4 + 0.95 = 9.35` },
          { do: <>Divide the new total by 11.</>, math: r`\frac{9.35}{11} = 0.85` },
        ]}
        check={<>Another way: the new value is 0.11 above the old mean, and it’s one of eleven. So it moves the mean by <M>{r`\tfrac{0.11}{11} = 0.01`}</M>. The average of 0.84 and 0.95 would be 0.895, and that would give the one fold as much weight as the ten.</>}
      />
    ),
  },
  {
    id: "c-b3",
    band: 2,
    statement: (
      <>Four numbers have <M>{String.raw`\sum x_i = 20`}</M> and <M>{String.raw`\sum x_i^2 = 136`}</M>. Find their mean,
        variance and standard deviation without finding the numbers.</>
    ),
    answer: String.raw`\bar x = 5,\ \ s^2 = 9,\ \ s = 3`,
    verify: "5, 9, 3",
    solution: (
      <Solve
        idea={<>There’s a short form of the variance that needs only two sums: “the mean of the squares minus the square of the mean”. You get it by multiplying out <M>{r`(x_i - \bar x)^2`}</M>.</>}
        steps={[
          { do: <>The mean is the sum of the values divided by their number.</>, math: r`\frac{20}{4} = 5` },
          { do: <>Do the same with the squares.</>, math: r`\frac{136}{4} = 34` },
          { do: <>The variance is the mean of the squares minus the square of the mean.</>, math: r`34 - 5^2 = 34 - 25 = 9` },
          { do: <>The standard deviation is its root.</>, math: r`\sqrt9 = 3` },
        ]}
        check={<>Find four numbers that fit: 2, 2, 8, 8 have the sum 20 and the squares <M>{r`4 + 4 + 64 + 64 = 136`}</M>. Each is exactly 3 away from 5. So the standard deviation is 3.</>}
      />
    ),
  },
  {
    id: "c-b4",
    band: 2,
    statement: (
      <>A sample is nine values of 10 and one value of 100. Find the mean, the median, the standard deviation and
        the IQR.</>
    ),
    answer: String.raw`\bar x = 19,\ \text{median } 10,\ s = 27,\ \mathrm{IQR} = 0`,
    verify: "19, 10, 27, 0",
    solution: (
      <Solve
        idea={<>One value lies far away. See which summaries notice it. The mean and the standard deviation use the size of every value, so they react strongly. The median and the IQR only use the <strong>order</strong>, so they hardly react.</>}
        steps={[
          { do: <>Nine values are 10 and one is 100. Add up, and divide by 10.</>, math: r`\frac{9 \cdot 10 + 100}{10} = \frac{190}{10} = 19` },
          { do: <>The median: number 5 and 6 in the sorted list are both 10.</>, math: r`10` },
          { do: <>The variance: nine values are 9 away, one is 81 away.</>, math: r`\frac{9 \cdot 81 + 6561}{10} = \frac{7290}{10} = 729, \qquad \sqrt{729} = 27` },
          { do: <>Both quartiles are among the nine tens.</>, math: r`\text{IQR} = 10 - 10 = 0` },
        ]}
        check={<>The mean, 19, is a value that none of the ten numbers is near. Without the 100, the mean would be 10 and the standard deviation 0. The median and the IQR would be the same as now.</>}
      />
    ),
  },

  // ---- band 3 · Outsmart --------------------------------------------------------------
  {
    id: "c-c1",
    band: 3,
    statement: (
      <>A set of losses has mean 12 and standard deviation 3. A baseline predicts the constant 15 for every case.
        What is its mean squared error? And what is the smallest mean squared error any constant can achieve?</>
    ),
    hints: [
      <span key="h1">You are not given the data, and you do not need it.</span>,
      <span key="h2">Split each error <M>{String.raw`x_i - c`}</M> into <M>{String.raw`(x_i - \bar x) + (\bar x - c)`}</M> and square.</span>,
    ],
    answer: String.raw`18;\ \text{the minimum is } 9, \text{ at } c = 12`,
    verify: "18, 9",
    technique: "MSE(c) = s² + (x̄ − c)²: the error of any constant is the spread plus the squared miss of the mean",
    solution: (
      <Solve
        idea={<>How far off is a constant prediction <M>{r`c`}</M>? Split each error into “distance to the mean” and “distance from the mean to <M>{r`c`}</M>”. The mixed part disappears, because the distances from the mean add up to 0. What’s left: <M>{r`\text{MSE}(c) = s^2 + (\bar x - c)^2`}</M>.</>}
        steps={[
          { do: <>For <M>{r`c = 15`}</M>, both parts are there: the variance, and the squared distance of <M>{r`c`}</M> from the mean.</>, math: r`3^2 + (12 - 15)^2 = 9 + 9 = 18` },
          { do: <>The first part is always there. The second is 0 only for <M>{r`c = \bar x`}</M>.</>, math: r`s^2 = 9` },
        ]}
        check={<>Take two numbers that fit: 9 and 15 have the mean 12 and the standard deviation 3. Predicting 15 gives the errors 6 and 0, so <M>{r`\tfrac{36 + 0}{2} = 18`}</M>. Predicting 12 gives 3 and 3, so 9. That’s why the mean is the best constant under squared error.</>}
      />
    ),
  },
  {
    id: "c-c2",
    band: 3,
    statement: (
      <>Find the smallest possible value of <M>{String.raw`\sum_{x=1}^{100} |x - c|`}</M> over all real{" "}
        <M>c</M>.</>
    ),
    hints: [
      <span key="h1">Trying values of c means adding a hundred terms each time. Which c does a sum of absolute distances prefer?</span>,
      <span key="h2">The median, which for 1 to 100 is anywhere from 50 to 51. Then pair the terms up.</span>,
    ],
    answer: String.raw`2500`,
    verify: "2500",
    technique: "a sum of absolute distances is smallest at the median; then pair x with 101 − x",
    solution: (
      <Solve
        idea={<><M>{r`|x - c|`}</M> is the distance from <M>{r`c`}</M> to <M>{r`x`}</M>. The total distance to many points is smallest in the middle of them, at the <strong>median</strong>. To get the value, pair the points from the outside in: 1 with 100, 2 with 99. As long as <M>{r`c`}</M> is between the two, their distances add up to the gap.</>}
        steps={[
          { do: <>Pair the smallest number with the largest, the second with the second largest, and so on.</>, math: r`100 - 1 = 99, \quad 99 - 2 = 97, \quad \ldots, \quad 51 - 50 = 1` },
          { do: <>Any <M>{r`c`}</M> from 50 to 51 lies between the two numbers of every pair. So all 50 gaps are reached at once.</>, math: r`1 + 3 + 5 + \cdots + 99` },
          { do: <>The first 50 odd numbers add up to <M>{r`50^2`}</M>.</>, math: r`2500` },
        ]}
        check={<>Try a small version with 1, 2, 3, 4: at <M>{r`c = 2.5`}</M> it’s <M>{r`1.5 + 0.5 + 0.5 + 1.5 = 4 = 2^2`}</M>. And at <M>{r`c = 4`}</M> it’s <M>{r`3 + 2 + 1 + 0 = 6`}</M>, more. The sum is flat between the two middle numbers.</>}
      />
    ),
  },
  {
    id: "c-c3",
    band: 3,
    statement: (
      <>Group A has 40 values with mean 10 and variance 4; group B has 60 values with mean 15 and variance 9. Find
        the mean and the variance of all 100 values together.</>
    ),
    hints: [
      <span key="h1">Averaging the two variances misses something. What is different about the pooled data that neither group shows on its own?</span>,
      <span key="h2">Total variance = the average variance within the groups + the variance of the group means.</span>,
    ],
    answer: String.raw`\bar x = 13,\ \ s^2 = 13`,
    verify: "13, 13",
    technique: "variance within plus variance between (the law of total variance)",
    solution: (
      <Solve
        idea={<>The mean of both groups together is the weighted mean. For the variance there are two sources: the spread <strong>inside</strong> the groups, and the distance of the group means <strong>from each other</strong>. If you only average the two variances, you forget the second.</>}
        steps={[
          { do: <>Each group counts as often as it has members. So weight the two means by 40 and 60.</>, math: r`\frac{40 \cdot 10 + 60 \cdot 15}{100} = \frac{1300}{100} = 13` },
          { do: <>The average spread inside the groups, weighted in the same way.</>, math: r`\frac{40 \cdot 4 + 60 \cdot 9}{100} = \frac{700}{100} = 7` },
          { do: <>Between the groups: the squared distances of their means from 13.</>, math: r`\frac{40 \cdot (-3)^2 + 60 \cdot 2^2}{100} = \frac{360 + 240}{100} = 6` },
          { do: <>Add the spread inside the groups and between them.</>, math: r`7 + 6 = 13` },
        ]}
        check={<>Use the sums of squares: group A has <M>{r`40(4 + 100) = 4160`}</M> and group B <M>{r`60(9 + 225) = 14040`}</M>. Together 18200, so 182 on average, and <M>{r`182 - 13^2 = 13`}</M>. If both groups had the same mean, the second part would be 0.</>}
      />
    ),
  },
  {
    id: "c-c4",
    band: 3,
    statement: (
      <>Twenty values have mean 30 and standard deviation 4. One of them, recorded as 30, should have been 50. Find
        the corrected mean and variance.</>
    ),
    hints: [
      <span key="h1">You do not have the other nineteen values, and you do not need them. What do the mean and variance tell you about sums?</span>,
      <span key="h2">Recover Σx and Σx², fix the one term in each, and convert back.</span>,
    ],
    answer: String.raw`\bar x = 31,\ \ s^2 = 35`,
    verify: "31, 35",
    technique: "summaries are sums in disguise: recover Σx and Σx², edit them, convert back",
    solution: (
      <Solve
        idea={<>Mean and standard deviation are made from two sums: the sum of the values and the sum of their squares. Get both back, take the wrong value out, put the right one in, and calculate again.</>}
        steps={[
          { do: <>Go back from mean and variance to the two sums: of the values, and of their squares.</>, math: r`20 \cdot 30 = 600, \qquad 20 \cdot (16 + 900) = 18320` },
          { do: <>Correct both: 30 goes out, 50 comes in.</>, math: r`600 - 30 + 50 = 620, \qquad 18320 - 900 + 2500 = 19920` },
          { do: <>Divide the new sum by 20.</>, math: r`\frac{620}{20} = 31` },
          { do: <>And again: mean of the squares minus the square of the mean.</>, math: r`\frac{19920}{20} - 31^2 = 996 - 961 = 35` },
        ]}
        check={<>The corrected value lies 19 above the new mean. Its square, 361, shared among 20 values, adds about 18. So the variance should go from 16 to somewhere near 34. It’s 35. One value in twenty has doubled the variance.</>}
      />
    ),
  },
];
