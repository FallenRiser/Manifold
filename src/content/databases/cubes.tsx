import { M, MathBlock } from "@/components/Math";
import { opts } from "@/components/opts";
import { RowTable } from "@/components/dbDraw";
import type { Problem } from "@/components/Practice";

// Practice set for databases/cubes. Recomputed in scripts/alg_cases/cubes.py.
const r = String.raw;

export const CUBE_PROBLEMS: Problem[] = [
  {
    id: "cu-a1", band: 1, many: true,
    statement: <>You look at the revenue for each product, city and quarter. Which of these steps are roll-ups?</>,
    options: opts(<>from cities to regions</>, <>leaving out the products, so that you see cities and quarters only</>, <>from quarters to months</>, <>showing only the numbers for Goa</>),
    verify: "A, B",
    solution: (
      <>
        <p>A roll-up adds numbers together. A climbs a hierarchy. B adds up over all products, which is a climb to the very top of that dimension.</p>
        <p><strong>C</strong> goes the other way and shows more detail. That&rsquo;s a drill-down.</p>
        <p><strong>D</strong> adds nothing up. It cuts out one part of the cube, so it&rsquo;s a slice.</p>
        <p><strong>Check:</strong> after a roll-up, each number is a sum of old ones. After a slice, each number is an old one.</p>
      </>
    ),
  },
  {
    id: "cu-a2", band: 1,
    statement: <>A cube has 8 products, 5 cities and 12 months, and every cell is filled. How many cells are left after a slice with city = Goa? How many after a dice with 3 products, 2 cities and 4 months, starting from the whole cube again?</>,
    answer: r`96,\ \ 24`, verify: "96, 24",
    solution: (
      <>
        <MathBlock>{r`8 \cdot 12 = 96, \qquad 3 \cdot 2 \cdot 4 = 24.`}</MathBlock>
        <p><strong>Check:</strong> the slice has only two dimensions left, because the city is fixed. The dice still has three. It&rsquo;s a smaller cube.</p>
      </>
    ),
  },
  {
    id: "cu-a3", band: 1,
    statement: <>A fact table has 5 dimensions, without hierarchies. How many cuboids does its cube have? How many of them group by exactly two dimensions?</>,
    answer: r`32,\ \ 10`, verify: "32, 10",
    solution: (
      <>
        <p>Each dimension is either in the grouping or not: <M>{r`2^5 = 32`}</M>. Choosing two of five gives <M>{r`\tfrac{5 \cdot 4}2 = 10`}</M>.</p>
        <p><strong>Check:</strong> by size, there are 1, 5, 10, 10, 5 and 1, and they add up to 32. The 1 at each end are the grand total and the base.</p>
      </>
    ),
  },
  {
    id: "cu-a4", band: 1, many: true,
    statement: <>Which are right about concept hierarchies?</>,
    options: opts(<>Day, month, year is a hierarchy that the columns of a table can define.</>, <>A week always belongs to exactly one month.</>, <>&ldquo;Up to 10 euros is cheap, from 10 to 50 is medium&rdquo; defines a hierarchy by values.</>, <>The column with the fewest different values always belongs at the top.</>),
    verify: "A, C",
    solution: (
      <>
        <p>A is a hierarchy by schema: each day has one month, and each month one year. C groups values of a single column, so it&rsquo;s one by value.</p>
        <p><strong>B</strong>: a week can start on 29 June and end on 5 July. So weeks sit beside the months, not below them.</p>
        <p><strong>D</strong> is a good first guess, and it fails for the day of the week. There are only 7 of those and 12 months, but a month doesn&rsquo;t belong to one day of the week.</p>
        <p><strong>Check:</strong> the real test is a <em>functional dependency</em>: does the lower value determine the upper one?</p>
      </>
    ),
  },
  {
    id: "cu-a5", band: 1,
    statement: <>By how many different groupings does each of these add up the rows: <code>ROLLUP(year, month, day)</code>, <code>CUBE(year, month, day)</code>, <code>GROUPING SETS ((year, shop), (year), ())</code>?</>,
    answer: r`4,\ \ 8,\ \ 3`, verify: "4, 8, 3",
    solution: (
      <>
        <p><code>ROLLUP</code> drops columns from the right, one at a time: all three, year and month, year, nothing. That&rsquo;s 4.</p>
        <p><code>CUBE</code> takes every subset: <M>{r`2^3 = 8`}</M>. <code>GROUPING SETS</code> does exactly what its list says: 3.</p>
        <p><strong>Check:</strong> all 4 groupings of <code>ROLLUP</code> are among the 8 of <code>CUBE</code>. The other four, such as month without year, make little sense here.</p>
      </>
    ),
  },
  {
    id: "cu-b1", band: 2,
    statement: <><p style={{ margin: "0 0 8px" }}>This table is grouped with <code>GROUP BY CUBE(product, city)</code>, and the units are added up. How many rows come out? Which number stands in the row where product and city are both NULL?</p><RowTable name="Sales" cols="product city units" rows="tea Pune 3 | tea Goa 2 | milk Pune 4 | tea Pune 1" /></>,
    answer: r`8,\ \ 10`, verify: "8, 10",
    solution: (
      <>
        <ul>
          <li>by product and city: tea Pune 4, tea Goa 2, milk Pune 4 (3 rows)</li>
          <li>by product: tea 6, milk 4 (2 rows)</li>
          <li>by city: Pune 8, Goa 2 (2 rows)</li>
          <li>by nothing: 10 (1 row)</li>
        </ul>
        <p>Together 8. The two NULLs stand for &ldquo;all&rdquo;, so that row is the grand total.</p>
        <p><strong>Check:</strong> milk was never sold in Goa, and a combination without rows gives no row. If it were there, you&rsquo;d get <M>{r`3 \cdot 3 = 9`}</M>. And every grouping adds up to 10.</p>
      </>
    ),
  },
  {
    id: "cu-b2", band: 2,
    statement: <>A cube is full, with 4 regions, 3 categories and 12 months. How many rows does <code>ROLLUP(region, category, month)</code> give? And <code>ROLLUP(month, category, region)</code>?</>,
    answer: r`161,\ \ 193`, verify: "161, 193",
    solution: (
      <>
        <MathBlock>{r`4 \cdot 3 \cdot 12 + 4 \cdot 3 + 4 + 1 = 161, \qquad 12 \cdot 3 \cdot 4 + 12 \cdot 3 + 12 + 1 = 193.`}</MathBlock>
        <p><strong>Check:</strong> the first and the last part are the same. The two in the middle depend on what gets dropped first. So the order inside <code>ROLLUP</code> matters, and inside <code>CUBE</code> it doesn&rsquo;t.</p>
      </>
    ),
  },
  {
    id: "cu-b3", band: 2, many: true,
    statement: <>Items belong to categories, cities to regions, and month, quarter and year form a hierarchy. You want the revenue for each category and year. From which stored totals can you work it out?</>,
    options: opts(<>by item and month</>, <>by category and region</>, <>by category, quarter and city</>, <>by item and year</>),
    verify: "A, C, D",
    solution: (
      <>
        <p>You can climb each hierarchy, and you can add up over a dimension you don&rsquo;t need. A: item to category, month to year. C: quarter to year, and add up over the cities. D: item to category.</p>
        <p><strong>B</strong> has no time in it. All years are added together already, and nobody can take them apart again.</p>
        <p><strong>Check:</strong> compare dimension by dimension. The stored totals must be at least as fine as the question in <em>every</em> one.</p>
      </>
    ),
  },
  {
    id: "cu-b4", band: 2,
    statement: <>A cube has the time (day, week, month or year), the place (shop or city) and the customer (only by age group). Each dimension can also be left out. How many cuboids are there? How many of them use the age group and don&rsquo;t mention the time?</>,
    answer: r`30,\ \ 3`, verify: "30, 3",
    solution: (
      <>
        <p>With &ldquo;left out&rdquo; there are 5 choices for the time, 3 for the place and 2 for the customer: <M>{r`5 \cdot 3 \cdot 2 = 30`}</M>.</p>
        <p>With the time left out and the age group in, only the place is free: shop, city or nothing. That&rsquo;s 3.</p>
        <p><strong>Check:</strong> it doesn&rsquo;t matter that weeks don&rsquo;t fit into months. For the count, each level is one more choice.</p>
      </>
    ),
  },
  {
    id: "cu-b5", band: 2,
    statement: <>The dimensions have 9, 19 and 4 different values, and every combination occurs. How many rows does <code>GROUP BY CUBE</code> give? How many of them are totals that aren&rsquo;t in the finest grouping?</>,
    answer: r`1000,\ \ 316`, verify: "1000, 316",
    solution: (
      <>
        <p>In every row, each dimension shows one of its values, or &ldquo;all&rdquo;. So each has one choice more:</p>
        <MathBlock>{r`10 \cdot 20 \cdot 5 = 1000, \qquad 1000 - 9 \cdot 19 \cdot 4 = 1000 - 684 = 316.`}</MathBlock>
        <p><strong>Check:</strong> grouping by grouping: <M>{r`171 + 36 + 76 + 9 + 19 + 4 + 1 = 316`}</M>.</p>
      </>
    ),
  },
  {
    id: "cu-b6", band: 2, many: true,
    statement: <>Which are true in SQL, for any table?</>,
    options: opts(<><code>ROLLUP(a, b)</code> and <code>ROLLUP(b, a)</code> always give the same rows.</>, <><code>CUBE(a, b)</code> and <code>CUBE(b, a)</code> always give the same rows.</>, <>Every row of <code>ROLLUP(a, b)</code> is also a row of <code>CUBE(a, b)</code>.</>, <><code>GROUPING SETS ((a), (b))</code> also gives the grand total.</>),
    verify: "B, C",
    solution: (
      <>
        <p>B: <code>CUBE</code> takes every subset, and subsets have no order. C: the groupings (a, b), (a) and () are three of the four that <code>CUBE</code> uses.</p>
        <p><strong>A</strong>: the first has totals for each <code>a</code>, the second for each <code>b</code>.</p>
        <p><strong>D</strong>: only what&rsquo;s in the list is done. For the grand total you&rsquo;d write <code>()</code> into it.</p>
        <p><strong>Check:</strong> <code>CUBE(a, b)</code> is short for <code>GROUPING SETS ((a, b), (a), (b), ())</code>, and <code>ROLLUP(a, b)</code> for the same list without <code>(b)</code>.</p>
      </>
    ),
  },
  {
    id: "cu-b7", band: 2,
    statement: <>Three sets of totals are stored: by item, city and day (10,000 rows), by item and month (240 rows), and by city and day (900 rows). A question reads the whole of the smallest set that can answer it. How many rows does it read for the revenue by item and year? By city and month? By
      item and city?</>,
    answer: r`240,\ \ 900,\ \ 10{,}000`, verify: "240, 900, 10000",
    solution: (
      <>
        <ul>
          <li>Item and year: months can be added up to years, so 240.</li>
          <li>City and month: days can be added up to months, so 900. The set with 240 rows knows no cities.</li>
          <li>Item and city: neither of the small sets has both. So back to the base, 10,000.</li>
        </ul>
        <p><strong>Check:</strong> the last question gives far fewer rows than it reads. If it&rsquo;s asked every day, store it as a fourth set.</p>
      </>
    ),
  },
  {
    id: "cu-b8", band: 2, many: true,
    statement: <>Which are always true?</>,
    options: opts(<>A pivot changes no number in the cube.</>, <>A drill-down can be worked out from the numbers on the screen.</>, <>After a slice, the cube has one dimension less.</>, <>A roll-up never has more cells than the cube it came from.</>),
    verify: "A, C, D",
    solution: (
      <>
        <p>A: it only turns the table, so that rows become columns. C: the sliced dimension has one fixed value left. D: every old cell goes into exactly one new cell, so there can&rsquo;t be more.</p>
        <p><strong>B</strong>: from a total of 10 for the quarter you can&rsquo;t tell what the three months were. A drill-down needs finer data, stored somewhere.</p>
        <p><strong>Check:</strong> B is the reason for choosing the finest grain you can afford. What you&rsquo;ve added up is lost.</p>
      </>
    ),
  },
  {
    id: "cu-c1", band: 3,
    statement: <>A full table with two dimensions has 99 rows. <code>GROUP BY CUBE</code> over both gives 120 rows. How many different values do the two dimensions have, the smaller number first?</>,
    hints: [<span key="1">Write both numbers with the sizes <M>a</M> and <M>b</M>.</span>, <span key="2"><M>{r`ab = 99`}</M> and <M>{r`(a + 1)(b + 1) = 120`}</M>. Multiply the second one out.</span>],
    answer: r`9,\ \ 11`, verify: "9, 11",
    technique: "the extra rows give the sum",
    solution: (
      <>
        <MathBlock>{r`(a + 1)(b + 1) = ab + a + b + 1 = 120 \qquad\Rightarrow\qquad a + b = 20.`}</MathBlock>
        <p>Two numbers with the product 99 and the sum 20 are 9 and 11.</p>
        <p><strong>Check:</strong> the 21 extra rows are 9 totals, 11 totals and the grand total.</p>
      </>
    ),
  },
  {
    id: "cu-c2", band: 3,
    statement: <>A table has 5 dimensions and 100 rows. No two rows share a value in any dimension. How many rows does <code>GROUP BY CUBE</code> over all five give?</>,
    hints: [<span key="1">Take one grouping, for example by the first dimension only. How many rows does it give here?</span>, <span key="2">Only one of the 32 groupings puts any two rows together.</span>],
    answer: r`3101`, verify: "3101",
    technique: "count for each grouping what gets merged",
    solution: (
      <>
        <p>As soon as a grouping uses at least one dimension, all 100 rows stay apart. That&rsquo;s 31 groupings with 100 rows each. The grand total adds 1:</p>
        <MathBlock>{r`31 \cdot 100 + 1 = 3101.`}</MathBlock>
        <p><strong>Check:</strong> the result is 31 times as large as the table. If all combinations of 100 values occurred, the table would have <M>{r`100^5`}</M> rows, and the cube only about 5% more: <M>{r`1.01^5 \approx 1.05`}</M>. So it&rsquo;s the <em>sparse</em> cubes that explode.</p>
      </>
    ),
  },
  {
    id: "cu-c3", band: 3, many: true,
    statement: <>Items belong to categories, cities to regions, and days to weeks and to months. For which pairs can <em>neither</em> set of totals be worked out from the other?</>,
    hints: [<span key="1">Compare the two dimension by dimension. Which one is finer in each?</span>, <span key="2">If one is finer in one dimension and the other in another, neither helps.</span>],
    options: opts(<>by week, and by month</>, <>by city and year, and by region and month</>, <>by item and city, and by item and region</>, <>by day, and by week</>),
    verify: "A, B",
    technique: "finer in every dimension, or no use",
    solution: (
      <>
        <p>A: some weeks lie in two months, so weeks can&rsquo;t be added up to months. And a month can&rsquo;t be split into weeks. B: the first is finer in the place, the second in the time.</p>
        <p><strong>C</strong>: cities add up to regions, and the items are the same.</p>
        <p><strong>D</strong>: days add up to weeks.</p>
        <p><strong>Check:</strong> for both questions in B at once, store the totals by city and month. That&rsquo;s the coarsest set from which both can be made.</p>
      </>
    ),
  },
  {
    id: "cu-c4", band: 3,
    statement: <>You want all 8 groupings of <code>CUBE(a, b, c)</code>, but your database only knows <code>ROLLUP</code>. You may run it several times, with the columns in any order. How many runs do you need at least? And for all 16 groupings of four columns?</>,
    hints: [<span key="1">Which groupings does one <code>ROLLUP</code> give you? Look at their sizes.</span>, <span key="2">Each run has exactly one grouping of each size. So look for the size with the most groupings.</span>],
    answer: r`3,\ \ 6`, verify: "3, 6",
    technique: "one of each size in every run",
    solution: (
      <>
        <p>A <code>ROLLUP</code> of three columns gives one grouping with 3 columns, one with 2, one with 1 and one with 0. There are 3 groupings with two columns, so you need at least 3 runs. Three are enough: (a, b, c), (b, c, a), (c, a, b).</p>
        <p>With four columns, there are <M>{r`\tfrac{4 \cdot 3}2 = 6`}</M> pairs, and each run gives one of them. So at least 6. And six can be arranged so that they give every single column and every triple too.</p>
        <p><strong>Check:</strong> for example (a, b, c, d), (b, c, d, a), (c, d, a, b), (d, a, b, c), (a, c, b, d) and (b, d, a, c). Their first pairs are ab, bc, cd, da, ac and bd, all six.</p>
      </>
    ),
  },
];
