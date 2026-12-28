import { MathBlock, M } from "@/components/Math";
import { Solve } from "@/components/Solve";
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
      <Solve
        idea={<>An <strong>index</strong> is a list of (key, pointer), sorted by the key. <strong>Dense</strong> means one entry for each row. <strong>Sparse</strong> means one entry for each block, with the first key in it. That’s enough if the table is sorted, because then you know between which two entries your key lies.</>}
        steps={[
          { do: <>First see how many blocks the table fills.</>, math: r`\frac{12000}{10} = 1200` },
          { do: <>The sparse index has one entry for each.</>, math: r`1200` },
          { do: <>The dense one has one for each row.</>, math: r`12000` },
        ]}
        check={<>Why can’t the index on the other column be sparse? The table isn’t sorted by it, so a value could be in any block. Every row needs its own entry.</>}
      />
    ),
  },
  {
    id: "ix-a2", band: 1,
    statement: <>An index entry is a key of 9 bytes and a pointer of 7. A block has 512 bytes, all of them for entries. How many entries fit in a block? How many blocks do 5,000 entries take?</>,
    answer: r`32,\ \ 157`, verify: "32, 157",
    solution: (
      <Solve
        idea={<>An index is a file as well, just with short rows. So it’s the same calculation as for a table: how many entries fit in a block (round down), and how many blocks do they need (round up)?</>}
        steps={[
          { do: <>One entry holds a key and a pointer. Add their bytes.</>, math: r`9 + 7 = 16 \text{ bytes}` },
          { do: <>See how many entries fit into a block.</>, math: r`\frac{512}{16} = 32` },
          { do: <>Divide the entries by that, and round up.</>, math: r`\frac{5000}{32} = 156.25 \quad\Rightarrow\quad 157` },
        ]}
        check={<>156 blocks hold <M>{r`156 \cdot 32 = 4992`}</M> entries. The last 8 are alone in their block. Because 32 entries fit where perhaps 5 rows would, an index is much shorter than its table.</>}
      />
    ),
  },
  {
    id: "ix-a3", band: 1, many: true,
    statement: <>Which of these can one table have?</>,
    options: opts(<>a clustering index on town and one on price, although the two orders differ</>, <>a clustering index and three secondary ones</>, <>a dense index on the column by which it&rsquo;s sorted</>, <>a sparse index on a
      column whose values stand in no order</>),
    verify: "B, C",
    solution: (
      <Solve
        idea={<>Two pairs of words. <strong>Clustering</strong>: the rows of the table themselves stand in the order of the index. <strong>Secondary</strong>: they don’t. And <strong>dense</strong> or <strong>sparse</strong>: an entry for each row, or for each block. A table can stand in only <strong>one</strong> order, and sparse needs that order.</>}
        choices={[
          <>A clustering index needs the rows of the file to stand in its order. They can’t stand in two different orders at the same time.</>,
          <>The rows follow one index, and the three others point all over the table.</>,
          <>One entry for each row always works. It only takes more space than necessary.</>,
          <>Suppose block 1 begins with 10 and block 2 with 40. Without an order, a 25 may be in either, or in block 7. The index can’t tell you where.</>,
        ]}
        right="B, C"
        check={<>Remember it as: dense goes with any table, sparse only with a sorted one. That’s why there’s at most one sparse index.</>}
      />
    ),
  },
  {
    id: "ix-a4", band: 1,
    statement: <>A dense index has 500,000 entries, and 100 of them fit in a block. Sparse levels are put on top until there&rsquo;s a single block. How many levels are there? How many blocks do they have in all?</>,
    answer: r`3,\ \ 5051`, verify: "3, 5051",
    solution: (
      <Solve
        idea={<>If the index itself is long, put an index on the index. The lower level is sorted, so the upper one can be <strong>sparse</strong>: one entry for each block below. Each level is 100 times shorter. Stop when one block is left.</>}
        steps={[
          { do: <>The lowest level: 500,000 entries.</>, math: r`\frac{500000}{100} = 5000` },
          { do: <>One entry for each of those blocks, and again.</>, math: r`\frac{5000}{100} = 50, \qquad \frac{50}{100} = 0.5 \quad\Rightarrow\quad 1` },
          { do: <>Three levels are enough, because the last is a single block. Add them up:</>, math: r`5000 + 50 + 1 = 5051` },
        ]}
        check={<>The two upper levels add only about 1% of space. And what do they bring? Searching 5,000 blocks by halving takes 13 reads. With the levels it takes 3.</>}
      />
    ),
  },
  {
    id: "ix-a5", band: 1, many: true,
    statement: <>There&rsquo;s an ordered index on <code>(town, name)</code>. For which conditions does it lead straight to the entries that fit, so that the others needn&rsquo;t be read?</>,
    options: opts(<code>town = &apos;Goa&apos;</code>, <code>name = &apos;Ana&apos;</code>, <code>town = &apos;Goa&apos; AND name = &apos;Ana&apos;</code>, <code>town &gt; &apos;K&apos;</code>),
    verify: "A, C, D",
    solution: (
      <Solve
        idea={<>An index on <code>(town, name)</code> is sorted like a phone book: first by town, and <strong>within</strong> a town by name. It leads straight to your entries if they stand <strong>together</strong>. So picture the sorted list and mark what fits.</>}
        choices={[
          <>The index is sorted by town first. So all entries for Goa stand next to each other, and you can jump straight to the first of them.</>,
          <>There may be an Ana in Agra, one in Goa and one in Pune. They’re far apart.</>,
          <>The index is sorted by town, and inside a town by name. So go to Goa and from there straight to Ana. The entries stand together.</>,
          <>The index is sorted by town first. So all towns after K stand together at the end of the list, and you read on from there.</>,
        ]}
        right="A, C, D"
        check={<>Take a real phone book, sorted by surname and then first name. Looking for a surname is easy. Looking for everybody called Ana means reading all of it. So the <strong>first</strong> column of an index matters most.</>}
      />
    ),
  },
  {
    id: "ix-b1", band: 2,
    statement: <>36,000 rows, 12 to a block, are sorted by their key. 150 index entries fit in a block, and the index is searched by halving its blocks. How many reads does it take at most to get a row with a sparse index? With a dense
      one? Without any?</>,
    answer: r`6,\ \ 9,\ \ 12`, verify: "6, 9, 12",
    solution: (
      <Solve
        idea={<>Three ways to get to a row. Each time: how many blocks have to be searched by halving, and is a read of the table still needed? With an index you halve the index and then read one block of the table. Without one you halve the table itself.</>}
        steps={[
          { do: <>First see how many blocks the table fills.</>, math: r`\frac{36000}{12} = 3000` },
          { do: <>Sparse: one entry for each block.</>, math: r`\frac{3000}{150} = 20 \text{ blocks}, \quad 2^4 < 20 \le 2^5 \quad\Rightarrow\quad 5 + 1 = 6` },
          { do: <>Dense: one entry for each row.</>, math: r`\frac{36000}{150} = 240 \text{ blocks}, \quad 2^7 < 240 \le 2^8 \quad\Rightarrow\quad 8 + 1 = 9` },
          { do: <>No index: halve the table.</>, math: r`2^{11} = 2048 < 3000 \le 4096 = 2^{12} \quad\Rightarrow\quad 12` },
        ]}
        check={<>Without an index there’s no “+ 1”, because the last read already is the block with the row. The dense index has 12 times as many blocks as the sparse one, and that costs between 3 and 4 more halvings: here 3.</>}
      />
    ),
  },
  {
    id: "ix-b2", band: 2,
    statement: <>60,000 orders come from 3,000 customers, 20 from each. An index on <code>customer</code> has one entry for each customer, 100 to a block, and is searched by halving. First the orders stand in order of arrival. Then the entry
      points to a block with 20 pointers, and each order costs one read. How many reads is that at most, for all orders of one customer? Later the table is sorted by customer, the entry points straight to the rows, and the 20 orders fill
      exactly 2 blocks. How many reads now?</>,
    answer: r`26,\ \ 7`, verify: "26, 7",
    solution: (
      <Solve
        idea={<>First find the customer in the index: that’s the same both times. Then get the rows, and that depends on how they <strong>stand</strong>. Scattered rows cost one read each. If they stand together, you only read the few blocks they fill.</>}
        steps={[
          { do: <>The index has 30 blocks. With halving, 5 reads find the right one.</>, math: r`\frac{3000}{100} = 30 \text{ blocks}, \quad 2^4 < 30 \le 2^5 \quad\Rightarrow\quad 5` },
          { do: <>In order of arrival: the block with the pointers, and 20 rows.</>, math: r`5 + 1 + 20 = 26` },
          { do: <>Sorted by customer: 2 blocks with all 20 orders.</>, math: r`5 + 2 = 7` },
        ]}
        check={<>The index is exactly the same. The whole difference, 21 reads against 2, comes from the order of the rows. That’s what a clustering index is worth, and why you choose its column with care.</>}
      />
    ),
  },
  {
    id: "ix-b3", band: 2,
    statement: <>A table is sorted by order number. A dense index on the number has 3 levels, and a sparse one has 2. You only want to know whether there&rsquo;s an order 777. How many reads does that take with the dense index? With the
      sparse one? And how many does the dense one need to fetch the row, if it&rsquo;s there?</>,
    answer: r`3,\ \ 3,\ \ 4`, verify: "3, 3, 4",
    solution: (
      <Solve
        idea={<>What does an index <strong>know</strong>? A dense one lists every key. So it can answer “is there a 777?” on its own. A sparse one lists only the first key of each block. It can tell you where 777 <strong>would</strong> be, and then you have to look.</>}
        steps={[
          { do: <>Dense: after 3 levels you’ve seen the place where 777 must stand.</>, math: r`3` },
          { do: <>Sparse: 2 levels, then the block of the table.</>, math: r`2 + 1 = 3` },
          { do: <>Dense, and the row as well.</>, math: r`3 + 1 = 4` },
        ]}
        check={<>For fetching the row, the sparse index stays at 3, because the block it had to look into <strong>is</strong> the block with the row. So for this table the sparse index is as good or better for both jobs.</>}
      />
    ),
  },
  {
    id: "ix-b4", band: 2,
    statement: <>Customer 7 has 400 orders, scattered over the table, and each costs one read. An index on <code>(customer)</code> has 3 levels, and the 400 entries fill 4 neighbouring blocks of the lowest one. How many reads does this query
      take? And how many if the index is on <code>(customer, day)</code>, again with 3 levels and 4 blocks for customer 7?</>,
    code: `SELECT day FROM Orders WHERE customer = 7`,
    answer: r`406,\ \ 6`, verify: "406, 6",
    solution: (
      <Solve
        idea={<>An index that contains <strong>all</strong> the columns a query needs is called <strong>covering</strong>. Then the database never opens the table. Here the query needs <code>customer</code> for the condition and <code>day</code> for the output.</>}
        steps={[
          { do: <>In the index: 2 upper blocks, and then the 4 neighbouring blocks with the entries.</>, math: r`2 + 4 = 6` },
          { do: <>With <code>(customer)</code>, the day isn’t in the index. So fetch 400 scattered rows.</>, math: r`6 + 400 = 406` },
          { do: <>With <code>(customer, day)</code>, the days are in the entries.</>, math: r`6` },
        ]}
        check={<>Change the query a little, to <code>SELECT day, price</code>. The price isn’t in the second index, so it needs 406 reads too. One column more in the output, and the query is about 70 times slower.</>}
      />
    ),
  },
  {
    id: "ix-b5", band: 2, many: true,
    statement: <>There&rsquo;s a hash index on <code>name</code>, and no other. For which conditions is it of use?</>,
    options: opts(<code>name = &apos;Ana&apos;</code>, <code>name LIKE &apos;An%&apos;</code>, <code>name &lt; &apos;C&apos;</code>, <code>name IN (&apos;Ana&apos;, &apos;Ben&apos;)</code>),
    verify: "A, D",
    solution: (
      <Solve
        idea={<>A <strong>hash index</strong> computes the bucket from the whole value. So it can only answer questions that name complete values. Ranges and beginnings of words need an <strong>order</strong>, and there is none.</>}
        choices={[
          <>Here you know the complete value. The hash function turns “Ana” into one bucket number, and that’s the only bucket you have to read.</>,
          <>“Ana” and “Anil” begin the same way, but their buckets have nothing to do with each other. And you can’t list all names that begin with “An”.</>,
          <>Endlessly many names are smaller than “C”. You can’t compute all their buckets.</>,
          <>You know two complete values. Work out the bucket for each, and read both. That’s simply two searches.</>,
        ]}
        right="A, D"
        check={<>An ordered index can do all four, because names with “An” stand together, and so do all before “C”. It needs a few reads more for A. That’s why databases use ordered indexes by default.</>}
      />
    ),
  },
  {
    id: "ix-b6", band: 2, many: true,
    statement: <>There&rsquo;s an ordered index on <code>(town, day, price)</code>. For which conditions do at least two of its columns narrow the search?</>,
    options: opts(<code>town = &apos;Goa&apos; AND day = 5</code>, <code>town = &apos;Goa&apos; AND price = 9</code>, <code>town &gt; &apos;G&apos; AND day = 5</code>, <code>town = &apos;Goa&apos; AND day &gt; 5 AND price = 9</code>),
    verify: "A, D",
    solution: (
      <Solve
        idea={<>Read the columns of the index from the left. As long as a column is fixed with <strong>=</strong>, the next one can narrow as well. A <strong>range</strong> still narrows, but after it the rest is scattered. A <strong>gap</strong> stops everything behind it.</>}
        choices={[
          <>The index is sorted by town and then by day. Both are given with an equals sign, so both help to jump to the right place.</>,
          <><code>town</code> with =, and then <code>day</code> is missing. Within Goa the entries are sorted by day, so a price of 9 can be anywhere. Only one column.</>,
          <><code>town</code> is a range. In it, the entries for day 5 are scattered over all towns after G. Only one.</>,
          <><code>town</code> with =, then a range of days. There it stops, so <code>price</code> doesn’t help. But two columns narrow.</>,
        ]}
        right="A, D"
        check={<>Picture D in the sorted list: Goa, then days 6, 7, 8 and so on. That’s one piece. Within it the prices start anew for each day, so the 9s are scattered.</>}
      />
    ),
  },
  {
    id: "ix-b7", band: 2,
    statement: <>The table Orders is a heap file with four dense indexes: on <code>customer</code>, on <code>day</code>, on <code>(customer, day)</code> and on <code>price</code>. How many of them change if an order is added? If an
      order&rsquo;s day changes? If the text in its column <code>note</code> changes? The row stays in its place.</>,
    answer: r`4,\ \ 2,\ \ 0`, verify: "4, 2, 0",
    solution: (
      <Solve
        idea={<>An index holds copies of its columns, so it has to change whenever one of these columns changes. A new row changes <strong>all</strong> indexes. An update only those that contain the changed column.</>}
        steps={[
          { do: <>A new order needs an entry in each.</>, math: r`4` },
          { do: <>The day stands in the index on <code>day</code> and in the one on <code>(customer, day)</code>.</>, math: r`2` },
          { do: <>The note stands in none of the indexes, so none has to be touched.</>, math: r`0` },
        ]}
        check={<>So an index isn’t free. It makes queries faster and every insert slower. An index that nobody uses only costs. And why does “the row stays in its place” matter? If the row moved, all pointers to it would be wrong.</>}
      />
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
      <Solve
        idea={<>A <strong>bitmap index</strong> keeps one string of bits for each value: a 1 at place 5 means that row 5 has this value. AND and OR of conditions become AND and OR of bits, place by place. That’s extremely quick for a computer.</>}
        steps={[
          { do: <>Red AND large: a 1 only where both have one.</>, why: <><RowTable cols="value 1 2 3 4 5 6 7 8" rows="red 1 0 1 1 0 0 1 0 | large 0 0 1 1 1 0 0 1 | both 0 0 1 1 0 0 0 0" /><MathBlock tight>{r`2 \text{ shirts}`}</MathBlock></> },
          { do: <>Blue OR small: a 1 where at least one has one.</>, why: <><RowTable cols="value 1 2 3 4 5 6 7 8" rows="blue 0 1 0 0 1 0 0 1 | small 1 1 0 0 0 1 1 0 | either 1 1 0 0 1 1 1 1" /><MathBlock tight>{r`6 \text{ shirts}`}</MathBlock></> },
        ]}
        check={<>Who’s missing in the second? Those that are neither blue nor small, so large and not blue: shirts 3 and 4, both red. And these are exactly the 2 from the first question. Also, each row has one colour: the three colour strings have 4, 3 and 1 ones, together 8.</>}
      />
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
      <Solve
        idea={<>Through a secondary index, every fitting row costs its own read, because the rows are scattered. A scan reads every block once and gets all rows in it. So they cost the same when there are as many fitting rows as <strong>blocks</strong>.</>}
        steps={[
          { do: <>One fitting row for each block of 20.</>, math: r`\frac{1}{20} = 5\%` },
          { do: <>With only 10 rows in a block, one fitting row in ten is enough to touch every block.</>, math: r`\frac{1}{10} = 10\%` },
        ]}
        check={<>Take 100 blocks with 20 rows: 2,000 rows, and 5% of them are 100. That’s 100 reads, just like the scan. In practice the index loses even earlier, because its reads are jumps, and the scan reads neighbouring blocks.</>}
      />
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
      <Solve
        idea={<>The limit to beat is the scan: 50,000 reads. The index costs about one read for each fitting row. So the question is only how <strong>few</strong> rows fit.</>}
        choices={[
          <>Only 40 rows fit, so there are about 40 reads. Without the index, all 50,000 blocks would have to be read.</>,
          <>999,960 rows, so nearly a million reads. The scan is 20 times cheaper.</>,
          <>Exactly one row fits. So it’s one read for the row and a few for the index, in place of 50,000.</>,
          <>A third of a million rows, so about 333,000 reads. The scan is far cheaper.</>,
        ]}
        right="A, C"
        check={<>A and B use the same index on the same column with only two values. One query is perfect for it, and the other hopeless. So the rule “no index on a column with few values” isn’t right as it stands. What matters is how many rows <strong>your</strong> value has.</>}
      />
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
      <Solve
        idea={<>Go from the top downwards. Each index block points to 60 blocks of the next level. With 3 levels, count how many entries the lowest level can have. Then ask what one entry stands for: a row (dense) or a whole block of the table (sparse).</>}
        steps={[
          { do: <>The top block points to 60 blocks, and those to</>, math: r`60 \cdot 60 = 3600 \text{ blocks}` },
          { do: <>Entries in the lowest level.</>, math: r`3600 \cdot 60 = 216000` },
          { do: <>Dense: one row for each entry.</>, math: r`216000` },
          { do: <>Sparse: a block of 10 rows for each entry.</>, math: r`216000 \cdot 10 = 2160000` },
        ]}
        check={<>Go back up: <M>{r`216000/60 = 3600`}</M>, then 60, then 1. Three levels, all full. So with 4 reads you find any of two million rows.</>}
      />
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
      <Solve
        idea={<>All columns of a query narrow the search only if they’re the <strong>first</strong> ones in the index. The order among them doesn’t matter for =. So each index serves one pair, namely its first two columns, and one single column, its first.</>}
        steps={[
          { do: <>The pairs asked for: customer and day, day and price, customer and price. Three different ones, so at least</>, math: r`3` },
          { do: <>And 3 are enough. Choose the order so that customer and day each stand in front once.</>, why: <><RowTable cols="index pair alone" rows="(customer,_day) customer,_day customer | (day,_price) day,_price day | (price,_customer) price,_customer price" /></> },
          { do: <>Without the last query, two pairs are left. The first two indexes do everything.</>, math: r`2` },
        ]}
        check={<>The order inside a pair has to be chosen well. With <code>(day, customer)</code> and <code>(day, price)</code>, a query for the customer alone would find nothing useful, and you’d need a third index.</>}
      />
    ),
  },
];
