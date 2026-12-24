import Link from "next/link";
import { LessonHeader, Callout, Proof, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { PredictPrompt } from "@/components/PredictPrompt";
import { Snippet } from "@/components/Snippet";
import { Worked } from "@/components/Worked";
import { Practice } from "@/components/Practice";
import { TraceLab } from "@/components/labs/TraceLab";
import { PYTHON_SETUP } from "@/lib/runtimeSetup";
import { COLLECTION_PROBLEMS } from "@/content/algorithms/collections";

export const metadata = {
  title: "Lists, sets and dictionaries — Manifold",
  description:
    "The three containers behind almost every Python program, the handful of operations worth knowing by heart, and a reliable way to trace a loop on paper. With a stepping lab, four worked examples and fourteen problems.",
};

const SKY = "var(--c-metrics)";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };

const OPS: [string, string, string][] = [
  ["v.append(x)", "adds one thing", "[1, 2].append([3]) → [1, 2, [3]]"],
  ["v.extend(w)", "adds each item of w", "[1, 2].extend([3]) → [1, 2, 3]"],
  ["v.insert(i, x)", "puts x at position i, moves the rest right", "[1, 2].insert(0, 9) → [9, 1, 2]"],
  ["v.pop() / v.pop(i)", "removes and returns the last, or the one at i", "[1, 2, 3].pop() → 3"],
  ["v.remove(x)", "deletes the first item equal to x", "[2, 1, 2].remove(2) → [1, 2]"],
  ["v[i:j]", "a new list, from i up to but not including j", "[5, 6, 7, 8][1:3] → [6, 7]"],
  ["v[::-1]", "a new list, reversed", "[1, 2, 3][::-1] → [3, 2, 1]"],
  ["v.sort() / sorted(v)", "sorts in place and returns None / returns a new list", "sorted([2, 1]) → [1, 2]"],
];

