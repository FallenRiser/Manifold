import { M, MathBlock } from "@/components/Math";
import { opts } from "@/components/opts";
import { Outline, RowTable } from "@/components/dbDraw";
import type { Problem } from "@/components/Practice";

// Practice set for databases/warehouse-schemas. Recomputed in scripts/alg_cases/stars.py.
const r = String.raw;

export const WAREHOUSE_PROBLEMS: Problem[] = [
  {
    id: "wh-a1", band: 1, many: true,
    statement: <>A bookshop chain builds a star schema for its sales. Which of these columns belong in the fact table?</>,
    options: opts(<>a number that points at the shop</>, <>how many copies were sold</>, <>the name of the book&rsquo;s author</>, <>the city of the shop</>),
    verify: "A, B",
    solution: (
      <>
        <p>The fact table holds one row for each event: pointers to the dimensions (A) and what was measured (B).</p>
        <p><strong>C</strong> describes a book and <strong>D</strong> describes a shop. Both belong in dimension tables, where they&rsquo;re written once for each book or shop and not once for each sale.</p>
        <p><strong>Check:</strong> ask &ldquo;would I add this up?&rdquo; Copies, yes. Cities, no. You group by them.</p>
      </>
    ),
  },
  {
    id: "wh-a2", band: 1,
    statement: <>A fact table has one row for each day, shop and product for which something was sold. There are 30 days, 10 shops and 20 products. How many rows can it have at most? And how many does it have if only 5% of all combinations occur?</>,
    answer: r`6000,\ \ 300`, verify: "6000, 300",
    solution: (
      <>
        <MathBlock>{r`30 \cdot 10 \cdot 20 = 6000, \qquad 6000 \cdot 0.05 = 300.`}</MathBlock>
        <p><strong>Check:</strong> the three pointers together are the key, so no combination can appear twice. The dimension tables have only 60 rows together. Nearly everything in a warehouse is facts.</p>
      </>
    ),
  },
  {
    id: "wh-a3", band: 1, many: true,
    statement: <>Each part of a table reports one number, the measure for its own rows. For which measures can you get the value for the whole table from these numbers alone?</>,
    options: opts(<>the sum</>, <>the average</>, <>the largest value</>, <>the median</>),
    verify: "A, C",
    solution: (
      <>
        <p>The sum of the sums is the sum, and the largest of the largest values is the largest. That&rsquo;s what <em>distributive</em> means.</p>
        <p><strong>B</strong>: the parts (10) and (20, 20, 20) report 10 and 20. The true average is 17.5. If the second part were just (20), the reports would be the same, and the average 15.</p>
        <p><strong>D</strong>: (1, 2, 3) and (7) have the medians 2 and 7. So have (2, 2, 2) and (7). The medians of the whole are 2.5 and 2.</p>
        <p><strong>Check:</strong> the average can be saved by reporting two numbers, sum and count. For the median, no fixed handful of such totals will do.</p>
      </>
    ),
  },
  {
    id: "wh-a4", band: 1,
    statement: <>Shop A had 30 customers, who spent 20 euros on average. Shop B had 10 customers, who spent 40 on average. What did a customer spend on average in both shops together? And what would the average of the two averages be?</>,
    answer: r`25,\ \ 30`, verify: "25, 30",
    solution: (
      <>
        <MathBlock>{r`\frac{30 \cdot 20 + 10 \cdot 40}{40} = \frac{1000}{40} = 25, \qquad \frac{20 + 40}2 = 30.`}</MathBlock>
        <p>Go back to sums and counts first, then divide.</p>
        <p><strong>Check:</strong> three quarters of the customers were in the cheaper shop, so the answer is three quarters of the way from 40 down to 20.</p>
      </>
    ),
  },
  {
    id: "wh-a5", band: 1, many: true,
    statement: <>Which are typical of a data warehouse, and not of the database behind a cash desk?</>,
    options: opts(<>New rows come in batches, and old ones are hardly ever changed.</>, <>A query reads millions of rows and returns a few totals.</>, <>The tables are fully normalised, so that thousands of small changes a minute stay safe.</>, <>It keeps many years of history.</>),
    verify: "A, B, D",
    solution: (
      <>
        <p>A warehouse is there to look back. Data is loaded, say every night, and then read again and again.</p>
        <p><strong>C</strong> describes the cash desk. Every change should touch one row, so each fact is written down once. A warehouse accepts repeated text in its dimensions to save joins.</p>
        <p><strong>Check:</strong> the two jobs disturb each other. One long report would slow down every cash desk, and that&rsquo;s why the data is copied to a second place.</p>
      </>
    ),
  },
  {
    id: "wh-b1", band: 2,
    statement: <><p style={{ margin: "0 0 8px" }}>Three parts of a table report the number of their rows, the sum, and the sum of the squares. What are the mean and the standard deviation of the whole table? (Divide by <M>n</M>.)</p><RowTable cols="part* count sum squares" rows="1 2 10 58 | 2 3 12 50 | 3 5 28 232" /></>,
    answer: r`5,\ \ 3`, verify: "5, 3",
    solution: (
      <>
        <p>All three columns can be added: 10 rows, the sum 50, and the squares 340.</p>
        <MathBlock>{r`\text{mean} = \tfrac{50}{10} = 5, \qquad s^2 = \tfrac{340}{10} - 5^2 = 9, \qquad s = 3.`}</MathBlock>
        <p><strong>Check:</strong> the first part could be 3 and 7, the second 3, 4 and 5, and the third 0, 4, 6, 6 and 12. Their squared distances from 5 add up to <M>{r`8 + 5 + 77 = 90`}</M>, and <M>{r`90/10 = 9`}</M>.</p>
      </>
    ),
  },
  {
    id: "wh-b2", band: 2, many: true,
    statement: <>A fact table has one row for each day and shop. Which columns may you add up over the shops <em>and</em> over the days?</>,
    options: opts(<>units sold</>, <>units on the shelves at closing time</>, <>share of sold units that were returned, in percent</>, <>number of units that were returned</>),
    verify: "A, D",
    solution: (
      <>
        <p>A and D count events. Every event happens in one shop on one day, so no unit is counted twice.</p>
        <p><strong>B</strong> can be added over the shops, but not over the days. A shirt that hangs there all week would be counted seven times.</p>
        <p><strong>C</strong> can&rsquo;t be added at all. 5% and 10% aren&rsquo;t 15% of anything.</p>
        <p><strong>Check:</strong> C comes back from A and D, at every level: returned units divided by sold units. So store the two counts, not the percentage.</p>
      </>
    ),
  },
  {
    id: "wh-b3", band: 2,
    statement: <>Shop A took 200 euros and had costs of 150. Shop B took 800 and had costs of 400. The margin is what&rsquo;s left, as a percentage of what was taken. Find it for A, for B, and for both together.</>,
    answer: r`25,\ \ 50,\ \ 45`, verify: "25, 50, 45",
    solution: (
      <>
        <MathBlock>{r`\tfrac{50}{200} = 25\%, \qquad \tfrac{400}{800} = 50\%, \qquad \tfrac{50 + 400}{200 + 800} = 45\%.`}</MathBlock>
        <p><strong>Check:</strong> the average of 25 and 50 would be 37.5. The true margin is closer to B&rsquo;s, because B brings in four fifths of the money: <M>{r`\tfrac15 \cdot 25 + \tfrac45 \cdot 50 = 45`}</M>.</p>
      </>
    ),
  },
  {
    id: "wh-b4", band: 2,
    statement: <><p style={{ margin: "0 0 8px" }}>Here&rsquo;s a snowflake schema:</p><Outline tables={["Sales: day>Day, product>Product, shop>Shop, revenue", "Product: id*, name, category>Category", "Category: id*, name", "Shop: id*, name, city>City", "City: id*, name, region>Region", "Region: id*, name", "Day: id*, date, month>Month", "Month: id*, name, year"]} /><p style={{ margin: "8px 0 0" }}>You
      want the revenue for each region name and each year, only for the category &ldquo;tea&rdquo;. How many joins do you need? And how many in a star schema, where each dimension is a single table?</p></>,
    answer: r`7,\ \ 3`, verify: "7, 3",
    solution: (
      <>
        <p>Follow the arrows from <code>Sales</code> to each name you need:</p>
        <ul>
          <li>category name: Product, Category (2 joins)</li>
          <li>region name: Shop, City, Region (3 joins)</li>
          <li>year: Day, Month (2 joins)</li>
        </ul>
        <p>That&rsquo;s 7. In a star, the category, the region and the year stand directly in the three dimension tables, so 3.</p>
        <p><strong>Check:</strong> 8 tables are 7 joins, and this query needs every one of them.</p>
      </>
    ),
  },
  {
    id: "wh-b5", band: 2, many: true,
    statement: <>Each shop reports how many <em>different</em> customers it had this year. Which are always true for the number of different customers of the whole chain?</>,
    options: opts(<>It&rsquo;s at most the sum of the reports.</>, <>It&rsquo;s at least as large as the largest report.</>, <>It equals the sum if every customer goes to one shop only.</>, <>It can be worked out from the reports and the number of shops.</>),
    verify: "A, B, C",
    solution: (
      <>
        <p>A: in the sum everybody is counted at least once, and some several times. B: the customers of the largest shop are all customers of the chain. C: then nobody is counted twice.</p>
        <p><strong>D</strong>: two shops report 3 each. If they&rsquo;re the same three people, the answer is 3, and if they&rsquo;re all different it&rsquo;s 6.</p>
        <p><strong>Check:</strong> A and B are the two ends of what&rsquo;s possible, 3 and 6 in this example. Everything between them can happen too.</p>
      </>
    ),
  },
  {
    id: "wh-b6", band: 2,
    statement: <>One part of a table holds 1, 5 and 6. Another one holds 2, 3, 100, 101 and 102. What are their medians, and what&rsquo;s the median of all eight values?</>,
    answer: r`5,\ \ 100,\ \ 5.5`, verify: "5, 100, 5.5",
    solution: (
      <>
        <p>The middle of the first is 5, and the middle of the second is 100. All together, sorted: 1, 2, 3, 5, 6, 100, 101, 102. The two in the middle are 5 and 6, so the median is 5.5.</p>
        <p><strong>Check:</strong> the medians 5 and 100, even with the sizes 3 and 5, give no hint that the answer is 5.5. If 2 and 3 had been 98 and 99, the reports would be the same, and the median 98.5.</p>
      </>
    ),
  },
  {
    id: "wh-b7", band: 2,
    statement: <>A chain has 100 shops. On a normal day its receipts have 1,500,000 lines in all, and each shop sells 2,000 different products. You store one row for each day, shop and product instead of one for each line. How many rows is that a day? By what factor did the table
      shrink?</>,
    answer: r`200{,}000,\ \ 7.5`, verify: "200000, 7.5",
    solution: (
      <>
        <MathBlock>{r`100 \cdot 2000 = 200{,}000, \qquad \frac{1{,}500{,}000}{200{,}000} = 7.5.`}</MathBlock>
        <p><strong>Check:</strong> 7.5 is how often a product is sold in a shop on a day, on average. The price of the smaller table: you can never again ask which products were bought <em>together</em>. That&rsquo;s why you choose the finest
          grain you can afford.</p>
      </>
    ),
  },
  {
    id: "wh-b8", band: 2, many: true,
    statement: <>Which are true?</>,
    options: opts(<>In a star schema, dimension tables are often not in third normal form.</>, <>A snowflake schema needs fewer joins than a star.</>, <>Two fact tables that share dimension tables form a constellation.</>, <>In a star schema, each dimension table has a foreign key to the fact table.</>),
    verify: "A, C",
    solution: (
      <>
        <p>A: a product table with <code>category</code> and <code>department</code> in it repeats the department for every product of a category. That&rsquo;s a dependency through another column, and a star accepts it on purpose. C is the definition.</p>
        <p><strong>B</strong>: it&rsquo;s the other way round. A snowflake splits the dimensions, and each split has to be joined again.</p>
        <p><strong>D</strong>: the arrows point outwards. Each sale has one product, but a product has many sales, so the pointer must stand in the fact table.</p>
        <p><strong>Check:</strong> draw the arrows. In a star they all start in the middle.</p>
      </>
    ),
  },
  {
    id: "wh-c1", band: 3,
    statement: <>Two shops had 40 customers together. The average spending was 20 in the first, 40 in the second, and 25 overall. How many customers did each have, the first one first?</>,
    hints: [<span key="1">The overall average is a point between 20 and 40. What decides where it lies?</span>, <span key="2">It&rsquo;s a quarter of the way from 20 to 40. So the second shop has a quarter of the customers.</span>],
    answer: r`30,\ \ 10`, verify: "30, 10",
    technique: "a weighted average divides the distance",
    solution: (
      <>
        <p>25 is 5 away from 20 and 15 away from 40. The average lies closer to the larger group, in exactly that ratio: 3 to 1. So 30 and 10.</p>
        <p><strong>Check:</strong> <M>{r`30 \cdot 20 + 10 \cdot 40 = 1000 = 40 \cdot 25`}</M>. Two equations would do it too, but the picture is faster.</p>
      </>
    ),
  },
  {
    id: "wh-c2", band: 3,
    statement: <>In each of two shops, all baskets cost the same, but the two prices differ. The standard deviation of all baskets together is 5. How far apart are the two prices if both shops sold equally many baskets? And if one of them sold four times as many as the other?</>,
    hints: [<span key="1">Nothing varies inside the shops. Move the scale so that one price is 0, and call the other <M>d</M>.</span>, <span key="2">If the share <M>p</M> of the baskets costs <M>d</M> and the rest 0, the mean is <M>{r`pd`}</M> and the mean of the squares <M>{r`pd^2`}</M>.</span>],
    answer: r`10,\ \ 12.5`, verify: "10, 12.5",
    technique: "what lies between the groups counts too",
    solution: (
      <>
        <MathBlock>{r`s^2 = pd^2 - (pd)^2 = p(1 - p)\,d^2 = 25.`}</MathBlock>
        <p>For <M>{r`p = \tfrac12`}</M> that&rsquo;s <M>{r`d^2/4 = 25`}</M>, so <M>{r`d = 10`}</M>. For <M>{r`p = \tfrac15`}</M> it&rsquo;s <M>{r`\tfrac4{25}d^2 = 25`}</M>, so <M>{r`d = 5 \cdot \tfrac52 = 12.5`}</M>.</p>
        <p><strong>Check:</strong> both shops report a standard deviation of 0, and the whole has 5. So standard deviations can&rsquo;t be averaged. They need the means as well.</p>
      </>
    ),
  },
  {
    id: "wh-c3", band: 3, many: true,
    statement: <>You keep only one measure of a column, and the number of its rows. Now a row is deleted, and you know its value. Which measures can you always correct without looking at the table again?</>,
    hints: [<span key="1">For a new row, three of these four are easy. Is taking a row away the same thing?</span>, <span key="2">Suppose the deleted value was the largest one. What&rsquo;s the largest now?</span>],
    options: opts(<>the sum</>, <>the largest value</>, <>the average</>, <>the median</>),
    verify: "A, C",
    technique: "easy to add isn't always easy to take away",
    solution: (
      <>
        <p>A: subtract the value. C: turn the average back into a sum, subtract, and divide by one row less.</p>
        <p><strong>B</strong>: 3, 8, 9 and 3, 4, 9 both have the largest value 9. Delete the 9, and it&rsquo;s 8 in one and 4 in the other. Nothing you kept tells you which.</p>
        <p><strong>D</strong>: 1, 5, 9 and 4, 5, 9 both have the median 5. Delete the 9, and the medians are 3 and 4.5.</p>
        <p><strong>Check:</strong> so there are two questions about a measure. The largest value is distributive when tables are <em>put together</em>. For corrections, sums and counts are better, because they can be undone.</p>
      </>
    ),
  },
  {
    id: "wh-c4", band: 3,
    statement: <>A table with two columns <M>x</M> and <M>y</M> is spread over 1,000 machines. You want the least squares line, with the slope <M>{r`\frac{n\sum xy - \sum x\sum y}{n\sum x^2 - (\sum x)^2}`}</M>. How many numbers does each machine have to report? And how many if you also want
      the correlation of <M>x</M> and <M>y</M>?</>,
    hints: [<span key="1">Don&rsquo;t think about slopes on each machine. Which sums stand in the formula?</span>, <span key="2">Every sum over the whole table is the sum of the machines&rsquo; sums. For the correlation you need the spread of <M>y</M> as well.</span>],
    answer: r`5,\ \ 6`, verify: "5, 6",
    technique: "count the sums in the formula",
    solution: (
      <>
        <p>The formula uses <M>n</M>, <M>{r`\sum x`}</M>, <M>{r`\sum y`}</M>, <M>{r`\sum xy`}</M> and <M>{r`\sum x^2`}</M>. All five can be added up over the machines.</p>
        <p>The correlation divides by both standard deviations, so it also needs <M>{r`\sum y^2`}</M>. That&rsquo;s 6.</p>
        <p><strong>Check:</strong> the slope is an algebraic measure: a formula of a fixed number of sums, however many rows there are. The average of 1,000 separate slopes would be something else, and usually wrong.</p>
      </>
    ),
  },
];
