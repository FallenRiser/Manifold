import { M, MathBlock } from "@/components/Math";
import { opts } from "@/components/opts";
import { RowTable } from "@/components/dbDraw";
import { Fo } from "@/components/logicDraw";
import type { Problem } from "@/components/Practice";

// Practice set for search-and-reasoning/predicate-logic. Recomputed in scripts/alg_cases/pred.py, from the formulas as written.
const r = String.raw;
const ORCHID = "var(--c-theory)";

export const PREDICATE_PROBLEMS: Problem[] = [
  {
    id: "pr-a1", band: 1, many: true,
    statement: <>&ldquo;No fish sings.&rdquo; Which formulas say that?</>,
    options: opts(<Fo>{"all x (Fish(x) -> ~Sings(x))"}</Fo>, <Fo>{"~some x (Fish(x) & Sings(x))"}</Fo>, <Fo>{"some x (Fish(x) & ~Sings(x))"}</Fo>, <Fo>{"~all x (Fish(x) -> Sings(x))"}</Fo>),
    verify: "A, B",
    solution: (
      <>
        <p>A: whatever is a fish doesn&rsquo;t sing. B: there&rsquo;s no singing fish. Both rule out the same thing.</p>
        <p><strong>C</strong> says that some fish is silent, and <strong>D</strong> that not every fish sings. These two are equivalent, and weaker: another fish might sing.</p>
        <p><strong>Check:</strong> &ldquo;none&rdquo; and &ldquo;not all&rdquo; are far apart. For &ldquo;none&rdquo;, the &ldquo;not&rdquo; stands inside after <Fo>{"all x"}</Fo>, or in front of <Fo>{"some x"}</Fo>.</p>
      </>
    ),
  },
  {
    id: "pr-a2", band: 1, many: true,
    statement: <>&ldquo;Some lamps are broken.&rdquo; Which formulas say that?</>,
    options: opts(<Fo>{"some x (Lamp(x) & Broken(x))"}</Fo>, <Fo>{"some x (Lamp(x) -> Broken(x))"}</Fo>, <Fo>{"~all x (Lamp(x) -> ~Broken(x))"}</Fo>, <Fo>{"all x (Lamp(x) & Broken(x))"}</Fo>),
    verify: "A, C",
    solution: (
      <>
        <p>A: there&rsquo;s a thing that is both. C: it&rsquo;s not the case that all lamps are fine.</p>
        <p><strong>B</strong> is already true if there&rsquo;s a chair in the room, because for a chair the arrow has a false left side. <strong>D</strong> says that everything there is is a broken lamp.</p>
        <p><strong>Check:</strong> try each on a room with one chair and one lamp that works. The sentence is false there, and so are A, C and D. B is true.</p>
      </>
    ),
  },
  {
    id: "pr-a3", band: 1,
    statement: <>
      A world has four things. Are these sentences true (1) or false (0) in it? First <Fo>{"all x (Red(x) -> Round(x))"}</Fo>, then <Fo>{"some x (Red(x) & Round(x))"}</Fo>, then <Fo>{"all x (Round(x) -> Red(x))"}</Fo>, then <Fo>{"some x (Red(x) -> Round(x))"}</Fo>.
      <RowTable cols="thing Red Round" rows="a yes yes | b yes no | c no yes | d no no" accent={ORCHID} />
    </>,
    answer: r`0,\ 1,\ 0,\ 1`, verify: "0, 1, 0, 1",
    solution: (
      <>
        <p><M>b</M> is red and not round, so the first is false. <M>a</M> is both, so the second is true. <M>c</M> is round and not red, so the third is false. The fourth holds for <M>a</M>, and also for <M>c</M> and <M>d</M>, which aren&rsquo;t even red.</p>
        <p><strong>Check:</strong> an &ldquo;all&rdquo; needs one counterexample to fail, and a &ldquo;some&rdquo; needs one witness to hold.</p>
      </>
    ),
  },
  {
    id: "pr-a4", band: 1, many: true,
    statement: <><Fo>{"mother(x)"}</Fo> is a function, and <Fo>{"Tall(x)"}</Fo> is a predicate. Which of these are correctly built sentences, whether they&rsquo;re true or not?</>,
    options: opts(<Fo>{"Tall(mother(ana))"}</Fo>, <Fo>{"mother(Tall(ana))"}</Fo>, <Fo>{"mother(ana) = ben"}</Fo>, <Fo>{"Tall(ana) = Tall(ben)"}</Fo>),
    verify: "A, C",
    solution: (
      <>
        <p>A function takes a thing and gives a thing. A predicate takes a thing and gives true or false. So A is fine, and C compares two things. It may well be false.</p>
        <p><strong>B</strong> asks for the mother of a truth value. <strong>D</strong> puts <M>=</M> between two sentences. That&rsquo;s what <Fo>{"Tall(ana) <-> Tall(ben)"}</Fo> is for.</p>
        <p><strong>Check:</strong> ask of each part: is it a thing, or is it true or false? Predicates and <M>=</M> want things, and make a sentence of them. The five signs want sentences.</p>
      </>
    ),
  },
  {
    id: "pr-a5", band: 1,
    statement: <>There are no dragons. True (1) or false (0)? <Fo>{"all x (Dragon(x) -> Green(x))"}</Fo>, then <Fo>{"all x (Dragon(x) -> ~Green(x))"}</Fo>, then <Fo>{"some x (Dragon(x) & Green(x))"}</Fo>.</>,
    answer: r`1,\ 1,\ 0`, verify: "1, 1, 0",
    solution: (
      <>
        <p>An &ldquo;all&rdquo; fails only if there&rsquo;s a counterexample, a dragon that isn&rsquo;t green, or one that is. There&rsquo;s no dragon at all. So both are true. A &ldquo;some&rdquo; needs a dragon.</p>
        <p><strong>Check:</strong> &ldquo;all green&rdquo; and &ldquo;all not green&rdquo; aren&rsquo;t opposites. Both together only say that there are no dragons.</p>
      </>
    ),
  },
  {
    id: "pr-b1", band: 2, many: true,
    statement: <>&ldquo;Only adults may enter.&rdquo; Which formulas say the same, with <Fo>{"Enters(x)"}</Fo> for whoever enters?</>,
    options: opts(<Fo>{"all x (Enters(x) -> Adult(x))"}</Fo>, <Fo>{"all x (Adult(x) -> Enters(x))"}</Fo>, <Fo>{"~some x (Enters(x) & ~Adult(x))"}</Fo>, <Fo>{"all x (~Adult(x) -> ~Enters(x))"}</Fo>),
    verify: "A, C, D",
    solution: (
      <>
        <p>Whoever enters is an adult: A. Nobody enters without being one: C. D is the contrapositive of A.</p>
        <p><strong>B</strong> says that every adult enters. The sentence allows it and doesn&rsquo;t claim it.</p>
        <p><strong>Check:</strong> &ldquo;only A are B&rdquo; turns round and becomes &ldquo;all B are A&rdquo;. The word after &ldquo;only&rdquo; goes to the right side of the arrow.</p>
      </>
    ),
  },
  {
    id: "pr-b2", band: 2,
    statement: <>There are four things, and each of them has the property <M>P</M> or hasn&rsquo;t. In how many of the 16 possible worlds is <Fo>{"some x some y (P(x) & P(y) & x != y)"}</Fo> true? And in how many do <em>exactly</em> two things have it?</>,
    answer: r`11,\ \ 6`, verify: "11, 6",
    solution: (
      <>
        <p>The formula says &ldquo;at least two&rdquo;. Without it: nobody, 1 world, or a single one, 4 worlds. <M>{r`16 - 5 = 11`}</M>. Exactly two: <M>{r`\binom42 = 6`}</M>.</p>
        <p><strong>Check:</strong> without <Fo>{"x != y"}</Fo> it would only say &ldquo;at least one&rdquo;, because <M>x</M> and <M>y</M> may be the same thing. Different letters don&rsquo;t promise different things.</p>
      </>
    ),
  },
  {
    id: "pr-b3", band: 2, many: true,
    statement: <>&ldquo;Everybody who owns a cat likes all cats.&rdquo; Which formulas say that?</>,
    options: opts(<Fo>{"all x (some y (Cat(y) & Owns(x, y)) -> all z (Cat(z) -> Likes(x, z)))"}</Fo>, <Fo>{"all x all y all z ((Cat(y) & Owns(x, y) & Cat(z)) -> Likes(x, z))"}</Fo>, <Fo>{"all x all y ((Cat(y) & Owns(x, y)) -> Likes(x, y))"}</Fo>, <Fo>{"all x some y all z ((Cat(y) & Owns(x, y) & Cat(z)) -> Likes(x, z))"}</Fo>),
    verify: "A, B",
    solution: (
      <>
        <p>A follows the sentence word by word: if <M>x</M> owns some cat, <M>x</M> likes every cat. B says the same in one arrow: whenever <M>y</M> is a cat of <M>x</M>, and <M>z</M> is any cat, <M>x</M> likes <M>z</M>.</p>
        <p><strong>C</strong> only speaks about the cats that <M>x</M> owns. <strong>D</strong> is true as soon as there&rsquo;s a thing <M>y</M> that isn&rsquo;t a cat of <M>x</M>, such as a table.</p>
        <p><strong>Check:</strong> &ldquo;some&rdquo; on the left side of an arrow becomes &ldquo;all&rdquo; when you pull it out in front. That&rsquo;s the step from A to B, and D forgot it.</p>
      </>
    ),
  },
  {
    id: "pr-b4", band: 2,
    statement: <>Ana is the parent of Ben, Cleo and Dan, and Eli is the parent of Fay and Gus. Two are siblings if <Fo>{"x != y & some z (Parent(z, x) & Parent(z, y))"}</Fo>. For how many pairs <M>{r`(x, y)`}</M> is that true, if the order counts? And how many pairs would it be without <Fo>{"x != y"}</Fo>?</>,
    answer: r`8,\ \ 13`, verify: "8, 13",
    solution: (
      <>
        <p>Among three children there are <M>{r`3 \cdot 2 = 6`}</M> ordered pairs, among two there are 2. Together 8. Without the condition, each of the five children would also be their own sibling: 13.</p>
        <p><strong>Check:</strong> <M>{r`3^2 + 2^2 = 13`}</M>. Forgetting &ldquo;different&rdquo; is the most common mistake with such definitions.</p>
      </>
    ),
  },
  {
    id: "pr-b5", band: 2, many: true,
    statement: <>&ldquo;Exactly one thing has the property <M>P</M>.&rdquo; Which formulas say that?</>,
    options: opts(<Fo>{"some x (P(x) & all y (P(y) -> y = x))"}</Fo>, <Fo>{"some x all y (P(y) <-> y = x)"}</Fo>, <Fo>{"some x P(x) & all x all y ((P(x) & P(y)) -> x = y)"}</Fo>, <Fo>{"some x (P(x) & all y (P(y) & y = x))"}</Fo>),
    verify: "A, B, C",
    solution: (
      <>
        <p>A: there&rsquo;s one, and whoever has it is that one. B says it in a single stroke: <M>P</M> means being <M>x</M>. C: at least one, and no two different ones.</p>
        <p><strong>D</strong> claims that <em>everything</em> has <M>P</M> and equals <M>x</M>. That&rsquo;s only possible if there&rsquo;s a single thing in the world.</p>
        <p><strong>Check:</strong> test them on a world with two things, one with <M>P</M>. A, B and C are true, D is false.</p>
      </>
    ),
  },
  {
    id: "pr-b6", band: 2,
    statement: <>A world has three people. How many different ways are there to choose what a function <Fo>{"boss(x)"}</Fo> means in it? And how many ways for a predicate <Fo>{"Knows(x, y)"}</Fo>?</>,
    answer: r`27,\ \ 512`, verify: "27, 512",
    solution: (
      <>
        <MathBlock>{r`3^3 = 27, \qquad 2^{3 \cdot 3} = 512.`}</MathBlock>
        <p>The function gives each person exactly one boss. The predicate says yes or no for each of the 9 ordered pairs.</p>
        <p><strong>Check:</strong> every function can be written as a predicate, <Fo>{"Boss(x, y)"}</Fo>, but then you must add that everybody has exactly one. The function promises that by itself.</p>
      </>
    ),
  },
  {
    id: "pr-b7", band: 2, many: true,
    statement: <>&ldquo;Not all that glitters is gold.&rdquo; Which formulas say what the proverb means?</>,
    options: opts(<Fo>{"~all x (Glitters(x) -> Gold(x))"}</Fo>, <Fo>{"some x (Glitters(x) & ~Gold(x))"}</Fo>, <Fo>{"all x (Glitters(x) -> ~Gold(x))"}</Fo>, <Fo>{"some x (Gold(x) & ~Glitters(x))"}</Fo>),
    verify: "A, B",
    solution: (
      <>
        <p>A: it&rsquo;s wrong that everything that glitters is gold. B: something glitters and isn&rsquo;t gold. That&rsquo;s the same, because a promise about all is broken by one.</p>
        <p><strong>C</strong> says that nothing that glitters is gold, and then gold itself wouldn&rsquo;t glitter. <strong>D</strong> is about dull gold.</p>
        <p><strong>Check:</strong> &ldquo;not all A are B&rdquo; is &ldquo;some A are not B&rdquo;. The &ldquo;not&rdquo; walks inwards, &ldquo;all&rdquo; becomes &ldquo;some&rdquo;, and the arrow becomes an &ldquo;and&rdquo;.</p>
      </>
    ),
  },
  {
    id: "pr-b8", band: 2,
    statement: <>A street has 12 shops, one of them Rosa&rsquo;s. &ldquo;All shops except Rosa&rsquo;s are closed&rdquo; is written as <Fo>{"all x (Shop(x) -> (Closed(x) <-> x != rosa))"}</Fo>. How many shops are closed? Somebody writes only <Fo>{"all x ((Shop(x) & x != rosa) -> Closed(x))"}</Fo>. How many possibilities does this leave for which of the 12 shops are closed?</>,
    answer: r`11,\ \ 2`, verify: "11, 2",
    solution: (
      <>
        <p>The first says of every shop whether it&rsquo;s closed: all but Rosa&rsquo;s, 11. The second says nothing about Rosa&rsquo;s shop, so it may be open or closed: 2.</p>
        <p><strong>Check:</strong> &ldquo;all except&rdquo; usually makes two claims, one about the many and one about the exception. If you want both, write both, or use the double arrow.</p>
      </>
    ),
  },
  {
    id: "pr-c1", band: 3,
    statement: <>There are five things. In how many of the 32 worlds for <M>P</M> is <Fo>{"all x all y all z ((P(x) & P(y) & P(z)) -> (x = y | y = z | x = z))"}</Fo> true? How many things have <M>P</M> at most in such a world?</>,
    hints: [<span key="1">Read it as a challenge: name three things with <M>P</M>. What does the formula answer?</span>, <span key="2">Two of the three must be the same. When can you never name three different ones?</span>],
    answer: r`16,\ \ 2`, verify: "16, 2",
    technique: "pick one more than allowed, and two must coincide",
    solution: (
      <>
        <p>It says &ldquo;at most two&rdquo;. So 0, 1 or 2 things have <M>P</M>: <M>{r`1 + 5 + 10 = 16`}</M> worlds.</p>
        <p><strong>Check:</strong> &ldquo;at most <M>k</M>&rdquo; works like that for any <M>k</M>, with <M>{r`k + 1`}</M> variables. And half of the 32 worlds isn&rsquo;t an accident: for five things, &ldquo;at most two have it&rdquo; and &ldquo;at most two lack it&rdquo; are mirror images.</p>
      </>
    ),
  },
  {
    id: "pr-c2", band: 3,
    statement: <>&ldquo;The barber shaves exactly those who don&rsquo;t shave themselves.&rdquo; <Fo>{"all x (Shaves(barber, x) <-> ~Shaves(x, x))"}</Fo>. In a world with the barber and one more person, <Fo>{"Shaves(x, y)"}</Fo> can be chosen in 16 ways. For how many of them is the sentence true? And for how many if it&rsquo;s only claimed for everybody <em>except</em> the barber, <Fo>{"all x (x != barber -> (Shaves(barber, x) <-> ~Shaves(x, x)))"}</Fo>?</>,
    hints: [<span key="1">&ldquo;All&rdquo; includes everyone in the world. Whom could you put in for <M>x</M>?</span>, <span key="2">Put in the barber himself.</span>],
    answer: r`0,\ \ 8`, verify: "0, 8",
    technique: "put the one thing in that spoils it",
    solution: (
      <>
        <p>For the barber, the sentence says that he shaves himself exactly if he doesn&rsquo;t. Impossible, so 0. That&rsquo;s so in every world, however many people there are.</p>
        <p>With the exception, only the other person counts. The barber shaves them, or they shave themselves, but not both and not neither: 2 of 4 ways. The other two facts are free, so <M>{r`2 \cdot 4 = 8`}</M>.</p>
        <p><strong>Check:</strong> so such a barber doesn&rsquo;t exist, and there&rsquo;s nothing mysterious about it. The sentence is a contradiction in disguise.</p>
      </>
    ),
  },
  {
    id: "pr-c3", band: 3, many: true,
    statement: <>Somebody wanted to say that some student passed, and wrote <Fo>{"some x (Student(x) -> Passed(x))"}</Fo>. When is this formula true?</>,
    hints: [<span key="1">For which people is an arrow true without any effort?</span>, <span key="2">Write the arrow as an &ldquo;or&rdquo;. &ldquo;Some&rdquo; can be split over an &ldquo;or&rdquo;.</span>],
    options: opts(<>whenever somebody isn&rsquo;t a student</>, <>whenever somebody has passed</>, <>if everybody is a student and nobody has passed</>, <>exactly when <Fo>{"all x Student(x) -> some x Passed(x)"}</Fo> is true</>),
    verify: "A, B, D",
    technique: "some with an arrow says almost nothing",
    solution: (
      <>
        <p>The formula is <Fo>{"some x (~Student(x) | Passed(x))"}</Fo>. So it&rsquo;s enough that somebody isn&rsquo;t a student, A, or that somebody has passed, B. Both together are D: if all are students, then somebody has passed.</p>
        <p><strong>C</strong> is the only case in which it&rsquo;s false.</p>
        <p><strong>Check:</strong> one passer-by who isn&rsquo;t a student makes it true, even if all students failed. That&rsquo;s why &ldquo;some&rdquo; wants an &ldquo;and&rdquo;.</p>
      </>
    ),
  },
  {
    id: "pr-c4", band: 3,
    statement: <>A world has three things, and <M>f</M> is a function on them. How many of the 27 possible functions make <Fo>{"all x all y (f(x) = f(y) -> x = y)"}</Fo> true? And how many make <Fo>{"all x f(f(x)) = x"}</Fo> true?</>,
    hints: [<span key="1">Say the first one in words. Can two things have the same value?</span>, <span key="2">In the second one, going twice brings you home. So things stay where they are, or are swapped in pairs.</span>],
    answer: r`6,\ \ 4`, verify: "6, 4",
    technique: "say it in words, then count",
    solution: (
      <>
        <p>No two things have the same value, so <M>f</M> is a rearrangement of the three: <M>{r`3! = 6`}</M>.</p>
        <p>Going twice brings you back: either nothing moves, 1 way, or two things are swapped and the third stays, 3 ways. Together 4.</p>
        <p><strong>Check:</strong> the two rearrangements that are left over go round in a circle of three. There, you&rsquo;re home after three steps, not after two.</p>
      </>
    ),
  },
];
