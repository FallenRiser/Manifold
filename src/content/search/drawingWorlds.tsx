import { Solve } from "@/components/Solve";
import { M, MathBlock } from "@/components/Math";
import { opts } from "@/components/opts";
import { NetTables } from "@/components/netDraw";
import type { Problem } from "@/components/Practice";

// Practice set for search-and-reasoning/inference-by-sampling. Recomputed in scripts/alg_cases/gibbs.py, from the tables as drawn.
const r = String.raw;

export const SAMPLING_PROBLEMS: Problem[] = [
  {
    id: "gs-a1", band: 1,
    statement: <>
      A chain from <M>A</M> over <M>B</M> to <M>C</M>. The random numbers are 0.61, 0.35 and 0.52, in this order. Which values come out? Write 1 for yes and 0 for no.
      <NetTables net="A: .5; B|A: .2 .7; C|B: .9 .4" />
    </>,
    answer: r`0,\ 1,\ 1`, verify: "0, 1, 1",
    solution: (
      <Solve
        idea={<>To draw a random case, go from top to bottom. For each variable find the <strong>row</strong> of its table that fits the values drawn so far. If the random number is <strong>below</strong> the chance in that row, the variable is yes. Otherwise no.</>}
        steps={[
          { do: <>A has the chance 0.5. The number is 0.61, not below.</>, math: r`A = 0` },
          { do: <>A is no, so B uses its row for no: 0.7. The number 0.35 is below.</>, math: r`B = 1` },
          { do: <>B is yes, so C uses its row for yes: 0.9. The number 0.52 is below.</>, math: r`C = 1` },
        ]}
        check={<>With the wrong row for B, 0.2, you’d get no, since 0.35 isn’t below 0.2. So the order matters: each roll decides which row the next one uses. In these tables the row for yes comes first.</>}
      />
    ),
  },
  {
    id: "gs-a2", band: 1,
    statement: <>What you&rsquo;ve seen has a chance of 0.035. You draw 2,000 times and throw away what doesn&rsquo;t fit. How many draws are left, on average? Suppose that&rsquo;s exactly what happens, and <M>X</M> is yes in 42 of them. What&rsquo;s your estimate for <M>X</M>?</>,
    answer: r`70,\ \ 0.6`, verify: "70, 0.6",
    solution: (
      <Solve
        idea={<><strong>Rejection</strong>: draw complete cases, and throw away those that don’t fit what you’ve seen. Among the ones that are left, count. The share is your estimate. The trouble: if what you’ve seen is rare, hardly any are left.</>}
        steps={[
          { do: <>Multiply the number of draws by the chance that one fits.</>, math: r`2000 \cdot 0.035 = 70` },
          { do: <>Of the draws that are left, take the share with X yes.</>, math: r`\frac{42}{70} = 0.6` },
        ]}
        check={<>1,930 draws were made for nothing. And with 70 draws the standard error is <M>{r`\sqrt{0.6 \cdot 0.4/70} \approx 0.06`}</M>. So the true chance may well be 0.55 or 0.65.</>}
      />
    ),
  },
  {
    id: "gs-a3", band: 1, many: true,
    statement: <>Which are true?</>,
    options: opts(<>Likelihood weighting uses every draw, though not equally.</>, <>Rejection keeps more draws, the more facts have been seen.</>, <>In Gibbs sampling, one draw is similar to the one before.</>, <>If you count shares, four times as many draws halve the standard error.</>),
    verify: "A, C, D",
    solution: (
      <Solve
        idea={<>Three methods. <strong>Rejection</strong> draws freely and throws away. <strong>Likelihood weighting</strong> fixes what’s seen and gives each draw a weight. <strong>Gibbs</strong> starts somewhere and rolls one variable at a time. The error of all of them shrinks with the square root of the number of draws.</>}
        choices={[
          <>What’s seen is set, so every draw fits. But the weights differ.</>,
          <>The wrong way round: each further fact has to fit too, so fewer survive.</>,
          <>Each step draws only one variable again and leaves all the others as they were. So two neighbouring draws are almost the same.</>,
          <>The error has <M>{r`\sqrt N`}</M> below the line. Four times <M>{r`N`}</M>, twice the root.</>,
        ]}
        right="A, C, D"
        check={<>A and C name the prices of these two methods: unequal weights in one, draws that hang together in the other. So 1,000 draws may be worth far fewer than 1,000.</>}
      />
    ),
  },
  {
    id: "gs-a4", band: 1,
    statement: <>
      <M>E</M> has been seen: yes. Four draws with likelihood weighting gave <M>X</M> yes, no, no, no. What&rsquo;s the total weight? And the estimate for <M>X</M>?
      <NetTables net="X: .4; E|X: .9 .3" />
    </>,
    answer: r`1.8,\ \ 0.5`, verify: "1.8, 0.5",
    solution: (
      <Solve
        idea={<>In <strong>likelihood weighting</strong> you draw only what you haven’t seen, here X. What you have seen, E, is fixed. In return each draw gets a <strong>weight</strong>: how likely E is with this X. The estimate is the weight with X yes, divided by all the weight.</>}
        steps={[
          { do: <>One draw with yes (weight 0.9), three with no (weight 0.3 each).</>, math: r`0.9 + 0.3 + 0.3 + 0.3 = 1.8` },
          { do: <>Divide the weight with yes by all the weight.</>, math: r`\frac{0.9}{1.8} = 0.5` },
        ]}
        check={<>Only one draw in four had X, but it weighs three times as much as each of the others. The exact answer is <M>{r`\frac{0.4 \cdot 0.9}{0.4 \cdot 0.9 + 0.6 \cdot 0.3} = \frac{0.36}{0.54} = \frac23`}</M>. Four draws aren’t many.</>}
      />
    ),
  },
  {
    id: "gs-a5", band: 1,
    statement: <>A chance is about 0.2. You estimate it as a share of 1,600 draws. What&rsquo;s the standard error? And how many draws do you need for half of that error?</>,
    answer: r`0.01,\ \ 6400`, verify: "0.01, 6400",
    solution: (
      <Solve
        idea={<>A share <M>{r`p`}</M> from <M>{r`N`}</M> independent draws has the <strong>standard error</strong> <M>{r`\sqrt{p(1 - p)/N}`}</M>. That’s how far the estimate typically lies from the truth. The number of draws stands under a root.</>}
        steps={[
          { do: <>The standard error of a share is <M>{r`\sqrt{\frac{p(1 - p)}{n}}`}</M>. Put the numbers in.</>, math: r`\sqrt{\frac{0.2 \cdot 0.8}{1600}} = \frac{\sqrt{0.16}}{40} = \frac{0.4}{40} = 0.01` },
          { do: <>Half the error needs a root twice as large, so four times the draws.</>, math: r`4 \cdot 1600 = 6400` },
        ]}
        check={<><M>{r`\sqrt{6400} = 80`}</M>, and <M>{r`0.4/80 = 0.005`}</M>. One more digit of accuracy (a tenth of the error) would cost 100 times as many draws.</>}
      />
    ),
  },
  {
    id: "gs-b1", band: 2,
    statement: <>You&rsquo;ve seen eight facts. Each fits with a chance of <M>{r`\tfrac12`}</M>, given that the ones before it fit. How many of 51,200 draws survive rejection, on average? How many would you have to draw so that 1,000 survive?</>,
    answer: r`200,\ \ 256000`, verify: "200, 256000",
    solution: (
      <Solve
        idea={<>A draw survives rejection only if <strong>all</strong> eight facts fit. The chances multiply. The number of survivors is the number of draws times this product.</>}
        steps={[
          { do: <>All eight facts have to fit. So multiply the half eight times.</>, math: r`\left(\frac12\right)^8 = \frac{1}{256}` },
          { do: <>So one draw in 256 survives.</>, math: r`\frac{51200}{256} = 200` },
          { do: <>For 1,000 survivors, you need 256 times as many draws.</>, math: r`1000 \cdot 256 = 256000` },
        ]}
        check={<>Five times as many survivors take five times as many draws: <M>{r`5 \cdot 51200 = 256000`}</M>. Each further fact doubles the bill. With 20 facts you’d need a million draws for one survivor.</>}
      />
    ),
  },
  {
    id: "gs-b2", band: 2, many: true,
    statement: <>You use likelihood weighting. In which cases do <em>all</em> draws get the same weight, whatever the tables say?</>,
    options: opts(<>Nothing has been seen.</>, <>The only seen variable has no parents.</>, <>The only seen variable has no children, and one unseen parent.</>, <>Two variables have been seen, and one is the only parent of the other. The parent has no parents itself.</>),
    verify: "A, B, D",
    solution: (
      <Solve
        idea={<>The weight of a draw is the product, over all <strong>seen</strong> variables, of “chance of what was seen, given its parents”. It’s the same for all draws if nothing in this product depends on something that was <strong>rolled</strong>.</>}
        choices={[
          <>The weight is a product with one factor for each seen variable. If nothing is seen, there are no factors, and every draw has the weight 1.</>,
          <>The factor is the chance of what was seen, given its parents. Without parents, it’s one fixed number from the table, so it’s the same for every draw.</>,
          <>It has a parent that was rolled. So the weight changes with the roll.</>,
          <>The upper one gives a fixed number. The lower one’s parent is seen, so it’s always the same row too.</>,
        ]}
        right="A, B, D"
        check={<>With equal weights, the draws come straight from the right distribution. So the method is at its best when what you’ve seen stands <strong>at the top</strong> of the network, and at its worst when it stands at the bottom.</>}
      />
    ),
  },
  {
    id: "gs-b3", band: 2,
    statement: <>
      <M>A</M> points at <M>B</M> and at <M>C</M>. In a Gibbs step, <M>A</M> is rolled again. With which chance does it become yes, if <M>B</M> is yes and <M>C</M> is no? And if both are yes?
      <NetTables net="A: .4; B|A: .5 .1; C|A: .25 .75" />
    </>,
    answer: r`\tfrac{10}{11},\ \ \tfrac{10}{19}`, verify: "10/11, 10/19",
    solution: (
      <Solve
        idea={<>In a <strong>Gibbs step</strong> you roll one variable again, given all others. For A that means: its own chance, times how well its children fit. Work this out for A yes and for A no, and divide by the sum.</>}
        steps={[
          { do: <>B yes and C no. For A yes and for A no.</>, math: r`0.4 \cdot 0.5 \cdot 0.75 = 0.15, \qquad 0.6 \cdot 0.1 \cdot 0.25 = 0.015`, why: <><MathBlock tight>{r`\frac{0.15}{0.15 + 0.015} = \frac{10}{11}`}</MathBlock></> },
          { do: <>Both are yes. Again work out the weight for A yes and for A no, and divide.</>, math: r`0.4 \cdot 0.5 \cdot 0.25 = 0.05, \qquad 0.6 \cdot 0.1 \cdot 0.75 = 0.045`, why: <><MathBlock tight>{r`\frac{0.05}{0.05 + 0.045} = \frac{10}{19}`}</MathBlock></> },
        ]}
        check={<>In words: B being yes speaks 5 to 1 for A. C being no speaks 3 to 1 for it, and C being yes 3 to 1 against it. Starting from 2 to 3: <M>{r`\frac23 \cdot 5 \cdot 3 = 10`}</M> to 1, and <M>{r`\frac23 \cdot 5 \cdot \frac13 = \frac{10}{9}`}</M> to 1. It fits.</>}
      />
    ),
  },
  {
    id: "gs-b4", band: 2,
    statement: <>Two yes/no variables <M>X</M> and <M>Y</M> have the joint chances 0.4 (both yes), 0.1 (only <M>X</M>), 0.1 (only <M>Y</M>) and 0.4 (both no). Right now both are yes. A Gibbs round rolls <M>X</M> given <M>Y</M>, and then <M>Y</M> given the new <M>X</M>. How likely is it that both are yes afterwards? And both no?</>,
    answer: r`0.64,\ \ 0.16`, verify: "0.64, 0.16",
    solution: (
      <Solve
        idea={<>First find the two rules for rolling: the chance of X, given Y, from the joint numbers. Then follow the two rolls one after the other, along the branches.</>}
        steps={[
          { do: <>Given that Y is yes: X is yes with</>, math: r`\frac{0.4}{0.4 + 0.1} = 0.8`, why: <>The table is symmetric, so in every case the rolled variable agrees with the other one with 0.8.</> },
          { do: <>Start: Y is yes. Both yes afterwards: X agrees with Y, and then Y agrees with X.</>, math: r`0.8 \cdot 0.8 = 0.64` },
          { do: <>Both no: X disagrees, and then Y agrees with the new X.</>, math: r`0.2 \cdot 0.8 = 0.16` },
        ]}
        check={<>In the long run both should be 0.4. After one round it’s 0.64 against 0.16: the walk still remembers where it came from. After more rounds the two come together.</>}
      />
    ),
  },
  {
    id: "gs-b5", band: 2, many: true,
    statement: <>Which are true about Gibbs sampling?</>,
    options: opts(<>You&rsquo;ve seen for certain that an even number of three lamps is on. Then rolling one lamp at a time never leaves the starting position.</>, <>If every number in the tables lies strictly between 0 and 1, every possible morning can be reached.</>, <>If every number in the tables lies strictly between 0 and 1, the share in the long run still depends on the start.</>, <>The first draws are often left out because they depend on the start.</>),
    verify: "A, B, D",
    solution: (
      <Solve
        idea={<>A Gibbs walk changes one variable at a time. It works if it can get <strong>everywhere</strong> that’s possible. Then it forgets its start in the long run. If some steps have the chance 0, it may be locked in.</>}
        choices={[
          <>Change one lamp of three, and the number that’s on becomes odd. That’s impossible, so every lamp must stay.</>,
          <>Each variable can take either value in every step. So in a few steps you can go anywhere.</>,
          <>No: if everything can be reached, the start is forgotten.</>,
          <>The first draws still remember where the walk began. So they’re thrown away. That’s called the <strong>burn-in</strong>.</>,
        ]}
        right="A, B, D"
        check={<>A shows what the condition in B and C is good for. To get from “lamps 1 and 2” to “lamps 2 and 3” you’d have to change two lamps at once, and the walk never does that.</>}
      />
    ),
  },
  {
    id: "gs-b6", band: 2,
    statement: <>
      <M>A</M> points at <M>B</M>, and both point at <M>C</M>. You&rsquo;ve seen that <M>B</M> and <M>C</M> are yes. What does a draw weigh if <M>A</M> is yes? And if <M>A</M> is no? In 10 draws, <M>A</M> was yes five times. What&rsquo;s the estimate?
      <NetTables net="A: .6; B|A: .5 .2; C|AB: .9 .6 .4 .1" />
    </>,
    answer: r`0.45,\ \ 0.08,\ \ \tfrac{45}{53}`, verify: "0.45, 0.08, 45/53",
    solution: (
      <Solve
        idea={<>Seen are B and C, so only A is rolled. The weight is the chance of B, given A, times the chance of C, given A and B. The estimate is the weight of the draws with A, divided by all the weight.</>}
        steps={[
          { do: <>A yes: B’s row for yes, and C’s row for both yes.</>, math: r`0.5 \cdot 0.9 = 0.45` },
          { do: <>A no: B’s row for no, and C’s row for A no and B yes.</>, math: r`0.2 \cdot 0.4 = 0.08` },
          { do: <>Five draws of each kind. The 5 cancels.</>, math: r`\frac{5 \cdot 0.45}{5 \cdot 0.45 + 5 \cdot 0.08} = \frac{0.45}{0.53} = \frac{45}{53} \approx 0.85` },
        ]}
        check={<>The table of A isn’t part of the weight. It has already done its work, by deciding how <strong>often</strong> A comes up. On average that would be 6 of 10, and then you’d get the exact answer: <M>{r`\frac{2.7}{2.7 + 0.32} \approx 0.89`}</M>.</>}
      />
    ),
  },
  {
    id: "gs-b7", band: 2,
    statement: <>What you&rsquo;ve seen has a chance of 0.04. How many draws does it take on average until the first one fits? And how likely is it that after 25 draws <em>none</em> has fitted? Give two decimals.</>,
    answer: r`25,\ \ 0.36`, verify: "25, 0.36",
    solution: (
      <Solve
        idea={<>Each draw fits with the chance 0.04, independently. Waiting for the first success takes <M>{r`1/p`}</M> draws on average. And “none in 25” means 25 failures in a row, so multiply.</>}
        steps={[
          { do: <>With the chance <M>{r`p`}</M> for each draw, you wait <M>{r`\frac1p`}</M> draws on average.</>, math: r`\frac{1}{0.04} = 25` },
          { do: <>A single draw doesn’t fit with 0.96. All 25 don’t:</>, math: r`0.96^{25} \approx 0.36` },
        ]}
        check={<>That’s close to <M>{r`e^{-1} \approx 0.37`}</M>, as always when you wait exactly the average time for something rare. So in more than one of three cases you still stand there empty-handed.</>}
      />
    ),
  },
  {
    id: "gs-b8", band: 2,
    statement: <>Ten weighted draws: one has the weight 0.9, and the other nine have 0.1 each. How many equal draws are they worth, by the measure <M>{r`(\sum w)^2 / \sum w^2`}</M>? And how many are ten draws worth that all weigh 0.1?</>,
    answer: r`3.6,\ \ 10`, verify: "3.6, 10",
    solution: (
      <Solve
        idea={<>Draws with very unequal weights are worth less than their number, because a few heavy ones decide everything. The measure <M>{r`(\sum w)^2/\sum w^2`}</M> says <strong>how many equal draws</strong> they’re worth.</>}
        steps={[
          { do: <>The sum, and the sum of the squares.</>, math: r`\sum w = 0.9 + 9 \cdot 0.1 = 1.8, \qquad \sum w^2 = 0.81 + 9 \cdot 0.01 = 0.9` },
          { do: <>Square the sum, and divide by the sum of the squares.</>, math: r`\frac{1.8^2}{0.9} = \frac{3.24}{0.9} = 3.6` },
          { do: <>With ten equal weights, the measure gives exactly 10, as it should.</>, math: r`\frac{(10 \cdot 0.1)^2}{10 \cdot 0.01} = \frac{1}{0.1} = 10` },
        ]}
        check={<>The size of the weights cancels: with ten times 0.5 you’d get 10 as well. Only the <strong>differences</strong> count. For rejection the weights are 0 and 1, and the measure gives exactly the number of kept draws.</>}
      />
    ),
  },
  {
    id: "gs-c1", band: 3,
    statement: <>You need 2,000 kept draws for a chance of about 0.5, and you got them from 50,000. Now another fact is seen. Given the earlier ones, it has a chance of 0.1, and it moves the chance you&rsquo;re after to about 0.2. How many kept draws give the same standard error as before? And how many draws is that in total?</>,
    hints: [<span key="1">Two things change: the spread of a single draw, and the share that survives. Take them one at a time.</span>, <span key="2">The kept number must be proportional to <M>{r`p(1 - p)`}</M>. And the survivors go from 1 in 25 to 1 in 250.</span>],
    answer: r`1280,\ \ 320000`, verify: "1280, 320000",
    technique: "the error sets the kept number, the seen facts set the waste",
    solution: (
      <Solve
        idea={<>The standard error is <M>{r`\sqrt{p(1 - p)/N}`}</M>. For the same error, <M>{r`N`}</M> must change in step with <M>{r`p(1 - p)`}</M>. Then ask how many draws it takes to <strong>keep</strong> that many.</>}
        steps={[
          { do: <>Before: <M>{r`p(1 - p) = 0.25`}</M> with 2,000 kept draws. Now it’s <M>{r`0.2 \cdot 0.8 = 0.16`}</M>.</>, math: r`2000 \cdot \frac{0.16}{0.25} = 1280` },
          { do: <>How likely is it that a draw fits? Before:</>, math: r`\frac{2000}{50000} = 0.04` },
          { do: <>Now one more fact has to fit.</>, math: r`0.04 \cdot 0.1 = 0.004` },
          { do: <>Divide the draws you must keep by the chance that a draw fits.</>, math: r`\frac{1280}{0.004} = 320000` },
        ]}
        check={<>Both errors: <M>{r`\sqrt{0.25/2000} \approx 0.011`}</M> and <M>{r`\sqrt{0.16/1280} \approx 0.011`}</M>. The question has become easier, and the search still more than six times as long.</>}
      />
    ),
  },
  {
    id: "gs-c2", band: 3,
    statement: <>
      Two yes/no variables. Both yes has the chance 0.45, both no as well, and the two mixed cases 0.05 each. You start with both yes. A round rolls <M>X</M> given <M>Y</M>, and then <M>Y</M> given <M>X</M>. After how many rounds is the chance that <M>X</M> is yes below 0.505 for the first time? And how many rounds does it take if the four chances are 0.3, 0.2, 0.2 and 0.3?
    </>,
    hints: [<span key="1">Follow the lead over one half. What does one roll do to it?</span>, <span key="2">If <M>Y</M> is yes with <M>{r`\tfrac12 + d`}</M>, and the two agree with 0.9, then <M>X</M> is yes with <M>{r`\tfrac12 + 0.8d`}</M>. In <M>n</M> rounds, <M>X</M> has seen <M>{r`2n - 1`}</M> such rolls.</span>],
    answer: r`11,\ \ 2`, verify: "11, 2",
    technique: "each roll shrinks the lead by the same factor",
    solution: (
      <Solve
        idea={<>Look at how far the chance of X is above a half: call it the <strong>lead</strong>. Each roll copies the other variable with a certain chance, and the opposite otherwise. So each roll multiplies the lead by the same factor.</>}
        steps={[
          { do: <>Given Y, X agrees with it with <M>{r`0.45/0.5 = 0.9`}</M>, and disagrees with 0.1. The factor is</>, math: r`0.9 - 0.1 = 0.8` },
          { do: <>At the start Y is yes for sure, so its lead is <M>{r`\frac12`}</M>. X is rolled once in round 1, and for each further round there are two rolls more. After <M>{r`n`}</M> rounds, the lead of X is</>, math: r`\frac12 \cdot 0.8^{2n - 1}` },
          { do: <>The lead has to fall below 0.005. Multiply both sides by 2, and the power has to be below 0.01.</>, math: r`0.8^{2n - 1} < 0.01` },
          { do: <>Try: <M>{r`0.8^{20} \approx 0.0115`}</M> and <M>{r`0.8^{21} \approx 0.0092`}</M>. So</>, math: r`2n - 1 \ge 21 \quad\Rightarrow\quad n = 11` },
          { do: <>In the second case they agree with <M>{r`0.3/0.5 = 0.6`}</M>. The factor is 0.2.</>, math: r`0.2^{2} = 0.04, \quad 0.2^3 = 0.008 \quad\Rightarrow\quad 2n - 1 \ge 3 \quad\Rightarrow\quad n = 2` },
        ]}
        check={<>The more strongly two variables hang together, the slower the walk. In the extreme case, 0.5 and 0.5 without any mixed cases, the factor would be 1, and the walk would never move.</>}
      />
    ),
  },
  {
    id: "gs-c3", band: 3, many: true,
    statement: <>Which are always true for likelihood weighting?</>,
    hints: [<span key="1">For the first, think about what the weights add up to over all possible draws.</span>, <span key="2">For the last, take the smallest case: a single draw. What&rsquo;s the estimate then?</span>],
    options: opts(<>The mean weight is an estimate of the chance of what you&rsquo;ve seen.</>, <>If all weights are equal, the plain share is the same as the weighted one.</>, <>A draw can&rsquo;t get the weight 0.</>, <>With a small number of draws, the estimate is right on average.</>),
    verify: "A, B",
    technique: "test a claim on a single draw",
    solution: (
      <Solve
        idea={<>The estimate is a <strong>quotient</strong>: weight with X, divided by all the weight. Top and bottom are each right on average. But a quotient of two such numbers needn’t be. Test with a single draw.</>}
        choices={[
          <>On average, a weight is the sum of all joint chances that agree with what’s seen. That’s the chance of what you’ve seen.</>,
          <>If every draw counts the same, that common weight stands on top and below and cancels. What’s left is “number with X, divided by the number of draws”.</>,
          <>If a table has a 0 for what you’ve seen, the weight is 0.</>,
          <>With one draw the weight cancels, and the estimate is just the value rolled. On average that’s the chance <strong>without</strong> what you’ve seen.</>,
        ]}
        right="A, B"
        check={<>With many draws the difference disappears. The words for it: the estimate is <strong>consistent</strong> (right in the end), but not <strong>unbiased</strong> (right on average for every size).</>}
      />
    ),
  },
  {
    id: "gs-c4", band: 3,
    statement: <>You throw points into a square at random, and count the share inside the largest circle that fits. Four times that share is an estimate of <M>π</M>. What&rsquo;s its standard error with 10,000 points, to two significant digits? And how many points do you need for one more correct digit, so for a tenth of that error?</>,
    hints: [<span key="1">The share itself is about <M>{r`\pi/4 \approx 0.785`}</M>. What&rsquo;s <em>its</em> standard error?</span>, <span key="2">Multiplying an estimate by 4 multiplies its error by 4. And a tenth of the error takes how many times the points?</span>],
    answer: r`0.016,\ \ 1000000`, verify: "0.016, 1000000",
    technique: "each further digit costs a hundred times as much",
    solution: (
      <Solve
        idea={<>The share of points in the circle estimates its area as a part of the square: <M>{r`\pi/4 \approx 0.785`}</M>. The estimate of <M>{r`\pi`}</M> is four times the share, so its error is four times as large as well.</>}
        steps={[
          { do: <>The standard error of the share.</>, math: r`\sqrt{\frac{0.785 \cdot 0.215}{10000}} \approx 0.0041` },
          { do: <>Four times the share has four times the error.</>, math: r`4 \cdot 0.0041 \approx 0.016` },
          { do: <>A tenth of the error needs 100 times as many points.</>, math: r`100 \cdot 10000 = 1000000` },
        ]}
        check={<>So with 10,000 points you’d typically get something like 3.13 or 3.16. For ten correct digits you’d need about <M>{r`10^{20}`}</M> points. Sampling is wonderful for a rough answer, and hopeless for an exact one.</>}
      />
    ),
  },
];
