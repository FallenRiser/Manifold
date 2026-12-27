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
import SawtoothLab from "@/components/labs/SawtoothLab";
import { INFERENCE_SETUP } from "@/lib/runtimeSetup";
import { WILSON_PROBLEMS } from "@/content/inference/wilson";

const r = String.raw;
export const metadata = {
  title: "An interval for an accuracy — Manifold",
  description:
    "Why the plug-in interval p̂ ± 1.96√(p̂(1 − p̂)/n) fails on few cases and near 0 or 1, measured exactly on the world: on 100 cases it catches the model's confidently-wrong rate a quarter of the time. Wilson's interval, the Clopper–Pearson interval, the saw-tooth of coverage, and the rule of three for a count of zero. Four worked examples, then thirteen problems with complete solutions.",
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

export default function AccuracyIntervalsPage() {
  return (
    <article>
      <LessonHeader
        chips={["Statistical inference", "Core idea"]}
        title={<>An interval for an accuracy</>}
        intro={<>Every interval so far has treated an accuracy as roughly normal and plugged <M>{String.raw`\hat p`}</M>{" "}
          into its standard error. That costs nothing on 500 cases at 0.84, and a great deal on 20 cases, or for a rate
          near 0 or 1, such as how often a model is confidently wrong. This page measures the damage exactly, then builds
          the interval that should replace the plug-in one by default.</>}
      />

      <div className="lesson">
        <h2>Where the plug-in interval breaks</h2>
        <p>
          An accuracy on <M>n</M> cases is a count <M>k</M> out of <M>n</M>, and a count has only{" "}
          <M>{String.raw`n+1`}</M> possible values. So the coverage of any interval can be computed exactly, with no
          simulation: list every count, check whether its interval contains the true rate, and add up the chances of the
          counts that do. The cell does that for the plug-in interval{" "}
          <M>{String.raw`\hat p \pm 1.96\sqrt{\hat p(1-\hat p)/n}`}</M> at two rates from the world: the model&rsquo;s
          accuracy, and the share of cases on which it is <em>confidently wrong</em>, meaning wrong while giving its
          answer a probability of at least 0.99.
        </p>

        <CodeBlock setup={INFERENCE_SETUP} fromScratch={codeBreak} withLibrary={codeBreakLib} />
        <CodeOutput label="output · both tabs print this">{outBreak}</CodeOutput>

        <p>
          At the world&rsquo;s accuracy the plug-in interval is fine from about 100 cases. At 50 it covers 90.3%, the
          exact figure behind the 90.7% that{" "}
          <Link href="/learn/statistical-inference/what-95-means" style={link}>ten thousand simulated test sets</Link>{" "}
          found. At 20 cases it covers 83.7%, and 58% of its intervals reach above 1.
        </p>
        <p>
          The confidently-wrong rate, 0.297%, is where it falls apart. On 100 cases, 74% of test sets contain no
          confidently wrong case at all; the plug-in interval is then 0 to 0, which misses the truth by construction, and
          it covers 25.7% of the time. On 500 cases it covers 77%, and 71% of its intervals start below zero. Even 2,000
          cases leave it at 92.8%. Two things go wrong at once. Near an edge the count is lopsided, so a symmetric
          interval sits in the wrong place. And <M>{String.raw`\hat p(1-\hat p)`}</M> is smallest exactly where the count
          says least, so the interval is narrowest when it should be widest.
        </p>

        <h2>Keep the rates the count cannot rule out</h2>
        <p>
          The plug-in interval asks how far the truth could be from <M>{String.raw`\hat p`}</M>, judging distance by{" "}
          <M>{String.raw`\hat p`}</M>&rsquo;s own spread. Turn the question around: for each candidate rate <M>p</M>,
          would the count you saw be unremarkable? Call it unremarkable if <M>{String.raw`\hat p`}</M> lies within{" "}
          <M>z</M> standard errors of <M>p</M>, with the standard error worked out at <M>p</M> itself. The candidates that
          pass form an interval, and because the condition is a quadratic inequality in <M>p</M>, the interval has a
          closed form.
        </p>

        <div style={statement}>
          <p style={{ marginTop: 0 }}>
            For <M>k</M> successes in <M>n</M> trials, with <M>{String.raw`\hat p = k/n`}</M> and <M>z</M> the{" "}
            <M>{String.raw`(1-\alpha/2)`}</M>-quantile of the standard normal, the <strong>Wilson interval</strong> is the
            set of <M>p</M> with <M>{String.raw`|\hat p - p| \le z\sqrt{p(1-p)/n}`}</M>:
          </p>
          <MathBlock>{String.raw`\frac{\hat p + \dfrac{z^2}{2n}}{1 + \dfrac{z^2}{n}} \;\pm\; \frac{z}{1 + \dfrac{z^2}{n}}\sqrt{\frac{\hat p(1-\hat p)}{n} + \frac{z^2}{4n^2}}.`}</MathBlock>
          <p>
            It always lies inside [0, 1] and has width even when <M>{String.raw`k = 0`}</M> or <M>{String.raw`k = n`}</M>.
            Its centre is <M>{String.raw`\hat p`}</M> pulled towards one half with weight <M>{String.raw`z^2/(n+z^2)`}</M>,
            much as if two right and two wrong cases had been added. The <strong>Clopper&ndash;Pearson</strong> interval
            instead inverts the exact binomial tails, putting at most <M>{String.raw`\alpha/2`}</M> in each, and covers
            at least <M>{String.raw`1-\alpha`}</M> at every rate.
          </p>
        </div>

        <p>
          The cell builds all three intervals for four counts from your test set: the accuracy and the confidently-wrong
          rate, each on all 500 cases and on a small slice of them.
        </p>

        <CodeBlock setup={INFERENCE_SETUP} fromScratch={codeWilson} withLibrary={codeWilsonLib} />
        <CodeOutput label="output · both tabs print this">{outWilson}</CodeOutput>

        <p>
          On all 500 cases the three intervals for the accuracy agree to within 0.003, so nothing on the earlier pages
          changes. Your first 20 cases score 19 of 20, and there the plug-in interval runs from 0.8545 to 1.0455: it
          reaches past 1 and misses the truth, 0.84293. Wilson&rsquo;s, 0.7639 to 0.9911, holds it. For the
          confidently-wrong rate, your 500 cases contain exactly one; the plug-in interval starts below zero, and
          Wilson&rsquo;s runs from 0.0004 to 0.0112, lopsided around 0.002 the way the count is. The first 100 cases
          contain none, and the plug-in interval is 0 to 0 while Wilson&rsquo;s reaches 0.037.
        </p>

        <h2>The saw-tooth</h2>
        <p>
          Coverage changes with the true rate, and not smoothly. As <M>p</M> moves past the edge of some count&rsquo;s
          interval, that count&rsquo;s whole chance drops into or out of the sum, and the coverage jumps. The cell
          computes the exact coverage of all three intervals at every rate from 0.001 to 0.999, at four test-set sizes.
          First, a prediction.
        </p>

        <PredictPrompt
          accent={MINT}
          prompt={<>On 50 cases, averaged over every true rate from 0.001 to 0.999, which 95% interval covers closest to
            95%?</>}
          options={["The plug-in interval", "Wilson's interval", "Clopper–Pearson, the exact one", "All three, within a point"]}
          nudge="Locked in. The average column of the cell below answers it."
        />

        <CodeBlock setup={INFERENCE_SETUP} fromScratch={codeSaw} />
        <CodeOutput>{outSaw}</CodeOutput>

        <p>
          On 50 cases, averaged over every rate, the plug-in interval covers 90.2%, Wilson&rsquo;s 95.2% and the
          Clopper&ndash;Pearson interval 96.9%. The interval called exact is not the one closest to 95%. It guarantees at
          least 95% at every rate, and since a count cannot hit 95% exactly, it overshoots almost everywhere and is wider
          for it. Wilson&rsquo;s dips below 95% at some rates and rises above at others, and averages out right; its worst
          case on 50 cases is 86.1%, within a few thousandths of an edge. The plug-in interval covers under 93% at 40% of
          all rates on 50 cases, and at 4.6% of them even on 500.
        </p>

        <LabFrame
          accent={MINT}
          tryThis={<>Start with the plug-in interval on 50 cases and drag the rate from the middle towards 1. The curve
            saw-tooths around 0.95, then collapses near the edge, and the bars show why: the tallest bar there, 50 of 50,
            is mint green. Switch to Wilson and to Clopper&ndash;Pearson at the same rate. Then jump to the confidently-wrong
            rate and try 100 and 500 cases.</>}
          insight={<>On 50 cases the plug-in interval averages 0.9015 over all rates, Wilson&rsquo;s 0.9517 and
            Clopper&ndash;Pearson&rsquo;s 0.9693, never below 0.9527. At a rate of 0.003, the plug-in interval covers
            0.1395 on 50 cases and 0.2595 on 100; Wilson&rsquo;s covers 0.8605 and 0.9633. Wilson&rsquo;s own weak spot is
            the very edge on few cases. Clopper&ndash;Pearson has none and pays for it in width.</>}
        >
          <SawtoothLab />
        </LabFrame>

        <h2>When the count is zero</h2>
        <p>
          A test set with no errors at all is common for a rare event, and it is the case the plug-in interval handles
          worst: 0 ± 0. The useful question is one-sided: how large could the rate be and still make a clean run
          unremarkable? If the rate is <M>p</M>, a test set of <M>n</M> shows no events with chance{" "}
          <M>{String.raw`(1-p)^n`}</M>, and that chance is at most 0.05 once <M>{String.raw`p \ge 1 - 0.05^{1/n}`}</M>,
          which is very nearly <M>{String.raw`3/n`}</M>. That is the <strong>rule of three</strong>: no events in{" "}
          <M>n</M> cases put the rate below <M>{String.raw`3/n`}</M> with 95% confidence.
        </p>

        <CodeBlock setup={INFERENCE_SETUP} fromScratch={codeZero} />
        <CodeOutput>{outZero}</CodeOutput>

        <p>
          On 100 cases, 74% of test sets show no confidently wrong prediction, the plug-in upper end is then 0, and it
          covers only 26% of the time. The exact upper end, the 95% point of a beta distribution, which for a zero count
          is <M>{String.raw`1 - 0.05^{1/n}`}</M>, never misses here: for a zero count it is 0.0295 on 100 cases, close to
          3/100. On 1,000 cases the zero-count bound, 0.00299, sits just above the truth, 0.00297. Read the rule both
          ways. &ldquo;No errors in 300 cases&rdquo; supports an error rate below 1%, not 0%, and a claim of below 0.1%
          needs about 3,000 clean cases (problem 7 counts them exactly for 1%).
        </p>

        <Callout color={MINT} title="An old fix, slowly adopted">
          <p style={{ marginBottom: 0 }}>
            Edwin Bidwell Wilson published his interval in 1927, and Clopper and Pearson theirs in 1934, yet the plug-in
            interval stayed the textbook default for most of the century. In 1998 Agresti and Coull showed that the
            approximate intervals beat the &ldquo;exact&rdquo; one on average coverage, and in 2001 Brown, Cai and DasGupta
            showed that the plug-in interval&rsquo;s coverage is erratic even with hundreds of cases, recommending
            Wilson&rsquo;s among its replacements. Libraries now offer Wilson&rsquo;s interval as a one-word option, and it
            costs nothing to use it everywhere.
          </p>
        </Callout>

        <h2>Four worked examples</h2>
        <p>
          Same shape as before: what the problem is really asking, which move to make and why, the steps, and an
          independent way to believe the answer. Try each before opening it.
        </p>

        <Worked
          n={1}
          verify="0.8215, 0.7882, 0.8549"
          title="Wilson on your test set"
          technique="Wilson's centre is p̂ pulled towards one half; its half-width keeps a z²/4n² term that never vanishes"
          given={<>The model gets 412 of your 500 test cases right. Find Wilson&rsquo;s 95% interval, centre first.</>}
          read={<>A plain accuracy on plenty of cases: the answer should sit close to the plug-in interval, 0.7906 to
            0.8574, which makes it a good place to learn the formula.</>}
          plan={<>Compute <M>{String.raw`z^2/n`}</M>, then the centre and the half-width from the statement.</>}
          steps={[
            { do: <>Start with the number that both parts of Wilson’s formula need.</>, math: r`\frac{z^2}{n} = \frac{1.96^2}{500} = \frac{3.8416}{500} = 0.0076832` },
            { do: <><strong>The centre.</strong> Take the observed accuracy, <M>{r`\tfrac{412}{500} = 0.824`}</M>. Add half of that number, and divide by 1 plus that number.</>, math: r`\frac{0.824 + 0.0038416}{1 + 0.0076832} = \frac{0.8278416}{1.0076832} = 0.8215`, why: <>The centre has moved a little from 0.824 towards one half.</> },
            { do: <><strong>The half-width.</strong> Under the root stands the usual variance, and a small extra term.</>, math: r`\sqrt{\frac{0.824 \cdot 0.176}{500} + \frac{3.8416}{4 \cdot 500^2}} = 0.017143` },
            { do: <>Multiply by 1.96, and divide by the same number as before.</>, math: r`\frac{1.96}{1.0076832} \cdot 0.017143 = 0.0333` },
            { do: <>Take that away from the centre, and add it.</>, math: r`0.8215 - 0.0333 = 0.7882, \qquad 0.8215 + 0.0333 = 0.8548`, why: <>With all decimals the upper end is 0.8549.</> },
          ]}
          answer={<>0.8215 ± 0.0333, from 0.7882 to 0.8549.</>}
          check={<>The cell printed the same interval. It is the plug-in interval moved down by 0.0025: on 500 cases at
            0.824 the choice barely matters.</>}
          trap={<>Dropping the <M>{String.raw`z^2/4n^2`}</M> term because it is tiny. Here it is, but at{" "}
            <M>{String.raw`k = 0`}</M> it is the whole half-width; without it Wilson collapses to a single point, just
            like the plug-in interval.</>}
        />

        <Worked
          n={2}
          verify="0.0582, 0.06, 0.9286"
          title="Fifty right out of fifty"
          technique="for a zero count, solve (1 − p)ⁿ = 0.05: the bound is 1 − 0.05^(1/n), about 3/n"
          given={<>A model gets all 50 test cases right. What does the plug-in interval say? Give the exact one-sided 95%
            upper bound on its error rate, the rule-of-three bound, and Wilson&rsquo;s two-sided 95% interval for its
            accuracy.</>}
          read={<>Zero errors: a count at the edge, where the plug-in interval has nothing to say.</>}
          plan={<>The one-sided bound asks for the error rate at which a clean run of 50 has chance 0.05. Wilson&rsquo;s
            lower end for <M>{String.raw`k = n`}</M> is <M>{String.raw`n/(n+z^2)`}</M>, the mirror of problem 10.</>}
          parts={[
            {
              title: <>The plug-in interval</>,
              steps: [
                { do: <>The observed accuracy is 1, so its estimated variance is <M>{r`1 \cdot 0 = 0`}</M>.</>, math: r`1 \pm 1.96\sqrt{\frac{1 \cdot 0}{50}} = 1 \pm 0` },
              ],
              so: <>It’s the single point 1, as if you were completely sure.</>,
            },
            {
              title: <>The exact upper bound for the error rate</>,
              steps: [
                { do: <>Suppose the true error rate is <M>{r`q`}</M>. Then a clean run of 50 has the chance <M>{r`(1 - q)^{50}`}</M>. Look for the <M>{r`q`}</M> at which that’s 0.05.</>, math: r`(1 - q)^{50} = 0.05` },
                { do: <>Take the 50th root, and solve for <M>{r`q`}</M>.</>, math: r`q = 1 - 0.05^{1/50} = 0.0582` },
              ],
              so: <>0.0582</>,
            },
            {
              title: <>The rule of three</>,
              steps: [
                { do: <>For zero errors, divide 3 by the number of cases.</>, math: r`\frac{3}{50} = 0.06` },
              ],
              so: <>0.06, nearly the same</>,
            },
            {
              title: <>Wilson’s interval</>,
              steps: [
                { do: <>With all cases right, the upper end is 1. The lower end becomes very short.</>, math: r`\frac{n}{n + z^2} = \frac{50}{50 + 3.8416} = 0.9286` },
              ],
              so: <>From 0.9286 to 1</>,
            },
          ]}
          answer={<>The plug-in interval is the point 1. The error rate is below 0.0582 with 95% confidence (0.06 by the
            rule of three), and Wilson&rsquo;s interval for the accuracy is 0.9286 to 1.</>}
          check={<>At an error rate of 0.0582, a clean run of 50 has chance <M>{String.raw`0.9418^{50} = 0.050`}</M>.</>}
          trap={<>Reporting 100% accuracy. Fifty clean cases are consistent with an error rate near 6%, a mistake in every
            seventeen cases.</>}
        />

        <Worked
          n={3}
          verify="-0.0019, 0.0059, 0.0004, 0.0112"
          title="One confidently wrong case in 500"
          technique="near an edge, use Wilson: it is lopsided the way the count is"
          given={<>Your 500 test cases contain one on which the model is confidently wrong. Give the plug-in and Wilson 95%
            intervals for the confidently-wrong rate.</>}
          read={<>A rate near zero with a count of one: the case where the two intervals part company.</>}
          plan={<>Both formulas with <M>{String.raw`\hat p = 0.002`}</M>; <M>{String.raw`z^2/n`}</M> is 0.0076832, as in
            the first example.</>}
          parts={[
            {
              title: <>The plug-in interval</>,
              steps: [
                { do: <>One case in 500 is a rate of</>, math: r`\hat p = \frac{1}{500} = 0.002` },
                { do: <>Find the half-width.</>, math: r`1.96\sqrt{\frac{0.002 \cdot 0.998}{500}} = 0.0039` },
                { do: <>Take it away, and add it.</>, math: r`0.002 - 0.0039 = -0.0019, \qquad 0.002 + 0.0039 = 0.0059` },
              ],
              so: <>From −0.0019 to 0.0059. A rate can’t be negative.</>,
            },
            {
              title: <>Wilson’s interval</>,
              steps: [
                { do: <>The centre, with <M>{r`\tfrac{z^2}{n} = 0.0076832`}</M> as in the first example:</>, math: r`\frac{0.002 + 0.0038416}{1.0076832} = 0.0058`, why: <>That’s nearly three times the observed rate. With so few errors, Wilson pulls hard towards one half.</> },
                { do: <>The half-width:</>, math: r`\frac{1.96}{1.0076832}\sqrt{\frac{0.002 \cdot 0.998}{500} + \frac{3.8416}{4 \cdot 500^2}} = 0.0054` },
                { do: <>Take it away, and add it.</>, math: r`0.0058 - 0.0054 = 0.0004, \qquad 0.0058 + 0.0054 = 0.0112` },
              ],
              so: <>From 0.0004 to 0.0112</>,
            },
          ]}
          answer={<>Plug-in: −0.0019 to 0.0059. Wilson: 0.0004 to 0.0112.</>}
          check={<>The cell printed both. The world&rsquo;s rate, 0.00297, is inside each, but only Wilson&rsquo;s respects
            the shape of the count: it reaches 0.0016 below the observed 0.002 and 0.0092 above it.</>}
          trap={<>Clipping the plug-in interval at zero and reporting 0 to 0.0059. Clipping removes the impossible end and
            leaves the other one too low: the exact upper end is 0.0111.</>}
        />

        <Worked
          n={4}
          verify="0.6497"
          title="The saw-tooth by hand"
          technique="coverage is a sum over counts: find the counts whose interval holds p and add their chances"
          given={<>A model&rsquo;s true accuracy is 0.9, and it is scored on 10 cases. Find the exact coverage of the
            plug-in 95% interval.</>}
          read={<>Coverage is a statement about all eleven counts the test set could show, weighted by their chances.</>}
          plan={<>For each count, check whether its interval reaches 0.9; add the binomial chances of those that do.</>}
          steps={[
            { do: <>The test set can show 0 to 10 right answers. For each count, build the interval and ask whether 0.9 is in it.</> },
            { do: <><strong>10 right.</strong> The estimated variance is 0, so the interval is the point 1.</>, why: <>0.9 isn’t in it.</> },
            { do: <><strong>9 right, 8 right, 7 right.</strong> For 7, for example:</>, math: r`0.7 \pm 1.96\sqrt{\frac{0.7 \cdot 0.3}{10}} = 0.7 \pm 0.284 \;\Rightarrow\; 0.416 \text{ to } 0.984`, why: <>0.9 is in all three.</> },
            { do: <><strong>6 right.</strong></>, math: r`0.6 \pm 1.96\sqrt{\frac{0.6 \cdot 0.4}{10}} = 0.6 \pm 0.304 \;\Rightarrow\; 0.296 \text{ to } 0.904`, why: <>0.9 is just in it.</> },
            { do: <><strong>5 right or fewer.</strong></>, math: r`0.5 \pm 1.96\sqrt{\frac{0.5 \cdot 0.5}{10}} = 0.5 \pm 0.310 \;\Rightarrow\; 0.190 \text{ to } 0.810`, why: <>0.9 isn’t in it, and for smaller counts it’s even farther away.</> },
            { do: <>So the interval covers 0.9 for 6, 7, 8 and 9. How likely are these counts, if the true accuracy is 0.9?</>, math: r`0.0112 + 0.0574 + 0.1937 + 0.3874 = 0.6497` },
          ]}
          answer={<>The 95% interval covers 0.6497 of the time.</>}
          check={<>Move the truth up to 0.905 and the interval for <M>{String.raw`k = 6`}</M>, which stops at 0.904, no
            longer reaches it: that count&rsquo;s whole chance leaves the sum in one step. Those steps, one at every
            count&rsquo;s edge, are the saw-tooth.</>}
          trap={<>Judging by the most likely count, 9, which covers. The next most likely, 10 of 10 with chance 0.349,
            gives a single point that misses.</>}
        />

        <Practice
          problems={WILSON_PROBLEMS}
          accent={MINT}
          intro={<>Thirteen, in three bands. <M>{String.raw`z = 1.96`}</M> and <M>{String.raw`z^2 = 3.8416`}</M> throughout;
            a rate is a count out of <M>n</M>, whether it counts right answers or errors. The third band has progressive
            hints: take the first early and the second late.</>}
        />

        <h2>What the third band is testing</h2>
        <p>Each of the last four problems turns on a structural move rather than a formula:</p>
        <ul style={{ lineHeight: 1.75 }}>
          <li>
            <strong>An interval can be a set of rates the data cannot rule out.</strong> Wilson&rsquo;s keeps every{" "}
            <M>p</M> that passes a test at <M>p</M>, which is why it has width even at a count of zero.
          </li>
          <li>
            <strong>A zero count has probability <M>{String.raw`(1-p)^n`}</M>.</strong> A logarithm turns the power into a
            product, and <M>{String.raw`\ln(1-p) \approx -p`}</M> turns the bound into <M>{String.raw`3/n`}</M>.
          </li>
          <li>
            <strong>Coverage is a sum over counts.</strong> Find the counts whose interval holds the rate and add their
            chances; the counts that miss are often the most likely ones.
          </li>
          <li>
            <strong>A rare count is nearly Poisson.</strong> One error moves the bound from <M>{String.raw`3/n`}</M> to{" "}
            <M>{String.raw`4.74/n`}</M>, a number that needs no table of <M>n</M>.
          </li>
        </ul>

        <Proof title="why Wilson's interval has its form and stays inside [0, 1], why the rule of three works, and why Clopper–Pearson never covers less than 1 − α">
          <p>
            <strong>Wilson.</strong> Squaring <M>{String.raw`|\hat p - p| \le z\sqrt{p(1-p)/n}`}</M> gives a quadratic
            inequality in <M>p</M>:
          </p>
          <MathBlock>{String.raw`f(p) = \left(1 + \frac{z^2}{n}\right)p^2 - \left(2\hat p + \frac{z^2}{n}\right)p + \hat p^2 \le 0.`}</MathBlock>
          <p>
            The quadratic formula gives the two roots, which are the endpoints in the statement. The parabola opens
            upwards, and <M>{String.raw`f(0) = \hat p^2 \ge 0`}</M>, <M>{String.raw`f(1) = (1-\hat p)^2 \ge 0`}</M>, while{" "}
            <M>{String.raw`f(\hat p) = -z^2\hat p(1-\hat p)/n \le 0`}</M>. So one root lies in{" "}
            <M>{String.raw`[0, \hat p]`}</M> and the other in <M>{String.raw`[\hat p, 1]`}</M>: the interval never leaves
            [0, 1] and always contains <M>{String.raw`\hat p`}</M>.
          </p>
          <p>
            <strong>The rule of three.</strong> No events in <M>n</M> cases has chance <M>{String.raw`(1-p)^n`}</M>, which
            falls as <M>p</M> grows. It is at most 0.05 exactly when <M>{String.raw`p \ge 1 - 0.05^{1/n}`}</M>. Since{" "}
            <M>{String.raw`-\ln(1-p) \ge p`}</M>, that threshold is at most <M>{String.raw`-\ln(0.05)/n = 2.996/n`}</M>,
            so <M>{String.raw`3/n`}</M> is always a valid, slightly cautious, 95% bound.
          </p>
          <p style={{ marginBottom: 0 }}>
            <strong>Clopper&ndash;Pearson.</strong> Its upper end for a count <M>k</M> is the rate <M>{String.raw`U(k)`}</M>{" "}
            at which <M>{String.raw`P(K \le k) = \alpha/2`}</M>, and <M>U</M> increases with <M>k</M>. For a true rate{" "}
            <M>p</M>, the interval falls short of <M>p</M> only when <M>{String.raw`U(K) < p`}</M>, which happens exactly for
            the counts up to <M>{String.raw`k^*`}</M>, the largest count with <M>{String.raw`U(k^*) < p`}</M>, and{" "}
            <M>{String.raw`P(K \le k^*) \le \alpha/2`}</M> because <M>{String.raw`P(K \le k^*)`}</M> falls as the rate
            rises past <M>{String.raw`U(k^*)`}</M>. The same holds above, so the two misses together have chance at most{" "}
            <M>{String.raw`\alpha`}</M>, whatever <M>p</M> is. Because counts are discrete the bound is rarely tight, which
            is the overshoot the cell measured.
          </p>
        </Proof>

        <Callout color={MINT} title="Where this goes next">
          <p style={{ marginBottom: 0 }}>
            Wilson&rsquo;s interval is built by running a test at every candidate rate and keeping the rates that pass. The
            next chapter starts from{" "}
            <Link href="/learn/statistical-inference/the-logic-of-a-test" style={link}>the test itself</Link>: a null
            value, a statistic, a p-value and an error rate, and the duality that makes every interval in this chapter a
            family of tests.
          </p>
        </Callout>

        <Backlinks
          label="Builds on"
          items={[
            { label: "What 95% means", href: "/learn/statistical-inference/what-95-means" },
            { label: "Intervals when σ is unknown", href: "/learn/statistical-inference/t-intervals" },
            { label: "The CDF and its inverse", href: "/learn/statistical-inference/the-cdf" },
          ]}
        />
        <Backlinks
          label="Used by"
          items={[
            { label: "Precision, recall & F1", href: "/learn/evaluation/precision-recall-and-f1" },
            { label: "Calibration: is 0.8 really 80%?", href: "/learn/evaluation/calibration" },
          ]}
        />

        <PrevNext
          prev={{ href: "/learn/statistical-inference/t-intervals", label: "Intervals when σ is unknown" }}
          next={{ href: "/learn/statistical-inference/the-logic-of-a-test", label: "The logic of a test" }}
        />
      </div>
    </article>
  );
}

const codeBreak = `from math import lgamma, log, exp, sqrt

def pmf(k, n, p):                       # the binomial chance of k out of n, through logs
    return exp(lgamma(n + 1) - lgamma(k + 1) - lgamma(n - k + 1) + k * log(p) + (n - k) * log(1 - p))

def wald(k, n, z=1.96):                 # the plug-in interval of the last two pages
    ph = k / n
    h = z * sqrt(ph * (1 - ph) / n)
    return ph - h, ph + h

conf = model.predict_proba(X_world).max(axis=1)
cw = ~right & (conf >= 0.99)            # wrong while at least 99% sure
print(f"the world: accuracy {right.mean():.5f}, confidently wrong {cw.mean():.5f}")
print("rate                  n   Wald covers   zero width   outside 0 to 1")
for name, p, ns in (("accuracy", right.mean(), (20, 50, 100, 500)), ("confidently wrong", cw.mean(), (100, 500, 2000))):
    for n in ns:
        cover = zero = out = 0.0
        for k in range(n + 1):          # every count the test set could show, weighted by its chance
            pk = pmf(k, n, p)
            lo, hi = wald(k, n)
            cover += pk * (lo <= p <= hi)
            zero += pk * (k == 0 or k == n)
            out += pk * (lo < 0 or hi > 1)
        print(f"{name:<18} {n:>5} {cover:>13.4f} {zero:>12.4f} {out:>16.4f}")`;

const codeBreakLib = `from scipy.stats import binom

conf = model.predict_proba(X_world).max(axis=1)
cw = ~right & (conf >= 0.99)
print(f"the world: accuracy {right.mean():.5f}, confidently wrong {cw.mean():.5f}")
print("rate                  n   Wald covers   zero width   outside 0 to 1")
for name, p, ns in (("accuracy", right.mean(), (20, 50, 100, 500)), ("confidently wrong", cw.mean(), (100, 500, 2000))):
    for n in ns:
        k = np.arange(n + 1)
        pk = binom.pmf(k, n, p)
        ph = k / n
        h = 1.96 * np.sqrt(ph * (1 - ph) / n)
        cover = pk[(ph - h <= p) & (p <= ph + h)].sum()
        zero = pk[(k == 0) | (k == n)].sum()
        out = pk[(ph - h < 0) | (ph + h > 1)].sum()
        print(f"{name:<18} {n:>5} {cover:>13.4f} {zero:>12.4f} {out:>16.4f}")`;

const outBreak = `the world: accuracy 0.84293, confidently wrong 0.00297
rate                  n   Wald covers   zero width   outside 0 to 1
accuracy              20        0.8371       0.0328           0.5805
accuracy              50        0.9028       0.0002           0.0348
accuracy             100        0.9519       0.0000           0.0000
accuracy             500        0.9498       0.0000           0.0000
confidently wrong    100        0.2573       0.7427           0.2570
confidently wrong    500        0.7731       0.2260           0.7105
confidently wrong   2000        0.9275       0.0026           0.1536`;

const codeWilson = `from math import sqrt
from statistics import NormalDist
from scipy.stats import beta

z = NormalDist().inv_cdf(0.975)

def wald(k, n):
    ph = k / n
    h = z * sqrt(ph * (1 - ph) / n)
    return ph - h, ph + h

def wilson(k, n):                       # every rate p that a count of k would not rule out
    ph = k / n
    centre = (ph + z * z / (2 * n)) / (1 + z * z / n)
    half = z / (1 + z * z / n) * sqrt(ph * (1 - ph) / n + z * z / (4 * n * n))
    return centre - half, centre + half

def clopper_pearson(k, n):              # the "exact" interval, from two beta quantiles
    lo = beta.ppf(0.025, k, n - k + 1) if k > 0 else 0.0
    hi = beta.ppf(0.975, k + 1, n - k) if k < n else 1.0
    return lo, hi

conf = model.predict_proba(X_world).max(axis=1)
cw = ~right & (conf >= 0.99)
for label, x, truth in (("accuracy, your 500 cases", right[test], right.mean()),
                        ("accuracy, their first 20", right[test[:20]], right.mean()),
                        ("confidently wrong, your 500 cases", cw[test], cw.mean()),
                        ("confidently wrong, their first 100", cw[test[:100]], cw.mean())):
    k, n = int(x.sum()), x.size
    print(f"{label}: {k} of {n}, the truth {truth:.5f}")
    for name, f in (("Wald", wald), ("Wilson", wilson), ("Clopper-Pearson", clopper_pearson)):
        lo, hi = f(k, n)
        print(f"  {name:<16} {lo:>7.4f} to {hi:.4f}")`;

const codeWilsonLib = `from scipy.stats import binomtest, norm

conf = model.predict_proba(X_world).max(axis=1)
cw = ~right & (conf >= 0.99)
for label, x, truth in (("accuracy, your 500 cases", right[test], right.mean()),
                        ("accuracy, their first 20", right[test[:20]], right.mean()),
                        ("confidently wrong, your 500 cases", cw[test], cw.mean()),
                        ("confidently wrong, their first 100", cw[test[:100]], cw.mean())):
    k, n = int(x.sum()), x.size
    print(f"{label}: {k} of {n}, the truth {truth:.5f}")
    result = binomtest(k, n)
    h = norm.ppf(0.975) * np.sqrt(k / n * (1 - k / n) / n)
    for name, (lo, hi) in (("Wald", (k / n - h, k / n + h)),
                           ("Wilson", result.proportion_ci(method="wilson")),
                           ("Clopper-Pearson", result.proportion_ci(method="exact"))):
        print(f"  {name:<16} {lo:>7.4f} to {hi:.4f}")`;

const outWilson = `accuracy, your 500 cases: 412 of 500, the truth 0.84293
  Wald              0.7906 to 0.8574
  Wilson            0.7882 to 0.8549
  Clopper-Pearson   0.7877 to 0.8564
accuracy, their first 20: 19 of 20, the truth 0.84293
  Wald              0.8545 to 1.0455
  Wilson            0.7639 to 0.9911
  Clopper-Pearson   0.7513 to 0.9987
confidently wrong, your 500 cases: 1 of 500, the truth 0.00297
  Wald             -0.0019 to 0.0059
  Wilson            0.0004 to 0.0112
  Clopper-Pearson   0.0001 to 0.0111
confidently wrong, their first 100: 0 of 100, the truth 0.00297
  Wald              0.0000 to 0.0000
  Wilson            0.0000 to 0.0370
  Clopper-Pearson   0.0000 to 0.0362`;

const codeSaw = `from scipy.stats import binom, beta, norm

z = norm.ppf(0.975)
grid = np.arange(1, 1000) / 1000            # every true rate 0.001, 0.002, ..., 0.999

def intervals(n):                           # the three intervals for every count k = 0..n
    k = np.arange(n + 1)
    ph = k / n
    h = z * np.sqrt(ph * (1 - ph) / n)
    c = (ph + z**2 / (2 * n)) / (1 + z**2 / n)
    hw = z / (1 + z**2 / n) * np.sqrt(ph * (1 - ph) / n + z**2 / (4 * n**2))
    cp_lo = np.where(k > 0, beta.ppf(0.025, np.maximum(k, 1), n - k + 1), 0.0)
    cp_hi = np.where(k < n, beta.ppf(0.975, k + 1, np.maximum(n - k, 1)), 1.0)
    return {"Wald": (ph - h, ph + h), "Wilson": (c - hw, c + hw), "Clopper-Pearson": (cp_lo, cp_hi)}

def coverage(lo, hi, n, ps):                # exact: the chance of every count whose interval holds p
    pk = binom.pmf(np.arange(n + 1)[None, :], n, ps[:, None])
    return (pk * ((lo[None, :] <= ps[:, None]) & (ps[:, None] <= hi[None, :]))).sum(axis=1)

conf = model.predict_proba(X_world).max(axis=1)
world = np.array([right.mean(), np.mean(~right & (conf >= 0.99))])
print("    n  interval          average  lowest  share below 0.93   at 0.84293   at 0.00297")
for n in (20, 50, 100, 500):
    for name, (lo, hi) in intervals(n).items():
        cov = coverage(lo, hi, n, grid)
        at = coverage(lo, hi, n, world)
        print(f"{n:>5}  {name:<16} {cov.mean():>7.4f} {cov.min():>7.4f} {np.mean(cov < 0.93):>17.3f}"
              f" {at[0]:>12.4f} {at[1]:>12.4f}")`;

const outSaw = `    n  interval          average  lowest  share below 0.93   at 0.84293   at 0.00297
   20  Wald              0.8467  0.0198             0.741       0.8371       0.0578
   20  Wilson            0.9532  0.8516             0.066       0.9723       0.9422
   20  Clopper-Pearson   0.9770  0.9581             0.000       0.9921       0.9984
   50  Wald              0.9015  0.0488             0.402       0.9028       0.1382
   50  Wilson            0.9517  0.8605             0.012       0.9479       0.8618
   50  Clopper-Pearson   0.9693  0.9527             0.000       0.9705       0.9902
  100  Wald              0.9231  0.0952             0.214       0.9519       0.2573
  100  Wilson            0.9510  0.9048             0.008       0.9466       0.9640
  100  Clopper-Pearson   0.9644  0.9504             0.000       0.9621       0.9966
  500  Wald              0.9434  0.3935             0.046       0.9498       0.7731
  500  Wilson            0.9500  0.9099             0.004       0.9511       0.9365
  500  Clopper-Pearson   0.9572  0.9510             0.000       0.9576       0.9823`;

const codeZero = `from scipy.stats import beta

conf = model.predict_proba(X_world).max(axis=1)
cw = ~right & (conf >= 0.99)
p = cw.mean()
print(f"the truth: {p:.5f} of the world's cases are confidently wrong")
print("    n   none in the test set   Wald's upper end covers   exact upper end covers      3/n")
rng = np.random.default_rng(11)
for n in (100, 300, 1000):
    k = np.concatenate([cw[rng.integers(0, N, (1000, n))].sum(axis=1) for _ in range(10)])
    ph = k / n
    wald_hi = ph + 1.645 * np.sqrt(ph * (1 - ph) / n)      # one-sided 95% upper ends
    exact_hi = beta.ppf(0.95, k + 1, n - k)                # 1 - 0.05 ** (1/n) when k = 0
    print(f"{n:>5} {np.mean(k == 0):>22.4f} {np.mean(p <= wald_hi):>25.4f} {np.mean(p <= exact_hi):>24.4f}"
          f" {3 / n:>8.4f}")`;

const outZero = `the truth: 0.00297 of the world's cases are confidently wrong
    n   none in the test set   Wald's upper end covers   exact upper end covers      3/n
  100                 0.7399                    0.2601                   1.0000   0.0300
  300                 0.4128                    0.5872                   1.0000   0.0100
 1000                 0.0526                    0.7953                   1.0000   0.0030`;
