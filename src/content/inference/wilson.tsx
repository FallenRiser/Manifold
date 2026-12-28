import { RowTable } from "@/components/dbDraw";
import { Solve } from "@/components/Solve";
import { M } from "@/components/Math";
import type { Problem } from "@/components/Practice";

// Practice set for statistical-inference/an-interval-for-an-accuracy, to the standard in
// docs/math-pedagogy-plan.md §5. Every `verify` field is parsed out of this file by scripts/math_check.py,
// which recomputes the answer from the statement and fails on a mismatch.
//
// Conventions, as the page states them: z = 1.96 for 95%; for k right (or wrong) out of n, p̂ = k/n; the
// plug-in (Wald) interval is p̂ ± z√(p̂(1 − p̂)/n), Wilson's is (p̂ + z²/2n)/(1 + z²/n) ± z/(1 + z²/n) ·
// √(p̂(1 − p̂)/n + z²/4n²), and a one-sided 95% bound for a zero count is 1 − 0.05^(1/n), about 3/n.

const r = String.raw;

export const WILSON_PROBLEMS: Problem[] = [
  // ---- band 1 · Apply -----------------------------------------------------------------
  {
    id: "w-a1",
    band: 1,
    statement: (
      <>A model gets 45 of 50 test cases right. Give Wilson&rsquo;s 95% interval for its accuracy.</>
    ),
    answer: String.raw`0.7864\ \text{to}\ 0.9565`,
    verify: "0.7864, 0.9565",
    solution: (
      <Solve
        idea={<>The simple interval puts the measured share in the middle and trusts it fully. <strong>Wilson’s</strong> interval asks: which true rates would make this result unremarkable? That pulls the centre a little towards one half, and it works near the edges too. <M>{r`z^2 = 3.8416`}</M>.</>}
        steps={[
          { do: <>The share is 0.9. The centre:</>, math: r`\frac{0.9 + \frac{3.8416}{100}}{1 + \frac{3.8416}{50}} = \frac{0.938416}{1.076832} \approx 0.8715` },
          { do: <>Under the root stands the usual part and the extra term <M>{r`\frac{z^2}{4n^2}`}</M>.</>, math: r`\sqrt{\frac{0.9 \cdot 0.1}{50} + \frac{3.8416}{10000}} = \sqrt{0.0018 + 0.00038416} \approx 0.046735` },
          { do: <>The half-width is the root times 1.96, divided by <M>{r`1 + \frac{z^2}{n}`}</M>.</>, math: r`\frac{1.96}{1.076832} \cdot 0.046735 \approx 0.0851` },
          { do: <>Go down and up from the centre.</>, math: r`0.87146 - 0.08506 \approx 0.7864, \qquad 0.87146 + 0.08506 \approx 0.9565` },
        ]}
        check={<>The simple interval is 0.8168 to 0.9832. Wilson’s is about as wide, but it sits lower. With 5 errors in 50 cases, a true rate of 0.79 is easily possible, and one of 0.98 isn’t.</>}
      />
    ),
  },
  {
    id: "w-a2",
    band: 1,
    statement: (
      <>A model makes no errors on 300 test cases. Give the rule-of-three 95% upper bound on its error rate, and the
        exact bound <M>{String.raw`1 - 0.05^{1/n}`}</M>.</>
    ),
    answer: String.raw`0.01;\ \ 0.00994`,
    verify: "0.01, 0.00994",
    solution: (
      <Solve
        idea={<>No errors in <M>{r`n`}</M> cases doesn’t mean that the error rate is 0. Ask: how large could it be so that a clean run still has a chance of 5%? The exact answer is <M>{r`1 - 0.05^{1/n}`}</M>, and the quick one is the <strong>rule of three</strong>: <M>{r`\tfrac3n`}</M>.</>}
        steps={[
          { do: <>The rule of three divides 3 by the number of cases.</>, math: r`\frac{3}{300} = 0.01` },
          { do: <>The exact bound is the rate at which a clean run has only a 5% chance.</>, math: r`1 - 0.05^{1/300} = 1 - e^{-2.99573/300} = 1 - e^{-0.0099858} \approx 0.00994` },
        ]}
        check={<>Put the bound back: with an error rate of 0.00994, a clean run of 300 has the chance <M>{r`0.99006^{300} \approx 0.050`}</M>. So “300 cases without an error” lets you say: at most 1% errors, with 95% confidence. No more than that.</>}
      />
    ),
  },
  {
    id: "w-a3",
    band: 1,
    statement: (
      <>A model is wrong on 2 of 40 cases. Give the plug-in 95% interval for its error rate. What is wrong with it?</>
    ),
    answer: String.raw`-0.0175\ \text{to}\ 0.1175`,
    verify: "-0.0175, 0.1175",
    solution: (
      <Solve
        idea={<>The simple interval is centre plus or minus 1.96 standard errors. Near 0 that can go wrong: the interval doesn’t know that a rate can’t be negative.</>}
        steps={[
          { do: <>First the share of errors.</>, math: r`\frac{2}{40} = 0.05` },
          { do: <>Put it into the usual formula for a share.</>, math: r`\sqrt{\frac{0.05 \cdot 0.95}{40}} \approx 0.03446` },
          { do: <>Go 1.96 of them to both sides.</>, math: r`0.05 - 0.0675 = -0.0175, \qquad 0.05 + 0.0675 = 0.1175` },
          { do: <>The lower end is negative. An error rate below 0 doesn’t exist.</> },
        ]}
        check={<>Wilson’s interval for the same count is 0.0138 to 0.1650. It stays inside 0 to 1 and reaches further up. That’s right: after only two errors, the true rate could easily be three times as high.</>}
      />
    ),
  },
  {
    id: "w-a4",
    band: 1,
    statement: (
      <>Wilson&rsquo;s centre is a weighted average of <M>{String.raw`\hat p`}</M> and one half, with weight{" "}
        <M>{String.raw`n/(n + z^2)`}</M> on <M>{String.raw`\hat p`}</M>. For your test set&rsquo;s 412 of 500, find the
        weight and the centre.</>
    ),
    answer: String.raw`0.9924;\ \ 0.8215`,
    verify: "0.9924, 0.8215",
    solution: (
      <Solve
        idea={<>Wilson’s centre is a mix of what you measured and one half. The weight on the measurement is <M>{r`\tfrac{n}{n + z^2}`}</M>. So with many cases the data decide, and with few the centre is pulled inwards.</>}
        steps={[
          { do: <>The weight on your own share is <M>{r`\frac{n}{n + z^2}`}</M>.</>, math: r`\frac{500}{500 + 3.8416} \approx 0.9924` },
          { do: <>The mix, with <M>{r`\hat p = 0.824`}</M>. The other share is <M>{r`1 - 0.99238 = 0.00762`}</M>.</>, math: r`0.99238 \cdot 0.824 + 0.00762 \cdot 0.5 \approx 0.8215` },
        ]}
        check={<>Another way to see it: add about two right and two wrong cases (<M>{r`\tfrac{z^2}{2} = 1.92`}</M> each): <M>{r`\tfrac{412 + 1.9208}{503.8416} \approx 0.8215`}</M>. With 500 cases that hardly matters. With 20 it would shift the centre by 5 points.</>}
      />
    ),
  },
  {
    id: "w-a5",
    band: 1,
    statement: (
      <>A model&rsquo;s true accuracy is 0.98. How often does a test set of 50 cases score 50 of 50, so that the plug-in
        interval has no width at all?</>
    ),
    answer: String.raw`0.3642`,
    verify: "0.3642",
    solution: (
      <Solve
        idea={<>All 50 right: each case is right with 0.98, independently, so multiply. When that happens, the simple interval is “1.0 plus or minus 0”, and it’s certain to miss the truth.</>}
        steps={[
          { do: <>All 50 cases have to be right, so multiply 0.98 by itself 50 times.</>, math: r`0.98^{50} \approx 0.3642` },
        ]}
        check={<>You’d expect one error in 50, so a perfect score isn’t rare at all: more than a third of the test sets show it. And each of them would claim “100%, no uncertainty”. That’s why you need Wilson’s interval near the edge.</>}
      />
    ),
  },

  // ---- band 2 · Combine ---------------------------------------------------------------
  {
    id: "w-b1",
    band: 2,
    statement: (
      <>A rate is 0.8 and is measured on 5 cases. Find which counts give a plug-in 95% interval containing 0.8, and the
        interval&rsquo;s exact coverage.</>
    ),
    answer: String.raw`k = 2, 3, 4;\ \ 0.6656`,
    verify: "0.6656",
    solution: (
      <Solve
        idea={<>The <strong>coverage</strong> is the chance that the interval contains the truth. With 5 cases there are only six possible counts. So work out the interval for each, see which ones contain 0.8, and add up the chances of those.</>}
        steps={[
          { do: <>The half-widths are <M>{r`1.96\sqrt{\tfrac{\hat p(1 - \hat p)}{5}}`}</M>.</>, why: <><RowTable cols="right interval covers" rows="5 1.0_to_1.0 no | 4 0.449_to_1.151 yes | 3 0.171_to_1.029 yes | 2 −0.029_to_0.829 yes | 1 −0.151_to_0.551 no | 0 0_to_0 no" /></> },
          { do: <>Add the chances of 2, 3 and 4 right.</>, math: r`10 \cdot 0.8^2 \cdot 0.2^3 + 10 \cdot 0.8^3 \cdot 0.2^2 + 5 \cdot 0.8^4 \cdot 0.2` },
          { do: <>Work the three out, and add them.</>, math: r`0.0512 + 0.2048 + 0.4096 = 0.6656` },
        ]}
        check={<>So the “95% interval” contains the truth in only two thirds of cases. The culprit is 5 out of 5, with the chance <M>{r`0.8^5 = 0.33`}</M>: there the interval has no width at all.</>}
      />
    ),
  },
  {
    id: "w-b2",
    band: 2,
    statement: (
      <>How many test cases in a row, all right, would let you claim an error rate below 1% with 95% confidence, by the
        exact bound and by the rule of three?</>
    ),
    answer: String.raw`299;\ \ 300`,
    verify: "299, 300",
    solution: (
      <Solve
        idea={<>Turn the two bounds round: for which <M>{r`n`}</M> do they fall to 1%? For the exact one, <M>{r`0.99^n`}</M> must be at most 0.05. Take logarithms, and mind the sign.</>}
        steps={[
          { do: <>Exact: <M>{r`0.99^n`}</M> must be at most 0.05. Take logarithms on both sides. (Both are negative.)</>, math: r`n \ge \frac{\ln 0.05}{\ln 0.99} = \frac{-2.99573}{-0.0100503} \approx 298.07 \quad\Rightarrow\quad 299` },
          { do: <>The rule of three asks for <M>{r`\frac3n \le 0.01`}</M>.</>, math: r`\frac3n \le 0.01 \quad\Rightarrow\quad n \ge 300` },
        ]}
        check={<>They differ by a single case. The rule of three is always slightly on the safe side. But one error anywhere in the run changes everything: then you need about 470 cases for the same claim.</>}
      />
    ),
  },
  {
    id: "w-b3",
    band: 2,
    statement: (
      <>The Agresti&ndash;Coull interval adds <M>{String.raw`z^2/2`}</M> right and <M>{String.raw`z^2/2`}</M> wrong cases
        and then uses the plug-in formula: <M>{String.raw`\tilde p = (k + z^2/2)/(n + z^2)`}</M>,{" "}
        <M>{String.raw`\tilde n = n + z^2`}</M>, <M>{String.raw`\tilde p \pm z\sqrt{\tilde p(1 - \tilde p)/\tilde n}`}</M>. Find
        it for 45 of 50.</>
    ),
    answer: String.raw`0.7821\ \text{to}\ 0.9609`,
    verify: "0.7821, 0.9609",
    solution: (
      <Solve
        idea={<>The <strong>Agresti–Coull</strong> interval is Wilson’s idea in a form you can remember: pretend that you’ve seen about two more right and two more wrong answers, and then use the simple formula.</>}
        steps={[
          { do: <>The adjusted count and total. <M>{r`\tfrac{z^2}{2} = 1.9208`}</M>.</>, math: r`\frac{45 + 1.9208}{50 + 3.8416} = \frac{46.9208}{53.8416} \approx 0.8715` },
          { do: <>The half-width with the adjusted numbers.</>, math: r`1.96\sqrt{\frac{0.87146 \cdot 0.12854}{53.8416}} \approx 0.0894` },
          { do: <>Go down and up from the adjusted share.</>, math: r`0.87146 - 0.08940 \approx 0.7821, \qquad 0.87146 + 0.08940 \approx 0.9609` },
        ]}
        check={<>The centre is the same as Wilson’s, 0.8715. The interval is a little wider: 0.179 against 0.170. It’s the easiest repair of the simple interval: add two successes and two failures.</>}
      />
    ),
  },
  {
    id: "w-b4",
    band: 2,
    statement: (
      <>A test set of 60 cases contains no confidently wrong prediction. Give the Clopper&ndash;Pearson 95% upper end,{" "}
        <M>{String.raw`1 - 0.025^{1/n}`}</M>, and Wilson&rsquo;s upper end, <M>{String.raw`z^2/(n + z^2)`}</M>.</>
    ),
    answer: String.raw`0.0596;\ \ 0.0602`,
    verify: "0.0596, 0.0602",
    solution: (
      <Solve
        idea={<>Two intervals for a count of 0. The upper end of <strong>Clopper–Pearson</strong>: which rate gives a clean run of 60 a chance of 2.5%? And Wilson’s upper end has a simple form for 0 errors, <M>{r`\tfrac{z^2}{n + z^2}`}</M>.</>}
        steps={[
          { do: <>Clopper and Pearson put 2.5% into the tail:</>, math: r`1 - 0.025^{1/60} = 1 - e^{-3.68888/60} = 1 - e^{-0.0614813} \approx 0.0596` },
          { do: <>Wilson’s upper end for a count of 0 is <M>{r`\frac{z^2}{n + z^2}`}</M>.</>, math: r`\frac{3.8416}{60 + 3.8416} \approx 0.0602` },
        ]}
        check={<>Very close. Both are above the rule of three, <M>{r`\tfrac{3}{60} = 0.05`}</M>. Why? The rule of three puts all 5% on one side, and these two-sided intervals only 2.5% on each. So they have to reach further.</>}
      />
    ),
  },

  // ---- band 3 · Hard ------------------------------------------------------------------
  {
    id: "w-c1",
    band: 3,
    statement: (
      <>Wilson&rsquo;s interval is the set of rates <M>p</M> with{" "}
        <M>{String.raw`|\hat p - p| \le z\sqrt{p(1-p)/n}`}</M>: the standard error uses the candidate <M>p</M>, not{" "}
        <M>{String.raw`\hat p`}</M>. For a count of 0, find this set in closed form and evaluate it at{" "}
        <M>{String.raw`n = 50`}</M>.</>
    ),
    hints: [
      <span key="h1">With p̂ = 0 the condition is p ≤ z√(p(1 − p)/n). Square it; p ≥ 0 lets you divide by p.</span>,
      <span key="h2">p² ≤ z²p(1 − p)/n gives p(1 + z²/n) ≤ z²/n, so p ≤ z²/(n + z²).</span>,
    ],
    answer: String.raw`\left[0,\ \tfrac{z^2}{n+z^2}\right];\ \ 0.0714`,
    verify: "0.0714",
    technique: "invert the test: keep every rate the count cannot rule out",
    solution: (
      <Solve
        idea={<>Go back to the definition: a rate <M>{r`p`}</M> belongs to the interval if the measured share is at most <M>{r`z`}</M> standard errors away, with the standard error <strong>of that rate <M>{r`p`}</M></strong>. For a count of 0 the measured share is 0, and you can solve the inequality exactly.</>}
        steps={[
          { do: <>The condition with <M>{r`\hat p = 0`}</M>.</>, math: r`p \le z\sqrt{\frac{p(1 - p)}{n}}` },
          { do: <>Square, and divide by <M>{r`p`}</M> (which is positive).</>, math: r`p \le \frac{z^2(1 - p)}{n}` },
          { do: <>Bring everything with <M>{r`p`}</M> to one side, and solve.</>, math: r`p\left(1 + \frac{z^2}{n}\right) \le \frac{z^2}{n} \quad\Rightarrow\quad p \le \frac{z^2}{n + z^2}` },
          { do: <>Put in <M>{r`n = 50`}</M>.</>, math: r`\frac{3.8416}{53.8416} \approx 0.0714` },
        ]}
        check={<>The simple interval would be “0 to 0”, because it uses the spread of the measured share, and that’s 0. Wilson asks a better question: which rates would make 0 errors unsurprising? The exact method says 0.0711, almost the same.</>}
      />
    ),
  },
  {
    id: "w-c2",
    band: 3,
    statement: (
      <>Derive the rule of three. If the true error rate is <M>p</M>, a test set of <M>n</M> shows no errors with chance{" "}
        <M>{String.raw`(1-p)^n`}</M>. Find the smallest rate for which that chance is at most 0.05, approximate it using{" "}
        <M>{String.raw`\ln(1-p) \approx -p`}</M>, and compare the exact bound, the approximation and{" "}
        <M>{String.raw`3/n`}</M> at <M>{String.raw`n = 30`}</M>.</>
    ),
    hints: [
      <span key="h1">Take logs: n ln(1 − p) ≤ ln 0.05.</span>,
      <span key="h2">With ln(1 − p) ≈ −p, the condition becomes p ≥ −ln(0.05)/n = 2.996/n.</span>,
    ],
    answer: String.raw`1 - 0.05^{1/n} \approx 2.996/n;\ \ 0.0950,\ 0.0999,\ 0.1`,
    verify: "0.0950, 0.0999",
    technique: "a zero count has probability (1 − p)ⁿ; a log turns the power into a product",
    solution: (
      <Solve
        idea={<>Where does the 3 in the rule of three come from? From <M>{r`\ln 0.05 = -2.996`}</M>. Write down the chance of a clean run, set it to 5%, and use <M>{r`\ln(1 - p) \approx -p`}</M>, which is good for small <M>{r`p`}</M>.</>}
        steps={[
          { do: <>A clean run has the chance <M>{r`(1 - p)^n`}</M>. Set it to 0.05 and solve exactly.</>, math: r`p = 1 - 0.05^{1/n}, \qquad n = 30: \quad 1 - 0.05^{1/30} \approx 0.0950` },
          { do: <>For small <M>{r`p`}</M>, <M>{r`\ln(1 - p)`}</M> is about <M>{r`-p`}</M>. Put that in, with <M>{r`n = 30`}</M>.</>, math: r`-np \approx \ln 0.05 = -2.99573 \quad\Rightarrow\quad p \approx \frac{2.99573}{30} \approx 0.0999` },
          { do: <>Rounded up, that’s the rule of three.</>, math: r`\frac{3}{30} = 0.1` },
        ]}
        check={<>The approximation is always a bit too large, since <M>{r`-\ln(1 - p) > p`}</M>. So the rule of three errs on the safe side: by 5% at <M>{r`n = 30`}</M>, and by less for larger <M>{r`n`}</M>.</>}
      />
    ),
  },
  {
    id: "w-c3",
    band: 3,
    statement: (
      <>A model&rsquo;s true accuracy is 0.99 and it is scored on 50 cases. Find the exact coverage of the plug-in 95%
        interval.</>
    ),
    hints: [
      <span key="h1">Work out, count by count from 50 downwards, whether k&rsquo;s interval reaches 0.99.</span>,
      <span key="h2">k = 50 gives [1, 1] and misses; k = 49, 48, 47 and 46 cover; k = 45 gives 0.9 ± 0.083, which stops at 0.983.</span>,
    ],
    answer: String.raw`0.3948`,
    verify: "0.3948",
    technique: "coverage is a sum over counts: find the counts that cover and add their chances",
    solution: (
      <Solve
        idea={<>Coverage again: for which counts does the simple interval contain 0.99? A perfect score gives an interval without width, so it misses. Going down from 49, find the last count whose interval still reaches 0.99.</>}
        steps={[
          { do: <>Does the interval for 46 right contain the true 0.99? Look at its upper end.</>, math: r`0.92 + 1.96\sqrt{\frac{0.92 \cdot 0.08}{50}} = 0.92 + 0.0752 = 0.9952 \quad \text{(contains 0.99)}` },
          { do: <>For 45 right, the upper end is already too low.</>, math: r`0.90 + 1.96\sqrt{\frac{0.90 \cdot 0.10}{50}} = 0.90 + 0.0832 = 0.9832 \quad \text{(doesn't)}` },
          { do: <>So add the chances of 46, 47, 48 and 49.</>, math: r`0.00145 + 0.01222 + 0.07562 + 0.30556 \approx 0.3948` },
        ]}
        check={<>The most likely result, 50 of 50, has the chance <M>{r`0.99^{50} = 0.605`}</M>, and that’s exactly the one that fails. So the “95% interval” works in 39% of cases. The better the model, the worse this interval.</>}
      />
    ),
  },
  {
    id: "w-c4",
    band: 3,
    statement: (
      <>A test set of <M>n</M> shows exactly one error. For a rare rate the count is close to Poisson with mean{" "}
        <M>{String.raw`\lambda = np`}</M>. Find the <M>{String.raw`\lambda`}</M> at which one error or fewer has chance
        0.05, and from it the 95% upper bound on the error rate for one error in 500 cases.</>
    ),
    hints: [
      <span key="h1">P(K ≤ 1) = e^(−λ)(1 + λ). Solve e^(−λ)(1 + λ) = 0.05 numerically.</span>,
      <span key="h2">Try λ = 4.7 and 4.8: the chance falls through 0.05 between them, at about 4.744.</span>,
    ],
    answer: String.raw`\lambda = 4.744;\ \ 0.00949`,
    verify: "4.744, 0.00949",
    technique: "for a rare rate the count is nearly Poisson: one error moves the bound from 3/n to 4.74/n",
    solution: (
      <Solve
        idea={<>For rare errors the count is nearly Poisson with mean <M>{r`\lambda = np`}</M>. You’ve seen one error. How large could <M>{r`\lambda`}</M> be so that “at most one error” still has a chance of 5%? Solve that by trying, and divide by <M>{r`n`}</M>.</>}
        steps={[
          { do: <>The chance of at most one.</>, math: r`e^{-\lambda}(1 + \lambda) = 0.05` },
          { do: <>There’s no formula for the solution. So try two values, one on each side of 0.05.</>, math: r`e^{-4.7} \cdot 5.7 \approx 0.0518, \qquad e^{-4.8} \cdot 5.8 \approx 0.0477` },
          { do: <>The solution lies between them.</>, math: r`\lambda \approx 4.744` },
          { do: <>The rate is the mean count divided by the number of cases.</>, math: r`\frac{4.744}{500} \approx 0.00949` },
        ]}
        check={<>With no errors the same equation is <M>{r`e^{-\lambda} = 0.05`}</M>, so <M>{r`\lambda \approx 3`}</M>: the rule of three. One error raises it to 4.74, two errors to 6.30. The exact binomial bound for one error in 500 is 0.00945.</>}
      />
    ),
  },
];
