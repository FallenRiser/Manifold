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
import { MergeLab } from "@/components/labs/MergeLab";
import { MergeLevels } from "@/components/figures/MergeLevels";
import { PYTHON_SETUP } from "@/lib/runtimeSetup";
import { MERGE_PROBLEMS } from "@/content/algorithms/mergeSort";

export const metadata = {
  title: "Merge sort — Manifold",
  description:
    "Two sorted lists join in a single walk, and that's all merge sort needs. Counting comparisons exactly, the version without recursion, inverted pairs for free, and the cheapest order for joining files. With a lab, four worked examples and fourteen problems.",
};

const SKY = "var(--c-metrics)";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const r = String.raw;

export default function MergeSortPage() {
  return (
    <article>
      <LessonHeader
        chips={[{ label: "Searching and sorting", color: SKY }, { label: "Core idea", color: SKY }]}
        time="about 45 minutes, and the practice is most of it"
        title={<>Merge sort</>}
        intro={<>Two queues, each already in order of height, have to become one. You only ever compare the two people at the front. That&rsquo;s the one trick
          merge sort knows, and it&rsquo;s enough to sort anything.</>}
      />

      <div className="lesson">
        <h2>Joining two sorted lists takes one walk</h2>
        <p>
          Look at the two front items. The smaller one can&rsquo;t be beaten by anything behind either of them, so it goes next. Repeat. When one list runs out,
          copy the rest of the other without looking.
        </p>

        <PredictPrompt
          accent={SKY}
          prompt={<>You join two sorted lists of four. What are the fewest and the most comparisons it could take?</>}
          options={["4 and 7", "4 and 8", "1 and 7", "always 8"]}
          nudge="Locked in. Click numbers in the lab to deal them out differently, and hunt for both."
        />

        <LabFrame
          accent={SKY}
          tryThis={<>Step through the join. Then click a number to move it to the other list. Keep four in each, and find a deal that needs only 4 comparisons and
            one that needs 7.</>}
          insight={<>Every comparison places exactly one item, so the count is 8 minus whatever gets copied at the end. The most gets copied when one list is
            entirely smaller than the other. Only one item does when the two largest numbers, 7 and 8, are in different lists.</>}
        >
          <MergeLab accent={SKY} />
        </LabFrame>

        <p>So for lists of <M>m</M> and <M>k</M> items:</p>
        <MathBlock>{r`\min(m, k) \;\le\; \text{comparisons} \;=\; m + k - (\text{copied at the end}) \;\le\; m + k - 1`}</MathBlock>

        <h2>Split until there&rsquo;s nothing to sort</h2>
        <p>A list with one item is already sorted. So cut the list in half, and in half again, down to single items. Then join your way back up.</p>
        <Snippet>{`def merge_sort(v):
    if len(v) < 2:
        return v
    m = len(v) // 2
    return merge(merge_sort(v[:m]), merge_sort(v[m:]))`}</Snippet>
        <MergeLevels accent={SKY} />
        <p>
          Two calls on half the list, and about <M>n</M> steps to join: <M>{r`T(n) = 2T(n/2) + n`}</M>. Every level handles all <M>n</M> items once, and there are
          about <M>{r`\log_2 n`}</M> levels, so it&rsquo;s <M>{r`\Theta(n\log n)`}</M>. Nothing in that depends on the order of the list. Best, worst and average
          all grow the same way.
        </p>
        <p>
          If you need an exact count, use the join. At worst it costs <M>{r`n - 1`}</M>, at best the length of the shorter half. Fill in a table from the bottom:
        </p>
        <MathBlock>{r`\begin{array}{c|ccccccc} n & 2 & 3 & 4 & 5 & 6 & 7 & 8 \\ \hline \text{most} & 1 & 3 & 5 & 8 & 11 & 14 & 17 \\ \text{fewest} & 1 & 2 & 4 & 5 & 7 & 9 & 12 \end{array}`}</MathBlock>
        <p>For example, the most for 5 is <M>{r`1 + 3 + 4 = 8`}</M>: the most for 2, the most for 3, and a join of 5 items.</p>

        <h2>The same thing without recursion</h2>
        <p>
          The cutting never looks at the numbers, so you can leave it out and start at the single items. One pass joins neighbours into sorted runs of 2, the next
          into runs of 4, then 8. That&rsquo;s the lower half of the picture above. The number of passes is <M>{r`\log_2 n`}</M> rounded up, and leftovers at the end
          wait for a partner.
        </p>
        <p>
          It makes a quick test, too: after <M>k</M> passes, each block of <M>{r`2^k`}</M> items is in order, and nothing has left its block yet.
        </p>

        <h2>Two things you get almost free</h2>
        <p>
          <strong>Ties keep their order.</strong> When the fronts are equal, take the one from the first list. Then equal items never overtake each other, and the
          sort is stable. One <code>&lt;</code> where there should be <code>&lt;=</code> breaks it.
        </p>
        <p>
          <strong>You can count inverted pairs.</strong> When an item from the second list goes first, it&rsquo;s smaller than <em>everything still waiting</em> in
          the first list. Add that many. By the end you&rsquo;ve counted every pair that was in the wrong order in <M>{r`n\log n`}</M> time, without looking at them
          one by one.
        </p>
        <CodeBlock setup={PYTHON_SETUP} fromScratch={codeMerge} />
        <CodeOutput>{outMerge}</CodeOutput>

        <h2>Joining more than two</h2>
        <p>
          A join copies every item of both lists. So when files have different sizes, the order matters: an item is copied once for every join it goes through.
          Always join the <strong>two smallest</strong> files that are left, so that the big ones go through few joins.
        </p>

        <h2>What it costs, and when to pick it</h2>
        <p>
          The price is memory: joining needs room for another <M>n</M> items. In return you get a guarantee, and you only ever read from the front, which suits
          linked lists and files too big for memory. For a few dozen items or a nearly sorted list, insertion sort is quicker. Quicksort, next, needs no second
          list, but it gives up the guarantee.
        </p>

        <Callout color={SKY} title="Merge sort doesn't notice that you're already sorted">
          <p style={{ marginBottom: 0 }}>
            On a sorted list it makes a little over half as many comparisons as on a shuffled one, but it still splits all the way down and copies everything back. That&rsquo;s <M>{r`n\log n`}</M>,
            not <M>n</M>. Python&rsquo;s own <code>sorted</code> is a merge sort that fixes this: it first looks for stretches that are already in order and joins
            those.
          </p>
        </Callout>

        <h2>Four worked examples</h2>

        <Worked
          n={1}
          verify="7"
          title="One join, counted"
          technique="all the items, minus the ones copied at the end"
          given={<>How many comparisons does it take to join 3 8 11 20 with 1 4 5 9 10?</>}
          read={<>The exact number for these two lists.</>}
          plan={<>Don&rsquo;t step through it. Find which list runs out first, and what&rsquo;s left in the other.</>}
          steps={[
            { why: <>The largest numbers are 20 and 10. The list ending in 10 runs out first.</> },
            { why: <>Still waiting at that moment: the items above 10, which are 11 and 20. They&rsquo;re copied for nothing.</> },
            { math: r`4 + 5 - 2 = 7`, why: <>Each of the other seven took one comparison.</> },
          ]}
          answer={<>7.</>}
          check={<>Step through it: 1, 3, 4, 5, 8, 9, 10 leave one by one, seven comparisons. It&rsquo;s also between the limits, 4 and 8.</>}
          trap={<>Answering 8, the most possible. That needs the two largest numbers in different lists, and here 11 and 20 are together.</>}
        />

        <Worked
          n={2}
          verify="11, 7"
          title="When n isn't a power of 2"
          technique="run the recurrence on whole numbers, not on the formula"
          given={<>Merge sort runs on 6 items, splitting them 3 and 3, and each 3 into 1 and 2. What are the most and the fewest comparisons it can make?</>}
          read={<>Exact numbers. <M>{r`6\log_2 6 \approx 15.5`}</M> isn&rsquo;t one, and it isn&rsquo;t even close.</>}
          plan={<>Work up from the smallest pieces. A join of <M>n</M> costs <M>{r`n - 1`}</M> at most, and the shorter half at least.</>}
          steps={[
            { math: r`\text{three items: most } 1 + 2 = 3, \qquad \text{fewest } 1 + 1 = 2`, why: <>Joining the pair costs 1. Then a join of 1 and 2.</> },
            { math: r`\text{six items: most } 3 + 3 + 5 = 11, \qquad \text{fewest } 2 + 2 + 3 = 7`, why: <>Both halves, and then a join of 3 and 3.</> },
          ]}
          answer={<>11 at most and 7 at least.</>}
          check={<>Both can happen. 1 2 3 4 5 6 takes 7. And 3 1 5 4 2 6 takes 11, because in each of its joins the two largest items come from different sides.</>}
          trap={<>Rounding <M>{r`n\log_2 n`}</M>. It tells you how the count grows, not what it is.</>}
        />

        <Worked
          n={3}
          verify="6"
          title="What is this merge counting?"
          technique="find the line that isn't sorting, and say what it adds"
          given={<>What number is printed? <Snippet>{w3}</Snippet></>}
          read={<>It&rsquo;s merge sort, returning the sorted list and a number. Only the number is printed.</>}
          plan={<>The line <code>c += len(a)</code> runs when an item of the second half goes first. It adds how many items of the first half it overtakes.</>}
          steps={[
            { why: <>Every overtaken item is bigger and stood in front. So <code>c</code> counts the inverted pairs, and you can count them straight from the
              list.</> },
            { math: r`\underbrace{3}_{4} + \underbrace{0}_{1} + \underbrace{2}_{5} + \underbrace{0}_{2} + \underbrace{1}_{6} = 6`, why: <>For each item, the smaller ones that come later: 1, 2, 3 after the 4; 2, 3 after the 5; 3
              after the 6.</> },
          ]}
          answer={<>6.</>}
          check={<>By halves: 4 1 5 has one pair, 2 6 3 has one. Joining 1 4 5 with 2 3 6, the 2 overtakes two and the 3 overtakes two. That&rsquo;s{" "}
            <M>{r`1 + 1 + 4 = 6`}</M>.</>}
          trap={<>Adding 1 each time instead of <code>len(a)</code>. One item from the second half can overtake several at once.</>}
        />

        <Worked
          n={4}
          verify="380, 515"
          title="Five files, in the cheapest order"
          technique="join the two smallest, put the result back, repeat"
          given={<>Five sorted files hold 40, 25, 60, 30 and 15 rows. Joining two files copies every row of both. What&rsquo;s the fewest rows copied in total to end
            up with one file? What does it cost to join them in the order given, left to right?</>}
          read={<>Every join costs the size of its result.</>}
          plan={<>Rows that are joined early get copied again and again. So let the small files go first.</>}
          steps={[
            { math: r`15 + 25 = 40, \quad 30 + 40 = 70, \quad 40 + 60 = 100, \quad 70 + 100 = 170`, why: <>Each time the two smallest that are left. After the first join the
              sizes are 30, 40, 40, 60.</> },
            { math: r`40 + 70 + 100 + 170 = 380`, why: <>The total copied.</> },
            { math: r`65 + 125 + 155 + 170 = 515`, why: <>Left to right: the running total is copied every time.</> },
          ]}
          answer={<>380 at best, 515 left to right.</>}
          check={<>Count by file: 15 and 25 are copied three times, the others twice. <M>{r`3 \times 40 + 2 \times 130 = 380`}</M>.</>}
          trap={<>Sorting the files by size and then going left to right. After joining 15 and 25, and then 30, it&rsquo;s better to join 40 with 60 than to keep
            feeding the big file.</>}
        />

        <Proof title="why no method that compares can beat n log n" color={SKY}>
          <p>
            Take any method that learns about the list only by comparing two items at a time. Each comparison has two outcomes. After <M>c</M> comparisons there
            are at most <M>{r`2^c`}</M> different histories, and a given history always ends with the same rearrangement.
          </p>
          <p>
            But <M>n</M> different items can arrive in <M>{r`n!`}</M> orders, and each needs its own rearrangement. Two orders with the same history would get the same
            one, and one of them would come out wrong. So the method must be able to tell them all apart:
          </p>
          <MathBlock>{r`2^c \;\ge\; n! \qquad\Longrightarrow\qquad c \;\ge\; \log_2 (n!).`}</MathBlock>
          <p>
            How big is that? In <M>{r`n! = n(n-1)\cdots 1`}</M> at least half of the factors are <M>{r`n/2`}</M> or more. So
          </p>
          <MathBlock>{r`\log_2 (n!) \;\ge\; \log_2 \left(\tfrac n2\right)^{n/2} = \tfrac n2 \log_2 \tfrac n2,`}</MathBlock>
          <p>
            which grows like <M>{r`n\log n`}</M>. Every comparison sort has inputs that cost it at least that much, and merge sort never costs more than a constant
            times it. In growth rate, it can&rsquo;t be beaten.
          </p>
        </Proof>

        <h2>What the third band is testing</h2>
        <p>
          All four are about one join, looked at closely: who runs out first, and what&rsquo;s left. Answer that for the last join, notice that the smaller joins ask
          the same question, and the big numbers fall out.
        </p>
        <Practice accent={SKY} problems={MERGE_PROBLEMS} />

        <PrevNext
          prev={{ href: "/learn/programming-and-algorithms/simple-sorts", label: <>← Selection, bubble and insertion sort</> }}
          next={{ href: "/learn/programming-and-algorithms/quicksort", label: <>Next up · Quicksort →</> }}
        />
        <p style={{ fontSize: 13.5, color: "var(--muted)" }}>
          Inverted pairs turn up when you judge a classifier. The <Link href="/learn/evaluation/roc-auc-and-pr-curves" style={link}>area under a ROC curve</Link> is
          the share of positive and negative pairs that the scores put the right way round.
        </p>
      </div>
    </article>
  );
}

