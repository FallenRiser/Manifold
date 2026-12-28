import { M } from "@/components/Math";
import { Solve } from "@/components/Solve";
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
      <Solve
        idea={<>The tuple calculus <strong>describes</strong> the result instead of saying how to build it. <Alg>{"{ t | condition }"}</Alg> means: all rows t for which the condition is true. In front of the bar stands what you get. The result is a set, so repeats count once.</>}
        steps={[
          { do: <>The first query gives whole rows with B above 3. Those are 5 and 8.</>, why: <><RowTable cols="A B" rows="1 5 | 3 8" />2 rows.</> },
          { do: <>The second shows only column B: 5, 3, 8, 3. The 3 counts once.</>, why: <><RowTable cols="B" rows="5 | 3 | 8" />3 rows.</> },
        ]}
        check={<>Translate both into algebra: <Alg>{"σ[B > 3](R)"}</Alg> and <Alg>{"π[B](R)"}</Alg>. The same two operators in other clothes: the condition is the selection, and what stands before the bar is the projection.</>}
      />
    ),
  },
  {
    id: "tc-a2", band: 1,
    statement: <>Which query gives the titles of the dishes that cost less than 7?</>,
    options: opts(<Alg>{"{ d.title | d ∈ Dish ∧ d.price < 7 }"}</Alg>, <Alg>{"{ d | d ∈ Dish ∧ d.price < 7 }"}</Alg>, <Alg>{"{ d.title | d ∈ Dish ∧ ∃e ∈ Dish (e.price < 7) }"}</Alg>, <Alg>{"{ d.title | d ∈ Dish ∧ ∀e ∈ Dish (e.price < 7) }"}</Alg>),
    verify: "A",
    solution: (
      <Solve
        idea={<>What you show and what you test must be about the <strong>same row</strong>. If the test uses another variable that nothing ties to the first, it’s true for everybody or for nobody.</>}
        choices={[
          <><code>d</code> is a dish, its price is below 7, and its title is shown.</>,
          <>The condition is right, but <code>d</code> stands before the bar, so you get whole rows.</>,
          <>“Some dish e costs less than 7.” That has nothing to do with d. If one cheap dish exists, all titles come out.</>,
          <>“Every dish costs less than 7.” Again not about d. You get all titles or none.</>,
        ]}
        right="A"
        check={<>Take dishes for 5 and 12. A gives one title. C gives both, because the cheap one exists. D gives none, because of the 12.</>}
      />
    ),
  },
  {
    id: "tc-a3", band: 1, many: true,
    statement: <>In which cases is <Alg>{"P ⇒ Q"}</Alg> true?</>,
    options: opts(<>P is false and Q is false.</>, <>P is false and Q is true.</>, <>P is true and Q is false.</>, <>P is true and Q is true.</>),
    verify: "A, B, D",
    solution: (
      <Solve
        idea={<>Read <Alg>{"P ⇒ Q"}</Alg> as a <strong>promise</strong>: “if P happens, then Q”. The promise is broken in one single case: P happened, and Q didn’t. If P doesn’t happen, nothing was promised, and the statement counts as true.</>}
        choices={[
          <>It doesn’t rain, and I have no umbrella. I only promised something for the case that it rains. So the promise isn’t broken.</>,
          <>It doesn’t rain, and I carry an umbrella anyway. That was never forbidden, so the promise isn’t broken.</>,
          <>It rains, and I have no umbrella. That’s the only case in which the promise is broken, so the statement is false.</>,
          <>It rains, and I have my umbrella with me. Exactly what was promised has happened, so the statement is true.</>,
        ]}
        right="A, B, D"
        check={<>Write it with “or”: <Alg>{"¬P ∨ Q"}</Alg>, “it doesn’t rain, or I have the umbrella”. It’s false only if both parts are false: it rains, and I don’t. That’s C again.</>}
      />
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
      <Solve
        idea={<><Alg>{"∃s ∈ S (…)"}</Alg> asks: is there <strong>at least one</strong> row in S that fits? The answer is yes or no. How many rows fit doesn’t matter. So a row of R passes once or not at all.</>}
        steps={[
          { do: <>Which values of B appear in S?</>, math: r`x, \ y, \ v` },
          { do: <>Go through R: 1 has x, 2 has y, 3 has x. They pass.</> },
          { do: <>4 has z and 5 has w. Neither appears in S.</>, math: r`3 \text{ rows: } 1, 2, 3` },
        ]}
        check={<>x stands twice in S, and still the rows 1 and 3 appear once each. That’s the difference from a join: a join would give 1 and 3 twice before the projection.</>}
      />
    ),
  },
  {
    id: "tc-a5", band: 1, many: true,
    statement: <>Look at the formula <Alg>{"c ∈ Cook ∧ ∃m ∈ Makes (m.cook = c.cook ∧ m.dish = d.dish)"}</Alg>. Which are true?</>,
    options: opts(<><code>c</code> is free.</>, <><code>m</code> is free.</>, <><code>d</code> is free.</>, <>It can stand behind <code>{"{ c.name | "}</code> as it is.</>),
    verify: "A, C",
    solution: (
      <Solve
        idea={<>A variable is <strong>bound</strong> if a quantifier (∃ or ∀) introduces it. Otherwise it’s <strong>free</strong>, and it stands for something from outside. In a query, the free variables must be exactly the ones shown in front of the bar.</>}
        choices={[
          <>No quantifier introduces <code>c</code>. The formula only says where it comes from. So it’s free, and the rows of the result are read off from it.</>,
          <>The part <Alg>{"∃m"}</Alg> introduces <code>m</code> and says where it runs. So <code>m</code> belongs to that quantifier: it’s bound, not free.</>,
          <><code>d</code> is used in <code>d.dish</code>, and no quantifier introduces it. It’s free too.</>,
          <>In front of the bar only <code>c</code> is shown, but <code>d</code> is free as well. Nobody says what <code>d</code> is.</>,
        ]}
        right="A, C"
        check={<>A good test is renaming. Call <code>m</code> something else in the whole bracket, and the meaning stays: it’s bound. Rename <code>d</code>, and the formula talks about something else: it’s free. To repair D, show <code>d</code> too, or bind it with ∃ or ∀.</>}
      />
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
      <Solve
        idea={<>Two queries that look alike. ∃ asks for <strong>some</strong> partner with a large C. ∀ with ⇒ asks: is it true that <strong>every</strong> partner has a large C? The surprise: if there’s no partner at all, nothing can break that, and it counts as true.</>}
        steps={[
          { do: <>Collect the C values for each A.</>, why: <><RowTable cols="A C values" rows="1 5,_2 mixed | 2 6,_9 all_large | 3 1 small | 4 none empty" /></> },
          { do: <>The first query: some C above 4. That’s A = 1 (the 5) and A = 2.</>, math: r`2 \text{ rows}` },
          { do: <>The second: no C that is 4 or less. A = 1 fails because of the 2, A = 3 because of the 1. A = 2 passes, and A = 4 passes because it has nothing.</>, math: r`2 \text{ rows}` },
        ]}
        check={<>Both have 2 rows, but different ones: 1 and 2, against 2 and 4. If you don’t want the empty case, add “and there’s at least one”.</>}
      />
    ),
  },
  {
    id: "tc-b2", band: 2, many: true,
    statement: <>You want the cooks who have <em>no</em> dish with fewer than 3 stars. Which formulas for <code>c</code> are right for any data?</>,
    options: opts(<Alg>{"¬∃m ∈ Makes (m.cook = c.cook ∧ m.stars < 3)"}</Alg>, <Alg>{"∀m ∈ Makes (m.cook = c.cook ⇒ m.stars ≥ 3)"}</Alg>, <Alg>{"∀m ∈ Makes (m.cook ≠ c.cook ∨ m.stars ≥ 3)"}</Alg>, <Alg>{"∃m ∈ Makes (m.cook = c.cook ∧ m.stars ≥ 3)"}</Alg>),
    verify: "A, B, C",
    solution: (
      <Solve
        idea={<>“No dish with fewer than 3 stars” can be said in several ways. “There’s no bad dish” and “every dish is good” mean the same: a ¬ in front of ∃ can move inside, and turns it into ∀ with the opposite condition. And <Alg>{"P ⇒ Q"}</Alg> is <Alg>{"¬P ∨ Q"}</Alg>.</>}
        choices={[
          <>“There’s no row of this cook with fewer than 3 stars.” Word for word the question.</>,
          <>“For every row: if it belongs to this cook, it has at least 3 stars.”</>,
          <>The same as B, with the ⇒ written out: “it’s not this cook’s, or it has at least 3 stars”.</>,
          <>“There’s <strong>some</strong> dish with 3 stars or more.” The same cook could have a bad one as well.</>,
        ]}
        right="A, B, C"
        check={<>Try two special cooks. One without any dish passes A, B and C and fails D. One with a 5 and a 1 fails A, B and C and passes D. So D is a different question.</>}
      />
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
      <Solve
        idea={<>“Knows every topic” is a ∀ with an ∃ inside: for every topic there’s a row in Knows that links the person to it. If you swap the roles of person and topic, you get the other question. The inner part stays the same.</>}
        steps={[
          { do: <>For the first: go through the people and tick off the topics. Only Ada has all three.</>, math: r`1` },
          { do: <>For the second: go through the topics and tick off the people. sql and trees are known by all three people, algebra isn’t.</>, math: r`2`, why: <>As formulas: <Alg>{"{ p.name | p ∈ Person ∧ ∀t ∈ Topic (∃k ∈ Knows (k.name = p.name ∧ k.topic = t.topic)) }"}</Alg> and <Alg>{"{ t.topic | t ∈ Topic ∧ ∀p ∈ Person (∃k ∈ Knows (k.name = p.name ∧ k.topic = t.topic)) }"}</Alg>.</> },
        ]}
        check={<>Compare the two formulas: only the variable in front and the one behind ∀ have changed places. In algebra it’s a division, once by the topics and once by the people.</>}
      />
    ),
  },
  {
    id: "tc-b4", band: 2, many: true,
    statement: <>R and S have the same columns. Which queries are safe?</>,
    options: opts(<Alg>{"{ t | ¬(t ∈ R) }"}</Alg>, <Alg>{"{ t | t ∈ R ∧ ¬(t ∈ S) }"}</Alg>, <Alg>{"{ t | t ∈ R ∨ t.A > 5 }"}</Alg>, <Alg>{"{ t | t ∈ R ∨ t ∈ S }"}</Alg>),
    verify: "B, D",
    solution: (
      <Solve
        idea={<>A query is <strong>safe</strong> if its result can only contain values that come from the tables. If a made-up row could pass the condition, the result would be endless, and the query isn’t allowed.</>}
        choices={[
          <>“Everything that’s not in R.” You can think of endlessly many such rows.</>,
          <>Every result is a row of R, so it’s finite. That’s the difference.</>,
          <>Because of the ∨, any row with A above 5 passes, whether it’s in a table or not.</>,
          <>A row fits if it’s in R or in S. That’s just what the union collects.</>,
        ]}
        right="B, D"
        check={<>The test: invent a row that’s in no table, say with A = 1000. In B and D it can’t pass. In A it does (it’s not in R), and in C too (1000 is above 5).</>}
      />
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
      <Solve
        idea={<>The table is compared with itself: <code>e</code> is the employee and <code>b</code> the boss. Both are rows of the same table. For each employee, find the row whose <code>id</code> is their <code>boss</code>, and compare the pay.</>}
        steps={[
          { do: <>Go through them one at a time.</>, why: <><RowTable cols="name pay boss bosspay result" rows="Bob 95 Ada 90 yes | Cy 60 Ada 90 no | Di 70 Bob 95 no | Eve 75 Cy 60 yes" /></> },
          { do: <>Ada has NULL as boss, so no <code>b</code> fits. She doesn’t appear.</>, math: r`2 \text{ rows: Bob and Eve}` },
        ]}
        check={<>In algebra that’s a join of Emp with itself under two names. People without a boss drop out by themselves, because NULL equals nothing.</>}
      />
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
      <Solve
        idea={<>“Nobody has more points than s” describes the best. The variable <code>u</code> runs over the same table as <code>s</code>, so <code>u</code> can also be <strong>the same row</strong> as <code>s</code>. With &gt; that does no harm, because nobody has more points than themselves. With ≥ it matters a lot.</>}
        steps={[
          { do: <>With &gt;: the highest is 7. Nobody has more than red and green.</>, math: r`2` },
          { do: <>With ≥: for every team there’s a <code>u</code> with at least as many points, namely the team itself. So “there’s no such u” is false for everybody.</>, math: r`0` },
        ]}
        check={<>Test blue with &gt;: red has 7, which is more than 3, so blue is out. Test red with ≥: <M>{r`7 \ge 7`}</M> with itself, out. Whenever two variables run over one table, ask what happens if they’re the same row.</>}
      />
    ),
  },
  {
    id: "tc-b7", band: 2, many: true,
    statement: <>Names of cooks may repeat. Which algebra expressions give the same as <Alg>{"{ c.name | c ∈ Cook ∧ ∃m ∈ Makes (m.cook = c.cook ∧ m.stars = 5) }"}</Alg>, for any data?</>,
    options: opts(<Alg>{"π[name](Cook ⋈ σ[stars = 5](Makes))"}</Alg>, <Alg>{"π[name](σ[stars = 5](Cook ⋈ Makes))"}</Alg>, <Alg>{"π[name](Cook) − π[name](Cook ⋈ σ[stars ≠ 5](Makes))"}</Alg>, <Alg>{"π[name](Cook ⟕ σ[stars = 5](Makes))"}</Alg>),
    verify: "A, B",
    solution: (
      <Solve
        idea={<>Translate: <Alg>{"∃m ∈ Makes (…)"}</Alg> becomes a <strong>join</strong> with the fitting rows, and <code>c.name</code> before the bar becomes a <strong>projection</strong>. Then compare each expression with the sentence “cooks who have at least one dish with 5 stars”.</>}
        choices={[
          <>Take the 5-star rows, join with the cooks, keep the names. Exactly that.</>,
          <>It doesn’t matter whether you pick the 5-star rows before the join or after it. The stars aren’t changed by the join, so the same rows are left.</>,
          <>It takes away everybody who has a dish with <strong>other</strong> stars. A cook with a 5 and a 3 is lost, and a cook without dishes stays.</>,
          <>The left join keeps every cook, and fills up with NULL where nothing fits. So cooks without a 5-star dish are in the result as well.</>,
        ]}
        right="A, B"
        check={<>Test with three cooks: X has a 5 and a 3, Y has only a 3, Z has nothing. The question gives X. A and B give X. C gives Z. D gives all three.</>}
      />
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
      <Solve
        idea={<>The formula says: for <strong>every</strong> skill in the list there’s a row that gives it to this person. That’s “has all skills”. If the list of skills is empty, nothing is asked, and everybody passes.</>}
        steps={[
          { do: <>Go through the people: Ada and Cy have both sql and maths, Bob and Di don’t.</>, math: r`2` },
          { do: <>With an empty Skill table, “for every skill” can’t be broken by anybody.</>, math: r`4`, why: <>Even Di passes, who has no skill at all.</> },
        ]}
        check={<>Compare with the algebra version <Alg>{"Has ÷ Skill"}</Alg>: it starts from the table Has, so it can never find Di, who isn’t in it. The two agree as long as the list of skills isn’t empty.</>}
      />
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
      <Solve
        idea={<>Read the formula piece by piece. There’s a row <code>a</code> and a row <code>b</code> of the same cook with <strong>different</strong> dishes: so at least two. And every row <code>e</code> of this cook has the dish of <code>a</code> or of <code>b</code>: so no third. Together: <strong>exactly two</strong> dishes.</>}
        steps={[
          { do: <>Count the dishes of each cook.</>, why: <><RowTable cols="cook dishes number" rows="1 s,_p,_c 3 | 2 s,_c 2 | 3 p 1 | 4 c,_s 2 | 5 p,_t 2" /></> },
          { do: <>Now pick the cooks with exactly two dishes.</>, math: r`3 \text{ cooks: } 2, 4, 5` },
        ]}
        check={<>Each of them passes in two ways, with <code>a</code> and <code>b</code> swapped. The result is a set, so they still count once. In the same way you can say “exactly three”, with one more variable.</>}
      />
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
      <Solve
        idea={<>Two questions about quantifiers. May ∃ and ∀ <strong>change places</strong>? Only in one direction. And can a quantifier be <strong>split</strong> over ∧ and ∨? ∀ goes well with ∧, and ∃ with ∨. The other two combinations fail.</>}
        choices={[
          <>One single x works for all y. Then for each y there’s an x: always the same one.</>,
          <>Everybody has a mother, but nobody is the mother of everybody.</>,
          <>“Everyone is tall and rich” is the same as “everyone is tall, and everyone is rich”.</>,
          <>There’s an even number, and there’s an odd number. But no number is both.</>,
        ]}
        right="A, C"
        check={<>Test B with numbers: for every y there’s an x that’s larger. But there’s no single x that’s larger than all y. And D becomes true if you write ∨ instead of ∧.</>}
      />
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
      <Solve
        idea={<>Read it in steps. There’s a team <code>u</code> with more points than <code>s</code>. And <strong>every</strong> team with more points than <code>s</code> has the same number as <code>u</code>. So above <code>s</code> there’s exactly one value. That’s the second highest.</>}
        steps={[
          { do: <>The different values from the top.</>, math: r`9, \quad 7, \quad 5, \quad 3` },
          { do: <>Exactly one value above it has</>, math: r`7` },
          { do: <>Which teams have 7 points? Blue and green.</>, math: r`2` },
        ]}
        check={<>Test black with 5: above it there are 9 and 7, two different values. If <code>u</code> is red with 9, then blue breaks the rule. If <code>u</code> is blue, red breaks it. So black fails. Red fails as well, because nobody is above it.</>}
      />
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
      <Solve
        idea={<>“Every exercise they handed in was on time” can only be broken by a late one. So its opposite is “at least one was late”. And someone who handed in <strong>nothing</strong> hasn’t broken it either: for them it’s true.</>}
        steps={[
          { do: <>The opposite: late at least once.</>, math: r`15` },
          { do: <>Everybody else satisfies the sentence.</>, math: r`40 - 15 = 25` },
        ]}
        check={<>Who are the 25? The <M>{r`25 - 15 = 10`}</M> who handed in and were always on time, and the <M>{r`40 - 25 = 15`}</M> who never handed anything in. The usual answer, 10, forgets the second group.</>}
      />
    ),
  },
];
