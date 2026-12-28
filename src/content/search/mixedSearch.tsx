import { RowTable } from "@/components/dbDraw";
import { Solve } from "@/components/Solve";
import { M, MathBlock } from "@/components/Math";
import { opts } from "@/components/opts";
import { GraphDraw } from "@/components/drawings";
import { GameDraw } from "@/components/gameDraw";
import { Fo } from "@/components/logicDraw";
import { Ind, NetDraw, NetTables } from "@/components/netDraw";
import { Puzzle } from "@/content/search/heuristics";
import type { Problem } from "@/components/Practice";

// Mixed set for search-and-reasoning/mixed-search-and-logic: search, games, logic and uncertainty, in no order. Recomputed in
// scripts/alg_cases/mixsr.py, from the graphs, trees, formulas and networks as drawn.
const r = String.raw;
const ORCHID = "var(--c-theory)";
const sr = (slug: string, label: string) => ({ href: `/learn/search-and-reasoning${slug && "/" + slug}`, label });
const H2: Record<string, number> = { S: 6, A: 5, B: 3, C: 4, D: 2, G: 0 };

export const MIXED_SEARCH: Problem[] = [
  {
    id: "xs-1", band: 1, from: sr("", "States and uninformed search"),
    statement: <>A robot vacuum cleaner is in one of six rooms, and each room is clean or dirty. How many states are there? And how many of them are goals, if the robot may end up anywhere and everything has to be clean?</>,
    answer: r`384,\ \ 6`, verify: "384, 6",
    solution: (
      <Solve
        idea={<>A <strong>state</strong> has to say everything that matters: where the robot is, and for each room whether it’s clean. Independent facts multiply.</>}
        steps={[
          { do: <>The place: 6 choices. Each room: clean or dirty.</>, math: r`6 \cdot 2^6 = 6 \cdot 64 = 384` },
          { do: <>The goals: all rooms clean (1 way), the robot anywhere.</>, math: r`6 \cdot 1 = 6` },
        ]}
        check={<>One more room gives <M>{r`7 \cdot 2^7 = 896`}</M>, more than twice as many. Yes-or-no facts <strong>double</strong> the states, places only multiply them a little.</>}
      />
    ),
  },
  {
    id: "xs-2", band: 2, from: sr("greedy-and-a-star", "Greedy search and A*"),
    statement: <>
      <p style={{ margin: "0 0 8px" }}>The numbers beside the states are <M>h</M>. Neighbours come in alphabetical order, and a search stops when it takes G. What does the way cost that breadth-first search finds? The one of uniform cost search? And the one of greedy search?</p>
      <GraphDraw g="S>A:1 A>B:2 B>G:3 S>C:4 C>G:5 S>D:2 D>G:6" at={{ S: [0, 1], A: [0.8, 0], B: [2.1, 0], C: [1.4, 1], D: [1.4, 2], G: [2.9, 1] }} noteSize={15} sub={(n) => H2[n]} above={["A", "B"]} unit={92} label="arrows S to A 1, A to B 2, B to G 3, S to C 4, C to G 5, S to D 2, D to G 6; guesses S 6, A 5, B 3, C 4, D 2, G 0" accent={ORCHID} />
    </>,
    answer: r`9,\ \ 6,\ \ 8`, verify: "9, 6, 8",
    solution: (
      <Solve
        idea={<>Three searches, three questions. Breadth-first: fewest <strong>steps</strong>. Uniform cost: lowest <strong>cost</strong>. Greedy: smallest <strong>guess</strong>. Follow each on the same graph.</>}
        steps={[
          { do: <>Breadth-first: G is two steps away, over C or over D. C comes first in the alphabet and adds G.</>, math: r`4 + 5 = 9` },
          { do: <>Uniform cost: it takes S, then A (1), D (2), B (3), C (4), and then G over B.</>, math: r`1 + 2 + 3 = 6` },
          { do: <>Greedy: D has the smallest guess among A, C and D. Then G.</>, math: r`2 + 6 = 8` },
        ]}
        check={<>The ways to G are 6 (over A and B), 9 (over C) and 8 (over D). Only uniform cost search finds the cheapest. The guesses here are never too high, so A* would find the 6 as well.</>}
      />
    ),
  },
  {
    id: "xs-3", band: 2, many: true, from: sr("predicate-logic", "From sentences to predicate logic"),
    statement: <>&ldquo;Ana has the key, and nobody else does.&rdquo; Which formulas say that?</>,
    options: opts(<Fo>{"all x (Key(x) <-> x = ana)"}</Fo>, <Fo>{"Key(ana) & all x (Key(x) -> x = ana)"}</Fo>, <Fo>{"some x (Key(x) & x = ana)"}</Fo>, <Fo>{"Key(ana) & ~some x (Key(x) & x != ana)"}</Fo>),
    verify: "A, B, D",
    solution: (
      <Solve
        idea={<>The sentence has two halves: <strong>Ana has it</strong>, and <strong>nobody else has it</strong>. A formula must say both. The double arrow <Fo>{"<->"}</Fo> can do it in one stroke.</>}
        choices={[
          <>Whoever is Ana has it, and whoever has it is Ana. Both halves.</>,
          <>The first half says that Ana has the key. The second says that whoever has it is Ana. That’s exactly the two halves of the sentence.</>,
          <>This only says that somebody has the key and is Ana. Ben could have one as well. The second half of the sentence is missing.</>,
          <>Ana has it, and there’s no one different from Ana who has it.</>,
        ]}
        right="A, B, D"
        check={<>Test with a world in which Ana and Ben both have a key: A, B and D are false, C is true. And with nobody having the key, the second halves of B and D alone would be true. That’s why <Fo>{"Key(ana)"}</Fo> has to be there.</>}
      />
    ),
  },
  {
    id: "xs-4", band: 1, from: sr("uniform-cost-and-deepening", "Uniform cost and iterative deepening"),
    statement: <>Every node has 5 children, and the goal is the last node at depth 2. How many nodes does iterative deepening take in all its rounds together, the goal included? And breadth-first search?</>,
    answer: r`38,\ \ 31`, verify: "38, 31",
    solution: (
      <Solve
        idea={<>Iterative deepening starts again with a larger limit each time. So add up the trees of all rounds: down to depth 0, 1 and 2. Breadth-first search takes the last one just once.</>}
        steps={[
          { do: <>The levels have 1, 5 and 25 nodes. The rounds.</>, math: r`1 + (1 + 5) + (1 + 5 + 25) = 1 + 6 + 31 = 38` },
          { do: <>Breadth-first search takes every node once, level by level.</>, math: r`1 + 5 + 25 = 31` },
        ]}
        check={<>By levels: the 25 at the bottom are taken once, the 5 twice, the root three times: <M>{r`25 + 10 + 3 = 38`}</M>. The repeated work is small, because most nodes are at the bottom.</>}
      />
    ),
  },
  {
    id: "xs-5", band: 2, from: sr("minimax", "Minimax"),
    statement: <>
      <p style={{ margin: "0 0 4px" }}>D is a coin toss. What&rsquo;s the value of the game for MAX? And below which value of the end with the 8 would MAX choose another move?</p>
      <GameDraw t="A(B(5 3) C(9 1) *D(0.5:8 0.5:0))" who={["max", "min"]} gap={46} label="MAX at A. MIN chooses at B between 5 and 3, at C between 9 and 1. D is a coin toss between 8 and 0" />
    </>,
    answer: r`4,\ \ 6`, verify: "4, 6",
    solution: (
      <Solve
        idea={<>Three kinds of nodes: at MAX take the largest, at MIN the smallest, at a coin toss the average. Work from the bottom up. For the second question, call the end <M>{r`x`}</M> and compare.</>}
        steps={[
          { do: <>MIN takes the smaller end at B and at C. At D, take the average.</>, math: r`B = \min(5, 3) = 3, \qquad C = \min(9, 1) = 1, \qquad D = 0.5 \cdot 8 + 0.5 \cdot 0 = 4` },
          { do: <>MAX chooses the largest of the three.</>, math: r`4` },
          { do: <>With <M>{r`x`}</M> in place of the 8, D is worth <M>{r`x/2`}</M>. MAX leaves it when that’s below B.</>, math: r`\frac{x}{2} < 3 \quad\Rightarrow\quad x < 6` },
        ]}
        check={<>C contains the largest number of all, 9, and it’s the worst move. MIN will never hand the 9 over. A coin doesn’t try to hurt you, an opponent does.</>}
      />
    ),
  },
  {
    id: "xs-6", band: 2, from: sr("independence-from-a-graph", "Reading independence from a graph"), many: true,
    statement: <>
      What does this graph promise?
      <NetDraw net="A; B; C|AB; D|C; E|B" rows="A . B . / . C . E / . D . ." label="A and B point at C, C at D, and B at E" />
    </>,
    options: opts(<Ind key="a" of="A E" />, <Ind key="b" of="A E | D" />, <Ind key="c" of="A E | B D" />, <Ind key="d" of="D E | B" />),
    verify: "A, C, D",
    solution: (
      <Solve
        idea={<>List the ways between the two variables, and look at each node on them. A collider (two arrows meet) is closed until it or something below it is seen. All other nodes are open until they’re seen.</>}
        steps={[
          { do: <>From A to E: A → C ← B → E. C is a collider, B a fork.</> },
          { do: <>From D to E: D ← C ← B → E. C is a chain, B a fork.</> },
        ]}
        choices={[
          <>The way from A to E goes over the collider C. Neither C nor D below it is seen, so it’s closed. So A and E are independent.</>,
          <>D lies below C and is seen. So C opens, and B is unseen and open. Connected.</>,
          <>C is open because of D, but the fork B is seen and closed.</>,
          <>The only way from D to E goes over the fork B, and B is seen. A seen fork is closed, so D and E are independent.</>,
        ]}
        right="A, C, D"
        check={<>Compare B and C: first a look connects, then another look separates again. Seeing more doesn’t always connect more.</>}
      />
    ),
  },
  {
    id: "xs-7", band: 2, from: sr("models-and-entailment", "Models and entailment"),
    statement: <>You know <Fo>{"A | B"}</Fo>, <Fo>{"~(A & B)"}</Fo>, <Fo>{"C -> A"}</Fo> and <Fo>{"D <-> B"}</Fo>. In how many of the 16 rows are all four true? In how many of these is D true? And does <Fo>{"C -> ~D"}</Fo> follow? (Write 1 for yes and 0 for no.)</>,
    answer: r`3,\ \ 1,\ \ 1`, verify: "3, 1, 1",
    solution: (
      <Solve
        idea={<>The first two sentences together say: <strong>exactly one</strong> of A and B. That gives two cases. In each, the other two sentences fix or free the remaining letters.</>}
        steps={[
          { do: <>A true, B false: D equals B, so false. <Fo>{"C -> A"}</Fo> is satisfied, so C is free. 2 rows.</> },
          { do: <>B true, A false: D is true. C would need A, so C is false. 1 row.</>, why: <><RowTable cols="A B C D" rows="1 0 0 0 | 1 0 1 0 | 0 1 0 1" /><MathBlock tight>{r`3 \text{ rows}, \qquad D \text{ true in } 1`}</MathBlock></> },
          { do: <><Fo>{"C -> ~D"}</Fo> fails only if C and D are both true. That’s in none of the three.</>, math: r`1` },
        ]}
        check={<>In steps: C gives A, A excludes B, and without B there’s no D. So the chain proves it without any table.</>}
      />
    ),
  },
  {
    id: "xs-8", band: 3, from: sr("", "States and uninformed search"),
    statement: <>You start with the number 2. One step either doubles the number or takes away 3. What&rsquo;s the smallest number of steps to 7? And how many of the numbers from 1 to 12 can you ever reach?</>,
    hints: [<span key="1">For the first, work backwards from 7: which numbers can come just before it?</span>, <span key="2">For the second, look for something that neither step can change. What happens to &ldquo;divisible by 3&rdquo;?</span>],
    answer: r`5,\ \ 8`, verify: "5, 8",
    technique: "look for what no step can change",
    solution: (
      <Solve
        idea={<>It’s easier to think <strong>backwards</strong> from 7: which number could stand before it? Doubling gives even numbers, so an odd number must come from taking 3 away. For the second question look for something that never changes.</>}
        steps={[
          { do: <>7 came from 10. And 10 from 5 (doubled) or from 13. 5 came from 8, and 8 from 4 or from 11. 4 from 2.</>, math: r`2 \to 4 \to 8 \to 5 \to 10 \to 7 \quad\Rightarrow\quad 5` },
          { do: <>Is a number divisible by 3? Doubling and taking away 3 don’t change the answer. 2 isn’t divisible by 3. So 3, 6, 9 and 12 can never come up.</> },
          { do: <>The others can: 1 is 4 less 3, 11 is 14 less 3, and 14 is twice 7.</>, math: r`12 - 4 = 8` },
        ]}
        check={<>Forwards it’s also 5: with exactly four steps you get to 32, 13, 10, 2 and 4, for example, but not to 7. A property that never changes tells you at once what can’t be reached, without any search.</>}
      />
    ),
  },
  {
    id: "xs-9", band: 2, from: sr("normal-forms-and-resolution", "Normal forms and resolution"),
    statement: <>The clauses are <Fo>{"P | Q"}</Fo>, <Fo>{"~P | R"}</Fo>, <Fo>{"~Q | R"}</Fo> and <Fo>{"~R"}</Fo>. How many resolution steps do you need at least to reach the empty clause? How many of the four clauses do you need?</>,
    answer: r`3,\ \ 4`, verify: "3, 4",
    solution: (
      <Solve
        idea={<><strong>Resolution</strong> joins two clauses that contain a letter once plain and once with “not”, and removes it. The empty clause means: a contradiction. Look for the shortest way there.</>}
        steps={[
          { do: <>Resolve the first with the second on <M>{r`P`}</M>. What’s left is</>, math: r`Q \lor R` },
          { do: <>That with the third, on <M>{r`Q`}</M>.</>, math: r`R` },
          { do: <>That with the fourth: the empty clause.</>, math: r`3 \text{ steps}` },
          { do: <>Leave any one of the four out, and there’s a row in which the other three are true. So all are needed.</>, math: r`4` },
        ]}
        check={<>Four clauses can’t be joined into one in fewer than three steps, because each step joins two. In words it’s a proof by cases: P or Q, both lead to R, so R holds, and <Fo>{"~R"}</Fo> contradicts it.</>}
      />
    ),
  },
  {
    id: "xs-10", band: 1, from: sr("inference-by-sampling", "Inference by sampling"),
    statement: <>What you&rsquo;ve seen has a chance of 2%. You draw 5,000 worlds and throw away what doesn&rsquo;t fit. How many are left, on average? The chance you&rsquo;re after is about 0.2. What&rsquo;s the standard error of your estimate?</>,
    answer: r`100,\ \ 0.04`, verify: "100, 0.04",
    solution: (
      <Solve
        idea={<>Rejection keeps only the draws that fit. How many are left decides how accurate the estimate is. The standard error of a share is <M>{r`\sqrt{p(1 - p)/N}`}</M>, with the number of <strong>kept</strong> draws.</>}
        steps={[
          { do: <>Multiply the number of draws by the chance that one fits.</>, math: r`5000 \cdot 0.02 = 100` },
          { do: <>The standard error of a share, with the 100 draws that are left.</>, math: r`\sqrt{\frac{0.2 \cdot 0.8}{100}} = \sqrt{0.0016} = 0.04` },
        ]}
        check={<>So the estimate will typically lie between 0.16 and 0.24. For an error of 0.01 you’d need 16 times as many draws, 80,000. The 4,900 draws thrown away count for nothing.</>}
      />
    ),
  },
  {
    id: "xs-11", band: 2, from: sr("quantifiers", "Quantifiers"),
    statement: <>The things are the numbers 1, 2, 3 and 4, and <Fo>{"D(x, y)"}</Fo> means that <M>x</M> divides <M>y</M>. True (1) or false (0)? <Fo>{"all x some y D(x, y)"}</Fo>, <Fo>{"some x all y D(x, y)"}</Fo>, <Fo>{"some y all x D(x, y)"}</Fo>.</>,
    answer: r`1,\ \ 1,\ \ 0`, verify: "1, 1, 0",
    solution: (
      <Solve
        idea={<>Read the quantifiers from left to right. “For all x there’s some y”: the y may be a different one each time. “There’s some x for all y”: one x must do for everybody. The order decides.</>}
        steps={[
          { do: <><Fo>{"all x some y D(x, y)"}</Fo>: does each number divide something? Yes, itself.</>, math: r`1` },
          { do: <><Fo>{"some x all y D(x, y)"}</Fo>: is there one that divides all? Yes, the 1.</>, math: r`1` },
          { do: <><Fo>{"some y all x D(x, y)"}</Fo>: is there one that <strong>all</strong> divide? It must be divisible by 1, 2, 3 and 4. The smallest such number is 12, and it isn’t among the things.</>, math: r`0` },
        ]}
        check={<>The second and the third look almost the same. They differ in who comes first inside the bracket: “x divides all” against “all divide y”. Read them aloud before you decide.</>}
      />
    ),
  },
  {
    id: "xs-12", band: 1, from: sr("bayesian-networks", "Bayesian networks"),
    statement: <>
      X points at Y, and Y at Z. How likely is Z? And if Z is yes, how likely is Y?
      <NetTables net="X: .5; Y|X: .9 .3; Z|Y: .8 .1" />
    </>,
    answer: r`0.52,\ \ \tfrac{12}{13}`, verify: "0.52, 12/13",
    solution: (
      <Solve
        idea={<>Follow the chain from the top: first Y, then Z. For the backward question, use the two parts of which Z consists: with Y and without Y. The share of the first is the answer.</>}
        steps={[
          { do: <>Y can be yes with X and without X. Add both ways.</>, math: r`0.5 \cdot 0.9 + 0.5 \cdot 0.3 = 0.6` },
          { do: <>Now Z, again in two parts: with Y and without Y.</>, math: r`0.6 \cdot 0.8 + 0.4 \cdot 0.1 = 0.48 + 0.04 = 0.52` },
          { do: <>Take the part with Y, and divide by the whole.</>, math: r`\frac{0.48}{0.52} = \frac{12}{13}` },
        ]}
        check={<>With odds: Y had 3 to 2, and Z is 8 times as likely with Y as without. So <M>{r`\frac32 \cdot 8 = 12`}</M> to 1, and that’s 12 of 13.</>}
      />
    ),
  },
  {
    id: "xs-13", band: 2, from: sr("alpha-beta-pruning", "Alpha-beta pruning"),
    statement: <>
      <p style={{ margin: "0 0 4px" }}>MIN moves first. What&rsquo;s the value of the game? How many of the nine ends does alpha-beta look at, from left to right?</p>
      <GameDraw t="A(B(3 5 4) C(2 7 1) D(4 1 3))" who={["min", "max"]} gap={34} label="MIN at A; MAX at B with 3, 5 and 4, at C with 2, 7 and 1, at D with 4, 1 and 3" />
    </>,
    answer: r`4,\ \ 8`, verify: "4, 8",
    solution: (
      <Solve
        idea={<>MIN is at the root, so MIN is sure of something first, and that’s <M>{r`\beta`}</M>. The MAX nodes stop as soon as they have <strong>more</strong> than MIN is sure of, because then MIN won’t go there.</>}
        steps={[
          { do: <>B: 3, 5, 4. All three are needed.</>, math: r`B = 5, \qquad \beta = 5` },
          { do: <>C: the 2 doesn’t decide anything. The 7 is above 5. Stop, and skip the 1.</>, math: r`2 \text{ ends}` },
          { do: <>D: 4, 1, 3. Nothing above 5 turns up, so all three are looked at.</>, math: r`D = 4` },
          { do: <>MIN chooses the smallest, and count the ends.</>, math: r`4, \qquad 3 + 2 + 3 = 8` },
        ]}
        check={<>Had D come first, <M>{r`\beta`}</M> would have been 4 at once. B would have been cut at the 5, and C at the 7: <M>{r`3 + 2 + 2 = 7`}</M> ends. The order matters.</>}
      />
    ),
  },
  {
    id: "xs-14", band: 1, many: true, from: sr("propositional-logic", "Propositional logic"),
    statement: <>&ldquo;You get dessert only if you finish your soup.&rdquo; What does that rule out, or allow you to conclude?</>,
    options: opts(<>Kim got no dessert, so Kim didn&rsquo;t finish the soup.</>, <>Lee got dessert, so Lee finished the soup.</>, <>Mia left some soup, so Mia got no dessert.</>, <>Noa finished the soup, so Noa got dessert.</>),
    verify: "B, C",
    solution: (
      <Solve
        idea={<>“Dessert <strong>only if</strong> soup finished” means: dessert → soup finished. The soup is <strong>necessary</strong>. Nobody says that it’s enough. So there’s one single case that breaks the rule: dessert, but soup left.</>}
        choices={[
          <>No dessert: the rule says nothing then. Kim may have finished the soup, and there was no dessert left.</>,
          <>The rule says: if you got dessert, you had finished the soup. Lee got dessert. So Lee finished the soup.</>,
          <>Turn the rule round: whoever hasn’t finished the soup gets no dessert. Mia left some, so Mia got none. That’s the contrapositive, and it always holds.</>,
          <>That reads it as “if”. Finishing the soup promises nothing.</>,
        ]}
        right="B, C"
        check={<>Compare “you get dessert <strong>if</strong> you finish your soup”: then D would be right, and B wouldn’t. The small word “only” turns the arrow round.</>}
      />
    ),
  },
  {
    id: "xs-15", band: 2, from: sr("variable-elimination", "Variable elimination"),
    statement: <>All variables are yes or no. The tables are about <M>ABC</M>, <M>CD</M>, <M>DE</M> and <M>E</M>, and you want <M>A</M>. How many rows does the first table have that you build if you begin with <M>C</M>? And if you begin with <M>E</M>? How large is the largest table in the order <M>E</M>, <M>D</M>, <M>C</M>, <M>B</M>?</>,
    answer: r`16,\ \ 4,\ \ 8`, verify: "16, 4, 8",
    solution: (
      <Solve
        idea={<>To sum out a variable, multiply <strong>all</strong> tables that mention it. The new table is about all letters in them. So the size depends on how many neighbours the variable has at that moment.</>}
        steps={[
          { do: <>C stands in ABC and CD: the letters A, B, C and D.</>, math: r`2^4 = 16` },
          { do: <>E stands in DE and E: the letters D and E.</>, math: r`2^2 = 4` },
          { do: <>The order E, D, C, B: tables about DE, then CD, then ABC, then AB.</>, math: r`4, \ 4, \ 8, \ 4 \quad\Rightarrow\quad \text{largest } 8` },
        ]}
        check={<>No order can do better than 8, because the table ABC is given from the start. A good rule: always take the variable with the fewest neighbours next.</>}
      />
    ),
  },
  {
    id: "xs-16", band: 1, from: sr("heuristics", "Heuristics you can trust"),
    statement: <>
      <p style={{ margin: "0 0 8px" }}>In the goal, the rows are 1 2 3, then 4 5 6, then 7 8 and the empty place. How many tiles are in the wrong place here? And what&rsquo;s the sum of their Manhattan distances?</p>
      <Puzzle rows="2 3 1 | 4 5 6 | 7 8 _" label="puzzle with the rows 2 3 1, 4 5 6, 7 8 empty" />
    </>,
    answer: r`3,\ \ 4`, verify: "3, 4",
    solution: (
      <Solve
        idea={<>Two guesses for the same puzzle. Count the tiles in the wrong place. Or add up for each tile how many rows and columns it is away from its place.</>}
        steps={[
          { do: <>Wrong are 1, 2 and 3 in the first row.</>, math: r`3` },
          { do: <>The 2 and the 3 are one place too far left, the 1 two places too far right.</>, math: r`1 + 1 + 2 = 4` },
        ]}
        check={<>The second number can never be smaller than the first, because each wrong tile is at least 1 away. Both are never too high, so the larger one is the better guess.</>}
      />
    ),
  },
  {
    id: "xs-17", band: 3, from: sr("minimax", "Minimax"),
    statement: <>Two players take 1, 2 or 3 coins from a heap in turn. Whoever takes the <em>last</em> coin loses. You move first, and there are 15 coins. How many do you take? And of the heaps with 1 to 20 coins, how many are lost for the player who has to move?</>,
    hints: [<span key="1">Start with small heaps. With 1 coin you&rsquo;ve lost. With which heaps can you leave exactly 1?</span>, <span key="2">With 2, 3 and 4 you can leave 1. With 5 you can&rsquo;t. What&rsquo;s the next one like that?</span>],
    answer: r`2,\ \ 5`, verify: "2, 5",
    technique: "work backwards from the end, and look for the rhythm",
    solution: (
      <Solve
        idea={<>Here the one who takes the <strong>last</strong> coin loses. So a single coin is lost for whoever has to move. Work upwards: a number is lost if every move leads to a number that’s won for the other one.</>}
        steps={[
          { do: <>1 is lost: you have to take it. From 2, 3 and 4 you can leave 1, so they’re won.</> },
          { do: <>From 5 you can only get to 4, 3 and 2, all won for the other one. So 5 is lost. It goes on in steps of 4.</>, math: r`1, \ 5, \ 9, \ 13, \ 17 \quad\Rightarrow\quad 5 \text{ heaps}` },
          { do: <>13 is a lost heap. So leave your opponent 13 of the 15 coins.</>, math: r`15 - 13 = 2` },
        ]}
        check={<>Why steps of 4? Whatever the other one takes (1 to 3), you can always make it 4 together. So from 13 it goes to 9, 5 and 1, and they have to take the last coin.</>}
      />
    ),
  },
  {
    id: "xs-18", band: 2, from: sr("normal-forms-and-resolution", "Normal forms and resolution"),
    statement: <>You know the facts A and B, and the rules <Fo>{"(A & B) -> C"}</Fo>, <Fo>{"B -> E"}</Fo>, <Fo>{"C -> D"}</Fo> and <Fo>{"(D & E) -> F"}</Fo>. In each round, all rules are applied whose conditions are known at the start of that round. How many new facts are found? And after how many rounds is F known?</>,
    answer: r`4,\ \ 3`, verify: "4, 3",
    solution: (
      <Solve
        idea={<><strong>Forward chaining</strong> goes from the facts to the conclusions. In each round, apply every rule whose conditions were all known when the round began. Write down round by round what’s new.</>}
        steps={[
          { do: <>In each round, look which rules have all their conditions fulfilled.</>, why: <><RowTable cols="round new because" rows="1 C,_E A_and_B_give_C,_B_gives_E | 2 D C_gives_D | 3 F D_and_E_give_F" /><MathBlock tight>{r`2 + 1 + 1 = 4 \text{ new facts}, \qquad 3 \text{ rounds}`}</MathBlock></> },
        ]}
        check={<>The longest chain to F has three rules: C, D, F. That’s why it takes three rounds. E was ready early and had to wait for D.</>}
      />
    ),
  },
  {
    id: "xs-19", band: 2, many: true, from: sr("quantifiers", "Quantifiers"),
    statement: <>&ldquo;Every student has read a book&rdquo; is <Fo>{"all x (S(x) -> some y (B(y) & R(x, y)))"}</Fo>. Which formulas say that this is <em>false</em>?</>,
    options: opts(<Fo>{"some x (S(x) & all y (B(y) -> ~R(x, y)))"}</Fo>, <Fo>{"some x (S(x) & ~some y (B(y) & R(x, y)))"}</Fo>, <Fo>{"some x (S(x) -> all y ~R(x, y))"}</Fo>, <Fo>{"all x (S(x) -> ~some y (B(y) & R(x, y)))"}</Fo>),
    verify: "A, B",
    solution: (
      <Solve
        idea={<>To negate, walk the “not” from the left to the right. It turns “all” into “some” and “some” into “all”. And the negation of “if S then X” is “S <strong>and not</strong> X”. In words: some student has read no book.</>}
        choices={[
          <>In words: there’s a student, and for this student every book is one they haven’t read. That’s just what the negation should say.</>,
          <>There’s a student for whom there’s no book they’ve read. The same.</>,
          <>An arrow after “some”: it’s already true if somebody isn’t a student.</>,
          <>No student has read any book. That’s much more than “not every student has”.</>,
        ]}
        right="A, B"
        check={<>Test with two students, one who reads and one who doesn’t. The original is false, so its negation must be true: A and B are. D is false there. So D is wrong.</>}
      />
    ),
  },
  {
    id: "xs-20", band: 2, from: sr("independence-from-a-graph", "Reading independence from a graph"),
    statement: <>
      How many variables are in the Markov blanket of B? And in that of E?
      <NetDraw net="A; B|A; C|A; D|BC; E|D" rows=". A . / B . C / . D . / . E ." label="A points at B and C, both point at D, and D at E" />
    </>,
    answer: r`3,\ \ 1`, verify: "3, 1",
    solution: (
      <Solve
        idea={<>The <strong>Markov blanket</strong> of a variable: its parents, its children, and the other parents of its children.</>}
        steps={[
          { do: <>B: the parent A, the child D, and C, which is the other parent of D.</>, math: r`3` },
          { do: <>E: the parent D. No children, so nothing more.</>, math: r`1` },
        ]}
        check={<>B and C have no arrow between them and still belong to each other’s blanket. The reason is D: once D is known, B and C tell something about each other.</>}
      />
    ),
  },
  {
    id: "xs-21", band: 3, from: sr("propositional-logic", "Propositional logic"),
    statement: <>Each of the letters P and Q is true with the probability 0.2, independently. How likely is it that <Fo>{"P -> Q"}</Fo> is true? And <Fo>{"P <-> Q"}</Fo>?</>,
    hints: [<span key="1">In which single row is the arrow false?</span>, <span key="2">P true and Q false. For the double arrow, add the chances of two rows.</span>],
    answer: r`0.84,\ \ 0.68`, verify: "0.84, 0.68",
    technique: "take away the one row in which it's false",
    solution: (
      <Solve
        idea={<>Each row of the truth table has a chance: multiply 0.2 for a true letter and 0.8 for a false one. The chance of a formula is the sum over the rows in which it’s true. If it fails in only one row, take that away from 1.</>}
        steps={[
          { do: <><Fo>{"P -> Q"}</Fo> fails only for P true and Q false.</>, math: r`1 - 0.2 \cdot 0.8 = 0.84` },
          { do: <><Fo>{"P <-> Q"}</Fo> holds if both are true or both false.</>, math: r`0.2 \cdot 0.2 + 0.8 \cdot 0.8 = 0.04 + 0.64 = 0.68` },
        ]}
        check={<>Don’t mix up the first with <M>{r`P(Q \mid P)`}</M>, which is 0.2 here. The arrow is mostly true because P is mostly <strong>false</strong>, and then nothing is promised.</>}
      />
    ),
  },
  {
    id: "xs-22", band: 2, many: true, from: sr("uniform-cost-and-deepening", "Uniform cost and iterative deepening"),
    statement: <>The graph is finite, each step costs 1, and there&rsquo;s a way to the goal. Which searches are certain to find a shortest one?</>,
    options: opts(<>breadth-first search</>, <>greedy search with an admissible <M>h</M></>, <>iterative deepening</>, <>A* with <M>{r`h = 0`}</M> everywhere</>),
    verify: "A, C, D",
    solution: (
      <Solve
        idea={<>“Shortest” means fewest steps, since each costs 1. Ask for each search in which order it takes the states. If it finishes everything nearer before it goes further, it’s safe.</>}
        choices={[
          <>Breadth-first search takes all states that are one step away, then those with two steps, and so on. So the first time it meets the goal, it has come by a shortest way.</>,
          <>It only looks at the guess, and forgets how far it has come. A good guess doesn’t change that.</>,
          <>Each round searches one level deeper, and the earlier rounds have shown that nothing is nearer.</>,
          <>That’s uniform cost search. With equal costs it goes level by level as well.</>,
        ]}
        right="A, C, D"
        check={<>If the steps had different costs, A and C would only promise the fewest steps. D would still promise the lowest cost. So D is the strongest of the three.</>}
      />
    ),
  },
  {
    id: "xs-23", band: 2, from: sr("inference-by-sampling", "Inference by sampling"),
    statement: <>
      E has been seen: yes. In eight draws with likelihood weighting, X was yes twice. What&rsquo;s the estimate for X? And what&rsquo;s the exact chance?
      <NetTables net="X: .2; E|X: .75 .25" />
    </>,
    answer: r`0.5,\ \ \tfrac37`, verify: "0.5, 3/7",
    solution: (
      <Solve
        idea={<>Likelihood weighting: only X is drawn, and each draw weighs as much as the chance of E with that X. The estimate is the weight with X, divided by all the weight. The exact answer uses the same formula with the true shares of X in place of the counts.</>}
        steps={[
          { do: <>The draws: 2 with yes, 6 with no.</>, math: r`\frac{2 \cdot 0.75}{2 \cdot 0.75 + 6 \cdot 0.25} = \frac{1.5}{3} = 0.5` },
          { do: <>For the exact chance, multiply the share of X by its table entry, and divide by the sum.</>, math: r`\frac{0.2 \cdot 0.75}{0.2 \cdot 0.75 + 0.8 \cdot 0.25} = \frac{0.15}{0.35} = \frac37` },
        ]}
        check={<><M>{r`\frac37 \approx 0.43`}</M>. On average 1.6 of 8 draws have X. Here it was 2, so the estimate had to come out a little high.</>}
      />
    ),
  },
  {
    id: "xs-24", band: 1, from: sr("alpha-beta-pruning", "Alpha-beta pruning"),
    statement: <>Every position has 3 moves, and the game ends after 4 moves. How many ends does minimax look at? And how many does alpha-beta look at if the best move always comes first?</>,
    answer: r`81,\ \ 17`, verify: "81, 17",
    solution: (
      <Solve
        idea={<>Minimax looks at all ends. Alpha-beta with the best order needs two proofs: one that MAX can get the value, one that MIN can hold it. Each needs one move at its own levels and all moves at the other’s.</>}
        steps={[
          { do: <>Minimax looks at every end: 3 choices on each of 4 levels.</>, math: r`3^4 = 81` },
          { do: <>The two proofs have 9 ends each, and share one.</>, math: r`3^2 + 3^2 - 1 = 17` },
        ]}
        check={<>With the same 81 looks alpha-beta gets almost twice as deep: for depth 7 it needs <M>{r`3^4 + 3^3 - 1 = 107`}</M> ends and for depth 6 it needs <M>{r`27 + 27 - 1 = 53`}</M>. So depth 6 is safe, against 4.</>}
      />
    ),
  },
  {
    id: "xs-25", band: 2, many: true, from: sr("heuristics", "Heuristics you can trust"),
    statement: <><M>h</M> is admissible, all costs are at least 0, and the cheapest way from the start to the goal costs 20. Which values can <M>{r`f = g + h`}</M> have for a state on this cheapest way, if <M>g</M> is its cost along the way?</>,
    options: opts(<>0</>, <>14</>, <>20</>, <>21</>),
    verify: "A, B, C",
    solution: (
      <Solve
        idea={<>The state lies <strong>on</strong> the cheapest way. So what’s still to come costs exactly <M>{r`20 - g`}</M>. An admissible guess is at most that. Add <M>{r`g`}</M> on both sides.</>}
        steps={[
          { do: <>An admissible guess is at most the true rest, and that’s <M>{r`20 - g`}</M>. Add <M>{r`g`}</M> on both sides.</>, math: r`h \le 20 - g \quad\Rightarrow\quad f = g + h \le 20` },
        ]}
        choices={[
          <>At the start <M>{r`g = 0`}</M>, and <M>{r`h = 0`}</M> is an admissible guess. So <M>{r`f = 0 + 0 = 0`}</M> is possible.</>,
          <>Take a state with <M>{r`g = 4`}</M> and <M>{r`h = 10`}</M>. The true rest is <M>{r`20 - 4 = 16`}</M>, so the guess 10 isn’t too high. And <M>{r`f = 4 + 10 = 14`}</M>.</>,
          <>If the guess is exactly right, <M>{r`h = 20 - g`}</M>, and then <M>{r`f = g + h = 20`}</M>. An admissible guess may be exact, so 20 is possible.</>,
          <><M>{r`f = 21`}</M> would mean <M>{r`h = 21 - g`}</M>. But the true rest is only <M>{r`20 - g`}</M>, so the guess would be too high. An admissible one never is.</>,
        ]}
        right="A, B, C"
        check={<>That’s the core of why A* works. As long as the goal hasn’t been taken, some state with <M>{r`f \le 20`}</M> is waiting. So a way that costs more is never taken first.</>}
      />
    ),
  },
];
