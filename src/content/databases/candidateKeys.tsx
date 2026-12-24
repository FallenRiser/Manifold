import { Fds } from "@/components/dbDraw";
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
      <>
        <p>B and D are on no right side. No rule gives them, so each key must bring them. D isn&rsquo;t in any rule, and that makes no difference.</p>
        <p><strong>A</strong> is missing from the key BCD, since C gives it. <strong>C</strong> is missing from the key ABD.</p>
        <p><strong>Check:</strong> <code>(BD)⁺ = BD</code>, so it takes one more column, and either A or C will do.</p>
      </>
    ),
  },
  {
    id: "ck-a2", band: 1,
    statement: <>The columns are A, B, C, D and E, and the rules are <Fds>{"A -> B, AC -> D, D -> E"}</Fds>. How many candidate keys are there? How many superkeys?</>,
    answer: r`1,\ \ 8`, verify: "1, 8",
    solution: (
      <>
        <p>A and C are on no right side. <code>(AC)⁺</code>: A gives B, A and C give D, D gives E. Everything, so AC is the only key.</p>
        <p>B, D and E are free: <code>2 × 2 × 2 = 8</code> superkeys.</p>
        <p><strong>Check:</strong> A alone reaches B and stops, and C alone reaches nothing new. So AC really is minimal.</p>
      </>
    ),
  },
  {
    id: "ck-a3", band: 1,
    statement: <>A table has 4 columns, and only trivial dependencies hold. How many candidate keys does it have? How many columns are in one? How many superkeys are there?</>,
    answer: r`1,\ \ 4,\ \ 1`, verify: "1, 4, 1",
    solution: (
      <>
        <p>No rule gives anything, so you have to bring all four columns. The whole table is the only key, and also the only superkey.</p>
        <p><strong>Check:</strong> a plain list of pairs for a many-to-many relationship is like this: both columns together are the key.</p>
      </>
    ),
  },
  {
    id: "ck-a4", band: 1, many: true,
    statement: <>The columns are A, B, C and D, and the rules are <Fds>{"A -> B, B -> C, CD -> A"}</Fds>. Which of these are candidate keys?</>,
    options: opts(<>AD</>, <>ABD</>, <>CD</>, <>BC</>),
    verify: "A, C",
    solution: (
      <>
        <p>A: A gives B, and B gives C. C: C and D give A, and A gives B. In both cases D is needed, because no rule gives it, and D alone gives nothing.</p>
        <p><strong>B</strong> is a superkey, but the B in it can go. <strong>D</strong>: B gives C, and there&rsquo;s no D to go on with.</p>
        <p><strong>Check:</strong> D is in every key, so option D was out at first sight. The third key is BD.</p>
      </>
    ),
  },
  {
    id: "ck-a5", band: 1,
    statement: <>The columns are A, B, C, D and E, and the rules are <Fds>{"A -> B, B -> C, C -> D, D -> A"}</Fds>. How many candidate keys are there, and how many columns does each of them have?</>,
    answer: r`4,\ \ 2`, verify: "4, 2",
    solution: (
      <>
        <p>A, B, C and D form a ring, so each of them reaches the other three. E is in no rule, so it&rsquo;s in every key. The keys are AE, BE, CE and DE.</p>
        <p><strong>Check:</strong> a key never needs two columns of the same ring. The second would be spare.</p>
      </>
    ),
  },
  {
    id: "ck-b1", band: 2,
    statement: <>The columns are A, B, C, D and E, and the rules are <Fds>{"AC -> BE, BD -> C, AE -> D, C -> E"}</Fds>. How many candidate keys are there? How many superkeys?</>,
    answer: r`3,\ \ 11`, verify: "3, 11",
    solution: (
      <>
        <p>Only A is on no right side, and it gives nothing alone. AC gives B and E, then D: a key. AB and AD give nothing. AE gives D and stops.</p>
        <p>Now two more, without C: ABD gives C, a key. ABE gives D, then C, a key. ADE gives nothing. So the keys are AC, ABD and ABE.</p>
        <p>Superkeys all have A. With C, the other three are free: 8. Without C, you need B, and D or E or both: 3. Together 11.</p>
        <p><strong>Check:</strong> 16 sets contain A. The 5 that fail are A, AB, AD, AE and ADE.</p>
      </>
    ),
  },
  {
    id: "ck-b2", band: 2, many: true,
    statement: <>The columns are A, B, C, D and E, and the rules are <Fds>{"AB -> C, C -> BD, D -> E"}</Fds>. Which columns are prime?</>,
    options: opts(<>A</>, <>B</>, <>C</>, <>D</>),
    verify: "A, B, C",
    solution: (
      <>
        <p>A is in every key. AB gives C, and C gives D, then E. AC gives B and D, then E. So AB and AC are keys. AD gives only E, and ADE reaches nothing more.</p>
        <p><strong>D</strong> is on a left side as well, but it only leads to E. It&rsquo;s in no key.</p>
        <p><strong>Check:</strong> any other set with A that has neither B nor C is part of ADE, and that&rsquo;s stuck. So there are no more keys.</p>
      </>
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
      <>
        <p>A: no rule gives it, so you must bring it. B: if a rule gave a column of the only key, you could swap that column out. You&rsquo;d get a key without it, so a second one.</p>
        <p><strong>C</strong>: take A → B and B → C. B is on both sides, and the only key is A. <strong>D</strong>: a column in no rule is on no right side, so it&rsquo;s in every key.</p>
        <p><strong>Check:</strong> B is a quick test. If the columns on no right side don&rsquo;t reach everything, there are at least two keys.</p>
      </>
    ),
  },
  {
    id: "ck-b4", band: 2, many: true,
    statement: <>The columns are A, B, C and D, and the rules are <Fds>{"A -> B, C -> D"}</Fds>. Which single rule, added to these two, makes A a candidate key?</>,
    options: opts(<Fds>{"B -> C"}</Fds>, <Fds>{"D -> A"}</Fds>, <Fds>{"AB -> C"}</Fds>, <Fds>{"B -> D"}</Fds>),
    verify: "A, C",
    solution: (
      <>
        <p>Now <code>A⁺ = AB</code>. What&rsquo;s missing is C, and D would follow from it. So the new rule must give C, and fire from A and B. Both A and C do that.</p>
        <p><strong>B</strong> gives A, which you have. <strong>D</strong> gives D, but nothing gives C.</p>
        <p><strong>Check:</strong> as long as C is on no right side, it&rsquo;s in every key. So only a rule with C on the right can help.</p>
      </>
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
      <>
        <p>C is on no right side. AC gives D, B, E. BC gives E, A, D. CD gives B, then E, then A. CE gives A, D, B. So there are 4 keys.</p>
        <p>In the second table, E gives A, and A gives B by way of D. So E is a key. A gives B and not E. B gives nothing. AB doesn&rsquo;t reach E. So E is the only key.</p>
        <p><strong>Check:</strong> D isn&rsquo;t stored in the second table, but A → B still holds there. If you look only at rules inside A, B and E, you find E → A and the wrong key BE.</p>
      </>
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
      <>
        <p>In the join all four rules hold, and there are four columns. Night is on no right side, and gives nothing alone.</p>
        <p>A: room and night give the guest, and the guest gives the phone. B: guest and night give the room, and the guest gives the phone. C: the phone gives the guest, and then it goes on as in B.</p>
        <p><strong>D</strong> has no night. The same guest can take the same room again on another night.</p>
        <p><strong>Check:</strong> phone wasn&rsquo;t in Booking at all, and now it&rsquo;s prime. It stands in for the guest, as the swap with phone → guest shows.</p>
      </>
    ),
  },
  {
    id: "ck-b7", band: 2,
    statement: <>The columns are A, B, C, D and E, and the rules are <Fds>{"AE -> C, B -> DE, C -> A, CD -> B"}</Fds>. How many candidate keys have exactly two columns? How many have exactly three?</>,
    answer: r`3,\ \ 1`, verify: "3, 1",
    solution: (
      <>
        <p>All five columns are on some right side, so start with single ones. A, D and E give nothing, B gives D and E, C gives A. None is a key.</p>
        <p>CD gives B, then E and A: a key. Now swap. AE → C turns CD into ADE, and that&rsquo;s minimal: AD, AE and DE don&rsquo;t reach B. B → DE turns CD into BC. C → A turns ADE into CDE, which contains CD. B → DE turns ADE into AB.</p>
        <p>From AB, C → A gives BC again. Everything else leads back too. So the keys are CD, BC, AB and ADE.</p>
        <p><strong>Check:</strong> three columns that contain none of CD, BC and AB are only ACE, ADE and BDE. ACE and BDE are stuck, and ADE isn&rsquo;t.</p>
      </>
    ),
  },
  {
    id: "ck-b8", band: 2, many: true,
    statement: <>A table has the columns A to F. You know that ABC is a candidate key and that <Fds>{"DE -> B"}</Fds> holds, and nothing else. Which sets are superkeys for sure?</>,
    options: opts(<>ACDE</>, <>ABCF</>, <>ABDE</>, <>CDE</>),
    verify: "A, B",
    solution: (
      <>
        <p>A is the swap: D and E give B, so you have A, B and C again. B contains the key.</p>
        <p><strong>C</strong> and <strong>D</strong> may fail, because you don&rsquo;t know a rule that gives C, or one that gives A. If the only rules are ABC → DEF and DE → B, then <code>(ABDE)⁺ = ABDE</code> and <code>(CDE)⁺ = BCDE</code>.</p>
        <p><strong>Check:</strong> ACDE is a superkey for sure. Whether it&rsquo;s a <em>candidate</em> key, you can&rsquo;t say. If D gave B alone, the E would be spare.</p>
      </>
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
      <>
        <p>A and B are on no right side, and they give C and D. J is only on a right side, so it&rsquo;s in no key.</p>
        <p>With D in your hands, E gives F and F gives E. So you need one of the two, and F gives J. From G, H and I you need one as well. The groups don&rsquo;t touch, so every choice goes with every other: <code>2 × 3 = 6</code> keys with 4 columns each.</p>
        <p>Prime are A, B, E, F, G, H and I, so 7.</p>
        <p><strong>Check:</strong> C and D are on both sides and still not prime. A and B bring them for free. And you found 6 keys among 1,023 sets with the closure of AB and a look at two small groups.</p>
      </>
    ),
  },
  {
    id: "ck-c2", band: 3,
    statement: <>A table has the 5 columns A to E. What&rsquo;s the largest number of candidate keys it can have if A is on no right side? And if neither A nor B is on a right side?</>,
    hints: [<span key="1">What do you know about A and the keys? Cover it with your hand, and look at what&rsquo;s left of them.</span>, <span key="2">What&rsquo;s left lies among 4 columns, and none of the leftovers contains another.</span>],
    answer: r`6,\ \ 3`, verify: "6, 3",
    technique: "take the forced columns out, and count for the rest",
    solution: (
      <>
        <p>A is in every key. Take it out of each. What remains are sets of the columns B to E, and none contains another. For 4 columns there are at most 6 such sets, all the pairs. For the second question, three columns are left, and at most 3 such sets.</p>
        <p>You can reach both: let A with any two of B, C, D and E determine everything. For the second, let A and B with any one of C, D and E determine everything.</p>
        <p><strong>Check:</strong> without a condition, 5 columns allow 10 keys. Each forced column costs you: 10, then 6, then 3.</p>
      </>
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
      <>
        <p>A: with A → B alone, A is the only key. Add B → A, and B is one too.</p>
        <p>B: with <Fds>{"AB -> C, C -> A"}</Fds> the keys are AB and BC. Add B → A, and B alone reaches everything. Now it&rsquo;s the only key. D: this also shows how AB stops being a candidate key. It&rsquo;s too long now.</p>
        <p><strong>C</strong> can&rsquo;t happen. A rule more never takes anything out of a closure.</p>
        <p><strong>Check:</strong> the number of <em>superkeys</em> never goes down. In the example for B it goes from 3 to 4.</p>
      </>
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
      <>
        <p>Two neighbours give the third, then the second and third give the fourth, and so on, all the way round. So each pair of neighbours is a superkey. One column alone fires nothing, so the pair is a key.</p>
        <p>A set without two neighbours fires no rule at all. It&rsquo;s stuck. So the keys are exactly the pairs of neighbours, and there are 8 in a circle of 8.</p>
        <p>The largest set without neighbours takes every second column: A, C, E and G. That&rsquo;s 4.</p>
        <p><strong>Check:</strong> cut the circle into the four pairs AB, CD, EF and GH. With 5 columns, two come from the same pair, and they&rsquo;re neighbours.</p>
      </>
    ),
  },
];
