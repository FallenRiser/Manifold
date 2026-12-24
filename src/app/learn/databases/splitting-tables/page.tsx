import Link from "next/link";
import { LessonHeader, Callout, Proof, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { PredictPrompt } from "@/components/PredictPrompt";
import { Worked } from "@/components/Worked";
import { Practice } from "@/components/Practice";
import { Fds, RowTable, Tables } from "@/components/dbDraw";
import { SplitRejoinLab } from "@/components/labs/SplitRejoinLab";
import { DEPEND_SETUP } from "@/lib/runtimeSetup";
import { SPLIT_PROBLEMS } from "@/content/databases/splitting";

export const metadata = {
  title: "Splitting tables safely — Manifold",
  description:
    "How to cut a table in two without inventing rows. The test for two parts, the table method for more, which rules survive a split, cutting down to Boyce-Codd normal form, building third normal form from a minimal cover, and how to choose between them. A lab, four worked examples and a graded problem set.",
};

const SKY = "var(--c-metrics)";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const th: React.CSSProperties = { textAlign: "left", padding: "7px 14px 7px 0", borderBottom: "1.5px solid var(--border-strong)" };
const td: React.CSSProperties = { padding: "7px 14px 7px 0", borderBottom: "1px solid var(--border)" };

export default function SplittingTablesPage() {
  return (
    <article>
      <LessonHeader
        chips={[{ label: "Databases", color: SKY }, { label: "Core idea", color: SKY }]}
        time="about 60 minutes, and the practice is most of it"
        title={<>Splitting tables safely</>}
        intro={<>You cut a table in two, so that each fact is written once. A week later you join the two parts, and there are two lessons in the list that nobody ever booked.</>}
      />

      <div className="lesson">
        <h2>More rows, less information</h2>
        <RowTable name="Lesson" cols="pupil* instrument* teacher phone" rows={LESSON} />
        <Fds block>{"pupil instrument -> teacher, teacher -> phone"}</Fds>
        <p>The phone number repeats, so you cut the table. Say you do it like this, with the instrument in both parts:</p>
        <Tables>
          <RowTable name="Takes" cols="pupil instrument" rows="Ana piano | Ben piano | Ben cello | Cem cello" />
          <RowTable name="Gives" cols="instrument teacher phone" rows="piano Ruiz 4471 | piano Sato 9034 | cello Okafor 8210" />
        </Tables>
        <p>To get the old table back, you <Link href="/learn/databases/relational-algebra" style={link}>join</Link> the parts on the column they share:</p>
        <RowTable name="Joined" cols="before pupil instrument teacher phone" rows={JOINED} tone={(row) => (row[0] === "no" ? "on" : undefined)} />
        <p>
          Two rows are new. The piano has two teachers, so each piano pupil meets both of them. Now you can&rsquo;t tell who teaches Ana. You have more rows, and you know less. Such a split is called <strong>lossy</strong>.
        </p>
        <p>
          A split is <strong>lossless</strong> if the join gives back exactly the old rows, for all data that obey the rules. An old row never gets lost on the way: its two pieces agree in the shared columns, so they always find each
          other. Invented rows are the only danger.
        </p>

        <h2>The shared columns must give one whole part</h2>
        <p>
          The test for two parts: work out the closure of the columns that they share. If it covers all of one part, the split is lossless. If it covers neither, it isn&rsquo;t.
        </p>
        <p>
          Why? Cut at the teacher instead, into <code>{"{pupil, instrument, teacher}"}</code> and <code>{"{teacher, phone}"}</code>. The teacher gives the whole second part, so each teacher has only one row there. Every row on the left
          meets one partner, its own, and nothing can be invented. The instrument gives nothing more. And if two parts share no column at all, every row meets every row.
        </p>

        <PredictPrompt
          accent={SKY}
          prompt={<>Now cut the four rows into <code>{"{instrument, teacher}"}</code> and <code>{"{pupil, teacher, phone}"}</code>. You join, and get exactly the four old rows. Is this a safe way to store the lessons?</>}
          options={["Yes, the rows prove it", "No, another lesson may break it", "Yes, because a teacher has one phone number"]}
          nudge="Locked in. It's cut 3 in the lab. Look at it, and then add a row."
        />

        <LabFrame
          accent={SKY}
          tryThis={<>Go through the four cuts, and ask each time what the shared columns give. Then add Dee&rsquo;s row and go through them again. Which cut worked before and doesn&rsquo;t any more?</>}
          insight={<>In cut 3 each teacher happened to have one instrument. No rule said so, and Dee&rsquo;s viola lesson ended it. Cut 2 works because of a rule: a teacher has one phone number, whatever rows may come. Rows can prove
            that a split is bad. Only rules can prove that it&rsquo;s good.</>}
        >
          <SplitRejoinLab />
        </LabFrame>

        <h2>Three parts or more: fill in a table</h2>
        <p>Add the fee of each instrument, and split into three. Write P, I, T, H and F for pupil, instrument, teacher, phone and fee. The parts are <code>PIT</code>, <code>TH</code> and <code>IF</code>.</p>
        <Fds block>{"PI -> T, T -> H, I -> F"}</Fds>
        <ol>
          <li>Draw one row for each part. Write <code>a</code> where the part has the column, and <code>b</code> with the number of the row where it hasn&rsquo;t.</li>
          <li>Take a rule. If two rows are equal in its whole left side, make them equal on the right too. An <code>a</code> wins over a <code>b</code>, and of two
            different <code>b</code>s you keep either one. Change the losing value everywhere in that column.</li>
          <li>Go through the rules until nothing changes. If some row has only <code>a</code>, the split is lossless. If none has, it&rsquo;s lossy.</li>
        </ol>
        <Tables>
          <RowTable name="Start" cols="part P I T H F" rows="PIT a a a b1 b1 | TH b2 b2 a a b2 | IF b3 a b3 b3 a" />
          <RowTable name="End" cols="part P I T H F" rows="PIT a a a a a | TH b2 b2 a a b2 | IF b3 a b3 b3 a" tone={(row) => (row[0] === "PIT" ? "on" : undefined)} />
        </Tables>
        <p>
          Rows 1 and 2 agree in T, so row 1 gets the <code>a</code> in H. Rows 1 and 3 agree in I, so it gets the one in F. Row 1 is full: lossless.
        </p>
        <p>
          Why does this work? Read a row of <code>a</code>s as one row of the join. Each line is an old row that gave it a piece, and each <code>b</code> is a value you don&rsquo;t know. Old rows obey the rules, so you may fill in what the
          rules force. If a line ends with only <code>a</code>, the joined row was there all along. If none does, the finished table is itself an example: rows that obey the rules, and whose join invents one.
        </p>
        <p>A quick look first saves time: <strong>one part must contain a candidate key of the whole table</strong>. If none does, the split is lossy. The proof below says why.</p>

        <h2>Which rules survive the cut?</h2>
        <p>
          A part has rules of its own: every dependency that <em>follows</em> from the old rules and lies inside the part. From <Fds>{"A -> B, B -> C"}</Fds> the part <code>AC</code> gets <Fds>{"A -> C"}</Fds>, though B isn&rsquo;t even
          there. To find them, take each set of columns in the part, work out its closure with <em>all</em> the rules, and keep what lies in the part.
        </p>
        <p>
          A split <strong>keeps the dependencies</strong> if the rules of the parts, taken together, still give every old rule. A rule that lies inside one part is kept. If a rule is spread over several parts, walk its closure without
          leaving the parts:
        </p>
        <ol>
          <li>Start with its left side.</li>
          <li>In each part, take the columns you have there, work out the closure with all the rules, and add what lies in this part.</li>
          <li>Go round until nothing is new. If you&rsquo;ve reached the right side, the rule is kept. Otherwise it&rsquo;s lost.</li>
        </ol>
        <p>
          With <Fds>{"A -> D, D -> C, C -> D"}</Fds> and the parts <code>AC</code> and <code>CD</code>, the first rule lies in no part. But A gives C in <code>AC</code>, and C gives D in <code>CD</code>. It&rsquo;s kept.
        </p>
        <p>
          What does a lost rule cost? A key inside one table is checked quickly at every insert. For a lost rule the database has to join the parts at every insert. Or nobody checks it.
        </p>

        <Callout color={SKY} title={<>Lossless and keeping the rules are two different questions</>}>
          <p style={{ marginBottom: 0 }}>
            The first asks whether your rows come back. The second asks whether mistakes still get caught. Neither gives you the other. Take a table <code>ABC</code> with the one rule <Fds>{"A -> B"}</Fds>. The parts <code>AB</code> and{" "}
            <code>BC</code> keep it and are lossy. And the split in the next section is lossless and loses a rule. Never give up the first. The second you can trade.
          </p>
        </Callout>

        <h2>Boyce-Codd: cut along the violation</h2>
        <p>
          Find a rule in a table whose left side X isn&rsquo;t a superkey there. Cut the table into two: <strong>everything that X gives</strong>, X included, and <strong>X with all the rest</strong>. They share exactly X, and X gives the whole
          first part. So every cut is lossless, and so are several in a row. Go on with each part and its own rules, until no violation is left. That must end, because the parts get smaller.
        </p>
        <p>
          Each cut makes one table more. The order can change the result, and a table that ends up inside another can go. The routine may also lose a rule. Sometimes that can&rsquo;t be avoided. Say each teacher gives only one instrument, as
          on the <Link href="/learn/databases/normal-forms" style={link}>last page</Link>:
        </p>
        <Fds block>{"pupil instrument -> teacher, teacher -> instrument"}</Fds>
        <p>
          The cut gives <code>{"{teacher, instrument}"}</code> and <code>{"{pupil, teacher}"}</code>. The first rule is lost: Ben can now get two piano teachers, and each table looks fine. To check it, you need all three columns in one table, and
          that&rsquo;s the table that broke Boyce-Codd.
        </p>

        <h2>Third normal form: one table for each left side</h2>
        <ol>
          <li>Find a <Link href="/learn/databases/functional-dependencies" style={link}>minimal cover</Link> of the rules.</li>
          <li>For each left side in it, make one table: the left side and everything it gives there.</li>
          <li>If no table contains a candidate key of the whole table, add one table with the columns of a key.</li>
          <li>If a table lies inside another, drop it.</li>
        </ol>
        <p>
          Every rule of the cover sits in a table, so nothing is lost. It&rsquo;s also lossless: start with the table that has the key. The rules that fire in its closure bring in the other columns, one table at a time. That&rsquo;s a shortcut
          for any split: <strong>if no rule is lost and one part contains a key, it&rsquo;s lossless</strong>.
        </p>

        <h2>Which of the two?</h2>
        <div style={{ overflowX: "auto", overflowY: "hidden", margin: "1.2rem 0" }}>
          <table style={{ borderCollapse: "collapse", fontSize: 14.5, minWidth: 460 }}>
            <thead><tr>{["", "cutting, to Boyce-Codd", "building, to third"].map((h, i) => <th key={i} style={th}>{h}</th>)}</tr></thead>
            <tbody>
              {[["lossless", "always", "always"], ["keeps every rule", "not always", "always"], ["repeated facts", "none by these rules", "possible, if the column is prime"], ["number of tables", "one more for each cut", "at most the left sides, plus one"]].map((row) => (
                <tr key={row[0]}>{row.map((c, i) => <td key={i} style={{ ...td, fontWeight: i ? 400 : 650 }}>{c}</td>)}</tr>
              ))}
            </tbody>
          </table>
        </div>
        <p>
          Build the third normal form first. Often its tables are in Boyce-Codd already, and you have both. If not, you must choose: a fact that&rsquo;s written several times, or a rule that no table checks. Many people keep the rule.
        </p>

        <CodeBlock setup={DEPEND_SETUP} fromScratch={codeSplit} />
        <CodeOutput>{outSplit}</CodeOutput>
        <p>The first split is the one from the tables above. The second cuts at the instrument, as this page did at the start. In the last one, each teacher gives one instrument.</p>

        <h2>Four worked examples</h2>

        <Worked
          n={1}
          accent={SKY}
          verify="9, 4"
          title="How many rows come back?"
          technique="count partners for each shared value"
          given={
            <>
              You split this table into <code>{"{customer, city}"}</code> and <code>{"{city, courier}"}</code>, and join the parts again. How many rows do you get, and how many of them are invented?
              <RowTable name="Delivery" cols="customer* city courier" rows={W1} />
            </>
          }
          read={<>Count the rows of the join, then take away the old ones.</>}
          plan={<>You needn&rsquo;t write the join out. Two pieces meet when they have the same city. So for each city, multiply the number of rows on both sides.</>}
          steps={[
            { why: <>Left part: 5 rows, 2 for Linz, 2 for Graz, 1 for Wels. Right part: Linz has Kim and Lou, Graz has Kim and Mo, Wels has Kim.</> },
            { why: <>Linz gives <code>2 × 2 = 4</code>, Graz <code>2 × 2 = 4</code>, Wels <code>1 × 1 = 1</code>. That&rsquo;s 9.</> },
            { why: <>All 5 old rows are among them. So <code>9 − 5 = 4</code> are invented.</> },
          ]}
          answer={<>9 and 4.</>}
          check={<>One of the invented rows is Ana, Linz, Lou. In this table Ana gets her parcels from Kim. The shared column, the city, gives neither the customer nor the courier, so the test for two parts warned you.</>}
          trap={<>Counting the right part as it stands in the old table. If a pair appears twice there, it&rsquo;s stored only once in the part. Here no pair does, but check it.</>}
        />

        <Worked
          n={2}
          accent={SKY}
          verify="2, 1"
          title="Not in one part, and still not lost"
          technique="walk the closure without leaving the parts"
          given={
            <>
              A table has the columns A to E. You split it into <code>AC</code>, <code>BC</code> and <code>ADE</code>.
              <Fds block>{"A -> B, B -> C, C -> B, CD -> E"}</Fds>
              How many of the four rules don&rsquo;t lie inside one part? And how many of the four are lost?
            </>
          }
          read={<>Two different counts. A rule that lies in no part may still follow from the rules of the parts.</>}
          plan={<>Set aside the rules that lie in a part. For each of the others, start with its left side and collect columns part by part.</>}
          steps={[
            { why: <><Fds>{"B -> C"}</Fds> and <Fds>{"C -> B"}</Fds> lie in <code>BC</code>. <Fds>{"A -> B"}</Fds> and <Fds>{"CD -> E"}</Fds> lie in no part: that&rsquo;s 2.</> },
            { why: <>Start with A. In <code>AC</code>, A gives C, because A gives B and B gives C. In <code>BC</code>, C gives B. You have B, so <Fds>{"A -> B"}</Fds> is kept.</> },
            { why: <>Start with C and D. In <code>AC</code> you hold only C, and it gives nothing there. In <code>BC</code>, C gives B. In <code>ADE</code> you hold only D, and D alone gives nothing. A second round adds nothing. So{" "}
              <Fds>{"CD -> E"}</Fds> is lost.</> },
          ]}
          answer={<>2, and only 1 of them is lost.</>}
          check={<>These rows show the loss: <code>1 5</code> and <code>2 5</code> in <code>AC</code>, <code>7 5</code> in <code>BC</code>, <code>1 1 1</code> and <code>2 1 2</code> in <code>ADE</code>. Each part obeys its own rules. But after the
            join, two rows agree in C and D, and not in E.</>}
          trap={<>Answering 2 for the second question as well.</>}
        />

        <Worked
          n={3}
          accent={SKY}
          verify="5, 4"
          title="Two splits into three parts"
          technique="the table method"
          given={
            <>
              A table has the columns A to E.
              <Fds block>{"C -> AD, AB -> E"}</Fds>
              First you split it into <code>BC</code>, <code>ACD</code> and <code>ABE</code>. Then somebody suggests <code>BC</code>, <code>ABD</code> and <code>ABE</code> instead. Use the table method for both. How many <code>a</code> does the
              fullest row have at the end, in the first split and in the second?
            </>
          }
          read={<>5 means that a row is full, and the split is lossless. Anything less means it&rsquo;s lossy.</>}
          plan={<>One row for each part. Look for rows that agree on a left side, and fill in.</>}
          steps={[
            { why: <>First split, start: row <code>BC</code> has <code>a</code> in B and C, row <code>ACD</code> in A, C and D, row <code>ABE</code> in A, B and E.</> },
            { why: <><Fds>{"C -> AD"}</Fds>: rows 1 and 2 agree in C. So row 1 gets A and D. It has A, B, C and D now.</> },
            { why: <><Fds>{"AB -> E"}</Fds>: now rows 1 and 3 agree in A and B. Row 1 gets E, and it&rsquo;s full: 5.</> },
            { why: <>Second split: only row <code>BC</code> has the <code>a</code> in C, so <Fds>{"C -> AD"}</Fds> never finds two equal rows. <Fds>{"AB -> E"}</Fds>: rows 2 and 3 agree in A and B, and row 2 gets E. It has A, B, D and E.
              Nothing else moves: 4.</> },
          ]}
          answer={<>5 and 4. The first split is lossless, the second isn&rsquo;t.</>}
          check={<>The key of the whole table is <code>BC</code>, and both splits have a part with it. The first also keeps both rules, so the shortcut agrees. The second keeps a key and loses <Fds>{"C -> AD"}</Fds>, so there the shortcut says
            nothing, and you need the table.</>}
          trap={<>Going through each rule only once. A rule that found nothing at first may fire after another one has filled something in.</>}
        />

        <Worked
          n={4}
          accent={SKY}
          verify="4, 1, 3"
          title="Both routines on one table"
          technique="cut along violations, or build from left sides"
          given={
            <>
              A table has the columns A to E.
              <Fds block>{"AB -> C, C -> B, A -> D, D -> E"}</Fds>
              Cut it down to Boyce-Codd normal form, first along <Fds>{"C -> B"}</Fds>, then along <Fds>{"A -> D"}</Fds>, then along <Fds>{"D -> E"}</Fds>. How many tables do you get, and how many of the four rules are lost? And how many
              tables do you get if you build third normal form from the left sides?
            </>
          }
          read={<>One table, two routines, and three numbers to compare.</>}
          plan={<>For each cut: what does the left side give inside this table? That&rsquo;s one part. The left side with the rest is the other.</>}
          steps={[
            { why: <>C gives B. Cut into <code>BC</code> and <code>ACDE</code>.</> },
            { why: <>In <code>ACDE</code>, A gives D and E. Cut into <code>ADE</code> and <code>AC</code>.</> },
            { why: <>In <code>ADE</code>, D gives E. Cut into <code>DE</code> and <code>AD</code>. Three cuts, four tables: <code>BC</code>, <code>AC</code>, <code>DE</code> and <code>AD</code>. Each has two columns, so you&rsquo;re done.</> },
            { why: <>Lost: from A and B you reach D and E, but never C. So <Fds>{"AB -> C"}</Fds> is lost. The others each lie in one table.</> },
            { why: <>Now build. The rules are a minimal cover already. The left sides give <code>ABC</code>, <code>BC</code>, <code>AD</code> and <code>DE</code>. <code>BC</code> lies inside <code>ABC</code>, so drop it. The key{" "}
              <code>AB</code> is in <code>ABC</code>, so add nothing: 3 tables.</> },
          ]}
          answer={<>4 tables with 1 rule lost, or 3 tables with none lost.</>}
          check={<>The price of keeping the rule is in <code>ABC</code>: there C gives B, and C isn&rsquo;t a superkey. If one C goes with ten values of A, its B is written ten times.</>}
          trap={<>Leaving out E when you cut along <Fds>{"A -> D"}</Fds>. A gives D and E, and the first part takes everything that A gives.</>}
        />

        <Proof title="why the test for two parts is exact, and why some part needs a key" color={SKY}>
          <p>
            <strong>If the shared columns X give the whole part R, nothing is invented.</strong> A row of the join is made of a piece of an old row r in R, and a piece of an old row s in the other part. They agree on X. Since X gives all of
            R, r and s agree on all of R. So the joined row is s itself.
          </p>
          <p>
            <strong>If X gives neither part, some data go wrong.</strong> Take two rows that agree in the closure of X, and in no other column. They obey every rule: if they agree on a left side, that left side lies in the closure, and so does
            everything it gives. Each part has a column outside the closure. So there are two different pieces on each side, and all of them agree on X. The join has four rows, and you put in two.
          </p>
          <p>
            <strong>More parts, and none contains a candidate key.</strong> Then the closure of each part misses some column. Write one row for each part, with an <code>a</code> in all columns of the part&rsquo;s closure, and a value of its
            own everywhere else. Two of these rows agree exactly where both closures overlap, and whatever those columns give lies in both closures too. So every rule holds. Now look at the join. Each part has a piece with only{" "}
            <code>a</code>, so the join has the row with <code>a</code> everywhere. But that isn&rsquo;t one of your rows. So the split is lossy.
          </p>
        </Proof>

        <h2>What the third band is testing</h2>
        <p>Asking what the shared columns, or the keys, can reach, before you draw any table. A closure of one or two columns often answers a question about many splits at once.</p>
        <Practice accent={SKY} problems={SPLIT_PROBLEMS} />

        <PrevNext
          prev={{ href: "/learn/databases/normal-forms", label: <>← Normal forms</> }}
          next={{ href: "/learn/databases/file-organisation", label: <>Next up · How files are stored →</> }}
        />
        <p style={{ fontSize: 14.5, color: "var(--muted)" }}>
          Where this leads: before you train a model, you join tables all day. If the shared column isn&rsquo;t a key of one of them, the join invents rows, and your model learns from them without a complaint. Counting rows before and
          after is one of the <Link href="/learn/data-workflow/sanity-checks" style={link}>sanity checks</Link> that catch it.
        </p>
      </div>
    </article>
  );
}

const LESSON = "Ana piano Ruiz 4471 | Ben piano Sato 9034 | Ben cello Okafor 8210 | Cem cello Okafor 8210";
const JOINED = "yes Ana piano Ruiz 4471 | no Ana piano Sato 9034 | no Ben piano Ruiz 4471 | yes Ben piano Sato 9034 | yes Ben cello Okafor 8210 | yes Cem cello Okafor 8210";
const W1 = "Ana Linz Kim | Ben Linz Lou | Cem Graz Kim | Dee Graz Mo | Eli Wels Kim";

const codeSplit = `def fill(columns, rules, parts):
    "the table method: one row for each part, filled in until nothing changes"
    rows = [{c: "a" if c in p else f"b{i}" for c in columns} for i, p in enumerate(parts, 1)]
    changed = True
    while changed:
        changed = False
        for left, right in parse(rules):
            for r in rows:
                for s in rows:
                    if any(r[c] != s[c] for c in left):
                        continue
                    for c in right:
                        if r[c] != s[c]:
                            keep, drop = sorted([r[c], s[c]])      # "a" comes before "b1"
                            for t in rows:
                                t[c] = keep if t[c] == drop else t[c]
                            changed = True
    return rows

def lost(rules, parts):
    "the rules that can't be rebuilt from inside the parts"
    out = []
    for left, right in parse(rules):
        have, before = set(left), set()
        while have != before:
            before = set(have)
            for p in parts:
                have |= set(closure(have & set(p), parse(rules))) & set(p)
        if not set(right) <= have:
            out.append(left + " -> " + right)
    return out

rules = "PI -> T, T -> H, I -> F"
for r, parts in [(rules, ["PIT", "TH", "IF"]), (rules, ["PI", "ITHF"]), ("PI -> T, T -> I", ["TI", "PT"])]:
    columns = "PITHF" if r == rules else "PIT"
    rows = fill(columns, r, parts)
    safe = any(all(row[c] == "a" for c in columns) for row in rows)
    print(*parts, "| lossless" if safe else "| lossy", "| lost:", ", ".join(lost(r, parts)) or "none")
    for p, row in zip(parts, rows):
        print("   ", p.ljust(5), *[row[c].ljust(2) for c in columns])`;

const outSplit = `PIT TH IF | lossless | lost: none
    PIT   a  a  a  a  a 
    TH    b2 b2 a  a  b2
    IF    b3 a  b3 b3 a 
PI ITHF | lossy | lost: PI -> T
    PI    a  a  b1 b1 a 
    ITHF  b2 a  a  a  a 
TI PT | lossless | lost: PI -> T
    TI    b1 a  a 
    PT    a  a  a `;
