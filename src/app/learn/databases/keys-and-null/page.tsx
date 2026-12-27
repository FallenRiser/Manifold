import Link from "next/link";
import { LessonHeader, Callout, Proof, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { PredictPrompt } from "@/components/PredictPrompt";
import { Snippet } from "@/components/Snippet";
import { Worked } from "@/components/Worked";
import { Practice } from "@/components/Practice";
import { RowTable, Tables } from "@/components/dbDraw";
import { OnDeleteLab } from "@/components/labs/OnDeleteLab";
import { DATABASE_SETUP } from "@/lib/runtimeSetup";
import { KEY_PROBLEMS } from "@/content/databases/keys";

const r = String.raw;
export const metadata = {
  title: "Keys, foreign keys and NULL — Manifold",
  description:
    "What a database refuses, and why. Superkeys, candidate and primary keys, counting them, foreign keys, CHECK, UNIQUE and NOT NULL, what NULL does to each rule, and what happens to the orders when you delete the customer. A lab, four worked examples and a graded problem set.",
};

const SKY = "var(--c-metrics)";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };

export default function KeysPage() {
  return (
    <article>
      <LessonHeader
        chips={["Databases", "Beginner"]}
        title={<>Keys, foreign keys and NULL</>}
        intro={<>You delete a customer who still has three orders. Should the database refuse, delete the orders too, or leave them without an owner? It will do exactly what you told it on the
          day you made the table.</>}
      />

      <div className="lesson">
        <h2>What makes a key</h2>
        <p>
          A <strong>superkey</strong> is a set of columns in which no two rows may ever agree. All columns together always work, since a table is a set of rows. But that&rsquo;s wasteful. A{" "}
          <strong>candidate key</strong> is a superkey you can&rsquo;t shorten: take any column away, and it stops being one.
        </p>
        <RowTable name="Seat" cols="hall row number colour" rows="A 1 1 red | A 1 2 red | A 2 1 blue | B 1 1 blue" />
        <p>
          Here hall, row and number together are a candidate key. With colour added it&rsquo;s still a superkey, and no longer a candidate key.
        </p>
        <p>
          A table can have several candidate keys. You choose one as the <strong>primary key</strong>. The others are called alternate keys, and you can still protect them with UNIQUE.
        </p>
        <p>
          As with labels in a diagram, a key is a rule about <em>all</em> data that may ever come. Rows can prove that something is <em>not</em> a key. They can never prove that it is one.
        </p>

        <h2>Counting superkeys</h2>
        <p>
          Every set of columns that contains a candidate key is a superkey. So with <code>n</code> columns and one candidate key of <code>k</code> columns, each of the other{" "}
          <code>n − k</code> columns may be in or out, and that makes 2 to the power <code>n − k</code>. With several candidate keys, use{" "}
          <Link href="/learn/math-foundations/shares-and-overlaps" style={link}>inclusion and exclusion</Link>, so that the sets containing two of them aren&rsquo;t counted twice.
        </p>

        <h2>Five rules a table can have</h2>
        <div style={{ overflowX: "auto", overflowY: "hidden", margin: "1.2rem 0" }}>
          <table style={{ borderCollapse: "collapse", fontSize: 14.5, minWidth: 480 }}>
            <thead>
              <tr>{["rule", "refuses", "and NULL?"].map((h) => <th key={h} style={{ textAlign: "left", padding: "7px 14px 7px 0", borderBottom: "1.5px solid var(--border-strong)" }}>{h}</th>)}</tr>
            </thead>
            <tbody>
              {[["PRIMARY KEY", "a value that's there already", "refused"], ["UNIQUE", "a value that's there already", "allowed, many times"], ["NOT NULL", "an empty cell", "refused"], ["CHECK (price > 0)", "a value for which the test is false", "allowed: the test isn't false"], ["FOREIGN KEY", "a value the other table doesn't have", "allowed: it points nowhere"]].map((row) => (
                <tr key={row[0]}>{row.map((c, i) => <td key={i} style={{ padding: "7px 14px 7px 0", borderBottom: "1px solid var(--border)" }}>{i ? c : <code>{c}</code>}</td>)}</tr>
              ))}
            </tbody>
          </table>
        </div>
        <p>
          The first row has a name of its own: <strong>entity integrity</strong>. No part of a primary key may be NULL, because a thing you can&rsquo;t name can&rsquo;t be found. The last one is{" "}
          <strong>referential integrity</strong>: a foreign key is either NULL or it finds its partner.
        </p>

        <Callout color={SKY} title={<>NULL isn&rsquo;t a value, so it isn&rsquo;t equal to anything</>}>
          <p style={{ marginBottom: 0 }}>
            NULL means &ldquo;unknown, or doesn&rsquo;t apply&rdquo;. Are two unknown phone numbers the same? You can&rsquo;t say, so UNIQUE lets both in. Is an unknown price above 0? You
            can&rsquo;t say either, so CHECK lets it pass. If you don&rsquo;t want that, add NOT NULL.
          </p>
        </Callout>

        <h2>What can break a foreign key?</h2>
        <p>Call the table with the foreign key the <strong>child</strong>, and the table it points to the <strong>parent</strong>. An order is a child of its customer.</p>
        <ul>
          <li><strong>Insert</strong> can break it only in the child: an order for a customer who doesn&rsquo;t exist.</li>
          <li><strong>Delete</strong> can break it only in the parent: the customer goes and the orders stay.</li>
          <li><strong>Update</strong> can break it on both sides: the order points elsewhere, or the customer gets another key.</li>
        </ul>
        <p>For a delete in the parent you decide in advance what should happen to the children:</p>
        <Snippet>{`CREATE TABLE Orders (
  number   INTEGER PRIMARY KEY,
  customer INTEGER REFERENCES Customer(id) ON DELETE SET NULL
)`}</Snippet>
        <ul>
          <li><code>NO ACTION</code> or <code>RESTRICT</code>: refuse the delete while there are children. You get this if you write nothing.</li>
          <li><code>CASCADE</code>: delete the children as well, and their children in turn.</li>
          <li><code>SET NULL</code>: keep them and empty the cell. <code>SET DEFAULT</code> puts a fixed value there.</li>
        </ul>
        <p>The same words exist for <code>ON UPDATE</code>. There CASCADE writes the new key into the children.</p>

        <PredictPrompt
          accent={SKY}
          prompt={<>Orders delete in cascade when their customer goes. But the lines of an order <em>refuse</em> to lose their order. You delete a customer who has an order with lines. What
            happens?</>}
          options={["The customer and the order go, and the lines stay", "Everything goes, lines included", "Nothing at all is deleted", "Only the customer goes"]}
          nudge="Locked in. The lab opens with these two settings. Delete Ana."
        />

        <LabFrame
          accent={SKY}
          tryThis={<>Delete Ana with each pair of settings and count the rows that are left. Then find a setting in which an order survives with an empty cell, and try to insert an order for
            customer 9.</>}
          insight={<>A delete runs down the chain, and it&rsquo;s all or nothing. One refusal at the very bottom undoes everything above it. That&rsquo;s why CASCADE at the top alone
            isn&rsquo;t enough, and why CASCADE everywhere can empty three tables with one line.</>}
        >
          <OnDeleteLab />
        </LabFrame>

        <CodeBlock setup={DATABASE_SETUP} fromScratch={codeKeys} />
        <CodeOutput>{outKeys}</CodeOutput>
        <p>Four of the inserts pass. Look at the two that have NULL: neither the CHECK nor the UNIQUE stopped them.</p>

        <h2>Four worked examples</h2>

        <Worked
          n={1}
          accent={SKY}
          verify="1, 2"
          title="Keys that the rows still allow"
          technique="cross out every set that repeats"
          given={
            <>
              Judging only by these rows, how many single columns could be a key? And how many pairs of columns could be a candidate key?
              <RowTable cols="A B C D" rows={W1} />
            </>
          }
          read={<>A set is out as soon as two rows agree on it.</>}
          plan={<>Single columns first. For pairs, leave out any column that&rsquo;s a key alone, since such a pair could be shortened.</>}
          parts={[
            {
              title: <>Single columns</>,
              steps: [
                { do: <>A column can only be a key if no value in it repeats. Go through the four columns.</> },
                { do: <>A has 1 twice. B has x several times. C has 5 more than once. All three are out.</> },
                { do: <>D has five different values in its five rows.</> },
              ],
              so: <>1 column: D</>,
            },
            {
              title: <>Pairs of columns</>,
              steps: [
                { do: <>A pair with D in it, like AD, is no candidate key. D alone is enough, so the pair isn’t as short as possible. That leaves AB, AC and BC.</> },
                { do: <>Write down the values of AB, row by row.</>, math: r`1x, \quad 1y, \quad 2x, \quad 2y, \quad 3x`, why: <>All different, so AB could be a key.</> },
                { do: <>Now AC.</>, math: r`15, \quad 16, \quad 26, \quad 25, \quad 35`, why: <>All different as well.</> },
                { do: <>And BC.</>, math: r`x5, \quad y6, \quad x6, \quad y5, \quad x5`, why: <>The first and the last row agree. BC is out.</> },
              ],
              so: <>2 pairs: AB and AC</>,
            },
          ]}
          answer={<>1 and 2.</>}
          check={<>Take the 5th row away and <code>BC</code> would pass as well. More rows can only cross out more.</>}
          trap={<>Listing <code>AD</code> as a candidate key. It&rsquo;s a superkey, but D alone does the job.</>}
        />

        <Worked
          n={2}
          accent={SKY}
          verify="16, 20"
          title="How many superkeys?"
          technique="inclusion and exclusion on sets of columns"
          given={<>A table has the five columns A, B, C, D and E. How many superkeys does it have if A is the only candidate key? If A and the pair BC are the candidate keys?</>}
          read={<>Count all sets of columns that contain at least one candidate key.</>}
          plan={<>Fix the key, let the other columns be free, and correct for double counting.</>}
          parts={[
            {
              title: <>Only A is a candidate key</>,
              steps: [
                { do: <>A superkey is any set of columns with A in it. So A is fixed.</> },
                { do: <>For each of the other four columns, B, C, D and E, you can say yes or no.</>, math: r`2 \cdot 2 \cdot 2 \cdot 2 = 2^4 = 16` },
              ],
              so: <>16</>,
            },
            {
              title: <>A and BC are the candidate keys</>,
              steps: [
                { do: <>Now a set counts if it has A in it, or B and C. Count the two kinds.</> },
                { do: <>With A: the other four are free.</>, math: r`2^4 = 16` },
                { do: <>With B and C: the other three (A, D and E) are free.</>, math: r`2^3 = 8` },
                { do: <>Some sets are of both kinds, and you’ve counted them twice. They have A, B and C, and only D and E are free.</>, math: r`2^2 = 4` },
                { do: <>Add the two, and take the double ones away once.</>, math: r`16 + 8 - 4 = 20` },
              ],
              so: <>20</>,
            },
          ]}
          answer={<>16 and 20.</>}
          check={<>From the other side: a set that isn&rsquo;t a superkey has no A and not both B and C. That&rsquo;s <code>3 × 4 = 12</code>, and <code>32 − 12 = 20</code>.</>}
          trap={<>Adding 16 and 8.</>}
        />

        <Worked
          n={3}
          accent={SKY}
          verify="6, 0"
          title="How far does a delete run?"
          technique="follow the arrows backwards"
          given={
            <>
              You delete customer 1. How many rows disappear in all if both foreign keys say CASCADE? How many if the one in Line says RESTRICT and the other still says CASCADE?
              <Tables>
                <RowTable name="Customer" cols="id*" rows="1 | 2" />
                <RowTable name="Orders" cols="number* customer>" rows="10 1 | 11 1 | 12 2" />
                <RowTable name="Line" cols="id* order>" rows="1 10 | 2 10 | 3 11 | 4 12" />
              </Tables>
            </>
          }
          read={<>A cascade reaches the children, and their children.</>}
          plan={<>Go down level by level and count.</>}
          parts={[
            {
              title: <>CASCADE in both places</>,
              steps: [
                { do: <>Start with the customer. That’s 1 row.</> },
                { do: <>Customer 1 has the orders 10 and 11. They’d point at nobody, so they go too. That’s 2 rows.</> },
                { do: <>Which lines belong to these orders? Lines 1 and 2 belong to order 10, and line 3 to order 11. That’s 3 rows.</> },
                { do: <>Add them up.</>, math: r`1 + 2 + 3 = 6` },
              ],
              so: <>6 rows</>,
            },
            {
              title: <>RESTRICT in Line</>,
              steps: [
                { do: <>The delete starts in the same way: customer 1 should go, and the orders 10 and 11 with them.</> },
                { do: <>But lines point at order 10. RESTRICT says that an order with lines can’t be deleted.</> },
                { do: <>A statement happens completely or not at all. Order 10 can’t go, so nothing goes.</> },
              ],
              so: <>0 rows</>,
            },
          ]}
          answer={<>6 and 0.</>}
          check={<>2 orders and lines can&rsquo;t be left without a parent. After the first delete, what&rsquo;s left is customer 2, order 12 and line 4, a complete little chain.</>}
          trap={<>Answering 1 or 3 for the second case. A statement either happens completely or not at all.</>}
        />

        <Worked
          n={4}
          accent={SKY}
          verify="4"
          title="Which inserts get in?"
          technique="false refuses, unknown passes"
          given={<>A column is declared as <code>size INTEGER UNIQUE CHECK (size &gt; 10)</code>. You insert six rows with the sizes 5, 12, NULL, 12, NULL and 20, one after the other. How many are
            accepted?</>}
          read={<>Two rules, and each has its own way with NULL.</>}
          plan={<>Take them in order, because UNIQUE looks at what&rsquo;s there already.</>}
          steps={[
            { do: <><strong>5.</strong> The check asks for a size above 10. It’s false, so the row is refused.</> },
            { do: <><strong>12.</strong> Above 10, and not there yet. Accepted. That’s 1.</> },
            { do: <><strong>NULL.</strong> Is an unknown size above 10? That’s unknown, and a check only refuses what’s <em>false</em>. Accepted. That’s 2.</> },
            { do: <><strong>12 again.</strong> It’s there already, and UNIQUE refuses it.</> },
            { do: <><strong>NULL again.</strong> Is it equal to the first NULL? Two unknown values don’t count as equal, so UNIQUE doesn’t mind. Accepted. That’s 3.</> },
            { do: <><strong>20.</strong> Above 10, and new. Accepted. That’s 4.</> },
          ]}
          answer={<>4.</>}
          check={<>With NOT NULL added it would be 2: only 12 and 20.</>}
          trap={<>Refusing the second NULL as a duplicate.</>}
        />

        <Proof title="how many candidate keys can one table have?" color={SKY}>
          <p>
            No candidate key contains another, or the larger one could be shortened. So the question is: how many subsets of <code>n</code> columns can you pick so that none contains another?
          </p>
          <p>
            All sets of the same size <code>k</code> are fine together, since two different sets of equal size never contain each other. The largest such level is the middle one, with{" "}
            <code>n</code> choose <code>n/2</code> sets, rounded down.
          </p>
          <p>
            You can&rsquo;t do better. Add the columns one at a time, in any order. You pass through one set of each size, each inside the next. So each of the <code>n!</code> orders passes
            through at most one candidate key. A key of size <code>k</code> is on <code>k! (n − k)!</code> of them, and that&rsquo;s smallest for the middle size. So there are at most{" "}
            <code>n!</code> divided by that smallest number, which is the middle binomial coefficient again.
          </p>
          <p>For 4 columns that&rsquo;s 6 candidate keys. Of course, few real tables have more than two or three.</p>
        </Proof>

        <h2>What the third band is testing</h2>
        <p>Counting what <em>isn&rsquo;t</em> allowed when that&rsquo;s shorter, and asking which small set of rows would break a claim. Two rows are often enough.</p>
        <Practice accent={SKY} problems={KEY_PROBLEMS} />

        <PrevNext
          prev={{ href: "/learn/databases/from-diagram-to-tables", label: "From diagram to tables" }}
          next={{ href: "/learn/databases/relational-algebra", label: "Relational algebra: select, project, join" }}
        />
        <p style={{ fontSize: 14.5, color: "var(--muted)" }}>
          Where this leads: NULL behaves the same way when you ask questions, and there it&rsquo;s easier to miss. In your data tools it returns as{" "}
          <Link href="/learn/data-workflow/missing-data" style={link}>missing data</Link>.
        </p>
      </div>
    </article>
  );
}

