import Link from "next/link";
import { LessonHeader, Callout, Proof, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { PredictPrompt } from "@/components/PredictPrompt";
import { Worked } from "@/components/Worked";
import { Practice } from "@/components/Practice";
import { Alg, RowTable, Tables } from "@/components/dbDraw";
import { Kitchen } from "@/components/kitchen";
import { QuantifierLab } from "@/components/labs/QuantifierLab";
import { KITCHEN_ROWS_SETUP } from "@/lib/runtimeSetup";
import { CALCULUS_PROBLEMS } from "@/content/databases/calculus";

const r = String.raw;
export const metadata = {
  title: "Tuple calculus — Manifold",
  description:
    "Describe the rows you want instead of saying how to get them. There exists and for all, why one goes with “and” and the other with “implies”, what happens when there's nothing to check, free and bound variables, safe queries, and how it all matches relational algebra. A lab, four worked examples and a graded problem set.",
};

const SKY = "var(--c-metrics)";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };

export default function TupleCalculusPage() {
  return (
    <article>
      <LessonHeader
        chips={["Databases", "Core idea"]}
        title={<>Tuple calculus</>}
        intro={<>Relational algebra is a recipe: join this, then select, then project. What if you only describe the dish you want, and leave the cooking to somebody else?</>}
      />

      <div className="lesson">
        <h2>Describe the rows you want</h2>
        <p>A query in <strong>tuple relational calculus</strong> is a set with a condition. A <em>tuple</em> is a row.</p>
        <Alg block>{"{ c | c ∈ Cook ∧ c.town = 'Pune' }"}</Alg>
        <p>
          Read it as &ldquo;all rows <code>c</code> such that <code>c</code> is in Cook and its town is Pune&rdquo;. In front of the bar stands what you want to see. For the names alone, write{" "}
          <Alg>{"{ c.name | c ∈ Cook ∧ c.town = 'Pune' }"}</Alg>. Behind the bar stands a formula that&rsquo;s true or false for each row.
        </p>
        <p>
          Books differ in how they write it. <code>Cook(c)</code> means <Alg>{"c ∈ Cook"}</Alg>, and <code>c[name]</code> means <code>c.name</code>. The idea is the same.
        </p>
        <Kitchen />

        <h2>There is one: ∃</h2>
        <p>
          Which cooks have earned 5 stars for something? The stars are in another table. You don&rsquo;t want to <em>see</em> a row of Makes, you only want to know that a suitable one{" "}
          <strong>exists</strong>:
        </p>
        <Alg block>{"{ c.name | c ∈ Cook ∧ ∃m ∈ Makes (m.cook = c.cook ∧ m.stars = 5) }"}</Alg>
        <p>
          The first condition inside the brackets ties <code>m</code> to <code>c</code>. It does the work of a join. Leave it out, and you ask whether <em>anybody</em> has 5 stars. Then every cook would
          be in the result.
        </p>

        <h2>For all: ∀, and the word &ldquo;implies&rdquo;</h2>
        <p>
          Now you want the cooks <em>all</em> of whose dishes have more than 3 stars. You go through all the rows of Makes. Those of other cooks don&rsquo;t matter, so they mustn&rsquo;t spoil anything.
          That&rsquo;s what <strong>implies</strong> is for:
        </p>
        <Alg block>{"{ c.name | c ∈ Cook ∧ ∀m ∈ Makes (m.cook = c.cook ⇒ m.stars > 3) }"}</Alg>
        <p>
          <Alg>{"P ⇒ Q"}</Alg> is a promise: <em>if</em> P, then Q. It&rsquo;s broken in only one case, when P is true and Q is false. If P is false, the promise wasn&rsquo;t called upon, and it counts as
          kept. So <Alg>{"P ⇒ Q"}</Alg> is the same as <Alg>{"¬P ∨ Q"}</Alg>.
        </p>

        <PredictPrompt
          accent={SKY}
          prompt={<>Dia makes nothing at all. Is she in the result of that query?</>}
          options={["No, she has no dish with more than 3 stars", "Yes, none of her dishes breaks the rule", "The query gives an error", "It depends on the other cooks"]}
          nudge="Locked in. In the lab, choose “for all, with ⇒” and tap Dia."
        />

        <LabFrame
          accent={SKY}
          tryThis={<>Go through the four forms. Two of them make sense. What do the other two give, whatever cook and whatever number of stars you choose?</>}
          insight={<>For all with ∧ demands that <em>every</em> row of Makes is about this cook, so it&rsquo;s always false here. There is one with ⇒ is satisfied by any row about somebody else, so it&rsquo;s
            always true. And for all with ⇒ lets Dia in: with no dishes, she has none that could break the rule.</>}
        >
          <QuantifierLab />
        </LabFrame>

        <Callout color={SKY} title={<>∃ goes with ∧, and ∀ goes with ⇒</>}>
          <p style={{ marginBottom: 0 }}>
            &ldquo;Some dish of theirs is good&rdquo;: there&rsquo;s a row that&rsquo;s theirs <em>and</em> good. &ldquo;All their dishes are good&rdquo;: for each row, <em>if</em> it&rsquo;s theirs, it&rsquo;s
            good. And if you don&rsquo;t want people without any dish, say so: add <Alg>{"∃m ∈ Makes (m.cook = c.cook)"}</Alg>.
          </p>
        </Callout>

        <h2>Turning ∀ into ∃</h2>
        <p>&ldquo;All are good&rdquo; means &ldquo;there&rsquo;s none that isn&rsquo;t&rdquo;. In symbols:</p>
        <Alg block>{"∀m (P ⇒ Q)  =  ¬∃m (P ∧ ¬Q)"}</Alg>
        <p>
          When you move a ¬ inwards, ∀ and ∃ swap, and so do ∧ and ∨. You need that all the time, because SQL has only EXISTS and no FOR ALL.
        </p>
        <p>
          With two quantifiers the order matters. &ldquo;For each cook there&rsquo;s a dish that they make&rdquo; allows a different dish for each. &ldquo;There&rsquo;s a dish that all the cooks make&rdquo;
          asks for a single one. The second is stronger. If it holds, so does the first, and not the other way round.
        </p>

        <h2>Every dish: division again</h2>
        <Alg block>{"{ c.name | c ∈ Cook ∧ ∀d ∈ Dish (∃m ∈ Makes (m.cook = c.cook ∧ m.dish = d.dish)) }"}</Alg>
        <p>
          &ldquo;For each dish there&rsquo;s a row that says this cook makes it.&rdquo; That&rsquo;s <Link href="/learn/databases/sets-and-division" style={link}>division</Link>, written as you&rsquo;d say
          it. For our kitchen the result is empty, since nobody makes the tart.
        </p>

        <h2>Free, bound and safe</h2>
        <p>
          A variable that belongs to a ∃ or ∀ is <strong>bound</strong>. It lives only inside the brackets, and you could give it any other name. All others are <strong>free</strong>. The free variables of the
          formula must be exactly those that stand in front of the bar.
        </p>
        <p>
          And one thing can go badly wrong. <Alg>{"{ t | ¬(t ∈ Cook) }"}</Alg> asks for everything in the world that isn&rsquo;t a cook. That&rsquo;s infinite. A query is <strong>safe</strong> if every
          value in its result comes from the tables or from the query itself. In practice, tie each free variable to a table with <Alg>{"c ∈ Cook ∧ …"}</Alg>, and use ¬ only behind that.
        </p>

        <h2>The same power as algebra</h2>
        <p>
          Every expression of relational algebra can be written as a safe query in tuple calculus, and the other way round. That&rsquo;s <strong>Codd&rsquo;s theorem</strong>. For{" "}
          <code>R(A, B)</code> and <code>S(A, B)</code>:
        </p>
        <div style={{ overflowX: "auto", overflowY: "hidden", margin: "1.2rem 0" }}>
          <table style={{ borderCollapse: "collapse", fontSize: 14.5, minWidth: 460 }}>
            <thead><tr style={{ borderBottom: "2px solid var(--border-strong)" }}><th style={cell}>algebra</th><th style={cell}>calculus</th></tr></thead>
            <tbody>
              <tr style={line}><td style={cell}><Alg>{"σ[A > 3](R)"}</Alg></td><td style={cell}><Alg>{"{ r | r ∈ R ∧ r.A > 3 }"}</Alg></td></tr>
              <tr style={line}><td style={cell}><Alg>{"π[A](R)"}</Alg></td><td style={cell}><Alg>{"{ r.A | r ∈ R }"}</Alg></td></tr>
              <tr style={line}><td style={cell}><Alg>{"R ∪ S"}</Alg></td><td style={cell}><Alg>{"{ t | t ∈ R ∨ t ∈ S }"}</Alg></td></tr>
              <tr style={line}><td style={cell}><Alg>{"R − S"}</Alg></td><td style={cell}><Alg>{"{ t | t ∈ R ∧ ¬(t ∈ S) }"}</Alg></td></tr>
              <tr><td style={cell}><Alg>{"π[A](R ⋈ S)"}</Alg></td><td style={cell}><Alg>{"{ r.A | r ∈ R ∧ ∃s ∈ S (s.A = r.A ∧ s.B = r.B) }"}</Alg></td></tr>
            </tbody>
          </table>
        </div>
        <p>
          Neither can count, unless you add something for it. And neither can follow a chain of unknown length, such as &ldquo;all the people above me, however many levels&rdquo;. There&rsquo;s also a{" "}
          <strong>domain calculus</strong>, in which a variable stands for a single value and not for a row. It has the same power too.
        </p>
        <p>
          Two questions about every cook, one with “some” and one with “all”. The program first collects the stars of that cook, and then asks.
        </p>
        <CodeBlock setup={KITCHEN_ROWS_SETUP} fromScratch={codeCalc} />
        <CodeOutput>{outCalc}</CodeOutput>
        <p>
          Python writes ∃ as <code>any</code> and ∀ as <code>all</code>. Dia makes nothing, so her list is empty. There’s no dish that breaks the rule, and <code>all</code> says yes. That’s why she’s in the second answer and not in the first.
        </p>

        <h2>Four worked examples</h2>

        <Worked
          n={1}
          accent={SKY}
          verify="3, 2"
          title="Some and all"
          technique="look for a witness, or for a counterexample"
          given={
            <>
              How many names do these two queries give?
              <Alg block>{"{ c.name | c ∈ Cook ∧ ∃m ∈ Makes (m.cook = c.cook ∧ m.stars > 3) }"}</Alg>
              <Alg block>{"{ c.name | c ∈ Cook ∧ ∀m ∈ Makes (m.cook = c.cook ⇒ m.stars > 3) }"}</Alg>
            </>
          }
          read={<>At least one good dish, and only good dishes.</>}
          plan={<>For ∃ find one good dish for each cook. For ∀ find one bad dish.</>}
          parts={[
            {
              title: <>With ∃</>,
              steps: [
                { do: <>Write down the stars of each cook’s dishes.</>, why: <><RowTable cols="cook stars" rows="Ana 5,_3,_4 | Ben 4,_2 | Cem 5 | Dia none" /></> },
                { do: <>∃ asks for one dish above 3. Ana has one (5), Ben has one (4), and Cem has one (5). Dia has no dish at all.</> },
              ],
              so: <>3 names</>,
            },
            {
              title: <>With ∀</>,
              steps: [
                { do: <>∀ asks that <em>no</em> dish breaks the rule. So look for a dish with 3 stars or fewer.</> },
                { do: <>Ana has a 3, and Ben has a 2. Both are out.</> },
                { do: <>Cem’s only dish has 5. Nothing breaks the rule.</> },
                { do: <>Dia has no dish. So there’s nothing that could break the rule either, and she’s in.</> },
              ],
              so: <>2 names: Cem and Dia</>,
            },
          ]}
          answer={<>3 and 2.</>}
          check={<>The second isn&rsquo;t a part of the first. Dia is only in the second.</>}
          trap={<>Leaving Dia out because she has no good dish. The query didn&rsquo;t ask for one.</>}
        />

        <Worked
          n={2}
          accent={SKY}
          verify="9, 4"
          title="The top and the bottom"
          technique="nothing is larger, everything is at least as large"
          given={
            <>
              What&rsquo;s the price of the dish that each query finds?
              <Alg block>{"{ d.price | d ∈ Dish ∧ ¬∃e ∈ Dish (e.price > d.price) }"}</Alg>
              <Alg block>{"{ d.price | d ∈ Dish ∧ ∀e ∈ Dish (e.price ≥ d.price) }"}</Alg>
            </>
          }
          read={<>Two rows of the same table, with two different names.</>}
          plan={<>Say each formula in words.</>}
          parts={[
            {
              title: <>The first query</>,
              steps: [
                { do: <>Say it in words: the dishes <code>d</code> for which there’s no dish <code>e</code> with a higher price.</> },
                { do: <>Test the four prices 4, 9, 7 and 6. For 4, 6 and 7 there’s a higher one. For 9 there isn’t.</> },
              ],
              so: <>9, the highest price</>,
            },
            {
              title: <>The second query</>,
              steps: [
                { do: <>In words: the dishes <code>d</code> such that every dish <code>e</code> costs at least as much.</> },
                { do: <>Is every price at least 9? No, 4 isn’t. Is every price at least 4? Yes.</> },
              ],
              so: <>4, the lowest price</>,
            },
          ]}
          answer={<>9 and 4.</>}
          check={<>With ∀ you need ≥ and not &gt;, since <code>e</code> also runs over <code>d</code> itself. A strict &gt; would give nothing.</>}
          trap={<>Reading the second one as a maximum, because of the ≥.</>}
        />

        <Worked
          n={3}
          accent={SKY}
          verify="1, 0"
          title="The order of the quantifiers"
          technique="who may choose, and when?"
          given={
            <>
              Are these sentences true (1) or false (0)?
              <Tables>
                <RowTable name="Person" cols="name*" rows="Ada | Bob | Cy" />
                <RowTable name="Film" cols="film*" rows="Alien | Brazil" />
                <RowTable name="Likes" cols="name* film*" rows="Ada Alien | Bob Brazil | Cy Alien | Cy Brazil" />
              </Tables>
              First: for each person there&rsquo;s a film that they like. Second: there&rsquo;s a film that every person likes.
            </>
          }
          read={<>The first is ∀ and then ∃, the second ∃ and then ∀.</>}
          plan={<>In the first, the film may depend on the person. In the second, it can&rsquo;t.</>}
          parts={[
            {
              title: <>For each person there’s a film</>,
              steps: [
                { do: <>Go through the people, and find a film for each. It may be a different one each time.</> },
                { do: <>Ada likes Alien. Bob likes Brazil. Cy likes both.</>, why: <>Everybody has one, so the sentence is true.</> },
              ],
              so: <>1</>,
            },
            {
              title: <>There’s a film for everybody</>,
              steps: [
                { do: <>Now go through the films. One and the same film has to fit all three people.</> },
                { do: <>Alien: Bob doesn’t like it. Out.</> },
                { do: <>Brazil: Ada doesn’t like it. Out.</>, why: <>No film is left, so the sentence is false.</> },
              ],
              so: <>0</>,
            },
          ]}
          answer={<>1 and 0.</>}
          check={<>If the second were true, that one film would do for everybody in the first.</>}
          trap={<>Treating them as two ways of saying the same.</>}
        />

        <Worked
          n={4}
          accent={SKY}
          verify="8, 4"
          title="What's missing"
          technique="two free variables make pairs"
          given={
            <>
              How many rows does this query give without its last part, and how many with it?
              <Alg block>{"{ c.name, d.title | c ∈ Cook ∧ d ∈ Dish ∧ d.price > 6 ∧ ¬∃m ∈ Makes (m.cook = c.cook ∧ m.dish = d.dish) }"}</Alg>
            </>
          }
          read={<>Both <code>c</code> and <code>d</code> are free, so the result holds pairs.</>}
          plan={<>All pairs first, and then take away those that exist.</>}
          parts={[
            {
              title: <>Without the last part</>,
              steps: [
                { do: <>The query wants pairs of a cook and a dish above 6. Two dishes cost more than 6: pasta (9) and curry (7).</> },
                { do: <>Every cook goes with each of them.</>, math: r`4 \cdot 2 = 8` },
              ],
              so: <>8 rows</>,
            },
            {
              title: <>With the last part</>,
              steps: [
                { do: <>It throws out the pairs that are in Makes. Look for the rows about pasta or curry.</>, why: <><RowTable cols="cook dish" rows="Ana pasta | Cem pasta | Ana curry | Ben curry" /></> },
                { do: <>That’s 4 pairs.</>, math: r`8 - 4 = 4`, why: <>Left are Ben with pasta, Cem with curry, and Dia with both.</> },
              ],
              so: <>4 rows</>,
            },
          ]}
          answer={<>8 and 4.</>}
          check={<>In algebra that&rsquo;s step 2 of a division: all pairs, minus the ones that are there.</>}
          trap={<>Joining the three tables instead. A join can only show rows that exist.</>}
        />

        <Proof title="why ∀ needs ⇒, and where ¬∃ comes from" color={SKY}>
          <p>
            <Alg>{"∀m (P ⇒ Q)"}</Alg> fails exactly if some <code>m</code> breaks the promise. A promise is broken exactly if P is true and Q is false. So it fails exactly if{" "}
            <Alg>{"∃m (P ∧ ¬Q)"}</Alg>. Take &ldquo;not&rdquo; on both sides, and you have <Alg>{"∀m (P ⇒ Q) = ¬∃m (P ∧ ¬Q)"}</Alg>.
          </p>
          <p>
            Now let P be &ldquo;this row is about my cook&rdquo;. If no row is, then P is false throughout, and <Alg>{"∃m (P ∧ ¬Q)"}</Alg> can&rsquo;t be true. So the ∀ holds. That&rsquo;s no trick of
            notation: a rule about nothing can&rsquo;t be broken.
          </p>
          <p>
            <strong>From calculus to algebra.</strong> <Alg>{"∃m"}</Alg> turns into a join with the table of <code>m</code>, and a projection that drops its columns. A <code>¬</code> turns into a difference.
            And <code>∀</code> becomes <code>¬∃¬</code> first, which makes two differences. Those are the two minus signs in the formula for division.
          </p>
        </Proof>

        <h2>What the third band is testing</h2>
        <p>Saying a formula in plain words before you check a single row. Usually the sentence gives you the answer, and the formula is only the test.</p>
        <Practice accent={SKY} problems={CALCULUS_PROBLEMS} />

        <PrevNext
          prev={{ href: "/learn/databases/sets-and-division", label: "Relational algebra: sets and division" }}
          next={{ href: "/learn/databases/sql-one-table", label: "SQL: one table" }}
        />
        <p style={{ fontSize: 14.5, color: "var(--muted)" }}>
          Where this leads: SQL is this calculus with English words. SELECT stands for the part before the bar, FROM for the ∈, and WHERE for the formula.
        </p>
      </div>
    </article>
  );
}

