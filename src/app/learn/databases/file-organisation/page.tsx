import Link from "next/link";
import { LessonHeader, Callout, Proof, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { PredictPrompt } from "@/components/PredictPrompt";
import { Worked } from "@/components/Worked";
import { M } from "@/components/Math";
import { Practice } from "@/components/Practice";
import { RowTable } from "@/components/dbDraw";
import { BlockReadsLab } from "@/components/labs/BlockReadsLab";
import { PYTHON_SETUP } from "@/lib/runtimeSetup";
import { FILE_PROBLEMS } from "@/content/databases/files";

const r = String.raw;
export const metadata = {
  title: "How files are stored — Manifold",
  description:
    "A disk hands over whole blocks, so you count blocks and not rows. Rows per block, spanned or not, heap, sorted and hash files, what each job costs in each of them, and why reading in a row beats jumping. A lab, four worked examples and a graded problem set.",
};

const SKY = "var(--c-metrics)";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const cell: React.CSSProperties = { textAlign: "left", padding: "7px 14px 7px 0", borderBottom: "1px solid var(--border)", verticalAlign: "top" };
const head: React.CSSProperties = { ...cell, borderBottom: "1.5px solid var(--border-strong)" };

// One block of 1,024 bytes drawn to scale: header, four rows of 240, and what's left.
function BlockFig() {
  const x = (byte: number) => Math.round((4 + (byte / 1024) * 392) * 10) / 10;
  return (
    <svg viewBox="0 0 400 74" role="img" aria-label="a block of 1,024 bytes: a header of 24, four rows of 240, and 40 bytes that stay empty" style={{ width: "100%", maxWidth: 520, height: "auto", display: "block", margin: "14px auto" }}>
      <rect x={x(0)} y={5} width={x(1024) - x(0)} height={42} fill="var(--surface)" stroke="var(--border-strong)" strokeWidth={1.6} />
      <rect x={x(0)} y={5} width={x(24) - x(0)} height={42} fill="var(--mark-neural)" />
      {[0, 1, 2, 3].map((i) => (
        <g key={i}>
          <rect x={x(24 + 240 * i)} y={5} width={x(240) - x(0)} height={42} fill="color-mix(in srgb, var(--mark-metrics) 24%, var(--surface))" stroke="var(--mark-metrics)" strokeWidth={1.4} />
          <text x={x(144 + 240 * i)} y={31} fontSize={15} textAnchor="middle" fill="var(--ink)">row {i + 1}</text>
        </g>
      ))}
      <text x={4} y={67} fontSize={14.5} fill="var(--muted)">header, 24 bytes</text>
      <text x={396} y={67} fontSize={14.5} textAnchor="end" fill="var(--muted)">40 bytes stay empty</text>
    </svg>
  );
}

const BILL: [string, string, string, string][] = [
  ["find a key", "b/2 = 1,250", "log₂ b → 12", "1"],
  ["find out that a key is missing", "b = 2,500", "log₂ b → 12", "1"],
  ["a range, with its rows in k blocks", "b = 2,500", "log₂ b + k − 1", "all blocks"],
  ["scan: read everything", "b = 2,500", "b = 2,500", "all blocks"],
  ["insert a row with a new key", "2", "log₂ b + b → 2,512", "2"],
  ["delete a row, leaving a hole", "b/2 + 1 = 1,251", "log₂ b + 1 → 13", "2"],
];

export default function FilesPage() {
  return (
    <article>
      <LessonHeader
        chips={["Databases", "Beginner"]}
        title={<>How files are stored</>}
        intro={<>You ask for one row of 240 bytes. The disk fetches 1,024, because it only hands over whole blocks. So the question is never how many rows you read. It&rsquo;s how many blocks.</>}
      />

      <div className="lesson">
        <h2>Count blocks, not rows</h2>
        <p>
          A disk is divided into <strong>blocks</strong> of equal size, often 4 or 8 KB. Whatever you ask for, whole blocks travel between disk and memory. Looking through a block that&rsquo;s already in memory
          costs next to nothing compared with fetching it. So from now on you count one thing: how many blocks are read and written.
        </p>
        <p>
          Take a table with 10,000 orders of 240 bytes each, and blocks of 1 KB, which is 1,024 bytes. The first 24 bytes of a block are its <strong>header</strong>, with notes such as how many rows it holds.
          That leaves 1,000 for the rows:
        </p>
        <BlockFig />
        <ul>
          <li><code>1000 / 240 = 4.17</code>, so 4 rows to a block. Round <strong>down</strong>, because a fifth row doesn&rsquo;t fit.</li>
          <li><code>10000 / 4 = 2500</code> blocks. If that isn&rsquo;t whole, round <strong>up</strong>: the last few rows need a block too.</li>
        </ul>
        <p>Books call a row in a file a <em>record</em>, and the 4 is the <em>blocking factor</em>.</p>
        <p>
          Each full block wastes 40 bytes. You can use them if a row may start in one block and end in the next. Such a file is <strong>spanned</strong>, and ours would need{" "}
          <code>10000 × 240 / 1000 = 2400</code> blocks. The price: some rows take two reads. A row longer than a block can&rsquo;t be stored any other way. If a question says nothing, it usually means{" "}
          <strong>unspanned</strong>.
        </p>
        <p>
          Rows can also have different lengths, because of a name or a comment. Then each block keeps a small directory with one <strong>slot</strong> for each row: where it starts and how long it is. The
          rest of the database says &ldquo;block 17, slot 3&rdquo;. So a row can move inside its block, and no address goes wrong. It costs its own length plus one slot.
        </p>

        <h2>Three ways to put rows into blocks</h2>
        <ul>
          <li><strong>Heap file.</strong> The rows stand in the order in which they arrived. A new one goes to the end. (Here &ldquo;heap&rdquo; only means a pile. It has nothing to do with the tree of that name.)</li>
          <li><strong>Sorted file.</strong> The rows are ordered by one column.</li>
          <li><strong>Hash file.</strong> A calculation on the key says where the row lives, for example <code>key mod 7</code>, the remainder after dividing by 7. That gives 7 <strong>buckets</strong>. Each is
            one block, or a chain of blocks.</li>
        </ul>

        <PredictPrompt
          accent={SKY}
          prompt={<>A hash file finds the row with key 41 in a single read. How many of its blocks does it have to read for all keys from 30 to 45?</>}
          options={["1", "2 or 3 that stand together", "about half of them", "all of them"]}
          nudge="Locked in. In the lab, choose “find a range” and start it at 30."
        />

        <LabFrame
          accent={SKY}
          tryThis={<>Look for 41, then for 42, which isn&rsquo;t there. Then ask for the range from 30 to 45. Then insert 15. Is there a file that&rsquo;s good at everything?</>}
          insight={<>No. The hash file finds a key in one or two reads, and then reads all its blocks for a range. The sorted file is good at both. But to make room for 15, it reads and writes every one of its
            blocks. The heap file takes a new row with one read and one write, and can only search from the front.</>}
        >
          <BlockReadsLab />
        </LabFrame>

        <h2>Heap file: quick to add, slow to find</h2>
        <p>
          Write <code>b</code> for the number of blocks. To find a row by its key, you read from the front. If each row is equally likely to be asked for, that&rsquo;s half of the file on average, <code>b/2</code>. (Exactly it&rsquo;s{" "}
          <code>(b + 1)/2</code>, but with thousands of blocks nobody minds the half.) If the key isn&rsquo;t there, or if several rows may match, you read all <code>b</code>. Reading a whole file is called a{" "}
          <strong>scan</strong>.
        </p>
        <p>
          A new row only touches the last block. A deleted row leaves a hole, and a scan reads that block all the same. New rows can fill the holes, or the file gets rewritten from time to time.
        </p>

        <h2>Sorted file: quick to find, slow to add</h2>
        <p>
          Read the block in the middle. Its first and last row tell you whether to go left, go right, or look right here. That&rsquo;s{" "}
          <Link href="/learn/programming-and-algorithms/linear-and-binary-search" style={link}>binary search</Link>, on blocks. It takes at most <code>log₂ b</code> reads, rounded up: 12 for 2,500 blocks, since
          2<sup>11</sup> = 2,048 is too small and 2<sup>12</sup> = 4,096 is enough. (If <code>b</code> is itself a power of 2, the worst case is one read more. Books usually leave that out.)
        </p>
        <p>A range is cheap too. Find its first block, then read on in its neighbours. Now and then it takes one block more, to see that the range is over.</p>
        <p>
          Inserting is the weak spot. If the blocks are full, each one after the right place must pass its last row on to the next. That&rsquo;s half of the file on average, read <em>and</em> written, so about{" "}
          <code>b</code> on top of the search. In practice new rows go to a small unsorted <strong>overflow area</strong>. Every search looks there as well, and now and then the two parts are merged.
        </p>

        <h2>Hash file: one key, one read</h2>
        <p>
          Work out the bucket and read its block. If a bucket gets more rows than its block can hold, <strong>overflow blocks</strong> are chained to it. The chain is searched like a small heap file, and
          for a missing key you read all of it. To keep chains rare, you leave some room. The <strong>average load</strong>, rows divided by places, is often kept near 80%. So the file is longer than a heap file, and a scan costs more.
        </p>
        <p>
          Hashing also forgets the order. Keys 41 and 42 live in different buckets. So for a long range, for the smallest key or for sorted output you have to read every block.
        </p>

        <h2>When a hash file grows</h2>
        <p>
          With a fixed number of buckets, ten times as many rows end in chains ten times as long. And if you change the number of buckets, expect at least half of all rows to move, and usually nearly
          all. <strong>Extendible hashing</strong> gets round both. It looks only at the last few bits of the key (or of its hash value), and a small directory says which bucket belongs to which ending.
        </p>
        <p>
          Say a block holds 2 rows, and one bit has been enough so far. In binary, the keys 4 and 6 are 100 and 110, so both end in 0. And 9 is 1001, which ends in 1. Now 8
          arrives, 1000, and its bucket is full. Only that bucket is split, by one more bit:
        </p>
        <RowTable name="directory" cols="ending bucket" rows="00 4_and_8 | 01 9 | 10 6 | 11 9" />
        <p>
          The directory has doubled to 4 entries. The bucket with 9 wasn&rsquo;t touched, and 01 and 11 both point at it. If <em>it</em> fills up later, it can split without a bigger directory. So with{" "}
          <code>d</code> bits there are 2<sup>d</sup> entries, and that number doubles only if the full bucket already uses all <code>d</code> bits. (Some books take the first bits instead of the last.)
        </p>

        <h2>The bill for each job</h2>
        <p>
          The numbers are for our 2,500 blocks. In the hash file, each bucket is one block. The halves are averages, and the logarithms are the worst case. Changing a block costs one read and one write. A
          block that has been read stays in memory until the job is done, so it&rsquo;s counted once.
        </p>
        <div style={{ overflowX: "auto", overflowY: "hidden", margin: "1.2rem 0" }}>
          <table style={{ borderCollapse: "collapse", fontSize: 14.5, minWidth: 540 }}>
            <thead><tr>{["job", "heap", "sorted", "hash"].map((h) => <th key={h} style={head}>{h}</th>)}</tr></thead>
            <tbody>{BILL.map((row) => <tr key={row[0]}>{row.map((c, i) => <td key={i} style={cell}>{c}</td>)}</tr>)}</tbody>
          </table>
        </div>
        <p>
          If the database must first make sure that a new key is new, add the search for a missing key.
        </p>
        <p>
          So choose by the work. Only adding and scanning: a heap file. Ranges and sorted output, with few changes: a sorted file. Single keys all day: a hash file. And if you want all of it at once, you need the
          next two pages.
        </p>

        <Callout color={SKY} title={<>log₂ of the blocks, not of the rows</>}>
          <p style={{ marginBottom: 0 }}>
            With 10,000 rows in 2,500 blocks, binary search takes 12 reads. Taking log₂ of 10,000 gives 14. The last two halvings happen among the 4 rows of a block that&rsquo;s already in memory, and they cost
            nothing.
          </p>
        </Callout>

        <h2>A jump costs as much as a hundred neighbours</h2>
        <p>
          Before a hard disk can read a block, it moves its arm (the <strong>seek</strong>, say 5 ms) and waits until the block comes round (the <strong>rotation</strong>, on average half a turn, say 5 ms). The
          reading itself, the <strong>transfer</strong>, takes about 0.1 ms. So for 100 blocks:
        </p>
        <ul>
          <li>scattered over the disk: <code>100 × 10.1 = 1010</code> ms</li>
          <li>one after the other: <code>10 + 100 × 0.1 = 20</code> ms</li>
        </ul>
        <p>
          The same number of blocks, and 50 times faster. So say two things about every plan: how many blocks it reads, and whether they stand together. An SSD has no arm, and a jump costs much less there. Reading
          neighbours is still quicker.
        </p>

        <p>
          The same 10,000 rows in three kinds of files. For each one, the program looks up 2,500 keys that are there and 500 that aren’t, and counts the blocks it reads.
        </p>
        <CodeBlock setup={PYTHON_SETUP} fromScratch={codeFiles} />
        <CodeOutput>{outFiles}</CodeOutput>
        <p>
          10,000 rows, 4 to a block, and a hash file with 3,000 buckets, so a load of 83%. The keys are well mixed, and still about a quarter of the buckets get more than 4 rows. That&rsquo;s why even the hash
          file sometimes needs a second or third read.
        </p>

        <h2>Four worked examples</h2>

        <Worked
          n={1}
          accent={SKY}
          verify="13, 100, 2000"
          title="Rows, blocks and waste"
          technique="take off the header, round down, then round up"
          given={<>A block has 4 KB, and 96 bytes of it are the header. The table has 26,000 rows of 300 bytes, unspanned. How many rows fit in a block? How many bytes of a full block stay empty? How many blocks
            does the file need?</>}
          read={<>The size of a block, then the size of the file.</>}
          plan={<>Whole rows only. So first rows per block, and only then blocks.</>}
          parts={[
            {
              title: <>Rows in a block</>,
              steps: [
                { do: <>Work out how much room there is. 4 KB is <M>{r`4 \cdot 1024`}</M> bytes, and 96 of them are taken.</>, math: r`4096 - 96 = 4000` },
                { do: <>Divide by the length of a row.</>, math: r`\frac{4000}{300} \approx 13.3` },
                { do: <>Only whole rows are stored, so round down.</> },
              ],
              so: <>13 rows</>,
            },
            {
              title: <>Empty bytes</>,
              steps: [
                { do: <>13 rows take</>, math: r`13 \cdot 300 = 3900` },
                { do: <>The rest of the 4,000 stays empty.</>, math: r`4000 - 3900 = 100` },
              ],
              so: <>100 bytes</>,
            },
            {
              title: <>Blocks for the file</>,
              steps: [
                { do: <>Divide the rows by the rows in a block.</>, math: r`\frac{26\,000}{13} = 2000` },
              ],
              so: <>2,000 blocks</>,
            },
          ]}
          answer={<>13 rows, 100 bytes, 2,000 blocks.</>}
          check={<>Spanned, it would be <code>26000 × 300 / 4000 = 1950</code> blocks. A little fewer, as it should be, since nothing is wasted.</>}
          trap={<>Dividing all bytes by the block size: <code>7800000 / 4096</code> gives 1,905. That forgets the header and the rows that don&rsquo;t fit.</>}
        />

        <Worked
          n={2}
          accent={SKY}
          verify="8, 5, 1"
          title="Enough places, and still overflowing"
          technique="don't trust the average, look at where the keys go"
          given={<>A hash file has 10 buckets, the bucket is <code>key mod 10</code>, and a block holds 4 rows. In come 40 rows with the keys 5, 10, 15, …, 200. How many overflow blocks are there? How many reads
            does a search for the missing key 205 take? And how many with 11 buckets and <code>key mod 11</code>?</>}
          read={<>40 rows for 40 places sounds perfect. The question is whether they spread out.</>}
          plan={<>Work out the remainders for the first few keys and look for a pattern.</>}
          parts={[
            {
              title: <>Overflow blocks</>,
              steps: [
                { do: <>The bucket is the last digit of the key. All the keys are multiples of 5, so the last digit is 0 or 5.</>, why: <>Only 2 of the 10 buckets are used. Each gets 20 of the 40 rows.</> },
                { do: <>20 rows, with 4 in a block, need</>, math: r`\frac{20}{4} = 5 \text{ blocks}` },
                { do: <>One of them is the bucket itself, and the other 4 are overflow. That happens in both buckets.</>, math: r`2 \cdot 4 = 8` },
              ],
              so: <>8 overflow blocks</>,
            },
            {
              title: <>The search for 205</>,
              steps: [
                { do: <>205 ends in 5. The key isn’t there, and you only know that once you’ve read the whole chain.</> },
              ],
              so: <>5 reads</>,
            },
            {
              title: <>With 11 buckets</>,
              steps: [
                { do: <>Divide the keys by 11, and write down the remainders.</>, math: r`5, 10, 4, 9, 3, 8, 2, 7, 1, 6, 0, \quad\text{then again } 5, 10, 4, \dots` },
                { do: <>Now all 11 buckets are used in turn. 40 rows in 11 buckets make 3 or 4 rows each, and that fits in one block.</> },
              ],
              so: <>1 read</>,
            },
          ]}
          answer={<>8 overflow blocks, 5 reads, and 1 with 11 buckets.</>}
          check={<><code>40 = 3 × 11 + 7</code>. So 7 buckets get 4 rows and 4 buckets get 3, and nobody gets 5.</>}
          trap={<>Concluding from an average load of 1 that nothing overflows. If the keys come in steps, take a number of buckets that shares no factor with the step. A prime number is a good choice.</>}
        />

        <Worked
          n={3}
          accent={SKY}
          verify="1500, 12, 36"
          title="The same search in two files"
          technique="turn rows into blocks first"
          given={<>60,000 rows, 20 to a block. How many reads does it take to find a row by its key: on average in a heap file (use half of the blocks), and at most in a file sorted by the key? And how many at
            most for a range in the sorted file whose rows stand in 25 neighbouring blocks, the last of which also holds the first row that&rsquo;s too large?</>}
          read={<>Three counts of blocks. The numbers of rows are only there to get the number of blocks.</>}
          plan={<>Find <code>b</code>, then half of it, then its logarithm.</>}
          parts={[
            {
              title: <>The heap file</>,
              steps: [
                { do: <>Find the number of blocks.</>, math: r`\frac{60\,000}{20} = 3000` },
                { do: <>On average you read half of them.</>, math: r`\frac{3000}{2} = 1500` },
              ],
              so: <>1,500 reads</>,
            },
            {
              title: <>The sorted file</>,
              steps: [
                { do: <>Binary search halves the number of blocks with every read. How often until one is left? Look for the power of 2 that covers 3,000.</>, math: r`2^{11} = 2048 < 3000 \le 4096 = 2^{12}` },
              ],
              so: <>12 reads at most</>,
            },
            {
              title: <>The range</>,
              steps: [
                { do: <>The 12 reads take you to the first of the 25 blocks. The other 24 stand right behind it.</>, math: r`12 + 24 = 36`, why: <>The last block also holds the first row that’s too large. So you see there that the range is over, and need no further read.</> },
              ],
              so: <>36 reads at most</>,
            },
          ]}
          answer={<>1,500, then 12, then 36.</>}
          check={<>Each read leaves at most half: 1500, 750, 375, 187, 93, 46, 23, 11, 5, 2, 1. That&rsquo;s 11 reads, and the 12th looks at the one block that&rsquo;s left.</>}
          trap={<>Using log₂ of 60,000, which gives 16.</>}
        />

        <Worked
          n={4}
          accent={SKY}
          verify="52400, 205000, 3000"
          title="Which file for this work?"
          technique="cost of one job, times how often it happens"
          given={<>Every hour there are 200 inserts of rows with new keys, 100 searches for a key that&rsquo;s there, and 2 scans. As a heap file or sorted by the key, the table has 1,000 blocks. As a hash file it
            has 1,250 buckets of one block and no overflow. How many reads and writes in an hour does each need: heap, sorted, hash? (Count <code>b/2</code> for an average search in the heap file, log₂ <code>b</code> rounded
            up for every search in the sorted one, and <code>b</code> for moving rows along.)</>}
          read={<>Three totals, each made of three parts.</>}
          plan={<>Take the costs from the table on this page. Changing a block counts as 2.</>}
          parts={[
            {
              title: <>The heap file</>,
              steps: [
                { do: <><strong>Inserts.</strong> A new row goes into the last block: read it, and write it back. That’s 2 for each insert.</> },
                { do: <><strong>Searches.</strong> Half of the 1,000 blocks on average.</> },
                { do: <><strong>Scans.</strong> All 1,000 blocks.</>, math: r`\begin{aligned}\text{inserts:}\quad 200 \cdot 2 &= 400\\ \text{searches:}\quad 100 \cdot 500 &= 50\,000\\ \text{scans:}\quad 2 \cdot 1000 &= 2000\end{aligned}` },
                { do: <>Add up.</>, math: r`400 + 50\,000 + 2000 = 52\,400` },
              ],
              so: <>52,400</>,
            },
            {
              title: <>The sorted file</>,
              steps: [
                { do: <>A search takes 10 reads, since <M>{r`2^{10} = 1024`}</M> covers the 1,000 blocks.</> },
                { do: <>An insert has to find its place (10), and then move the rows behind it along (1,000).</>, math: r`\begin{aligned}\text{inserts:}\quad 200 \cdot 1010 &= 202\,000\\ \text{searches:}\quad 100 \cdot 10 &= 1000\\ \text{scans:}\quad 2 \cdot 1000 &= 2000\end{aligned}` },
                { do: <>Add up.</>, math: r`202\,000 + 1000 + 2000 = 205\,000` },
              ],
              so: <>205,000</>,
            },
            {
              title: <>The hash file</>,
              steps: [
                { do: <>An insert reads one bucket and writes it back (2). A search reads one bucket (1). A scan reads all 1,250 buckets, even those that are nearly empty.</>, math: r`\begin{aligned}\text{inserts:}\quad 200 \cdot 2 &= 400\\ \text{searches:}\quad 100 \cdot 1 &= 100\\ \text{scans:}\quad 2 \cdot 1250 &= 2500\end{aligned}` },
                { do: <>Add up.</>, math: r`400 + 100 + 2500 = 3000` },
              ],
              so: <>3,000</>,
            },
          ]}
          answer={<>Heap 52,400, sorted 205,000, hash 3,000.</>}
          check={<>Take the inserts away and the sorted file needs only 3,000 too. So it isn&rsquo;t a bad file. It&rsquo;s the wrong file for a table that keeps growing.</>}
          trap={<>Choosing by the most frequent job. The inserts are the most frequent, and the heap file is great at them. It loses on the searches.</>}
        />

        <Proof title="how large should the overflow area get?" color={SKY}>
          <p>
            A sorted file has <code>b</code> blocks with <code>r</code> rows each. New rows go to an unsorted overflow area. When that has grown to <code>x</code> blocks, both parts are read, merged and written
            as one sorted file. A small <code>x</code> means merging all the time. A large <code>x</code> means that every search has a long pile to read. What&rsquo;s best?
          </p>
          <p>
            <strong>Merging.</strong> It costs <code>b + x</code> reads and as many writes, and it happens once in <code>x · r</code> inserts. So each insert carries a share of{" "}
            <code>2(b + x)/(x · r)</code>. That&rsquo;s <code>2b/(x · r)</code> plus <code>2/r</code>, and the second part doesn&rsquo;t depend on <code>x</code>.
          </p>
          <p>
            <strong>Searching.</strong> The overflow area is somewhere between empty and <code>x</code> blocks long, so <code>x/2</code> on average. Say each search reads all of it, and there are{" "}
            <code>s</code> searches for each insert. That&rsquo;s <code>s · x/2</code> more.
          </p>
          <p>
            So we want <code>P + Q</code> as small as possible, with <code>P = 2b/(x · r)</code> and <code>Q = s · x/2</code>. Their product is <code>s · b/r</code>, whatever <code>x</code> is. And since{" "}
            <code>(P + Q)² = (P − Q)² + 4PQ</code> with a fixed last term, the sum is smallest when <code>P = Q</code>. Solve that for <code>x</code>: <code>x² = 4b/(r · s)</code>, so{" "}
            <strong><code>x = 2 √(b/(r · s))</code></strong>.
          </p>
          <p>
            For our 2,500 blocks with 4 rows each, and one search for each insert, that&rsquo;s <code>2 √625 = 50</code> blocks, only 2% of the file. Then <code>P</code> and <code>Q</code> are 25 each, so about 50
            blocks for each insert, where moving rows along costs about 2,500. (We&rsquo;ve treated <code>b</code> as fixed. That&rsquo;s fair, because <code>x</code> comes out so small.)
          </p>
        </Proof>

        <h2>What the third band is testing</h2>
        <p>Comparing before calculating. What differs between two plans, and by how much for each job? Often one difference decides, and the totals never have to be worked out.</p>
        <Practice accent={SKY} problems={FILE_PROBLEMS} />

        <PrevNext
          prev={{ href: "/learn/databases/splitting-tables", label: "Splitting tables safely" }}
          next={{ href: "/learn/databases/indexes", label: "Indexes" }}
        />
        <p style={{ fontSize: 14.5, color: "var(--muted)" }}>
          Where this leads: training a model on data that doesn&rsquo;t fit in memory follows the same rule. You read rows in batches that stand together, because fetching them one by one would take most of the
          time. See <Link href="/learn/linear-regression/batch-vs-sgd" style={link}>batches in gradient descent</Link>.
        </p>
      </div>
    </article>
  );
}

const codeFiles = `PER_BLOCK = 4
BUCKETS = 3000

# well mixed keys without repeats. The last 500 are not stored.
numbers = [pow(i, 5, 1_000_003) for i in range(1, 10_501)]
keys = numbers[:10_000]
missing = numbers[10_000:]

def into_blocks(rows):
    blocks = []
    for start in range(0, len(rows), PER_BLOCK):
        blocks.append(rows[start:start + PER_BLOCK])
    return blocks

heap_file = into_blocks(keys)
sorted_file = into_blocks(sorted(keys))
buckets = [[] for b in range(BUCKETS)]
for key in keys:
    buckets[key % BUCKETS].append(key)

def read_from_the_front(blocks, key):
    reads = 0
    for block in blocks:
        reads = reads + 1
        if key in block:
            break
    return max(reads, 1)                      # even an empty bucket takes a look

def search_heap(key):
    return read_from_the_front(heap_file, key)

def search_sorted(key):
    "look at the middle block, and go on in the half where the key must be"
    low = 0
    high = len(sorted_file) - 1
    reads = 0
    while low <= high:
        middle = (low + high) // 2
        block = sorted_file[middle]
        reads = reads + 1
        if key < block[0]:
            high = middle - 1
        elif key > block[-1]:
            low = middle + 1
        else:
            break                             # it's in this block, or nowhere
    return reads

def search_hash(key):
    return read_from_the_front(into_blocks(buckets[key % BUCKETS]), key)

for search in [search_heap, search_sorted, search_hash]:
    found = [search(key) for key in keys[::4]]        # every fourth key, to save time
    not_found = [search(key) for key in missing]
    print(search.__name__)
    average = round(sum(found) / len(found), 1)
    print("   a key that's there:", average, "reads on average, at worst", max(found))
    average = round(sum(not_found) / len(not_found), 1)
    print("   a key that isn't:  ", average, "reads on average")`;

const outFiles = `search_heap
   a key that's there: 1250.5 reads on average, at worst 2500
   a key that isn't:   2500.0 reads on average
search_sorted
   a key that's there: 10.4 reads on average, at worst 12
   a key that isn't:   10.6 reads on average
search_hash
   a key that's there: 1.1 reads on average, at worst 3
   a key that isn't:   1.3 reads on average`;