export default function CollectionsPage() {
  return (
    <article>
      <LessonHeader
        chips={[{ label: "Reading Python", color: SKY }, { label: "Beginner", color: SKY }]}
        time="about 45 minutes, and the practice is most of it"
        title={<>Lists, sets and dictionaries</>}
        intro={<>A loop runs through a list and deletes every even number it meets. One even number survives. The code looks right, and you
          could stare at it for an hour. A table with one column per name shows you the bug in a minute.</>}
      />

      <div className="lesson">
        <h2>Three containers, three questions</h2>
        <ul>
          <li><strong>List</strong> <code>[3, 1, 3]</code>: <em>what is at position i?</em> Keeps order, allows repeats.</li>
          <li><strong>Set</strong> <code>{"{3, 1}"}</code>: <em>is this in it?</em> No order, no repeats.</li>
          <li><strong>Dictionary</strong> <code>{`{"a": 3}`}</code>: <em>what belongs to this key?</em> Each key once.</li>
        </ul>
        <p>
          Asking a list &ldquo;is this in it?&rdquo; means looking at the items one after another. A set or a dictionary goes almost straight to
          the answer. How it does that is a page of its own, on hash tables.
        </p>

        <h2>The list operations worth knowing by heart</h2>
        <div style={{ overflowX: "auto", margin: "1.2rem 0" }}>
          <table style={{ borderCollapse: "collapse", fontSize: 14, minWidth: 600 }}>
            <tbody>
              {OPS.map(([a, b, c]) => (
                <tr key={a} style={{ borderBottom: "1px solid var(--border)" }}>
                  <td style={cell}><code>{a}</code></td><td style={cell}>{b}</td><td style={cell}><code>{c}</code></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p>
          Two habits prevent most mistakes. A slice <strong>stops before its end</strong>, so <code>v[i:j]</code> has <code>j − i</code> items. And
          anything that changes the list in place <strong>returns <code>None</code></strong>, so <code>v = v.sort()</code> loses your list.
        </p>

        <h2>Sets do logic, dictionaries do counting</h2>
        <p>
          For sets, <code>&amp;</code> is &ldquo;in both&rdquo;, <code>|</code> is &ldquo;in either&rdquo;, <code>-</code> is &ldquo;in the first
          only&rdquo; and <code>^</code> is &ldquo;in exactly one&rdquo;.
        </p>
        <p>
          For dictionaries, the line you&rsquo;ll see everywhere is <code>d[k] = d.get(k, 0) + 1</code>. <code>get</code> looks a key up and gives
          you the second argument if it isn&rsquo;t there, so this counts things without checking first whether you&rsquo;ve seen them.
        </p>
        <CodeBlock setup={PYTHON_SETUP} fromScratch={codeCount} />
        <CodeOutput>{outCount}</CodeOutput>

        <h2>Trace with a table</h2>
        <p>
          To follow a loop, make one column per name and one row per time round. Fill in a row only when the body has finished. Don&rsquo;t keep it
          in your head: you&rsquo;ll be right for three rounds and wrong on the fourth.
        </p>

        <PredictPrompt
          accent={SKY}
          prompt={<>A loop goes over <code>[2, 4, 5, 6]</code> and removes each even number from that same list. What&rsquo;s left?</>}
          options={["[5]", "[4, 5]", "[5, 6]", "[4, 5, 6]"]}
          nudge="Locked in. Step through “Deleting while looping” and watch which value x takes next."
        />

        <LabFrame
          accent={SKY}
          tryThis={<>In &ldquo;Deleting while looping&rdquo;, stop right after the first removal. Which number is in second place now? Then use
            &ldquo;Both sides at once&rdquo; to see what order things happen in.</>}
          insight={<>The loop remembers a position. When 2 is removed, 4 slides into the first place, and the loop moves on to the second. 4 is never
            checked. In <code>a, b = b, a + b</code> the whole right side is worked out with the <em>old</em> values before either name moves, which
            is why no temporary name is needed.</>}
        >
          <TraceLab cases={["remove", "running", "swap"]} accent={SKY} />
        </LabFrame>

        <Callout color={SKY} title="Never resize a list while you loop over it">
          <p style={{ marginBottom: 0 }}>
            Loop over a copy (<code>for x in v[:]</code>), or better, build the list you want: <code>[x for x in v if x % 2]</code>. With a set or a
            dictionary Python notices and stops with an error. With a list it says nothing and gives you the wrong answer.
          </p>
        </Callout>

        <h2>Small things that cost marks and hours</h2>
        <ul>
          <li><code>range(a, b)</code> stops at <code>b − 1</code>. <code>range(5)</code> is 0 to 4, five numbers.</li>
          <li><code>continue</code> skips to the next round. <code>break</code> leaves the loop, and the loop name keeps its last value.</li>
          <li><code>//</code> rounds down, so <code>-7 // 2</code> is −4. <code>%</code> then gives 1.</li>
          <li>0, <code>&quot;&quot;</code>, <code>[]</code>, <code>{"{}"}</code> and <code>None</code> count as false in an <code>if</code>. Everything else is
            true, <code>[0]</code> included.</li>
          <li><code>{"{}"}</code> is an empty dictionary. An empty set is <code>set()</code>.</li>
        </ul>

        <h2>Four worked examples</h2>

        <Worked
          n={1}
          verify="5, 7, 3, 3"
          title="Append, extend, insert"
          technique="write the whole list after every line"
          given={<>What are the four numbers printed? <Snippet>{w1}</Snippet></>}
          read={<>Three calls that look alike. The last line reads positions, so the exact list matters.</>}
          plan={<>One line, one list. Watch for a list ending up inside the list.</>}
          steps={[
            { why: <><code>extend([1, 2])</code> adds two items: <code>[5, 1, 2]</code>.</> },
            { why: <><code>append([3, 4])</code> adds one item, which is a list: <code>[5, 1, 2, [3, 4]]</code>.</> },
            { why: <><code>insert(1, 7)</code> pushes the rest along: <code>[5, 7, 1, 2, [3, 4]]</code>.</> },
            { why: <>Length 5. Position 1 is 7. The last item is <code>[3, 4]</code> and its first entry is 3. The value 2 sits at position 3.</> },
          ]}
          answer={<>5, 7, 3 and 3.</>}
          check={<>Items added: 2, then 1, then 1, to a list that started with 1. That makes 5.</>}
          trap={<>Counting 6, by letting <code>append</code> add two items.</>}
        />

        <Worked
          n={2}
          verify="9, 16"
          title="Skip and stop"
          technique="a row per round; note exactly where each round ends"
          given={<>What are the two numbers printed? <Snippet>{w2}</Snippet></>}
          read={<>Even numbers are skipped. The loop stops at the first odd number whose square passes 50.</>}
          plan={<>Only odd values matter, so list those, with their squares.</>}
          steps={[
            { why: <>1, 3, 5 and 7 have squares 1, 9, 25 and 49. None is over 50, so all are added: 16.</> },
            { why: <>8 is skipped. 9 has square 81, so the loop breaks before adding it.</> },
            { why: <>After the loop, <code>i</code> is still 9.</> },
          ]}
          answer={<>9 and 16.</>}
          check={<>The first four odd numbers add to <code>4² = 16</code>.</>}
          trap={<>Adding 9 as well. The <code>break</code> comes before the sum, so that round never reaches it.</>}
        />

        <Worked
          n={3}
          verify="6, 4, 2, 2"
          title="Counting words"
          technique="dictionary for how many, set for which"
          given={<>What are the four numbers printed? <Snippet>{w3}</Snippet></>}
          read={<>The first two numbers are words and <em>different</em> words.</>}
          plan={<>Fill in the dictionary by hand, then read everything off it.</>}
          steps={[
            { why: <>Six words: to, be, or, not, to, be.</> },
            { why: <>Counts: to 2, be 2, or 1, not 1. Four keys.</> },
            { why: <>Seen more than once: to and be. The largest count is 2.</> },
          ]}
          answer={<>6, 4, 2 and 2.</>}
          check={<>The counts must add up to the number of words: <code>2 + 2 + 1 + 1 = 6</code>.</>}
          trap={<>Taking <code>len(count)</code> for the number of words. A dictionary&rsquo;s length is its number of keys.</>}
        />

        <Worked
          n={4}
          verify="1, 3, 3"
          title="Two pointers closing in"
          technique="in a sorted list, too big means move the right end, too small the left"
          given={<>What are the three numbers printed? <Snippet>{w4}</Snippet></>}
          read={<>It looks for two numbers that add to 16, starting from both ends of a sorted list.</>}
          plan={<>One row per round: <code>i</code>, <code>j</code>, the sum, and which end moves.</>}
          steps={[
            { why: <>Round 1: 2 + 15 = 17, too big, so <code>j</code> goes to 3.</> },
            { why: <>Round 2: 2 + 11 = 13, too small, so <code>i</code> goes to 1.</> },
            { why: <>Round 3: 5 + 11 = 16. Found, and the loop breaks.</> },
          ]}
          answer={<>1, 3 and 3.</>}
          check={<>5 and 11 are the only pair in the list that adds to 16, and they&rsquo;re at positions 1 and 3.</>}
          trap={<>Counting 2 rounds. <code>steps</code> goes up at the top, so the successful round counts too.</>}
        />

        <Proof title="why the two-pointer search can't miss a pair" color={SKY}>
          <p>
            The claim: if some pair adds to the target, the loop finds it. Suppose the pair is at positions <code>p &lt; q</code>. At the start,{" "}
            <code>i ≤ p</code> and <code>j ≥ q</code>. The loop would miss the pair only by moving past one of them.
          </p>
          <p>
            Take the first moment that <code>i</code> is about to leave <code>p</code>. Then <code>j</code> is still at least <code>q</code>, so the sum is{" "}
            <code>v[p] + v[j] ≥ v[p] + v[q]</code>, which is the target. But <code>i</code> only moves when the sum is <em>below</em> the target. So it
            doesn&rsquo;t leave. The same argument, turned round, holds for <code>j</code> and <code>q</code>.
          </p>
          <p>
            Each round moves one end by one, so there are at most <code>n − 1</code> rounds. Trying every pair would take about{" "}
            <code>n²/2</code>. Sorted order is what makes the difference.
          </p>
        </Proof>

        <h2>What the third band is testing</h2>
        <p>
          Nobody wants you to trace 300 rounds. When a loop runs too long to follow, do three rounds and look for a repeat, a known sequence, or
          something the loop can never change.
        </p>
        <Practice accent={SKY} problems={COLLECTION_PROBLEMS} />

        <PrevNext
          prev={{ href: "/learn/programming-and-algorithms/strings-and-slices", label: <>← Strings and slices</> }}
          next={{ href: "/learn/programming-and-algorithms/loops-and-comprehensions", label: <>Next up · Loops, comprehensions and generators →</> }}
        />
        <p style={{ fontSize: 13.5, color: "var(--muted)" }}>
          The choose numbers in problem 13 come from <Link href="/learn/math-foundations/counting" style={link}>counting</Link>.
        </p>
      </div>
    </article>
  );
}

const cell: React.CSSProperties = { textAlign: "left", padding: "8px 16px 8px 0", verticalAlign: "top", lineHeight: 1.55 };

const w1 = `a = [5]
a.extend([1, 2])
a.append([3, 4])
a.insert(1, 7)
print(len(a), a[1], a[-1][0], a.index(2))`;

const w2 = `total = 0
for i in range(1, 12):
    if i % 2 == 0:
        continue
    if i * i > 50:
        break
    total += i
print(i, total)`;

const w3 = `words = "to be or not to be".split()
count = {}
for w in words:
    count[w] = count.get(w, 0) + 1
again = {w for w, c in count.items() if c > 1}
print(len(words), len(count), len(again), max(count.values()))`;

const w4 = `v = [2, 5, 8, 11, 15]
i, j, steps = 0, len(v) - 1, 0
while i < j:
    steps += 1
    s = v[i] + v[j]
    if s == 16:
        break
    if s < 16:
        i += 1
    else:
        j -= 1
print(i, j, steps)`;

const codeCount = `basket = ["apple", "pear", "apple", "fig", "pear", "apple"]

count = {}
for fruit in basket:
    count[fruit] = count.get(fruit, 0) + 1
print(count)

yours, mine = set(basket), {"fig", "plum"}
print("both", sorted(yours & mine), " either", sorted(yours | mine), " only one of us", sorted(yours ^ mine))

v = [5, 6, 7, 8]
print(v[1:3], v[-1], v[::-1], v.sort())`;

const outCount = `{'apple': 3, 'pear': 2, 'fig': 1}
both ['fig']  either ['apple', 'fig', 'pear', 'plum']  only one of us ['apple', 'pear', 'plum']
[6, 7] 8 [8, 7, 6, 5] None`;
