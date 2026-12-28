import { Solve } from "@/components/Solve";
import { M } from "@/components/Math";
import type { Problem } from "@/components/Practice";

// Practice set for statistical-inference (page 1, "Every score is a sample"), to the standard in
// docs/math-pedagogy-plan.md §5. Every `verify` field is parsed out of this file by
// scripts/math_check.py, which recomputes the answer from the statement and fails on a mismatch.
// Decimal answers are compared to the precision they are printed to; fractions and integers exactly.

const r = String.raw;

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
      <Solve
        idea={<>Each test case is right (1) or wrong (0), and the accuracy is the average of these. One such 0/1 number has the variance <M>{r`p(1 - p)`}</M>. The average of <M>{r`n`}</M> independent ones has <M>{r`\tfrac{p(1 - p)}{n}`}</M>. The <strong>standard error</strong> is the root of that.</>}
        steps={[
          { do: <>One case is right or wrong. Its variance is <M>{r`p(1 - p)`}</M>.</>, math: r`0.8 \cdot 0.2 = 0.16` },
          { do: <>The standard error for 900.</>, math: r`\sqrt{\frac{0.16}{900}} = \frac{0.4}{30} = \frac{1}{75} \approx 0.0133` },
        ]}
        check={<>The worst case is <M>{r`p = 0.5`}</M>: <M>{r`\tfrac{0.5}{30} = 0.0167`}</M>. For 0.8 it must be a bit less, and it is. So a score from this test set is typically off by a little more than one point.</>}
      />
    ),
  },
  {
    id: "s-a2",
    band: 1,
    statement: <>Same question for a model whose true accuracy is 0.9, scored on 2,500 cases.</>,
    answer: String.raw`\mathrm{SE} = 0.006`,
    verify: "0.006",
    solution: (
      <Solve
        idea={<>The same formula. A trick for doing it in your head: take the root of the top and of the bottom separately, if both are square numbers.</>}
        steps={[
          { do: <>On top stands the spread of a single case.</>, math: r`0.9 \cdot 0.1 = 0.09, \qquad \sqrt{0.09} = 0.3` },
          { do: <>Below stands the root of the number of cases.</>, math: r`\sqrt{2500} = 50` },
          { do: <>Divide, and you have the standard error.</>, math: r`\frac{0.3}{50} = 0.006` },
        ]}
        check={<>Think in counts: the model gets about 2,250 of 2,500 right, with a standard deviation of <M>{r`\sqrt{2500 \cdot 0.09} = 15`}</M>. And 15 of 2,500 is 0.006.</>}
      />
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
      <Solve
        idea={<>The model is the same, so <M>{r`p(1 - p)`}</M> is the same and cancels in the ratio. Only the two sizes are left, under a root.</>}
        steps={[
          { do: <>The second test set is this many times as large.</>, math: r`\frac{10000}{100} = 100` },
          { do: <>The standard error goes with the root of the size.</>, math: r`\sqrt{100} = 10` },
        ]}
        check={<>Put a number in, say <M>{r`p = 0.8`}</M>: <M>{r`\sqrt{0.16/100} = 0.04`}</M> and <M>{r`\sqrt{0.16/10000} = 0.004`}</M>. Ten times. So a hundred times the data gives only ten times the precision. That’s the price of the root.</>}
      />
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
      <Solve
        idea={<>You don’t know the accuracy, and you don’t need it. The standard error goes with <M>{r`\tfrac{1}{\sqrt n}`}</M>. Four times the cases halve it.</>}
        steps={[
          { do: <>How many times more cases?</>, math: r`\frac{1200}{300} = 4` },
          { do: <>The standard error is divided by the root of that.</>, math: r`\frac{0.02}{\sqrt4} = 0.01` },
        ]}
        check={<>The long way: from 0.02 you get <M>{r`p(1 - p) = 300 \cdot 0.02^2 = 0.12`}</M>. Then <M>{r`\sqrt{0.12/1200} = \sqrt{0.0001} = 0.01`}</M>.</>}
      />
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
      <Solve
        idea={<>Two views of the same thing. The <strong>score</strong> is an average, and its average over all test sets is the truth itself: it’s unbiased. The <strong>count</strong> is a sum of 500 independent 0/1 numbers, so the variances add up.</>}
        steps={[
          { do: <>(a) On average the score hits the truth.</>, math: r`0.84` },
          { do: <>(b) The variance of the count.</>, math: r`500 \cdot 0.84 \cdot 0.16 = 67.2` },
          { do: <>The standard deviation is the root of the variance.</>, math: r`\sqrt{67.2} \approx 8.20` },
        ]}
        check={<>Divide by 500 to get from the count to the score: <M>{r`\tfrac{8.20}{500} = 0.0164`}</M>. And the formula for the score gives <M>{r`\sqrt{\tfrac{0.84 \cdot 0.16}{500}} = 0.0164`}</M>. The same.</>}
      />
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
      <Solve
        idea={<>Now the standard error is given and <M>{r`n`}</M> is wanted. Write the condition, square both sides so that the root disappears, and solve for <M>{r`n`}</M>.</>}
        steps={[
          { do: <>Square the condition <M>{r`\sqrt{\frac{p(1 - p)}{n}} \le 0.01`}</M>, so that the root is gone.</>, math: r`\frac{0.95 \cdot 0.05}{n} \le 0.01^2` },
          { do: <>Multiply by <M>{r`n`}</M>, and divide by 0.0001.</>, math: r`n \ge \frac{0.0475}{0.0001} = 475` },
        ]}
        check={<>Put it back: <M>{r`\sqrt{0.0475/475} = \sqrt{0.0001} = 0.01`}</M>. That’s surprisingly few. But look at what’s inside: a filter that’s 95% accurate makes only about 24 errors in 475 messages. For questions about the errors themselves you’d need many more.</>}
      />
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
      <Solve
        idea={<>Assume that the vendor is right, and work out how much a score of 400 cases then wobbles. After that, measure the distance between your score and the claim in units of that wobble.</>}
        steps={[
          { do: <>The standard error if the claim is true.</>, math: r`\sqrt{\frac{0.9 \cdot 0.1}{400}} = \frac{0.3}{20} = 0.015` },
          { do: <>Divide the distance from the claim by the standard error.</>, math: r`\frac{0.87 - 0.90}{0.015} = -2` },
        ]}
        check={<>In counts: the vendor promises 360 right, with a standard deviation of <M>{r`\sqrt{400 \cdot 0.09} = 6`}</M>. You saw 348, so 12 fewer: two times 6. That’s unusual, about 1 in 40, but not impossible. The chapter on testing takes it from here.</>}
      />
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
      <Solve
        idea={<>The formula for accuracies is a special case. <strong>Any</strong> average of <M>{r`n`}</M> independent values has the standard error <M>{r`\tfrac{\sigma}{\sqrt n}`}</M>, where <M>{r`\sigma`}</M> is the spread of a single value. For 0 and 1 that spread is <M>{r`\sqrt{p(1 - p)}`}</M>. Here it’s a loss, with 0.6.</>}
        steps={[
          { do: <>Divide by the root of the number of cases.</>, math: r`\frac{0.6}{\sqrt{900}} = \frac{0.6}{30} = 0.02` },
        ]}
        check={<>Nothing in the reasoning needed the values to be 0 or 1. It only needed an average of independent cases. For comparison: a single case is typically off by 0.6, and the mean of 900 by thirty times less.</>}
      />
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
      <Solve
        idea={<>First find how many test cases the target needs. Round <strong>up</strong>, because one too few misses it. What’s left is for training.</>}
        steps={[
          { do: <>Solve <M>{r`\tfrac{0.85 \cdot 0.15}{n} \le 0.015^2`}</M>.</>, math: r`n \ge \frac{0.1275}{0.000225} \approx 566.7` },
          { do: <>The number of cases must be whole, and enough. So round up.</>, math: r`567` },
          { do: <>The rest is left for training.</>, math: r`1000 - 567 = 433` },
        ]}
        check={<><M>{r`\sqrt{0.1275/567} = 0.014995`}</M>, just good enough, and <M>{r`\sqrt{0.1275/566} = 0.015009`}</M>, just too large. Notice the price: a precise score eats more than half of the data. That’s why small projects use cross-validation.</>}
      />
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
      <Solve
        idea={<>You don’t know the accuracy yet, so prepare for the worst. <M>{r`p(1 - p)`}</M> is a parabola with its top at <M>{r`p = \tfrac12`}</M>, where it’s <M>{r`\tfrac14`}</M>. If the size is enough there, it’s enough everywhere.</>}
        steps={[
          { do: <>The worst case is <M>{r`p = \frac12`}</M>, because <M>{r`p(1 - p)`}</M> is largest there.</>, math: r`\frac{\frac14}{n} \le 0.02^2 = 0.0004` },
          { do: <>Solve for the number of cases.</>, math: r`n \ge \frac{0.25}{0.0004} = 625` },
        ]}
        check={<>For a real accuracy of 0.8 it would be even better: <M>{r`\sqrt{0.16/625} = 0.016`}</M>. A short form worth remembering: the standard error is at most <M>{r`\tfrac{1}{2\sqrt n}`}</M>. With 100 cases at most 0.05, with 10,000 at most 0.005.</>}
      />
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
      <Solve
        idea={<>An accuracy on 300 cases is a whole number of right answers divided by 300. So multiply the reported number by 300 and see whether you get a whole number.</>}
        steps={[
          { do: <>How many right answers would that be?</>, math: r`0.8742 \cdot 300 = 262.26`, why: <>That’s not a whole number. So it can’t be a score on 300 cases.</> },
          { do: <>The two whole numbers next to it.</>, math: r`\frac{262}{300} \approx 0.8733, \qquad \frac{263}{300} \approx 0.8767` },
        ]}
        check={<>Possible scores on 300 cases are <M>{r`\tfrac{1}{300} \approx 0.0033`}</M> apart, and 0.8742 falls into a gap. Often such a number is an average over several runs, or the test set had another size. Either way, ask. And with a standard error of about 0.019, a fourth decimal place means nothing.</>}
      />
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
      <Solve
        idea={<>Equally precise means equal standard errors, and that means equal <strong>variances</strong>: <M>{r`\tfrac{p(1 - p)}{n}`}</M> must be the same for both. Without the roots it’s a simple equation.</>}
        steps={[
          { do: <>Equal precision means that the two squared standard errors are equal.</>, math: r`\frac{0.5 \cdot 0.5}{400} = \frac{0.9 \cdot 0.1}{n}` },
          { do: <>Multiply crosswise, and solve for <M>{r`n`}</M>.</>, math: r`n = 400 \cdot \frac{0.09}{0.25} = 144` },
        ]}
        check={<>Both standard errors are 0.025: <M>{r`\tfrac{0.5}{20}`}</M> and <M>{r`\tfrac{0.3}{12}`}</M>. A very good model varies less from test set to test set, so it needs barely a third of the cases for the same precision.</>}
      />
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
      <Solve
        idea={<>Ask where the randomness comes from. The model gives the same answers every time, so the only luck is <strong>which cases</strong> are in the test set. Ten runs on the same cases are ten copies of one number. Averaging copies removes nothing.</>}
        steps={[
          { do: <>Ten times the same 500 cases: it’s one test set.</>, math: r`\sqrt{\frac{0.84 \cdot 0.16}{500}} = \sqrt{0.0002688} \approx 0.0164` },
          { do: <>Ten fresh sets: that’s like one test set with 5,000 cases.</>, math: r`\sqrt{\frac{0.84 \cdot 0.16}{5000}} \approx 0.0052` },
        ]}
        check={<>The second is smaller by <M>{r`\sqrt{10} \approx 3.16`}</M>: <M>{r`\tfrac{0.0164}{3.16} = 0.0052`}</M>. The same trap waits with models that are random, such as a network trained with ten seeds: averaging removes the luck of the seeds, but not the luck of the test set.</>}
      />
    ),
  },
];
