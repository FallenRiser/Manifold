import Link from "next/link";
import { LessonHeader, Callout, Proof, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { PredictPrompt } from "@/components/PredictPrompt";
import { Worked } from "@/components/Worked";
import { Snippet } from "@/components/Snippet";
import { Practice } from "@/components/Practice";
import { ErDraw, Outline, RowTable, Tables } from "@/components/dbDraw";
import { DiagramToTablesLab } from "@/components/labs/DiagramToTablesLab";
import { DATABASE_SETUP } from "@/lib/runtimeSetup";
import { TABLE_PROBLEMS } from "@/content/databases/tables";

const r = String.raw;
export const metadata = {
  title: "From diagram to tables — Manifold",
  description:
    "Turn any entity diagram into tables, and know why each rule is the way it is. One question decides them all: which table has the same key? Foreign keys, tables of their own, weak entities, specialisation, and the fewest tables you need. A lab, four worked examples and a graded problem set.",
};

const SKY = "var(--c-metrics)";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };

export default function DiagramToTablesPage() {
  return (
    <article>
      <LessonHeader
        chips={["Databases", "Beginner"]}
        title={<>From diagram to tables</>}
        intro={<>Your diagram has five rectangles and four diamonds. Does that make nine tables, or five, or something in between? Too many, and every question needs a join. Too few, and you
          write the same fact twice.</>}
      />

      <div className="lesson">
        <h2>The easy part: rectangles and ovals</h2>
        <ul>
          <li>Each entity set becomes a table, and each entity a row. The key of the entity is the <strong>primary key</strong> of the table, underlined here as well.</li>
          <li>A plain attribute becomes a column.</li>
          <li>A composite attribute becomes one column for each part. The whole gets none.</li>
          <li>A derived attribute gets no column. You compute it when you need it.</li>
          <li>
            A multivalued attribute gets a <em>table of its own</em>, since a cell holds one value. Its columns are the owner&rsquo;s key and the value, and both together are the key.
          </li>
        </ul>
        <Outline tables={["Customer: id*, first, last, city", "Phone: customer*>Customer, number*"]} />
        <p>
          The arrow marks a <strong>foreign key</strong>: a column whose values are keys of another table. It&rsquo;s how rows of two tables find each other.
        </p>

        <h2>One question for every diamond</h2>
        <p>
          Imagine first that every relationship gets a table of its own, with the keys of both sides. Then ask: <strong>what is the key of that table?</strong>
        </p>
        <ul>
          <li><strong>Many-to-many:</strong> a student appears many times and so does a course. Only the pair is unique.</li>
          <li><strong>One-to-many:</strong> each thing on the many side appears at most once. So its key alone is enough.</li>
          <li><strong>One-to-one:</strong> either key alone is enough.</li>
        </ul>
        <p>
          Now the rule that replaces all the others: <strong>tables with the same key can be merged</strong>. Each row of one meets at most one row of the other, so nothing is written twice.
        </p>

        <PredictPrompt
          accent={SKY}
          prompt={<>A van can have several drivers, and each driver has exactly one van. How many tables do you need, and where does the link go?</>}
          options={["Three: drivers, vans, and the links", "Two: the van goes into the driver's row", "Two: the drivers go into the van's row", "One table for everything"]}
          nudge="Locked in. The lab opens with this diagram. Change its labels and watch where the link goes."
        />

        <LabFrame
          accent={SKY}
          tryThis={<>Find a diagram that needs only one table, and one that needs three whatever you allow. Then take the opening diagram, untick &ldquo;every driver has a van&rdquo;, and see
            what allowing empty cells is worth.</>}
          insight={<>The labels decide <em>whether</em> the link can move in with someone: it goes to the many side, and with many-to-many it can&rsquo;t move in at all. The double lines
            decide whether it leaves empty cells there.</>}
        >
          <DiagramToTablesLab />
        </LabFrame>

        <div style={{ overflowX: "auto", overflowY: "hidden", margin: "1.4rem 0" }}>
          <table style={{ borderCollapse: "collapse", fontSize: 14.5, minWidth: 460 }}>
            <thead>
              <tr>{["relationship", "fewest tables, with empty cells allowed", "without empty cells"].map((h) => <th key={h} style={{ textAlign: "left", padding: "7px 14px 7px 0", borderBottom: "1.5px solid var(--border-strong)" }}>{h}</th>)}</tr>
            </thead>
            <tbody>
              {[["many-to-many", "3", "3"], ["one-to-many, many side total", "2", "2"], ["one-to-many, many side partial", "2", "3"], ["one-to-one, both total", "1", "1"], ["one-to-one, one side total", "1", "2"], ["one-to-one, both partial", "2", "3"]].map((row) => (
                <tr key={row[0]}>{row.map((c, i) => <td key={i} style={{ padding: "7px 14px 7px 0", borderBottom: "1px solid var(--border)", fontWeight: i ? 650 : 400 }}>{c}</td>)}</tr>
              ))}
            </tbody>
          </table>
        </div>
        <p>
          You needn&rsquo;t learn this table by heart. Ask which keys are equal, and whether a cell would stay empty, and each line follows. An empty cell holds <strong>NULL</strong>, and the{" "}
          <Link href="/learn/databases/keys-and-null" style={link}>next page</Link> is about the trouble it can cause.
        </p>

        <Callout color={SKY} title={<>The foreign key goes on the many side</>}>
          <Tables>
            <RowTable name="Driver" cols="id* name van>" rows="1 Ana KA7 | 2 Ben KA7 | 3 Cem MH2" />
            <RowTable name="Van" cols="plate* model" rows="KA7 Master | MH2 Transit" />
          </Tables>
          <p style={{ marginBottom: 0 }}>
            Try it the other way round. The row of KA7 would have to hold Ana <em>and</em> Ben, and a cell holds one value. You&rsquo;d have to repeat the whole van for each driver.
          </p>
        </Callout>

        <h2>Weak entities, triples and loops</h2>
        <ul>
          <li>
            A <strong>weak entity</strong> gets a table with the owner&rsquo;s key added. Its primary key is the owner&rsquo;s key plus the partial key. The identifying relationship needs no
            table, because that link is in there already.
          </li>
          <li>A <strong>ternary</strong> relationship gets its own table, with three foreign keys.</li>
          <li>
            A relationship of a set <strong>with itself</strong> follows the same rules. &ldquo;Has the manager&rdquo; is one-to-many, so Employee gets a column <code>manager</code> that points
            back at Employee.
          </li>
          <li>Attributes of a relationship go wherever the relationship goes.</li>
        </ul>
        <ErDraw
          h={150}
          max={470}
          label="Building has rooms. Room is weak, with partial key number and attribute size."
          nodes={[["thing", "Building", 78, 100], ["owns", "has", 212, 100], ["weak", "Room", 346, 100], ["key", "name", 78, 28], ["part", "number", 318, 28], ["fact", "size", 394, 40]]}
          lines={[["name", "Building"], ["number", "Room"], ["size", "Room"], ["Building", "has", "1"], ["Room", "has", "N", "total"]]}
        />
        <Outline tables={["Building: name*", "Room: building*>Building, number*, size"]} />

        <h2>Specialisation: three ways</h2>
        <p>Person above Student and Teacher can become:</p>
        <ol>
          <li><strong>One table for each box.</strong> Student and Teacher have the person&rsquo;s key as their own key. It always works, and full data needs a join.</li>
          <li><strong>Only the lower boxes</strong>, each with all the columns of a person. A person who&rsquo;s neither has no place, and one who&rsquo;s both is stored twice.</li>
          <li><strong>One table for all</strong>, with a column for the kind. Whatever doesn&rsquo;t apply stays empty.</li>
        </ol>
        <CodeBlock setup={DATABASE_SETUP} fromScratch={codeTb} />
        <CodeOutput>{outTb}</CodeOutput>
        <p>
          You&rsquo;ll write SQL yourself later in this track. For now, look at the shape: the link is one column in Driver, and one matching condition brings the two tables back together.
        </p>

        <h2>Four worked examples</h2>

        <Worked
          n={1}
          accent={SKY}
          verify="5, 4"
          title="A library"
          technique="one table per rectangle, then place the diamonds"
          given={<>Books are written by authors, and a book can have several. A member can borrow many books, and a book is with at most one member at a time. Members may have several phone
            numbers. How many tables do you need with as few as possible, and how many foreign keys, if empty cells are allowed?</>}
          read={<>Three entity sets, one multivalued attribute and two relationships.</>}
          plan={<>Rectangles first. Then the double oval. Then ask for the key of each relationship.</>}
          steps={[
            { do: <>Start with the entity sets. Each of them gets a table: Book, Author and Member.</>, why: <>Tables: 3. Foreign keys: 0.</> },
            { do: <>Then the attribute with several values. One cell can’t hold several phone numbers, so they get a table of their own, <code>Phone(member, number)</code>. The column <code>member</code> points at Member.</>, why: <>Tables: 4. Foreign keys: 1.</> },
            { do: <>“Writes” is many-to-many: a book has several authors, and an author several books. A column in Book has room for one author only. So it needs a table, <code>Writes(book, author)</code>, that points at both.</>, why: <>Tables: 5. Foreign keys: 3.</> },
            { do: <>“Borrows” is one-to-many: a book is with one member at most. So one column <code>member</code> in Book is enough. It’s empty while the book is on the shelf, and that’s allowed here.</>, why: <>Tables: still 5. Foreign keys: 4.</> },
          ]}
          answer={<>5 tables and 4 foreign keys.</>}
          check={<>Every line of the diagram between a table and another one shows up as one arrow: phone to member, writes to book, writes to author, book to member.</>}
          trap={<>Giving Borrows a table because it&rsquo;s a diamond. Its key is the book, and Book has that key already.</>}
        />

        <Worked
          n={2}
          accent={SKY}
          verify="80, 0"
          title="Which side of a one-to-one?"
          technique="the side where everyone takes part"
          given={<>A company has 100 employees and 20 cars. Each car is assigned to exactly one employee, and nobody has two. How many empty cells do you get with a column <code>car</code> in
            Employee? With a column <code>employee</code> in Car?</>}
          read={<>One-to-one, total for Car and partial for Employee.</>}
          plan={<>Count the rows that have no partner.</>}
          parts={[
            {
              title: <>A column “car” in Employee</>,
              steps: [
                { do: <>The table Employee has a row for each employee, so 100 rows. Each row now has a cell for the car.</> },
                { do: <>Only 20 of these cells get filled, one for each car.</>, math: r`100 - 20 = 80` },
              ],
              so: <>80 empty cells</>,
            },
            {
              title: <>A column “employee” in Car</>,
              steps: [
                { do: <>The table Car has 20 rows. Every car is assigned to somebody, so every cell gets filled.</>, math: r`20 - 20 = 0` },
              ],
              so: <>0 empty cells</>,
            },
          ]}
          answer={<>80 and 0.</>}
          check={<>Both designs hold the same 20 links. One of them stores 80 blanks as well.</>}
          trap={<>&ldquo;One-to-one, so it doesn&rsquo;t matter.&rdquo; Both are possible, and only one of them is tidy.</>}
        />

        <Worked
          n={3}
          accent={SKY}
          verify="1, 2, 3"
          title="How far can you merge?"
          technique="same key, and no row without a partner"
          given={<>A and B are linked one-to-one. No empty cells are allowed. What is the smallest number of tables if both sides are total, if only A is total, and if neither is?</>}
          read={<>You start with three tables: A, B and the relationship R.</>}
          plan={<>All three have a common key. Merge two of them whenever each row of both has a partner.</>}
          steps={[
            { do: <>You start with three tables: A, B, and R for the links. You may merge two of them if every row finds a partner in the other. Otherwise the merged table gets empty cells.</> },
            { do: <><strong>Both sides total.</strong> Every A has a link, and every link has a B. So each row of A gets its link and its B beside it, and nothing stays empty. All three become one table.</>, why: <>1 table</> },
            { do: <><strong>Only A is total.</strong> Every A has a link, so R fits into A. But some B has no link. In a common table its row would have empty cells, so B stays apart.</>, why: <>2 tables</> },
            { do: <><strong>Neither is total.</strong> Some A has no link, so R doesn’t fit into A. Some B has none either, so it doesn’t fit into B. All three stay.</>, why: <>3 tables</> },
          ]}
          answer={<>1, 2 and 3.</>}
          check={<>With empty cells allowed, the three numbers would be 1, 1 and 2, as in the table above.</>}
          trap={<>Merging all three whenever you see one-to-one.</>}
        />

        <Worked
          n={4}
          accent={SKY}
          verify="3, 2, 1"
          title="Three ways to store a hierarchy"
          technique="follow one row of each kind"
          given={<><code>Person(id, name)</code> is specialised into Student, with <code>course</code>, and Teacher, with <code>salary</code>. How many tables does each of the three ways need?</>}
          read={<>One table for each box, then only the lower boxes, then all in one.</>}
          plan={<>Write the outlines and count.</>}
          steps={[
            { do: <><strong>One table for each box.</strong> Student and Teacher only hold what’s new, and the <code>id</code> leads back to Person.</>, why: <><Snippet>{"Person(id, name)\nStudent(id, course)\nTeacher(id, salary)"}</Snippet>3 tables</> },
            { do: <><strong>Only the lower boxes.</strong> There’s no Person, so each table has to repeat the name.</>, why: <><Snippet>{"Student(id, name, course)\nTeacher(id, name, salary)"}</Snippet>2 tables</> },
            { do: <><strong>All in one.</strong> One table has every column, and <code>kind</code> says what somebody is. A student’s salary stays empty.</>, why: <><Snippet>{"Person(id, name, kind, course, salary)"}</Snippet>1 table</> },
          ]}
          answer={<>3, 2 and 1.</>}
          check={<>Send a person who&rsquo;s neither through each. The first and the third can store them, and the second can&rsquo;t. So the second needs a total specialisation.</>}
          trap={<>Judging by the count. Fewer tables here means either names stored twice or empty cells.</>}
        />

        <Proof title="why tables with one key can be merged, and others can't" color={SKY}>
          <p>
            Let <code>R</code> and <code>S</code> both have the key <code>k</code>. Take a value of <code>k</code>. There&rsquo;s at most one row with it in <code>R</code>, and at most one in{" "}
            <code>S</code>. Put them side by side in one row. Each old row appears exactly once in the new table, so no fact is repeated, and cutting the row in two gives you both tables back.
            If one of the two rows is missing, its half is empty. That&rsquo;s where NULL comes from.
          </p>
          <p>
            Now let the key of <code>R</code> be the pair <code>(k, m)</code>. One value of <code>k</code> may have many rows in <code>R</code>. Merging would repeat the row of <code>S</code>{" "}
            for each of them: the same name stored forty times, with forty chances to change only thirty-nine. That&rsquo;s why a many-to-many relationship stays by itself.
          </p>
          <p>
            It also explains the fewest tables in one line: <strong>count the different keys</strong>, as long as every table can offer a key without blanks.
          </p>
        </Proof>

        <h2>What the third band is testing</h2>
        <p>Seeing the whole diagram at once. You don&rsquo;t need to write the outlines. Count the rectangles, add the many-to-many diamonds, and look for one-to-one links that merge.</p>
        <Practice accent={SKY} problems={TABLE_PROBLEMS} />

        <PrevNext
          prev={{ href: "/learn/databases", label: "Entities and relationships" }}
          next={{ href: "/learn/databases/keys-and-null", label: "Keys, foreign keys and NULL" }}
        />
        <p style={{ fontSize: 14.5, color: "var(--muted)" }}>
          Where this leads: a table that breaks these rules can be repaired. Later in this track you&rsquo;ll find the bad columns from the data&rsquo;s own rules, without a diagram.
        </p>
      </div>
    </article>
  );
}

const codeTb = `sql("""
CREATE TABLE Van    (plate TEXT PRIMARY KEY, model TEXT);
CREATE TABLE Driver (id INTEGER PRIMARY KEY, name TEXT, van TEXT REFERENCES Van(plate));
INSERT INTO Van    VALUES ('KA7', 'Master'), ('MH2', 'Transit');
INSERT INTO Driver VALUES (1, 'Ana', 'KA7'), (2, 'Ben', 'KA7'), (3, 'Cem', 'MH2'), (4, 'Dia', NULL);

SELECT * FROM Driver;
SELECT name, model FROM Driver JOIN Van ON van = plate
""")`;

const outTb = `id   name   van
--   ----   ----
1    Ana    KA7
2    Ben    KA7
3    Cem    MH2
4    Dia    NULL

name   model
----   -------
Ana    Master
Ben    Master
Cem    Transit`;
