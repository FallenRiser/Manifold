import Link from "next/link";
import { M, MathBlock } from "@/components/Math";
import { LessonHeader, Callout, Proof, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { PredictPrompt } from "@/components/PredictPrompt";
import { Worked } from "@/components/Worked";
import { Practice } from "@/components/Practice";
import { Outline, RowTable } from "@/components/dbDraw";
import { MeasureMergeLab } from "@/components/labs/MeasureMergeLab";
import { DATABASE_SETUP } from "@/lib/runtimeSetup";
import { WAREHOUSE_PROBLEMS } from "@/content/databases/warehouse";

export const metadata = {
  title: "Warehouse schemas and measures — Manifold",
  description:
    "Facts in the middle, dimensions around them. Star, snowflake and constellation, what separates a warehouse from a cash desk's database, and which totals can be built from smaller totals: distributive, algebraic and holistic measures, additive or not. A lab, four worked examples and a graded problem set.",
};

const SKY = "var(--c-metrics)";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const cell: React.CSSProperties = { textAlign: "left", padding: "7px 14px 7px 0", borderBottom: "1px solid var(--border)", verticalAlign: "top" };
const head: React.CSSProperties = { ...cell, borderBottom: "1.5px solid var(--border-strong)" };
const r = String.raw;

// Three small plans. A filled square is a fact table, an open one a dimension table, and a line is a foreign key.
type Plan = { name: string; note: string; facts: [number, number][]; dims: [number, number][]; lines: [number, number, number, number][] };
const PLANS: Plan[] = [
  { name: "star", note: "one table for each dimension", facts: [[80, 55]], dims: [[22, 20], [138, 20], [22, 90], [138, 90]], lines: [[80, 55, 22, 20], [80, 55, 138, 20], [80, 55, 22, 90], [80, 55, 138, 90]] },
  { name: "snowflake", note: "the dimensions are split up again", facts: [[80, 55]], dims: [[50, 25], [110, 25], [50, 85], [110, 85], [18, 14], [142, 14], [142, 55], [18, 96]], lines: [[80, 55, 50, 25], [80, 55, 110, 25], [80, 55, 50, 85], [80, 55, 110, 85], [50, 25, 18, 14], [110, 25, 142, 14], [110, 25, 142, 55], [50, 85, 18, 96]] },
  { name: "constellation", note: "two fact tables share dimensions", facts: [[52, 55], [108, 55]], dims: [[80, 16], [80, 94], [16, 55], [144, 55]], lines: [[52, 55, 80, 16], [108, 55, 80, 16], [52, 55, 80, 94], [108, 55, 80, 94], [52, 55, 16, 55], [108, 55, 144, 55]] },
];
function PlanFig() {
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: "14px 28px", margin: "1.1rem 0 1.3rem" }}>
      {PLANS.map((p) => (
        <figure key={p.name} style={{ margin: 0, flex: "0 0 160px" }}>
          <svg viewBox="0 0 160 110" role="img" aria-label={`${p.name}: ${p.facts.length} fact table${p.facts.length > 1 ? "s" : ""} and ${p.dims.length} dimension tables, ${p.note}`} style={{ display: "block", width: 160, height: 110 }}>
            {p.lines.map((l, i) => <line key={i} x1={l[0]} y1={l[1]} x2={l[2]} y2={l[3]} stroke="var(--border-strong)" strokeWidth={1.6} />)}
            {p.dims.map(([x, y], i) => <rect key={i} x={x - 11} y={y - 8} width={22} height={16} rx={3} fill="var(--surface)" stroke="var(--mark-metrics)" strokeWidth={1.8} />)}
            {p.facts.map(([x, y], i) => <rect key={i} x={x - 14} y={y - 13} width={28} height={26} rx={4} fill="var(--mark-neural)" />)}
          </svg>
          <figcaption style={{ fontSize: 13.5, lineHeight: 1.4, marginTop: 5, color: "var(--muted)" }}><b style={{ color: "var(--ink)" }}>{p.name}</b><br />{p.note}</figcaption>
        </figure>
      ))}
    </div>
  );
}

