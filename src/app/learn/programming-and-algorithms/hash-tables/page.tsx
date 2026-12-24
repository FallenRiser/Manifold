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
import { ProbeLab } from "@/components/labs/ProbeLab";
import { PYTHON_SETUP } from "@/lib/runtimeSetup";
import { HASH_PROBLEMS } from "@/content/algorithms/hashing";

export const metadata = {
  title: "Hash tables — Manifold",
  description:
    "Turn a key into its own address and stop searching. What to do when two keys want the same slot, why clusters grow, how many looks a nearly full table costs, and why deleting needs care. With a lab, four worked examples and fourteen problems.",
};

const SKY = "var(--c-metrics)";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const r = String.raw;

export default function HashTablesPage() {
  return (
    <article>
      <LessonHeader
        chips={[{ label: "Structures", color: SKY }, { label: "Core idea", color: SKY }]}
        time="about 45 minutes, and the practice is most of it"
        title={<>Hash tables</>}
        intro={<>You hand in ticket 417 and the attendant walks straight to hook 417. No searching. Now the tickets have nine digits, and there are still only 1,000
          hooks. What then?</>}
      />

      <div className="lesson">
        <h2>Work out the address, don&rsquo;t look for it</h2>
        <p>
          Hang the coat on the hook given by the last three digits. Anyone holding the ticket can work that out again and walk to the same hook. That&rsquo;s a{" "}
          <strong>hash table</strong>: a row of <M>m</M> slots, and a <strong>hash function</strong> that turns a key into a slot number. The one you&rsquo;ll meet on paper is the
          remainder:
        </p>
        <MathBlock>{r`h(k) = k \bmod m`}</MathBlock>
        <p>
          Storing a key and finding it again are the same short calculation, whether the table holds ten keys or ten million. Python&rsquo;s sets and dictionaries work this way.
        </p>

        <h2>Sooner or later two keys want the same slot</h2>
        <p>Tickets 100,000,417 and 200,000,417 both point to hook 417. That&rsquo;s a <strong>collision</strong>, and there are two ways to live with it:</p>
        <ul>
          <li><strong>Chaining.</strong> Every slot holds a small list, and keys that collide share it.</li>
          <li><strong>Open addressing.</strong> One key per slot. If it&rsquo;s taken, try another by a fixed rule. The simplest rule is{" "}
            <strong>linear probing</strong>: take the next slot, wrapping round at the end.</li>
        </ul>
        <p>
          To find a key you repeat the same looks in the same order. Stop when you see it. Stop as well when you reach a <em>free</em> slot, because the key would have been put
          there.
        </p>
        <p>
          How bad it gets depends on one number, the <strong>load factor</strong>: <M>n</M> keys in <M>m</M> slots give <M>{r`\alpha = n/m`}</M>. With chaining that&rsquo;s the
          average length of a list, and it can pass 1.
        </p>

        <PredictPrompt
          accent={SKY}
          prompt={<>An open-addressing table has 100 slots, and 90 are full. Suppose every look is equally likely to land anywhere. About how many looks does the next key
            need?</>}
          options={["about 2", "about 10", "about 45", "about 90"]}
          nudge="Locked in. The lab’s table is smaller. Fill it and watch the looks go up."
        />

        <LabFrame
          accent={SKY}
          tryThis={<>Put in all nine keys with &ldquo;next slot&rdquo;. Then switch to the keys that want the same slots, and compare the three rules.</>}
          insight={<>With mixed keys the rules hardly differ in a table this small. With keys that want the same slots, &ldquo;next slot&rdquo; builds one long block, and every newcomer
            that touches it has to walk to its end and makes it longer. The other two rules jump out of the crowd.</>}
        >
          <ProbeLab accent={SKY} />
        </LabFrame>

        <h2>Why a block of full slots keeps growing</h2>
        <CellRow cells={slots(tBlock)} size={30} max={390} label="Ten slots. 2, 3, 4 and 7 are full" />
        <p style={{ marginTop: 14 }}>
          Under linear probing, a key that hashes to 2, 3, 4 <em>or</em> 5 ends up in slot 5 here. That&rsquo;s a chance of 4 in 10, where a lonely free slot gets 1 in 10. A block of{" "}
          <M>c</M> full slots catches the next key with probability <M>{r`(c + 1)/m`}</M>, and then it&rsquo;s bigger still. This is called <strong>clustering</strong>. Two rules that
          avoid it:
        </p>
        <ul>
          <li><strong>Quadratic probing</strong> tries <M>{r`h`}</M>, <M>{r`h + 1`}</M>, <M>{r`h + 4`}</M>, <M>{r`h + 9`}</M>, and so on. Keys with the same first slot still follow each other, and it
            may miss free slots. (If <M>m</M> is prime and the table is less than half full, it always finds one.)</li>
          <li><strong>Double hashing</strong> gives each key its own step, from a second hash function. The step must share no factor with <M>m</M>, or some slots are never
            tried.</li>
        </ul>

        <h2>How full is too full?</h2>
        <p>
          If each look landed on any slot with equal chance, a fraction <M>{r`1 - \alpha`}</M> would succeed, so you&rsquo;d need about <M>{r`\frac{1}{1 - \alpha}`}</M> looks to insert a key, or to
          find out that one is missing. That&rsquo;s 2 looks at half full, 4 at three quarters and 10 at nine tenths. Double hashing gets very close to it. Linear probing
          doesn&rsquo;t:
        </p>
        <CodeBlock setup={PYTHON_SETUP} fromScratch={codeLoad} />
        <CodeOutput>{outLoad}</CodeOutput>
        <p>
          So real tables never get that full. They move everything into a bigger table first, usually twice the size. That one insert is slow, but it happens so rarely that the average stays
          constant.
        </p>
        <div style={{ overflowX: "auto", margin: "1.2rem 0" }}>
          <table style={{ borderCollapse: "collapse", fontSize: 14.5, minWidth: 460 }}>
            <thead>
              <tr style={{ borderBottom: "2px solid var(--border-strong)" }}><th style={cell}>Job</th><th style={cell}>Average</th><th style={cell}>Worst case</th></tr>
            </thead>
            <tbody>
              <tr style={row}><td style={cell}>add, find or delete a key</td><td style={cell}><M>{r`\Theta(1)`}</M></td><td style={cell}><M>{r`\Theta(n)`}</M>, when they all collide</td></tr>
              <tr><td style={cell}>smallest key, next key, keys in a range</td><td style={cell}><M>{r`\Theta(n)`}</M></td><td style={cell}><M>{r`\Theta(n)`}</M>, since order is lost</td></tr>
            </tbody>
          </table>
        </div>

        <Callout color={SKY} title="Deleting leaves a marker, not a hole">
          <p style={{ marginBottom: 0 }}>
            With open addressing, a free slot tells a search to give up. So if you empty a slot in the middle of a block, keys stored beyond it can&rsquo;t be found any more, though
            they&rsquo;re still there. Leave a &ldquo;deleted&rdquo; marker instead. Searches walk past it, and a new key may take the place. Chaining doesn&rsquo;t have this problem.
          </p>
        </Callout>

        <h2>All the structures, side by side</h2>
        <p>
          That&rsquo;s the last structure in this chapter. Choosing between them comes down to one question: which job has to be quick? Each row is quick at something and pays for it somewhere else.
        </p>
        <div style={{ overflowX: "auto", margin: "1.2rem 0" }}>
          <table style={{ borderCollapse: "collapse", fontSize: 14.5, minWidth: 640 }}>
            <thead>
              <tr style={{ borderBottom: "2px solid var(--border-strong)" }}>{["Structure", "Add", "Find a given key", "Take out", "Choose it for"].map((x) => <th key={x} style={cell}>{x}</th>)}</tr>
            </thead>
            <tbody>
              {STRUCTURES.map(([name, add, find, take, why], i) => (
                <tr key={name} style={i < STRUCTURES.length - 1 ? row : undefined}>
                  <td style={cell}>{name}</td><td style={cell}><M>{add}</M></td><td style={cell}><M>{find}</M></td><td style={cell}><M>{take[0]}</M>{take[1]}</td><td style={cell}>{why}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <h2>Four worked examples</h2>

        <Worked
          n={1}
          verify="7, 13"
          title="Filling a table by hand"
          technique="write down the first slot of each key before you place anything"
          given={<>The keys 43, 23, 64, 14, 33 go into an empty table of 10 slots, in that order, with <M>{r`h(k) = k \bmod 10`}</M> and linear probing. Where does 33 end up? And how many looks are
            needed altogether, counting the free slot each key lands in?</>}
          read={<>One table, one pass. The count is the length of all five walks.</>}
          plan={<>First slots: 3, 3, 4, 4, 3. Then place them in order, moving right from a full slot.</>}
          steps={[
            { why: <>43 goes to 3. One look.</> },
            { why: <>23 finds 3 full and takes 4. Two looks.</> },
            { why: <>64 finds 4 full and takes 5. Two looks.</> },
            { why: <>14 passes 4 and 5 and takes 6. Three looks.</> },
            { why: <>33 passes 3, 4, 5 and 6 and takes 7. Five looks.</> },
          ]}
          answer={<>33 is in slot 7, after 13 looks in all.</>}
          check={<>The full slots are 3 to 7, which add to 25. The first slots add to 17. So the keys moved 8 places in all, and <M>{r`8 + 5 = 13`}</M> looks.</>}
          trap={<>Counting only the full slots a key bumps into. The look at the free slot counts too, unless the question says otherwise.</>}
        />

        <Worked
          n={2}
          verify="3, 5"
          title="The hole that hides three keys"
          technique="for every key left, retrace its walk and see if it crosses the hole"
          given={<>In the table you&rsquo;ve just filled, somebody deletes 23 by emptying its slot. 
            <CellRow cells={slots(tHole)} size={30} max={390} label="Ten slots with 43 in slot 3, 64 in 5, 14 in 6 and 33 in 7. Slot 4 is free" />
            <span style={{ display: "block", height: 8 }} />How many of the four remaining keys can no longer be found? If a marker had been left instead, how many looks would finding 33 take?</>}
          read={<>All four are still in the table. The question is which walks reach them.</>}
          plan={<>Walk from each key&rsquo;s first slot and stop at the first free one, which is now slot 4.</>}
          steps={[
            { why: <>43 starts at 3 and is found at once.</> },
            { why: <>64 and 14 both start at 4. It&rsquo;s free, so the search gives up. Lost.</> },
            { why: <>33 starts at 3, moves to 4, and gives up. Lost.</> },
            { why: <>With a marker in slot 4, the walk for 33 goes 3, 4, 5, 6, 7.</> },
          ]}
          answer={<>3 keys are lost. With a marker, 33 takes 5 looks.</>}
          check={<>Any key whose walk crossed slot 4 on the way in is in danger. That&rsquo;s everything stored after 23, and only those.</>}
          trap={<>Thinking that deleting one key affects one key.</>}
        />

        <Worked
          n={3}
          verify="4, 2, 3"
          title="Reading code with chains"
          technique="draw the slots as short lists"
          given={<>What three numbers are printed? <Snippet>{w3}</Snippet></>}
          read={<>Each slot is a list. The last line asks for the longest one, how many are empty, and at which look 22 is found.</>}
          plan={<>Write each key into the list for its remainder, in the order they arrive.</>}
          steps={[
            { why: <>Remainder 0: 15. Remainder 2: 12, 7, 22, 2. Remainder 4: 9, 14.</> },
            { why: <>The longest has 4 keys. Slots 1 and 3 are empty, so 2 are.</> },
            { why: <>22 is third in its list.</> },
          ]}
          answer={<>4 2 3</>}
          check={<><M>{r`1 + 4 + 2 = 7`}</M> keys, so none is missing.</>}
          trap={<>Expecting the longest list to be near the load factor, <M>{r`7/5 = 1.4`}</M>. That&rsquo;s the average, and a single list can be much longer.</>}
        />

        <Worked
          n={4}
          verify="0.4, 0.2, 1.7"
          title="Where will the next key go?"
          technique="follow every possible first slot to where it ends"
          given={<>Back to the table with slots 2, 3, 4 and 7 full out of 10. The next key is equally likely to hash to any slot. With linear probing, what is the probability that it ends in slot
            5? In slot 8? And what is the expected number of looks?</>}
          read={<>There are only ten equally likely starts, so list them.</>}
          plan={<>For each start, find the first free slot at or after it, and count the looks.</>}
          steps={[
            { math: r`\text{starts } 2, 3, 4, 5 \to 5, \qquad \text{starts } 7, 8 \to 8`, why: <>That&rsquo;s 4 starts out of 10, and 2 out of 10.</> },
            { math: r`1, 1, 4, 3, 2, 1, 1, 2, 1, 1`, why: <>The looks for starts 0 to 9.</> },
            { math: r`17/10 = 1.7`, why: <>Their average.</> },
          ]}
          answer={<>0.4, 0.2 and 1.7 looks.</>}
          check={<>With evenly spread looks the formula gives <M>{r`1/(1 - 0.4) \approx 1.67`}</M>. A little more than that is right, because the full slots stand together.</>}
          trap={<>Answering 1/6 because six slots are free. The <em>first</em> slot is spread evenly, not the last.</>}
        />

        <Proof title="where 1/(1 − α) comes from" color={SKY}>
          <p>
            Put <M>n</M> keys in <M>m</M> slots, and let the looks for a new key visit the slots in a random order. Let <M>X</M> be the number of looks until the first free slot. It takes more than{" "}
            <M>i</M> looks exactly when the first <M>i</M> slots are all full:
          </p>
          <MathBlock>{r`P(X > i) = \frac{n}{m}\cdot\frac{n-1}{m-1}\cdots\frac{n-i+1}{m-i+1} \;\le\; \left(\frac nm\right)^i = \alpha^i.`}</MathBlock>
          <p>
            Each factor is at most the first, because taking one from the top and the bottom makes a fraction below 1 smaller. Now use the fact that an expected count is the sum of the chances of
            getting past 0, 1, 2, …:
          </p>
          <MathBlock>{r`E[X] = \sum_{i \ge 0} P(X > i) \;\le\; 1 + \alpha + \alpha^2 + \cdots = \frac{1}{1 - \alpha}.`}</MathBlock>
          <p>
            <strong>The exact value</strong> needs no sum. Line up all <M>m</M> slots in the random order. The <M>{r`m - n`}</M> free ones cut the <M>n</M> full ones into{" "}
            <M>{r`m - n + 1`}</M> groups, and by symmetry each group has the same expected size. The group in front of the first free slot is one of them, so
          </p>
          <MathBlock>{r`E[X] = 1 + \frac{n}{m - n + 1} = \frac{m + 1}{m - n + 1}.`}</MathBlock>
          <p>With 90 of 100 slots full that&rsquo;s <M>{r`101/11 \approx 9.2`}</M>, just under the limit of 10.</p>
        </Proof>

        <Quiz
          title="Checkpoint · structures"
          accent={SKY}
          questions={[
            { q: <>You&rsquo;re checking brackets and need the one that was opened last and isn&rsquo;t closed yet. What do you keep them in?</>, options: ["a queue", "a stack", "a heap"], answer: 1, explain: <>Last in, first out. A queue would hand you the oldest bracket, and a heap the smallest thing, whatever that means for brackets.</> },
            { q: <>Orders keep arriving, and you often want every order between 10 and 20 euros, from cheap to dear. Which fits best?</>, options: ["a hash table", "a heap", "a balanced search tree"], answer: 2, explain: <>A search tree keeps the order and can skip whole branches outside the range. Hashing scatters the prices, and a heap only knows the cheapest.</> },
            { q: <>A binary tree has 20 leaves. How many of its nodes have two children?</>, options: ["19", "20", "it depends on the shape"], answer: 0, explain: <>Always one fewer than the leaves. Nodes with a single child can be added anywhere without changing either count.</> },
          ]}
        />

        <h2>What the third band is testing</h2>
        <p>
          Filling in tables until something shows up is the trap. Ask what doesn&rsquo;t depend on the details: which keys must have come first, how many pairs there are, which slots end up full.
          Then a small count settles it.
        </p>
        <Practice accent={SKY} problems={HASH_PROBLEMS} />

        <PrevNext
          prev={{ href: "/learn/programming-and-algorithms/heaps", label: <>← Heaps</> }}
          next={{ href: "/learn/programming-and-algorithms/linear-and-binary-search", label: <>Next up · Linear and binary search →</> }}
        />
        <p style={{ fontSize: 13.5, color: "var(--muted)" }}>
          A <Link href="/learn/naive-bayes/naive-bayes-for-text" style={link}>text classifier that counts words</Link> does one table update for every word it reads. That&rsquo;s why training it is so
          fast.
        </p>
      </div>
    </article>
  );
}

const cell: React.CSSProperties = { textAlign: "left", padding: "9px 18px 9px 0", verticalAlign: "top", lineHeight: 1.6 };
const row: React.CSSProperties = { borderBottom: "1px solid var(--border)" };
const lg = r`\log n`;
const STRUCTURES: [string, string, string, [string, string], string][] = [
  ["Stack", "1", "n", ["1", ", the newest"], "last in, first out"],
  ["Queue", "1", "n", ["1", ", the oldest"], "first in, first out"],
  ["Linked list", "1", "n", ["1", ", once you’re there"], "splicing in the middle"],
  ["Sorted list", "n", lg, ["n", ""], "jumping to the k-th smallest"],
  ["Balanced search tree", lg, lg, [lg, ""], "order and ranges, while keys come and go"],
  ["Heap", lg, "n", [lg, ", the smallest"], "always knowing who’s next"],
  ["Hash table (average)", "1", "1", ["1", ""], "finding by key, when order doesn’t matter"],
];
const slots = (s: string) => s.split(" ").map((v) => (v === "." ? null : v));

const tBlock = `. . 42 13 33 . . 7 . .`;
const tHole = `. . . 43 . 64 14 33 . .`;

const w3 = `m = 5
slots = [[] for _ in range(m)]
for k in [12, 7, 22, 9, 15, 2, 14]:
    slots[k % m].append(k)
print(max(len(s) for s in slots), sum(s == [] for s in slots), slots[2].index(22) + 1)`;

const codeLoad = `from random import random, seed

m = 10007                                   # slots, a prime number
def look(k, table, rule):
    "how many looks until a free slot, and which slot it is"
    s, n = k % m, 1
    step = 1 if rule == "next slot" else 1 + k % (m - 2)
    while table[s] is not None:
        s, n = (s + step) % m, n + 1
    return n, s

seed(0)
new_key = lambda: int(random() * 1e9)
tables = {"second hash": [None] * m, "next slot": [None] * m}
keys = 0
print("how full   1/(1 - full)   second hash   next slot")
for full in (0.5, 0.75, 0.9):
    while keys < full * m:
        k = new_key()
        for rule, t in tables.items():
            t[look(k, t, rule)[1]] = k
        keys += 1
    tries = [new_key() for _ in range(5000)]
    second, linear = (sum(look(k, t, rule)[0] for k in tries) / 5000 for rule, t in tables.items())
    print(f"{full:>8.0%} {1 / (1 - full):>14.1f} {second:>13.1f} {linear:>11.1f}")`;

const outLoad = `how full   1/(1 - full)   second hash   next slot
     50%            2.0           2.0         2.6
     75%            4.0           3.9         9.5
     90%           10.0          10.0        51.6`;