const cell: React.CSSProperties = { textAlign: "left", padding: "8px 18px 8px 0", verticalAlign: "top" };
const line: React.CSSProperties = { borderBottom: "1px solid var(--border)" };

const codeCalc = `some = []
every = []
every_again = []
for (cook, name, town) in Cook:
    stars_of_this_cook = [stars for (c, dish, stars) in Makes if c == cook]
    if any(stars > 3 for stars in stars_of_this_cook):
        some.append(name)
    if all(stars > 3 for stars in stars_of_this_cook):
        every.append(name)
    # the same "all", as "there is none that isn't"
    if not any(stars <= 3 for stars in stars_of_this_cook):
        every_again.append(name)
print("some dish above 3: ", sorted(some))
print("all dishes above 3:", sorted(every))
print("both ways agree:   ", every == every_again)

# who makes all of soup, pasta and curry?
menu = ["s", "p", "c"]
for (cook, name, town) in sorted(Cook):
    dishes_of_this_cook = [dish for (c, dish, stars) in Makes if c == cook]
    if all(dish in dishes_of_this_cook for dish in menu):
        print("makes all three:   ", name)

# the other order: is there one dish that all cooks make?
for dish in menu:
    cooks_of_this_dish = [c for (c, d, stars) in Makes if d == dish]
    everybody = all(cook in cooks_of_this_dish for (cook, name, town) in Cook)
    print("dish", dish, "is made by everybody:", everybody)`;

const outCalc = `some dish above 3:  ['Ana', 'Ben', 'Cem']
all dishes above 3: ['Cem', 'Dia']
both ways agree:    True
makes all three:    Ana
dish s is made by everybody: False
dish p is made by everybody: False
dish c is made by everybody: False`;