const TWO: [string, string, string][] = [
  ["what for", "run the business: sell, book, pay", "understand it: compare, report, train models"],
  ["a typical query", "a few rows, found by a key", "millions of rows, a few totals"],
  ["changes", "many small ones, all day", "large loads, say every night. Old rows stay"],
  ["data", "as it is now", "years of history, from several sources"],
  ["design", "normalised, each fact once", "facts and dimensions, with repeated text"],
  ["often called", "OLTP, transaction processing", "OLAP, analytical processing"],
];

export default function WarehousePage() {
  return (
    <article>
      <LessonHeader
        chips={["Databases", "Core idea"]}
        title={<>Warehouse schemas and measures</>}
        intro={<>In one shop, a basket costs 20 euros on average, in the other 40. Your boss wants one number for both. Is it 30? Nobody can say, and more shops won&rsquo;t help.</>}
      />

      <div className="lesson">
        <h2>Facts in the middle, dimensions around them</h2>
        <p>
          A <strong>data warehouse</strong> is a second database, built only for questions such as &ldquo;how much tea did we sell in each city last spring?&rdquo;. Every such question has the same shape: add something up, grouped by something.
          So the tables get that shape too:
        </p>
        <Outline tables={["Sales: day>Day, product>Product, shop>Shop, units, revenue", "Day: id*, date, month, quarter, year", "Product: id*, name, category, department", "Shop: id*, name, city, region"]} />
        <ul>
          <li>The <strong>fact table</strong> has one row for each thing that happened. It holds pointers and <strong>measures</strong>, the numbers you add up. It&rsquo;s long and narrow, and nearly all of the data is in it.</li>
          <li>A <strong>dimension table</strong> says who, what, where or when. It holds the words you group and filter by. It&rsquo;s short and wide.</li>
        </ul>
        <p>
          Before anything else, decide what <em>one row</em> of the fact table stands for. That&rsquo;s its <strong>grain</strong>. Here it&rsquo;s one day, one product and one shop. The three pointers together are the key, so there are at most (days
          × products × shops) rows, and usually far fewer. You can always add up a fine grain. You can never split a coarse one.
        </p>

        <h3>Three plans</h3>
        <PlanFig />
        <ul>
          <li><strong>Star:</strong> each dimension is one table. <code>Product</code> repeats the department for every product of a category, so it isn&rsquo;t in <Link href="/learn/databases/normal-forms" style={link}>third normal form</Link>. That&rsquo;s accepted, because every query needs only one join for each dimension.</li>
          <li><strong>Snowflake:</strong> the dimensions are normalised, with <code>Category</code> and <code>Department</code> as tables of their own. Less repeated text, more joins. The room it saves is tiny next to the facts.</li>
          <li><strong>Constellation</strong> (or galaxy): several fact tables, such as sales and deliveries, use the same dimension tables. So you can compare them by month or by shop.</li>
        </ul>

        <h3>Why not use the database that&rsquo;s already there?</h3>
        <p>Because the two jobs pull in opposite directions:</p>
        <div style={{ overflowX: "auto", overflowY: "hidden", margin: "1.2rem 0" }}>
          <table style={{ borderCollapse: "collapse", fontSize: 14.5, minWidth: 540 }}>
            <thead><tr>{["", "at the cash desk", "in the warehouse"].map((h) => <th key={h} style={head}>{h}</th>)}</tr></thead>
            <tbody>{TWO.map((row) => <tr key={row[0]}>{row.map((c, i) => <td key={i} style={i ? cell : { ...cell, fontWeight: 650 }}>{c}</td>)}</tr>)}</tbody>
          </table>
        </div>
        <p>
          On the way over, data is taken out of its sources, cleaned and brought to one form, and loaded. That&rsquo;s called ETL: extract, transform, load. A small warehouse for a single department is a <em>data mart</em>.
        </p>

        <h2>Which totals can be built from smaller totals?</h2>
        <p>
          The fact table has a billion rows, on many machines, and nobody wants to read all of it for each question. So you store totals for each day and shop, and build the larger ones from those. That works for some measures and fails for others.
        </p>

        <PredictPrompt
          accent={SKY}
          prompt={<>Shop 1 has 3 baskets and shop 2 has 5. Each shop reports only its median. Can you work out the median of all 8 baskets?</>}
          options={["Yes, take the average of the two medians", "Yes, if the shops also report how many baskets they had", "No, not even then", "Only if both shops have equally many"]}
          nudge="Locked in. Try it in the lab with “median”."
        />

        <LabFrame
          accent={SKY}
          tryThis={<>Start with the average, and move the basket. Do the two reports give the right answer? Then let the shops report sum and count instead. At last choose the median, and move the basket again. Watch what the shops report,
            and what the truth does.</>}
          insight={<>With the median, you can move the basket from 5 to 45 and both reports stay the same, while the true median moves. The same reports, different truths: so no rule can work, however clever. The average only looks as hopeless. Two numbers
            from each shop, sum and count, repair it.</>}
        >
          <MeasureMergeLab />
        </LabFrame>

        <h2>Three kinds of measures</h2>
        <ul>
          <li>
            <strong>Distributive:</strong> each part reports the measure itself, and that&rsquo;s enough. <code>SUM</code>, <code>COUNT</code>, <code>MIN</code> and <code>MAX</code>. (You <em>add</em> the counts of the parts. You don&rsquo;t count them.)
          </li>
          <li>
            <strong>Algebraic:</strong> a formula made of a <em>fixed</em> number of distributive ones. The average is sum divided by count. The variance needs three: the count, the sum, and the sum of the squares,
            <MathBlock>{r`s^2 = \frac{\sum x^2}{n} - \left(\frac{\sum x}{n}\right)^2.`}</MathBlock>
          </li>
          <li>
            <strong>Holistic:</strong> no fixed number of such totals is enough. In general you have to go back to the rows. The median, the quartiles, the most frequent value, a rank, and the number of <em>different</em> customers.
          </li>
        </ul>
        <p>
          The number of different customers looks harmless, but somebody who buys in two shops is counted twice. It lies somewhere between the largest report and the sum of all of them. For such measures, systems often accept a good
          estimate instead.
        </p>

        <Callout color={SKY} title="An average of averages">
          <p style={{ marginBottom: 0 }}>
            It&rsquo;s right only by luck, or if all groups are equally large. The same goes for every percentage and ratio. So don&rsquo;t store the average. Store what it&rsquo;s made of, and divide at the very end.
          </p>
        </Callout>

        <h2>May you add this column at all?</h2>
        <p>That&rsquo;s a second question, and it&rsquo;s about the column, not about the function:</p>
        <ul>
          <li><strong>Additive:</strong> it can be summed along every dimension. Units sold, revenue. Each unit was sold once, in one place, on one day.</li>
          <li><strong>Semi-additive:</strong> along some dimensions only. The stock on the shelves can be added over shops and products, but not over days: the same shirt hangs there on Monday and on Tuesday. The same goes for the money in an account. Over time, take the
            average or the last value.</li>
          <li><strong>Non-additive:</strong> never. A price for one piece, a percentage, a temperature.</li>
        </ul>

        <CodeBlock setup={DATABASE_SETUP} fromScratch={codeStar} />
        <CodeOutput>{outStar}</CodeOutput>
        <p>
          One join for each dimension you use, then <code>GROUP BY</code>. The last two queries ask for the average revenue of a row. The first of them averages the averages of the cities. Its answer is wrong, because Goa has two rows and Pune has four.
        </p>

        <h2>Four worked examples</h2>

        <Worked
          n={1}
          accent={SKY}
          verify="219000000, 29200000, 2/15"
          title="How long is the fact table?"
          technique="multiply the grain, then ask how full it is"
          given={<>A chain has 200 shops and 3,000 products. The fact table has one row for each day, shop and product with at least one sale. How many rows can a year of 365 days have at most? In fact a shop sells 400 different products on
            a normal day. How many rows is that? Which share of the possible ones?</>}
          read={<>First all combinations, then the ones that happen.</>}
          plan={<>The key is (day, shop, product), so count combinations.</>}
          parts={[
            {
              title: <>The most rows</>,
              steps: [
                { do: <>The key is day, shop and product together. Each combination can appear once.</>, math: r`365 \cdot 200 \cdot 3000 = 219\,000\,000` },
              ],
              so: <>219 million</>,
            },
            {
              title: <>A normal year</>,
              steps: [
                { do: <>Now a shop sells only 400 different products on a day.</>, math: r`365 \cdot 200 \cdot 400 = 29\,200\,000` },
              ],
              so: <>29.2 million</>,
            },
            {
              title: <>The share</>,
              steps: [
                { do: <>Divide the second by the first. The days and the shops cancel.</>, math: r`\frac{400}{3000} = \frac{2}{15} \approx 13\%` },
              ],
              so: <><M>{r`\tfrac{2}{15}`}</M></>,
            },
          ]}
          answer={<>219 million at most, 29.2 million in fact, <M>{r`\tfrac2{15}`}</M> of them.</>}
          check={<>All three dimension tables together have <M>{r`365 + 200 + 3000 = 3565`}</M> rows. So almost everything is facts, and it doesn&rsquo;t matter much how tidy the dimensions are.</>}
          trap={<>Adding the sizes of the dimensions instead of multiplying them.</>}
        />

        <Worked
          n={2}
          accent={SKY}
          verify="38, 5"
          title="One standard deviation from two"
          technique="go back to sums and sums of squares"
          given={<>One shop had 20 customers with the mean 30 and the standard deviation 3. Another had 80 customers with the mean 40 and the standard deviation 3. What are the mean and the standard deviation of all 100? (Divide by <M>n</M>.)</>}
          read={<>The answer isn&rsquo;t 35 and 3.</>}
          plan={<>The standard deviation is algebraic. Turn each report into count, sum and sum of squares. Those you may add.</>}
          parts={[
            {
              title: <>The mean of all 100</>,
              steps: [
                { do: <>You can’t average the two means, because the shops have different sizes. Go back to the sums: number times mean.</>, math: r`\begin{aligned}\text{first shop:}\quad 20 \cdot 30 &= 600\\ \text{second shop:}\quad 80 \cdot 40 &= 3200\end{aligned}` },
                { do: <>Add them, and divide by all 100 customers.</>, math: r`\frac{600 + 3200}{100} = \frac{3800}{100} = 38` },
              ],
              so: <>38</>,
            },
            {
              title: <>The standard deviation of all 100</>,
              steps: [
                { do: <>Again you need something that can be added: the sum of the squares. The variance is the mean of the squares minus the square of the mean.</>, math: r`s^2 = \frac{\sum x^2}{n} - \text{mean}^2` },
                { do: <>Solve that for the sum of the squares.</>, math: r`\sum x^2 = n\,(\text{mean}^2 + s^2)` },
                { do: <>Put in both shops.</>, math: r`\begin{aligned}20 \cdot (30^2 + 3^2) &= 20 \cdot 909 = 18\,180\\ 80 \cdot (40^2 + 3^2) &= 80 \cdot 1609 = 128\,720\end{aligned}` },
                { do: <>Add them.</>, math: r`18\,180 + 128\,720 = 146\,900` },
                { do: <>Now use the first formula for all 100.</>, math: r`s^2 = \frac{146\,900}{100} - 38^2 = 1469 - 1444 = 25` },
                { do: <>Take the root.</>, math: r`s = \sqrt{25} = 5` },
              ],
              so: <>5</>,
            },
          ]}
          answer={<>Mean 38, standard deviation 5.</>}
          check={<>Inside the shops the variance is 9. The two means add <M>{r`\tfrac15 \cdot 8^2 + \tfrac45 \cdot 2^2 = 16`}</M>, since they lie 8 and 2 away from 38. And <M>{r`9 + 16 = 25`}</M>.</>}
          trap={<>Averaging the standard deviations. Both are 3, and still the answer is 5, because the shops differ from each other.</>}
        />

        <Worked
          n={3}
          accent={SKY}
          verify="2000000, 211440, 1, 3"
          title="Is the snowflake worth it?"
          technique="count bytes and joins"
          given={<>In a star, <code>Product</code> has 50,000 rows, each with the name of its category (20 bytes) and of its department (20 bytes). There are 400 categories in 10 departments. In a snowflake, <code>Product</code> has a category number of 4 bytes instead.{" "}
            <code>Category</code> holds number, name and department number, and <code>Department</code> holds number and name. How many bytes do these columns take in each plan? And how many joins does &ldquo;revenue for each department&rdquo; need?</>}
          read={<>Room against joins.</>}
          plan={<>Only count what differs. All other columns are the same in both plans.</>}
          parts={[
            {
              title: <>The bytes in the star</>,
              steps: [
                { do: <>Each of the 50,000 products has both names in its row.</>, math: r`50\,000 \cdot (20 + 20) = 2\,000\,000` },
              ],
              so: <>2,000,000 bytes</>,
            },
            {
              title: <>The bytes in the snowflake</>,
              steps: [
                { do: <>A product now holds only a number of 4 bytes.</>, math: r`50\,000 \cdot 4 = 200\,000` },
                { do: <>A category has its number, its name and the number of its department.</>, math: r`400 \cdot (4 + 20 + 4) = 11\,200` },
                { do: <>A department has its number and its name.</>, math: r`10 \cdot (4 + 20) = 240` },
                { do: <>Add the three.</>, math: r`200\,000 + 11\,200 + 240 = 211\,440` },
              ],
              so: <>211,440 bytes</>,
            },
            {
              title: <>The joins</>,
              steps: [
                { do: <>You want the revenue (in Sales) for each department. In the star, the department stands in Product: 1 join.</> },
                { do: <>In the snowflake you go from Sales to Product, from there to Category, and from there to Department: 3 joins.</> },
              ],
              so: <>1 and 3</>,
            },
          ]}
          answer={<>2,000,000 and 211,440 bytes. 1 join against 3.</>}
          check={<>The snowflake saves about 1.8 MB. A fact table with 100 million rows of 40 bytes has 4,000 MB. So it saves less than a thousandth, and pays with two joins in every query.</>}
          trap={<>Thinking that &ldquo;normalised is better&rdquo; holds everywhere. It&rsquo;s better where data changes. Here it&rsquo;s loaded once and read a thousand times.</>}
        />

        <Worked
          n={4}
          accent={SKY}
          verify="21, 17, 51"
          title="How much is in stock?"
          technique="add over shops, not over days"
          given={<><p style={{ margin: "0 0 8px" }}>The stock of one product at closing time. How much does the chain have on Wednesday? How much did it have on average over the three days? And which number does <code>SUM(stock)</code> without <code>GROUP BY</code> give?</p>
            <RowTable name="Stock" cols="day* shop* stock" rows="Mon A 10 | Mon B 5 | Tue A 8 | Tue B 7 | Wed A 12 | Wed B 9" /></>}
          read={<>A semi-additive measure, with one question for each direction.</>}
          plan={<>Always add over the shops first. Then average over the days.</>}
          parts={[
            {
              title: <>Wednesday</>,
              steps: [
                { do: <>On one day, the two shops hold different pieces. So you may add them.</>, math: r`12 + 9 = 21` },
              ],
              so: <>21</>,
            },
            {
              title: <>The average over the three days</>,
              steps: [
                { do: <>First add over the shops, for each day.</>, math: r`\begin{aligned}\text{Monday:}\quad 10 + 5 &= 15\\ \text{Tuesday:}\quad 8 + 7 &= 15\\ \text{Wednesday:}\quad 12 + 9 &= 21\end{aligned}` },
                { do: <>Then average over the days.</>, math: r`\frac{15 + 15 + 21}{3} = \frac{51}{3} = 17` },
              ],
              so: <>17</>,
            },
            {
              title: <>SUM without GROUP BY</>,
              steps: [
                { do: <>It adds up all six numbers.</>, math: r`15 + 15 + 21 = 51`, why: <>A piece that lay there for three days is counted three times. So this number doesn’t describe anything.</> },
              ],
              so: <>51</>,
            },
          ]}
          answer={<>21 on Wednesday, 17 on average, and 51, a number that describes nothing.</>}
          check={<>The database doesn&rsquo;t complain about the 51. It can&rsquo;t know that the column is semi-additive. You have to.</>}
          trap={<><code>AVG(stock)</code> over all six rows gives 8.5, the average for one shop, not for the chain.</>}
        />

        <Proof title="why no short report can ever give you the median" color={SKY}>
          <p>
            A clever shop might report more than its median: the count, the quartiles, ten totals of some kind. Could that be enough? We show that a report that always works must reveal <em>every single value</em> of the shop.
          </p>
          <p>
            <strong>Suppose it doesn&rsquo;t.</strong> Then there are two different lists with the same number <M>n</M> of values and the same report. Sort both. Somewhere they differ for the first time, say at place <M>i</M>: one has <M>a</M> there and the other <M>b</M>, with{" "}
            <M>{r`a \ne b`}</M>.
          </p>
          <p>
            <strong>Now choose the other shop.</strong> Give it <M>{r`n - i`}</M> values that are smaller than everything in both lists, and <M>{r`i - 1`}</M> values that are larger than everything. Together there are{" "}
            <M>{r`n + (n - i) + (i - 1) = 2n - 1`}</M> values, so the median is number <M>n</M> in the sorted order.
          </p>
          <p>
            <strong>Which one is that?</strong> First come the <M>{r`n - i`}</M> small values. So number <M>n</M> of all is number <M>i</M> of our list. That&rsquo;s <M>a</M> for the first list and <M>b</M> for the second. The true medians differ, but both shops sent the same reports in both cases. So
            whoever builds the answer from the reports is wrong at least once.
          </p>
          <p>
            So different lists must always give different reports. A report like that isn&rsquo;t a summary any more. It&rsquo;s the data. (Tricks such as packing a hundred numbers into the digits of one don&rsquo;t help: that&rsquo;s still the data, only written in one line.)
          </p>
        </Proof>

        <h2>What the third band is testing</h2>
        <p>Asking what the reports leave open. Look for two tables with the same reports and different answers. If you find them, the measure can&rsquo;t be built. If you can&rsquo;t, look for the sums inside its formula.</p>
        <Practice accent={SKY} problems={WAREHOUSE_PROBLEMS} />

        <PrevNext
          prev={{ href: "/learn/databases/bins-samples-and-codes", label: "Discretising, sampling and compressing" }}
          next={{ href: "/learn/databases/cubes", label: "Cubes and concept hierarchies" }}
        />
        <p style={{ fontSize: 14.5, color: "var(--muted)" }}>
          Where this leads: training on many machines works for the same reason. The gradient of a loss is a sum over rows, so each machine can{" "}
          <Link href="/learn/linear-regression/batch-vs-sgd" style={link}>report the gradient of its own batch</Link>, and the sums are added. And averages that hide different group sizes are behind{" "}
          <Link href="/learn/evaluation/precision-recall-and-f1" style={link}>many confusing metrics</Link>.
        </p>
      </div>
    </article>
  );
}

