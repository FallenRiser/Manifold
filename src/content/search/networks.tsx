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
      <>
        <MathBlock>{r`0.4 \cdot 0.5 \cdot 0.2 = 0.04, \qquad 0.6 \cdot 0.5 \cdot (1 - 0.6) = 0.12.`}</MathBlock>
        <p>In the second, <M>C</M> is no. The table only gives the chance of yes, so take it from 1.</p>
        <p><strong>Check:</strong> the four combinations of <M>A</M> and <M>B</M> have the chances 0.2, 0.2, 0.3 and 0.3. No answer can be larger than its combination, and neither is.</p>
      </>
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
      <>
        <MathBlock>{r`1 + 1 + 4 + 2 + 2 + 4 = 14, \qquad 2^6 - 1 = 63.`}</MathBlock>
        <p>Two for each parent, multiplied: <M>C</M> and <M>F</M> have two parents and so 4 combinations.</p>
        <p><strong>Check:</strong> go through the letters, and count the arrows that arrive: 0, 0, 2, 1, 1 and 2. That&rsquo;s all six arrows.</p>
      </>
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
      <>
        <p>One factor for each variable, given its parents. The order of the factors and of the parents doesn&rsquo;t matter, so A and B are the same product.</p>
        <p><strong>C</strong> has two factors for <M>x</M>. Two parents belong in <em>one</em> table, and not in two. <strong>D</strong> has an arrow from <M>T</M> to <M>V</M>.</p>
        <p><strong>Check:</strong> four variables, so four factors.</p>
      </>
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
      <>
        <MathBlock>{r`P(B) = 0.25 \cdot 0.8 + 0.75 \cdot 0.4 = 0.2 + 0.3 = 0.5, \qquad P(A \mid B) = \frac{0.2}{0.5} = 0.4.`}</MathBlock>
        <p><strong>Check:</strong> <M>B</M> is twice as likely with <M>A</M> as without. So the odds of <M>A</M> double: from 1 to 3 to 2 to 3, and that&rsquo;s 0.4.</p>
      </>
    ),
  },
  {
    id: "by-a5", band: 1, many: true,
    statement: <>Which are true for every Bayesian network?</>,
    options: opts(<>Following the arrows, you never get back to where you started.</>, <>In the table of <M>{r`P(J \mid R, W)`}</M>, the four chances of &ldquo;yes&rdquo; add up to 1.</>, <>For each combination of the parents, the chances of a variable&rsquo;s values add up to 1.</>, <>An arrow from <M>A</M> to <M>B</M> means that <M>A</M> causes <M>B</M>.</>),
    verify: "A, C",
    solution: (
      <>
        <p>A is part of the definition. C: if the parents are fixed, the variable must take one of its values.</p>
        <p><strong>B</strong>: these four answer four different questions. They could all be 0.9. <strong>D</strong>: drawing causes first is a good habit, and nothing in the mathematics demands it.</p>
        <p><strong>Check:</strong> for the jam, the four numbers were 0.9, 0.6, 0.5 and 0.05. Their sum is over 2.</p>
      </>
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
      <>
        <p>Both on, with and without the fault: <M>{r`0.1 \cdot 0.8 \cdot 0.6 = 0.048`}</M> and <M>{r`0.9 \cdot 0.3 \cdot 0.1 = 0.027`}</M>. So</p>
        <MathBlock>{r`P(S \mid A, B) = \frac{0.048}{0.075} = 0.64.`}</MathBlock>
        <p><M>A</M> alone has the chance <M>{r`0.08 + 0.27 = 0.35`}</M>, so <M>{r`P(B \mid A) = \tfrac{0.075}{0.35} = \tfrac{3}{14} \approx 0.21`}</M>.</p>
        <p><strong>Check:</strong> without knowing anything, <M>B</M> is on with <M>{r`0.06 + 0.09 = 0.15`}</M>. One lamp makes the other more likely, although neither influences the other.</p>
      </>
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
      <>
        <p><M>Z</M> is no only if both are no: <M>{r`P(Z) = 1 - 0.8 \cdot 0.5 = 0.6`}</M>. If <M>X</M> is yes, <M>Z</M> is certain. So <M>{r`P(X \mid Z) = \tfrac{0.2}{0.6} = \tfrac13`}</M>.</p>
        <p>Once you know <M>Y</M>, <M>Z</M> was bound to happen anyway, and it says nothing more about <M>X</M>. Back to <M>{r`\tfrac15`}</M>.</p>
        <p><strong>Check:</strong> had you learnt that <M>Y</M> is <em>no</em>, <M>X</M> would be certain. The two cases average out: <M>{r`\tfrac56 \cdot \tfrac15 + \tfrac16 \cdot 1 = \tfrac13`}</M>, because <M>{r`P(Y \mid Z) = \tfrac56`}</M>.</p>
      </>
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
      <>
        <p>In A and B, every two variables are joined. Then the product is the chain rule in one of its orders, and that always holds.</p>
        <p><strong>C</strong> claims that <M>A</M> tells you nothing about <M>C</M> once you know <M>B</M>. <strong>D</strong> claims that <M>A</M> and <M>B</M> are independent. Many distributions don&rsquo;t obey that.</p>
        <p><strong>Check:</strong> count the numbers. A joint table for three yes/no variables has 7 free ones. A and B have <M>{r`1 + 2 + 4 = 7`}</M>, C has 5 and D has 6. With too few numbers, you can&rsquo;t describe everything.</p>
      </>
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
      <>
        <MathBlock>{r`\begin{array}{c|ccccc} & A & B & C & D & E \\ \hline \text{own} - 1 & 2 & 1 & 3 & 1 & 2 \\ \text{rows} & 1 & 1 & 6 & 4 & 4 \\ \text{numbers} & 2 & 1 & 18 & 4 & 8 \end{array}`}</MathBlock>
        <p>Together 33. The full table: <M>{r`3 \cdot 2 \cdot 4 \cdot 2 \cdot 3 - 1 = 143`}</M>.</p>
        <p><strong>Check:</strong> if you forget the &ldquo;minus one&rdquo;, you count numbers that follow from the others. In a row of <M>C</M>, the fourth chance is whatever is missing to 1.</p>
      </>
    ),
  },
  {
    id: "by-b5", band: 2,
    statement: <>It rains or not, <M>R</M>, and three sensors each report rain or no rain. Given the weather, their mistakes have nothing to do with each other. How many numbers does the network need if you add <M>R</M> first and then the sensors? And how many if you add the three sensors first and <M>R</M> last?</>,
    answer: r`7,\ \ 15`, verify: "7, 15",
    solution: (
      <>
        <p>With <M>R</M> first, each sensor has one parent: <M>{r`1 + 3 \cdot 2 = 7`}</M>.</p>
        <p>With the sensors first, they do have something to do with each other, since you don&rsquo;t know the weather. The second needs an arrow from the first, the third from both, and <M>R</M> has all three as parents: <M>{r`1 + 2 + 4 + 8 = 15`}</M>.</p>
        <p><strong>Check:</strong> 15 is <M>{r`2^4 - 1`}</M>. In the bad order, the network saves nothing at all.</p>
      </>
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
      <>
        <p>Day by day: <M>{r`P(B) = 0.45 + 0.1 = 0.55`}</M>, and <M>{r`P(C) = 0.55 \cdot 0.9 + 0.45 \cdot 0.2 = 0.585`}</M>.</p>
        <p>For the second, start with <M>A</M>: <M>{r`P(C \mid A) = 0.9 \cdot 0.9 + 0.1 \cdot 0.2 = 0.83`}</M>. So</p>
        <MathBlock>{r`P(A \mid C) = \frac{0.5 \cdot 0.83}{0.585} = \frac{0.415}{0.585} = \frac{83}{117} \approx 0.709.`}</MathBlock>
        <p><strong>Check:</strong> the other weight: <M>{r`P(C \mid \neg A) = 0.2 \cdot 0.9 + 0.8 \cdot 0.2 = 0.34`}</M>, times one half is 0.17. And <M>{r`0.415 + 0.17 = 0.585`}</M>.</p>
      </>
    ),
  },
  {
    id: "by-b7", band: 2,
    statement: <><M>X</M> points at <M>Z</M>. <M>X</M> is yes with a chance of 0.6, and then <M>Z</M> is yes with 0.7. In all, <M>Z</M> is yes in 46% of cases. How likely is <M>Z</M> without <M>X</M>? And how likely is <M>X</M> if <M>Z</M> is <em>no</em>?</>,
    answer: r`0.1,\ \ \tfrac13`, verify: "0.1, 1/3",
    solution: (
      <>
        <MathBlock>{r`0.6 \cdot 0.7 + 0.4\,p = 0.46 \;\Rightarrow\; p = \frac{0.04}{0.4} = 0.1.`}</MathBlock>
        <p>The weights for &ldquo;<M>Z</M> is no&rdquo; are <M>{r`0.6 \cdot 0.3 = 0.18`}</M> and <M>{r`0.4 \cdot 0.9 = 0.36`}</M>. So the chance is <M>{r`\tfrac{0.18}{0.54} = \tfrac13`}</M>.</p>
        <p><strong>Check:</strong> <M>{r`0.18 + 0.36 = 0.54 = 1 - 0.46`}</M>.</p>
      </>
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
      <>
        <p><M>D</M> tells you something about <M>A</M>, that tells you something about <M>B</M>, and that about <M>C</M>. For the first step, you need the table of <M>D</M> and the starting chance of <M>A</M>. For the second, that of <M>B</M>.</p>
        <p><strong>C</strong>: <M>E</M> isn&rsquo;t asked about and hasn&rsquo;t been seen. Added over both values, its table gives 1.</p>
        <p><strong>Check:</strong> keep the variables of the question and everything above them: <M>C</M>, <M>D</M>, <M>B</M> and <M>A</M>. All others can go.</p>
      </>
    ),
  },
  {
    id: "by-c1", band: 3,
    statement: <>A yes or no is whispered from person to person, <M>{r`X_1 \to X_2 \to X_3 \to X_4 \to X_5`}</M>. Each of the four steps turns it into its opposite with a chance of <M>{r`\tfrac14`}</M>. How likely is it that <M>{r`X_5`}</M> is the same as <M>{r`X_1`}</M>? And if it is, how likely is it that <em>no</em> step made a mistake?</>,
    hints: [<span key="1">You don&rsquo;t need tables for 32 combinations. When are the first and the last the same?</span>, <span key="2">If the number of mistakes is even: 0, 2 or 4.</span>],
    answer: r`\tfrac{17}{32},\ \ \tfrac{81}{136}`, verify: "17/32, 81/136",
    technique: "two mistakes cancel, so count the mistakes",
    solution: (
      <>
        <MathBlock>{r`\underbrace{\left(\tfrac34\right)^4}_{0} + \underbrace{6\left(\tfrac34\right)^2\left(\tfrac14\right)^2}_{2} + \underbrace{\left(\tfrac14\right)^4}_{4} = \frac{81 + 54 + 1}{256} = \frac{17}{32}.`}</MathBlock>
        <p>No mistake at all has <M>{r`\tfrac{81}{256}`}</M>. Its share: <M>{r`\tfrac{81}{136} \approx 0.596`}</M>.</p>
        <p><strong>Check:</strong> there&rsquo;s a shortcut. The lead over one half shrinks by the same factor each time: <M>{r`\tfrac12 + \tfrac12(1 - 2 \cdot \tfrac14)^4 = \tfrac12 + \tfrac1{32}`}</M>. After a few more steps, the message is worth next to nothing.</p>
      </>
    ),
  },
  {
    id: "by-c2", band: 3,
    statement: <>A machine stops as soon as at least one of its three parts fails. Each part fails with a chance of <M>{r`\tfrac15`}</M>, independently. The machine has stopped. How likely is it that the first part has failed? Then you find that the second part is fine. How likely is it now?</>,
    hints: [<span key="1">The table of &ldquo;stopped&rdquo; has eight rows. Which of them is the only interesting one?</span>, <span key="2">The one with no failure. The chance of stopping is one minus that.</span>],
    answer: r`\tfrac{25}{61},\ \ \tfrac59`, verify: "25/61, 5/9",
    technique: "take the one case away from 1",
    solution: (
      <>
        <MathBlock>{r`P(\text{stopped}) = 1 - \left(\tfrac45\right)^3 = \tfrac{61}{125}, \qquad \frac{1/5}{61/125} = \frac{25}{61} \approx 0.41.`}</MathBlock>
        <p>If the second part is fine, it&rsquo;s a machine with two parts: <M>{r`\tfrac15 \big/ \left(1 - \tfrac{16}{25}\right) = \tfrac59 \approx 0.56`}</M>.</p>
        <p><strong>Check:</strong> ruling out one suspect makes the others more suspicious. If the third part were fine as well, the first would have failed for sure.</p>
      </>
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
      <>
        <p>In an order with parents first, arrows only go forward, so there&rsquo;s at most one for each pair: <M>{r`\tbinom52 = 10`}</M>. The first in the order has no parents. And with all 10, the variables have 0, 1, 2, 3 and 4 parents: <M>{r`1 + 2 + 4 + 8 + 16 = 31`}</M>, as many as the full joint table.</p>
        <p><strong>D</strong>: four arrows into a single variable need <M>{r`4 \cdot 1 + 16 = 20`}</M> numbers. Six arrows, spread so that the variables have 0, 1, 1, 2 and 2 parents, need <M>{r`1 + 2 + 2 + 4 + 4 = 13`}</M>.</p>
        <p><strong>Check:</strong> each further parent doubles a table. So a first parent costs one more number, and a fourth one eight more.</p>
      </>
    ),
  },
  {
    id: "by-c4", band: 3,
    statement: <>A secret <M>S</M> is yes with a chance of 0.2. A fair coin <M>K</M> is tossed. What gets sent is <M>T</M>, which is yes exactly if <em>one</em> of <M>S</M> and <M>K</M> is yes and the other no. You catch <M>T</M>, and it&rsquo;s yes. How likely is the secret to be yes? And if you also know that the coin was yes?</>,
    hints: [<span key="1">Write the two weights for <M>T</M> being yes: with the secret, and without it.</span>, <span key="2">With the secret, the coin has to be no. Without it, the coin has to be yes. How likely is each?</span>],
    answer: r`0.2,\ \ 0`, verify: "0.2, 0",
    technique: "a fair coin hides everything",
    solution: (
      <>
        <MathBlock>{r`0.2 \cdot \tfrac12 = 0.1, \qquad 0.8 \cdot \tfrac12 = 0.4, \qquad P(S \mid T) = \frac{0.1}{0.5} = 0.2.`}</MathBlock>
        <p>The message has told you nothing at all. But if the coin was yes and the message is yes, the secret must be no: 0.</p>
        <p><strong>Check:</strong> the same happens for any chance of <M>S</M>, because the coin contributes the same <M>{r`\tfrac12`}</M> to both weights. That&rsquo;s how a perfect secret code works. The message is worthless without the key, and with the key it says everything.</p>
      </>
    ),
  },
];
