import { Solve } from "@/components/Solve";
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
      <Solve
        idea={<>A <strong>star schema</strong> has one <strong>fact table</strong> in the middle: one row for each event, with pointers and with what was <strong>measured</strong>. Around it stand the <strong>dimension tables</strong>: they describe the shop, the book, the day. The test: would you add it up, or group by it?</>}
        choices={[
          <>A pointer to a dimension. That’s how the fact table is linked.</>,
          <>The number of copies is something you measure for each sale, and you want to add it up later. Such numbers are what a fact table is for.</>,
          <>It describes the book. It belongs in the dimension for books.</>,
          <>It describes the shop. It belongs in the dimension for shops.</>,
        ]}
        right="A, B"
        check={<>Imagine a million sales and 50 shops. In the fact table, the city would be written a million times, in the dimension 50 times. That’s the reason for the split.</>}
      />
    ),
  },
  {
    id: "wh-a2", band: 1,
    statement: <>A fact table has one row for each day, shop and product for which something was sold. There are 30 days, 10 shops and 20 products. How many rows can it have at most? And how many does it have if only 5% of all combinations occur?</>,
    answer: r`6000,\ \ 300`, verify: "6000, 300",
    solution: (
      <Solve
        idea={<>One row for each combination that occurs. At most, every day meets every shop and every product, so multiply. Then take the share that really happens.</>}
        steps={[
          { do: <>If every combination happened, there’d be this many rows.</>, math: r`30 \cdot 10 \cdot 20 = 6000` },
          { do: <>But only 5% of them really happen.</>, math: r`6000 \cdot 0.05 = 300` },
        ]}
        check={<>The three pointers together are the key, so no combination appears twice. The dimension tables have only <M>{r`30 + 10 + 20 = 60`}</M> rows. In a real warehouse there are millions of facts and a few thousand descriptions.</>}
      />
    ),
  },
  {
    id: "wh-a3", band: 1, many: true,
    statement: <>Each part of a table reports one number, the measure for its own rows. For which measures can you get the value for the whole table from these numbers alone?</>,
    options: opts(<>the sum</>, <>the average</>, <>the largest value</>, <>the median</>),
    verify: "A, C",
    solution: (
      <Solve
        idea={<>Can you get the total from the <strong>parts’ results</strong> alone? If so, the measure is called <strong>distributive</strong>. To show that a measure isn’t, find two tables whose parts report the same and whose totals differ.</>}
        choices={[
          <>Add the sums of the parts. Every row is in exactly one part, so it’s counted exactly once.</>,
          <>The parts (10) and (20, 20, 20) report 10 and 20, and the true average is 17.5. The parts (10) and (20) report the same, and it’s 15.</>,
          <>The largest value of the whole table is the largest value of some part. So take the largest of the reported numbers.</>,
          <>(1, 2, 3) and (7) report 2 and 7, with the median 2.5 in all. (2, 2, 2) and (7) report the same, with the median 2.</>,
        ]}
        right="A, C"
        check={<>The average can be rescued: let each part report <strong>two</strong> numbers, sum and count. For the median no fixed handful of numbers will do.</>}
      />
    ),
  },
  {
    id: "wh-a4", band: 1,
    statement: <>Shop A had 30 customers, who spent 20 euros on average. Shop B had 10 customers, who spent 40 on average. What did a customer spend on average in both shops together? And what would the average of the two averages be?</>,
    answer: r`25,\ \ 30`, verify: "25, 30",
    solution: (
      <Solve
        idea={<>The average for both shops is all the money divided by all the customers. So go back from the averages to the sums first. Averaging the averages would treat both shops as equally large.</>}
        steps={[
          { do: <>To get the true average, first go back to the money: average times number of customers.</>, math: r`30 \cdot 20 + 10 \cdot 40 = 600 + 400 = 1000` },
          { do: <>Now divide all the money by all the customers.</>, math: r`\frac{1000}{30 + 10} = 25` },
          { do: <>The average of the averages.</>, math: r`\frac{20 + 40}{2} = 30` },
        ]}
        check={<>Three quarters of the customers were in the cheaper shop. So the true average lies three quarters of the way from 40 down to 20: that’s 25.</>}
      />
    ),
  },
  {
    id: "wh-a5", band: 1, many: true,
    statement: <>Which are typical of a data warehouse, and not of the database behind a cash desk?</>,
    options: opts(<>New rows come in batches, and old ones are hardly ever changed.</>, <>A query reads millions of rows and returns a few totals.</>, <>The tables are fully normalised, so that thousands of small changes a minute stay safe.</>, <>It keeps many years of history.</>),
    verify: "A, B, D",
    solution: (
      <Solve
        idea={<>Two very different jobs. The <strong>cash desk</strong> makes thousands of small changes a minute, each to one row. The <strong>warehouse</strong> looks back: it’s loaded now and then, and read in large pieces. Ask for each sentence which job it helps.</>}
        choices={[
          <>Loaded in batches, say every night. History doesn’t change.</>,
          <>“Revenue by region and year” reads millions of rows and returns a few numbers.</>,
          <>That’s the cash desk. If each fact stands in one place, a change touches one row.</>,
          <>A warehouse is there to compare this year with earlier ones. So it keeps the old rows and doesn’t overwrite them.</>,
        ]}
        right="A, B, D"
        check={<>Why two copies at all? One long report would slow down every cash desk. So the data is copied to a second place and arranged there for reading. A warehouse accepts repeated text, because it saves joins.</>}
      />
    ),
  },
  {
    id: "wh-b1", band: 2,
    statement: <><p style={{ margin: "0 0 8px" }}>Three parts of a table report the number of their rows, the sum, and the sum of the squares. What are the mean and the standard deviation of the whole table? (Divide by <M>n</M>.)</p><RowTable cols="part* count sum squares" rows="1 2 10 58 | 2 3 12 50 | 3 5 28 232" /></>,
    answer: r`5,\ \ 3`, verify: "5, 3",
    solution: (
      <Solve
        idea={<>Counts, sums and sums of <strong>squares</strong> can simply be added. And from these three you get the mean and the standard deviation of the whole: the variance is “mean of the squares minus square of the mean”.</>}
        steps={[
          { do: <>Counts, sums and sums of squares may simply be added.</>, math: r`n = 2 + 3 + 5 = 10, \qquad 10 + 12 + 28 = 50, \qquad 58 + 50 + 232 = 340` },
          { do: <>The mean is the total sum divided by the total number.</>, math: r`\frac{50}{10} = 5` },
          { do: <>The variance, and its root.</>, math: r`s^2 = \frac{340}{10} - 5^2 = 34 - 25 = 9 \quad\Rightarrow\quad s = 3` },
        ]}
        check={<>Rows that fit: 3, 7 and 3, 4, 5 and 0, 4, 6, 6, 12. Their squared distances from 5 are <M>{r`8 + 5 + 77 = 90`}</M>, and <M>{r`90/10 = 9`}</M>. So three numbers for each part are enough, however long the parts are.</>}
      />
    ),
  },
  {
    id: "wh-b2", band: 2, many: true,
    statement: <>A fact table has one row for each day and shop. Which columns may you add up over the shops <em>and</em> over the days?</>,
    options: opts(<>units sold</>, <>units on the shelves at closing time</>, <>share of sold units that were returned, in percent</>, <>number of units that were returned</>),
    verify: "A, D",
    solution: (
      <Solve
        idea={<>You may add up numbers that count <strong>events</strong>: each event happens in one shop on one day, so nothing is counted twice. A <strong>stock</strong> is a state, not an event: it’s there again the next day. And percentages can’t be added at all.</>}
        choices={[
          <>Each sold unit is one event: it happens once, in one shop, on one day. So nothing is counted twice when you add.</>,
          <>You can add the shelves of all shops. But over the days, a shirt that hangs there all week would be counted seven times.</>,
          <>If one shop has 5% and another 10%, the two together don’t have 15%. The true share lies somewhere between them and depends on how much each shop sold.</>,
          <>Each returned unit is one event as well, with one day and one shop. So you may add these numbers in both directions.</>,
        ]}
        right="A, D"
        check={<>You can still get C at every level: returned units divided by sold units. So store the two counts, D and A, and not the percentage.</>}
      />
    ),
  },
  {
    id: "wh-b3", band: 2,
    statement: <>Shop A took 200 euros and had costs of 150. Shop B took 800 and had costs of 400. The margin is what&rsquo;s left, as a percentage of what was taken. Find it for A, for B, and for both together.</>,
    answer: r`25,\ \ 50,\ \ 45`, verify: "25, 50, 45",
    solution: (
      <Solve
        idea={<>A <strong>margin</strong> is a share: what’s left, divided by what was taken. For both shops together, add what’s left and add what was taken, and only then divide.</>}
        steps={[
          { do: <>For shop A, divide the profit by the sales.</>, math: r`\frac{200 - 150}{200} = \frac{50}{200} = 25\%` },
          { do: <>For shop B, do the same.</>, math: r`\frac{800 - 400}{800} = \frac{400}{800} = 50\%` },
          { do: <>For both together, first add up profits and sales, and only then divide.</>, math: r`\frac{50 + 400}{200 + 800} = \frac{450}{1000} = 45\%` },
        ]}
        check={<>The average of 25 and 50 would be 37.5, and that’s wrong. B brings in four fifths of the money, so it counts four times as much: <M>{r`\frac15 \cdot 25 + \frac45 \cdot 50 = 5 + 40 = 45`}</M>.</>}
      />
    ),
  },
  {
    id: "wh-b4", band: 2,
    statement: <><p style={{ margin: "0 0 8px" }}>Here&rsquo;s a snowflake schema:</p><Outline tables={["Sales: day>Day, product>Product, shop>Shop, revenue", "Product: id*, name, category>Category", "Category: id*, name", "Shop: id*, name, city>City", "City: id*, name, region>Region", "Region: id*, name", "Day: id*, date, month>Month", "Month: id*, name, year"]} /><p style={{ margin: "8px 0 0" }}>You
      want the revenue for each region name and each year, only for the category &ldquo;tea&rdquo;. How many joins do you need? And how many in a star schema, where each dimension is a single table?</p></>,
    answer: r`7,\ \ 3`, verify: "7, 3",
    solution: (
      <Solve
        idea={<>In a <strong>snowflake</strong> the dimensions are split up further, so you walk along several tables to reach a name. Each step along an arrow is one join. In a <strong>star</strong> everything about a dimension stands in one table.</>}
        steps={[
          { do: <>From Sales to each name you need.</>, why: <><RowTable cols="needed way joins" rows="category Product,_Category 2 | region Shop,_City,_Region 3 | year Day,_Month 2" /><MathBlock tight>{r`2 + 3 + 2 = 7`}</MathBlock></> },
          { do: <>In a star, one table for each of the three dimensions.</>, math: r`3` },
        ]}
        check={<>Count tables: Sales and 7 others are 8 tables, and connecting 8 tables takes 7 joins. This query needs every one of them. That’s the price of a snowflake, and what you get is that each name is stored once.</>}
      />
    ),
  },
  {
    id: "wh-b5", band: 2, many: true,
    statement: <>Each shop reports how many <em>different</em> customers it had this year. Which are always true for the number of different customers of the whole chain?</>,
    options: opts(<>It&rsquo;s at most the sum of the reports.</>, <>It&rsquo;s at least as large as the largest report.</>, <>It equals the sum if every customer goes to one shop only.</>, <>It can be worked out from the reports and the number of shops.</>),
    verify: "A, B, C",
    solution: (
      <Solve
        idea={<>“Different customers” can’t be added: whoever goes to two shops is in both reports. But you can say between which limits the truth lies. Think of the smallest and the largest possible overlap.</>}
        choices={[
          <>In the sum everybody is counted at least once. So the truth can’t be larger.</>,
          <>The customers of the largest shop are all customers of the chain.</>,
          <>The sum counts somebody twice only if they show up in two reports. If everybody goes to one shop only, that never happens, and the sum is right.</>,
          <>Two shops report 3 each. If they’re the same three people it’s 3, and if they’re all different it’s 6. The reports can’t tell.</>,
        ]}
        right="A, B, C"
        check={<>In the example of D, the limits from A and B are 6 and 3. Everything between them can happen as well: with one common customer it’s 5.</>}
      />
    ),
  },
  {
    id: "wh-b6", band: 2,
    statement: <>One part of a table holds 1, 5 and 6. Another one holds 2, 3, 100, 101 and 102. What are their medians, and what&rsquo;s the median of all eight values?</>,
    answer: r`5,\ \ 100,\ \ 5.5`, verify: "5, 100, 5.5",
    solution: (
      <Solve
        idea={<>The <strong>median</strong> is the middle of the sorted values, or halfway between the two middle ones. From the medians of the parts you can’t work out the median of the whole. This question shows how far off you’d be.</>}
        steps={[
          { do: <>The parts are sorted already. Take the middle of each.</>, math: r`1, \mathbf{5}, 6 \qquad\qquad 2, 3, \mathbf{100}, 101, 102` },
          { do: <>For the true median, all eight values have to be sorted together.</>, math: r`1, \ 2, \ 3, \ \mathbf{5}, \ \mathbf{6}, \ 100, \ 101, \ 102` },
          { do: <>Halfway between the fourth and the fifth.</>, math: r`\frac{5 + 6}{2} = 5.5` },
        ]}
        check={<>Change 2 and 3 into 98 and 99. Both parts still report 5 and 100, but now the whole has the median <M>{r`(98 + 99)/2 = 98.5`}</M>. So the reports 5 and 100 say almost nothing.</>}
      />
    ),
  },
  {
    id: "wh-b7", band: 2,
    statement: <>A chain has 100 shops. On a normal day its receipts have 1,500,000 lines in all, and each shop sells 2,000 different products. You store one row for each day, shop and product instead of one for each line. How many rows is that a day? By what factor did the table
      shrink?</>,
    answer: r`200{,}000,\ \ 7.5`, verify: "200000, 7.5",
    solution: (
      <Solve
        idea={<>The <strong>grain</strong> of a fact table says what one row stands for. Here you go from “one receipt line” to “one product in one shop on one day”. So all lines with the same product, shop and day fall together.</>}
        steps={[
          { do: <>Each of the 100 shops sells about 2,000 different things a day, and each is one row.</>, math: r`100 \cdot 2000 = 200000` },
          { do: <>The receipts have 1,500,000 lines a day. Divide by the new number of rows, and you have the factor.</>, math: r`\frac{1500000}{200000} = 7.5` },
        ]}
        check={<>7.5 is also how often a product is sold in a shop on a day, on average. The price for the smaller table: you can never again ask which products were bought <strong>together</strong>. So choose the finest grain you can afford.</>}
      />
    ),
  },
  {
    id: "wh-b8", band: 2, many: true,
    statement: <>Which are true?</>,
    options: opts(<>In a star schema, dimension tables are often not in third normal form.</>, <>A snowflake schema needs fewer joins than a star.</>, <>Two fact tables that share dimension tables form a constellation.</>, <>In a star schema, each dimension table has a foreign key to the fact table.</>),
    verify: "A, C",
    solution: (
      <Solve
        idea={<>Picture the star: the fact table in the middle, arrows to the dimensions. A snowflake is a star whose dimensions are split up further. Several stars that share dimensions form a constellation.</>}
        choices={[
          <>A product table with <code>category</code> and <code>department</code> repeats the department for each product. That breaks third form, and a star accepts it on purpose.</>,
          <>It’s the other way round. A snowflake splits the dimension tables further, and each extra table has to be joined again.</>,
          <>That’s how a constellation is defined: several stars that share some of their dimension tables, for example the calendar.</>,
          <>A product has many sales, so its row can’t point at one of them. The pointer stands in the fact table.</>,
        ]}
        right="A, C"
        check={<>Draw the arrows. In a star they all <strong>start</strong> in the middle. For D, ask as always: on which side does each row have only one partner?</>}
      />
    ),
  },
  {
    id: "wh-c1", band: 3,
    statement: <>Two shops had 40 customers together. The average spending was 20 in the first, 40 in the second, and 25 overall. How many customers did each have, the first one first?</>,
    hints: [<span key="1">The overall average is a point between 20 and 40. What decides where it lies?</span>, <span key="2">It&rsquo;s a quarter of the way from 20 to 40. So the second shop has a quarter of the customers.</span>],
    answer: r`30,\ \ 10`, verify: "30, 10",
    technique: "a weighted average divides the distance",
    solution: (
      <Solve
        idea={<>The overall average lies between the two averages, and <strong>closer to the larger group</strong>. More exactly: the distances are in the opposite ratio to the sizes. Like a seesaw, where the heavier child sits nearer to the middle.</>}
        steps={[
          { do: <>The average 25 lies nearer to the 20. Measure its distance from both.</>, math: r`25 - 20 = 5, \qquad 40 - 25 = 15` },
          { do: <>So the first group is 3 times as large as the second.</>, math: r`15 : 5 = 3 : 1` },
          { do: <>Share 40 customers in this ratio.</>, math: r`30 \text{ and } 10` },
        ]}
        check={<>All the money: <M>{r`30 \cdot 20 + 10 \cdot 40 = 1000`}</M>, and <M>{r`1000/40 = 25`}</M>. With two equations, <M>{r`a + b = 40`}</M> and <M>{r`20a + 40b = 1000`}</M>, you get the same.</>}
      />
    ),
  },
  {
    id: "wh-c2", band: 3,
    statement: <>In each of two shops, all baskets cost the same, but the two prices differ. The standard deviation of all baskets together is 5. How far apart are the two prices if both shops sold equally many baskets? And if one of them sold four times as many as the other?</>,
    hints: [<span key="1">Nothing varies inside the shops. Move the scale so that one price is 0, and call the other <M>d</M>.</span>, <span key="2">If the share <M>p</M> of the baskets costs <M>d</M> and the rest 0, the mean is <M>{r`pd`}</M> and the mean of the squares <M>{r`pd^2`}</M>.</span>],
    answer: r`10,\ \ 12.5`, verify: "10, 12.5",
    technique: "what lies between the groups counts too",
    solution: (
      <Solve
        idea={<>Within each shop nothing varies. All the spread comes from the <strong>difference of the two prices</strong>. Call the difference <M>{r`d`}</M>, and let a share <M>{r`p`}</M> of the baskets come from the dearer shop. Measure prices from the cheaper one: so they’re 0 and <M>{r`d`}</M>.</>}
        steps={[
          { do: <>The mean, and the mean of the squares.</>, math: r`pd, \qquad pd^2` },
          { do: <>The variance is the second minus the square of the first.</>, math: r`s^2 = pd^2 - (pd)^2 = p(1 - p)d^2 = 25` },
          { do: <>Equally many: <M>{r`p = \frac12`}</M>.</>, math: r`\frac14 d^2 = 25 \quad\Rightarrow\quad d = 10` },
          { do: <>Four times as many: <M>{r`p = \frac15`}</M>.</>, math: r`\frac{4}{25} d^2 = 25 \quad\Rightarrow\quad d^2 = \frac{625}{4} \quad\Rightarrow\quad d = 12.5` },
        ]}
        check={<>In the first case every basket lies exactly 5 from the middle. Fine. And with <M>{r`p = \frac45`}</M> you’d get the same as with <M>{r`\frac15`}</M>, so it doesn’t matter which shop is the larger. Both shops report a spread of 0, and the whole has 5: standard deviations can’t be averaged.</>}
      />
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
      <Solve
        idea={<>Adding a row is easy for many measures. <strong>Taking one away</strong> is harder: can you undo it? For a sum yes. For a largest value you’d have to know the second largest. To show that it fails, find two columns with the same stored numbers and different answers.</>}
        choices={[
          <>Take the value of the deleted row away from the old sum. You don’t need to see any other row for that.</>,
          <>3, 8, 9 and 3, 4, 9 both have the largest value 9. Delete the 9, and it’s 8 in one and 4 in the other.</>,
          <>Average times number gives the sum. Subtract the value, and divide by one row less.</>,
          <>1, 5, 9 and 4, 5, 9 both have the median 5. Delete the 9, and the medians are 3 and 4.5.</>,
        ]}
        right="A, C"
        check={<>So there are two questions about a measure: can parts be <strong>put together</strong>, and can a row be <strong>taken out</strong>? The largest value passes the first and fails the second. Sum and count pass both.</>}
      />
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
      <Solve
        idea={<>The formula looks complicated, but it’s built from a few <strong>sums</strong>. Sums can be added up over the machines. So list the different ones. Then see what the correlation needs in addition.</>}
        steps={[
          { do: <>In the slope: the number of rows, and four sums.</>, math: r`n, \quad \sum x, \quad \sum y, \quad \sum xy, \quad \sum x^2`, why: <><MathBlock tight>{r`5`}</MathBlock></> },
          { do: <>The correlation divides by the spread of <M>{r`x`}</M> <strong>and</strong> of <M>{r`y`}</M>. So it also needs</>, math: r`\sum y^2`, why: <><MathBlock tight>{r`5 + 1 = 6`}</MathBlock></> },
        ]}
        check={<>Six numbers from each machine, whether it holds a hundred rows or a billion. The average of 1,000 separate slopes would be something else, and usually wrong.</>}
      />
    ),
  },
];
