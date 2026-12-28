import { Solve } from "@/components/Solve";
import { M, MathBlock } from "@/components/Math";
import { opts } from "@/components/opts";
import { Alg, Fds, RowTable, Tables } from "@/components/dbDraw";
import type { Problem } from "@/components/Practice";

// Mixed set for databases/mixed-databases: design, algebra, SQL, normal forms, storage and warehouses, in no order. Recomputed in
// scripts/alg_cases/mixdb.py. Every query runs in SQLite, on the rows drawn here.
const r = String.raw;
const db = (slug: string, label: string) => ({ href: `/learn/databases${slug && "/" + slug}`, label });

export const MIXED_DATABASES: Problem[] = [
  {
    id: "xd-1", band: 2, from: db("normal-forms", "Normal forms"),
    statement: <>A table has the columns A, B, C, D and E, and the rules <Fds>{"B -> C, DE -> B, C -> E"}</Fds>. How many candidate keys does it have, and what&rsquo;s its highest normal form? (Write 1, 2 or 3, and 4 for Boyce-Codd.)</>,
    answer: r`3,\ \ 3`, verify: "3, 3",
    solution: (
      <Solve
        idea={<>Two jobs. First find the keys: columns on <strong>no right side</strong> must be in every key, and then you add others and work out closures. Then the normal form: for each rule ask whether its left side is a superkey, and if not, whether its right side is <strong>prime</strong>, so in some key.</>}
        steps={[
          { do: <>No rule gives A or D. So both are in every key. Alone they reach nothing new.</>, math: r`(AD)^+ = AD` },
          { do: <>Add one more column.</>, why: <><RowTable cols="set closure result" rows="ABD ABDCE key | ACD ACDEB key | ADE ADEBC key" />With B you get C and then E. With C you get E, and DE gives B. With E, DE gives B, and then C.<MathBlock tight>{r`3 \text{ keys}`}</MathBlock></> },
          { do: <>Now every column is in some key, so all are prime. Third normal form (and second) can’t fail then.</> },
          { do: <>Boyce-Codd wants every left side to be a superkey. In <Fds>{"B -> C"}</Fds>, B alone isn’t one. So it fails, and the table is in third.</>, math: r`3` },
        ]}
        check={<>A shortcut to remember: if every column is prime, the table is at least in third normal form. Then only the left sides are left to look at.</>}
      />
    ),
  },
  {
    id: "xd-2", band: 2, from: db("joins-and-groups", "SQL: joins and groups"),
    statement: (
      <>
        How many rows does each query give? And how many clubs have a 0 beside them in the first result?
        <Tables><RowTable name="Club" cols="club*" rows="chess | choir | film | hiking | judo" /><RowTable name="Member" cols="name* club>" rows="Ada chess | Ben chess | Cy choir | Di NULL | Eve hiking" /></Tables>
      </>
    ),
    code: `SELECT c.club, COUNT(m.name)
FROM Club c LEFT JOIN Member m ON m.club = c.club GROUP BY c.club;
SELECT club, COUNT(*) FROM Member GROUP BY club`,
    answer: r`5,\ \ 4,\ \ 2`, verify: "5, 4, 2",
    solution: (
      <Solve
        idea={<>A <strong>left join</strong> keeps every row of the left table, with NULL where nobody fits. <code>COUNT(m.name)</code> counts only values that aren’t NULL, so an empty club gets 0. The second query never looks at the table Club. It knows only what stands in Member.</>}
        steps={[
          { do: <>First query: one group for each club.</>, why: <><RowTable cols="club count" rows="chess 2 | choir 1 | film 0 | hiking 1 | judo 0" /><MathBlock tight>{r`5 \text{ rows}, \qquad 2 \text{ of them with a } 0`}</MathBlock></> },
          { do: <>Second query: the different values in Member. GROUP BY puts all NULLs into one group.</>, why: <><RowTable cols="club count" rows="chess 2 | choir 1 | hiking 1 | NULL 1" /><MathBlock tight>{r`4`}</MathBlock>In the order of the question: 5, 4 and 2.</> },
        ]}
        check={<>What if the first query had <code>COUNT(*)</code>? The left join makes one row for film and one for judo, and <code>COUNT(*)</code> counts rows. They’d show 1, which is wrong. That’s a very common mistake.</>}
      />
    ),
  },
  {
    id: "xd-3", band: 1, from: db("relational-algebra", "Relational algebra: select, project, join"),
    statement: <>Orders has 300 rows and Customer has 40. Every order points at exactly one customer, with a foreign key that&rsquo;s never NULL, and that&rsquo;s the only column the two share. 12 customers have no order. How many rows does the natural join have? And the full outer join?</>,
    answer: r`300,\ \ 312`, verify: "300, 312",
    solution: (
      <Solve
        idea={<>Along a foreign key that’s never NULL, each row finds <strong>exactly one</strong> partner. So the join has as many rows as the table that points. The full outer join also adds the rows of both sides that found nobody.</>}
        steps={[
          { do: <>Every order finds exactly one customer. So the natural join has one row for each order.</>, math: r`300` },
          { do: <>Orders without a customer: none. Customers without an order: 12.</>, math: r`300 + 0 + 12 = 312` },
        ]}
        check={<>The other <M>{r`40 - 12 = 28`}</M> customers share the 300 orders. And the cross product would have <M>{r`300 \cdot 40 = 12000`}</M> rows. A join along a foreign key never makes the “many” side longer.</>}
      />
    ),
  },
  {
    id: "xd-4", band: 2, from: db("b-plus-trees", "B+ trees"),
    statement: <>In a B+ tree, an inner node has at most 50 children and at least 25, and a leaf holds at most 40 keys and at least 20. The root may have fewer, but at least 2 children. The tree holds 60,000 keys. What&rsquo;s the smallest number of levels it can have, counting the leaves and the root? And the largest?</>,
    answer: r`3,\ \ 4`, verify: "3, 4",
    solution: (
      <Solve
        idea={<>For the <strong>fewest</strong> levels, fill every node to the top. For the <strong>most</strong>, make every node as empty as allowed. In both cases go from the leaves upwards and divide, until one node is left.</>}
        steps={[
          { do: <>As full as possible.</>, math: r`\frac{60000}{40} = 1500 \text{ leaves}, \qquad \frac{1500}{50} = 30 \text{ nodes}, \qquad \frac{30}{50} \Rightarrow 1 \text{ root}`, why: <>3 levels.</> },
          { do: <>As empty as possible. Round down, because each node needs its minimum.</>, math: r`\frac{60000}{20} = 3000 \text{ leaves}, \qquad \frac{3000}{25} = 120, \qquad \lfloor 120/25 \rfloor = 4, \qquad 1 \text{ root}`, why: <>4 levels.</> },
        ]}
        check={<>Test the neighbours. Two levels hold at most <M>{r`50 \cdot 40 = 2000`}</M> keys, too few. Five levels need at least <M>{r`2 \cdot 25 \cdot 25 \cdot 25 \cdot 20 = 625000`}</M> keys, more than you have.</>}
      />
    ),
  },
  {
    id: "xd-5", band: 1, from: db("from-diagram-to-tables", "From diagram to tables"),
    statement: <>A clinic has doctors, patients and rooms, each with a key of one attribute. Each patient lies in exactly one room. A doctor treats many patients, and a patient is treated by many doctors, each time with a start date. A doctor can have several phone numbers. How many tables do you need at least, if no cell may be empty? And how many foreign keys do they have in all?</>,
    answer: r`5,\ \ 4`, verify: "5, 4",
    solution: (
      <Solve
        idea={<>From diagram to tables: each entity gets a table. A <strong>many-to-many</strong> relationship gets one too, with two foreign keys. A <strong>one-to-many</strong> relationship needs none: the “many” side gets a foreign key column. And an attribute with <strong>several values</strong> needs a table of its own.</>}
        steps={[
          { do: <>The entities: Doctor, Patient, Room.</>, math: r`3` },
          { do: <>“Treats” is many-to-many, with the start date as a column. The phone numbers need a table.</>, math: r`3 + 1 + 1 = 5` },
          { do: <>“Lies in” becomes a column of Patient, since each patient has exactly one room.</> },
          { do: <>The foreign keys: Patient to Room, Treats to Doctor, Treats to Patient, Phone to Doctor.</>, math: r`4` },
        ]}
        check={<>Why does the date belong in Treats? It says something about a <strong>pair</strong>: this doctor, this patient. In Patient there’d be one cell for several doctors. And no cell is ever empty here, because every patient has a room.</>}
      />
    ),
  },
  {
    id: "xd-6", band: 3, from: db("sets-and-division", "Relational algebra: sets and division"),
    statement: (
      <>
        How many rows does <Alg>{"(π[person](Speaks) × Lang) − Speaks"}</Alg> have? And <Alg>{"Speaks ÷ Lang"}</Alg>?
        <Tables><RowTable name="Speaks" cols="person* lang*" rows="Ana de | Ana en | Ben en | Cem de | Cem en | Cem fr | Dia fr" /><RowTable name="Lang" cols="lang*" rows="de | en" /></Tables>
      </>
    ),
    hints: [<span key="1">In words, what does the first expression list?</span>, <span key="2">All pairs that <em>should</em> be there and aren&rsquo;t. Who doesn&rsquo;t appear in that list?</span>],
    answer: r`3,\ \ 2`, verify: "3, 2",
    technique: "“every” means that nothing is missing",
    solution: (
      <Solve
        idea={<>The first expression is the inner part of a division. Make all pairs that <strong>should</strong> exist, take away those that do, and what’s left is <strong>missing</strong>. The division then gives the people who miss nothing.</>}
        steps={[
          { do: <>Four people, two languages in Lang.</>, math: r`4 \cdot 2 = 8 \text{ pairs}` },
          { do: <>For each person and each language, look whether the row is there.</>, why: <><RowTable cols="person de en" rows="Ana yes yes | Ben missing yes | Cem yes yes | Dia missing missing" /><MathBlock tight>{r`3 \text{ missing}`}</MathBlock></> },
          { do: <>People with nothing missing: Ana and Cem.</>, math: r`2` },
        ]}
        check={<>Cem also speaks French. That does no harm, because Lang doesn’t ask for it. Dia speaks French only, and that doesn’t help. So 5 of the 7 rows of Speaks are among the 8 pairs, and <M>{r`8 - 5 = 3`}</M>.</>}
      />
    ),
  },
  {
    id: "xd-7", band: 2, many: true, from: db("warehouse-schemas", "Warehouse schemas and measures"),
    statement: <>You&rsquo;ve kept four numbers for each shop and month: the number of sales, their total, the smallest sale, and the number of different customers. The single sales are gone. What can you still work out exactly?</>,
    options: opts(<>the average sale of a shop in the whole year</>, <>the median sale of a shop in the whole year</>, <>the number of different customers of a shop in the whole year</>, <>the smallest sale of all shops together in the whole year</>),
    verify: "A, D",
    solution: (
      <Solve
        idea={<>Stored summaries can be combined further only for some functions. A <strong>sum</strong>, a <strong>count</strong> and a <strong>smallest</strong> value of parts give the one of the whole. An <strong>average</strong> works if you have both sum and count. A median or a number of <strong>different</strong> things doesn’t, because you’d need the single values.</>}
        choices={[
          <>Add the 12 totals, add the 12 numbers of sales, and divide.</>,
          <>For the median of the year you’d need all single sales in order. From twelve summaries you can’t get them back.</>,
          <>Somebody who came in March and in May is counted in both months. You can’t see that any more.</>,
          <>Take the smallest of all the stored smallest values. The smallest sale of all must be one of them.</>,
        ]}
        right="A, D"
        check={<>Proof for B: the sales 1, 5, 6 and the sales 1, 4, 7. Both have 3 sales, a total of 12 and a smallest sale of 1. But the medians are 5 and 4. So the same stored numbers can belong to different answers.</>}
      />
    ),
  },
  {
    id: "xd-8", band: 1, from: db("file-organisation", "How files are stored"),
    statement: <>A block has 1,024 bytes, and 24 of them are taken by a header. A row has 90 bytes. How many blocks do 5,500 rows need, if no row may cross a border between blocks? And if they may?</>,
    answer: r`500,\ \ 495`, verify: "500, 495",
    solution: (
      <Solve
        idea={<>First take the header away. If rows may not cross borders, count whole rows for each block (round down). If they may, only the bytes count.</>}
        steps={[
          { do: <>Take the header away from the block.</>, math: r`1024 - 24 = 1000` },
          { do: <>Without crossing: whole rows.</>, math: r`\left\lfloor \frac{1000}{90} \right\rfloor = 11, \qquad \frac{5500}{11} = 500` },
          { do: <>With crossing: all bytes in a row.</>, math: r`\frac{5500 \cdot 90}{1000} = \frac{495000}{1000} = 495` },
        ]}
        check={<>In the first case each block wastes <M>{r`1000 - 990 = 10`}</M> bytes. In 500 blocks that’s 5,000 bytes, exactly the 5 blocks that the second way saves.</>}
      />
    ),
  },
  {
    id: "xd-9", band: 2, many: true, from: db("nested-queries", "SQL: nested and correlated queries"),
    statement: <><code>T(id, p)</code> has at least two rows, <code>p</code> is never NULL, and prices may repeat. Which queries give exactly one row, with the highest price, whatever is in the table?</>,
    options: opts(
      <code>SELECT MAX(p) FROM T</code>,
      <code>SELECT p FROM T ORDER BY p DESC LIMIT 1</code>,
      <code>SELECT p FROM T a WHERE NOT EXISTS (SELECT * FROM T b WHERE b.p &gt; a.p)</code>,
      <code>SELECT DISTINCT p FROM T WHERE p &gt;= (SELECT MAX(p) FROM T)</code>,
    ),
    verify: "A, B, D",
    solution: (
      <Solve
        idea={<>The largest price can stand in <strong>several</strong> rows. “Exactly one row” therefore means more than finding the right value: repeats must go. Test each query with the prices 5, 5 and 3.</>}
        choices={[
          <><code>MAX</code> makes one number out of the whole table. Without <code>GROUP BY</code> there’s only one group, so there’s exactly one row.</>,
          <>Sorted downwards and cut off after the first row. One row.</>,
          <>“There’s no row with a higher price.” Both rows with 5 pass. Two rows.</>,
          <>Both rows with 5 pass the test, because 5 is the largest price. <code>DISTINCT</code> then makes one row out of the two.</>,
        ]}
        right="A, B, D"
        check={<>With <code>SELECT DISTINCT</code> C would be right too. And if <code>p</code> could be NULL, B would be risky: some systems put NULL first when they sort downwards. That’s why the question rules it out.</>}
      />
    ),
  },
  {
    id: "xd-10", band: 2, many: true, from: db("splitting-tables", "Splitting tables safely"),
    statement: <>A table has the columns A, B, C and D, and the rules <Fds>{"A -> B, B -> C, C -> D"}</Fds>. Which splits lose no rows <em>and</em> no rule?</>,
    options: opts(<><code>AB</code>, <code>BC</code>, <code>CD</code></>, <><code>ABC</code>, <code>CD</code></>, <><code>AB</code>, <code>ACD</code></>, <><code>ABD</code>, <code>BC</code></>),
    verify: "A, B",
    solution: (
      <Solve
        idea={<>Two different tests for a split. <strong>Lossless</strong>: joining gives exactly the old rows. For two parts, their common columns must be a key of one of them. <strong>Keeps the rules</strong>: every rule can be checked inside a single part (or follows from such rules).</>}
        choices={[
          <>B is common to <code>AB</code> and <code>BC</code>, and B is a key of <code>BC</code>. C is common to that and <code>CD</code>, and it’s a key of <code>CD</code>. Each rule stands inside one part.</>,
          <>C is common, and it’s a key of <code>CD</code>. <Fds>{"A -> B"}</Fds> and <Fds>{"B -> C"}</Fds> are in <code>ABC</code>, <Fds>{"C -> D"}</Fds> in <code>CD</code>.</>,
          <>A is common and a key of both. Lossless. But B and C never stand in the same part, so <Fds>{"B -> C"}</Fds> is lost.</>,
          <>B is common and a key of <code>BC</code>. Lossless. But C and D never meet, so <Fds>{"C -> D"}</Fds> is lost.</>,
        ]}
        right="A, B"
        check={<>All four pass the first test. What does a lost rule mean in practice? In C, somebody could store two rows with the same B and different Cs, and neither table would notice.</>}
      />
    ),
  },
  {
    id: "xd-11", band: 1, from: db("types-and-scaling", "Data types and normalising values"),
    statement: <>A column has the mean 20 and the standard deviation 4. Each value <M>x</M> is replaced by <M>{r`3x - 10`}</M>. What are the new mean and the new standard deviation? And what&rsquo;s the z-score of the value that was 26 before?</>,
    answer: r`50,\ \ 12,\ \ 1.5`, verify: "50, 12, 1.5",
    solution: (
      <Solve
        idea={<>Shifting and stretching: if every value is multiplied by <M>{r`a`}</M> and moved by <M>{r`b`}</M>, the <strong>mean</strong> does the same. The <strong>standard deviation</strong> only feels the factor, because moving everything doesn’t change the distances. The <strong>z-score</strong> says how many standard deviations a value lies from the mean.</>}
        steps={[
          { do: <>The mean moves like any single value: times 3, minus 10.</>, math: r`3 \cdot 20 - 10 = 50` },
          { do: <>The new standard deviation.</>, math: r`3 \cdot 4 = 12` },
          { do: <>The value 26 goes the same way:</>, math: r`3 \cdot 26 - 10 = 68` },
          { do: <>Its z-score is the distance from the new mean, measured in new standard deviations.</>, math: r`\frac{68 - 50}{12} = \frac{18}{12} = 1.5` },
        ]}
        check={<>Before, it was <M>{r`(26 - 20)/4 = 1.5`}</M> as well. A z-score doesn’t change when you change the unit, as long as the factor is positive. That’s the reason for using it.</>}
      />
    ),
  },
  {
    id: "xd-12", band: 2, from: db("joins-and-groups", "SQL: joins and groups"),
    statement: (
      <>
        How many rows does each query give?
        <RowTable name="Sale" cols="id* shop amount" rows="1 A 5 | 2 A 12 | 3 A 20 | 4 B 15 | 5 B 8 | 6 C 30 | 7 C 10 | 8 D 4" />
      </>
    ),
    code: `SELECT shop FROM Sale WHERE amount >= 10
GROUP BY shop HAVING COUNT(*) >= 2;
SELECT shop FROM Sale
GROUP BY shop HAVING COUNT(*) >= 2 AND MIN(amount) >= 10`,
    answer: r`2,\ \ 1`, verify: "2, 1",
    solution: (
      <Solve
        idea={<><code>WHERE</code> judges single <strong>rows</strong>, before the groups are made. <code>HAVING</code> judges whole <strong>groups</strong>, afterwards. So a small sale is thrown out in the first query, but in the second it stays in its group and can spoil it.</>}
        steps={[
          { do: <>First query: keep sales of 10 or more, and then group.</>, why: <><RowTable cols="shop kept number" rows="A 12,_20 2 | B 15 1 | C 30,_10 2" /><MathBlock tight>{r`2 \text{ rows: A and C}`}</MathBlock></> },
          { do: <>Second query: group everything, then test the number and the smallest.</>, why: <><RowTable cols="shop all number smallest" rows="A 5,_12,_20 3 5 | B 15,_8 2 8 | C 30,_10 2 10 | D 4 1 4" /><MathBlock tight>{r`1 \text{ row: C}`}</MathBlock></> },
        ]}
        check={<>In words: the first asks for shops with at least two large sales, the second for shops with at least two sales that are <strong>all</strong> large. A has two large ones and a small one, so it shows the difference.</>}
      />
    ),
  },
  {
    id: "xd-13", band: 2, from: db("keys-and-null", "Keys, foreign keys and NULL"),
    statement: (
      <>
        Player.team has <code>ON DELETE SET NULL</code>, and Shirt.player has <code>ON DELETE CASCADE</code>. You delete team 1, and then all players whose team is NULL. How many rows are left in Player, and how many in Shirt?
        <Tables><RowTable name="Team" cols="id*" rows="1 | 2 | 3" /><RowTable name="Player" cols="id* team>" rows="1 1 | 2 1 | 3 2 | 4 NULL | 5 3" /><RowTable name="Shirt" cols="nr* player>" rows="7 1 | 8 2 | 9 2 | 10 3 | 11 4 | 12 5 | 13 5" /></Tables>
      </>
    ),
    answer: r`2,\ \ 3`, verify: "2, 3",
    solution: (
      <Solve
        idea={<>Go step by step and look at the arrows that point at the deleted rows. <code>SET NULL</code> empties the pointer and keeps the row. <code>CASCADE</code> deletes the row that points.</>}
        steps={[
          { do: <>Delete team 1. Players 1 and 2 pointed there, so their team becomes NULL. Nothing else happens.</>, why: <><RowTable cols="id team" rows="1 NULL | 2 NULL | 3 2 | 4 NULL | 5 3" /></> },
          { do: <>Delete all players whose team is NULL: 1, 2 and 4 (who had none before).</>, math: r`\text{left: players } 3, 5 \quad\Rightarrow\quad 2` },
          { do: <>Their shirts go along: 7, 8, 9 and 11.</>, math: r`\text{left: shirts } 10, 12, 13 \quad\Rightarrow\quad 3` },
        ]}
        check={<>Shirts 12 and 13 both belong to player 5, who’s still there. And after the first step all 5 players and all 7 shirts were still there: <code>SET NULL</code> deletes nothing.</>}
      />
    ),
  },
  {
    id: "xd-14", band: 2, from: db("bins-samples-and-codes", "Discretising, sampling and compressing"),
    statement: <>Four letters make up 40%, 30%, 20% and 10% of a text. How many bits does a Huffman code need for each letter, on average? And how many bits does it save on 1,000 letters, compared with two bits for every letter?</>,
    answer: r`1.9,\ \ 100`, verify: "1.9, 100",
    solution: (
      <Solve
        idea={<><strong>Huffman</strong>: join the two rarest again and again, until one is left. Each time a letter is part of a join, its code word gets one bit longer. So rare letters get long words and frequent ones short words.</>}
        steps={[
          { do: <>Join 10% and 20%. Now there are 40, 30 and 30.</> },
          { do: <>Join the two 30s. Now there are 60 and 40. Join them.</> },
          { do: <>Count how often each letter was joined.</>, why: <><RowTable cols="share bits" rows="40% 1 | 30% 2 | 20% 3 | 10% 3" /></> },
          { do: <>Multiply each length by the share of its letter, and add up.</>, math: r`0.4 \cdot 1 + 0.3 \cdot 2 + 0.2 \cdot 3 + 0.1 \cdot 3 = 1.9` },
          { do: <>On 1,000 letters, against 2 bits each.</>, math: r`2000 - 1900 = 100` },
        ]}
        check={<>The sums of the joined pairs give the same: <M>{r`0.3 + 0.6 + 1 = 1.9`}</M>. That’s a quick way to the average without drawing the tree.</>}
      />
    ),
  },
  {
    id: "xd-15", band: 3, many: true, from: db("normal-forms", "Normal forms"),
    statement: <>A table has exactly two columns, A and B. Which are true, whatever the rules are?</>,
    hints: [<span key="1">There aren&rsquo;t many sets of rules for two columns. Which rules are possible at all?</span>, <span key="2">None, one of two, or both. Go through these cases for each claim.</span>],
    options: opts(<>It&rsquo;s in Boyce-Codd normal form.</>, <>It has one or two candidate keys.</>, <>One of the two columns alone is always a key.</>, <>Splitting it into two tables with one column each is lossless.</>),
    verify: "A, B",
    technique: "list all cases when there are only four",
    solution: (
      <Solve
        idea={<>With only two columns there are very few cases: no rule, <Fds>{"A -> B"}</Fds>, <Fds>{"B -> A"}</Fds>, or both. Everything else is trivial. So go through all four cases for each claim.</>}
        steps={[
          { do: <>The four cases and their keys.</>, why: <><RowTable cols="rules keys" rows="none AB | A_gives_B A | B_gives_A B | both A_and_B" /></> },
          { do: <>In every case, each left side is a key.</> },
        ]}
        choices={[
          <>In all four cases every left side is a key. That’s just what Boyce-Codd asks for. So every table with two columns is in this form.</>,
          <>Look at the table: one key in the first three cases, and two in the last, when each column gives the other.</>,
          <>If neither column gives the other, no single one is a key. Then only the pair is.</>,
          <>Two tables without a common column give back <strong>all</strong> combinations.</>,
        ]}
        right="A, B"
        check={<>For D take the rows (1, 1) and (2, 2). The parts have 1, 2 and 1, 2, and joining makes four rows out of them. A is worth remembering: a table with two columns never needs to be split.</>}
      />
    ),
  },
  {
    id: "xd-16", band: 2, from: db("tuple-calculus", "Tuple calculus"),
    statement: (
      <>
        How many rows does <Alg>{"{ e.name | e ∈ Emp ∧ ∀f ∈ Emp (f.dept = e.dept ⇒ f.pay ≤ e.pay) }"}</Alg> give? And how many, if you replace ≤ by &lt;?
        <RowTable name="Emp" cols="name* dept pay" rows="Ada it 90 | Ben it 90 | Cy hr 50 | Di hr 60 | Eve pr 70" />
      </>
    ),
    answer: r`4,\ \ 0`, verify: "4, 0",
    solution: (
      <Solve
        idea={<>Read the condition: for <strong>every</strong> person f: if f is in e’s department, then f earns at most as much as e. So nobody in the department beats e. With &lt; it would say that everybody in the department earns <strong>less</strong> than e. And “everybody” includes e.</>}
        steps={[
          { do: <>With ≤, look for the top of each department.</>, why: <><RowTable cols="dept pays top" rows="it 90,_90 Ada,_Ben | hr 50,_60 Di | pr 70 Eve" /><MathBlock tight>{r`4`}</MathBlock></> },
          { do: <>With &lt;: take f = e. The person is in their own department and would have to earn less than themselves.</>, math: r`0` },
        ]}
        check={<>To ask for a <strong>sole</strong> leader, leave e out of the comparison: add “and f isn’t e” to the condition. Then Di and Eve would come out, but not Ada and Ben.</>}
      />
    ),
  },
  {
    id: "xd-17", band: 1, from: db("bins-samples-and-codes", "Discretising, sampling and compressing"),
    statement: <>The values 2, 3, 5, 8, 13, 21, 34 and 55 are put into two bins. How many are in the first bin if both bins are equally wide? And if they&rsquo;re equally deep, what&rsquo;s the mean of the second bin?</>,
    answer: r`6,\ \ 30.75`, verify: "6, 30.75",
    solution: (
      <Solve
        idea={<><strong>Equal width</strong> cuts the range into equal pieces, whatever is in them. <strong>Equal depth</strong> puts the same number of values into each bin. For equal width you only need the two ends. For equal depth you count.</>}
        steps={[
          { do: <>Equal width: the range is <M>{r`55 - 2 = 53`}</M>, so each bin is 26.5 wide. The border is at</>, math: r`2 + 26.5 = 28.5` },
          { do: <>Below it are 2, 3, 5, 8, 13 and 21.</>, math: r`6` },
          { do: <>Equal depth: four values in each. The second bin has 13, 21, 34, 55.</>, math: r`\frac{13 + 21 + 34 + 55}{4} = \frac{123}{4} = 30.75` },
        ]}
        check={<>The values grow faster and faster, so bins of equal width are crowded on the left: 6 against 2. Equal depth repairs that, but its bins have very different widths.</>}
      />
    ),
  },
  {
    id: "xd-18", band: 1, from: db("relational-algebra", "Relational algebra: select, project, join"),
    statement: (
      <>
        How many rows does <Alg>{"π[B, C](R ⋈ S)"}</Alg> have? And <Alg>{"R ⟗ S"}</Alg>?
        <Tables><RowTable name="R" cols="A B" rows="1 x | 2 x | 3 y | 4 z" /><RowTable name="S" cols="B C" rows="x 5 | y 5 | y 6 | w 7" /></Tables>
      </>
    ),
    answer: r`3,\ \ 6`, verify: "3, 6",
    solution: (
      <Solve
        idea={<>Do the join first, then the projection. And remember that algebra works with <strong>sets</strong>: equal rows become one. The full join adds every row that found no partner, from both sides.</>}
        steps={[
          { do: <>Join the two tables: rows fit together where B is the same.</>, why: <><RowTable cols="A B C" rows="1 x 5 | 2 x 5 | 3 y 5 | 3 y 6" /></> },
          { do: <>Only B and C: the first two rows are the same now.</>, why: <><RowTable cols="B C" rows="x 5 | y 5 | y 6" /><MathBlock tight>{r`3`}</MathBlock></> },
          { do: <>The full join: 4 rows, plus (4, z) from the left, plus (w, 7) from the right.</>, math: r`4 + 1 + 1 = 6` },
        ]}
        check={<>In SQL the projection would give 4 rows, because SQL keeps repeats unless you write <code>DISTINCT</code>. That’s an important difference between the two.</>}
      />
    ),
  },
  {
    id: "xd-19", band: 2, from: db("", "Entities and relationships"),
    statement: <>A lesson is a weak entity. It&rsquo;s owned by a course, whose key is <em>code</em>, and has the partial key <em>nr</em>. Students have the key <em>id</em>. A student attends many lessons, a lesson has many students, and each time the minutes are written down. How many columns does the primary key of the table <em>Attends</em> have? And how many columns does the table have in all?</>,
    answer: r`3,\ \ 4`, verify: "3, 4",
    solution: (
      <Solve
        idea={<>A <strong>weak entity</strong> has no key of its own. A lesson is only known by its course <strong>and</strong> its number. A many-to-many relationship becomes a table whose key consists of the keys of both sides.</>}
        steps={[
          { do: <>A lesson has a number only within its course. So its key needs both columns.</>, math: r`\text{code, nr} \quad (2)` },
          { do: <>A student has an id of their own, so one column is enough.</>, math: r`\text{id} \quad (1)` },
          { do: <>The key of Attends: both together.</>, math: r`2 + 1 = 3` },
          { do: <>The minutes are one more column, outside the key.</>, math: r`3 + 1 = 4` },
        ]}
        check={<>Leave out the code: with only id and nr, lesson 1 in maths and lesson 1 in art would get mixed up. Whenever a weak entity takes part in something, its long key comes along.</>}
      />
    ),
  },
  {
    id: "xd-20", band: 1, many: true, from: db("functional-dependencies", "Functional dependencies"),
    statement: (
      <>
        Which dependencies do these rows <em>not</em> contradict?
        <RowTable cols="A B C D" rows="1 1 2 3 | 1 2 2 3 | 2 1 3 3 | 2 2 3 4" />
      </>
    ),
    options: opts(<Fds>{"A -> C"}</Fds>, <Fds>{"D -> A"}</Fds>, <Fds>{"BC -> D"}</Fds>, <Fds>{"B -> D"}</Fds>),
    verify: "A, C",
    solution: (
      <Solve
        idea={<>Look for two rows that agree on the left side and differ on the right. If you find some, the rule is contradicted. If the left side never repeats, there’s nothing to contradict.</>}
        choices={[
          <>A = 1 comes with C = 2 both times, A = 2 with C = 3 both times. Fine.</>,
          <>D = 3 appears in one row with A = 1 and in another with A = 2. The same left side, two right sides: the rule is broken.</>,
          <>The pairs (B, C) are 12, 22, 13, 23. None repeats. Fine.</>,
          <>B = 2 appears once with D = 3 and once with D = 4. So the rule is broken.</>,
        ]}
        right="A, C"
        check={<>Not contradicted isn’t the same as true. Rows can only disprove a dependency. Whether it’s a rule, only somebody who knows the business can say.</>}
      />
    ),
  },
  {
    id: "xd-21", band: 3, from: db("finding-keys", "Finding every key"),
    statement: <>A table has the columns A, B, C, D and E, and the rules <Fds>{"A -> C, BC -> D, D -> E, E -> B"}</Fds>. How many candidate keys does it have? And how many superkeys?</>,
    hints: [<span key="1">Which column is on no right side? It&rsquo;s in every key.</span>, <span key="2">B, D and E lead to each other once A is there. So a superkey needs A and at least one of them. What about C?</span>],
    answer: r`3,\ \ 14`, verify: "3, 14",
    technique: "say what a superkey needs, then count the choices",
    solution: (
      <Solve
        idea={<>A is on no right side, so it’s in every key. Then look at the rest: <Fds>{"BC -> D, D -> E, E -> B"}</Fds> is nearly a ring, as soon as you have C. For the superkeys, count all sets that contain one of the keys.</>}
        steps={[
          { do: <>A gives C. Now add one more.</>, why: <><RowTable cols="set way result" rows="AB BC_gives_D,_then_E key | AD D_gives_E,_then_B key | AE E_gives_B,_then_D key | AC nothing_new stuck" /><MathBlock tight>{r`3 \text{ keys}`}</MathBlock></> },
          { do: <>A superkey has A, and at least one of B, D and E. C may be in or out.</>, math: r`(2^3 - 1) \cdot 2 = 7 \cdot 2 = 14` },
        ]}
        check={<>The other way: there are <M>{r`2^4 = 16`}</M> sets with A. Only <code>A</code> and <code>AC</code> don’t reach everything. So <M>{r`16 - 2 = 14`}</M>.</>}
      />
    ),
  },
  {
    id: "xd-22", band: 2, from: db("indexes", "Indexes"),
    statement: <>A table has 200,000 rows, 20 to a block, and is sorted by its key. How many blocks does a binary search read at most? Now add a sparse index with one entry for each block, 100 entries to an index block, and as many levels as needed until there&rsquo;s a single block on top. How many blocks does a search read, with the table?</>,
    answer: r`14,\ \ 3`, verify: "14, 3",
    solution: (
      <Solve
        idea={<>Binary search <strong>halves</strong> each time. An index with 100 entries in a block divides by 100 each time. So count for one how often you double, for the other how often you divide by 100.</>}
        steps={[
          { do: <>First see how many blocks the table fills.</>, math: r`\frac{200000}{20} = 10000` },
          { do: <>With halving, find the power of 2 that covers all these blocks:</>, math: r`2^{13} = 8192 < 10000 \le 16384 = 2^{14} \quad\Rightarrow\quad 14` },
          { do: <>The index: 10,000 entries, one for each block.</>, math: r`\frac{10000}{100} = 100 \text{ blocks}, \qquad \frac{100}{100} = 1 \text{ block}` },
          { do: <>Two levels, and then the block of the table.</>, math: r`2 + 1 = 3` },
        ]}
        check={<>One division by 100 is worth between 6 and 7 halvings, since <M>{r`2^6 = 64`}</M> and <M>{r`2^7 = 128`}</M>. Two of them make about 13 or 14. It fits.</>}
      />
    ),
  },
  {
    id: "xd-23", band: 2, from: db("nested-queries", "SQL: nested and correlated queries"),
    statement: (
      <>
        Both queries are meant to find what&rsquo;s in A and not in B. How many rows does each one give?
        <Tables><RowTable name="A" cols="x" rows="1 | 2 | 2 | NULL | 4" /><RowTable name="B" cols="x" rows="2 | NULL" /></Tables>
      </>
    ),
    code: `SELECT x FROM A WHERE x NOT IN (SELECT x FROM B);
SELECT A.x FROM A LEFT JOIN B ON A.x = B.x WHERE B.x IS NULL`,
    answer: r`0,\ \ 3`, verify: "0, 3",
    solution: (
      <Solve
        idea={<><code>NOT IN</code> means: different from <strong>every</strong> value in the list. If there’s a NULL in the list, “different from NULL” is unknown, and so the whole condition is never true. The left join works differently: it looks for a partner and keeps those who found none.</>}
        steps={[
          { do: <>First query: for each x, ask “x ≠ 2 and x ≠ NULL”.</>, why: <><RowTable cols="x differs whole" rows="1 true unknown | 2 false false | 4 true unknown" /><MathBlock tight>{r`0 \text{ rows}`}</MathBlock></> },
          { do: <>Second query: who finds no partner? The two 2s find one. 1 and 4 don’t. And NULL equals nothing, not even the NULL in B.</>, math: r`1, \ \text{NULL}, \ 4 \quad\Rightarrow\quad 3` },
        ]}
        check={<>Take the NULL out of B, and the first query gives 1 and 4. The NULL in A still doesn’t pass. That’s why many people avoid <code>NOT IN</code> with a subquery and write <code>NOT EXISTS</code> instead.</>}
      />
    ),
  },
  {
    id: "xd-24", band: 2, from: db("cubes", "Cubes and concept hierarchies"),
    statement: <>A cube has the time (day, month, year), the place (shop, city) and the product (item). Each dimension can also be left out completely. How many cuboids are there? And in how many of them is the time left out?</>,
    answer: r`24,\ \ 6`, verify: "24, 6",
    solution: (
      <Solve
        idea={<>For each dimension you choose <strong>one</strong> level, or you leave the dimension out completely, which means “all”. So each has one choice more than it has levels. The choices are independent, so multiply.</>}
        steps={[
          { do: <>Time 3 levels, place 2, product 1, each plus “left out”.</>, math: r`(3 + 1)(2 + 1)(1 + 1) = 4 \cdot 3 \cdot 2 = 24` },
          { do: <>With the time left out there’s only one choice for it.</>, math: r`1 \cdot 3 \cdot 2 = 6` },
        ]}
        check={<>The time has 4 choices, and each appears equally often. So it’s left out in a quarter of the 24, and that’s 6.</>}
      />
    ),
  },
  {
    id: "xd-25", band: 2, many: true, from: db("sql-one-table", "SQL: one table"),
    statement: <><code>R(a, b)</code> has no key, so rows may repeat. Neither column is ever NULL. Which queries always give the same rows as the algebra expression <Alg>{"π[a](σ[b = 1](R))"}</Alg>, without repeats?</>,
    options: opts(<code>SELECT a FROM R WHERE b = 1</code>, <code>SELECT DISTINCT a FROM R WHERE b = 1</code>, <code>SELECT a FROM R WHERE b = 1 GROUP BY a</code>, <code>SELECT a FROM R GROUP BY a HAVING MAX(b) = 1</code>),
    verify: "B, C",
    solution: (
      <Solve
        idea={<>Algebra works with sets, so every <code>a</code> comes once. SQL keeps repeats unless you say otherwise. So look for two things: does the query test the right <strong>rows</strong>, and does it remove repeats?</>}
        choices={[
          <>The right rows, but if (7, 1) is stored twice, 7 comes twice.</>,
          <>The expression drops all columns except a, and a relation has no repeated rows. <code>DISTINCT</code> removes the repeats in SQL too, so it’s the same.</>,
          <><code>GROUP BY a</code> makes one group for each value of a, and each group gives one row. So nothing is repeated, and the result is the same.</>,
          <>It asks for groups whose <strong>largest</strong> b is 1. A value with b = 1 and b = 2 is lost.</>,
        ]}
        right="B, C"
        check={<>Test with the rows (7, 1), (7, 1), (8, 1), (8, 2). The expression gives 7 and 8. A gives 7, 7, 8. D gives only 7. B and C are right.</>}
      />
    ),
  },
];