const codeStar = `sql("""
CREATE TABLE Shop    (id INTEGER PRIMARY KEY, city TEXT);
CREATE TABLE Product (id INTEGER PRIMARY KEY, name TEXT, category TEXT);
CREATE TABLE Sales   (
    day      INTEGER,
    product  INTEGER REFERENCES Product,
    shop     INTEGER REFERENCES Shop,
    units    INTEGER,
    revenue  INTEGER,
    PRIMARY KEY (day, product, shop)
);
INSERT INTO Shop    VALUES (1, 'Pune'), (2, 'Pune'), (3, 'Goa');
INSERT INTO Product VALUES (1, 'green tea', 'tea'),
                           (2, 'black tea', 'tea'),
                           (3, 'espresso', 'coffee');
INSERT INTO Sales   VALUES (1, 1, 1, 3, 30),
                           (1, 3, 1, 5, 100),
                           (1, 2, 2, 2, 20),
                           (2, 3, 2, 1, 50),
                           (1, 1, 3, 15, 150),
                           (2, 2, 3, 1, 10);
""")

print("revenue by category and city")
sql("""
SELECT category, city, SUM(units) AS units, SUM(revenue) AS revenue
FROM Sales
JOIN Product ON Sales.product = Product.id
JOIN Shop    ON Sales.shop = Shop.id
GROUP BY category, city
ORDER BY category, city
""")

print("the average of the city averages")
sql("""
SELECT AVG(city_average) AS wrong
FROM (SELECT AVG(revenue) AS city_average
      FROM Sales JOIN Shop ON Sales.shop = Shop.id
      GROUP BY city)
""")

print("add up the sums and the counts, and divide at the end")
sql("""
SELECT SUM(total) * 1.0 / SUM(how_many) AS from_parts
FROM (SELECT SUM(revenue) AS total, COUNT(*) AS how_many
      FROM Sales JOIN Shop ON Sales.shop = Shop.id
      GROUP BY city)
""")`;

const outStar = `revenue by category and city
category   city   units   revenue
--------   ----   -----   -------
coffee     Pune   6       150
tea        Goa    16      160
tea        Pune   5       50

the average of the city averages
wrong
-----
65.0

add up the sums and the counts, and divide at the end
from_parts
----------
60.0`;
