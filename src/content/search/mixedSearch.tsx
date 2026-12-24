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
      <>
        <p><M>{r`6 \cdot 2^6 = 384`}</M>. In a goal, all rooms are clean, and the robot is in any of the six.</p>
        <p><strong>Check:</strong> one more room gives <M>{r`7 \cdot 2^7 = 896`}</M>. Yes-or-no facts double the states, places only multiply them.</p>
      </>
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
      <>
        <p>Breadth-first: G can be reached in two steps, over C or D. C comes first and adds G, so it&rsquo;s <M>{r`4 + 5 = 9`}</M>. Uniform cost: S, A, B, G costs <M>{r`1 + 2 + 3 = 6`}</M>. Greedy: D has the smallest guess, then G: <M>{r`2 + 6 = 8`}</M>.</p>
        <p><strong>Check:</strong> the guesses are never too high, so A* would find the 6 as well. Fewest steps, smallest guess and lowest cost are three different things here.</p>
      </>
    ),
  },
  {
    id: "xs-3", band: 2, many: true, from: sr("predicate-logic", "From sentences to predicate logic"),
    statement: <>&ldquo;Ana has the key, and nobody else does.&rdquo; Which formulas say that?</>,
    options: opts(<Fo>{"all x (Key(x) <-> x = ana)"}</Fo>, <Fo>{"Key(ana) & all x (Key(x) -> x = ana)"}</Fo>, <Fo>{"some x (Key(x) & x = ana)"}</Fo>, <Fo>{"Key(ana) & ~some x (Key(x) & x != ana)"}</Fo>),
    verify: "A, B, D",
    solution: (
      <>
        <p>A says both halves at once: whoever is Ana has it, and whoever has it is Ana. B and D write the halves next to each other.</p>
        <p><strong>C</strong> only says that Ana has the key. Ben may have one too.</p>
        <p><strong>Check:</strong> without <Fo>{"Key(ana)"}</Fo>, B and D would also be true if nobody had the key.</p>
      </>
    ),
  },
  {
    id: "xs-4", band: 1, from: sr("uniform-cost-and-deepening", "Uniform cost and iterative deepening"),
    statement: <>Every node has 5 children, and the goal is the last node at depth 2. How many nodes does iterative deepening take in all its rounds together, the goal included? And breadth-first search?</>,
    answer: r`38,\ \ 31`, verify: "38, 31",
    solution: (
      <>
        <MathBlock>{r`1 + (1 + 5) + (1 + 5 + 25) = 38, \qquad 1 + 5 + 25 = 31.`}</MathBlock>
        <p><strong>Check:</strong> the repeated work is small, because most nodes are at the bottom, and those are taken only once.</p>
      </>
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
      <>
        <p>D is worth the average, 4. MIN makes B worth 3 and C worth 1. So MAX takes the coin toss: 4.</p>
        <p>With <M>x</M> instead of 8, D is worth <M>{r`\tfrac x2`}</M>. That&rsquo;s below 3 when <M>x</M> is below 6.</p>
        <p><strong>Check:</strong> C contains the largest number, 9, and it&rsquo;s the worst move. MIN will never hand it over.</p>
      </>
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
      <>
        <p>The only way from A to E goes over C and B: <M>{r`A \to C \leftarrow B \to E`}</M>. At C two arrows meet. With nothing seen, that blocks. If D is seen, it opens. If B is seen as well, B blocks instead.</p>
        <p>From D to E: <M>{r`D \leftarrow C \leftarrow B \to E`}</M>. B is a fork, and seen: blocked.</p>
        <p><strong>B</strong> is the one that fails: D lies below the meeting point.</p>
        <p><strong>Check:</strong> C shows once more that seeing more can separate again.</p>
      </>
    ),
  },
  {
    id: "xs-7", band: 2, from: sr("models-and-entailment", "Models and entailment"),
    statement: <>You know <Fo>{"A | B"}</Fo>, <Fo>{"~(A & B)"}</Fo>, <Fo>{"C -> A"}</Fo> and <Fo>{"D <-> B"}</Fo>. In how many of the 16 rows are all four true? In how many of these is D true? And does <Fo>{"C -> ~D"}</Fo> follow? (Write 1 for yes and 0 for no.)</>,
    answer: r`3,\ \ 1,\ \ 1`, verify: "3, 1, 1",
    solution: (
      <>
        <p>Exactly one of A and B is true. With A: B and D are false, and C is free: 2 rows. With B: D is true, A is false, and so is C: 1 row.</p>
        <p>In each of the three rows, C and D aren&rsquo;t both true. So it follows.</p>
        <p><strong>Check:</strong> by steps: C gives A, A excludes B, and without B there&rsquo;s no D.</p>
      </>
    ),
  },
  {
    id: "xs-8", band: 3, from: sr("", "States and uninformed search"),
    statement: <>You start with the number 2. One step either doubles the number or takes away 3. What&rsquo;s the smallest number of steps to 7? And how many of the numbers from 1 to 12 can you ever reach?</>,
    hints: [<span key="1">For the first, work backwards from 7: which numbers can come just before it?</span>, <span key="2">For the second, look for something that neither step can change. What happens to &ldquo;divisible by 3&rdquo;?</span>],
    answer: r`5,\ \ 8`, verify: "5, 8",
    technique: "look for what no step can change",
    solution: (
      <>
        <p>7 is odd, so the last step took 3 away from 10. That&rsquo;s twice 5, and 5 is 8 less 3. So <M>{r`2, 4, 8, 5, 10, 7`}</M>: five steps, and no shorter way.</p>
        <p>A number that isn&rsquo;t divisible by 3 never becomes one, neither by doubling nor by taking away 3. So 3, 6, 9 and 12 are out. The other eight can all be reached.</p>
        <p><strong>Check:</strong> 1 is 4 less 3, 11 is 14 less 3, and 14 is twice 7.</p>
      </>
    ),
  },
  {
    id: "xs-9", band: 2, from: sr("normal-forms-and-resolution", "Normal forms and resolution"),
    statement: <>The clauses are <Fo>{"P | Q"}</Fo>, <Fo>{"~P | R"}</Fo>, <Fo>{"~Q | R"}</Fo> and <Fo>{"~R"}</Fo>. How many resolution steps do you need at least to reach the empty clause? How many of the four clauses do you need?</>,
    answer: r`3,\ \ 4`, verify: "3, 4",
    solution: (
      <>
        <p>First and second give <Fo>{"Q | R"}</Fo>. With the third, that gives <Fo>{"R"}</Fo>. And with the fourth, the empty clause: 3 steps.</p>
        <p>Without any one of them, there&rsquo;s a row in which the other three are true. So all four are needed. Four clauses can&rsquo;t be brought together in fewer than three steps.</p>
        <p><strong>Check:</strong> it&rsquo;s a proof by cases. P or Q, both lead to R, and so R holds.</p>
      </>
    ),
  },
  {
    id: "xs-10", band: 1, from: sr("inference-by-sampling", "Inference by sampling"),
    statement: <>What you&rsquo;ve seen has a chance of 2%. You draw 5,000 worlds and throw away what doesn&rsquo;t fit. How many are left, on average? The chance you&rsquo;re after is about 0.2. What&rsquo;s the standard error of your estimate?</>,
    answer: r`100,\ \ 0.04`, verify: "100, 0.04",
    solution: (
      <>
        <MathBlock>{r`5000 \cdot 0.02 = 100, \qquad \sqrt{\frac{0.2 \cdot 0.8}{100}} = 0.04.`}</MathBlock>
        <p><strong>Check:</strong> so the estimate will typically be between 0.16 and 0.24. For an error of 0.01, you&rsquo;d need 16 times as many draws.</p>
      </>
    ),
  },
  {
    id: "xs-11", band: 2, from: sr("quantifiers", "Quantifiers"),
    statement: <>The things are the numbers 1, 2, 3 and 4, and <Fo>{"D(x, y)"}</Fo> means that <M>x</M> divides <M>y</M>. True (1) or false (0)? <Fo>{"all x some y D(x, y)"}</Fo>, <Fo>{"some x all y D(x, y)"}</Fo>, <Fo>{"some y all x D(x, y)"}</Fo>.</>,
    answer: r`1,\ \ 1,\ \ 0`, verify: "1, 1, 0",
    solution: (
      <>
        <p>Every number divides itself: true. One number divides all: the 1. True. The third asks for a number that all four divide. The smallest one is 12, and it isn&rsquo;t among the things: false.</p>
        <p><strong>Check:</strong> the second and the third only differ in who comes first inside the bracket. Read them aloud before you decide.</p>
      </>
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
      <>
        <p><M>{r`P(Y) = 0.5 \cdot 0.9 + 0.5 \cdot 0.3 = 0.6`}</M>. Then <M>{r`P(Z) = 0.6 \cdot 0.8 + 0.4 \cdot 0.1 = 0.48 + 0.04 = 0.52`}</M>. The share with Y: <M>{r`\tfrac{0.48}{0.52} = \tfrac{12}{13}`}</M>.</p>
        <p><strong>Check:</strong> the odds of Y were 3 to 2, and Z is 8 times as likely with Y as without. So 12 to 1.</p>
      </>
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
      <>
        <p>B is worth 5. At C, the 2 doesn&rsquo;t decide anything, but the 7 does: C is worth at least 7, and MIN already has 5. So the 1 is skipped. At D, nothing above 5 turns up, so all three are looked at: D is worth 4.</p>
        <p>In all <M>{r`3 + 2 + 3 = 8`}</M> ends, and MIN chooses D.</p>
        <p><strong>Check:</strong> had D come first, B would have been cut at the 5, and C at the 7: <M>{r`3 + 2 + 2 = 7`}</M> ends.</p>
      </>
    ),
  },
  {
    id: "xs-14", band: 1, many: true, from: sr("propositional-logic", "Propositional logic"),
    statement: <>&ldquo;You get dessert only if you finish your soup.&rdquo; What does that rule out, or allow you to conclude?</>,
    options: opts(<>Kim got no dessert, so Kim didn&rsquo;t finish the soup.</>, <>Lee got dessert, so Lee finished the soup.</>, <>Mia left some soup, so Mia got no dessert.</>, <>Noa finished the soup, so Noa got dessert.</>),
    verify: "B, C",
    solution: (
      <>
        <p>The sentence says: dessert, then soup finished. B uses it forwards, C uses the contrapositive.</p>
        <p><strong>A</strong> and <strong>D</strong> read it as &ldquo;if&rdquo;. Finishing the soup is necessary, and nobody said it&rsquo;s enough. Perhaps there wasn&rsquo;t any dessert left.</p>
        <p><strong>Check:</strong> only one person breaks the rule: somebody with dessert and an unfinished soup.</p>
      </>
    ),
  },
  {
    id: "xs-15", band: 2, from: sr("variable-elimination", "Variable elimination"),
    statement: <>All variables are yes or no. The tables are about <M>ABC</M>, <M>CD</M>, <M>DE</M> and <M>E</M>, and you want <M>A</M>. How many rows does the first table have that you build if you begin with <M>C</M>? And if you begin with <M>E</M>? How large is the largest table in the order <M>E</M>, <M>D</M>, <M>C</M>, <M>B</M>?</>,
    answer: r`16,\ \ 4,\ \ 8`, verify: "16, 4, 8",
    solution: (
      <>
        <p>C stands with A, B and D: 4 letters, 16 rows. E stands only with D: 4 rows.</p>
        <p>In the order E, D, C, B: tables about <M>DE</M>, <M>CD</M>, <M>ABC</M> and <M>AB</M>. The largest has 8 rows, and it was there from the start.</p>
        <p><strong>Check:</strong> no order can do better than 8, because <M>ABC</M> is given.</p>
      </>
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
      <>
        <p>Wrong are 1, 2 and 3. The 2 and the 3 are one step away from their places, the 1 is two steps away: <M>{r`1 + 1 + 2 = 4`}</M>.</p>
        <p><strong>Check:</strong> the second number can never be smaller than the first, because each wrong tile is at least one step away. Both are admissible, so the larger one is the better guess.</p>
      </>
    ),
  },
  {
    id: "xs-17", band: 3, from: sr("minimax", "Minimax"),
    statement: <>Two players take 1, 2 or 3 coins from a heap in turn. Whoever takes the <em>last</em> coin loses. You move first, and there are 15 coins. How many do you take? And of the heaps with 1 to 20 coins, how many are lost for the player who has to move?</>,
    hints: [<span key="1">Start with small heaps. With 1 coin you&rsquo;ve lost. With which heaps can you leave exactly 1?</span>, <span key="2">With 2, 3 and 4 you can leave 1. With 5 you can&rsquo;t. What&rsquo;s the next one like that?</span>],
    answer: r`2,\ \ 5`, verify: "2, 5",
    technique: "work backwards from the end, and look for the rhythm",
    solution: (
      <>
        <p>Lost are 1, 5, 9, 13 and 17: from there, every move leads to a heap from which the other one can reach the next lost number. That&rsquo;s 5 heaps. From 15, take 2 and leave 13.</p>
        <p><strong>Check:</strong> whatever the other one takes, you can always make it 4 together. So from 13 it goes to 9, 5 and 1, and they have to take the last coin.</p>
      </>
    ),
  },
  {
    id: "xs-18", band: 2, from: sr("normal-forms-and-resolution", "Normal forms and resolution"),
    statement: <>You know the facts A and B, and the rules <Fo>{"(A & B) -> C"}</Fo>, <Fo>{"B -> E"}</Fo>, <Fo>{"C -> D"}</Fo> and <Fo>{"(D & E) -> F"}</Fo>. In each round, all rules are applied whose conditions are known at the start of that round. How many new facts are found? And after how many rounds is F known?</>,
    answer: r`4,\ \ 3`, verify: "4, 3",
    solution: (
      <>
        <p>Round 1: C and E. Round 2: D. Round 3: F. That&rsquo;s 4 new facts in 3 rounds.</p>
        <p><strong>Check:</strong> the longest chain to F has three rules: C, D, F. E was ready early and had to wait.</p>
      </>
    ),
  },
  {
    id: "xs-19", band: 2, many: true, from: sr("quantifiers", "Quantifiers"),
    statement: <>&ldquo;Every student has read a book&rdquo; is <Fo>{"all x (S(x) -> some y (B(y) & R(x, y)))"}</Fo>. Which formulas say that this is <em>false</em>?</>,
    options: opts(<Fo>{"some x (S(x) & all y (B(y) -> ~R(x, y)))"}</Fo>, <Fo>{"some x (S(x) & ~some y (B(y) & R(x, y)))"}</Fo>, <Fo>{"some x (S(x) -> all y ~R(x, y))"}</Fo>, <Fo>{"all x (S(x) -> ~some y (B(y) & R(x, y)))"}</Fo>),
    verify: "A, B",
    solution: (
      <>
        <p>False means that there&rsquo;s a student who has read none. B says it directly. A pushes the &ldquo;not&rdquo; further in: every book is unread by them.</p>
        <p><strong>C</strong> has an arrow after &ldquo;some&rdquo;, and is already true if somebody isn&rsquo;t a student. <strong>D</strong> says that <em>no</em> student has read any book, which is much more.</p>
        <p><strong>Check:</strong> the negation of &ldquo;all, then&rdquo; is &ldquo;some, and not&rdquo;.</p>
      </>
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
      <>
        <p>B has the parent A, the child D, and C is the other parent of D: 3. E has only its parent D.</p>
        <p><strong>Check:</strong> B and C have no arrow between them, and still belong to each other&rsquo;s blanket.</p>
      </>
    ),
  },
  {
    id: "xs-21", band: 3, from: sr("propositional-logic", "Propositional logic"),
    statement: <>Each of the letters P and Q is true with the probability 0.2, independently. How likely is it that <Fo>{"P -> Q"}</Fo> is true? And <Fo>{"P <-> Q"}</Fo>?</>,
    hints: [<span key="1">In which single row is the arrow false?</span>, <span key="2">P true and Q false. For the double arrow, add the chances of two rows.</span>],
    answer: r`0.84,\ \ 0.68`, verify: "0.84, 0.68",
    technique: "take away the one row in which it's false",
    solution: (
      <>
        <MathBlock>{r`1 - 0.2 \cdot 0.8 = 0.84, \qquad 0.2 \cdot 0.2 + 0.8 \cdot 0.8 = 0.68.`}</MathBlock>
        <p><strong>Check:</strong> don&rsquo;t mix up the first with <M>{r`P(Q \mid P) = 0.2`}</M>. The arrow is mostly true because P is mostly false.</p>
      </>
    ),
  },
  {
    id: "xs-22", band: 2, many: true, from: sr("uniform-cost-and-deepening", "Uniform cost and iterative deepening"),
    statement: <>The graph is finite, each step costs 1, and there&rsquo;s a way to the goal. Which searches are certain to find a shortest one?</>,
    options: opts(<>breadth-first search</>, <>greedy search with an admissible <M>h</M></>, <>iterative deepening</>, <>A* with <M>{r`h = 0`}</M> everywhere</>),
    verify: "A, C, D",
    solution: (
      <>
        <p>A and C go through the graph depth by depth. D is uniform cost search, and with equal costs that&rsquo;s depth by depth again.</p>
        <p><strong>B</strong> only looks at the guess, and forgets how far it has come. An admissible guess doesn&rsquo;t change that.</p>
        <p><strong>Check:</strong> if the steps had different costs, A and C would only promise the fewest steps, and D still the lowest cost.</p>
      </>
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
      <>
        <MathBlock>{r`\frac{2 \cdot 0.75}{2 \cdot 0.75 + 6 \cdot 0.25} = \frac{1.5}{3} = 0.5, \qquad \frac{0.2 \cdot 0.75}{0.2 \cdot 0.75 + 0.8 \cdot 0.25} = \frac{0.15}{0.35} = \frac37.`}</MathBlock>
        <p><strong>Check:</strong> on average, 1.6 of 8 draws have X. With 2, the estimate had to come out a little high.</p>
      </>
    ),
  },
  {
    id: "xs-24", band: 1, from: sr("alpha-beta-pruning", "Alpha-beta pruning"),
    statement: <>Every position has 3 moves, and the game ends after 4 moves. How many ends does minimax look at? And how many does alpha-beta look at if the best move always comes first?</>,
    answer: r`81,\ \ 17`, verify: "81, 17",
    solution: (
      <>
        <MathBlock>{r`3^4 = 81, \qquad 3^2 + 3^2 - 1 = 17.`}</MathBlock>
        <p><strong>Check:</strong> with the same 81 looks, alpha-beta could go almost twice as deep: <M>{r`3^4 + 3^4 - 1 = 161`}</M> ends for depth 8.</p>
      </>
    ),
  },
  {
    id: "xs-25", band: 2, many: true, from: sr("heuristics", "Heuristics you can trust"),
    statement: <><M>h</M> is admissible, all costs are at least 0, and the cheapest way from the start to the goal costs 20. Which values can <M>{r`f = g + h`}</M> have for a state on this cheapest way, if <M>g</M> is its cost along the way?</>,
    options: opts(<>0</>, <>14</>, <>20</>, <>21</>),
    verify: "A, B, C",
    solution: (
      <>
        <p>What&rsquo;s still to come costs exactly <M>{r`20 - g`}</M>, and <M>h</M> never guesses more. So <M>{r`f \le 20`}</M>. Everything from 0 to 20 is possible: with <M>{r`h = 0`}</M> at the start, f is 0.</p>
        <p><strong>D</strong> would mean that <M>h</M> guesses too much.</p>
        <p><strong>Check:</strong> that&rsquo;s the core of why A* works. As long as the goal hasn&rsquo;t been taken, some state with <M>{r`f \le 20`}</M> is waiting. So a way that costs more is never taken first.</p>
      </>
    ),
  },
];
