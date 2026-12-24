import { Alg, RowTable, Tables } from "@/components/dbDraw";
import { opts } from "@/components/opts";
import type { Problem } from "@/components/Practice";

// Practice set for /learn/databases/tuple-calculus. scripts/alg_cases/calculus.py reads the tables and the
// queries from this file and evaluates them.
const r = String.raw;

export const CALCULUS_PROBLEMS: Problem[] = [
  {
    id: "tc-a1", band: 1,
    statement: (
      <>
        How many rows does <Alg>{"{ t | t ∈ R ∧ t.B > 3 }"}</Alg> give? And <Alg>{"{ t.B | t ∈ R }"}</Alg>?
        <RowTable name="R" cols="A* B" rows="1 5 | 2 3 | 3 8 | 4 3" />
      </>
    ),
    answer: r`2,\ \ 3`, verify: "2, 3",
    solution: (
      <>
        <p>5 and 8 are above 3. The second query is a projection, and the result is a set: 5, 3, 8.</p>
        <p><strong>Check:</strong> in algebra: <Alg>{"σ[B > 3](R)"}</Alg> and <Alg>{"π[B](R)"}</Alg>.</p>
      </>
    ),
  },
  {
    id: "tc-a2", band: 1,
    statement: <>Which query gives the titles of the dishes that cost less than 7?</>,
    options: opts(<Alg>{"{ d.title | d ∈ Dish ∧ d.price < 7 }"}</Alg>, <Alg>{"{ d | d ∈ Dish ∧ d.price < 7 }"}</Alg>, <Alg>{"{ d.title | d ∈ Dish ∧ ∃e ∈ Dish (e.price < 7) }"}</Alg>, <Alg>{"{ d.title | d ∈ Dish ∧ ∀e ∈ Dish (e.price < 7) }"}</Alg>),
    verify: "A",
    solution: (
      <>
        <p>The condition must be about the same row whose title you show.</p>
        <p><strong>B</strong> gives whole rows. In <strong>C</strong> and <strong>D</strong> the condition is about <code>e</code>, and nothing ties <code>e</code> to <code>d</code>. So you get all titles or none.</p>
        <p><strong>Check:</strong> C gives all four titles as soon as one cheap dish exists.</p>
      </>
    ),
  },
  {
    id: "tc-a3", band: 1, many: true,
    statement: <>In which cases is <Alg>{"P ⇒ Q"}</Alg> true?</>,
    options: opts(<>P is false and Q is false.</>, <>P is false and Q is true.</>, <>P is true and Q is false.</>, <>P is true and Q is true.</>),
    verify: "A, B, D",
    solution: (
      <>
        <p>&ldquo;If it rains, I take the umbrella.&rdquo; On a dry day I can&rsquo;t break that promise, whatever I do.</p>
        <p><strong>C</strong> is the only way to break it: rain and no umbrella.</p>
        <p><strong>Check:</strong> it&rsquo;s the same as <Alg>{"¬P ∨ Q"}</Alg>.</p>
      </>
    ),
  },
  {
    id: "tc-a4", band: 1,
    statement: (
      <>
        How many rows does <Alg>{"{ t.A | t ∈ R ∧ ∃s ∈ S (s.B = t.B) }"}</Alg> give?
        <Tables>
          <RowTable name="R" cols="A* B" rows="1 x | 2 y | 3 x | 4 z | 5 w" />
          <RowTable name="S" cols="B C" rows="x 7 | x 8 | y 7 | v 9" />
        </Tables>
      </>
    ),
    answer: "3", verify: "3",
    solution: (
      <>
        <p>The B values x and y exist in S. So the rows 1, 2 and 3 pass.</p>
        <p><strong>Check:</strong> x appears twice in S, and that changes nothing. Existing once is enough, and nobody is counted twice.</p>
      </>
    ),
  },
  {
    id: "tc-a5", band: 1, many: true,
    statement: <>Look at the formula <Alg>{"c ∈ Cook ∧ ∃m ∈ Makes (m.cook = c.cook ∧ m.dish = d.dish)"}</Alg>. Which are true?</>,
    options: opts(<><code>c</code> is free.</>, <><code>m</code> is free.</>, <><code>d</code> is free.</>, <>It can stand behind <code>{"{ c.name | "}</code> as it is.</>),
    verify: "A, C",
    solution: (
      <>
        <p>Only <code>m</code> belongs to a quantifier, so only <code>m</code> is bound.</p>
        <p><strong>D:</strong> the free variables must be exactly those in front of the bar. Here <code>d</code> is free too, and nobody says what it is. Either show it, or bind it with ∃ or ∀.</p>
        <p><strong>Check:</strong> rename <code>m</code> to <code>x</code> and nothing changes. Rename <code>d</code> and the formula is about something else.</p>
      </>
    ),
  },
  {
    id: "tc-b1", band: 2,
    statement: (
      <>
        How many rows does each query give?
        <Tables>
          <RowTable name="R" cols="A*" rows="1 | 2 | 3 | 4" />
          <RowTable name="S" cols="A C*" rows="1 5 | 1 2 | 2 6 | 2 9 | 3 1" />
        </Tables>
        <Alg block>{"{ t.A | t ∈ R ∧ ∃s ∈ S (s.A = t.A ∧ s.C > 4) }"}</Alg>
        <Alg block>{"{ t.A | t ∈ R ∧ ∀s ∈ S (s.A = t.A ⇒ s.C > 4) }"}</Alg>
      </>
    ),
    answer: r`2,\ \ 2`, verify: "2, 2",
    solution: (
      <>
        <p>Some row above 4: A = 1 has a 5, and A = 2 has a 6. No row that isn&rsquo;t above 4: A = 2, and A = 4, which has no rows at all.</p>
        <p><strong>Check:</strong> the same count, and different rows: 1 and 2 against 2 and 4.</p>
      </>
    ),
  },
  {
    id: "tc-b2", band: 2, many: true,
    statement: <>You want the cooks who have <em>no</em> dish with fewer than 3 stars. Which formulas for <code>c</code> are right for any data?</>,
    options: opts(<Alg>{"¬∃m ∈ Makes (m.cook = c.cook ∧ m.stars < 3)"}</Alg>, <Alg>{"∀m ∈ Makes (m.cook = c.cook ⇒ m.stars ≥ 3)"}</Alg>, <Alg>{"∀m ∈ Makes (m.cook ≠ c.cook ∨ m.stars ≥ 3)"}</Alg>, <Alg>{"∃m ∈ Makes (m.cook = c.cook ∧ m.stars ≥ 3)"}</Alg>),
    verify: "A, B, C",
    solution: (
      <>
        <p>B is A with the ¬ moved inwards, and C writes out the ⇒.</p>
        <p><strong>D</strong> says that they have <em>some</em> dish with 3 or more. They may have a bad one as well.</p>
        <p><strong>Check:</strong> someone without dishes passes A, B and C, and fails D.</p>
      </>
    ),
  },
  {
    id: "tc-b3", band: 2,
    statement: (
      <>
        How many people know every topic? How many topics are known by every person?
        <Tables>
          <RowTable name="Person" cols="name*" rows="Ada | Bob | Cy" />
          <RowTable name="Topic" cols="topic*" rows="sql | algebra | trees" />
          <RowTable name="Knows" cols="name* topic*" rows="Ada sql | Ada algebra | Ada trees | Bob sql | Bob trees | Cy sql | Cy trees" />
        </Tables>
      </>
    ),
    answer: r`1,\ \ 2`, verify: "1, 2",
    solution: (
      <>
        <p><Alg>{"{ p.name | p ∈ Person ∧ ∀t ∈ Topic (∃k ∈ Knows (k.name = p.name ∧ k.topic = t.topic)) }"}</Alg> gives only Ada.</p>
        <p>With the roles swapped, <Alg>{"{ t.topic | t ∈ Topic ∧ ∀p ∈ Person (∃k ∈ Knows (k.name = p.name ∧ k.topic = t.topic)) }"}</Alg> gives sql and trees.</p>
        <p><strong>Check:</strong> only the free variable and the ∀ trade places. The inner part stays.</p>
      </>
    ),
  },
  {
    id: "tc-b4", band: 2, many: true,
    statement: <>R and S have the same columns. Which queries are safe?</>,
    options: opts(<Alg>{"{ t | ¬(t ∈ R) }"}</Alg>, <Alg>{"{ t | t ∈ R ∧ ¬(t ∈ S) }"}</Alg>, <Alg>{"{ t | t ∈ R ∨ t.A > 5 }"}</Alg>, <Alg>{"{ t | t ∈ R ∨ t ∈ S }"}</Alg>),
    verify: "B, D",
    solution: (
      <>
        <p>In B and D every result comes from R or S. Those are the difference and the union.</p>
        <p><strong>A</strong> lets in every row that you can think of, except those in R. <strong>C</strong> does the same for every A above 5, because of the ∨.</p>
        <p><strong>Check:</strong> invent a row that&rsquo;s in no table. If it can pass, the query isn&rsquo;t safe.</p>
      </>
    ),
  },
  {
    id: "tc-b5", band: 2,
    statement: (
      <>
        <Alg>{"{ e.name | e ∈ Emp ∧ ∃b ∈ Emp (e.boss = b.id ∧ e.pay > b.pay) }"}</Alg>: how many rows?
        <RowTable name="Emp" cols="id* name boss> pay" rows="1 Ada NULL 90 | 2 Bob 1 95 | 3 Cy 1 60 | 4 Di 2 70 | 5 Eve 3 75" />
      </>
    ),
    answer: "2", verify: "2",
    solution: (
      <>
        <p>Who earns more than their boss? Bob does, <code>95 &gt; 90</code>. Eve does, <code>75 &gt; 60</code>. Cy and Di don&rsquo;t.</p>
        <p><strong>Check:</strong> Ada has no boss, so no <code>b</code> exists for her.</p>
      </>
    ),
  },
  {
    id: "tc-b6", band: 2,
    statement: (
      <>
        How many rows does <Alg>{"{ s.team | s ∈ Score ∧ ¬∃u ∈ Score (u.points > s.points) }"}</Alg> give? How many if you replace &gt; by ≥?
        <RowTable name="Score" cols="team* points" rows="red 7 | blue 3 | green 7 | black 5" />
      </>
    ),
    answer: r`2,\ \ 0`, verify: "2, 0",
    solution: (
      <>
        <p>Nobody has more than red and green. With ≥, each team finds itself, so there&rsquo;s always a <code>u</code>, and nobody is left.</p>
        <p><strong>Check:</strong> if two variables run over the same table, they can be the same row. Always think of that case.</p>
      </>
    ),
  },
  {
    id: "tc-b7", band: 2, many: true,
    statement: <>Names of cooks may repeat. Which algebra expressions give the same as <Alg>{"{ c.name | c ∈ Cook ∧ ∃m ∈ Makes (m.cook = c.cook ∧ m.stars = 5) }"}</Alg>, for any data?</>,
    options: opts(<Alg>{"π[name](Cook ⋈ σ[stars = 5](Makes))"}</Alg>, <Alg>{"π[name](σ[stars = 5](Cook ⋈ Makes))"}</Alg>, <Alg>{"π[name](Cook) − π[name](Cook ⋈ σ[stars ≠ 5](Makes))"}</Alg>, <Alg>{"π[name](Cook ⟕ σ[stars = 5](Makes))"}</Alg>),
    verify: "A, B",
    solution: (
      <>
        <p>∃ becomes a join, followed by a projection onto the name.</p>
        <p><strong>C</strong> gives the cooks with <em>only</em> 5 stars, and those with nothing. <strong>D</strong> keeps every cook, because of the left join.</p>
        <p><strong>Check:</strong> for our kitchen, A and B give Ana and Cem, C gives Cem and Dia, and D gives all four.</p>
      </>
    ),
  },
  {
    id: "tc-b8", band: 2,
    statement: (
      <>
        How many rows does this query give? And how many if Skill were empty?
        <Tables>
          <RowTable name="Person" cols="name*" rows="Ada | Bob | Cy | Di" />
          <RowTable name="Skill" cols="skill*" rows="sql | maths" />
          <RowTable name="Has" cols="name* skill*" rows="Ada sql | Ada maths | Bob sql | Cy maths | Cy sql" />
        </Tables>
        <Alg block>{"{ p.name | p ∈ Person ∧ ∀s ∈ Skill (∃h ∈ Has (h.name = p.name ∧ h.skill = s.skill)) }"}</Alg>
      </>
    ),
    answer: r`2,\ \ 4`, verify: "2, 4",
    solution: (
      <>
        <p>Ada and Cy have both. If no skill is asked for, nobody can fail, so all 4 pass, even Di.</p>
        <p><strong>Check:</strong> the algebra version <Alg>{"Has ÷ Skill"}</Alg> starts from Has, so it would never find Di.</p>
      </>
    ),
  },
  {
    id: "tc-c1", band: 3,
    statement: (
      <>
        How many rows does this query give?
        <RowTable name="Makes" cols="cook* dish*" rows="1 s | 1 p | 1 c | 2 s | 2 c | 3 p | 4 c | 4 s | 5 p | 5 t" />
        <Alg block>{"{ a.cook | a ∈ Makes ∧ ∃b ∈ Makes (b.cook = a.cook ∧ b.dish ≠ a.dish ∧ ∀e ∈ Makes (e.cook = a.cook ⇒ e.dish = a.dish ∨ e.dish = b.dish)) }"}</Alg>
      </>
    ),
    hints: [<span key="1">Don&rsquo;t go through the rows yet. What does the part up to the second ∧ say about the cook?</span>, <span key="2">They have two different dishes, a and b. And the ∀ says that there&rsquo;s nothing else.</span>],
    answer: "3", verify: "3",
    technique: "put the formula into words first",
    solution: (
      <>
        <p>&ldquo;Exactly two dishes.&rdquo; Cook 1 has three and cook 3 has one. Cooks 2, 4 and 5 have two.</p>
        <p><strong>Check:</strong> each of them passes twice, once with a and b swapped. In a set that counts once.</p>
      </>
    ),
  },
  {
    id: "tc-c2", band: 3, many: true,
    statement: <>P and Q are any conditions. Which are always true?</>,
    hints: [<span key="1">To refute one, a tiny example with two values is enough. Try &ldquo;x is even&rdquo; and &ldquo;x is odd&rdquo;.</span>, <span key="2">∀ is a long ∧, and ∃ is a long ∨. Which of them can you regroup?</span>],
    options: opts(<>If <Alg>{"∃x ∀y P(x, y)"}</Alg>, then <Alg>{"∀y ∃x P(x, y)"}</Alg>.</>, <>If <Alg>{"∀y ∃x P(x, y)"}</Alg>, then <Alg>{"∃x ∀y P(x, y)"}</Alg>.</>, <><Alg>{"∀x (P(x) ∧ Q(x))"}</Alg> is the same as <Alg>{"∀x P(x) ∧ ∀x Q(x)"}</Alg>.</>, <><Alg>{"∃x (P(x) ∧ Q(x))"}</Alg> is the same as <Alg>{"∃x P(x) ∧ ∃x Q(x)"}</Alg>.</>),
    verify: "A, C",
    technique: "∀ is a long “and”, ∃ is a long “or”",
    solution: (
      <>
        <p>A: the one x that works for all y works for each of them. C: a long ∧ can be sorted into two.</p>
        <p><strong>B:</strong> each person has a mother, and no one is everybody&rsquo;s mother. <strong>D:</strong> there&rsquo;s an even and there&rsquo;s an odd number, and none is both.</p>
        <p><strong>Check:</strong> D turns true with ∨ in place of ∧.</p>
      </>
    ),
  },
  {
    id: "tc-c3", band: 3,
    statement: (
      <>
        How many points do the teams in this result have, and how many teams are there?
        <RowTable name="Score" cols="team* points" rows="red 9 | blue 7 | green 7 | black 5 | white 3" />
        <Alg block>{"{ s.team | s ∈ Score ∧ ∃u ∈ Score (u.points > s.points ∧ ∀v ∈ Score (v.points > s.points ⇒ v.points = u.points)) }"}</Alg>
      </>
    ),
    hints: [<span key="1">The first part says that somebody is better. So it isn&rsquo;t the best.</span>, <span key="2">The second part: everyone who&rsquo;s better has the same number of points.</span>],
    answer: r`7,\ \ 2`, verify: "7, 2",
    technique: "put the formula into words first",
    solution: (
      <>
        <p>Only one value is higher than theirs. So they have the <em>second highest</em> value: 7, which is blue and green.</p>
        <p><strong>Check:</strong> above black there are 9 and 7, two different values. That fails.</p>
      </>
    ),
  },
  {
    id: "tc-c4", band: 3,
    statement: <>40 students take a course. 25 have handed in at least one exercise, and 15 of these were late at least once. How many students satisfy &ldquo;every exercise they handed in was on time&rdquo;? How many satisfy its
      opposite?</>,
    hints: [<span key="1">It&rsquo;s a ∀ with ⇒. Who can&rsquo;t break the rule?</span>, <span key="2">The opposite of &ldquo;all on time&rdquo; is &ldquo;at least one late&rdquo;, and not &ldquo;all late&rdquo;.</span>],
    answer: r`25,\ \ 15`, verify: "25, 15",
    technique: "count those who break the rule, and subtract",
    solution: (
      <>
        <p>15 students break it, and those are the opposite. Everyone else satisfies it: <code>40 − 15 = 25</code>.</p>
        <p><strong>Check:</strong> that&rsquo;s the 10 who were always on time and the 15 who never handed anything in.</p>
      </>
    ),
  },
];
