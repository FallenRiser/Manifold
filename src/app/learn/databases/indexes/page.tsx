import Link from "next/link";
import { LessonHeader, Callout, Proof, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { PredictPrompt } from "@/components/PredictPrompt";
import { Worked } from "@/components/Worked";
import { M } from "@/components/Math";
import { Practice } from "@/components/Practice";
import { IndexLookupLab } from "@/components/labs/IndexLookupLab";
import { PYTHON_SETUP } from "@/lib/runtimeSetup";
import { INDEX_PROBLEMS } from "@/content/databases/indexes";

const r = String.raw;
export const metadata = {
  title: "Indexes — Manifold",
  description:
    "An index is a small sorted file that tells you which block to read. Dense and sparse, primary, clustering and secondary, several levels, two columns in one index, hash against ordered, and when an index makes a query slower. A lab, four worked examples and a graded problem set.",
};

const SKY = "var(--c-metrics)";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const cell: React.CSSProperties = { textAlign: "left", padding: "7px 14px 7px 0", borderBottom: "1px solid var(--border)", verticalAlign: "top" };
const head: React.CSSProperties = { ...cell, borderBottom: "1.5px solid var(--border-strong)" };

function Grid({ top, rows, min }: { top: string[]; rows: React.ReactNode[][]; min: number }) {
  return (
    <div style={{ overflowX: "auto", overflowY: "hidden", margin: "1.2rem 0" }}>
      <table style={{ borderCollapse: "collapse", fontSize: 14.5, minWidth: min }}>
        <thead><tr>{top.map((h, i) => <th key={i} style={head}>{h}</th>)}</tr></thead>
        <tbody>{rows.map((row, i) => <tr key={i}>{row.map((c, j) => <td key={j} style={cell}>{c}</td>)}</tr>)}</tbody>
      </table>
    </div>
  );
}

const KINDS = [
  ["Is the table sorted by the column?", "yes", "yes", "no"],
  ["Can a value repeat?", "no, it's a key", "yes", "yes or no"],
  ["Entries", "one for each block", "one for each different value", "one for each row"],
  ["How many in one table?", "at most one of these two", "at most one of these two", "as many as you like"],
];
const HASHED: React.ReactNode[][] = [
  [<code key="1">name = &apos;Ana&apos;</code>, "yes", "yes, in one or two reads"],
  [<code key="2">name LIKE &apos;An%&apos;</code>, "yes, that's a range", "no"],
  [<code key="3">ORDER BY name</code>, "yes", "no"],
  ["the smallest name", "yes, it's the first entry", "no"],
  [<><code>town = &apos;Goa&apos;</code>, with an index on (town, day)</>, "yes", "no, it needs both values"],
];

export default function IndexesPage() {
  return (
    <article>
      <LessonHeader
        chips={["Databases", "Core idea"]}
        title={<>Indexes</>}
        intro={<>Your 10,000 orders are sorted by number. That&rsquo;s perfect, until someone asks for all orders from Goa. You can&rsquo;t sort the file twice. But you can keep a small sorted list on the side.</>}
      />

      <div className="lesson">
        <h2>A small file that points into the large one</h2>
        <p>
          An <strong>index</strong> is a second file. Each of its <strong>entries</strong> is a key and a pointer: the row with this key is in that block. The entries are sorted by the key. And because an entry is
          much shorter than a row, the index has far fewer blocks than the table.
        </p>
        <p>
          Take the orders from the <Link href="/learn/databases/file-organisation" style={link}>last page</Link>: 10,000 rows, 4 to a block, so 2,500 blocks with room for 1,000 bytes each. An order number takes 12
          bytes and a pointer takes 8. So an entry has 20 bytes, and 50 entries fit in a block.
        </p>

        <h2>One entry for each block, or one for each row?</h2>
        <p>
          The table is sorted by order number. So one entry for each <strong>block</strong> is enough: the first number in it. That&rsquo;s a <strong>sparse</strong> index. To find order 730, take the last entry
          that isn&rsquo;t larger than 730. If the order exists, it&rsquo;s in that block. There are 2,500 entries in 50 blocks. Binary search over 50 blocks takes 6 reads at most, and the row takes 1 more. That&rsquo;s 7
          instead of 12.
        </p>
        <p>
          If the table <em>isn&rsquo;t</em> sorted by number, that trick is gone. Order 730 could be in any block, whatever the first number in it is. Now the index needs one entry for each <strong>row</strong>.
          That&rsquo;s a <strong>dense</strong> index: 10,000 entries in 200 blocks. It takes 8 reads and 1 more for the row. Without the index you&rsquo;d read 1,250 blocks on average.
        </p>
        <p>
          A dense index knows every key. So it can tell you that there&rsquo;s no order 731 without opening the table. A sparse one has to look into the block.
        </p>

        <h2>Is the table sorted the same way?</h2>
        <p>That question decides everything, and it gives the three kinds of index their names.</p>
        <Grid top={["", "primary", "clustering", "secondary"]} rows={KINDS} min={620} />
        <p>
          Rows can stand in only one order. So a table has at most one primary or clustering index, and it can be sparse. All others are secondary, and dense. In a clustering index, the entry of a value points to the
          first block with it, and the other rows follow right there.
        </p>
        <p>
          If values repeat in a secondary index, the value can stand in one entry for each row. Or it stands there once and points to a block with a <strong>list of pointers</strong>. That&rsquo;s one read more, and a
          shorter index.
        </p>

        <Callout color={SKY} title={<>It isn&rsquo;t the column that makes an index secondary</>}>
          <p style={{ marginBottom: 0 }}>
            The same index on town is a clustering index if the rows stand in order of town, and a secondary one if they don&rsquo;t. Even an index on the primary key is secondary when the table is sorted by
            something else. So ask first how the rows are sorted. (Names differ, too. Some books and systems say &ldquo;primary&rdquo; for any index on the primary key, and &ldquo;clustered&rdquo; for any index whose
            order the rows follow.)
          </p>
        </Callout>

        <PredictPrompt
          accent={SKY}
          prompt={<>A table has 8 blocks. Its rows stand in the order in which they arrived, and there&rsquo;s a secondary index on town. You ask for all rows from two of the four towns. What does the index do to the
            number of blocks that are read?</>}
          options={["cuts it to about half", "saves one or two", "nothing, it stays 8", "makes it more than 8"]}
          nudge="Locked in. In the lab, choose the secondary index and “two towns”."
        />

        <LabFrame
          accent={SKY}
          tryThis={<>Ask for one town, first with the clustering index and then with the secondary one. For which towns is the secondary index worth it? Then ask for two towns.</>}
          insight={<>The primary and the clustering index show where the rows begin, and the rest stand right behind. The secondary index has to follow one pointer after the other. For Kota, with 4 rows, it still
            pays: 6 blocks instead of 8. For two towns it reads the whole table, and 3 index blocks on top.</>}
        >
          <IndexLookupLab />
        </LabFrame>

        <h2>When an index makes it slower</h2>
        <p>
          Say 3,000 of the 10,000 orders come from Goa. Through a secondary index, each of them may be in another block. So you count one read for each row: 3,000 reads, and the whole table has only 2,500 blocks. A scan
          also reads neighbours, and the index jumps. If the table were sorted by town, the same 3,000 rows would stand in 750 blocks.
        </p>
        <p>
          (A clever database first sorts the pointers by block, and then reads no block twice. That helps. But with so many rows, it still ends up in nearly every block.)
        </p>
        <p>
          So a secondary index is for queries that want <strong>few rows</strong>, clearly fewer than one for each block of the table. For a table of three blocks, no index is worth the trouble. And for a value that a third of
          the rows have, it&rsquo;s usually useless.
        </p>

        <h2>An index for the index</h2>
        <p>
          The dense index has 200 blocks, and halving them takes 8 reads. But an index is itself a sorted file. So put a sparse index on top of it, with one entry for each of its blocks. 200 entries take 4 blocks. Do
          it again, and 4 entries take 1 block.
        </p>
        <p>
          Now a search reads one block on each of the 3 <strong>levels</strong>, and then the row: 4 reads instead of 9. The price is 5 more blocks, 205 in all. (A database usually keeps the top block in memory, which
          saves one read. Unless a question says so, count it.)
        </p>
        <p>
          The number of entries in a block is called the <strong>fan-out</strong>. Each level divides the number of blocks by it, always rounded up, until one block is left. With a fan-out of 100, three levels are
          enough for a million entries. Only the lowest level can be dense. The ones above are sparse, because what lies below them is always sorted.
        </p>

        <h2>Two columns in one index</h2>
        <p>
          An index on <code>(town, day)</code> is sorted by town, and by day only within each town, like a phone book with last and first names. So it&rsquo;s good for <code>town = &apos;Goa&apos;</code>, and for{" "}
          <code>town = &apos;Goa&apos; AND day = 8</code>. For <code>day = 8</code> alone it&rsquo;s useless: day 8 is scattered over all towns.
        </p>
        <p>
          The rule: go through the columns from the left. A column tested with <code>=</code> narrows the search, and you may go on to the next. The first column with a range still narrows it, and there it ends. After{" "}
          <code>town &gt; &apos;G&apos;</code> the days of many towns follow each other, and they&rsquo;re in no common order. So put the columns that are tested with <code>=</code> in front, and the range behind them.
        </p>
        <p>
          And if every column that a query needs is in the index, nobody opens the table. Such an index is <strong>covering</strong> for that query. Even many rows are cheap then, because their entries stand side by side.
        </p>
        <CodeBlock setup={PYTHON_SETUP} fromScratch={codePlan} />
        <CodeOutput>{outPlan}</CodeOutput>
        <p>
          This asks a real database what it would do. SEARCH goes straight to the right place, using the columns in the brackets. SCAN reads everything. Look at the fourth line: there&rsquo;s a condition on day, and the index
          can&rsquo;t use it.
        </p>

        <h2>Ordered or hashed?</h2>
        <p>
          So far, every index was sorted, an <strong>ordered index</strong>. A <strong>hash index</strong> puts its entries into buckets instead, as a hash file does with rows. It&rsquo;s fast for one question, and no use for
          the others:
        </p>
        <Grid top={["question", "ordered index", "hash index"]} rows={HASHED} min={520} />
        <p>
          A third kind, the <strong>bitmap index</strong>, keeps a string of bits for each value, with one bit for each row. &ldquo;Red and large&rdquo; is then the AND of two strings, which suits columns with few
          different values in tables that hardly change.
        </p>

        <h2>What an index costs, and which ones to choose</h2>
        <p>
          Every index takes space, and it has to stay right. A new or deleted row changes the table and <em>every</em> dense index, and now and then a sparse one. A
          changed value changes only the indexes that contain its column. (If the change moves the
          row to another block, all indexes that point at it need the new address.)
        </p>
        <ul>
          <li>Sort the table by the column whose queries want many rows at a time. You have only this one choice.</li>
          <li>Add secondary indexes for the queries that find few rows.</li>
          <li>Drop an index that&rsquo;s the left part of another. Beside <code>(town, day)</code>, an index on <code>(town)</code> hardly ever pays for itself.</li>
        </ul>
        <p>
          One thing is still open. Inserting into a sorted file hurts, and an index is a sorted file. How do you keep it sorted without moving half of it each time? That&rsquo;s the next page.
        </p>

        <h2>Four worked examples</h2>

        <Worked
          n={1}
          accent={SKY}
          verify="23, 6, 13"
          title="A sparse index, from sizes to reads"
          technique="table blocks, then entries, then index blocks, then the logarithm"
          given={<>90,000 rows of 200 bytes are sorted by their key. A block has room for 4,000 bytes. An index entry has a key of 12 bytes and a pointer of 8, and there&rsquo;s one entry for each block of the table. How many
            blocks does the index have? With binary search in it, how many reads does it take at most to get a row? And how many without the index?</>}
          read={<>The number of entries depends on the blocks of the table, not on its rows.</>}
          plan={<>Go from the table to the index, one division at a time, and round after each.</>}
          parts={[
            {
              title: <>The blocks of the index</>,
              steps: [
                { do: <>First the table. How many rows fit in a block?</>, math: r`\frac{4000}{200} = 20` },
                { do: <>So the table has</>, math: r`\frac{90\,000}{20} = 4500 \text{ blocks}` },
                { do: <>The index has one entry for each of these blocks, so 4,500 entries. An entry takes <M>{r`12 + 8 = 20`}</M> bytes.</>, math: r`\frac{4000}{20} = 200 \text{ entries in a block}` },
                { do: <>Divide, and round up, since a part of a block is a block too.</>, math: r`\frac{4500}{200} = 22.5 \;\to\; 23` },
              ],
              so: <>23 blocks</>,
            },
            {
              title: <>Reads with the index</>,
              steps: [
                { do: <>Binary search in 23 blocks:</>, math: r`2^4 = 16 < 23 \le 32 = 2^5` },
                { do: <>That’s 5 reads in the index. The entry tells you the block of the table. That’s 1 more.</>, math: r`5 + 1 = 6` },
              ],
              so: <>6 reads</>,
            },
            {
              title: <>Reads without it</>,
              steps: [
                { do: <>Binary search in the 4,500 blocks of the table:</>, math: r`2^{12} = 4096 < 4500 \le 8192 = 2^{13}` },
              ],
              so: <>13 reads</>,
            },
          ]}
          answer={<>23 blocks, 6 reads, and 13 without the index.</>}
          check={<>One entry stands for 20 rows and is a tenth as long as one of them. So the index should be about 200 times smaller than the table, and <code>4500 / 200 = 22.5</code>.</>}
          trap={<>Forgetting the read for the row itself. The index only says where it is.</>}
        />

        <Worked
          n={2}
          accent={SKY}
          verify="18092, 3000, 901"
          title="Slower than no index at all"
          technique="count the rows that match, and compare with the blocks of the table"
          given={<>60,000 orders stand in 3,000 blocks, in order of arrival. 18,000 of them are open. A secondary index on <code>status</code> has 3 levels, and the entries for the open orders fill 90 neighbouring blocks of the
            lowest one. You want all open orders. How many blocks are read through the index, if each row costs one read? How many by a scan? And how many if the table were sorted by <code>status</code>, with a clustering index of
            a single block?</>}
          read={<>Three ways to get the same 18,000 rows.</>}
          plan={<>For each way: the index blocks, then the blocks of the table.</>}
          parts={[
            {
              title: <>Through the index</>,
              steps: [
                { do: <>The index has 3 levels. Go down through the 2 upper ones, 1 block each. On the lowest level, read the 90 blocks with the entries.</>, math: r`2 + 90 = 92` },
                { do: <>Every entry points at one row, and the rows are scattered. In the worst case each costs its own read.</>, math: r`92 + 18\,000 = 18\,092` },
              ],
              so: <>18,092 blocks</>,
            },
            {
              title: <>By a scan</>,
              steps: [
                { do: <>Read the whole table, whatever is in it.</> },
              ],
              so: <>3,000 blocks</>,
            },
            {
              title: <>Sorted by status</>,
              steps: [
                { do: <>How many rows are in a block?</>, math: r`\frac{60\,000}{3000} = 20` },
                { do: <>Now the open orders stand side by side.</>, math: r`\frac{18\,000}{20} = 900 \text{ blocks}` },
                { do: <>Add the one block of the index.</>, math: r`900 + 1 = 901` },
              ],
              so: <>901 blocks</>,
            },
          ]}
          answer={<>18,092, then 3,000, then 901.</>}
          check={<>On average 6 rows of each block are open. So even a database that reads no block twice would have to open nearly all 3,000.</>}
          trap={<>Taking it for granted that an index makes a query faster.</>}
        />

        <Worked
          n={3}
          accent={SKY}
          verify="4, 15875, 5"
          title="How many levels?"
          technique="divide by the fan-out and round up, until one block is left"
          given={<>A dense index has 1,000,000 entries of 16 bytes. A block has 1,024 bytes, all of them for entries. Sparse levels are added until the top one is a single block. How many levels are there? How many blocks do they have
            together? How many reads does it take to get a row?</>}
          read={<>Each block of one level is one entry on the level above.</>}
          plan={<>Find the fan-out, then divide again and again.</>}
          parts={[
            {
              title: <>The levels</>,
              steps: [
                { do: <>How many entries fit in a block?</>, math: r`\frac{1024}{16} = 64` },
                { do: <>The lowest level holds all the entries.</>, math: r`\frac{1\,000\,000}{64} = 15\,625 \text{ blocks}` },
                { do: <>The level above has one entry for each of these blocks. Divide by 64 again, and round up.</>, math: r`\frac{15\,625}{64} \approx 244.1 \;\to\; 245` },
                { do: <>And again, until a single block is left.</>, math: r`\frac{245}{64} \approx 3.8 \;\to\; 4, \qquad \frac{4}{64} \;\to\; 1` },
              ],
              so: <>4 levels</>,
            },
            {
              title: <>The blocks</>,
              steps: [
                { do: <>Add up the four levels.</>, math: r`15\,625 + 245 + 4 + 1 = 15\,875` },
              ],
              so: <>15,875 blocks</>,
            },
            {
              title: <>The reads for one row</>,
              steps: [
                { do: <>One block on each level, and then the block of the table with the row.</>, math: r`4 + 1 = 5` },
              ],
              so: <>5 reads</>,
            },
          ]}
          answer={<>4 levels, 15,875 blocks, 5 reads.</>}
          check={<>64 × 64 × 64 = 262,144 is less than a million. Times 64 again, it&rsquo;s almost 17 million. So 3 levels are too few, and 4 are plenty.</>}
          trap={<>Rounding 244.1 down. The last 9 blocks would have no entry above them, and nobody could find them.</>}
        />

        <Worked
          n={4}
          accent={SKY}
          verify="140, 14000"
          title="Which column goes first?"
          technique="equality first, the range last"
          given={<>There are 730,000 orders: 20 for each of 100 towns on each of 365 days. You want the orders from Goa for the days 1 to 7. A column of an index helps only as long as all columns before it are tested with{" "}
            <code>=</code>. How many entries must be read in an index on <code>(town, day)</code>? And in one on <code>(day, town)</code>?</>}
          read={<>The same two columns, in two orders. Which entries stand between the first and the last one you need?</>}
          plan={<>For each index, see which columns narrow the search. Then count the entries that are left.</>}
          parts={[
            {
              title: <>The index on town, then day</>,
              steps: [
                { do: <>The entries are sorted by town first. So all of Goa stands together, and inside Goa the days are in order.</> },
                { do: <>You want Goa’s days 1 to 7. They stand side by side, with 20 orders on each day.</>, math: r`7 \cdot 20 = 140` },
              ],
              so: <>140 entries</>,
            },
            {
              title: <>The index on day, then town</>,
              steps: [
                { do: <>Now the entries are sorted by day first. Days 1 to 7 stand together, but inside each day all the towns follow one another.</> },
                { do: <>Goa’s orders are scattered over these 7 days. So all entries of the 7 days have to be read: 100 towns with 20 orders each.</>, math: r`7 \cdot 100 \cdot 20 = 14\,000` },
              ],
              so: <>14,000 entries</>,
            },
          ]}
          answer={<>140 and 14,000.</>}
          check={<>Both find the same 140 orders. The second index reads 100 times as many entries, once for each town.</>}
          trap={<>Putting day first because there are more days than towns. The number of different values doesn&rsquo;t matter here. What matters is which column has the <code>=</code>.</>}
        />

        <Proof title="how many levels, and how much space they take" color={SKY}>
          <p>
            Let there be <code>n</code> entries and a fan-out of <code>f</code>, at least 2. Write <code>⌈y⌉</code> for <code>y</code> rounded up. The lowest level has <code>⌈n/f⌉</code> blocks, and each level above has the
            number below it, divided by <code>f</code> and rounded up again. All this rounding looks messy. But it does no harm:
          </p>
          <p>
            <strong>Rounding twice gives the same as rounding once.</strong> The second level has <code>⌈⌈n/f⌉/f⌉</code> blocks, the smallest whole number <code>m</code> with <code>m · f ≥ ⌈n/f⌉</code>. Now <code>m · f</code>{" "}
            is a whole number. And a whole number is at least <code>⌈n/f⌉</code> exactly when it&rsquo;s at least <code>n/f</code>. So <code>m</code> is also the smallest whole number with <code>m ≥ n/f²</code>, and
            that&rsquo;s <code>⌈n/f²⌉</code>.
          </p>
          <p>
            In the same way, level <code>t</code>, counted from below, has <code>⌈n/f<sup>t</sup>⌉</code> blocks. That&rsquo;s a single block as soon as <code>f<sup>t</sup> ≥ n</code>. So the number of levels is the
            smallest <code>t</code> with <strong><code>f<sup>t</sup> ≥ n</code></strong> (and at least 1). In other words, it&rsquo;s the logarithm of <code>n</code> to the base <code>f</code>, rounded up. Halving uses base 2.
            That&rsquo;s why levels are so much better.
          </p>
          <p>
            <strong>The space.</strong> Rounding up adds less than 1 block to a level. So with <code>t</code> levels, all together have fewer than <code>n/f + n/f² + n/f³ + … + t</code> blocks. The sum of all these fractions is{" "}
            <code>n/(f − 1)</code>. The lowest level alone has at least <code>n/f</code>. So the upper levels add only about one block for every <code>f − 1</code>: 2% for a fan-out of 50.
          </p>
          <p>For our 10,000 entries that promises fewer than <code>10000/49 + 3</code>, about 207. There are 205.</p>
        </Proof>

        <h2>What the third band is testing</h2>
        <p>Asking how many rows come back before asking about the index. And turning a question round: not &ldquo;how many reads for this table&rdquo;, but &ldquo;how large can a table be for these reads&rdquo;.</p>
        <Practice accent={SKY} problems={INDEX_PROBLEMS} />

        <PrevNext
          prev={{ href: "/learn/databases/file-organisation", label: "How files are stored" }}
          next={{ href: "/learn/databases/b-plus-trees", label: "B+ trees" }}
        />
        <p style={{ fontSize: 14.5, color: "var(--muted)" }}>
          Where this leads: finding the pictures or texts most similar to a new one is a search too. But &ldquo;near&rdquo; isn&rsquo;t &ldquo;equal&rdquo;, and a sorted list doesn&rsquo;t help. Those indexes are built differently, and the
          fastest of them allow small mistakes. See <Link href="/learn/k-nearest-neighbors/approximate-nearest-neighbors" style={link}>approximate nearest neighbours</Link>.
        </p>
      </div>
    </article>
  );
}

const codePlan = `import sqlite3
db = sqlite3.connect(":memory:")
db.execute("CREATE TABLE Orders (id INTEGER PRIMARY KEY, town TEXT, day INTEGER, price INTEGER)")
db.execute("CREATE INDEX TownDay ON Orders (town, day)")

def plan(what, where):
    steps = db.execute(f"EXPLAIN QUERY PLAN SELECT {what} FROM Orders WHERE {where}").fetchall()
    print(f"{what:5}  {where:26}", steps[0][3])

plan("price", "town = 'Goa'")
plan("price", "town = 'Goa' AND day = 8")
plan("price", "town = 'Goa' AND day < 8")
plan("price", "town > 'G' AND day = 8")
plan("price", "day = 8")
plan("day", "town = 'Goa'")`;

const outPlan = `price  town = 'Goa'               SEARCH Orders USING INDEX TownDay (town=?)
price  town = 'Goa' AND day = 8   SEARCH Orders USING INDEX TownDay (town=? AND day=?)
price  town = 'Goa' AND day < 8   SEARCH Orders USING INDEX TownDay (town=? AND day<?)
price  town > 'G' AND day = 8     SEARCH Orders USING INDEX TownDay (town>?)
price  day = 8                    SCAN Orders
day    town = 'Goa'               SEARCH Orders USING COVERING INDEX TownDay (town=?)`;
