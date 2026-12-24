import Link from "next/link";
import { LessonHeader, Callout, Proof, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { PredictPrompt } from "@/components/PredictPrompt";
import { Worked } from "@/components/Worked";
import { Practice } from "@/components/Practice";
import { Fds, RowTable } from "@/components/dbDraw";
import { KeyHuntLab } from "@/components/labs/KeyHuntLab";
import { DEPEND_SETUP } from "@/lib/runtimeSetup";
import { CANDIDATE_KEY_PROBLEMS } from "@/content/databases/candidateKeys";

export const metadata = {
  title: "Finding every key — Manifold",
  description:
    "Find all candidate keys of a table from its dependencies, and know that none is missing. Three kinds of columns, building keys by size, the swap that turns one key into the next, prime columns, counting superkeys, and what happens to the keys when rules are added, tables joined or columns left out. A lab, four worked examples and a graded problem set.",
};

const SKY = "var(--c-metrics)";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };

export default function FindingKeysPage() {
  return (
    <article>
      <LessonHeader
        chips={[{ label: "Databases", color: SKY }, { label: "Core idea", color: SKY }]}
        time="about 55 minutes, and the practice is most of it"
        title={<>Finding every key</>}
        intro={<>A table has ten columns and eight rules. There are 1,023 sets of columns that might be a key. You need all the real ones, and you have a pencil. Where do you start?</>}
      />

      <div className="lesson">
        <h2>Three kinds of columns</h2>
        <p>
          A delivery firm keeps one table of its trips. A van drives one route in a shift. Each route has its own driver. A driver takes one van in a shift. And each van belongs to one garage.
        </p>
        <RowTable name="Trip" cols="shift van route driver garage" rows="mon V1 north Kim Leeds | mon V2 south Lou York | tue V1 south Lou Leeds | tue V2 north Kim York | wed V1 north Kim Leeds | wed V3 south Lou Leeds" />
        <Fds block>{"shift van -> route, route -> driver, driver shift -> van, van -> garage"}</Fds>
        <p>
          Remember what a candidate key is: a set of columns whose <Link href="/learn/databases/functional-dependencies" style={link}>closure</Link> is everything, and that stops working when you take any
          column away. On this page, &ldquo;key&rdquo; always means candidate key. To find them, look at where each column stands in the rules:
        </p>
        <ul>
          <li>
            <strong>On no right side</strong>: shift. No rule will ever give it to you, so you have to bring it. It&rsquo;s in <em>every</em> key. A column that appears in no rule at all belongs here too, and it&rsquo;s
            the one people forget.
          </li>
          <li><strong>Only on right sides</strong>: garage. It never helps a rule to fire, so the others get along without it. And once you have them, a rule gives it to you. It&rsquo;s in <em>no</em> key.</li>
          <li><strong>On both sides</strong>: van, route and driver. Each may be in a key or not. These are the ones to try.</li>
        </ul>
        <p>
          One thing first: if a rule has a column on both of its own sides, as in <Fds>{"AB -> BC"}</Fds>, strike it out on the right. It says nothing there.
        </p>

        <h2>Bring what you must, then add as little as you can</h2>
        <ol>
          <li>Take the columns that are in every key, and work out their closure. If it&rsquo;s everything, that&rsquo;s the only key. Any other would have to contain it, and then it could be shortened.</li>
          <li>If not, add one column of the third kind, each in turn. Then two of them, then three. Whenever the closure is everything, you have a key.</li>
          <li>Skip each set that contains a key you&rsquo;ve found. It reaches everything too, but it isn&rsquo;t minimal.</li>
        </ol>
        <p>
          For the trips, shift alone gives nothing new. Add van, and you get route, driver and garage. Add route instead, and you get driver, then van. Add driver, and you get van, then route. So there are three keys:
          shift with van, shift with route, and shift with driver. Every larger set contains one of them, so you can stop.
        </p>
        <p>
          Why go by size? Because then every hit is minimal. If you could shorten it, you&rsquo;d have found the shorter one earlier, and skipped this one. And if every column is on some right side, there&rsquo;s nothing you
          must bring. Then you start with single columns.
        </p>

        <PredictPrompt
          accent={SKY}
          prompt={<>Four columns, and the rules <Fds>{"A -> CD, C -> B, BD -> A"}</Fds>. A reaches everything alone. Is it the only candidate key?</>}
          options={["Yes, nothing beats a single column", "No, there's one more", "No, there are two more", "No, there are three more"]}
          nudge="Locked in. The lab opens with these rules, and A is on your list already. Hunt for others."
        />

        <LabFrame
          accent={SKY}
          tryThis={<>Build sets until you think your list is complete, and only then ask. In each table, try to build a superkey that isn&rsquo;t a candidate key. And in the third table, is the column in
            the middle group in any key?</>}
          insight={<>BD and CD are keys next to A, though they&rsquo;re longer. Neither contains A, and neither can be shortened. And &ldquo;on both sides&rdquo; only means maybe: in the third table C is there, but A and B do
            everything without it.</>}
        >
          <KeyHuntLab />
        </LabFrame>

        <Callout color={SKY} title={<>&ldquo;Minimal&rdquo; doesn&rsquo;t mean &ldquo;smallest&rdquo;</>}>
          <p style={{ marginBottom: 0 }}>
            A candidate key is a set from which nothing can go. It doesn&rsquo;t have to be as short as the shortest one. So don&rsquo;t stop at the first size that works. What you may skip is only this: sets that{" "}
            <em>contain</em> a key.
          </p>
        </Callout>

        <h2>From one key to the next: the swap</h2>
        <p>
          Going through the sizes takes long when there are many columns. There&rsquo;s a faster way, and it starts from a single key. Take a key K, and a rule X → Y whose right side has a column of K. Take Y
          out of K and put X in. The rule gives Y back, so the new set reaches everything again. Shorten it as far as you can. If it isn&rsquo;t on your list, you&rsquo;ve found another key.
        </p>
        <p>Start with shift and van:</p>
        <ul>
          <li>The rule <Fds>{"driver shift -> van"}</Fds> gives van. Swap van for driver and shift: you get driver with shift, a new key.</li>
          <li>In that key, <Fds>{"route -> driver"}</Fds> gives driver. Swap: route with shift, another new key.</li>
          <li>In that one, <Fds>{"shift van -> route"}</Fds> gives route. Swap: shift with van. You have that already.</li>
        </ul>
        <p>
          No swap leads to anything new, so <strong>the list is complete</strong>. That&rsquo;s a real proof and not only a good sign. You&rsquo;ll find the argument further down.
        </p>
        <p>
          The swap also shows that the first kind of column is exact. If some rule gives a column of your key, you can swap it out and get a key without it. So a column is in every key <em>exactly</em> if it&rsquo;s on no right side. And
          there&rsquo;s only one key exactly if these columns reach everything.
        </p>

        <h2>Prime columns, and what they&rsquo;re for</h2>
        <p>
          A column is <strong>prime</strong> if it&rsquo;s in at least one candidate key. Shift, van, route and driver are prime, and garage isn&rsquo;t. On the next page, a rule with a prime column on its right side is forgiven where
          another rule isn&rsquo;t. So a key you&rsquo;ve overlooked can turn a prime column into a non-prime one, and your verdict on the whole table is wrong. That&rsquo;s why you need every key.
        </p>
        <p>
          <strong>Superkeys</strong> are all the sets that contain at least one key. Count them{" "}
          <Link href="/learn/databases/keys-and-null" style={link}>as before</Link>. Here shift has to be in, garage is free, and of the three others at least one must be there: <code>7 × 2 = 14</code>.
        </p>

        <h2>When the rules or the columns change</h2>
        <ul>
          <li><strong>No rules at all.</strong> Every column is one that you must bring. So the only key is the whole table.</li>
          <li><strong>A ring</strong>, <Fds>{"A -> B, B -> C, C -> A"}</Fds>. Each column reaches the others, so each is a key alone.</li>
          <li>
            <strong>As many keys as possible.</strong> No key contains another, so there are never more than there are sets of the middle size. That&rsquo;s 6 for 4 columns and 10 for 5 (
            <Link href="/learn/databases/keys-and-null" style={link}>proof here</Link>). You reach it if the rules say that each set of that size determines everything, and nothing more.
          </li>
          <li><strong>One more rule.</strong> Closures can only grow, so every superkey stays a superkey. But an old key may become too long, and new keys may appear. If you take a rule away, closures can only shrink, and a superkey may stop being one.</li>
          <li>
            <strong>Only some of the columns.</strong> Say you keep a part of the table. Work out closures with <em>all</em> the rules, also through columns that are gone, and ask only whether you reach the part. For shift, driver and
            garage: a driver and a shift give the van, and the van gives the garage. So driver with shift is a key of this part, though van isn&rsquo;t in it.
          </li>
          <li><strong>Two tables joined.</strong> In the join the rules of both tables hold. Put them on one list and start again.</li>
        </ul>
        <CodeBlock setup={DEPEND_SETUP} fromScratch={codeKeys} />
        <CodeOutput>{outKeys}</CodeOutput>
        <p>
          <code>closure</code> is the routine from the last page, and <code>subsets</code> gives every set of columns, smallest first. Both ways find the same three keys.
        </p>

        <h2>Four worked examples</h2>

        <Worked
          n={1}
          accent={SKY}
          verify="1, 3, 8"
          title="Is one key enough?"
          technique="the closure of what you must bring"
          given={
            <>
              A table has the columns A, B, C, D, E and F, and the rules <Fds>{"A -> BC, CD -> E"}</Fds>. How many candidate keys does it have? How many columns does the shortest one have? How many superkeys are there?
            </>
          }
          read={<>Sort the six columns, and see how far the first kind gets you.</>}
          plan={<>Go through the <em>columns</em>, not through the rules. Otherwise you miss a column that no rule mentions.</>}
          steps={[
            { why: <>On a right side: B, C and E. Not on a right side: A, D and F. So every key contains A, D and F.</> },
            { why: <><code>(ADF)⁺</code>: A gives B and C, then C and D give E. With F that&rsquo;s everything. So ADF is the only key, and it has 3 columns.</> },
            { why: <>A superkey contains A, D and F, and B, C and E are free: <code>2 × 2 × 2 = 8</code>.</> },
          ]}
          answer={<>1 key, with 3 columns, and 8 superkeys.</>}
          check={<>C stands on both sides, but it isn&rsquo;t needed, since A brings it. So &ldquo;both sides&rdquo; really only means maybe.</>}
          trap={<>Answering AD. No rule talks about F, so no rule can give it to you.</>}
        />

        <Worked
          n={2}
          accent={SKY}
          verify="3, 2"
          title="Don't stop at the first size"
          technique="by size, skipping what contains a key"
          given={
            <>
              The columns are A, B, C, D and E, and the rules are <Fds>{"AD -> CE, BE -> A, C -> B"}</Fds>. How many candidate keys are there? How many of them have three columns?
            </>
          }
          read={<>All of them, and not only the shortest.</>}
          plan={<>D is on no right side, so it&rsquo;s always in. The others are on both sides. Add one, then two.</>}
          steps={[
            { why: <><code>D⁺ = D</code>. Not enough.</> },
            { why: <>One more. AD gives C and E, then C gives B: a key. BD and DE give nothing. CD gives B, and stops there.</> },
            { why: <>Two more, without A, since AD is a key already. BDE: B and E give A, and then all the rest. A key. CDE: C gives B, and you&rsquo;re at BDE. A key.</> },
            { why: <>BCD reaches only itself. And BCDE contains a key, so you skip it.</> },
            { why: <>That&rsquo;s AD, BDE and CDE: 3 keys, and 2 of them have three columns.</> },
          ]}
          answer={<>3 keys, 2 of them with three columns.</>}
          check={<>By swapping: in AD, the rule BE → A turns A into B and E, which gives BDE. There, C → B turns B into C: CDE. From both of them, AD → CE leads back to AD. Nothing new, so the list is complete.</>}
          trap={<>Being done after AD, because the shortest key has two columns.</>}
        />

        <Worked
          n={3}
          accent={SKY}
          verify="3, 1, 22"
          title="Keys, prime columns, superkeys"
          technique="swap until nothing new comes, then count"
          given={
            <>
              The columns are A, B, C, D and E, and the rules are <Fds>{"A -> CDE, DE -> B, BE -> A"}</Fds>. How many candidate keys are there? How many columns aren&rsquo;t prime? How many superkeys are there?
            </>
          }
          read={<>Three questions, and the second and third are easy once you&rsquo;ve got all the keys.</>}
          plan={<>Every column is on some right side, so there&rsquo;s nothing you must bring. Look for one key among the single columns, and swap from there.</>}
          steps={[
            { why: <><code>A⁺</code>: A gives C, D and E, then D and E give B. So A is a key.</> },
            { why: <>BE → A gives A. Swap A for B and E: BE. Neither B nor E gives anything alone, so BE is a key.</> },
            { why: <>DE → B gives B. In BE, swap B for D and E: DE. Neither D nor E gives anything alone. A key.</> },
            { why: <>A → CDE gives D and E. In DE, both go and A comes in: A again. In BE only the E goes: AB, which contains A. Nothing new, so it&rsquo;s 3 keys: A, BE and DE.</> },
            { why: <>C is only on a right side and in no key. The other four are prime. So 1 column isn&rsquo;t.</> },
            { why: <>Superkeys: with A, the other four are free: 16. Without A, you need E, and B or D or both, and C is free: <code>3 × 2 = 6</code>. Together 22.</> },
          ]}
          answer={<>3 keys, 1 column that isn&rsquo;t prime, 22 superkeys.</>}
          check={<>The sets that aren&rsquo;t superkeys have no A. Without E there are 8 of them. With E, but without B and D, there are 2. <code>32 − 10 = 22</code>.</>}
          trap={<>Counting <code>16 + 8 + 8 = 32</code>. But BDE contains two of the keys, and so does ABE. You&rsquo;d count them twice.</>}
        />

        <Worked
          n={4}
          accent={SKY}
          verify="3, 2"
          title="A column has gone, and its rules haven't"
          technique="close with all the rules, then look at the part"
          given={
            <>
              A table has the columns A, B, C and D, and the rules <Fds>{"A -> B, BC -> D, D -> A"}</Fds>. How many candidate keys does it have? Now B is left out, and a table with only A, C and D remains. How many candidate keys does that one
              have?
            </>
          }
          read={<>The rules are about the real world. They don&rsquo;t end because a column isn&rsquo;t stored any more.</>}
          plan={<>For the part, use closures over all four columns, and ask whether A, C and D are in there.</>}
          steps={[
            { why: <>C is on no right side. <code>C⁺ = C</code>. AC gives B and then D. BC gives D and then A. CD gives A and then B. So 3 keys.</> },
            { why: <>For the part, C must be in as well: no rule gives it.</> },
            { why: <>AC still gives D, by way of B. A key. CD gives A. A key. C alone isn&rsquo;t enough, and ACD contains a key.</> },
            { why: <>So 2 keys: AC and CD.</> },
          ]}
          answer={<>3 and 2.</>}
          check={<>Say two rows of the small table agree on A and C. In the big table they came from rows that agree on A, so on B, so on B and C, so on D. They agree everywhere.</>}
          trap={<>Using only D → A, because the other two rules mention B. Then you&rsquo;d find CD and miss AC.</>}
        />

        <Proof title="if no swap gives anything new, no key is missing" color={SKY}>
          <p>
            <strong>A swap gives a superkey.</strong> Let K be a key and X → Y a rule. The set <code>S</code> has all of X, and all of K except what&rsquo;s in Y. From X you get Y. So the closure of S contains K, and with it everything.
          </p>
          <p>
            <strong>And it misses nothing.</strong> Say your list isn&rsquo;t empty, and every swap from a key on the list, with any of the rules, gives a set that contains a key on the list. Suppose there&rsquo;s still a key L that isn&rsquo;t
            on it.
          </p>
          <p>
            L contains no key on the list, because no key contains another. Now add columns to L, one after the other, as long as the set still contains no key on the list. You end with a set M to which you can&rsquo;t add any column
            without getting a key on the list into it. M isn&rsquo;t the whole table, since the whole table contains every key.
          </p>
          <p>
            M contains the key L, so its closure is everything. But M isn&rsquo;t everything. So some rule X → Y adds something to it: X is inside M, and Y isn&rsquo;t. Then M together with Y contains a key K on the list. All
            of K that isn&rsquo;t in Y must lie in M.
          </p>
          <p>
            Now swap: K without Y, together with X. Both parts lie in M. So the whole swapped set lies in M, and it contains a key on the list. Then M contains it too. But M was built to contain none. So L can&rsquo;t exist.
          </p>
        </Proof>

        <h2>What the third band is testing</h2>
        <p>
          Seeing the shape of the rules before you work out a single closure. Which columns are fixed, which fall into groups that don&rsquo;t touch each other, and what does a set look like that gets stuck?
        </p>
        <Practice accent={SKY} problems={CANDIDATE_KEY_PROBLEMS} />

        <PrevNext
          prev={{ href: "/learn/databases/functional-dependencies", label: <>← Functional dependencies</> }}
          next={{ href: "/learn/databases/normal-forms", label: <>Next up · Normal forms →</> }}
        />
        <p style={{ fontSize: 14.5, color: "var(--muted)" }}>
          Where this leads: &ldquo;which columns pin down one row?&rdquo; is the first thing to ask about any new dataset. If you get it wrong, the same customer ends up in training and test. See{" "}
          <Link href="/learn/data-workflow/the-unit-of-analysis" style={link}>the unit of analysis</Link>.
        </p>
      </div>
    </article>
  );
}

const codeKeys = `columns, rules = "ABCD", parse("A -> CD, C -> B, BD -> A")
full = lambda s: closure(s, rules) == columns
inside = lambda small, big: set(small) <= set(big)

# by size: smallest first, and skip whatever contains a key
keys = []
for s in subsets(columns):
    if not any(inside(k, s) for k in keys) and full(s):
        keys.append(s)
print("by size:", keys)

# by swapping: start from one key, and follow every rule
def shorten(s):
    for c in s:
        if full(s.replace(c, "")):
            s = s.replace(c, "")
    return s

found = [shorten(columns)]
for key in found:                                 # the list grows while you walk along it
    for left, right in rules:
        swapped = "".join(sorted(set(key) - set(right) | set(left)))
        if not any(inside(k, swapped) for k in found):
            found.append(shorten(swapped))
print("by swapping:", found)`;

const outKeys = `by size: ['A', 'BD', 'CD']
by swapping: ['CD', 'A', 'BD']`;
