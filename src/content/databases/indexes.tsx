import { RowTable } from "@/components/dbDraw";
import { opts } from "@/components/opts";
import type { Problem } from "@/components/Practice";

// Practice set for /learn/databases/indexes. scripts/alg_cases/index.py builds the indexes entry by entry, follows them and
// counts the blocks. What an ordered index can use is asked of a real SQLite database.
const r = String.raw;

export const INDEX_PROBLEMS: Problem[] = [
  {
    id: "ix-a1", band: 1,
    statement: <>A table has 12,000 rows, 10 to a block, and is sorted by its key. How many entries does a sparse index on the key have, with one for each block? How many does a dense index on another column have, with one for each
      row?</>,
    answer: r`1200,\ \ 12000`, verify: "1200, 12000",
    solution: (
      <>
        <p>There are <code>12000 / 10 = 1200</code> blocks, so 1,200 entries. The dense one has as many entries as there are rows: 12,000.</p>
        <p><strong>Check:</strong> a block has 10 rows, so the sparse index has a tenth of the entries.</p>
      </>
    ),
  },
  {
    id: "ix-a2", band: 1,
    statement: <>An index entry is a key of 9 bytes and a pointer of 7. A block has 512 bytes, all of them for entries. How many entries fit in a block? How many blocks do 5,000 entries take?</>,
    answer: r`32,\ \ 157`, verify: "32, 157",
    solution: (
      <>
        <p><code>512 / 16 = 32</code>. And <code>5000 / 32 = 156.25</code>, so 157.</p>
        <p><strong>Check:</strong> 156 blocks hold 4,992 entries. The last 8 are alone in their block.</p>
      </>
    ),
  },
  {
    id: "ix-a3", band: 1, many: true,
    statement: <>Which of these can one table have?</>,
    options: opts(<>a clustering index on town and one on price, although the two orders differ</>, <>a clustering index and three secondary ones</>, <>a dense index on the column by which it&rsquo;s sorted</>, <>a sparse index on a
      column whose values stand in no order</>),
    verify: "B, C",
    solution: (
      <>
        <p>B: the rows follow one of the four indexes, and the others point all over the table. C: one entry for each row always works. It only takes more space than necessary.</p>
        <p><strong>A</strong> would need rows that stand in two orders at once.</p>
        <p><strong>D</strong> can&rsquo;t find anything. If block 1 begins with 10 and block 2 with 40, a 25 may still be in block 2, or in block 7.</p>
        <p><strong>Check:</strong> dense goes with any table, sparse only with a sorted one.</p>
      </>
    ),
  },
  {
    id: "ix-a4", band: 1,
    statement: <>A dense index has 500,000 entries, and 100 of them fit in a block. Sparse levels are put on top until there&rsquo;s a single block. How many levels are there? How many blocks do they have in all?</>,
    answer: r`3,\ \ 5051`, verify: "3, 5051",
    solution: (
      <>
        <p>Divide by 100 again and again: 5,000 blocks, 50 blocks, 1 block. That&rsquo;s 3 levels and <code>5000 + 50 + 1 = 5051</code> blocks.</p>
        <p><strong>Check:</strong> the upper levels add about 1%, and they turn 13 reads for halving 5,000 blocks into 3.</p>
      </>
    ),
  },
  {
    id: "ix-a5", band: 1, many: true,
    statement: <>There&rsquo;s an ordered index on <code>(town, name)</code>. For which conditions does it lead straight to the entries that fit, so that the others needn&rsquo;t be read?</>,
    options: opts(<code>town = &apos;Goa&apos;</code>, <code>name = &apos;Ana&apos;</code>, <code>town = &apos;Goa&apos; AND name = &apos;Ana&apos;</code>, <code>town &gt; &apos;K&apos;</code>),
    verify: "A, C, D",
    solution: (
      <>
        <p>The entries are sorted by town first. So one town stands together, one name within a town does too, and so do all towns after K.</p>
        <p><strong>B</strong> fails because there may be an Ana in every town, and they&rsquo;re far apart.</p>
        <p><strong>Check:</strong> look for everybody called Ana in a phone book. You&rsquo;d have to read all of it.</p>
      </>
    ),
  },
  {
    id: "ix-b1", band: 2,
    statement: <>36,000 rows, 12 to a block, are sorted by their key. 150 index entries fit in a block, and the index is searched by halving its blocks. How many reads does it take at most to get a row with a sparse index? With a dense
      one? Without any?</>,
    answer: r`6,\ \ 9,\ \ 12`, verify: "6, 9, 12",
    solution: (
      <>
        <p>The table has 3,000 blocks. Sparse: 3,000 entries in 20 blocks, so 5 reads, and 1 for the row. Dense: 36,000 entries in 240 blocks, so 8 reads, and 1 for the row. Without an index: log₂ of 3,000, rounded up, is 12.</p>
        <p><strong>Check:</strong> the dense index has 12 times as many blocks. That&rsquo;s between 3 and 4 halvings more, and here it comes to 3.</p>
      </>
    ),
  },
  {
    id: "ix-b2", band: 2,
    statement: <>60,000 orders come from 3,000 customers, 20 from each. An index on <code>customer</code> has one entry for each customer, 100 to a block, and is searched by halving. First the orders stand in order of arrival. Then the entry
      points to a block with 20 pointers, and each order costs one read. How many reads is that at most, for all orders of one customer? Later the table is sorted by customer, the entry points straight to the rows, and the 20 orders fill
      exactly 2 blocks. How many reads now?</>,
    answer: r`26,\ \ 7`, verify: "26, 7",
    solution: (
      <>
        <p>The index has 30 blocks, so at most 5 reads. In order of arrival: <code>5 + 1 + 20 = 26</code>. Sorted by customer: <code>5 + 2 = 7</code>.</p>
        <p><strong>Check:</strong> the index is the same both times. The whole difference comes from how the rows stand.</p>
      </>
    ),
  },
  {
    id: "ix-b3", band: 2,
    statement: <>A table is sorted by order number. A dense index on the number has 3 levels, and a sparse one has 2. You only want to know whether there&rsquo;s an order 777. How many reads does that take with the dense index? With the
      sparse one? And how many does the dense one need to fetch the row, if it&rsquo;s there?</>,
    answer: r`3,\ \ 3,\ \ 4`, verify: "3, 3, 4",
    solution: (
      <>
        <p>The dense index lists every number. After its 3 levels you know. The sparse one only tells you which block could hold 777, so you have to look: <code>2 + 1 = 3</code>. To fetch the row, the dense one needs one read more: 4.</p>
        <p><strong>Check:</strong> for fetching the row, the sparse index is still at 3. The block it had to look into is the block with the row.</p>
      </>
    ),
  },
  {
    id: "ix-b4", band: 2,
    statement: <>Customer 7 has 400 orders, scattered over the table, and each costs one read. An index on <code>(customer)</code> has 3 levels, and the 400 entries fill 4 neighbouring blocks of the lowest one. How many reads does this query
      take? And how many if the index is on <code>(customer, day)</code>, again with 3 levels and 4 blocks for customer 7?</>,
    code: `SELECT day FROM Orders WHERE customer = 7`,
    answer: r`406,\ \ 6`, verify: "406, 6",
    solution: (
      <>
        <p>In the index: 2 upper blocks, and then the 4 with the entries. That&rsquo;s 6. The first index doesn&rsquo;t know the days, so you fetch 400 rows: 406 in all.</p>
        <p>The second index has the days in its entries. It&rsquo;s covering, and nobody opens the table: 6.</p>
        <p><strong>Check:</strong> with <code>SELECT day, price</code> the second index would need 406 reads as well.</p>
      </>
    ),
  },
  {
    id: "ix-b5", band: 2, many: true,
    statement: <>There&rsquo;s a hash index on <code>name</code>, and no other. For which conditions is it of use?</>,
    options: opts(<code>name = &apos;Ana&apos;</code>, <code>name LIKE &apos;An%&apos;</code>, <code>name &lt; &apos;C&apos;</code>, <code>name IN (&apos;Ana&apos;, &apos;Ben&apos;)</code>),
    verify: "A, D",
    solution: (
      <>
        <p>A names one value, so there&rsquo;s one bucket to read. D names two, so it takes two such searches.</p>
        <p><strong>B</strong> and <strong>C</strong> fit any number of names. &ldquo;Ana&rdquo; and &ldquo;Anil&rdquo; begin the same way, and their buckets have nothing to do with each other.</p>
        <p><strong>Check:</strong> an ordered index can do all four. It takes a few reads more for the first.</p>
      </>
    ),
  },
  {
    id: "ix-b6", band: 2, many: true,
    statement: <>There&rsquo;s an ordered index on <code>(town, day, price)</code>. For which conditions do at least two of its columns narrow the search?</>,
    options: opts(<code>town = &apos;Goa&apos; AND day = 5</code>, <code>town = &apos;Goa&apos; AND price = 9</code>, <code>town &gt; &apos;G&apos; AND day = 5</code>, <code>town = &apos;Goa&apos; AND day &gt; 5 AND price = 9</code>),
    verify: "A, D",
    solution: (
      <>
        <p>A uses town and day. D uses town, and then the range of days. There it stops, so price doesn&rsquo;t help, but two columns do.</p>
        <p><strong>B</strong> skips day. Goa&rsquo;s entries are sorted by day, and a price of 9 can be anywhere among them.</p>
        <p><strong>C</strong> begins with a range. The entries for day 5 are scattered over all towns after G.</p>
        <p><strong>Check:</strong> from the left: go on after <code>=</code>, stop after a range, and stop at a gap.</p>
      </>
    ),
  },
  {
    id: "ix-b7", band: 2,
    statement: <>The table Orders is a heap file with four dense indexes: on <code>customer</code>, on <code>day</code>, on <code>(customer, day)</code> and on <code>price</code>. How many of them change if an order is added? If an
      order&rsquo;s day changes? If the text in its column <code>note</code> changes? The row stays in its place.</>,
    answer: r`4,\ \ 2,\ \ 0`, verify: "4, 2, 0",
    solution: (
      <>
        <p>A new row needs an entry in each: 4. The day stands in two of them, <code>day</code> and <code>(customer, day)</code>. The note stands in none.</p>
        <p><strong>Check:</strong> so an index that nobody uses isn&rsquo;t free. It makes every insert slower.</p>
      </>
    ),
  },
  {
    id: "ix-b8", band: 2,
    statement: (
      <>
        A table of 8 shirts has a bitmap index on colour and one on size. The first bit belongs to the first row, and so on. How many shirts are red and large? How many are blue or small?
        <RowTable cols="value bits" rows="red 10110010 | blue 01001001 | green 00000100 | small 11000110 | large 00111001" />
      </>
    ),
    answer: r`2,\ \ 6`, verify: "2, 6",
    solution: (
      <>
        <p>Red AND large: both strings have a 1 at places 3 and 4, so <code>00110000</code>, 2 shirts.</p>
        <p>Blue OR small: at least one of them has a 1 at places 1, 2, 5, 6, 7 and 8, so <code>11001111</code>, 6 shirts.</p>
        <p><strong>Check:</strong> &ldquo;blue or small&rdquo; leaves out what&rsquo;s large and not blue. Those are the shirts 3 and 4, and both are red.</p>
      </>
    ),
  },
  {
    id: "ix-c1", band: 3,
    statement: <>Through a secondary index, each row that fits costs one read. Leave out the few reads in the index itself. A table has 20 rows in each block. What percentage of the rows must fit, so that the index costs exactly as many reads as
      a scan? And if the rows are twice as long, so that there are 10 in a block?</>,
    hints: [<span key="1">You don&rsquo;t know how many rows there are. Does it matter?</span>, <span key="2">A scan costs one read for each block. How many fitting rows for each block cost the same?</span>],
    answer: r`5,\ \ 10`, verify: "5, 10",
    technique: "one fitting row for each block is the break-even point",
    solution: (
      <>
        <p>Both cost the same if there&rsquo;s one fitting row for each block. One row in 20 is 5%, and one in 10 is 10%.</p>
        <p><strong>Check:</strong> take 100 blocks. That&rsquo;s 2,000 rows, 5% of them are 100, and 100 reads is the scan. In truth the index loses earlier, because it jumps and the scan doesn&rsquo;t.</p>
      </>
    ),
  },
  {
    id: "ix-c2", band: 3, many: true,
    statement: <>A table has 1,000,000 rows in 50,000 blocks, in order of arrival. For which conditions does a secondary index on the column make the query much faster? Each row that fits costs one read.</>,
    hints: [<span key="1">How many different values a column has isn&rsquo;t the question.</span>, <span key="2">How many rows come back? Compare that with 50,000.</span>],
    options: opts(<><code>paid = &apos;no&apos;</code>, which is true for 40 rows</>, <><code>paid = &apos;yes&apos;</code>, which is true for all the others</>, <>one value of <code>mail</code>, which is different in every row</>, <>
      <code>day &gt; 200</code>, which is true for a third of the rows</>),
    verify: "A, C",
    technique: "count the rows that come back, not the values in the column",
    solution: (
      <>
        <p>A costs about 40 reads and C one, plus a few in the index. A scan costs 50,000.</p>
        <p><strong>B</strong> would cost 999,960 reads, and <strong>D</strong> about 333,000. The scan is far cheaper.</p>
        <p><strong>Check:</strong> A and B use the same index on the same column with only two values. One query is perfect for it, and the other hopeless.</p>
      </>
    ),
  },
  {
    id: "ix-c3", band: 3,
    statement: <>A search may read 4 blocks: one on each of 3 index levels, and one of the table. 60 entries fit in an index block, and 10 rows in a block of the table. How many rows can the table have at most if the lowest level is dense? And if
      it&rsquo;s sparse, with one entry for each block of the table?</>,
    hints: [<span key="1">Don&rsquo;t try out sizes. Start at the top, with one full block.</span>, <span key="2">How many blocks can 60 entries point to? And how many entries do those hold?</span>],
    answer: r`216000,\ \ 2160000`, verify: "216000, 2160000",
    technique: "go down from the top and multiply, instead of going up and dividing",
    solution: (
      <>
        <p>The top block points to 60 blocks, those point to <code>60 × 60 = 3600</code>, and they hold <code>3600 × 60 = 216000</code> entries. Dense: one row for each entry, 216,000. Sparse: ten rows for each entry, 2,160,000.</p>
        <p><strong>Check:</strong> upwards again: <code>216000 / 60 = 3600</code>, then 60, then 1. Three levels, all full.</p>
      </>
    ),
  },
  {
    id: "ix-c4", band: 3,
    statement: <>Five queries test these columns with <code>=</code>: customer alone, day alone, customer and day, day and price, customer and price. Each query should find an ordered index in which all of its columns narrow the search. How many
      indexes do you need at least? And how many if nobody asks for customer and price any more?</>,
    hints: [<span key="1">With <code>=</code> on every column, their order in the query doesn&rsquo;t matter. The query&rsquo;s columns must be the first ones of an index.</span>, <span key="2">How many different pairs can be the first two columns
      of one index?</span>],
    answer: r`3,\ \ 2`, verify: "3, 2",
    technique: "an index has only one pair at its front, so the pairs decide",
    solution: (
      <>
        <p>Three different pairs are asked for, and an index has only one pair in front. So you need 3. And 3 are enough: <code>(customer, day)</code>, <code>(day, price)</code>, <code>(price, customer)</code>. Customer alone and day alone are the
          first columns of the first two.</p>
        <p>Without the last query two pairs are left, and the first two indexes do everything.</p>
        <p><strong>Check:</strong> the order inside a pair has to be chosen well. With <code>(day, customer)</code> and <code>(day, price)</code>, a query for customer alone would find nothing.</p>
      </>
    ),
  },
];
