import Link from "next/link";
import { M, MathBlock } from "@/components/Math";
import { LessonHeader, Callout, Proof, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { PredictPrompt } from "@/components/PredictPrompt";
import { Snippet } from "@/components/Snippet";
import { Worked } from "@/components/Worked";
import { Practice } from "@/components/Practice";
import { SortPassLab } from "@/components/labs/SortPassLab";
import { PYTHON_SETUP } from "@/lib/runtimeSetup";
import { SORT_PROBLEMS } from "@/content/algorithms/simpleSorts";

export const metadata = {
  title: "Selection, bubble and insertion sort — Manifold",
  description:
    "Three ways to put a list in order by hand, and what is certain after each pass. Counting comparisons and swaps without running anything, best and worst inputs, and ties. With a lab, four worked examples and fourteen problems.",
};

const SKY = "var(--c-metrics)";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const cell: React.CSSProperties = { textAlign: "left", padding: "9px 18px 9px 0", verticalAlign: "top", lineHeight: 1.6 };
const r = String.raw;

export default function SimpleSortsPage() {
  return (
    <article>
      <LessonHeader
        chips={[{ label: "Searching and sorting", color: SKY }, { label: "Core idea", color: SKY }]}
        time="about 45 minutes, and the practice is most of it"
        title={<>Selection, bubble and insertion sort</>}
        intro={<>You&rsquo;re holding seven playing cards, all out of order. How do you tidy them? There are three simple ways, and if I look at your
          half-tidied hand I can tell which one you&rsquo;re using.</>}
      />

      <div className="lesson">
        <h2>Three ways to grow a sorted part</h2>
        <p>
          All three walk over the list again and again. One walk is a <strong>pass</strong>, and each pass makes the sorted part longer by one.
        </p>
        <ul>
          <li><strong>Selection sort</strong> finds the smallest item that&rsquo;s left and swaps it into the next place from the front.</li>
          <li><strong>Bubble sort</strong> compares neighbours from left to right and swaps any pair that&rsquo;s the wrong way round. The largest item rides all
            the way to the end.</li>
          <li><strong>Insertion sort</strong> takes the next item and slides it left past everything bigger, the way most people sort cards.</li>
        </ul>

        <PredictPrompt
          accent={SKY}
          prompt={<>A list starts as 5 2 8 1 7 3 6 4. After two passes it reads 2 5 8 1 7 3 6 4. Which method is at work?</>}
          options={["Selection", "Bubble", "Insertion", "Impossible to say"]}
          nudge="Locked in. Run two passes of each and compare."
        />

        <LabFrame
          accent={SKY}
          tryThis={<>Run each method to the end on the shuffled list and look at the shape the colour makes on the right. Then try all three on &ldquo;one out of place&rdquo;:
            which finishes with the fewest comparisons?</>}
          insight={<>Solid places are finished for good. Insertion&rsquo;s pale ones are only in order <em>so far</em>, and a small item further on can still push
            through them. On the last list insertion needs 13 comparisons and the other two need 28. And whatever the list, bubble and insertion make exactly as
            many swaps as there were pairs the wrong way round.</>}
        >
          <SortPassLab accent={SKY} />
        </LabFrame>

        <h2>What&rsquo;s certain after k passes</h2>
        <p>Questions about a half-sorted list are answered by this table. Learn it and you rarely have to run anything.</p>
        <div style={{ overflowX: "auto", margin: "1.2rem 0" }}>
          <table style={{ borderCollapse: "collapse", fontSize: 14.5, minWidth: 460 }}>
            <thead>
              <tr style={{ borderBottom: "2px solid var(--border-strong)" }}><th style={cell}>Method</th><th style={cell}>After <M>k</M> passes</th></tr>
            </thead>
            <tbody>
              <tr style={{ borderBottom: "1px solid var(--border)" }}><td style={cell}>Selection</td><td style={cell}>The first <M>k</M> places hold the <M>k</M> smallest items, for good.</td></tr>
              <tr style={{ borderBottom: "1px solid var(--border)" }}><td style={cell}>Bubble</td><td style={cell}>The last <M>k</M> places hold the <M>k</M> largest items, for good.</td></tr>
              <tr><td style={cell}>Insertion</td><td style={cell}>The first <M>{r`k + 1`}</M> items are the same ones as at the start, now in order. Everything after them is untouched.</td></tr>
            </tbody>
          </table>
        </div>
        <p>
          That also gives you quick ways to do them on paper. For <strong>insertion</strong>, sort the first <M>{r`k + 1`}</M> items and copy the rest. For{" "}
          <strong>selection</strong>, do <M>k</M> swaps, and remember that the item swapped out goes to where the small one <em>was</em>. For one{" "}
          <strong>bubble</strong> pass, carry the first item along. Drop it when you meet a bigger one, carry that instead, and let every smaller item step one
          place left.
        </p>

        <h2>Swaps count the pairs in the wrong order</h2>
        <p>
          Call a pair <strong>inverted</strong> if the bigger item comes first. In 3 1 2 there are two: (3, 1) and (3, 2). Swapping two inverted neighbours fixes
          that pair and changes nothing about any other. Bubble and insertion sort do only that, so:
        </p>
        <MathBlock>{r`\text{swaps} = \text{number of inverted pairs}`}</MathBlock>
        <p>
          To count them, go along the list and ask of each item: how many smaller ones come later? Add up the answers. A reversed list has every pair inverted,{" "}
          <M>{r`n(n-1)/2`}</M> of them.
        </p>
        <p>
          Comparisons depend on the method. Selection always looks at everything that&rsquo;s left, so it makes{" "}
          <M>{r`(n-1) + (n-2) + \cdots + 1 = n(n-1)/2`}</M> whatever the list is. Bubble sort does the same unless it&rsquo;s allowed to{" "}
          <strong>stop early</strong>, after a pass with no swaps. Insertion stops sliding as soon as it meets something that isn&rsquo;t bigger. So each item
          costs one comparison per bigger item before it, plus one for the item that stops it, unless it slides right to the front.
        </p>
        <div style={{ overflowX: "auto", margin: "1.2rem 0" }}>
          <table style={{ borderCollapse: "collapse", fontSize: 14.5, minWidth: 560 }}>
            <thead>
              <tr style={{ borderBottom: "2px solid var(--border-strong)" }}><th style={cell}>Method</th><th style={cell}>Comparisons, best</th><th style={cell}>Comparisons, worst</th><th style={cell}>Swaps, worst</th><th style={cell}>Ties keep their order</th></tr>
            </thead>
            <tbody>
              <tr style={{ borderBottom: "1px solid var(--border)" }}><td style={cell}>Selection</td><td style={cell}><M>{r`n(n-1)/2`}</M></td><td style={cell}><M>{r`n(n-1)/2`}</M></td><td style={cell}><M>{r`n - 1`}</M></td><td style={cell}>no</td></tr>
              <tr style={{ borderBottom: "1px solid var(--border)" }}><td style={cell}>Bubble, stopping early</td><td style={cell}><M>{r`n - 1`}</M></td><td style={cell}><M>{r`n(n-1)/2`}</M></td><td style={cell}><M>{r`n(n-1)/2`}</M></td><td style={cell}>yes</td></tr>
              <tr><td style={cell}>Insertion</td><td style={cell}><M>{r`n - 1`}</M></td><td style={cell}><M>{r`n(n-1)/2`}</M></td><td style={cell}><M>{r`n(n-1)/2`}</M></td><td style={cell}>yes</td></tr>
            </tbody>
          </table>
        </div>
        <p>
          The best case for the last two is a list that&rsquo;s already sorted. (On this page a swap means two different places. If a program &ldquo;swaps&rdquo; an
          item with itself, we don&rsquo;t count it.) All three work inside the list itself and need only a few spare variables.
        </p>
        <p>
          You may also meet them written as recursion: do one pass, then call yourself on a list that&rsquo;s one shorter. That&rsquo;s the same sort, making the
          same comparisons and the same swaps. So count the inverted pairs of the list you started with, and don&rsquo;t trace a single call.
        </p>
        <CodeBlock setup={PYTHON_SETUP} fromScratch={codeCount} />
        <CodeOutput>{outCount}</CodeOutput>

        <h2>Ties, and when to use which</h2>
        <p>
          A sort is <strong>stable</strong> if equal items stay in the order they came in. That matters when you sort by date and then by name, and want the dates
          still in order within each name. Bubble and insertion never swap equal items, so they&rsquo;re stable. Selection can throw an item a long way. Sort
          2a 2b 1: the first pass swaps 2a with 1, and now 2a is behind 2b.
        </p>
        <p>
          Reach for insertion when the list is short or nearly sorted. With <M>I</M> inverted pairs it makes at most <M>{r`I + n - 1`}</M> comparisons, so a few
          strays cost almost nothing, and library sorts switch to it for short stretches. Selection is for the rare case where moving an item is expensive. Bubble
          sort is mostly for learning.
        </p>

        <Callout color={SKY} title="In order isn't the same as finished">
          <p style={{ marginBottom: 0 }}>
            After a few passes of insertion sort the front of the list looks perfect, and it&rsquo;s tempting to call those places done. They aren&rsquo;t. If the
            smallest item is last, every one of them still has to move. Selection and bubble sort give you places that are final. Insertion sort doesn&rsquo;t
            promise a single one until its last pass.
          </p>
        </Callout>

        <h2>Four worked examples</h2>

        <Worked
          n={1}
          verify="2, 3, 9, 7, 8, 4, 4, 2, 7, 3, 8, 9, 4, 7, 9, 2, 8, 3"
          title="Two passes of each"
          technique="use what is certain after k passes, and only then fill in the rest"
          given={<>Start from 7 4 9 2 8 3. Write the list after two passes of selection sort, of bubble sort and of insertion sort.</>}
          read={<>Three separate runs, each from the same starting list.</>}
          plan={<>Selection: two swaps. Bubble: carry the largest along, twice. Insertion: sort the first three and copy the rest.</>}
          steps={[
            { math: r`\text{selection: } 7\,4\,9\,2\,8\,3 \to \mathbf{2}\,4\,9\,7\,8\,3 \to \mathbf{2\,3}\,9\,7\,8\,4`, why: <>2 changes places with 7, then 3 with 4.</> },
            { math: r`\text{bubble: } 7\,4\,9\,2\,8\,3 \to 4\,7\,2\,8\,3\,\mathbf{9} \to 4\,2\,7\,3\,\mathbf{8\,9}`, why: <>First pass: carry 7 past 4, drop it at 9, carry 9 to the end. Second: carry 4 to
              7, carry 7 past 2, drop it at 8, carry 8 past 3.</> },
            { math: r`\text{insertion: } 7\,4\,9\,2\,8\,3 \to \underline{4\,7}\,9\,2\,8\,3 \to \underline{4\,7\,9}\,2\,8\,3`, why: <>4 slides past 7. Then 9 is already bigger than 7 and stays.</> },
          ]}
          answer={<>Selection 2 3 9 7 8 4, bubble 4 2 7 3 8 9, insertion 4 7 9 2 8 3.</>}
          check={<>Fingerprints: the two smallest at the front, the two largest at the back, the first three in order with the tail untouched. All three fit.</>}
          trap={<>Sliding instead of swapping in selection sort. When 2 goes to the front, 7 goes to 2&rsquo;s old place. The 4 and 9 don&rsquo;t move.</>}
        />

        <Worked
          n={2}
          verify="13, 9"
          title="Counting comparisons without running it"
          technique="each item pays for the bigger ones before it, plus one if something stops it"
          given={<>Insertion sort runs on 6 1 5 2 4 3. How many comparisons and how many swaps does it make?</>}
          read={<>Exact counts for this list. The formula <M>{r`n(n-1)/2 = 15`}</M> is only the worst case.</>}
          plan={<>For each item from the second on, count the bigger items before it. That&rsquo;s its swaps. Add one comparison unless it goes all the way to the
            front.</>}
          steps={[
            { math: r`\begin{array}{c|ccccc} \text{item} & 1 & 5 & 2 & 4 & 3 \\ \hline \text{bigger before it} & 1 & 1 & 2 & 2 & 3 \\ \text{stopped by} & - & 1 & 1 & 2 & 2 \end{array}`, why: <>Only 1 reaches the front. The other
              four are each stopped by a smaller item.</> },
            { math: r`\text{swaps} = 1 + 1 + 2 + 2 + 3 = 9`, why: <>One for each inverted pair.</> },
            { math: r`\text{comparisons} = 9 + 4 = 13`, why: <>Four items pay one extra to find out where to stop.</> },
          ]}
          answer={<>13 comparisons and 9 swaps.</>}
          check={<>Count the inverted pairs the other way round, by smaller items that come later: 6 has 5, then 5 has 3, 4 has 1. That&rsquo;s 9 again.</>}
          trap={<>Answering 15 for both. That needs a fully reversed list.</>}
        />

        <Worked
          n={3}
          verify="4, 10, 4, 2, 7, 4"
          title="The same number of swaps, twice the passes"
          technique="in a bubble pass big items race right, small ones crawl left one step at a time"
          given={<>What six numbers are printed? <Snippet>{w3}</Snippet></>}
          read={<>Bubble sort with an early stop, reporting passes, comparisons and swaps. Each list has one item out of place.</>}
          plan={<>Follow the item that&rsquo;s out of place. See how far one pass can take it.</>}
          steps={[
            { why: <><strong>First list.</strong> The 1 has to go left, and each pass moves it exactly one place. Four passes, with{" "}
              <M>{r`4 + 3 + 2 + 1 = 10`}</M> comparisons and one swap each. Then the range has run out.</> },
            { why: <><strong>Second list.</strong> The 5 has to go right, and the first pass carries it all the way: 4 comparisons, 4 swaps. The second pass has 3
              comparisons and no swaps, so it stops.</> },
          ]}
          answer={<>4 10 4, then 2 7 4.</>}
          check={<>Both lists have 4 inverted pairs, so both must have 4 swaps. Only the number of passes can differ.</>}
          trap={<>Reporting one pass for the second list. The program can&rsquo;t know it has finished until a whole pass finds nothing to do.</>}
        />

        <Worked
          n={4}
          verify="95"
          title="An average list"
          technique="turn a count into a sum over pairs, and ask about one pair"
          given={<>Twenty different numbers arrive in a completely random order. How many swaps does insertion sort make on average?</>}
          read={<>The average number of inverted pairs over all orders.</>}
          plan={<>Listing <M>{r`20!`}</M> orders is hopeless. Look at one pair: what&rsquo;s the chance that it&rsquo;s inverted? Then add over the pairs.</>}
          steps={[
            { math: r`\binom{20}{2} = \frac{20 \times 19}{2} = 190 \text{ pairs}`, why: <>Every pair counts once.</> },
            { math: r`190 \times \tfrac12 = 95`, why: <>In a random order either item of a pair is equally likely to come first. Averages add up even though the
              pairs affect each other.</> },
          ]}
          answer={<>95. In general <M>{r`n(n-1)/4`}</M>.</>}
          check={<>Take any order and its reverse. A pair is inverted in exactly one of the two, so together they have 190, and the average is half of that.</>}
          trap={<>Thinking that &ldquo;average&rdquo; must be much better than &ldquo;worst&rdquo;. It&rsquo;s half, so it still grows like <M>{r`n^2`}</M>.</>}
        />

        <Proof title="why swapping neighbours can't be fast" color={SKY}>
          <p>
            Swap two neighbours, <M>x</M> and <M>y</M>. Any third item is still on the same side of both, so its pairs with them don&rsquo;t change. The only pair
            whose order changes is <M>{r`(x, y)`}</M> itself. So one swap changes the number of inverted pairs by exactly 1, up or down.
          </p>
          <p>
            A sorted list has none. So any method that swaps neighbours needs <em>at least</em> as many swaps as there are inverted pairs. Bubble and insertion sort
            swap a pair only when it&rsquo;s inverted, so every swap takes 1 away, and they need <em>exactly</em> that many.
          </p>
          <p>Now pair every order with its reverse, as in example 4. The average over all orders is</p>
          <MathBlock>{r`\frac12\binom n2 = \frac{n(n-1)}4 .`}</MathBlock>
          <p>
            So every sort that only swaps neighbours is quadratic on average, however cleverly it chooses them. To do better, one move has to fix many pairs at
            once. That&rsquo;s what merge sort and quicksort do next.
          </p>
        </Proof>

        <h2>What the third band is testing</h2>
        <p>
          All four can be run by hand if you have an hour. Before you start, ask what one pass or one swap does to a <em>number</em>: the inverted pairs, or how
          many bigger items stand before each one. Then you count that number at the start and stop.
        </p>
        <Practice accent={SKY} problems={SORT_PROBLEMS} />

        <PrevNext
          prev={{ href: "/learn/programming-and-algorithms/linear-and-binary-search", label: <>← Linear and binary search</> }}
          next={{ href: "/learn/programming-and-algorithms/merge-sort", label: <>Next up · Merge sort →</> }}
        />
        <p style={{ fontSize: 13.5, color: "var(--muted)" }}>
          You don&rsquo;t always need the whole list sorted. <Link href="/learn/k-nearest-neighbors/the-brute-force-cost" style={link}>Nearest neighbours</Link>{" "}
          needs only the <M>k</M> smallest distances, and <M>k</M> passes of selection sort would find exactly those.
        </p>
      </div>
    </article>
  );
}

const w3 = `def bubble(v):
    passes = looks = swaps = 0
    for end in range(len(v) - 1, 0, -1):
        passes += 1
        moved = False
        for i in range(end):
            looks += 1
            if v[i] > v[i + 1]:
                v[i], v[i + 1] = v[i + 1], v[i]
                swaps += 1
                moved = True
        if not moved:
            break
    return passes, looks, swaps

print(*bubble([2, 3, 4, 5, 1]))
print(*bubble([5, 1, 2, 3, 4]))`;

const codeCount = `def selection(v):
    looks = swaps = 0
    for k in range(len(v) - 1):
        m = k                                  # where the smallest so far is
        for i in range(k + 1, len(v)):
            looks += 1
            if v[i] < v[m]:
                m = i
        if m != k:
            v[k], v[m] = v[m], v[k]
            swaps += 1
    return looks, swaps

def bubble(v):
    looks = swaps = 0
    for end in range(len(v) - 1, 0, -1):
        before = swaps
        for i in range(end):
            looks += 1
            if v[i] > v[i + 1]:
                v[i], v[i + 1] = v[i + 1], v[i]
                swaps += 1
        if swaps == before:                    # a quiet pass: already sorted
            break
    return looks, swaps

def insertion(v):
    looks = swaps = 0
    for k in range(1, len(v)):
        j = k
        while j > 0:
            looks += 1
            if v[j - 1] <= v[j]:               # stop at the first one that isn't bigger
                break
            v[j - 1], v[j] = v[j], v[j - 1]
            swaps += 1
            j -= 1
    return looks, swaps

n = 100
lists = {
    "shuffled": [37 * i % 101 for i in range(1, n + 1)],
    "sorted": list(range(1, n + 1)),
    "reversed": list(range(n, 0, -1)),
    "last item is 1": list(range(2, n + 1)) + [1],
}
print(f"{'comparisons, swaps':<20}{'selection':>13}{'bubble':>13}{'insertion':>13}")
for name, v in lists.items():
    row = [f"{a}, {b}" for a, b in (sort(v[:]) for sort in (selection, bubble, insertion))]
    print(f"{name:<20}{row[0]:>13}{row[1]:>13}{row[2]:>13}")`;

const outCount = `comparisons, swaps      selection       bubble    insertion
shuffled                 4950, 96   4872, 2448   2543, 2448
sorted                    4950, 0        99, 0        99, 0
reversed                 4950, 50   4950, 4950   4950, 4950
last item is 1           4950, 99     4950, 99      197, 99`;
