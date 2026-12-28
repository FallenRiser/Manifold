import { RowTable } from "@/components/dbDraw";
import { M } from "@/components/Math";
import { Solve } from "@/components/Solve";
import { opts } from "@/components/opts";
import type { Problem } from "@/components/Practice";

// Practice set for /learn/databases/file-organisation. scripts/alg_cases/files.py builds each file block by block and counts
// what is read and written.
const r = String.raw;

export const FILE_PROBLEMS: Problem[] = [
  {
    id: "fl-a1", band: 1,
    statement: <>Blocks have 512 bytes and no header. Rows have 100 bytes and don&rsquo;t cross a border between blocks. How many rows fit in a block? How many blocks do 1,003 rows need?</>,
    answer: r`5,\ \ 201`, verify: "5, 201",
    solution: (
      <Solve
        idea={<>A disk is read in <strong>blocks</strong>. If a row may not cross a border, only whole rows count: divide and round <strong>down</strong> for the rows in a block. Then divide the rows by that number and round <strong>up</strong>, because a half-filled block is a block too.</>}
        steps={[
          { do: <>See how many whole rows fit into a block, and round down.</>, math: r`\frac{512}{100} = 5.12 \quad\Rightarrow\quad 5` },
          { do: <>Divide the rows by that, and round up. The last block isn’t full.</>, math: r`\frac{1003}{5} = 200.6 \quad\Rightarrow\quad 201` },
        ]}
        check={<>200 full blocks hold 1,000 rows, so the last 3 rows have a block to themselves. Notice the two kinds of rounding: down for what fits in, up for what’s needed.</>}
      />
    ),
  },
  {
    id: "fl-a2", band: 1,
    statement: <>Each block has room for 1,000 bytes of rows. A table has 1,000 rows of 400 bytes. How many blocks does it need unspanned? How many spanned?</>,
    answer: r`500,\ \ 400`, verify: "500, 400",
    solution: (
      <Solve
        idea={<><strong>Unspanned</strong> means that each row stays in one block. The rest of the block is wasted. <strong>Spanned</strong> means that a row may continue in the next block. Nothing is wasted, but some rows need two reads.</>}
        steps={[
          { do: <>Unspanned: 2 rows fit in 1,000 bytes, and 200 bytes stay empty.</>, math: r`\frac{1000}{2} = 500` },
          { do: <>Spanned: write byte after byte.</>, math: r`\frac{1000 \cdot 400}{1000} = 400` },
        ]}
        check={<>Unspanned, 200 of every 1,000 bytes are empty, a fifth. A fifth of 500 blocks is 100, and <M>{r`500 - 100 = 400`}</M>.</>}
      />
    ),
  },
  {
    id: "fl-a3", band: 1, many: true,
    statement: <>A heap file holds customers. <code>nr</code> is the key. Which jobs have to read every block?</>,
    options: opts(<>finding out that there&rsquo;s no customer with <code>nr</code> 500</>, <>finding all customers from Goa</>, <>adding a customer whose <code>nr</code> is known to be new</>, <>finding the largest <code>nr</code></>),
    verify: "A, B, D",
    solution: (
      <Solve
        idea={<>In a <strong>heap file</strong> the rows lie in the order in which they came. So a value can be in any block. You can stop early only if you know that there’s just one row, <strong>and</strong> you’ve found it.</>}
        choices={[
          <>Each block you haven’t read could still hold customer 500. Only after the last one do you know.</>,
          <>The rows are in no order. After the first customer from Goa there may be another one in the very last block. So you have to read all.</>,
          <>Read the last block, add the row, write it back. One read and one write.</>,
          <>In a heap file the rows lie in no order. So a larger number could still turn up in the very last block, and you have to read them all.</>,
        ]}
        right="A, B, D"
        check={<>C says that the number is known to be new. If the database had to check that itself, it would have to look for the number first, and that’s job A again.</>}
      />
    ),
  },
  {
    id: "fl-a4", band: 1,
    statement: <>A file is sorted by its key and has 700 blocks. How many blocks does a binary search read at most? And after the file has grown to 1,400 blocks?</>,
    answer: r`10,\ \ 11`, verify: "10, 11",
    solution: (
      <Solve
        idea={<>A <strong>binary search</strong> looks at the block in the middle. It knows then in which half the row must be. Each read halves what’s left. So count how often you have to double 1 to reach the number of blocks.</>}
        steps={[
          { do: <>For 700 blocks, find the powers of 2 around it, because each read halves the rest.</>, math: r`2^9 = 512 < 700 \le 1024 = 2^{10} \quad\Rightarrow\quad 10` },
          { do: <>For 1,400 blocks, twice as many, it’s just one read more.</>, math: r`2^{10} = 1024 < 1400 \le 2048 = 2^{11} \quad\Rightarrow\quad 11` },
        ]}
        check={<>Twice as many blocks cost just one read more. Here’s why: the first read rules out half of the 1,400, and what’s left is the old problem with 700.</>}
      />
    ),
  },
  {
    id: "fl-a5", band: 1, many: true,
    statement: <>A hash file has 500 buckets, chosen by <code>id</code>. The ids are whole numbers up to a billion. Which questions can it answer without reading every block?</>,
    options: opts(<>What&rsquo;s in the row with <code>id</code> 70?</>, <>Is there a row with <code>id</code> 71?</>, <>Which is the smallest <code>id</code>?</>, <>Which rows have an <code>id</code> below 100,000?</>),
    verify: "A, B",
    solution: (
      <Solve
        idea={<>A <strong>hash file</strong> works out the bucket from the value: put 70 in, get the number of a bucket out. That’s quick if you know the <strong>exact</strong> value. But neighbouring values land in completely different buckets, so the order is lost.</>}
        choices={[
          <>Put 70 into the hash function, and it gives the number of a bucket. The row can only be there, so you read just this one.</>,
          <>Work out the bucket for 71 and read it. If the row isn’t there, it can’t be anywhere else. So the answer is certain.</>,
          <>The hash function scatters the ids. The smallest one could be in any bucket, so you’d have to read them all.</>,
          <>The small ids are spread over all buckets. You’d have to read everything.</>,
        ]}
        right="A, B"
        check={<>Ask yourself: “can I work out the bucket from the question alone?” For D you could try all ids from 0 to 99,999 one after the other. That takes far more reads than going through 500 buckets.</>}
      />
    ),
  },
  {
    id: "fl-b1", band: 2,
    statement: <>A disk needs 4 ms for the seek, 4 ms until the block comes round, and 0.2 ms to read a block. How many milliseconds do 50 blocks take if they&rsquo;re scattered over the disk? How many if they stand one after the
      other?</>,
    answer: r`410,\ \ 18`, verify: "410, 18",
    solution: (
      <Solve
        idea={<>Before a disk can read, the arm has to move to the right track (<strong>seek</strong>), and the block has to come round. Those two take far longer than the reading itself. For scattered blocks you pay them every time, for neighbouring blocks only once.</>}
        steps={[
          { do: <>Scattered: each block costs everything.</>, math: r`50 \cdot (4 + 4 + 0.2) = 50 \cdot 8.2 = 410` },
          { do: <>One after the other: once 8 ms, then 50 reads.</>, math: r`8 + 50 \cdot 0.2 = 8 + 10 = 18` },
        ]}
        check={<>You save the 8 ms 49 times: <M>{r`49 \cdot 8 = 392`}</M>, and <M>{r`410 - 392 = 18`}</M>. That’s why databases try hard to keep blocks that are read together side by side.</>}
      />
    ),
  },
  {
    id: "fl-b2", band: 2,
    statement: <>A heap file has 300 blocks. How many reads and writes together does it take, on average, to change the price in the row with a given key? (Take half of the blocks for the search.) Later a third of all rows are deleted, and
      the holes stay. How many blocks does a scan read then?</>,
    answer: r`151,\ \ 300`, verify: "151, 300",
    solution: (
      <Solve
        idea={<>In a heap file, a search for an existing key reads <strong>half</strong> of the blocks on average, because the row may be anywhere. To change a row you change its block in memory and write the block back. And deleting rows leaves <strong>holes</strong>, which are still read.</>}
        steps={[
          { do: <>Without an index, you find the row after half of the blocks on average.</>, math: r`\frac{300}{2} = 150 \text{ reads}` },
          { do: <>The block is in memory now. Change it and write it back.</>, math: r`150 + 1 = 151` },
          { do: <>After the deletes the file still has all its blocks.</>, math: r`300` },
        ]}
        check={<>Rewritten without holes, two thirds of the rows would take 200 blocks. That’s why databases tidy up now and then. Until then, deleting makes nothing quicker.</>}
      />
    ),
  },
  {
    id: "fl-b3", band: 2, many: true,
    statement: <>A file of orders is sorted by <code>date</code>, and all its blocks are full. The system knows where the first and the last block are. Which are true?</>,
    options: opts(<>The orders of one day stand next to each other.</>, <>Binary search finds the orders with <code>price = 10</code>.</>, <>Inserting an order with a date before all others changes every block.</>, <>One read is enough for the date of the latest order.</>),
    verify: "A, C, D",
    solution: (
      <Solve
        idea={<>A <strong>sorted file</strong> has the rows in order of <strong>one</strong> column. For that column it can do a lot: binary search, ranges, the first and the last. For all other columns it’s as unordered as a heap. And every insert has to keep the order.</>}
        choices={[
          <>Equal dates stand next to each other. That’s what sorting does.</>,
          <>The prices are in no order. If the middle block has the prices 12 and 30, a 10 can still be on either side.</>,
          <>The new row goes to the very front. That block is full, so it passes its last row to the next one, and so on to the end.</>,
          <>The file is sorted by date, so the latest order is the last row of the last block. You know where that is, and one read is enough.</>,
        ]}
        right="A, C, D"
        check={<>A file can only be sorted one way at a time. If you often look for the price too, you need something in addition: an index on the price.</>}
      />
    ),
  },
  {
    id: "fl-b4", band: 2,
    statement: <>A sorted file has 40 blocks. All are full, except the last, which has room for one more row. A new row belongs in block 31, and the search has brought that block into memory. How many more blocks must be read? And
      how many must be written?</>,
    answer: r`9,\ \ 10`, verify: "9, 10",
    solution: (
      <Solve
        idea={<>All blocks are full, so an insert starts a chain: block 31 takes the new row and passes its last one to block 32, that one passes one to 33, and so on, until a block has room. Count the reads and the writes separately, because one block is in memory already.</>}
        steps={[
          { do: <>The chain ends in block 40, which has room. Reads: 32 to 40.</>, math: r`40 - 32 + 1 = 9` },
          { do: <>Writes: every block that changed, 31 to 40.</>, math: r`40 - 31 + 1 = 10` },
        ]}
        check={<>From 32 to 40 there are 9 numbers, not 8: count both ends. And the one write more is block 31, which had been read during the search.</>}
      />
    ),
  },
  {
    id: "fl-b5", band: 2,
    statement: <>A block holds 10 rows. A hash file for 12,000 rows should have an average load of 0.8, with one block for each bucket. How many buckets does it need? Later there are 48,000 rows in the same buckets, spread evenly. How
      many reads does a search for a missing key take then?</>,
    answer: r`1500,\ \ 4`, verify: "1500, 4",
    solution: (
      <Solve
        idea={<>The <strong>load</strong> says how full the buckets are on average. With 0.8, a block for 10 rows holds 8. If the table grows and the buckets don’t, each bucket gets an overflow <strong>chain</strong>, and every search has to go along it.</>}
        steps={[
          { do: <>A bucket has room for 10 rows and is filled to 80%.</>, math: r`10 \cdot 0.8 = 8` },
          { do: <>Divide all rows by the rows in a bucket.</>, math: r`\frac{12000}{8} = 1500` },
          { do: <>Later there are 48,000 rows, but still the same number of buckets.</>, math: r`\frac{48000}{1500} = 32` },
          { do: <>Blocks for 32 rows. A missing key is only known to be missing at the end of the chain.</>, math: r`\lceil 32/10 \rceil = 4` },
        ]}
        check={<>Why not aim for a load of 1? Because the spread is never perfectly even. Some buckets would overflow while others are half empty. The 20% of free space catches that.</>}
      />
    ),
  },
  {
    id: "fl-b6", band: 2, many: true,
    statement: <>Each block has room for 1,000 bytes of rows. Which are true?</>,
    options: opts(<>Unspanned, a block holds at most three rows of 300 bytes.</>, <>Spanned always needs fewer blocks than unspanned.</>, <>A row of 1,200 bytes can&rsquo;t be stored unspanned.</>, <>Spanned, one read always gives you a whole row.</>),
    verify: "A, C",
    solution: (
      <Solve
        idea={<>Work with small numbers for each claim. How many rows fit, how much is left, and does a row cross a border? To knock out “always”, one row length is enough.</>}
        choices={[
          <>Unspanned means that a row may not be cut in two. Three rows take 900 bytes, and a fourth would need 1,200. So three is the most.</>,
          <>Take rows of 250 bytes. Four of them fill the block exactly, so there’s nothing to save. Both need the same number of blocks.</>,
          <>It’s longer than any block, so it has to continue in another one.</>,
          <>With 300 bytes, the fourth row has 100 bytes in the first block and 200 in the second. That takes two reads.</>,
        ]}
        right="A, C"
        check={<>So spanning trades space for extra reads. It’s worth it if rows are long and much would be wasted, and it’s needed if rows are longer than a block.</>}
      />
    ),
  },
  {
    id: "fl-b7", band: 2,
    statement: <>A block has 512 bytes, and 12 of them are the header. Rows have different lengths, and each needs its own length plus a slot of 4 bytes. Rows of 96, 120, 76, 150 and 60 bytes arrive in this order, until one doesn&rsquo;t
      fit. How many are in the block then? How many bytes are free?</>,
    answer: r`4,\ \ 42`, verify: "4, 42",
    solution: (
      <Solve
        idea={<>With rows of different lengths, the block keeps a small table of contents: one <strong>slot</strong> for each row, saying where it starts. So every row costs its own length plus 4 bytes. Fill the block one row at a time.</>}
        steps={[
          { do: <>Take the header away from the block. The rest is for rows and slots.</>, math: r`512 - 12 = 500` },
          { do: <>Each row needs its own bytes and 4 more for its slot. Add them up one by one.</>, why: <><RowTable cols="row needs total" rows="96 100 100 | 120 124 224 | 76 80 304 | 150 154 458 | 60 64 522" /></> },
          { do: <>The fifth goes beyond 500. So four are in, and what’s free is</>, math: r`500 - 458 = 42` },
        ]}
        check={<>The four rows alone take <M>{r`96 + 120 + 76 + 150 = 442`}</M> bytes, and the four slots 16. Together 458. If you forgot the slots, you’d have 58 bytes free. That still isn’t enough for the 60.</>}
      />
    ),
  },
  {
    id: "fl-b8", band: 2, many: true,
    statement: <>For which of these is a heap file at least as good as a sorted file and a hash file? The rows arrive in no particular order, and the keys are known to be new.</>,
    options: opts(<>Answers to a survey are added all day, and once a night all of them are read.</>, <>Customers are looked up by their number all day.</>, <>A million old rows are stored, and hardly ever read again.</>, <>Every morning someone wants the orders of the last week, sorted by day.</>),
    verify: "A, C",
    solution: (
      <Solve
        idea={<>Each kind of file has its strength. A <strong>heap</strong>: adding and reading everything. A <strong>hash file</strong>: finding one exact key. A <strong>sorted file</strong>: ranges and results in order. So ask what’s done <strong>all day</strong>.</>}
        choices={[
          <>Adding and one full scan. The heap adds with one read and one write, and it has no gaps that make the scan longer.</>,
          <>One key at a time. The hash file needs about one read, the heap half of the file.</>,
          <>Hardly ever read, so nothing has to be quick. The heap takes the least space and work.</>,
          <>A short range, wanted in order. That’s what a file sorted by day does best.</>,
        ]}
        right="A, C"
        check={<>A heap file is fine as long as nobody <strong>looks for</strong> anything. As soon as someone does, you add an index to it. That’s what most databases really do: a heap plus indexes.</>}
      />
    ),
  },
  {
    id: "fl-c1", band: 3,
    statement: <>As a heap file a table has 1,000 blocks. As a hash file it has 1,250 buckets of one block each, without overflow. Each week there are 100 scans, and some searches for a key that&rsquo;s there. In the heap file such a
      search reads 500 blocks. What&rsquo;s the smallest number of searches for which the hash file needs fewer reads?</>,
    hints: [<span key="1">Don&rsquo;t set up two totals. What does the hash file lose with each scan, and what does it win with each search?</span>, <span key="2">It loses 250 with a scan and wins 499 with a search.</span>],
    answer: "51", verify: "51",
    technique: "compare the differences, not the totals",
    solution: (
      <Solve
        idea={<>Two kinds of work with opposite winners. A scan reads all blocks, so the hash file loses: it has 1,250 instead of 1,000. A search is won by the hash file. So compare the loss from the 100 scans with the gain from each search.</>}
        steps={[
          { do: <>What the scans cost the hash file in addition.</>, math: r`100 \cdot (1250 - 1000) = 25000` },
          { do: <>A search costs 500 reads in the heap file and 1 in the hash file. So each search saves</>, math: r`500 - 1 = 499` },
          { do: <>How many searches make up for it?</>, math: r`\frac{25000}{499} \approx 50.1 \quad\Rightarrow\quad 51` },
        ]}
        check={<>With 50 searches you’ve saved 24,950, and that isn’t quite enough. With 51 it’s 25,449, more than the 25,000. So a little more than one search for every two scans already decides for the hash file.</>}
      />
    ),
  },
  {
    id: "fl-c2", band: 3, many: true,
    statement: <>A table gets twice as many rows. Its blocks stay full and equally large. Which are true?</>,
    hints: [<span key="1">Twice as many rows means twice as many blocks. Put <code>2b</code> where <code>b</code> was.</span>, <span key="2">What does one more halving do? And how many blocks lie after a place in the middle?</span>],
    options: opts(<>In a heap file, a search for a missing key reads twice as many blocks.</>, <>In a sorted file, a binary search reads one block more in the worst case.</>, <>In a hash file with the same buckets and an even spread, chains of 10 blocks grow to 20.</>, <>In a sorted file, an insert in the middle moves rows in one block more.</>),
    verify: "A, B, C",
    technique: "ask how each cost depends on b: like b, like log b, or not at all",
    solution: (
      <Solve
        idea={<>Ask for each job how the work depends on the number of blocks <M>{r`b`}</M>. Then put in <M>{r`2b`}</M>. Reading everything doubles. Halving needs one step more. A chain doubles. Moving half of the file doubles as well.</>}
        choices={[
          <>To be sure that a key is missing, all blocks are read: <M>{r`b`}</M> becomes <M>{r`2b`}</M>.</>,
          <>The first read halves the file, and the old one is left. One more.</>,
          <>The same buckets share twice as many rows. So each chain is twice as long.</>,
          <>The rows move in every block <strong>after</strong> the place. With 100 blocks that’s about 50, with 200 about 100. That isn’t one more, it’s twice as many.</>,
        ]}
        right="A, B, C"
        check={<>So in a sorted file only the <strong>searching</strong> grows slowly. The inserting grows as fast as the table. That’s the reason why people invented the B+ tree: it’s quick at both.</>}
      />
    ),
  },
  {
    id: "fl-c3", band: 3,
    statement: <>Extendible hashing uses the last bits of the key itself. A block holds 2 rows. It starts with one bit and two empty buckets. In come the keys 1 (00001), 4 (00100), 5 (00101), 7 (00111), 9 (01001), 12 (01100), 17 (10001)
      and 22 (10110). How many entries does the directory have at the end? How many buckets are there?</>,
    hints: [<span key="1">You don&rsquo;t have to insert them one by one. A bucket gets split exactly when three or more of all the keys share its ending.</span>, <span key="2">Which three keys agree on the most last bits?</span>],
    answer: r`16,\ \ 6`, verify: "16, 6",
    technique: "the final shape depends on the keys only, not on their order",
    solution: (
      <Solve
        idea={<><strong>Extendible hashing</strong> looks at the last bits of a key. If a bucket is too full, it looks at one bit more and splits. The <strong>directory</strong> has one entry for each pattern of bits, and it’s as long as the most detailed bucket needs. Several entries may point at the same bucket.</>}
        steps={[
          { do: <>Sort by the last bit. Ending in 0: 4, 12, 22. Ending in 1: 1, 5, 7, 9, 17. Both have too many.</> },
          { do: <>Ending in 0, now two bits: 00 has 4 and 12, and 10 has 22. Both fit.</> },
          { do: <>Ending in 1, two bits: 11 has 7. And 01 has 1, 5, 9 and 17, too many.</> },
          { do: <>01 with three bits: 101 has 5. And 001 has 1, 9 and 17, too many.</> },
          { do: <>001 with four bits: 0001 has 1 and 17, and 1001 has 9. Both fit.</> },
          { do: <>The longest pattern has 4 bits. So the directory has</>, math: r`2^4 = 16 \text{ entries}` },
          { do: <>Count the buckets: 00, 10, 11, 101, 0001, 1001.</>, math: r`6` },
        ]}
        check={<>Count the entries that point at each bucket. A bucket that uses 2 of the 4 bits has <M>{r`2^2 = 4`}</M> of them, one with 3 bits 2, one with 4 bits 1. So <M>{r`4 + 4 + 4 + 2 + 1 + 1 = 16`}</M>. It fits.</>}
      />
    ),
  },
  {
    id: "fl-c4", band: 3,
    statement: <>Before each scattered block a disk needs 12 ms for seek and rotation, and then 0.1 ms to read it. Neighbouring blocks need the 12 ms only once. A binary search makes 10 scattered reads. How many neighbouring blocks could
      one scan read in exactly the same time?</>,
    hints: [<span key="1">How long do the 10 reads take?</span>, <span key="2">The scan pays for one jump. How many blocks fit into the time of the other nine?</span>],
    answer: "1090", verify: "1090",
    technique: "express a jump in blocks: here one jump is worth 120 of them",
    solution: (
      <Solve
        idea={<>A <strong>jump</strong> costs 12 ms, and reading a block 0.1 ms. So first ask how many blocks one jump is worth. Then compare: the binary search jumps 10 times, the scan only once.</>}
        steps={[
          { do: <>One jump takes as long as reading this many blocks in a row.</>, math: r`\frac{12}{0.1} = 120 \text{ blocks}` },
          { do: <>The search makes 9 jumps more than the scan.</>, math: r`9 \cdot 120 = 1080` },
          { do: <>And it reads 10 blocks itself.</>, math: r`1080 + 10 = 1090` },
        ]}
        check={<>Work out both times: <M>{r`10 \cdot 12.1 = 121`}</M> ms and <M>{r`12 + 1090 \cdot 0.1 = 121`}</M> ms. So on this disk, for a file of 1,000 blocks, simply reading all of it is quicker than ten jumps. Counting reads isn’t the whole truth.</>}
      />
    ),
  },
];
