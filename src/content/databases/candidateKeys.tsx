import { MathBlock, M } from "@/components/Math";
import { Solve } from "@/components/Solve";
import { Alg, RowTable, Fds } from "@/components/dbDraw";
import { opts } from "@/components/opts";
import type { Problem } from "@/components/Practice";

// Practice set for /learn/databases/finding-keys. scripts/alg_cases/ckeys.py reads the dependencies from this
// file and finds the keys by trying every set of columns.
const r = String.raw;

export const CANDIDATE_KEY_PROBLEMS: Problem[] = [
  {
    id: "ck-a1", band: 1, many: true,
    statement: <>A table has the columns A, B, C and D, and the rules <Fds>{"AB -> C, C -> A"}</Fds>. Which columns are in every candidate key?</>,
    options: opts(<>A</>, <>B</>, <>C</>, <>D</>),
    verify: "B, D",
    solution: (
      <Solve
        idea={<>A <strong>candidate key</strong> is a smallest set of columns that determines all others. To find what must be in every key, look at the right sides of the rules. A column that’s on <strong>no right side</strong> can’t be obtained from anything. So you have to bring it yourself.</>}
        steps={[
          { do: <>The right sides are C and A. So B and D appear on none.</> },
        ]}
        choices={[
          <>A stands on a right side, because C gives A. So a key can do without it: B, C and D together reach everything.</>,
          <>B is on no right side, so no rule can ever give it. A key has to reach B, so it must contain it from the start.</>,
          <>C stands on a right side, because A and B give C. So a key can do without it: A, B and D together reach everything.</>,
          <>D isn’t in any rule at all. Nobody gives it, so it must be in every key.</>,
        ]}
        right="B, D"
        check={<>Take only B and D: no rule fires, so <code>(BD)⁺ = BD</code>. One more is needed. With A you get C, with C you get A. So the keys are ABD and BCD, and B and D are in both.</>}
      />
    ),
  },
  {
    id: "ck-a2", band: 1,
    statement: <>The columns are A, B, C, D and E, and the rules are <Fds>{"A -> B, AC -> D, D -> E"}</Fds>. How many candidate keys are there? How many superkeys?</>,
    answer: r`1,\ \ 8`, verify: "1, 8",
    solution: (
      <Solve
        idea={<>Start with the columns that are on no right side: they must be in every key. Work out their <strong>closure</strong>, everything they determine. If that’s all columns, you’ve found the only key. A <strong>superkey</strong> is any set that contains a key.</>}
        steps={[
          { do: <>The right sides are B, D and E. So A and C must be in.</> },
          { do: <>The closure of AC.</>, math: r`AC \to ABC \to ABCD \to ABCDE`, why: <>A gives B, AC gives D, D gives E. Everything.</> },
          { do: <>AC reaches everything, and every key must contain A and C. So AC is the only one.</>, math: r`1` },
          { do: <>Superkeys: A and C are fixed, and B, D, E may each be in or out.</>, math: r`2 \cdot 2 \cdot 2 = 8` },
        ]}
        check={<>Is AC really minimal? A alone reaches B and stops. C alone reaches nothing. So both are needed.</>}
      />
    ),
  },
  {
    id: "ck-a3", band: 1,
    statement: <>A table has 4 columns, and only trivial dependencies hold. How many candidate keys does it have? How many columns are in one? How many superkeys are there?</>,
    answer: r`1,\ \ 4,\ \ 1`, verify: "1, 4, 1",
    solution: (
      <Solve
        idea={<><strong>Trivial</strong> dependencies are like <Alg>{"AB → A"}</Alg>: they tell you nothing new. If nothing else holds, no column can be obtained from others. So you have to bring all of them.</>}
        steps={[
          { do: <>The only key is the whole table.</>, math: r`1 \text{ key, with } 4 \text{ columns}` },
          { do: <>A superkey has to contain this key. Only the whole table does.</>, math: r`1` },
        ]}
        check={<>This happens in practice: a table that only links two things, such as (student, course), has no rule between the two. Both columns together are the key.</>}
      />
    ),
  },
  {
    id: "ck-a4", band: 1, many: true,
    statement: <>The columns are A, B, C and D, and the rules are <Fds>{"A -> B, B -> C, CD -> A"}</Fds>. Which of these are candidate keys?</>,
    options: opts(<>AD</>, <>ABD</>, <>CD</>, <>BC</>),
    verify: "A, C",
    solution: (
      <Solve
        idea={<>Two tests for each candidate. Does its closure reach <strong>all</strong> columns? And is it <strong>minimal</strong>, so that no column can go? D is on no right side, so it has to be in every key.</>}
        choices={[
          <>A gives B, B gives C, and D is there. Everything. A alone lacks D, D alone gives nothing. A key.</>,
          <>It reaches everything, but the B is spare, since A gives it. A superkey, not a key.</>,
          <>C and D give A, and A gives B. Everything. C alone and D alone give nothing. A key.</>,
          <>B gives C, and then it stops. D isn’t there and can’t be obtained.</>,
        ]}
        right="A, C"
        check={<>D was out at first sight, because D has to be in every key. There’s a third key: BD. B gives C, C and D give A.</>}
      />
    ),
  },
  {
    id: "ck-a5", band: 1,
    statement: <>The columns are A, B, C, D and E, and the rules are <Fds>{"A -> B, B -> C, C -> D, D -> A"}</Fds>. How many candidate keys are there, and how many columns does each of them have?</>,
    answer: r`4,\ \ 2`, verify: "4, 2",
    solution: (
      <Solve
        idea={<>Draw the rules: A → B → C → D → A is a <strong>ring</strong>. From any point of the ring you reach all others. So one column of the ring is enough. E is in no rule, so nobody gives it.</>}
        steps={[
          { do: <>Each key consists of E and one column of the ring.</>, math: r`AE, \quad BE, \quad CE, \quad DE` },
          { do: <>So there are 4 keys, with 2 columns each.</>, math: r`4, \qquad 2` },
        ]}
        check={<>Test one: from C and E you get D, then A, then B. Everything. Would two columns of the ring be allowed in a key? No, because the second would be spare.</>}
      />
    ),
  },
  {
    id: "ck-b1", band: 2,
    statement: <>The columns are A, B, C, D and E, and the rules are <Fds>{"AC -> BE, BD -> C, AE -> D, C -> E"}</Fds>. How many candidate keys are there? How many superkeys?</>,
    answer: r`3,\ \ 11`, verify: "3, 11",
    solution: (
      <Solve
        idea={<>Go in order. First the column that must be in (on no right side). Then add one more column, then two, and work out the closures. Once you’ve found a key, skip every set that contains it.</>}
        steps={[
          { do: <>The right sides are B, E, C, D and E. Only A is missing. <code>A⁺ = A</code>, so it needs company.</> },
          { do: <>A alone isn’t enough. So try A with one other column.</>, why: <><RowTable cols="set closure result" rows="AB AB stuck | AC ABCDE key | AD AD stuck | AE ADE stuck" /></> },
          { do: <>Three columns with A and without C.</>, why: <><RowTable cols="set closure result" rows="ABD ABCDE key | ABE ABCDE key | ADE ADE stuck" />ABD: BD gives C, then C gives E. ABE: AE gives D, then BD gives C.<MathBlock tight>{r`3 \text{ keys: } AC, ABD, ABE`}</MathBlock></> },
          { do: <>Superkeys with A and C: B, D and E are free.</>, math: r`2 \cdot 2 \cdot 2 = 8` },
          { do: <>Superkeys with A and without C: they need B, and D or E or both.</>, math: r`3, \qquad 8 + 3 = 11` },
        ]}
        check={<>16 sets contain A. The ones that fail are A, AB, AD, AE and ADE, so 5. And <M>{r`16 - 5 = 11`}</M>.</>}
      />
    ),
  },
  {
    id: "ck-b2", band: 2, many: true,
    statement: <>The columns are A, B, C, D and E, and the rules are <Fds>{"AB -> C, C -> BD, D -> E"}</Fds>. Which columns are prime?</>,
    options: opts(<>A</>, <>B</>, <>C</>, <>D</>),
    verify: "A, B, C",
    solution: (
      <Solve
        idea={<>A column is <strong>prime</strong> if it’s in at least one candidate key. So you have to find all keys first. A is on no right side, so it’s in every key. Then try A with each other column.</>}
        steps={[
          { do: <>Every key contains A. So try A with one other column.</>, why: <><RowTable cols="set closure result" rows="AB ABCDE key | AC ABCDE key | AD ADE stuck | AE AE stuck" /></> },
          { do: <>Without B and C there’s only ADE left, and that’s stuck too. So the keys are AB and AC.</> },
        ]}
        choices={[
          <>A stands in both keys, AB and AC. A column is prime if it’s in at least one candidate key, so A is prime.</>,
          <>B stands in the key AB. One key is enough to make a column prime.</>,
          <>C stands in the key AC. So it’s prime too, although it also stands on the right side of a rule.</>,
          <>It only leads to E. It’s in no key, although it stands on a left side.</>,
        ]}
        right="A, B, C"
        check={<>A trap is to call every column on a left side prime. D shows that it isn’t so. What counts is only whether a key contains it.</>}
      />
    ),
  },
  {
    id: "ck-b3", band: 2, many: true,
    statement: <>In a set of rules, no rule has the same column on both of its sides. Which statements are always true?</>,
    options: opts(
      <>A column that&rsquo;s on no right side is in every candidate key.</>,
      <>If there&rsquo;s only one candidate key, it consists of exactly the columns that are on no right side.</>,
      <>A column that&rsquo;s on some left side and on some right side is in at least one candidate key.</>,
      <>A column that&rsquo;s in no rule is in no candidate key.</>,
    ),
    verify: "A, B",
    solution: (
      <Solve
        idea={<>Collect what you know. A column on no right side must be brought, so it’s in every key. A column on a right side <strong>may</strong> still be in some key. To knock a statement out, one small set of rules is enough.</>}
        choices={[
          <>If no rule gives a column, you can only have it by starting with it. So every key has to contain it.</>,
          <>Suppose a rule gives a column of the only key. Then you can replace that column by the rule’s left side and get another set that reaches everything, without this column. It contains a second key. So with a single key, no rule gives any of its columns.</>,
          <>Take <Fds>{"A -> B, B -> C"}</Fds>. B is on both sides, and the only key is A.</>,
          <>A column in no rule is on no right side. So by A it’s in <strong>every</strong> key.</>,
        ]}
        right="A, B"
        check={<>B gives you a quick test: take the columns on no right side and work out their closure. If it’s everything, that’s the only key. If not, there are at least two.</>}
      />
    ),
  },
  {
    id: "ck-b4", band: 2, many: true,
    statement: <>The columns are A, B, C and D, and the rules are <Fds>{"A -> B, C -> D"}</Fds>. Which single rule, added to these two, makes A a candidate key?</>,
    options: opts(<Fds>{"B -> C"}</Fds>, <Fds>{"D -> A"}</Fds>, <Fds>{"AB -> C"}</Fds>, <Fds>{"B -> D"}</Fds>),
    verify: "A, C",
    solution: (
      <Solve
        idea={<>Work out what A reaches now, and see what’s missing. The new rule must give something that’s missing, and its left side must be reachable from A.</>}
        steps={[
          { do: <>Now <code>A⁺ = AB</code>. C and D are missing. If you had C, then D would follow by <Fds>{"C -> D"}</Fds>.</> },
          { do: <>So C is the bottleneck: it’s on no right side.</> },
        ]}
        choices={[
          <>B is reached, and it gives C, and C gives D. Everything.</>,
          <>The rule gives A, and A is what you start with. C is still on no right side, so A alone doesn’t reach it.</>,
          <>From A you already have B. So the left side AB is there, and it gives C. Then C gives D, and you have everything.</>,
          <>Now B gives D as well, but D was never the problem. C is still on no right side, so A alone doesn’t reach it.</>,
        ]}
        right="A, C"
        check={<>As long as C is on no right side, it’s in <strong>every</strong> key. So only a rule with C on its right side can help. That rules out B and D without any closure.</>}
      />
    ),
  },
  {
    id: "ck-b5", band: 2,
    statement: (
      <>
        The columns are A, B, C, D and E, and the rules are <Fds>{"A -> D, D -> B, BC -> E, E -> A"}</Fds>. How many candidate keys does this table have? Someone makes a second table with only the columns A, B and E of it. How many candidate
        keys does the second one have?
      </>
    ),
    answer: r`4,\ \ 1`, verify: "4, 1",
    solution: (
      <Solve
        idea={<>The first part is the usual search: C is on no right side, so every key contains it. The second part has a trap: a smaller table keeps all rules between its columns, also those that only follow by way of a column that isn’t there any more.</>}
        steps={[
          { do: <>C must be in every key. So try C with one other column.</>, why: <><RowTable cols="set closure result" rows="AC ABCDE key | BC ABCDE key | CD ABCDE key | CE ABCDE key" /><MathBlock tight>{r`4`}</MathBlock></> },
          { do: <>The second table has A, B and E. Work out the closures in the <strong>big</strong> table, and then keep only these three columns.</>, why: <><RowTable cols="column reaches" rows="A A,_B | B B | E E,_A,_B" />A gives D, and D gives B. So <Fds>{"A -> B"}</Fds> holds, although D isn’t stored any more.</> },
          { do: <>E reaches all three. AB doesn’t reach E. So E is the only key.</>, math: r`1` },
        ]}
        check={<>If you only looked at the written rules inside A, B, E, you’d see just <Fds>{"E -> A"}</Fds> and get the wrong key BE. Always take the closure with all the rules.</>}
      />
    ),
  },
  {
    id: "ck-b6", band: 2, many: true,
    statement: (
      <>
        Booking has the columns guest, room and night, with the rules <Fds>{"room night -> guest, guest night -> room"}</Fds>. Guest has the columns guest and phone, with the rules{" "}
        <Fds>{"guest -> phone, phone -> guest"}</Fds>. You join the two on guest. Which are candidate keys of the result?
      </>
    ),
    options: opts(<>room and night</>, <>guest and night</>, <>phone and night</>, <>room and phone</>),
    verify: "A, B, C",
    solution: (
      <Solve
        idea={<>In the joined table all rules of both tables hold together. The columns are guest, room, night and phone. Night is on no right side, so it has to be in every key. Then see what else is needed.</>}
        steps={[
          { do: <>Guest and phone determine each other. So wherever the guest helps, the phone does too.</> },
        ]}
        choices={[
          <>Room and night give the guest, and the guest gives the phone. Everything.</>,
          <>Guest and night give the room, and the guest gives the phone.</>,
          <>The phone gives the guest. Guest and night give the room, as in B. So you reach everything, and neither of the two can be left out.</>,
          <>There’s no night in it. The same guest can take the same room on another night.</>,
        ]}
        right="A, B, C"
        check={<>None of the three can lose a column: night alone gives nothing, and without night you never get it. The phone wasn’t in the booking table at all, and now it’s part of a key. It stands in for the guest.</>}
      />
    ),
  },
  {
    id: "ck-b7", band: 2,
    statement: <>The columns are A, B, C, D and E, and the rules are <Fds>{"AE -> C, B -> DE, C -> A, CD -> B"}</Fds>. How many candidate keys have exactly two columns? How many have exactly three?</>,
    answer: r`3,\ \ 1`, verify: "3, 1",
    solution: (
      <Solve
        idea={<>Here every column is on some right side, so nothing is forced. Then there’s a good method: find <strong>one</strong> key, and get others from it by <strong>swapping</strong>. If a rule gives a column of a key, replace that column by the rule’s left side, and trim the result.</>}
        steps={[
          { do: <>A first key: CD gives B, B gives E, C gives A. Everything. C alone and D alone don’t.</>, math: r`CD` },
          { do: <>Swap in CD. C comes from AE: that gives ADE. D comes from B: that gives BC.</>, math: r`BC, \qquad ADE \text{ (minimal, since } AD, AE, DE \text{ don't reach } B)` },
          { do: <>Swap in ADE. A comes from C: CDE contains CD, nothing new. D and E come from B: AB.</>, math: r`AB` },
          { do: <>Swapping in AB and BC leads back to these. So the keys are CD, BC, AB and ADE.</>, math: r`3 \text{ with two columns}, \qquad 1 \text{ with three}` },
        ]}
        check={<>Which sets of three contain none of CD, BC and AB? Only ACE, ADE and BDE. ACE reaches nothing new, BDE neither. ADE is the key you have. So nothing is missing.</>}
      />
    ),
  },
  {
    id: "ck-b8", band: 2, many: true,
    statement: <>A table has the columns A to F. You know that ABC is a candidate key and that <Fds>{"DE -> B"}</Fds> holds, and nothing else. Which sets are superkeys for sure?</>,
    options: opts(<>ACDE</>, <>ABCF</>, <>ABDE</>, <>CDE</>),
    verify: "A, B",
    solution: (
      <Solve
        idea={<>You know very little: one key and one rule. A set is a superkey <strong>for sure</strong> only if you can derive everything from these two facts. For the others, think of a table in which they fail.</>}
        choices={[
          <>D and E give B. With A and C that makes ABC, and we know that this is a key. So ACDE determines everything.</>,
          <>ABC alone already determines everything. If you add F, it still does. So every set that contains a key is a superkey.</>,
          <>You get nothing that gives C. If the only rules are <Fds>{"ABC -> DEF, DE -> B"}</Fds>, the closure of ABDE is ABDE.</>,
          <>You get B, but nothing that gives A. The closure is BCDE.</>,
        ]}
        right="A, B"
        check={<>ACDE is a superkey. Is it a <strong>candidate</strong> key? You can’t say. If D alone gave B, the E would be spare. So “superkey for sure” and “key for sure” are different claims.</>}
      />
    ),
  },
  {
    id: "ck-c1", band: 3,
    statement: (
      <>
        Here&rsquo;s the table from the top of the page, with the ten columns A to J and eight rules. How many candidate keys does it have? How many columns are prime?
        <Fds block>{"AB -> C, C -> D, DE -> F, F -> E, G -> H, H -> I, I -> G, F -> J"}</Fds>
      </>
    ),
    hints: [<span key="1">Sort the columns first. Two are fixed. What do they reach?</span>, <span key="2">With what you have then, E and F give each other, and G, H and I form a ring. The two groups never meet.</span>],
    answer: r`6,\ \ 7`, verify: "6, 7",
    technique: "fix what's forced, then choose one from each separate group",
    solution: (
      <Solve
        idea={<>Don’t try 1,023 sets. Look at the rules as groups that don’t touch each other. Some columns are forced. In the other groups you need one starting point each. Then multiply the choices.</>}
        steps={[
          { do: <>A and B are on no right side, so they’re in every key. They give C, and C gives D.</>, math: r`(AB)^+ = ABCD` },
          { do: <>With D there: <Fds>{"DE -> F"}</Fds> and <Fds>{"F -> E"}</Fds>. So E and F give each other. You need one of them, and F gives J.</>, math: r`2 \text{ choices}` },
          { do: <>G → H → I → G is a ring. You need one of the three.</>, math: r`3 \text{ choices}` },
          { do: <>The groups are independent.</>, math: r`2 \cdot 3 = 6 \text{ keys}` },
          { do: <>Prime are A, B, then E and F, then G, H and I.</>, math: r`2 + 2 + 3 = 7` },
        ]}
        check={<>Test one key, ABEG: AB gives C and D, DE gives F, F gives J, G gives H and I. All ten. C, D and J are never needed, because A and B or F bring them for free.</>}
      />
    ),
  },
  {
    id: "ck-c2", band: 3,
    statement: <>A table has the 5 columns A to E. What&rsquo;s the largest number of candidate keys it can have if A is on no right side? And if neither A nor B is on a right side?</>,
    hints: [<span key="1">What do you know about A and the keys? Cover it with your hand, and look at what&rsquo;s left of them.</span>, <span key="2">What&rsquo;s left lies among 4 columns, and none of the leftovers contains another.</span>],
    answer: r`6,\ \ 3`, verify: "6, 3",
    technique: "take the forced columns out, and count for the rest",
    solution: (
      <Solve
        idea={<>No key may contain another. So the question is: how many sets can you choose from some columns so that none lies inside another? The best choice is all sets of the <strong>middle size</strong>. Forced columns are in every key anyway, so they don’t help to tell keys apart.</>}
        steps={[
          { do: <>A is forced. What’s left to choose from are 4 columns. Sets of the middle size, 2:</>, math: r`\binom42 = 6` },
          { do: <>A and B are forced. 3 columns are left. The middle sizes 1 and 2 give the same number:</>, math: r`\binom31 = 3` },
          { do: <>Can it be reached? Yes: let A with any two of the others determine everything, and in the second case AB with any one.</> },
        ]}
        check={<>Without any forced column it’s <M>{r`\binom52 = 10`}</M>. So each forced column costs keys: 10, 6, 3. The number of keys is usually small, but in the worst case it grows very fast with the number of columns.</>}
      />
    ),
  },
  {
    id: "ck-c3", band: 3, many: true,
    statement: <>You add one more rule to the rules of a table. What <em>can</em> happen?</>,
    hints: [<span key="1">What does a new rule do to closures? Can one of them get smaller?</span>, <span key="2">Try it with two columns and the rules A → B and B → A, one after the other. Then find a case where a key becomes too long.</span>],
    options: opts(<>The number of candidate keys goes up.</>, <>The number of candidate keys goes down.</>, <>A superkey is no superkey any more.</>, <>A candidate key is no candidate key any more.</>),
    verify: "A, B, D",
    technique: "closures only grow",
    solution: (
      <Solve
        idea={<>One more rule can only make closures <strong>larger</strong>, never smaller. So whatever reached everything before still does. But a key can become too long, because a part of it is now enough. And new keys can appear. For “can happen”, one example is enough.</>}
        choices={[
          <>Start with <Fds>{"A -> B"}</Fds> alone on two columns: the only key is A. Add <Fds>{"B -> A"}</Fds>, and B is a key as well.</>,
          <>Take <Fds>{"AB -> C, C -> A"}</Fds> with the keys AB and BC. Add <Fds>{"B -> A"}</Fds>: now B alone reaches everything. One key instead of two.</>,
          <>It can’t happen. A closure never loses a column when you add a rule.</>,
          <>In the example for B, AB was a key and isn’t one any more. It’s too long now.</>,
        ]}
        right="A, B, D"
        check={<>Keep the two words apart. <strong>Superkey</strong> means “reaches everything”, and that can only spread. <strong>Candidate key</strong> also means “nothing is spare”, and that can get lost.</>}
      />
    ),
  },
  {
    id: "ck-c4", band: 3,
    statement: (
      <>
        Eight columns stand in a circle: A, B, C, D, E, F, G, H, and then A again. Two neighbours always determine the next column of the circle: <Fds>{"AB -> C, BC -> D"}</Fds> and so on, up to{" "}
        <Fds>{"GH -> A, HA -> B"}</Fds>. How many candidate keys are there? How many columns can a set have at most <em>without</em> being a superkey?
      </>
    ),
    hints: [<span key="1">Start with A and B. How far do you get?</span>, <span key="2">Now take a set in which no two columns are neighbours. Which rule can fire?</span>],
    answer: r`8,\ \ 4`, verify: "8, 4",
    technique: "ask what a set looks like that gets stuck",
    solution: (
      <Solve
        idea={<>Two neighbours give the next column. Now the second and the third are neighbours too, and they give the fourth. So it runs all the way round like dominoes. And without two neighbours, no rule can even start.</>}
        steps={[
          { do: <>Any pair of neighbours reaches everything. A single column fires nothing. So the pairs are keys.</> },
          { do: <>In a circle of 8 there are as many neighbouring pairs as columns.</>, math: r`8` },
          { do: <>A set without two neighbours is stuck. How large can it be? Take every second column: A, C, E, G.</>, math: r`4` },
        ]}
        check={<>Could 5 columns avoid being neighbours? Cut the circle into the pairs AB, CD, EF, GH. With 5 columns, two must fall into the same pair, and they’d be neighbours. So 4 is the limit.</>}
      />
    ),
  },
];
