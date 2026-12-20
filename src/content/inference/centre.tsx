import { M, MathBlock } from "@/components/Math";
import type { Problem } from "@/components/Practice";

// Practice set for statistical-inference/describing-a-sample, to the standard in
// docs/math-pedagogy-plan.md §5. Every `verify` field is parsed out of this file by
// scripts/math_check.py, which recomputes the answer from the statement and fails on a mismatch.
//
// Conventions, as the page states them: variance and standard deviation divide by n (the
// description of these numbers; the next page is about n − 1), and quartiles use numpy's default
// rule, position q(n − 1) counted from 0 and interpolated.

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
      <>
        <p>Sort first; every summary of position is easier on a sorted list:</p>
        <MathBlock>{String.raw`0.79,\; 0.82,\; 0.85,\; 0.85,\; 0.88`}</MathBlock>
        <p>
          The mean is the total over the count, <M>{String.raw`4.19/5 = 0.838`}</M>. With five values the median is
          the third, 0.85. The mode is the value that appears most often, and 0.85 is the only one that appears
          twice.
        </p>
        <p>
          <strong>Check:</strong> the mean sits a little below the median because the one low fold (0.79) is further
          below the middle than the one high fold (0.88) is above it. A mean is pulled toward whichever side has
          the longer reach.
        </p>
      </>
    ),
  },
  {
    id: "c-a2",
    band: 1,
    statement: <>Find the mean, the variance and the standard deviation of 2, 4, 4, 4, 5, 5, 7, 9.</>,
    answer: String.raw`\bar x = 5,\ \ s^2 = 4,\ \ s = 2`,
    verify: "5, 4, 2",
    solution: (
      <>
        <p>
          The total is 40 over 8 values, so <M>{String.raw`\bar x = 5`}</M>. The distances from 5 are{" "}
          <M>{String.raw`-3, -1, -1, -1, 0, 0, 2, 4`}</M>, and their squares add to
        </p>
        <MathBlock>{String.raw`9 + 1 + 1 + 1 + 0 + 0 + 4 + 16 = 32, \qquad s^2 = \frac{32}{8} = 4, \qquad s = 2.`}</MathBlock>
        <p>
          <strong>Check:</strong> the distances add to zero, <M>{String.raw`-3-1-1-1+0+0+2+4 = 0`}</M>, which is true of
          distances from the mean and of nothing else. If they had not, the mean would have been wrong.
        </p>
      </>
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
      <>
        <p>A frequency table is a sorted list written compactly. The mean weights each value by how often it occurs:</p>
        <MathBlock>{String.raw`\bar x = \frac{0 \cdot 50 + 1 \cdot 30 + 2 \cdot 15 + 3 \cdot 5}{100} = \frac{75}{100} = 0.75.`}</MathBlock>
        <p>
          With 100 values the median averages the 50th and 51st in sorted order. The first 50 are all 0 and the 51st
          is the first 1, so the median is <M>{String.raw`(0 + 1)/2 = 0.5`}</M>. The mode is 0, the most frequent value.
        </p>
        <p>
          <strong>Check:</strong> no request was retried half a time, and the median says 0.5 anyway. That is not an
          error. For an even count the median is a point between two values, and here the two values differ. A
          median of discrete data can be a value no one has.
        </p>
      </>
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
      <>
        <p>
          With <M>{String.raw`n = 9`}</M> the position of the <M>q</M> quantile is <M>{String.raw`q(n-1) = 8q`}</M>,
          counting from 0. For <M>{String.raw`Q_1`}</M> that is position 2, the third value, 5. For{" "}
          <M>{String.raw`Q_3`}</M> it is position 6, the seventh value, 11. Both land exactly on a value, so there is
          nothing to interpolate.
        </p>
        <MathBlock>{String.raw`\mathrm{IQR} = 11 - 5 = 6, \qquad Q_3 + 1.5 \times 6 = 11 + 9 = 20.`}</MathBlock>
        <p>
          The rule marks values <em>beyond</em> the fence, and 20 sits exactly on it, so it is not marked.
        </p>
        <p>
          <strong>Check:</strong> the median is position 4, the value 8, and it sits inside the box, between 5 and 11,
          as it must. And note how arbitrary the verdict is: change 20 to 20.01 and it becomes an outlier. The rule is
          a convention for drawing box plots, not a test of anything.
        </p>
      </>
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
      <>
        <p>
          The mode is the commonest label, &ldquo;not spam&rdquo;, with 860 of the 1,000. Predicting it for every
          email is right on those 860, an accuracy of <M>{String.raw`860/1000 = 0.86`}</M>. It never predicts spam,
          so it catches none: 0 of 140.
        </p>
        <p>
          <strong>Check:</strong> 0.86 is the bar any real filter has to clear on accuracy, and the reason accuracy is
          a poor score on unbalanced data. A model that does nothing already scores 86%.
        </p>
      </>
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
      <>
        <p>
          Each value becomes <M>{String.raw`y = x/60 + 0.5`}</M>. A rescaling multiplies every summary of centre and
          spread by the factor; a shift moves the centre and leaves the spread alone, because every distance between
          values is unchanged:
        </p>
        <MathBlock>{String.raw`\bar y = \frac{4}{60} + 0.5 = \frac{17}{30} \approx 0.567, \qquad s_y = \frac{6}{60} = 0.1.`}</MathBlock>
        <p>
          <strong>Check:</strong> in minutes the new mean is 34, which is 4 plus the 30 minutes of handling; 34
          minutes is 0.567 hours. The handling time cannot change the spread, since every delivery gets the same 30
          minutes.
        </p>
      </>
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
      <>
        <p>
          The individual folds are not needed, only their total, which the mean hands you:{" "}
          <M>{String.raw`10 \times 0.84 = 8.4`}</M>. Then
        </p>
        <MathBlock>{String.raw`\frac{8.4 + 0.95}{11} = \frac{9.35}{11} = 0.85.`}</MathBlock>
        <p>
          <strong>Check:</strong> the update form says the same thing. The new value is 0.11 above the old mean, and
          it gets one share in eleven: <M>{String.raw`0.84 + 0.11/11 = 0.85`}</M>.
        </p>
      </>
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
      <>
        <p>
          The variance is the mean of the squares minus the square of the mean. Expanding{" "}
          <M>{String.raw`\frac1n\sum (x_i - \bar x)^2`}</M> gives exactly that, and it needs only the two sums:
        </p>
        <MathBlock>{String.raw`\bar x = \frac{20}{4} = 5, \qquad s^2 = \frac{136}{4} - 5^2 = 34 - 25 = 9, \qquad s = 3.`}</MathBlock>
        <p>
          <strong>Check:</strong> the numbers 2, 2, 8, 8 fit both sums (20 and 4 + 4 + 64 + 64 = 136). Each is 3 from
          the mean of 5, so the standard deviation is plainly 3.
        </p>
      </>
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
      <>
        <p>
          The mean is <M>{String.raw`(9 \times 10 + 100)/10 = 19`}</M>, a value that none of the ten is near. The
          median averages the 5th and 6th sorted values, both 10.
        </p>
        <MathBlock>{String.raw`s^2 = \frac{9 \times (10 - 19)^2 + (100 - 19)^2}{10} = \frac{729 + 6561}{10} = 729, \qquad s = 27.`}</MathBlock>
        <p>
          Both quartiles fall among the nine tens (positions 2.25 and 6.75), so the IQR is 0.
        </p>
        <p>
          <strong>Check:</strong> this is the whole page in one sample. One value in ten moved the mean from 10 to 19
          and the standard deviation from 0 to 27; it moved the median and the IQR not at all.
        </p>
      </>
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
      <>
        <p>Write each error through the mean and square:</p>
        <MathBlock>{String.raw`\frac1n\sum (x_i - c)^2 = \frac1n\sum (x_i - \bar x)^2 + 2(\bar x - c)\cdot\frac1n\sum (x_i - \bar x) + (\bar x - c)^2.`}</MathBlock>
        <p>
          The middle term is zero, because distances from the mean add to zero. What is left is{" "}
          <M>{String.raw`s^2 + (\bar x - c)^2`}</M>, which here is <M>{String.raw`9 + (12 - 15)^2 = 18`}</M>. The
          second term vanishes when <M>{String.raw`c = \bar x`}</M>, so the best any constant can do is{" "}
          <M>{String.raw`s^2 = 9`}</M>.
        </p>
        <p>
          <strong>Check:</strong> the data 9 and 15 have mean 12 and standard deviation 3. Predicting 15 gives errors
          of 6 and 0, a mean squared error of <M>{String.raw`(36 + 0)/2 = 18`}</M>.
        </p>
      </>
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
      <>
        <p>
          A sum of absolute distances falls as long as more points lie ahead of <M>c</M> than behind it, so it is
          smallest at the median. With 100 values any <M>c</M> from 50 to 51 does; take <M>{String.raw`c = 50.5`}</M>.
          Pair the terms from the outside in:
        </p>
        <MathBlock>{String.raw`|1 - c| + |100 - c| = 99, \quad |2 - c| + |99 - c| = 97, \quad \dots, \quad |50 - c| + |51 - c| = 1.`}</MathBlock>
        <p>
          For any <M>c</M> between the two members of a pair, the pair contributes exactly their distance apart. The
          fifty pairs give <M>{String.raw`99 + 97 + \dots + 1 = 50^2 = 2500`}</M>.
        </p>
        <p>
          <strong>Check:</strong> move <M>c</M> to 60 and the nine pairs from (42, 59) to (50, 51) no longer straddle
          it, so the sum grows. The flat bottom from 50 to 51 is the even-count median being an interval, which is
          the same thing the derivatives page met as a corner.
        </p>
      </>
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
      <>
        <p>
          The pooled mean weights the group means by size:{" "}
          <M>{String.raw`(40 \times 10 + 60 \times 15)/100 = 13`}</M>. The pooled variance has two parts: the spread
          inside each group, and the spread of the groups&rsquo; own means around 13:
        </p>
        <MathBlock>{String.raw`\underbrace{\frac{40 \times 4 + 60 \times 9}{100}}_{\text{within} \,=\, 7} + \underbrace{\frac{40 \times (10-13)^2 + 60 \times (15-13)^2}{100}}_{\text{between} \,=\, 6} = 13.`}</MathBlock>
        <p>
          <strong>Check:</strong> averaging the variances gives only 7, too small, because it ignores that the two
          groups sit 5 apart. If the groups had the same mean, the between term would be 0 and 7 would be right.
          This split is the one behind the bias–variance decomposition and every &ldquo;explained variance&rdquo;
          on this site.
        </p>
      </>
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
      <>
        <p>The mean and variance encode two sums:</p>
        <MathBlock>{String.raw`\sum x = 20 \times 30 = 600, \qquad \sum x^2 = 20\,(s^2 + \bar x^2) = 20\,(16 + 900) = 18{,}320.`}</MathBlock>
        <p>Swap the 30 for a 50 in both sums:</p>
        <MathBlock>{String.raw`\begin{gathered} \sum x = 620, \quad \sum x^2 = 18{,}320 - 900 + 2{,}500 = 19{,}920, \\ \bar x = 31, \quad s^2 = \frac{19{,}920}{20} - 31^2 = 996 - 961 = 35. \end{gathered}`}</MathBlock>
        <p>
          <strong>Check:</strong> the variance should rise by more than the mean&rsquo;s shift suggests, because the
          corrected value lands 19 above the new mean. It went from 16 to 35, a standard deviation of about 5.9. One
          corrected value in twenty moved the spread by half.
        </p>
      </>
    ),
  },
];
