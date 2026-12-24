import Link from "next/link";
import { LessonHeader, Callout, Proof, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { PredictPrompt } from "@/components/PredictPrompt";
import { Worked } from "@/components/Worked";
import { Practice } from "@/components/Practice";
import { Fds, RowTable, Tables } from "@/components/dbDraw";
import { NormalLadderLab } from "@/components/labs/NormalLadderLab";
import { DEPEND_SETUP } from "@/lib/runtimeSetup";
import { NORMAL_FORM_PROBLEMS } from "@/content/databases/normalForms";

export const metadata = {
  title: "Normal forms — Manifold",
  description:
    "Write every fact down once. The trouble with repeated facts, first, second, third and Boyce-Codd normal form with their exact tests side by side, a routine that finds the highest form of any table, the shortcuts and why they work, and fourth normal form for independent lists. A lab, four worked examples and a graded problem set.",
};

const SKY = "var(--c-metrics)";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const th: React.CSSProperties = { textAlign: "left", padding: "7px 14px 7px 0", borderBottom: "1.5px solid var(--border-strong)" };
const td: React.CSSProperties = { padding: "7px 14px 7px 0", borderBottom: "1px solid var(--border)" };

export default function NormalFormsPage() {
  return (
    <article>
      <LessonHeader
        chips={[{ label: "Databases", color: SKY }, { label: "Core idea", color: SKY }]}
        time="about 55 minutes, and the practice is most of it"
        title={<>Normal forms</>}
        intro={<>A teacher at the music school gets a new phone number. You change it in one row. Two other rows still have the old one. Which number will you call tomorrow?</>}
      />

      <div className="lesson">
        <h2>One fact, three rows</h2>
        <RowTable name="Lesson" cols="pupil* instrument* teacher phone fee" rows={LESSON} />
        <Fds block>{"pupil instrument -> teacher, teacher -> phone, instrument -> fee"}</Fds>
        <p>
          Ruiz&rsquo;s number appears three times, once for each of his pupils. That&rsquo;s <strong>redundancy</strong>, and it makes three kinds of trouble:
        </p>
        <ul>
          <li><strong>Update.</strong> Ruiz gets a new number. Miss one of the three rows, and the table says two things at once.</li>
          <li><strong>Insert.</strong> You hire a teacher who has no pupils yet. The number has nowhere to go, because a row needs a pupil, and a key can&rsquo;t be NULL.</li>
          <li><strong>Delete.</strong> Cem stops playing the flute. With his row goes the only place that had Lind&rsquo;s number.</li>
        </ul>
        <p>
          So write every fact down once. The key here is <code>{"{pupil, instrument}"}</code>, and a teacher&rsquo;s number has nothing to do with a pupil. It&rsquo;s a fact about something else, in the wrong table.
        </p>

        <h2>The key, the whole key, and nothing but the key</h2>
        <p>
          Each <strong>normal form</strong> forbids one more way of repeating a fact. They build on each other, like the rungs of a ladder. A <strong>prime</strong> column is one that&rsquo;s in at least one candidate key. Call
          the others ordinary, or non-prime.
        </p>
        <ul>
          <li><strong>First:</strong> one value in each cell. No &ldquo;piano, cello&rdquo;. Write a row for each value, or give the list a table of its own.</li>
          <li><strong>Second</strong>, the whole key: no ordinary column depends on only a <em>part</em> of a candidate key. The fee does: it depends on the instrument alone. That&rsquo;s a <strong>partial dependency</strong>.</li>
          <li>
            <strong>Third</strong>, nothing but the key: and none depends on anything else that isn&rsquo;t a superkey. The phone does: pupil and instrument give the teacher, and only the teacher gives the phone. That&rsquo;s a{" "}
            <strong>transitive dependency</strong>.
          </li>
          <li><strong>Boyce-Codd:</strong> every dependency has a superkey on its left. There&rsquo;s no exception for prime columns any more.</li>
        </ul>
        <p>
          The last one says it all. If X isn&rsquo;t a superkey, two rows may agree on X, and then whatever X gives is written twice. If X is a superkey, that can&rsquo;t happen.
        </p>

        <PredictPrompt
          accent={SKY}
          prompt={<>A table is in first normal form and no higher. Then you learn one more rule that holds for its data. Can that <em>lift</em> the table to a higher form?</>}
          options={["No, one more rule can only do harm", "No, the form depends on the rows and not on the rules", "Yes, that can happen"]}
          nudge="Locked in. In the lab you switch rules on one at a time. Look for a case."
        />

        <LabFrame
          accent={SKY}
          tryThis={<>Switch rules on and off until you&rsquo;ve seen all four rungs as the highest one. Then switch off the fee, keep both rules that begin with a teacher, and add &ldquo;a phone belongs to one
            teacher&rdquo;.</>}
          insight={<>A rule does harm if its left side can repeat. But a rule can also make a new key. With the phone rule, <code>{"{pupil, phone}"}</code> is a key too, so phone is prime, and second and third normal form
            stop asking about it. The table climbs from first to third. And yet the number is still written twice. Only Boyce-Codd notices.</>}
        >
          <NormalLadderLab />
        </LabFrame>

        <h2>The exact tests, side by side</h2>
        <p>Take any dependency <code>X → b</code>, where b is one column and isn&rsquo;t in X. It&rsquo;s fine if at least one entry of its line is true:</p>
        <div style={{ overflowX: "auto", overflowY: "hidden", margin: "1.2rem 0" }}>
          <table style={{ borderCollapse: "collapse", fontSize: 14.5, minWidth: 440 }}>
            <thead><tr>{["normal form", "the left side is fine", "or the right side is"].map((h) => <th key={h} style={th}>{h}</th>)}</tr></thead>
            <tbody>
              {[["second", "X isn't a proper part of a candidate key", "b is prime"], ["third", "X is a superkey", "b is prime"], ["Boyce-Codd", "X is a superkey", "no second chance"]].map((row) => (
                <tr key={row[0]}>{row.map((c, i) => <td key={i} style={{ ...td, fontWeight: i ? 400 : 650 }}>{c}</td>)}</tr>
              ))}
            </tbody>
          </table>
        </div>
        <p>
          You can read off that each line is stricter than the one above it: a superkey is never a proper part of a candidate key. And <code>X → b</code> with b inside X is trivial, so it can&rsquo;t break anything.
        </p>

        <h2>The routine</h2>
        <ol>
          <li>Find <Link href="/learn/databases/finding-keys" style={link}>all candidate keys</Link>, and mark the prime columns.</li>
          <li>Split the right sides, so that each rule gives one column.</li>
          <li>Third and Boyce-Codd: test each <em>given</em> rule with the table above. That&rsquo;s enough.</li>
          <li>Second: take each proper part of each key, and work out its closure. No ordinary column may turn up in it. Here the given rules are <em>not</em> enough, since a chain of harmless ones can end in a partial dependency.</li>
        </ol>
        <p>Start with Boyce-Codd and work down. If it holds, you&rsquo;re done after one look at the left sides.</p>

        <Callout color={SKY} title={<>&ldquo;Part of a key&rdquo; means of any candidate key</>}>
          <p style={{ marginBottom: 0 }}>
            Give each teacher just one instrument, and <code>{"{pupil, teacher}"}</code> becomes a second key. Now the teacher is a part of a key, and so the phone already breaks <em>second</em> normal form, and not only third. It doesn&rsquo;t matter
            which key you chose as the primary one. The form belongs to the columns and the rules, not to your choice.
          </p>
        </Callout>

        <h2>Third, and still not Boyce-Codd</h2>
        <Tables>
          <RowTable name="Teaches" cols="pupil instrument teacher" rows={TEACHES} />
        </Tables>
        <Fds block>{"pupil instrument -> teacher, teacher -> instrument"}</Fds>
        <p>
          The keys are <code>{"{pupil, instrument}"}</code> and <code>{"{pupil, teacher}"}</code>. All three columns are prime, so third normal form is satisfied. But &ldquo;Ruiz teaches the piano&rdquo; is written twice, because
          the teacher alone isn&rsquo;t a superkey.
        </p>
        <p>
          For this gap you need two keys that overlap. Say X gives a prime column b, and X isn&rsquo;t a superkey. Take a key with b in it, and put X in the place of b. That gives everything too. So there&rsquo;s a second key, without
          b, and it shares at least one column with the first.
        </p>

        <h2>Shortcuts, with their reasons</h2>
        <ul>
          <li><strong>Every key is a single column:</strong> at least second. A single column has no parts.</li>
          <li><strong>Every column is prime:</strong> at least third. The right side is always fine.</li>
          <li><strong>Only one candidate key:</strong> third and Boyce-Codd are the same thing. The gap needs two keys.</li>
          <li><strong>Two columns:</strong> always Boyce-Codd. If one gives the other, it&rsquo;s a key. If neither does, there&rsquo;s nothing to test.</li>
          <li><strong>The only key is all columns:</strong> Boyce-Codd. A rule <code>X → b</code> would make b superfluous in that key.</li>
        </ul>
        <p style={{ fontSize: 14.5, color: "var(--muted)" }}>
          All this is about rules with at least one column on the left. A column with the same value in every row, say the name of the school, is the odd case. Leave it out of the table.
        </p>

        <h2>No rule broken, and still too many rows</h2>
        <RowTable name="Skill" cols="teacher* instrument* language*" rows={SKILL} />
        <p>
          Okafor teaches two instruments and speaks two languages, and the one has nothing to do with the other. No column depends on the others, so this is in Boyce-Codd normal form. Still, every fact about Okafor is written twice. With 5
          instruments and 4 languages you&rsquo;d need 20 rows for 9 facts.
        </p>
        <p>
          This is a <strong>multivalued dependency</strong>, <code>teacher ↠ instrument</code>: a teacher gives a whole <em>list</em> of instruments, whatever the language. The test: take two rows with the same teacher, and swap
          their instruments. The two new rows must be in the table as well.
        </p>
        <p>
          <strong>Fourth normal form</strong> wants a superkey on the left of these rules too. (A rule <code>X ↠ Y</code> is trivial if Y lies inside X, or if X and Y together are all columns.) The cure is one table for each list,{" "}
          <code>{"{teacher, instrument}"}</code> and <code>{"{teacher, language}"}</code>. If Okafor gave cello lessons only in English, the lists wouldn&rsquo;t be independent, and one table would be right.
        </p>

        <CodeBlock setup={DEPEND_SETUP} fromScratch={codeForms} />
        <CodeOutput>{outForms}</CodeOutput>
        <p>
          P is the pupil, I the instrument, T the teacher, H the phone and F the fee. The program doesn&rsquo;t trust the given rules. It tries every left side, and names the first dependency that does the most harm.
        </p>

        <h2>Four worked examples</h2>

        <Worked
          n={1}
          accent={SKY}
          verify="1, 2"
          title="One table, from the top"
          technique="keys, prime columns, then the left sides"
          given={
            <>
              A small hotel keeps <code>Booking(room, day, guest, city)</code>. Here city is where the guest lives.
              <Fds block>{"room day -> guest, guest -> city"}</Fds>
              How many candidate keys are there, and what&rsquo;s the highest normal form? (Write 1, 2 or 3, and 4 for Boyce-Codd.)
            </>
          }
          read={<>Find out how far up the ladder the table gets, and which rule stops it.</>}
          plan={<>All keys first. Without them you can&rsquo;t tell what a part of a key is, or what&rsquo;s prime.</>}
          steps={[
            { why: <>No rule gives room or day, so both are in every key. Together they give the guest, and the guest gives the city. So <code>{"{room, day}"}</code> is the only key. Prime: room and day.</> },
            { why: <>Boyce-Codd and third: <Fds>{"guest -> city"}</Fds> has no superkey on the left, and city isn&rsquo;t prime. Both fail.</> },
            { why: <>Second: the parts of the key are room and day. Neither gives anything alone. It holds.</> },
          ]}
          answer={<>1 key, and second normal form.</>}
          check={<>A guest who stays three nights has three rows, and each repeats the city. That&rsquo;s the harm that third normal form would forbid.</>}
          trap={<>Saying &ldquo;third, because the key gives every column&rdquo;. A key always does. The question is whether something else does too.</>}
        />

        <Worked
          n={2}
          accent={SKY}
          verify="2, 1"
          title="The dependency nobody wrote down"
          technique="for second normal form, take closures of the parts of the keys"
          given={
            <>
              A table has the columns A, B, C and D.
              <Fds block>{"AB -> C, C -> B, BC -> D"}</Fds>
              How many candidate keys are there, and what&rsquo;s the highest normal form? (Write 1, 2 or 3, and 4 for Boyce-Codd.)
            </>
          }
          read={<>The same question. But here testing the three given rules gives the wrong answer.</>}
          plan={<>Test the given rules for third. For second, don&rsquo;t look at the rules. Look at what each part of a key can reach.</>}
          steps={[
            { why: <>Nothing gives A, so it&rsquo;s in every key. A alone gives nothing. <code>AB</code> gives C and D. <code>AC</code> gives B and D. <code>AD</code> gives nothing more. The keys are <code>AB</code> and{" "}
              <code>AC</code>, and D is the only ordinary column.</> },
            { why: <>Third fails: <code>BC</code> isn&rsquo;t a superkey, and D isn&rsquo;t prime.</> },
            { why: <>For second, the given rules look fine. C gives B, which is prime. And <code>BC</code> gives D, but <code>BC</code> isn&rsquo;t a part of any key.</> },
            { why: <>Now the parts. C is a part of the key <code>AC</code>. Its closure: C gives B, and then <code>BC</code> gives D. So <Fds>{"C -> D"}</Fds> holds, and it&rsquo;s a partial dependency.</> },
          ]}
          answer={<>2 keys, and only first normal form.</>}
          check={<>The rows <code>a1 b1 c1 d1</code> and <code>a2 b1 c1 d1</code> obey all three rules. They share C, only a part of a key, and so D is written twice.</>}
          trap={<>Answering 2, because none of the three rules has a part of a key on the left and D on the right.</>}
        />

        <Worked
          n={3}
          accent={SKY}
          verify="0, 4, 2, 3"
          title="Which rule breaks which form?"
          technique="is the left side a key, a part of one, or neither? Is the right side prime?"
          given={
            <>
              A table has the columns A, B, C, D and E.
              <Fds block>{"AB -> C, C -> B, A -> D, D -> E"}</Fds>
              For each of the four rules, in this order, give the lowest normal form that it breaks: 2, 3, or 4 for Boyce-Codd, and 0 if it breaks none.
            </>
          }
          read={<>Not the form of the table this time, but the harm that each rule does.</>}
          plan={<>Keys and prime columns once, then two questions for each rule.</>}
          steps={[
            { why: <>A is in every key, since nothing gives it. It gives D and E, but not B or C. With B you get C, and with C you get B. The keys are <code>AB</code> and <code>AC</code>. Prime: A, B and C.</> },
            { why: <><Fds>{"AB -> C"}</Fds>: the left side is a key. It breaks nothing: 0.</> },
            { why: <><Fds>{"C -> B"}</Fds>: C isn&rsquo;t a superkey, but B is prime. Second and third let that pass, Boyce-Codd doesn&rsquo;t: 4.</> },
            { why: <><Fds>{"A -> D"}</Fds>: a part of a key gives an ordinary column: 2.</> },
            { why: <><Fds>{"D -> E"}</Fds>: D is no part of a key and no superkey, and E is ordinary: 3.</> },
          ]}
          answer={<>0, 4, 2, 3.</>}
          check={<>The table as a whole is as weak as its worst rule: only first normal form.</>}
          trap={<>Giving 3 for the second rule, because C isn&rsquo;t a superkey. B is prime, and third normal form lets that pass.</>}
        />

        <Worked
          n={4}
          accent={SKY}
          verify="7, 10"
          title="Two lists in one table"
          technique="every instrument with every language, teacher by teacher"
          given={
            <>
              Each teacher gives lessons on all of his instruments in all of his languages. Someone filled in this table in a hurry. How many rows are missing? And if you split it into <code>{"{teacher, instrument}"}</code> and{" "}
              <code>{"{teacher, language}"}</code>, how many rows do the two tables have together?
              <RowTable name="Offer" cols="teacher* instrument* language*" rows={OFFER} />
            </>
          }
          read={<><code>teacher ↠ instrument</code> must hold. So for each teacher, all pairs of an instrument and a language must be there.</>}
          plan={<>Collect the two lists for each teacher, multiply, and compare with the rows you have. For the split, add instead.</>}
          steps={[
            { why: <>Okafor: cello, viola and bass, and English, French and Igbo. That makes <code>3 × 3 = 9</code> rows.</> },
            { why: <>Lind: flute and oboe, and English and Swedish. That&rsquo;s <code>2 × 2 = 4</code>.</> },
            { why: <><code>9 + 4 = 13</code> rows are needed and 6 are there, so 7 are missing.</> },
            { why: <>Split: <code>3 + 2 = 5</code> rows of instruments, <code>3 + 2 = 5</code> rows of languages.</> },
          ]}
          answer={<>7 and 10.</>}
          check={<>If Okafor learns a fourth language, the big table needs 3 more rows and the small one needs 1.</>}
          trap={<>Pairing all 5 instruments with all 4 different languages. The lists belong to one teacher each.</>}
        />

        <Proof title="why the given rules are enough, except for second normal form" color={SKY}>
          <p>
            Say some dependency <code>X → b</code> breaks third normal form. Perhaps it isn&rsquo;t given, and only follows from the rules. We know that b isn&rsquo;t in X, that X isn&rsquo;t a superkey, and that b isn&rsquo;t prime.
          </p>
          <p>
            Work out the closure of X, one rule at a time. At some moment b comes in, through a given rule with some left side L. The rule could fire, so all of L was in the closure already, and b wasn&rsquo;t. So b isn&rsquo;t in L.
          </p>
          <p>
            And L isn&rsquo;t a superkey. If it were, X would reach L and from there everything, and X would be a superkey too. So <code>L → b</code> is a given rule, its left side isn&rsquo;t a superkey, and b isn&rsquo;t prime. It breaks
            third normal form by itself.
          </p>
          <p>
            So if anything breaks third, a given rule does. For Boyce-Codd, leave out the words about prime columns, and the argument is the same.
          </p>
          <p>
            For second it falls apart. There X is a part of a key. But L is only somewhere in the closure of X, and needn&rsquo;t be a part of a key. So the given rule may look innocent. That&rsquo;s why you take the closure of every
            part of every key. The second worked example is a table where it matters.
          </p>
        </Proof>

        <h2>What the third band is testing</h2>
        <p>Looking at the keys before the rules. How many there are, how long they are and which columns they cover often settles the form before you&rsquo;ve tested anything.</p>
        <Practice accent={SKY} problems={NORMAL_FORM_PROBLEMS} />

        <PrevNext
          prev={{ href: "/learn/databases/finding-keys", label: <>← Finding every key</> }}
          next={{ href: "/learn/databases/splitting-tables", label: <>Next up · Splitting tables safely →</> }}
        />
        <p style={{ fontSize: 14.5, color: "var(--muted)" }}>
          Where this leads: a table for training a model is usually one wide join, with the facts about a customer or a patient repeated in many rows, and that&rsquo;s on purpose. But divide those rows at random into training and test data, and the
          same patient lands on both sides. That&rsquo;s why you ask for <Link href="/learn/data-workflow/the-unit-of-analysis" style={link}>the unit of analysis</Link> first.
        </p>
      </div>
    </article>
  );
}

const LESSON = "Ana piano Ruiz 4471 30 | Ben piano Ruiz 4471 30 | Ben cello Okafor 8210 35 | Cem flute Lind 5536 28 | Dee piano Sato 9034 30 | Eli piano Ruiz 4471 30";
const TEACHES = "Ana piano Ruiz | Ben piano Ruiz | Ben cello Okafor | Dee piano Sato";
const SKILL = "Okafor cello English | Okafor cello French | Okafor viola English | Okafor viola French | Lind cello English";
const OFFER = "Okafor cello English | Okafor cello French | Okafor viola French | Okafor bass Igbo | Lind flute English | Lind oboe Swedish";

const codeForms = `def highest(columns, rules):
    deps = parse(rules)
    whole = "".join(sorted(columns))
    supers = [s for s in subsets(columns) if closure(s, deps) == whole]
    keys = [s for s in supers if not any(set(o) < set(s) for o in supers)]
    prime = set("".join(keys))
    form, because = 4, ""
    for left in subsets(columns):
        for b in closure(left, deps):
            if b in left or left in supers:
                continue                        # trivial, or a superkey: harmless
            if b in prime:
                level = 3                       # breaks only Boyce-Codd
            elif any(set(left) < set(k) for k in keys):
                level = 1                       # breaks second
            else:
                level = 2                       # breaks third
            if level < form:
                form, because = level, f"because of {left} -> {b}"
    return keys, form, because

names = {1: "first", 2: "second", 3: "third", 4: "Boyce-Codd"}
for extra in ["", "I -> F", "T -> H", "T -> I", "T -> H, T -> I", "T -> H, T -> I, H -> T"]:
    rules = "PI -> THF" + (", " + extra if extra else "")
    keys, form, because = highest("PITHF", rules)
    print(rules)
    print("   keys", *keys, "|", names[form], because)`;

const outForms = `PI -> THF
   keys IP | Boyce-Codd 
PI -> THF, I -> F
   keys IP | first because of I -> F
PI -> THF, T -> H
   keys IP | second because of T -> H
PI -> THF, T -> I
   keys IP PT | third because of T -> I
PI -> THF, T -> H, T -> I
   keys IP PT | first because of T -> H
PI -> THF, T -> H, T -> I, H -> T
   keys HP IP PT | third because of H -> I`;
