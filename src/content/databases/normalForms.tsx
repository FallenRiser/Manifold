import { MathBlock, M } from "@/components/Math";
import { Solve } from "@/components/Solve";
import { Fds, RowTable } from "@/components/dbDraw";
import { opts } from "@/components/opts";
import type { Problem } from "@/components/Practice";

// Practice set for /learn/databases/normal-forms. scripts/alg_cases/nforms.py reads the rows and the
// dependencies from this file and works every form out from its definition.
const r = String.raw;

export const NORMAL_FORM_PROBLEMS: Problem[] = [
  {
    id: "nf-a1", band: 1, many: true,
    statement: (
      <>
        The key is <code>{"{market, trader}"}</code>, and a market always has the same town. Which of these really is trouble?
        <RowTable name="Stall" cols="market* trader* town goods" rows="Kornplatz Mia Linz bread | Kornplatz Jan Linz cheese | Altmarkt Mia Graz bread" />
      </>
    ),
    options: opts(
      <>A new market opens in Wels. No trader has signed up yet, so you can&rsquo;t store its town.</>,
      <>Mia leaves the Altmarkt. With her row goes the only place that had its town.</>,
      <>The Kornplatz market moves to another town. Changing one row isn&rsquo;t enough.</>,
      <>Jan wants to sell at the Altmarkt too. There&rsquo;s no way to store that.</>,
    ),
    verify: "A, B, C",
    solution: (
      <Solve
        idea={<>The town is a fact about the <strong>market</strong> alone. But the rows are about pairs of market and trader. So the town is written once for each trader. That causes three kinds of trouble: with <strong>inserting</strong>, <strong>deleting</strong> and <strong>updating</strong>. Look for each of them.</>}
        choices={[
          <>A row needs a trader, because the trader is part of the key. So the new market can’t be stored. Insert trouble.</>,
          <>The last row about the Altmarkt takes its town along. Delete trouble.</>,
          <>The Kornplatz has two rows, and both have to change. If you forget one, the table contradicts itself. Update trouble.</>,
          <>That’s just one more row: Altmarkt, Jan, Graz, cheese. The key allows it.</>,
        ]}
        right="A, B, C"
        check={<>Give the towns a table of their own, <code>Market(market, town)</code>. Then a new market is one row, deleting Mia’s stall loses no town, and a move changes one cell. All three are gone.</>}
      />
    ),
  },
  {
    id: "nf-a2", band: 1,
    statement: <>A table has the columns A, B, C and D, and the rules <Fds>{"AB -> C, B -> D"}</Fds>. How many candidate keys does it have, and what&rsquo;s its highest normal form? (Write 1, 2 or 3, and 4 for
      Boyce-Codd.)</>,
    answer: r`1,\ \ 1`, verify: "1, 1",
    solution: (
      <Solve
        idea={<>First the keys. Then go up the ladder. <strong>Second</strong> form: no ordinary column depends on a <strong>part</strong> of a key. <strong>Third</strong>: no ordinary column depends on something that isn’t a superkey. <strong>Boyce-Codd</strong>: every left side is a superkey. (Ordinary means: in no key.)</>}
        steps={[
          { do: <>No rule gives A or B, so both are in every key. AB gives C and D. That’s the only key.</>, math: r`1` },
          { do: <>The ordinary columns are C and D. In <Fds>{"B -> D"}</Fds> the left side is a part of the key, and D is ordinary. Second form fails.</>, math: r`1` },
        ]}
        check={<>See the harm: two rows with the same B and different As both store the D. For example B is a course, A a student, and D the course’s room. The room is written once for each student.</>}
      />
    ),
  },
  {
    id: "nf-a3", band: 1,
    statement: <>A table has the columns A, B, C and D, and the rules <Fds>{"A -> B, B -> CD"}</Fds>. How many of its columns are prime, and what&rsquo;s its highest normal form? (Write 1, 2 or 3, and 4 for
      Boyce-Codd.)</>,
    answer: r`1,\ \ 2`, verify: "1, 2",
    solution: (
      <Solve
        idea={<>Find the keys first, because “prime” and “part of a key” depend on them. Then test the forms from below: second (no part of a key gives an ordinary column), third (nothing but a superkey gives an ordinary column).</>}
        steps={[
          { do: <>A gives B, and B gives C and D. Nothing gives A. So A is the only key, and the only prime column.</>, math: r`1` },
          { do: <>Second form: a key of one column has no smaller part. So it can’t fail.</> },
          { do: <>Third form: <Fds>{"B -> CD"}</Fds>. B isn’t a superkey, and C and D aren’t prime. It fails.</>, math: r`2` },
        ]}
        check={<>The repair: split into <code>AB</code> and <code>BCD</code>. In the first the key is A, in the second it’s B, and every left side is a key. Notice the general rule: if all keys are single columns, second form is free.</>}
      />
    ),
  },
  {
    id: "nf-a4", band: 1, many: true,
    statement: <>The only candidate key is <code>{"{order, item}"}</code>. Which of these dependencies break <em>second</em> normal form?</>,
    options: opts(<Fds>{"order -> date"}</Fds>, <Fds>{"item -> price"}</Fds>, <Fds>{"date -> weekday"}</Fds>, <Fds>{"order item -> amount"}</Fds>),
    verify: "A, B",
    solution: (
      <Solve
        idea={<>Second normal form is about one thing: does an ordinary column depend on <strong>a part</strong> of the key? So look at each left side and ask: is it a part of <code>{"{order, item}"}</code>, the whole key, or neither?</>}
        choices={[
          <><code>order</code> is a part of the key, and <code>date</code> is ordinary. It breaks second form.</>,
          <><code>item</code> is a part of the key, and <code>price</code> is ordinary. It breaks second form.</>,
          <><code>date</code> isn’t part of the key. It’s an ordinary column that gives another one. That breaks <strong>third</strong> form.</>,
          <>The amount depends on the whole key, on the order <strong>and</strong> the item. That’s how it should be, so nothing is wrong here.</>,
        ]}
        right="A, B"
        check={<>The repair follows the arrows: a table for orders (with the date), one for items (with the price), one for dates and weekdays, and one with order, item and amount.</>}
      />
    ),
  },
  {
    id: "nf-a5", band: 1, many: true,
    statement: <>Four tables with the columns A, B and C, each with its own rules. Which are in Boyce-Codd normal form?</>,
    options: opts(<Fds>{"A -> BC"}</Fds>, <Fds>{"AB -> C, C -> A"}</Fds>, <Fds>{"A -> B, B -> C, C -> A"}</Fds>, <>No rules at all</>),
    verify: "A, C, D",
    solution: (
      <Solve
        idea={<><strong>Boyce-Codd</strong> has one simple rule: every left side must be a superkey. So for each rule work out the closure of the left side, and see whether it reaches everything.</>}
        choices={[
          <>From A you reach B and C, so A is a key. The left side of the only rule is a key, and that’s all that Boyce-Codd asks for.</>,
          <>AB gives everything. But C gives only A. <code>(C)⁺ = AC</code>, and B is missing. Not fine.</>,
          <>A gives B, B gives C, C gives A. Each column alone reaches everything. Fine.</>,
          <>A normal form is only broken by a rule with a bad left side. Without any rules there’s nothing that could break it.</>,
        ]}
        right="A, C, D"
        check={<>In B, two rows such as a1 b1 c1 and a1 b2 c1 obey both rules, and both store that c1 goes with a1. That repeat is just what Boyce-Codd forbids. In A, C and D no fact can be stored twice.</>}
      />
    ),
  },
  {
    id: "nf-b1", band: 2,
    statement: (
      <>
        A small airport keeps this table. A gate serves one flight a day.
        <Fds block>{"flight date -> gate pilot, gate date -> flight, gate -> terminal, pilot -> licence"}</Fds>
        Take the last three dependencies in this order. For each, give the lowest normal form that it breaks: 2, 3, or 4 for Boyce-Codd, and 0 if it breaks none.
      </>
    ),
    answer: r`0,\ \ 2,\ \ 3`, verify: "0, 2, 3",
    solution: (
      <Solve
        idea={<>Find <strong>all</strong> keys first. That’s the trap here: with two keys, more columns are parts of a key than you’d think. Then ask of each rule: is the left side a superkey (fine), a part of some key (second form broken), or something else (third broken)? And is the right side prime?</>}
        steps={[
          { do: <>Keys: flight and date give gate and pilot, and then the rest. Gate and date give the flight, and then everything too.</>, math: r`\{\text{flight, date}\}, \quad \{\text{gate, date}\}` },
          { do: <>Prime: flight, date, gate.</> },
          { do: <><Fds>{"gate date -> flight"}</Fds>: a key stands on the left.</>, math: r`0` },
          { do: <><Fds>{"gate -> terminal"}</Fds>: gate is a part of the second key, and terminal is ordinary.</>, math: r`2` },
          { do: <><Fds>{"pilot -> licence"}</Fds>: pilot is in no key, and licence is ordinary.</>, math: r`3` },
        ]}
        check={<>Whoever only finds the key <code>{"{flight, date}"}</code> gets 3 for the terminal. So always look for all keys before you talk about parts of keys.</>}
      />
    ),
  },
  {
    id: "nf-b2", band: 2,
    statement: (
      <>
        This isn&rsquo;t in first normal form. Write one row for each boat and each person in its crew. How many rows does the new table have, how many columns has its key, and what&rsquo;s its highest normal form? (Write 1, 2
        or 3, and 4 for Boyce-Codd.) A boat has one harbour, and a person can sail on several boats.
        <RowTable name="Boat" cols="boat* harbour crew" rows="Alba Kiel Ana,_Ben,_Cem | Brisa Riga Dee | Corsa Kiel Ana,_Dee" />
      </>
    ),
    answer: r`6,\ \ 2,\ \ 1`, verify: "6, 2, 1",
    solution: (
      <Solve
        idea={<><strong>First normal form</strong> wants one value in each cell. So a list has to be pulled apart: one row for each person. But everything beside the list is repeated then. So the key has to grow, and new trouble appears.</>}
        steps={[
          { do: <>One row for each boat and person.</>, why: <><RowTable cols="boat harbour person" rows="Alba Kiel Ana | Alba Kiel Ben | Alba Kiel Cem | Brisa Riga Dee | Corsa Kiel Ana | Corsa Kiel Dee" /><MathBlock tight>{r`3 + 1 + 2 = 6`}</MathBlock></> },
          { do: <>Alba stands in three rows, Ana in two. So neither alone is a key. The pair is.</>, math: r`2 \text{ columns}` },
          { do: <>The harbour depends on the boat alone, a part of the key. Second form fails.</>, math: r`1` },
        ]}
        check={<>That’s typical: pulling a list apart cures first form and breaks second. The better way is two tables: <code>Boat(boat, harbour)</code> with 3 rows and <code>Crew(boat, person)</code> with 6. Then nothing is repeated.</>}
      />
    ),
  },
  {
    id: "nf-b3", band: 2, many: true,
    statement: <>Which are always true? (Every left side has at least one column.)</>,
    options: opts(
      <>If every candidate key is a single column, the table is in second normal form.</>,
      <>If every column is prime, the table is in Boyce-Codd normal form.</>,
      <>A table in third normal form with only one candidate key is in Boyce-Codd normal form.</>,
      <>If no ordinary column depends on other ordinary columns, the table is in third normal form.</>,
    ),
    verify: "A, C",
    solution: (
      <Solve
        idea={<>To prove a claim, use the definitions. To knock one out, look for a counterexample with few columns. Try three columns first: that’s nearly always enough.</>}
        choices={[
          <>A single column has no smaller part. So nothing can depend on a part of a key.</>,
          <>Third form follows, but not more. In <code>ABC</code> with <Fds>{"AB -> C, C -> A"}</Fds> all columns are prime, and C is no superkey.</>,
          <>Third form is more generous than Boyce-Codd only if a <strong>prime</strong> column stands on the right of a left side that’s no superkey. For that you need a second key. With one key they’re the same.</>,
          <>It forgets the parts of the key. In <code>ABC</code> with <Fds>{"A -> C"}</Fds> the key is <code>AB</code>, and C depends on a part of it. Not even second form.</>,
        ]}
        right="A, C"
        check={<>Look at D again: “ordinary depends on ordinary” is only one way to break third form. “Ordinary depends on a part of a key” is the other. Third form contains second.</>}
      />
    ),
  },
  {
    id: "nf-b4", band: 2,
    statement: <>A table has the columns A, B, C, D and E, and the rules <Fds>{"BC -> A, BE -> C, C -> D, D -> B"}</Fds>. How many candidate keys does it have, and what&rsquo;s its highest normal form? (Write 1, 2 or 3, and 4
      for Boyce-Codd.)</>,
    answer: r`3,\ \ 1`, verify: "3, 1",
    solution: (
      <Solve
        idea={<>E is on no right side, so it’s in every key. Try E with each other column. Then look for parts of keys that give ordinary columns, and work with <strong>closures</strong>, because the written rules don’t show everything.</>}
        steps={[
          { do: <>E is on no right side, so it’s in every key. Try it with one other column.</>, why: <><RowTable cols="set way result" rows="BE C,_then_D_and_A key | CE D,_then_B,_then_A key | DE B,_then_C_and_A key | AE nothing stuck" /><MathBlock tight>{r`3 \text{ keys: } BE, CE, DE`}</MathBlock></> },
          { do: <>Prime: B, C, D and E. Ordinary: only A.</> },
          { do: <>Parts of the keys: B, C, D, E alone. Work out C.</>, math: r`(C)^+ = CDBA` },
          { do: <>So C, a part of the key CE, gives the ordinary column A. Second form fails.</>, math: r`1` },
        ]}
        check={<>None of the four written rules shows it. Only <Fds>{"BC -> A"}</Fds> has an ordinary column on the right, and BC isn’t a part of a key. But C gives D and D gives B, so C has B with it anyway. That’s why you work out closures.</>}
      />
    ),
  },
  {
    id: "nf-b5", band: 2, many: true,
    statement: <>The table <code>Club(club, coach, day)</code> says who trains where and when. A club has several coaches and several days, and each coach of a club is there on each of its days. A coach may work for many
      clubs. There are no other rules. Which are true?</>,
    options: opts(<>The table is in Boyce-Codd normal form.</>, <>The table is in fourth normal form.</>, <>A club with 3 coaches and 5 days takes 15 rows.</>, <>One more day for that club takes one more row.</>),
    verify: "A, C",
    solution: (
      <Solve
        idea={<>Here nothing depends on anything in the usual sense: a club has several coaches and several days. But coaches and days have nothing to do with each other, so the table must store <strong>every combination</strong>. That’s a <strong>multivalued dependency</strong>, club ↠ coach. Fourth normal form forbids it unless the left side is a superkey.</>}
        choices={[
          <>There are no rules <Fds>{"X -> Y"}</Fds> at all, so the key is all three columns, and nothing can break Boyce-Codd.</>,
          <>club ↠ coach holds, and club isn’t a superkey. So fourth form fails.</>,
          <>Coaches and days are independent, so every coach has to be written down with every day. That’s <M>{r`3 \cdot 5 = 15`}</M> rows.</>,
          <>The new day has to be stored with each of the 3 coaches. Three rows.</>,
        ]}
        right="A, C"
        check={<>Split into (club, coach) and (club, day): that’s <M>{r`3 + 5 = 8`}</M> rows instead of 15, and a new day is one row. So Boyce-Codd isn’t always enough.</>}
      />
    ),
  },
  {
    id: "nf-b6", band: 2, many: true,
    statement: <>A table has the columns A, B, C and D, and the one rule <Fds>{"AB -> CD"}</Fds>. It&rsquo;s in Boyce-Codd normal form. Then you learn one more rule. After which of these is the table still in third, but no
      longer in Boyce-Codd?</>,
    options: opts(<Fds>{"C -> D"}</Fds>, <Fds>{"C -> B"}</Fds>, <Fds>{"A -> D"}</Fds>, <Fds>{"CD -> A"}</Fds>),
    verify: "B, D",
    solution: (
      <Solve
        idea={<>Third form forgives a left side that’s no superkey if the right side is <strong>prime</strong>. So for each new rule: is the left side a superkey? (Then Boyce-Codd stays.) If not: is what it gives in some key?</>}
        steps={[
          { do: <>None of the new left sides reaches everything: C, C, A, CD. So Boyce-Codd is lost each time. Now look at the right side. The key is AB, so A and B are prime.</> },
        ]}
        choices={[
          <>D is ordinary, and C isn’t a part of a key. Third fails. The table drops to second.</>,
          <>C alone isn’t a key, so Boyce-Codd fails. But B is part of the key AB, so it’s prime, and the third form allows that.</>,
          <>D is ordinary, and A is a part of the key. Even second fails.</>,
          <>CD gives A, but it never reaches B. So it isn’t a key, and Boyce-Codd fails. But A is part of the key AB, so it’s prime, and the third form allows that.</>,
        ]}
        right="B, D"
        check={<>In B and D a second key appears: AC in B (C gives B), and BCD in D (CD gives A). That’s no accident: with only one key, third form and Boyce-Codd are the same thing.</>}
      />
    ),
  },
  {
    id: "nf-b7", band: 2, many: true,
    statement: <>A hospital keeps <code>Care(patient, ward, doctor)</code>. In each ward a patient has one doctor, and every doctor works in one ward only. Which are true?</>,
    options: opts(<><code>{"{patient, ward}"}</code> is a candidate key.</>, <><code>{"{patient, doctor}"}</code> is a candidate key.</>, <>The table is in Boyce-Codd normal form.</>, <>The ward of one doctor can appear in many rows.</>),
    verify: "A, B, D",
    solution: (
      <Solve
        idea={<>Write the two sentences as rules, one after the other: <Fds>{"patient ward -> doctor, doctor -> ward"}</Fds>. The first says “in each ward a patient has one doctor”, the second “every doctor works in one ward only”. Then find the keys, and test the left sides.</>}
        choices={[
          <>Patient and ward give the doctor, so the two reach all three columns. Neither can be left out, so the pair is a candidate key.</>,
          <>The doctor gives the ward. So patient and doctor give everything.</>,
          <>In <Fds>{"doctor -> ward"}</Fds> the left side is no superkey: a doctor has many patients. It fails.</>,
          <>A doctor with 20 patients has 20 rows, and each repeats the ward.</>,
        ]}
        right="A, B, D"
        check={<>The table is still in third form, because the ward is prime. This is the standard example of a table in third form that isn’t in Boyce-Codd. And C and D can’t both be true: Boyce-Codd means that no such fact is repeated.</>}
      />
    ),
  },
  {
    id: "nf-b8", band: 2,
    statement: <>A chain has 4 shops, and each sells the same 5 products. <code>Sale(shop, product, day, sold, town, price)</code> has one row for each shop, product and day, and holds 30 days. A shop has one town, a product one
      price everywhere. In how many rows do you find the town of one shop? In how many the price of one product? And how many rows does a separate table of shops and towns need?</>,
    answer: r`150,\ \ 120,\ \ 4`, verify: "150, 120, 4",
    solution: (
      <Solve
        idea={<>The table has one row for each combination of shop, product and day. A fact about the shop alone is repeated for every product and day. So count the rows that belong to <strong>one</strong> shop, and those of <strong>one</strong> product.</>}
        steps={[
          { do: <>One shop: 5 products on 30 days.</>, math: r`5 \cdot 30 = 150` },
          { do: <>One product: 4 shops on 30 days.</>, math: r`4 \cdot 30 = 120` },
          { do: <>A table of shops has one row for each.</>, math: r`4` },
        ]}
        check={<>All rows are <M>{r`4 \cdot 5 \cdot 30 = 600`}</M>. A quarter of them belong to one shop, 150, and a fifth to one product, 120. If a price changes, 120 cells must change, and with a separate table only one.</>}
      />
    ),
  },
  {
    id: "nf-c1", band: 3,
    statement: (
      <>
        A table has the seven columns A to G and nine rules:
        <Fds block>{"C -> F, BE -> G, A -> E, G -> B, E -> C, ACD -> F, B -> D, F -> G, D -> A"}</Fds>
        How many candidate keys does it have, and what&rsquo;s its highest normal form? (Write 1, 2 or 3, and 4 for Boyce-Codd.)
      </>
    ),
    hints: [<span key="1">Leave the two rules with longer left sides aside at first, and follow the arrows from A.</span>, <span key="2">Where do you arrive after seven steps? What does that say about every single column?</span>],
    answer: r`7,\ \ 4`, verify: "7, 4",
    technique: "a circle through all columns makes each of them a key",
    solution: (
      <Solve
        idea={<>Don’t be frightened by nine rules. Start with one column and see how far it gets. If it comes round to itself, all columns on the way are equal partners.</>}
        steps={[
          { do: <>Start with A and follow the rules from one column to the next.</>, math: r`A \to E \to C \to F \to G \to B \to D \to A` },
          { do: <>That’s a ring through all seven. So each column alone gives everything.</>, math: r`7 \text{ keys}` },
          { do: <>A longer key can’t exist, because it would contain one of these.</> },
          { do: <>Every left side contains at least one column, so every left side is a superkey. The long ones, <Fds>{"BE -> G"}</Fds> and <Fds>{"ACD -> F"}</Fds>, too.</>, math: r`4 \text{ (Boyce-Codd)}` },
        ]}
        check={<>What does this mean for the rows? No two different rows can agree in any column. So nothing can ever be written twice, and that’s the whole purpose of normal forms.</>}
      />
    ),
  },
  {
    id: "nf-c2", band: 3,
    statement: <>Two tables, and neither is in Boyce-Codd normal form. In the first, every candidate key is a single column. In the second, every column is prime. What is the highest normal form of each? (Write 1, 2 or 3. Every
      left side has at least one column.)</>,
    hints: [<span key="1">You don&rsquo;t need the rules. What does each fact about the keys guarantee, and what can&rsquo;t it allow?</span>, <span key="2">Suppose the first table were in third. Then some rule has a prime column on the right. In that table, what is a prime column?</span>],
    answer: r`2,\ \ 3`, verify: "2, 3",
    technique: "let the shape of the keys decide, not the rules",
    solution: (
      <Solve
        idea={<>Use the definitions, without any example. For the first table: single columns have no parts. For the second: a prime right side can’t break third form. And compare third form with Boyce-Codd.</>}
        steps={[
          { do: <>First table. Second form holds, because a single column has no smaller part.</> },
          { do: <>Suppose third form held as well. Boyce-Codd fails, so some left side is no superkey, and by third form it gives a <strong>prime</strong> column. But here a prime column is a whole key, and gives everything. Then the left side would be a superkey after all. A contradiction.</>, math: r`2` },
          { do: <>Second table. Every right side is prime, so nothing can break third form. Boyce-Codd fails, as given.</>, math: r`3` },
        ]}
        check={<>One example for each. <Fds>{"A -> B, B -> C"}</Fds> has the only key A and breaks third form. <Fds>{"AB -> C, C -> A"}</Fds> has the keys AB and BC, all columns prime, and is in third form only.</>}
      />
    ),
  },
  {
    id: "nf-c3", band: 3, many: true,
    statement: <>A table is in third normal form, and not in Boyce-Codd. Which of these must be true?</>,
    hints: [<span key="1">Take the dependency that breaks Boyce-Codd, <code>X → b</code>. What do you know about X and about b?</span>, <span key="2">b is in some key K. Throw b out of K and put X in. What do you get?</span>],
    options: opts(<>It has at least two candidate keys.</>, <>Two of its candidate keys share a column.</>, <>None of its candidate keys is a single column.</>, <>Every column is prime.</>),
    verify: "A, B",
    technique: "swap the column for the left side that gives it",
    solution: (
      <Solve
        idea={<>Boyce-Codd fails, so there’s a rule <M>{r`X \to b`}</M> where X isn’t a superkey. Third form holds, so b is prime: it’s in some key K. Now play with K.</>}
        steps={[
          { do: <>K has other columns besides b. Otherwise b alone would be a key, and X, which gives b, would be a superkey.</> },
          { do: <>Take b out of K and put X in. This set gives b back, so it gives everything. So it contains a candidate key without b.</> },
        ]}
        choices={[
          <>K is one key. The steps above build a second one that doesn’t contain b. So there are at least two.</>,
          <>The new key has a column from K. If it lay completely inside X, then X would be a superkey. So the two share a column.</>,
          <>Only these two keys need several columns. A third one may be single. In <code>ABCD</code> with <Fds>{"D -> ABC, AB -> D, C -> A"}</Fds> the column D alone is a key.</>,
          <>Other columns may be ordinary. In <code>ABCD</code> with <Fds>{"AB -> CD, C -> B"}</Fds> the keys are AB and AC, and D is in neither.</>,
        ]}
        right="A, B"
        check={<>See A and B in a real table: patient, ward and doctor. The keys are <code>{"{patient, ward}"}</code> and <code>{"{patient, doctor}"}</code>. Two keys, and they share the patient.</>}
      />
    ),
  },
  {
    id: "nf-c4", band: 3, many: true,
    statement: <>A table has the columns A, B, C and D, and the one rule <Fds>{"A -> CD"}</Fds>. It&rsquo;s only in first normal form. You learn one more rule. Which of these lifts the table to Boyce-Codd at once?</>,
    hints: [<span key="1">The rule that you have does harm because its left side isn&rsquo;t a superkey. What has to change?</span>, <span key="2">A must give B in the end. And the new left side must be a superkey itself.</span>],
    options: opts(<Fds>{"A -> B"}</Fds>, <Fds>{"B -> A"}</Fds>, <Fds>{"CD -> AB"}</Fds>, <Fds>{"C -> B"}</Fds>),
    verify: "A, C",
    technique: "a rule is harmless once its left side is a superkey",
    solution: (
      <Solve
        idea={<>One more rule can <strong>lift</strong> a table, if it turns the troublesome left side into a key. Here the trouble is <Fds>{"A -> CD"}</Fds>: A isn’t a superkey, because B is missing. So ask after each new rule: is A a superkey now, and is the new left side one too?</>}
        choices={[
          <>Now A gives everything. A is the key, and both rules start from it. Boyce-Codd.</>,
          <>B gives A, and then C and D. So B is the key. A still isn’t one, and the ordinary C and D depend on it. Second form.</>,
          <>A gives CD, and CD gives A and B. So A and CD are both keys. Boyce-Codd.</>,
          <>A gives C, and C gives B. So A is the key. But C isn’t a superkey, and it gives the ordinary B. Second form.</>,
        ]}
        right="A, C"
        check={<>One rule more and less trouble: how can that be? A rule forbids some rows. In A and C, it forbids just those rows that would have repeated a fact.</>}
      />
    ),
  },
];
