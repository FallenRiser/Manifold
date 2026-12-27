import Link from "next/link";
import { M, MathBlock } from "@/components/Math";
import { LessonHeader, Callout, Proof, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { PredictPrompt } from "@/components/PredictPrompt";
import { Backlinks } from "@/components/Backlinks";
import { Worked } from "@/components/Worked";
import { Practice } from "@/components/Practice";
import TIntervalLab from "@/components/labs/TIntervalLab";
import { INFERENCE_SETUP } from "@/lib/runtimeSetup";
import { T_INTERVAL_PROBLEMS } from "@/content/inference/tintervals";

const r = String.raw;
export const metadata = {
  title: "Intervals when σ is unknown — Manifold",
  description:
    "The t-interval, x̄ ± t·s/√n, for a handful of scores: fold scores, seeds, repeated runs. On the world, where every truth is known, five-fold intervals cover 95% for a stable model and less for an unstable one, and ten seeds scored on one test set cover a third of the time, because a t-interval sees only what varied between its scores. Four worked examples, then thirteen problems with complete solutions.",
};

const MINT = "var(--c-inference)";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const statement: React.CSSProperties = {
  background: "color-mix(in srgb, var(--c-inference) 7%, var(--surface))",
  border: "1px solid color-mix(in srgb, var(--c-inference) 28%, var(--border))",
  borderRadius: 12,
  padding: "14px 18px 4px",
  margin: "1.4rem 0",
};
const th: React.CSSProperties = {
  textAlign: "left", padding: "6px 18px 6px 0", color: "var(--muted)", fontWeight: 500,
  borderBottom: "1px solid var(--border-strong)", verticalAlign: "bottom",
};
const td: React.CSSProperties = {
  textAlign: "left", padding: "6px 18px 6px 0", color: "var(--ink)", borderBottom: "1px solid var(--border)",
  verticalAlign: "top",
};
// what the five scores varied over, and how often the 95% t-interval from five of them covered: page 7's
// independent test sets (20,000 samples), the seeds cell (10,000 test sets), scripts/inference_cases.py
// tinterval (2,000 training sets)
const VARIED: [string, string, string][] = [
  ["independent test sets", "the test cases", "94.8%"],
  ["seeds, a test set each", "the seed and the test cases", "95.4%"],
  ["folds, logistic regression", "the test fold; the model barely changes", "95.0%"],
  ["folds, depth-5 tree", "the test fold, while the training sample's luck is shared", "90.9%"],
  ["seeds, one shared test set", "the seed only", "41.9%"],
];

export default function TIntervalsPage() {
  return (
    <article>
      <LessonHeader
        chips={["Statistical inference", "Core idea"]}
        title={<>Intervals when σ is unknown</>}
        intro={<>The last page&rsquo;s interval leaned on 500 zeros and ones to estimate σ. A cross-validation run gives
          you five fold scores, and a careful experiment five seeds. With so few numbers, σ has to come from the numbers
          themselves and Student&rsquo;s t supplies the multiplier. Then a second question takes over: what did your five
          numbers actually vary over?</>}
      />

      <div className="lesson">
        <h2>The t-interval</h2>
        <p>
          The <Link href="/learn/statistical-inference/students-t" style={link}>Student&rsquo;s t page</Link> showed that
          for <M>n</M> scores drawn independently from a normal distribution, <M>{String.raw`(\bar x - \mu)/(s/\sqrt n)`}</M>{" "}
          follows Student&rsquo;s t with <M>{String.raw`n-1`}</M> degrees of freedom rather than the standard normal.
          Rearrange that statement the way the{" "}
          <Link href="/learn/statistical-inference/what-95-means" style={link}>last page</Link> rearranged the
          z-statistic, and you have the interval.
        </p>

        <div style={statement}>
          <p style={{ marginTop: 0 }}>
            If <M>{String.raw`x_1, \dots, x_n`}</M> are independent draws from a normal distribution with mean{" "}
            <M>{String.raw`\mu`}</M>, <M>{String.raw`\bar x`}</M> is their mean and <M>s</M> their standard deviation
            (dividing by <M>{String.raw`n-1`}</M>), and <M>t</M> is the <M>{String.raw`(1-\alpha/2)`}</M>-quantile of Student&rsquo;s
            t on <M>{String.raw`n-1`}</M> degrees of freedom, then the <strong>t-interval</strong>{" "}
            <M>{String.raw`\bar x \pm t\,s/\sqrt n`}</M> is a <M>{String.raw`(1-\alpha)`}</M> confidence interval for{" "}
            <M>{String.raw`\mu`}</M>:
          </p>
          <MathBlock>{String.raw`P\!\left(\bar x - t\frac{s}{\sqrt n} \le \mu \le \bar x + t\frac{s}{\sqrt n}\right) = 1 - \alpha.`}</MathBlock>
          <p>
            The coverage is exact at every <M>n</M> for normal data, and close for scores that are nearly normal. The 95%
            multiplier is 2.776 for five scores and 2.262 for ten, and from about thirty scores on it is within 5% of
            1.96. Everything rests on the word <em>independent</em>: the interval knows only the noise that made the{" "}
            <M>n</M> numbers differ from one another.
          </p>
        </div>

        <p>
          The commonest handful of scores comes from cross-validation. The cell cuts your 2,000 training rows into five
          folds, trains the model on four and scores it on the fifth, five times over, and builds the interval from the
          five scores:
        </p>

        <CodeBlock setup={INFERENCE_SETUP} fromScratch={codeFolds} withLibrary={codeFoldsLib} />
        <CodeOutput label="output · both tabs print this">{outFolds}</CodeOutput>

        <p>
          The five fold scores run from 0.805 to 0.865, a spread of <M>{String.raw`s = 0.0235`}</M>. The t-interval
          from them, 0.8008 to 0.8592, contains the truth, the model&rsquo;s accuracy on the world, 0.84293. With 1.96
          in place of 2.776 it would be 29% narrower, 0.8094 to 0.8506, which happens to contain the truth too. The
          Student&rsquo;s t page measured the cost over many repeats: with five independent scores, 1.96 covers 87.5% and
          t 94.8%.
        </p>
        <p>
          Two things are new here. The fold scores are not independent test sets: they come from one sample of 2,000
          rows, and the folds&rsquo; training sets overlap. And the truth, 0.84293, belongs to a model trained on all 2,000
          rows, while each fold model saw 1,600. Whether the interval still means what it says is a question for the
          world. First, a simpler case where the answer is stark.
        </p>

        <h2>Ten seeds, one test set</h2>
        <p>
          A random forest is random: two forests trained on the same rows with different seeds are different forests, and
          they score differently. A common way to report one is to train it with several seeds, score each on the test
          set, and quote the mean with an interval from the spread. The cell trains ten forests of 20 depth-5 trees on
          your training rows, seeds 0 to 9, scores each on every case of the world, and then asks how often such an
          interval holds what it is meant to hold: the forests&rsquo; average true accuracy.
        </p>

        <PredictPrompt
          accent={MINT}
          prompt={<>Ten forests that differ only in their seed are all scored on one test set of 500 cases, and a 95%
            t-interval is built from the ten scores. Over many test sets, how often does it contain the forests&rsquo;
            average true accuracy?</>}
          options={["About 95%", "About 85%", "About 60%", "About 33%"]}
          nudge="Locked in. The cell below answers it, for five seeds and for ten."
        />

        <CodeBlock setup={INFERENCE_SETUP} fromScratch={codeSeeds} />
        <CodeOutput>{outSeeds}</CodeOutput>

        <p>
          On your test set the ten forests score between 0.856 and 0.872, and the 95% interval from all ten, 0.8597 to
          0.8667, misses their true average, 0.8678. The interval from the first five, 0.8592 to 0.8720, just catches
          theirs, 0.8717. Over 10,000 test sets, the five-seed interval contains the truth 41.9% of the time and the
          ten-seed interval 31.8%. More seeds made it worse.
        </p>
        <p>
          The reason is what the scores share. All the forests met the same 500 cases, and they are right and wrong on
          largely the same ones: case by case, their right-or-wrong records correlate 0.83. When the test set
          happens to be hard, every score drops together, and nothing in their spread records it. The interval measures
          how the forests differ from one another on this test set; the test set&rsquo;s own luck, a standard error of
          about 0.015, is invisible to it. More seeds only narrow the interval around the wrong centre.
        </p>
        <p>
          Give each forest a test set of its own and the same recipe covers 95.4% with five seeds and 96.3% with ten:
          now the test-set luck differs from score to score, and <M>s</M> sees it. With one shared test set, the interval
          that describes the forests&rsquo; accuracy comes from the test set&rsquo;s cases: the last page&rsquo;s{" "}
          <M>{String.raw`\hat p \pm 1.96\sqrt{\hat p(1-\hat p)/500}`}</M>, applied to the mean score. It covers 96.3% and
          96.6%, with a half-width near 0.03 rather than 0.006 to 0.008. The seeds tell you how much the seed matters,
          which is worth knowing, and nothing about how precise the score is.
        </p>

        <h2>Five folds, shared training data</h2>
        <p>
          Fold scores sit in between. Each fold is scored on its own 400 cases, so the test-side luck does differ from
          fold to fold, as the t-interval needs. But any two folds&rsquo; training sets share 1,200 of their 1,600 rows,
          so the fold models share the training sample&rsquo;s luck, and how much that matters depends on how much a
          model changes with its training rows. The cell repeats the whole experiment on 200 fresh training sets of
          2,000 drawn from the world, for the stable logistic regression and for a depth-5 tree. It judges each interval
          against its own truth: the model refitted on that training set&rsquo;s 2,000 rows and scored on the 98,000
          world cases it never trained on. It trains 2,400 models, so give it about half a minute.
        </p>

        <CodeBlock setup={INFERENCE_SETUP} fromScratch={codeCV} />
        <CodeOutput>{outCV}</CodeOutput>

        <p>
          For logistic regression the five-fold t-interval covers 94.0% of these 200 training sets. Over 2,000 it
          covers 95.0%, and at ten folds 94.7%. Its fold models barely differ from one another, so the folds behave like
          independent test sets and t is the whole fix: 1.96 covers 86.7% at five folds. The real error of the mean,
          0.0088, is close to what the five scores report, 0.0083.
        </p>
        <p>
          The tree is another matter. Its t-interval covers 87.5% here, 90.9% over 2,000 training sets and 89.2% at ten
          folds, and its real error, 0.0112, is 1.29 times what <M>{String.raw`s/\sqrt5`}</M> says. Two things are wrong.
          A depth-5 tree changes noticeably with its training rows, and any two folds share three quarters of theirs, so
          the fold models share the training sample&rsquo;s luck. Their scores correlate about 0.05 (problem 11), agree
          more than independent scores would, and <M>s</M> comes out too small. And each fold model learned from 1,600
          rows, while the truth belongs to a tree trained on 2,000, which scores 0.3 points better on average. The mean
          of the folds sits low by that much, so the misses lean one way: the truth lay above the interval 6.5% of the
          time and below it 2.6%. Judged against the average 1,600-row tree, which removes the second problem, the
          interval still covers only 92.9%. No multiplier repairs either problem, because the information is not in the
          five numbers; the page on comparing across folds returns to it.
        </p>

        <LabFrame
          accent={MINT}
          tryThis={<>Start with the folds of the logistic regression and draw several hundreds: the tally settles near
            0.95, and the real error is about what <M>{String.raw`s/\sqrt n`}</M> says. Switch to the tree and watch the
            ratio rise. Then switch to seeds on one shared test set: the intervals are short, they rise and fall together
            with each test set, and most of them miss. Give each seed a test set of its own and the coverage comes
            back.</>}
          insight={<>Over 1,000 training sets, five-fold t-intervals cover 94.6% for logistic regression and 90.2% for
            the tree, with real errors 1.00 and 1.26 times what <M>{String.raw`s/\sqrt n`}</M> says; at ten folds they
            cover 94.9% and 88.8%. Using 1.96 in place of t costs 7 to 9 points of coverage at five folds and 3 to 5 at
            ten. Seeds on one shared test set have a real error 4.7 times what <M>{String.raw`s/\sqrt5`}</M> says (5.5
            with ten seeds), which is why their coverage collapses to 41% and 29%. With a test set each, the ratio drops
            below 1 and the coverage rises to 95 to 97%.</>}
        >
          <TIntervalLab />
        </LabFrame>

        <h2>What your scores varied over</h2>
        <p>
          One formula, five sources of scores, five different answers. The interval from five scores covers what it
          claims only when the scores differ for every reason the target does:
        </p>

        <div style={{ overflowX: "auto", margin: "1.2rem 0" }}>
          <table style={{ borderCollapse: "collapse", fontSize: 13.5 }}>
            <thead>
              <tr>
                <th style={th}>five scores from</th>
                <th style={th}>what differs between them</th>
                <th style={{ ...th, textAlign: "right", paddingRight: 0, whiteSpace: "nowrap" }}>95% t-interval covers</th>
              </tr>
            </thead>
            <tbody>
              {VARIED.map(([a, b, c]) => (
                <tr key={a}>
                  <td style={{ ...td, color: "var(--muted)" }}>{a}</td>
                  <td style={td}>{b}</td>
                  <td style={{ ...td, textAlign: "right", paddingRight: 0, fontVariantNumeric: "tabular-nums" }}>{c}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <Callout color={MINT} title="Say what varied">
          <p style={{ marginBottom: 0 }}>
            A result reported as &ldquo;0.866 ± 0.005&rdquo; cannot be read until it says over what. &ldquo;Five seeds on
            one test set of 500&rdquo; tells a reader that the ± is seed noise and that the test set adds its own ±0.03 at
            95%. &ldquo;Five-fold cross-validation of a depth-5 tree&rdquo; tells them the folds shared training data.
            Give <M>n</M>, <M>s</M>, the source of the variation and the multiplier, and anyone can rebuild the interval,
            or correct it.
          </p>
        </Callout>

        <h2>Four worked examples</h2>
        <p>
          Same shape as before: what the problem is really asking, which move to make and why, the steps, and an
          independent way to believe the answer. Try each before opening it.
        </p>

        <Worked
          n={1}
          verify="0.8300, 0.0235, 0.8008, 0.8592"
          title="Your five fold scores"
          technique="x̄ ± t·s/√n with n − 1 degrees of freedom: five scores take 2.776, not 1.96"
          given={<>Five-fold cross-validation of the model on your training rows scores 0.865, 0.8125, 0.8375, 0.805 and
            0.83. Give a 95% interval for its accuracy.</>}
          read={<>Five numbers, no known σ: the spread has to come from the five scores, and the multiplier from t on
            four degrees of freedom.</>}
          plan={<>Mean, <M>s</M> with <M>{String.raw`n-1`}</M>, standard error <M>{String.raw`s/\sqrt5`}</M>, then 2.776
            standard errors each way.</>}
          steps={[
            { do: <>Find the mean.</>, math: r`\bar x = \frac{0.865 + 0.8125 + 0.8375 + 0.805 + 0.83}{5} = \frac{4.15}{5} = 0.83` },
            { do: <>The distances from it:</>, math: r`0.035, \; -0.0175, \; 0.0075, \; -0.025, \; 0` },
            { do: <>Square, add, and divide by 4.</>, math: r`s^2 = \frac{0.0022125}{4} = 0.000553, \qquad s = 0.02352` },
            { do: <>The standard error of the mean:</>, math: r`\frac{0.02352}{\sqrt5} = 0.01052` },
            { do: <>Multiply by 2.776, for 4 degrees of freedom.</>, math: r`2.776 \cdot 0.01052 = 0.0292` },
            { do: <>Take it away from the mean, and add it.</>, math: r`0.83 - 0.0292 = 0.8008, \qquad 0.83 + 0.0292 = 0.8592` },
          ]}
          answer={<>0.8008 to 0.8592, with 95% confidence.</>}
          check={<>The cell printed the same interval, and the world&rsquo;s truth, 0.84293, is inside it. Over 200 fresh
            training sets, the cell below measures how often such an interval covers.</>}
          trap={<>Reporting &ldquo;0.830 ± 0.0235&rdquo;, the spread of single folds, as the uncertainty of the mean; or
            using 1.96, which for five independent normal scores is an 88% interval, not a 95% one.</>}
        />

        <Worked
          n={2}
          verify="0.8656, 0.0052, 0.8592, 0.8720, 0.8357, 0.8955"
          title="Five seeds, one test set"
          technique="the spread across seeds is seed noise only; the test set's noise comes from its cases"
          given={<>Five forests that differ only in their seed score 0.866, 0.872, 0.868, 0.858 and 0.864 on one test set
            of 500 cases. Build the 95% t-interval from the five scores, and the 95% interval that the test set&rsquo;s
            500 cases allow for their mean score. Which describes the forest&rsquo;s accuracy?</>}
          read={<>Two different noises: how the seeds differ, and how this test set differs from the world. The five
            scores share the second.</>}
          plan={<>The t-interval as usual; then <M>{String.raw`\bar x \pm 1.96\sqrt{\bar x(1-\bar x)/500}`}</M>, the last
            page&rsquo;s interval, applied to the mean score.</>}
          parts={[
            {
              title: <>The t-interval from the five scores</>,
              steps: [
                { do: <>The mean of the five is 0.8656, and their standard deviation 0.00518.</>, math: r`2.776 \cdot \frac{0.00518}{\sqrt5} = 0.0064` },
                { do: <>Take it away, and add it.</>, math: r`0.8656 - 0.0064 = 0.8592, \qquad 0.8656 + 0.0064 = 0.8720` },
              ],
              so: <>From 0.8592 to 0.8720</>,
            },
            {
              title: <>What the test set allows</>,
              steps: [
                { do: <>All five were scored on the same 500 cases. Another 500 would have moved all of them together. That noise is</>, math: r`1.96\sqrt{\frac{0.8656 \cdot 0.1344}{500}} = 0.0299` },
                { do: <>Take it away, and add it.</>, math: r`0.8656 - 0.0299 = 0.8357, \qquad 0.8656 + 0.0299 = 0.8955` },
              ],
              so: <>From 0.8357 to 0.8955</>,
            },
            {
              title: <>Which one is about the forest’s accuracy?</>,
              steps: [
                { do: <>The first one only knows how much the seeds differ on <em>these</em> 500 cases. It doesn’t know that the cases are a sample.</>, math: r`\frac{0.0299}{0.0064} \approx 4.7` },
              ],
              so: <>The second one, and it’s 4.7 times as wide.</>,
            },
          ]}
          answer={<>The t-interval is 0.8592 to 0.8720; the test set allows 0.8357 to 0.8955, 4.7 times as wide. Only the
            second is an interval for the forest&rsquo;s accuracy.</>}
          check={<>These are the first five forests of the seeds cell, scored on your test set. Their true average is
            0.8717, inside both intervals this time; across 10,000 test sets the t-interval covers 41.9% and the
            test set&rsquo;s interval 96.3%.</>}
          trap={<>Reading the t-interval as the accuracy&rsquo;s uncertainty. It says the seed hardly matters, which is
            useful, and nothing about how lucky the test set was.</>}
        />

        <Worked
          n={3}
          verify="16, 18"
          title="How many runs for ±0.01?"
          technique="t depends on n, so solve by trying values: the normal rule undercounts"
          given={<>Independent runs of a model, each scored on its own test set, vary with standard deviation about 0.02.
            How many runs give a 95% half-width of at most 0.01, by the normal rule and by t?</>}
          read={<>A planning question with a twist: the multiplier itself shrinks as runs are added.</>}
          plan={<>The normal rule solves <M>{String.raw`1.96 \times 0.02/\sqrt n \le 0.01`}</M> directly. With t, find
            the smallest <M>n</M> with <M>{String.raw`t_{n-1}/\sqrt n \le 0.5`}</M>, trying values near the normal
            answer.</>}
          parts={[
            {
              title: <>By the normal rule</>,
              steps: [
                { do: <>The half-width has to be at most 0.01.</>, math: r`1.96 \cdot \frac{0.02}{\sqrt n} \le 0.01` },
                { do: <>Solve for <M>{r`n`}</M>.</>, math: r`n \ge \left(\frac{1.96 \cdot 0.02}{0.01}\right)^2 = 3.92^2 = 15.4` },
              ],
              so: <>16 runs</>,
            },
            {
              title: <>By t</>,
              steps: [
                { do: <>Now the multiplier depends on <M>{r`n`}</M> too, so you can’t solve for it. Divide the condition by 0.02, and try numbers from 16 on.</>, math: r`\frac{t_{n-1}}{\sqrt n} \le 0.5` },
                { do: <>Look up the multipliers.</>, math: r`\begin{aligned}n = 16:&\quad \frac{2.131}{4} = 0.533\\ n = 17:&\quad \frac{2.120}{4.123} = 0.514\\ n = 18:&\quad \frac{2.110}{4.243} = 0.497\end{aligned}` },
              ],
              so: <>18 runs</>,
            },
          ]}
          answer={<>16 runs by the normal rule, 18 by t.</>}
          check={<>With 18 runs the half-width is <M>{String.raw`2.110 \times 0.02/4.243 = 0.00995`}</M>, just inside the
            target.</>}
          trap={<>Planning with 1.96 and then reporting with t: with 16 runs the t-interval reaches ±0.0107, missing the
            target you planned for.</>}
        />

        <Worked
          n={4}
          verify="0.0084, 0.8135, 0.8465"
          title="Pooling the folds"
          technique="every case is scored once across the folds: treat the 2,000 predictions as one test set"
          given={<>Across your five folds every one of the 2,000 training rows was scored exactly once, and 1,660 were
            right. Treat the 2,000 out-of-fold predictions as one test set and build its 95% interval. Compare it with the
            t-interval from the five fold scores.</>}
          read={<>The same predictions, summarised differently: one score on 2,000 cases instead of five scores on 400
            each.</>}
          plan={<>The accuracy is 0.83, the mean of the equal-sized folds; use the last page&rsquo;s interval with{" "}
            <M>{String.raw`n = 2000`}</M>.</>}
          steps={[
            { do: <>Every row was predicted once, by a model that hadn’t seen it. So treat the 2,000 predictions as one test set. The accuracy is</>, math: r`\frac{1660}{2000} = 0.83` },
            { do: <>Its standard error:</>, math: r`\sqrt{\frac{0.83 \cdot 0.17}{2000}} = 0.0084` },
            { do: <>Multiply by 1.96.</>, math: r`1.96 \cdot 0.0084 = 0.0165` },
            { do: <>Take it away, and add it.</>, math: r`0.83 - 0.0165 = 0.8135, \qquad 0.83 + 0.0165 = 0.8465` },
            { do: <>Compare with the half-width from the five fold scores, 0.0292.</>, math: r`1 - \frac{0.01646}{0.0292} = 0.436`, why: <>It’s 44% narrower.</> },
          ]}
          answer={<>0.8135 to 0.8465, against 0.8008 to 0.8592 from the fold scores: 44% narrower.</>}
          check={<>It contains the truth, 0.84293. It is narrower because it uses 1.96 and a spread estimated from 2,000
            cases. On the lab&rsquo;s 1,000 training sets it covers 95.0% for logistic regression and 86.8% for
            the tree.</>}
          trap={<>Taking the pooled interval as the better one because it is narrower. It treats the 2,000 predictions as
            independent and ignores the training side entirely, which is nearly true for logistic regression and not for
            the tree.</>}
        />

        <Practice
          problems={T_INTERVAL_PROBLEMS}
          accent={MINT}
          intro={<>Thirteen, in three bands. <M>s</M> is always the <M>{String.raw`n-1`}</M> standard deviation, and the t
            multipliers come from the table on the Student&rsquo;s t page; each problem quotes the ones it needs. The third
            band has progressive hints: take the first early and the second late.</>}
        />

        <h2>What the third band is testing</h2>
        <p>Each of the last four problems turns on a structural move rather than a formula:</p>
        <ul style={{ lineHeight: 1.75 }}>
          <li>
            <strong>Averaging more draws of one noise leaves a shared error untouched.</strong> Seeds on one test set
            narrow the interval like <M>{String.raw`1/\sqrt n`}</M> while the test set&rsquo;s luck stays whole.
          </li>
          <li>
            <strong>Correlation shows up as a ratio of two variances.</strong> The mean&rsquo;s real variance over{" "}
            <M>{String.raw`s^2/k`}</M> is <M>{String.raw`(1+(k-1)\rho)/(1-\rho)`}</M>, so a measured ratio gives{" "}
            <M>{String.raw`\rho`}</M> back.
          </li>
          <li>
            <strong>An interval can be too wide as well as too narrow.</strong> When <M>s</M> carries noise the target
            averages away, the pivot is a shrunk t and the coverage rises above its label.
          </li>
          <li>
            <strong>Reusing the same cases adds no information.</strong> Repeated cross-validation multiplies the scores,
            not the cases, so an interval that counts scores keeps shrinking past what the cases allow.
          </li>
        </ul>

        <Proof title="why the t-interval is exact for normal scores, why correlated scores make s/√n too small, and why a shared error is invisible to s">
          <p>
            <strong>Exactness.</strong> For independent normal scores,{" "}
            <M>{String.raw`T = (\bar x - \mu)/(s/\sqrt n)`}</M> has Student&rsquo;s t distribution with{" "}
            <M>{String.raw`n-1`}</M> degrees of freedom (proved on the Student&rsquo;s t page). The events below are the
            same event, so they have the same probability, <M>{String.raw`1-\alpha`}</M>, at every <M>n</M>:
          </p>
          <MathBlock>{String.raw`\{|T| \le t\} = \left\{\bar x - t\frac{s}{\sqrt n} \le \mu \le \bar x + t\frac{s}{\sqrt n}\right\}.`}</MathBlock>
          <p>
            <strong>Correlated scores.</strong> If the scores share a variance <M>{String.raw`\sigma^2`}</M> and every pair
            has correlation <M>{String.raw`\rho`}</M>, then
          </p>
          <MathBlock>{String.raw`\operatorname{Var}\bar x = \frac{\sigma^2\,(1 + (n-1)\rho)}{n}, \qquad \mathbb E\, s^2 = \sigma^2(1-\rho),`}</MathBlock>
          <p>
            so the squared standard error that <M>s</M> reports falls short of the real one by the factor{" "}
            <M>{String.raw`(1+(n-1)\rho)/(1-\rho)`}</M> on average. Positive correlation raises the first and lowers the
            second. At <M>{String.raw`n = 5`}</M> and <M>{String.raw`\rho = 0.05`}</M>, about the tree&rsquo;s, the factor is
            1.26, so the real standard error is 1.12 times the reported one.
          </p>
          <p style={{ marginBottom: 0 }}>
            <strong>A shared error.</strong> If every score is <M>{String.raw`\mu + c + e_j`}</M> with the same{" "}
            <M>c</M>, then <M>{String.raw`\bar x - \mu = c + \bar e`}</M>, while each deviation{" "}
            <M>{String.raw`x_j - \bar x = e_j - \bar e`}</M> no longer contains <M>c</M>. So <M>s</M> is exactly what it
            would be with <M>{String.raw`c = 0`}</M>: the width of the interval cannot respond to <M>c</M>. As <M>n</M>{" "}
            grows the width goes to 0 while <M>c</M> stays, and the coverage goes to <M>{String.raw`P(c = 0)`}</M>, which
            for a continuous shared error is 0.
          </p>
        </Proof>

        <Callout color={MINT} title="Where this goes next">
          <p style={{ marginBottom: 0 }}>
            Every interval so far has treated an accuracy as approximately normal and plugged in <M>{String.raw`\hat p`}</M>{" "}
            for its spread. On 50 cases that cost the last page four points of coverage, and near an accuracy of 0 or 1 it
            costs far more. The{" "}
            <Link href="/learn/statistical-inference/accuracy-intervals" style={link}>next page</Link> builds an interval
            for an accuracy that holds on few cases, and says what to report when a model makes no errors at all.
          </p>
        </Callout>

        <Backlinks
          label="Builds on"
          items={[
            { label: "Student's t", href: "/learn/statistical-inference/students-t" },
            { label: "What 95% means", href: "/learn/statistical-inference/what-95-means" },
            { label: "One split isn't enough: cross-validation", href: "/learn/evaluation/cross-validation" },
          ]}
        />
        <Backlinks
          label="Used by"
          items={[
            { label: "How many folds", href: "/learn/model-selection/how-many-folds" },
            { label: "The one-standard-error rule", href: "/learn/model-selection/one-standard-error-rule" },
          ]}
        />

        <PrevNext
          prev={{ href: "/learn/statistical-inference/what-95-means", label: "What 95% means" }}
          next={{ href: "/learn/statistical-inference/accuracy-intervals", label: "An interval for an accuracy" }}
        />
      </div>
    </article>
  );
}

const codeFolds = `from scipy.stats import t

# your 2,000 training rows, cut into 5 folds the way KFold(5, shuffle=True, random_state=0) cuts them
order = np.random.RandomState(0).permutation(len(y_train))
fold = np.empty(len(y_train), dtype=int)
fold[order] = np.arange(len(y_train)) // 400
scores = []
for j in range(5):
    te = fold == j                     # fold j is scored; the other four train
    f = LogisticRegression(solver="newton-cholesky", tol=1e-12).fit(X_train[~te], y_train[~te])
    scores.append(np.mean(f.predict(X_train[te]) == y_train[te]))
scores = np.array(scores)
n, m, s = scores.size, scores.mean(), scores.std(ddof=1)
se = s / np.sqrt(n)
c = t.ppf(0.975, n - 1)                # 2.776 for 4 degrees of freedom
print("fold scores:", " ".join(f"{v:.4f}" for v in scores))
print(f"mean {m:.4f}, s {s:.4f}, standard error s/sqrt(5) = {se:.4f}")
print(f"95% t-interval (multiplier {c:.3f}): {m - c * se:.4f} to {m + c * se:.4f}")
print(f"95% with 1.96 instead:            {m - 1.96 * se:.4f} to {m + 1.96 * se:.4f}")
print(f"the model trained on all 2,000 rows, on the world: {right.mean():.5f}")`;

const codeFoldsLib = `from scipy.stats import t, norm
from sklearn.model_selection import KFold, cross_val_score

scores = cross_val_score(LogisticRegression(solver="newton-cholesky", tol=1e-12), X_train, y_train,
                         cv=KFold(5, shuffle=True, random_state=0))
n, m, s = scores.size, scores.mean(), scores.std(ddof=1)
se = s / np.sqrt(n)
lo, hi = t.interval(0.95, n - 1, loc=m, scale=se)
zlo, zhi = norm.interval(0.95, loc=m, scale=se)
print("fold scores:", " ".join(f"{v:.4f}" for v in scores))
print(f"mean {m:.4f}, s {s:.4f}, standard error s/sqrt(5) = {se:.4f}")
print(f"95% t-interval (multiplier {t.ppf(0.975, n - 1):.3f}): {lo:.4f} to {hi:.4f}")
print(f"95% with 1.96 instead:            {zlo:.4f} to {zhi:.4f}")
print(f"the model trained on all 2,000 rows, on the world: {right.mean():.5f}")`;

const outFolds = `fold scores: 0.8650 0.8125 0.8375 0.8050 0.8300
mean 0.8300, s 0.0235, standard error s/sqrt(5) = 0.0105
95% t-interval (multiplier 2.776): 0.8008 to 0.8592
95% with 1.96 instead:            0.8094 to 0.8506
the model trained on all 2,000 rows, on the world: 0.84293`;

const codeSeeds = `from scipy.stats import t
from sklearn.ensemble import RandomForestClassifier

# ten forests that differ only in their seed, each scored on every case of the world
hits = np.array([RandomForestClassifier(n_estimators=20, max_depth=5, random_state=seed)
                 .fit(X_train, y_train).predict(X_world) == y_world for seed in range(10)])
print("true accuracy of each forest:", " ".join(f"{a:.4f}" for a in hits.mean(axis=1)))
mine = hits[:, test].mean(axis=1)
print("each forest on your test set:", " ".join(f"{a:.3f}" for a in mine))
for n in (5, 10):
    h = t.ppf(0.975, n - 1) * mine[:n].std(ddof=1) / np.sqrt(n)
    print(f"{n:>2} seeds on your test set: mean {mine[:n].mean():.4f}, t-interval {mine[:n].mean() - h:.4f}"
          f" to {mine[:n].mean() + h:.4f}; their true average {hits[:n].mean():.4f}")

rng = np.random.default_rng(10)
shared, own = [], []
for _ in range(10):                    # 10,000 fresh test sets of 500 cases, in chunks of 1,000
    idx = rng.integers(0, N, (1000, 500))
    shared.append(hits[:, idx].mean(axis=2))                    # every forest on the SAME test set
    idx2 = rng.integers(0, N, (10, 1000, 500))
    own.append(np.array([hits[j, idx2[j]].mean(axis=1) for j in range(10)]))   # each on its own
shared, own = np.concatenate(shared, axis=1), np.concatenate(own, axis=1)

print()
print("                                   covers   average half-width")
for n in (5, 10):
    target = hits[:n].mean()
    c = t.ppf(0.975, n - 1)
    for label, sc in (("one shared test set", shared[:n]), ("a test set each", own[:n])):
        half = c * sc.std(axis=0, ddof=1) / np.sqrt(n)
        cover = np.mean(np.abs(sc.mean(axis=0) - target) <= half)
        print(f"{n:>2} seeds, {label:<22} {cover:>8.4f} {half.mean():>20.4f}")
    m = shared[:n].mean(axis=0)
    half = 1.96 * np.sqrt(m * (1 - m) / 500)   # the shared test set's own interval, on the mean score
    cover = np.mean(np.abs(m - target) <= half)
    print(f"{n:>2} seeds, {'shared, from its cases':<22} {cover:>8.4f} {half.mean():>20.4f}")`;

const outSeeds = `true accuracy of each forest: 0.8711 0.8768 0.8705 0.8684 0.8718 0.8682 0.8580 0.8687 0.8618 0.8630
each forest on your test set: 0.866 0.872 0.868 0.858 0.864 0.864 0.858 0.864 0.862 0.856
 5 seeds on your test set: mean 0.8656, t-interval 0.8592 to 0.8720; their true average 0.8717
10 seeds on your test set: mean 0.8632, t-interval 0.8597 to 0.8667; their true average 0.8678

                                   covers   average half-width
 5 seeds, one shared test set      0.4194               0.0080
 5 seeds, a test set each          0.9544               0.0179
 5 seeds, shared, from its cases   0.9630               0.0292
10 seeds, one shared test set      0.3179               0.0058
10 seeds, a test set each          0.9629               0.0112
10 seeds, shared, from its cases   0.9656               0.0296`;

const codeCV = `from scipy.stats import t

def fresh(name):
    if name == "logistic regression":
        return LogisticRegression(solver="newton-cholesky", tol=1e-12)
    return DecisionTreeClassifier(max_depth=5, random_state=0)

names = ("logistic regression", "depth-5 tree")
err, se = {nm: [] for nm in names}, {nm: [] for nm in names}
rng = np.random.default_rng(9)
for r in range(200):
    idx = rng.choice(N, 2000, replace=False)       # a fresh training set from the world, in random order
    folds = idx.reshape(5, 400)
    for nm in names:
        scores = []
        for j in range(5):
            tr = np.concatenate([folds[i] for i in range(5) if i != j])
            f = fresh(nm).fit(X_world[tr], y_world[tr])
            scores.append(np.mean(f.predict(X_world[folds[j]]) == y_world[folds[j]]))
        hit = fresh(nm).fit(X_world[idx], y_world[idx]).predict(X_world) == y_world
        truth = (hit.sum() - hit[idx].sum()) / (N - 2000)   # on the world cases it never trained on
        err[nm].append(np.mean(scores) - truth)
        se[nm].append(np.std(scores, ddof=1) / np.sqrt(5))

c = t.ppf(0.975, 4)
print("200 training sets, 5 folds each   t covers   1.96 covers   real error of the mean   s/sqrt(5) says")
for nm in names:
    e, s = np.array(err[nm]), np.array(se[nm])
    print(f"{nm:<32} {np.mean(np.abs(e) <= c * s):>9.3f} {np.mean(np.abs(e) <= 1.96 * s):>13.3f}"
          f" {e.std():>24.4f} {np.sqrt(np.mean(s ** 2)):>16.4f}")`;

const outCV = `200 training sets, 5 folds each   t covers   1.96 covers   real error of the mean   s/sqrt(5) says
logistic regression                  0.940         0.865                   0.0088           0.0083
depth-5 tree                         0.875         0.775                   0.0112           0.0087`;
