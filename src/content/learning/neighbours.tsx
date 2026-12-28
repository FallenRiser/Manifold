import { Solve } from "@/components/Solve";
import { M } from "@/components/Math";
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
      <Solve
        idea={<>Three ways to measure distance. First take the difference in each feature. <strong>Manhattan</strong> adds them up. <strong>Euclid</strong> squares, adds and takes the root. The third takes only the <strong>largest</strong>.</>}
        steps={[
          { do: <>First the difference in each coordinate, without its sign.</>, math: r`3, \quad 2, \quad 6` },
          { do: <>Manhattan simply adds the differences.</>, math: r`3 + 2 + 6 = 11` },
          { do: <>Euclid squares them, adds, and takes the root.</>, math: r`\sqrt{9 + 4 + 36} = \sqrt{49} = 7` },
          { do: <>The third distance only looks at the largest of them.</>, math: r`6` },
        ]}
        check={<>The order must always be Manhattan, Euclid, largest, from large to small. Walking along the streets is never shorter than flying.</>}
      />
    ),
  },
  {
    id: "kn-a2", band: 1,
    statement: <>You predict a price from the 3 nearest flats. They&rsquo;re at the distances 1, 2 and 2, and they cost 10, 16 and 22. What&rsquo;s the plain average? And what&rsquo;s the average if each flat counts with the weight 1 / distance?</>,
    answer: r`16,\ \ 14.5`, verify: "16, 14.5",
    solution: (
      <Solve
        idea={<>With nearest neighbours for a number, you take the <strong>average</strong> of the neighbours. With weights, a near one counts more. Then divide by the sum of the <strong>weights</strong>, not by the number of neighbours.</>}
        steps={[
          { do: <>The plain average: every flat counts the same.</>, math: r`\frac{10 + 16 + 22}{3} = 16` },
          { do: <>The weights are 1, <M>{r`\frac12`}</M> and <M>{r`\frac12`}</M>.</>, math: r`\frac{1 \cdot 10 + \frac12 \cdot 16 + \frac12 \cdot 22}{1 + \frac12 + \frac12} = \frac{10 + 8 + 11}{2} = 14.5` },
        ]}
        check={<>The nearest flat is the cheapest. So weighting must pull the price down, and it does. If you divide by 3 by mistake, you get 9.7, less than the cheapest flat: impossible.</>}
      />
    ),
  },
  {
    id: "kn-a3", band: 1, many: true,
    statement: <>Which are true about the choice of <M>k</M>?</>,
    options: opts(<>With <M>{r`k = 1`}</M>, there are no errors on the training rows, as long as no two rows have the same features.</>, <>If <M>k</M> is the number of all rows, everyone gets the most frequent label.</>, <>A larger <M>k</M> makes the boundary smoother.</>, <>When a new row comes in, the model has to be trained again.</>),
    verify: "A, B, C",
    solution: (
      <Solve
        idea={<>k is the number of neighbours that vote. Small k: the prediction follows every single point. Large k: it’s smoother, and in the end everybody gets the same answer. There’s nothing to <strong>train</strong>.</>}
        choices={[
          <>Each training row is its own nearest neighbour, at the distance 0.</>,
          <>Then every row has a vote, wherever the query lies. So the query doesn’t matter any more, and the most frequent label always wins.</>,
          <>One odd point can win a vote of one, but not a vote of eleven.</>,
          <>There’s nothing to train. The new row is simply stored with the others, and from then on it can vote.</>,
        ]}
        right="A, B, C"
        check={<>A is the reason why you never choose k by the training error. It always says 1. Use cross-validation.</>}
      />
    ),
  },
  {
    id: "kn-a4", band: 1,
    statement: <>You store 50,000 rows with 20 features, and use Euclidean distance without any index. How many squared differences do you calculate for one query? And for 1,000 queries?</>,
    answer: r`1{,}000{,}000,\ \ 1{,}000{,}000{,}000`, verify: "1000000, 1000000000",
    solution: (
      <Solve
        idea={<>Without an index you compare the query with <strong>every</strong> stored row, and in every feature. So multiply. The whole work happens at the question, none at the training.</>}
        steps={[
          { do: <>For one query, each row and each feature gives one squared difference.</>, math: r`50000 \cdot 20 = 1000000` },
          { do: <>Without an index, every further query costs the same again.</>, math: r`1000 \cdot 10^6 = 10^9` },
        ]}
        check={<>k doesn’t appear: you need all distances to find out which are the smallest. A logistic regression with 20 features would need 20 multiplications for a query.</>}
      />
    ),
  },
  {
    id: "kn-a5", band: 1, many: true,
    statement: <>Which are always true?</>,
    options: opts(<>The largest difference is at most the Euclidean distance, and that&rsquo;s at most the Manhattan distance.</>, <>All three distances have the same nearest neighbour.</>, <>If two points differ in one feature only, all three distances are equal.</>, <>Squared Euclidean distances put the neighbours in the same order as Euclidean ones.</>),
    verify: "A, C, D",
    solution: (
      <Solve
        idea={<>The three distances differ in how they put the single differences together. If there’s only one difference, there’s nothing to put together. And a root keeps the order of numbers.</>}
        choices={[
          <>A sum of squares is at least its largest term, and squaring a sum gives at least the sum of the squares.</>,
          <>From the origin, (3, 3) and (0, 5) have the Manhattan distances 6 and 5, but the largest differences 3 and 5. The nearest one changes.</>,
          <>If all other differences are 0, there’s nothing to put together. The sum, the root of the square and the maximum all give just this one difference.</>,
          <>If one number is larger than another, its root is larger too. So the order of the neighbours is the same, and you can save yourself the root.</>,
        ]}
        right="A, C, D"
        check={<>D saves work, on paper and in programs. Only for weights such as “1 divided by distance” do you need the root.</>}
      />
    ),
  },
  {
    id: "kn-b1", band: 2,
    statement: <><p style={{ margin: "0 0 8px" }}>The query is (5, 5), and <M>{r`k = 3`}</M>. How many of the three votes are &ldquo;yes&rdquo; with the Manhattan distance, with the Euclidean distance, and with the largest difference?</p><RowTable cols="x y label" rows="9 8 no | 1 1 no | 7 10 yes | 5 0 yes | 6 10 yes | 7 5 no" accent={PINK} /></>,
    answer: r`2,\ \ 1,\ \ 0`, verify: "2, 1, 0",
    solution: (
      <Solve
        idea={<>Write down the two differences from the query once for each row. Then form each distance from them, and look for the three smallest. The same data can give another answer with another ruler.</>}
        steps={[
          { do: <>For every row, work out the two differences and from them all three distances.</>, why: <><RowTable cols="row label differences manhattan squared largest" rows="(9,_8) no 4,_3 7 25 4 | (1,_1) no 4,_4 8 32 4 | (7,_10) yes 2,_5 7 29 5 | (5,_0) yes 0,_5 5 25 5 | (6,_10) yes 1,_5 6 26 5 | (7,_5) no 2,_0 2 4 2" /></> },
          { do: <>Manhattan: the smallest are 2 (no), 5 (yes), 6 (yes).</>, math: r`2 \text{ votes}` },
          { do: <>Euclid: 4 (no), 25 (no), 25 (yes).</>, math: r`1 \text{ vote}` },
          { do: <>Largest: 2, 4 and 4, all no.</>, math: r`0 \text{ votes}` },
        ]}
        check={<>Manhattan likes points straight above or beside the query. The largest difference likes the ones on the diagonal, such as (1, 1). So the choice of the distance is a part of the model.</>}
      />
    ),
  },
  {
    id: "kn-b2", band: 2,
    statement: <>The query is (0, 0). Row A is at (7, 1) and row B at (1, 2). What are their squared Euclidean distances? Now you stretch the second feature by a factor <M>{r`c > 1`}</M>. From which <M>c</M> on is A the nearer one?</>,
    answer: r`50,\ \ 5,\ \ 4`, verify: "50, 5, 4",
    solution: (
      <Solve
        idea={<>Squared Euclidean distance: add the squares. If the second feature is stretched by c, its square grows by <M>{r`c^2`}</M>. Set the two new distances equal and solve.</>}
        steps={[
          { do: <>Before stretching, square the coordinates of each row and add.</>, math: r`49 + 1 = 50, \qquad 1 + 4 = 5` },
          { do: <>Stretching multiplies the second coordinate by <M>{r`c`}</M>, so its square by <M>{r`c^2`}</M>. Set the two equal.</>, math: r`49 + c^2 = 1 + 4c^2 \quad\Rightarrow\quad 3c^2 = 48 \quad\Rightarrow\quad c = 4` },
        ]}
        check={<>At c = 4 both are 65. Metres to centimetres would be a factor of 100, far beyond that. So the <strong>unit</strong> of a feature can decide who your neighbours are. That’s why you scale.</>}
      />
    ),
  },
  {
    id: "kn-b3", band: 2, many: true,
    statement: <>Which are true?</>,
    options: opts(<>With two classes and an odd <M>k</M>, a plain vote can&rsquo;t end in a tie.</>, <>With three classes and an odd <M>k</M>, a plain vote can&rsquo;t end in a tie.</>, <>If votes are weighted by 1 / distance, a training row with exactly the query&rsquo;s features decides alone.</>, <>If all distances double, a vote weighted by 1 / distance² can have a different winner.</>),
    verify: "A, C",
    solution: (
      <Solve
        idea={<>For ties, count: can the votes be split equally? For weights, ask what happens at the distance 0, and what happens if all weights change by the same factor.</>}
        choices={[
          <>For a tie, both classes would need the same number of votes, and then the total would be even. With an odd k that can’t happen.</>,
          <>Take k = 3. Each of the three classes can get one vote, and that’s a tie. So an odd k isn’t enough for three classes.</>,
          <>Its weight would be infinite. In practice you take its label.</>,
          <>All weights are divided by 4, and so are all sums. The winner stays.</>,
        ]}
        right="A, C"
        check={<>For ties, take the label of the nearest among the tied classes, or use weights. Whatever you do, decide it before you look at the result.</>}
      />
    ),
  },
  {
    id: "kn-b4", band: 2,
    statement: <>There are only two training points, (0, 0) with label A and (6, 2) with label B. With <M>{r`k = 1`}</M>, the border between the labels is a line. At which <M>x</M> does it cross the height <M>{r`y = 1`}</M>? And the height <M>{r`y = 4`}</M>?</>,
    answer: r`3,\ \ 2`, verify: "3, 2",
    solution: (
      <Solve
        idea={<>With k = 1 the border is where both points are <strong>equally far</strong> away. Set the squared distances equal. The squares of x and y cancel, and a line is left.</>}
        steps={[
          { do: <>On the border both points are equally far away. Set the two squared distances equal.</>, math: r`x^2 + y^2 = (x - 6)^2 + (y - 2)^2` },
          { do: <>Multiply out. <M>{r`x^2`}</M> and <M>{r`y^2`}</M> stand on both sides and cancel.</>, math: r`12x + 4y = 40 \quad\Rightarrow\quad 3x + y = 10` },
          { do: <>Put in <M>{r`y = 1`}</M>, and then <M>{r`y = 4`}</M>.</>, math: r`x = 3, \qquad x = 2` },
        ]}
        check={<>(3, 1) is the midpoint of the two points. And the step from (3, 1) to (2, 4) is (−1, 3), at a right angle to (6, 2): <M>{r`-6 + 6 = 0`}</M>.</>}
      />
    ),
  },
  {
    id: "kn-b5", band: 2,
    statement: <>Each person has an age and lives in a town or in a village. Ages run from 20 to 60 and are divided by their range. A different kind of place counts as a difference of 1, the same kind as 0. The query is 30 and lives in a town. What&rsquo;s the squared Euclidean distance to someone who&rsquo;s 40 in a town? To someone
      who&rsquo;s 30 in a village? How many years are worth as much as the other kind of place?</>,
    answer: r`\tfrac1{16},\ \ 1,\ \ 40`, verify: "1/16, 1, 40",
    solution: (
      <Solve
        idea={<>To mix numbers and categories in one distance, you must decide what a difference is worth. Here ages are divided by their range, so they lie between 0 and 1. Another kind of place counts 1.</>}
        steps={[
          { do: <>10 years are a quarter of the range of 40 years. Square it.</>, math: r`\left(\frac{10}{40}\right)^2 = \frac{1}{16}` },
          { do: <>The other kind of place counts as a difference of 1. Square that too.</>, math: r`1^2 = 1` },
          { do: <>An age difference that’s worth 1.</>, math: r`\frac{d}{40} = 1 \quad\Rightarrow\quad d = 40` },
        ]}
        check={<>So with this coding the place matters far more than the age: only the largest possible age difference weighs as much. It’s a choice, not a law. If you want 10 years to count as much as the place, code the place as <M>{r`\frac14`}</M>.</>}
      />
    ),
  },
  {
    id: "kn-b6", band: 2, many: true,
    statement: <>You use <M>k</M> nearest neighbours for regression, with a plain average. Which are true?</>,
    options: opts(<>No prediction is ever larger than the largest target in the training rows.</>, <>With <M>{r`k = 1`}</M> and different features in every row, the prediction at each training point is its own target.</>, <>To the right of all the data, the prediction continues the trend.</>, <>With one feature, the prediction is a staircase: flat pieces with jumps.</>),
    verify: "A, B, D",
    solution: (
      <Solve
        idea={<>The prediction is an <strong>average of k targets</strong> from the training rows. So it can never leave their range, and it only changes when one of the k neighbours is replaced.</>}
        choices={[
          <>An average lies between the smallest and the largest of its numbers.</>,
          <>The nearest row to a training point is that point itself, at the distance 0. With k = 1 only this row counts, so the prediction is its own target.</>,
          <>Far to the right the neighbours are always the last k rows. The prediction stays flat for ever.</>,
          <>As long as the same k rows are nearest, nothing changes. Then it jumps.</>,
        ]}
        right="A, B, D"
        check={<>A and C are the same weakness: this method can only repeat what it has seen. A line can go beyond it, for better or worse.</>}
      />
    ),
  },
  {
    id: "kn-b7", band: 2,
    statement: <>Rows are spread evenly over a cube with side 1. A small cube with side 0.5 lies somewhere inside it. Which share of the rows does it hold with 3 features? And with 10 features?</>,
    answer: r`\tfrac18,\ \ \tfrac1{1024}`, verify: "1/8, 1/1024",
    solution: (
      <Solve
        idea={<>The rows are spread evenly, so the share equals the <strong>volume</strong>. A cube with the side <M>{r`\frac12`}</M> has the volume <M>{r`(\frac12)^d`}</M>. It shrinks by half with every new feature.</>}
        steps={[
          { do: <>With 3 features the share is the volume, length times width times height.</>, math: r`\left(\frac12\right)^3 = \frac18` },
          { do: <>With 10 features, the half is multiplied ten times.</>, math: r`\left(\frac12\right)^{10} = \frac{1}{1024}` },
        ]}
        check={<>With 1,000 rows that’s 125 against one or none. And half of the range in every feature isn’t even close by. So in many dimensions the “nearest” rows are far away.</>}
      />
    ),
  },
  {
    id: "kn-b8", band: 2,
    statement: <>With <M>{r`k = 4`}</M>, the neighbours are three orange ones, each at distance 3, and one blue one at distance 1.5. Votes are weighted by 1 / distance². What&rsquo;s the total for orange? And for blue?</>,
    answer: r`\tfrac13,\ \ \tfrac49`, verify: "1/3, 4/9",
    solution: (
      <Solve
        idea={<>Each vote counts 1 divided by the squared distance. Add the votes of each colour. One near neighbour can beat several far ones.</>}
        steps={[
          { do: <>Orange: three votes, each with the weight <M>{r`\frac{1}{3^2}`}</M>.</>, math: r`3 \cdot \frac{1}{3^2} = \frac39 = \frac13` },
          { do: <>Blue: a single vote, but from much nearer.</>, math: r`\frac{1}{1.5^2} = \frac{1}{2.25} = \frac49` },
        ]}
        check={<>Blue wins, although it’s alone: at half the distance a vote counts four times as much, and 4 is more than 3. With 1 divided by distance it would count only twice, and orange would win.</>}
      />
    ),
  },
  {
    id: "kn-c1", band: 3,
    statement: <>There&rsquo;s one feature, and four training rows: −4 (label A), 0 (label B), 10 (label A) and 14 (label B). With <M>{r`k = 1`}</M>, look at all queries between −10 and 20. How long are the parts that get the label B, together?</>,
    hints: [<span key="1">Between two neighbouring rows, where does the label change?</span>, <span key="2">Exactly in the middle. Mark the three midpoints on the line.</span>],
    answer: r`15`, verify: "15",
    technique: "on a line, the borders are midpoints",
    solution: (
      <Solve
        idea={<>With one feature and k = 1, the borders are the <strong>midpoints</strong> between neighbours with different labels. So mark them on the line, and measure the parts that belong to B.</>}
        steps={[
          { do: <>With one neighbour, the answer changes halfway between two rows of different labels.</>, math: r`\frac{-4 + 0}{2} = -2, \qquad \frac{0 + 10}{2} = 5, \qquad \frac{10 + 14}{2} = 12` },
          { do: <>B holds −2 to 5, and 12 to 20.</>, math: r`7 + 8 = 15` },
        ]}
        check={<>A gets −10 to −2 and 5 to 12: <M>{r`8 + 7 = 15`}</M>. Together 30, the whole stretch. You never had to compute a distance.</>}
      />
    ),
  },
  {
    id: "kn-c2", band: 3,
    statement: <>The training rows are (1, 1), (2, 4), (3, 9), (4, 16) and (5, 25), feature first, target second. You use regression with <M>{r`k = 3`}</M> and a plain average. What does it predict at <M>{r`x = 100`}</M>? And at <M>{r`x = 3`}</M>?</>,
    hints: [<span key="1">Which three rows are nearest to 100? Do you need to know how far away they are?</span>, <span key="2">The targets are squares, but the method doesn&rsquo;t know that.</span>],
    answer: r`\tfrac{50}3,\ \ \tfrac{29}3`, verify: "50/3, 29/3",
    technique: "far away, only the last k rows matter",
    solution: (
      <Solve
        idea={<>Find the three nearest rows and average their targets. Far outside, those are always the last three, whatever x is. In the middle of a curve, averaging over both sides has an effect too.</>}
        steps={[
          { do: <>At 100 the nearest are 3, 4 and 5.</>, math: r`\frac{9 + 16 + 25}{3} = \frac{50}{3}` },
          { do: <>At 3, the nearest rows are 2, 3 and 4. Take the average of their targets.</>, math: r`\frac{4 + 9 + 16}{3} = \frac{29}{3}` },
        ]}
        check={<>The true square of 100 is 10,000, and the prediction is the same as at x = 6. And at 3 it’s a bit too high, <M>{r`9\frac23`}</M> in place of 9: averaging over both sides of a valley always lifts the bottom. That’s the bias of a larger k.</>}
      />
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
      <Solve
        idea={<>The border lies halfway between 3 and 7, at 5. Only these two rows <strong>hold</strong> it. All others lie behind them. So ask whether the border moves.</>}
        choices={[
          <>Every query left of 5 still has an A nearest to it, the one at 3. So the border stays at 5, and nothing changes.</>,
          <>Now the last A stands at 2, so the border moves to <M>{r`\frac{2 + 7}{2} = 4.5`}</M>. A query at 4.8 gets another answer than before.</>,
          <>Every query right of 5 still has a B nearest to it, the one at 7. So the border stays at 5, and nothing changes.</>,
          <>Now the first B stands at 8, so the border moves to <M>{r`\frac{3 + 8}{2} = 5.5`}</M>. A query at 5.2 gets another answer than before.</>,
        ]}
        right="A, C"
        check={<>You can even delete 1, 2, 8 and 9 all at once. That holds only for k = 1: with k = 3 the votes would be different. It’s a little like support vectors.</>}
      />
    ),
  },
  {
    id: "kn-c4", band: 3,
    statement: <>You test each of 10 rows with the 9 others, and let all 9 vote (<M>{r`k = 9`}</M>). How many of the 10 are classified wrongly if there are 5 of each class? And if there are 6 of class A and 4 of class B?</>,
    hints: [<span key="1">Distances don&rsquo;t matter, because all the others vote anyway. So just count heads.</span>, <span key="2">When a row is left out, its own class has one vote less.</span>],
    answer: r`10,\ \ 4`, verify: "10, 4",
    technique: "the row you test is missing from its own class",
    solution: (
      <Solve
        idea={<>If all 9 others vote, the majority <strong>without</strong> the tested row decides. With equal classes, leaving out a row puts its own class in the minority. So the vote is always wrong.</>}
        steps={[
          { do: <>5 and 5: leave out an A, and 4 A stand against 5 B. The same the other way round.</>, math: r`10 \text{ wrong}` },
          { do: <>6 and 4: leave out an A, and 5 A beat 4 B: right. Leave out a B, and 6 A beat 3 B: wrong.</>, math: r`4 \text{ wrong}` },
        ]}
        check={<>A coin would have got half of the first set right. So a result far <strong>worse</strong> than chance isn’t a sign of a bad idea. It’s a sign that the test itself has a trap in it.</>}
      />
    ),
  },
];
