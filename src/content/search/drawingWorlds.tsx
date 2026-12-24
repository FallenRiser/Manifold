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
      <>
        <p>0.61 isn&rsquo;t below 0.5: <M>A</M> is no. So <M>B</M> uses the row for no, 0.7, and 0.35 is below: yes. <M>C</M> uses the row for yes, 0.9, and 0.52 is below: yes.</p>
        <p><strong>Check:</strong> with the wrong row for <M>B</M>, 0.2, you&rsquo;d get no. The order matters, because each roll decides which row the next one uses.</p>
      </>
    ),
  },
  {
    id: "gs-a2", band: 1,
    statement: <>What you&rsquo;ve seen has a chance of 0.035. You draw 2,000 times and throw away what doesn&rsquo;t fit. How many draws are left, on average? Suppose that&rsquo;s exactly what happens, and <M>X</M> is yes in 42 of them. What&rsquo;s your estimate for <M>X</M>?</>,
    answer: r`70,\ \ 0.6`, verify: "70, 0.6",
    solution: (
      <>
        <MathBlock>{r`2000 \cdot 0.035 = 70, \qquad \frac{42}{70} = 0.6.`}</MathBlock>
        <p><strong>Check:</strong> 1,930 draws were made for nothing. With 70 draws, the standard error is <M>{r`\sqrt{0.6 \cdot 0.4 / 70} \approx 0.06`}</M>, so the estimate is rough.</p>
      </>
    ),
  },
  {
    id: "gs-a3", band: 1, many: true,
    statement: <>Which are true?</>,
    options: opts(<>Likelihood weighting uses every draw, though not equally.</>, <>Rejection keeps more draws, the more facts have been seen.</>, <>In Gibbs sampling, one draw is similar to the one before.</>, <>If you count shares, four times as many draws halve the standard error.</>),
    verify: "A, C, D",
    solution: (
      <>
        <p>A: seen variables are set, so every draw fits. C: only one variable is rolled again in each step. D: the error has <M>{r`\sqrt N`}</M> in the denominator.</p>
        <p><strong>B</strong> is the wrong way round. Each further fact has to fit too, so fewer draws survive.</p>
        <p><strong>Check:</strong> A and C are the prices of these methods. The first pays with unequal weights, the second with draws that hang together.</p>
      </>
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
      <>
        <MathBlock>{r`0.9 + 0.3 + 0.3 + 0.3 = 1.8, \qquad \frac{0.9}{1.8} = 0.5.`}</MathBlock>
        <p><strong>Check:</strong> one draw in four had <M>X</M>, but it weighs three times as much as each of the others. The exact answer is <M>{r`\tfrac{0.36}{0.36 + 0.18} = \tfrac23`}</M>. Four draws aren&rsquo;t many.</p>
      </>
    ),
  },
  {
    id: "gs-a5", band: 1,
    statement: <>A chance is about 0.2. You estimate it as a share of 1,600 draws. What&rsquo;s the standard error? And how many draws do you need for half of that error?</>,
    answer: r`0.01,\ \ 6400`, verify: "0.01, 6400",
    solution: (
      <>
        <MathBlock>{r`\sqrt{\frac{0.2 \cdot 0.8}{1600}} = \frac{0.4}{40} = 0.01.`}</MathBlock>
        <p>Half the error takes four times as many draws: 6,400.</p>
        <p><strong>Check:</strong> <M>{r`\tfrac{0.4}{80} = 0.005`}</M>.</p>
      </>
    ),
  },
  {
    id: "gs-b1", band: 2,
    statement: <>You&rsquo;ve seen eight facts. Each fits with a chance of <M>{r`\tfrac12`}</M>, given that the ones before it fit. How many of 51,200 draws survive rejection, on average? How many would you have to draw so that 1,000 survive?</>,
    answer: r`200,\ \ 256000`, verify: "200, 256000",
    solution: (
      <>
        <MathBlock>{r`\left(\tfrac12\right)^8 = \tfrac1{256}, \qquad \frac{51{,}200}{256} = 200, \qquad 1000 \cdot 256 = 256{,}000.`}</MathBlock>
        <p><strong>Check:</strong> five times as many survivors take five times as many draws. Each further fact doubles the bill.</p>
      </>
    ),
  },
  {
    id: "gs-b2", band: 2, many: true,
    statement: <>You use likelihood weighting. In which cases do <em>all</em> draws get the same weight, whatever the tables say?</>,
    options: opts(<>Nothing has been seen.</>, <>The only seen variable has no parents.</>, <>The only seen variable has no children, and one unseen parent.</>, <>Two variables have been seen, and one is the only parent of the other. The parent has no parents itself.</>),
    verify: "A, B, D",
    solution: (
      <>
        <p>A weight is made of the seen variables, given their parents. If there&rsquo;s nothing seen, it&rsquo;s 1. If all parents of the seen variables are fixed or missing, it&rsquo;s the same number for every draw.</p>
        <p><strong>C</strong>: the weight depends on the parent, and that one is rolled.</p>
        <p><strong>Check:</strong> with equal weights, the draws come straight from the right distribution. So the method is at its best when what you&rsquo;ve seen stands at the top.</p>
      </>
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
      <>
        <p>Multiply the table of <M>A</M> by the entries of the two children. With <M>B</M> yes and <M>C</M> no, for <M>A</M> yes and <M>A</M> no:</p>
        <MathBlock>{r`0.4 \cdot 0.5 \cdot 0.75 = 0.15, \qquad 0.6 \cdot 0.1 \cdot 0.25 = 0.015.`}</MathBlock>
        <p>That&rsquo;s <M>{r`\tfrac{0.15}{0.165} = \tfrac{10}{11}`}</M>. And with both yes:</p>
        <MathBlock>{r`0.4 \cdot 0.5 \cdot 0.25 = 0.05, \qquad 0.6 \cdot 0.1 \cdot 0.75 = 0.045.`}</MathBlock>
        <p>That&rsquo;s <M>{r`\tfrac{0.05}{0.095} = \tfrac{10}{19}`}</M>.</p>
        <p><strong>Check:</strong> <M>B</M> speaks five to one for <M>A</M>. <M>C</M> being no speaks three to one for it, and being yes three to one against it.</p>
      </>
    ),
  },
  {
    id: "gs-b4", band: 2,
    statement: <>Two yes/no variables <M>X</M> and <M>Y</M> have the joint chances 0.4 (both yes), 0.1 (only <M>X</M>), 0.1 (only <M>Y</M>) and 0.4 (both no). Right now both are yes. A Gibbs round rolls <M>X</M> given <M>Y</M>, and then <M>Y</M> given the new <M>X</M>. How likely is it that both are yes afterwards? And both no?</>,
    answer: r`0.64,\ \ 0.16`, verify: "0.64, 0.16",
    solution: (
      <>
        <p>Given that one of them is yes, the other is yes with <M>{r`\tfrac{0.4}{0.5} = 0.8`}</M>. Given no, it&rsquo;s no with 0.8.</p>
        <MathBlock>{r`\text{both yes: } 0.8 \cdot 0.8 = 0.64, \qquad \text{both no: } 0.2 \cdot 0.8 = 0.16.`}</MathBlock>
        <p><strong>Check:</strong> in the long run, both should be 0.4. After one round, the walk still remembers where it came from.</p>
      </>
    ),
  },
  {
    id: "gs-b5", band: 2, many: true,
    statement: <>Which are true about Gibbs sampling?</>,
    options: opts(<>You&rsquo;ve seen for certain that an even number of three lamps is on. Then rolling one lamp at a time never leaves the starting position.</>, <>If every number in the tables lies strictly between 0 and 1, every possible morning can be reached.</>, <>If every number in the tables lies strictly between 0 and 1, the share in the long run still depends on the start.</>, <>The first draws are often left out because they depend on the start.</>),
    verify: "A, B, D",
    solution: (
      <>
        <p>A: whichever lamp you roll again, the other two and the seen fact leave it no choice. B: each variable can take either value in each step, so in a few steps you can go anywhere. D is the burn-in.</p>
        <p><strong>C</strong>: it doesn&rsquo;t. Since everything can be reached, the walk forgets where it began.</p>
        <p><strong>Check:</strong> A is the reason for the condition in B and C. With a chance of exactly 0 somewhere, the walk may be locked in.</p>
      </>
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
      <>
        <MathBlock>{r`0.5 \cdot 0.9 = 0.45, \qquad 0.2 \cdot 0.4 = 0.08, \qquad \frac{5 \cdot 0.45}{5 \cdot 0.45 + 5 \cdot 0.08} = \frac{45}{53} \approx 0.85.`}</MathBlock>
        <p><strong>Check:</strong> the table of <M>A</M> isn&rsquo;t part of the weight. It has already done its work, by deciding how often <M>A</M> comes up. On average that would be 6 of 10, and then the estimate would be exact: <M>{r`\tfrac{2.7}{3.02}`}</M>, about 0.89.</p>
      </>
    ),
  },
  {
    id: "gs-b7", band: 2,
    statement: <>What you&rsquo;ve seen has a chance of 0.04. How many draws does it take on average until the first one fits? And how likely is it that after 25 draws <em>none</em> has fitted? Give two decimals.</>,
    answer: r`25,\ \ 0.36`, verify: "25, 0.36",
    solution: (
      <>
        <p>Waiting for the first success takes <M>{r`\tfrac1{0.04} = 25`}</M> draws on average. And none in 25: <M>{r`0.96^{25} \approx 0.36`}</M>.</p>
        <p><strong>Check:</strong> that&rsquo;s close to <M>{r`e^{-1} \approx 0.37`}</M>. So even after the average waiting time, you stand there empty-handed in more than one of three cases.</p>
      </>
    ),
  },
  {
    id: "gs-b8", band: 2,
    statement: <>Ten weighted draws: one has the weight 0.9, and the other nine have 0.1 each. How many equal draws are they worth, by the measure <M>{r`(\sum w)^2 / \sum w^2`}</M>? And how many are ten draws worth that all weigh 0.1?</>,
    answer: r`3.6,\ \ 10`, verify: "3.6, 10",
    solution: (
      <>
        <MathBlock>{r`\sum w = 0.9 + 0.9 = 1.8, \qquad \sum w^2 = 0.81 + 0.09 = 0.9, \qquad \frac{3.24}{0.9} = 3.6.`}</MathBlock>
        <p>With equal weights: <M>{r`\tfrac{1^2}{10 \cdot 0.01} = 10`}</M>. The size of the weights cancels, and only their differences count.</p>
        <p><strong>Check:</strong> for rejection, the weights are 0 and 1, and the measure gives exactly the number of kept draws.</p>
      </>
    ),
  },
  {
    id: "gs-c1", band: 3,
    statement: <>You need 2,000 kept draws for a chance of about 0.5, and you got them from 50,000. Now another fact is seen. Given the earlier ones, it has a chance of 0.1, and it moves the chance you&rsquo;re after to about 0.2. How many kept draws give the same standard error as before? And how many draws is that in total?</>,
    hints: [<span key="1">Two things change: the spread of a single draw, and the share that survives. Take them one at a time.</span>, <span key="2">The kept number must be proportional to <M>{r`p(1 - p)`}</M>. And the survivors go from 1 in 25 to 1 in 250.</span>],
    answer: r`1280,\ \ 320000`, verify: "1280, 320000",
    technique: "the error sets the kept number, the seen facts set the waste",
    solution: (
      <>
        <MathBlock>{r`2000 \cdot \frac{0.2 \cdot 0.8}{0.5 \cdot 0.5} = 1280, \qquad \frac{1280}{0.04 \cdot 0.1} = 320{,}000.`}</MathBlock>
        <p><strong>Check:</strong> both errors are <M>{r`\sqrt{0.25/2000} = \sqrt{0.16/1280} \approx 0.011`}</M>. One more fact made the question easier and the search ten times as long.</p>
      </>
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
      <>
        <p>At the start, <M>Y</M> is yes for sure: the lead is <M>{r`\tfrac12`}</M>. Each roll multiplies it by <M>{r`0.9 - 0.1 = 0.8`}</M>. After <M>n</M> rounds, <M>X</M> has the lead <M>{r`\tfrac12 \cdot 0.8^{2n - 1}`}</M>. It has to be below 0.005, so <M>{r`0.8^{2n-1} < 0.01`}</M>. That needs <M>{r`2n - 1 \ge 21`}</M>, and so <M>{r`n = 11`}</M>.</p>
        <p>In the second case, they agree with 0.6, and the factor is 0.2: <M>{r`0.2^{2n - 1} < 0.01`}</M> needs <M>{r`2n - 1 \ge 3`}</M>, so <M>{r`n = 2`}</M>.</p>
        <p><strong>Check:</strong> the more strongly two variables hang together, the slower the walk. At 0.5 and 0.5, with no mixed cases at all, the factor would be 1, and it would never move.</p>
      </>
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
      <>
        <p>A: on average, a weight is the sum of all joint chances that agree with what&rsquo;s seen. B: an equal factor cancels in the quotient.</p>
        <p><strong>C</strong>: if a table has a 0 for what you&rsquo;ve seen, the weight is 0. <strong>D</strong>: with one draw, the weight cancels, and the estimate is just the value rolled. On average, that&rsquo;s the chance <em>without</em> what you&rsquo;ve seen.</p>
        <p><strong>Check:</strong> top and bottom of the quotient are both right on average, and the quotient isn&rsquo;t. With many draws, the difference disappears. That&rsquo;s consistent, and not unbiased.</p>
      </>
    ),
  },
  {
    id: "gs-c4", band: 3,
    statement: <>You throw points into a square at random, and count the share inside the largest circle that fits. Four times that share is an estimate of <M>π</M>. What&rsquo;s its standard error with 10,000 points, to two significant digits? And how many points do you need for one more correct digit, so for a tenth of that error?</>,
    hints: [<span key="1">The share itself is about <M>{r`\pi/4 \approx 0.785`}</M>. What&rsquo;s <em>its</em> standard error?</span>, <span key="2">Multiplying an estimate by 4 multiplies its error by 4. And a tenth of the error takes how many times the points?</span>],
    answer: r`0.016,\ \ 1000000`, verify: "0.016, 1000000",
    technique: "each further digit costs a hundred times as much",
    solution: (
      <>
        <MathBlock>{r`4\sqrt{\frac{0.785 \cdot 0.215}{10{,}000}} \approx 4 \cdot 0.0041 \approx 0.016.`}</MathBlock>
        <p>A tenth of it needs 100 times as many points: a million.</p>
        <p><strong>Check:</strong> for ten correct digits you&rsquo;d need about <M>{r`10^{20}`}</M> points. Sampling is wonderful for a rough answer, and hopeless for an exact one.</p>
      </>
    ),
  },
];
