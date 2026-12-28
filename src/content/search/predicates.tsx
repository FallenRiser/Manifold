import { Solve } from "@/components/Solve";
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
      <Solve
        idea={<>“No fish sings” can be said in two ways: “for everything: if it’s a fish, it doesn’t sing”, or “there isn’t anything that’s a fish and sings”. With “all” use an <strong>arrow</strong>, with “some” use an <strong>and</strong>.</>}
        choices={[
          <>In words: “for everything, if it’s a fish, it doesn’t sing.” That’s the first of the two ways, with “all” and an arrow.</>,
          <>In words: “there isn’t anything that’s a fish and sings.” That’s the second way, with “some” and an “and”.</>,
          <>This says that at least one fish doesn’t sing. Another one might sing all the same. So it’s weaker than “no fish sings”.</>,
          <>This says “not every fish sings”, so at least one doesn’t. That’s the same as C, and it’s too weak.</>,
        ]}
        right="A, B"
        check={<>“None” and “not all” are far apart. Test with two fish, one that sings: “no fish sings” is false, and so are A and B. But C and D are true.</>}
      />
    ),
  },
  {
    id: "pr-a2", band: 1, many: true,
    statement: <>&ldquo;Some lamps are broken.&rdquo; Which formulas say that?</>,
    options: opts(<Fo>{"some x (Lamp(x) & Broken(x))"}</Fo>, <Fo>{"some x (Lamp(x) -> Broken(x))"}</Fo>, <Fo>{"~all x (Lamp(x) -> ~Broken(x))"}</Fo>, <Fo>{"all x (Lamp(x) & Broken(x))"}</Fo>),
    verify: "A, C",
    solution: (
      <Solve
        idea={<>“Some lamps are broken” needs <strong>one thing that is both</strong>: a lamp and broken. So “some” with “and”. Or say it as “not all lamps are fine”.</>}
        choices={[
          <>In words: “there’s something that’s a lamp and is broken.” With “some” you need an “and”, because one and the same thing has to be both.</>,
          <>An arrow after “some”: it’s already true if there’s a chair in the room, because for a chair the left side is false.</>,
          <>It’s not so that every lamp is unbroken. That’s the same as A.</>,
          <>This says that everything in the world is a lamp and broken. “All” with an “and” is almost always wrong.</>,
        ]}
        right="A, C"
        check={<>Test on a room with one chair and one lamp that works. The sentence is false there. A, C and D are false as well, and B is true, because of the chair. So B says something else.</>}
      />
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
      <Solve
        idea={<>An “all” with an arrow fails only if there’s a <strong>counterexample</strong>: something with the left property and without the right one. A “some” holds if there’s one <strong>witness</strong>. So look for these in the table.</>}
        steps={[
          { do: <>All red things are round? b is red and not round.</>, math: r`0` },
          { do: <>Some thing is red and round? a is.</>, math: r`1` },
          { do: <>All round things are red? c is round and not red.</>, math: r`0` },
          { do: <>Some thing with “if red, then round”? c isn’t red, so the arrow holds for it. (Also for a and d.)</>, math: r`1` },
        ]}
        check={<>The fourth is a strange sentence. It’s true as soon as anything isn’t red. That’s why you should hardly ever write an arrow after “some”.</>}
      />
    ),
  },
  {
    id: "pr-a4", band: 1, many: true,
    statement: <><Fo>{"mother(x)"}</Fo> is a function, and <Fo>{"Tall(x)"}</Fo> is a predicate. Which of these are correctly built sentences, whether they&rsquo;re true or not?</>,
    options: opts(<Fo>{"Tall(mother(ana))"}</Fo>, <Fo>{"mother(Tall(ana))"}</Fo>, <Fo>{"mother(ana) = ben"}</Fo>, <Fo>{"Tall(ana) = Tall(ben)"}</Fo>),
    verify: "A, C",
    solution: (
      <Solve
        idea={<>A <strong>function</strong> takes a thing and gives a thing: Ana’s mother. A <strong>predicate</strong> takes a thing and gives true or false: Ana is tall. And “=” stands between two <strong>things</strong>, never between two sentences.</>}
        choices={[
          <>Ana’s mother is a thing, and “is tall” is said about it.</>,
          <><Fo>{"Tall(ana)"}</Fo> is a sentence, so it’s true or false. <code>mother</code> needs a person inside, and a truth value has no mother.</>,
          <>Two things with “=” between them. It may well be false, but it’s correctly built.</>,
          <>Two sentences with “=” between them. For that there’s <Fo>{"<->"}</Fo>.</>,
        ]}
        right="A, C"
        check={<>Ask of each part: is it a thing, or is it true or false? Predicates and “=” want things and make a sentence. The signs for “and”, “or”, “not” and the arrows want sentences.</>}
      />
    ),
  },
  {
    id: "pr-a5", band: 1,
    statement: <>There are no dragons. True (1) or false (0)? <Fo>{"all x (Dragon(x) -> Green(x))"}</Fo>, then <Fo>{"all x (Dragon(x) -> ~Green(x))"}</Fo>, then <Fo>{"some x (Dragon(x) & Green(x))"}</Fo>.</>,
    answer: r`1,\ 1,\ 0`, verify: "1, 1, 0",
    solution: (
      <Solve
        idea={<>An “all” is false only if there’s a counterexample. If there are no dragons at all, there can’t be a dragon that breaks the rule. So <strong>every</strong> claim about all dragons is true. A “some” needs a real one.</>}
        steps={[
          { do: <>All dragons are green: a counterexample would be a dragon that isn’t green. There is none.</>, math: r`1` },
          { do: <>All dragons are not green: a counterexample would be a green dragon. There is none.</>, math: r`1` },
          { do: <>Some dragon is green: there’s no dragon.</>, math: r`0` },
        ]}
        check={<>So “all are green” and “all are not green” aren’t opposites. Both together only say that there are no dragons. The opposite of the first is “some dragon isn’t green”.</>}
      />
    ),
  },
  {
    id: "pr-b1", band: 2, many: true,
    statement: <>&ldquo;Only adults may enter.&rdquo; Which formulas say the same, with <Fo>{"Enters(x)"}</Fo> for whoever enters?</>,
    options: opts(<Fo>{"all x (Enters(x) -> Adult(x))"}</Fo>, <Fo>{"all x (Adult(x) -> Enters(x))"}</Fo>, <Fo>{"~some x (Enters(x) & ~Adult(x))"}</Fo>, <Fo>{"all x (~Adult(x) -> ~Enters(x))"}</Fo>),
    verify: "A, C, D",
    solution: (
      <Solve
        idea={<>“Only adults may enter” means: <strong>whoever enters is an adult</strong>. The word after “only” goes to the right side of the arrow. It doesn’t say that all adults do enter.</>}
        choices={[
          <>“Only adults may enter” promises something about everybody who enters: they’re adults. So entering stands on the left of the arrow, and being an adult on the right.</>,
          <>This says that every adult enters. But the sign on the door only lets adults in. It doesn’t make them come.</>,
          <>There’s nobody who enters and isn’t an adult. The same as A.</>,
          <>In words: whoever isn’t an adult doesn’t enter. That’s A read backwards, the contrapositive, and it always says the same.</>,
        ]}
        right="A, C, D"
        check={<>Which single case breaks the sign on the door? A child inside. A, C and D are false exactly then. B breaks when an adult stays outside, and that’s allowed.</>}
      />
    ),
  },
  {
    id: "pr-b2", band: 2,
    statement: <>There are four things, and each of them has the property <M>P</M> or hasn&rsquo;t. In how many of the 16 possible worlds is <Fo>{"some x some y (P(x) & P(y) & x != y)"}</Fo> true? And in how many do <em>exactly</em> two things have it?</>,
    answer: r`11,\ \ 6`, verify: "11, 6",
    solution: (
      <Solve
        idea={<>Read it: there’s an <M>{r`x`}</M> with <M>{r`P`}</M>, and a <M>{r`y`}</M> with <M>{r`P`}</M>, and they’re different. So <strong>at least two</strong> things have <M>{r`P`}</M>. Count the worlds by the opposite. A world is a choice of which of the four things have <M>{r`P`}</M>.</>}
        steps={[
          { do: <>Fewer than two: nobody (1 world), or exactly one (4 worlds).</>, math: r`16 - (1 + 4) = 11` },
          { do: <>Exactly two: choose which two.</>, math: r`\binom42 = 6` },
        ]}
        check={<>6 with exactly two, 4 with three, 1 with all four: together 11. And without <Fo>{"x != y"}</Fo> it would only say “at least one”, because <M>{r`x`}</M> and <M>{r`y`}</M> may be the same thing. Different letters don’t promise different things.</>}
      />
    ),
  },
  {
    id: "pr-b3", band: 2, many: true,
    statement: <>&ldquo;Everybody who owns a cat likes all cats.&rdquo; Which formulas say that?</>,
    options: opts(<Fo>{"all x (some y (Cat(y) & Owns(x, y)) -> all z (Cat(z) -> Likes(x, z)))"}</Fo>, <Fo>{"all x all y all z ((Cat(y) & Owns(x, y) & Cat(z)) -> Likes(x, z))"}</Fo>, <Fo>{"all x all y ((Cat(y) & Owns(x, y)) -> Likes(x, y))"}</Fo>, <Fo>{"all x some y all z ((Cat(y) & Owns(x, y) & Cat(z)) -> Likes(x, z))"}</Fo>),
    verify: "A, B",
    solution: (
      <Solve
        idea={<>Take the sentence apart: <strong>who</strong> is meant? Everybody who owns <strong>some</strong> cat. <strong>What</strong> do they do? They like <strong>every</strong> cat. So two different variables for cats: <M>{r`y`}</M> for the one they own, <M>{r`z`}</M> for any one.</>}
        choices={[
          <>If <M>{r`x`}</M> owns some cat, then <M>{r`x`}</M> likes every cat. Word for word.</>,
          <>Whenever <M>{r`y`}</M> is a cat of <M>{r`x`}</M> and <M>{r`z`}</M> is any cat, <M>{r`x`}</M> likes <M>{r`z`}</M>. The same.</>,
          <>This says that <M>{r`x`}</M> likes the cats that <M>{r`x`}</M> <strong>owns</strong>. But the sentence says that they like all cats, also those of other people.</>,
          <>It asks for <strong>some</strong> <M>{r`y`}</M> with an arrow. It’s true as soon as there’s a thing that isn’t a cat of <M>{r`x`}</M>, such as a table.</>,
        ]}
        right="A, B"
        check={<>“Some” on the left side of an arrow becomes “all” when you pull it out in front. That’s the step from A to B, and D forgot it.</>}
      />
    ),
  },
  {
    id: "pr-b4", band: 2,
    statement: <>Ana is the parent of Ben, Cleo and Dan, and Eli is the parent of Fay and Gus. Two are siblings if <Fo>{"x != y & some z (Parent(z, x) & Parent(z, y))"}</Fo>. For how many pairs <M>{r`(x, y)`}</M> is that true, if the order counts? And how many pairs would it be without <Fo>{"x != y"}</Fo>?</>,
    answer: r`8,\ \ 13`, verify: "8, 13",
    solution: (
      <Solve
        idea={<>Two people are siblings if they’re different and have a common parent. Count the pairs family by family. The order counts, so (Ben, Cleo) and (Cleo, Ben) are two.</>}
        steps={[
          { do: <>Ana’s three children, and Eli’s two.</>, math: r`3 \cdot 2 = 6, \qquad 2 \cdot 1 = 2`, why: <><MathBlock tight>{r`6 + 2 = 8`}</MathBlock></> },
          { do: <>Without “different”, everybody is also their own sibling. That adds 5.</>, math: r`8 + 5 = 13` },
        ]}
        check={<>Directly: <M>{r`3^2 + 2^2 = 9 + 4 = 13`}</M>. Forgetting “different” is the most common mistake with such definitions. Nobody would say it about siblings, but a formula takes you at your word.</>}
      />
    ),
  },
  {
    id: "pr-b5", band: 2, many: true,
    statement: <>&ldquo;Exactly one thing has the property <M>P</M>.&rdquo; Which formulas say that?</>,
    options: opts(<Fo>{"some x (P(x) & all y (P(y) -> y = x))"}</Fo>, <Fo>{"some x all y (P(y) <-> y = x)"}</Fo>, <Fo>{"some x P(x) & all x all y ((P(x) & P(y)) -> x = y)"}</Fo>, <Fo>{"some x (P(x) & all y (P(y) & y = x))"}</Fo>),
    verify: "A, B, C",
    solution: (
      <Solve
        idea={<>“Exactly one” is <strong>at least one</strong> and <strong>at most one</strong>. The formula must say both. “At most one” means: whoever else has <M>{r`P`}</M> is the same thing.</>}
        choices={[
          <>There’s some <M>{r`x`}</M> with <M>{r`P`}</M>, and whoever has <M>{r`P`}</M> is this same <M>{r`x`}</M>. So there’s exactly one.</>,
          <>There’s an <M>{r`x`}</M> such that having <M>{r`P`}</M> means being <M>{r`x`}</M>. Both halves in a single stroke.</>,
          <>The first half says “at least one”. The second says that two things with <M>{r`P`}</M> are always the same, so “at most one”. Together that’s exactly one.</>,
          <>It claims that <strong>everything</strong> has <M>{r`P`}</M> and equals <M>{r`x`}</M>. That’s only possible if there’s just one thing in the world.</>,
        ]}
        right="A, B, C"
        check={<>Test on a world with two things, one of which has <M>{r`P`}</M>. The sentence is true there. A, B and C are true, D is false.</>}
      />
    ),
  },
  {
    id: "pr-b6", band: 2,
    statement: <>A world has three people. How many different ways are there to choose what a function <Fo>{"boss(x)"}</Fo> means in it? And how many ways for a predicate <Fo>{"Knows(x, y)"}</Fo>?</>,
    answer: r`27,\ \ 512`, verify: "27, 512",
    solution: (
      <Solve
        idea={<>To choose a function on three people, give each of them <strong>one</strong> value: three choices, three times. To choose a predicate of two places, decide yes or no for each ordered <strong>pair</strong>.</>}
        steps={[
          { do: <>A function gives each of the three people exactly one person. That’s 3 choices, three times.</>, math: r`3 \cdot 3 \cdot 3 = 3^3 = 27` },
          { do: <>The predicate: <M>{r`3 \cdot 3 = 9`}</M> pairs.</>, math: r`2^9 = 512` },
        ]}
        check={<>Every function can also be written as a predicate <Fo>{"Boss(x, y)"}</Fo>. But then you must add that everybody has exactly one boss. The function promises that by itself. That’s why only 27 of the 512 predicates come from a function.</>}
      />
    ),
  },
  {
    id: "pr-b7", band: 2, many: true,
    statement: <>&ldquo;Not all that glitters is gold.&rdquo; Which formulas say what the proverb means?</>,
    options: opts(<Fo>{"~all x (Glitters(x) -> Gold(x))"}</Fo>, <Fo>{"some x (Glitters(x) & ~Gold(x))"}</Fo>, <Fo>{"all x (Glitters(x) -> ~Gold(x))"}</Fo>, <Fo>{"some x (Gold(x) & ~Glitters(x))"}</Fo>),
    verify: "A, B",
    solution: (
      <Solve
        idea={<>The proverb means: <strong>not everything</strong> that glitters is gold. So some glittering things aren’t. The “not” belongs in front of the “all”, even though the everyday sentence is a bit unclear about it.</>}
        choices={[
          <>The proverb denies the sentence “everything that glitters is gold”. So write that sentence and put a “not” in front.</>,
          <>If not everything that glitters is gold, there’s something that glitters and isn’t gold. That’s the same as A, with the “not” moved inside.</>,
          <>Nothing that glitters is gold. Then gold itself wouldn’t glitter.</>,
          <>This is about gold that doesn’t glitter. The proverb is about things that glitter and aren’t gold.</>,
        ]}
        right="A, B"
        check={<>How does A become B? The “not” walks inwards: “all” becomes “some”, and the negated arrow becomes “glitters, and not gold”.</>}
      />
    ),
  },
  {
    id: "pr-b8", band: 2,
    statement: <>A street has 12 shops, one of them Rosa&rsquo;s. &ldquo;All shops except Rosa&rsquo;s are closed&rdquo; is written as <Fo>{"all x (Shop(x) -> (Closed(x) <-> x != rosa))"}</Fo>. How many shops are closed? Somebody writes only <Fo>{"all x ((Shop(x) & x != rosa) -> Closed(x))"}</Fo>. How many possibilities does this leave for which of the 12 shops are closed?</>,
    answer: r`11,\ \ 2`, verify: "11, 2",
    solution: (
      <Solve
        idea={<>“All except Rosa’s” makes two claims: all others <strong>are</strong> closed, and Rosa’s <strong>isn’t</strong>. The double arrow says both. The single arrow says only the first.</>}
        steps={[
          { do: <>The first formula: a shop is closed exactly if it isn’t Rosa’s.</>, math: r`12 - 1 = 11` },
          { do: <>The second: all others are closed, and about Rosa’s nothing is said. It may be open or closed.</>, math: r`2` },
        ]}
        check={<>So with the second formula, a day on which all 12 are closed would be fine. Whenever you see “except” or “unless”, ask whether the exception is a claim of its own.</>}
      />
    ),
  },
  {
    id: "pr-c1", band: 3,
    statement: <>There are five things. In how many of the 32 worlds for <M>P</M> is <Fo>{"all x all y all z ((P(x) & P(y) & P(z)) -> (x = y | y = z | x = z))"}</Fo> true? How many things have <M>P</M> at most in such a world?</>,
    hints: [<span key="1">Read it as a challenge: name three things with <M>P</M>. What does the formula answer?</span>, <span key="2">Two of the three must be the same. When can you never name three different ones?</span>],
    answer: r`16,\ \ 2`, verify: "16, 2",
    technique: "pick one more than allowed, and two must coincide",
    solution: (
      <Solve
        idea={<>Read it: of any three things with <M>{r`P`}</M>, two must be the same. So there can’t be three <strong>different</strong> ones. That’s “at most two”. Count the worlds with 0, 1 or 2 things.</>}
        steps={[
          { do: <>Choose which things have <M>{r`P`}</M>.</>, math: r`\binom50 + \binom51 + \binom52 = 1 + 5 + 10 = 16` },
          { do: <>The sentence says that among any three there are two the same. So <M>{r`P`}</M> holds for at most</>, math: r`2` },
        ]}
        check={<>“At most <M>{r`k`}</M>” works like that for any <M>{r`k`}</M>, with <M>{r`k + 1`}</M> variables. And that it’s exactly half of the 32 is no accident: for five things, “at most two have it” and “at most two lack it” are mirror images.</>}
      />
    ),
  },
  {
    id: "pr-c2", band: 3,
    statement: <>&ldquo;The barber shaves exactly those who don&rsquo;t shave themselves.&rdquo; <Fo>{"all x (Shaves(barber, x) <-> ~Shaves(x, x))"}</Fo>. In a world with the barber and one more person, <Fo>{"Shaves(x, y)"}</Fo> can be chosen in 16 ways. For how many of them is the sentence true? And for how many if it&rsquo;s only claimed for everybody <em>except</em> the barber, <Fo>{"all x (x != barber -> (Shaves(barber, x) <-> ~Shaves(x, x)))"}</Fo>?</>,
    hints: [<span key="1">&ldquo;All&rdquo; includes everyone in the world. Whom could you put in for <M>x</M>?</span>, <span key="2">Put in the barber himself.</span>],
    answer: r`0,\ \ 8`, verify: "0, 8",
    technique: "put the one thing in that spoils it",
    solution: (
      <Solve
        idea={<>The sentence speaks about <strong>everybody</strong>, so also about the barber himself. Put the barber in for <M>{r`x`}</M>. In the second version he’s left out, and only the other person counts.</>}
        steps={[
          { do: <>For the barber: he shaves himself exactly if he doesn’t shave himself. That can’t be.</>, math: r`0` },
          { do: <>Without the barber: call the other person <M>{r`o`}</M>. “The barber shaves <M>{r`o`}</M>” must be the opposite of “<M>{r`o`}</M> shaves <M>{r`o`}</M>”.</>, math: r`2 \text{ of the 4 ways}` },
          { do: <>The other two facts (does the barber shave himself, does <M>{r`o`}</M> shave the barber) are free.</>, math: r`2 \cdot 2 \cdot 2 = 8` },
        ]}
        check={<>The first is 0 in every world, however many people there are. So such a barber doesn’t exist, and there’s nothing mysterious about it. The sentence is a contradiction in disguise.</>}
      />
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
      <Solve
        idea={<>Turn the arrow into “or”: there’s somebody who <strong>isn’t a student or has passed</strong>. A “some” goes through an “or”: somebody isn’t a student, or somebody has passed. Now test the claims.</>}
        choices={[
          <>Written with “or”, the formula says: somebody isn’t a student or has passed. If anybody isn’t a student, the first part already holds for that person, and the formula is true.</>,
          <>If somebody has passed, the second part holds for that person, student or not. That’s enough for a “some”.</>,
          <>Nobody is a non-student, and nobody has passed. Both parts fail. It’s the only case in which the formula is false.</>,
          <>“If all are students, somebody has passed” is the same as “somebody isn’t a student, or somebody has passed”.</>,
        ]}
        right="A, B, D"
        check={<>So one passer-by who isn’t a student makes the formula true, even if all students have failed. Certainly not what was meant. That’s why “some” wants an “and”.</>}
      />
    ),
  },
  {
    id: "pr-c4", band: 3,
    statement: <>A world has three things, and <M>f</M> is a function on them. How many of the 27 possible functions make <Fo>{"all x all y (f(x) = f(y) -> x = y)"}</Fo> true? And how many make <Fo>{"all x f(f(x)) = x"}</Fo> true?</>,
    hints: [<span key="1">Say the first one in words. Can two things have the same value?</span>, <span key="2">In the second one, going twice brings you home. So things stay where they are, or are swapped in pairs.</span>],
    answer: r`6,\ \ 4`, verify: "6, 4",
    technique: "say it in words, then count",
    solution: (
      <Solve
        idea={<>The first sentence says that no two things have the same value. On three things that means: <M>{r`f`}</M> only <strong>rearranges</strong> them. The second says that going twice brings you back to where you were.</>}
        steps={[
          { do: <>Rearrangements of three things.</>, math: r`3! = 6` },
          { do: <>Going twice brings you back if nothing moves (1 way), or if two things are swapped and the third stays (3 ways).</>, math: r`1 + 3 = 4` },
        ]}
        check={<>The two rearrangements that are left over go round in a circle of three. There you’re home after three steps, not after two. And <M>{r`4 + 2 = 6`}</M>: the second sentence implies the first.</>}
      />
    ),
  },
];
