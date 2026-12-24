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
      <>
        <p>These are the insert, the delete and the update trouble, in this order. All three come from <Fds>{"market -> town"}</Fds>, a fact about the market alone that stands in rows about pairs.</p>
        <p><strong>D</strong> is one more row: Altmarkt, Jan, Graz, cheese. The key allows it.</p>
        <p><strong>Check:</strong> give the towns a table <code>Market(market, town)</code>, and A, B and C are gone.</p>
      </>
    ),
  },
  {
    id: "nf-a2", band: 1,
    statement: <>A table has the columns A, B, C and D, and the rules <Fds>{"AB -> C, B -> D"}</Fds>. How many candidate keys does it have, and what&rsquo;s its highest normal form? (Write 1, 2 or 3, and 4 for
      Boyce-Codd.)</>,
    answer: r`1,\ \ 1`, verify: "1, 1",
    solution: (
      <>
        <p>No rule gives A or B, so both are in every key. And <code>AB</code> gives C and D. One key. The ordinary columns are C and D.</p>
        <p>D depends on B, which is only a part of the key. So second normal form fails, and the table stays in first.</p>
        <p><strong>Check:</strong> two rows may share B and differ in A. Then D is written twice.</p>
      </>
    ),
  },
  {
    id: "nf-a3", band: 1,
    statement: <>A table has the columns A, B, C and D, and the rules <Fds>{"A -> B, B -> CD"}</Fds>. How many of its columns are prime, and what&rsquo;s its highest normal form? (Write 1, 2 or 3, and 4 for
      Boyce-Codd.)</>,
    answer: r`1,\ \ 2`, verify: "1, 2",
    solution: (
      <>
        <p>A gives everything and nothing gives A. So A is the only key, and the only prime column.</p>
        <p>A key of one column has no smaller part, so second normal form holds. But C and D depend on B, which isn&rsquo;t a superkey, and they aren&rsquo;t prime. Third fails.</p>
        <p><strong>Check:</strong> split the table into <code>AB</code> and <code>BCD</code>, and in both of them every left side is a key.</p>
      </>
    ),
  },
  {
    id: "nf-a4", band: 1, many: true,
    statement: <>The only candidate key is <code>{"{order, item}"}</code>. Which of these dependencies break <em>second</em> normal form?</>,
    options: opts(<Fds>{"order -> date"}</Fds>, <Fds>{"item -> price"}</Fds>, <Fds>{"date -> weekday"}</Fds>, <Fds>{"order item -> amount"}</Fds>),
    verify: "A, B",
    solution: (
      <>
        <p>A and B have a part of the key on the left, and an ordinary column on the right.</p>
        <p><strong>C</strong> has an ordinary column on the left, not a part of the key. It breaks third normal form. <strong>D</strong> has the whole key on the left, as it should be.</p>
        <p><strong>Check:</strong> ask of each left side: is it a piece of a key, a whole key, or neither?</p>
      </>
    ),
  },
  {
    id: "nf-a5", band: 1, many: true,
    statement: <>Four tables with the columns A, B and C, each with its own rules. Which are in Boyce-Codd normal form?</>,
    options: opts(<Fds>{"A -> BC"}</Fds>, <Fds>{"AB -> C, C -> A"}</Fds>, <Fds>{"A -> B, B -> C, C -> A"}</Fds>, <>No rules at all</>),
    verify: "A, C, D",
    solution: (
      <>
        <p>A: the left side is the key. C: each column gives the next, so each is a key alone, and every left side is a superkey. D: there&rsquo;s no dependency that could break anything.</p>
        <p><strong>B</strong> has <Fds>{"C -> A"}</Fds>, and C doesn&rsquo;t give B. So C isn&rsquo;t a superkey.</p>
        <p><strong>Check:</strong> in B two rows such as <code>a1 b1 c1</code> and <code>a1 b2 c1</code> obey both rules, and store &ldquo;c1 goes with a1&rdquo; twice.</p>
      </>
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
      <>
        <p>The keys first: <code>{"{flight, date}"}</code>, and since gate and date give the flight, <code>{"{gate, date}"}</code> too. Prime: flight, date and gate.</p>
        <p><Fds>{"gate date -> flight"}</Fds> has a key on the left: 0. In <Fds>{"gate -> terminal"}</Fds> the left side is a part of the second key, and terminal isn&rsquo;t prime: 2. A pilot is no part of any key, and
          the licence isn&rsquo;t prime: 3.</p>
        <p><strong>Check:</strong> whoever looks only at the key <code>{"{flight, date}"}</code> gets 3 for the terminal.</p>
      </>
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
      <>
        <p><code>3 + 1 + 2 = 6</code> rows. Alba now stands in three of them, so the key grows to <code>{"{boat, person}"}</code>.</p>
        <p>The harbour depends on the boat alone, a part of the key. So it&rsquo;s first normal form and no more.</p>
        <p><strong>Check:</strong> that&rsquo;s typical. Pulling a list apart gives you one value in each cell, and repeats everything that stood beside the list. A second table for the crew avoids both.</p>
      </>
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
      <>
        <p>A: a single column has no smaller part to depend on. C: third allows more than Boyce-Codd only for a prime column on the right, and that takes a second key.</p>
        <p><strong>B</strong> gives third, not more. In <code>ABC</code> with <Fds>{"AB -> C, C -> A"}</Fds> every column is prime, and C is no superkey.</p>
        <p><strong>D</strong> forgets the parts of the key. In <code>ABC</code> with <Fds>{"A -> C"}</Fds> the key is <code>AB</code>, and the table isn&rsquo;t even in second.</p>
        <p><strong>Check:</strong> three columns are enough for both counterexamples. Try three first.</p>
      </>
    ),
  },
  {
    id: "nf-b4", band: 2,
    statement: <>A table has the columns A, B, C, D and E, and the rules <Fds>{"BC -> A, BE -> C, C -> D, D -> B"}</Fds>. How many candidate keys does it have, and what&rsquo;s its highest normal form? (Write 1, 2 or 3, and 4
      for Boyce-Codd.)</>,
    answer: r`3,\ \ 1`, verify: "3, 1",
    solution: (
      <>
        <p>Nothing gives E, so it&rsquo;s in every key. E alone gives nothing. With B: C, D and A follow. With C: D, B and A. With D: B, C and A. With A: nothing new. So the keys are <code>BE</code>, <code>CE</code> and{" "}
          <code>DE</code>, and A is the only ordinary column.</p>
        <p>Now the parts of the keys: C gives D, then B, and with <code>BC</code> also A. So A depends on C, a part of the key <code>CE</code>. Second fails.</p>
        <p><strong>Check:</strong> none of the four rules shows it. Only <Fds>{"BC -> A"}</Fds> has an ordinary column on the right, and <code>BC</code> isn&rsquo;t a part of a key.</p>
      </>
    ),
  },
  {
    id: "nf-b5", band: 2, many: true,
    statement: <>The table <code>Club(club, coach, day)</code> says who trains where and when. A club has several coaches and several days, and each coach of a club is there on each of its days. A coach may work for many
      clubs. There are no other rules. Which are true?</>,
    options: opts(<>The table is in Boyce-Codd normal form.</>, <>The table is in fourth normal form.</>, <>A club with 3 coaches and 5 days takes 15 rows.</>, <>One more day for that club takes one more row.</>),
    verify: "A, C",
    solution: (
      <>
        <p>A: no column depends on others, so the key is all three, and nothing can break the form. C: every coach with every day, <code>3 × 5 = 15</code>.</p>
        <p><strong>B</strong> fails: <code>club ↠ coach</code> holds, and club isn&rsquo;t a superkey. <strong>D</strong> takes 3 rows, one for each coach.</p>
        <p><strong>Check:</strong> split into club and coach, and club and day, that&rsquo;s <code>3 + 5 = 8</code> rows, and one more day is one more row.</p>
      </>
    ),
  },
  {
    id: "nf-b6", band: 2, many: true,
    statement: <>A table has the columns A, B, C and D, and the one rule <Fds>{"AB -> CD"}</Fds>. It&rsquo;s in Boyce-Codd normal form. Then you learn one more rule. After which of these is the table still in third, but no
      longer in Boyce-Codd?</>,
    options: opts(<Fds>{"C -> D"}</Fds>, <Fds>{"C -> B"}</Fds>, <Fds>{"A -> D"}</Fds>, <Fds>{"CD -> A"}</Fds>),
    verify: "B, D",
    solution: (
      <>
        <p>None of the new left sides is a superkey, so Boyce-Codd is lost each time. Third survives if the right side is prime. That&rsquo;s so for B and for A, which are both in the key <code>AB</code>.</p>
        <p><strong>A</strong> puts D, an ordinary column, behind C. It ends in second. <strong>C</strong> puts D behind a part of the key. It ends in first.</p>
        <p><strong>Check:</strong> in B and D a second key appears, <code>AC</code> and <code>BCD</code>. A table with only one key can&rsquo;t be in third without being in Boyce-Codd.</p>
      </>
    ),
  },
  {
    id: "nf-b7", band: 2, many: true,
    statement: <>A hospital keeps <code>Care(patient, ward, doctor)</code>. In each ward a patient has one doctor, and every doctor works in one ward only. Which are true?</>,
    options: opts(<><code>{"{patient, ward}"}</code> is a candidate key.</>, <><code>{"{patient, doctor}"}</code> is a candidate key.</>, <>The table is in Boyce-Codd normal form.</>, <>The ward of one doctor can appear in many rows.</>),
    verify: "A, B, D",
    solution: (
      <>
        <p>The rules are <Fds>{"patient ward -> doctor, doctor -> ward"}</Fds>. A is the first one. B: the doctor gives the ward. D: a doctor with 20 patients has 20 rows, and each repeats the ward.</p>
        <p><strong>C</strong> fails, since a doctor alone isn&rsquo;t a superkey. The table is in third, because ward is prime.</p>
        <p><strong>Check:</strong> C and D can&rsquo;t both be true. Boyce-Codd means that no left side can repeat.</p>
      </>
    ),
  },
  {
    id: "nf-b8", band: 2,
    statement: <>A chain has 4 shops, and each sells the same 5 products. <code>Sale(shop, product, day, sold, town, price)</code> has one row for each shop, product and day, and holds 30 days. A shop has one town, a product one
      price everywhere. In how many rows do you find the town of one shop? In how many the price of one product? And how many rows does a separate table of shops and towns need?</>,
    answer: r`150,\ \ 120,\ \ 4`, verify: "150, 120, 4",
    solution: (
      <>
        <p>One shop: 5 products on 30 days, 150 rows. One product: 4 shops on 30 days, 120 rows. A table of shops has 4 rows.</p>
        <p><strong>Check:</strong> all rows together are <code>4 × 5 × 30 = 600</code>, and <code>600 / 4 = 150</code>, <code>600 / 5 = 120</code>.</p>
      </>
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
      <>
        <p>A gives E, then C, F, G, B, D, and D gives A again. The circle runs through all seven columns. So each one alone gives everything: 7 candidate keys, and a longer set can&rsquo;t be one.</p>
        <p>So every left side is a superkey, those of the two long rules as well. Boyce-Codd, without testing a single rule.</p>
        <p><strong>Check:</strong> no two different rows can agree in any column here. So nothing can be written twice.</p>
      </>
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
      <>
        <p>First table: a single column has no parts, so second holds. Now suppose third held too. As Boyce-Codd fails, some left side that&rsquo;s no superkey gives a prime column. But a prime column is a whole key here, and gives
          everything. So the left side would be a superkey after all. Third can&rsquo;t hold: 2.</p>
        <p>Second table: every right side is prime, so nothing can break third: 3.</p>
        <p><strong>Check:</strong> <Fds>{"A -> B, B -> C"}</Fds> is a table of the first kind, <Fds>{"AB -> C, C -> A"}</Fds> one of the second.</p>
      </>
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
      <>
        <p>X isn&rsquo;t a superkey and b is prime, so b is in some key K. K has other columns too, or X would give a whole key. Replace b in K by X. That set gives b, so it gives everything, and it holds a candidate key without b. So
          there are two keys: A.</p>
        <p>The new key must share a column with K. If it lay inside X alone, X would be a superkey. So B holds as well.</p>
        <p><strong>C</strong> speaks of all keys, and only these two need several columns. In <code>ABCD</code> with <Fds>{"D -> ABC, AB -> D, C -> A"}</Fds> the column D is a key alone, and C still breaks Boyce-Codd.</p>
        <p><strong>D</strong>: in <code>ABCD</code> with <Fds>{"AB -> CD, C -> B"}</Fds> the keys are <code>AB</code> and <code>AC</code>, and D is in neither.</p>
        <p><strong>Check:</strong> all of it at once in a real table: patient, ward and doctor from above, with <code>{"{patient, ward}"}</code> and <code>{"{patient, doctor}"}</code>.</p>
      </>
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
      <>
        <p>A: now A gives everything, so it&rsquo;s the key, and both rules start from it. C: A gives <code>CD</code>, and <code>CD</code> gives the rest. So A and <code>CD</code> are both keys.</p>
        <p><strong>B</strong> makes B the only key. A still isn&rsquo;t one, and C and D depend on it: second. <strong>D</strong> makes A the key, but C gives B and isn&rsquo;t a superkey: second as well.</p>
        <p><strong>Check:</strong> a rule more, and less trouble. It&rsquo;s the same table with fewer possible rows, and here the rows that repeated something are the ones that are gone.</p>
      </>
    ),
  },
];
