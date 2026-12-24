import Link from "next/link";
import { M, MathBlock } from "@/components/Math";
import { LessonHeader, Callout, Proof, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { PredictPrompt } from "@/components/PredictPrompt";
import { Worked } from "@/components/Worked";
import { Practice } from "@/components/Practice";
import { TreeDraw } from "@/components/drawings";
import { BinningLab } from "@/components/labs/BinningLab";
import { PYTHON_SETUP } from "@/lib/runtimeSetup";
import { REDUCTION_PROBLEMS } from "@/content/databases/reduction";

export const metadata = {
  title: "Discretising, sampling and compressing — Manifold",
  description:
    "Fewer values, fewer rows, fewer bits: three ways to make a table smaller, and what each one costs. Bins of equal width and equal depth, smoothing, entropy splits, four kinds of samples, run-length, dictionary and Huffman codes. A lab, four worked examples and a graded problem set.",
};

const SKY = "var(--c-metrics)";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const r = String.raw;

// 24 rows in 6 groups of 4, and which of them each kind of sample takes. Eight or six out of 24.
const PLANS: [string, string, number[]][] = [
  ["simple random", "any 6 of the 24", [1, 4, 6, 13, 14, 21]],
  ["systematic", "every 4th, from a random start", [2, 6, 10, 14, 18, 22]],
  ["stratified", "one from each group", [3, 4, 9, 14, 16, 21]],
  ["cluster", "two whole groups", [4, 5, 6, 7, 16, 17, 18, 19]],
];
function SampleFig() {
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: "14px 26px", margin: "1.1rem 0 1.3rem" }}>
      {PLANS.map(([name, how, on]) => (
        <figure key={name} style={{ margin: 0, flex: "0 0 150px" }}>
          <svg viewBox="0 0 150 82" role="img" aria-label={`24 rows in 6 groups of 4. ${name}: ${how}`} style={{ display: "block", width: 150, height: 82 }}>
            {Array.from({ length: 6 }, (_, g) => <rect key={g} x={3 + (g % 3) * 49} y={3 + Math.floor(g / 3) * 40} width={45} height={36} rx={7} fill="none" stroke="var(--border-strong)" strokeWidth={1.2} />)}
            {Array.from({ length: 24 }, (_, i) => { const g = Math.floor(i / 4), j = i % 4, hit = on.includes(i); return <circle key={i} cx={3 + (g % 3) * 49 + 13 + (j % 2) * 19} cy={3 + Math.floor(g / 3) * 40 + 10 + Math.floor(j / 2) * 16} r={hit ? 6 : 3.6} fill={hit ? "var(--mark-neural)" : "var(--border-strong)"} />; })}
          </svg>
          <figcaption style={{ fontSize: 13.5, lineHeight: 1.4, marginTop: 5, color: "var(--muted)" }}><b style={{ color: "var(--ink)" }}>{name}</b><br />{how}</figcaption>
        </figure>
      ))}
    </div>
  );
}

const CodeTree = () => (
  <div style={{ margin: "1rem 0 1.2rem" }}>
    <TreeDraw t="40(16(C7,9(A4,B5)),24(D10,E14))" label="the Huffman tree for five letters: C, D and E have two steps, A and B three" tone={(v) => (/[A-E]/.test(v) ? "on" : undefined)} accent={SKY} gap={42} />
  </div>
);

