import { Solve } from "@/components/Solve";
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
      <Solve
        idea={<>“Twice as much” only makes sense if the scale has a <strong>real zero</strong>: a point that means “nothing”. Such a scale is called a <strong>ratio</strong> scale. The test: change the unit. If the factor 2 survives, it was real.</>}
        choices={[
          <>0 kg means no weight. 4 kg is 4,000 g and 2 kg is 2,000 g, and the factor 2 stays.</>,
          <>0 °C isn’t “no temperature”. 10 and 20 °C are 50 and 68 °F, and the factor 2 is gone. That’s an <strong>interval</strong> scale.</>,
          <>0 children really means none, so the zero is real. And 4 children are twice as many as 2. So factors make sense.</>,
          <>Places are only an order. The runner in 4th place may have needed one second more than the 2nd, or an hour.</>,
        ]}
        right="A, C"
        check={<>Go up the ladder: names (only equal or not), order (also larger or smaller), interval (also differences), ratio (also “how many times”). Each step allows more, and D stands on the second one.</>}
      />
    ),
  },
  {
    id: "ty-a2", band: 1,
    statement: <>A column runs from 20 to 70. What does 35 become after min-max scaling to the range from 0 to 1? And to the range from −1 to 1?</>,
    answer: r`0.3,\ \ -0.4`, verify: "0.3, -0.4",
    solution: (
      <Solve
        idea={<><strong>Min-max scaling</strong> asks: how far along the way from the smallest to the largest value are you? The smallest becomes 0, the largest 1. For another range, go the same share of the way into it.</>}
        steps={[
          { do: <>How far is 35 from the smallest, as a share of the whole way?</>, math: r`\frac{35 - 20}{70 - 20} = \frac{15}{50} = 0.3` },
          { do: <>The range from −1 to 1 is 2 long. Start at −1 and go 0.3 of the way.</>, math: r`-1 + 0.3 \cdot 2 = -0.4` },
        ]}
        check={<>The middle of the column is 45, and 35 lies below it. So both results must lie below the middle of their range: 0.3 is below 0.5, and −0.4 is below 0.</>}
      />
    ),
  },
  {
    id: "ty-a3", band: 1,
    statement: <>A column holds the values −320, 75 and 1,000. You scale by powers of ten: divide by <M>{r`10^j`}</M>, with the smallest <M>j</M> that brings every value strictly between −1 and 1. What&rsquo;s <M>j</M>? And what do −320 and 1,000 become?</>,
    answer: r`4,\ \ -0.032,\ \ 0.1`, verify: "4, -0.032, 0.1",
    solution: (
      <Solve
        idea={<><strong>Decimal scaling</strong> moves the decimal point: divide everything by 10, 100, 1,000 and so on, until every value lies <strong>strictly</strong> between −1 and 1. The value that’s largest in size decides, whatever its sign.</>}
        steps={[
          { do: <>The largest in size is 1,000. Try three steps.</>, math: r`\frac{1000}{1000} = 1`, why: <>That isn’t below 1. So one step more.<MathBlock tight>{r`j = 4`}</MathBlock></> },
          { do: <>Four steps bring every value below 1. So divide both by 10,000.</>, math: r`\frac{-320}{10000} = -0.032, \qquad \frac{1000}{10000} = 0.1` },
        ]}
        check={<>With 999 as the largest value, <M>{r`j = 3`}</M> would have been enough: 0.999. So for whole numbers, <M>{r`j`}</M> is the number of <strong>digits</strong> of the one that’s largest in size. 1,000 has four.</>}
      />
    ),
  },
  {
    id: "ty-a4", band: 1, many: true,
    statement: <>A shop stores the size of each shirt as S, M, L or XL. Which of these make sense for that column?</>,
    options: opts(<>the most frequent size</>, <>the median size</>, <>the difference between two sizes</>, <>sorting by size</>),
    verify: "A, B, D",
    solution: (
      <Solve
        idea={<>S, M, L, XL have an <strong>order</strong>, but no fixed steps between them. That’s an ordinal scale. Allowed is everything that needs only the order. Test: code the sizes with other rising numbers. What changes wasn’t allowed.</>}
        choices={[
          <>You only have to count how often each size appears. That works for every column, even for plain names.</>,
          <>The median is the one in the middle, and for that you only need the order.</>,
          <>Nobody says that the step from S to M is as large as the one from L to XL.</>,
          <>The sizes have an order, small, medium, large. Sorting needs an order and nothing else.</>,
        ]}
        right="A, B, D"
        check={<>Code them as 1, 2, 3, 4 and then as 1, 2, 5, 40. The most frequent size, the median and the order stay the same. The difference between L and XL jumps from 1 to 35. So it never said anything about shirts.</>}
      />
    ),
  },
  {
    id: "ty-a5", band: 1,
    statement: <>What&rsquo;s the largest number that fits into a column of type <code>DECIMAL(6,2)</code>? And how many different values from 0 upwards can it hold, 0 included?</>,
    answer: r`9999.99,\ \ 1{,}000{,}000`, verify: "9999.99, 1000000",
    solution: (
      <Solve
        idea={<><code>DECIMAL(6,2)</code> means: <strong>6 digits in all</strong>, and 2 of them after the point. So there are 4 before the point. For the number of values, forget the point and count what you can write with 6 digits.</>}
        steps={[
          { do: <>The largest: a 9 in every place.</>, math: r`9999.99` },
          { do: <>Without the point these are the numbers from 000000 to 999999.</>, math: r`10^6 = 1000000` },
        ]}
        check={<>12345.6 has only six digits too, but five of them stand before the point, and there’s room for four. So it doesn’t fit. The first number isn’t “digits before the point”: that’s the usual mistake.</>}
      />
    ),
  },
  {
    id: "ty-b1", band: 2,
    statement: <>A column has the mean 50, and its value 62 has the z-score 1.5. What&rsquo;s the standard deviation? Which value has the z-score −2?</>,
    answer: r`8,\ \ 34`, verify: "8, 34",
    solution: (
      <Solve
        idea={<>A <strong>z-score</strong> says how many standard deviations a value lies from the mean. So it’s a ruler with the mean as its zero and the standard deviation as its step. Use it in both directions.</>}
        steps={[
          { do: <>62 lies 12 above the mean, and that’s 1.5 steps.</>, math: r`\frac{62 - 50}{s} = 1.5 \quad\Rightarrow\quad s = \frac{12}{1.5} = 8` },
          { do: <>The z-score −2 means two steps down.</>, math: r`50 - 2 \cdot 8 = 34` },
        ]}
        check={<>Walk along the ruler: 34, 42, 50, 58, 66 are the marks for −2, −1, 0, 1, 2. And 62 lies halfway between 58 and 66.</>}
      />
    ),
  },
  {
    id: "ty-b2", band: 2,
    statement: <>A column was scaled to the range from 0 to 1 with min-max. The value 30 became 0.2, and 48 became 0.5. What were the smallest and the largest value of the column?</>,
    answer: r`18,\ \ 78`, verify: "18, 78",
    solution: (
      <Solve
        idea={<>Min-max scaling keeps <strong>shares</strong>. So compare two distances: the one between the two known values before, and after. That tells you how much the whole range is.</>}
        steps={[
          { do: <>48 and 30 are 18 apart, and their new values 0.3.</>, math: r`0.3 \text{ of the range} = 18 \quad\Rightarrow\quad \text{range} = \frac{18}{0.3} = 60` },
          { do: <>30 lies 0.2 of the way up.</>, math: r`0.2 \cdot 60 = 12 \quad\Rightarrow\quad \text{smallest} = 30 - 12 = 18` },
          { do: <>The largest is a whole range further.</>, math: r`18 + 60 = 78` },
        ]}
        check={<>Scale 48 with these ends: <M>{r`(48 - 18)/60 = 0.5`}</M>. That’s what was given.</>}
      />
    ),
  },
  {
    id: "ty-b3", band: 2, many: true,
    statement: <>What does min-max scaling to the range from 0 to 1 always keep, for a column with at least two different values?</>,
    options: opts(<>the order of the values</>, <>the ratio of two values</>, <>the ratio of two differences</>, <>the correlation with another column</>),
    verify: "A, C, D",
    solution: (
      <Solve
        idea={<>Min-max scaling is <M>{r`x \to ax + b`}</M> with a positive <M>{r`a`}</M>: it stretches and shifts. So ask for each claim: does a <strong>stretch</strong> change it, and does a <strong>shift</strong> change it?</>}
        choices={[
          <>The formula stretches and shifts all values in the same way. If one was larger than another, it still is afterwards.</>,
          <>The shift spoils it. In 10, 20, 30 the last is three times the first. After scaling they’re 1 and 0.</>,
          <>In a difference the shift <M>{r`b`}</M> cancels. In a ratio of two differences the stretch <M>{r`a`}</M> cancels too.</>,
          <>Correlation counts distances from the mean in units of the standard deviation. It notices neither <M>{r`a`}</M> nor <M>{r`b`}</M>.</>,
        ]}
        right="A, C, D"
        check={<>Test C with 10, 20, 50: the differences are 10 and 30, so the ratio is 3. Scaled: 0, 0.25, 1, with the differences 0.25 and 0.75. The ratio is 3 again.</>}
      />
    ),
  },
  {
    id: "ty-b4", band: 2,
    statement: <>The column 10, 20, 30, 40, 50 is scaled to the range from 0 to 1 with min-max. What does 20 become? Then a sixth row with the value 210 arrives, and you scale the whole column again. What does 20 become now?</>,
    answer: r`0.25,\ \ 0.05`, verify: "0.25, 0.05",
    solution: (
      <Solve
        idea={<>Min-max depends only on the two <strong>ends</strong>. So one extreme new value changes the result of every row, though the rows themselves are the same as before.</>}
        steps={[
          { do: <>Before, the values ran from 10 to 50. See how far up 20 lies.</>, math: r`\frac{20 - 10}{50 - 10} = \frac{10}{40} = 0.25` },
          { do: <>With the new largest value 210.</>, math: r`\frac{20 - 10}{210 - 10} = \frac{10}{200} = 0.05` },
        ]}
        check={<>What about the old largest value, 50? It falls from 1 to <M>{r`40/200 = 0.2`}</M>. So all five old values are squeezed between 0 and 0.2. That’s the weakness of min-max: it can’t stand outliers.</>}
      />
    ),
  },
  {
    id: "ty-b5", band: 2, many: true,
    statement: <>Which of these are right about types in SQL?</>,
    options: opts(<>Phone numbers belong in a text column, not in an <code>INTEGER</code> column.</>, <><code>FLOAT</code> is the best type for prices, because it can hold the most digits.</>, <><code>DECIMAL(4,1)</code> can hold 1234.5.</>, <>A name with 6 letters usually takes less room in a <code>VARCHAR(20)</code> column than in a <code>CHAR(20)</code> column.</>),
    verify: "A, D",
    solution: (
      <Solve
        idea={<>A type decides what can be stored and what it costs. Ask: is the value a <strong>number</strong> you calculate with? Does it have to be exact? How long can it be?</>}
        choices={[
          <>0171 as an integer becomes 171. And nobody adds phone numbers.</>,
          <><code>FLOAT</code> is only close: 0.1 can’t be written exactly with binary digits, so sums of many prices drift. Money belongs in <code>DECIMAL</code>.</>,
          <>1234.5 has five digits, and only four are allowed in all. The largest value is 999.9.</>,
          <><code>CHAR(20)</code> fills up with spaces to 20 letters. <code>VARCHAR(20)</code> keeps the 6 letters and their number.</>,
        ]}
        right="A, D"
        check={<>Remember the two numbers in <code>DECIMAL(p,s)</code>: digits in all, and digits <strong>after</strong> the point. Not before and after. For C you’d need <code>DECIMAL(5,1)</code>.</>}
      />
    ),
  },
  {
    id: "ty-b6", band: 2,
    statement: <>You scale a column with min-max to the range from 0 to 1. The training rows run from 10 to 60. Later the new values 75 and 0 come in, and they&rsquo;re scaled by the same rule. What do they become?</>,
    answer: r`1.3,\ \ -0.2`, verify: "1.3, -0.2",
    solution: (
      <Solve
        idea={<>The two ends come from the <strong>training</strong> rows, and they stay fixed. New values are put into the same formula. If a new value lies outside the old ends, its result lies outside 0 and 1. That’s no mistake.</>}
        steps={[
          { do: <>The rule: take away 10, divide by <M>{r`60 - 10 = 50`}</M>.</> },
          { do: <>75 lies above the old largest value.</>, math: r`\frac{75 - 10}{50} = \frac{65}{50} = 1.3` },
          { do: <>0 lies below the smallest.</>, math: r`\frac{0 - 10}{50} = -0.2` },
        ]}
        check={<>Why not simply scale again with the new ends? Then every old row would change as well, and a model that was trained on the old numbers would read wrong ones. So keep the rule and accept values outside.</>}
      />
    ),
  },
  {
    id: "ty-b7", band: 2, many: true,
    statement: <>A column holds the year in which each building was finished. Which statements make sense?</>,
    options: opts(<>A building from 2000 is twice as new as one from 1000.</>, <>From 1990 to 2010 is twice as long as from 1990 to 2000.</>, <>The mean year of the buildings.</>, <>Counting the years from 1900 on instead changes no difference between two buildings.</>),
    verify: "B, C, D",
    solution: (
      <Solve
        idea={<>Years are an <strong>interval</strong> scale: the steps are equal, but the zero was simply agreed on. So differences make sense, and factors don’t. Test by moving the zero: count from 1900 instead.</>}
        choices={[
          <>Counted from 1900, the two buildings have the numbers 100 and −900. “Twice” is gone.</>,
          <>20 years against 10 years. These are differences, and they don’t notice the zero.</>,
          <>A mean needs equal steps, nothing more. If you move the zero, the mean moves along.</>,
          <>Counting from 1900 takes the same 1900 away from both years. In a difference that cancels: 2015 minus 1995 is 20, and 115 minus 95 is 20 too.</>,
        ]}
        right="B, C, D"
        check={<>The <strong>age</strong> of a building is another column. It has a real zero (just finished), so “twice as old” makes sense. From the year you get the age by a subtraction.</>}
      />
    ),
  },
  {
    id: "ty-b8", band: 2,
    statement: <>A column holds 4, 6, 8, 10, 12, 14, 90. Take away the median, and divide by the distance between the quartiles. (Each quartile is the median of the three values on its side.) What do 90 and 14 become? The 90 was a slip and gets corrected to 16. What
      does 14 become then?</>,
    answer: r`10,\ \ 0.5,\ \ 0.5`, verify: "10, 0.5, 0.5",
    solution: (
      <Solve
        idea={<><strong>Robust scaling</strong> uses the median and the quartiles in place of the mean and the ends. These look only at the <strong>middle</strong> of the sorted column. So one wild value at the end hardly changes anything.</>}
        steps={[
          { do: <>Seven values: the median is the fourth. The quartiles are the middles of 4, 6, 8 and of 12, 14, 90.</>, math: r`\text{median } 10, \qquad \text{quartiles } 6 \text{ and } 14, \qquad 14 - 6 = 8` },
          { do: <>Take away the median, and divide by the interquartile range.</>, math: r`\frac{90 - 10}{8} = 10, \qquad \frac{14 - 10}{8} = 0.5` },
          { do: <>Now 16 stands in place of 90. The middle of 12, 14, 16 is still 14, so nothing changes.</>, math: r`\frac{14 - 10}{8} = 0.5` },
        ]}
        check={<>Compare with min-max: there 14 would have moved from <M>{r`\frac{10}{86} \approx 0.12`}</M> to <M>{r`\frac{10}{12} \approx 0.83`}</M>. One wrong number, and every row looks different.</>}
      />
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
      <Solve
        idea={<>The <strong>mean</strong> is moved and stretched like any value. The <strong>standard deviation</strong> is a distance, so it’s only stretched. And a <strong>z-score</strong> doesn’t change at all when a column is scaled, because it counts in steps of the standard deviation.</>}
        steps={[
          { do: <>The mean is scaled like any single value.</>, math: r`\frac{40 - 20}{70 - 20} = \frac{20}{50} = 0.4` },
          { do: <>The standard deviation, without the shift.</>, math: r`\frac{10}{50} = 0.2` },
          { do: <>55 lies 15 above the mean, and that’s</>, math: r`\frac{55 - 40}{10} = 1.5 \text{ standard deviations}`, why: <>Scaling doesn’t change that.</> },
        ]}
        check={<>Go the long way: 55 becomes <M>{r`(55 - 20)/50 = 0.7`}</M>, and its z-score there is <M>{r`(0.7 - 0.4)/0.2 = 1.5`}</M>. So taking z-scores after min-max is the same as taking them at once.</>}
      />
    ),
  },
  {
    id: "ty-c2", band: 3,
    statement: <>Take z-scores with the standard deviation that divides by <M>n</M>. A column has 10 rows. What&rsquo;s the largest z-score any row can have? And how many rows does a column need, at least, for a z-score of 5 to be possible?</>,
    hints: [<span key="1">Make one row as extreme as you can. What should the other rows look like?</span>, <span key="2">Let nine rows be 0 and one be 10, and work out its z-score. Then do the same with <M>n</M> rows.</span>],
    answer: r`3,\ \ 26`, verify: "3, 26",
    technique: "an outlier stretches the ruler it's measured with",
    solution: (
      <Solve
        idea={<>A row stands out most when all the others are <strong>equal</strong>. But the extreme row also pulls the mean towards itself, and it makes the standard deviation larger. So its own z-score is limited, and the limit depends only on the number of rows.</>}
        steps={[
          { do: <>Take nine zeros and one 10. The mean is</>, math: r`\frac{10}{10} = 1` },
          { do: <>The variance: nine rows are 1 away, one is 9 away.</>, math: r`s^2 = \frac{9 \cdot 1 + 81}{10} = 9 \quad\Rightarrow\quad s = 3` },
          { do: <>The z-score of the extreme row.</>, math: r`\frac{10 - 1}{3} = 3` },
          { do: <>With <M>{r`n`}</M> rows the same calculation gives <M>{r`\sqrt{n - 1}`}</M>. Set it to 5.</>, math: r`n - 1 = 25 \quad\Rightarrow\quad n = 26` },
        ]}
        check={<>Put 1,000 in place of 10, and nothing changes: z-scores don’t notice the unit. So the popular rule “an outlier has a z-score above 3” can never fire in a column with 10 rows. The proof on this page shows that no other arrangement does better.</>}
      />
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
      <Solve
        idea={<>An ordinal column knows only which of two values is <strong>larger</strong>. So you may replace the codes by any function that keeps <strong>rising</strong> on 1 to 5. Try it on the five codes.</>}
        choices={[
          <>The codes become 1, 4, 9, 16 and 25. A better rating still has the larger code, so the order is kept.</>,
          <>1, 0.5, 0.33, 0.25, 0.2. Falling: the best rating becomes the smallest code.</>,
          <>The codes become 5, 8, 11, 14 and 17. They keep rising, so the order is kept.</>,
          <>The codes become 0, 0.69, 1.10, 1.39 and 1.61. The steps get smaller, but they all go up, so the order is kept.</>,
        ]}
        right="A, C, D"
        check={<>Now see why means aren’t allowed here. Film P has the ratings 1 and 5, film Q has 3 and 3: a tie, both have the mean 3. With the squares P has 13 and Q has 9. So the winner depends on which codes you happened to choose.</>}
      />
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
      <Solve
        idea={<>Go backwards. The standard deviation tells you the <strong>range</strong>, because min-max only divides it by the range. Then the mean tells you where the smallest value lies.</>}
        steps={[
          { do: <>Scaling divides the standard deviation by the range. So you can work the range out.</>, math: r`\frac{8}{\text{range}} = 0.2 \quad\Rightarrow\quad \text{range} = 40` },
          { do: <>The mean lies 0.4 of the way up from the smallest value.</>, math: r`0.4 \cdot 40 = 16 \quad\Rightarrow\quad 30 - 16 = 14` },
          { do: <>The largest value is the smallest plus the range.</>, math: r`14 + 40 = 54` },
        ]}
        check={<>Forwards: <M>{r`(30 - 14)/40 = 0.4`}</M> and <M>{r`8/40 = 0.2`}</M>. So with two numbers from an old report you could restore the whole column. Scaling with min-max loses nothing if you know the two ends.</>}
      />
    ),
  },
];
