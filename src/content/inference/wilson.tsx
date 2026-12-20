import { M, MathBlock } from "@/components/Math";
import type { Problem } from "@/components/Practice";

// Practice set for statistical-inference/an-interval-for-an-accuracy, to the standard in
// docs/math-pedagogy-plan.md §5. Every `verify` field is parsed out of this file by scripts/math_check.py,
// which recomputes the answer from the statement and fails on a mismatch.
//
// Conventions, as the page states them: z = 1.96 for 95%; for k right (or wrong) out of n, p̂ = k/n; the
// plug-in (Wald) interval is p̂ ± z√(p̂(1 − p̂)/n), Wilson's is (p̂ + z²/2n)/(1 + z²/n) ± z/(1 + z²/n) ·
// √(p̂(1 − p̂)/n + z²/4n²), and a one-sided 95% bound for a zero count is 1 − 0.05^(1/n), about 3/n.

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
      <>
        <p>With <M>{String.raw`\hat p = 0.9`}</M> and <M>{String.raw`z^2 = 3.8416`}</M>:</p>
        <MathBlock>{String.raw`\begin{gathered} \text{centre} = \frac{0.9 + 3.8416/100}{1 + 3.8416/50} = \frac{0.93842}{1.07683} = 0.8715, \\ \text{half-width} = \frac{1.96}{1.07683}\sqrt{\frac{0.9 \times 0.1}{50} + \frac{3.8416}{10{,}000}} = 1.8202 \times 0.04673 = 0.0851. \end{gathered}`}</MathBlock>
        <p>So 0.8715 ± 0.0851, from 0.7864 to 0.9565.</p>
        <p>
          <strong>Check:</strong> the plug-in interval is 0.9 ± 0.0832, from 0.8168 to 0.9832. Wilson&rsquo;s is about
          as wide but centred lower, pulled from 0.9 towards one half, because a count near the edge is lopsided.
        </p>
      </>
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
      <>
        <MathBlock>{String.raw`\frac{3}{300} = 0.01, \qquad 1 - 0.05^{1/300} = 1 - e^{\ln(0.05)/300} = 1 - e^{-0.009986} = 0.00994.`}</MathBlock>
        <p>
          <strong>Check:</strong> at the bound, the chance of seeing no errors is{" "}
          <M>{String.raw`(1 - 0.00994)^{300} = 0.050`}</M>. Any higher error rate would make a clean run of 300 rarer
          than one in twenty.
        </p>
      </>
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
      <>
        <MathBlock>{String.raw`0.05 \pm 1.96\sqrt{\frac{0.05 \times 0.95}{40}} = 0.05 \pm 0.0675 = -0.0175\ \text{to}\ 0.1175.`}</MathBlock>
        <p>The lower end is a negative error rate, which cannot exist.</p>
        <p>
          <strong>Check:</strong> Wilson&rsquo;s interval for the same count is 0.0138 to 0.1650: inside [0, 1], and
          shifted up, because with only two errors the true rate could easily be several times larger.
        </p>
      </>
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
      <>
        <MathBlock>{String.raw`\frac{500}{503.8416} = 0.9924, \qquad 0.9924 \times 0.824 + 0.0076 \times 0.5 = 0.8215.`}</MathBlock>
        <p>
          <strong>Check:</strong> the centre is also <M>{String.raw`(k + z^2/2)/(n + z^2) = 413.92/503.84 = 0.8215`}</M>:
          Wilson behaves like adding about two right and two wrong cases. On 500 cases that moves the centre by 0.0025;
          at the same score on 20 cases it would move it by 0.052, twenty times as much.
        </p>
      </>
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
      <>
        <MathBlock>{String.raw`P(K = 50) = 0.98^{50} = 0.3642.`}</MathBlock>
        <p>
          <strong>Check:</strong> more than a third of such test sets report &ldquo;1.0 ± 0&rdquo;, an interval that
          misses the truth by construction, since the truth is not 1.
        </p>
      </>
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
      <>
        <p>The half-widths are <M>{String.raw`1.96\sqrt{\hat p(1-\hat p)/5}`}</M>:</p>
        <MathBlock>{String.raw`\begin{gathered} k = 5{:}\ [1, 1]\ \text{misses}, \quad k = 4{:}\ 0.8 \pm 0.351\ \text{covers}, \quad k = 3{:}\ 0.6 \pm 0.429\ \text{covers}, \\ k = 2{:}\ 0.4 \pm 0.429 = [-0.029, 0.829]\ \text{covers}, \quad k = 1{:}\ 0.2 \pm 0.351\ \text{misses}. \end{gathered}`}</MathBlock>
        <MathBlock>{String.raw`\begin{gathered} P(2 \le K \le 4) = 10(0.8)^2(0.2)^3 + 10(0.8)^3(0.2)^2 + 5(0.8)^4(0.2) \\ = 0.0512 + 0.2048 + 0.4096 = 0.6656. \end{gathered}`}</MathBlock>
        <p>
          <strong>Check:</strong> the most likely single count, 4, covers, but the next most likely, 5, gives a
          zero-width interval. A third of the time the 95% interval misses.
        </p>
      </>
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
      <>
        <p>
          The bound <M>{String.raw`1 - 0.05^{1/n}`}</M> is at most 0.01 once <M>{String.raw`0.99^n \le 0.05`}</M>:
        </p>
        <MathBlock>{String.raw`n \ge \frac{\ln 0.05}{\ln 0.99} = \frac{-2.9957}{-0.01005} = 298.07 \to 299, \qquad \frac{3}{n} \le 0.01 \Rightarrow n \ge 300.`}</MathBlock>
        <p>
          <strong>Check:</strong> the rule of three is slightly conservative, and the gap is one case in 300. A single
          error anywhere in the run changes the question (problem 13).
        </p>
      </>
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
      <>
        <MathBlock>{String.raw`\begin{gathered} \tilde p = \frac{46.921}{53.842} = 0.8715, \qquad \tilde n = 53.842, \\ 0.8715 \pm 1.96\sqrt{\frac{0.8715 \times 0.1285}{53.842}} = 0.8715 \pm 0.0894 = 0.7821\ \text{to}\ 0.9609. \end{gathered}`}</MathBlock>
        <p>
          <strong>Check:</strong> the centre is exactly Wilson&rsquo;s, 0.8715 (problem 1), and the interval is a little
          wider, 0.1788 against 0.1701. It is the easiest repair of the plug-in interval to remember.
        </p>
      </>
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
      <>
        <MathBlock>{String.raw`1 - 0.025^{1/60} = 1 - e^{\ln(0.025)/60} = 1 - e^{-0.06148} = 0.0596, \qquad \frac{3.8416}{63.8416} = 0.0602.`}</MathBlock>
        <p>
          <strong>Check:</strong> both two-sided intervals put 2.5% in the upper tail, so their upper ends sit above the
          one-sided rule of three, <M>{String.raw`3/60 = 0.05`}</M>, which puts all 5% there.
        </p>
      </>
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
      <>
        <MathBlock>{String.raw`\begin{gathered} p \le z\sqrt{\frac{p(1-p)}{n}} \iff p^2 \le \frac{z^2 p(1-p)}{n} \iff p\left(1 + \frac{z^2}{n}\right) \le \frac{z^2}{n}\ \ (p > 0), \\ 0 \le p \le \frac{z^2}{n + z^2} = \frac{3.8416}{53.8416} = 0.0714. \end{gathered}`}</MathBlock>
        <p>
          The plug-in interval asks how far the truth can be from <M>{String.raw`\hat p`}</M> using{" "}
          <M>{String.raw`\hat p`}</M>&rsquo;s own spread, which is 0 here; Wilson asks which rates would make the count you
          saw unremarkable, and every rate up to 0.0714 would.
        </p>
        <p>
          <strong>Check:</strong> the Clopper&ndash;Pearson upper end for 0 of 50 is{" "}
          <M>{String.raw`1 - 0.025^{1/50} = 0.0711`}</M>, almost the same.
        </p>
      </>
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
      <>
        <MathBlock>{String.raw`\begin{gathered} (1-p)^n \le 0.05 \iff p \ge 1 - 0.05^{1/n}, \\ n\ln(1-p) \approx -np \le \ln 0.05 \iff p \ge \frac{2.996}{n}, \\ n = 30{:}\ \ 1 - 0.05^{1/30} = 0.0950, \qquad \frac{2.996}{30} = 0.0999, \qquad \frac{3}{30} = 0.1. \end{gathered}`}</MathBlock>
        <p>
          Since <M>{String.raw`-\ln(1-p) > p`}</M>, the approximation overstates the bound, so the rule of three is always
          on the safe side, by about 5% at <M>{String.raw`n = 30`}</M> and by less as <M>n</M> grows.
        </p>
        <p>
          <strong>Check:</strong> <M>{String.raw`(1 - 0.0950)^{30} = 0.050`}</M>.
        </p>
      </>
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
      <>
        <MathBlock>{String.raw`\begin{gathered} k = 46{:}\ 0.92 \pm 0.075 \ni 0.99, \qquad k = 45{:}\ 0.90 \pm 0.083 = [0.817, 0.983] \not\ni 0.99, \\ P(46 \le K \le 49) = 0.00145 + 0.01223 + 0.07562 + 0.30556 = 0.3948. \end{gathered}`}</MathBlock>
        <p>
          The count the test set most often shows, 50 of 50 (chance 0.605), is the one whose interval is a single point.
        </p>
        <p>
          <strong>Check:</strong> by symmetry this is also the coverage for an error rate of 0.01 on 50 cases. The lab
          draws it: at 50 cases the plug-in curve is at 0.39 at p = 0.99 and at 0.01, and lower still nearer the
          edges.
        </p>
      </>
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
      <>
        <MathBlock>{String.raw`\begin{gathered} e^{-4.7}(5.7) = 0.0518, \qquad e^{-4.8}(5.8) = 0.0477, \qquad e^{-\lambda}(1 + \lambda) = 0.05 \Rightarrow \lambda = 4.744, \\ p \le \frac{4.744}{500} = 0.00949. \end{gathered}`}</MathBlock>
        <p>
          With zero errors the same calculation gives <M>{String.raw`e^{-\lambda} = 0.05`}</M>, so{" "}
          <M>{String.raw`\lambda = 3.0`}</M>: the rule of three. Each further error raises the bound: one error to 4.74/
          <M>n</M>, two to 6.30/<M>n</M>.
        </p>
        <p>
          <strong>Check:</strong> the exact binomial bound for one error in 500 is 0.00945. Your test set had one
          confidently wrong case in 500, and the world&rsquo;s rate, 0.00297, is well under either bound.
        </p>
      </>
    ),
  },
];
