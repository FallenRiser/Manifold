import { Solve } from "@/components/Solve";
import { M } from "@/components/Math";
import { opts } from "@/components/opts";
import { FactorTable, NetDraw, NetTables, SideBySide } from "@/components/netDraw";
import type { Problem } from "@/components/Practice";

// Practice set for search-and-reasoning/variable-elimination. Recomputed in scripts/alg_cases/velim.py, from the tables as drawn.
const r = String.raw;

export const SUMMING_PROBLEMS: Problem[] = [
  {
    id: "ve-a1", band: 1,
    statement: <>
      Multiply the two tables, and sum out <M>B</M>. What&rsquo;s left for <M>A</M> yes, and for <M>A</M> no?
      <SideBySide>
        <FactorTable of="AB: .2 .8 .5 .5" name="f" />
        <FactorTable of="B: 3 1" name="g" />
      </SideBySide>
    </>,
    answer: r`1.4,\ \ 2`, verify: "1.4, 2",
    solution: (
      <Solve
        idea={<>Multiply: each row of <M>{r`f`}</M> gets the number of <M>{r`g`}</M> that fits its B. <strong>Sum out</strong> B: for each A, add the row with B yes and the row with B no. What’s left is a table about A alone.</>}
        steps={[
          { do: <>A yes: the rows 0.2 (B yes) and 0.8 (B no).</>, math: r`0.2 \cdot 3 + 0.8 \cdot 1 = 0.6 + 0.8 = 1.4` },
          { do: <>For A no, the rows of B are 0.5 and 0.5. Multiply and add in the same way.</>, math: r`0.5 \cdot 3 + 0.5 \cdot 1 = 1.5 + 0.5 = 2` },
        ]}
        check={<>Each answer is a weighted mean of 3 and 1, so it must lie between them. The two numbers don’t add up to 1, and they don’t have to: they’re only a step on the way.</>}
      />
    ),
  },
  {
    id: "ve-a2", band: 1,
    statement: <>All variables are yes or no. There are four tables, about <M>AB</M>, <M>BCD</M>, <M>DE</M> and <M>BF</M>. You sum out <M>B</M>. How many rows does the table have that you build for it? And how many are left after adding up?</>,
    answer: r`32,\ \ 16`, verify: "32, 16",
    solution: (
      <Solve
        idea={<>To sum out B, first collect <strong>all</strong> tables that mention B, and multiply them. The new table is about every letter that appears in them. After adding up, B itself is gone, and the table is half as long.</>}
        steps={[
          { do: <>With B: the tables about AB, BCD and BF. The letters are A, B, C, D and F.</>, math: r`2^5 = 32` },
          { do: <>Adding up over B removes one letter. So half of the rows are left.</>, math: r`2^4 = 16` },
        ]}
        check={<>The table about DE isn’t touched, because it doesn’t mention B. So the cost depends on the <strong>neighbours</strong> of B, not on the size of the whole network.</>}
      />
    ),
  },
  {
    id: "ve-a3", band: 1, many: true,
    statement: <>
      You want <M>{r`P(B \mid E)`}</M>. Which variables can be crossed out at once?
      <NetDraw net="A; B|A; C|A; D|B; E|C; F|D; G|DE" rows=". A . / B . C / D . E / F G ." label="A points at B and C, B at D, C at E, D at F and G, E at G" />
    </>,
    options: opts(<M>A</M>, <M>D</M>, <M>F</M>, <M>G</M>),
    verify: "B, C, D",
    solution: (
      <Solve
        idea={<>Before you calculate, cross out what can’t matter: variables that aren’t asked about, haven’t been seen, and lie <strong>only below</strong> the interesting ones. Their tables add up to 1. Keep the question, what’s seen, and everything above them.</>}
        steps={[
          { do: <>Keep B and E. Above E is C, and above B and C is A. So keep A, B, C and E.</> },
        ]}
        choices={[
          <>It lies above both and connects them. Without it there’d be no answer.</>,
          <>D lies below B. Nobody asks about it, and neither it nor anything below it is seen. So its table adds up to 1 and drops out.</>,
          <>F lies below D, and nobody has seen it. An unseen variable with nothing below it that’s seen adds up to 1, so you can cross it out at once.</>,
          <>G lies below D and E. It isn’t asked about and hasn’t been seen, and there’s nothing below it. So it drops out at once.</>,
        ]}
        right="B, C, D"
        check={<>Cross them out from the bottom: F and G have no children. Once they’re gone, neither has D. If G had been <strong>seen</strong>, it would be different: then D and G would have to stay.</>}
      />
    ),
  },
  {
    id: "ve-a4", band: 1,
    statement: <>
      A chain from <M>A</M> over <M>B</M> to <M>C</M>. Sum out <M>A</M> first: how likely is <M>B</M>? Then sum out <M>B</M>: how likely is <M>C</M>?
      <NetTables net="A: .5; B|A: .6 .2; C|B: .9 .3" />
    </>,
    answer: r`0.4,\ \ 0.54`, verify: "0.4, 0.54",
    solution: (
      <Solve
        idea={<>Go along the chain. For each variable: the chance with the predecessor yes, plus the chance with the predecessor no. Summing out A leaves a table about B, summing out B one about C.</>}
        steps={[
          { do: <>B can be yes with A and without A. Add both ways.</>, math: r`0.5 \cdot 0.6 + 0.5 \cdot 0.2 = 0.3 + 0.1 = 0.4` },
          { do: <>C. Now B yes has 0.4 and B no has 0.6.</>, math: r`0.4 \cdot 0.9 + 0.6 \cdot 0.3 = 0.36 + 0.18 = 0.54` },
        ]}
        check={<>C must lie between 0.3 and 0.9, and nearer to 0.3, because B is no more often than yes. 0.54 is a little below the middle, 0.6. Fine.</>}
      />
    ),
  },
  {
    id: "ve-a5", band: 1, many: true,
    statement: <>Which are true about variable elimination?</>,
    options: opts(<>It gives the exact chance, up to rounding.</>, <>Two different orders can give two different chances.</>, <>The numbers in the tables on the way don&rsquo;t have to add up to 1.</>, <>Two different orders can need very different amounts of memory.</>),
    verify: "A, C, D",
    solution: (
      <Solve
        idea={<>Variable elimination adds up the same finite sum in a clever <strong>order</strong>. The order of adding never changes a sum. So the result is fixed, and only the size of the tables on the way changes.</>}
        choices={[
          <>The method only multiplies and adds the numbers from the tables, in a clever order. Nothing is drawn at random and nothing is estimated. So the result is exact, apart from rounding.</>,
          <>The order only decides how large the tables get on the way. The sum itself is always the same, so the chance is too.</>,
          <>On the way there are products and partial sums. They aren’t chances yet. Only at the end do you divide, so that everything adds up to 1.</>,
          <>With the four patients in the lab, the largest table had 4 rows in one order and 32 in another.</>,
        ]}
        right="A, C, D"
        check={<>So the art lies only in choosing the order. A good rule of thumb: take next the variable with the fewest neighbours.</>}
      />
    ),
  },
  {
    id: "ve-b1", band: 2,
    statement: <>
      A chain from <M>A</M> over <M>B</M> to <M>C</M>, and <M>C</M> is seen: yes. Sum out <M>B</M>. Which two numbers are left, for <M>A</M> yes and <M>A</M> no? And how likely is <M>A</M> now?
      <NetTables net="A: .3; B|A: .8 .4; C|B: .5 .25" />
    </>,
    answer: r`0.45,\ \ 0.35,\ \ \tfrac{27}{76}`, verify: "0.45, 0.35, 27/76",
    solution: (
      <Solve
        idea={<>C is <strong>seen</strong>, so only its rows for yes matter. That leaves a small table about B: 0.5 and 0.25. Multiply it into the table of B and sum out B. What’s left says how well each A explains the C you’ve seen.</>}
        steps={[
          { do: <>For A yes: B yes or B no, each time multiplied by the chance of C.</>, math: r`0.8 \cdot 0.5 + 0.2 \cdot 0.25 = 0.4 + 0.05 = 0.45` },
          { do: <>For A no, in the same way.</>, math: r`0.4 \cdot 0.5 + 0.6 \cdot 0.25 = 0.2 + 0.15 = 0.35` },
          { do: <>Now the table of A itself: 0.3 and 0.7.</>, math: r`0.3 \cdot 0.45 = 0.135, \qquad 0.7 \cdot 0.35 = 0.245` },
          { do: <>Divide by the sum, so that the two chances make 1.</>, math: r`\frac{0.135}{0.135 + 0.245} = \frac{0.135}{0.38} = \frac{27}{76} \approx 0.355` },
        ]}
        check={<>It rose only a little, from 0.3. That fits: C is a weak sign of A, 0.45 against 0.35. And 0.38 is the chance of seeing C at all.</>}
      />
    ),
  },
  {
    id: "ve-b2", band: 2,
    statement: <>A hidden cause <M>F</M> has six yes/no results, and each result has its own test, which has been seen. You want the chance of the first result. How many rows does the first table have if you begin with <M>F</M>? And if you begin with the other five results and take <M>F</M> last, how many rows do you build in total?</>,
    answer: r`128,\ \ 24`, verify: "128, 24",
    solution: (
      <Solve
        idea={<>How large a table becomes depends on how many variables stand together with the one you sum out. F stands with <strong>all</strong> results. Each result stands only with F. So the order makes a big difference.</>}
        steps={[
          { do: <>Begin with F: a table about F and all six results. (The seen tests are only small tables about their own result.)</>, math: r`2^7 = 128` },
          { do: <>Begin with the other five results: each stands only with F, so <M>{r`2^2 = 4`}</M> rows each. Then F stands only with the first result: 4 more.</>, math: r`5 \cdot 4 + 4 = 24` },
        ]}
        check={<>With ten results it would be <M>{r`2^{11} = 2048`}</M> against <M>{r`9 \cdot 4 + 4 = 40`}</M>. One grows by doubling, the other by adding 4. So never begin with the variable in the middle.</>}
      />
    ),
  },
  {
    id: "ve-b3", band: 2,
    statement: <>Four variables with <em>three</em> values each. The tables are about <M>AB</M>, <M>BC</M>, <M>CD</M> and <M>DA</M>, a closed ring. You want <M>D</M> and sum out <M>A</M>, <M>B</M> and <M>C</M> in this order. How many rows does the first table have? And all three together?</>,
    answer: r`27,\ \ 63`, verify: "27, 63",
    solution: (
      <Solve
        idea={<>With three values for each variable, a table about <M>{r`k`}</M> variables has <M>{r`3^k`}</M> rows. In a ring everybody has two neighbours. Follow which letters stand together at each step.</>}
        steps={[
          { do: <>A stands with B and D.</>, math: r`3^3 = 27`, why: <>What’s left is a table about B and D.</> },
          { do: <>Now B stands together with C and D. Three letters with three values each:</>, math: r`3^3 = 27` },
          { do: <>C has only D left as a neighbour.</>, math: r`3^2 = 9` },
          { do: <>Add the rows of all three tables.</>, math: r`27 + 27 + 9 = 63` },
        ]}
        check={<>The full table about all four variables would have <M>{r`3^4 = 81`}</M> rows. And no order does better on the first step, since everybody in a ring has two neighbours.</>}
      />
    ),
  },
  {
    id: "ve-b4", band: 2, many: true,
    statement: <>
      You want <M>C</M>, and nothing is seen. Which orders never build a table with more than 4 rows?
      <NetDraw net="A; B|A; C|B; D|C; E|D" rows="A . B . C . D . E" gap={36} tone={(v) => (v === "C" ? "warm" : undefined)} label="a chain from A to E" />
    </>,
    options: opts(<><M>A</M>, <M>B</M>, <M>E</M>, <M>D</M></>, <><M>E</M>, <M>A</M>, <M>D</M>, <M>B</M></>, <><M>B</M>, <M>A</M>, <M>E</M>, <M>D</M></>, <><M>D</M>, <M>E</M>, <M>A</M>, <M>B</M></>),
    verify: "A, B",
    solution: (
      <Solve
        idea={<>A table with 4 rows has two letters. So each variable may have only <strong>one</strong> neighbour when its turn comes. In a chain that means: always take an <strong>end</strong> of what’s left.</>}
        choices={[
          <>A is an end of the chain. When it’s gone, B is the end. On the other side E is an end, and then D. Each time there’s only one neighbour, so 4 rows.</>,
          <>E is an end, then A is one, then D, then B. So each variable has only one neighbour when its turn comes, and no table has more than 4 rows.</>,
          <>B comes first, and it stands between A and C. Its two tables are joined into one with A, B and C. Three letters make 8 rows, and that’s too many.</>,
          <>D comes first, and it stands between C and E. Before D can be summed out, its two tables must be joined into one with C, D and E. Three letters make 8 rows, and that’s more than 4.</>,
        ]}
        right="A, B"
        check={<>Better still: D and E lie below C, and nobody has seen them. So cross them out before you begin. Then only A and B are left to sum out.</>}
      />
    ),
  },
  {
    id: "ve-b5", band: 2,
    statement: <>A chain of six yes/no variables, and you want the chance that the <em>last</em> one is yes. If you go through all combinations of the first five and multiply six numbers each time, how many multiplications is that? And if you sum out from left to right, with a full table for each of the variables 2 to 5, and only the &ldquo;yes&rdquo; row for the last?</>,
    answer: r`160,\ \ 18`, verify: "160, 18",
    solution: (
      <Solve
        idea={<>Count the multiplications for both ways. All combinations: the number of cases doubles with every variable. Step by step along the chain: each step costs the same small amount.</>}
        steps={[
          { do: <>All combinations of the first five: 32 cases, and six numbers need 5 multiplications.</>, math: r`32 \cdot 5 = 160` },
          { do: <>Left to right: for each of the variables 2 to 5 there are two numbers to compute (yes and no), each with two products.</>, math: r`4 \cdot 4 = 16` },
          { do: <>The last one: only “yes”, so two products.</>, math: r`16 + 2 = 18` },
        ]}
        check={<>With one variable more: <M>{r`64 \cdot 6 = 384`}</M> against <M>{r`20 + 2 = 22`}</M>. One doubles, the other grows by 4. For 50 variables the first is hopeless and the second takes no time at all.</>}
      />
    ),
  },
  {
    id: "ve-b6", band: 2,
    statement: <>
      <M>X</M> and <M>Y</M> point at <M>Z</M>, and <M>Z</M> points at <M>T</M>, which is seen: yes. Sum out <M>Y</M>, then <M>Z</M>. Which numbers are left for <M>X</M> yes and <M>X</M> no, before you multiply by the table of <M>X</M>? And how likely is <M>X</M>?
      <NetTables net="X: .5; Y: .4; Z|XY: 1 .5 .5 0; T|Z: .8 .2" />
    </>,
    answer: r`0.62,\ \ 0.32,\ \ \tfrac{31}{47}`, verify: "0.62, 0.32, 31/47",
    solution: (
      <Solve
        idea={<>First sum out Y: that gives the chance of Z for each X. Then sum out Z with the seen T: only the rows for “T yes” matter. What’s left says how well each X explains T.</>}
        steps={[
          { do: <>Z, given X yes and X no. The rows of Z are: both 1, only X 0.5, only Y 0.5, neither 0.</>, math: r`0.4 \cdot 1 + 0.6 \cdot 0.5 = 0.7, \qquad 0.4 \cdot 0.5 + 0.6 \cdot 0 = 0.2` },
          { do: <>Now sum out Z, with the row “T is yes” of its table.</>, math: r`0.7 \cdot 0.8 + 0.3 \cdot 0.2 = 0.62, \qquad 0.2 \cdot 0.8 + 0.8 \cdot 0.2 = 0.32` },
          { do: <>X has one half for both, so that cancels.</>, math: r`\frac{0.62}{0.62 + 0.32} = \frac{0.62}{0.94} = \frac{31}{47} \approx 0.66` },
        ]}
        check={<>If Z itself had been seen, it would be <M>{r`\frac{0.7}{0.7 + 0.2} \approx 0.78`}</M>. T is only a sign of Z, so it moves X less: 0.66. That’s the right direction.</>}
      />
    ),
  },
  {
    id: "ve-b7", band: 2,
    statement: <>
      You want <M>F</M>. How many rows does the first table have if you begin with <M>A</M>? With <M>C</M>? With <M>D</M>?
      <NetDraw net="A; B; C|AB; D|C; E|CD; F|E" rows="A . B / . C . / D . E / . . F" label="A and B point at C, C at D and E, D at E, and E at F" />
    </>,
    answer: r`8,\ \ 32,\ \ 8`, verify: "8, 32, 8",
    solution: (
      <Solve
        idea={<>Count for each variable all letters that stand together with it in some table. The table of a child contains the child <strong>and all its parents</strong>. So parents of a common child are neighbours too, even without an arrow between them.</>}
        steps={[
          { do: <>The tables are about A, B, ABC, CD, CDE and EF.</> },
          { do: <>A stands in A and ABC: the letters A, B, C.</>, math: r`2^3 = 8` },
          { do: <>C stands in ABC, CD and CDE: A, B, C, D, E.</>, math: r`2^5 = 32` },
          { do: <>D stands in CD and CDE: C, D, E.</>, math: r`2^3 = 8` },
        ]}
        check={<>The mistake to avoid: looking only at the arrows. A has one arrow, to C, but also B as a neighbour, because they share the child C.</>}
      />
    ),
  },
  {
    id: "ve-b8", band: 2, many: true,
    statement: <>Which are true?</>,
    options: opts(<>Fixing a seen variable never makes a table larger.</>, <>If a variable is seen to be yes, its rows for &ldquo;no&rdquo; are set to 1.</>, <>Summing out a variable that has no children and hasn&rsquo;t been seen gives a table full of ones.</>, <>The total of the last table, before dividing, is the chance of what was seen.</>),
    verify: "A, C, D",
    solution: (
      <Solve
        idea={<>Go through the three operations: <strong>fixing</strong> what’s seen (rows are deleted), <strong>summing out</strong> (rows are added), and at the end <strong>dividing</strong> by the total.</>}
        choices={[
          <>Fixing a seen variable only crosses out the rows that don’t fit what was seen. Rows disappear, and none is added.</>,
          <>The rows for “no” didn’t happen. They’re deleted, or set to 0. With ones you’d count worlds that didn’t happen.</>,
          <>Such a variable stands only in its own table. For each combination of its parents, yes and no add up to 1.</>,
          <>The last table holds the chance of each answer <strong>together with</strong> what was seen. Their sum is the chance of what was seen.</>,
        ]}
        right="A, C, D"
        check={<>C is the reason why such variables can be crossed out before you start: multiplying by 1 changes nothing.</>}
      />
    ),
  },
  {
    id: "ve-c1", band: 3,
    statement: <>One cause <M>F</M> points at 20 yes/no results. You want the chance of the first result. How many rows does the largest table have, if you go about it cleverly and nothing is seen? And if the other 19 results are all seen?</>,
    hints: [<span key="1">Before you sum anything out, look at what can be crossed out or fixed.</span>, <span key="2">Which variables are left in the end, in each of the two cases?</span>],
    answer: r`4,\ \ 4`, verify: "4, 4",
    technique: "cross out, fix, and only then sum out",
    solution: (
      <Solve
        idea={<>Two clever moves. What lies below, unasked and unseen, can be crossed out. And a <strong>seen</strong> variable shrinks its table: only F is left in it. So in both cases F has hardly any company.</>}
        steps={[
          { do: <>Nothing seen: the other 19 results go. F and the first result are left.</>, math: r`2^2 = 4` },
          { do: <>The 19 are seen: each of their tables is now one about F alone. Summing out F, only the first result stands with it.</>, math: r`2^2 = 4` },
        ]}
        check={<>Without thinking, summing out F at the beginning would have built a table about 21 variables: <M>{r`2^{21}`}</M> rows, over two million. Same answer, different work.</>}
      />
    ),
  },
  {
    id: "ve-c2", band: 3,
    statement: <>
      Two chains run side by side, <M>{r`P_1 \to P_2 \to \dots \to P_{10}`}</M> and <M>{r`Q_1 \to Q_2 \to \dots \to Q_{10}`}</M>, and there&rsquo;s an arrow from each <M>{r`P_i`}</M> to <M>{r`Q_i`}</M>. All variables are yes or no. You want <M>{r`Q_{10}`}</M>, and sum out <M>{r`P_1, Q_1, P_2, Q_2`}</M> and so on. How many rows does the largest table have? And how many do you build in total?
    </>,
    hints: [<span key="1">Follow the first two steps. Which letters stand in the table that&rsquo;s left?</span>, <span key="2">After <M>{r`P_1`}</M>, a table about <M>{r`P_2`}</M> and <M>{r`Q_1`}</M> is left. The pattern repeats, and only the last step is smaller.</span>],
    answer: r`8,\ \ 148`, verify: "8, 148",
    technique: "a narrow graph stays cheap, however long it is",
    solution: (
      <Solve
        idea={<>Take the variables two by two from the left. At every step, look who stands together with the one that goes. The two chains are long, but they’re only <strong>two wide</strong>.</>}
        steps={[
          { do: <><M>{r`P_1`}</M> stands with <M>{r`P_2`}</M> and <M>{r`Q_1`}</M>.</>, math: r`2^3 = 8` },
          { do: <>Then <M>{r`Q_1`}</M> stands with <M>{r`P_2`}</M> and <M>{r`Q_2`}</M>: 8 again. And so it goes on: always two neighbours.</> },
          { do: <>The last to go is <M>{r`P_{10}`}</M>, with only <M>{r`Q_{10}`}</M> left: 4 rows. In all, 19 variables are summed out: 18 with 8 rows and one with 4.</>, math: r`18 \cdot 8 + 4 = 148` },
          { do: <>So no table on the way has more than</>, math: r`8` },
        ]}
        check={<>The direct sum has <M>{r`2^{19}`}</M> terms, more than half a million. So the <strong>width</strong> of the graph decides the cost, not its length. With three chains side by side the tables would have 16 rows.</>}
      />
    ),
  },
  {
    id: "ve-c3", band: 3,
    statement: <>A machine works or doesn&rsquo;t, day after day. If it works, it works the next day with a chance of 0.9. If it doesn&rsquo;t, it&rsquo;s repaired by the next day with a chance of 0.3. On day 1, it works with a chance of 0.25. How likely is it to work on day 5? And after a very long time?</>,
    hints: [<span key="1">Each step takes the chance <M>p</M> to <M>{r`0.9p + 0.3(1 - p)`}</M>. Which <M>p</M> doesn&rsquo;t change?</span>, <span key="2">Follow the <em>distance</em> from that value. It&rsquo;s multiplied by the same number each day.</span>],
    answer: r`0.6852,\ \ 0.75`, verify: "0.6852, 0.75",
    technique: "one step is a matrix, so follow the distance to its fixed point",
    solution: (
      <Solve
        idea={<>Turn one day into a formula: if it works with the chance <M>{r`p`}</M> today, what’s the chance tomorrow? Then look for the value that <strong>doesn’t change</strong>. The distance from it shrinks by the same factor every day.</>}
        steps={[
          { do: <>It works tomorrow if it works today and holds, or doesn’t work and is repaired.</>, math: r`0.9p + 0.3(1 - p) = 0.3 + 0.6p` },
          { do: <>In the long run the chance no longer changes. So today and tomorrow are equal.</>, math: r`p = 0.3 + 0.6p \quad\Rightarrow\quad 0.4p = 0.3 \quad\Rightarrow\quad p = 0.75` },
          { do: <>On day 1 the distance is <M>{r`0.25 - 0.75 = -0.5`}</M>. Each of the 4 days multiplies it by 0.6.</>, math: r`0.75 - 0.5 \cdot 0.6^4 = 0.75 - 0.5 \cdot 0.1296 = 0.6852` },
          { do: <>After a very long time the distance is gone.</>, math: r`0.75` },
        ]}
        check={<>Step by step: 0.25, 0.45, 0.57, 0.642, 0.6852. And 0.6 is the second eigenvalue of the matrix with the rows 0.9, 0.1 and 0.3, 0.7. The first one is 1, and it belongs to the 0.75.</>}
      />
    ),
  },
  {
    id: "ve-c4", band: 3,
    statement: <>Ten yes/no causes all point at one yes/no result. How many numbers does the table of the result have, if you write down the rows for yes <em>and</em> for no? Now the result is seen, and you want the first cause. How many rows does the first table have that you build, whichever cause you sum out?</>,
    hints: [<span key="1">How many letters does the table of the result have?</span>, <span key="2">After fixing the result, one table still contains all ten causes. Can any order avoid it?</span>],
    answer: r`2048,\ \ 1024`, verify: "2048, 1024",
    technique: "a table is never smaller than one family",
    solution: (
      <Solve
        idea={<>The table of the result is about all ten causes and the result itself: 11 variables. Fixing the seen result halves it. After that, every cause stands in this one large table.</>}
        steps={[
          { do: <>The whole table, with yes and no.</>, math: r`2^{11} = 2048` },
          { do: <>The result is fixed: ten causes are left, whichever you take first.</>, math: r`2^{10} = 1024` },
        ]}
        check={<>No order helps here, because all ten hang together from the start. But if the result is something simple, such as “at least one of them”, use that: one minus the chance of none is a single product of ten numbers.</>}
      />
    ),
  },
];
