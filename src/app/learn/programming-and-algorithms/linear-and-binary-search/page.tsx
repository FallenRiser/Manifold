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

const IRIS = "var(--c-code)";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const r = String.raw;

export default function SearchPage() {
  return (
    <article>
      <LessonHeader
        chips={["Searching and sorting", "Core idea"]}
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
          accent={IRIS}
          prompt={<>A sorted list holds a million numbers. What&rsquo;s the most looks binary search can ever need?</>}
          options={["20", "about 100", "1,000", "500,000"]}
          nudge="Locked in. See how quickly twelve numbers run out, then double your way up to a million."
        />

        <LabFrame
          accent={IRIS}
          tryThis={<>Look for 46, then for 4, then for something that isn&rsquo;t there. After each search, look at the row that appears at the bottom.</>}
          insight={<>Nothing takes more than 4 looks, and five of the twelve numbers need all 4. Only 4 and 9, right at the front, are found sooner by reading from the left.</>}
        >
          <HalvingLab accent={IRIS} />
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

        <Callout color={IRIS} title="The loop that never ends">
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
            { do: <>The list has 11 numbers, so the positions run from 0 to 10. Look at the middle one, and keep the half where 37 must be.</> },
            { do: <><strong>First look.</strong> Middle of 0 to 10: position 5, with the number 27. Too small, so go on with 6 to 10.</>, math: r`\frac{0 + 10}{2} = 5` },
            { do: <><strong>Second look.</strong> Middle of 6 to 10: position 8, with 42. Too large, so go on with 6 to 7.</>, math: r`\frac{6 + 10}{2} = 8` },
            { do: <><strong>Third look.</strong> Middle of 6 to 7: that’s 6.5, rounded down to 6, with 31. Too small, so go on with 7 to 7.</> },
            { do: <><strong>Fourth look.</strong> Only position 7 is left, with 37. Found.</> },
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
            { do: <>How many numbers can you handle with a given number of looks? With one look, 1. Every further look leaves two halves of that size, and the middle on top.</>, math: r`1, \quad 3, \quad 7, \quad 15, \quad 31, \quad 63`, why: <>With <M>{r`k`}</M> looks it’s <M>{r`2^k - 1`}</M>.</> },
            { do: <><strong>63 numbers.</strong> The sixth entry is exactly 63.</>, why: <>6 looks are enough.</> },
            { do: <><strong>64 numbers.</strong> That’s one more than six looks can handle.</>, why: <>You need 7.</> },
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
            { do: <>What does the loop look for? When it stops, everything in front of <code>lo</code> is smaller than <code>x</code>, and everything from <code>lo</code> on isn’t. So it returns the first position whose number is at least <code>x</code>.</> },
            { do: <>Write the positions above the list.</>, math: r`\begin{array}{c|ccccccc} \text{position} & 0 & 1 & 2 & 3 & 4 & 5 & 6 \\ \hline \text{number} & 2 & 5 & 5 & 5 & 8 & 8 & 11 \end{array}` },
            { do: <><code>first(a, 5)</code>: the first number that’s at least 5 is the first of the 5s.</>, why: <><strong>1</strong></> },
            { do: <><code>first(a, 6)</code>: there’s no 6. The first number that’s at least 6 is an 8.</>, why: <><strong>4</strong></> },
            { do: <><code>first(a, 12)</code>: no number is that large. So it returns the place behind the end.</>, why: <><strong>7</strong></> },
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
          parts={[
            {
              title: <>The time</>,
              steps: [
                { do: <>After <M>{r`t`}</M> seconds, the first printer has finished <M>{r`t : 3`}</M> pages and the second <M>{r`t : 5`}</M>, both rounded down, because half a page doesn’t count.</>, math: r`\lfloor t/3 \rfloor + \lfloor t/5 \rfloor \ge 100` },
                { do: <>To guess where to look, leave out the rounding.</>, math: r`\frac t3 + \frac t5 = \frac{8t}{15} = 100 \;\Rightarrow\; t = 187.5` },
                { do: <>Test the whole numbers from there on.</>, math: r`\begin{aligned}t = 188:&\quad 62 + 37 = 99\\ t = 189:&\quad 63 + 37 = 100\end{aligned}` },
              ],
              so: <>189 seconds</>,
            },
            {
              title: <>The number of tests</>,
              steps: [
                { do: <>Each test halves the 300 candidates. How often until one is left?</>, math: r`2^8 = 256 < 300 \le 512 = 2^9` },
              ],
              so: <>9 tests</>,
            },
          ]}
          answer={<>189 seconds, with 9 tests.</>}
          check={<>Without rounding, <M>{r`t\left(\tfrac13 + \tfrac15\right) = 100`}</M> gives 187.5. A little more is right, because unfinished pages don&rsquo;t count.</>}
          trap={<>Answering 188, the rounded-up 187.5. At that moment both printers are in the middle of a page.</>}
        />

        <Proof title="no search that only compares can do better" color={IRIS}>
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
        <Practice accent={IRIS} problems={SEARCH_PROBLEMS} />

        <PrevNext
          prev={{ href: "/learn/programming-and-algorithms/hash-tables", label: "Hash tables" }}
          next={{ href: "/learn/programming-and-algorithms/simple-sorts", label: "Selection, bubble and insertion sort" }}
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
