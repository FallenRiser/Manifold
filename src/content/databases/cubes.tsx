import { Solve } from "@/components/Solve";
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
      <Solve
        idea={<>Four words for four moves. <strong>Roll-up</strong>: add numbers together, so you see less detail. <strong>Drill-down</strong>: the opposite, more detail. <strong>Slice</strong>: fix one dimension at one value. <strong>Dice</strong>: keep a smaller cube. The test: does the step <strong>add up</strong> old numbers?</>}
        choices={[
          <>The cities of a region are added together. That climbs a hierarchy.</>,
          <>All products are added together. That’s the climb to the very top of this dimension.</>,
          <>A quarter is taken apart into its three months, so you see more detail than before. That’s a drill-down, not a roll-up.</>,
          <>Nothing is added. You only look at one part of the cube. A slice.</>,
        ]}
        right="A, B"
        check={<>After a roll-up each number on the screen is a sum of old ones. After a slice each number is one of the old ones. In D, the Goa numbers were there before.</>}
      />
    ),
  },
  {
    id: "cu-a2", band: 1,
    statement: <>A cube has 8 products, 5 cities and 12 months, and every cell is filled. How many cells are left after a slice with city = Goa? How many after a dice with 3 products, 2 cities and 4 months, starting from the whole cube again?</>,
    answer: r`96,\ \ 24`, verify: "96, 24",
    solution: (
      <Solve
        idea={<>A cube has one cell for each combination of values, so multiply. A <strong>slice</strong> fixes one dimension, and that one drops out. A <strong>dice</strong> keeps all dimensions but fewer values in each.</>}
        steps={[
          { do: <>The slice with city = Goa: products and months are left.</>, math: r`8 \cdot 12 = 96` },
          { do: <>The dice: 3 products, 2 cities, 4 months.</>, math: r`3 \cdot 2 \cdot 4 = 24` },
        ]}
        check={<>The whole cube has <M>{r`8 \cdot 5 \cdot 12 = 480`}</M> cells. A slice with one of 5 cities is a fifth of it: 96. The dice is taken from the whole cube, not from the slice.</>}
      />
    ),
  },
  {
    id: "cu-a3", band: 1,
    statement: <>A fact table has 5 dimensions, without hierarchies. How many cuboids does its cube have? How many of them group by exactly two dimensions?</>,
    answer: r`32,\ \ 10`, verify: "32, 10",
    solution: (
      <Solve
        idea={<>A <strong>cuboid</strong> is one way of grouping. For each dimension there are two options: it’s in the grouping, or it’s added up. So count subsets.</>}
        steps={[
          { do: <>Two options for each of 5 dimensions.</>, math: r`2^5 = 32` },
          { do: <>Exactly two dimensions: choose 2 of 5.</>, math: r`\binom52 = \frac{5 \cdot 4}{2} = 10` },
        ]}
        check={<>Sort them by size: 1, 5, 10, 10, 5, 1. Together 32. The 1 at the beginning is the grand total (nothing in the grouping), the 1 at the end is the finest table.</>}
      />
    ),
  },
  {
    id: "cu-a4", band: 1, many: true,
    statement: <>Which are right about concept hierarchies?</>,
    options: opts(<>Day, month, year is a hierarchy that the columns of a table can define.</>, <>A week always belongs to exactly one month.</>, <>&ldquo;Up to 10 euros is cheap, from 10 to 50 is medium&rdquo; defines a hierarchy by values.</>, <>The column with the fewest different values always belongs at the top.</>),
    verify: "A, C",
    solution: (
      <Solve
        idea={<>A <strong>concept hierarchy</strong> says how fine values are put together into coarser ones: day, month, year. The condition: each fine value belongs to <strong>exactly one</strong> coarse value. That’s a functional dependency from fine to coarse. A hierarchy can come from the columns, or from cutting values into ranges.</>}
        choices={[
          <>Each day has one month and each month one year. The columns define it.</>,
          <>A week can start on 29 June and end on 5 July. It belongs to two months.</>,
          <>Prices are put into ranges. That’s a hierarchy by values.</>,
          <>Often true, but not always. There are 7 days of the week and 12 months, and still a month doesn’t belong to one day of the week.</>,
        ]}
        right="A, C"
        check={<>For B and D the test is the same: does the lower one <strong>determine</strong> the upper one? Week → month: no. Month → day of the week: no. Day → month: yes.</>}
      />
    ),
  },
  {
    id: "cu-a5", band: 1,
    statement: <>By how many different groupings does each of these add up the rows: <code>ROLLUP(year, month, day)</code>, <code>CUBE(year, month, day)</code>, <code>GROUPING SETS ((year, shop), (year), ())</code>?</>,
    answer: r`4,\ \ 8,\ \ 3`, verify: "4, 8, 3",
    solution: (
      <Solve
        idea={<>Three short forms for several groupings at once. <strong>ROLLUP</strong> drops the columns one by one from the right. <strong>CUBE</strong> takes every subset. <strong>GROUPING SETS</strong> does exactly what you list.</>}
        steps={[
          { do: <><code>ROLLUP(year, month, day)</code> drops the last column again and again, until none is left.</>, why: <><RowTable cols="step grouping" rows="1 year,_month,_day | 2 year,_month | 3 year | 4 nothing" /><MathBlock tight>{r`4`}</MathBlock></> },
          { do: <>CUBE: every column in or out.</>, math: r`2^3 = 8` },
          { do: <>GROUPING SETS: the list has three entries.</>, math: r`3` },
        ]}
        check={<>All 4 groupings of the ROLLUP are among the 8 of the CUBE. The other four, such as “month without year”, make little sense for dates. That’s why you’d use ROLLUP for a hierarchy and CUBE for independent dimensions.</>}
      />
    ),
  },
  {
    id: "cu-b1", band: 2,
    statement: <><p style={{ margin: "0 0 8px" }}>This table is grouped with <code>GROUP BY CUBE(product, city)</code>, and the units are added up. How many rows come out? Which number stands in the row where product and city are both NULL?</p><RowTable name="Sales" cols="product city units" rows="tea Pune 3 | tea Goa 2 | milk Pune 4 | tea Pune 1" /></>,
    answer: r`8,\ \ 10`, verify: "8, 10",
    solution: (
      <Solve
        idea={<>CUBE with two columns does four groupings: by both, by product only, by city only, and by nothing. In each one, a column that isn’t used shows NULL, and that means “all”. Combinations without any row don’t appear.</>}
        steps={[
          { do: <>Group by both columns, and add up the units.</>, why: <><RowTable cols="product city units" rows="tea Pune 4 | tea Goa 2 | milk Pune 4" /></> },
          { do: <>By product only, and by city only.</>, why: <><RowTable cols="product city units" rows="tea NULL 6 | milk NULL 4 | NULL Pune 8 | NULL Goa 2" /></> },
          { do: <>By nothing: the grand total.</>, why: <><RowTable cols="product city units" rows="NULL NULL 10" /></> },
          { do: <>Add up the rows of all four groupings.</>, math: r`3 + 2 + 2 + 1 = 8` },
          { do: <>The row with two NULLs is the grand total over everything.</>, math: r`10` },
        ]}
        check={<>Every grouping must add up to the same total: <M>{r`4 + 2 + 4 = 10`}</M>, <M>{r`6 + 4 = 10`}</M>, <M>{r`8 + 2 = 10`}</M>. If milk had also been sold in Goa, there’d be <M>{r`3 \cdot 3 = 9`}</M> rows.</>}
      />
    ),
  },
  {
    id: "cu-b2", band: 2,
    statement: <>A cube is full, with 4 regions, 3 categories and 12 months. How many rows does <code>ROLLUP(region, category, month)</code> give? And <code>ROLLUP(month, category, region)</code>?</>,
    answer: r`161,\ \ 193`, verify: "161, 193",
    solution: (
      <Solve
        idea={<>ROLLUP drops columns from the right. So the rows of the result are the full table, then the table without the last column, then only the first, then the total. In a full cube every combination occurs, so each number is a product. The <strong>order</strong> inside the brackets decides which ones you get.</>}
        steps={[
          { do: <>ROLLUP(region, category, month).</>, math: r`4 \cdot 3 \cdot 12 + 4 \cdot 3 + 4 + 1 = 144 + 12 + 4 + 1 = 161` },
          { do: <>ROLLUP(month, category, region).</>, math: r`12 \cdot 3 \cdot 4 + 12 \cdot 3 + 12 + 1 = 144 + 36 + 12 + 1 = 193` },
        ]}
        check={<>The first part and the last are the same in both. Only the two in the middle differ. In a CUBE all subsets appear, so there the order wouldn’t matter.</>}
      />
    ),
  },
  {
    id: "cu-b3", band: 2, many: true,
    statement: <>Items belong to categories, cities to regions, and month, quarter and year form a hierarchy. You want the revenue for each category and year. From which stored totals can you work it out?</>,
    options: opts(<>by item and month</>, <>by category and region</>, <>by category, quarter and city</>, <>by item and year</>),
    verify: "A, C, D",
    solution: (
      <Solve
        idea={<>Stored totals can only be added up <strong>further</strong>, never taken apart. So go through the dimensions one by one: for each, the stored totals must be at least as fine as the question. If the question doesn’t mention a dimension, you can add over it.</>}
        choices={[
          <>The stored totals are finer in both ways. Add up the items of a category and the months of a year, and you have the answer.</>,
          <>There’s no time in it. All years are already added together, and nobody can separate them.</>,
          <>The category is there, quarters add up to years, and you add over all cities.</>,
          <>Add up all the items of a category. The year is already there, so nothing else is needed.</>,
        ]}
        right="A, C, D"
        check={<>Ask of each “could I still answer it if the stored numbers were all I have?” With B you know the total for fish in the north, over all time. The part of 2026 is lost in it.</>}
      />
    ),
  },
  {
    id: "cu-b4", band: 2,
    statement: <>A cube has the time (day, week, month or year), the place (shop or city) and the customer (only by age group). Each dimension can also be left out. How many cuboids are there? How many of them use the age group and don&rsquo;t mention the time?</>,
    answer: r`30,\ \ 3`, verify: "30, 3",
    solution: (
      <Solve
        idea={<>For each dimension, count the levels you can choose, and add one more for “left out”. Then multiply, because the choices are independent.</>}
        steps={[
          { do: <>Time: day, week, month, year, or left out. Place: shop, city, or left out. Customer: age group, or left out.</>, math: r`5 \cdot 3 \cdot 2 = 30` },
          { do: <>With the age group in and the time left out, only the place is free.</>, math: r`3` },
        ]}
        check={<>Without hierarchies it would be <M>{r`2 \cdot 2 \cdot 2 = 8`}</M>. Levels make many more. That weeks don’t fit into months doesn’t matter for the count: each level is just one more choice.</>}
      />
    ),
  },
  {
    id: "cu-b5", band: 2,
    statement: <>The dimensions have 9, 19 and 4 different values, and every combination occurs. How many rows does <code>GROUP BY CUBE</code> give? How many of them are totals that aren&rsquo;t in the finest grouping?</>,
    answer: r`1000,\ \ 316`, verify: "1000, 316",
    solution: (
      <Solve
        idea={<>In every row of the result, each dimension shows either one of its values or “all”. So each dimension has <strong>one choice more</strong> than it has values. Multiply.</>}
        steps={[
          { do: <>In each column, “all” is one more possible value. So add 1 to each number and multiply.</>, math: r`(9 + 1)(19 + 1)(4 + 1) = 10 \cdot 20 \cdot 5 = 1000` },
          { do: <>The finest grouping has no “all” in it.</>, math: r`9 \cdot 19 \cdot 4 = 684` },
          { do: <>Every other row has an “all” somewhere, so it’s a total.</>, math: r`1000 - 684 = 316` },
        ]}
        check={<>Add up the other seven groupings: <M>{r`9 \cdot 19 = 171`}</M>, <M>{r`9 \cdot 4 = 36`}</M>, <M>{r`19 \cdot 4 = 76`}</M>, then 9, 19, 4 and 1. Together 316.</>}
      />
    ),
  },
  {
    id: "cu-b6", band: 2, many: true,
    statement: <>Which are true in SQL, for any table?</>,
    options: opts(<><code>ROLLUP(a, b)</code> and <code>ROLLUP(b, a)</code> always give the same rows.</>, <><code>CUBE(a, b)</code> and <code>CUBE(b, a)</code> always give the same rows.</>, <>Every row of <code>ROLLUP(a, b)</code> is also a row of <code>CUBE(a, b)</code>.</>, <><code>GROUPING SETS ((a), (b))</code> also gives the grand total.</>),
    verify: "B, C",
    solution: (
      <Solve
        idea={<>Write each short form out as a list of groupings, and compare the lists. CUBE(a, b) is (a, b), (a), (b), (). ROLLUP(a, b) is (a, b), (a), ().</>}
        choices={[
          <>ROLLUP(b, a) has (b) where the other has (a). So the totals are for different columns.</>,
          <><code>CUBE</code> makes one grouping for each subset of the columns. The subsets of a, b are the same whichever you name first.</>,
          <>The three groupings of the ROLLUP are all in the list of the CUBE.</>,
          <>Only what’s in the list is done. For the grand total you’d have to write () into it.</>,
        ]}
        right="B, C"
        check={<>Take the table with a = 1, 2 and b = x. ROLLUP(a, b) has a total for a = 1 and one for a = 2. ROLLUP(b, a) has one for b = x instead. Different rows.</>}
      />
    ),
  },
  {
    id: "cu-b7", band: 2,
    statement: <>Three sets of totals are stored: by item, city and day (10,000 rows), by item and month (240 rows), and by city and day (900 rows). A question reads the whole of the smallest set that can answer it. How many rows does it read for the revenue by item and year? By city and month? By
      item and city?</>,
    answer: r`240,\ \ 900,\ \ 10{,}000`, verify: "240, 900, 10000",
    solution: (
      <Solve
        idea={<>A question can be answered from a stored set if that set is at least as fine in every dimension that the question uses. Among those that fit, take the <strong>smallest</strong>, because it’s read completely.</>}
        steps={[
          { do: <>Item and year: the set by item and month works, since months add up to years.</>, math: r`240` },
          { do: <>City and month: the set with items knows no cities. The one by city and day works.</>, math: r`900` },
          { do: <>Item and city: the first small set has no city, the second no item. So only the base is left.</>, math: r`10000` },
        ]}
        check={<>For the third question the answer itself is small, but reading takes 10,000 rows. If it’s asked every day, store it as a set of its own. That’s the trade in a data warehouse: storage against waiting.</>}
      />
    ),
  },
  {
    id: "cu-b8", band: 2, many: true,
    statement: <>Which are always true?</>,
    options: opts(<>A pivot changes no number in the cube.</>, <>A drill-down can be worked out from the numbers on the screen.</>, <>After a slice, the cube has one dimension less.</>, <>A roll-up never has more cells than the cube it came from.</>),
    verify: "A, C, D",
    solution: (
      <Solve
        idea={<>Go through the moves and ask what happens to the numbers. A pivot turns the table. A roll-up adds up. A drill-down needs finer numbers than you have. A slice fixes one dimension.</>}
        choices={[
          <>A pivot only turns the picture: what stood in the rows now stands in the columns. Each cell keeps its number.</>,
          <>From a total of 10 for the quarter you can’t tell what the months were. You need the finer data, stored somewhere.</>,
          <>The sliced dimension has only one value left, so it’s no longer a dimension.</>,
          <>Every old cell goes into exactly one new cell. So there can’t be more new ones.</>,
        ]}
        right="A, C, D"
        check={<>B is the reason why a warehouse stores the finest grain it can afford. Adding up is always possible later. Taking apart never is.</>}
      />
    ),
  },
  {
    id: "cu-c1", band: 3,
    statement: <>A full table with two dimensions has 99 rows. <code>GROUP BY CUBE</code> over both gives 120 rows. How many different values do the two dimensions have, the smaller number first?</>,
    hints: [<span key="1">Write both numbers with the sizes <M>a</M> and <M>b</M>.</span>, <span key="2"><M>{r`ab = 99`}</M> and <M>{r`(a + 1)(b + 1) = 120`}</M>. Multiply the second one out.</span>],
    answer: r`9,\ \ 11`, verify: "9, 11",
    technique: "the extra rows give the sum",
    solution: (
      <Solve
        idea={<>Let the two dimensions have <M>{r`a`}</M> and <M>{r`b`}</M> values. A full table has <M>{r`ab`}</M> rows, and the cube has <M>{r`(a + 1)(b + 1)`}</M>. Two equations for two unknowns. You only need the sum and the product.</>}
        steps={[
          { do: <>The finest rows are <M>{r`ab`}</M>. With the totals it’s <M>{r`(a + 1)(b + 1)`}</M>. Write both down.</>, math: r`ab = 99, \qquad (a + 1)(b + 1) = ab + a + b + 1 = 120` },
          { do: <>Subtract the first from the second, and take away the 1. That leaves the sum.</>, math: r`a + b = 120 - 99 - 1 = 20` },
          { do: <>Two numbers with the product 99 and the sum 20.</>, math: r`9 \text{ and } 11` },
        ]}
        check={<>The cube has 21 rows more than the table: 9 totals for one dimension, 11 for the other, and the grand total. <M>{r`9 + 11 + 1 = 21`}</M>.</>}
      />
    ),
  },
  {
    id: "cu-c2", band: 3,
    statement: <>A table has 5 dimensions and 100 rows. No two rows share a value in any dimension. How many rows does <code>GROUP BY CUBE</code> over all five give?</>,
    hints: [<span key="1">Take one grouping, for example by the first dimension only. How many rows does it give here?</span>, <span key="2">Only one of the 32 groupings puts any two rows together.</span>],
    answer: r`3101`, verify: "3101",
    technique: "count for each grouping what gets merged",
    solution: (
      <Solve
        idea={<>Every row has values of its own in every dimension. So as soon as you group by at least one dimension, no two rows fall together. Only the grouping by nothing puts all of them into one row.</>}
        steps={[
          { do: <>Groupings with at least one dimension.</>, math: r`2^5 - 1 = 31` },
          { do: <>Each keeps all 100 rows. The grand total adds one.</>, math: r`31 \cdot 100 + 1 = 3101` },
        ]}
        check={<>The result is 31 times as large as the table. Compare with a completely full table of 100 values in each of 5 dimensions: there the cube is only <M>{r`1.01^5 \approx 1.05`}</M> times as large. So it’s the <strong>sparse</strong> tables whose cubes explode.</>}
      />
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
      <Solve
        idea={<>“Can be worked out” means: go up in every dimension, never down. So neither set gives the other if each is finer in one place, or if the two levels simply don’t fit into each other.</>}
        choices={[
          <>Weeks overlap the ends of months. Weeks can’t be added up to months, and months can’t be split into weeks.</>,
          <>The first is finer in the place (city), the second finer in the time (month).</>,
          <>Cities add up to regions, and the items are the same. The first gives the second.</>,
          <>Every day lies in exactly one week. So you can add up days to weeks, and the first set gives the second.</>,
        ]}
        right="A, B"
        check={<>If you need both sets of B, store the totals by city <strong>and</strong> month. From those you can climb to either. It’s the coarsest set that serves both.</>}
      />
    ),
  },
  {
    id: "cu-c4", band: 3,
    statement: <>You want all 8 groupings of <code>CUBE(a, b, c)</code>, but your database only knows <code>ROLLUP</code>. You may run it several times, with the columns in any order. How many runs do you need at least? And for all 16 groupings of four columns?</>,
    hints: [<span key="1">Which groupings does one <code>ROLLUP</code> give you? Look at their sizes.</span>, <span key="2">Each run has exactly one grouping of each size. So look for the size with the most groupings.</span>],
    answer: r`3,\ \ 6`, verify: "3, 6",
    technique: "one of each size in every run",
    solution: (
      <Solve
        idea={<>One ROLLUP gives a chain: one grouping with three columns, one with two, one with one, and the total. The bottleneck is the size of which there are the <strong>most</strong> groupings, because each run gives only one of that size.</>}
        steps={[
          { do: <>Three columns: there are <M>{r`\binom32 = 3`}</M> groupings with two columns. So at least 3 runs.</>, why: <><RowTable cols="run pair single" rows="a,b,c a,b a | b,c,a b,c b | c,a,b c,a c" /><MathBlock tight>{r`3`}</MathBlock></> },
          { do: <>Four columns: there are <M>{r`\binom42 = 6`}</M> pairs. So at least 6 runs, and 6 are enough if you arrange them well.</>, math: r`6` },
        ]}
        check={<>The first two columns of the six runs could be ab, bc, cd, da, ac and bd: all six pairs. With the right third columns, all four triples appear, and all four single columns are among the first ones. This trick was really used before databases had CUBE.</>}
      />
    ),
  },
];