const w3 = `def sort(v):
    if len(v) < 2:
        return v, 0
    m = len(v) // 2
    (a, x), (b, y) = sort(v[:m]), sort(v[m:])
    out, c = [], x + y
    while a and b:
        if a[0] <= b[0]:
            out.append(a.pop(0))
        else:
            c += len(a)
            out.append(b.pop(0))
    return out + a + b, c

print(sort([4, 1, 5, 2, 6, 3])[1])`;

const codeMerge = `looks = pairs = 0

def merge(a, b):
    global looks, pairs
    out, i, j = [], 0, 0
    while i < len(a) and j < len(b):
        looks += 1
        if a[i] <= b[j]:                 # a tie goes to the first list
            out.append(a[i])
            i += 1
        else:                            # b[j] overtakes everything still waiting in a
            pairs += len(a) - i
            out.append(b[j])
            j += 1
    return out + a[i:] + b[j:]

def merge_sort(v):
    if len(v) < 2:
        return v
    m = len(v) // 2
    return merge(merge_sort(v[:m]), merge_sort(v[m:]))

n = 1000
lists = {
    "shuffled": [389 * i % n for i in range(n)],
    "sorted": list(range(n)),
    "reversed": list(range(n - 1, -1, -1)),
}
print(f"{'':<10}{'comparisons':>12}{'inverted pairs':>16}")
for name, v in lists.items():
    looks = pairs = 0
    assert merge_sort(v) == sorted(v)
    print(f"{name:<10}{looks:>12,}{pairs:>16,}")`;

const outMerge = `           comparisons  inverted pairs
shuffled         8,841         243,276
sorted           4,932               0
reversed         5,044         499,500`;
