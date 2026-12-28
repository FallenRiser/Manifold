import { MathBlock, M } from "@/components/Math";
import { Solve } from "@/components/Solve";
import { RowTable, Tables } from "@/components/dbDraw";
import { opts } from "@/components/opts";
import type { Problem } from "@/components/Practice";

// Practice set for /learn/databases/joins-and-groups. scripts/alg_cases/sqljoin.py loads each problem's tables
// into SQLite and runs the query that is shown.
const r = String.raw;

export const SQL_JOIN_PROBLEMS: Problem[] = [
  {
    id: "sj-a1", band: 1,
    statement: (
      <>
        How many rows does each query give?
        <Tables>
          <RowTable name="A" cols="x a" rows="1 p | 2 q | 2 r | 3 s" />
          <RowTable name="B" cols="x b" rows="2 5 | 2 6 | 3 7 | 4 8" />
        </Tables>
      </>
    ),
    code: `SELECT a, b FROM A JOIN B ON A.x = B.x;
SELECT a, b FROM A LEFT JOIN B ON A.x = B.x`,
    answer: r`5,\ \ 6`, verify: "5, 6",
    solution: (
      <Solve
        idea={<>A join looks for <strong>pairs</strong>: a row of A and a row of B with the same x. So for each value, multiply how often it stands on the left by how often on the right. The <strong>left join</strong> also keeps the rows of A that found nobody.</>}
        steps={[
          { do: <>For each value of x, every row on the left meets every fitting row on the right. So multiply.</>, why: <><RowTable cols="x left right pairs" rows="1 1 0 0 | 2 2 2 4 | 3 1 1 1 | 4 0 1 0" /><MathBlock tight>{r`4 + 1 = 5`}</MathBlock></> },
          { do: <>The row with x = 1 found nobody. The left join keeps it, with NULL for b.</>, math: r`5 + 1 = 6` },
        ]}
        check={<>The four pairs for 2 are (q, 5), (q, 6), (r, 5) and (r, 6). And the 4 in B? It belongs to the right table, so it would only appear in a right or a full join.</>}
      />
    ),
  },
  {
    id: "sj-a2", band: 1,
    statement: (
      <>
        How many rows does it give, and what&rsquo;s the largest <code>n</code>?
        <RowTable name="Pet" cols="name* kind" rows="Milo cat | Rex dog | Luna cat | Coco bird | Tom cat | Bello dog" />
      </>
    ),
    code: `SELECT kind, COUNT(*) AS n
FROM Pet
GROUP BY kind`,
    answer: r`3,\ \ 3`, verify: "3, 3",
    solution: (
      <Solve
        idea={<><code>GROUP BY kind</code> puts all rows with the same kind into one group. Each group becomes <strong>one row</strong>. <code>COUNT(*)</code> counts the rows in it.</>}
        steps={[
          { do: <>Put the rows with the same kind together, and count each group.</>, why: <><RowTable cols="kind names n" rows="cat Milo,_Luna,_Tom 3 | dog Rex,_Bello 2 | bird Coco 1" /><MathBlock tight>{r`3 \text{ rows}, \qquad \text{largest } n = 3`}</MathBlock></> },
        ]}
        check={<>The counts must add up to the number of rows in the table: <M>{r`3 + 2 + 1 = 6`}</M>. That’s a good check for every GROUP BY without WHERE.</>}
      />
    ),
  },
  {
    id: "sj-a3", band: 1, many: true,
    statement: <><code>T(id, town, price)</code> is grouped with <code>GROUP BY town</code>. Which SELECT lists are allowed in standard SQL?</>,
    options: opts(<code>town, COUNT(*)</code>, <code>id, town</code>, <code>MAX(price)</code>, <code>town, price</code>),
    verify: "A, C",
    solution: (
      <Solve
        idea={<>Each group gives <strong>one</strong> row. So everything in SELECT must have exactly one value for each group. That’s true for what you group by, and for aggregates such as COUNT or MAX. For anything else, ask: which of the several values should be shown?</>}
        choices={[
          <>The town is the same in the whole group, and COUNT gives one number.</>,
          <>Each group gives one row, but a town usually has several ids. SQL can’t know which of them you want to see, so the standard forbids it.</>,
          <>The largest price is one number for each group, so it’s allowed. You may leave out the town in SELECT, even if you group by it.</>,
          <>A town has several prices, but there’s only one row for it. SQL can’t know which price you mean, so the standard forbids it.</>,
        ]}
        right="A, C"
        check={<>Some databases run B anyway and pick any id. That’s worse than an error, because you get a plausible number that means nothing.</>}
      />
    ),
  },
  {
    id: "sj-a4", band: 1,
    statement: (
      <>
        How many rows does it give?
        <RowTable name="Score" cols="id* team points" rows="1 red 4 | 2 red 7 | 3 blue 9 | 4 green 2 | 5 green 5 | 6 green 1 | 7 blue 3" />
      </>
    ),
    code: `SELECT team FROM Score
GROUP BY team
HAVING SUM(points) >= 10`,
    answer: "2", verify: "2",
    solution: (
      <Solve
        idea={<><code>WHERE</code> tests rows, <code>HAVING</code> tests groups. A sum exists only after the grouping. So first add up for each team, then compare with 10.</>}
        steps={[
          { do: <>Put the rows of each team together, and add up the points.</>, why: <><RowTable cols="team points total" rows="red 4,_7 11 | blue 9,_3 12 | green 2,_5,_1 8" /></> },
          { do: <>At least 10: red and blue.</>, math: r`2` },
        ]}
        check={<><code>{"WHERE SUM(points) >= 10"}</code> would be an error: at that moment there are no groups yet. The order is FROM, WHERE, GROUP BY, HAVING, SELECT.</>}
      />
    ),
  },
  {
    id: "sj-a5", band: 1, many: true,
    statement: <>Which give the same rows as <code>A JOIN B ON A.x = B.x</code>, apart from the order of rows and columns?</>,
    options: opts(<code>FROM A, B WHERE A.x = B.x</code>, <code>FROM B JOIN A ON B.x = A.x</code>, <code>FROM A CROSS JOIN B</code>, <code>FROM A LEFT JOIN B ON A.x = B.x WHERE B.x IS NOT NULL</code>),
    verify: "A, B, D",
    solution: (
      <Solve
        idea={<>A join is “all pairs, and keep those that fit”. There are several ways to write that. For each, ask which pairs or extra rows come out.</>}
        choices={[
          <>All pairs (the comma), and WHERE keeps the ones that fit. That’s the older way to write a join.</>,
          <>The same with the roles swapped. “Fits” doesn’t depend on who’s first.</>,
          <><code>CROSS JOIN</code> builds all pairs, and here no condition picks out the fitting ones. So it’s a different result.</>,
          <>The left join adds the rows without a partner, and WHERE takes them away again.</>,
        ]}
        right="A, B, D"
        check={<>Why is D exact? In a pair that fits, <code>B.x</code> can’t be NULL, because NULL never equals anything. So only the padded rows are removed. It’s right, and a roundabout way.</>}
      />
    ),
  },
  {
    id: "sj-b1", band: 2,
    statement: (
      <>
        How many rows does each query give?
        <Tables>
          <RowTable name="A" cols="x" rows="1 | 2 | 2 | 5 | NULL | NULL" />
          <RowTable name="B" cols="x" rows="2 | 2 | 2 | 5 | 7 | NULL" />
        </Tables>
      </>
    ),
    code: `SELECT * FROM A JOIN B ON A.x = B.x;
SELECT * FROM A LEFT JOIN B ON A.x = B.x;
SELECT * FROM A FULL JOIN B ON A.x = B.x`,
    answer: r`7,\ \ 10,\ \ 12`, verify: "7, 10, 12",
    solution: (
      <Solve
        idea={<>NULL means “unknown”, so <code>NULL = NULL</code> isn’t true. Rows with NULL never find a partner. Count the pairs for the real values first, then add the left-over rows of A, and then those of B.</>}
        steps={[
          { do: <>For each value of x, multiply the numbers on both sides. A NULL never fits anything.</>, why: <><RowTable cols="x left right pairs" rows="1 1 0 0 | 2 2 3 6 | 5 1 1 1 | 7 0 1 0" /><MathBlock tight>{r`6 + 1 = 7`}</MathBlock></> },
          { do: <>Left over in A: the 1 and two NULLs.</>, math: r`7 + 3 = 10` },
          { do: <>Left over in B: the 7 and one NULL.</>, math: r`10 + 2 = 12` },
        ]}
        check={<>There are three NULLs in all, two in A and one in B, and each gets a row of its own in the full join. If you’d paired them, you’d have 9 for the first query.</>}
      />
    ),
  },
  {
    id: "sj-b2", band: 2,
    statement: (
      <>
        How many rows does each query give?
        <Tables>
          <RowTable name="Room" cols="room* seats" rows="1 20 | 2 40 | 3 15" />
          <RowTable name="Booking" cols="id* room day" rows="1 1 mon | 2 1 tue | 3 2 mon | 4 2 mon" />
        </Tables>
      </>
    ),
    code: `SELECT r.room, b.id FROM Room r
LEFT JOIN Booking b ON b.room = r.room AND b.day = 'tue';
SELECT r.room, b.id FROM Room r
LEFT JOIN Booking b ON b.room = r.room WHERE b.day = 'tue'`,
    answer: r`3,\ \ 1`, verify: "3, 1",
    solution: (
      <Solve
        idea={<>Where does the condition stand? In <strong>ON</strong> it decides who counts as a <strong>partner</strong>. Rooms without a partner still stay, with NULL. In <strong>WHERE</strong> it runs after the join and throws out rows, also the ones with NULL.</>}
        steps={[
          { do: <>First query: only bookings on Tuesday can be partners. Room 1 has booking 2. Rooms 2 and 3 have none, so they stay with NULL.</>, why: <><RowTable cols="room id" rows="1 2 | 2 NULL | 3 NULL" /><MathBlock tight>{r`3`}</MathBlock></> },
          { do: <>Second query: first the whole join.</>, why: <><RowTable cols="room id day" rows="1 1 mon | 1 2 tue | 2 3 mon | 2 4 mon | 3 NULL NULL" /></> },
          { do: <>Then WHERE keeps only Tuesday.</>, math: r`1` },
        ]}
        check={<>In words: the first is a list of <strong>all rooms</strong> with their Tuesday booking, if there is one. The second is a list of Tuesday bookings. With a left join, conditions on the right table nearly always belong in ON.</>}
      />
    ),
  },
  {
    id: "sj-b3", band: 2,
    statement: (
      <>
        How many rows does each query give?
        <RowTable name="Emp" cols="id* name boss> pay" rows="1 Ada NULL 90 | 2 Bob 1 60 | 3 Cy 1 95 | 4 Di 2 50 | 5 Eve 2 65 | 6 Fay 3 70" />
      </>
    ),
    code: `SELECT e.name, b.name FROM Emp e JOIN Emp b ON e.boss = b.id;
SELECT b.name FROM Emp e JOIN Emp b ON e.boss = b.id
GROUP BY b.id, b.name, b.pay HAVING MAX(e.pay) > b.pay`,
    answer: r`5,\ \ 2`, verify: "5, 2",
    solution: (
      <Solve
        idea={<>The table is joined with <strong>itself</strong>, under two names: <code>e</code> is the employee and <code>b</code> the boss. For each employee, the join finds the row whose id is their boss. Ada’s boss is NULL, so she finds nobody.</>}
        steps={[
          { do: <>Join each employee with their boss, and write both pays side by side.</>, why: <><RowTable cols="employee pay boss bosspay" rows="Bob 60 Ada 90 | Cy 95 Ada 90 | Di 50 Bob 60 | Eve 65 Bob 60 | Fay 70 Cy 95" /><MathBlock tight>{r`5`}</MathBlock></> },
          { do: <>Second query: group by the boss, and compare the best paid of the group with the boss.</>, why: <><RowTable cols="boss bosspay highest result" rows="Ada 90 95 yes | Bob 60 65 yes | Cy 95 70 no" /><MathBlock tight>{r`2`}</MathBlock></> },
        ]}
        check={<>In words: “bosses who earn less than at least one of their people”. Comparing the largest is enough: if the largest isn’t above the boss, nobody is.</>}
      />
    ),
  },
  {
    id: "sj-b4", band: 2,
    statement: (
      <>
        In the row of the course <code>art</code>, which three numbers stand behind the name?
        <Tables>
          <RowTable name="Course" cols="course*" rows="sql | art | logic" />
          <RowTable name="Takes" cols="student* course* mark" rows="Ada sql 8 | Bob sql NULL | Cy logic 6 | Bob logic 9 | Cy art NULL" />
        </Tables>
      </>
    ),
    code: `SELECT c.course, COUNT(*), COUNT(t.student), COUNT(t.mark)
FROM Course c LEFT JOIN Takes t ON t.course = c.course
GROUP BY c.course`,
    answer: r`1,\ \ 1,\ \ 0`, verify: "1, 1, 0",
    solution: (
      <Solve
        idea={<>Three counts that look alike. <code>COUNT(*)</code> counts <strong>rows</strong>. <code>COUNT(t.student)</code> counts rows where the student isn’t NULL. <code>COUNT(t.mark)</code> counts rows where the mark isn’t NULL. And the left join gives at least one row for every course.</>}
        steps={[
          { do: <>The rows of the group <code>art</code> after the join: just one.</>, why: <><RowTable cols="course student mark" rows="art Cy NULL" /></> },
          { do: <>So for art you get this many rows, students and marks. NULLs aren’t counted.</>, math: r`1, \qquad 1, \qquad 0` },
        ]}
        check={<>Think of a course that nobody takes. The left join makes one row with NULLs, and it shows 1, 0, 0. Only <code>COUNT(t.student)</code> tells “one student without a mark” from “nobody”. So use that one if you want the number of students.</>}
      />
    ),
  },
  {
    id: "sj-b5", band: 2, many: true,
    statement: <>Which are true?</>,
    options: opts(<>A condition on a single row is better placed in WHERE than in HAVING.</>, <>HAVING can use aggregates that don&rsquo;t appear in SELECT.</>, <>WHERE can test a COUNT.</>, <>Rows with NULL in the grouping column form one group together.</>),
    verify: "A, B, D",
    solution: (
      <Solve
        idea={<>Keep the order in mind: FROM, WHERE, GROUP BY, HAVING, SELECT. Whatever runs earlier knows nothing about what comes later. And in groups NULL is treated in a special way.</>}
        choices={[
          <>Rows that are dropped early don’t have to be grouped. So it’s quicker and clearer.</>,
          <>HAVING runs before SELECT, and works out what it needs by itself.</>,
          <>WHERE runs before the groups exist. There’s nothing to count yet.</>,
          <>For grouping, SQL treats all NULLs alike. So these rows land together in one group of their own.</>,
        ]}
        right="A, B, D"
        check={<>D is an exception: elsewhere <code>NULL = NULL</code> is unknown. Only GROUP BY, DISTINCT and the set operators treat NULLs as alike.</>}
      />
    ),
  },
  {
    id: "sj-b6", band: 2,
    statement: (
      <>
        How many rows does each query give?
        <RowTable name="T" cols="id* town age" rows="1 Pune 30 | 2 NULL 25 | 3 Goa 41 | 4 NULL 38 | 5 Pune 22 | 6 Delhi 35 | 7 NULL 19" />
      </>
    ),
    code: `SELECT town, COUNT(*) FROM T GROUP BY town;
SELECT town, COUNT(*) FROM T WHERE age > 24 GROUP BY town HAVING COUNT(*) > 1`,
    answer: r`4,\ \ 1`, verify: "4, 1",
    solution: (
      <Solve
        idea={<>GROUP BY makes one group for each different town, and one more for all NULLs together. In the second query, WHERE throws out rows first. Then the groups are made from what’s left, and HAVING tests their size.</>}
        steps={[
          { do: <>The first query counts the rows of each town. The NULLs form a group of their own.</>, why: <><RowTable cols="town n" rows="Pune 2 | Goa 1 | Delhi 1 | NULL 3" /><MathBlock tight>{r`4`}</MathBlock></> },
          { do: <>Second query: keep age above 24. Out go 5 (22) and 7 (19). And 25 is above 24.</>, why: <><RowTable cols="town n" rows="Pune 1 | Goa 1 | Delhi 1 | NULL 2" /></> },
          { do: <>Only the NULL group has more than one.</>, math: r`1` },
        ]}
        check={<>So the answer to “which town has several people?” is “unknown”. If you don’t want that, add <code>WHERE town IS NOT NULL</code>.</>}
      />
    ),
  },
  {
    id: "sj-b7", band: 2,
    statement: (
      <>
        What does the first query give? And what&rsquo;s the average of the averages in the second one?
        <RowTable name="Sale" cols="id* shop amount" rows="1 north 2 | 2 north 4 | 3 north 6 | 4 south 10" />
      </>
    ),
    code: `SELECT AVG(amount) FROM Sale;
SELECT shop, AVG(amount) AS mean FROM Sale GROUP BY shop`,
    answer: r`5.5,\ \ 7`, verify: "5.5, 7",
    solution: (
      <Solve
        idea={<>The average of averages isn’t the average. Each group’s average forgets how <strong>many</strong> rows stand behind it. So a shop with one sale gets as much weight as a shop with three.</>}
        steps={[
          { do: <>The first query averages over all four sales.</>, math: r`\frac{2 + 4 + 6 + 10}{4} = \frac{22}{4} = 5.5` },
          { do: <>The second one first takes the average of each shop.</>, math: r`\text{north: } \frac{12}{3} = 4, \qquad \text{south: } \frac{10}{1} = 10` },
          { do: <>Then it takes the average of those two numbers. Now both shops count the same.</>, math: r`\frac{4 + 10}{2} = 7` },
        ]}
        check={<>To get from the shops to the right number, weight each by its sales: <M>{r`\frac{3 \cdot 4 + 1 \cdot 10}{4} = 5.5`}</M>. The two agree only if all groups have the same size.</>}
      />
    ),
  },
  {
    id: "sj-b8", band: 2,
    statement: (
      <>
        Which two numbers does it give?
        <Tables>
          <RowTable name="Orders" cols="id* day" rows="1 mon | 2 mon | 3 tue" />
          <RowTable name="Line" cols="order* item* pieces" rows="1 pen 3 | 1 pad 1 | 2 pen 2 | 3 pad 5 | 3 bag 1" />
        </Tables>
      </>
    ),
    code: `SELECT COUNT(DISTINCT o.id), SUM(l.pieces)
FROM Orders o JOIN Line l ON l."order" = o.id
WHERE o.day = 'mon'`,
    answer: r`2,\ \ 6`, verify: "2, 6",
    solution: (
      <Solve
        idea={<>A join makes one row for each <strong>line</strong>. So an order with two lines appears twice. If you want to count orders, count the <strong>different</strong> ones. The pieces belong to the lines, so there you can simply add.</>}
        steps={[
          { do: <>The rows after the join and the WHERE.</>, why: <><RowTable cols="id item pieces" rows="1 pen 3 | 1 pad 1 | 2 pen 2" /></> },
          { do: <>Different orders, and pieces.</>, math: r`2, \qquad 3 + 1 + 2 = 6` },
        ]}
        check={<><code>COUNT(*)</code> or <code>COUNT(o.id)</code> would give 3, the number of lines. Always ask after a join: what does one row stand for now? (The name <code>order</code> needs quotes, because it’s a word of SQL.)</>}
      />
    ),
  },
  {
    id: "sj-c1", band: 3,
    statement: <>Ten people live in four towns: 4, 3, 2 and 1 of them. How many rows does <code>FROM P a JOIN P b ON a.town = b.town</code> have? How many if you add <code>AND a.id &lt; b.id</code>?</>,
    hints: [<span key="1">You need only the sizes of the towns. How many pairs does a town with 4 people make?</span>, <span key="2"><code>4 × 4</code>, everyone with everyone, themselves included. And how many of those have a.id &lt; b.id?</span>],
    answer: r`30,\ \ 10`, verify: "30, 10",
    technique: "sum of squares, then take away the diagonal and halve",
    solution: (
      <Solve
        idea={<>Joining a table with itself pairs everybody with everybody from the same town, <strong>including themselves</strong>. So a town with <M>{r`k`}</M> people gives <M>{r`k \cdot k`}</M> rows. The extra condition keeps each two people once.</>}
        steps={[
          { do: <>In a group of <M>{r`m`}</M> people everybody meets everybody, themselves too. That’s <M>{r`m^2`}</M> rows.</>, math: r`4^2 + 3^2 + 2^2 + 1^2 = 16 + 9 + 4 + 1 = 30` },
          { do: <>Take away the 10 people paired with themselves. The other rows come in twos: (a, b) and (b, a).</>, math: r`\frac{30 - 10}{2} = 10` },
        ]}
        check={<>Count the pairs in each town directly: 4 people make 6 pairs, 3 make 3, 2 make 1, and 1 makes 0. Together 10. With <code>{"<"}</code> you get each pair once, with <code>{"<>"}</code> twice.</>}
      />
    ),
  },
  {
    id: "sj-c2", band: 3,
    statement: <><code>A JOIN B</code> has 20 rows, <code>A LEFT JOIN B</code> has 25, and <code>A RIGHT JOIN B</code> has 22, all with the same condition. How many rows does the FULL JOIN have? How many rows of A have no
      partner?</>,
    hints: [<span key="1">What does each outer join contain besides the 20?</span>, <span key="2">The leftovers of A, and the leftovers of B. The full join has both.</span>],
    answer: r`27,\ \ 5`, verify: "27, 5",
    technique: "outer join = inner join + leftovers",
    solution: (
      <Solve
        idea={<>Every outer join is the inner join plus <strong>leftovers</strong>. So the differences between the numbers tell you how many leftovers there are on each side.</>}
        steps={[
          { do: <>20 of the 25 rows of A have found a partner. The others are left over.</>, math: r`25 - 20 = 5` },
          { do: <>In B, 20 of the 22 have a partner.</>, math: r`22 - 20 = 2` },
          { do: <>The full join has the pairs and both kinds of leftovers.</>, math: r`20 + 5 + 2 = 27` },
        ]}
        check={<>Or: left + right − inner, because the pairs are counted twice in the first two: <M>{r`25 + 22 - 20 = 27`}</M>.</>}
      />
    ),
  },
  {
    id: "sj-c3", band: 3, many: true,
    statement: <>You want the customers without any order. In <code>Orders</code>, <code>id</code> is the primary key and <code>customer</code> a foreign key. Which queries are right?</>,
    hints: [<span key="1">For a customer without orders, what does the result of a left join look like?</span>, <span key="2">One row, with NULL in the columns of Orders. Which counts are then 0?</span>],
    options: opts(
      <code>SELECT c.id FROM Customer c LEFT JOIN Orders o ON o.customer = c.id WHERE o.id IS NULL</code>,
      <code>SELECT c.id FROM Customer c LEFT JOIN Orders o ON o.customer = c.id GROUP BY c.id HAVING COUNT(o.id) = 0</code>,
      <code>SELECT c.id FROM Customer c LEFT JOIN Orders o ON o.customer = c.id GROUP BY c.id HAVING COUNT(*) = 0</code>,
      <code>SELECT c.id FROM Customer c JOIN Orders o ON o.customer = c.id WHERE o.id IS NULL</code>,
    ),
    verify: "A, B",
    technique: "left join, and look for the NULL",
    solution: (
      <Solve
        idea={<>“Without any order” is a question about something that <strong>isn’t there</strong>. So you need an outer join, which keeps the customers without a partner, and then a test that finds exactly them. Watch what the padded row looks like: all columns of <code>o</code> are NULL.</>}
        choices={[
          <>The padded row has <code>o.id</code> NULL. That test finds it directly.</>,
          <><code>COUNT(o.id)</code> ignores the NULL and gives 0 for these customers.</>,
          <><code>COUNT(*)</code> counts the padded row. It’s never 0, so nobody is found.</>,
          <>The inner join has already lost the customers without an order.</>,
        ]}
        right="A, B"
        check={<>A works because <code>o.id</code> is a primary key. In a real order it’s never NULL. If you tested a column that may be empty in real orders, you’d find customers who do have orders.</>}
      />
    ),
  },
  {
    id: "sj-c4", band: 3,
    statement: (
      <>
        How many rows does each query give?
        <RowTable name="Result" cols="student* exam* mark" rows="Ada 1 8 | Ada 2 9 | Bob 1 4 | Bob 2 9 | Cy 1 7 | Di 1 3 | Di 2 5 | Di 3 9" />
      </>
    ),
    code: `SELECT student FROM Result GROUP BY student HAVING MIN(mark) > 5;
SELECT student FROM Result GROUP BY student HAVING MAX(mark) > 5 AND COUNT(*) >= 2`,
    hints: [<span key="1">What does it say about <em>all</em> marks of a student if the smallest is above 5?</span>, <span key="2">MIN &gt; 5 is &ldquo;all above 5&rdquo;, and MAX &gt; 5 is &ldquo;some above 5&rdquo;.</span>],
    answer: r`2,\ \ 3`, verify: "2, 3",
    technique: "MIN speaks for all, MAX for at least one",
    solution: (
      <Solve
        idea={<>With groups you can say “for all” and “at least one” by looking at the ends. <strong>All</strong> marks above 5: then the <strong>smallest</strong> is above 5. <strong>Some</strong> mark above 5: then the <strong>largest</strong> is.</>}
        steps={[
          { do: <>Group by student, and work out all three numbers for each.</>, why: <><RowTable cols="student marks smallest largest number" rows="Ada 8,_9 8 9 2 | Bob 4,_9 4 9 2 | Cy 7 7 7 1 | Di 3,_5,_9 3 9 3" /></> },
          { do: <>Smallest above 5: Ada and Cy.</>, math: r`2` },
          { do: <>Largest above 5 and at least two exams: Ada, Bob and Di.</>, math: r`3` },
        ]}
        check={<>One thing to watch: a student without any result has no group and never shows up, though “all their marks are above 5” is true for them. If you want them too, you need another query.</>}
      />
    ),
  },
];
