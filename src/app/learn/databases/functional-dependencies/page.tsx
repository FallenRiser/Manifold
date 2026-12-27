import Link from "next/link";
import { LessonHeader, Callout, Proof, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { PredictPrompt } from "@/components/PredictPrompt";
import { Worked } from "@/components/Worked";
import { M } from "@/components/Math";
import { Practice } from "@/components/Practice";
import { Fds, RowTable, Tables } from "@/components/dbDraw";
import { ClosureLab } from "@/components/labs/ClosureLab";
import { DEPEND_SETUP } from "@/lib/runtimeSetup";
import { DEPENDENCY_PROBLEMS } from "@/content/databases/dependencies";

const r = String.raw;
export const metadata = {
  title: "Functional dependencies — Manifold",
  description:
    "What X → Y says, how rows can break it and why they can't prove it, which rules follow from others and which only look as if they did, the closure by hand, equivalent sets, counting what follows, and the minimal cover in three passes. A lab, four worked examples and a graded problem set.",
};

const SKY = "var(--c-metrics)";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const cell: React.CSSProperties = { padding: "7px 14px 7px 0", borderBottom: "1px solid var(--border)" };

export default function DependenciesPage() {
  return (
    <article>
      <LessonHeader
        chips={["Databases", "Core idea"]}
        title={<>Functional dependencies</>}
        intro={<>Two orders, one customer. One row says she lives in Leeds, the other says York. You can&rsquo;t tell which is right, but you know that a rule was broken. Which rule?</>}
      />

      <div className="lesson">
        <h2>Agree on the left, agree on the right</h2>
        <p>
          The rule is: each customer lives in one town. You write it as <Fds>{"customer -> town"}</Fds> and say &ldquo;customer determines town&rdquo;. It&rsquo;s a{" "}
          <strong>functional dependency</strong>. Here&rsquo;s a table that obeys it:
        </p>
        <RowTable name="Orders" cols="order* customer town driver" rows="1 Ana Leeds Kim | 2 Ben York Lou | 3 Ana Leeds Kim | 4 Cem York Lou" tone={(row) => (row[1] === "Ana" ? "on" : undefined)} />
        <p>
          The whole meaning is one sentence: <strong>two rows that agree on the left side must agree on the right side.</strong> The two marked rows have the same customer, so they must have the
          same town. Ben and Cem have the same town, and that asks nothing of their names. The arrow goes one way.
        </p>
        <p>
          Both sides can be sets of columns. With letters for columns, <code>AB</code> is the set of both, and <Fds>{"AB -> CD"}</Fds> means: two rows with the same A <em>and</em> the same B must have the
          same C and the same D. It doesn&rsquo;t say that you can calculate C from A and B. And this theory has no NULL: every cell holds a value.
        </p>

        <h2>What else must hold? Let the set grow</h2>
        <p>Say these three rules hold for the orders:</p>
        <Fds block>{"order -> customer, customer -> town, town -> driver"}</Fds>
        <p>
          Do two orders of the same customer have the same driver? Same customer, so same town. Same town, so same driver. Yes. Nobody wrote down <Fds>{"customer -> driver"}</Fds>, but it{" "}
          <strong>follows</strong>. Here&rsquo;s the routine that finds everything a set of columns X determines:
        </p>
        <ol>
          <li>Start with the columns of X. You have those.</li>
          <li>Find a rule whose <em>whole</em> left side you have, and add its right side.</li>
          <li>Go on until no rule adds anything new.</li>
        </ol>
        <p>
          What you end up with is the <strong>closure</strong> of X, written <code>X⁺</code>. For <code>X = &#123;customer&#125;</code> it&rsquo;s customer, town and driver, but not order. The order in
          which you use the rules makes no difference to the end. Your set only grows, so a rule that could fire once can still fire later.
        </p>

        <PredictPrompt
          accent={SKY}
          prompt={<>Four columns, and the rules <Fds>{"AB -> C, C -> D, D -> B"}</Fds>. You start with A and D. How far do you get?</>}
          options={["Nowhere, because no rule starts with AD", "To A, B and D", "To all four columns", "It depends on the rows"]}
          nudge="Locked in. The lab opens with these rules and with A alone. Add D and see."
        />

        <LabFrame
          accent={SKY}
          tryThis={<>Add D to the start, then tap the rules that can fire. Which other starts reach all four columns? Is a single column ever enough? Then hunt for the smallest start in the
            other three sets.</>}
          insight={<>A rule waits until its <em>whole</em> left side is there, and then it doesn&rsquo;t care how the columns got there. In the first set, A is in every start that reaches everything,
            because no rule ever adds it. The next page turns that into a method.</>}
        >
          <ClosureLab />
        </LabFrame>

        <h2>Rows can break a rule, but they can&rsquo;t prove one</h2>
        <p>
          To test a rule on a table, look for two rows that agree on the left and differ on the right. One such pair breaks it. If there&rsquo;s none, the rule holds <em>in these rows</em>, and that&rsquo;s
          all you know. In the orders above, <Fds>{"driver -> town"}</Fds> holds too. Tomorrow Lou drives to Hull, and it&rsquo;s gone.
        </p>
        <p>
          So the rules you can count on come from the world: a customer has one address, a room has one lesson at a time. A key is such a rule as well. If <code>X⁺</code> is all columns, two rows that agree
          on X agree everywhere. A table is a set of rows, so that&rsquo;s one and the same row, and X is a superkey.
        </p>
        <p>Three cases look odd until you go back to the two rows:</p>
        <ul>
          <li><strong>No two rows agree on the left.</strong> Then nothing can go wrong, and the rule holds. A column with a different value in each row determines every column of that table.</li>
          <li><strong>The right side is part of the left</strong>, as in <Fds>{"AB -> A"}</Fds>. It holds in every table and says nothing. Such a rule is called <strong>trivial</strong>. With all columns on the left, every rule is trivial.</li>
          <li><strong>Nothing on the left</strong>, <Fds>{"∅ -> A"}</Fds>. Any two rows agree on an empty list of columns. So all rows must have the same A: the column is constant.</li>
        </ul>

        <h2>Six ways to get new rules, and three that only look right</h2>
        <p>Each letter may stand for a whole set of columns.</p>
        <div style={{ overflowX: "auto", overflowY: "hidden", margin: "1.2rem 0" }}>
          <table style={{ borderCollapse: "collapse", fontSize: 14.5, minWidth: 440 }}>
            <thead>
              <tr>{["what you do", "you have", "you get"].map((h) => <th key={h} style={{ ...cell, textAlign: "left", borderBottom: "1.5px solid var(--border-strong)" }}>{h}</th>)}</tr>
            </thead>
            <tbody>
              {RULES.map(([name, book, from, to]) => (
                <tr key={name}><td style={cell}>{name} <span style={{ color: "var(--muted)" }}>({book})</span></td><td style={cell}>{from ? <Fds>{from}</Fds> : "nothing"}</td><td style={cell}><Fds>{to}</Fds></td></tr>
              ))}
            </tbody>
          </table>
        </div>
        <p>
          The first three are the basic ones, known as <strong>Armstrong&rsquo;s axioms</strong>, and the others follow from them. You can check each one with two rows. Take the last: the rows agree on A and C.
          The first rule makes them agree on B. Now they agree on B and C, so the second makes them agree on D.
        </p>
        <p>These three are wrong, and two rows are enough to show it:</p>
        <ul>
          <li>From <Fds>{"AB -> C"}</Fds> you <em>don&rsquo;t</em> get <Fds>{"A -> C"}</Fds>. Never split the left side.</li>
          <li>From <Fds>{"A -> B"}</Fds> you <em>don&rsquo;t</em> get <Fds>{"B -> A"}</Fds>.</li>
          <li>From <Fds>{"AC -> BC"}</Fds> you <em>don&rsquo;t</em> get <Fds>{"A -> B"}</Fds>. What you add to both sides, you can&rsquo;t cancel.</li>
        </ul>
        <Tables>
          <RowTable name="first" cols="A B C" rows="1 1 5 | 1 2 6" />
          <RowTable name="second" cols="A B" rows="1 5 | 2 5" />
          <RowTable name="third" cols="A B C" rows="1 1 1 | 1 2 2" />
        </Tables>

        <Callout color={SKY} title="The shorter left side makes the stronger claim">
          <p style={{ marginBottom: 0 }}>
            More letters look like more information. But <Fds>{"A -> C"}</Fds> says that A <em>alone</em> is enough, while <Fds>{"AB -> C"}</Fds> only says that A and B together are. So the first gives you the
            second for free, and not the other way round. On the right side it&rsquo;s the opposite: <Fds>{"A -> BC"}</Fds> says more than <Fds>{"A -> B"}</Fds>.
          </p>
        </Callout>

        <h2>One routine answers every question</h2>
        <ul>
          <li><strong>Does X → Y follow from the rules?</strong> Yes, if Y lies inside <code>X⁺</code>. No, if anything of Y is missing there.</li>
          <li>
            <strong>Do two sets of rules say the same?</strong> Then they&rsquo;re called <strong>equivalent</strong>. Test each rule of the first with closures under the second, and then each rule of the second
            with closures under the first. One direction only shows that one set says at least as much.
          </li>
          <li>
            <strong>How many dependencies follow?</strong> For a fixed left side X, the right side may be any subset of <code>X⁺</code>. With <code>k</code> columns in <code>X⁺</code> that&rsquo;s 2 to the power{" "}
            <code>k</code>, or one less if an empty side doesn&rsquo;t count. Add this up over all X. For the ones that aren&rsquo;t trivial, take away those whose right side lies in X itself.
          </li>
          <li><strong>Is X a superkey?</strong> Yes, if <code>X⁺</code> is all columns.</li>
        </ul>

        <h2>The same rules, with nothing to spare</h2>
        <p>
          A <strong>minimal cover</strong> is an equivalent set in which nothing is superfluous: one column on each right side, no column on a left side that could go, and no rule that could go. Three passes, in
          this order:
        </p>
        <ol>
          <li><strong>Split</strong> every right side into single columns, so that each piece can be judged alone.</li>
          <li><strong>Trim</strong> the left sides. In <Fds>{"AB -> C"}</Fds> the B can go if C is in <code>A⁺</code>. Use <em>all</em> the rules for that closure.</li>
          <li><strong>Drop</strong> what&rsquo;s spare. X → C can go if C is in <code>X⁺</code> worked out <em>without</em> this rule. Cross it out at once, before you test the next.</li>
        </ol>
        <p>
          Why trim first? Because a shorter left side can make another rule spare. Take <Fds>{"AB -> C, C -> B, A -> B"}</Fds>. As they stand, none of the three can be dropped. But the B in the first can go, since A gives
          B anyway. Now you have <Fds>{"A -> C, C -> B"}</Fds>, and A → B follows from those two. If you drop first and trim later, you end up with one rule too many.
        </p>
        <p>
          A set can have several minimal covers, depending on what you test first. And some books join rules with the same left side again at the end, and call that the canonical cover. Here every right side stays a
          single column.
        </p>
        <CodeBlock setup={DEPEND_SETUP} fromScratch={codeFds} />
        <CodeOutput>{outFds}</CodeOutput>
        <p>
          AD reaches all four columns, as in the lab. And <code>minimal</code> only asks for closures, again and again: can this letter go, can this rule go?
        </p>

        <h2>Four worked examples</h2>

        <Worked
          n={1}
          accent={SKY}
          verify="1, 2"
          title="What do these rows still allow?"
          technique="hunt for two rows that agree on the left"
          given={
            <>
              There are six dependencies from one column to another, such as <Fds>{"A -> B"}</Fds>, and three with a pair on the left, such as <Fds>{"AB -> C"}</Fds>. How many of the six hold in these rows? How many of
              the three?
              <RowTable cols="A B C" rows="1 x 7 | 1 x 8 | 2 y 7 | 3 y 9 | 4 z 9" />
            </>
          }
          read={<>A dependency holds unless some pair of rows breaks it.</>}
          plan={<>For each left side, find the values that repeat. Only those rows matter. Then use the rules above, so that you don&rsquo;t test what you know already.</>}
          parts={[
            {
              title: <>One column on the left</>,
              steps: [
                { do: <>A dependency is broken by two rows that agree on the left side and differ on the right side. So look for repeats on the left.</> },
                { do: <><strong>A on the left.</strong> Only the value 1 repeats, in rows 1 and 2. They’re <code>1 x 7</code> and <code>1 x 8</code>. B agrees and C doesn’t.</>, why: <>A → B holds. A → C fails.</> },
                { do: <><strong>B on the left.</strong> x repeats in rows 1 and 2, with 7 and 8 in C. So B → C fails. y repeats in rows 3 and 4, with 2 and 3 in A.</>, why: <>B → A and B → C both fail.</> },
                { do: <><strong>C on the left.</strong> 7 repeats in rows 1 and 3. They’re <code>1 x 7</code> and <code>2 y 7</code>, so they differ in A and in B.</>, why: <>C → A and C → B both fail.</> },
              ],
              so: <>1 of the six</>,
            },
            {
              title: <>Two columns on the left</>,
              steps: [
                { do: <><strong>AB → C.</strong> Rows 1 and 2 agree on 1x, and have 7 and 8. It fails.</> },
                { do: <><strong>AC → B.</strong> You know already that A alone gives B. With C on top it still does. It holds.</> },
                { do: <><strong>BC → A.</strong> Write down the pairs: x7, x8, y7, y9, z9. No pair repeats, so nothing can break it. It holds.</> },
              ],
              so: <>2 of the three</>,
            },
          ]}
          answer={<>1 and 2.</>}
          check={<>The two pairs that work, AC and BC, have no repeat at all. So in these rows they&rsquo;re keys.</>}
          trap={<>Dismissing BC → A because neither B nor C manages it alone. Together they can do more.</>}
        />

        <Worked
          n={2}
          accent={SKY}
          verify="3, 2"
          title="Do these two sets say the same?"
          technique="closures under the other set, both ways"
          given={
            <>
              The first set is <Fds>{"A -> B, BC -> D, D -> A"}</Fds>. The second is <Fds>{"A -> B, AC -> D, D -> AB"}</Fds>. How many rules of the second set follow from the first? How many rules of the first follow
              from the second?
            </>
          }
          read={<>Six small tests. If the answers are 3 and 3, the sets are equivalent.</>}
          plan={<>Combining rules until they look alike is slow, and you never know when to give up. A closure ends by itself.</>}
          parts={[
            {
              title: <>Does the second set follow from the first?</>,
              steps: [
                { do: <>For each rule of the second set, take its left side, and collect everything that the <em>first</em> set gives you.</> },
                { do: <><strong>A → B.</strong> That’s in the first set already.</> },
                { do: <><strong>AC → D.</strong> Start with A and C. A gives B. Now you have B and C, and BC gives D.</>, why: <>D is in it, so the rule follows.</> },
                { do: <><strong>D → AB.</strong> Start with D. D gives A, and A gives B.</>, why: <>A and B are in it, so the rule follows.</> },
              ],
              so: <>All 3</>,
            },
            {
              title: <>Does the first set follow from the second?</>,
              steps: [
                { do: <>Now use the <em>second</em> set to collect.</> },
                { do: <><strong>A → B.</strong> It’s there already.</> },
                { do: <><strong>D → A.</strong> D gives AB, and A is part of that.</> },
                { do: <><strong>BC → D.</strong> Start with B and C. Which rule can you use? Their left sides are A, AC and D, and you have neither A nor D. So nothing is added.</>, why: <>D isn’t in it, so this rule doesn’t follow.</> },
              ],
              so: <>2 of the 3</>,
            },
          ]}
          answer={<>3 and 2, so they aren&rsquo;t equivalent. The first set says more.</>}
          check={<>Two rows that agree on B and C only: they obey the whole second set, since each of its left sides has an A or a D. And they break BC → D.</>}
          trap={<>Stopping after the first direction, because everything passed.</>}
        />

        <Worked
          n={3}
          accent={SKY}
          verify="4, 5"
          title="Boil it down"
          technique="split, trim, drop"
          given={
            <>
              Find a minimal cover of these rules. How many rules does it have? How many letters stand on its left sides altogether?
              <Fds block>{"A -> BC, B -> C, AB -> D, CD -> E, AC -> E"}</Fds>
            </>
          }
          read={<>An equivalent set with nothing to spare, and right sides of one column.</>}
          plan={<>Three passes, always in the same order. In the second use all the rules, in the third all but the one you test.</>}
          steps={[
            { do: <><strong>Split the right sides.</strong> A → BC becomes two rules, A → B and A → C. Now there are six:</>, why: <><Fds block>{"A -> B, A -> C, B -> C, AB -> D, CD -> E, AC -> E"}</Fds></> },
            { do: <><strong>Trim the left sides.</strong> Does <code>{"AB -> D"}</code> need the B? A alone gives B. So with A you have A and B, and they give D.</>, why: <>No. The rule becomes A → D.</> },
            { do: <>Does <code>{"AC -> E"}</code> need the C? A alone gives B, C and D by now, and CD gives E.</>, why: <>No. The rule becomes A → E.</> },
            { do: <>Does <code>{"CD -> E"}</code> need both? C alone gives nothing new, and D alone gives nothing either.</>, why: <>Yes. It stays.</> },
            { do: <><strong>Drop what the others can do.</strong> Leave out A → C. A gives B, and B gives C. So you still get C.</>, why: <>A → C can go.</> },
            { do: <>Leave out A → E. A gives B, C and D, and CD gives E. So you still get E.</>, why: <>A → E can go.</> },
            { do: <>Try the others in the same way: without them, their right side is lost. So they stay.</>, why: <><Fds block>{"A -> B, B -> C, A -> D, CD -> E"}</Fds></> },
            { do: <>Count the letters on the left.</>, math: r`1 + 1 + 1 + 2 = 5` },
          ]}
          answer={<>4 rules, and <code>1 + 1 + 1 + 2 = 5</code> letters on the left.</>}
          check={<>Under the small set <code>A⁺ = ABCDE</code>, which gives back every rule that starts with A. B → C and CD → E are still there.</>}
          trap={<>Leaving AB → D as it is, because &ldquo;A alone doesn&rsquo;t give D&rdquo;. It does. A gives B, and then you have both.</>}
        />

        <Worked
          n={4}
          accent={SKY}
          verify="35, 16"
          title="How many dependencies follow?"
          technique="group the left sides by their closure"
          given={
            <>
              A table has the columns A, B and C, and the rules <Fds>{"A -> B, B -> C"}</Fds>. How many dependencies X → Y follow, if X and Y can be any sets of columns that aren&rsquo;t empty? How many of those
              aren&rsquo;t trivial?
            </>
          }
          read={<>For each of the 7 possible left sides, count the right sides that fit into its closure.</>}
          plan={<>Many left sides share a closure. So work out the closures first, and count each kind once.</>}
          parts={[
            {
              title: <>All dependencies that follow</>,
              steps: [
                { do: <>X → Y follows exactly if Y lies in the closure of X. So find the closure of each of the 7 possible left sides.</> },
                { do: <>A gives B, and B gives C. So everything with an A in it reaches all three columns: A, AB, AC and ABC.</> },
                { do: <>B gives C. So B and BC reach BC. And C alone reaches only C.</> },
                { do: <>How many choices for Y does each closure leave? A set of <M>{r`n`}</M> columns has <M>{r`2^n - 1`}</M> parts that aren’t empty.</>, math: r`2^3 - 1 = 7, \qquad 2^2 - 1 = 3, \qquad 2^1 - 1 = 1` },
                { do: <>Multiply each by the number of left sides, and add.</>, math: r`4 \cdot 7 + 2 \cdot 3 + 1 \cdot 1 = 28 + 6 + 1 = 35` },
              ],
              so: <>35</>,
            },
            {
              title: <>Those that aren’t trivial</>,
              steps: [
                { do: <>Trivial means that Y is part of X itself. Count these: 3 left sides have one column, 3 have two, and 1 has three.</>, math: r`3 \cdot 1 + 3 \cdot 3 + 1 \cdot 7 = 3 + 9 + 7 = 19` },
                { do: <>Take them away.</>, math: r`35 - 19 = 16` },
              ],
              so: <>16</>,
            },
          ]}
          answer={<>35, and 16 of them aren&rsquo;t trivial.</>}
          check={<>There are <code>7 × 7 = 49</code> candidates. The 14 that don&rsquo;t follow are 4 for B, 4 for BC and 6 for C.</>}
          trap={<>Listing A → B, B → C and A → C, and answering 3.</>}
        />

        <Proof title="the closure finds everything that follows, and nothing else" color={SKY}>
          <p>
            <strong>Everything it adds really follows.</strong> Take two rows that agree on X, in a table that obeys the rules. At the start they agree on all you have. When a rule V → W fires, V is part of what you have,
            so the rows agree on V, and by the rule on W. So they still agree on everything you have. At the end they agree on <code>X⁺</code>.
          </p>
          <p>
            <strong>Nothing it leaves out follows.</strong> Say the column C isn&rsquo;t in <code>X⁺</code>. Build a table with only two rows. They agree on every column of <code>X⁺</code>, and differ in every other column.
          </p>
          <p>
            Does it obey the rules? Take any rule V → W. If V isn&rsquo;t completely inside <code>X⁺</code>, the two rows differ on V, and the rule asks nothing. If V is inside, the routine would have added W, so W is
            inside too, and the rows agree on it. So every rule holds.
          </p>
          <p>
            But the two rows agree on X and differ on C. So here&rsquo;s a table that obeys all the rules and breaks X → C. That means X → C doesn&rsquo;t follow.
          </p>
          <p>
            <strong>And the three basic rules are enough.</strong> Say you&rsquo;ve got X → Z so far, and V → W fires with V inside Z. Then Z → V, because V is a part of Z, and the chain gives X → V and X → W. Add X to both sides of X → Z, and Z to both
            sides of X → W: that gives X → XZ and XZ → ZW. Chain them: X → ZW. At the end you have X → X⁺, and with it X → Y for
            every part Y of <code>X⁺</code>. So the three rules reach everything that follows.
          </p>
        </Proof>

        <h2>What the third band is testing</h2>
        <p>
          Not working out thirty closures when the rules have a shape. Ask which sets a rule forbids, which columns have nothing to do with each other, and what a single pair of rows can show.
        </p>
        <Practice accent={SKY} problems={DEPENDENCY_PROBLEMS} />

        <PrevNext
          prev={{ href: "/learn/databases/nested-queries", label: "SQL: nested and correlated queries" }}
          next={{ href: "/learn/databases/finding-keys", label: "Finding every key" }}
        />
        <p style={{ fontSize: 14.5, color: "var(--muted)" }}>
          Where this leads: in a training table, look hard at a column that determines the target. An id does that, and so does a column somebody filled in after the result was known. See{" "}
          <Link href="/learn/data-workflow/the-many-faces-of-leakage" style={link}>the many faces of leakage</Link>.
        </p>
      </div>
    </article>
  );
}

// name, name in books, what you have, what you get
const RULES = [
  ["take a part", "reflexivity", "", "AB -> A"],
  ["add to both sides", "augmentation", "A -> B", "AC -> BC"],
  ["chain", "transitivity", "A -> B, B -> C", "A -> C"],
  ["split the right side", "decomposition", "A -> BC", "A -> B, A -> C"],
  ["join the right sides", "union", "A -> B, A -> C", "A -> BC"],
  ["chain with company", "pseudotransitivity", "A -> B, BC -> D", "AC -> D"],
];

const codeFds = `def reach(start, rules):
    got = set(start)
    for _ in rules:                              # a useful pass uses up a rule, so this is enough
        for left, right in rules:
            if set(left) <= got:                 # the whole left side is there
                got |= set(right)
    return "".join(sorted(got))

def minimal(rules):
    rules = [(left, c) for left, right in rules for c in right]        # split
    for i, (left, c) in enumerate(rules):                              # trim
        for x in left:
            shorter = rules[i][0].replace(x, "")
            if c in reach(shorter, rules):
                rules[i] = (shorter, c)
    for rule in list(rules):                                           # drop
        rest = [r for r in rules if r is not rule]
        if rule[1] in reach(rule[0], rest):
            rules = rest
    return rules

print("AD reaches", reach("AD", parse("AB -> C, C -> D, D -> B")))
for left, right in minimal(parse("AB -> C, C -> B, A -> B")):
    print(left, "->", right)`;

const outFds = `AD reaches ABCD
A -> C
C -> B`;
