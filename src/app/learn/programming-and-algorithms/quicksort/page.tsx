import Link from "next/link";
import { M, MathBlock } from "@/components/Math";
import { LessonHeader, Callout, Proof, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { PredictPrompt } from "@/components/PredictPrompt";
import { Snippet } from "@/components/Snippet";
import { Quiz } from "@/components/Quiz";
import { Worked } from "@/components/Worked";
import { Practice } from "@/components/Practice";
import { CellRow } from "@/components/drawings";
import { PartitionLab } from "@/components/labs/PartitionLab";
import { PYTHON_SETUP } from "@/lib/runtimeSetup";
import { QUICK_PROBLEMS } from "@/content/algorithms/quicksort";

export const metadata = {
  title: "Quicksort — Manifold",
  description:
    "One pass puts the pivot where it belongs for good, and the rest takes care of itself. Partitioning on paper, why a sorted list can be the worst input, the average count, and finding one item without sorting. With a lab, four worked examples and fourteen problems.",
};

const IRIS = "var(--c-code)";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const cell: React.CSSProperties = { textAlign: "left", padding: "9px 18px 9px 0", verticalAlign: "top", lineHeight: 1.6 };
const r = String.raw;

export default function QuicksortPage() {
  return (
    <article>
      <LessonHeader
        chips={["Searching and sorting", "Core idea"]}
        title={<>Quicksort</>}
        intro={<>A teacher points at one pupil: everyone shorter, stand to the left, everyone taller, to the right. That pupil is now in exactly the right place in the
          line. Do the same on each side until everyone is.</>}
      />

      <div className="lesson">
        <h2>One pass finishes one item</h2>
        <p>
          The chosen item is the <strong>pivot</strong>, and the pass is called a <strong>partition</strong>. On this page the pivot is the last item, unless we say
          otherwise. Walk through the others with two markers. <code>j</code> looks at each item in turn. <code>i</code> is the edge of the small part: everything
          before it is smaller than the pivot.
        </p>
        <Snippet>{`def partition(v, lo, hi):
    pivot, i = v[hi], lo
    for j in range(lo, hi):
        if v[j] < pivot:
            v[i], v[j] = v[j], v[i]    # a small one joins the small part
            i += 1
    v[i], v[hi] = v[hi], v[i]          # the pivot goes to the edge
    return i`}</Snippet>
        <p>
          Then sort what&rsquo;s left of the pivot, and what&rsquo;s right of it. There&rsquo;s nothing to join afterwards. Merge sort splits blindly and works on the
          way back. Quicksort does its work <em>before</em> it splits.
        </p>

        <PredictPrompt
          accent={IRIS}
          prompt={<>The list is already sorted, and the pivot is the last item. Is that good or bad news for quicksort?</>}
          options={["The best it can get", "About average", "The worst it can get"]}
          nudge="Locked in. Choose “sorted” in the lab and look at the tree of pivots."
        />

        <LabFrame
          accent={IRIS}
          tryThis={<>Step to the end of the pass and check both sides of the pivot. Then choose &ldquo;sorted&rdquo; with each pivot rule and compare the trees.</>}
          insight={<>After one pass only the pivot is sure to be home. On the sorted list with the last item as pivot, nobody goes to the right, so each pass finishes
            one item and splits nothing: 8 levels and 28 comparisons, the most possible. With the middle item the same list takes 13, the fewest. But the middle isn&rsquo;t
            magic. On the shuffled list it does worse than the last item.</>}
        >
          <PartitionLab accent={IRIS} />
        </LabFrame>

        <p>
          On paper, keep one rule in mind: <strong>each small item changes places with the first big one</strong>. The small ones end up in front in their old order.
          The big ones get shuffled around.
        </p>

        <h2>Everything depends on the split</h2>
        <p>A pass over <M>n</M> items costs <M>{r`n - 1`}</M> comparisons, one for everyone except the pivot. What happens next depends on where the pivot lands.</p>
        <ul>
          <li><strong>In the middle every time:</strong> two halves, <M>{r`T(n) = 2T(n/2) + n`}</M>, so <M>{r`\Theta(n\log n)`}</M>.</li>
          <li><strong>At an end every time:</strong> only one item leaves per pass, so the passes cost{" "}
            <M>{r`(n-1) + (n-2) + \cdots + 1 = n(n-1)/2`}</M> comparisons. A sorted list does this.
            So do a reversed one and a list of equal items.</li>
          <li><strong>Always lopsided, say a tenth and nine tenths:</strong> still <M>{r`\Theta(n\log n)`}</M>. No level costs more than <M>n</M>, and even the long
            side shrinks by a fixed fraction, so there are only about <M>{r`\log_{10/9} n`}</M> levels.</li>
        </ul>
        <p>
          In a random order the pivot is equally likely to land in any of the <M>n</M> places, and landing in place <M>i</M> leaves parts of <M>i</M> and{" "}
          <M>{r`n - 1 - i`}</M>. The average count <M>{r`A(n)`}</M> is the pass plus the average over those places. In the second line, every size has turned up twice, once on each side:
        </p>
        <MathBlock>{r`\begin{aligned} A(n) &= (n - 1) + \frac 1n\sum_{i=0}^{n-1}\bigl(A(i) + A(n-1-i)\bigr) \\ &= (n - 1) + \frac 2n\sum_{i=0}^{n-1} A(i) \end{aligned}`}</MathBlock>
        <p>
          For large <M>n</M> this grows like <M>{r`1.39\, n\log_2 n`}</M>, only 39% above the ideal. (Short lists stay well below that figure. The exact formula is in
          the proof further down.)
        </p>
        <p>
          So choose the pivot <strong>at random</strong>, or shuffle first. Then no list of different items is bad. There&rsquo;s only bad luck, and it&rsquo;s very
          rare. Equal items are another matter: they always go to the same side here, whoever the pivot is.
        </p>
        <CodeBlock setup={PYTHON_SETUP} fromScratch={codeQuick} />
        <CodeOutput>{outQuick}</CodeOutput>

        <h2>Which item was the pivot?</h2>
        <p>
          Given a list after one pass, you can tell who might have been the pivot: an item that&rsquo;s <strong>bigger than everything to its left and smaller than
          everything to its right</strong>. Being in the right place isn&rsquo;t enough. Go left to right and remember the largest so far, then right to left and
          remember the smallest so far.
        </p>

        <h2>Finding one item without sorting</h2>
        <p>
          You want the third smallest of a million numbers. Partition once. If the pivot landed in the third place, that&rsquo;s your answer. If not, you know which side the
          answer is on, and <strong>you can throw the other side away</strong>. That&rsquo;s quickselect. With good splits it costs about{" "}
          <M>{r`n + n/2 + n/4 + \cdots < 2n`}</M>, and with random pivots it&rsquo;s linear on average. With bad ones it&rsquo;s <M>{r`n^2`}</M>, just like the sort.
        </p>

        <Callout color={IRIS} title="Not every partition is this partition">
          <p style={{ marginBottom: 0 }}>
            Another common version sends two markers in from both ends and swaps pairs that are on the wrong sides. It makes fewer swaps and copes well with equal items.
            In its original form it only splits the list and doesn&rsquo;t promise that the pivot is home. The two leave different lists after one pass, so before you
            trace, check three things: which item is the pivot, which version it is, and where equal items go.
          </p>
        </Callout>

        <h2>Five sorts, side by side</h2>
        <p>For lists of different items, with bubble left out, because insertion makes the same swaps and never more comparisons:</p>
        <div style={{ overflowX: "auto", margin: "1.2rem 0" }}>
          <table style={{ borderCollapse: "collapse", fontSize: 14.5, minWidth: 600 }}>
            <thead>
              <tr style={{ borderBottom: "2px solid var(--border-strong)" }}>{["Sort", "Best", "Average", "Worst", "Extra memory", "Ties keep their order"].map((h) => <th key={h} style={cell}>{h}</th>)}</tr>
            </thead>
            <tbody>
              {SORTS.map(([name, best, avg, worst, memory, ties], i) => (
                <tr key={name} style={i < SORTS.length - 1 ? { borderBottom: "1px solid var(--border)" } : undefined}>
                  <td style={cell}>{name}</td>
                  {[best, avg, worst].map((x, j) => <td key={j} style={cell}><M>{x}</M></td>)}
                  <td style={cell}>{memory}</td><td style={cell}>{ties}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p>
          Quicksort sorts inside the list itself, so its only extra memory is the stack of waiting calls. Its depth usually grows like <M>{r`\log n`}</M>, but in the
          worst case it&rsquo;s <M>n</M>. Reach for it when memory is tight and an average is good enough. Reach for merge sort when you need a guarantee or a stable
          sort.
        </p>

        <h2>Four worked examples</h2>

        <Worked
          n={1}
          verify="2, 4, 1, 5, 8, 9, 7"
          title="One pass on paper"
          technique="each small item changes places with the first big one"
          given={<>Partition this list with the last item as the pivot. What does it look like afterwards? <div style={{ margin: "10px 0" }}><CellRow cells={wPass.split(" ")} label="The list 7 2 9 4 8 1 5" /></div></>}
          read={<>One pass, not a full sort. The pivot is 5.</>}
          plan={<>Go left to right looking only for items smaller than 5. Each one changes places with the first item that isn&rsquo;t. Put the pivot in last.</>}
          steps={[
            { do: <>The pivot is the last number, 5. Go through the others from left to right. When you meet one smaller than 5, swap it with the first number that isn’t smaller.</> },
            { do: <>7 isn’t smaller. 2 is. The first one that isn’t smaller is the 7.</>, math: r`7\;2\;9\;4\;8\;1\;5 \;\to\; 2\;7\;9\;4\;8\;1\;5` },
            { do: <>9 isn’t smaller. 4 is. The first one that isn’t smaller is still the 7.</>, math: r`2\;7\;9\;4\;8\;1\;5 \;\to\; 2\;4\;9\;7\;8\;1\;5` },
            { do: <>8 isn’t smaller. 1 is. Now the 9 is the first one that isn’t smaller.</>, math: r`2\;4\;9\;7\;8\;1\;5 \;\to\; 2\;4\;1\;7\;8\;9\;5` },
            { do: <>At last, swap the pivot with the first one that isn’t smaller, the 7.</>, math: r`2\;4\;1\;7\;8\;9\;5 \;\to\; 2\;4\;1\;5\;8\;9\;7` },
          ]}
          answer={<>2 4 1 5 8 9 7.</>}
          check={<>Everything before the 5 is smaller and everything after is bigger. Three items are smaller than 5, so it belongs in the fourth place, and it&rsquo;s
            there.</>}
          trap={<>Writing the big ones in their old order, 7 9 8. Each swap sends one of them to the back.</>}
        />

        <Worked
          n={2}
          verify="2"
          title="Who could have been the pivot?"
          technique="bigger than everything before it and smaller than everything after it"
          given={<>After one partition, with an unknown pivot, the list reads as below. How many of the nine items could have been the pivot?{" "}
            <div style={{ margin: "10px 0" }}><CellRow cells={wWho.split(" ")} label="The list 3 2 1 4 8 6 7 5 9" /></div></>}
          read={<>We don&rsquo;t know which item was chosen. We need every item that fits.</>}
          plan={<>The tempting route is to count the items that are in their sorted place. That&rsquo;s five of them: 2, 4, 6, 7 and 9. But the pivot also splits the
            others, so test both sides.</>}
          steps={[
            { do: <>After a partition, everything on the left of the pivot is smaller, and everything on the right is larger. So test every number for both.</>, math: r`\begin{array}{r|ccccccccc} \text{number} & 3 & 2 & 1 & 4 & 8 & 6 & 7 & 5 & 9 \\ \hline \text{all before it smaller?} & \text{yes} & \text{no} & \text{no} & \text{yes} & \text{yes} & \text{no} & \text{no} & \text{no} & \text{yes} \\ \text{all after it larger?} & \text{no} & \text{no} & \text{yes} & \text{yes} & \text{no} & \text{no} & \text{no} & \text{yes} & \text{yes} \end{array}` },
            { do: <>Only 4 and 9 have a yes in both rows.</> },
          ]}
          answer={<>2.</>}
          check={<>Look at the 6. It&rsquo;s in place six, where it belongs, but 8 stands to its left. If 6 had been the pivot, 8 would have gone to the right.</>}
          trap={<>Counting items in their sorted place. The pivot always is, but others can be there by luck.</>}
        />

        <Worked
          n={3}
          verify="3, 8"
          title="One item, without sorting"
          technique="after each split, keep only the side that holds the answer"
          given={<>What two numbers are printed? <Snippet>{w3}</Snippet></>}
          read={<>Quickselect with the last item as pivot. <code>looks</code> counts <code>len(v) - 1</code> for every pass.</>}
          plan={<>Follow only the calls that happen. Each time, note the pivot, how many are smaller, and what <code>k</code> becomes.</>}
          steps={[
            { do: <><code>kth(v, k)</code> looks for the <code>k</code>-th smallest number. The last one is the pivot, and all others are compared with it.</> },
            { do: <><strong>First call:</strong> the third smallest of 9 3 7 1 8 2 6. The pivot is 6, and there are 6 comparisons.</>, math: r`\text{smaller: } 3, 1, 2 \qquad \text{the rest: } 9, 7, 8`, why: <>Three are smaller, so the third smallest is among them. Go on with 3 1 2 and k = 3.</> },
            { do: <><strong>Second call:</strong> the third smallest of 3 1 2. The pivot is 2, and there are 2 comparisons.</>, math: r`\text{smaller: } 1 \qquad \text{the rest: } 3`, why: <>1 and the pivot 2 are the two smallest. So take the first of the rest: k = 3 − 2 = 1.</> },
            { do: <><strong>Third call:</strong> the smallest of the single number 3. No comparison is needed.</> },
            { do: <>Add the comparisons.</>, math: r`6 + 2 + 0 = 8` },
          ]}
          answer={<>3, after 8 comparisons.</>}
          check={<>In order the numbers are 1, 2, 3, 6, 7, 8, 9, and the third is 3.</>}
          trap={<>Leaving <code>k</code> alone when you go right. The ones you throw away are smaller, so they must come off the count.</>}
        />

        <Worked
          n={4}
          verify="8/3, 29/6"
          title="The average, exactly"
          technique="condition on where the pivot lands"
          given={<>Quicksort runs on a list in random order. How many comparisons does it make on average for 3 items? And for 4?</>}
          read={<>The average over all orders. So each place for the pivot is equally likely.</>}
          plan={<>Build up <M>{r`A(0), A(1), A(2), \ldots`}</M>. Each is the cost of the pass, plus the average of what the two parts cost.</>}
          parts={[
            {
              title: <>Three items</>,
              steps: [
                { do: <>Call the average for <M>{r`n`}</M> items <M>{r`A(n)`}</M>. With no item or one item there’s nothing to do, and two items take one comparison.</>, math: r`A(0) = 0, \qquad A(1) = 0, \qquad A(2) = 1` },
                { do: <>With three items, the first pass compares the other two with the pivot: 2 comparisons.</> },
                { do: <>The pivot is the smallest, the middle or the largest, each with chance <M>{r`\tfrac13`}</M>. What’s left are parts of the sizes 0 and 2, or 1 and 1, or 2 and 0.</>, math: r`\begin{aligned}\text{smallest:}\quad A(0) + A(2) &= 1\\ \text{middle:}\quad A(1) + A(1) &= 0\\ \text{largest:}\quad A(2) + A(0) &= 1\end{aligned}` },
                { do: <>Take the average of these three, and add the first pass.</>, math: r`A(3) = 2 + \frac{1 + 0 + 1}{3} = \frac83` },
              ],
              so: <><M>{r`\tfrac83 \approx 2.67`}</M></>,
            },
            {
              title: <>Four items</>,
              steps: [
                { do: <>The first pass takes 3 comparisons. The parts are now 0 and 3, 1 and 2, 2 and 1, or 3 and 0.</>, math: r`\begin{aligned}A(0) + A(3) &= \tfrac83\\ A(1) + A(2) &= 1\\ A(2) + A(1) &= 1\\ A(3) + A(0) &= \tfrac83\end{aligned}` },
                { do: <>Average the four, and add the first pass.</>, math: r`A(4) = 3 + \frac{\tfrac83 + 1 + 1 + \tfrac83}{4} = 3 + \frac{11}{6} = \frac{29}{6}` },
              ],
              so: <><M>{r`\tfrac{29}{6} \approx 4.83`}</M></>,
            },
          ]}
          answer={<><M>{r`8/3`}</M> and <M>{r`29/6`}</M>, about 2.67 and 4.83.</>}
          check={<>For 3 items: a third of the time the pivot is the middle value and 2 comparisons are enough. Otherwise it takes 3. So{" "}
            <M>{r`\tfrac13 \times 2 + \tfrac23 \times 3 = \tfrac83`}</M>.</>}
          trap={<>Assuming the pivot lands in the middle on average, and using that split. The average of the costs isn&rsquo;t the cost of the average split.</>}
        />

        <Proof title="where the average count comes from" color={IRIS}>
          <p>
            Number the items by size, 1 to <M>n</M>, and choose every pivot at random. Take two of them, <M>{r`i < j`}</M>. Are they ever compared? Items are only
            compared when one of them is the pivot, so watch the group <M>{r`i, i+1, \ldots, j`}</M>.
          </p>
          <p>
            As long as the pivots fall outside this group, the group stays together. Look at the first pivot that falls inside it. If it&rsquo;s <M>i</M> or{" "}
            <M>j</M>, the two are compared. If it&rsquo;s anything between them, they go to different sides and never meet. All <M>{r`j - i + 1`}</M> members are equally
            likely to be first, so
          </p>
          <MathBlock>{r`P(i \text{ and } j \text{ are compared}) = \frac{2}{j - i + 1}.`}</MathBlock>
          <p>
            Two items are compared at most once, because a pivot leaves the game after its pass. So the average count is the sum of these chances over all pairs. There are{" "}
            <M>{r`n - d`}</M> pairs that are <M>d</M> apart:
          </p>
          <MathBlock>{r`A(n) = \sum_{d=1}^{n-1} \frac{2(n-d)}{d+1} = 2(n+1)\left(1 + \tfrac12 + \cdots + \tfrac1n\right) - 4n.`}</MathBlock>
          <p>
            For <M>{r`n = 4`}</M>: <M>{r`10 \times \tfrac{25}{12} - 16 = \tfrac{29}6`}</M>, as in example 4. The bracket grows like <M>{r`\ln n`}</M>, so{" "}
            <M>{r`A(n)`}</M> grows like <M>{r`2n\ln n`}</M>. Since <M>{r`\ln n = \log_2 n \times \ln 2`}</M> and <M>{r`2\ln 2 \approx 1.39`}</M>, that&rsquo;s the
            1.39 above.
          </p>
        </Proof>

        <Quiz
          title="Checkpoint · searching and sorting"
          accent={IRIS}
          questions={[
            { q: <>You need to look up one name in an unsorted list of a million, once. What&rsquo;s cheapest?</>, options: ["sort it, then binary search", "just scan it", "binary search it as it is"], answer: 1, explain: <>A scan is at most a million looks. Sorting first costs about 20 million comparisons, and it only pays off after many searches. Binary search on an unsorted list gives wrong answers.</> },
            { q: <>A list of 10,000 is sorted except for three neighbours that changed places. Which finishes in the fewest comparisons?</>, options: ["insertion sort", "merge sort", "quicksort with the last item as pivot"], answer: 0, explain: <>Insertion sort needs about 10,000: one per item, plus a few for the strays. Merge sort still splits to the bottom, and quicksort with an end pivot is close to its worst case, about 50 million.</> },
            { q: <>You sort records by city. Within each city they must stay in the order they came in, and a slow day isn&rsquo;t acceptable. Which one?</>, options: ["selection sort", "quicksort with a random pivot", "merge sort"], answer: 2, explain: <>It&rsquo;s stable, and <M>{r`n\log n`}</M> even in the worst case. Quicksort can reorder ties, and so can selection sort, which is quadratic as well.</> },
          ]}
        />

        <h2>What the third band is testing</h2>
        <p>
          All four look like a long run of partitions. None needs one. Ask what two particular items do to each other, or what one level costs, or what the tree of pivots
          looks like, and the running disappears.
        </p>
        <Practice accent={IRIS} problems={QUICK_PROBLEMS} />

        <PrevNext
          prev={{ href: "/learn/programming-and-algorithms/merge-sort", label: "Merge sort" }}
          next={{ href: "/learn/programming-and-algorithms/graphs-and-paths", label: "Graphs and paths" }}
        />
        <p style={{ fontSize: 13.5, color: "var(--muted)" }}>
          Splitting at random is useful by itself. <Link href="/learn/random-forests/isolation-forests" style={link}>Isolation forests</Link> keep splitting data at
          random places, and an item that ends up alone after only a few splits is probably an outlier.
        </p>
      </div>
    </article>
  );
}

const nlogn = r`n\log n`, sq = r`n^2`;
const SORTS = [
  ["Insertion", "n", sq, sq, "none to speak of", "yes"],
  ["Selection", sq, sq, sq, "none to speak of", "no"],
  ["Merge", nlogn, nlogn, nlogn, "room for n items", "yes"],
  ["Quicksort", nlogn, nlogn, sq, "the waiting calls", "no"],
  ["Heapsort", nlogn, nlogn, nlogn, "none to speak of", "no"],
];

const wPass = `7 2 9 4 8 1 5`;
const wWho = `3 2 1 4 8 6 7 5 9`;

const w3 = `looks = 0

def kth(v, k):
    global looks
    p = v[-1]
    looks += len(v) - 1
    small = [x for x in v[:-1] if x < p]
    rest = [x for x in v[:-1] if x >= p]
    if k <= len(small):
        return kth(small, k)
    if k == len(small) + 1:
        return p
    return kth(rest, k - len(small) - 1)

print(kth([9, 3, 7, 1, 8, 2, 6], 3), looks)`;

const codeQuick = `def quicksort(v, lo, hi, pick, level=1):
    "sorts v[lo..hi] in place; returns comparisons made and levels used"
    if lo >= hi:
        return 0, level - 1 + (lo == hi)
    m = pick(lo, hi)
    v[m], v[hi] = v[hi], v[m]                  # park the pivot at the end
    i = lo
    for j in range(lo, hi):
        if v[j] < v[hi]:
            v[i], v[j] = v[j], v[i]
            i += 1
    v[i], v[hi] = v[hi], v[i]
    a, da = quicksort(v, lo, i - 1, pick, level + 1)
    b, db = quicksort(v, i + 1, hi, pick, level + 1)
    return hi - lo + a + b, max(da, db)

n = 100
lists = {
    "shuffled": [37 * i % 101 for i in range(1, n + 1)],
    "sorted": list(range(1, n + 1)),
    "all equal": [5] * n,
}
print(f"{'comparisons, levels':<22}{'last item':>12}{'middle item':>13}")
for name, v in lists.items():
    row = []
    for pick in (lambda lo, hi: hi, lambda lo, hi: (lo + hi) // 2):
        w = v[:]
        row.append("{}, {}".format(*quicksort(w, 0, n - 1, pick)))
        assert w == sorted(v)
    print(f"{name:<22}{row[0]:>12}{row[1]:>13}")

average = [0]
for size in range(1, n + 1):
    average.append(size - 1 + 2 * sum(average) / size)
print(f"\\naverage over all orders of {n}: {average[n]:.0f} comparisons")`;

const outQuick = `comparisons, levels      last item  middle item
shuffled                   547, 13      664, 15
sorted                   4950, 100       480, 7
all equal                4950, 100    4950, 100

average over all orders of 100: 648 comparisons`;