export default function ReductionPage() {
  return (
    <article>
      <LessonHeader
        chips={["Databases", "Core idea"]}
        title={<>Discretising, sampling and compressing</>}
        intro={<>Ten million bike trips, and a laptop with little room. You can keep fewer different values, fewer rows, or fewer bits. Each of the three throws something away, or only seems to.</>}
      />

      <div className="lesson">
        <p>For each way of making a table smaller, ask two questions. How much smaller does it get? And could you get the old table back?</p>

        <h2>Fewer values: put them into bins</h2>
        <p>
          <strong>Discretising</strong> a column means cutting its range into a few <strong>bins</strong>, and keeping only the bin of each value. Age 37 becomes &ldquo;30 to 39&rdquo;. There are two simple ways to choose
          the cuts for <M>k</M> bins:
        </p>
        <ul>
          <li><strong>Equal width.</strong> Every bin is <M>{r`(\max - \min)/k`}</M> wide. You only need the two ends. (On this page, a value exactly on an edge belongs to the bin above it. Books differ, so look what a question says.)</li>
          <li><strong>Equal depth</strong>, also called equal frequency. Sort the rows, and put the same number into each bin.</li>
        </ul>

        <PredictPrompt
          accent={SKY}
          prompt={<>Twelve values: 3, 5, 6, 8, 9, 11, 12, 14, 17, 20, 23 and 60. You make 3 bins of equal width. How many rows land in the first one?</>}
          options={["4", "6 or 7", "10", "12"]}
          nudge="Locked in. It's the first thing you see in the lab."
        />

        <LabFrame
          accent={SKY}
          tryThis={<>Count the rows in each bin, then switch to equal depth. Add more bins, up to 6. Which way leaves bins empty? Which one puts 60 into the same bin as 17? And which one has the smaller error?</>}
          insight={<>The 60 makes the bins 19 wide, and ten of the twelve rows fall into the first. Equal depth fills all bins alike, but the last one has to stretch from 17 to 60, and its mean describes nobody in it. So the error is larger there.
            Equal width wastes bins, equal depth stretches them.</>}
        >
          <BinningLab />
        </LabFrame>

        <h3>Smoothing: use the bin to calm the values down</h3>
        <p>Bins can also remove noise. Every value is replaced by something that the whole bin agrees on:</p>
        <ul>
          <li>the <strong>mean</strong> of the bin, or its <strong>median</strong>, which an outlier can&rsquo;t move,</li>
          <li>or the nearer of its two <strong>boundaries</strong>, the smallest and the largest value in the bin.</li>
        </ul>

        <h3>Cuts that know what you&rsquo;re after</h3>
        <p>
          Neither way looks at the label. If you want to predict who buys, cut the ages where buyers and others separate best. How mixed a group is, <strong>entropy</strong> measures in bits. With a share <M>p</M> of buyers:
        </p>
        <MathBlock>{r`H(p) = -p\log_2 p - (1 - p)\log_2(1 - p).`}</MathBlock>
        <p>
          It&rsquo;s 0 for a pure group and 1 for half and half. Some values in between: <M>{r`H(\tfrac14) = 0.811`}</M>, <M>{r`H(\tfrac13) = 0.918`}</M>, and <M>{r`H(1 - p) = H(p)`}</M>. For a cut, take the entropy of both sides, each
          weighted by its share of the rows. The best cut is the one with the smallest result. It always lies between two neighbours with different labels, so you only have to try those. If you want more bins, cut the
          pieces again. That&rsquo;s exactly how a <Link href="/learn/decision-trees/what-makes-a-good-split" style={link}>decision tree</Link> starts.
        </p>

        <h2>Fewer rows: draw a sample</h2>
        <SampleFig />
        <ul>
          <li><strong>Simple random:</strong> every choice of rows is equally likely. You can draw without replacement, or put each row back, so that it may come again.</li>
          <li><strong>Systematic:</strong> a random start, then a fixed step. It&rsquo;s easy. But if the list repeats itself in the same rhythm, such as days of the week, you always meet the same day.</li>
          <li><strong>Stratified:</strong> split the rows into groups (<em>strata</em>), and draw some from <strong>every</strong> group. No group can be missed. Usually each gives the same share, so a group with 30% of the rows gives 30% of
            the sample.</li>
          <li><strong>Cluster:</strong> pick a few groups at random and take <strong>all</strong> of their rows. That saves travel, or blocks read from a disk.</li>
        </ul>
        <p>
          Stratified and cluster samples sound alike and want the opposite. Strata should differ from each other and be alike inside. A cluster should be a small copy of everything, because the others are never seen.
        </p>
        <p>
          If a small group gets more than its share, for instance so that there are enough pilots to say anything about pilots, then correct for it. Each sampled person stands for (size of the group) / (number drawn from it) people. That&rsquo;s their weight in every mean.
        </p>

        <h2>Fewer bits: write the same thing shorter</h2>
        <p>
          A code is <strong>lossless</strong> if you can get everything back exactly, and <strong>lossy</strong> if you can&rsquo;t. Three lossless ones:
        </p>
        <ul>
          <li><strong>Run-length:</strong> store AAAAABB as &ldquo;5 A, 2 B&rdquo;. Great for sorted columns, where equal values stand together.</li>
          <li><strong>Dictionary:</strong> write each different value once into a list, and store only its number in the rows. For <M>d</M> different values, a number takes <M>{r`\log_2 d`}</M> bits, rounded up.</li>
          <li><strong>Huffman:</strong> give frequent values short code words, and rare ones long code words.</li>
        </ul>
        <p>For a Huffman code, treat every letter as a small tree with its count as the weight. Then repeat until one tree is left: <strong>merge the two lightest</strong>. Take A, B, C, D and E with the counts 4, 5, 7, 10 and 14:</p>
        <CodeTree />
        <p>
          4 and 5 make 9. Then 7 and 9 make 16, 10 and 14 make 24, and at last 16 and 24 make 40. Now go down from the root, and write 0 for left and 1 for right: C is 00, A is 010, B is 011, D is 10 and E is 11. All
          letters are leaves, so <strong>no code word is the beginning of another</strong>. That&rsquo;s why you can write them one after the other, without gaps.
        </p>
        <p>
          The number of bits is (count times length) for each letter, added up. There&rsquo;s a shorter way: <strong>add up the weights of all merged nodes</strong>, <M>{r`9 + 16 + 24 + 40 = 89`}</M>. Each node puts one more bit on everything below
          it. If two weights are equal, you may choose either. The tree may look different, but the total stays the same.
        </p>
        <p>
          How short can it get? The average length is never below the <strong>entropy</strong> <M>{r`\sum p\log_2 \tfrac1p`}</M> of the shares, for no code of this kind. Huffman always comes within 1 bit of it, and hits it
          exactly if all shares are <M>{r`\tfrac12, \tfrac14, \tfrac18`}</M> and so on.
        </p>
        <p>
          <strong>Lossy</strong> ways go much further, by dropping what you&rsquo;ll hardly miss. Rounding is the simplest. Photos and sound drop detail that eyes and ears don&rsquo;t notice. And with many related columns, you can keep a few{" "}
          <Link href="/learn/pca/why-reduce" style={link}>principal components</Link> in place of all of them, the way you kept{" "}
          <Link href="/learn/math-foundations/svd" style={link}>the first layers of a matrix</Link>.
        </p>

        <Callout color={SKY} title="Fewer rows or fewer columns?">
          <p style={{ marginBottom: 0 }}>
            Sampling keeps every column and drops rows. Components keep every row and drop columns. Bins keep both, and drop detail inside a column. Codes drop nothing. If a question asks which kind of reduction this is, look at
            what has become fewer.
          </p>
        </Callout>

        <CodeBlock setup={PYTHON_SETUP} fromScratch={codeReduce} />
        <CodeOutput>{outReduce}</CodeOutput>
        <p>
          The same column, sorted and unsorted. A run takes 13 bits here, 3 for the value and 10 for its length. Huffman and the dictionary don&rsquo;t care about the order. For run-length code, it&rsquo;s everything.
        </p>

        <h2>Four worked examples</h2>

        <Worked
          n={1}
          accent={SKY}
          verify="5, 3, 1, 4, 9, 20"
          title="The same nine values, twice"
          technique="equal width looks at the ends, equal depth counts"
          given={<>Put 2, 4, 6, 7, 8, 12, 13, 15 and 32 into 3 bins. How many rows does each bin of equal width hold? And what are the means of the 3 bins of equal depth?</>}
          read={<>Three counts, then three means.</>}
          plan={<>For the width, take the two ends. For the depth, count off the sorted values in threes.</>}
          steps={[
            { math: r`\frac{32 - 2}3 = 10, \qquad \text{edges } 2,\ 12,\ 22,\ 32`, why: <>Start at the smallest value, not at 0.</> },
            { math: r`2, 4, 6, 7, 8 \;\mid\; 12, 13, 15 \;\mid\; 32`, why: <>12 stands on an edge, so it goes into the upper bin. The last edge, 32, belongs to the last bin.</> },
            { math: r`2, 4, 6 \;\mid\; 7, 8, 12 \;\mid\; 13, 15, 32`, why: <>Nine rows, three each.</> },
            { math: r`\tfrac{12}3 = 4, \qquad \tfrac{27}3 = 9, \qquad \tfrac{60}3 = 20`, why: <>The last mean, 20, isn&rsquo;t near any of its three values.</> },
          ]}
          answer={<>5, 3 and 1 rows. The means are 4, 9 and 20.</>}
          check={<>The counts add up to 9. And the means have the average 11, which is the mean of all nine: <M>{r`99/9`}</M>.</>}
          trap={<>Making the bins 32/3 wide. The range is what counts, and that&rsquo;s 30.</>}
        />

        <Worked
          n={2}
          accent={SKY}
          verify="0.406, 0.549"
          title="Where to cut the age"
          technique="weighted entropy, only where the label changes"
          given={<>Eight customers, sorted by age: 21, 24, 28, 31, 40, 45, 52, 60. Did they buy? No, no, yes, no, yes, yes, yes, yes. Find the best single cut. What&rsquo;s its weighted entropy, and how much does it save? (<M>{r`H(\tfrac14) = 0.811`}</M>,{" "}
            <M>{r`H(\tfrac16) = 0.650`}</M>, <M>{r`H(\tfrac38) = 0.954`}</M>, <M>{r`H(\tfrac13) = 0.918`}</M>, <M>{r`H(\tfrac15) = 0.722`}</M>.)</>}
          read={<>Three places are worth trying: between 24 and 28, between 28 and 31, and between 31 and 40.</>}
          plan={<>For each, take both sides, their entropy, and their share of the eight rows.</>}
          steps={[
            { math: r`\text{after } 24:\quad \tfrac28 \cdot 0 + \tfrac68 \cdot 0.650 = 0.488`, why: <>Two times no on the left. On the right, one no in six.</> },
            { math: r`\text{after } 28:\quad \tfrac38 \cdot 0.918 + \tfrac58 \cdot 0.722 = 0.796`, why: <>This cut puts a yes among the no&rsquo;s, and leaves a no among the yes&rsquo;s.</> },
            { math: r`\text{after } 31:\quad \tfrac48 \cdot 0.811 + \tfrac48 \cdot 0 = 0.406`, why: <>One yes in four on the left, and only yes on the right.</> },
            { math: r`0.9544 - 0.4056 = 0.5488`, why: <>Before the cut there are 3 no in 8. The difference is called the <em>information gain</em>. (One digit more, so that the rounding is right.)</> },
          ]}
          answer={<>Cut between 31 and 40, usually halfway, at 35.5. The weighted entropy is 0.406, and it saves 0.549 bits.</>}
          check={<>A cut inside the run of yes, say after 45, only moves pure rows to the mixed side. That can&rsquo;t help.</>}
          trap={<>Adding the two entropies without their weights. A tiny pure group would then look as good as a large one.</>}
        />

        <Worked
          n={3}
          accent={SKY}
          verify="30, 20, 10, 70, 75"
          title="A fair sample of three courses"
          technique="the same share from each group, or weights"
          given={<>A school has 300 students of biology, 200 of history and 100 of music. You draw a stratified sample of 60, with the same share from each. How many from each course? The sampled students spend 60, 75 and 90 minutes on homework on average. What&rsquo;s your
            estimate for the whole school? And what would you get from 20 students of each course if you forgot the weights?</>}
          read={<>First sizes, then a mean of means.</>}
          plan={<>60 of 600 is one in ten. For the mean, each course counts by its size in the school.</>}
          steps={[
            { math: r`300 \cdot \tfrac1{10} = 30, \qquad 200 \cdot \tfrac1{10} = 20, \qquad 100 \cdot \tfrac1{10} = 10`, why: <>The same share everywhere.</> },
            { math: r`\tfrac{300}{600} \cdot 60 + \tfrac{200}{600} \cdot 75 + \tfrac{100}{600} \cdot 90 = 30 + 25 + 15 = 70`, why: <>With equal shares, that&rsquo;s the same as the plain mean of all 60 students.</> },
            { math: r`\frac{60 + 75 + 90}3 = 75`, why: <>With 20 from each course, the plain mean treats music as if it were as large as biology.</> },
          ]}
          answer={<>30, 20 and 10. The estimate is 70 minutes, and without weights it would be 75.</>}
          check={<>Biology has the most students and the shortest time, so the right answer has to lie below the middle of the three.</>}
          trap={<>Believing that 20 from each was the mistake. It&rsquo;s a good plan if you want to compare the courses. You only have to weight them when you put them together: 15, 10 and 5 school students for each one you asked.</>}
        />

        <Worked
          n={4}
          accent={SKY}
          verify="98, 150, 1.96"
          title="A Huffman code from counts"
          technique="merge the two lightest, add up the merged weights"
          given={<>In a column of 50 rows, five colours appear 3, 5, 6, 12 and 24 times. How many bits does the Huffman code take? How many with a code of fixed length? And how many bits does a row take on average with Huffman?</>}
          read={<>Only the totals are wanted, so you don&rsquo;t need to write down a single code word.</>}
          plan={<>Keep the weights in order, merge, and collect the sums.</>}
          steps={[
            { math: r`3 + 5 = 8 \qquad\rightarrow\qquad 6, 8, 12, 24`, why: <>Put the new weight back into the list, in its place.</> },
            { math: r`6 + 8 = 14 \qquad\rightarrow\qquad 12, 14, 24`, why: <>The two lightest are now a letter and a merged tree. That&rsquo;s fine.</> },
            { math: r`12 + 14 = 26 \qquad\rightarrow\qquad 24, 26`, why: <>24 is heavier than both, so it waits.</> },
            { math: r`24 + 26 = 50, \qquad 8 + 14 + 26 + 50 = 98`, why: <>Every merged node counts once.</> },
          ]}
          answer={<>98 bits, against 150 with 3 bits for each row. That&rsquo;s 1.96 bits for a row.</>}
          check={<>By depths: 24 has 1 bit, 12 has 2, 6 has 3, and 3 and 5 have 4. <M>{r`24 + 24 + 18 + 12 + 20 = 98`}</M>.</>}
          trap={<>Merging from left to right, or always merging the newest tree with the next letter. It works here, but with 10, 10, 10, 10 the best tree joins two pairs, and gives 80 bits instead of 90.</>}
        />

        <Proof title="why nothing beats the Huffman code" color={SKY}>
          <p>We look for the tree with the smallest total of (count times depth), with the letters at its leaves.</p>
          <p>
            <strong>Step 1: the two rarest letters can be siblings at the bottom.</strong> In a best tree, every inner node has two children. Otherwise you could cut that node out, and everything below it would get shorter. So on
            the deepest level there are two siblings. Swap them with the two rarest letters, <M>x</M> and <M>y</M>. A rare letter moves down by some steps, and a letter that&rsquo;s at least as frequent moves up by the same number of steps. So the total
            doesn&rsquo;t grow, and the tree is still a best one.
          </p>
          <p>
            <strong>Step 2: glue them together.</strong> Replace the two siblings by one leaf <M>z</M> with the weight <M>{r`x + y`}</M>. The total falls by exactly <M>{r`x + y`}</M>, because both lose one step. That amount is the same for
            every tree in which <M>x</M> and <M>y</M> are siblings. So the large tree is best exactly when the small one, for the list with <M>z</M> in place of <M>x</M> and <M>y</M>, is best.
          </p>
          <p>
            <strong>Step 3: repeat.</strong> The new list has one letter less. By the same argument, its two lightest can be siblings, and so on, until two are left, and for two letters there&rsquo;s only one tree. These are
            precisely Huffman&rsquo;s merges. And each merge adds its weight <M>{r`x + y`}</M> to the total, which is why the merged weights add up to the number of bits.
          </p>
        </Proof>

        <h2>What the third band is testing</h2>
        <p>Asking what can vary. Which counts fix the shape of a tree, how many separators are there, which samples are possible at all? Once you&rsquo;ve listed that, there&rsquo;s little left to calculate.</p>
        <Practice accent={SKY} problems={REDUCTION_PROBLEMS} />

        <PrevNext
          prev={{ href: "/learn/databases/types-and-scaling", label: "Data types and normalising values" }}
          next={{ href: "/learn/databases/warehouse-schemas", label: "Warehouse schemas and measures" }}
        />
        <p style={{ fontSize: 14.5, color: "var(--muted)" }}>
          Where this leads: stratified samples come back whenever you <Link href="/learn/model-selection/train-validation-test" style={link}>split data for training and testing</Link> with a rare class. Entropy is the measure behind{" "}
          <Link href="/learn/decision-trees/impurity-measures" style={link}>splits in trees</Link>. And bins with too little care are a way to{" "}
          <Link href="/learn/data-workflow/preprocessing-is-modelling" style={link}>leak information</Link>.
        </p>
      </div>
    </article>
  );
}

