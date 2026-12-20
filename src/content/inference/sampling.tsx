import { M, MathBlock } from "@/components/Math";
import type { Problem } from "@/components/Practice";

// Practice set for statistical-inference (page 1, "Every score is a sample"), to the standard in
// docs/math-pedagogy-plan.md §5. Every `verify` field is parsed out of this file by
// scripts/math_check.py, which recomputes the answer from the statement and fails on a mismatch.
// Decimal answers are compared to the precision they are printed to; fractions and integers exactly.

export const SAMPLING_PROBLEMS: Problem[] = [
  // ---- band 1 · Apply -----------------------------------------------------------------
  {
    id: "s-a1",
    band: 1,
    statement: (
      <>A model&rsquo;s true accuracy is 0.80. You score it on 900 cases drawn at random from the cases it
        will meet. What is the standard error of its score?</>
    ),
    answer: String.raw`\mathrm{SE} = \tfrac{1}{75} \approx 0.0133`,
    verify: "1/75",
    solution: (
      <>
        <p>
          The score is the average of 900 indicators, each 1 with probability 0.8. One indicator has
          variance <M>{String.raw`p(1-p) = 0.8 \times 0.2 = 0.16`}</M>, and averaging 900 independent ones
          divides the variance by 900:
        </p>
        <MathBlock>{String.raw`\mathrm{SE} = \sqrt{\frac{0.16}{900}} = \frac{0.4}{30} = \frac{1}{75} \approx 0.0133.`}</MathBlock>
        <p>
          <strong>Check:</strong> the worst case, <M>{String.raw`p = 0.5`}</M>, would give{" "}
          <M>{String.raw`0.5/30 \approx 0.0167`}</M>. An accuracy of 0.8 is further from a coin flip, so its
          score wobbles less, and 0.0133 is below that ceiling as it must be.
        </p>
      </>
    ),
  },
  {
    id: "s-a2",
    band: 1,
    statement: <>Same question for a model whose true accuracy is 0.9, scored on 2,500 cases.</>,
    answer: String.raw`\mathrm{SE} = 0.006`,
    verify: "0.006",
    solution: (
      <>
        <MathBlock>{String.raw`\mathrm{SE} = \sqrt{\frac{0.9 \times 0.1}{2500}} = \frac{\sqrt{0.09}}{\sqrt{2500}} = \frac{0.3}{50} = 0.006.`}</MathBlock>
        <p>
          Splitting the root over the fraction is what makes this mental arithmetic: both 0.09 and 2,500
          are perfect squares.
        </p>
        <p>
          <strong>Check:</strong> 0.006 is 6 cases in 1,000, or 15 cases out of 2,500. A model that gets
          about 2,250 of 2,500 right moving by about 15 either way from one test set to the next is the
          right order: the count&rsquo;s standard deviation is{" "}
          <M>{String.raw`\sqrt{2500 \times 0.09} = 15`}</M>.
        </p>
      </>
    ),
  },
  {
    id: "s-a3",
    band: 1,
    statement: (
      <>The same model is scored once on a test set of 100 cases and once on a test set of 10,000. By what
        factor is the first score&rsquo;s standard error larger than the second&rsquo;s?</>
    ),
    answer: String.raw`10`,
    verify: "10",
    solution: (
      <>
        <p>
          The model is the same, so <M>{String.raw`p(1-p)`}</M> is the same and cancels in the ratio:
        </p>
        <MathBlock>{String.raw`\frac{\sqrt{p(1-p)/100}}{\sqrt{p(1-p)/10000}} = \sqrt{\frac{10000}{100}} = \sqrt{100} = 10.`}</MathBlock>
        <p>
          A hundred times the data buys ten times the precision, not a hundred.
        </p>
        <p>
          <strong>Check:</strong> the lab&rsquo;s table shows the same law at smaller scale. Going from 50 to
          5,000 cases (also a factor of 100) moves the spread from 0.0514 to 0.0051.
        </p>
      </>
    ),
  },
  {
    id: "s-a4",
    band: 1,
    statement: (
      <>On a test set of 300 cases a model&rsquo;s score has a standard error of 0.02. What is the standard
        error on a test set of 1,200 cases from the same population?</>
    ),
    answer: String.raw`0.01`,
    verify: "0.01",
    solution: (
      <>
        <p>
          The standard error scales as <M>{String.raw`1/\sqrt{n}`}</M>, and 1,200 is four times 300:
        </p>
        <MathBlock>{String.raw`0.02 \times \sqrt{\frac{300}{1200}} = 0.02 \times \frac{1}{2} = 0.01.`}</MathBlock>
        <p>
          Nothing about the accuracy itself was needed. The ratio of two standard errors for the same
          model depends only on the ratio of the sample sizes.
        </p>
        <p>
          <strong>Check:</strong> from the 0.02 you can back out <M>{String.raw`p(1-p) = 300 \times 0.02^2 = 0.12`}</M>,
          then <M>{String.raw`\sqrt{0.12/1200} = \sqrt{0.0001} = 0.01`}</M>. Two routes, one number.
        </p>
      </>
    ),
  },
  {
    id: "s-a5",
    band: 1,
    statement: (
      <>A model&rsquo;s true accuracy is 0.84 and every test set has 500 cases. Over all the test sets you
        could have drawn, (a) what is the average score, and (b) what is the standard deviation of the{" "}
        <em>number</em> of cases it gets right?</>
    ),
    answer: String.raw`\text{(a) } 0.84, \ \text{(b) } 8.20`,
    verify: "0.84, 8.20",
    solution: (
      <>
        <p>
          (a) Each indicator has expected value 0.84, and the average of 500 of them has the same expected
          value, by linearity. So the score is centred on the truth: it is an <em>unbiased</em> estimate
          of it. The average score over all test sets is 0.84.
        </p>
        <p>
          (b) The number right is a sum of 500 independent indicators, so its variance is the sum of their
          variances:
        </p>
        <MathBlock>{String.raw`\operatorname{Var}(K) = 500 \times 0.84 \times 0.16 = 67.2, \qquad \operatorname{sd}(K) = \sqrt{67.2} \approx 8.20.`}</MathBlock>
        <p>
          <strong>Check:</strong> dividing the count&rsquo;s spread by 500 must give the score&rsquo;s
          standard error: <M>{String.raw`8.20/500 = 0.0164`}</M>, and{" "}
          <M>{String.raw`\sqrt{0.84 \times 0.16/500} = 0.0164`}</M>. The count and the score are the same
          random quantity on two scales.
        </p>
      </>
    ),
  },

  // ---- band 2 · Combine ---------------------------------------------------------------
  {
    id: "s-b1",
    band: 2,
    statement: (
      <>A spam filter is expected to be about 95% accurate. How many test messages do you need for the
        standard error of its score to be at most 0.01?</>
    ),
    answer: String.raw`n \ge 475`,
    verify: "475",
    solution: (
      <>
        <p>
          Set the standard error equal to the target and solve for <M>n</M>. Squaring first keeps the
          algebra clean:
        </p>
        <MathBlock>{String.raw`\frac{p(1-p)}{n} \le 0.01^2 \quad\Longrightarrow\quad n \ge \frac{0.95 \times 0.05}{0.0001} = \frac{0.0475}{0.0001} = 475.`}</MathBlock>
        <p>
          So 475 messages. Notice how few that is: an accuracy near 1 has a small variance, so it is cheap
          to pin down.
        </p>
        <p>
          <strong>Check:</strong> <M>{String.raw`\sqrt{0.0475/475} = \sqrt{0.0001} = 0.01`}</M> exactly. And
          the catch, for later pages: a filter that is 95% accurate makes 1 error in 20, so 475 messages
          contain only about 24 of its errors. Questions about the errors themselves need far more data.
        </p>
      </>
    ),
  },
  {
    id: "s-b2",
    band: 2,
    statement: (
      <>A vendor says their model is 90% accurate. On 400 of your own cases, drawn at random, it scores 0.87.
        If the vendor is right, how many standard errors below the truth is your score?</>
    ),
    answer: String.raw`-2`,
    verify: "-2",
    solution: (
      <>
        <p>
          Two steps: the standard error <em>if the claim is true</em>, then the distance in those units.
        </p>
        <MathBlock>{String.raw`\mathrm{SE} = \sqrt{\frac{0.9 \times 0.1}{400}} = \frac{0.3}{20} = 0.015, \qquad \frac{0.87 - 0.90}{0.015} = -2.`}</MathBlock>
        <p>
          Your score is two standard errors short of the claim. That is unusual but not absurd for one
          test set; whether it is unusual <em>enough</em> to call the vendor wrong is exactly the question
          the hypothesis-testing chapter answers.
        </p>
        <p>
          <strong>Check:</strong> in counts, the vendor predicts <M>{String.raw`0.9 \times 400 = 360`}</M>{" "}
          right with a standard deviation of <M>{String.raw`\sqrt{400 \times 0.09} = 6`}</M>. You saw 348,
          which is 12 short: two of those 6s.
        </p>
      </>
    ),
  },
  {
    id: "s-b3",
    band: 2,
    statement: (
      <>Across the world, the model&rsquo;s per-case log-loss has standard deviation 0.6. What is the standard
        error of its mean log-loss on a test set of 900 cases?</>
    ),
    answer: String.raw`0.02`,
    verify: "0.02",
    solution: (
      <>
        <p>
          The accuracy formula is a special case of a more general one. Any average of <M>n</M> independent
          draws from a population with standard deviation <M>{String.raw`\sigma`}</M> has standard error{" "}
          <M>{String.raw`\sigma/\sqrt{n}`}</M>. For a right-or-wrong indicator,{" "}
          <M>{String.raw`\sigma = \sqrt{p(1-p)}`}</M>, which is where the accuracy formula came from. Here
          the per-case quantity is a loss instead:
        </p>
        <MathBlock>{String.raw`\mathrm{SE} = \frac{0.6}{\sqrt{900}} = \frac{0.6}{30} = 0.02.`}</MathBlock>
        <p>
          <strong>Check:</strong> nothing in the derivation of the standard error used the fact that the
          values were 0 and 1. It used only that the score was a mean of independent draws, which a mean
          log-loss also is.
        </p>
      </>
    ),
  },
  {
    id: "s-b4",
    band: 2,
    statement: (
      <>You have 1,000 labelled cases. The model will be about 85% accurate, and you want its test score to
        have a standard error of at most 0.015. What is the smallest test set that does it, and how many cases
        does that leave for training?</>
    ),
    answer: String.raw`567 \text{ test}, \; 433 \text{ train}`,
    verify: "567, 433",
    solution: (
      <>
        <MathBlock>{String.raw`n \ge \frac{0.85 \times 0.15}{0.015^2} = \frac{0.1275}{0.000225} = 566.67.`}</MathBlock>
        <p>
          A test set is a whole number of cases and 566 falls just short, so the smallest that meets the
          target is 567, leaving <M>{String.raw`1000 - 567 = 433`}</M> to train on.
        </p>
        <p>
          <strong>Check:</strong> <M>{String.raw`\sqrt{0.1275/567} = 0.01500`}</M> and{" "}
          <M>{String.raw`\sqrt{0.1275/566} = 0.01501`}</M>, so 566 really does miss by a hair. And note the
          trade this exposes: a precise score costs more than half your data, which is why small projects
          lean on cross-validation instead of a single held-out set.
        </p>
      </>
    ),
  },

  // ---- band 3 · Outsmart --------------------------------------------------------------
  {
    id: "s-c1",
    band: 3,
    statement: (
      <>No model exists yet, but the test-set size must be fixed now. It has to guarantee a standard error of
        at most 0.02 for the eventual accuracy, whatever that accuracy turns out to be. What size?</>
    ),
    hints: [
      <span key="h1">You do not need to try accuracies one at a time. Ask which accuracy makes the standard error largest, and plan for that one.</span>,
      <span key="h2"><M>{String.raw`p(1-p)`}</M> is a downward parabola. Where is its top?</span>,
    ],
    answer: String.raw`n \ge 625`,
    verify: "625",
    technique: "plan for the worst case: p(1 − p) ≤ 1/4, with equality at p = 1/2",
    solution: (
      <>
        <p>
          The standard error grows with <M>{String.raw`p(1-p)`}</M>, so the guarantee must hold at the
          largest value that product can take. It is a parabola that is zero at 0 and 1 and symmetric about
          the middle, so its top is at <M>{String.raw`p = 1/2`}</M>, where it equals 1/4. (Or by AM–GM:{" "}
          <M>{String.raw`\sqrt{p(1-p)} \le \tfrac{p + (1-p)}{2} = \tfrac12`}</M>.)
        </p>
        <MathBlock>{String.raw`\frac{1/4}{n} \le 0.02^2 \quad\Longrightarrow\quad n \ge \frac{1}{4 \times 0.0004} = 625.`}</MathBlock>
        <p>
          <strong>Check:</strong> at any other accuracy 625 cases does better: at 0.8,{" "}
          <M>{String.raw`\sqrt{0.16/625} = 0.016`}</M>. The worst-case formula{" "}
          <M>{String.raw`\mathrm{SE} \le 1/(2\sqrt{n})`}</M> is worth remembering as a one-liner: 100 cases,
          at most 0.05; 10,000 cases, at most 0.005.
        </p>
      </>
    ),
  },
  {
    id: "s-c2",
    band: 3,
    statement: (
      <>A paper reports an accuracy of 0.8742 on a test set of 300 cases. Without computing any standard
        error, show that the number cannot be right, and give the two attainable scores nearest to it.</>
    ),
    hints: [
      <span key="h1">This is not about noise. Ask which values an accuracy on 300 cases can take at all.</span>,
      <span key="h2">An accuracy is a count divided by 300.</span>,
    ],
    answer: String.raw`\tfrac{262}{300} \text{ and } \tfrac{263}{300}`,
    verify: "262/300, 263/300",
    technique: "granularity: a score on n cases is k/n for a whole number k",
    solution: (
      <>
        <p>
          An accuracy on 300 cases is <M>{String.raw`k/300`}</M> for some whole number of correct cases{" "}
          <M>k</M>. So 0.8742 would need
        </p>
        <MathBlock>{String.raw`k = 0.8742 \times 300 = 262.26,`}</MathBlock>
        <p>
          which is not a whole number. No test set of 300 can produce it. The nearest scores that can occur
          are <M>{String.raw`262/300 = 0.8733`}</M> and <M>{String.raw`263/300 = 0.8767`}</M>.
        </p>
        <p>
          <strong>Check:</strong> attainable scores on 300 cases are spaced{" "}
          <M>{String.raw`1/300 \approx 0.0033`}</M> apart, so the fourth decimal of any such score can only
          be one of a few patterns. In practice a figure like this usually means the test set was not 300
          cases, or the score was averaged over several runs, and both are worth asking about. Either way,
          a fourth decimal on a few hundred cases is reporting precision that the standard error (here
          about 0.019) says is not there.
        </p>
      </>
    ),
  },
  {
    id: "s-c3",
    band: 3,
    statement: (
      <>Model A is about 50% accurate and is scored on 400 cases. Model B is about 90% accurate. How many
        cases must B&rsquo;s test set have for B&rsquo;s score to be exactly as precise as A&rsquo;s?</>
    ),
    hints: [
      <span key="h1">You never need to take a square root here.</span>,
      <span key="h2">Equal standard errors means equal variances, and each variance is p(1 − p)/n.</span>,
    ],
    answer: String.raw`n_B = 144`,
    verify: "144",
    technique: "compare squared standard errors: SE² = p(1 − p)/n, so the roots never appear",
    solution: (
      <>
        <p>Equal standard errors is the same condition as equal variances, so square both sides and the roots disappear:</p>
        <MathBlock>{String.raw`\frac{0.5 \times 0.5}{400} = \frac{0.9 \times 0.1}{n_B} \quad\Longrightarrow\quad n_B = 400 \times \frac{0.09}{0.25} = 144.`}</MathBlock>
        <p>
          <strong>Check:</strong> both standard errors are 0.025:{" "}
          <M>{String.raw`0.5/20`}</M> and <M>{String.raw`0.3/12`}</M>. A model near 90% needs barely a third
          of the cases a coin-flip model needs for the same precision, which is the parabola of the
          previous problem seen from the other side.
        </p>
      </>
    ),
  },
  {
    id: "s-c4",
    band: 3,
    statement: (
      <>To get a more precise score, a colleague evaluates the model ten times on the same 500 cases and
        averages the ten accuracies. The model is deterministic and its true accuracy is 0.84. What is the
        standard error of the average? And what would it be if each of the ten evaluations had used its own
        fresh 500 cases?</>
    ),
    hints: [
      <span key="h1">Before you reach for the variance of an average of ten correlated numbers, look at how the ten numbers differ from each other.</span>,
      <span key="h2">A deterministic model on the same cases gives the same score every time.</span>,
    ],
    answer: String.raw`0.0164 \text{ and } 0.0052`,
    verify: "0.0164, 0.0052",
    technique: "re-using the same sample adds no information: only new cases shrink the standard error",
    solution: (
      <>
        <p>
          The ten accuracies are the same number ten times, because nothing random happens between the
          evaluations. Their average is that number, and its standard error is the standard error of one
          evaluation on 500 cases:
        </p>
        <MathBlock>{String.raw`\sqrt{\frac{0.84 \times 0.16}{500}} = \sqrt{0.0002688} \approx 0.0164.`}</MathBlock>
        <p>
          With ten fresh test sets, the average is in effect the score on 5,000 cases:
        </p>
        <MathBlock>{String.raw`\sqrt{\frac{0.84 \times 0.16}{5000}} \approx 0.0052,`}</MathBlock>
        <p>which is smaller by <M>{String.raw`\sqrt{10}`}</M>.</p>
        <p>
          <strong>Check:</strong> the only randomness in a test score is which cases were drawn. Ten
          evaluations of the same draw contain one draw&rsquo;s worth of randomness, so they cannot average
          it away. The same trap appears with a model that <em>is</em> random, say a network re-trained
          with ten seeds and scored on one test set: averaging removes the seed noise and leaves every bit
          of the test-set noise in place.
        </p>
      </>
    ),
  },
];
