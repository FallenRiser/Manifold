import Link from "next/link";
import { LessonHeader, Callout, Proof, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { PredictPrompt } from "@/components/PredictPrompt";
import { Worked } from "@/components/Worked";
import { M } from "@/components/Math";
import { Practice } from "@/components/Practice";
import { Alg, RowTable, Tables } from "@/components/dbDraw";
import { Kitchen } from "@/components/kitchen";
import { DivisionLab } from "@/components/labs/DivisionLab";
import { KITCHEN_ROWS_SETUP } from "@/lib/runtimeSetup";
import { DIVISION_PROBLEMS } from "@/content/databases/division";

const r = String.raw;
export const metadata = {
  title: "Relational algebra: sets and division — Manifold",
  description:
    "Joins answer “some”. For “never”, “only”, “at most one” and “every” you need to take something away. Union, difference and intersection, the largest value without a function, division step by step, and grouping. A lab, four worked examples and a graded problem set.",
};

const SKY = "var(--c-metrics)";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };

export default function DivisionPage() {
  return (
    <article>
      <LessonHeader
        chips={["Databases", "Core idea"]}
        title={<>Relational algebra: sets and division</>}
        intro={<>Which cooks make curry? That&rsquo;s a join. Which cooks <em>never</em> make curry, and which make <em>every</em> dish? No row in any table says &ldquo;never&rdquo; or
          &ldquo;every&rdquo;. So how do you find it?</>}
      />

      <div className="lesson">
        <h2>Tables as sets</h2>
        <p>Since a table is a set of rows, you can use the set operations on it:</p>
        <ul>
          <li><Alg>{"R ∪ S"}</Alg>, the <strong>union</strong>: rows in either, each once.</li>
          <li><Alg>{"R ∩ S"}</Alg>, the <strong>intersection</strong>: rows in both.</li>
          <li><Alg>{"R − S"}</Alg>, the <strong>difference</strong>: rows of R that aren&rsquo;t in S. Here the order matters.</li>
        </ul>
        <p>
          The two tables must be <strong>compatible</strong>: the same number of columns, with the same kinds of values in the same places. You can&rsquo;t take cooks away from dishes. So project both
          down to the columns that you want to compare first.
        </p>
        <p>
          The intersection is only a convenience. <Alg>{"R ∩ S = R − (R − S)"}</Alg>: take away from R everything that S doesn&rsquo;t have. The difference, though, can&rsquo;t be replaced by anything
          you know so far.
        </p>
        <Kitchen />

        <h2>Never: take away those who did</h2>

        <PredictPrompt
          accent={SKY}
          prompt={<>You want the cooks who never make curry, code c. Someone suggests <Alg>{"π[cook](σ[dish ≠ 'c'](Makes))"}</Alg>. What does it really give?</>}
          options={["Exactly those cooks", "Cooks who make something other than curry", "Cooks who make nothing", "All cooks except one"]}
          nudge="Locked in. Try it for Ana, who makes all three dishes, and then for Dia, who makes nothing."
        />

        <p>
          It keeps Ana, because of her soup, though she makes curry too. And it loses Dia, who has no row at all. A selection looks at <em>one row at a time</em>, and &ldquo;never&rdquo; is about all
          the rows of a cook. So turn it round. Start from everybody, and take away those who did it at least once:
        </p>
        <Alg block>{"π[cook](Cook) − π[cook](σ[dish = 'c'](Makes))"}</Alg>
        <p>
          The same works for <strong>only</strong>. &ldquo;Makes only dishes above 5&rdquo; means &ldquo;never one of 5 or below&rdquo;.
        </p>

        <Callout color={SKY} title={<>≠ isn&rsquo;t &ldquo;never&rdquo;</>}>
          <p style={{ marginBottom: 0 }}>
            <code>dish ≠ &apos;c&apos;</code> asks whether there&rsquo;s a <em>row</em> about something else. &ldquo;Never c&rdquo; asks whether there&rsquo;s <em>no row</em> about c. Whenever you read
            never, not, no, only or all, reach for a difference.
          </p>
        </Callout>

        <h2>At least two, at most one, the largest</h2>
        <ul>
          <li>
            <strong>At least two:</strong> join the table with itself and ask for two different rows of the same cook.{" "}
            <Alg>{"π[A.cook](ρ[A](Makes) ⋈[A.cook = B.cook and A.dish ≠ B.dish] ρ[B](Makes))"}</Alg>
          </li>
          <li><strong>At most one:</strong> everybody, minus those with at least two. That includes the ones with none.</li>
          <li><strong>Exactly one:</strong> those with at least one, minus those with at least two.</li>
          <li>
            <strong>The largest:</strong> everything, minus what&rsquo;s beaten by something.{" "}
            <Alg>{"π[price](Dish) − π[A.price](ρ[A](Dish) ⋈[A.price < B.price] ρ[B](Dish))"}</Alg>
          </li>
        </ul>

        <h2>Every: nobody is missing anything</h2>
        <p>
          Who makes <em>every</em> dish on a list? Turn it round once more. Someone makes all of them if there&rsquo;s <em>no dish on the list that&rsquo;s missing</em>. That&rsquo;s{" "}
          <strong>division</strong>, <Alg>{"R ÷ S"}</Alg>.
        </p>

        <LabFrame
          accent={SKY}
          tryThis={<>Who makes both required dishes? Follow the four steps. Then require all three, and then none at all. Who&rsquo;s in the last result, and who isn&rsquo;t?</>}
          insight={<>Each new requirement can only throw people out. If nothing is required, nobody misses anything, and everyone passes who&rsquo;s in the table at all. Dia makes nothing, so she has no
            row there, and division doesn&rsquo;t know her.</>}
        >
          <DivisionLab />
        </LabFrame>

        <p>
          Let <code>R</code> have the columns <code>X, Y</code> and <code>S</code> the column <code>Y</code>. The four steps are:
        </p>
        <Alg block>{"R ÷ S  =  π[X](R) − π[X]((π[X](R) × S) − R)"}</Alg>
        <ol>
          <li><Alg>{"π[X](R) × S"}</Alg>: everyone with every required thing. That&rsquo;s how it should be.</li>
          <li>minus <code>R</code>: the pairs that are missing.</li>
          <li><code>π[X]</code> of that: everyone who misses something.</li>
          <li>Everyone, minus these.</li>
        </ol>
        <p>
          Make sure that R has only the columns X and Y. If you divide the whole table Makes, the column <code>stars</code> counts as part of X. Then you&rsquo;d ask who makes every dish{" "}
          <em>with the same number of stars</em>.
        </p>

        <h2>Count and add up: grouping</h2>
        <p>
          The classic operations can&rsquo;t count. So one more was added. <Alg>{"γ[town; count(cook)→n](Cook)"}</Alg> puts rows with the same town into one group and gives one row for each group. You can
          use count, sum, average, smallest and largest. In front of the semicolon stands what you group by. If there&rsquo;s nothing, the whole table is one group.
        </p>
        <p>
          Three questions with a trap in them, on the kitchen tables: who never makes curry, who makes everything on a list, and what the largest price is without using “largest”.
        </p>
        <CodeBlock setup={KITCHEN_ROWS_SETUP} fromScratch={codeDiv} />
        <CodeOutput>{outDiv}</CodeOutput>
        <p>
          The wrong version also names cooks 1 and 2. They make curry, and other things too. The empty list is worth a look: all three cooks in the table make “all of nothing”. And no price is above 9, so 9 is left over.
        </p>

        <h2>Four worked examples</h2>

        <Worked
          n={1}
          accent={SKY}
          verify="2, 3"
          title="Never made curry"
          technique="everybody minus those who did"
          given={<>How many cooks does <Alg>{"π[cook](Cook) − π[cook](σ[dish = 'c'](Makes))"}</Alg> give, and how many does the wrong version{" "}
            <Alg>{"π[cook](σ[dish ≠ 'c'](Makes))"}</Alg>?</>}
          read={<>Code c is the curry.</>}
          plan={<>Work out both sides of the difference as sets of cooks.</>}
          parts={[
            {
              title: <>The right version</>,
              steps: [
                { do: <>Before the minus stand all cooks: 1, 2, 3 and 4.</> },
                { do: <>After the minus stand those with a row for dish c in Makes: 1 and 2.</> },
                { do: <>Take them away.</>, math: r`\{1, 2, 3, 4\} - \{1, 2\} = \{3, 4\}` },
              ],
              so: <>2 cooks</>,
            },
            {
              title: <>The wrong version</>,
              steps: [
                { do: <>It looks for rows of Makes in which the dish isn’t c.</>, why: <><RowTable cols="cook dish stars" rows="1 s 5 | 1 p 3 | 2 s 4 | 3 p 5" /></> },
                { do: <>Their cooks are 1, 1, 2 and 3. As a set: 1, 2 and 3.</>, why: <>Cooks 1 and 2 do make curry. They’re in it because they make something else as well.</> },
              ],
              so: <>3 cooks</>,
            },
          ]}
          answer={<>2 and 3.</>}
          check={<>Cook 4 has no rows in Makes. Only the version that starts from Cook can find her.</>}
          trap={<>Starting from <Alg>{"π[cook](Makes)"}</Alg>. Then cook 4 is lost.</>}
        />

        <Worked
          n={2}
          accent={SKY}
          verify="6, 1, 2"
          title="Division in four steps"
          technique="should be, is missing, fails, passes"
          given={
            <>
              How many rows does <Alg>{"π[X](R) × S"}</Alg> have? How many of them are missing in R? How many rows does <Alg>{"R ÷ S"}</Alg> have?
              <Tables>
                <RowTable name="R" cols="X* Y*" rows="a 1 | a 2 | b 1 | c 1 | c 2 | c 3" />
                <RowTable name="S" cols="Y*" rows="1 | 2" />
              </Tables>
            </>
          }
          read={<>Which X comes with both 1 and 2?</>}
          plan={<>Do the four steps.</>}
          parts={[
            {
              title: <>All pairs</>,
              steps: [
                { do: <><M>{r`\pi_X(R)`}</M> lists every X that appears in R: a, b and c. S has the two rows 1 and 2. Combine them.</>, math: r`3 \cdot 2 = 6`, why: <>The pairs are a 1, a 2, b 1, b 2, c 1 and c 2.</> },
              ],
              so: <>6 rows</>,
            },
            {
              title: <>The missing ones</>,
              steps: [
                { do: <>Look for each of the six in R. a 1 and a 2 are there, and so is b 1. But b 2 isn’t. c 1 and c 2 are there.</> },
              ],
              so: <>1 missing pair: b 2</>,
            },
            {
              title: <>The division</>,
              steps: [
                { do: <>Whoever misses a pair fails. That’s b. The others have everything that S asks for.</>, math: r`\{a, b, c\} - \{b\} = \{a, c\}` },
              ],
              so: <>2 rows: a and c</>,
            },
          ]}
          answer={<>6, 1 and 2.</>}
          check={<>c also has 3, which nobody asked for. That doesn&rsquo;t hurt.</>}
          trap={<>Throwing c out because its set isn&rsquo;t exactly {"{1, 2}"}. It has to contain S, and may contain more.</>}
        />

        <Worked
          n={3}
          accent={SKY}
          verify="3, 9"
          title="The highest price"
          technique="take away everything that is beaten"
          given={<>In <Alg>{"π[price](Dish) − π[A.price](ρ[A](Dish) ⋈[A.price < B.price] ρ[B](Dish))"}</Alg>, how many rows does the part after the minus have? What&rsquo;s the result?</>}
          read={<>A row of the join is a dish together with a more expensive one.</>}
          plan={<>For each price, ask whether a larger one exists.</>}
          parts={[
            {
              title: <>The part after the minus</>,
              steps: [
                { do: <>The join puts two dishes side by side if the first is cheaper than the second. So a price gets into the left column if some other price is larger. Go through the four.</> },
                { do: <>4 is smaller than 6, 7 and 9. It’s in.</> },
                { do: <>6 is smaller than 7 and 9. It’s in.</> },
                { do: <>7 is smaller than 9. It’s in.</> },
                { do: <>9 isn’t smaller than any of them. It’s not in.</> },
                { do: <>The projection keeps each price once.</> },
              ],
              so: <>3 rows: 4, 6 and 7</>,
            },
            {
              title: <>The result</>,
              steps: [
                { do: <>Take these away from all prices.</>, math: r`\{4, 6, 7, 9\} - \{4, 6, 7\} = \{9\}` },
              ],
              so: <>9, the largest price</>,
            },
          ]}
          answer={<>3 rows, and the result is 9.</>}
          check={<>With &gt; instead of &lt; you&rsquo;d get the smallest.</>}
          trap={<>Reading the join itself as the answer. It holds the losers.</>}
        />

        <Worked
          n={4}
          accent={SKY}
          verify="2, 2, 1"
          title="At least, at most, exactly"
          technique="build “at least two”, and subtract"
          given={<>How many cooks make at least two dishes? At most one? Exactly one?</>}
          read={<>The cooks make 3, 2, 1 and 0 dishes.</>}
          plan={<>Write each as a difference, and see where cook 4 ends up.</>}
          parts={[
            {
              title: <>At least two</>,
              steps: [
                { do: <>Count the dishes of each cook in Makes.</>, why: <><RowTable cols="cook dishes" rows="Ana 3 | Ben 2 | Cem 1 | Dia 0" /></> },
                { do: <>Two or more: Ana and Ben.</> },
              ],
              so: <>2 cooks</>,
            },
            {
              title: <>At most one</>,
              steps: [
                { do: <>That’s the opposite, so take these two away from <em>all</em> cooks.</>, math: r`4 - 2 = 2`, why: <>Cem with one dish, and Dia with none. None is “at most one” too.</> },
              ],
              so: <>2 cooks</>,
            },
            {
              title: <>Exactly one</>,
              steps: [
                { do: <>Now somebody without any dish must stay out. So start from the cooks in Makes, not from all cooks: Ana, Ben and Cem.</> },
                { do: <>Take away those with at least two: Ana and Ben.</> },
              ],
              so: <>1 cook: Cem</>,
            },
          ]}
          answer={<>2, 2 and 1.</>}
          check={<><code>2 + 2 = 4</code>: at least two and at most one are opposites.</>}
          trap={<>Forgetting the zero in &ldquo;at most one&rdquo;.</>}
        />

        <Proof title="why the formula gives exactly “every”" color={SKY}>
          <p>
            A value <code>x</code> from <Alg>{"π[X](R)"}</Alg> is thrown out if it appears in <Alg>{"(π[X](R) × S) − R"}</Alg>. That happens exactly if there&rsquo;s a <code>y</code> in S for which the
            pair <code>(x, y)</code> isn&rsquo;t in R.
          </p>
          <p>
            So <code>x</code> stays exactly if there&rsquo;s <em>no</em> <code>y</code> in S with <code>(x, y)</code> missing. And &ldquo;no y is missing&rdquo; is the same as &ldquo;every y is
            there&rdquo;.
          </p>
          <p>
            Two things follow. If S gets larger, there are more chances to miss something, so the result can only shrink. And if S is empty, nothing can be missing, so everyone in{" "}
            <Alg>{"π[X](R)"}</Alg> passes.
          </p>
          <p>
            The name fits as well: <Alg>{"(R × S) ÷ S = R"}</Alg> if S isn&rsquo;t empty. The other way round, <Alg>{"(R ÷ S) × S"}</Alg> only gives a part of R, like whole-number division with a
            remainder.
          </p>
        </Proof>

        <h2>What the third band is testing</h2>
        <p>Translating a word into a set. Some, only, every and never ask four different things about the same table, and the numbers show whether you kept them apart.</p>
        <Practice accent={SKY} problems={DIVISION_PROBLEMS} />

        <PrevNext
          prev={{ href: "/learn/databases/relational-algebra", label: "Relational algebra: select, project, join" }}
          next={{ href: "/learn/databases/tuple-calculus", label: "Tuple calculus" }}
        />
        <p style={{ fontSize: 14.5, color: "var(--muted)" }}>
          Where this leads: SQL has no division. You&rsquo;ll write it there as <Link href="/learn/databases/nested-queries" style={link}>&ldquo;there&rsquo;s no dish that this cook doesn&rsquo;t
          make&rdquo;</Link>, which is the same idea.
        </p>
      </div>
    </article>
  );
}