const codeReduce = `import heapq
from collections import Counter
from math import ceil, log2

def huffman_bits(counts):
    heap, total = sorted(counts), 0
    while len(heap) > 1:                              # merge the two lightest
        both = heapq.heappop(heap) + heapq.heappop(heap)
        total += both
        heapq.heappush(heap, both)
    return total

def runs(column):
    return 1 + sum(a != b for a, b in zip(column, column[1:]))

def report(name, column):
    n, counts = len(column), Counter(column)
    code = ceil(log2(len(counts)))
    print(f"{name:9} runs {runs(column):4}   run-length {runs(column) * (code + 10):6} bits"
          f"   dictionary {n * code:5}   Huffman {huffman_bits(counts.values()):5}")

shares = {"walk": 520, "bike": 250, "bus": 130, "car": 80, "boat": 20}
column = sorted(way for way, k in shares.items() for _ in range(k))
mixed = [column[(i * 387) % 1000] for i in range(1000)]       # the same rows in another order

report("sorted", column)
report("unsorted", mixed)

entropy = sum(k / 1000 * log2(1000 / k) for k in shares.values())
print(f"entropy {entropy:.3f} bits for a row, Huffman {huffman_bits(shares.values()) / 1000:.3f}, fixed length 3")`;

const outReduce = `sorted    runs    5   run-length     65 bits   dictionary  3000   Huffman  1810
unsorted  runs  867   run-length  11271 bits   dictionary  3000   Huffman  1810
entropy 1.778 bits for a row, Huffman 1.810, fixed length 3`;