const W1 = "1 x 5 p | 1 y 6 q | 2 x 6 r | 2 y 5 s | 3 x 5 t";

const codeKeys = `sql("""
CREATE TABLE Shelf (id INTEGER PRIMARY KEY, size INTEGER UNIQUE CHECK (size > 10));
INSERT INTO Shelf VALUES (1, 5);
INSERT INTO Shelf VALUES (2, 12);
INSERT INTO Shelf VALUES (3, NULL);
INSERT INTO Shelf VALUES (4, 12);
INSERT INTO Shelf VALUES (5, NULL);
INSERT INTO Shelf VALUES (6, 20);
SELECT * FROM Shelf;

CREATE TABLE Box (name TEXT PRIMARY KEY, shelf INTEGER REFERENCES Shelf(id) ON DELETE SET NULL);
INSERT INTO Box VALUES ('tea', 2), ('salt', 6);
INSERT INTO Box VALUES ('rice', 1);
DELETE FROM Shelf WHERE id = 2;
SELECT * FROM Box
""")`;

const outKeys = `refused: CHECK constraint failed: size > 10
refused: UNIQUE constraint failed: Shelf.size
id   size
--   ----
2    12
3    NULL
5    NULL
6    20

refused: FOREIGN KEY constraint failed
name   shelf
----   -----
tea    NULL
salt   6`;
