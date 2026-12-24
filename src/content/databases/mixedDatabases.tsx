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
      <>
        <p>No rule gives A or D, so both are in every key. <code>AD</code> alone gives nothing more. With B you get C and then E. With C you get E and then B. With E you get B and then C. So <code>ABD</code>, <code>ACD</code> and <code>ADE</code> are the keys.</p>
        <p>Now every column is prime. Then third normal form can&rsquo;t fail. Boyce-Codd does: B isn&rsquo;t a superkey, and it determines C.</p>
        <p><strong>Check:</strong> if every column stands in some key, you can skip the test for second and third form. Only the left sides are left to look at.</p>
      </>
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
      <>
        <p>The left join keeps all five clubs. Film and judo have nobody, so <code>m.name</code> is NULL in their row, and <code>COUNT(m.name)</code> gives 0.</p>
        <p>The second query only knows clubs that appear in Member: chess, choir and hiking. And the NULLs form a group of their own: 4 rows.</p>
        <p><strong>Check:</strong> with <code>COUNT(*)</code> in the first query, film and judo would show 1, because the left join has made one row for each of them.</p>
      </>
    ),
  },
  {
    id: "xd-3", band: 1, from: db("relational-algebra", "Relational algebra: select, project, join"),
    statement: <>Orders has 300 rows and Customer has 40. Every order points at exactly one customer, with a foreign key that&rsquo;s never NULL, and that&rsquo;s the only column the two share. 12 customers have no order. How many rows does the natural join have? And the full outer join?</>,
    answer: r`300,\ \ 312`, verify: "300, 312",
    solution: (
      <>
        <p>Each order finds exactly one customer, so the join has one row for each order: 300. The full join adds everybody without a partner. All orders have one, and 12 customers don&rsquo;t.</p>
        <p><strong>Check:</strong> the cross product would have 12,000 rows. Along a foreign key, a join never makes the many side longer.</p>
      </>
    ),
  },
  {
    id: "xd-4", band: 2, from: db("b-plus-trees", "B+ trees"),
    statement: <>In a B+ tree, an inner node has at most 50 children and at least 25, and a leaf holds at most 40 keys and at least 20. The root may have fewer, but at least 2 children. The tree holds 60,000 keys. What&rsquo;s the smallest number of levels it can have, counting the leaves and the root? And the largest?</>,
    answer: r`3,\ \ 4`, verify: "3, 4",
    solution: (
      <>
        <p>As full as possible: <M>{r`60{,}000 / 40 = 1500`}</M> leaves, <M>{r`1500/50 = 30`}</M> nodes above them, and one root. That&rsquo;s 3 levels.</p>
        <p>As empty as possible: 3,000 leaves, 120 nodes, then <M>{r`\lfloor 120/25 \rfloor = 4`}</M>, and one root. That&rsquo;s 4.</p>
        <p><strong>Check:</strong> two levels hold at most <M>{r`50 \cdot 40 = 2000`}</M> keys, too few. Five levels need at least <M>{r`2 \cdot 25 \cdot 25 \cdot 25 \cdot 20 = 625{,}000`}</M>, too many.</p>
      </>
    ),
  },
  {
    id: "xd-5", band: 1, from: db("from-diagram-to-tables", "From diagram to tables"),
    statement: <>A clinic has doctors, patients and rooms, each with a key of one attribute. Each patient lies in exactly one room. A doctor treats many patients, and a patient is treated by many doctors, each time with a start date. A doctor can have several phone numbers. How many tables do you need at least, if no cell may be empty? And how many foreign keys do they have in all?</>,
    answer: r`5,\ \ 4`, verify: "5, 4",
    solution: (
      <>
        <p>Three for the entities. One for <em>treats</em>, because it&rsquo;s many-to-many. One for the phone numbers, because there may be several. &ldquo;Lies in&rdquo; needs none: it becomes a column of Patient.</p>
        <p>Foreign keys: Patient to Room, <em>treats</em> to Doctor and to Patient, and Phone to Doctor. That&rsquo;s 4.</p>
        <p><strong>Check:</strong> the date belongs in <em>treats</em>. It says something about a pair, and not about the doctor or the patient.</p>
      </>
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
      <>
        <p>Four people and two languages make 8 pairs. Five of them are in Speaks. Missing are Ben with de, and Dia with de and with en: 3 rows.</p>
        <p>Whoever has nothing missing speaks both: Ana and Cem. So the division gives 2 rows.</p>
        <p><strong>Check:</strong> Cem also speaks French. That&rsquo;s no harm, because Lang doesn&rsquo;t ask about it.</p>
      </>
    ),
  },
  {
    id: "xd-7", band: 2, many: true, from: db("warehouse-schemas", "Warehouse schemas and measures"),
    statement: <>You&rsquo;ve kept four numbers for each shop and month: the number of sales, their total, the smallest sale, and the number of different customers. The single sales are gone. What can you still work out exactly?</>,
    options: opts(<>the average sale of a shop in the whole year</>, <>the median sale of a shop in the whole year</>, <>the number of different customers of a shop in the whole year</>, <>the smallest sale of all shops together in the whole year</>),
    verify: "A, D",
    solution: (
      <>
        <p>A: add the totals, add the numbers of sales, and divide. D: the smallest of the smallest.</p>
        <p><strong>B</strong> needs the sales themselves. <strong>C</strong>: somebody who came in March and in May is counted twice, and you can&rsquo;t see that any more.</p>
        <p><strong>Check:</strong> two small shops with the same numbers and different medians: sales 1, 5, 6 and 1, 4, 7. Both have 3 sales, a total of 12 and a smallest sale of 1.</p>
      </>
    ),
  },
  {
    id: "xd-8", band: 1, from: db("file-organisation", "How files are stored"),
    statement: <>A block has 1,024 bytes, and 24 of them are taken by a header. A row has 90 bytes. How many blocks do 5,500 rows need, if no row may cross a border between blocks? And if they may?</>,
    answer: r`500,\ \ 495`, verify: "500, 495",
    solution: (
      <>
        <MathBlock>{r`\left\lfloor \tfrac{1000}{90} \right\rfloor = 11, \qquad \tfrac{5500}{11} = 500, \qquad \tfrac{5500 \cdot 90}{1000} = 495.`}</MathBlock>
        <p><strong>Check:</strong> in the first case, each block wastes <M>{r`1000 - 990 = 10`}</M> bytes. In 500 blocks, that&rsquo;s 5,000 bytes, exactly the 5 blocks that the second way saves.</p>
      </>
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
      <>
        <p>A, B and D give the price once, even if several rows share it.</p>
        <p><strong>C</strong> finds the right price, but gives one row for <em>each</em> id that has it. With <code>DISTINCT</code> it would be fine.</p>
        <p><strong>Check:</strong> try the prices 5, 5 and 3. C gives two rows.</p>
      </>
    ),
  },
  {
    id: "xd-10", band: 2, many: true, from: db("splitting-tables", "Splitting tables safely"),
    statement: <>A table has the columns A, B, C and D, and the rules <Fds>{"A -> B, B -> C, C -> D"}</Fds>. Which splits lose no rows <em>and</em> no rule?</>,
    options: opts(<><code>AB</code>, <code>BC</code>, <code>CD</code></>, <><code>ABC</code>, <code>CD</code></>, <><code>AB</code>, <code>ACD</code></>, <><code>ABD</code>, <code>BC</code></>),
    verify: "A, B",
    solution: (
      <>
        <p>In A and B, the common column of two neighbouring parts is a key of one of them, and each rule stands inside one part.</p>
        <p><strong>C</strong> is lossless, since A is the key of <code>AB</code>. But B and C never meet, so <Fds>{"B -> C"}</Fds> is lost. <strong>D</strong> is lossless too, and loses <Fds>{"C -> D"}</Fds>.</p>
        <p><strong>Check:</strong> &ldquo;lossless&rdquo; and &ldquo;keeps the rules&rdquo; are two different tests. All four splits pass the first.</p>
      </>
    ),
  },
  {
    id: "xd-11", band: 1, from: db("types-and-scaling", "Data types and normalising values"),
    statement: <>A column has the mean 20 and the standard deviation 4. Each value <M>x</M> is replaced by <M>{r`3x - 10`}</M>. What are the new mean and the new standard deviation? And what&rsquo;s the z-score of the value that was 26 before?</>,
    answer: r`50,\ \ 12,\ \ 1.5`, verify: "50, 12, 1.5",
    solution: (
      <>
        <p>The mean goes along: <M>{r`3 \cdot 20 - 10 = 50`}</M>. The spread only feels the factor: 12. And 26 becomes 68, with the z-score <M>{r`\tfrac{68 - 50}{12} = 1.5`}</M>.</p>
        <p><strong>Check:</strong> before, it was <M>{r`\tfrac{26 - 20}{4} = 1.5`}</M> as well. Shifting and stretching don&rsquo;t change a z-score, as long as the factor is positive.</p>
      </>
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
      <>
        <p>In the first, small sales are deleted <em>before</em> the groups are formed. A keeps 12 and 20, C keeps 30 and 10. B has only one left.</p>
        <p>In the second, all sales stay in the groups, and a single small one spoils the shop. A has a 5. Only C is left.</p>
        <p><strong>Check:</strong> <code>WHERE</code> judges rows, and <code>HAVING</code> judges groups.</p>
      </>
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
      <>
        <p>Deleting team 1 empties the team of players 1 and 2. Player 4 had none before. So these three are deleted, and players 3 and 5 stay.</p>
        <p>The shirts go with their players: 7, 8, 9 and 11. Left are 10, 12 and 13.</p>
        <p><strong>Check:</strong> after the first step, all 5 players and all 7 shirts are still there. <code>SET NULL</code> deletes nothing.</p>
      </>
    ),
  },
  {
    id: "xd-14", band: 2, from: db("bins-samples-and-codes", "Discretising, sampling and compressing"),
    statement: <>Four letters make up 40%, 30%, 20% and 10% of a text. How many bits does a Huffman code need for each letter, on average? And how many bits does it save on 1,000 letters, compared with two bits for every letter?</>,
    answer: r`1.9,\ \ 100`, verify: "1.9, 100",
    solution: (
      <>
        <p>Join the two rarest, 10% and 20%, to 30%. Join that with the other 30%, and then with 40%. The lengths are 1, 2, 3 and 3:</p>
        <MathBlock>{r`0.4 \cdot 1 + 0.3 \cdot 2 + 0.2 \cdot 3 + 0.1 \cdot 3 = 1.9.`}</MathBlock>
        <p>On 1,000 letters: <M>{r`2000 - 1900 = 100`}</M> bits.</p>
        <p><strong>Check:</strong> the sums of the joined pairs give the same: <M>{r`0.3 + 0.6 + 1 = 1.9`}</M>.</p>
      </>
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
      <>
        <p>A: the only rules that say something are <Fds>{"A -> B"}</Fds> and <Fds>{"B -> A"}</Fds>. If one holds, its left side is a key. B: without rules the key is <code>AB</code>, with one rule it&rsquo;s that left side, and with both there are two keys.</p>
        <p><strong>C</strong> fails without any rule. <strong>D</strong>: two tables without a common column give back <em>all</em> combinations.</p>
        <p><strong>Check:</strong> the rows (1, 1) and (2, 2) come back from D as four rows.</p>
      </>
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
      <>
        <p>It asks for those whom nobody in their own department beats: Ada and Ben share the top in it, Di leads hr, and Eve is alone in pr.</p>
        <p>With &lt;, everybody in the department would have to earn <em>less</em>, and that includes the person themselves. Nobody earns less than themselves: 0.</p>
        <p><strong>Check:</strong> to ask for a sole leader, you&rsquo;d have to leave <M>e</M> out of the comparison: <M>{r`f \ne e`}</M>.</p>
      </>
    ),
  },
  {
    id: "xd-17", band: 1, from: db("bins-samples-and-codes", "Discretising, sampling and compressing"),
    statement: <>The values 2, 3, 5, 8, 13, 21, 34 and 55 are put into two bins. How many are in the first bin if both bins are equally wide? And if they&rsquo;re equally deep, what&rsquo;s the mean of the second bin?</>,
    answer: r`6,\ \ 30.75`, verify: "6, 30.75",
    solution: (
      <>
        <p>Equally wide: from 2 to 55 it&rsquo;s 53, so the border is at <M>{r`2 + 26.5 = 28.5`}</M>. Six values are below.</p>
        <p>Equally deep: four values each. The second bin holds 13, 21, 34 and 55, with the mean <M>{r`\tfrac{123}{4} = 30.75`}</M>.</p>
        <p><strong>Check:</strong> the values grow faster and faster, so bins of equal width are crowded on the left. Equal depth repairs that.</p>
      </>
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
      <>
        <p>The join has 4 rows: 1 and 2 with (x, 5), and 3 with (y, 5) and (y, 6). Without A, the first two are the same: 3 rows.</p>
        <p>The full join adds what found no partner: the row with z on the left, and the one with w on the right. <M>{r`4 + 1 + 1 = 6`}</M>.</p>
        <p><strong>Check:</strong> in algebra, a projection removes duplicates. In SQL, you&rsquo;d have to ask for that with <code>DISTINCT</code>.</p>
      </>
    ),
  },
  {
    id: "xd-19", band: 2, from: db("", "Entities and relationships"),
    statement: <>A lesson is a weak entity. It&rsquo;s owned by a course, whose key is <em>code</em>, and has the partial key <em>nr</em>. Students have the key <em>id</em>. A student attends many lessons, a lesson has many students, and each time the minutes are written down. How many columns does the primary key of the table <em>Attends</em> have? And how many columns does the table have in all?</>,
    answer: r`3,\ \ 4`, verify: "3, 4",
    solution: (
      <>
        <p>A lesson is only known by code <em>and</em> nr. Many-to-many needs the keys of both sides: id, code and nr. The minutes are the fourth column.</p>
        <p><strong>Check:</strong> with only id and nr, lesson 1 in maths and lesson 1 in art would get mixed up.</p>
      </>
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
      <>
        <p>A: 1 always comes with 2, and 2 with 3. C: no two rows share B and C, so there&rsquo;s nothing to contradict.</p>
        <p><strong>B</strong>: D = 3 appears with A = 1 and with A = 2. <strong>D</strong>: B = 2 comes with 3 and with 4.</p>
        <p><strong>Check:</strong> rows can only disprove a dependency. Whether it&rsquo;s a rule, only somebody who knows the business can say.</p>
      </>
    ),
  },
  {
    id: "xd-21", band: 3, from: db("finding-keys", "Finding every key"),
    statement: <>A table has the columns A, B, C, D and E, and the rules <Fds>{"A -> C, BC -> D, D -> E, E -> B"}</Fds>. How many candidate keys does it have? And how many superkeys?</>,
    hints: [<span key="1">Which column is on no right side? It&rsquo;s in every key.</span>, <span key="2">B, D and E lead to each other once A is there. So a superkey needs A and at least one of them. What about C?</span>],
    answer: r`3,\ \ 14`, verify: "3, 14",
    technique: "say what a superkey needs, then count the choices",
    solution: (
      <>
        <p>A must be in it, and gives C. With B you get D and E. With D you get E and B. With E you get B and D. So <code>AB</code>, <code>AD</code> and <code>AE</code>.</p>
        <p>A superkey has A, at least one of B, D and E (<M>{r`2^3 - 1 = 7`}</M> ways), and C or not (2 ways): 14.</p>
        <p><strong>Check:</strong> all sets with A are 16. Only <code>A</code> and <code>AC</code> don&rsquo;t reach everything.</p>
      </>
    ),
  },
  {
    id: "xd-22", band: 2, from: db("indexes", "Indexes"),
    statement: <>A table has 200,000 rows, 20 to a block, and is sorted by its key. How many blocks does a binary search read at most? Now add a sparse index with one entry for each block, 100 entries to an index block, and as many levels as needed until there&rsquo;s a single block on top. How many blocks does a search read, with the table?</>,
    answer: r`14,\ \ 3`, verify: "14, 3",
    solution: (
      <>
        <p>10,000 blocks. Since <M>{r`2^{13} = 8192`}</M> is too small and <M>{r`2^{14} = 16{,}384`}</M> is enough, it takes at most 14 reads.</p>
        <p>The index has 10,000 entries in 100 blocks. One more level has 100 entries in a single block. So 2 levels, and then the block of the table: 3 reads.</p>
        <p><strong>Check:</strong> each index level divides by 100, and each step of the binary search only by 2.</p>
      </>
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
      <>
        <p>The first asks whether x differs from 2 <em>and</em> from NULL. The second half is unknown for every row, so no row passes.</p>
        <p>The second keeps the rows of A that found no partner: 1, 4 and the NULL, which equals nothing, not even the NULL in B.</p>
        <p><strong>Check:</strong> without the NULL in B, the first query would give 1 and 4. The NULL in A still wouldn&rsquo;t pass.</p>
      </>
    ),
  },
  {
    id: "xd-24", band: 2, from: db("cubes", "Cubes and concept hierarchies"),
    statement: <>A cube has the time (day, month, year), the place (shop, city) and the product (item). Each dimension can also be left out completely. How many cuboids are there? And in how many of them is the time left out?</>,
    answer: r`24,\ \ 6`, verify: "24, 6",
    solution: (
      <>
        <MathBlock>{r`(3 + 1)(2 + 1)(1 + 1) = 24, \qquad 1 \cdot 3 \cdot 2 = 6.`}</MathBlock>
        <p>The one more in each bracket is &ldquo;all&rdquo;, the dimension left out.</p>
        <p><strong>Check:</strong> the time has 4 choices, and they&rsquo;re equally frequent, so it&rsquo;s left out in a quarter of the 24.</p>
      </>
    ),
  },
  {
    id: "xd-25", band: 2, many: true, from: db("sql-one-table", "SQL: one table"),
    statement: <><code>R(a, b)</code> has no key, so rows may repeat. Neither column is ever NULL. Which queries always give the same rows as the algebra expression <Alg>{"π[a](σ[b = 1](R))"}</Alg>, without repeats?</>,
    options: opts(<code>SELECT a FROM R WHERE b = 1</code>, <code>SELECT DISTINCT a FROM R WHERE b = 1</code>, <code>SELECT a FROM R WHERE b = 1 GROUP BY a</code>, <code>SELECT a FROM R GROUP BY a HAVING MAX(b) = 1</code>),
    verify: "B, C",
    solution: (
      <>
        <p>Algebra works with sets, so each <code>a</code> comes once. B says so directly. C makes one group for each <code>a</code>, and that comes to the same.</p>
        <p><strong>A</strong> repeats a value that has two rows with <code>b = 1</code>. <strong>D</strong> asks for groups whose <em>largest</em> b is 1. A value with b = 1 and b = 2 would be lost.</p>
        <p><strong>Check:</strong> <code>HAVING SUM(b = 1) &gt; 0</code> would be the right group condition. But then <code>WHERE</code> is simpler.</p>
      </>
    ),
  },
];
