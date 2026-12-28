import { RowTable } from "@/components/dbDraw";
import { Solve } from "@/components/Solve";
import { M, MathBlock } from "@/components/Math";
import { opts } from "@/components/opts";
import { NetDraw, NetTables } from "@/components/netDraw";
import type { Problem } from "@/components/Practice";

// Practice set for search-and-reasoning/bayesian-networks. Recomputed in scripts/alg_cases/bnet.py, from the networks as drawn.
const r = String.raw;

export const NETWORK_PROBLEMS: Problem[] = [
  {
    id: "by-a1", band: 1,
    statement: <>
      Find the chance that <M>A</M> is yes, <M>B</M> is no and <M>C</M> is yes. Then the chance that <M>A</M> is no, <M>B</M> is yes and <M>C</M> is no.
      <NetDraw net="A; B; C|AB" rows="A . B / . C ." label="arrows from A and B to C" />
      <NetTables net="A: .4; B: .5; C|AB: .7 .2 .6 .1" />
    </>,
    answer: r`0.04,\ \ 0.12`, verify: "0.04, 0.12",
    solution: (
      <Solve
        idea={<>In a <strong>Bayesian network</strong>, the chance of a complete case is a product: one factor for each variable, taken from its table, in the row that fits its <strong>parents</strong>. The tables give only the chance of yes. For no, take it from 1.</>}
        steps={[
          { do: <>A yes, B no, C yes. A has 0.4. B no has <M>{r`1 - 0.5`}</M>. C uses the row “A yes, B no”: 0.2.</>, math: r`0.4 \cdot 0.5 \cdot 0.2 = 0.04` },
          { do: <>A no, B yes, C no. C uses the row “A no, B yes”: 0.6 for yes, so 0.4 for no.</>, math: r`0.6 \cdot 0.5 \cdot (1 - 0.6) = 0.12` },
        ]}
        check={<>The combination of A and B alone has the chances <M>{r`0.4 \cdot 0.5 = 0.2`}</M> and <M>{r`0.6 \cdot 0.5 = 0.3`}</M>. With C in addition it can only be less, and it is.</>}
      />
    ),
  },
  {
    id: "by-a2", band: 1,
    statement: <>
      Six yes/no variables. How many numbers do the tables of this network need? How many free numbers would the full joint table have?
      <NetDraw net="A; B; C|AB; D|C; E|C; F|DE" rows="A . B / . C . / D . E / . F ." label="A and B point at C, C points at D and E, and both of these at F" />
    </>,
    answer: r`14,\ \ 63`, verify: "14, 63",
    solution: (
      <Solve
        idea={<>Each variable needs one number (the chance of yes) for <strong>every combination of its parents</strong>. With <M>{r`k`}</M> yes/no parents that’s <M>{r`2^k`}</M> numbers. The full joint table needs one for each case, except the last, which follows from “all add up to 1”.</>}
        steps={[
          { do: <>Count the arrows that arrive.</>, why: <><RowTable cols="variable A B C D E F" rows="parents 0 0 2 1 1 2 | numbers 1 1 4 2 2 4" /><MathBlock tight>{r`1 + 1 + 4 + 2 + 2 + 4 = 14`}</MathBlock></> },
          { do: <>The full table has <M>{r`2^6`}</M> rows. They add up to 1, so one of them follows.</>, math: r`2^6 - 1 = 63` },
        ]}
        check={<>The arrows add up: <M>{r`0 + 0 + 2 + 1 + 1 + 2 = 6`}</M>, and the drawing has six. That’s the whole point of such a network: 14 numbers instead of 63, and the gap grows quickly with more variables.</>}
      />
    ),
  },
  {
    id: "by-a3", band: 1, many: true,
    statement: <>
      Which products belong to this graph?
      <NetDraw net="S; T|S; V; X|TV" rows="S . . / T . V / . X ." label="S points at T, and T and V point at X" />
    </>,
    options: opts(<M>{r`P(s)\,P(t \mid s)\,P(v)\,P(x \mid t, v)`}</M>, <M>{r`P(v)\,P(s)\,P(t \mid s)\,P(x \mid v, t)`}</M>, <M>{r`P(s)\,P(t \mid s)\,P(v)\,P(x \mid t)\,P(x \mid v)`}</M>, <M>{r`P(s)\,P(t \mid s)\,P(v \mid t)\,P(x \mid t, v)`}</M>),
    verify: "A, B",
    solution: (
      <Solve
        idea={<>The rule: <strong>one factor for each variable</strong>, given exactly its parents. So the product must have <M>{r`P(s)`}</M>, <M>{r`P(t \mid s)`}</M>, <M>{r`P(v)`}</M> and <M>{r`P(x \mid t, v)`}</M>. The order of factors doesn’t matter.</>}
        choices={[
          <>Every node gives one factor: its chance, given its parents. S and V have no parents, T has the parent S, and X has the parents T and V. That’s exactly this product.</>,
          <>The same four in another order, and the parents of X in another order too.</>,
          <>X appears twice. Two parents belong into <strong>one</strong> table, not into two.</>,
          <>Here V has the parent T. But the graph has no arrow from T to V, so the factor of V has to be <M>{r`P(v)`}</M> alone.</>,
        ]}
        right="A, B"
        check={<>Count: four variables, so four factors. C has five, so it’s out at once. D has four, but one of them has the wrong parent.</>}
      />
    ),
  },
  {
    id: "by-a4", band: 1,
    statement: <>
      <M>A</M> points at <M>B</M>. How likely is <M>B</M>? And if <M>B</M> is yes, how likely is <M>A</M>?
      <NetTables net="A: .25; B|A: .8 .4" />
    </>,
    answer: r`0.5,\ \ 0.4`, verify: "0.5, 0.4",
    solution: (
      <Solve
        idea={<>Two steps. The chance of B: go through both cases of A, and add. Then turn round with <strong>Bayes</strong>: of all the B cases, which share came with A?</>}
        steps={[
          { do: <>B is yes together with A, or without A. Work out both.</>, math: r`0.25 \cdot 0.8 = 0.2, \qquad 0.75 \cdot 0.4 = 0.3` },
          { do: <>Add them, and you have B in all.</>, math: r`0.2 + 0.3 = 0.5` },
          { do: <>Take the part with A, and divide by the whole.</>, math: r`\frac{0.2}{0.5} = 0.4` },
        ]}
        check={<>With odds: A starts with 1 to 3. B is twice as likely with A as without, so the odds double: 2 to 3, and that’s <M>{r`\frac25 = 0.4`}</M>.</>}
      />
    ),
  },
  {
    id: "by-a5", band: 1, many: true,
    statement: <>Which are true for every Bayesian network?</>,
    options: opts(<>Following the arrows, you never get back to where you started.</>, <>In the table of <M>{r`P(J \mid R, W)`}</M>, the four chances of &ldquo;yes&rdquo; add up to 1.</>, <>For each combination of the parents, the chances of a variable&rsquo;s values add up to 1.</>, <>An arrow from <M>A</M> to <M>B</M> means that <M>A</M> causes <M>B</M>.</>),
    verify: "A, C",
    solution: (
      <Solve
        idea={<>What does the definition demand? No way round in a circle, and for each variable a table given its parents. In a table, each <strong>row</strong> (a fixed combination of parents) must add up to 1 over the variable’s values. Nothing else is promised.</>}
        choices={[
          <>That’s part of the definition: a Bayesian network has no loops. With a loop, a variable would be its own cause in the end, and the product of the tables would no longer give proper chances.</>,
          <>Those four numbers answer four different questions. They could all be 0.9.</>,
          <>If the parents are fixed, the variable must take one of its values.</>,
          <>It’s a good habit to draw causes first, but nothing in the mathematics demands it.</>,
        ]}
        right="A, C"
        check={<>For the jam on this page the four numbers were 0.9, 0.6, 0.5 and 0.05. Their sum is over 2, and nobody minds. What must add up to 1 is “yes” and “no” in the same row.</>}
      />
    ),
  },
  {
    id: "by-b1", band: 2,
    statement: <>
      A fault <M>S</M> can switch on two lamps, <M>A</M> and <M>B</M>. Both are on. How likely is the fault? And if you only know that <M>A</M> is on, how likely is it that <M>B</M> is on as well?
      <NetDraw net="S; A|S; B|S" rows=". S . / A . B" label="S points at A and at B" />
      <NetTables net="S: .1; A|S: .8 .3; B|S: .6 .1" />
    </>,
    answer: r`0.64,\ \ \tfrac{3}{14}`, verify: "0.64, 3/14",
    solution: (
      <Solve
        idea={<>S is hidden and drives both lamps. Work with the two weights: how likely is what you see <strong>together with</strong> a fault, and together with no fault? Then divide. For the second question divide “both on” by “A on”.</>}
        steps={[
          { do: <>Both on, with and without the fault.</>, math: r`0.1 \cdot 0.8 \cdot 0.6 = 0.048, \qquad 0.9 \cdot 0.3 \cdot 0.1 = 0.027` },
          { do: <>Take the part with the fault, and divide by the whole.</>, math: r`\frac{0.048}{0.048 + 0.027} = \frac{0.048}{0.075} = 0.64` },
          { do: <>Now only A is known. A is on with</>, math: r`0.1 \cdot 0.8 + 0.9 \cdot 0.3 = 0.08 + 0.27 = 0.35` },
          { do: <>“Both on”, divided by “A on”. So the chance of B, given A, is</>, math: r`\frac{0.075}{0.35} = \frac{3}{14} \approx 0.21` },
        ]}
        check={<>Without knowing anything, B is on with <M>{r`0.1 \cdot 0.6 + 0.9 \cdot 0.1 = 0.15`}</M>. So one lamp makes the other more likely, although neither influences the other. The common cause does that.</>}
      />
    ),
  },
  {
    id: "by-b2", band: 2,
    statement: <>
      <M>Z</M> is yes as soon as <M>X</M> or <M>Y</M> is. You see <M>Z</M>. How likely is <M>X</M>? Then you learn that <M>Y</M> is yes. How likely is <M>X</M> now?
      <NetDraw net="X; Y; Z|XY" rows="X . Y / . Z ." label="X and Y point at Z" />
      <NetTables net="X: .2; Y: .5; Z|XY: 1 1 1 0" />
    </>,
    answer: r`\tfrac13,\ \ \tfrac15`, verify: "1/3, 1/5",
    solution: (
      <Solve
        idea={<>Two causes, one result. Seeing the result makes both causes more likely. Learning that <strong>one</strong> of them is true “explains” the result, and the other falls back. That’s called explaining away.</>}
        steps={[
          { do: <>Z is no only if both are no.</>, math: r`P(Z) = 1 - 0.8 \cdot 0.5 = 0.6` },
          { do: <>If X is yes, Z is certain. So the cases with X and Z are all cases with X.</>, math: r`P(X \mid Z) = \frac{0.2}{0.6} = \frac13` },
          { do: <>Now Y is yes. Then Z was bound to happen anyway, and it says nothing about X any more.</>, math: r`P(X \mid Z, Y) = 0.2 = \frac15` },
        ]}
        check={<>Had you learnt that Y is <strong>no</strong>, X would be certain. The two cases average out to the <M>{r`\frac13`}</M>: given Z, Y is yes with <M>{r`\frac{0.5}{0.6} = \frac56`}</M>, and <M>{r`\frac56 \cdot \frac15 + \frac16 \cdot 1 = \frac13`}</M>.</>}
      />
    ),
  },
  {
    id: "by-b3", band: 2, many: true,
    statement: <>Which of these graphs can describe <em>every</em> joint distribution of three yes/no variables, if you choose the tables well?</>,
    options: opts(
      <NetDraw key="a" net="A; B|A; C|AB" rows="A . B / . C ." label="A to B, and A and B to C" />,
      <NetDraw key="b" net="C; A|C; B|AC" rows="A . B / . C ." label="C to A, and A and C to B" />,
      <NetDraw key="c" net="A; B|A; C|B" rows="A . B / . C ." label="A to B, and B to C" />,
      <NetDraw key="d" net="A; B; C|AB" rows="A . B / . C ." label="A and B to C" />,
    ),
    verify: "A, B",
    solution: (
      <Solve
        idea={<>A <strong>missing arrow</strong> is a promise of independence. If every two variables are joined, nothing is promised, and every distribution fits. So look for pairs without a line.</>}
        choices={[
          <>All three pairs are joined. The product is the chain rule, and that always holds.</>,
          <>All three pairs are joined by an arrow, only in another order than before. No arrow is missing, so nothing is promised, and every distribution fits.</>,
          <>A and C aren’t joined. It claims that A tells you nothing about C once you know B.</>,
          <>A and B aren’t joined. It claims that they’re independent.</>,
        ]}
        right="A, B"
        check={<>Count the numbers. A joint table for three yes/no variables has 7 free ones. A and B have <M>{r`1 + 2 + 4 = 7`}</M>, C has <M>{r`1 + 2 + 2 = 5`}</M>, D has <M>{r`1 + 1 + 4 = 6`}</M>. With too few numbers you can’t describe everything.</>}
      />
    ),
  },
  {
    id: "by-b4", band: 2,
    statement: <>
      Now the variables have more values: <M>A</M> has 3, <M>B</M> has 2, <M>C</M> has 4, <M>D</M> has 2 and <M>E</M> has 3. How many free numbers do the tables need? And the full joint table?
      <NetDraw net="A; B; C|AB; D|C; E|BD" rows="A . B / . C . / D . E" label="A and B point at C, C at D, and B and D at E" />
    </>,
    answer: r`33,\ \ 143`, verify: "33, 143",
    solution: (
      <Solve
        idea={<>With more than two values: in each row a variable needs <strong>one number fewer</strong> than it has values, because they add up to 1. And the number of rows is the product of the parents’ numbers of values. Multiply the two.</>}
        steps={[
          { do: <>Go through the variables.</>, why: <><RowTable cols="variable A B C D E" rows="values 3 2 4 2 3 | own 2 1 3 1 2 | rows 1 1 6 4 4 | numbers 2 1 18 4 8" />“own” is the number of values minus 1. C has the parents A and B, so <M>{r`3 \cdot 2 = 6`}</M> rows. E has B and D, so <M>{r`2 \cdot 2 = 4`}</M>.<MathBlock tight>{r`2 + 1 + 18 + 4 + 8 = 33`}</MathBlock></> },
          { do: <>The full joint table: multiply the numbers of values, and take 1 away.</>, math: r`3 \cdot 2 \cdot 4 \cdot 2 \cdot 3 - 1 = 144 - 1 = 143` },
        ]}
        check={<>If you forget the “minus 1”, you count numbers that follow from the others. In a row of C, the fourth chance is whatever is missing to 1.</>}
      />
    ),
  },
  {
    id: "by-b5", band: 2,
    statement: <>It rains or not, <M>R</M>, and three sensors each report rain or no rain. Given the weather, their mistakes have nothing to do with each other. How many numbers does the network need if you add <M>R</M> first and then the sensors? And how many if you add the three sensors first and <M>R</M> last?</>,
    answer: r`7,\ \ 15`, verify: "7, 15",
    solution: (
      <Solve
        idea={<>The order in which you add the variables decides how many arrows you need. Each new one needs an arrow from every earlier one that it <strong>still depends on</strong>. Causes first makes a slim network.</>}
        steps={[
          { do: <>Rain first: each sensor depends only on the weather.</>, math: r`1 + 3 \cdot 2 = 7` },
          { do: <>Sensors first: they do tell something about each other, as long as nobody knows the weather. So the second needs an arrow from the first, the third from both, and the rain has all three as parents.</>, math: r`1 + 2 + 4 + 8 = 15` },
        ]}
        check={<>15 is <M>{r`2^4 - 1`}</M>, as many as the full joint table. In the bad order, the network saves nothing at all. The world is the same in both, only the bookkeeping differs.</>}
      />
    ),
  },
  {
    id: "by-b6", band: 2,
    statement: <>
      Sun today (<M>A</M>), tomorrow (<M>B</M>) and the day after (<M>C</M>). How likely is <M>C</M>? And if <M>C</M> is yes, how likely was <M>A</M>?
      <NetDraw net="A; B|A; C|B" rows="A . B . C" label="A points at B, and B at C" gap={52} />
      <NetTables net="A: .5; B|A: .9 .2; C|B: .9 .2" />
    </>,
    answer: r`0.585,\ \ \tfrac{83}{117}`, verify: "0.585, 83/117",
    solution: (
      <Solve
        idea={<>Go day by day: from A to B to C. For the backward question, start from A yes, and work out how likely C is then. Compare its weight with the total.</>}
        steps={[
          { do: <>Go forwards day by day: first B, and then C from B.</>, math: r`0.5 \cdot 0.9 + 0.5 \cdot 0.2 = 0.55`, why: <><MathBlock tight>{r`0.55 \cdot 0.9 + 0.45 \cdot 0.2 = 0.495 + 0.09 = 0.585`}</MathBlock></> },
          { do: <>Starting with A yes, C is yes with</>, math: r`0.9 \cdot 0.9 + 0.1 \cdot 0.2 = 0.81 + 0.02 = 0.83` },
          { do: <>Turn it round with Bayes: the way with A, divided by all of C.</>, math: r`\frac{0.5 \cdot 0.83}{0.585} = \frac{0.415}{0.585} = \frac{83}{117} \approx 0.709` },
        ]}
        check={<>The other weight: starting with A no, C is yes with <M>{r`0.2 \cdot 0.9 + 0.8 \cdot 0.2 = 0.34`}</M>. Half of it is 0.17, and <M>{r`0.415 + 0.17 = 0.585`}</M>. It fits.</>}
      />
    ),
  },
  {
    id: "by-b7", band: 2,
    statement: <><M>X</M> points at <M>Z</M>. <M>X</M> is yes with a chance of 0.6, and then <M>Z</M> is yes with 0.7. In all, <M>Z</M> is yes in 46% of cases. How likely is <M>Z</M> without <M>X</M>? And how likely is <M>X</M> if <M>Z</M> is <em>no</em>?</>,
    answer: r`0.1,\ \ \tfrac13`, verify: "0.1, 1/3",
    solution: (
      <Solve
        idea={<>Write the total as a sum over both cases of X. One number is missing, so call it <M>{r`p`}</M> and solve. For the second question use the chances of “Z is no”.</>}
        steps={[
          { do: <>Z is yes with X or without X. Write the total with the unknown <M>{r`p`}</M>.</>, math: r`0.6 \cdot 0.7 + 0.4p = 0.46` },
          { do: <>Bring the known part to the other side, and divide by 0.4.</>, math: r`0.4p = 0.46 - 0.42 = 0.04 \quad\Rightarrow\quad p = 0.1` },
          { do: <>The weights for “Z is no”, with X and without.</>, math: r`0.6 \cdot 0.3 = 0.18, \qquad 0.4 \cdot 0.9 = 0.36` },
          { do: <>Take the weight with X, and divide by the sum.</>, math: r`\frac{0.18}{0.18 + 0.36} = \frac13` },
        ]}
        check={<>The two weights must add up to the chance of “Z is no”: <M>{r`0.18 + 0.36 = 0.54`}</M>, and <M>{r`1 - 0.46 = 0.54`}</M>.</>}
      />
    ),
  },
  {
    id: "by-b8", band: 2, many: true,
    statement: <>
      You want <M>{r`P(C \mid D)`}</M>. Which tables do you need, besides the one of <M>C</M> itself?
      <NetDraw net="A; B|A; D|A; C|B; E|C" rows=". A . / B . D / C . . / E . ." label="A points at B and D, B at C, and C at E" />
    </>,
    options: opts(<M>{r`P(A)`}</M>, <M>{r`P(D \mid A)`}</M>, <M>{r`P(E \mid C)`}</M>, <M>{r`P(B \mid A)`}</M>),
    verify: "A, B, D",
    solution: (
      <Solve
        idea={<>What must be kept? The variables of the question, C and D, and everything <strong>above</strong> them. What lies only below and hasn’t been seen adds up to 1 and drops out.</>}
        steps={[
          { do: <>Above C are B and A. Above D is A. So keep A, B, C and D. E goes.</> },
        ]}
        choices={[
          <>A has no parents, and everything begins there. To add up over A, you need its starting chances.</>,
          <>D is what you’ve seen. Its table says how well each value of A fits what was seen.</>,
          <>E isn’t asked about and hasn’t been seen. Added over both values its table gives 1.</>,
          <>What you learn from D goes to A first, then on to B, and only then to C. For the step from A to B you need the table <M>{r`P(B \mid A)`}</M>.</>,
        ]}
        right="A, B, D"
        check={<>Follow the information: D tells something about A, that tells something about B, and that about C. Every table on this way is needed, and no other.</>}
      />
    ),
  },
  {
    id: "by-c1", band: 3,
    statement: <>A yes or no is whispered from person to person, <M>{r`X_1 \to X_2 \to X_3 \to X_4 \to X_5`}</M>. Each of the four steps turns it into its opposite with a chance of <M>{r`\tfrac14`}</M>. How likely is it that <M>{r`X_5`}</M> is the same as <M>{r`X_1`}</M>? And if it is, how likely is it that <em>no</em> step made a mistake?</>,
    hints: [<span key="1">You don&rsquo;t need tables for 32 combinations. When are the first and the last the same?</span>, <span key="2">If the number of mistakes is even: 0, 2 or 4.</span>],
    answer: r`\tfrac{17}{32},\ \ \tfrac{81}{136}`, verify: "17/32, 81/136",
    technique: "two mistakes cancel, so count the mistakes",
    solution: (
      <Solve
        idea={<>The last one equals the first if the number of mistakes is <strong>even</strong>: 0, 2 or 4. Four steps, each a mistake with <M>{r`\frac14`}</M>: that’s a binomial count. Then ask which share the case “0 mistakes” has.</>}
        steps={[
          { do: <>No mistake: all four steps pass it on rightly.</>, math: r`\left(\frac34\right)^4 = \frac{81}{256}` },
          { do: <>Two mistakes, in 6 possible places.</>, math: r`6 \cdot \left(\frac34\right)^2 \left(\frac14\right)^2 = \frac{54}{256}` },
          { do: <>Four mistakes also cancel each other.</>, math: r`\left(\frac14\right)^4 = \frac{1}{256}` },
          { do: <>An even number of mistakes brings the first word back. Add the three cases.</>, math: r`\frac{81 + 54 + 1}{256} = \frac{136}{256} = \frac{17}{32}` },
          { do: <>The share without any mistake.</>, math: r`\frac{81}{136} \approx 0.596` },
        ]}
        check={<>A shortcut: the lead over one half shrinks by the factor <M>{r`1 - 2 \cdot \frac14 = \frac12`}</M> with each step. So <M>{r`\frac12 + \frac12 \cdot \left(\frac12\right)^4 = \frac12 + \frac{1}{32} = \frac{17}{32}`}</M>. After a few more steps the message is worth next to nothing.</>}
      />
    ),
  },
  {
    id: "by-c2", band: 3,
    statement: <>A machine stops as soon as at least one of its three parts fails. Each part fails with a chance of <M>{r`\tfrac15`}</M>, independently. The machine has stopped. How likely is it that the first part has failed? Then you find that the second part is fine. How likely is it now?</>,
    hints: [<span key="1">The table of &ldquo;stopped&rdquo; has eight rows. Which of them is the only interesting one?</span>, <span key="2">The one with no failure. The chance of stopping is one minus that.</span>],
    answer: r`\tfrac{25}{61},\ \ \tfrac59`, verify: "25/61, 5/9",
    technique: "take the one case away from 1",
    solution: (
      <Solve
        idea={<>“At least one fails” is easiest by the opposite: none fails. If the first part has failed, the machine has stopped for certain. So the share is the chance of the first part, divided by the chance of a stop.</>}
        steps={[
          { do: <>The machine stops unless all three parts are fine.</>, math: r`1 - \left(\frac45\right)^3 = 1 - \frac{64}{125} = \frac{61}{125}` },
          { do: <>The first part has failed.</>, math: r`\frac15 : \frac{61}{125} = \frac{25}{61} \approx 0.41` },
          { do: <>The second part is fine. So it’s like a machine with two parts.</>, math: r`1 - \left(\frac45\right)^2 = \frac{9}{25}, \qquad \frac15 : \frac{9}{25} = \frac59 \approx 0.56` },
        ]}
        check={<>Ruling out one suspect makes the others more suspicious: from 0.2 at the start to 0.41 to 0.56. If the third part were fine as well, the first would have failed for sure.</>}
      />
    ),
  },
  {
    id: "by-c3", band: 3, many: true,
    statement: <>Think of all networks over five yes/no variables. Which are true?</>,
    hints: [<span key="1">Put the variables in an order with parents first. How many arrows can there be?</span>, <span key="2">For the last statement, compare many arrows into one variable with arrows spread over all of them.</span>],
    options: opts(<>None of them has more than 10 arrows.</>, <>Each of them has a variable without parents.</>, <>With 10 arrows, the tables always need 31 numbers.</>, <>A network with fewer arrows never needs more numbers than one with more arrows.</>),
    verify: "A, B, C",
    technique: "parents first, and then count",
    solution: (
      <Solve
        idea={<>Because there are no circles, you can line the variables up with parents first. Then arrows go only forwards. That gives the limits. For the numbers, remember that each further parent <strong>doubles</strong> a table.</>}
        choices={[
          <>At most one arrow for each pair, all forwards: <M>{r`\binom52 = 10`}</M>.</>,
          <>There are no circles, so you can put the variables in a line with all arrows going forwards. Into the first one no arrow can come.</>,
          <>With all arrows the variables have 0, 1, 2, 3 and 4 parents: <M>{r`1 + 2 + 4 + 8 + 16 = 31`}</M>.</>,
          <>Four arrows into a single variable need <M>{r`4 \cdot 1 + 16 = 20`}</M> numbers. Six arrows, spread as 0, 1, 1, 2 and 2 parents, need <M>{r`1 + 2 + 2 + 4 + 4 = 13`}</M>.</>,
        ]}
        right="A, B, C"
        check={<>So it isn’t the number of arrows that costs, but how many <strong>arrive at the same place</strong>. A first parent costs one more number, a fourth one eight more.</>}
      />
    ),
  },
  {
    id: "by-c4", band: 3,
    statement: <>A secret <M>S</M> is yes with a chance of 0.2. A fair coin <M>K</M> is tossed. What gets sent is <M>T</M>, which is yes exactly if <em>one</em> of <M>S</M> and <M>K</M> is yes and the other no. You catch <M>T</M>, and it&rsquo;s yes. How likely is the secret to be yes? And if you also know that the coin was yes?</>,
    hints: [<span key="1">Write the two weights for <M>T</M> being yes: with the secret, and without it.</span>, <span key="2">With the secret, the coin has to be no. Without it, the coin has to be yes. How likely is each?</span>],
    answer: r`0.2,\ \ 0`, verify: "0.2, 0",
    technique: "a fair coin hides everything",
    solution: (
      <Solve
        idea={<>Again two weights: how likely is it that T is yes together with S yes, and together with S no? T is yes if exactly one of S and the coin is. So for each S, the coin must have the <strong>right</strong> side, and that has the chance one half.</>}
        steps={[
          { do: <>S yes: the coin must be no. S no: the coin must be yes.</>, math: r`0.2 \cdot \frac12 = 0.1, \qquad 0.8 \cdot \frac12 = 0.4` },
          { do: <>The share of the first.</>, math: r`\frac{0.1}{0.1 + 0.4} = 0.2`, why: <>That’s what you knew before. The message has told you nothing at all.</> },
          { do: <>If the coin was yes and T is yes, then S must be no.</>, math: r`0` },
        ]}
        check={<>The same happens for any chance of S, because the coin puts the same <M>{r`\frac12`}</M> on both weights. That’s how a perfect secret code works: worthless without the key, and with the key it says everything.</>}
      />
    ),
  },
];
