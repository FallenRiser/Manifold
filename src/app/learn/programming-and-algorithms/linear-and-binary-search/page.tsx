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
import { HalvingLab } from "@/components/labs/HalvingLab";
import { PYTHON_SETUP } from "@/lib/runtimeSetup";
import { SEARCH_PROBLEMS } from "@/content/algorithms/searching";

export const metadata = {
  title: "Linear and binary search — Manifold",
  description:
    "Twenty looks to find one number among a million. What binary search needs, how many looks it takes at most and on average, the loop that never ends, and searching for an answer when there's no list at all. With a lab, four worked examples and fourteen problems.",
};

const SKY = "var(--c-metrics)";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const r = String.raw;

export default function SearchPage() {
  return (
    <article>
      <LessonHeader
        chips={[{ label: "Searching and sorting", color: SKY }, { label: "Core idea", color: SKY }]}
        time="about 45 minutes, and the practice is most of it"
        title={<>Linear and binary search</>}
        intro={<>You open a 1,000-page dictionary in the middle, see M, and forget about half the book. Ten looks later at most, you&rsquo;re on the right page. What allowed you to skip the
          rest?</>}
      />

      <div className="lesson">
        <h2>Reading from the left always works</h2>
        <p>
          <strong>Linear search</strong> looks at one item after another. It needs nothing: the list can be in any order, and it can be a linked list or a file. If the item is there and could be anywhere,
          you read <M>{r`(n + 1)/2`}</M> on average. The best case is 1 and the worst is <M>n</M>. If it isn&rsquo;t there, you read all <M>n</M> before you can say so.
        </p>

        <h2>Order lets one look rule out half</h2>
        <p>
          In a sorted list, one look in the middle tells you which side to forget. Do it again on the side that&rsquo;s left. That&rsquo;s <strong>binary search</strong>:
        </p>
        <Snippet>{`def search(a, x):
    lo, hi = 0, len(a) - 1
    while lo <= hi:
        mid = (lo + hi) // 2
        if a[mid] == x:
            return mid
        if a[mid] < x:
            lo = mid + 1        # mid and everything left of it can go
        else:
            hi = mid - 1        # mid and everything right of it can go
    return -1                   # nothing left`}</Snippet>
        <p>
          One sentence explains why it&rsquo;s right: <strong>if <M>x</M> is in the list at all, it&rsquo;s somewhere from <code>lo</code> to <code>hi</code></strong>. That&rsquo;s true at the start, and every update keeps it
          true. The range shrinks each round, so it ends. When the range is empty, <M>x</M> isn&rsquo;t there.
        </p>
        <p>
          It needs two things: the list is <strong>in order</strong>, and you can <strong>jump straight to any position</strong>. A linked list fails the second. Walking to the middle already costs as much as the search was supposed to
          save.
        </p>

        <PredictPrompt
          accent={SKY}
          prompt={<>A sorted list holds a million numbers. What&rsquo;s the most looks binary search can ever need?</>}
          options={["20", "about 100", "1,000", "500,000"]}
          nudge="Locked in. See how quickly twelve numbers run out, then double your way up to a million."
        />

        <LabFrame
          accent={SKY}
          tryThis={<>Look for 46, then for 4, then for something that isn&rsquo;t there. After each search, look at the row that appears at the bottom.</>}
          insight={<>Nothing takes more than 4 looks, and five of the twelve numbers need all 4. Only 4 and 9, right at the front, are found sooner by reading from the left.</>}
        >
          <HalvingLab accent={SKY} />
        </LabFrame>

        <h2>Counting the looks</h2>
        <p>
          Turn the question round: how many places can <M>k</M> looks deal with? The first look can only be at the middle: 1 place. The second is at one of 2 places, depending on the first answer. The third is at one of 4. So{" "}
          <M>k</M> looks cover
        </p>
        <MathBlock>{r`1 + 2 + 4 + \cdots + 2^{k-1} = 2^k - 1`}</MathBlock>
        <p>
          places: 1, 3, 7, 15, 31, …. The most looks for <M>n</M> items is the first <M>k</M> with <M>{r`2^k - 1 \ge n`}</M>, and that&rsquo;s{" "}
          <M>{r`\lfloor \log_2 n \rfloor + 1`}</M>. For a million it&rsquo;s 20, since <M>{r`2^{20} = 1{,}048{,}576`}</M>. As a recurrence: <M>{r`T(n) = T(n/2) + 1`}</M>, so <M>{r`\Theta(\log n)`}</M>. The best case is
          one look.
        </p>
        <CodeBlock setup={PYTHON_SETUP} fromScratch={codeLooks} />
        <CodeOutput>{outLooks}</CodeOutput>
        <p>The average is never far below the maximum, because more than half of all the places are only reached in the last two rounds.</p>

        <h2>The more useful question: where would it go?</h2>
        <p>
          Often you want the <strong>first place whose number is at least <M>x</M></strong>. It exists even if <M>x</M> doesn&rsquo;t. Now <code>mid</code> itself may be the answer, so you have to keep it:
        </p>
        <Snippet>{`lo, hi = 0, len(a)              # len(a) means "after the end"
while lo < hi:
    mid = (lo + hi) // 2
    if a[mid] < x:
        lo = mid + 1            # too small: the answer is further right
    else:
        hi = mid                # big enough: this one, or an earlier one`}</Snippet>
        <p>
          Two of these count copies. In a list of whole numbers, the first place for <M>{r`x + 1`}</M> minus the first place for <M>x</M> is how many times <M>x</M> appears. Python has it ready as <code>bisect_left</code>.
        </p>
        <p>
          And look at what the loop really uses: a test that says <em>no, no, no, yes, yes, yes</em> along the range. It doesn&rsquo;t need a list at all. The first version of a program that fails, or the slowest speed that still arrives in
          time, can be found the same way.
        </p>

        <Callout color={SKY} title="The loop that never ends">
          <p style={{ marginBottom: 0 }}>
            With two places left, <code>(lo + hi) // 2</code> is <code>lo</code>. So a branch that says <code>lo = mid</code> changes nothing, and the loop runs for ever. Test every binary search on two items before you trust it. If you need{" "}
            <code>lo = mid</code>, round up instead: <code>(lo + hi + 1) // 2</code>.
          </p>
        </Callout>

        <h2>Four worked examples</h2>

        <Worked
          n={1}
          verify="27, 42, 31, 37"
          title="Which numbers get looked at?"
          technique="write lo, hi and mid in three columns"
          given={<>The loop above looks for 37 in <code>[4, 9, 13, 18, 22, 27, 31, 37, 42, 50, 58]</code>. Which four numbers does it look at, in order?</>}
          read={<>The numbers it <em>looks at</em>, not the positions.</>}
          plan={<>There are 11 numbers, so <code>lo = 0</code> and <code>hi = 10</code>. Keep the table and always round the middle down.</>}
          steps={[
            { math: r`\begin{array}{ccc|c} lo & hi & mid & a[mid] \\ \hline 0 & 10 & 5 & 27 \\ 6 & 10 & 8 & 42 \\ 6 & 7 & 6 & 31 \\ 7 & 7 & 7 & 37 \end{array}`, why: <>27 is too small, 42 is too large, 31 is too small, and 37 is found.</> },
          ]}
          answer={<>27, 42, 31, 37.</>}
          check={<>The numbers close in from both sides: 27 &lt; 31 &lt; <strong>37</strong> &lt; 42. A number that breaks this pattern would mean a slip.</>}
          trap={<>Setting <code>lo = 5</code> after the first look. The middle was too small, so it goes as well.</>}
        />

        <Worked
          n={2}
          verify="6, 7"
          title="Exactly a power of two"
          technique="round the logarithm down, then add one"
          given={<>What is the most looks needed for a sorted list of 63 numbers? And for 64?</>}
          read={<>The worst case, for two sizes that differ by one.</>}
          plan={<>&ldquo;<M>{r`\log_2 64 = 6`}</M>, so six&rdquo; is what most people write. Use the count of places instead.</>}
          steps={[
            { math: r`2^6 - 1 = 63`, why: <>Six looks cover exactly 63 places. So 63 numbers need 6.</> },
            { math: r`64 > 63`, why: <>One more number than six looks can handle. So 64 numbers need 7.</> },
          ]}
          answer={<>6 and 7.</>}
          check={<>One number needs 1 look, and <M>{r`\log_2 1 = 0`}</M>. So the <M>{r`+1`}</M> has to be there.</>}
          trap={<>Taking <M>{r`\lceil \log_2 n \rceil`}</M>. It gives the right answer for most sizes and the wrong one exactly at 1, 2, 4, 8, …</>}
        />

        <Worked
          n={3}
          verify="1, 4, 7"
          title="Reading the other loop"
          technique="say what the function returns, then answer without tracing"
          given={<>What three numbers are printed? <Snippet>{w3}</Snippet></>}
          read={<>No test for <code>==</code>, <code>hi</code> starts after the end, and <code>hi = mid</code> keeps the middle. This is &ldquo;the first place that isn&rsquo;t below x&rdquo;.</>}
          plan={<>Trust that sentence and read the answers off the list.</>}
          steps={[
            { why: <>First place not below 5: index 1, the first of the three 5s.</> },
            { why: <>First place not below 6: index 4, where the 8s start.</> },
            { why: <>Nothing is 12 or more, so it returns 7, the place after the end.</> },
          ]}
          answer={<>1 4 7</>}
          check={<>5 appears <M>{r`4 - 1 = 3`}</M> times. That&rsquo;s the counting trick, and it&rsquo;s right.</>}
          trap={<>Answering −1 for 12. This version never says &ldquo;not there&rdquo;. You have to check the place it returns.</>}
        />

        <Worked
          n={4}
          verify="189, 9"
          title="Searching without a list"
          technique="turn “find the smallest” into a yes-or-no question that flips once"
          given={<>One printer finishes a page every 3 seconds, another every 5 seconds. They start together. After how many whole seconds are 100 pages first finished? And if you search for it among 1 to 300 seconds, how many yes-or-no
            tests are always enough?</>}
          read={<>Finding the time directly is awkward because of the rounding. <em>Checking</em> a time is easy.</>}
          plan={<>&ldquo;Are 100 pages done after <M>t</M> seconds?&rdquo; is no, no, …, and then yes from some moment on. So halve the range. 300 is certainly enough, since the first printer alone manages it.</>}
          steps={[
            { math: r`\lfloor t/3 \rfloor + \lfloor t/5 \rfloor \ge 100`, why: <>The test. Each printer has finished only its whole pages.</> },
            { math: r`t = 188:\ 62 + 37 = 99, \qquad t = 189:\ 63 + 37 = 100`, why: <>The answer flips between these two.</> },
            { math: r`2^8 = 256 < 300 \le 512 = 2^9`, why: <>Every test halves the 300 candidates, so 9 tests are enough.</> },
          ]}
          answer={<>189 seconds, with 9 tests.</>}
          check={<>Without rounding, <M>{r`t\left(\tfrac13 + \tfrac15\right) = 100`}</M> gives 187.5. A little more is right, because unfinished pages don&rsquo;t count.</>}
          trap={<>Answering 188, the rounded-up 187.5. At that moment both printers are in the middle of a page.</>}
        />

        <Proof title="no search that only compares can do better" color={SKY}>
          <p>
            <strong>Binary search needs at most <M>{r`\lfloor \log_2 n \rfloor + 1`}</M> looks.</strong> With <M>m</M> places left, the middle one is looked at, and the larger side keeps at most{" "}
            <M>{r`\lfloor m/2 \rfloor`}</M> places. After <M>j</M> looks that fail, at most <M>{r`\lfloor n/2^j \rfloor`}</M> are left. That&rsquo;s 0 as soon as <M>{r`2^j > n`}</M>, so for{" "}
            <M>{r`j = \lfloor \log_2 n \rfloor + 1`}</M>.
          </p>
          <p>
            <strong>Nothing else needs fewer.</strong> Take any method that looks at one item at a time and learns &ldquo;smaller&rdquo;, &ldquo;equal&rdquo; or &ldquo;larger&rdquo;. Its first look is always at the same place. If the answer
            is &ldquo;equal&rdquo;, it&rsquo;s finished. So only two answers lead on, and its second look can be at one of 2 places at most, its third at one of 4, and so on. With <M>k</M> looks it can only ever reach{" "}
            <M>{r`2^k - 1`}</M> different places.
          </p>
          <p>
            If that&rsquo;s fewer than <M>n</M>, some place is never looked at, whatever happens. An item hidden there can&rsquo;t be told apart from an item that&rsquo;s missing. So
          </p>
          <MathBlock>{r`2^k - 1 \ge n, \qquad\text{that is,}\qquad k \ge \lfloor \log_2 n \rfloor + 1.`}</MathBlock>
          <p>Both sides agree, so binary search is the best possible for comparisons. A hash table is faster because it doesn&rsquo;t compare. It calculates.</p>
        </Proof>

        <h2>What the third band is testing</h2>
        <p>
          Three of these four have no ordinary sorted list to search. Look for a yes-or-no test that flips once, or for what one look rules out. When a loop is too long to trace, say what&rsquo;s true of <code>lo</code> and{" "}
          <code>hi</code> in every round.
        </p>
        <Practice accent={SKY} problems={SEARCH_PROBLEMS} />

        <PrevNext
          prev={{ href: "/learn/programming-and-algorithms/hash-tables", label: <>← Hash tables</> }}
          next={{ href: "/learn/programming-and-algorithms/simple-sorts", label: <>Next up · Selection, bubble and insertion sort →</> }}
        />
        <p style={{ fontSize: 13.5, color: "var(--muted)" }}>
          Can you halve in several directions at once? <Link href="/learn/k-nearest-neighbors/k-d-trees" style={link}>A k-d tree</Link> does it to find nearest neighbours, until there are too many directions.
        </p>
      </div>
    </article>
  );
}

