import { M, MathBlock } from "@/components/Math";
import { opts } from "@/components/opts";
import { RowTable } from "@/components/dbDraw";
import type { Problem } from "@/components/Practice";

// Practice set for k-nearest-neighbors/by-hand. Recomputed in scripts/alg_cases/knn.py.
const r = String.raw;
const PINK = "var(--c-classification)";

export const NEIGHBOUR_PROBLEMS: Problem[] = [
  {
    id: "kn-a1", band: 1,
    statement: <>How far apart are (1, 2, 3) and (4, 0, 9)? Give the Manhattan distance, the Euclidean distance, and the largest difference.</>,
    answer: r`11,\ \ 7,\ \ 6`, verify: "11, 7, 6",
    solution: (
      <>
        <p>The differences are 3, 2 and 6.</p>
        <MathBlock>{r`3 + 2 + 6 = 11, \qquad \sqrt{9 + 4 + 36} = \sqrt{49} = 7, \qquad \max(3, 2, 6) = 6.`}</MathBlock>
        <p><strong>Check:</strong> the order must be Manhattan, then Euclid, then the largest difference, from large to small. Walking along the streets is never shorter than flying.</p>
      </>
    ),
  },
  {
    id: "kn-a2", band: 1,
    statement: <>You predict a price from the 3 nearest flats. They&rsquo;re at the distances 1, 2 and 2, and they cost 10, 16 and 22. What&rsquo;s the plain average? And what&rsquo;s the average if each flat counts with the weight 1 / distance?</>,
    answer: r`16,\ \ 14.5`, verify: "16, 14.5",
    solution: (
      <>
        <MathBlock>{r`\frac{10 + 16 + 22}3 = 16, \qquad \frac{1 \cdot 10 + \tfrac12 \cdot 16 + \tfrac12 \cdot 22}{1 + \tfrac12 + \tfrac12} = \frac{29}2 = 14.5.`}</MathBlock>
        <p><strong>Check:</strong> the nearest flat is the cheapest, so weighting must pull the price down. And don&rsquo;t forget to divide by the sum of the weights, not by 3.</p>
      </>
    ),
  },
  {
    id: "kn-a3", band: 1, many: true,
    statement: <>Which are true about the choice of <M>k</M>?</>,
    options: opts(<>With <M>{r`k = 1`}</M>, there are no errors on the training rows, as long as no two rows have the same features.</>, <>If <M>k</M> is the number of all rows, everyone gets the most frequent label.</>, <>A larger <M>k</M> makes the boundary smoother.</>, <>When a new row comes in, the model has to be trained again.</>),
    verify: "A, B, C",
    solution: (
      <>
        <p>A: each training row is its own nearest neighbour, at distance 0. B: then everybody votes, and the query doesn&rsquo;t matter. C: a single odd point can win a vote of one, but not a vote of eleven.</p>
        <p><strong>D</strong>: there&rsquo;s nothing to train. The new row is stored, and it votes from now on.</p>
        <p><strong>Check:</strong> A is the reason why you never choose <M>k</M> by the training error. It always says 1.</p>
      </>
    ),
  },
  {
    id: "kn-a4", band: 1,
    statement: <>You store 50,000 rows with 20 features, and use Euclidean distance without any index. How many squared differences do you calculate for one query? And for 1,000 queries?</>,
    answer: r`1{,}000{,}000,\ \ 1{,}000{,}000{,}000`, verify: "1000000, 1000000000",
    solution: (
      <>
        <MathBlock>{r`50{,}000 \cdot 20 = 1{,}000{,}000, \qquad 1000 \cdot 1{,}000{,}000 = 10^9.`}</MathBlock>
        <p><strong>Check:</strong> <M>k</M> doesn&rsquo;t appear. You need all distances to find out which ones are smallest. A logistic regression with 20 features would need 20 multiplications for a query.</p>
      </>
    ),
  },
  {
    id: "kn-a5", band: 1, many: true,
    statement: <>Which are always true?</>,
    options: opts(<>The largest difference is at most the Euclidean distance, and that&rsquo;s at most the Manhattan distance.</>, <>All three distances have the same nearest neighbour.</>, <>If two points differ in one feature only, all three distances are equal.</>, <>Squared Euclidean distances put the neighbours in the same order as Euclidean ones.</>),
    verify: "A, C, D",
    solution: (
      <>
        <p>A: a sum of squares is at least its largest term, and <M>{r`(a + b)^2 \ge a^2 + b^2`}</M> for numbers that aren&rsquo;t negative. C: there&rsquo;s only one number to add, square or compare. D: the root keeps the order, so you can skip it.</p>
        <p><strong>B</strong>: from the origin, (3, 3) and (0, 5) have the Manhattan distances 6 and 5, and the largest differences 3 and 5. The nearest one changes.</p>
        <p><strong>Check:</strong> D saves work on paper and in programs. Only for weights such as 1 / distance do you need the root.</p>
      </>
    ),
  },
  {
    id: "kn-b1", band: 2,
    statement: <><p style={{ margin: "0 0 8px" }}>The query is (5, 5), and <M>{r`k = 3`}</M>. How many of the three votes are &ldquo;yes&rdquo; with the Manhattan distance, with the Euclidean distance, and with the largest difference?</p><RowTable cols="x y label" rows="9 8 no | 1 1 no | 7 10 yes | 5 0 yes | 6 10 yes | 7 5 no" accent={PINK} /></>,
    answer: r`2,\ \ 1,\ \ 0`, verify: "2, 1, 0",
    solution: (
      <>
        <p>Write down the differences once: (4, 3), (4, 4), (2, 5), (0, 5), (1, 5), (2, 0).</p>
        <ul>
          <li>Manhattan: 7, 8, 7, 5, 6, 2. The three smallest are 2 (no), 5 (yes), 6 (yes): 2 votes.</li>
          <li>Euclid, squared: 25, 32, 29, 25, 26, 4. The three smallest are 4 (no), 25 (no), 25 (yes): 1 vote.</li>
          <li>Largest difference: 4, 4, 5, 5, 5, 2. The three smallest are 2, 4 and 4, all no: 0 votes.</li>
        </ul>
        <p><strong>Check:</strong> Manhattan likes points straight above or beside the query. The largest difference likes the ones on the diagonal, such as (1, 1). So the same data says yes or no, and only the ruler has changed.</p>
      </>
    ),
  },
  {
    id: "kn-b2", band: 2,
    statement: <>The query is (0, 0). Row A is at (7, 1) and row B at (1, 2). What are their squared Euclidean distances? Now you stretch the second feature by a factor <M>{r`c > 1`}</M>. From which <M>c</M> on is A the nearer one?</>,
    answer: r`50,\ \ 5,\ \ 4`, verify: "50, 5, 4",
    solution: (
      <>
        <p><M>{r`49 + 1 = 50`}</M> and <M>{r`1 + 4 = 5`}</M>. After stretching, they&rsquo;re <M>{r`49 + c^2`}</M> and <M>{r`1 + 4c^2`}</M>. They&rsquo;re equal when</p>
        <MathBlock>{r`49 + c^2 = 1 + 4c^2 \qquad\Rightarrow\qquad 3c^2 = 48, \quad c = 4.`}</MathBlock>
        <p><strong>Check:</strong> at <M>{r`c = 4`}</M>, both are 65. Metres to centimetres would be a factor of 100, far beyond that. So the unit of a feature can decide who your neighbours are.</p>
      </>
    ),
  },
  {
    id: "kn-b3", band: 2, many: true,
    statement: <>Which are true?</>,
    options: opts(<>With two classes and an odd <M>k</M>, a plain vote can&rsquo;t end in a tie.</>, <>With three classes and an odd <M>k</M>, a plain vote can&rsquo;t end in a tie.</>, <>If votes are weighted by 1 / distance, a training row with exactly the query&rsquo;s features decides alone.</>, <>If all distances double, a vote weighted by 1 / distance² can have a different winner.</>),
    verify: "A, C",
    solution: (
      <>
        <p>A: an odd number can&rsquo;t be split into two equal halves. C: its weight would be infinite. In practice you take its label (or the vote among all rows at distance 0).</p>
        <p><strong>B</strong>: <M>{r`k = 3`}</M> with one vote for each class.</p>
        <p><strong>D</strong>: all weights are divided by 4, and so are all sums. The winner stays.</p>
        <p><strong>Check:</strong> for ties, take the label of the nearest among the tied classes, or use weights. Whatever you do, say it before you look at the result.</p>
      </>
    ),
  },
  {
    id: "kn-b4", band: 2,
    statement: <>There are only two training points, (0, 0) with label A and (6, 2) with label B. With <M>{r`k = 1`}</M>, the border between the labels is a line. At which <M>x</M> does it cross the height <M>{r`y = 1`}</M>? And the height <M>{r`y = 4`}</M>?</>,
    answer: r`3,\ \ 2`, verify: "3, 2",
    solution: (
      <>
        <p>On the border, both are equally far away. The squares of <M>x</M> and <M>y</M> cancel:</p>
        <MathBlock>{r`x^2 + y^2 = (x - 6)^2 + (y - 2)^2 \qquad\Rightarrow\qquad 12x + 4y = 40, \quad 3x + y = 10.`}</MathBlock>
        <p>So <M>{r`x = 3`}</M> at height 1, and <M>{r`x = 2`}</M> at height 4.</p>
        <p><strong>Check:</strong> (3, 1) is the midpoint of the two points. And from (3, 1) to (2, 4) is the step (−1, 3), perpendicular to (6, 2): <M>{r`-6 + 6 = 0`}</M>.</p>
      </>
    ),
  },
  {
    id: "kn-b5", band: 2,
    statement: <>Each person has an age and lives in a town or in a village. Ages run from 20 to 60 and are divided by their range. A different kind of place counts as a difference of 1, the same kind as 0. The query is 30 and lives in a town. What&rsquo;s the squared Euclidean distance to someone who&rsquo;s 40 in a town? To someone
      who&rsquo;s 30 in a village? How many years are worth as much as the other kind of place?</>,
    answer: r`\tfrac1{16},\ \ 1,\ \ 40`, verify: "1/16, 1, 40",
    solution: (
      <>
        <p>The range is 40, so 10 years are <M>{r`\tfrac{10}{40} = \tfrac14`}</M>, squared <M>{r`\tfrac1{16}`}</M>. The village is 1 away. To reach 1 with the age, you&rsquo;d need the whole range, 40 years.</p>
        <p><strong>Check:</strong> so with this coding, the place matters far more than the age. It&rsquo;s a choice, not a law. If you think that 10 years should count as much as the place, code the difference as <M>{r`\tfrac14`}</M>.</p>
      </>
    ),
  },
  {
    id: "kn-b6", band: 2, many: true,
    statement: <>You use <M>k</M> nearest neighbours for regression, with a plain average. Which are true?</>,
    options: opts(<>No prediction is ever larger than the largest target in the training rows.</>, <>With <M>{r`k = 1`}</M> and different features in every row, the prediction at each training point is its own target.</>, <>To the right of all the data, the prediction continues the trend.</>, <>With one feature, the prediction is a staircase: flat pieces with jumps.</>),
    verify: "A, B, D",
    solution: (
      <>
        <p>A: an average lies between the smallest and the largest of its numbers. B: each point is its own nearest neighbour. D: as long as the same <M>k</M> rows are nearest, the average doesn&rsquo;t change. It jumps when one of them is replaced.</p>
        <p><strong>C</strong>: far to the right, the neighbours are always the last <M>k</M> rows. The prediction stays flat for ever.</p>
        <p><strong>Check:</strong> A and C are the same weakness. This method can only repeat what it has seen. A line can go beyond it, for better or worse.</p>
      </>
    ),
  },
  {
    id: "kn-b7", band: 2,
    statement: <>Rows are spread evenly over a cube with side 1. A small cube with side 0.5 lies somewhere inside it. Which share of the rows does it hold with 3 features? And with 10 features?</>,
    answer: r`\tfrac18,\ \ \tfrac1{1024}`, verify: "1/8, 1/1024",
    solution: (
      <>
        <MathBlock>{r`(\tfrac12)^3 = \tfrac18, \qquad (\tfrac12)^{10} = \tfrac1{1024}.`}</MathBlock>
        <p><strong>Check:</strong> with 1,000 rows, that&rsquo;s 125 rows against one or none. And half of the range in every feature isn&rsquo;t even close by. To catch 10% of the rows with 10 features, the small cube needs the side <M>{r`0.1^{1/10} \approx 0.79`}</M>. So in
          many dimensions, the &ldquo;nearest&rdquo; rows are far away.</p>
      </>
    ),
  },
  {
    id: "kn-b8", band: 2,
    statement: <>With <M>{r`k = 4`}</M>, the neighbours are three orange ones, each at distance 3, and one blue one at distance 1.5. Votes are weighted by 1 / distance². What&rsquo;s the total for orange? And for blue?</>,
    answer: r`\tfrac13,\ \ \tfrac49`, verify: "1/3, 4/9",
    solution: (
      <>
        <MathBlock>{r`3 \cdot \tfrac19 = \tfrac13, \qquad \frac1{1.5^2} = \frac1{2.25} = \frac49.`}</MathBlock>
        <p>Blue wins, although it&rsquo;s alone.</p>
        <p><strong>Check:</strong> at half the distance, a vote counts four times as much, and 4 is more than 3. With 1 / distance it would count only twice as much, and orange would win: 1 against <M>{r`\tfrac23`}</M>.</p>
      </>
    ),
  },
  {
    id: "kn-c1", band: 3,
    statement: <>There&rsquo;s one feature, and four training rows: −4 (label A), 0 (label B), 10 (label A) and 14 (label B). With <M>{r`k = 1`}</M>, look at all queries between −10 and 20. How long are the parts that get the label B, together?</>,
    hints: [<span key="1">Between two neighbouring rows, where does the label change?</span>, <span key="2">Exactly in the middle. Mark the three midpoints on the line.</span>],
    answer: r`15`, verify: "15",
    technique: "on a line, the borders are midpoints",
    solution: (
      <>
        <p>The midpoints are −2, 5 and 12. So B holds everything from −2 to 5, and from 12 to 20: <M>{r`7 + 8 = 15`}</M>.</p>
        <p><strong>Check:</strong> A gets <M>{r`8 + 7 = 15`}</M> as well, and together that&rsquo;s the whole 30. You never had to compute a distance.</p>
      </>
    ),
  },
  {
    id: "kn-c2", band: 3,
    statement: <>The training rows are (1, 1), (2, 4), (3, 9), (4, 16) and (5, 25), feature first, target second. You use regression with <M>{r`k = 3`}</M> and a plain average. What does it predict at <M>{r`x = 100`}</M>? And at <M>{r`x = 3`}</M>?</>,
    hints: [<span key="1">Which three rows are nearest to 100? Do you need to know how far away they are?</span>, <span key="2">The targets are squares, but the method doesn&rsquo;t know that.</span>],
    answer: r`\tfrac{50}3,\ \ \tfrac{29}3`, verify: "50/3, 29/3",
    technique: "far away, only the last k rows matter",
    solution: (
      <>
        <MathBlock>{r`\frac{9 + 16 + 25}3 = \frac{50}3, \qquad \frac{4 + 9 + 16}3 = \frac{29}3.`}</MathBlock>
        <p>The true square of 100 is 10,000. The prediction is the same as at <M>{r`x = 6`}</M>.</p>
        <p><strong>Check:</strong> even at 3 it&rsquo;s a bit too high, <M>{r`9\tfrac23`}</M> instead of 9. Averaging over both sides of a valley always lifts the bottom. That&rsquo;s the bias of a larger <M>k</M>.</p>
      </>
    ),
  },
  {
    id: "kn-c3", band: 3, many: true,
    statement: <>There&rsquo;s one feature. The training rows with label A are at 1, 2 and 3, and those with label B at 7, 8 and 9. With <M>{r`k = 1`}</M>, which rows can you delete without changing the prediction for any query?</>,
    hints: [<span key="1">Where&rsquo;s the only border? Which rows does it depend on?</span>, <span key="2">It&rsquo;s the midpoint of 3 and 7.</span>],
    options: opts(<>the rows at 1 and 2</>, <>the row at 3</>, <>the rows at 8 and 9</>, <>the row at 7</>),
    verify: "A, C",
    technique: "only the rows at the border hold it up",
    solution: (
      <>
        <p>The border is at 5, halfway between 3 and 7. To the left everything is A, to the right everything is B, whether 1, 2, 8 and 9 are there or not. You can even delete all four at once.</p>
        <p><strong>B</strong>: without 3, the border moves to <M>{r`(2 + 7)/2 = 4.5`}</M>.</p>
        <p><strong>D</strong>: without 7, it moves to 5.5.</p>
        <p><strong>Check:</strong> this only holds for <M>{r`k = 1`}</M>. With <M>{r`k = 3`}</M> and only two rows of each label left, the votes would be different.</p>
      </>
    ),
  },
  {
    id: "kn-c4", band: 3,
    statement: <>You test each of 10 rows with the 9 others, and let all 9 vote (<M>{r`k = 9`}</M>). How many of the 10 are classified wrongly if there are 5 of each class? And if there are 6 of class A and 4 of class B?</>,
    hints: [<span key="1">Distances don&rsquo;t matter, because all the others vote anyway. So just count heads.</span>, <span key="2">When a row is left out, its own class has one vote less.</span>],
    answer: r`10,\ \ 4`, verify: "10, 4",
    technique: "the row you test is missing from its own class",
    solution: (
      <>
        <p>With 5 and 5: leave out an A, and 4 A stand against 5 B. So it&rsquo;s called B, and the same happens the other way round. All 10 are wrong.</p>
        <p>With 6 and 4: leave out an A, and 5 A beat 4 B: right. Leave out a B, and 6 A beat 3 B: wrong. That&rsquo;s 4 errors.</p>
        <p><strong>Check:</strong> a coin would have got half of the first set right. So a result far <em>worse</em> than chance isn&rsquo;t a sign of a bad idea. It&rsquo;s a sign that the test itself has a trap in it.</p>
      </>
    ),
  },
];
