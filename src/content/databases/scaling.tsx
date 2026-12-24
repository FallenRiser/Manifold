import { M, MathBlock } from "@/components/Math";
import { opts } from "@/components/opts";
import type { Problem } from "@/components/Practice";

// Practice set for databases/types-and-scaling. Recomputed in scripts/alg_cases/scale.py.
const r = String.raw;

export const SCALING_PROBLEMS: Problem[] = [
  {
    id: "ty-a1", band: 1, many: true,
    statement: <>For which columns does it make sense to say that one value is twice another?</>,
    options: opts(<>weight in kilograms</>, <>temperature in °C</>, <>number of children</>, <>place in a race (1st, 2nd, 3rd, …)</>),
    verify: "A, C",
    solution: (
      <>
        <p>A and C have a real zero: no weight, no children. So both are on a ratio scale, and 4 children are twice as many as 2.</p>
        <p><strong>B</strong> is an interval scale. 0 °C isn&rsquo;t &ldquo;no temperature&rdquo;. In Fahrenheit, 10 and 20 °C become 50 and 68, and the factor 2 is gone.</p>
        <p><strong>D</strong> is only an order. The runner in 4th place may have needed one second more than the 2nd, or an hour.</p>
        <p><strong>Check:</strong> change the unit. Kilograms to grams keeps the factor 2. Celsius to Fahrenheit doesn&rsquo;t.</p>
      </>
    ),
  },
  {
    id: "ty-a2", band: 1,
    statement: <>A column runs from 20 to 70. What does 35 become after min-max scaling to the range from 0 to 1? And to the range from −1 to 1?</>,
    answer: r`0.3,\ \ -0.4`, verify: "0.3, -0.4",
    solution: (
      <>
        <MathBlock>{r`\frac{35 - 20}{70 - 20} = \frac{15}{50} = 0.3, \qquad -1 + 0.3 \cdot 2 = -0.4.`}</MathBlock>
        <p>The first number says how far along the column you are. The second puts the same share of the way into the new range, which is 2 long.</p>
        <p><strong>Check:</strong> 35 lies below the middle of the column, 45. So its value must be below the middle of each new range, below 0.5 and below 0.</p>
      </>
    ),
  },
  {
    id: "ty-a3", band: 1,
    statement: <>A column holds the values −320, 75 and 1,000. You scale by powers of ten: divide by <M>{r`10^j`}</M>, with the smallest <M>j</M> that brings every value strictly between −1 and 1. What&rsquo;s <M>j</M>? And what do −320 and 1,000 become?</>,
    answer: r`4,\ \ -0.032,\ \ 0.1`, verify: "4, -0.032, 0.1",
    solution: (
      <>
        <p>With <M>{r`j = 3`}</M>, 1,000 becomes exactly 1, and that isn&rsquo;t below 1. So <M>{r`j = 4`}</M>, and you divide everything by 10,000.</p>
        <p><strong>Check:</strong> had the largest value been 999, <M>{r`j = 3`}</M> would have been enough. For whole numbers, <M>j</M> is the number of digits of the one that&rsquo;s largest in size.</p>
      </>
    ),
  },
  {
    id: "ty-a4", band: 1, many: true,
    statement: <>A shop stores the size of each shirt as S, M, L or XL. Which of these make sense for that column?</>,
    options: opts(<>the most frequent size</>, <>the median size</>, <>the difference between two sizes</>, <>sorting by size</>),
    verify: "A, B, D",
    solution: (
      <>
        <p>The sizes have an order, but no fixed steps. Counting works for every column, and sorting and the median need only the order.</p>
        <p><strong>C</strong>: nobody says that the step from S to M is as large as the one from L to XL. If you code them as 1 to 4, you can subtract the codes, but the result says nothing about shirts.</p>
        <p><strong>Check:</strong> code them as 1, 2, 5, 40 instead. The most frequent one, the median and the order stay. Differences don&rsquo;t.</p>
      </>
    ),
  },
  {
    id: "ty-a5", band: 1,
    statement: <>What&rsquo;s the largest number that fits into a column of type <code>DECIMAL(6,2)</code>? And how many different values from 0 upwards can it hold, 0 included?</>,
    answer: r`9999.99,\ \ 1{,}000{,}000`, verify: "9999.99, 1000000",
    solution: (
      <>
        <p>Six digits in all, two of them after the point. So the largest is 9999.99.</p>
        <p>Read without the point, the values are the whole numbers from 000000 to 999999. That&rsquo;s a million.</p>
        <p><strong>Check:</strong> 12345.6 has only six digits too, but five before the point, so it doesn&rsquo;t fit.</p>
      </>
    ),
  },
  {
    id: "ty-b1", band: 2,
    statement: <>A column has the mean 50, and its value 62 has the z-score 1.5. What&rsquo;s the standard deviation? Which value has the z-score −2?</>,
    answer: r`8,\ \ 34`, verify: "8, 34",
    solution: (
      <>
        <MathBlock>{r`\frac{62 - 50}{s} = 1.5 \;\Rightarrow\; s = 8, \qquad 50 - 2 \cdot 8 = 34.`}</MathBlock>
        <p><strong>Check:</strong> read it as steps of 8 from the mean: 62 is one and a half steps up, and 34 two steps down.</p>
      </>
    ),
  },
  {
    id: "ty-b2", band: 2,
    statement: <>A column was scaled to the range from 0 to 1 with min-max. The value 30 became 0.2, and 48 became 0.5. What were the smallest and the largest value of the column?</>,
    answer: r`18,\ \ 78`, verify: "18, 78",
    solution: (
      <>
        <p>18 units in the old column are 0.3 in the new one. So 0.1 is 6 units, and the whole range is 60.</p>
        <p>From 0.2 down to 0 is 12 units: the smallest value is <M>{r`30 - 12 = 18`}</M>. The largest is <M>{r`18 + 60 = 78`}</M>.</p>
        <p><strong>Check:</strong> <M>{r`(48 - 18)/60 = 0.5`}</M>.</p>
      </>
    ),
  },
  {
    id: "ty-b3", band: 2, many: true,
    statement: <>What does min-max scaling to the range from 0 to 1 always keep, for a column with at least two different values?</>,
    options: opts(<>the order of the values</>, <>the ratio of two values</>, <>the ratio of two differences</>, <>the correlation with another column</>),
    verify: "A, C, D",
    solution: (
      <>
        <p>The scaling is <M>{r`x \to ax + b`}</M> with <M>{r`a > 0`}</M>. A: larger stays larger. C: in a difference <M>b</M> cancels, and in a ratio of differences <M>a</M> does too. D: correlation uses only distances from
          the mean, in units of the standard deviation, so neither <M>a</M> nor <M>b</M> can be seen.</p>
        <p><strong>B</strong>: in the column 10, 20, 30, the value 30 is three times 10. Scaled, they&rsquo;re 1 and 0.</p>
        <p><strong>Check:</strong> that&rsquo;s exactly what an interval scale keeps. After min-max, a ratio column has lost its zero.</p>
      </>
    ),
  },
  {
    id: "ty-b4", band: 2,
    statement: <>The column 10, 20, 30, 40, 50 is scaled to the range from 0 to 1 with min-max. What does 20 become? Then a sixth row with the value 210 arrives, and you scale the whole column again. What does 20 become now?</>,
    answer: r`0.25,\ \ 0.05`, verify: "0.25, 0.05",
    solution: (
      <>
        <MathBlock>{r`\frac{20 - 10}{50 - 10} = 0.25, \qquad \frac{20 - 10}{210 - 10} = 0.05.`}</MathBlock>
        <p><strong>Check:</strong> all five old values now lie between 0 and 0.2. One row has moved every other row, and none of them had changed.</p>
      </>
    ),
  },
  {
    id: "ty-b5", band: 2, many: true,
    statement: <>Which of these are right about types in SQL?</>,
    options: opts(<>Phone numbers belong in a text column, not in an <code>INTEGER</code> column.</>, <><code>FLOAT</code> is the best type for prices, because it can hold the most digits.</>, <><code>DECIMAL(4,1)</code> can hold 1234.5.</>, <>A name with 6 letters usually takes less room in a <code>VARCHAR(20)</code> column than in a <code>CHAR(20)</code> column.</>),
    verify: "A, D",
    solution: (
      <>
        <p>A: an integer loses leading zeros, and nobody adds phone numbers. D: <code>CHAR(20)</code> fills up with spaces to 20 letters, and <code>VARCHAR(20)</code> keeps the 6 and their number.</p>
        <p><strong>B</strong>: <code>FLOAT</code> is only close. 0.1 can&rsquo;t be written exactly with binary digits, so sums of many prices drift. Money belongs in <code>DECIMAL</code>.</p>
        <p><strong>C</strong>: 1234.5 has five digits, and four are allowed in all. The largest value is 999.9.</p>
        <p><strong>Check:</strong> the two numbers in <code>DECIMAL(p,s)</code> are digits in all, and digits after the point. Not before and after.</p>
      </>
    ),
  },
  {
    id: "ty-b6", band: 2,
    statement: <>You scale a column with min-max to the range from 0 to 1. The training rows run from 10 to 60. Later the new values 75 and 0 come in, and they&rsquo;re scaled by the same rule. What do they become?</>,
    answer: r`1.3,\ \ -0.2`, verify: "1.3, -0.2",
    solution: (
      <>
        <MathBlock>{r`\frac{75 - 10}{50} = 1.3, \qquad \frac{0 - 10}{50} = -0.2.`}</MathBlock>
        <p>So the promise &ldquo;between 0 and 1&rdquo; only holds for the rows you took the smallest and largest value from.</p>
        <p><strong>Check:</strong> if you refit with the new rows, 0 and 75 become 0 and 1, but then every old row changes too, and a model trained on the old ones reads the wrong numbers.</p>
      </>
    ),
  },
  {
    id: "ty-b7", band: 2, many: true,
    statement: <>A column holds the year in which each building was finished. Which statements make sense?</>,
    options: opts(<>A building from 2000 is twice as new as one from 1000.</>, <>From 1990 to 2010 is twice as long as from 1990 to 2000.</>, <>The mean year of the buildings.</>, <>Counting the years from 1900 on instead changes no difference between two buildings.</>),
    verify: "B, C, D",
    solution: (
      <>
        <p>Years are an interval scale: the steps are equal, and the zero is a convention. B compares two differences, and D only moves the zero. C: a mean needs equal steps and nothing more. If you move the zero, the mean
          moves along.</p>
        <p><strong>A</strong> divides two years. Count from 1900, and the same two buildings have the numbers 100 and −900.</p>
        <p><strong>Check:</strong> the <em>age</em> of a building is a different column. It has a real zero, and &ldquo;twice as old&rdquo; is fine.</p>
      </>
    ),
  },
  {
    id: "ty-b8", band: 2,
    statement: <>A column holds 4, 6, 8, 10, 12, 14, 90. Take away the median, and divide by the distance between the quartiles. (Each quartile is the median of the three values on its side.) What do 90 and 14 become? The 90 was a slip and gets corrected to 16. What
      does 14 become then?</>,
    answer: r`10,\ \ 0.5,\ \ 0.5`, verify: "10, 0.5, 0.5",
    solution: (
      <>
        <p>The median is 10, and the quartiles are 6 and 14, 8 apart:</p>
        <MathBlock>{r`\frac{90 - 10}8 = 10, \qquad \frac{14 - 10}8 = 0.5.`}</MathBlock>
        <p>With 16 instead of 90, the median and both quartiles are the same. So 14 stays at 0.5.</p>
        <p><strong>Check:</strong> with min-max, 14 would have moved from <M>{r`\tfrac{10}{86} \approx 0.12`}</M> to <M>{r`\tfrac{10}{12} \approx 0.83`}</M>.</p>
      </>
    ),
  },
  {
    id: "ty-c1", band: 3,
    statement: <>A column has the smallest value 20, the largest 70, the mean 40 and the standard deviation 10. It&rsquo;s scaled to the range from 0 to 1 with min-max. What are the mean and the standard deviation of the result? Then someone takes z-scores of the
      scaled column. What&rsquo;s the final value of a row that started as 55?</>,
    hints: [<span key="1">What happens to a mean when every value becomes <M>{r`ax + b`}</M>? And to a standard deviation?</span>, <span key="2">A z-score counts standard deviations from the mean. Does min-max change that count?</span>],
    answer: r`0.4,\ \ 0.2,\ \ 1.5`, verify: "0.4, 0.2, 1.5",
    technique: "z-scores don't notice an earlier min-max",
    solution: (
      <>
        <p>The mean moves like any value: <M>{r`(40 - 20)/50 = 0.4`}</M>. A standard deviation is a distance, so nothing is taken away: <M>{r`10/50 = 0.2`}</M>.</p>
        <p>55 is 1.5 standard deviations above the mean. That stays true in every unit, so the final value is 1.5.</p>
        <p><strong>Check:</strong> the long way gives <M>{r`(55 - 20)/50 = 0.7`}</M> and <M>{r`(0.7 - 0.4)/0.2 = 1.5`}</M>.</p>
      </>
    ),
  },
  {
    id: "ty-c2", band: 3,
    statement: <>Take z-scores with the standard deviation that divides by <M>n</M>. A column has 10 rows. What&rsquo;s the largest z-score any row can have? And how many rows does a column need, at least, for a z-score of 5 to be possible?</>,
    hints: [<span key="1">Make one row as extreme as you can. What should the other rows look like?</span>, <span key="2">Let nine rows be 0 and one be 10, and work out its z-score. Then do the same with <M>n</M> rows.</span>],
    answer: r`3,\ \ 26`, verify: "3, 26",
    technique: "an outlier stretches the ruler it's measured with",
    solution: (
      <>
        <p>An extreme row stands out most when all the others are equal. Take nine zeros and one 10: the mean is 1, and the squares of the deviations are nine times 1 and once 81.</p>
        <MathBlock>{r`s^2 = \tfrac{90}{10} = 9, \qquad z = \tfrac{10 - 1}3 = 3.`}</MathBlock>
        <p>With <M>n</M> rows, the same calculation gives <M>{r`z = \sqrt{n - 1}`}</M>. For 5 you need <M>{r`n - 1 = 25`}</M>.</p>
        <p><strong>Check:</strong> put 1,000 in place of 10 and nothing changes, because z-scores don&rsquo;t notice the unit. So the rule &ldquo;an outlier has a z-score above 3&rdquo; can never fire in a column with 10 rows. The proof on this page shows that no other arrangement does better.</p>
      </>
    ),
  },
  {
    id: "ty-c3", band: 3, many: true,
    statement: <>Customers rate a film from 1 (bad) to 5 (great). The scale is ordinal. You may replace the codes, as long as nothing true gets lost or added. Which replacements are allowed?</>,
    hints: [<span key="1">What&rsquo;s the only thing that an ordinal column says about two rows?</span>, <span key="2">Which one is better. So test for each replacement whether a larger code stays larger.</span>],
    options: opts(<><M>{r`x \to x^2`}</M></>, <><M>{r`x \to 1/x`}</M></>, <><M>{r`x \to 3x + 2`}</M></>, <><M>{r`x \to \log x`}</M></>),
    verify: "A, C, D",
    technique: "a scale is defined by the changes it survives",
    solution: (
      <>
        <p>An ordinal column knows only which of two values is larger. So any function that keeps rising is allowed. On the codes 1 to 5, <M>{r`x^2`}</M>, <M>{r`3x + 2`}</M> and <M>{r`\log x`}</M> all do.</p>
        <p><strong>B</strong> turns the order round: 1 stays 1, and 5 becomes 0.2.</p>
        <p><strong>Check:</strong> now take means. Film P has the ratings 1 and 5, film Q has 3 and 3, a tie. With the squares, P has 13 and Q has 9. So the mean of ordinal codes depends on which codes you chose, and that&rsquo;s why it isn&rsquo;t
          allowed.</p>
      </>
    ),
  },
  {
    id: "ty-c4", band: 3,
    statement: <>A table only holds a column that was scaled to the range from 0 to 1 with min-max. Its mean is 0.4 and its standard deviation is 0.2. In an old report you find that the original column had the mean 30 and the standard deviation 8. What were its smallest and its largest
      value?</>,
    hints: [<span key="1">Which of the two old numbers doesn&rsquo;t depend on what was taken away?</span>, <span key="2">The standard deviation was only divided by the range. That gives you the range.</span>],
    answer: r`14,\ \ 54`, verify: "14, 54",
    technique: "the standard deviation knows the unit, the mean then finds the zero",
    solution: (
      <>
        <p>Dividing by the range turned 8 into 0.2, so the range is <M>{r`8/0.2 = 40`}</M>.</p>
        <p>The mean lies 0.4 of the way up, <M>{r`0.4 \cdot 40 = 16`}</M> above the smallest value. So that&rsquo;s <M>{r`30 - 16 = 14`}</M>, and the largest is <M>{r`14 + 40 = 54`}</M>.</p>
        <p><strong>Check:</strong> <M>{r`(30 - 14)/40 = 0.4`}</M>.</p>
      </>
    ),
  },
];