const w3 = `def first(a, x):
    lo, hi = 0, len(a)
    while lo < hi:
        mid = (lo + hi) // 2
        if a[mid] < x:
            lo = mid + 1
        else:
            hi = mid
    return lo

a = [2, 5, 5, 5, 8, 8, 11]
print(first(a, 5), first(a, 6), first(a, 12))`;

const codeLooks = `from bisect import bisect_left

def looks(a, x):
    lo, hi, n = 0, len(a) - 1, 0
    while lo <= hi:
        mid, n = (lo + hi) // 2, n + 1
        if a[mid] == x:
            return n
        if a[mid] < x:
            lo = mid + 1
        else:
            hi = mid - 1
    return n

print("    items   most looks   average   average from the left")
for n in (15, 100, 1000, 20_000):
    a = range(n)                    # in order, and it can jump to any place
    every = [looks(a, x) for x in a]
    print(f"{n:>9,} {max(every):>12} {sum(every) / n:>9.2f} {(n + 1) / 2:>23,.1f}")

a = [2, 5, 5, 5, 8, 8, 11]
print("copies of 5:", bisect_left(a, 6) - bisect_left(a, 5))`;

const outLooks = `    items   most looks   average   average from the left
       15            4      3.27                     8.0
      100            7      5.80                    50.5
    1,000           10      8.99                   500.5
   20,000           15     13.36                10,000.5
copies of 5: 3`;
