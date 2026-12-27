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
import { TreeDraw, CellRow } from "@/components/drawings";
import { HeapLab } from "@/components/labs/HeapLab";
import { PYTHON_SETUP } from "@/lib/runtimeSetup";
import { HEAP_PROBLEMS } from "@/content/algorithms/heaps";

export const metadata = {
  title: "Heaps — Manifold",
  description:
    "Always know who's next without sorting everyone. How a heap lives in a plain list, adding and taking by swaps, building one in linear time, heapsort, and where the third smallest can hide. With a lab, four worked examples and fourteen problems.",
};

const IRIS = "var(--c-code)";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const r = String.raw;

export default function HeapsPage() {
  return (
    <article>
      <LessonHeader
        chips={["Structures", "Core idea"]}
        title={<>Heaps</>}
        intro={<>An emergency room. People keep arriving, and the most urgent one goes next. Nobody needs the whole room sorted. You only ever need to know
          who&rsquo;s first.</>}
      />

      <div className="lesson">
        <h2>A parent only has to beat its children</h2>
        <p>
          Give everyone a number, with the smallest for the most urgent. Keeping them sorted would answer &ldquo;who&rsquo;s next?&rdquo;, but every arrival would push half the list along. A <strong>heap</strong> promises
          less, and that makes it quick. It&rsquo;s a binary tree with two rules:
        </p>
        <ul>
          <li><strong>Shape.</strong> Every level is full, except that the last one may stop early. It fills from the left.</li>
          <li><strong>Order.</strong> No child is smaller than its parent. That&rsquo;s a <em>min-heap</em>. Turn the rule round and you have a{" "}
            <em>max-heap</em>.</li>
        </ul>
        <TreeDraw t={tShow} label="A min-heap: 2 on top, then 5 and 3, then 9, 6, 7 and 4" />
        <p>
          The rule says nothing about brothers and sisters: 5 sits to the left of 3 here, and nobody minds. But follow any path down and the numbers never get
          smaller. So the smallest of all has to be on top.
        </p>

        <h2>The tree is really a list</h2>
        <p>Because the shape has no gaps, you can read it level by level into a plain list and throw the arrows away:</p>
        <CellRow cells={["2", "5", "3", "9", "6", "7", "4"]} max={300} label="The same heap as a list" />
        <p>
          Counting from 0, the children of index <M>i</M> are at <M>{r`2i + 1`}</M> and <M>{r`2i + 2`}</M>, and its parent is at{" "}
          <M>{r`\lfloor (i - 1)/2 \rfloor`}</M>. Some books count from 1. Then the children are <M>{r`2i`}</M> and <M>{r`2i + 1`}</M> and the parent is{" "}
          <M>{r`\lfloor i/2 \rfloor`}</M>. Always check which one a question uses.
        </p>

        <h2>Two repairs do everything</h2>
        <ul>
          <li><strong>Add.</strong> The only place that keeps the shape is the end of the list. Put it there, and swap it with its parent for as long as the parent is
            larger.</li>
          <li><strong>Take the smallest.</strong> It&rsquo;s on top. Move the <em>last</em> item into the gap, and swap it with its <em>smaller</em> child for as long
            as that child is smaller than it.</li>
        </ul>
        <p>
          Something that takes items in any order and always hands back the most urgent one is called a <strong>priority queue</strong>. That&rsquo;s the job. A heap is the
          usual way to do it, because both moves cost at most one swap per level.
        </p>

        <PredictPrompt
          accent={IRIS}
          prompt={<>A heap holds 1,000 items and you add one more. At most how many swaps can that take?</>}
          options={["1", "9", "about 500", "1,000"]}
          nudge="Locked in. Add a 1 in the lab and see who it meets on the way up."
        />

        <LabFrame
          accent={IRIS}
          tryThis={<>Add 1 and swap until it settles. Then add 12. After that, keep taking the smallest and watch the last line.</>}
          insight={<>A number only ever meets the ones on its own path, one per level. With 1,000 items that&rsquo;s at most 9 swaps. The row underneath is hardly ever
            sorted, and yet the numbers you take come out in perfect order.</>}
        >
          <HeapLab accent={IRIS} />
        </LabFrame>

        <p>So the cost of a repair is the height, and a heap of <M>n</M> items has height <M>{r`\lfloor \log_2 n \rfloor`}</M>.</p>
        <div style={{ overflowX: "auto", margin: "1.2rem 0" }}>
          <table style={{ borderCollapse: "collapse", fontSize: 14.5, minWidth: 460 }}>
            <thead>
              <tr style={{ borderBottom: "2px solid var(--border-strong)" }}><th style={cell}>Job</th><th style={cell}>Worst case</th><th style={cell}>Why</th></tr>
            </thead>
            <tbody>
              <tr style={row}><td style={cell}>look at the smallest</td><td style={cell}><M>{r`\Theta(1)`}</M></td><td style={cell}>it&rsquo;s on top</td></tr>
              <tr style={row}><td style={cell}>add, or take the smallest</td><td style={cell}><M>{r`\Theta(\log n)`}</M></td><td style={cell}>one path, up or down</td></tr>
              <tr style={row}><td style={cell}>find the largest, or any given number</td><td style={cell}><M>{r`\Theta(n)`}</M></td><td style={cell}>no branch can be ruled out</td></tr>
              <tr><td style={cell}>turn a list into a heap</td><td style={cell}><M>{r`\Theta(n)`}</M></td><td style={cell}>most items sit near the bottom</td></tr>
            </tbody>
          </table>
        </div>

        <h2>Build it from the bottom, not one at a time</h2>
        <p>
          Adding <M>n</M> items one by one can cost <M>{r`n \log n`}</M>, because half of them start at the bottom and may climb all the way. The other direction is
          cheaper. Take the list as it is, go to the last parent (index <M>{r`\lfloor n/2 \rfloor - 1`}</M>), and sift down each parent from there back to the top.
          Half the items have nowhere to sink, a quarter can sink one level, an eighth two. The total stays below <M>n</M>.
        </p>
        <CodeBlock setup={PYTHON_SETUP} fromScratch={codeBuild} />
        <CodeOutput>{outBuild}</CodeOutput>
        <p>
          The last line is <strong>heapsort</strong> in one breath: build a heap, then keep taking the smallest. It&rsquo;s{" "}
          <M>{r`O(n \log n)`}</M> whatever order the list was in. To sort in place, use a max-heap and swap the top with the last item, so the largest numbers collect at the end. Equal items may change places, so it isn&rsquo;t stable.
        </p>

        <Callout color={IRIS} title="A heap is not a sorted list">
          <p style={{ marginBottom: 0 }}>
            <code>[1, 9, 2, 10, 11, 3]</code> is a perfectly good heap, with 9 in second place. You can trust the top, and you can trust each path downwards. That
            still says a lot about position. The <M>k</M>-th smallest has at most <M>{r`k - 1`}</M> smaller numbers above it, so it&rsquo;s at most{" "}
            <M>{r`k - 1`}</M> levels down. And the largest has no children.
          </p>
        </Callout>

        <h2>Four worked examples</h2>

        <Worked
          n={1}
          verify="3, 4, 5, 8, 10, 9, 6, 12"
          title="Adding, on paper"
          technique="follow the parent indices, not the picture"
          given={<>The number 4 is added to the min-heap <code>[3, 8, 5, 12, 10, 9, 6]</code>. What is the list afterwards?</>}
          read={<>One new item at the end, then swaps up a single path.</>}
          plan={<>Write 4 at index 7. The path up is 7, 3, 1, 0. Compare with each parent and stop at the first one that isn&rsquo;t larger.</>}
          steps={[
            { do: <>Write the 4 at the end. That’s index 7.</>, why: <><Snippet>{"[3, 8, 5, 12, 10, 9, 6, 4]"}</Snippet></> },
            { do: <>The parent of index <M>{r`i`}</M> is <M>{r`(i - 1) \mathbin{//} 2`}</M>. For 7 that’s index 3, with a 12. 4 is smaller, so the two change places.</>, why: <><Snippet>{"[3, 8, 5, 4, 10, 9, 6, 12]"}</Snippet></> },
            { do: <>Now 4 is at index 3. Its parent is index 1, with an 8. 4 is smaller, so they change places.</>, why: <><Snippet>{"[3, 4, 5, 8, 10, 9, 6, 12]"}</Snippet></> },
            { do: <>Now 4 is at index 1. Its parent is index 0, with a 3. 4 isn’t smaller, so it stays.</> },
          ]}
          answer={<><code>[3, 4, 5, 8, 10, 9, 6, 12]</code></>}
          check={<>Only indices 1, 3 and 7 changed, which is exactly the path. The right side, <code>5, 9, 6</code>, can&rsquo;t have been touched.</>}
          trap={<>Sliding 4 into its sorted place and pushing the rest along. That moves items out from under their parents.</>}
        />

        <Worked
          n={2}
          verify="4, 7, 5, 9, 8, 10, 11, 12"
          title="Taking the smallest"
          technique="last item to the top, then always swap with the smaller child"
          given={<>The smallest is taken out of this min-heap. What is the list afterwards? <TreeDraw t={w2} label="A min-heap of nine numbers with 2 at the top" /></>}
          read={<>2 leaves. The tempting move is to pull a child up into the gap, but that leaves a hole somewhere below.</>}
          plan={<>The shape has to lose its <em>last</em> place. So move the last item, 11, to the top and let it sink.</>}
          steps={[
            { do: <>Read the tree as a list, row by row.</>, why: <><Snippet>{"[2, 7, 4, 9, 8, 10, 5, 12, 11]"}</Snippet></> },
            { do: <>Take out the 2, and move the last item to the top.</>, why: <><Snippet>{"[11, 7, 4, 9, 8, 10, 5, 12]"}</Snippet></> },
            { do: <>The children of 11 are 7 and 4. Swap it with the smaller one, 4.</>, why: <><Snippet>{"[4, 7, 11, 9, 8, 10, 5, 12]"}</Snippet></> },
            { do: <>Now the children of 11 are 10 and 5. Swap it with 5.</>, why: <><Snippet>{"[4, 7, 5, 9, 8, 10, 11, 12]"}</Snippet></> },
            { do: <>11 has no children there. Done.</> },
          ]}
          answer={<><code>[4, 7, 5, 9, 8, 10, 11, 12]</code></>}
          check={<>The top is 4, which was the second smallest and a child of the old top. The left side only lost its last leaf, 11.</>}
          trap={<>Swapping with 7 because it comes first. Then 7 would sit above 4, and the rule is broken at the top.</>}
        />

        <Worked
          n={3}
          verify="4, 2, 3, 7, 6, 5, 9, 8"
          title="Reading the code that builds a heap"
          technique="name the function, then run it on paper from the last parent"
          given={<>What eight numbers are printed? <Snippet>{w3}</Snippet></>}
          read={<><code>down</code> sinks the item at index <code>i</code> and returns the number of swaps. The loop runs it for indices 2, 1, 0.</>}
          plan={<>Draw the seven numbers as a tree and repair it from the lowest parents up. Each repair finds two finished heaps below it.</>}
          steps={[
            { do: <>The loop goes through the indices 2, 1 and 0. For each, <code>down</code> lets the item sink until no child is smaller. Start with</>, why: <><Snippet>{"[9, 6, 7, 3, 5, 2, 8]"}</Snippet></> },
            { do: <><strong>Index 2</strong> holds 7. Its children are 2 and 8. Swap with the smaller one, 2.</>, why: <><Snippet>{"[9, 6, 2, 3, 5, 7, 8]     # 1 swap"}</Snippet></> },
            { do: <><strong>Index 1</strong> holds 6. Its children are 3 and 5. Swap with 3.</>, why: <><Snippet>{"[9, 3, 2, 6, 5, 7, 8]     # 2 swaps"}</Snippet></> },
            { do: <><strong>Index 0</strong> holds 9. Its children are 3 and 2. Swap with 2.</>, why: <><Snippet>{"[2, 3, 9, 6, 5, 7, 8]     # 3 swaps"}</Snippet></> },
            { do: <>The 9 can sink further. Its children are now 7 and 8. Swap with 7.</>, why: <><Snippet>{"[2, 3, 7, 6, 5, 9, 8]     # 4 swaps"}</Snippet></> },
          ]}
          answer={<>4 swaps, and the list is <code>[2, 3, 7, 6, 5, 9, 8]</code>.</>}
          check={<>Seven items have heights 2, 1, 1, 0, 0, 0, 0, which add to 4. So this is the most swaps that building with seven items can take.</>}
          trap={<>Starting at index 0 and working forwards. Then 2 climbs only one level and gets stuck under 6, so the top isn&rsquo;t the smallest.</>}
        />

        <Worked
          n={4}
          verify="6, 8"
          title="Where can it be?"
          technique="count how many smaller numbers a place needs above it"
          given={<>A min-heap holds 15 different numbers, so four full levels. In how many places could the third smallest be? And the largest?</>}
          read={<>It isn&rsquo;t about one heap. It asks which places are possible across all of them.</>}
          plan={<>A number has only smaller ones above it. So the third smallest can have at most two above, and the largest can have none below.</>}
          parts={[
            {
              title: <>The third smallest</>,
              steps: [
                { do: <>Every number above it is smaller. There are only two smaller numbers, so at most two may stand above it.</> },
                { do: <>It can’t be at the top, since the smallest is there. One step down there are 2 places, with one number above. Two steps down there are 4 places, with two numbers above.</> },
                { do: <>Three steps down, three numbers would stand above it. That’s too many.</>, math: r`2 + 4 = 6` },
              ],
              so: <>6 places</>,
            },
            {
              title: <>The largest</>,
              steps: [
                { do: <>Below it there can’t be anything, because everything below is larger. So it’s in a place without children.</> },
                { do: <>With four full levels, these are the places of the last level.</>, math: r`2^3 = 8` },
              ],
              so: <>8 places</>,
            },
          ]}
          answer={<>6 places for the third smallest, 8 for the largest.</>}
          check={<>Try the second smallest: at most one above it, so 2 places. The top&rsquo;s two children, as expected.</>}
          trap={<>Answering &ldquo;index 2&rdquo;, as if the list were sorted.</>}
        />

        <Proof title="building takes fewer swaps than there are items" color={IRIS}>
          <p>
            Take a full tree of height <M>h</M>, so <M>{r`n = 2^{h+1} - 1`}</M>. An item with <M>j</M> levels below it sinks at most <M>j</M> places, and there are{" "}
            <M>{r`2^{h-j}`}</M> such items: one with <M>h</M> levels below, two with <M>{r`h-1`}</M>, and so on. The total is at most
          </p>
          <MathBlock>{r`S = \sum_{j=1}^{h} j\,2^{h-j} = 2^{h-1} + 2\cdot 2^{h-2} + 3\cdot 2^{h-3} + \cdots + h.`}</MathBlock>
          <p>Double it, and subtract the original. Everything lines up one place over:</p>
          <MathBlock>{r`2S - S = \left(2^h + 2^{h-1} + \cdots + 2\right) - h = 2^{h+1} - 2 - h.`}</MathBlock>
          <p>
            So <M>{r`S = n - (h + 1)`}</M>, which is less than <M>n</M>. Each swap costs at most two comparisons, so building is <M>{r`\Theta(n)`}</M>. (At least{" "}
            <M>n</M> steps are needed only to look at everything.) If the last level isn&rsquo;t full, round <M>n</M> up to the next full tree. That less than doubles it,
            so it&rsquo;s still linear.
          </p>
          <p>
            Adding one at a time reverses the picture. An item now pays for the levels <em>above</em> it, and half the items are at the bottom with{" "}
            <M>h</M> levels above. If the numbers arrive largest first, every one climbs to the top. That&rsquo;s at least{" "}
            <M>{r`\tfrac n2 h`}</M> swaps, so <M>{r`\Theta(n\log n)`}</M>.
          </p>
          <p>
            Could taking the smallest be made linear in total too? No. Then building and taking everything would sort <M>n</M> numbers in linear time, and no method that
            only compares can do that.
          </p>
        </Proof>

        <h2>What the third band is testing</h2>
        <p>
          You could draw every heap and trace every swap. Don&rsquo;t. Ask which places are possible, or what is still true after each round. The top is forced, a path only goes
          one way, and most items sit near the bottom. One of those three settles each problem.
        </p>
        <Practice accent={IRIS} problems={HEAP_PROBLEMS} />

        <PrevNext
          prev={{ href: "/learn/programming-and-algorithms/binary-search-trees", label: "Binary search trees" }}
          next={{ href: "/learn/programming-and-algorithms/hash-tables", label: "Hash tables" }}
        />
        <p style={{ fontSize: 13.5, color: "var(--muted)" }}>
          Keeping the k best of many is what a <Link href="/learn/k-nearest-neighbors/the-algorithm-end-to-end" style={link}>nearest-neighbour search</Link> does for
          every prediction, and a small heap is how.
        </p>
      </div>
    </article>
  );
}

