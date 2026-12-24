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
      <>
        <p><code>512 / 100 = 5.12</code>, so 5. And <code>1003 / 5 = 200.6</code>, so 201.</p>
        <p><strong>Check:</strong> 200 full blocks hold 1,000 rows. The last 3 rows have a block to themselves.</p>
      </>
    ),
  },
  {
    id: "fl-a2", band: 1,
    statement: <>Each block has room for 1,000 bytes of rows. A table has 1,000 rows of 400 bytes. How many blocks does it need unspanned? How many spanned?</>,
    answer: r`500,\ \ 400`, verify: "500, 400",
    solution: (
      <>
        <p>Unspanned: 2 rows to a block, so 500. Spanned: <code>1000 × 400 / 1000 = 400</code>.</p>
        <p><strong>Check:</strong> unspanned, 200 of every 1,000 bytes stay empty. That&rsquo;s a fifth, and <code>500 − 100 = 400</code>.</p>
      </>
    ),
  },
  {
    id: "fl-a3", band: 1, many: true,
    statement: <>A heap file holds customers. <code>nr</code> is the key. Which jobs have to read every block?</>,
    options: opts(<>finding out that there&rsquo;s no customer with <code>nr</code> 500</>, <>finding all customers from Goa</>, <>adding a customer whose <code>nr</code> is known to be new</>, <>finding the largest <code>nr</code></>),
    verify: "A, B, D",
    solution: (
      <>
        <p>A: any block you haven&rsquo;t read could still hold it. B: after the first customer from Goa there may be more. D: a larger one could be anywhere.</p>
        <p><strong>C</strong> touches only the last block: one read and one write.</p>
        <p><strong>Check:</strong> you may stop early only when you look for a single row and have found it.</p>
      </>
    ),
  },
  {
    id: "fl-a4", band: 1,
    statement: <>A file is sorted by its key and has 700 blocks. How many blocks does a binary search read at most? And after the file has grown to 1,400 blocks?</>,
    answer: r`10,\ \ 11`, verify: "10, 11",
    solution: (
      <>
        <p>2<sup>9</sup> = 512 is less than 700, and 2<sup>10</sup> = 1,024 is more. So 10. For 1,400 it&rsquo;s 11, since 2<sup>11</sup> = 2,048.</p>
        <p><strong>Check:</strong> the first read rules out half of the 1,400. What&rsquo;s left is the old problem.</p>
      </>
    ),
  },
  {
    id: "fl-a5", band: 1, many: true,
    statement: <>A hash file has 500 buckets, chosen by <code>id</code>. The ids are whole numbers up to a billion. Which questions can it answer without reading every block?</>,
    options: opts(<>What&rsquo;s in the row with <code>id</code> 70?</>, <>Is there a row with <code>id</code> 71?</>, <>Which is the smallest <code>id</code>?</>, <>Which rows have an <code>id</code> below 100,000?</>),
    verify: "A, B",
    solution: (
      <>
        <p>A and B name one <code>id</code>, so there&rsquo;s one bucket to read. If 71 isn&rsquo;t in its bucket, it isn&rsquo;t anywhere.</p>
        <p><strong>C</strong> and <strong>D</strong> need an order, and hashing has destroyed it. The small ids are spread over all buckets.</p>
        <p><strong>Check:</strong> ask whether you can work out the bucket from the question alone.</p>
      </>
    ),
  },
  {
    id: "fl-b1", band: 2,
    statement: <>A disk needs 4 ms for the seek, 4 ms until the block comes round, and 0.2 ms to read a block. How many milliseconds do 50 blocks take if they&rsquo;re scattered over the disk? How many if they stand one after the
      other?</>,
    answer: r`410,\ \ 18`, verify: "410, 18",
    solution: (
      <>
        <p>Scattered, each block costs <code>4 + 4 + 0.2 = 8.2</code>, so <code>50 × 8.2 = 410</code>. In a row, you pay the 8 once: <code>8 + 50 × 0.2 = 18</code>.</p>
        <p><strong>Check:</strong> the difference is 49 times the 8 ms that you save: <code>49 × 8 = 392</code>.</p>
      </>
    ),
  },
  {
    id: "fl-b2", band: 2,
    statement: <>A heap file has 300 blocks. How many reads and writes together does it take, on average, to change the price in the row with a given key? (Take half of the blocks for the search.) Later a third of all rows are deleted, and
      the holes stay. How many blocks does a scan read then?</>,
    answer: r`151,\ \ 300`, verify: "151, 300",
    solution: (
      <>
        <p>150 reads to find the row. Its block is in memory now, so changing it costs only 1 write. Together 151.</p>
        <p>Holes don&rsquo;t make a file shorter. The scan still reads all 300 blocks.</p>
        <p><strong>Check:</strong> rewritten without holes, the file would have 200 blocks. That&rsquo;s why databases tidy up.</p>
      </>
    ),
  },
  {
    id: "fl-b3", band: 2, many: true,
    statement: <>A file of orders is sorted by <code>date</code>, and all its blocks are full. The system knows where the first and the last block are. Which are true?</>,
    options: opts(<>The orders of one day stand next to each other.</>, <>Binary search finds the orders with <code>price = 10</code>.</>, <>Inserting an order with a date before all others changes every block.</>, <>One read is enough for the date of the latest order.</>),
    verify: "A, C, D",
    solution: (
      <>
        <p>A is what sorting does. C: the new row goes first, and each block passes its last row on. D: it&rsquo;s the last row of the last block.</p>
        <p><strong>B</strong> fails because the prices are in no order. If the middle block has the prices 12 and 30, a 10 can still be on either side.</p>
        <p><strong>Check:</strong> a file can only be sorted one way at a time. That&rsquo;s the reason for the next page.</p>
      </>
    ),
  },
  {
    id: "fl-b4", band: 2,
    statement: <>A sorted file has 40 blocks. All are full, except the last, which has room for one more row. A new row belongs in block 31, and the search has brought that block into memory. How many more blocks must be read? And
      how many must be written?</>,
    answer: r`9,\ \ 10`, verify: "9, 10",
    solution: (
      <>
        <p>Blocks 31 to 39 each pass one row on, and block 40 takes the last one. So 32 to 40 must be read, 9 blocks, and 31 to 40 must be written, 10 blocks.</p>
        <p><strong>Check:</strong> every block that&rsquo;s written has been read first. The difference of 1 is block 31, which was in memory already.</p>
      </>
    ),
  },
  {
    id: "fl-b5", band: 2,
    statement: <>A block holds 10 rows. A hash file for 12,000 rows should have an average load of 0.8, with one block for each bucket. How many buckets does it need? Later there are 48,000 rows in the same buckets, spread evenly. How
      many reads does a search for a missing key take then?</>,
    answer: r`1500,\ \ 4`, verify: "1500, 4",
    solution: (
      <>
        <p>With a load of 0.8, a block holds 8 rows. <code>12000 / 8 = 1500</code> buckets.</p>
        <p><code>48000 / 1500 = 32</code> rows in a bucket. That takes 4 blocks, and all of them are read before you know that the key is missing.</p>
        <p><strong>Check:</strong> four times as many rows, four times as long a search. A hash file is only quick if its size fits.</p>
      </>
    ),
  },
  {
    id: "fl-b6", band: 2, many: true,
    statement: <>Each block has room for 1,000 bytes of rows. Which are true?</>,
    options: opts(<>Unspanned, a block holds at most three rows of 300 bytes.</>, <>Spanned always needs fewer blocks than unspanned.</>, <>A row of 1,200 bytes can&rsquo;t be stored unspanned.</>, <>Spanned, one read always gives you a whole row.</>),
    verify: "A, C",
    solution: (
      <>
        <p>A: three rows take 900 bytes, and the last 100 stay empty. C: it&rsquo;s longer than any block, so it has to continue in another.</p>
        <p><strong>B</strong> fails for rows of 250 bytes. Four of them fill a block exactly, and there&rsquo;s nothing to save.</p>
        <p><strong>D</strong> fails for a row that crosses a border. With 300 bytes, the fourth row has 100 bytes in the first block and 200 in the second.</p>
        <p><strong>Check:</strong> spanning trades space against extra reads.</p>
      </>
    ),
  },
  {
    id: "fl-b7", band: 2,
    statement: <>A block has 512 bytes, and 12 of them are the header. Rows have different lengths, and each needs its own length plus a slot of 4 bytes. Rows of 96, 120, 76, 150 and 60 bytes arrive in this order, until one doesn&rsquo;t
      fit. How many are in the block then? How many bytes are free?</>,
    answer: r`4,\ \ 42`, verify: "4, 42",
    solution: (
      <>
        <p>There are 500 bytes for rows and slots. The first four take <code>100 + 124 + 80 + 154 = 458</code>. That leaves 42, and the fifth needs 64.</p>
        <p><strong>Check:</strong> the four rows alone are <code>96 + 120 + 76 + 150 = 442</code> bytes long. The other 16 are the four slots.</p>
      </>
    ),
  },
  {
    id: "fl-b8", band: 2, many: true,
    statement: <>For which of these is a heap file at least as good as a sorted file and a hash file? The rows arrive in no particular order, and the keys are known to be new.</>,
    options: opts(<>Answers to a survey are added all day, and once a night all of them are read.</>, <>Customers are looked up by their number all day.</>, <>A million old rows are stored, and hardly ever read again.</>, <>Every morning someone wants the orders of the last week, sorted by day.</>),
    verify: "A, C",
    solution: (
      <>
        <p>In A and C the work is adding and scanning. The heap file adds with one read and one write, and it has no empty places that would make the scan longer.</p>
        <p><strong>B</strong> is made for a hash file: one read instead of half of the file. <strong>D</strong> is made for a file sorted by day: a short range, and it comes out in order.</p>
        <p><strong>Check:</strong> a heap file is good as long as nobody looks for anything.</p>
      </>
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
      <>
        <p>100 scans cost the hash file <code>100 × 250 = 25000</code> reads more. Each search saves <code>500 − 1 = 499</code>. Fifty searches save 24,950, which isn&rsquo;t quite enough. So 51.</p>
        <p><strong>Check:</strong> with 500 saved instead of 499, 50 searches would break even. So a little more than one search for every two scans is enough.</p>
      </>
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
      <>
        <p>A: from <code>b</code> to <code>2b</code>. B: the first read halves the file, and then it&rsquo;s the old one. C: the same buckets share twice as many rows.</p>
        <p><strong>D</strong> is wrong because the rows move in every block after the place. With 100 blocks that&rsquo;s about 50, and with 200 about 100.</p>
        <p><strong>Check:</strong> in a sorted file only the searching grows slowly. The moving grows as fast as the table.</p>
      </>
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
      <>
        <p>1, 9 and 17 all end in 001. Only the fourth bit separates them: 1 and 17 end in 0001, and 9 in 1001. So 4 bits, and 2<sup>4</sup> = 16 entries.</p>
        <p>Other buckets stop earlier. Ending in 0: 4, 12 and 22 are too many, so 00 gets 4 and 12, and 10 gets 22. Ending in 1: 11 gets 7, 101 gets 5, 0001 gets 1 and 17, and 1001 gets 9. That&rsquo;s 6 buckets.</p>
        <p><strong>Check:</strong> a bucket that uses 2 of the 4 bits has 4 entries pointing at it, one with 3 bits has 2, one with 4 bits has 1. <code>4 + 4 + 4 + 2 + 1 + 1 = 16</code>.</p>
      </>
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
      <>
        <p>One jump takes as long as reading 120 blocks. Both plans pay for one jump. The other nine are worth <code>9 × 120 = 1080</code> blocks, and the search reads 10 itself. So 1,090.</p>
        <p><strong>Check:</strong> <code>10 × 12.1 = 121</code> ms, and <code>12 + 1090 × 0.1 = 121</code> ms. A sorted file of 1,000 blocks never needs more than 10 reads, so on this disk reading all of it is quicker than the slowest
          search.</p>
      </>
    ),
  },
];