const codeDiv = `# never curry: everybody, minus those who did
everybody = {cook for (cook, name, town) in Cook}
made_curry = {cook for (cook, dish, stars) in Makes if dish == "c"}
print("never curry:  ", everybody - made_curry)

# the wrong version: they made something that isn't curry
print("wrong version:", {cook for (cook, dish, stars) in Makes if dish != "c"})

pairs = {(cook, dish) for (cook, dish, stars) in Makes}

def divide(pairs, required):
    "who is paired with everything that's required?"
    candidates = {cook for (cook, dish) in pairs}
    failed = set()
    for cook in candidates:
        for dish in required:
            if (cook, dish) not in pairs:         # one missing pair is enough
                failed.add(cook)
    return candidates - failed

print("makes soup and curry:       ", divide(pairs, ["s", "c"]))
print("makes soup, curry and pasta:", divide(pairs, ["s", "c", "p"]))
print("makes all of an empty list: ", divide(pairs, []))

# the largest price: throw out every price that's smaller than another one
prices = {price for (dish, name, price) in Dish}
beaten = set()
for a in prices:
    for b in prices:
        if a < b:
            beaten.add(a)
print("largest price:", prices - beaten)`;

const outDiv = `never curry:   {3, 4}
wrong version: {1, 2, 3}
makes soup and curry:        {1, 2}
makes soup, curry and pasta: {1}
makes all of an empty list:  {1, 2, 3}
largest price: {9}`;