const cell: React.CSSProperties = { textAlign: "left", padding: "9px 18px 9px 0", verticalAlign: "top", lineHeight: 1.6 };
const row: React.CSSProperties = { borderBottom: "1px solid var(--border)" };

const tShow = `2(5(9,6),3(7,4))`;

const w2 = `2(7(9(12,11),8),4(10,5))`;

const w3 = `def down(a, i):
    n, swaps = len(a), 0
    while 2 * i + 1 < n:
        k = 2 * i + 1
        if k + 1 < n and a[k + 1] < a[k]:
            k += 1
        if a[i] <= a[k]:
            break
        a[i], a[k] = a[k], a[i]
        i, swaps = k, swaps + 1
    return swaps

a = [9, 6, 7, 3, 5, 2, 8]
total = 0
for i in range(len(a) // 2 - 1, -1, -1):
    total += down(a, i)
print(total, *a)`;

const codeBuild = `import heapq

def up(a, i):                       # after adding at index i
    swaps = 0
    while i > 0 and a[i] < a[(i - 1) // 2]:
        a[i], a[(i - 1) // 2] = a[(i - 1) // 2], a[i]
        i, swaps = (i - 1) // 2, swaps + 1
    return swaps

def down(a, i):                     # after changing the item at index i
    swaps = 0
    while 2 * i + 1 < len(a):
        k = 2 * i + 1
        if k + 1 < len(a) and a[k + 1] < a[k]:
            k += 1                  # the smaller child
        if a[i] <= a[k]:
            break
        a[i], a[k] = a[k], a[i]
        i, swaps = k, swaps + 1
    return swaps

for n in (10, 1000, 100_000):       # the hardest order for adding: largest first
    numbers = list(range(n, 0, -1))
    one, adding = [], 0
    for x in numbers:
        one.append(x)
        adding += up(one, len(one) - 1)
    whole = numbers[:]
    building = sum(down(whole, i) for i in range(n // 2 - 1, -1, -1))
    print(f"{n:>7,} items: {adding:>9,} swaps by adding, {building:>6,} by building")

h = [7, 2, 9, 4, 1, 8]
heapq.heapify(h)                    # the library does the same, in place
print("as a heap:", h)
print("taken out:", [heapq.heappop(h) for _ in range(6)])`;

const outBuild = `     10 items:        19 swaps by adding,      8 by building
  1,000 items:     7,987 swaps by adding,    992 by building
100,000 items: 1,468,946 swaps by adding, 99,990 by building
as a heap: [1, 2, 8, 4, 7, 9]
taken out: [1, 2, 4, 7, 8, 9]`;
